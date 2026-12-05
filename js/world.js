alert("WORLD.JS IS RUNNING!");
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

    if (!mapButton || !overlay || !closeButton) {
        console.error("World Hub: Required HTML elements were not found.");
        return;
    }

    const lobbyButtons = [
        settingsButton,
        customizationButton
    ].filter(Boolean);

    lobbyButtons.forEach(button => {
        button.style.transition = "opacity 0.3s ease, transform 0.3s ease";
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

    // OPEN WORLD HUB
    mapButton.addEventListener("click", () => {
       alert("MAP BUTTON CLICKED!");
       alert(typeof showNexoraWorld);
       showNexoraWorld();
       
        hideLobbyButtons();

        overlay.classList.remove("hidden");
        overlay.classList.remove("is-closing");

        requestAnimationFrame(() => {
            overlay.classList.add("is-opening");
        });
    });

    // CLOSE WORLD HUB
    closeButton.addEventListener("click", () => {
        overlay.classList.remove("is-opening");
        overlay.classList.add("is-closing");

        setTimeout(() => {
            overlay.classList.add("hidden");
            overlay.classList.remove("is-closing");
            showLobbyButtons();
        }, 450);
    });

    // TAB INFORMATION
    const tabMessages = {
        nexora: {
            title: "NEXORA WORLD",
            description: "Explore official worlds created by NEXORA."
        },
        custom: {
            title: "CUSTOM WORLD",
            description: "Discover worlds published by the community."
        },
        your: {
            title: "YOUR WORLD",
            description: "Your creations will live here."
        }
    };

    // ISLAND CLICK SOUND
    // Uses the existing lobby music only as a fallback-free setup.
    // We'll connect the galaxy click sound when its file is available.
    let islandSound = null;

    // CREATE NEXORA WORLD SCREEN
    function showNexoraWorld() {
       console.log("NEXORA WORLD SCREEN LOADED");
        content.innerHTML = `
            <div class="nexora-sky">
                <div class="nexora-cloud cloud-one"></div>
                <div class="nexora-cloud cloud-two"></div>
                <div class="nexora-cloud cloud-three"></div>
                <div class="nexora-cloud cloud-four"></div>

                <div class="nexora-world-scroll">

                    <button class="nexora-island-card" id="nexoraIslandCard">
                        <img
                            src="https://placehold.co/420x300/png"
                            alt="NEXORA floating island"
                            class="nexora-island-image"
                        >
                        <span class="nexora-island-name">NEXORA ISLAND</span>
                    </button>

                </div>
            </div>
        `;
       content.style.background = "red";
content.style.zIndex = "9999";
alert(content.innerHTML.includes("nexora-sky"));
        const island = document.getElementById("nexoraIslandCard");

        island.addEventListener("click", () => {
            island.classList.add("is-selected");

            // Galaxy click sound will be connected here later.
            console.log("NEXORA ISLAND selected!");
        });
       alert("ISLAND SCREEN CREATED!");
    }

    // SWITCH TABS
    tabs.forEach(tab => {
        tab.addEventListener("click", () => {

            tabs.forEach(item => item.classList.remove("active"));
            tab.classList.add("active");

            const selected = tab.dataset.worldTab;
            const info = tabMessages[selected];

            if (!info) return;

            search.value = "";

            if (selected === "nexora") {
                showNexoraWorld();
            } else {
                content.innerHTML = `
                    <h1>${info.title}</h1>
                    <p>${info.description}</p>
                `;
            }
        });
    });
// LOAD DEFAULT TAB WHEN WORLD HUB OPENS
showNexoraWorld();
});
