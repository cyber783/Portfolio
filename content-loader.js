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

  // ----- Skill groups (homepage only) -----
  if (document.getElementById("toolsList")) {
    try {
      const snap = await getDoc(doc(db, "content", "skills"));
      if (snap.exists()) {
        const data = snap.data();
        for (const key of ["tools", "languages", "web", "platforms"]) {
          const el = document.getElementById(key + "List");
          if (el && Array.isArray(data[key]) && data[key].length) {
            el.innerHTML = data[key].map(v => `<li>${escapeHtml(v)}</li>`).join("");
          }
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

  // ----- Project cards (homepage and domain pages) -----
  // Filter by domain only and sort here: filtering AND ordering inside the
  // query would need a hand-made Firestore index, and fail without one.
  async function fetchProjects(domain) {
    const snap = await getDocs(query(collection(db, "projects"), where("domain", "==", domain)));
    return snap.docs.map(d => d.data())
      .filter(p => p.status !== "planned")          // unfinished work stays private
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  const cardsEl = document.getElementById("projectCards");
  const domain = document.body.dataset.domain;
  if (cardsEl && domain) {
    try {
      const items = await fetchProjects(domain);
      if (items.length) cardsEl.innerHTML = items.map(renderProjectCard).join("");
    } catch (err) { /* keep fallback */ }
  }

  const writeupCards = document.getElementById("writeupCards");
  if (writeupCards) {
    try {
      const items = await fetchProjects("writeup");
      if (items.length) {
        writeupCards.innerHTML = items.map(renderProjectCard).join("");
        const section = document.getElementById("writeups");
        section.hidden = false;
        section.classList.add("visible");
      }
    } catch (err) { /* section stays hidden */ }
  }

  const alsoDesign = document.getElementById("alsoDesign");
  if (alsoDesign) {
    try {
      if ((await fetchProjects("graphic")).length) {
        alsoDesign.innerHTML = '<a href="graphic-design.html">Graphic design</a>';
      }
    } catch (err) { /* stays plain text */ }
  }

  function renderProjectCard(p) {
    const badge = p.status === "progress" ? '<span class="status-badge progress">In Progress</span>' : "";
    const meta = (label, value) => value
      ? `<p class="proj-meta"><strong>${label}:</strong> ${escapeHtml(value)}</p>` : "";
    const button = (url, text, extra) => url
      ? `<a class="btn btn-small ${extra}" href="${escapeAttr(url)}" target="_blank" rel="noopener">${escapeHtml(text)}</a>` : "";
    return `<article>
      <h3>${escapeHtml(p.title || "Untitled project")} ${badge}</h3>
      <p>${escapeHtml(p.description || "")}</p>
      ${meta("Tech", p.tech)}${meta("My role", p.role)}
      <div class="proj-links">${button(p.link, p.linkText || "View project", "")}${button(p.link2, p.link2Text || "Live demo", "btn-outline")}</div>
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
