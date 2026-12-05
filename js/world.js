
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

    // MOVE WORLD CONTENT OUTSIDE THE OLD MENU PAGE
    overlay.appendChild(content);

    // GIVE IT ITS OWN DISPLAY LAYER
    Object.assign(content.style, {
        position: "absolute",
        top: "105px",
        left: "0",
        right: "0",
        bottom: "0",
        width: "100%",
        height: "auto",
        maxWidth: "none",
        padding: "0",
        margin: "0",
        overflow: "hidden",
        zIndex: "3"
    });

    // KEEP THE TOOLBAR ABOVE THE WORLD CONTENT
    if (toolbar) {
        toolbar.style.position = "relative";
        toolbar.style.zIndex = "4";
    }

    const lobbyButtons = [
        settingsButton,
        customizationButton
    ].filter(Boolean);

    lobbyButtons.forEach(button => {
        button.style.transition =
            "opacity 0.3s ease, transform 0.3s ease";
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

        content.innerHTML = `
            <div class="nexora-sky">

                <div class="nexora-cloud cloud-one"></div>
                <div class="nexora-cloud cloud-two"></div>
                <div class="nexora-cloud cloud-three"></div>
                <div class="nexora-cloud cloud-four"></div>

                <div class="nexora-world-scroll">

                    <button class="nexora-island-card"
                            id="nexoraIslandCard">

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

        const island = document.getElementById("nexoraIslandCard");

        island.addEventListener("click", () => {
            island.classList.add("is-selected");
            console.log("NEXORA ISLAND selected!");
        });
    }

    // OPEN MAP
    mapButton.addEventListener("click", () => {

        hideLobbyButtons();

        overlay.classList.remove("hidden");
        overlay.classList.remove("is-closing");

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

    // SWITCH TABS
    tabs.forEach(tab => {

        tab.addEventListener("click", () => {

            tabs.forEach(item => {
                item.classList.remove("active");
            });

            tab.classList.add("active");

            const selected = tab.dataset.worldTab;
            const info = tabMessages[selected];

            if (!info) return;

            if (search) search.value = "";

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

});
