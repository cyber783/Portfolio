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

  function runBootSequence() {
    if (reduceMotion) {
      if (bootFill) bootFill.style.width = "100%";
      if (bootPercent) bootPercent.textContent = "100%";
      bootScreen.classList.add("hide");
      return;
    }
    const totalChars = bootLines.reduce((sum, line) => sum + line.length, 0);
    let typedChars = 0;
    let lineIndex = 0;
    let charIndex = 0;

    function updateProgress() {
      if (!bootFill || !bootPercent) return;
      const pct = Math.min(100, Math.round((typedChars / totalChars) * 100));
      bootFill.style.width = pct + "%";
      bootPercent.textContent = pct + "%";
    }

    function typeLine() {
      if (lineIndex >= bootLines.length) {
        updateProgress();
        setTimeout(() => bootScreen.classList.add("hide"), 500);
        return;
      }
      const currentLine = bootLines[lineIndex];
      if (charIndex < currentLine.length) {
        bootText.textContent += currentLine[charIndex];
        charIndex++;
        typedChars++;
        updateProgress();
        setTimeout(typeLine, 30);
      } else {
        bootText.textContent += "\n";
        lineIndex++;
        charIndex = 0;
        setTimeout(typeLine, 200);
      }
    }
    typeLine();
  }
  runBootSequence();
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

// ===== TYPEWRITER SUBTITLE (homepage only) =====
const typedEl = document.getElementById("typedText");
if (typedEl) {
  const fullText = "Web Developer · Software Developer · Cyber Security";
  if (reduceMotion) {
    typedEl.textContent = fullText;
  } else {
    let typeIndex = 0;
    function typeNextChar() {
      if (typeIndex < fullText.length) {
        typedEl.textContent += fullText[typeIndex];
        typeIndex++;
        setTimeout(typeNextChar, 70);
      }
    }
    typeNextChar();
  }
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
const talkBtn = document.getElementById("talkBtn");
if (hologram && talkBtn) {
  const talkLabel = document.getElementById("talkLabel");
  const speech = document.getElementById("speech");
  const botMessage = "Hi! I am the assistant for this portfolio. Ask me about the projects and skills you see here.";
  let stopTimer = null;

  function startTalking() {
    hologram.classList.add("talking");
    talkLabel.textContent = "Stop";
    speech.textContent = botMessage;
    speech.style.color = "#e6fff5";
  }
  function stopTalking() {
    hologram.classList.remove("talking");
    talkLabel.textContent = "Talk to me";
    if (stopTimer) { clearTimeout(stopTimer); stopTimer = null; }
  }
  talkBtn.addEventListener("click", () => {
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
  });
}

// ===== FOOTER YEAR (every page) =====
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();
