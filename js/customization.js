// =================================
// NEXORA — CUSTOMIZATION MENU
// =================================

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
// =================================
// CUSTOMIZATION TAB SWITCHING
// =================================

const customizationTabs = document.querySelectorAll(".custom-tab");

customizationTabs.forEach(tab => {
    tab.addEventListener("click", () => {

        // Remove active state from all tabs
        customizationTabs.forEach(button => {
            button.classList.remove("active");
        });

        // Activate clicked tab
        tab.classList.add("active");

        // Hide all tab contents
        document.querySelectorAll(".customization-tab-content")
            .forEach(content => {
                content.classList.add("hidden");
            });

        // Show selected tab content
        const selectedTab = tab.dataset.tab;

        if (selectedTab === "accessory") {
            document.getElementById("accessoryTab").classList.remove("hidden");
        }

        if (selectedTab === "color") {
            document.getElementById("colorTab").classList.remove("hidden");
        }

    });
});
