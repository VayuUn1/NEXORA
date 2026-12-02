
/* =========================================
   NEXORA — MAIN SCRIPT
   Authentication, navigation, rod physics,
   lobby transition, sound and eye tracking
   ========================================= */


/* =========================================
   1. SUPABASE SETUP
   ========================================= */

const SUPABASE_URL = "https://keidqrpeoxpigqfxlhpn.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_5aRfplz-MkM8P9xxWkhtEg_2Ailtrtq";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);


/* =========================================
   2. GLOBAL STATE
   ========================================= */

let currentUser = null;
let isGuest = false;
let isInLobby = false;

const pages = document.querySelectorAll(".page");

const homePage = document.getElementById("homePage");
const registerPage = document.getElementById("registerPage");
const loginPage = document.getElementById("loginPage");
const forgotPage = document.getElementById("forgotPage");
const worldPage = document.getElementById("worldPage");

const lobbyScene = document.getElementById("lobbyScene");
const transitionOverlay = document.getElementById("transitionOverlay");

const worldScene = document.querySelector(".world-scene");
const header = document.querySelector(".header");
const main = document.querySelector("main");

const userDisplay = document.getElementById("userDisplay");
const playButton = document.getElementById("playButton");


/* =========================================
   3. PAGE NAVIGATION
   ========================================= */

function showPage(pageId) {
    pages.forEach(page => {
        page.classList.remove("active");
        page.classList.add("hidden");
    });

    const selectedPage = document.getElementById(pageId);

    if (selectedPage) {
        selectedPage.classList.remove("hidden");
        selectedPage.classList.add("active");
    }
}

function updateUserInterface() {
    const isReady = Boolean(currentUser || isGuest);

    if (currentUser) {
        const username =
            currentUser.user_metadata?.username ||
            currentUser.email?.split("@")[0] ||
            "Player";

        if (userDisplay) {
            userDisplay.textContent = username;
        }
    } else if (isGuest) {
        if (userDisplay) {
            userDisplay.textContent = "Guest";
        }
    } else {
        if (userDisplay) {
            userDisplay.textContent = "";
        }
    }

    if (playButton) {
        playButton.disabled = !isReady;
        playButton.classList.toggle("play-ready", isReady);
    }
}



/* =========================================
   4. AUTHENTICATION SESSION
   ========================================= */

async function checkSession() {
    const { data, error } =
        await supabaseClient.auth.getSession();

    if (error) {
        console.error("Session error:", error.message);
        return;
    }

    currentUser = data.session?.user || null;

    updateUserInterface();
}

supabaseClient.auth.onAuthStateChange(
    (_event, session) => {
        currentUser = session?.user || null;

        if (!currentUser && !isGuest) {
            updateUserInterface();
        } else {
            updateUserInterface();
        }
    }
);

checkSession();


/* =========================================
   5. REGISTER
   ========================================= */

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async event => {
        event.preventDefault();

        const email =
            document.getElementById("registerEmail").value.trim();

        const username =
            document.getElementById("registerUsername").value.trim();

        const password =
            document.getElementById("registerPassword").value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;

        const message =
            document.getElementById("registerMessage");

        message.textContent = "";
        message.style.color = "#ff5555";

        if (!email || !username || !password || !confirmPassword) {
            message.textContent = "Please fill in every field.";
            return;
        }

        if (username.length < 3 || username.length > 16) {
            message.textContent =
                "Username must be between 3 and 16 characters.";
            return;
        }

        if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            message.textContent =
                "Username can only use letters, numbers and underscores.";
            return;
        }

        if (password.length < 6) {
            message.textContent =
                "Password must be at least 6 characters.";
            return;
        }

        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match.";
            return;
        }

        message.style.color = "#ffffff";
        message.textContent = "Checking username...";

        const { data: available, error: usernameError } =
            await supabaseClient.rpc(
                "is_username_available",
                {
                    check_username: username.toLowerCase()
                }
            );

        if (usernameError) {
            console.error(usernameError);

            message.style.color = "#ff5555";
            message.textContent =
                "Could not check username. Please try again.";
            return;
        }

        if (!available) {
            message.style.color = "#ff5555";
            message.textContent =
                "That username is already taken.";
            return;
        }

        message.style.color = "#ffffff";
        message.textContent = "Creating your account...";

        const { data, error } =
            await supabaseClient.auth.signUp({
                email: email,
                password: password,
                options: {
                    data: {
                        username: username
                    }
                }
            });

        if (error) {
            message.style.color = "#ff5555";
            message.textContent = error.message;
            return;
        }

        currentUser = data.user;
        isGuest = false;

        updateUserInterface();

        message.style.color = "#7dff9b";
        message.textContent = "Account created successfully!";

        setTimeout(() => {
            showPage("homePage");
        }, 1000);
    });
}


/* =========================================
   6. LOGIN
   ========================================= */

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async event => {
        event.preventDefault();

        const email =
            document.getElementById("loginEmail").value.trim();

        const password =
            document.getElementById("loginPassword").value;

        const message =
            document.getElementById("loginMessage");

        message.textContent = "Logging in...";
        message.style.color = "#ffffff";

        const { data, error } =
            await supabaseClient.auth.signInWithPassword({
                email: email,
                password: password
            });

        if (error) {
            message.style.color = "#ff5555";
            message.textContent =
                "Incorrect email or password.";
            return;
        }

        currentUser = data.user;
        isGuest = false;

        updateUserInterface();

        message.style.color = "#7dff9b";
        message.textContent = "Welcome back!";

        setTimeout(() => {
            showPage("homePage");
        }, 700);
    });
}


/* =========================================
   7. PASSWORD RESET
   ========================================= */

const forgotForm = document.getElementById("forgotForm");

if (forgotForm) {
    forgotForm.addEventListener("submit", async event => {
        event.preventDefault();

        const email =
            document.getElementById("forgotEmail").value.trim();

        const message =
            document.getElementById("forgotMessage");

        message.style.color = "#ffffff";
        message.textContent = "Sending reset email...";

        const { error } =
            await supabaseClient.auth.resetPasswordForEmail(
                email,
                {
                    redirectTo: window.location.origin
                }
            );

        if (error) {
            message.style.color = "#ff5555";
            message.textContent = error.message;
            return;
        }

        message.style.color = "#7dff9b";
        message.textContent =
            "If an account exists with that email, a reset link has been sent.";
    });
}


/* =========================================
   8. BUTTON NAVIGATION
   ========================================= */

document.getElementById("backFromRegister")
    ?.addEventListener("click", () => showPage("homePage"));

document.getElementById("backFromLogin")
    ?.addEventListener("click", () => showPage("homePage"));

document.getElementById("backFromForgot")
    ?.addEventListener("click", () => showPage("loginPage"));

document.getElementById("registerButton")
    ?.addEventListener("click", () => showPage("registerPage"));

document.getElementById("loginButton")
    ?.addEventListener("click", () => showPage("loginPage"));

document.getElementById("forgotButton")
    ?.addEventListener("click", () => showPage("forgotPage"));


/* =========================================
   9. GUEST MODE
   ========================================= */

document.getElementById("guestButton")
    ?.addEventListener("click", () => {
        isGuest = true;
        currentUser = null;

        updateUserInterface();

        showPage("homePage");
    });



/* =========================================
   10. LOGOUT
   ========================================= */

document.getElementById("logoutButton")
    ?.addEventListener("click", async () => {

        window.hideLobbySettings?.();
        window.stopLobbyMusic?.();

        await supabaseClient.auth.signOut();

        currentUser = null;
        isGuest = false;
        isInLobby = false;

        updateUserInterface();

        if (lobbyScene) {
            lobbyScene.classList.add("hidden");
        }

        if (worldScene) {
            worldScene.style.opacity = "";
            worldScene.style.visibility = "";
        }

        if (header) header.style.display = "";
        if (main) main.style.display = "";

        showPage("homePage");
    });

 


/* =========================================
   11. GALAXY BUTTON SOUND
   ========================================= */

function playGalaxySound() {
    const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    try {
        const audio = new AudioContextClass();

        const now = audio.currentTime;

        const master = audio.createGain();
        master.gain.setValueAtTime(0.0001, now);
        master.gain.exponentialRampToValueAtTime(
            0.22,
            now + 0.08
        );
        master.gain.exponentialRampToValueAtTime(
            0.0001,
            now + 1.6
        );

        master.connect(audio.destination);

        // Deep space-like tone
        const bass = audio.createOscillator();
        const bassGain = audio.createGain();

        bass.type = "sine";
        bass.frequency.setValueAtTime(110, now);
        bass.frequency.exponentialRampToValueAtTime(
            42,
            now + 1.4
        );

        bassGain.gain.setValueAtTime(0.5, now);
        bassGain.gain.exponentialRampToValueAtTime(
            0.0001,
            now + 1.5
        );

        bass.connect(bassGain);
        bassGain.connect(master);

        bass.start(now);
        bass.stop(now + 1.6);

        // Magical rising chime
        const chime = audio.createOscillator();
        const chimeGain = audio.createGain();

        chime.type = "triangle";
        chime.frequency.setValueAtTime(420, now);
        chime.frequency.exponentialRampToValueAtTime(
            1250,
            now + 0.55
        );
        chime.frequency.exponentialRampToValueAtTime(
            650,
            now + 1.4
        );

        chimeGain.gain.setValueAtTime(0.0001, now);
        chimeGain.gain.exponentialRampToValueAtTime(
            0.35,
            now + 0.12
        );
        chimeGain.gain.exponentialRampToValueAtTime(
            0.0001,
            now + 1.5
        );

        chime.connect(chimeGain);
        chimeGain.connect(master);

        chime.start(now);
        chime.stop(now + 1.6);

        setTimeout(() => {
            audio.close().catch(() => {});
        }, 2200);

    } catch (error) {
        console.warn("Audio could not play:", error);
    }
}


/* =========================================
   12. ENTER THE LOBBY
   ========================================= */

function wait(milliseconds) {
    return new Promise(resolve =>
        setTimeout(resolve, milliseconds)
    );
}

async function enterLobby() {
    if (isInLobby) return;

    if (!currentUser && !isGuest) {
        return;
    }

    isInLobby = true;
   window.startLobbyMusic?.();

    playGalaxySound();

    if (transitionOverlay) {
        transitionOverlay.classList.remove("hidden");
        transitionOverlay.style.opacity = "1";
    }

    // Let the screen fade to black
    await wait(1200);

    // Hide the original homepage and ocean scene
    pages.forEach(page => {
        page.classList.remove("active");
    });

    if (header) {
        header.style.display = "none";
    }

    if (main) {
        main.style.display = "none";
    }

    if (worldScene) {
        worldScene.style.opacity = "0";
        worldScene.style.visibility = "hidden";
    }

    // Reveal the new lobby
    if (lobbyScene) {
        lobbyScene.classList.remove("hidden");
        lobbyScene.style.opacity = "0";

        // Allow the browser to apply the starting opacity
        await new Promise(resolve =>
            requestAnimationFrame(() =>
                requestAnimationFrame(resolve)
            )
        );

        lobbyScene.style.opacity = "1";
    }

    // Fade away the black screen
    await wait(150);

    if (transitionOverlay) {
        transitionOverlay.style.opacity = "0";

        await wait(1250);

        transitionOverlay.classList.add("hidden");
    }

    startEyeTracking();

const gear = document.getElementById("settingsButton");

console.log("GEAR ELEMENT:", gear);

if (gear) {
    gear.classList.add("visible");
    gear.style.display = "grid";
    gear.style.visibility = "visible";
    gear.style.opacity = "1";
    gear.style.zIndex = "99999";
}
// Show character customization button
const customizationButton = document.getElementById("customizationButton");

if (customizationButton) {
    customizationButton.classList.add("visible");
}
// END OF ENTER LOBBY FUNCTION
}

// PLAY BUTTON
if (playButton) {
    playButton.addEventListener("click", enterLobby);
}


/* =========================================
   13. CHARACTER EYE TRACKING
   ========================================= */

let eyeTrackingStarted = false;

function startEyeTracking() {
    if (eyeTrackingStarted) return;

    eyeTrackingStarted = true;

    const character =
        document.getElementById("nexoraCharacter");

    const pupils =
        document.querySelectorAll(".character-pupil");

    if (!character || pupils.length === 0) return;

    let targetX = 0;
    let targetY = 0;

    let currentX = 0;
    let currentY = 0;

    document.addEventListener("pointermove", event => {
        const rect = character.getBoundingClientRect();

        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const distanceX = event.clientX - centerX;
        const distanceY = event.clientY - centerY;

        const maxMovement = 5;

        targetX = Math.max(
            -maxMovement,
            Math.min(maxMovement, distanceX / 35)
        );

        targetY = Math.max(
            -maxMovement,
            Math.min(maxMovement, distanceY / 35)
        );
    });

    function animateEyes() {
        currentX += (targetX - currentX) * 0.12;
        currentY += (targetY - currentY) * 0.12;

        pupils.forEach(pupil => {
            pupil.style.transform =
                `translate(${currentX}px, ${currentY}px)`;
        });

        requestAnimationFrame(animateEyes);
    }

    animateEyes();
}


/* =========================================
   14. FISHING ROD PHYSICS
   ========================================= */

const magicRod = document.getElementById("magicRod");

if (magicRod) {
    let rodX = 0;
    let rodY = 0;

    let velocityX = 0;
    let velocityY = 0;

    let rotation = 0;
    let angularVelocity = 0;

    let pointerX = 0;
    let pointerY = 0;

    let pointerVelocityX = 0;
    let pointerVelocityY = 0;

    let lastPointerX = 0;
    let lastPointerY = 0;
    let lastPointerTime = 0;

    let dragging = false;
    let initialized = false;

    const GRAVITY = 1550;
    const MAX_SPEED = 2600;
    const WATER_LEVEL = 0.49;

    const getWaterY = () =>
        window.innerHeight * WATER_LEVEL;

    function initializeRod() {
        const rect = magicRod.getBoundingClientRect();

        rodX = rect.left;
        rodY = rect.top;

        magicRod.style.position = "fixed";
        magicRod.style.left = rodX + "px";
        magicRod.style.top = rodY + "px";

        initialized = true;
    }

    function getRodHeight() {
        return magicRod.offsetHeight || 100;
    }

    function getRodWidth() {
        return magicRod.offsetWidth || 100;
    }

    function getSubmersion() {
        const waterY = getWaterY();
        const rodBottom = rodY + getRodHeight();

        return Math.max(
            0,
            Math.min(
                1,
                (rodBottom - waterY) / getRodHeight()
            )
        );
    }

    function limitSpeed() {
        const speed = Math.hypot(velocityX, velocityY);

        if (speed > MAX_SPEED) {
            const scale = MAX_SPEED / speed;

            velocityX *= scale;
            velocityY *= scale;
        }
    }

    function updateRodAppearance(submersion) {
        magicRod.style.left = rodX + "px";
        magicRod.style.top = rodY + "px";

        magicRod.style.transform =
            `rotate(${rotation}deg)`;

        const darkness = submersion * 0.28;

        magicRod.style.filter =
            `brightness(${1 - darkness})`;
    }

    function makeSplash(x, y) {
        if (!worldScene) return;

        for (let i = 0; i < 7; i++) {
            const particle = document.createElement("div");

            const angle = Math.random() * Math.PI * 2;
            const distance = 15 + Math.random() * 35;

            particle.style.position = "fixed";
            particle.style.left = x + "px";
            particle.style.top = y + "px";
            particle.style.width = "6px";
            particle.style.height = "6px";
            particle.style.borderRadius = "50%";
            particle.style.background = "#b7f4ff";
            particle.style.pointerEvents = "none";
            particle.style.zIndex = "25";
            particle.style.boxShadow =
                "0 0 8px rgba(180,240,255,.8)";

            worldScene.appendChild(particle);

            particle.animate(
                [
                    {
                        transform: "translate(0, 0) scale(1)",
                        opacity: 1
                    },
                    {
                        transform:
                            `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance - 20}px) scale(0)`,
                        opacity: 0
                    }
                ],
                {
                    duration: 450 + Math.random() * 250,
                    easing: "ease-out"
                }
            );

            setTimeout(() => particle.remove(), 800);
        }
    }

    function startDragging(event) {
        if (!initialized) initializeRod();

        dragging = true;

        magicRod.setPointerCapture?.(event.pointerId);

        pointerX = event.clientX;
        pointerY = event.clientY;

        lastPointerX = pointerX;
        lastPointerY = pointerY;
        lastPointerTime = performance.now();

        pointerVelocityX = 0;
        pointerVelocityY = 0;

        velocityX = 0;
        velocityY = 0;
        angularVelocity = 0;

        magicRod.style.cursor = "grabbing";

        event.preventDefault();
    }

    function moveDragging(event) {
        if (!dragging) return;

        const now = performance.now();
        const elapsed = Math.max(
            0.001,
            (now - lastPointerTime) / 1000
        );

        pointerX = event.clientX;
        pointerY = event.clientY;

        pointerVelocityX =
            (pointerX - lastPointerX) / elapsed;

        pointerVelocityY =
            (pointerY - lastPointerY) / elapsed;

        rodX = pointerX - getRodWidth() / 2;
        rodY = pointerY - getRodHeight() / 2;

        const targetRotation =
            Math.max(
                -65,
                Math.min(65, pointerVelocityX * 0.025)
            );

        rotation +=
            (targetRotation - rotation) * 0.25;

        lastPointerX = pointerX;
        lastPointerY = pointerY;
        lastPointerTime = now;

        updateRodAppearance(getSubmersion());

        event.preventDefault();
    }

    function stopDragging(event) {
        if (!dragging) return;

        dragging = false;

        velocityX = pointerVelocityX * 0.85;
        velocityY = pointerVelocityY * 0.85;

        angularVelocity =
            Math.max(
                -360,
                Math.min(360, pointerVelocityX * 0.12)
            );

        magicRod.style.cursor = "grab";

        try {
            magicRod.releasePointerCapture?.(event.pointerId);
        } catch (_) {}

        limitSpeed();
    }

    magicRod.addEventListener("pointerdown", startDragging);
    magicRod.addEventListener("pointermove", moveDragging);
    magicRod.addEventListener("pointerup", stopDragging);
    magicRod.addEventListener("pointercancel", stopDragging);

    magicRod.addEventListener("dragstart", event => {
        event.preventDefault();
    });

    let previousFrame = performance.now();

    function physicsLoop(now) {
        requestAnimationFrame(physicsLoop);

        if (!initialized) {
            initializeRod();
            return;
        }

        const delta = Math.min(
            (now - previousFrame) / 1000,
            0.035
        );

        previousFrame = now;

        if (dragging) return;

        const submersion = getSubmersion();

        // Gravity
        velocityY += GRAVITY * delta;

        // Buoyancy
        if (submersion > 0) {
            velocityY -=
                submersion * 2850 * delta;

            // Water resistance
            const waterDrag = Math.pow(
                0.08,
                submersion * delta
            );

            velocityX *= waterDrag;
            velocityY *= waterDrag;

            angularVelocity *=
                Math.pow(0.08, submersion * delta);
        }

        // Air resistance
        velocityX *= Math.pow(0.995, delta * 60);
        velocityY *= Math.pow(0.999, delta * 60);

        // Angular resistance
        angularVelocity *= Math.pow(0.985, delta * 60);

        rotation += angularVelocity * delta;

        // Gentle floating motion
        if (submersion > 0) {
            velocityY +=
                Math.sin(now * 0.004) *
                submersion *
                22 *
                delta;
        }

        rodX += velocityX * delta;
        rodY += velocityY * delta;

        // Screen edges
        const maxX =
            window.innerWidth - getRodWidth();

        if (rodX < 0) {
            rodX = 0;
            velocityX = Math.abs(velocityX) * 0.55;
        }

        if (rodX > maxX) {
            rodX = maxX;
            velocityX = -Math.abs(velocityX) * 0.55;
        }

        // Top edge
        if (rodY < 0) {
            rodY = 0;
            velocityY = Math.abs(velocityY) * 0.45;
        }

        // Water splash
        if (
            submersion > 0 &&
            Math.abs(velocityY) > 300 &&
            Math.random() < 0.045
        ) {
            makeSplash(
                rodX + getRodWidth() / 2,
                getWaterY()
            );
        }

        limitSpeed();

        updateRodAppearance(submersion);
    }

    requestAnimationFrame(physicsLoop);

    window.addEventListener("resize", () => {
        if (!initialized) return;

        rodX = Math.min(
            rodX,
            window.innerWidth - getRodWidth()
        );

        rodY = Math.min(
            rodY,
            window.innerHeight - getRodHeight()
        );

        updateRodAppearance(getSubmersion());
    });
}


/* =========================================
   15. INITIAL PAGE
   ========================================= */

showPage("homePage");
updateUserInterface();

console.log("NEXORA loaded successfully!");

// Compatibility with the existing HTML buttons

window.continueAsGuest = function () {
    isGuest = true;
    currentUser = null;
    updateUserInterface();
    showPage("homePage");
};

window.logout = async function () {
   window.hideLobbySettings?.();
   window.stopLobbyMusic?.();
    await supabaseClient.auth.signOut();

    currentUser = null;
    isGuest = false;
    isInLobby = false;

    if (lobbyScene) lobbyScene.classList.add("hidden");

    if (worldScene) {
        worldScene.style.opacity = "";
        worldScene.style.visibility = "";
    }

    if (header) header.style.display = "";
    if (main) main.style.display = "";

    updateUserInterface();
    showPage("homePage");
};
