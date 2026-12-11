"use client";

import { useEffect, useState } from "react";
import { getYouTubeId } from "src/lib/youtube";

export default function PlaylistManager({ socket, roomCode }) {
  const [items, setItems] = useState([]);
  const [urlInput, setUrlInput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(function () {
    if (!socket) {
      return;
    }
    if (!roomCode) {
      return;
    }

    function onUpdate(list) {
      if (Array.isArray(list)) {
        setItems(list);
      } else {
        setItems([]);
      }
    }

    function requestPlaylist() {
      socket.emit("playlist:get", { roomCode: roomCode });
    }

    socket.on("playlist:update", onUpdate);
    socket.on("connect", requestPlaylist);

    if (socket.connected) {
      requestPlaylist();
    }

    return function () {
      socket.off("playlist:update", onUpdate);
      socket.off("connect", requestPlaylist);
    };
  }, [socket, roomCode]);

  function handleAdd(event) {
    event.preventDefault();

    const cleanUrl = urlInput.trim();
    const videoId = getYouTubeId(cleanUrl);

    if (!videoId) {
      setErrorMsg("Veuillez entrer une URL YouTube valide.");
      return;
    }

    setErrorMsg("");
    if (socket) {
      socket.emit("playlist:add", { roomCode: roomCode, videoId: videoId });
    }
    setUrlInput("");
  }

  function handleRemove(itemId) {
    if (socket) {
      socket.emit("playlist:remove", { roomCode: roomCode, itemId: itemId });
    }
  }

  function handlePlay(itemId) {
    if (socket) {
      socket.emit("playlist:play", { roomCode: roomCode, itemId: itemId });
    }
  }

  const count = items.length;

  function getLabel(item) {
    if (item.title) {
      return item.title;
    }
    return item.videoUrl;
  }

  let listContent;
  if (count === 0) {
    listContent = (
      <p className="text-xs text-gray-500 italic">
        Aucune vidéo dans la playlist pour le moment.
      </p>
    );
  } else {
    listContent = (
      <ul className="space-y-1.5 text-xs max-h-48 overflow-y-auto pr-1">
        {items.map(function (item, index) {
          return (
            <li
              key={item.id}
              className="flex items-center justify-between gap-2 bg-gray-800/80 px-2.5 py-1.5 rounded"
            >
              <button
                type="button"
                onClick={function () {
                  handlePlay(item.id);
                }}
                className="truncate text-left text-gray-200 hover:text-blue-400 cursor-pointer"
                title="Lire cette vidéo"
              >
                {index + 1}. {getLabel(item)}
              </button>
              <button
                type="button"
                onClick={function () {
                  handleRemove(item.id);
                }}
                className="text-red-400 hover:text-red-300 shrink-0 cursor-pointer"
              >
                Retirer
              </button>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <div className="flex-1 flex flex-col mt-4 bg-gray-900 rounded-lg border border-gray-800 p-4">
      <h2 className="text-xs font-semibold uppercase text-gray-400 mb-3">
        Playlist ({count})
      </h2>

      <form onSubmit={handleAdd} className="flex gap-2 mb-3">
        <input
          type="text"
          value={urlInput}
          onChange={function (event) {
            setUrlInput(event.target.value);
          }}
          placeholder="Ajouter le lien Vidéo Youtube"
          className="flex-1 p-2 text-sm rounded bg-gray-800 border border-gray-700 focus:outline-none focus:border-blue-500"
        />
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded text-sm font-semibold cursor-pointer transition"
        >
          Ajouter
        </button>
      </form>

      {errorMsg !== "" && (
        <p className="text-xs text-red-400 mb-2">{errorMsg}</p>
      )}

      {listContent}
    </div>
  );
}
