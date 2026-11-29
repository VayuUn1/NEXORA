
// =====================================
// NEXORA - Website interactions
// =====================================

// Demo account state
let currentUser = null;

// Navigate between pages
function showPage(pageId) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active");
  });

  const selectedPage = document.getElementById(pageId);

  if (selectedPage) {
    selectedPage.classList.add("active");
  }

  window.scrollTo(0, 0);
}

// Password visibility
function togglePassword(inputId, button) {
  const input = document.getElementById(inputId);

  if (!input) return;

  if (input.type === "password") {
    input.type = "text";
    button.textContent = "Hide";
  } else {
    input.type = "password";
    button.textContent = "Show";
  }
}

// Update PLAY button
function updatePlayButton() {
  const playButton = document.getElementById("playButton");
  const playMessage = document.getElementById("playMessage");

  if (!playButton || !playMessage) return;

  if (currentUser) {
    playButton.disabled = false;
    playMessage.textContent =
      "Your adventure is ready. Let's play!";
  } else {
    playButton.disabled = true;
    playMessage.textContent =
      "Login or register to unlock your world.";
  }
}

// Register account (DEMO ONLY)
function register(event) {
  event.preventDefault();

  const email = document.getElementById("regEmail").value.trim();
  const name = document.getElementById("regName").value.trim();
  const password = document.getElementById("regPassword").value;
  const confirmPassword =
    document.getElementById("confirmPassword").value;

  if (password !== confirmPassword) {
    alert("Your passwords do not match!");
    return;
  }

  if (password.length < 8) {
    alert("Please use at least 8 characters for your password.");
    return;
  }

  // Temporary demo session.
  // This does NOT create a real account.
  currentUser = {
    name: name,
    email: email
  };

  alert("Welcome to NEXORA, " + name + "!");

  updatePlayButton();
  showPage("home");
}

// Login (DEMO ONLY)
function login(event) {
  event.preventDefault();

  const name = document.getElementById("loginName").value.trim();
  const email = document.getElementById("loginEmail").value.trim();

  // Temporary demo session.
  // No real password authentication yet.
  currentUser = {
    name: name,
    email: email
  };

  alert("Welcome back, " + name + "!");

  updatePlayButton();
  showPage("home");
}

// Guest access
function playGuest() {
  currentUser = null;

  const welcomeName = document.getElementById("welcomeName");

  welcomeName.textContent =
    "You're exploring NEXORA as a guest. Some features are restricted.";

  showPage("world");
}

// Play
function playGame() {
  if (!currentUser) {
    alert("Please login or register first!");
    return;
  }

  const welcomeName = document.getElementById("welcomeName");

  welcomeName.textContent =
    "Welcome, " + currentUser.name + "! Your adventure begins now.";

  showPage("world");
}

// Forgot password (DEMO ONLY)
function forgotPassword(event) {
  event.preventDefault();

  alert(
    "Password recovery is not connected yet. " +
    "We'll add secure email verification later!"
  );
}

// Initial setup
updatePlayButton();
