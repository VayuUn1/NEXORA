
/* ==========================================
   NEXORA — MAIN SCRIPT
   Authentication + Physics Fishing Rod
========================================== */

/* SUPABASE */

const SUPABASE_URL = "https://keidqrpeoxpigqfxlhpn.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_5aRfplz-MkM8P9xxWkhtEg_2Ailtrtq";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

let currentUser = null;
let isGuest = false;


/* ==========================================
   PAGE NAVIGATION
========================================== */

function showPage(pageId) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.add("hidden");
  });

  document.getElementById(pageId).classList.remove("hidden");
}

function setMessage(id, message, color = "") {
  const element = document.getElementById(id);

  element.textContent = message;

  if (color) {
    element.style.color = color;
  }
}

function updateAccountDisplay() {
  const playButton = document.getElementById("playButton");
  const userDisplay = document.getElementById("userDisplay");

  playButton.disabled = !currentUser;

  playButton.classList.toggle(
    "is-ready",
    !!currentUser
  );

  if (currentUser) {
    userDisplay.textContent =
      "✦ " +
      (currentUser.user_metadata?.username || currentUser.email);
  } else {
    userDisplay.textContent = isGuest ? "Guest" : "";
  }
}


/* ==========================================
   HOME BUTTONS
========================================== */

document.getElementById("registerButton").addEventListener("click", () => {
  setMessage("registerMessage", "");
  showPage("registerPage");
});

document.getElementById("loginButton").addEventListener("click", () => {
  setMessage("loginMessage", "");
  showPage("loginPage");
});

document.getElementById("backFromRegister").addEventListener("click", () => {
  showPage("homePage");
});

document.getElementById("backFromLogin").addEventListener("click", () => {
  showPage("homePage");
});

document.getElementById("forgotButton").addEventListener("click", () => {
  setMessage("forgotMessage", "");
  showPage("forgotPage");
});

document.getElementById("backFromForgot").addEventListener("click", () => {
  showPage("loginPage");
});


/* ==========================================
   REGISTER
========================================== */

document.getElementById("registerForm").addEventListener("submit", async function(event) {
  event.preventDefault();

  const email =
    document.getElementById("registerEmail").value.trim();

  const username =
    document.getElementById("registerUsername").value.trim().toLowerCase();

  const password =
    document.getElementById("registerPassword").value;

  const confirmPassword =
    document.getElementById("confirmPassword").value;

  setMessage("registerMessage", "Creating your account...");

  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    setMessage(
      "registerMessage",
      "Username must be 3–20 characters: letters, numbers or underscores.",
      "red"
    );
    return;
  }

  if (password.length < 8) {
    setMessage(
      "registerMessage",
      "Password must have at least 8 characters.",
      "red"
    );
    return;
  }

  if (password !== confirmPassword) {
    setMessage(
      "registerMessage",
      "Passwords do not match.",
      "red"
    );
    return;
  }

  try {
    const { data: available, error: checkError } =
      await supabaseClient.rpc(
        "is_username_available",
        { check_username: username }
      );

    if (checkError) throw checkError;

    if (!available) {
      setMessage(
        "registerMessage",
        "That username is already taken!",
        "red"
      );
      return;
    }

    const { data, error } =
      await supabaseClient.auth.signUp({
        email,
        password,
        options: {
          data: { username }
        }
      });

    if (error) throw error;

    if (!data.session || !data.user) {
      setMessage(
        "registerMessage",
        "Account created! Please log in to continue.",
        "green"
      );
      return;
    }

    currentUser = data.user;
    isGuest = false;

    await loadProfile();

    updateAccountDisplay();
    showPage("homePage");

  } catch (error) {
    console.error("Registration error:", error);

    setMessage(
      "registerMessage",
      "Registration failed. Your email or username may already be in use.",
      "red"
    );
  }
});


/* ==========================================
   LOGIN
========================================== */

document.getElementById("loginForm").addEventListener("submit", async function(event) {
  event.preventDefault();

  const email =
    document.getElementById("loginEmail").value.trim();

  const password =
    document.getElementById("loginPassword").value;

  setMessage("loginMessage", "Logging in...");

  try {
    const { data, error } =
      await supabaseClient.auth.signInWithPassword({
        email,
        password
      });

    if (error) throw error;

    currentUser = data.user;
    isGuest = false;

    await loadProfile();

    updateAccountDisplay();
    showPage("homePage");

  } catch (error) {
    console.error("Login error:", error);

    setMessage(
      "loginMessage",
      "Invalid email or password.",
      "red"
    );
  }
});


/* ==========================================
   LOAD PROFILE
========================================== */

async function loadProfile() {
  if (!currentUser) return;

  const { data, error } = await supabaseClient
    .from("profiles")
    .select("username")
    .eq("id", currentUser.id)
    .maybeSingle();

  if (error) {
    console.error("Profile error:", error);
  }

  const username =
    data?.username ||
    currentUser.user_metadata?.username ||
    currentUser.email;

  document.getElementById("welcomeMessage").textContent =
    "Welcome, " + username + "! Your adventure awaits.";

  document.getElementById("userDisplay").textContent =
    "✦ " + username;
}


/* ==========================================
   PASSWORD RESET
========================================== */

document.getElementById("forgotForm").addEventListener("submit", async function(event) {
  event.preventDefault();

  const email =
    document.getElementById("forgotEmail").value.trim();

  setMessage("forgotMessage", "Sending reset email...");

  try {
    const { error } =
      await supabaseClient.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin
      });

    if (error) throw error;

    setMessage(
      "forgotMessage",
      "If the email is registered, a reset email will be sent.",
      "green"
    );

  } catch (error) {
    console.error(error);

    setMessage(
      "forgotMessage",
      "Could not send reset email. Please try again.",
      "red"
    );
  }
});


/* ==========================================
   GUEST MODE
========================================== */

document.getElementById("guestButton").addEventListener("click", () => {
  currentUser = null;
  isGuest = true;

  updateAccountDisplay();

  document.getElementById("welcomeMessage").textContent =
    "Welcome, Guest! Your adventure awaits.";

  showPage("worldPage");
});


/* ==========================================
   PLAY BUTTON
========================================== */

document.getElementById("playButton").addEventListener("click", () => {
  if (currentUser) {
    showPage("worldPage");
  }
});


/* ==========================================
   LOG OUT
========================================== */

document.getElementById("logoutButton").addEventListener("click", async function() {
  if (currentUser) {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
      alert("Could not log out. Please try again.");
      return;
    }
  }

  currentUser = null;
  isGuest = false;

  updateAccountDisplay();
  showPage("homePage");
});


/* ==========================================
   INITIALIZE WEBSITE
========================================== */

async function initializeNexora() {
  const { data, error } =
    await supabaseClient.auth.getSession();

  if (error) {
    console.error(error);
    return;
  }

  currentUser = data.session?.user || null;
  isGuest = false;

  updateAccountDisplay();

  if (currentUser) {
    await loadProfile();
  }

  showPage("homePage");
}

initializeNexora();


/* ==========================================
   PHYSICS-BASED FISHING ROD
========================================== */

const magicRod = document.getElementById("magicRod");

let rodDragging = false;

let rodX = magicRod.offsetLeft;
let rodY = magicRod.offsetTop;

let velocityX = 0;
let velocityY = 0;

let rotation = 0;
let angularVelocity = 0;

let pointerOffsetX = 0;
let pointerOffsetY = 0;

let previousPointerX = 0;
let previousPointerY = 0;
let previousPointerTime = 0;

let pointerVelocityX = 0;
let pointerVelocityY = 0;

let wasInWater = false;
let previousFrameTime = 0;

const WATER_LEVEL = 0.49;

const GRAVITY = 1550;
const MAX_SPEED = 2600;


/* ==========================================
   HELPER
========================================== */

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}


/* ==========================================
   PARTICLES
========================================== */

function makeParticles(x, y, type = "pixel") {
  for (let i = 0; i < 12; i++) {
    const particle = document.createElement("div");

    particle.className =
      type === "water"
        ? "water-particle"
        : "pixel-particle";

    particle.style.left = x + "px";
    particle.style.top = y + "px";

    const angle = Math.random() * Math.PI * 2;
    const distance = 15 + Math.random() * 35;

    particle.style.setProperty(
      "--dx",
      Math.cos(angle) * distance + "px"
    );

    particle.style.setProperty(
      "--dy",
      Math.sin(angle) * distance + "px"
    );

    document.body.appendChild(particle);

    setTimeout(() => particle.remove(), 900);
  }
}

function makeSplash(x) {
  makeParticles(
    x,
    window.innerHeight * WATER_LEVEL,
    "water"
  );
}


/* ==========================================
   ROD SIZE
========================================== */

function getRodSize() {
  return {
    width: magicRod.offsetWidth,
    height: magicRod.offsetHeight
  };
}


/* ==========================================
   WATER SUBMERSION
========================================== */

function getSubmersion() {
  const { height } = getRodSize();

  const waterY = window.innerHeight * WATER_LEVEL;
  const rodCenterY = rodY + height / 2;

  return clamp(
    (rodCenterY - waterY + height * 0.35) /
      (height * 0.7),
    0,
    1
  );
}


/* ==========================================
   START DRAGGING
========================================== */

magicRod.addEventListener("pointerdown", function(event) {
  event.preventDefault();

  rodDragging = true;

  velocityX = 0;
  velocityY = 0;
  angularVelocity = 0;

  const rect = magicRod.getBoundingClientRect();

  pointerOffsetX = event.clientX - rect.left;
  pointerOffsetY = event.clientY - rect.top;

  previousPointerX = event.clientX;
  previousPointerY = event.clientY;

  previousPointerTime = performance.now();

  pointerVelocityX = 0;
  pointerVelocityY = 0;

  try {
    magicRod.setPointerCapture(event.pointerId);
  } catch (error) {
    console.warn("Pointer capture unavailable:", error);
  }
});


/* ==========================================
   MOVE ROD
========================================== */

magicRod.addEventListener("pointermove", function(event) {
  if (!rodDragging) return;

  event.preventDefault();

  const now = performance.now();

  const elapsed = Math.max(
    1,
    now - previousPointerTime
  ) / 1000;

  const rawVelocityX =
    (event.clientX - previousPointerX) / elapsed;

  const rawVelocityY =
    (event.clientY - previousPointerY) / elapsed;

  pointerVelocityX =
    pointerVelocityX * 0.35 +
    rawVelocityX * 0.65;

  pointerVelocityY =
    pointerVelocityY * 0.35 +
    rawVelocityY * 0.65;

  previousPointerX = event.clientX;
  previousPointerY = event.clientY;
  previousPointerTime = now;

  rodX = event.clientX - pointerOffsetX;
  rodY = event.clientY - pointerOffsetY;

  const { width, height } = getRodSize();

  rodX = clamp(
    rodX,
    0,
    window.innerWidth - width
  );

  rodY = clamp(
    rodY,
    0,
    window.innerHeight - height
  );

  rotation = clamp(
    pointerVelocityX * 0.025 +
    pointerVelocityY * 0.009,
    -65,
    65
  );

  magicRod.style.left = rodX + "px";
  magicRod.style.top = rodY + "px";

  magicRod.style.transform =
    `rotate(${rotation}deg)`;
});


/* ==========================================
   RELEASE AND THROW
========================================== */

function releaseRod() {
  if (!rodDragging) return;

  rodDragging = false;

  velocityX = clamp(
    pointerVelocityX * 1.25,
    -MAX_SPEED,
    MAX_SPEED
  );

  velocityY = clamp(
    pointerVelocityY * 1.25,
    -MAX_SPEED,
    MAX_SPEED
  );

  angularVelocity =
    velocityX * 0.045 +
    velocityY * 0.012 +
    rotation * 1.2;
}

magicRod.addEventListener("pointerup", releaseRod);
magicRod.addEventListener("pointercancel", releaseRod);


/* ==========================================
   PHYSICS ENGINE
========================================== */

function physicsUpdate(now) {
  if (!previousFrameTime) {
    previousFrameTime = now;
  }

  const delta = Math.min(
    (now - previousFrameTime) / 1000,
    0.032
  );

  previousFrameTime = now;

  if (!rodDragging) {
    const { width, height } = getRodSize();

    // GRAVITY
    velocityY += GRAVITY * delta;

    // BUOYANCY
    const submersion = getSubmersion();

    const buoyancy = submersion * 2850;

    velocityY -= buoyancy * delta;

    // AIR RESISTANCE
    const airDrag = Math.exp(-0.22 * delta);

    velocityX *= airDrag;
    velocityY *= airDrag;

    // WATER RESISTANCE
    const waterDrag = Math.exp(
      -2.4 * submersion * delta
    );

    velocityX *= waterDrag;
    velocityY *= waterDrag;

    // ROTATION RESISTANCE
    angularVelocity *= Math.exp(
      -(0.35 + submersion * 1.8) * delta
    );

    // WATER FLOATING MOTION
    if (submersion > 0.05) {
      angularVelocity +=
        Math.sin(now / 650) *
        7 *
        submersion *
        delta;
    }

    // POSITION
    rodX += velocityX * delta;
    rodY += velocityY * delta;

    // ROTATION
    rotation += angularVelocity * delta;

    /* LEFT EDGE */

    if (rodX < 0) {
      rodX = 0;
      velocityX = Math.abs(velocityX) * 0.55;
      angularVelocity += velocityY * 0.015;
    }

    /* RIGHT EDGE */

    if (rodX + width > window.innerWidth) {
      rodX = window.innerWidth - width;
      velocityX = -Math.abs(velocityX) * 0.55;
      angularVelocity -= velocityY * 0.015;
    }

    /* TOP EDGE */

    if (rodY < 0) {
      rodY = 0;
      velocityY = Math.abs(velocityY) * 0.45;
    }

    /* BOTTOM EDGE */

    if (rodY + height > window.innerHeight) {
      rodY = window.innerHeight - height;
      velocityY = -Math.abs(velocityY) * 0.35;
    }

    /* WATER SPLASH */

    const currentSubmersion = getSubmersion();

    if (currentSubmersion > 0.08 && !wasInWater) {
      makeSplash(rodX + width * 0.65);
      wasInWater = true;
    }

    if (currentSubmersion < 0.02) {
      wasInWater = false;
    }

    /* VISUAL UPDATE */

    magicRod.style.left = rodX + "px";
    magicRod.style.top = rodY + "px";

    magicRod.style.transform =
      `rotate(${rotation}deg)`;

    magicRod.style.filter =
      `drop-shadow(3px 5px 2px #123d4b66) brightness(${
        clamp(1 - currentSubmersion * 0.45, 0.55, 1)
      })`;
  }

  requestAnimationFrame(physicsUpdate);
}


/* ==========================================
   START PHYSICS
========================================== */

requestAnimationFrame(physicsUpdate);


/* ==========================================
   RESIZE SUPPORT
========================================== */

window.addEventListener("resize", function() {
  const { width, height } = getRodSize();

  rodX = clamp(
    rodX,
    0,
    window.innerWidth - width
  );

  rodY = clamp(
    rodY,
    0,
    window.innerHeight - height
  );

  magicRod.style.left = rodX + "px";
  magicRod.style.top = rodY + "px";
});
