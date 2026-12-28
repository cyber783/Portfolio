// ===== PUTS THE TEXT ON THE PAGE =====
// Draws everything from SITE_DATA, and draws again when the saved
// dashboard content arrives. Text is always inserted as text, never HTML.
(function () {
  const data = window.SITE_DATA;
  const { makeEl, safeUrl } = window;
  const byId = (id) => document.getElementById(id);
  const text = (id, value) => { const el = byId(id); if (el) el.textContent = value; };
  const fill = (id, nodes) => { const el = byId(id); if (el) el.replaceChildren(...nodes); };
  const show = (id, visible) => { const el = byId(id); if (el) el.hidden = !visible; };
  const link = (url, label) => {
    const a = makeEl("a", "", label);
    a.href = url;
    if (!url.startsWith("mailto:")) { a.target = "_blank"; a.rel = "noopener"; }
    return a;
  };

  function draw() {
    const p = data.profile;
    text("pKicker", p.kicker);
    text("pName", p.name);
    if (byId("pName")) byId("pName").dataset.text = p.name;
    text("pRole", p.role);
    text("pPitch", p.pitch);

    const photo = byId("heroPhoto");
    const photoUrl = safeUrl(p.photoUrl);
    if (photo && photoUrl && photo.getAttribute("src") !== photoUrl) photo.src = photoUrl;
    const resume = byId("resumeBtn");
    const resumeUrl = safeUrl(p.resumeUrl);
    if (resume && resumeUrl) { resume.href = resumeUrl; resume.hidden = false; }

    fill("aboutContent", data.about.map((para) => makeEl("p", "", para)));
    text("aboutNote", data.aboutNote);

    for (const key of ["tools", "languages", "web", "platforms"]) {
      fill(key + "List", data.skills[key].map((v) => makeEl("li", "", v)));
      const list = byId(key + "List");
      if (list) list.parentElement.hidden = !data.skills[key].length;
    }

    fill("goalList", data.goals.map((g) => makeEl("li", "", g)));
    show("goals", data.goals.length);

    fill("experienceList", data.experience.map((item) => {
      const card = makeEl("article");
      card.appendChild(makeEl("h3", "", item.title));
      if (item.note) card.appendChild(makeEl("p", "cert-meta", item.note));
      if (item.points && item.points.length) {
        const ul = makeEl("ul", "proj-details");
        item.points.forEach((point) => ul.appendChild(makeEl("li", "", point)));
        card.appendChild(ul);
      }
      return card;
    }));
    show("education", data.experience.length);

    fill("certsList", data.certs.map((c) => {
      const card = makeEl("article", "cert-item");
      card.appendChild(makeEl("h3", "", c.title || "Untitled certification"));
      const meta = [c.issuer, c.date].filter(Boolean).join(" — ");
      if (meta) card.appendChild(makeEl("p", "cert-meta", meta));
      const url = safeUrl(c.link);
      if (url) card.appendChild(link(url, "View certificate"));
      return card;
    }));
    fill("achievementList", data.achievements.map((a) => makeEl("li", "", a)));
    show("achievementsTitle", data.achievements.length);
    show("certifications", data.certs.length || data.achievements.length);

    const c = data.contact;
    const links = [["mailto:" + c.email, c.email, c.email], [c.linkedin, "LinkedIn", c.linkedin], [c.github, "GitHub", c.github]]
      .filter(([url, , raw]) => raw && safeUrl(url));
    if (byId("contactLinks")) {
      byId("contactLinks").replaceChildren(...links.flatMap(([url, label], i) => (i ? [" | "] : []).concat(link(url, label))));
    }
  }

  draw();
  document.addEventListener("sitedata:updated", draw);
})();
