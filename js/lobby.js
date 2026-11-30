
/* =====================================
   NEXORA - LOBBY MUSIC SYSTEM
   ===================================== */

const lobbyMusic = new Audio("assets/sounds/lobby-music.mp3");

lobbyMusic.loop = true;
lobbyMusic.volume = 0;

let musicFadeInterval = null;
let musicTargetVolume = 0.35;

// Smooth music fade
function fadeLobbyMusic(targetVolume, duration) {
    clearInterval(musicFadeInterval);

    const startVolume = lobbyMusic.volume;
    const difference = targetVolume - startVolume;
    const steps = 40;
    const stepTime = duration / steps;
    let step = 0;

    musicFadeInterval = setInterval(() => {
        step++;

        lobbyMusic.volume = Math.max(
            0,
            Math.min(1, startVolume + difference * (step / steps))
        );

        if (step >= steps) {
            clearInterval(musicFadeInterval);
            lobbyMusic.volume = targetVolume;
        }
    }, stepTime);
}

// Start music when entering lobby
window.startLobbyMusic = async function () {
    clearInterval(musicFadeInterval);

    try {
        if (lobbyMusic.paused) {
            lobbyMusic.volume = 0;
            await lobbyMusic.play();
        }

        fadeLobbyMusic(musicTargetVolume, 2500);
    } catch (error) {
        console.log("Lobby music could not start:", error);
    }
};

// Stop music when leaving lobby
window.stopLobbyMusic = function () {
    clearInterval(musicFadeInterval);

    if (lobbyMusic.paused) return;

    const startVolume = lobbyMusic.volume;
    const steps = 30;
    let step = 0;

    musicFadeInterval = setInterval(() => {
        step++;

        lobbyMusic.volume = Math.max(
            0,
            startVolume * (1 - step / steps)
        );

        if (step >= steps) {
            clearInterval(musicFadeInterval);
            lobbyMusic.pause();
            lobbyMusic.currentTime = 0;
            lobbyMusic.volume = 0;
        }
    }, 1500 / steps);
};

// =====================================
// SETTINGS MUSIC CONTROLS
// =====================================

window.NexoraAudio = {

    setVolume(value) {
        musicTargetVolume = Math.max(
            0,
            Math.min(1, value)
        );

        clearInterval(musicFadeInterval);

        if (!lobbyMusic.paused) {
            lobbyMusic.volume = musicTargetVolume;
        }
    },

    async play() {
        clearInterval(musicFadeInterval);

        try {
            lobbyMusic.volume = musicTargetVolume;
            await lobbyMusic.play();
        } catch (error) {
            console.log("Could not play music:", error);
        }
    },

    pause() {
        clearInterval(musicFadeInterval);
        lobbyMusic.pause();
    },

    restart() {
        lobbyMusic.currentTime = 0;
    },
get audio() {
    return lobbyMusic;
},
    get isPlaying() {
        return !lobbyMusic.paused;
    },

    get currentTime() {
        return lobbyMusic.currentTime;
    },

    get duration() {
        return Number.isFinite(lobbyMusic.duration)
            ? lobbyMusic.duration
            : 0;
    },

    get volume() {
        return musicTargetVolume;
    }
};

console.log("NEXORA music system ready!");
