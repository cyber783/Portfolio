// ===== ADMIN DASHBOARD LOGIC =====
// This page assumes you're already signed in — admin.html is what handles
// signing in, and sends you here afterwards. If Firebase ever reports you
// as NOT signed in (session expired, cookies cleared, someone typed this
// URL directly without logging in first), this file sends you straight
// back to admin.html rather than showing any dashboard content.

import { setupFeatures } from "./admin-features.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  initializeAuth, browserSessionPersistence, signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore, doc, getDoc, setDoc, deleteDoc,
  collection, addDoc, getDocs, query, orderBy, limit, where
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const authChecking = document.getElementById("authChecking");
const dashboard = document.getElementById("dashboard");

if (!window.FIREBASE_READY) {
  // Can't check who's signed in without Firebase configured, so there's
  // nothing safe to show here — send them to the login page, which
  // already explains the setup that's still needed.
  window.location.href = "admin.html";
} else {
  const app = initializeApp(window.FIREBASE_CONFIG);
  // Sign-in lasts only for this tab: typing the address into a new tab
  // shows the sign-in page, not the dashboard.
  const auth = initializeAuth(app, { persistence: browserSessionPersistence });
  const db = getFirestore(app);

  document.getElementById("signOutBtn").addEventListener("click", () => signOut(auth));
  // signOut() above causes onAuthStateChanged below to fire with user=null,
  // which redirects back to admin.html — no need to redirect here too.

  onAuthStateChanged(auth, (user) => {
    if (user) {
      authChecking.hidden = true;
      dashboard.hidden = false;
      document.getElementById("whoami").textContent = user.email;
      startIdleTimer();
      // Nothing is shown or loaded until the account is confirmed as owner.
      checkOwner(user).then((isOwner) => {
        document.querySelector(".admin-tabs").hidden = !isOwner;
        if (!isOwner) {
          document.querySelectorAll(".admin-tab-panel").forEach((panel) => { panel.hidden = true; });
          return;
        }
        document.getElementById("tab-analytics").hidden = false;
        loadAnalytics();
        loadContentEditors();
        loadProjects();
        loadMessages();
        setupFeatures(db, { button, field, select, flashStatus }, loadAnalytics);
      });
    } else {
      window.location.href = "admin.html";
    }
  });

  // ----- OWNER LOCK -----
  // The new rules only trust an account that has a document in "admins".
  // This tells you which setup step is still missing.
  async function checkOwner(user) {
    const banner = document.getElementById("ownerBanner");
    const text = document.getElementById("ownerText");
    document.getElementById("ownerUid").textContent = user.uid;
    try {
      const snap = await getDoc(doc(db, "admins", user.uid));
      if (snap.exists()) { banner.hidden = true; return true; }
      text.textContent = "This account is not marked as owner. In Firestore, create collection \"admins\" with a document whose ID is your UID, then refresh.";
    } catch (err) {
      text.textContent = "Your database is still using the old rules. Follow SETUP-GUIDE.txt: create the \"admins\" document with your UID, publish the new firestore.rules and turn off sign-up.";
    }
    banner.hidden = false;
    return false;
  }

  // ----- AUTO SIGN-OUT -----
  const IDLE_LIMIT = 15 * 60 * 1000;
  let idleTimer = null;
  function startIdleTimer() {
    if (idleTimer) return;
    let last = Date.now();
    ["pointerdown", "pointermove", "keydown", "scroll"].forEach((name) =>
      window.addEventListener(name, () => {
        // After a long sleep, the first movement must not restart the clock.
        if (Date.now() - last < IDLE_LIMIT) last = Date.now();
      }, { passive: true }));
    idleTimer = setInterval(() => {
      if (Date.now() - last >= IDLE_LIMIT) { clearInterval(idleTimer); signOut(auth); }
    }, 15000);
  }
  document.getElementById("copyUid").addEventListener("click", () => {
    navigator.clipboard.writeText(document.getElementById("ownerUid").textContent).catch(() => {});
  });

  // ----- TABS -----
  document.querySelectorAll(".admin-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".admin-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("tab-analytics").hidden = btn.dataset.tab !== "analytics";
      document.getElementById("tab-content").hidden = btn.dataset.tab !== "content";
      document.getElementById("tab-features").hidden = btn.dataset.tab !== "features";
      document.getElementById("tab-messages").hidden = btn.dataset.tab !== "messages";
    });
  });

  // ================= ANALYTICS =================
  document.getElementById("refreshAnalyticsBtn").addEventListener("click", loadAnalytics);

  async function loadAnalytics() {
    const tbody = document.getElementById("recentVisitsBody");
    tbody.innerHTML = "<tr><td colspan='5'>Loading…</td></tr>";

    let visits = [];
    try {
      const q = query(collection(db, "visits"), orderBy("timestamp", "desc"), limit(500));
      const snap = await getDocs(q);
      visits = snap.docs.map((d) => d.data());
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="5">Couldn't load visits: ${err.message}</td></tr>`;
      return;
    }

    if (!visits.length) {
      tbody.innerHTML = "<tr><td colspan='5'>No visits recorded yet.</td></tr>";
    }

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const sevenDaysAgo = new Date(startOfToday.getTime() - 6 * 86400000);

    let today = 0, week = 0;
    const perDay = {};     // "YYYY-MM-DD" -> count, for the last 14 days
    const perPage = Object.create(null); // page title -> count
    const perDevice = {};  // Mobile/Desktop -> count
    const perBrowser = {}; // Chrome/Firefox/... -> count

    for (let i = 13; i >= 0; i--) {
      const d = new Date(startOfToday.getTime() - i * 86400000);
      perDay[dateKey(d)] = 0;
    }

    visits.forEach((v) => {
      const ts = v.timestamp && v.timestamp.toDate ? v.timestamp.toDate() : null;
      if (ts) {
        if (ts >= startOfToday) today++;
        if (ts >= sevenDaysAgo) week++;
        const key = dateKey(ts);
        if (key in perDay) perDay[key]++;
      }
      const page = v.page || v.path || "unknown";
      perPage[page] = (perPage[page] || 0) + 1;
      perDevice[v.device || "Unknown"] = (perDevice[v.device || "Unknown"] || 0) + 1;
      perBrowser[v.browser || "Unknown"] = (perBrowser[v.browser || "Unknown"] || 0) + 1;
    });

    const topPage = Object.entries(perPage).sort((a, b) => b[1] - a[1])[0];

    document.getElementById("statTotal").textContent = visits.length;
    document.getElementById("statToday").textContent = today;
    document.getElementById("statWeek").textContent = week;
    document.getElementById("statTopPage").textContent = topPage ? topPage[0] : "—";

    drawCharts(perDay, perPage, perDevice, perBrowser);
    renderRecentVisitsTable(visits.slice(0, 50));
  }

  function dateKey(d) {
    return d.toISOString().slice(0, 10);
  }

  let charts = {}; // keep references so we can destroy + redraw on refresh
  function drawCharts(perDay, perPage, perDevice, perBrowser) {
    Object.values(charts).forEach((c) => c.destroy());

    charts.timeline = new Chart(document.getElementById("chartTimeline"), {
      type: "line",
      data: {
        labels: Object.keys(perDay).map((k) => k.slice(5)),
        datasets: [{ label: "Visits", data: Object.values(perDay), borderColor: "#00e08a", backgroundColor: "rgba(0,224,138,0.15)", fill: true, tension: 0.3 }]
      },
      options: chartOptions()
    });

    const pageEntries = Object.entries(perPage).sort((a, b) => b[1] - a[1]).slice(0, 8);
    charts.pages = new Chart(document.getElementById("chartPages"), {
      type: "bar",
      data: {
        labels: pageEntries.map((e) => e[0]),
        datasets: [{ label: "Views", data: pageEntries.map((e) => e[1]), backgroundColor: "#00e08a" }]
      },
      options: chartOptions()
    });

    charts.device = new Chart(document.getElementById("chartDevice"), {
      type: "doughnut",
      data: {
        labels: Object.keys(perDevice),
        datasets: [{ data: Object.values(perDevice), backgroundColor: ["#00e08a", "#5be6ff", "#ff2a6d", "#9bbfb2"] }]
      },
      options: chartOptions(true)
    });

    charts.browser = new Chart(document.getElementById("chartBrowser"), {
      type: "doughnut",
      data: {
        labels: Object.keys(perBrowser),
        datasets: [{ data: Object.values(perBrowser), backgroundColor: ["#00e08a", "#5be6ff", "#ff2a6d", "#9bbfb2", "#ffd36e"] }]
      },
      options: chartOptions(true)
    });
  }

  function chartOptions(legend) {
    return {
      responsive: true,
      plugins: { legend: { display: !!legend, labels: { color: "#e6fff5" } } },
      scales: legend ? {} : {
        x: { ticks: { color: "#9bbfb2" }, grid: { color: "#14382c" } },
        y: { ticks: { color: "#9bbfb2" }, grid: { color: "#14382c" }, beginAtZero: true }
      }
    };
  }

  function renderRecentVisitsTable(visits) {
    const tbody = document.getElementById("recentVisitsBody");
    if (!visits.length) return;
    tbody.innerHTML = visits.map((v) => {
      const ts = v.timestamp && v.timestamp.toDate ? v.timestamp.toDate().toLocaleString() : "—";
      return `<tr>
        <td>${escapeHtml(v.page || v.path || "unknown")}</td>
        <td>${ts}</td>
        <td>${escapeHtml(v.referrer || "direct")}</td>
        <td>${escapeHtml(v.device || "—")}</td>
        <td>${escapeHtml(v.browser || "—")}</td>
      </tr>`;
    }).join("");
  }

  // ================= CONTENT EDITORS =================
  // Every box starts with what the site shows now: your saved text, or the
  // built-in text from data.js if you never saved that part.
  const DEF = window.SITE_DATA;
  const { makeEl } = window;

  const toLines = (value) => value.split("\n").map((v) => v.trim()).filter(Boolean);
  const toParas = (value) => value.split(/\n\s*\n/).map((v) => v.trim()).filter(Boolean);

  // type: text (default), area, lines (one per line), paras (blank line between)
  const SECTIONS = [
    { doc: "profile", title: "Home page: name, title, intro, photo, resume",
      defaults: () => ({ ...DEF.profile }),
      fields: [["kicker", "Small line above your name"], ["name", "Name"], ["role", "Job title"], ["pitch", "Short intro", "area"],
        ["location", "Location (the assistant uses this)"], ["spoken", "Languages you speak"], ["interests", "Interests", "area"],
        ["photoUrl", "Photo link (optional; add photo.jpg to GitHub, then type photo.jpg here)"], ["resumeUrl", "Resume link (optional; uploading a PDF in the Features tab is easier)"]] },
    { doc: "about", title: "About me",
      defaults: () => ({ paragraphs: DEF.about, note: DEF.aboutNote }),
      fields: [["paragraphs", "Paragraphs (leave a blank line between them)", "paras"], ["note", "Small line under your skills", "area"]] },
    { doc: "skills", title: "Skills",
      defaults: () => ({ ...DEF.skills }),
      fields: [["tools", "Security (one per line)", "lines"], ["languages", "Languages & Data", "lines"], ["web", "Web", "lines"], ["platforms", "Platforms", "lines"]] },
    { doc: "goals", title: "Goals", defaults: () => ({ items: DEF.goals }), fields: [["items", "One goal per line", "lines"]] },
    { doc: "experience", title: "Education & experience", defaults: () => ({ items: DEF.experience }),
      list: [["title", "Title"], ["note", "Small note, e.g. Final year"], ["points", "Points (one per line)", "lines"]] },
    { doc: "certs", title: "Certifications", defaults: () => ({ items: DEF.certs }),
      list: [["title", "Title"], ["issuer", "Issuer"], ["date", "Date"], ["link", "Link to view it (optional)"]] },
    { doc: "achievements", title: "Achievements", defaults: () => ({ items: DEF.achievements }), fields: [["items", "One per line", "lines"]] },
    { doc: "contact", title: "Contact links", defaults: () => ({ ...DEF.contact }),
      fields: [["email", "Email"], ["linkedin", "LinkedIn link"], ["github", "GitHub link"]] },
    { doc: "answers", title: "Teach the assistant new answers", defaults: () => ({ items: [] }),
      list: [["words", "When the question contains (separate with commas), e.g. salary, stipend"], ["answer", "The assistant replies", "area"]] }
  ];

  function button(label, outline, onClick) {
    const b = makeEl("button", "btn" + (outline ? " btn-outline" : ""), label);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }

  // One labelled box. Returns the element plus get/set helpers.
  function field(label, type, value) {
    const wrap = makeEl("label", "", label);
    const input = document.createElement(type ? "textarea" : "input");
    if (type) input.rows = type === "area" ? 3 : 5;
    else input.type = "text";
    wrap.appendChild(input);
    const set = (v) => {
      input.value = Array.isArray(v) ? v.join(type === "paras" ? "\n\n" : "\n") : v || "";
    };
    const get = () => type === "lines" ? toLines(input.value) : type === "paras" ? toParas(input.value) : input.value.trim();
    set(value);
    return { wrap, input, get, set };
  }

  // A list of small cards (certificates, experience, answers).
  function listEditor(spec, items) {
    const box = makeEl("div", "admin-projects-list");
    let rows = [];
    const redraw = () => box.replaceChildren(...rows.map((r) => r.el));
    function add(item = {}) {
      const el = makeEl("div", "admin-project-row");
      const boxes = spec.map(([key, label, type]) => [key, field(label, type, item[key])]);
      boxes.forEach(([, f]) => el.appendChild(f.wrap));
      const row = { el, get: () => Object.fromEntries(boxes.map(([key, f]) => [key, f.get()])) };
      const actions = makeEl("div", "editor-actions");
      actions.append(
        button("Move up", true, () => {
          const i = rows.indexOf(row);
          if (i > 0) { [rows[i - 1], rows[i]] = [rows[i], rows[i - 1]]; redraw(); }
        }),
        button("Remove", true, () => { rows = rows.filter((r) => r !== row); redraw(); }));
      el.appendChild(actions);
      rows.push(row);
      redraw();
    }
    const set = (next) => { rows = []; redraw(); (next || []).forEach(add); };
    set(items);
    return { box, add, set, get: () => rows.map((r) => r.get()).filter((o) => Object.values(o).some((v) => v.length)) };
  }

  // What the site shows now for this part.
  async function currentValue(section) {
    const snap = await getDoc(doc(db, "content", section.doc));
    const value = section.defaults();
    if (snap.exists()) {
      const saved = snap.data();
      Object.keys(value).forEach((key) => {
        const v = saved[key];
        if (v === undefined) return;
        if (saved.full || v.length) value[key] = v;
      });
    } else if (section.doc === "certs") {
      const old = await getDocs(query(collection(db, "certifications"), orderBy("order", "asc")));
      if (!old.empty) value.items = old.docs.map((d) => d.data());
    }
    return value;
  }

  async function loadContentEditors() {
    const holder = document.getElementById("editors");
    const cards = SECTIONS.map((section) => {
      const card = makeEl("details", "admin-card");
      card.appendChild(makeEl("summary", "", section.title));
      return card;
    });
    holder.replaceChildren(...cards);

    await Promise.all(SECTIONS.map(async (section, i) => {
      const card = cards[i];
      let value;
      try {
        value = await currentValue(section);
      } catch (err) {
        // No editor here, so a failed load can never overwrite your saved text.
        card.appendChild(makeEl("p", "admin-note", "Couldn't load this part: " + err.message + ". Refresh to try again."));
        return;
      }

      let read, write;
      if (section.list) {
        const list = listEditor(section.list, value.items);
        card.append(list.box, button("+ Add", true, () => list.add()));
        read = () => ({ items: list.get() });
        write = (v) => list.set(v.items);
      } else {
        const boxes = section.fields.map(([key, label, type]) => [key, field(label, type, value[key])]);
        boxes.forEach(([, f]) => card.appendChild(f.wrap));
        read = () => Object.fromEntries(boxes.map(([key, f]) => [key, f.get()]));
        write = (v) => boxes.forEach(([key, f]) => f.set(v[key]));
      }

      const status = makeEl("span", "admin-save-status");
      const actions = makeEl("div", "editor-actions");
      actions.append(
        button("Save", false, async () => {
          try {
            await setDoc(doc(db, "content", section.doc), { ...read(), full: true });
            flashStatus(status, "Saved ✓");
          } catch (err) {
            flashStatus(status, "Failed: " + err.message, true);
          }
        }),
        button("Show built-in text", true, () => {
          write(section.defaults());
          flashStatus(status, "Press Save to keep this");
        }),
        status);
      card.appendChild(actions);
    }));
  }

  function flashStatus(el, text, isError) {
    el.textContent = text;
    el.style.color = isError ? "#ff2a6d" : "#00e08a";
    setTimeout(() => { el.textContent = ""; }, 4000);
  }

  function escapeHtml(str) {
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  // ================= PROJECTS =================
  const projectsList = document.getElementById("projectsList");
  const CATEGORIES = [["cyber", "Security"], ["web", "Web"], ["software", "Software & Hardware"],
    ["graphic", "Design"], ["home", "Other"], ["writeup", "Write-up"]];
  const STATUSES = [["", "Shown"], ["progress", "Shown as In Progress"], ["planned", "Hidden"]];

  document.getElementById("addProjectBtn").addEventListener("click", () => {
    const row = projectRow({ builtinId: "", docId: "", title: "", category: "other", status: "", order: 500, details: [], links: [] });
    row.open = true;
    projectsList.appendChild(row);
  });

  async function loadProjects() {
    projectsList.replaceChildren(makeEl("p", "admin-note", "Loading…"));
    try {
      const snap = await getDocs(collection(db, "projects"));
      const saved = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
      projectsList.replaceChildren(...window.mergeProjects(DEF.projects, saved).map(projectRow));
    } catch (err) {
      projectsList.replaceChildren(makeEl("p", "admin-note", "Couldn't load projects: " + err.message));
    }
  }

  function select(label, options, value) {
    const wrap = makeEl("label", "", label);
    const input = document.createElement("select");
    options.forEach(([v, text]) => input.add(new Option(text, v)));
    input.value = value;
    wrap.appendChild(input);
    return { wrap, get: () => input.value };
  }

  function projectRow(project) {
    let docId = project.docId;
    const row = makeEl("details", "admin-project-row");
    const summary = makeEl("summary", "", project.title || "New project");
    row.appendChild(summary);

    const domain = CATEGORIES.find(([v]) => window.CATEGORY_OF[v] === project.category);
    const links = project.links || [];
    const f = {
      title: field("Title", "", project.title),
      domain: select("Category", CATEGORIES, domain ? domain[0] : "home"),
      description: field("Short description", "area", project.summary),
      details: field("Details (one point per line)", "lines", project.details),
      tech: field("Tech used", "", project.tech),
      role: field("Your role and result", "", project.role),
      status: select("Status", STATUSES, project.status),
      order: field("Order", "", String(project.order)),
      logo: field("Logo (image file name or https link)", "", project.logo),
      link: field("Link (optional)", "", links[0] && links[0].url),
      linkText: field("Link text", "", links[0] && links[0].text),
      link2: field("Second link (optional)", "", links[1] && links[1].url),
      link2Text: field("Second link text", "", links[1] && links[1].text)
    };
    Object.values(f).forEach((item) => row.appendChild(item.wrap));

    const status = makeEl("span", "admin-save-status");
    const actions = makeEl("div", "editor-actions");
    const removeBtn = button(project.builtinId ? "Undo my changes" : "Delete", true, async () => {
      if (!docId) { row.remove(); return; }
      const question = project.builtinId ? "Go back to the built-in version of this project?" : "Delete this project? This can't be undone.";
      if (!confirm(question)) return;
      try {
        await deleteDoc(doc(db, "projects", docId));
        loadProjects();
      } catch (err) {
        flashStatus(status, "Failed: " + err.message, true);
      }
    });
    removeBtn.hidden = Boolean(project.builtinId) && !docId;

    actions.append(button("Save", false, async () => {
      const payload = Object.fromEntries(Object.entries(f).map(([key, item]) => [key, item.get()]));
      if (!payload.title) { flashStatus(status, "Add a title first", true); return; }
      Object.assign(payload, { order: Number(payload.order) || 0, builtinId: project.builtinId, full: true });
      try {
        if (docId) await setDoc(doc(db, "projects", docId), payload);
        else docId = (await addDoc(collection(db, "projects"), payload)).id;
        summary.textContent = payload.title;
        removeBtn.hidden = false;
        flashStatus(status, "Saved ✓");
      } catch (err) {
        flashStatus(status, "Failed: " + err.message, true);
      }
    }), removeBtn, status);
    row.appendChild(actions);
    return row;
  }

  // ================= MESSAGES (CONTACT FORM INBOX) =================
  const messagesList = document.getElementById("messagesList");
  const unreadBadge = document.getElementById("unreadBadge");

  document.getElementById("refreshMessagesBtn").addEventListener("click", loadMessages);

  async function loadMessages() {
    messagesList.innerHTML = "<p class='admin-note'>Loading…</p>";
    let msgs = [];
    try {
      const q = query(collection(db, "messages"), orderBy("timestamp", "desc"), limit(200));
      const snap = await getDocs(q);
      msgs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    } catch (err) {
      messagesList.innerHTML = `<p class="admin-note">Couldn't load messages: ${err.message}</p>`;
      return;
    }

    const unreadCount = msgs.filter((m) => !m.read).length;
    if (unreadCount > 0) {
      unreadBadge.textContent = unreadCount;
      unreadBadge.hidden = false;
    } else {
      unreadBadge.hidden = true;
    }

    if (!msgs.length) {
      messagesList.innerHTML = "<p class='admin-note'>No messages yet — they'll show up here when someone uses your contact form.</p>";
      return;
    }

    messagesList.innerHTML = "";
    msgs.forEach((m) => {
      const ts = m.timestamp && m.timestamp.toDate ? m.timestamp.toDate().toLocaleString() : "—";
      const item = document.createElement("div");
      item.className = "admin-message-item" + (m.read ? "" : " unread");
      item.innerHTML = `
        <div class="admin-message-head">
          <strong>${escapeHtml(m.name || "Anonymous")}</strong>
          <span class="admin-message-email">${escapeHtml(m.email || "")}</span>
          <span class="admin-message-time">${ts}</span>
        </div>
        <p class="admin-message-body">${escapeHtml(m.message || "")}</p>
        <div class="admin-project-row-actions">
          <button type="button" class="btn read-toggle-btn">${m.read ? "Mark unread" : "Mark read"}</button>
          <button type="button" class="btn btn-outline msg-delete-btn">Delete</button>
          <span class="admin-save-status msg-status-msg"></span>
        </div>`;

      item.querySelector(".read-toggle-btn").addEventListener("click", async () => {
        try {
          await setDoc(doc(db, "messages", m.id), { read: !m.read }, { merge: true });
          loadMessages();
        } catch (err) {
          flashStatus(item.querySelector(".msg-status-msg"), "Failed: " + err.message, true);
        }
      });

      item.querySelector(".msg-delete-btn").addEventListener("click", async () => {
        if (!confirm("Delete this message? This can't be undone.")) return;
        try {
          await deleteDoc(doc(db, "messages", m.id));
          item.remove();
        } catch (err) {
          flashStatus(item.querySelector(".msg-status-msg"), "Delete failed: " + err.message, true);
        }
      });

      messagesList.appendChild(item);
    });
  }
}
