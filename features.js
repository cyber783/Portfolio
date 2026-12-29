// ===== FEATURE SWITCHES + YOUR OWN SECTIONS =====
// The dashboard's Features tab saves which parts are switched off and any
// sections you added. This file applies them to the public pages.
(function () {
  const data = window.SITE_DATA;
  const { makeEl, safeUrl } = window;
  const KEYS = ["assistant", "terminal", "game", "themes", "effects", "contact", "resume", "analytics"];
  window.featureOn = (key) => !data.features.off.includes(key);

  // Remember the last choice so a switched-off part doesn't flash up first.
  try {
    const saved = JSON.parse(localStorage.getItem("featuresOff"));
    if (Array.isArray(saved)) data.features.off = saved.filter((k) => KEYS.includes(k));
  } catch (err) {}

  function drawSections() {
    const page = document.body.dataset.page;
    const footer = document.querySelector("footer");
    if (!page || !footer) return;
    let holder = document.getElementById("customSections");
    if (!holder) {
      holder = makeEl("div", "custom-sections");
      holder.id = "customSections";
      footer.before(holder);
    }
    holder.replaceChildren(...data.features.custom
      .filter((s) => s && s.title && (s.page || "home") === page)
      .map((s) => {
        const block = makeEl("section", "custom-block");
        block.appendChild(makeEl("h2", "", String(s.title)));
        String(s.text || "").split(/\n+/).filter(Boolean).forEach((p) => block.appendChild(makeEl("p", "", p)));
        const url = safeUrl(s.link);
        if (url) {
          const a = makeEl("a", "btn btn-small", s.linkText || "Open link");
          a.href = url;
          if (/^https?:/.test(url)) { a.target = "_blank"; a.rel = "noopener"; }
          block.appendChild(a);
        }
        return block;
      }));
  }

  function apply() {
    KEYS.forEach((key) => document.documentElement.classList.toggle("off-" + key, !window.featureOn(key)));
    drawSections();
  }

  apply();
  document.addEventListener("sitedata:updated", () => {
    apply();
    try { localStorage.setItem("featuresOff", JSON.stringify(data.features.off)); } catch (err) {}
  });
})();
