
/* =========================================
   NEXORA LOADING SYSTEM
========================================= */

window.startNexoraLoading = function () {

    const screen = document.getElementById("nexoraLoadingScreen");
    const progressFill = document.getElementById("loadingProgressFill");
    const percentage = document.getElementById("loadingPercentage");
    const message = document.getElementById("loadingMessage");

    if (!screen || !progressFill || !percentage || !message) {
        console.error("NEXORA Loading: Missing HTML elements.");
        return;
    }

    // Random adventure messages
    const messages = [
        "A new adventure awaits!",
        "Every world has a story. What will yours be?",
        "Explore somewhere you've never been before!",
        "Great things are waiting beyond the horizon.",
        "Your next adventure starts here!",
        "Build something amazing. Make it yours.",
        "The world is full of surprises!",
        "Take your time. Adventure is everywhere."
    ];

    message.textContent =
        messages[Math.floor(Math.random() * messages.length)];

    // Reset loading progress
    let progress = 0;
    progressFill.style.width = "0%";
    percentage.textContent = "0%";

    // Create black transition overlay
    const transition = document.createElement("div");

    Object.assign(transition.style, {
        position: "fixed",
        inset: "0",
        zIndex: "100000",
        background: "#050711",
        opacity: "0",
        transition: "opacity 0.5s ease",
        pointerEvents: "all"
    });

    document.body.appendChild(transition);

    // Fade to black
    requestAnimationFrame(() => {
        transition.style.opacity = "1";
    });

    setTimeout(() => {

        // Show loading screen
        screen.classList.remove("hidden");
        screen.style.opacity = "0";
        screen.style.transition = "opacity 0.8s ease";

        requestAnimationFrame(() => {
            screen.style.opacity = "1";
        });

        // Fade away the black screen
        transition.style.opacity = "0";

        setTimeout(() => {
            transition.remove();
        }, 850);

        // Start fake loading progress
        function updateProgress() {

            if (progress >= 100) {
                progress = 100;
                progressFill.style.width = "100%";
                percentage.textContent = "100%";
                message.textContent = "WORLD READY! YOUR ADVENTURE AWAITS!";
                return;
            }

            // Occasionally pause for a moment
            if (Math.random() < 0.12) {
                setTimeout(updateProgress, 350 + Math.random() * 650);
                return;
            }

            progress += 1;

            progressFill.style.width = progress + "%";
            percentage.textContent = progress + "%";

            // Small random delay between progress updates
            setTimeout(updateProgress, 75 + Math.random() * 45);
        }

        updateProgress();

    }, 550);
};
