// ===== SHARED: DOES THIS VISITOR PREFER LESS MOTION? =====
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ===== BOOT SEQUENCE (homepage only — guarded, since other pages have no #bootScreen) =====
const bootScreen = document.getElementById("bootScreen");
if (bootScreen) {
  const bootText = document.getElementById("bootText");
  // Sub-pages set data-boot-label="Web Development" (etc.) on <body>.
  // The homepage has no label, so it keeps the original welcome text.
  const bootLabel = document.body.dataset.bootLabel;
  const bootLines = bootLabel
    ? [
        "booting assistant core...",
        `loading module: ${bootLabel}`,
        "security modules: OK",
        "render engine: OK",
        "READY."
      ]
    : [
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
  menuBtn.addEventListener("click", () => navLinks.classList.toggle("open"));
  navLinks.addEventListener("click", () => navLinks.classList.remove("open"));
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

// ===== HOLOGRAM (homepage only — guarded, since other pages have no hologram) =====
const hologram = document.getElementById("hologram");
if (hologram) {
  const speech = document.getElementById("speech");
  const botMessage = "Hi! I am the assistant for this portfolio. Ask me about the projects and skills you see here.";
  let stopTimer = null;

  function startTalking() {
    hologram.classList.add("talking");
    speech.textContent = botMessage;
    speech.style.color = "#e6fff5";
  }
  function stopTalking() {
    hologram.classList.remove("talking");
    if (stopTimer) { clearTimeout(stopTimer); stopTimer = null; }
  }
  function toggleTalk() {
    if (hologram.classList.contains("talking")) {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      stopTalking();
      return;
    }
    startTalking();
    let hasVoice = false;
    if ("speechSynthesis" in window) {
      const voice = new SpeechSynthesisUtterance(botMessage);
      voice.onend = stopTalking;
      voice.onerror = stopTalking;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(voice);
      hasVoice = true;
    }
    stopTimer = setTimeout(stopTalking, hasVoice ? 20000 : 4500);
  }
  hologram.addEventListener("click", toggleTalk);
  hologram.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleTalk(); }
  });
}

// ===== RESUME + PHOTO (shown only when the files really exist) =====
const resumeBtn = document.getElementById("resumeBtn");
if (resumeBtn) {
  fetch(resumeBtn.getAttribute("href"), { method: "HEAD" })
    .then((res) => { if (res.ok) resumeBtn.hidden = false; })
    .catch(() => {});
}
const heroPhoto = document.getElementById("heroPhoto");
if (heroPhoto) {
  const showPhoto = () => { if (heroPhoto.naturalWidth) heroPhoto.hidden = false; };
  heroPhoto.addEventListener("load", showPhoto);
  if (heroPhoto.complete) showPhoto();
}

// ===== FOOTER YEAR (every page) =====
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();
