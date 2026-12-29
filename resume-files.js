// ===== UPLOADED PDF RESUMES =====
// Shows a download button for each PDF you uploaded in the dashboard.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { RESUME_SLOTS } from "./resume-slots.js";

function download(file, label) {
  const binary = atob(file.data);
  const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "Kaushal_Rana_" + label.replace(/[^A-Za-z0-9]+/g, "_") + ".pdf";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

async function load() {
  if (!window.FIREBASE_READY) return;
  const db = getFirestore(initializeApp(window.FIREBASE_CONFIG));
  const holder = document.getElementById("pdfUploads");
  for (const slot of RESUME_SLOTS) {
    try {
      const snap = await getDoc(doc(db, "content", slot.id));
      const file = snap.exists() ? snap.data() : null;
      // "JVBER" is how every PDF starts once stored.
      if (!file || typeof file.data !== "string" || !file.data.startsWith("JVBER")) continue;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn";
      button.textContent = "Download " + slot.label.toLowerCase();
      button.addEventListener("click", () => {
        try { download(file, slot.label); }
        catch (err) { document.getElementById("pdfStatus").textContent = "That file couldn't be opened."; }
      });
      holder.appendChild(button);
      const fallback = document.getElementById("pdfFallback");
      if (fallback) fallback.remove();
    } catch (err) { /* the page itself and Print still work */ }
  }
}
load();
