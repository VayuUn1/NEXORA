
document.addEventListener("DOMContentLoaded", () => {
    const lobby = document.getElementById("lobbyScene");
    const loading = document.getElementById("nexoraLoadingScreen");
    const worldHub = document.getElementById("worldHubOverlay");

    if (!lobby || !loading) {
        console.error("NEXORA Orientation: Missing screen elements.");
        return;
    }

    // Create orientation prompt
    const prompt = document.createElement("div");
    prompt.id = "nexoraOrientationPrompt";

    prompt.innerHTML = `
        <div class="orientation-card">
            <div class="orientation-phone">
                <svg viewBox="0 0 64 96" aria-hidden="true">
                    <rect x="7" y="3" width="50" height="90"
                        rx="9" fill="#ffffff"
                        stroke="#65caff" stroke-width="4"/>
                    <rect x="13" y="12" width="38" height="68"
                        rx="3" fill="#bceaff"/>
                    <circle cx="32" cy="86" r="3" fill="#65caff"/>
                </svg>
            </div>
            <div class="orientation-title">
                ROTATE YOUR PHONE
            </div>
            <div class="orientation-message"></div>
            <div class="orientation-hint">
                NEXORA NEEDS A DIFFERENT SCREEN SIZE
            </div>
        </div>
    `;

    document.body.appendChild(prompt);

    // Add styling
    const style = document.createElement("style");
    style.textContent = `
        #nexoraOrientationPrompt {
            position: fixed;
            inset: 0;
            z-index: 999999;
            display: none;
            align-items: center;
            justify-content: center;
            background: rgba(20, 65, 100, 0.48);
            backdrop-filter: blur(5px);
            -webkit-backdrop-filter: blur(5px);
            pointer-events: none;
            font-family: 'Outfit', sans-serif;
        }

        #nexoraOrientationPrompt.visible {
            display: flex;
        }

        .orientation-card {
            width: min(85%, 340px);
            padding: 30px 22px;
            text-align: center;
            background: linear-gradient(145deg, #ffffff, #dff5ff);
            border: 3px solid #ffffff;
            border-radius: 25px;
            box-shadow: 0 12px 35px rgba(20, 80, 130, 0.3);
            animation: orientationPop .35s ease;
        }

        .orientation-phone {
            width: 64px;
            height: 96px;
            margin: 0 auto 24px;
            animation: phoneFlip 1.8s ease-in-out infinite;
            transform-origin: center;
        }

        .orientation-phone svg {
            width: 100%;
            height: 100%;
            overflow: visible;
        }

        .orientation-title {
            color: #287db5;
            font-size: 17px;
            font-weight: 900;
            letter-spacing: 1px;
        }

        .orientation-message {
            margin-top: 10px;
            color: #174e7b;
            font-size: 15px;
            font-weight: 800;
        }

        .orientation-hint {
            margin-top: 18px;
            color: #78a9c8;
            font-size: 9px;
            font-weight: 700;
            letter-spacing: 1px;
        }

        @keyframes phoneFlip {
            0%, 15% {
                transform: rotate(0deg);
            }
            45%, 65% {
                transform: rotate(90deg);
            }
            90%, 100% {
                transform: rotate(0deg);
            }
        }

        @keyframes orientationPop {
            from {
                opacity: 0;
                transform: scale(.85);
            }
            to {
                opacity: 1;
                transform: scale(1);
            }
        }
    `;
    document.head.appendChild(style);

    const message = prompt.querySelector(".orientation-message");

    function isActive(element) {
        return element &&
            !element.classList.contains("hidden") &&
            getComputedStyle(element).display !== "none";
    }

    function updateOrientation() {
        const isLandscape = window.innerWidth > window.innerHeight;

        const inLobby = isActive(lobby) &&
            !isActive(worldHub);

        const inLoading = isActive(loading);

        let instruction = "";

        if (inLobby && isLandscape) {
            instruction = "FLIP YOUR PHONE TO PORTRAIT";
        } else if (inLoading && !isLandscape) {
            instruction = "FLIP YOUR PHONE TO LANDSCAPE";
        }

        if (instruction) {
            message.textContent = instruction;
            prompt.classList.add("visible");
        } else {
            prompt.classList.remove("visible");
        }
    }

    // Detect phone rotation
    window.addEventListener("resize", updateOrientation);
    window.addEventListener("orientationchange", updateOrientation);

    // Detect when NEXORA changes screens
    const observer = new MutationObserver(updateOrientation);

    observer.observe(document.body, {
        subtree: true,
        attributes: true,
        attributeFilter: ["class", "style"]
    });

    updateOrientation();
});
