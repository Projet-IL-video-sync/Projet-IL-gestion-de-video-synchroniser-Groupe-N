const videoStates = new Map();

function getOrCreateState(roomCode) {
  if (!videoStates.has(roomCode)) {
    videoStates.set(roomCode, {
      videoId: "M-ugG6A03jA",
      status: "paused",
      position: 0,
      updatedAt: Date.now(),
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
}

module.exports = registerVideoSync;