// ===== EXTRAS: colour themes, skill proof, card glow =====
(function () {
  const data = window.SITE_DATA;
  const { makeEl } = window;

  // ----- Colour theme button in the header -----
  const themes = ["green", "blue", "amber"];
  let theme = "green";
  try { theme = localStorage.getItem("theme") || "green"; } catch (err) {}
  if (!themes.includes(theme)) theme = "green";

  const header = document.querySelector("header");
  if (header) {
    const button = makeEl("button", "theme-btn", "🎨");
    button.type = "button";
    button.id = "themeBtn";
    button.title = "Change colour";
    button.setAttribute("aria-label", "Change colour theme");
    button.addEventListener("click", () => {
      theme = themes[(themes.indexOf(theme) + 1) % themes.length];
      apply();
      try { localStorage.setItem("theme", theme); } catch (err) {}
    });
    header.insertBefore(button, document.getElementById("menuBtn"));
  }
  function apply() {
    document.documentElement.dataset.theme = theme;
  }
  apply();

  // ----- About page: press a skill to see the projects that use it -----
  const groups = document.querySelector(".skill-groups");
  const proof = document.getElementById("skillProof");
  if (groups && proof) {
    // Words that count as using a skill. Matched as whole words.
    const wordsFor = (skill) => skill.split(" / ").concat(skill === "Git & GitHub" ? ["GitHub"] : [])
      .map((w) => w.toLowerCase());
    const uses = (project, skill) => {
      const haystack = [project.tech, project.summary].concat(project.details || []).join(" ").toLowerCase();
      return wordsFor(skill).some((word) => {
        const safe = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return new RegExp("(^|[^a-z0-9])" + safe + "($|[^a-z0-9+#])").test(haystack);
      });
    };
    const projectsFor = (skill) => data.projects.filter((p) => uses(p, skill));

    function mark() {
      proof.replaceChildren(makeEl("span", "", "Tip: press a highlighted skill to see where I used it."));
      groups.querySelectorAll("li").forEach((li) => {
        const found = projectsFor(li.textContent).length > 0;
        li.classList.toggle("has-proof", found);
        if (found) { li.tabIndex = 0; li.setAttribute("role", "button"); }
      });
    }
    function open(li) {
      if (!li || !li.classList.contains("has-proof")) return;
      groups.querySelectorAll("li").forEach((other) => other.classList.toggle("chosen", other === li));
      const links = projectsFor(li.textContent).map((p) => {
        const a = makeEl("a", "tag", p.title);
        a.href = "projects.html#" + p.id;
        return a;
      });
      proof.replaceChildren(makeEl("strong", "", li.textContent + " is used in:"), ...links);
    }
    groups.addEventListener("click", (e) => open(e.target.closest("li")));
    groups.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(e.target.closest("li")); }
    });
    mark();
    document.addEventListener("sitedata:updated", mark);
  }

  // ----- A soft light follows the mouse over project cards -----
  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest && e.target.closest(".proj-card");
    if (!card) return;
    const box = card.getBoundingClientRect();
    card.style.setProperty("--mx", e.clientX - box.left + "px");
    card.style.setProperty("--my", e.clientY - box.top + "px");
  });
})();
