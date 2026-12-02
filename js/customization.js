// =================================
// NEXORA — CUSTOMIZATION MENU
// =================================
console.log("NEXORA CUSTOMIZATION LOADED!");
const customizationButton = document.getElementById("customizationButton");
const customizationOverlay = document.getElementById("customizationOverlay");
const closeCustomization = document.getElementById("closeCustomization");

// OPEN MENU
if (customizationButton && customizationOverlay) {
    customizationButton.addEventListener("click", () => {
        customizationOverlay.classList.remove("hidden");

        requestAnimationFrame(() => {
            customizationOverlay.classList.add("open");
        });
    });
}

// CLOSE MENU
if (closeCustomization && customizationOverlay) {
    closeCustomization.addEventListener("click", () => {
        customizationOverlay.classList.remove("open");

        setTimeout(() => {
            customizationOverlay.classList.add("hidden");
        }, 250);
    });
}
