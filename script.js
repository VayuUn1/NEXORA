
const SUPABASE_URL = "https://keidqrpeoxpigqfxlhpn.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_5aRfplz-MkM8P9xxWkhtEg_2Ailtrtq";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

let currentUser = null;
let isGuest = false;

function showPage(pageId) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.add("hidden");
  });

  document.getElementById(pageId).classList.remove("hidden");
}

function setMessage(id, message, color = "") {
  const element = document.getElementById(id);
  element.textContent = message;
  element.style.color = color;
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

// REGISTER

document.getElementById("registerForm").addEventListener("submit", async function(event) {
  event.preventDefault();

  const email = document.getElementById("registerEmail").value.trim();
  const username = document.getElementById("registerUsername").value.trim().toLowerCase();
  const password = document.getElementById("registerPassword").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  setMessage("registerMessage", "Creating your account...");

  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    setMessage("registerMessage", "Username must be 3–20 characters: letters, numbers or underscores.", "red");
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
      setMessage("registerMessage", "Account created, but no login session was returned. Please try logging in.", "orange");
      return;
    }

    currentUser = data.user;
    isGuest = false;

    await loadProfile();
    updateAccountDisplay();

    // Return to homepage instead of opening the world page
    showPage("homePage");

  } catch (error) {
    console.error("Registration error:", error);
    setMessage("registerMessage", "Registration failed. Your email or username may already be in use.", "red");
  }
});

// LOGIN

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

    // Return to homepage instead of opening the world page
    showPage("homePage");

  } catch (error) {
    console.error("Login error:", error);
    setMessage("loginMessage", "Invalid email or password.", "red");
  }
});

// LOAD PROFILE

async function loadProfile() {
  if (!currentUser) return;

  const { data, error } = await supabaseClient
    .from("profiles")
    .select("username")
    .eq("id", currentUser.id)
    .maybeSingle();

  if (error) console.error("Profile error:", error);

  const username =
    data?.username ||
    currentUser.user_metadata?.username ||
    currentUser.email;

  document.getElementById("welcomeMessage").textContent =
    "Welcome, " + username + "! Your adventure awaits.";
  
  document.getElementById("userDisplay").textContent = "✦ " + username;
}

// FORGOT PASSWORD

document.getElementById("forgotForm").addEventListener("submit", async function(event) {
  event.preventDefault();

  const email = document.getElementById("forgotEmail").value.trim();

  setMessage("forgotMessage", "Sending reset email...");

  try {
    const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin
    });

    if (error) throw error;

    setMessage("forgotMessage", "If the email is registered, a reset email will be sent.", "green");

  } catch (error) {
    console.error(error);
    setMessage("forgotMessage", "Could not send reset email. Please try again.", "red");
  }
});

// GUEST MODE

function continueAsGuest() {
  currentUser = null;
  isGuest = true;

  updateAccountDisplay();

  document.getElementById("welcomeMessage").textContent =
    "Welcome, Guest! Your adventure awaits.";

  showPage("worldPage");
}

// PLAY

document.getElementById("playButton").addEventListener("click", function() {
  if (currentUser) {
    showPage("worldPage");
  }
});

// LOGOUT

async function logout() {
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
}

// RESTORE SESSION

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

  // Always start on the homepage
  showPage("homePage");
}

initializeNexora();
