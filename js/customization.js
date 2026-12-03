
// =========================================
// NEXORA — COMPLETE CHARACTER CUSTOMIZATION
// =========================================


// =========================================
// 1. ELEMENTS
// =========================================

const customizationButton =
    document.getElementById("customizationButton");

const customizationOverlay =
    document.getElementById("customizationOverlay");

const closeCustomization =
    document.getElementById("closeCustomization");

const saveCustomization =
    document.getElementById("saveCustomization");

const accessoryGrid =
    document.getElementById("accessoryGrid");

const colorGrid =
    document.getElementById("colorGrid");

const originalCharacter =
    document.getElementById("nexoraCharacter");

const previewContainer =
    document.getElementById("customCharacterPreview");


// =========================================
// 2. SAVED CUSTOMIZATION
// =========================================

let savedColor = "#ff4545";
let savedAccessory = "none";

let selectedColor = savedColor;
let selectedAccessory = savedAccessory;

let previewCharacter = null;

let flipX = 1;
let flipY = 1;


// =========================================
// 3. CHARACTER PREVIEW
// =========================================

if (originalCharacter && previewContainer) {

    previewCharacter = originalCharacter.cloneNode(true);

    previewCharacter.removeAttribute("id");
    previewCharacter.id = "customCharacter";

    previewCharacter.style.position = "relative";
    previewCharacter.style.left = "auto";
    previewCharacter.style.bottom = "auto";
    previewCharacter.style.margin = "0 auto";
    previewCharacter.style.animation = "none";
    previewCharacter.style.transform = "none";
previewCharacter.style.left = "auto";
previewCharacter.style.margin = "0 auto";

    previewContainer.appendChild(previewCharacter);
}


// =========================================
// 4. COLOR SYSTEM
// =========================================

function darkerColor(hex, amount = 65) {

    const number = parseInt(hex.replace("#", ""), 16);

    const r = Math.max(0, (number >> 16) - amount);
    const g = Math.max(0, ((number >> 8) & 255) - amount);
    const b = Math.max(0, (number & 255) - amount);

    return `rgb(${r}, ${g}, ${b})`;
}


function applyCharacterColor(character, color) {

    if (!character) return;

    const outline = darkerColor(color, 65);

    const body =
        character.querySelector(".character-body");

    const legs =
        character.querySelectorAll(".character-leg");

    const eyes =
        character.querySelectorAll(".character-eye");

    if (body) {

        body.style.background = color;
        body.style.borderColor = outline;

        body.style.boxShadow = `
            inset -8px -9px 0 rgba(0,0,0,.12),
            inset 7px 7px 0 rgba(255,255,255,.2),
            0 8px 0 rgba(120, 30, 40, .15)
        `;
    }

    legs.forEach(leg => {

        leg.style.background = color;
        leg.style.borderColor = outline;

    });

    eyes.forEach(eye => {

        eye.style.borderColor = outline;

    });
}


// =========================================
// TAB SWITCHING
// =========================================

const customizationTabs =
    document.querySelectorAll(".custom-tab");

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
            document.getElementById("accessoryTab")
                ?.classList.remove("hidden");
        }

        if (selectedTab === "color") {
            document.getElementById("colorTab")
                ?.classList.remove("hidden");
        }

    });

});

// =========================================
// 5. ACCESSORY SYSTEM
// =========================================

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


function applyAccessory(character, accessoryId) {

    if (!character) return;

    const body =
        character.querySelector(".character-body");

    if (!body) return;

    const existing =
        body.querySelector(".preview-accessory");

    if (existing) {
        existing.remove();
    }

    if (accessoryId === "none") return;

    const accessory = accessories.find(item =>
        item.id === accessoryId
    );

    if (!accessory || accessory.locked || !accessory.image) {
        return;
    }

    const image = document.createElement("img");

    image.className = "preview-accessory";
    image.src = accessory.image;
    image.alt = accessory.name;

    body.appendChild(image);
}


// Create accessory cards

if (accessoryGrid) {

    accessories.forEach(accessory => {

        const card = document.createElement("button");

        card.type = "button";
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

            icon.textContent =
                accessory.locked ? "🔒" : "✕";

            icon.className = "accessory-icon";

            card.appendChild(icon);

        }

        const label = document.createElement("span");

        label.textContent = accessory.name;

        card.appendChild(label);

        accessoryGrid.appendChild(card);

        if (!accessory.locked) {

            card.addEventListener("click", () => {

                selectedAccessory = accessory.id;

                updateAccessorySelection();

                applyAccessory(
                    previewCharacter,
                    selectedAccessory
                );

            });

        }

    });

}


function updateAccessorySelection() {

    document.querySelectorAll(".accessory-card")
        .forEach(card => {

            card.classList.toggle(
                "selected",
                card.dataset.accessory === selectedAccessory
            );

        });

}


// =========================================
// 6. COLOR INVENTORY
// =========================================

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


// Create color cards

if (colorGrid) {

    characterColors.forEach(color => {

        const card = document.createElement("button");

        card.type = "button";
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

            selectedColor = color.value;

            updateColorSelection();

            applyCharacterColor(
                previewCharacter,
                selectedColor
            );

        });

    });

}


function updateColorSelection() {

    document.querySelectorAll(".color-card")
        .forEach(card => {

            card.classList.toggle(
                "selected",
                card.dataset.color === selectedColor
            );

        });

}


// =========================================
// 7. FLIP BUTTONS
// =========================================

function updatePreviewFlip() {

    if (!previewCharacter) return;

    previewCharacter.style.transform =
        `translateX(-50%) scale(${flipX}, ${flipY})`;

}


document.getElementById("flipHorizontal")
    ?.addEventListener("click", () => {

        flipX *= -1;

        updatePreviewFlip();

    });


document.getElementById("flipVertical")
    ?.addEventListener("click", () => {

        flipY *= -1;

        updatePreviewFlip();

    });


// =========================================
// 8. LOAD SAVED APPEARANCE INTO PREVIEW
// =========================================

function loadSavedAppearance() {

    selectedColor = savedColor;
    selectedAccessory = savedAccessory;

    flipX = 1;
    flipY = 1;

    applyCharacterColor(
        previewCharacter,
        savedColor
    );

    applyAccessory(
        previewCharacter,
        savedAccessory
    );

    updateColorSelection();
    updateAccessorySelection();
    updatePreviewFlip();

}


// =========================================
// 9. OPEN CUSTOMIZATION
// =========================================

if (customizationButton && customizationOverlay) {

    customizationButton.addEventListener("click", () => {

        loadSavedAppearance();

        customizationOverlay.classList.remove("hidden");

        requestAnimationFrame(() => {

            customizationOverlay.classList.add("open");

        });

    });

}


// =========================================
// 10. CLOSE WITHOUT SAVING
// =========================================

function closeCustomizationMenu() {

    loadSavedAppearance();

    customizationOverlay.classList.remove("open");

    setTimeout(() => {

        customizationOverlay.classList.add("hidden");

    }, 250);

}


if (closeCustomization) {

    closeCustomization.addEventListener(
        "click",
        closeCustomizationMenu
    );

}


// =========================================
// 11. SAVE CUSTOMIZATION
// =========================================

if (saveCustomization) {

    saveCustomization.addEventListener("click", () => {

        // Save the selected choices

        savedColor = selectedColor;
        savedAccessory = selectedAccessory;

        // Apply color to the real lobby character

        applyCharacterColor(
            originalCharacter,
            savedColor
        );

        // Apply accessory to the real lobby character

        applyAccessory(
            originalCharacter,
            savedAccessory
        );

        // Close menu

        customizationOverlay.classList.remove("open");

        setTimeout(() => {

            customizationOverlay.classList.add("hidden");

        }, 250);

    });

}


// =========================================
// 12. INITIAL PREVIEW
// =========================================

loadSavedAppearance();

console.log("NEXORA customization system loaded!");
