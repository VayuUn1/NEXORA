
/* =========================================
   NEXORA WORLD HUB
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

    // OPEN WORLD HUB — CONNECTION TEST
mapButton.addEventListener("click", () => {
    alert("MAP BUTTON CONNECTED!");
});

    // CLOSE WORLD HUB
    closeButton.addEventListener("click", () => {
        overlay.classList.add("hidden");
    });

    // SWITCH TABS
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

    tabs.forEach(tab => {
        tab.addEventListener("click", () => {

            tabs.forEach(item => item.classList.remove("active"));
            tab.classList.add("active");

            const selected = tab.dataset.worldTab;
            const info = tabMessages[selected];

            search.value = "";

            content.innerHTML = `
                <h3>${info.title}</h3>
                <p>${info.description}</p>
            `;
        });
    });

});

