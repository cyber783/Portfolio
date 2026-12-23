// ===== FIREBASE CONFIG =====
// This is the ONE file you need to edit for the admin dashboard and visitor
// analytics to actually work. Everything else (admin.html, analytics-track.js,
// content-loader.js) reads the values you put here.
// Where to get these values: follow SETUP-GUIDE.txt (step 2). In short:
//   1. Go to https://console.firebase.google.com and create a free project.
//   2. In your project, click the "</>" (web app) icon to register a web app.
//   3. Firebase shows you a config object that looks just like the one below,
//      but filled in with real values instead of "YOUR_..." placeholders.
//   4. Copy YOUR values into the object below, replacing the placeholders.
// This file is loaded as a plain <script> (not a module) so the values on
// window.FIREBASE_CONFIG are available to the module scripts that need them.
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";

window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyBH6iLlzVI9YlG8Hd1IfEmmQklwHiliSW8",
  authDomain: "kaushal-s-portfolio-c8cd9.firebaseapp.com",
  projectId: "kaushal-s-portfolio-c8cd9",
  storageBucket: "kaushal-s-portfolio-c8cd9.firebasestorage.app",
  messagingSenderId: "797145304063",
  appId: "1:797145304063:web:a2fa44dc88176fefcbf5ca"
  measurementId: "G-D7BT65ZS2H"
};

// This stays false until you've replaced the placeholders above.
// All the Firebase-powered scripts check this first, so an unconfigured
// site never shows errors to visitors — it just quietly uses the
// hardcoded fallback content you already have, exactly like before.
window.FIREBASE_READY = window.FIREBASE_CONFIG.apiKey !== "AIzaSyBH6iLlzVI9YlG8Hd1IfEmmQklwHiliSW8";
// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
