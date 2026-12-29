// ===== PORTFOLIO ASSISTANT (home page) =====
// A small "question matcher", not a real AI model: it looks for words in
// the question and answers from data.js. It runs fully in the visitor's
// browser, so there is no secret key to steal and nothing typed here is
// sent anywhere. (A real AI model needs a private key on a server, and
// GitHub Pages cannot keep a key private.)

(function () {
  const form = document.getElementById("askForm");
  if (!form) return;

  const input = document.getElementById("askInput");
  const log = document.getElementById("chatLog");
  const chips = document.getElementById("chips");
  const hologram = document.getElementById("hologram");
  const soundBtn = document.getElementById("soundBtn");
  const canSpeak = "speechSynthesis" in window;
  const data = window.SITE_DATA;
  const { makeEl } = window;

  let soundOn = true;
  let talkTimer = null;
  let turn = 0;
  try { soundOn = sessionStorage.getItem("sound") !== "off"; } catch (err) {}

  const list = (items) => items.length > 1
    ? items.slice(0, -1).join(", ") + " and " + items[items.length - 1]
    : items.join("");
  const projectsPage = { text: "Open Projects page", url: "projects.html" };
  const aboutPage = (hash, text) => ({ text, url: "about.html" + hash });

  function allSkills() {
    return Object.values(data.skills).flat();
  }

  // The words that mean a skill: "C / C++" answers to "c" and "cpp".
  function skillWords(name) {
    const clean = (s) => s.toLowerCase().replace(/c\+\+/g, "cpp").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
    if (name === "Git & GitHub") return ["git"];          // "GitHub" alone means: show the link
    if (name === "Kali Linux") return ["kali", "linux"];
    if (name === "SET") return ["know set", "use set", "social engineering"]; // "set" is an everyday word
    return name.split(" / ").map(clean);
  }

  function projectAnswer(p) {
    const parts = [`${p.title}: ${p.summary}`];
    if (p.role) parts.push(`Role: ${p.role}.`);
    if (p.tech) parts.push(`Tools used: ${p.tech}.`);
    return { text: parts.join(" "), say: `${p.title}. ${p.summary} Want the details? Tap the link below.`,
      links: [{ text: "See details", url: "projects.html#" + p.id }] };
  }

  // Reading a long list aloud sounds robotic, so the voice gets a short,
  // chatty version ("say") while the screen keeps the full list.
  const few = (items, n = 3) => list(items.slice(0, n));
  const shortTitle = (p) => p.title.split(" — ")[0];

  // Each topic: words that point to it, and the answer. The topic with the
  // most matching words wins.
  const topics = [
    { words: ["hi", "hello", "hey", "namaste", "good morning", "good evening"],
      weight: 0.5,
      answer: () => ({ text: "Hello! Ask me about Kaushal's projects, skills, training, goals or how to contact him." }) },
    { words: ["are you real", "are you ai", "are you a bot", "real ai", "a bot", "a human", "a real person", "who are you", "your name", "what are you", "chatgpt"],
      weight: 2,
      answer: () => ({ text: "I'm the portfolio assistant for Kaushal. I'm a simple question matcher that answers from his details, not a full AI model." }) },
    { words: ["who is", "about him", "about kaushal", "about you", "introduce", "introduction", "tell me about", "yourself", "intro", "cyber"],
      weight: 0.9,
      answer: () => ({ text: "In Kaushal's own words: " + (data.about[0] || ""), links: [aboutPage("", "Read full intro")] }) },
    { words: ["project", "projects", "built", "build", "work done", "made", "portfolio of"],
      answer: () => ({ text: `Kaushal's projects include ${list(data.projects.map((p) => p.title.replace(" — ", " ")))}. Ask me about any one of them.`,
        say: `Sure! Kaushal has quite a few projects. Some of them are ${few(data.projects.map(shortTitle))}. Which one would you like to hear about?`,
        links: [projectsPage] }) },
    { words: ["skill", "skills", "technology", "technologies", "tech stack", "programming", "coding", "what can", "good at", "know"],
      answer: () => ({ text: `Security tools: ${list(data.skills.tools)}. Languages and data: ${list(data.skills.languages)}. Web: ${list(data.skills.web)}. Platforms: ${list(data.skills.platforms)}.`,
        say: `He's mostly into security. He works with tools like ${few(data.skills.tools)}, and codes in ${few(data.skills.languages)}. I've put the full list on screen.`,
        links: [aboutPage("#skills", "See skills")] }) },
    { words: ["security", "hacking", "hacker", "ethical", "pentest", "penetration", "bug bounty", "bug"],
      answer: () => ({ text: `Security tools: ${list(data.skills.tools)}. ${data.experience.length ? data.experience[0].title + "." : ""}`,
        say: `Security is his favourite area. He works with ${few(data.skills.tools)}, among other tools.`,
        links: [{ text: "Security projects", url: "projects.html#security" }] }) },
    { words: ["study", "studies", "studying", "education", "college", "degree", "bca", "diploma", "student", "qualification"],
      weight: 1.2,
      answer: () => ({ text: `Education and experience: ${data.experience.map((e) => e.title + (e.note ? " (" + e.note + ")" : "")).join("; ")}.`, links: [aboutPage("#education", "Education")] }) },
    { words: ["experience", "training", "internship", "job", "worked", "company"],
      answer: () => ({ text: data.experience.length ? `${data.experience[0].title}. ${(data.experience[0].points || []).join(" ")}` : "No experience is listed yet.", links: [aboutPage("#education", "Experience")] }) },
    { words: ["certificate", "certificates", "certification", "certifications", "achievement", "achievements", "award", "hackathon"],
      weight: 1.2,
      answer: () => ({ text: `Certifications and training: ${list(data.certs.map((c) => c.title + (c.issuer ? " from " + c.issuer : "")))}. ${data.achievements.slice(0, 3).join(" ")}`,
        say: `He has some training and certificates, such as ${few(data.certs.map((c) => c.title), 2)}. You can see all of them on screen.`,
        links: [aboutPage("#certifications", "See certifications")] }) },
    { words: ["goal", "goals", "future", "dream", "plan", "ambition", "aim"],
      answer: () => ({ text: `His goals: ${list(data.goals.map((g) => g.charAt(0).toLowerCase() + g.slice(1)))}.`, links: [aboutPage("#goals", "See goals")] }) },
    { words: ["interest", "interests", "hobby", "hobbies", "passion", "design", "graphic", "photography", "painting", "sketching", "art"],
      answer: () => ({ text: `Kaushal's interests: ${data.profile.interests}.` }) },
    { words: ["where", "location", "live", "lives", "city", "from", "based"],
      weight: 0.8,
      answer: () => ({ text: `Kaushal is based in ${data.profile.location}.` }) },
    { words: ["speak", "speaks", "hindi", "english", "spoken"],
      weight: 1.5,
      answer: () => ({ text: `Kaushal speaks ${data.profile.spoken}.` }) },
    { words: ["contact", "email", "mail", "reach", "hire", "hiring", "message", "linkedin", "github", "phone", "number", "call", "whatsapp", "connect"],
      weight: 1.3,
      answer: () => ({ text: `Email Kaushal at ${data.contact.email}, or use LinkedIn, GitHub or the contact form.`, links: [
        { text: "Email", url: "mailto:" + data.contact.email }, { text: "LinkedIn", url: data.contact.linkedin },
        { text: "GitHub", url: data.contact.github }, aboutPage("#contact", "Contact form")] }) },
    { words: ["resume", "cv", "biodata"],
      weight: 1.5,
      answer: () => (!window.featureOn || window.featureOn("resume"))
        ? { text: "You can read and download Kaushal's resume on the Resume page.", links: [{ text: "Open Resume page", url: "resume.html" }] }
        : { text: `Please ask for the resume at ${data.contact.email}.`, links: [{ text: "Email", url: "mailto:" + data.contact.email }] } },
    { words: ["thank", "thanks", "thank you", "bye", "goodbye"],
      weight: 0.8,
      answer: () => ({ text: "You're welcome! Thanks for visiting." }) }
  ];

  // Whole words only, so "hi" does not match inside "hiring".
  const has = (question, word) => ` ${question} `.includes(` ${word} `);

  function findAnswer(raw) {
    const q = raw.toLowerCase().replace(/c\+\+/g, "cpp").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();

    // 1. Answers you added in the dashboard win over everything else.
    const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
    const own = data.answers.find((a) => String(a.words || "").split(",").map(norm).some((w) => w && has(q, w)));
    if (own) return { text: own.answer };

    // 2. A question about one particular project.
    const project = data.projects.find((p) =>
      (p.keywords || []).concat(p.title.toLowerCase()).some((k) => has(q, k)));
    if (project) return projectAnswer(project);

    // 3. "Do you know Python?" — one particular skill.
    const skill = allSkills().find((s) => skillWords(s).some((word) => has(q, word)));
    if (skill) return { text: `Yes, ${skill} is one of Kaushal's listed skills.`, links: [aboutPage("#skills", "See all skills")] };

    // 4. General topics.
    let best = null, bestScore = 0;
    topics.forEach((t) => {
      const score = t.words.filter((w) => has(q, w)).length * (t.weight || 1);
      if (score > bestScore) { best = t; bestScore = score; }
    });
    if (best) return best.answer();

    return { text: "I don't have an answer for that. I can tell you about Kaushal's projects, skills, training, goals or contact details.", links: [{ text: "Email Kaushal", url: "mailto:" + data.contact.email }] };
  }

  // ===== GAME: spot the phishing link =====
  // Made-up ".example" addresses only; none of them is a real website.
  const ROUNDS = [
    { safe: "https://mybank.example/login", trap: "https://mybank-login.example/verify",
      tip: "Extra words like \"-login\" make it a completely different website." },
    { safe: "https://account.shop.example/", trap: "https://shop.example.account-check.example/",
      tip: "Read the name just before the first single slash. The right-hand end shows who owns it." },
    { safe: "https://cloudmail.example/", trap: "https://c1oudmail.example/",
      tip: "The number 1 is pretending to be the letter l." },
    { safe: "https://college.example/results", trap: "https://college.example@get-files.example/results",
      tip: "Everything before the @ is ignored. You would land on get-files.example." },
    { safe: "https://wallet.example/pay", trap: "http://wallet.example/pay",
      tip: "Plain http is not encrypted. But https alone does not prove a site is honest either." }
  ];

  function startGame() {
    if (window.featureOn && !window.featureOn("game")) { addMessage("bot", "The game is switched off right now."); return; }
    let round = 0, score = 0;
    const say = (message) => { addMessage("bot", message); talk(message); };

    function next() {
      if (round === ROUNDS.length) {
        const praise = score === ROUNDS.length ? "Sharp eyes!" : score >= 3 ? "Good work." : "Now you know the tricks.";
        say(`You scored ${score} out of ${ROUNDS.length}. ${praise} Press the game button to play again.`);
        return;
      }
      const r = ROUNDS[round];
      const item = addMessage("bot", `Round ${round + 1} of ${ROUNDS.length}: which link is the trap?`);
      const box = makeEl("div", "game-choices");
      const options = Math.random() < 0.5 ? [r.safe, r.trap] : [r.trap, r.safe];
      options.forEach((address) => {
        const b = makeEl("button", "game-choice", address);
        b.type = "button";
        b.addEventListener("click", () => {
          const right = address === r.trap;
          if (right) score++;
          round++;
          box.querySelectorAll("button").forEach((other) => {
            other.disabled = true;
            if (other.textContent === r.trap) other.classList.add("is-trap");
          });
          say((right ? "Correct! " : "Not that one. ") + r.tip);
          next();
          // Keep the explanation in view, not only the next question.
          log.scrollTop = box.parentElement.offsetTop + box.parentElement.offsetHeight - 8;
        });
        box.appendChild(b);
      });
      item.appendChild(box);
      log.scrollTop = log.scrollHeight;
    }

    stopTalking();
    next();
  }

  // ===== TERMINAL MODE =====
  const termBtn = document.getElementById("termBtn");
  const chat = log.closest(".chat");
  let terminal = false;

  const COMMANDS = {
    help: () => "whoami      who is Kaushal\nls          list projects\ncat <name>  open one, e.g. cat vidya\nskills      tools and languages\ngoals       what he is aiming for\ncontact     how to reach him\nplay        spot the phishing link\ntheme       change the colour\nclear       clean the screen\nexit        back to chat",
    whoami: () => `${data.profile.name} | ${data.profile.role}\n${data.profile.location}`,
    ls: () => data.projects.map((p) => p.id).join("\n"),
    skills: () => Object.entries(data.skills).map(([group, items]) => `[${group}] ${items.join(", ")}`).join("\n"),
    goals: () => data.goals.map((g) => "- " + g).join("\n"),
    contact: () => [data.contact.email, data.contact.linkedin, data.contact.github].filter(Boolean).join("\n"),
    sudo: () => "Nice try. This incident will be reported... to nobody. 🙂"
  };

  function setTerminal(on) {
    terminal = on;
    chat.classList.toggle("terminal", on);
    termBtn.setAttribute("aria-pressed", String(on));
    termBtn.textContent = on ? "💬 Chat" : ">_ Terminal";
    input.placeholder = on ? "type help" : "Type a question…";
  }
  termBtn.addEventListener("click", () => {
    stopTalking();
    setTerminal(!terminal);
    addMessage("bot", terminal ? "Terminal ready. Type help and press Enter." : "Back to chat. Ask me anything about Kaushal.");
    if (terminal) input.focus();
  });

  function runCommand(line) {
    const [name, ...rest] = line.toLowerCase().split(/\s+/);
    if (name === "clear") { log.replaceChildren(); return; }
    if (name === "exit") { termBtn.click(); return; }
    addMessage("user", "$ " + line);
    if (name === "play") { startGame(); return; }
    if (name === "theme") {
      if (window.featureOn && !window.featureOn("themes")) { addMessage("bot", "Colour themes are switched off right now."); return; }
      const themeButton = document.getElementById("themeBtn");
      if (themeButton) themeButton.click();
      addMessage("bot", "Colour changed.");
      return;
    }
    if (name === "cat" || name === "open") {
      const project = data.projects.find((p) => p.id === rest[0]);
      if (!project) { addMessage("bot", "No such project. Type ls to see the names."); return; }
      const reply = projectAnswer(project);
      addMessage("bot", reply.text, reply.links);
      return;
    }
    if (Object.prototype.hasOwnProperty.call(COMMANDS, name)) { addMessage("bot", COMMANDS[name]()); return; }
    const reply = findAnswer(line);
    addMessage("bot", reply.text, reply.links);
  }

  function addMessage(who, text, links) {
    const item = makeEl("div", "msg msg-" + who);
    item.appendChild(makeEl("p", "", text));
    if (links && links.length) {
      const row = makeEl("div", "msg-links");
      links.forEach((l) => {
        const url = window.safeUrl(l.url);
        if (!url) return;
        const a = makeEl("a", "", l.text);
        a.href = url;
        if (/^https?:/.test(url)) { a.target = "_blank"; a.rel = "noopener"; }
        row.appendChild(a);
      });
      item.appendChild(row);
    }
    log.appendChild(item);
    log.scrollTop = who === "bot" ? item.offsetTop - 8 : log.scrollHeight;
    return item;
  }

  function stopTalking() {
    turn++;
    clearTimeout(talkTimer);
    if (canSpeak) window.speechSynthesis.cancel();
    hologram.classList.remove("talking");
  }

  // Every browser ships different voices. Pick the most human-sounding
  // English one: "Natural" and "Google" voices beat the old robotic ones.
  let voice = null;
  function score(v) {
    const lang = v.lang.replace("_", "-").toLowerCase();
    if (!lang.startsWith("en")) return -1;
    let points = 1;
    if (/natural|neural/i.test(v.name)) points += 40;
    else if (/google|online|premium|enhanced/i.test(v.name)) points += 20;
    if (lang === "en-in") points += 10;
    else if (lang === "en-gb" || lang === "en-us") points += 5;
    return points;
  }
  function pickVoice() {
    const best = window.speechSynthesis.getVoices()
      .filter((v) => score(v) > 0)
      .sort((a, b) => score(b) - score(a))[0];
    voice = best || null;
  }
  if (canSpeak) {
    pickVoice();
    window.speechSynthesis.onvoiceschanged = pickVoice;
  }

  // Rewrite things a voice reads badly.
  function speakable(text) {
    return String(text)
      .replace(/https?:\/\/\S+/g, "the link on screen")
      .replace(/([\w.+-]+)@([\w-]+)\.([\w.]+)/g, (all, name, site, end) => `${name} at ${site} dot ${end.replace(/\./g, " dot ")}`)
      .replace(/C \/ C\+\+/g, "C and C plus plus")
      .replace(/C\+\+/g, "C plus plus")
      .replace(/\b(VIDYA|SENTRA|NIDAN)\b/g, (word) => word[0] + word.slice(1).toLowerCase())
      .replace(/\s+[—–|]\s+/g, ", ")
      .replace(/&/g, "and")
      .replace(/\p{Extended_Pictographic}/gu, "");
  }

  function talk(text) {
    stopTalking();
    const mine = turn;
    const done = () => { if (mine === turn) hologram.classList.remove("talking"); };
    hologram.classList.add("talking");
    if (soundOn && canSpeak) {
      // One sentence at a time gives natural pauses, and stops some
      // browsers cutting off a long answer halfway.
      const sentences = speakable(text).split(/(?<=[.!?])\s+/).filter(Boolean);
      sentences.forEach((sentence, i) => {
        const line = new SpeechSynthesisUtterance(sentence);
        if (voice) line.voice = voice;
        line.lang = voice ? voice.lang : "en-IN";
        if (i === sentences.length - 1) line.onend = done;
        line.onerror = done;
        window.speechSynthesis.speak(line);
      });
      talkTimer = setTimeout(done, Math.max(30000, text.length * 120));
    } else {
      talkTimer = setTimeout(done, Math.min(6000, 1200 + text.length * 25));
    }
  }

  function ask(question) {
    const text = question.trim();
    if (!text) return;
    // Secret door: type /admin to open the sign-in page.
    if (text.toLowerCase() === "/admin") { location.href = "admin.html"; return; }
    if (terminal) { runCommand(text); return; }
    addMessage("user", text);
    if (/\b(play|game|quiz)\b/i.test(text)) { startGame(); return; }
    const reply = findAnswer(text);
    addMessage("bot", reply.text, reply.links);
    talk(reply.say || reply.text);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    ask(input.value);
    input.value = "";
  });
  chips.addEventListener("click", (e) => {
    const button = e.target.closest("button[data-q]");
    if (button) ask(button.dataset.q);
  });

  function showSound() {
    soundBtn.textContent = soundOn ? "🔊 Voice on" : "🔇 Voice off";
    soundBtn.setAttribute("aria-pressed", String(soundOn));
  }
  if (!canSpeak) soundBtn.hidden = true;
  soundBtn.addEventListener("click", () => {
    soundOn = !soundOn;
    try { sessionStorage.setItem("sound", soundOn ? "on" : "off"); } catch (err) {}
    if (!soundOn) stopTalking();
    showSound();
  });
  showSound();

  // Tapping the hologram stops it, or greets the visitor.
  function tapHologram() {
    if (hologram.classList.contains("talking")) { stopTalking(); return; }
    const hello = "Hi! I'm Kaushal's portfolio assistant. Pick a question or type your own.";
    addMessage("bot", hello);
    talk(hello);
  }
  hologram.addEventListener("click", tapHologram);
  hologram.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tapHologram(); }
  });
  window.addEventListener("pagehide", stopTalking);
})();
