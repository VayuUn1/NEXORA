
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

        customizationTabs.forEach(button => {
            button.classList.remove("active");
        });

        tab.classList.add("active");

        document.querySelectorAll(".customization-tab-content")
            .forEach(content => {
                content.classList.add("hidden");
            });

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

let previewCharacter = null;

if (originalCharacter && previewContainer) {
    previewCharacter = originalCharacter.cloneNode(true);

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
    { id: "none", name: "NONE", image: null, locked: false },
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
    { id: "mystery", name: "MYSTERY", image: null, locked: true }
];


// =================================
// EQUIP ACCESSORY ON PREVIEW
// =================================

let equippedAccessory = null;

function applyAccessory(accessory) {

    if (!previewCharacter) return;

    const characterBody =
        previewCharacter.querySelector(".character-body");

    if (!characterBody) {
        console.warn("Character body not found.");
        return;
    }

    let cap = characterBody.querySelector(".preview-accessory");

    if (!accessory || accessory.id === "none") {
        if (cap) cap.remove();
        equippedAccessory = null;
        return;
    }

    if (!cap) {
        cap = document.createElement("img");
        cap.className = "preview-accessory";

        characterBody.appendChild(cap);
    }

    cap.src = accessory.image;
    cap.alt = accessory.name;

    equippedAccessory = accessory.id;
}


// =================================
// CREATE ACCESSORY CARDS
// =================================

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

                applyAccessory(accessory);
            });
        }
    });

    const noneCard = accessoryGrid.querySelector(
        '[data-accessory="none"]'
    );

    if (noneCard) noneCard.classList.add("selected");
}

// =================================
// NEXORA — COLOR INVENTORY
// =================================

const colorGrid = document.getElementById("colorGrid");

const characterColors = [
    { name: "RED", value: "#ff4545" },
    { name: "ORANGE", value: "#ff9638" },
    { name: "YELLOW", value: "#ffd83d" },
    { name: "GREEN", value: "#42c96b" },
    { name: "BLUE", value: "#438fff" },
    { name: "PURPLE", value: "#a66bff" },
    { name: "PINK", value: "#ff83bd" },
    { name: "WHITE", value: "#ffffff" },
    { name: "BLACK", value: "#30343b" },
    { name: "CYAN", value: "#42dce8" }
];

if (colorGrid) {
    characterColors.forEach(color => {
        const card = document.createElement("button");

        card.className = "color-card";
        card.dataset.color = color.value;

        const swatch = document.createElement("span");
        swatch.className = "color-swatch";
        swatch.style.backgroundColor = color.value;

        const label = document.createElement("span");
        label.textContent = color.name;

        card.appendChild(swatch);
        card.appendChild(label);
        colorGrid.appendChild(card);

        card.addEventListener("click", () => {
            document.querySelectorAll(".color-card")
                .forEach(item => item.classList.remove("selected"));

            card.classList.add("selected");

            const body = previewCharacter?.querySelector(".character-body");

            if (body) {
                body.style.background = color.value;
            }
        });
    });

    colorGrid.querySelector('[data-color="#ff4545"]')
        ?.classList.add("selected");
}
// =================================
// CHARACTER PREVIEW FLIPPING
// =================================

let flipX = 1;
let flipY = 1;

function updatePreviewFlip() {
    if (!previewCharacter) return;

    previewCharacter.style.transform =
        `scale(${flipX}, ${flipY})`;
}

document.getElementById("flipHorizontal")?.addEventListener("click", () => {
    flipX *= -1;
    updatePreviewFlip();
});

document.getElementById("flipVertical")?.addEventListener("click", () => {
    flipY *= -1;
    updatePreviewFlip();
});
