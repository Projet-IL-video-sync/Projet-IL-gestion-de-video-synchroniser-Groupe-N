const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const Server = socketIO.Server;

const app = express();
app.use(express.static('public'));

const server = http.createServer(app);
const io = new Server(server);

const { performance } = require('node:perf_hooks');

const state = {
    videoId: 'M-ugG6A03jA',
    status: 'paused',
    position: 0,
    updatedAt: performance.now()
};

function currentPosition() {
    if (state.status === 'playing') {
        return state.position + (performance.now() - state.updatedAt) / 1000;
    }
    return state.position;
}

function setState(patch) {
    Object.assign(state, patch, { updatedAt: performance.now() });
}

function snapshot() {
    return {
        videoId: state.videoId,
        status: state.status,
        position: currentPosition(),
        serverTime: performance.now()
    };
}

function isValidVideoId(id) {
    return typeof id === 'string' && /^[\w-]{11}$/.test(id);
}

function isValidPosition(p) {
    return typeof p === 'number' && Number.isFinite(p) && p >= 0;
}

io.on('connection', function (socket) {
    
    socket.emit('sync:state', snapshot());
    console.log('Client connecté :', socket.id);

    socket.on('sync:change', function (data) {
        console.log('Reçu sync:play :', data);
        const videoId = data && data.videoId;

        if (!isValidVideoId(videoId)) return;

        setState({
            videoId: videoId,
            status: 'paused',
            position: 0
        });
        io.emit('sync:state', snapshot());
    });

    socket.on('sync:play', function (data) {

        console.log('Reçu sync:play :', data);
        const position = data && data.position;

        if (!isValidPosition(position)) return;

        setState({
            status: 'playing',
            position: position
        });
        socket.broadcast.emit('sync:state', snapshot());
    });

    socket.on('sync:pause', function (data) {
        const position = data && data.position;

        if (!isValidPosition(position)) return;

        setState({
            status: 'paused',
            position: position
        });

        socket.broadcast.emit('sync:state', snapshot());
    });

    socket.on('sync:seek', function (data) {
        const position = data && data.position;

        if (!isValidPosition(position)) return;

        setState({
            position: position
        });

        socket.broadcast.emit('sync:state', snapshot());
    });
});


server.listen(3000, () => console.log('Serveur sur http://localhost:3000'));
