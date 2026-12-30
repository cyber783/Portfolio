// ===== SHARED: DOES THIS VISITOR PREFER LESS MOTION? =====
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ===== BOOT SEQUENCE (homepage only) =====
const bootScreen = document.getElementById("bootScreen");
if (bootScreen) {
  const bootText = document.getElementById("bootText");
  const bootLines = [
    "booting assistant core...",
    "loading profile: Kaushal Rana",
    "security modules: OK",
    "render engine: OK",
    "WELCOME."
  ];

  const bootFill = document.getElementById("bootFill");
  const bootPercent = document.getElementById("bootPercent");

  // Under one second, and only on the first page of a visit.
  let seen = false;
  try {
    seen = sessionStorage.getItem("booted") === "1";
    sessionStorage.setItem("booted", "1");
  } catch (err) { /* storage blocked: just show it */ }

  if (reduceMotion || seen) {
    bootScreen.remove();
  } else {
    bootText.textContent = bootLines.join("\n");
    const start = performance.now();
    (function tick(now) {
      const pct = Math.max(0, Math.min(100, Math.round(((now - start) / 600) * 100)));
      bootFill.style.width = pct + "%";
      bootPercent.textContent = pct + "%";
      if (pct < 100) requestAnimationFrame(tick);
    })(start);
    setTimeout(() => bootScreen.classList.add("hide"), 700);
  }
}

// ===== BACKGROUND MATRIX RAIN EFFECT (every page) =====
const canvas = document.getElementById("matrixRain");
if (canvas) {
  const ctx = canvas.getContext("2d");
  const characters = "01//''?''H4c{3r?$#0123E}xPlo!t$&%#01010101@#$010100053(ur!7y010?110?001?";
  const fontSize = 16;
  let drops = [];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    drops = Array(Math.floor(canvas.width / fontSize)).fill(1);
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function drawRain() {
    ctx.fillStyle = "rgba(6, 19, 15, 0.08)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#0aad43";
    ctx.font = fontSize + "px monospace";

    drops.forEach((y, i) => {
      const char = characters[Math.floor(Math.random() * characters.length)];
      ctx.fillText(char, i * fontSize, y * fontSize);
      if (y * fontSize > canvas.height && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i]++;
    });
  }
  if (!reduceMotion) setInterval(drawRain, 50);
}

// ===== MOBILE MENU TOGGLE (every page) =====
const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");
if (menuBtn && navLinks) {
  const closeMenu = () => {
    navLinks.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  };
  menuBtn.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(isOpen));
  });
  navLinks.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
      menuBtn.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (!navLinks.contains(event.target) && !menuBtn.contains(event.target)) closeMenu();
  });
}

// ===== SCROLL PROGRESS BAR (every page) =====
const scrollProgress = document.getElementById("scrollProgress");
if (scrollProgress) {
  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress.style.width = (docHeight > 0 ? (scrollTop / docHeight) * 100 : 0) + "%";
  });
}

// ===== SECTIONS REVEAL AFTER SCROLL (every page) =====
const revealEls = document.querySelectorAll(".reveal");
if (reduceMotion) {
  revealEls.forEach((el) => el.classList.add("visible"));
} else {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach((el) => revealObserver.observe(el));
}

// ===== PHOTO (shown only when the file really exists) =====
const heroPhoto = document.getElementById("heroPhoto");
if (heroPhoto) {
  const showPhoto = () => { if (heroPhoto.naturalWidth) heroPhoto.hidden = false; };
  heroPhoto.addEventListener("load", showPhoto);
  if (heroPhoto.complete) showPhoto();
}

// ===== FOOTER YEAR (every page) =====
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ===== ADMIN PAGES: refuse to run inside someone else's frame =====
if (document.body.hasAttribute("data-admin") && window.top !== window.self) {
  document.body.textContent = "For safety, this page can't be shown inside another site.";
}

// ===== SECRET WAYS INTO THE ADMIN SIGN-IN =====
window.openAdmin = () => {
  try { sessionStorage.setItem("door", "open"); } catch (e) {}
  location.href = "admin.html";
};
// Tap the <ECKR/> logo 5 times quickly, or press Ctrl + Alt + A.
// These only open the sign-in page. The real lock is your password plus
// the database rules, so finding the secret gets a stranger nowhere.
const tapLogo = document.querySelector("a.logo[data-tap]");
if (tapLogo) {
  let taps = 0;
  let tapTimer = null;
  tapLogo.addEventListener("click", (e) => {
    e.preventDefault();
    clearTimeout(tapTimer);
    taps += 1;
    if (taps >= 5) { taps = 0; window.openAdmin(); return; }
    tapTimer = setTimeout(() => {
      taps = 0;
      const href = tapLogo.getAttribute("href");
      if (href.startsWith("#")) window.scrollTo({ top: 0 });
      else location.href = href;
    }, 600);
  });
}
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey && e.altKey && e.code === "KeyA") {
    e.preventDefault();
    window.openAdmin();
  }
});

// ===== OLD LINKS (from the one-page version) =====
if (/(\/|index\.html)$/.test(location.pathname)) {
  const moved = { "#work": "projects.html", "#about": "about.html", "#skills": "about.html#skills",
    "#certifications": "about.html#certifications", "#contact": "about.html#contact" };
  if (moved[location.hash]) location.replace(moved[location.hash]);
}
