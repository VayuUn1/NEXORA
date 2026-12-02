
/* =====================================
   NEXORA - SETTINGS SYSTEM
   ===================================== */

const settingsButton = document.getElementById("settingsButton");
const settingsOverlay = document.getElementById("settingsOverlay");
const closeSettings = document.getElementById("closeSettings");

const volumeSlider = document.getElementById("musicVolumeSlider");
const volumeText = document.getElementById("musicVolumeText");

const positionSlider = document.getElementById("musicPositionSlider");
const currentTimeText = document.getElementById("musicCurrentTime");
const durationText = document.getElementById("musicDuration");

const toggleMusicButton = document.getElementById("toggleMusic");
const restartMusicButton = document.getElementById("restartMusic");
const musicStatus = document.getElementById("musicStatus");

const audio = window.NexoraAudio?.audio;

// Format seconds as 0:00
function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

// Satisfying little click sound
function playSettingsClick() {
    try {
        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        const context = new AudioContextClass();
        const oscillator = context.createOscillator();
        const gain = context.createGain();

        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(650, context.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(
            950,
            context.currentTime + 0.07
        );

        gain.gain.setValueAtTime(0.08, context.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.001,
            context.currentTime + 0.09
        );

        oscillator.connect(gain);
        gain.connect(context.destination);

        oscillator.start();
        oscillator.stop(context.currentTime + 0.1);

        oscillator.onended = () => context.close();
    } catch (error) {
        console.log("Settings click sound unavailable.");
    }
}

// Open settings
function openSettings() {
    console.log("OPEN SETTINGS RUNNING");

    if (!settingsOverlay) {
        console.log("ERROR: settingsOverlay not found!");
        return;
    }

    console.log("Overlay found!");

    playSettingsClick();

    settingsOverlay.classList.remove("hidden");
    settingsOverlay.classList.add("open");

    console.log("Settings menu opened!");
}

// Close settings
function hideSettings() {
    if (!settingsOverlay) return;

    settingsOverlay.classList.remove("open");
    settingsOverlay.classList.add("hidden");
}

settingsButton?.addEventListener("click", () => {
    console.log("SETTINGS BUTTON CLICKED!");
    openSettings();
});
closeSettings?.addEventListener("click", hideSettings);

settingsOverlay?.addEventListener("click", (event) => {
    if (event.target === settingsOverlay) {
        hideSettings();
    }
});

// Show the gear only after entering the lobby
window.showLobbySettings = function () {
    console.log("SHOW SETTINGS CALLED");

    if (settingsButton) {
        settingsButton.style.display = "grid";
        settingsButton.style.visibility = "visible";
        settingsButton.style.opacity = "1";
    }
};

// Hide settings when leaving the lobby
window.hideLobbySettings = function () {
    settingsButton?.classList.remove("visible");
    hideSettings();
};

// Music volume
if (volumeSlider && window.NexoraAudio) {
    volumeSlider.value = Math.round(
        window.NexoraAudio.volume * 100
    );

    volumeText.textContent = `${volumeSlider.value}%`;

    volumeSlider.addEventListener("input", () => {
        const volume = Number(volumeSlider.value);

        window.NexoraAudio.setVolume(volume / 100);
        volumeText.textContent = `${volume}%`;
    });
}

// Update the music status and button
function updateMusicStatus() {
    if (!window.NexoraAudio) return;

    const playing = window.NexoraAudio.isPlaying;

    toggleMusicButton.textContent = playing ? "Ⅱ" : "▶";
    musicStatus.textContent = playing
        ? "● MUSIC PLAYING"
        : "● MUSIC STOPPED";

    musicStatus.classList.toggle("stopped", !playing);
}

// Update song timeline
function updateMusicTimeline() {
    if (!audio) return;

    const duration = Math.min(audio.duration || 0, 142);
    const current = Math.min(audio.currentTime || 0, 142);

    positionSlider.max = 142;
    positionSlider.value = current;

    currentTimeText.textContent = formatTime(current);
    durationText.textContent = formatTime(142);

    // Stop playback at 2:22
    if (audio.currentTime >= 142 && !audio.paused) {
        audio.pause();
        audio.currentTime = 142;
        positionSlider.value = 142;
        currentTimeText.textContent = "2:22";
        updateMusicStatus();
    }
}

// Seek through the song
positionSlider?.addEventListener("input", () => {
    if (!audio || !Number.isFinite(audio.duration)) return;

    audio.currentTime = Number(positionSlider.value);
    currentTimeText.textContent = formatTime(audio.currentTime);
});

// Play / pause
toggleMusicButton?.addEventListener("click", async () => {
    if (!window.NexoraAudio) return;

    if (window.NexoraAudio.isPlaying) {
        window.NexoraAudio.pause();
    } else {
        await window.NexoraAudio.play();
    }

    updateMusicStatus();
});

// Restart song
restartMusicButton?.addEventListener("click", () => {
    window.NexoraAudio?.restart();
    updateMusicTimeline();
});

// Listen for music changes
if (audio) {
    audio.addEventListener("timeupdate", updateMusicTimeline);
    audio.addEventListener("loadedmetadata", updateMusicTimeline);
    audio.addEventListener("durationchange", updateMusicTimeline);
    audio.addEventListener("play", updateMusicStatus);
    audio.addEventListener("pause", updateMusicStatus);
}

updateMusicStatus();
updateMusicTimeline();

console.log("NEXORA settings system ready!");

