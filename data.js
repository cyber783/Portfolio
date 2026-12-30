// ===== ONE PLACE FOR YOUR DETAILS =====
// The assistant (home page) and the Projects page both read from here,
// so you only have to change a fact once. Projects saved in the admin
// dashboard are added on top of this list (see content-loader.js).

window.SITE_DATA = {
  // Changed from the dashboard's Features tab.
  features: { off: [], custom: [] },

  profile: {
    kicker: "Final-year BCA student · Hazaribagh, Jharkhand",
    name: "Kaushal Rana",
    role: "Cybersecurity & Web Developer",
    pitch: "I test web apps for security flaws and build websites with security in mind.",
    location: "Hazaribagh, Jharkhand, India",
    spoken: "English and Hindi",
    interests: "AI, cyber security, robotics, electronics, software development, graphic design, sketching, painting and macro nature photography",
    photoUrl: "",
    resumeUrl: ""
  },

  about: [
    "I'm Kaushal Rana, known online as Cyber, a BCA student based in Hazaribagh, Jharkhand. I work in ethical hacking, security analysis and network operations, with hands-on experience in intrusion detection, incident response and web application testing. I also enjoy graphic design and web development.",
    "I'm passionate about artificial intelligence, cyber security, robotics and software development. I keep learning programming, AI, electronics and automation to understand how technology works and to build useful real-world solutions."
  ],
  aboutNote: "I also speak English and Hindi. Outside tech, I sketch, paint and shoot macro nature photography.",

  contact: {
    email: "kaushalrana5160@gmail.com",
    linkedin: "https://www.linkedin.com/in/kaushal-rana-55958b327",
    github: "https://github.com/kaushalrana7"
  },

  goals: [
    "Become a skilled technology developer",
    "Turn creative ideas into practical projects",
    "Contribute to the future of AI and robotics"
  ],

  skills: {
    tools: ["Burp Suite", "OWASP ZAP", "Ettercap", "SET", "Nuclei", "macchanger", "Autopsy", "Maltego"],
    languages: ["Python", "C / C++", "Java", "SQL", "VB.NET", "Pandas", "NumPy", "Matplotlib", "Excel"],
    web: ["HTML", "CSS", "JavaScript"],
    platforms: ["Kali Linux", "Linux shell scripting", "Git & GitHub", "Firebase", "SQL Server"]
  },

  experience: [
    { title: "Ethical Hacking — Hackingflix & Deepak Cyber Solution", note: "", points: [
      "Identified and exploited common web vulnerabilities, including SQL injection and XSS, during assessments.",
      "Practised bug bounty method: scope analysis and responsible disclosure of high-severity findings.",
      "Simulated penetration tests on corporate network environments and recommended fixes."
    ] },
    { title: "Bachelor of Computer Applications (BCA)", note: "Final year", points: [] },
    { title: "Advanced Diploma in Computer Applications", note: "", points: [] }
  ],

  certs: [
    { title: "Ethical Hacking Training", issuer: "Hackingflix & Deepak Cyber Solution" },
    { title: "Generative AI coursework", issuer: "IBM SkillsBuild (Credly credential)" },
    { title: "Certificate of Participation", issuer: "UniHack 2026" }
  ],

  achievements: [
    "Security tester and website reviewer on VIDYA, a hackathon project.",
    "Took part in UniHack 2026 with team CIPHERStack.",
    "Built and flew the AirMouse FPV drone.",
    "Drafted a research paper and presentation on the Indian Knowledge System and the Sustainable Development Goals."
  ],

  // Extra assistant answers you add in the dashboard.
  answers: [],

  // category: security | web | software | design | other
  // keywords: words a visitor might type to ask about this project
  projects: [
    {
      id: "vidya", title: "VIDYA — Security Testing", category: "security", logo: "logo-vidya.svg",
      summary: "A study helper for Classes 6–12 with a teacher tool, built for a hackathon.",
      details: ["My job on the team is to find security problems.", "I also review the website."],
      tech: "Kali Linux", role: "Security tester and website reviewer",
      links: [{ url: "https://edu-tech-2222.vercel.app", text: "Live demo" }],
      keywords: ["vidya", "study helper", "edu tech"]
    },
    {
      id: "sentra", title: "SENTRA Lite — Log Analyzer", category: "security", logo: "logo-sentra.svg", inProgress: true,
      summary: "BCA final-year mini-project: a basic cybersecurity log analyzer.",
      details: [
        "Planned: admin login, log upload, parsing and validation.",
        "Planned: rule-based failed-login detection, alerts and a dashboard."
      ],
      tech: "Python Flask, SQLite, HTML, CSS, JavaScript, Chart.js (planned stack)",
      links: [],
      keywords: ["sentra", "log analyzer", "bca project", "final year project", "mini project"]
    },
    {
      id: "portfolio", title: "Portfolio with Admin Dashboard", category: "web", logo: "logo-portfolio.svg",
      summary: "This website: an assistant, a projects page and a private dashboard.",
      details: [
        "Public pages hosted on GitHub Pages.",
        "Private sign-in dashboard to edit content, see visitor analytics and read messages.",
        "Data access is controlled by Firestore security rules."
      ],
      tech: "HTML, CSS, JavaScript, Firebase Auth, Firestore, GitHub Pages",
      role: "Chose the features, set up Firebase and deployed it, with AI assistance",
      links: [{ url: "https://github.com/kaushalrana7/Portfolio", text: "GitHub" }],
      keywords: ["portfolio", "this website", "this site", "dashboard"]
    },
    {
      id: "drone", title: "AirMouse — FPV Drone", category: "software", logo: "logo-drone.svg",
      summary: "A custom FPV and indoor navigation drone, built and flown.",
      details: [
        "BotWing F722 flight controller with an ExpressLRS 2.4G receiver and Radiomaster Pocket transmitter.",
        "ESP32 / ESP32-CAM module for hand-gesture control and stabilised indoor flight.",
        "Firmware flashing, flight modes and throttle tuning in Betaflight Configurator."
      ],
      tech: "BotWing F722, ExpressLRS, ESP32-CAM, Betaflight",
      links: [],
      keywords: ["drone", "fpv", "airmouse", "air mouse", "betaflight", "esp32", "gesture"]
    },
    {
      id: "unihack", title: "UniHack 2026 — Catalog Pipeline", category: "software", logo: "logo-unihack.svg",
      summary: "A prototype five-stage automated pipeline for industrial commerce product catalog records.",
      details: ["Submitted at UniHack 2026 with team CIPHERStack.", "Received a Certificate of Participation."],
      links: [],
      keywords: ["unihack", "cipherstack", "catalog", "pipeline"]
    },
    {
      id: "forensics", title: "Digital Forensics Investigation", category: "security", logo: "logo-forensics.svg",
      summary: "Examined file and disk evidence and mapped open-source information.",
      details: ["Used Autopsy for file and disk analysis.", "Used Maltego for OSINT mapping."],
      tech: "Autopsy, Maltego",
      links: [],
      keywords: ["forensic", "forensics", "autopsy", "maltego", "osint"]
    },
    {
      id: "weblab", title: "Web Security Lab Practice", category: "security", logo: "logo-weblab.svg",
      summary: "Hands-on web security testing in controlled lab environments.",
      details: [
        "Intercepted and analysed web traffic with Burp Suite, OWASP ZAP and Ettercap.",
        "Tested for cross-site scripting (XSS) vulnerabilities."
      ],
      tech: "Burp Suite, OWASP ZAP, Ettercap",
      links: [],
      keywords: ["lab", "xss", "web security"]
    },
    {
      id: "nidan", title: "NIDAN AI Diagnostician — Proposal", category: "software", logo: "logo-nidan.svg",
      summary: "A proposal for checking students' reading and maths performance on mobile devices.",
      details: ["Submitted under team TechVanguard to the AI for Foundational Learning Hackathon."],
      links: [],
      keywords: ["nidan", "diagnostician", "techvanguard"]
    },
    {
      id: "ppt", title: "AI PPT Creator", category: "software", logo: "logo-ppt.svg",
      summary: "A tool that generates presentations automatically.",
      details: ["Built using Google AI Studio."],
      tech: "Google AI Studio",
      links: [],
      keywords: ["ppt", "presentation", "slides", "powerpoint"]
    },
    {
      id: "school", title: "School Management System", category: "software", logo: "logo-school.svg",
      summary: "A school management system built with Linux shell scripting.",
      details: ["Built as a group project."],
      tech: "Linux shell scripting",
      links: [],
      keywords: ["school management", "management system", "school project"]
    }
  ],

  writeups: []
};

window.CATEGORY_NAMES = {
  security: "Security", web: "Web", software: "Software & Hardware", design: "Design", other: "Other"
};

// Only let ordinary web, email or same-folder links through. This stops a
// bad "javascript:..." link from ever becoming clickable.
window.safeUrl = function (value) {
  const text = String(value || "").trim();
  if (!text) return "";
  try {
    const protocol = new URL(text, "https://example.invalid/").protocol;
    return ["https:", "http:", "mailto:"].includes(protocol) ? text : "";
  } catch (err) { return ""; }
};

// Small helper: builds an element and puts text in as TEXT, never as HTML.
window.makeEl = function (tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};

// ----- Built-in projects + the ones saved in the dashboard -----
// Used by the public pages and by the dashboard, so both always agree.
window.CATEGORY_OF = { cyber: "security", web: "web", software: "software", graphic: "design", home: "other", writeup: "writeup" };

window.mergeProjects = function (builtins, saved) {
  const nameKey = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
  const slug = (s) => "p-" + String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const entries = builtins.map((p, i) => ({
    ...p, builtinId: p.id, docId: "", order: (i + 1) * 10, status: p.inProgress ? "progress" : ""
  }));

  saved.slice().sort((a, b) => (a.order || 0) - (b.order || 0)).forEach((s) => {
    const index = entries.findIndex((e) => e.builtinId &&
      (s.builtinId ? e.builtinId === s.builtinId : nameKey(e.title) === nameKey(s.title)));
    const base = index > -1 ? entries[index] : {
      id: slug(s.title || "project"), builtinId: "", title: "Untitled project", logo: "favicon.svg",
      summary: "", details: [], tech: "", role: "", links: [], keywords: []
    };
    // "full" cards were saved from the prefilled editor, so an empty box
    // really means empty. Older cards only fill in what they have.
    const full = s.full === true;
    const pick = (value, fallback) => (full ? value || "" : value || fallback);
    const links = [
      s.link && { url: s.link, text: s.linkText || "View project" },
      s.link2 && { url: s.link2, text: s.link2Text || "Live demo" }
    ].filter(Boolean);
    const entry = {
      ...base,
      docId: s.id,
      title: s.title || base.title,
      category: full || index < 0 ? window.CATEGORY_OF[s.domain] || "other" : base.category,
      summary: pick(s.description, base.summary),
      details: full ? s.details || [] : base.details,
      tech: pick(s.tech, base.tech),
      role: pick(s.role, base.role),
      logo: window.safeUrl(s.logo) || base.logo,
      links: full || links.length ? links : base.links,
      status: s.status || "",
      order: full ? Number(s.order) || 0 : index > -1 ? base.order : 1000 + (Number(s.order) || 0)
    };
    entry.inProgress = entry.status === "progress";
    if (index > -1) entries[index] = entry;
    else entries.push(entry);
  });
  return entries.sort((a, b) => a.order - b.order);
};
