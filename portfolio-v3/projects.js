// ===== PROJECT CARDS (Projects page) + SHORT LIST (About page) =====
(function () {
  const data = window.SITE_DATA;
  const { makeEl, safeUrl, CATEGORY_NAMES } = window;
  const cards = document.getElementById("projectCards");
  const mini = document.getElementById("miniProjects");
  const filters = document.getElementById("filters");
  const validFilters = ["all", ...Object.keys(CATEGORY_NAMES)];
  let active = validFilters.includes(location.hash.slice(1)) ? location.hash.slice(1) : "all";

  function logo(p, size) {
    const img = makeEl("img", "proj-logo");
    img.src = safeUrl(p.logo) || "favicon.svg";
    img.alt = p.title + " logo";
    img.width = img.height = size;
    return img;
  }

  function card(p) {
    const el = makeEl("article", "proj-card");
    el.id = p.id;

    const head = makeEl("div", "proj-head");
    const titles = makeEl("div");
    titles.appendChild(makeEl("h3", "", p.title));
    titles.appendChild(makeEl("span", "tag", CATEGORY_NAMES[p.category] || "Other"));
    if (p.inProgress) titles.appendChild(makeEl("span", "status-badge progress", "In progress"));
    head.append(logo(p, 56), titles);
    el.appendChild(head);

    el.appendChild(makeEl("p", "", p.summary));
    if (p.details && p.details.length) {
      const ul = makeEl("ul", "proj-details");
      p.details.forEach((d) => ul.appendChild(makeEl("li", "", d)));
      el.appendChild(ul);
    }
    [["Tech", p.tech], ["My role", p.role]].forEach(([label, value]) => {
      if (!value) return;
      const line = makeEl("p", "proj-meta");
      line.append(makeEl("strong", "", label + ": "), value);
      el.appendChild(line);
    });

    const row = makeEl("div", "proj-links");
    (p.links || []).forEach((l, i) => {
      const url = safeUrl(l.url);
      if (!url) return;
      const a = makeEl("a", "btn btn-small" + (i ? " btn-outline" : ""), l.text);
      a.href = url; a.target = "_blank"; a.rel = "noopener";
      row.appendChild(a);
    });
    if (row.children.length) el.appendChild(row);
    return el;
  }

  function drawFilters() {
    const present = validFilters.filter((f) => f === "all" || data.projects.some((p) => p.category === f));
    if (!present.includes(active)) active = "all";
    filters.replaceChildren(...present.map((f) => {
      const b = makeEl("button", "filter" + (f === active ? " active" : ""), f === "all" ? "All" : CATEGORY_NAMES[f]);
      b.type = "button";
      b.setAttribute("aria-pressed", String(f === active));
      b.addEventListener("click", () => { active = f; draw(); });
      return b;
    }));
  }

  function draw() {
    if (mini) {
      mini.replaceChildren(...data.projects.map((p) => {
        const a = makeEl("a", "mini-project");
        a.href = "projects.html#" + p.id;
        const text = makeEl("span");
        text.append(makeEl("strong", "", p.title), makeEl("small", "", p.summary));
        a.append(logo(p, 40), text);
        return a;
      }));
    }
    if (!cards) return;
    drawFilters();
    cards.replaceChildren(...data.projects.filter((p) => active === "all" || p.category === active).map(card));

    const section = document.getElementById("writeups");
    if (section && data.writeups.length) {
      section.hidden = false;
      document.getElementById("writeupCards").replaceChildren(...data.writeups.map(card));
    }
  }

  // Cards are built by script, so jump to a linked card after drawing.
  function jumpToHash() {
    const id = location.hash.slice(1);
    if (validFilters.includes(id)) { active = id; draw(); return; }
    const target = id && document.getElementById(id);
    if (target) target.scrollIntoView();
  }

  draw();
  jumpToHash();
  window.addEventListener("hashchange", jumpToHash);
  document.addEventListener("sitedata:updated", () => { draw(); jumpToHash(); });
})();
