
/* =========================================
   NEXORA WORLD HUB
   Opening, closing and tab navigation
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const mapButton = document.getElementById("worldMapButton");
    const overlay = document.getElementById("worldHubOverlay");
    const closeButton = document.getElementById("closeWorldHub");
    const tabs = document.querySelectorAll(".world-hub-tab");
    const search = document.getElementById("worldSearch");
    const content = document.getElementById("worldHubContent");

    if (!mapButton || !overlay || !closeButton) {
        console.error("World Hub: Required HTML elements were not found.");
        return;
    }

    // OPEN WORLD HUB
    mapButton.addEventListener("click", () => {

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
