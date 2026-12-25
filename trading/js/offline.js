/* Mode hors ligne : enregistre le service worker (sw.js), signale les mises à jour et l'état de la connexion,
   et propose l'installation de l'app (bouton « Installer l'app » du menu et de la barre du haut, et M.installApp()). Les mises à jour s'installent toutes seules. */
window.M = window.M || {};

(function () {
  const ok = "serviceWorker" in navigator && /^https?:$/.test(location.protocol);
  let deferred = null;

  if (ok) {
    const t0 = Date.now();
    let had = !!navigator.serviceWorker.controller;
    // Nouvelle version prête : l'app se met à jour toute seule, sans rien demander.
    // Tout de suite si elle vient de s'ouvrir ou passe en arrière-plan, sinon au prochain changement de page
    // (rien n'est perdu : la progression est enregistrée en continu).
    let pending = false;
    // Mission, leçon, desk, ordre réel ou paiement en cours : non enregistrés à chaque instant, on attend d'en sortir
    const busy = () => document.documentElement.classList.contains("gated") || /^#\/(mission|quiz\/play|swipe|desk|vega|reel|abonnement|account)(\/|$)/.test(location.hash);
    const reload = () => {
      let last = 0;
      try { last = +sessionStorage.getItem("sw-reload") || 0; } catch (e) { /* stockage indisponible */ }
      if (Date.now() - last < 60000) return;
      try { sessionStorage.setItem("sw-reload", String(Date.now())); } catch (e) { /* ignoré */ }
      location.reload();
    };
    // Connexion lente : la nouvelle version peut arriver bien après l'ouverture. Si la personne n'a encore rien touché,
    // on recharge ; sinon un bandeau visible le dit, avec un bouton.
    let touched = false;
    ["pointerdown", "keydown"].forEach(ev => window.addEventListener(ev, () => { touched = true; }, { capture: true, once: true, passive: true }));
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!had) { had = true; return; }
      // Déjà rechargée sur cette version par la vérification ci-dessous : pas de second rechargement
      try { if (sessionStorage.getItem("maj-faite") === M.VERSION) return; } catch (e) { /* ignoré */ }
      if (!touched || (!busy() && (document.visibilityState === "hidden" || Date.now() - t0 < 20000))) { reload(); return; }
      ready();
    });
    function ready() {
      pending = true;
      bar("Une nouvelle version de QUANTORA est prête.", "Mettre à jour", () => { try { sessionStorage.removeItem("sw-reload"); } catch (e) { /* ignoré */ } reload(); });
    }
    // Le navigateur peut mettre une minute à remarquer une nouvelle version. L'app compare donc elle-même son numéro à
    // celui du site, prépare les nouveaux fichiers sans gêner la lecture, puis se recharge une seule fois par version.
    let looking = false;
    async function look() {
      if (looking || !navigator.onLine || !window.caches || !navigator.serviceWorker.controller) return;
      looking = true;
      try {
        const get = u => fetch(u + "?fresh=" + Date.now(), { cache: "no-store" });
        const v = ((await (await get("sw.js")).text()).match(/VERSION = "meche-v(\d+)/) || [])[1];
        if (!v || +v <= +M.VERSION) return;
        let done = ""; try { done = sessionStorage.getItem("maj-faite") || ""; } catch (e) { /* ignoré */ }
        if (done === v) return;
        const page = await (await get("index.html")).text();
        const files = [...new Set([...page.matchAll(/(?:src|href)="((?:js|css)\/[^"?#]+)"/g)].map(m => m[1]))];
        const got = await Promise.all(files.map(async f => { const r = await get(f); if (!r.ok) throw new Error(f); return [f, r]; }));
        const name = (await caches.keys()).find(k => /-app$/.test(k)), c = await caches.open(name || "meche-app");
        const base = new URL("./", location.href).href, html = () => new Response(page, { headers: { "Content-Type": "text/html; charset=utf-8" } });
        await Promise.all(got.map(([f, r]) => c.put(base + f, r)));
        await c.put(base, html()); await c.put(base + "index.html", html());
        try { sessionStorage.setItem("maj-faite", v); } catch (e) { return; }
        if (!touched || (!busy() && document.visibilityState === "hidden")) reload(); else ready();   // rien touché : rien à perdre
      } catch (e) { /* connexion coupée : on réessaie au prochain retour dans l'app */ } finally { looking = false; }
    }
    window.addEventListener("hashchange", () => { if (pending && !busy()) reload(); });
    document.addEventListener("visibilitychange", () => { if (pending && !busy() && document.visibilityState === "hidden") reload(); });
    window.addEventListener("load", () => {
      look();   // sans attendre le service worker, dont l'enregistrement peut rester en file d'attente
      document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") look(); });
      navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(reg => {
        // Le navigateur ne cherche pas toujours seul une nouvelle version : on le demande à l'ouverture
        // et à chaque retour sur l'app
        const check = () => { try { reg.update().catch(() => {}); } catch (e) { /* ignoré */ } };
        check();
        document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") check(); });
      }).catch(() => { /* navigateur sans service worker : l'app marche en ligne */ });
    });
  }

  // Bandeau discret en bas de l'écran
  function bar(msg, action, fn) {
    let b = document.getElementById("net-bar");
    if (!b) { b = document.createElement("div"); b.id = "net-bar"; b.setAttribute("role", "status"); document.body.appendChild(b); }
    b.innerHTML = `<span></span>${action ? `<button type="button"></button>` : ""}<button type="button" class="x" aria-label="Fermer">×</button>`;
    b.querySelector("span").textContent = msg;
    if (action) { const a = b.querySelector("button:not(.x)"); a.textContent = action; a.onclick = fn; }
    b.querySelector(".x").onclick = () => b.classList.remove("on");
    b.classList.add("on");
  }
  M.netBar = bar;
  // Numéro de la version réellement ouverte sur cet appareil (affiché dans Paramètres)
  M.VERSION = "45";

  function net() {
    if (!navigator.onLine) bar("Hors ligne : cours, académie et quiz restent disponibles avec les dernières données enregistrées. Les prix en direct reviennent avec la connexion.");
    else { const b = document.getElementById("net-bar"); if (b && /Hors ligne/.test(b.textContent)) { b.classList.remove("on"); M.toast && M.toast("Connexion rétablie ✅"); } }
  }
  window.addEventListener("online", net);
  window.addEventListener("offline", net);
  if (!navigator.onLine) window.addEventListener("load", net);

  // Installation (Chrome, Edge, Android). Sur iPhone : Partager → « Sur l'écran d'accueil ».
  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferred = e; });
  window.addEventListener("appinstalled", () => { deferred = null; M.toast && M.toast("QUANTORA est installée 🎉"); });
  M.canInstall = () => !!deferred;
  // Boutons « Installer l'app » (menu et barre du haut) : cachés quand QUANTORA tourne déjà comme application.
  // Avec l'invite du navigateur, on l'ouvre directement ; sinon la page d'installation (fichier Android, iPhone, ordinateur).
  const installed = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true || /QUANTORA-Android/.test(navigator.userAgent || "");
  function wireInstall() {
    document.querySelectorAll("[data-install]").forEach(a => {
      if (installed()) { a.hidden = true; a.style.display = "none"; return; }
      a.addEventListener("click", e => {
        if (!deferred) return;   // pas d'invite : on suit le lien vers installer.html
        e.preventDefault();
        M.installApp();
      });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wireInstall); else wireInstall();
  M.installApp = async function () {
    if (deferred) { deferred.prompt(); const r = await deferred.userChoice.catch(() => null); deferred = null; return r && r.outcome === "accepted"; }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    M.modal && M.modal(`<h2>Installer QUANTORA</h2>
      ${ios ? `<p>Sur iPhone ou iPad, dans Safari : touche <b>Partager</b> (le carré avec une flèche), puis <b>« Sur l'écran d'accueil »</b>.</p>`
        : `<p>Dans Chrome ou Edge : menu <b>⋮</b> → <b>« Installer QUANTORA »</b> (ou l'icône d'installation dans la barre d'adresse).</p>`}
      <p class="muted">Une fois installée, QUANTORA s'ouvre comme une application et fonctionne sans connexion avec les dernières données enregistrées.</p>
      <p class="small">Pour inviter quelqu'un, envoie-lui la page d'installation : <a href="installer.html" target="_blank" rel="noopener">installer.html</a></p>
      <div class="cta"><button class="btn primary" data-close>Compris</button><button class="btn ghost" type="button" id="inst-share">Partager le lien</button></div>`);
    const b = document.getElementById("inst-share");
    if (b) b.onclick = async () => {
      const url = new URL("installer.html", location.href).href;
      try { if (navigator.share) await navigator.share({ title: "QUANTORA", text: "Installe QUANTORA, le simulateur de trading :", url }); else { await navigator.clipboard.writeText(url); M.toast && M.toast("Lien copié"); } }
      catch (e) { /* partage annulé */ }
    };
    return false;
  };
})();
