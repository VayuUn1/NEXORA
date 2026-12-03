
// =============================================
// NEXORA — COMPLETE CUSTOMIZATION SYSTEM
// Preview, colors, accessories, tabs and Supabase
// =============================================


// =============================================
// 1. ELEMENTS
// =============================================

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


// =============================================
// 2. CUSTOMIZATION STATE
// =============================================

let savedColor = "#ff4545";
let savedAccessory = "none";

let selectedColor = savedColor;
let selectedAccessory = savedAccessory;

let previewCharacter = null;

let flipX = 1;
let flipY = 1;

let customizationLoading = false;


// =============================================
// 3. CHARACTER PREVIEW
// =============================================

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

    previewContainer.appendChild(previewCharacter);

}


// =============================================
// 4. COLOR SYSTEM
// =============================================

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


// =============================================
// 5. ACCESSORY INVENTORY
// =============================================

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

    if (existing) existing.remove();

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


// =============================================
// 6. COLOR INVENTORY
// =============================================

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


// =============================================
// 7. TAB SWITCHING
// =============================================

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


// =============================================
// 8. CHARACTER FLIPPING
// =============================================

function updatePreviewFlip() {

    if (!previewCharacter) return;

    previewCharacter.style.transform =
        `scale(${flipX}, ${flipY})`;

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


// =============================================
// 9. LOAD SAVED APPEARANCE INTO PREVIEW
// =============================================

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


// =============================================
// 10. OPEN CUSTOMIZATION
// =============================================

if (customizationButton && customizationOverlay) {

    customizationButton.addEventListener("click", () => {

        loadSavedAppearance();

        customizationOverlay.classList.remove("hidden");

        requestAnimationFrame(() => {

            customizationOverlay.classList.add("open");

        });

    });

}


// =============================================
// 11. CLOSE WITHOUT SAVING
// =============================================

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


// =============================================
// 12. LOAD FROM SUPABASE
// =============================================

async function loadCustomizationFromSupabase(user) {

    if (!user) {

        savedColor = "#ff4545";
        savedAccessory = "none";

        applyCharacterColor(originalCharacter, savedColor);
        applyAccessory(originalCharacter, savedAccessory);

        loadSavedAppearance();

        return;

    }

    const { data, error } = await supabaseClient
        .from("profiles")
        .select("character_color, character_accessory")
        .eq("id", user.id)
        .maybeSingle();

    if (error) {

        console.error("Could not load customization:", error);

        return;

    }

    if (data) {

        const validColor = characterColors.some(color =>
            color.value === data.character_color
        );

        const validAccessory = accessories.some(item =>
            item.id === data.character_accessory &&
            !item.locked
        );

        savedColor = validColor
            ? data.character_color
            : "#ff4545";

        savedAccessory = validAccessory
            ? data.character_accessory
            : "none";

    }

    applyCharacterColor(originalCharacter, savedColor);
    applyAccessory(originalCharacter, savedAccessory);

    loadSavedAppearance();

}


// =============================================
// 13. SAVE TO SUPABASE
// =============================================

if (saveCustomization) {

    saveCustomization.addEventListener("click", async () => {

        if (customizationLoading) return;

        customizationLoading = true;
        saveCustomization.disabled = true;

        try {

            const { data: userData, error: userError } =
                await supabaseClient.auth.getUser();

            if (userError) throw userError;

            const user = userData.user;

            if (!user) {

                alert("Please log in to save your customization!");

                return;

            }

            const { data: updatedProfile, error } =
                await supabaseClient
                    .from("profiles")
                    .update({
                        character_color: selectedColor,
                        character_accessory: selectedAccessory
                    })
                    .eq("id", user.id)
                    .select("id");

            if (error) throw error;

            if (!updatedProfile || updatedProfile.length === 0) {

                throw new Error(
                    "No profile was updated. Check your profile permissions."
                );

            }

            savedColor = selectedColor;
            savedAccessory = selectedAccessory;

            applyCharacterColor(
                originalCharacter,
                savedColor
            );

            applyAccessory(
                originalCharacter,
                savedAccessory
            );

            customizationOverlay.classList.remove("open");

            setTimeout(() => {

                customizationOverlay.classList.add("hidden");

            }, 250);

            console.log("Customization saved successfully!");

        } catch (error) {

            console.error("Customization save failed:", error);

            alert(
                "Couldn't save your customization. " +
                "Check the console for details."
            );

        } finally {

            customizationLoading = false;
            saveCustomization.disabled = false;

        }

    });

}


// =============================================
// 14. INITIALIZE SUPABASE CUSTOMIZATION
// =============================================

async function initializeCustomization() {

    if (typeof supabaseClient === "undefined") {

        console.error("Supabase client not found!");

        return;

    }

    const { data, error } =
        await supabaseClient.auth.getUser();

    if (error) {

        console.error("Could not check login:", error);

        return;

    }

    await loadCustomizationFromSupabase(data.user);

}


initializeCustomization();


if (typeof supabaseClient !== "undefined") {

    supabaseClient.auth.onAuthStateChange((event, session) => {

        setTimeout(() => {

            loadCustomizationFromSupabase(
                session?.user || null
            );

        }, 0);

    });

}


console.log("NEXORA customization system loaded!");
