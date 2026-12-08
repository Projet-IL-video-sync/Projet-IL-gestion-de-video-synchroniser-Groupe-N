"use client";

import { useEffect, useRef, useState } from "react";

function getYouTubeId(url) {
  let parsedUrl;
  try {
    parsedUrl = new URL(url);
  } catch {
    return null;
  }

  let id = null;
  if (parsedUrl.hostname === "youtu.be") {
    id = parsedUrl.pathname.slice(1);
  } else if (parsedUrl.hostname.endsWith("youtube.com")) {
    const parts = parsedUrl.pathname.split("/");
    if (["embed", "shorts", "live"].includes(parts[1])) {
      id = parts[2];
    } else {
      id = parsedUrl.searchParams.get("v");
    }
  }

  return /^[\w-]{11}$/.test(id || "") ? id : null;
}

const YT_ERRORS = {
  2: "ID de vidéo invalide.",
  5: "Erreur du lecteur HTML5.",
  100: "Vidéo introuvable ou privée.",
  101: "Le propriétaire interdit la lecture intégrée.",
  150: "Le propriétaire interdit la lecture intégrée.",
};

export default function VideoPlayer({ socket, roomCode }) {
  const wrapperRef = useRef(null);
  const playerRef = useRef(null);
  const playerReadyRef = useRef(false);
  const applyingRemoteRef = useRef(false);
  const remoteTimerRef = useRef(null);
  const lastStateRef = useRef(null);
  const lastStateAtRef = useRef(0);

  const [urlInput, setUrlInput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!socket || !roomCode) return;
    let cancelled = false;

    function runRemote(fn) {
      applyingRemoteRef.current = true;
      try {
        fn();
      } finally {
        clearTimeout(remoteTimerRef.current);
        remoteTimerRef.current = setTimeout(() => {
          applyingRemoteRef.current = false;
        }, 800);
      }
    }

    function initPlayer(initialVideoId) {
      if (
        cancelled ||
        !wrapperRef.current ||
        playerRef.current ||
        !window.YT?.Player ||
        !initialVideoId
      ) {
        return;
      }

      const target = document.createElement("div");
      wrapperRef.current.innerHTML = "";
      wrapperRef.current.appendChild(target);

      playerRef.current = new window.YT.Player(target, {
        width: "100%",
        height: "100%",
        videoId: initialVideoId,
        playerVars: {
          autoplay: 0,
          controls: 1,
          rel: 0,
          playsinline: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: () => {
            playerReadyRef.current = true;
            if (lastStateRef.current) applyState(lastStateRef.current);
          },
          onStateChange: (event) => {
            if (applyingRemoteRef.current || !playerRef.current) return;
            const position = playerRef.current.getCurrentTime();
            if (event.data === window.YT.PlayerState.PLAYING) {
              socket.emit("sync:play", { roomCode, position });
            } else if (event.data === window.YT.PlayerState.PAUSED) {
              socket.emit("sync:pause", { roomCode, position });
            }
          },
          onError: (e) => {
            console.error("[VideoPlayer] Erreur YouTube :", e.data, "state =", lastStateRef.current);
            setErrorMsg(YT_ERRORS[e.data] || `Erreur YouTube (code ${e.data})`);
          },
        },
      });
    }

    function applyState(state) {
      if (!state?.videoId) return;
      lastStateRef.current = state;
      lastStateAtRef.current = performance.now();

      // Si le lecteur n'existe pas encore, on le crée directement avec le videoId reçu
      if (!playerRef.current) {
        initPlayer(state.videoId);
        return;
      }

      const player = playerRef.current;
      if (!playerReadyRef.current) return;

      const startSeconds = Math.max(0, Math.floor(Number(state.position) || 0));
      setErrorMsg("");

      runRemote(() => {
        const currentId = player.getVideoData?.()?.video_id;
        if (currentId !== state.videoId) {
          if (state.status === "playing") {
            player.loadVideoById(state.videoId, startSeconds);
          } else {
            player.cueVideoById(state.videoId, startSeconds);
          }
        } else {
          const currentTime = player.getCurrentTime?.() || 0;
          if (Math.abs(currentTime - startSeconds) > 1) {
            player.seekTo(startSeconds, true);
          }
          if (state.status === "playing") {
            player.playVideo();
          } else if (player.getPlayerState?.() === window.YT.PlayerState.PLAYING) {
            player.pauseVideo();
          }
        }
      });
    }

    function expectedPosition() {
      const s = lastStateRef.current;
      if (!s) return 0;
      if (s.status !== "playing") return s.position;
      return s.position + (performance.now() - lastStateAtRef.current) / 1000;
    }

    if (window.YT && window.YT.Player) {
      if (lastStateRef.current?.videoId) initPlayer(lastStateRef.current.videoId);
    } else {
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prevReady === "function") prevReady();
        if (lastStateRef.current?.videoId) initPlayer(lastStateRef.current.videoId);
      };
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        document.body.appendChild(tag);
      }
    }

    const joinVideoRoom = () => {
      socket.emit("sync:join", { roomCode });
    };

    socket.on("sync:state", applyState);
    socket.on("connect", joinVideoRoom);
    if (socket.connected) joinVideoRoom();

    const driftInterval = setInterval(() => {
      const player = playerRef.current;
      const s = lastStateRef.current;
      if (!playerReadyRef.current || !player || !s || applyingRemoteRef.current) return;
      if (s.status !== "playing") return;
      if (player.getPlayerState?.() !== window.YT.PlayerState.PLAYING) return;

      const drift = Math.abs(player.getCurrentTime() - expectedPosition());
      if (drift > 2) {
        runRemote(() => player.seekTo(Math.floor(expectedPosition()), true));
      }
    }, 3000);

    return () => {
      cancelled = true;
      clearInterval(driftInterval);
      clearTimeout(remoteTimerRef.current);
      socket.off("sync:state", applyState);
      socket.off("connect", joinVideoRoom);
      playerReadyRef.current = false;
      playerRef.current?.destroy?.();
      playerRef.current = null;
      if (wrapperRef.current) wrapperRef.current.innerHTML = "";
    };
  }, [socket, roomCode]);

  function handleChangeVideo(e) {
    e.preventDefault();
    const videoId = getYouTubeId(urlInput.trim());
    if (!videoId) {
      setErrorMsg("Veuillez entrer une URL YouTube valide.");
      return;
    }
    setErrorMsg("");
    socket?.emit("sync:change", { roomCode, videoId });
    setUrlInput("");
  }

  return (
    <div className="space-y-2">
      <div className="w-full aspect-video bg-black rounded-lg border border-gray-800 overflow-hidden">
        <div ref={wrapperRef} className="w-full h-full" />
      </div>

      {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}

      <form onSubmit={handleChangeVideo} className="flex gap-2">
        <input
          type="text"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="Coller un lien YouTube pour changer la vidéo..."
          className="flex-1 px-2.5 py-1.5 text-xs rounded bg-gray-800 border border-gray-700 focus:outline-none focus:border-blue-500"
        />
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded text-xs font-semibold cursor-pointer transition"
        >
          Charger
        </button>
      </form>
    </div>
  );
}