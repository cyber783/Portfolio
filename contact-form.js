// ===== CONTACT FORM =====
// Runs on the homepage only. Saves a message to Firestore so you can read
// it later in admin.html — nobody but you (signed in) can read messages
// back, even though anyone can send one. See firestore.rules.
//
// If Firebase isn't set up yet, the form shows a clear message telling the
// visitor to use the email/LinkedIn links above instead, rather than
// silently doing nothing when they click Send.

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const form = document.getElementById("contactForm");
if (form) {
  const statusEl = document.getElementById("contactStatus");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    statusEl.hidden = false;

    // Honeypot: people never see this field, so only bots fill it.
    if (document.getElementById("contactWebsite").value) { form.reset(); statusEl.textContent = "Message sent."; return; }

    if (!window.FIREBASE_READY) {
      statusEl.textContent = "This form isn't connected yet — please use the email or LinkedIn link above instead.";
      statusEl.style.color = "#ff2a6d";
      return;
    }

    const name = document.getElementById("contactName").value.trim();
    const email = document.getElementById("contactEmail").value.trim();
    const message = document.getElementById("contactMessage").value.trim();

    statusEl.textContent = "Sending…";
    statusEl.style.color = "#9bbfb2";

    try {
      const app = initializeApp(window.FIREBASE_CONFIG);
      const db = getFirestore(app);
      await addDoc(collection(db, "messages"), {
        name, email, message,
        read: false,
        timestamp: serverTimestamp()
      });
      statusEl.textContent = "Message sent — thank you! I'll get back to you soon.";
      statusEl.style.color = "#00e08a";
      form.reset();
    } catch (err) {
      statusEl.textContent = "Couldn't send right now — please use the email link above instead.";
      statusEl.style.color = "#ff2a6d";
    }
  });
}
