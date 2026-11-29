
// ==========================================
// NEXORA — SUPABASE CONNECTION
// ==========================================

const SUPABASE_URL = "https://keidqrpeoxpigqfxlhpn.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_5aRfplz-MkM8P9xxWkhtEg_2Ailtrtq";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

// ==========================================
// PAGE NAVIGATION
// ==========================================

function showPage(pageId) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.add("hidden");
  });

  document.getElementById(pageId).classList.remove("hidden");
}

function setMessage(elementId, message, color = "") {
  const element = document.getElementById(elementId);
  element.textContent = message;
  element.style.color = color;
}

// ==========================================
// ACCOUNT DISPLAY
// ==========================================

let currentUser = null;
let isGuest = false;

function updateAccountDisplay() {
  const playButton = document.getElementById("playButton");
  const userDisplay = document.getElementById("userDisplay");

  if (currentUser) {
    playButton.disabled = false;
    playButton.style.opacity = "1";
    playButton.style.cursor = "pointer";

    userDisplay.textContent =
      "Logged in as " +
      (currentUser.user_metadata?.username || currentUser.email);
  } else {
    playButton.disabled = true;
    playButton.style.opacity = "0.5";
    playButton.style.cursor = "not-allowed";

    userDisplay.textContent = isGuest ? "Guest" : "";
  }
}

// ==========================================
// REGISTER
// ==========================================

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
      "Username must be 3–20 characters using letters, numbers, or underscores.",
      "red"
    );
    return;
  }

  if (password.length < 8) {
    setMessage("registerMessage", "Password must be at least 8 characters.", "red");
    return;
  }

  if (password !== confirmPassword) {
    setMessage("registerMessage", "Passwords do not match.", "red");
    return;
  }

  try {
    // Check whether username is available
    const { data: available, error: checkError } =
      await supabaseClient.rpc("is_username_available", {
        check_username: username
      });

    if (checkError) throw checkError;

    if (!available) {
      setMessage("registerMessage", "That username is already taken!", "red");
      return;
    }

    // Create account
    const { data, error } = await supabaseClient.auth.signUp({
      email: email,
      password: password,
      options: {
        data: {
          username: username
        }
      }
    });

    if (error) throw error;

    if (data.session) {
      currentUser = data.user;
      isGuest = false;
      updateAccountDisplay();

      setMessage("registerMessage", "Account created successfully!", "green");

      await loadProfile();
      showPage("worldPage");
    } else {
      setMessage(
        "registerMessage",
        "Account created! Check your email to confirm your account before logging in.",
        "green"
      );
    }

  } catch (error) {
    console.error("Registration error:", error);

    setMessage(
      "registerMessage",
      "Registration failed. Your email or username may already be in use. Please try again.",
      "red"
    );
  }
});

// ==========================================
// LOGIN
// ==========================================

document.getElementById("loginForm").addEventListener("submit", async function(event) {
  event.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  setMessage("loginMessage", "Logging in...");

  try {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email: email,
      password: password
    });

    if (error) throw error;

    currentUser = data.user;
    isGuest = false;

    updateAccountDisplay();
    await loadProfile();

    showPage("worldPage");

  } catch (error) {
    console.error("Login error:", error);

    setMessage(
      "loginMessage",
      "Invalid email or password. Please try again.",
      "red"
    );
  }
});

// ==========================================
// LOAD PROFILE
// ==========================================

async function loadProfile() {
  if (!currentUser) return;

  const { data, error } = await supabaseClient
    .from("profiles")
    .select("username")
    .eq("id", currentUser.id)
    .maybeSingle();

  if (error) {
    console.error("Profile loading error:", error);
  }

  const username =
    data?.username ||
    currentUser.user_metadata?.username ||
    currentUser.email;

  document.getElementById("welcomeMessage").textContent =
    "Welcome, " + username + "!";

  document.getElementById("userDisplay").textContent =
    "Logged in as " + username;
}

// ==========================================
// FORGOT PASSWORD
// ==========================================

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
      "If the email is registered, a password reset email will be sent.",
      "green"
    );

  } catch (error) {
    console.error("Password reset error:", error);

    setMessage(
      "forgotMessage",
      "Could not send reset email. Please try again later.",
      "red"
    );
  }
});

// ==========================================
// GUEST MODE
// ==========================================

function continueAsGuest() {
  currentUser = null;
  isGuest = true;

  updateAccountDisplay();

  document.getElementById("welcomeMessage").textContent =
    "Welcome, Guest! Explore NEXORA.";

  showPage("worldPage");
}

// ==========================================
// PLAY
// ==========================================

document.getElementById("playButton").addEventListener("click", function() {
  if (currentUser) {
    showPage("worldPage");
  }
});

// ==========================================
// LOGOUT
// ==========================================

async function logout() {
  if (currentUser) {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
      console.error("Logout error:", error);
      alert("Could not log out. Please try again.");
      return;
    }
  }

  currentUser = null;
  isGuest = false;

  updateAccountDisplay();
  showPage("homePage");
}

// ==========================================
// RESTORE EXISTING LOGIN SESSION
// ==========================================

async function initializeNexora() {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    console.error("Session error:", error);
    return;
  }

  currentUser = data.session?.user || null;
  isGuest = false;

  updateAccountDisplay();

  if (currentUser) {
    await loadProfile();
    showPage("worldPage");
  } else {
    showPage("homePage");
  }
}

initializeNexora();
