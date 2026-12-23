// ===== LIVE CONTENT LOADER =====
// Lets the admin dashboard (admin.html) actually control what visitors see.
//
// How it works: this script checks Firestore for saved content. If it
// finds some, it replaces the matching part of the page. If Firebase isn't
// set up yet, or the database is empty, or anything fails, it does
// nothing — and the hardcoded content already sitting in the HTML (the
// stuff you can see by viewing the page source) stays exactly as it is.
// That hardcoded content is the permanent fallback, not a placeholder to
// delete — it's what keeps the site working before you've set anything up
// in the dashboard, and if the database is ever unreachable.

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, getDoc, collection, query, where, orderBy, getDocs }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

(async function loadLiveContent() {
  if (!window.FIREBASE_READY) return;

  let db;
  try {
    const app = initializeApp(window.FIREBASE_CONFIG);
    db = getFirestore(app);
  } catch (err) {
    console.info("Live content not loaded (Firebase not reachable or not set up yet).");
    return;
  }

  // ----- About text (homepage only) -----
  const aboutEl = document.getElementById("aboutContent");
  if (aboutEl) {
    try {
      const snap = await getDoc(doc(db, "content", "about"));
      if (snap.exists()) {
        const data = snap.data();
        if (Array.isArray(data.paragraphs) && data.paragraphs.length) {
          aboutEl.innerHTML = data.paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join("");
        }
      }
    } catch (err) { /* keep fallback */ }
  }

  // ----- Skills + Tools lists (homepage only) -----
  const skillsEl = document.getElementById("skillsList");
  const toolsEl = document.getElementById("toolsList");
  if (skillsEl || toolsEl) {
    try {
      const snap = await getDoc(doc(db, "content", "skills"));
      if (snap.exists()) {
        const data = snap.data();
        if (skillsEl && Array.isArray(data.skills) && data.skills.length) {
          skillsEl.innerHTML = data.skills.map(s => `<li>${escapeHtml(s)}</li>`).join("");
        }
        if (toolsEl && Array.isArray(data.tools) && data.tools.length) {
          toolsEl.innerHTML = data.tools.map(t => `<li>${escapeHtml(t)}</li>`).join("");
        }
      }
    } catch (err) { /* keep fallback */ }
  }

  // ----- Certifications & Achievements (homepage only) -----
  const certsEl = document.getElementById("certsList");
  if (certsEl) {
    try {
      const q = query(collection(db, "certifications"), orderBy("order", "asc"));
      const snap = await getDocs(q);
      if (!snap.empty) {
        certsEl.innerHTML = snap.docs.map(d => renderCertItem(d.data())).join("");
      }
    } catch (err) { /* keep fallback */ }
  }

  function renderCertItem(c) {
    const meta = [c.issuer, c.date].filter(Boolean).map(escapeHtml).join(" — ");
    const link = c.link
      ? `<a href="${escapeAttr(c.link)}">View certificate</a>`
      : "";
    return `<article class="cert-item">
      <h3>${escapeHtml(c.title || "Untitled certification")}</h3>
      ${meta ? `<p class="cert-meta">${meta}</p>` : ""}
      ${link}
    </article>`;
  }

  // ----- Project cards (domain pages only) -----
  const cardsEl = document.getElementById("projectCards");
  const domain = document.body.dataset.domain; // set on each domain page's <body>
  if (cardsEl && domain) {
    try {
      const q = query(
        collection(db, "projects"),
        where("domain", "==", domain),
        orderBy("order", "asc")
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        cardsEl.innerHTML = snap.docs.map(d => renderProjectCard(d.data())).join("");
      }
    } catch (err) { /* keep fallback */ }
  }

  function renderProjectCard(p) {
    const badge = p.status === "progress"
      ? '<span class="status-badge progress">In Progress</span>'
      : p.status === "planned"
        ? '<span class="status-badge planned">Planned</span>'
        : "";
    const link = p.link
      ? `<a href="${escapeAttr(p.link)}">${p.linkText ? escapeHtml(p.linkText) : "View project"}</a>`
      : "";
    return `<article>
      <h3>${escapeHtml(p.title || "Untitled project")} ${badge}</h3>
      <p>${escapeHtml(p.description || "")}</p>
      ${link}
    </article>`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function escapeAttr(str) {
    return escapeHtml(str).replace(/"/g, "&quot;");
  }
})();
