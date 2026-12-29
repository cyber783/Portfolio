// ===== ADMIN LOGIN =====
// This page only handles signing in. Once you're signed in successfully,
// it sends you to admin-dashboard.html — the actual dashboard (analytics,
// content editors, messages) lives there, not here. Keeping login and the
// dashboard as two separate pages means nobody ever sees dashboard markup
// unless Firebase has actually confirmed they're signed in.

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  initializeAuth, browserSessionPersistence, signInWithEmailAndPassword, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const loginForm = document.getElementById("loginForm");
const setupWarning = document.getElementById("setupWarning");
const loginError = document.getElementById("loginError");

if (!window.FIREBASE_READY) {
  setupWarning.hidden = false;
  loginForm.querySelector("button").disabled = true;
} else {
  const app = initializeApp(window.FIREBASE_CONFIG);
  // Sign-in lasts only for this tab: close it and you're signed out.
  const auth = initializeAuth(app, { persistence: browserSessionPersistence });

  // Already signed in (e.g. you came back to this page with an active
  // session)? Skip straight to the dashboard instead of showing the form.
  onAuthStateChanged(auth, (user) => {
    if (user) {
      window.location.href = "admin-dashboard.html";
    }
  });

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginError.hidden = true;
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // onAuthStateChanged above fires as soon as this succeeds and
      // redirects to admin-dashboard.html — nothing else to do here.
    } catch (err) {
      loginError.textContent = "Sign-in failed: " + friendlyAuthError(err.code);
      loginError.hidden = false;
    }
  });
}

function friendlyAuthError(code) {
  if (code === "auth/invalid-credential" || code === "auth/wrong-password") return "wrong email or password.";
  if (code === "auth/user-not-found") return "no account with that email. Create it in the Firebase console first.";
  if (code === "auth/too-many-requests") return "too many attempts — wait a bit and try again.";
  return code || "unknown error.";
}
