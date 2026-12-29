// ===== DASHBOARD: FEATURES TAB =====
// Switch parts of the site on or off, upload resumes, add or delete your
// own sections, and clear visit records.
import { doc, getDoc, setDoc, deleteDoc, collection, getDocs, query, limit }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { RESUME_SLOTS, MAX_RESUME_BYTES } from "./resume-slots.js";

const SWITCHES = [
  ["assistant", "Assistant on the home page"],
  ["terminal", "Terminal mode"],
  ["game", "Spot-the-phishing game"],
  ["themes", "Colour change button"],
  ["effects", "Loading screen and background rain"],
  ["contact", "Contact form"],
  ["resume", "Resume page and buttons"],
  ["analytics", "Visit tracking"]
];
const PAGES = [["home", "Home"], ["about", "About"], ["projects", "Projects"], ["resume", "Resume"]];

export function setupFeatures(db, ui, onVisitsCleared) {
  const { makeEl } = window;
  const { button, field, select, flashStatus } = ui;
  const holder = document.getElementById("featurePanels");

  function card(title, note) {
    const box = makeEl("details", "admin-card");
    box.appendChild(makeEl("summary", "", title));
    if (note) box.appendChild(makeEl("p", "admin-note", note));
    return box;
  }
  const actionsRow = (...items) => {
    const row = makeEl("div", "editor-actions");
    row.append(...items);
    return row;
  };

  // ----- Resume files -----
  const resumes = card("Resume / CV files",
    "PDF only, up to 700 KB. Anyone who visits your site can download it, so leave out your phone number and address if they should stay private.");
  RESUME_SLOTS.forEach((slot) => {
    const row = makeEl("div", "admin-project-row");
    const label = makeEl("label", "", slot.label);
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/pdf,.pdf";
    label.appendChild(input);
    const current = makeEl("p", "admin-note", "Checking…");
    const status = makeEl("span", "admin-save-status");
    const ref = doc(db, "content", slot.id);

    const remove = button("Delete file", true, async () => {
      if (!confirm("Delete the uploaded " + slot.label.toLowerCase() + "?")) return;
      try { await deleteDoc(ref); await show(); flashStatus(status, "Deleted"); }
      catch (err) { flashStatus(status, "Failed: " + err.message, true); }
    });

    async function show() {
      try {
        const snap = await getDoc(ref);
        const file = snap.exists() ? snap.data() : null;
        current.textContent = file ? "Now live: " + file.name + " (" + file.size + " KB, " + file.updated + ")" : "Nothing uploaded yet.";
        remove.hidden = !file;
      } catch (err) {
        current.textContent = "Couldn't check: " + err.message;
      }
    }

    const upload = button("Upload", false, async () => {
      const file = input.files[0];
      if (!file) { flashStatus(status, "Choose a PDF first", true); return; }
      if (file.size > MAX_RESUME_BYTES) {
        flashStatus(status, "Too big (" + Math.ceil(file.size / 1024) + " KB). Export a smaller PDF.", true);
        return;
      }
      upload.disabled = true;
      try {
        const data = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
          reader.onerror = () => reject(new Error("could not read the file"));
          reader.readAsDataURL(file);
        });
        if (!data.startsWith("JVBER")) throw new Error("this is not a PDF");
        await setDoc(ref, { name: file.name.slice(0, 120), size: Math.ceil(file.size / 1024), updated: new Date().toLocaleDateString(), data });
        input.value = "";
        await show();
        flashStatus(status, "Uploaded ✓");
      } catch (err) {
        flashStatus(status, "Failed: " + err.message, true);
      }
      upload.disabled = false;
    });

    remove.hidden = true;
    row.append(label, current, actionsRow(upload, remove, status));
    resumes.appendChild(row);
    show();
  });

  // ----- Switches and own sections -----
  const switches = card("Switch features on or off", "Untick a feature to hide it from visitors, then press Save.");
  const own = card("Your own sections", "Add anything new, such as a blog note, a service or an announcement. Remove it and Save to delete it.");
  const visits = card("Visit records", "Delete every recorded visit. This can't be undone.");
  holder.replaceChildren(resumes, switches, own, visits);

  (async () => {
    let saved;
    try {
      const snap = await getDoc(doc(db, "content", "features"));
      saved = snap.exists() ? snap.data() : {};
    } catch (err) {
      // No Save button, so a failed load can't wipe what you saved.
      [switches, own].forEach((box) => box.appendChild(makeEl("p", "admin-note", "Couldn't load: " + err.message + ". Refresh to try again.")));
      return;
    }
    const off = new Set(saved.off || []);
    const boxes = SWITCHES.map(([key, text]) => {
      const label = makeEl("label", "switch-row");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.checked = !off.has(key);
      label.append(input, " " + text);
      switches.appendChild(label);
      return [key, input];
    });

    let rows = [];
    const list = makeEl("div", "admin-projects-list");
    const redraw = () => list.replaceChildren(...rows.map((r) => r.el));
    function add(item = {}) {
      const el = makeEl("div", "admin-project-row");
      const f = {
        title: field("Heading", "", item.title),
        text: field("Text", "area", item.text),
        page: select("Show on page", PAGES, item.page || "home"),
        link: field("Link (optional)", "", item.link),
        linkText: field("Button text", "", item.linkText)
      };
      const row = { el, get: () => Object.fromEntries(Object.entries(f).map(([key, x]) => [key, x.get()])) };
      el.append(...Object.values(f).map((x) => x.wrap),
        actionsRow(button("Delete section", true, () => { rows = rows.filter((r) => r !== row); redraw(); })));
      rows.push(row);
      redraw();
    }
    (saved.custom || []).forEach(add);
    own.append(list, button("+ Add section", true, () => add()));

    // Both cards save one record, so each Save keeps both up to date.
    const save = (status) => async () => {
      const custom = rows.map((r) => r.get());
      if (custom.some((s) => !s.title)) { flashStatus(status, "Every section needs a heading", true); return; }
      try {
        await setDoc(doc(db, "content", "features"), {
          off: boxes.filter(([, input]) => !input.checked).map(([key]) => key), custom
        });
        flashStatus(status, "Saved ✓");
      } catch (err) {
        flashStatus(status, "Failed: " + err.message, true);
      }
    };
    [switches, own].forEach((box) => {
      const status = makeEl("span", "admin-save-status");
      box.appendChild(actionsRow(button("Save", false, save(status)), status));
    });
  })();

  const status = makeEl("span", "admin-save-status");
  const clear = button("Delete all visit records", true, async () => {
    if (!confirm("Delete ALL visit records? This can't be undone.")) return;
    clear.disabled = true;
    let total = 0;
    try {
      for (let round = 0; round < 40; round++) {
        const snap = await getDocs(query(collection(db, "visits"), limit(200)));
        if (snap.empty) break;
        await Promise.all(snap.docs.map((d) => deleteDoc(doc(db, "visits", d.id))));
        total += snap.docs.length;
      }
      flashStatus(status, "Deleted " + total);
      onVisitsCleared();
    } catch (err) {
      flashStatus(status, "Failed: " + err.message, true);
    }
    clear.disabled = false;
  });
  visits.appendChild(actionsRow(clear, status));
}
