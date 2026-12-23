// ===== ADMIN DASHBOARD LOGIC =====
// Everything here only runs once you've filled in firebase-config.js and
// created your one account in the Firebase console (SETUP-GUIDE.txt).
// Until then this page just shows the login screen with a clear warning.

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore, doc, getDoc, setDoc, deleteDoc,
  collection, addDoc, getDocs, query, orderBy, limit, where
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const loginScreen = document.getElementById("loginScreen");
const dashboard = document.getElementById("dashboard");
const setupWarning = document.getElementById("setupWarning");
const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");

if (!window.FIREBASE_READY) {
  setupWarning.hidden = false;
  loginForm.querySelector("button").disabled = true;
} else {
  const app = initializeApp(window.FIREBASE_CONFIG);
  const auth = getAuth(app);
  const db = getFirestore(app);

  // ----- AUTH -----
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginError.hidden = true;
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      loginError.textContent = "Sign-in failed: " + friendlyAuthError(err.code);
      loginError.hidden = false;
    }
  });

  document.getElementById("signOutBtn").addEventListener("click", () => signOut(auth));

  onAuthStateChanged(auth, (user) => {
    if (user) {
      loginScreen.hidden = true;
      dashboard.hidden = false;
      document.getElementById("whoami").textContent = user.email;
      loadAnalytics();
      loadContentEditors();
      loadProjectsForDomain(document.getElementById("domainSelect").value);
      loadCertifications();
      loadMessages();
    } else {
      loginScreen.hidden = false;
      dashboard.hidden = true;
    }
  });

  function friendlyAuthError(code) {
    if (code === "auth/invalid-credential" || code === "auth/wrong-password") return "wrong email or password.";
    if (code === "auth/user-not-found") return "no account with that email. Create it in the Firebase console first.";
    if (code === "auth/too-many-requests") return "too many attempts — wait a bit and try again.";
    return code || "unknown error.";
  }

  // ----- TABS -----
  document.querySelectorAll(".admin-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".admin-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("tab-analytics").hidden = btn.dataset.tab !== "analytics";
      document.getElementById("tab-content").hidden = btn.dataset.tab !== "content";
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
    const perPage = {};    // page title -> count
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

  // ================= CONTENT: ABOUT + SKILLS =================
  async function loadContentEditors() {
    try {
      const aboutSnap = await getDoc(doc(db, "content", "about"));
      if (aboutSnap.exists() && Array.isArray(aboutSnap.data().paragraphs)) {
        document.getElementById("aboutEditor").value = aboutSnap.data().paragraphs.join("\n\n");
      }
    } catch (err) { /* leave editor blank, saving will still work */ }

    try {
      const skillsSnap = await getDoc(doc(db, "content", "skills"));
      if (skillsSnap.exists()) {
        const data = skillsSnap.data();
        if (Array.isArray(data.skills)) document.getElementById("skillsEditor").value = data.skills.join("\n");
        if (Array.isArray(data.tools)) document.getElementById("toolsEditor").value = data.tools.join("\n");
      }
    } catch (err) { /* leave editors blank */ }
  }

  document.getElementById("saveAboutBtn").addEventListener("click", async () => {
    const status = document.getElementById("aboutSaveStatus");
    const paragraphs = document.getElementById("aboutEditor").value
      .split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    try {
      await setDoc(doc(db, "content", "about"), { paragraphs });
      flashStatus(status, "Saved ✓");
    } catch (err) {
      flashStatus(status, "Failed: " + err.message, true);
    }
  });

  document.getElementById("saveSkillsBtn").addEventListener("click", async () => {
    const status = document.getElementById("skillsSaveStatus");
    const skills = document.getElementById("skillsEditor").value.split("\n").map((s) => s.trim()).filter(Boolean);
    const tools = document.getElementById("toolsEditor").value.split("\n").map((s) => s.trim()).filter(Boolean);
    try {
      await setDoc(doc(db, "content", "skills"), { skills, tools });
      flashStatus(status, "Saved ✓");
    } catch (err) {
      flashStatus(status, "Failed: " + err.message, true);
    }
  });

  function flashStatus(el, text, isError) {
    el.textContent = text;
    el.style.color = isError ? "#ff2a6d" : "#00e08a";
    setTimeout(() => { el.textContent = ""; }, 3000);
  }

  function escapeHtml(str) {
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  // ================= CONTENT: PROJECTS =================
  const domainSelect = document.getElementById("domainSelect");
  const projectsList = document.getElementById("projectsList");
  const rowTemplate = document.getElementById("projectRowTemplate");

  domainSelect.addEventListener("change", () => loadProjectsForDomain(domainSelect.value));
  document.getElementById("addProjectBtn").addEventListener("click", () => addProjectRow(null));

  async function loadProjectsForDomain(domain) {
    projectsList.innerHTML = "<p class='admin-note'>Loading…</p>";
    try {
      const q = query(collection(db, "projects"), where("domain", "==", domain));
      const snap = await getDocs(q);
      projectsList.innerHTML = "";
      const docs = snap.docs.sort((a, b) => (a.data().order || 0) - (b.data().order || 0));
      if (!docs.length) {
        projectsList.innerHTML = "<p class='admin-note'>No projects saved here yet — add one below.</p>";
      }
      docs.forEach((d) => addProjectRow(d.id, d.data()));
    } catch (err) {
      projectsList.innerHTML = `<p class="admin-note">Couldn't load projects: ${err.message}</p>`;
    }
  }

  function addProjectRow(docId, data) {
    if (projectsList.querySelector(".admin-note")) projectsList.innerHTML = "";
    const node = rowTemplate.content.cloneNode(true);
    const row = node.querySelector(".admin-project-row");
    row.dataset.docId = docId || "";
    row.dataset.domain = domainSelect.value;

    if (data) {
      row.querySelector(".proj-title").value = data.title || "";
      row.querySelector(".proj-description").value = data.description || "";
      row.querySelector(".proj-status").value = data.status || "";
      row.querySelector(".proj-order").value = data.order ?? 0;
      row.querySelector(".proj-link").value = data.link || "";
      row.querySelector(".proj-link-text").value = data.linkText || "";
    }

    row.querySelector(".proj-save").addEventListener("click", async () => {
      const statusMsg = row.querySelector(".proj-status-msg");
      const payload = {
        domain: row.dataset.domain,
        title: row.querySelector(".proj-title").value.trim(),
        description: row.querySelector(".proj-description").value.trim(),
        status: row.querySelector(".proj-status").value,
        order: Number(row.querySelector(".proj-order").value) || 0,
        link: row.querySelector(".proj-link").value.trim(),
        linkText: row.querySelector(".proj-link-text").value.trim()
      };
      try {
        if (row.dataset.docId) {
          await setDoc(doc(db, "projects", row.dataset.docId), payload);
        } else {
          const ref = await addDoc(collection(db, "projects"), payload);
          row.dataset.docId = ref.id;
        }
        flashStatus(statusMsg, "Saved ✓");
      } catch (err) {
        flashStatus(statusMsg, "Failed: " + err.message, true);
      }
    });

    row.querySelector(".proj-delete").addEventListener("click", async () => {
      if (!row.dataset.docId) { row.remove(); return; }
      if (!confirm("Delete this project? This can't be undone.")) return;
      try {
        await deleteDoc(doc(db, "projects", row.dataset.docId));
        row.remove();
      } catch (err) {
        flashStatus(row.querySelector(".proj-status-msg"), "Delete failed: " + err.message, true);
      }
    });

    projectsList.appendChild(node);
  }

  // ================= CONTENT: CERTIFICATIONS =================
  const certsEditorList = document.getElementById("certsEditorList");
  const certRowTemplate = document.getElementById("certRowTemplate");

  document.getElementById("addCertBtn").addEventListener("click", () => addCertRow(null));

  async function loadCertifications() {
    certsEditorList.innerHTML = "<p class='admin-note'>Loading…</p>";
    try {
      const q = query(collection(db, "certifications"), orderBy("order", "asc"));
      const snap = await getDocs(q);
      certsEditorList.innerHTML = "";
      if (!snap.docs.length) {
        certsEditorList.innerHTML = "<p class='admin-note'>No certifications added yet — add one below.</p>";
      }
      snap.docs.forEach((d) => addCertRow(d.id, d.data()));
    } catch (err) {
      certsEditorList.innerHTML = `<p class="admin-note">Couldn't load certifications: ${err.message}</p>`;
    }
  }

  function addCertRow(docId, data) {
    if (certsEditorList.querySelector(".admin-note")) certsEditorList.innerHTML = "";
    const node = certRowTemplate.content.cloneNode(true);
    const row = node.querySelector(".admin-project-row");
    row.dataset.docId = docId || "";

    if (data) {
      row.querySelector(".cert-title").value = data.title || "";
      row.querySelector(".cert-issuer").value = data.issuer || "";
      row.querySelector(".cert-date").value = data.date || "";
      row.querySelector(".cert-link").value = data.link || "";
      row.querySelector(".cert-order").value = data.order ?? 0;
    }

    row.querySelector(".cert-save").addEventListener("click", async () => {
      const statusMsg = row.querySelector(".cert-status-msg");
      const payload = {
        title: row.querySelector(".cert-title").value.trim(),
        issuer: row.querySelector(".cert-issuer").value.trim(),
        date: row.querySelector(".cert-date").value.trim(),
        link: row.querySelector(".cert-link").value.trim(),
        order: Number(row.querySelector(".cert-order").value) || 0
      };
      try {
        if (row.dataset.docId) {
          await setDoc(doc(db, "certifications", row.dataset.docId), payload);
        } else {
          const ref = await addDoc(collection(db, "certifications"), payload);
          row.dataset.docId = ref.id;
        }
        flashStatus(statusMsg, "Saved ✓");
      } catch (err) {
        flashStatus(statusMsg, "Failed: " + err.message, true);
      }
    });

    row.querySelector(".cert-delete").addEventListener("click", async () => {
      if (!row.dataset.docId) { row.remove(); return; }
      if (!confirm("Delete this certification? This can't be undone.")) return;
      try {
        await deleteDoc(doc(db, "certifications", row.dataset.docId));
        row.remove();
      } catch (err) {
        flashStatus(row.querySelector(".cert-status-msg"), "Delete failed: " + err.message, true);
      }
    });

    certsEditorList.appendChild(node);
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
