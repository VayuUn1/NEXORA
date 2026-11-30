
// ===================================
// NEXORA - LOBBY MUSIC SYSTEM
// ===================================

const lobbyMusic = new Audio("assets/sounds/lobby-music.mp3");

lobbyMusic.loop = true;
lobbyMusic.volume = 0;

let musicFadeInterval = null;
const MUSIC_VOLUME = 0.35;

// Fade music smoothly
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

            if (targetVolume === 0) {
                lobbyMusic.pause();
                lobbyMusic.currentTime = 0;
            }
        }
    }, stepTime);
}

// Start music when entering the lobby
window.startLobbyMusic = async function () {
    clearInterval(musicFadeInterval);

    try {
        if (lobbyMusic.paused) {
            lobbyMusic.volume = 0;
            await lobbyMusic.play();
        }

        fadeLobbyMusic(MUSIC_VOLUME, 2500);
    } catch (error) {
        console.log("Lobby music could not start:", error);
    }
};

// Stop music when leaving the lobby
window.stopLobbyMusic = function () {
    if (!lobbyMusic.paused) {
        fadeLobbyMusic(0, 1500);
    }
};

console.log("NEXORA lobby music system loaded!");
