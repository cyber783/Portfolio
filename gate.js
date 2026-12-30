// Some addresses are hidden: typing them in the address bar shows the 404 page.
// This only hides them. The real lock is your password and the Firestore rules.
(() => {
  const path = location.pathname.toLowerCase();
  // Old one-page links such as index.html#contact still work (script.js moves them on).
  const oldLink = /^#(work|about|skills|certifications|contact)$/.test(location.hash);
  let blocked = /\/index(\.html)?$/.test(path) && !oldLink;
  if (/\/admin(-dashboard)?(\.html)?$/.test(path)) {
    // Allowed only after using a secret door, and only when coming from this site.
    let doorUsed = false;
    try { doorUsed = sessionStorage.getItem("door") === "open"; } catch (e) {}
    const fromThisSite = document.referrer.startsWith(new URL("./", location.href).href);
    blocked = !(doorUsed && fromThisSite);
  }
  if (!blocked) return;
  document.documentElement.style.display = "none";
  window.stop();
  location.replace(new URL("page-not-found", location.href).href);
})();
