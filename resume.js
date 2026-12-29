// ===== RESUME PAGE =====
// Builds the resume from the same details as the rest of the site, so an
// edit in the dashboard updates it too.
(function () {
  const data = window.SITE_DATA;
  const { makeEl, safeUrl } = window;
  const cv = document.getElementById("cv");
  const fallback = document.getElementById("pdfFallback");

  function part(title, ...nodes) {
    const box = makeEl("div", "cv-part");
    box.append(makeEl("h2", "", title), ...nodes);
    return box;
  }
  function bullets(items) {
    const ul = makeEl("ul");
    items.forEach((item) => ul.appendChild(makeEl("li", "", item)));
    return ul;
  }

  function draw() {
    const p = data.profile;
    const c = data.contact;
    const head = makeEl("div", "cv-head");
    head.append(makeEl("h1", "", p.name), makeEl("p", "cv-role", p.role),
      makeEl("p", "cv-contact", [p.location, c.email].filter(Boolean).join("  |  ")));
    const links = makeEl("p", "cv-contact");
    [c.linkedin, c.github].forEach((raw) => {
      const url = raw && safeUrl(raw);
      if (!url) return;
      const a = makeEl("a", "", url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""));
      a.href = url; a.target = "_blank"; a.rel = "noopener";
      links.append(a, " ");
    });
    head.appendChild(links);

    const parts = [head];
    const summary = [p.pitch, data.about[0]].filter(Boolean).join(" ");
    if (summary) parts.push(part("Summary", makeEl("p", "", summary)));

    const labels = { tools: "Security", languages: "Languages & Data", web: "Web", platforms: "Platforms" };
    const skills = Object.entries(labels).filter(([key]) => data.skills[key].length).map(([key, label]) => {
      const line = makeEl("p");
      line.append(makeEl("strong", "", label + ": "), data.skills[key].join(", "));
      return line;
    });
    if (skills.length) parts.push(part("Skills", ...skills));

    if (data.experience.length) parts.push(part("Education & Experience", ...data.experience.map((e) => {
      const box = makeEl("div", "cv-item");
      box.appendChild(makeEl("h3", "", e.title));
      if (e.note) box.appendChild(makeEl("p", "cv-note", e.note));
      if (e.points && e.points.length) box.appendChild(bullets(e.points));
      return box;
    })));

    if (data.projects.length) parts.push(part("Projects", ...data.projects.map((project) => {
      const line = makeEl("p");
      line.append(makeEl("strong", "", project.title + (project.status === "progress" ? " (in progress)" : "") + ": "), project.summary || "");
      return line;
    })));

    if (data.certs.length) parts.push(part("Certifications & Training",
      bullets(data.certs.map((x) => [x.title, x.issuer, x.date].filter(Boolean).join(", ")))));
    if (data.achievements.length) parts.push(part("Achievements", bullets(data.achievements)));
    if (p.spoken) parts.push(part("Spoken Languages", makeEl("p", "", p.spoken)));
    cv.replaceChildren(...parts);

    // A resume link saved in the dashboard, used when no PDF was uploaded.
    const link = safeUrl(p.resumeUrl);
    if (link && fallback.isConnected) { fallback.href = link; fallback.target = "_blank"; fallback.rel = "noopener"; fallback.hidden = false; }
  }

  function showState() {
    const off = !window.featureOn("resume");
    cv.hidden = off;
    document.querySelector(".resume-actions").hidden = off;
    document.getElementById("resumeOff").hidden = !off;
  }

  draw();
  showState();
  document.addEventListener("sitedata:updated", () => { draw(); showState(); });

  // Or a PDF file placed next to the site files.
  fetch("Kaushal_Rana_Resume.pdf", { method: "HEAD" }).then((res) => {
    if (res.ok && !fallback.getAttribute("href")) { fallback.href = "Kaushal_Rana_Resume.pdf"; fallback.hidden = false; }
  }).catch(() => {});

  document.getElementById("printBtn").addEventListener("click", () => window.print());
})();
