const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
app.use(express.static('public'));

const server = http.createServer(app);
const io = new Server(server);

const state = {
    videoId: 'M7lc1UVf-VE',
    status: 'paused',
    position: 0,
    updatedAt: Date.now()
};

function currentPosition() {
    if (state.status === 'playing') {
        return state.position + (Date.now() - state.updatedAt) / 1000;
    }
    return state.position;
}

function setState(patch) {
    Object.assign(state, patch, { updatedAt: Date.now() });
}

function snapshot() {
    return {
        videoId: state.videoId,
        status: state.status,
        position: currentPosition(),
        serverTime: Date.now()
    };
}

const isValidVideoId = (id) => typeof id === 'string' && /^[\w-]{11}$/.test(id);
const isValidPosition = (p) => typeof p === 'number' && Number.isFinite(p) && p >= 0;

io.on('connection', (socket) => {
    socket.emit('sync:state', snapshot());

    socket.on('sync:change', ({ videoId } = {}) => {
        if (!isValidVideoId(videoId)) return;
        setState({ videoId, status: 'paused', position: 0 });
        io.emit('sync:state', snapshot());
    });

    socket.on('sync:play', ({ position } = {}) => {
        if (!isValidPosition(position)) return;
        setState({ status: 'playing', position });
        socket.broadcast.emit('sync:state', snapshot());
    });

    socket.on('sync:pause', ({ position } = {}) => {
        if (!isValidPosition(position)) return;
        setState({ status: 'paused', position });
        socket.broadcast.emit('sync:state', snapshot());
    });

    socket.on('sync:seek', ({ position } = {}) => {
        if (!isValidPosition(position)) return;
        setState({ position });
        socket.broadcast.emit('sync:state', snapshot());
    });
});

server.listen(3000, () => console.log('Serveur sur http://localhost:3000'));
