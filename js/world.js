
/* =========================================
   NEXORA WORLD HUB
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const mapButton = document.getElementById("worldMapButton");
    const overlay = document.getElementById("worldHubOverlay");
    const closeButton = document.getElementById("closeWorldHub");

    const settingsButton = document.getElementById("settingsButton");
    const customizationButton = document.getElementById("customizationButton");

    const tabs = document.querySelectorAll(".world-hub-tab");
    const search = document.getElementById("worldSearch");
    const content = document.getElementById("worldHubContent");
    const toolbar = document.querySelector(".world-hub-toolbar");

    if (!mapButton || !overlay || !closeButton || !content) {
        console.error("World Hub: Missing HTML elements.");
        return;
    }

    // CREATE AN INDEPENDENT WORLD SCREEN
    const worldScreen = document.createElement("div");
    worldScreen.id = "nexoraWorldScreen";

    Object.assign(worldScreen.style, {
        position: "absolute",
        top: "110px",
        left: "0",
        right: "0",
        bottom: "0",
        zIndex: "3",
        overflow: "hidden",
        display: "none",
        background: "linear-gradient(180deg, #70c9f5, #a4e0fa 55%, #d5f2ff)"
    });

    overlay.appendChild(worldScreen);

    // HIDE OLD CONTENT
    content.style.display = "none";

    // KEEP NAVIGATION ABOVE WORLD SCREEN
    if (toolbar) {
        toolbar.style.position = "relative";
        toolbar.style.zIndex = "5";
    }

    const lobbyButtons = [
        settingsButton,
        customizationButton
    ].filter(Boolean);

    lobbyButtons.forEach(button => {
        button.style.transition = "opacity .3s ease, transform .3s ease";
    });

    function hideLobbyButtons() {
        lobbyButtons.forEach(button => {
            button.style.opacity = "0";
            button.style.transform = "translateY(-8px)";
            button.style.pointerEvents = "none";

            setTimeout(() => {
                button.style.visibility = "hidden";
            }, 300);
        });
    }

    function showLobbyButtons() {
        lobbyButtons.forEach(button => {
            button.style.visibility = "visible";
            button.style.opacity = "0";
            button.style.pointerEvents = "auto";
            button.style.transform = "translateY(-8px)";
        });

        requestAnimationFrame(() => {
            lobbyButtons.forEach(button => {
                button.style.opacity = "1";
                button.style.transform = "translateY(0)";
            });
        });
    }

    // NEXORA WORLD SCREEN
    function showNexoraWorld() {

        worldScreen.style.display = "block";

        worldScreen.innerHTML = `
            <div class="nexora-sky">

                <div class="nexora-cloud cloud-one"></div>
                <div class="nexora-cloud cloud-two"></div>
                <div class="nexora-cloud cloud-three"></div>
                <div class="nexora-cloud cloud-four"></div>

                <div class="nexora-world-scroll">

                    <button class="nexora-island-card" id="nexoraIslandCard">

                        <img
                            src="assets/worlds/nexora-island.png"
                            alt="NEXORA floating island"
                            class="nexora-island-image"
                        >

                        <span class="nexora-island-name">
                            NEXORA WORLD
                        </span>

                    </button>

                </div>
            </div>
        `;

        


// WORLD SELECTION SYSTEM
const worldCards = worldScreen.querySelectorAll(".nexora-island-card");

const playButton = document.createElement("button");
playButton.className = "nexora-play-button";
playButton.textContent = "PLAY";
playButton.type = "button";

worldScreen.appendChild(playButton);

// PLAY SOUND
const playSound = new Audio("assets/sounds/island-select.mp3");
playSound.volume = 0.65;

// WORLD SELECTION
worldCards.forEach(card => {

    card.addEventListener("click", () => {

        const alreadySelected = card.classList.contains("is-selected");

        // Deselect all worlds
        worldCards.forEach(world => {
            world.classList.remove("is-selected");
        });

        // Select clicked world unless already selected
        if (!alreadySelected) {
            card.classList.add("is-selected");
        }

        // Show or hide PLAY
        playButton.classList.toggle("visible", !alreadySelected);

    });

});

// PLAY BUTTON
playButton.addEventListener("click", (event) => {

    // Prevent this click from affecting world selection
    event.stopPropagation();

    playSound.currentTime = 0;

    playSound.play().catch(error => {
        console.log("PLAY sound error:", error);
    });

    console.log("PLAY clicked!");

});
