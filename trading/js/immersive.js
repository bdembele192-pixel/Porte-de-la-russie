/* Effets d'immersion : transitions de page façon film, apparition au défilement, cartes en relief
   qui suivent la souris, et scène de montée de niveau. Tout s'arrête si l'utilisateur coupe les animations. */
window.M = window.M || {};
(function () {
  const on = () => document.documentElement.getAttribute("data-motion") !== "off" &&
    !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const REVEAL = ".card3, .fc3, .tk, .db-k, .pd, .rk-list li, .news, .mover, .page-head, .tile, .glass.pad";
  const TILT = ".card3, .fc3, .tk, .db-k, .pd";

  // ---------- Apparition des blocs au défilement ----------
  let io = null;
  function reveal(root) {
    if (!on() || !("IntersectionObserver" in window)) return;
    if (!io) io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      el.style.setProperty("--rv-d", (Math.min(+el.dataset.rvI || 0, 8) * 60) + "ms");
      el.classList.add("rv-in");
      io.unobserve(el);
    }), { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    let i = 0;
    root.querySelectorAll(REVEAL).forEach(el => {
      if (el.classList.contains("rv") || el.closest(".modal, .ai-panel, .hero3")) return;
      el.classList.add("rv"); el.dataset.rvI = i++;
      io.observe(el);
    });
  }

  // ---------- Cartes en relief (souris seulement) ----------
  let tiltEl = null;
  function tiltMove(e) {
    if (!on() || e.pointerType !== "mouse") return;
    const el = e.target.closest && e.target.closest(TILT);
    if (tiltEl && tiltEl !== el) tiltReset();
    if (!el || !el.closest("#view")) return;
    tiltEl = el;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    const k = r.width > 520 ? 2.5 : 5;   // les grandes cartes bougent moins
    el.style.setProperty("--tx", ((0.5 - y) * k).toFixed(2) + "deg");
    el.style.setProperty("--ty", ((x - 0.5) * k).toFixed(2) + "deg");
    el.style.setProperty("--gx", (x * 100).toFixed(1) + "%");
    el.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
    el.classList.add("tilting");
  }
  function tiltReset() {
    if (!tiltEl) return;
    tiltEl.classList.remove("tilting");
    tiltEl.style.removeProperty("--tx"); tiltEl.style.removeProperty("--ty");
    tiltEl = null;
  }

  // ---------- Transition entre les pages ----------
  function pageIn() {
    const v = document.getElementById("view");
    if (!v || !on()) return;
    v.classList.remove("v-enter"); void v.offsetWidth; v.classList.add("v-enter");
    clearTimeout(pageIn.t); pageIn.t = setTimeout(() => v.classList.remove("v-enter"), 900);
  }

  // ---------- Scène de montée de niveau ----------
  function levelUp(lv) {
    if (!lv) return;
    const old = document.getElementById("lvl-scene"); if (old) old.remove();
    const d = document.createElement("div");
    d.id = "lvl-scene"; d.className = "lvl-scene"; d.setAttribute("role", "status");
    d.innerHTML = `<div class="ls-rays"></div><div class="ls-card">
      <span class="ls-ic">${M.cicon ? M.cicon("trophy") : M.icon("trophy")}</span>
      <small>Nouveau niveau</small><b>Niveau ${lv.idx}</b><span class="ls-name">${String(lv.name).replace(/[<>&]/g, "")}</span>
      <button class="btn primary sm" type="button">Continuer</button></div>
      ${Array.from({ length: on() ? 26 : 0 }, (_, i) => `<i class="ls-p" style="--a:${(i * 137) % 360}deg;--d:${(i % 7) * 70}ms;--r:${120 + (i * 53) % 160}px"></i>`).join("")}`;
    document.body.appendChild(d);
    const close = () => { d.classList.add("out"); setTimeout(() => d.remove(), 450); };
    d.onclick = close;
    setTimeout(close, 4200);
  }

  // ---------- En-tête de page façon affiche (thème Ivoire & Or) : grande icône en relief, anneau d'or ----------
  function decorateHead(v) {
    if (document.documentElement.getAttribute("data-theme") !== "cinema") return;
    const h = v.querySelector(":scope > .page-head");
    if (!h || h.classList.contains("ph-cine")) return;
    h.classList.add("ph-cine");
    if (h.children.length > 1) return;          // la page a déjà un élément à droite (jauge, score…)
    // Une icône par page ; à défaut, celle du sur-titre
    const PAGE = { lab: "lab", options: "gear", glossary: "book", quiz: "quiz", swipe: "swipe", settings: "settings", ai: "bot", vega: "scale",
      reel: "briefcase", news: "news", tableau: "dashboard", classement: "trophy", abonnement: "crown", account: "profile", admin: "shield", missions: "bank", academy: "academy", desks: "building" };
    const route = (location.hash.replace(/^#\/?/, "").split("/")[0]) || "home";
    const u = h.querySelector(".eyebrow svg use");
    const name = PAGE[route] || (u ? (u.getAttribute("href") || "").replace(/^#[ic]-/, "") : "star");
    const art = document.createElement("div");
    art.className = "ph-art"; art.setAttribute("aria-hidden", "true");
    art.innerHTML = `<span class="ph-ring"></span><span class="ph-ring r2"></span><span class="ph-bars">${[38, 54, 46, 70, 62, 86].map((x, i) => `<i style="--h:${x}%;--i:${i}"></i>`).join("")}</span><span class="ph-ic">${M.cicon ? M.cicon(name) : M.icon(name)}</span>`;
    h.appendChild(art);
  }

  M.Immersive = { reveal, levelUp, pageIn, decorateHead };

  document.addEventListener("DOMContentLoaded", () => {
    const v = document.getElementById("view");
    let raf = 0;
    if (v) new MutationObserver(ms => {
      if (ms.some(m => m.target === v && m.addedNodes.length)) pageIn();
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; decorateHead(v); reveal(v); });
    }).observe(v, { childList: true, subtree: true });
    window.addEventListener("hashchange", () => { tiltReset(); });
    document.addEventListener("pointermove", tiltMove, { passive: true });
    document.addEventListener("pointerleave", tiltReset);
    if (v) { decorateHead(v); reveal(v); }
  });
})();
