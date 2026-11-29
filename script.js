
const SUPABASE_URL = "https://keidqrpeoxpigqfxlhpn.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_5aRfplz-MkM8P9xxWkhtEg_2Ailtrtq";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

let currentUser = null;
let isGuest = false;

/* PAGE NAVIGATION */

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
  playButton.classList.toggle("is-ready", !!currentUser);

  if (currentUser) {
    userDisplay.textContent =
      "✦ " + (currentUser.user_metadata?.username || currentUser.email);
  } else {
    userDisplay.textContent = isGuest ? "Guest" : "";
  }
}

/* HOME BUTTONS */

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

/* REGISTER */

document.getElementById("registerForm").addEventListener("submit", async function(event) {
  event.preventDefault();

  const email = document.getElementById("registerEmail").value.trim();
  const username = document.getElementById("registerUsername").value.trim().toLowerCase();
  const password = document.getElementById("registerPassword").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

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
    setMessage("registerMessage", "Password must have at least 8 characters.", "red");
    return;
  }

  if (password !== confirmPassword) {
    setMessage("registerMessage", "Passwords do not match.", "red");
    return;
  }

  try {
    const { data: available, error: checkError } =
      await supabaseClient.rpc("is_username_available", {
        check_username: username
      });

    if (checkError) throw checkError;

    if (!available) {
      setMessage("registerMessage", "That username is already taken!", "red");
      return;
    }

    const { data, error } = await supabaseClient.auth.signUp({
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

/* LOGIN */

document.getElementById("loginForm").addEventListener("submit", async function(event) {
  event.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  setMessage("loginMessage", "Logging in...");

  try {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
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
    setMessage("loginMessage", "Invalid email or password.", "red");
  }
});

/* LOAD PROFILE */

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

  document.getElementById("userDisplay").textContent = "✦ " + username;
}

/* PASSWORD RESET */

document.getElementById("forgotForm").addEventListener("submit", async function(event) {
  event.preventDefault();

  const email = document.getElementById("forgotEmail").value.trim();

  setMessage("forgotMessage", "Sending reset email...");

  try {
    const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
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

/* GUEST MODE */

document.getElementById("guestButton").addEventListener("click", () => {
  currentUser = null;
  isGuest = true;

  updateAccountDisplay();

  document.getElementById("welcomeMessage").textContent =
    "Welcome, Guest! Your adventure awaits.";

  showPage("worldPage");
});

/* PLAY */

document.getElementById("playButton").addEventListener("click", () => {
  if (currentUser) {
    showPage("worldPage");
  }
});

/* LOG OUT */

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

/* INITIALIZE WEBSITE */

async function initializeNexora() {
  const { data, error } = await supabaseClient.auth.getSession();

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

/* =================================
   SECRET DRAGGABLE FISHING ROD
================================= */

const magicRod = document.getElementById("magicRod");

let rodDragging = false;
let rodWasWet = false;
let rodAnimating = false;
let lastImpactTime = 0;

const WATER_LEVEL = 0.49;

/* PARTICLES */

function makeParticles(x, y, type = "pixel") {
  for (let i = 0; i < 12; i++) {
    const particle = document.createElement("div");

    particle.className =
      type === "water" ? "water-particle" : "pixel-particle";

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

/* ROD COLLISIONS */

function rodTouchesMenu(x, y) {
  const activePage = document.querySelector(".page:not(.hidden)");

  if (!activePage) return false;

  const menu = activePage.getBoundingClientRect();

  const rodWidth = magicRod.offsetWidth;
  const rodHeight = magicRod.offsetHeight;

  return (
    x < menu.right &&
    x + rodWidth > menu.left &&
    y < menu.bottom &&
    y + rodHeight > menu.top
  );
}

function rodTouchesWater(y) {
  return (
    y + magicRod.offsetHeight * 0.55 >=
    window.innerHeight * WATER_LEVEL
  );
}

function splashRod() {
  const rect = magicRod.getBoundingClientRect();

  makeSplash(rect.left + rect.width * 0.65);
}

/* UNDERWATER ANIMATION */

function animateRodUnderwater() {
  if (rodAnimating || !rodWasWet) return;

  rodAnimating = true;

  const startY = magicRod.offsetTop;

  const sinkY = Math.min(
    window.innerHeight - magicRod.offsetHeight,
    startY + 32
  );

  const floatY = Math.max(0, startY - 18);

  magicRod.style.transition = "top 1s ease-in, filter 1s ease-in";

  magicRod.style.top = sinkY + "px";

  magicRod.style.filter =
    "brightness(.45) drop-shadow(3px 5px 2px #123d4b66)";

  setTimeout(() => {
    magicRod.style.transition =
      "top 2.2s ease-out, filter 2.2s ease-out";

    magicRod.style.top = floatY + "px";

    magicRod.style.filter =
      "brightness(1) drop-shadow(3px 5px 2px #123d4b66)";

    setTimeout(() => {
      magicRod.style.transition = "";
      rodAnimating = false;
      rodWasWet = false;
    }, 2300);

  }, 1000);
}

/* START DRAGGING */

magicRod.addEventListener("pointerdown", function(event) {
  if (rodAnimating) return;

  event.preventDefault();

  rodDragging = true;

  magicRod.style.transition = "";

  const rect = magicRod.getBoundingClientRect();

  magicRod.dataset.offsetX = event.clientX - rect.left;
  magicRod.dataset.offsetY = event.clientY - rect.top;

  try {
    magicRod.setPointerCapture(event.pointerId);
  } catch (error) {
    console.warn("Pointer capture unavailable:", error);
  }
});

/* MOVE ROD */

magicRod.addEventListener("pointermove", function(event) {
  if (!rodDragging || rodAnimating) return;

  event.preventDefault();

  const offsetX = Number(magicRod.dataset.offsetX);
  const offsetY = Number(magicRod.dataset.offsetY);

  let newX = event.clientX - offsetX;
  let newY = event.clientY - offsetY;

  const oldX = magicRod.offsetLeft;
  const oldY = magicRod.offsetTop;

  const maxX = window.innerWidth - magicRod.offsetWidth;
  const maxY = window.innerHeight - magicRod.offsetHeight;

  let hitEdge = false;

  /* SCREEN EDGE COLLISION */

  if (newX < 0 || newX > maxX) {
    newX = Math.max(0, Math.min(maxX, newX));
    hitEdge = true;
  }

  if (newY < 0 || newY > maxY) {
    newY = Math.max(0, Math.min(maxY, newY));
    hitEdge = true;
  }

  if (hitEdge) {
    const now = Date.now();

    if (now - lastImpactTime > 180) {
      makeParticles(event.clientX, event.clientY);

      magicRod.classList.remove("edge-hit");
      void magicRod.offsetWidth;
      magicRod.classList.add("edge-hit");

      lastImpactTime = now;
    }
  }

  /* MENU COLLISION */

  if (rodTouchesMenu(newX, newY)) {
    newX = oldX;
    newY = oldY;

    const now = Date.now();

    if (now - lastImpactTime > 180) {
      makeParticles(event.clientX, event.clientY);
      lastImpactTime = now;
    }
  }

  magicRod.style.left = newX + "px";
  magicRod.style.top = newY + "px";

  /* WATER COLLISION */

  const isWet = rodTouchesWater(newY);

  if (isWet && !rodWasWet) {
    splashRod();
    rodWasWet = true;
  }
});

/* RELEASE ROD */

function releaseRod() {
  if (!rodDragging) return;

  rodDragging = false;

  if (rodWasWet) {
    animateRodUnderwater();
  }
}

magicRod.addEventListener("pointerup", releaseRod);
magicRod.addEventListener("pointercancel", releaseRod);

/* KEEP ROD INSIDE SCREEN */

window.addEventListener("resize", function() {
  const maxX = window.innerWidth - magicRod.offsetWidth;
  const maxY = window.innerHeight - magicRod.offsetHeight;

  const x = Math.max(0, Math.min(maxX, magicRod.offsetLeft));
  const y = Math.max(0, Math.min(maxY, magicRod.offsetTop));

  magicRod.style.left = x + "px";
  magicRod.style.top = y + "px";
});
