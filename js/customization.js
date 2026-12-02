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
// =================================
// NEXORA — CHARACTER PREVIEW
// =================================

const originalCharacter = document.getElementById("nexoraCharacter");
const previewContainer = document.getElementById("customCharacterPreview");

if (originalCharacter && previewContainer) {

    const previewCharacter = originalCharacter.cloneNode(true);

    previewCharacter.removeAttribute("id");
    previewCharacter.id = "customCharacter";

    previewCharacter.style.position = "relative";
    previewCharacter.style.left = "auto";
    previewCharacter.style.bottom = "auto";
    previewCharacter.style.transform = "none";
    previewCharacter.style.animation = "none";
    previewCharacter.style.margin = "0 auto";

    previewContainer.appendChild(previewCharacter);
}
// =================================
// NEXORA — ACCESSORY INVENTORY
// =================================

const accessoryGrid = document.getElementById("accessoryGrid");

const accessories = [
    {
        id: "none",
        name: "NONE",
        image: null,
        locked: false
    },
    {
        id: "baseball-cap",
        name: "BASEBALL CAP",
        image: "assets/accessories/Baseball-cap.png",
        locked: false
    },
    {
        id: "helicopter-cap",
        name: "HELICOPTER CAP",
        image: "assets/accessories/helicopter-cap.png",
        locked: false
    },
    {
        id: "mystery",
        name: "MYSTERY",
        image: null,
        locked: true
    }
];

if (accessoryGrid) {

    accessories.forEach(accessory => {

        const card = document.createElement("button");

        card.className = "accessory-card";
        card.dataset.accessory = accessory.id;

        if (accessory.locked) {
            card.classList.add("locked");
        }

        if (accessory.image) {
            const image = document.createElement("img");
            image.src = accessory.image;
            image.alt = accessory.name;
            card.appendChild(image);
        } else {
            const icon = document.createElement("span");
            icon.textContent = accessory.locked ? "🔒" : "✕";
            icon.className = "accessory-icon";
            card.appendChild(icon);
        }

        const label = document.createElement("span");
        label.textContent = accessory.name;

        card.appendChild(label);

        accessoryGrid.appendChild(card);

        if (!accessory.locked) {
            card.addEventListener("click", () => {

                document.querySelectorAll(".accessory-card")
                    .forEach(item => item.classList.remove("selected"));

                card.classList.add("selected");

            });
        }

    });

}
