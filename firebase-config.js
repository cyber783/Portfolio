// ===== FIREBASE CONFIG =====
// This is the ONE file you need to edit for the admin dashboard and visitor
// analytics to actually work. Everything else (admin.html, analytics-track.js,
// content-loader.js) reads the values you put here.
//
// Where to get these values: follow SETUP-GUIDE.txt (step 2). In short:
//   1. Go to https://console.firebase.google.com and create a free project.
//   2. In your project, click the "</>" (web app) icon to register a web app.
//   3. Firebase shows you a config object that looks just like the one below,
//      but filled in with real values instead of "YOUR_..." placeholders.
//   4. Copy YOUR values into the object below, replacing the placeholders.
//
// This file is loaded as a plain <script> (not a module) so the values on
// window.FIREBASE_CONFIG are available to the module scripts that need them.

window.FIREBASE_CONFIG = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// This stays false until you've replaced the placeholders above.
// All the Firebase-powered scripts check this first, so an unconfigured
// site never shows errors to visitors — it just quietly uses the
// hardcoded fallback content you already have, exactly like before.
window.FIREBASE_READY = window.FIREBASE_CONFIG.apiKey !== "YOUR_API_KEY";
