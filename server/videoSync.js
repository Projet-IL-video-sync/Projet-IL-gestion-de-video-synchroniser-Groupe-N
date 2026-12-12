const { randomUUID } = require("crypto");

const videoStates = new Map();
const MAX_PLAYLIST_SIZE = 100;

function getOrCreateState(roomCode) {
  if (!videoStates.has(roomCode)) {
    videoStates.set(roomCode, {
      videoId: "DJB7jJvC9Kg",
      status: "paused",
      position: 0,
      updatedAt: Date.now(),
      playlist: [],
    });
  }
  return videoStates.get(roomCode);
}

function currentPosition(state) {
  if (state.status === "playing") {
    return state.position + (Date.now() - state.updatedAt) / 1000;
  }
  return state.position;
}

function snapshot(state) {
  return {
    videoId: state.videoId,
    status: state.status,
    position: currentPosition(state),
  };
}

function isValidVideoId(id) {
  return typeof id === "string" && /^[\w-]{11}$/.test(id);
}

function isValidPosition(p) {
  return typeof p === "number" && Number.isFinite(p) && p >= 0;
}

function registerVideoSync(io, socket) {
  socket.on("sync:join", ({ roomCode } = {}) => {
    if (!roomCode) return;
    socket.join(`video:${roomCode}`);
    socket.emit("sync:state", snapshot(getOrCreateState(roomCode)));
  });

  socket.on("sync:change", ({ roomCode, videoId } = {}) => {
    if (!roomCode || !isValidVideoId(videoId)) return;
    const state = getOrCreateState(roomCode);
    Object.assign(state, {
      videoId,
      status: "paused",
      position: 0,
      updatedAt: Date.now(),
    });
    io.to(`video:${roomCode}`).emit("sync:state", snapshot(state));
  });

  socket.on("sync:play", ({ roomCode, position } = {}) => {
    if (!roomCode || !isValidPosition(position)) return;
    const state = getOrCreateState(roomCode);
    Object.assign(state, { status: "playing", position, updatedAt: Date.now() });
    socket.to(`video:${roomCode}`).emit("sync:state", snapshot(state));
  });

  socket.on("sync:pause", ({ roomCode, position } = {}) => {
    if (!roomCode || !isValidPosition(position)) return;
    const state = getOrCreateState(roomCode);
    Object.assign(state, { status: "paused", position, updatedAt: Date.now() });
    socket.to(`video:${roomCode}`).emit("sync:state", snapshot(state));
  });

  socket.on("sync:seek", ({ roomCode, position } = {}) => {
    if (!roomCode || !isValidPosition(position)) return;
    const state = getOrCreateState(roomCode);
    Object.assign(state, { position, updatedAt: Date.now() });
    socket.to(`video:${roomCode}`).emit("sync:state", snapshot(state));
  });

// Envoi de la playlist au client qui la demande (à l'ouverture de la page)
  socket.on("playlist:get", ({ roomCode } = {}) => {
    if (!roomCode) return;
    const state = getOrCreateState(roomCode);
    socket.emit("playlist:update", state.playlist);
  });

  // Ajout d'une vidéo, diffusée à tout le salon
  socket.on("playlist:add", async ({ roomCode, videoId } = {}) => {
    if (!roomCode || !isValidVideoId(videoId)) return;
    const state = getOrCreateState(roomCode);
    if (state.playlist.length >= MAX_PLAYLIST_SIZE) return;

    const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;
    let title = null;

    try {
      const res = await fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(videoUrl)}&format=json`
      );
      if (res.ok) {
        const data = await res.json();
        title = data.title || null;
      }
    } catch {
      // Garde title à null en cas d'erreur réseau (PlaylistManager affichera l'URL en secours)
    }

    state.playlist.push({
      id: randomUUID(),
      videoId,
      videoUrl,
      title,
    });

    io.to(`video:${roomCode}`).emit("playlist:update", state.playlist);
  });

  // Retrait d'une vidéo, diffusé à tout le salon
  socket.on("playlist:remove", ({ roomCode, itemId } = {}) => {
    if (!roomCode || typeof itemId !== "string") return;
    const state = getOrCreateState(roomCode);
    state.playlist = state.playlist.filter((item) => item.id !== itemId);

    io.to(`video:${roomCode}`).emit("playlist:update", state.playlist);
  });

  // Lecture d'un élément de la playlist : on réutilise la logique de sync:change
  socket.on("playlist:play", ({ roomCode, itemId } = {}) => {
    if (!roomCode || typeof itemId !== "string") return;
    const state = getOrCreateState(roomCode);
    const item = state.playlist.find((i) => i.id === itemId);
    if (!item) return;

    Object.assign(state, {
      videoId: item.videoId,
      status: "paused",
      position: 0,
      updatedAt: Date.now(),
    });

    io.to(`video:${roomCode}`).emit("sync:state", snapshot(state));
  });
}

module.exports = registerVideoSync;