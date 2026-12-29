// ===== LIVE CONTENT LOADER =====
// Fetches what you saved in the admin dashboard and puts it into SITE_DATA.
// If Firebase is unreachable, the built-in text simply stays.

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, getDoc, collection, query, orderBy, getDocs }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const data = window.SITE_DATA;

async function loadLiveContent() {
  if (!window.FIREBASE_READY) return;
  let db;
  try { db = getFirestore(initializeApp(window.FIREBASE_CONFIG)); }
  catch (err) { return; }

  const read = async (name) => {
    const snap = await getDoc(doc(db, "content", name));
    return snap.exists() ? snap.data() : null;
  };
  // An empty list counts only if it was saved from the new editor ("full").
  const usable = (saved, list) => saved && Array.isArray(list) && (list.length || saved.full);

  const section = async (name, apply) => { const saved = await read(name); if (saved) apply(saved); };

  const texts = (saved, target) => Object.keys(target).forEach((key) => {
    if (typeof saved[key] !== "string") return;
    if (saved[key] || (saved.full && key !== "name")) target[key] = saved[key];
  });

  const certs = async () => {
    const saved = await read("certs");
    if (saved) { if (usable(saved, saved.items)) data.certs = saved.items; return; }
    // Certificates saved with the older dashboard.
    const snap = await getDocs(query(collection(db, "certifications"), orderBy("order", "asc")));
    if (!snap.empty) data.certs = snap.docs.map((d) => d.data());
  };

  const projects = async () => {
    const snap = await getDocs(collection(db, "projects"));
    if (snap.empty) return;
    const all = window.mergeProjects(data.projects, snap.docs.map((d) => ({ ...d.data(), id: d.id })))
      .filter((p) => p.status !== "planned");        // hidden from visitors
    data.projects = all.filter((p) => p.category !== "writeup");
    data.writeups = all.filter((p) => p.category === "writeup");
  };

  // Each part fails on its own, so one problem never blanks the page.
  await Promise.allSettled([
    section("profile", (s) => texts(s, data.profile)),
    section("contact", (s) => texts(s, data.contact)),
    section("about", (s) => {
      if (usable(s, s.paragraphs)) data.about = s.paragraphs.map(String);
      if (typeof s.note === "string") data.aboutNote = s.note;
    }),
    section("skills", (s) => Object.keys(data.skills).forEach((key) => {
      if (usable(s, s[key])) data.skills[key] = s[key].map(String);
    })),
    section("goals", (s) => { if (usable(s, s.items)) data.goals = s.items.map(String); }),
    section("experience", (s) => { if (usable(s, s.items)) data.experience = s.items; }),
    section("achievements", (s) => { if (usable(s, s.items)) data.achievements = s.items.map(String); }),
    section("features", (s) => {
      data.features = {
        off: Array.isArray(s.off) ? s.off.map(String) : [],
        custom: Array.isArray(s.custom) ? s.custom : []
      };
    }),
    section("answers", (s) => { if (Array.isArray(s.items)) data.answers = s.items; }),
    certs(),
    projects()
  ]);
  document.dispatchEvent(new Event("sitedata:updated"));
}

loadLiveContent();
