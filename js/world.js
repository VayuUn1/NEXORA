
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

    // PREPARE BUTTON FADE
    lobbyButtons.forEach(button => {
        button.style.transition = "opacity 0.3s ease, transform 0.3s ease";
    });

    // HIDE LOBBY BUTTONS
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

    // SHOW LOBBY BUTTONS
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

    // TAB CONTENT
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

            search.value = "";

            content.innerHTML = `
                <h1>${info.title}</h1>
                <p>${info.description}</p>
            `;

        });

    });

});
