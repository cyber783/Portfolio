// ===== VISITOR ANALYTICS LOGGER =====
// Runs on every public page. Logs one small, anonymous "visit" record to
// your Firestore database so you can see it later in admin.html.
//
// Privacy note: this only records the page name, when it was viewed, where
// the visitor came from (referrer), their browser/device type, and their
// screen size and language — the same basic things most analytics tools
// record. It does NOT collect names, emails, exact location, or anything
// that identifies a specific person.
//
// If Firebase hasn't been set up yet (see firebase-config.js), this script
// quietly does nothing — it never breaks the page or shows an error to
// a visitor.

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp, doc, getDoc }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

(async function trackVisit() {
  if (!window.FIREBASE_READY) return; // not configured yet — stay silent

  try {
    const app = initializeApp(window.FIREBASE_CONFIG);
    const db = getFirestore(app);

    // A light, readable device guess from the browser's user-agent string.
    // Not perfectly precise (no analytics tool's guess ever is), just
    // enough to show a rough "mobile vs desktop" / browser split later.
    const ua = navigator.userAgent;
    const device = /Mobi|Android/i.test(ua) ? "Mobile" : "Desktop";
    let browser = "Other";
    if (ua.includes("Edg/")) browser = "Edge";
    else if (ua.includes("Chrome/")) browser = "Chrome";
    else if (ua.includes("Firefox/")) browser = "Firefox";
    else if (ua.includes("Safari/")) browser = "Safari";

    // Switched off in the dashboard? Then record nothing.
    const features = await getDoc(doc(db, "content", "features")).catch(() => null);
    if (features && features.exists() && (features.data().off || []).includes("analytics")) return;

    await addDoc(collection(db, "visits"), {
      page: (document.title || location.pathname).slice(0, 150),
      path: (location.pathname.replace(/^\//, "") || "index.html").slice(0, 300),
      referrer: (document.referrer || "direct").slice(0, 500),
      device,
      browser,
      language: (navigator.language || "unknown").slice(0, 35),
      screenWidth: window.screen.width,
      screenHeight: window.screen.height,
      timestamp: serverTimestamp()
    });
  } catch (err) {
    // Fails silently on purpose — a visitor should never see a broken
    // page just because analytics couldn't log. Logged quietly for you,
    // the site owner, if you open the console yourself.
    console.info("Analytics not recorded (Firebase not reachable or not set up yet).");
  }
})();
