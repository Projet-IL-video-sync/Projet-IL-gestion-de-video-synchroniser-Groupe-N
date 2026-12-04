const { performance } = require('node:perf_hooks');
const socket = io();

let player = null;
let playerReady = false;
let applyingRemote = false;
let lastState = null;
let lastStateReceivedAt = 0;
let remoteTimer = null;

window.onYouTubeIframeAPIReady = function () {
    player = new YT.Player('youtube-player', {
        height: '360',
        width: '640',
        playerVars: {
            autoplay: 0,
            controls: 1,
            modestbranding: 1,
            rel: 0,
            playsinline: 1
        },
        events: {
            onReady: onPlayerReady,
            onStateChange: onPlayerStateChange,
            onError: onPlayerError
        }
    });
};

function onPlayerReady() {
    console.log('Le lecteur YouTube est prêt');
    playerReady = true;
    if (lastState) applyState(lastState);
}

function onPlayerError(e) {
    const messages = {
        2: 'ID de vidéo invalide.',
        5: 'Erreur du lecteur HTML5.',
        100: 'Vidéo introuvable ou privée.',
        101: 'Le propriétaire interdit la lecture intégrée.',
        150: 'Le propriétaire interdit la lecture intégrée.'
    };
    console.error('Erreur YouTube', e.data, messages[e.data] || '');
    alert(messages[e.data] || `Erreur YouTube (code ${e.data})`);
}

function runRemote(fn) {
    applyingRemote = true;
    try {
        fn();
    } finally {
        clearTimeout(remoteTimer);
        remoteTimer = setTimeout(() => { applyingRemote = false; }, 800);
    }
}

function applyState(s) {
    lastState = s;
    lastStateReceivedAt = performance.now();
    if (!playerReady) return;

    runRemote(() => {
        const currentId = player.getVideoData?.()?.video_id;

        if (currentId !== s.videoId) {
            if (s.status === 'playing') {
                player.loadVideoById({ videoId: s.videoId, startSeconds: s.position });
            } else {
                player.cueVideoById({ videoId: s.videoId, startSeconds: s.position });
            }
        } else {
            player.seekTo(s.position, true);
            if (s.status === 'playing') {
                player.playVideo();
            } else {
                player.pauseVideo();
            }
        }
    });
}

function expectedPosition() {
    if (!lastState) return 0;
    if (lastState.status !== 'playing') return lastState.position;
    return lastState.position + (performance.now() - lastStateReceivedAt) / 1000;
}

function onPlayerStateChange(event) {
    if (applyingRemote) return;

    const t = player.getCurrentTime();
    if (event.data === YT.PlayerState.PLAYING) {
        socket.emit('sync:play', { position: t });
    } else if (event.data === YT.PlayerState.PAUSED) {
        socket.emit('sync:pause', { position: t });
    }
}

setInterval(() => {
    if (!playerReady || !lastState || applyingRemote){
        return;
    }
    if (lastState.status !== 'playing') {
        return;
    }
    if (player.getPlayerState() !== YT.PlayerState.PLAYING){
        return;
    }

    const drift = Math.abs(player.getCurrentTime() - expectedPosition());
    if (drift > 2) {
        runRemote(() => player.seekTo(expectedPosition(), true));
    }
}, 3000);

socket.on('sync:state', applyState);

function getYouTubeId(url) {
    let parsedUrl;
    try {
        parsedUrl = new URL(url);
    } catch (e) {
        return null;
    }

    let id = null;
    if (parsedUrl.hostname === 'youtu.be') {
        id = parsedUrl.pathname.slice(1);
    } else if (parsedUrl.hostname.endsWith('youtube.com')) {
        const parts = parsedUrl.pathname.split('/');
        if (['embed', 'shorts', 'live'].includes(parts[1])) {
            id = parts[2];
        } else {
            id = parsedUrl.searchParams.get('v');
        }
    }

    return /^[\w-]{11}$/.test(id || '') ? id : null;
}

document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('urlNouvelleVideo');
    const button = document.getElementById('boutonChangerVideo');
    if (!input || !button) return;

    const changeVideo = () => {
        const idVid = getYouTubeId(input.value.trim());
        if (idVid) {
            socket.emit('sync:change', { videoId: idVid });
            input.value = '';
        } else {
            alert('Veuillez entrer une URL YouTube valide !');
        }
    };

    button.addEventListener('click', changeVideo);
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') changeVideo();
    });
});
