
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
                            NEXORA ISLAND
                        </span>

                    </button>

                </div>
            </div>
        `;

        
// WORLD SELECTION SYSTEM
const worldCards = worldScreen.querySelectorAll(".nexora-island-card");

const worldSound = new Audio("assets/sounds/island-select.mp3");
worldSound.volume = 0.65;

worldCards.forEach(card => {

    card.addEventListener("click", () => {

        const alreadySelected = card.classList.contains("is-selected");

        // Deselect every world first
        worldCards.forEach(world => {
            world.classList.remove("is-selected");
        });

        // Select the clicked world unless it was already selected
        if (!alreadySelected) {
            card.classList.add("is-selected");
            console.log("World selected!");
        } else {
            console.log("World deselected!");
        }

        // Play selection sound
        worldSound.currentTime = 0;
        worldSound.play().catch(error => {
            console.log("World sound could not play:", error);
        });

    });

});

    }

    // OTHER WORLD CATEGORIES
    const tabMessages = {
        custom: {
            title: "CUSTOM WORLD",
            description: "Discover worlds published by the community."
        },
        your: {
            title: "YOUR WORLD",
            description: "Your creations will live here."
        }
    };

    // OPEN MAP
    mapButton.addEventListener("click", () => {

        hideLobbyButtons();

        overlay.classList.remove("hidden");
        overlay.classList.remove("is-closing");

        tabs.forEach(tab => {
            tab.classList.toggle(
                "active",
                tab.dataset.worldTab === "nexora"
            );
        });

        showNexoraWorld();

        requestAnimationFrame(() => {
            overlay.classList.add("is-opening");
        });
    });

    // CLOSE MAP
    closeButton.addEventListener("click", () => {

        overlay.classList.remove("is-opening");
        overlay.classList.add("is-closing");

        setTimeout(() => {
            overlay.classList.add("hidden");
            overlay.classList.remove("is-closing");

            worldScreen.style.display = "none";

            showLobbyButtons();
        }, 450);
    });

    // SWITCH TABS
    tabs.forEach(tab => {

        tab.addEventListener("click", () => {

            tabs.forEach(item => item.classList.remove("active"));
            tab.classList.add("active");

            const selected = tab.dataset.worldTab;

            if (search) search.value = "";

            if (selected === "nexora") {
                showNexoraWorld();
                return;
            }

            const info = tabMessages[selected];

            if (!info) return;

            worldScreen.style.display = "block";

            worldScreen.innerHTML = `
                <div style="
                    position:absolute;
                    left:6%;
                    bottom:15%;
                    color:white;
                    font-family:Outfit,sans-serif;
                    text-shadow:0 3px 12px rgba(0,0,0,.5);
                ">
                    <h1>${info.title}</h1>
                    <p>${info.description}</p>
                </div>
            `;
        });
    });

});
