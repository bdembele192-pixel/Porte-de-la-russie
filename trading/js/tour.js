/* Tutoriel guidé : met en lumière chaque partie de l'app, une par une.
   Lancé à la première ouverture, et relançable depuis Paramètres → Aide & tutoriel.
   Si la personne est d'accord (question posée au début), QUANTORA l'accompagne : sa bulle flotte près de chaque
   texte et sa voix l'explique. La voix ne part jamais sans cet accord et se coupe d'un geste. */
window.M = window.M || {};

(function () {
  const $ = (q, r = document) => r.querySelector(q);
  const STEPS = [
    { v: "start", t: "Bienvenue sur QUANTORA 👋", d: "En une minute, je te montre tout ce que l'app contient. Tu peux passer à tout moment et reprendre ce tutoriel dans Paramètres → Aide & tutoriel." },
    { v: "home", s: '.nav a[data-nav="home"]', t: "Accueil", d: "La page d'accueil : niveau, portefeuille virtuel, marchés en direct et défi du jour." },
    { v: "live", s: '.nav a[data-nav="live"]', t: "Live : trading sur les vrais prix", d: "Achète ou vends le Bitcoin, l'or, l'euro… sur les prix réels du marché, avec de l'argent virtuel. Stop-loss, objectif, levier, et le flux des vraies transactions." },
    { v: "missions", s: '.nav a[data-nav="missions"]', t: "Missions : la machine à remonter le temps", d: "Rejoue de vrais krachs et rallyes (Covid, FTX, tarifs 2025…) bougie par bougie, puis découvre ce qui s'est réellement passé." },
    { v: "lab", s: '.nav a[data-nav="lab"]', t: "Backtest", d: "Teste 4 algorithmes de trading célèbres sur de vraies données, frais inclus, et compare-les au simple « acheter et garder »." },
    { v: "algo", s: '.nav a[data-nav="algo"]', t: "Trader algorithmique", d: "Bientôt : programme ton propre robot de trading et fais-le tourner en argent virtuel. La page présente les mises à jour à venir." },
    { v: "options", s: '.nav a[data-nav="options"]', t: "Labo options", d: "Manipule des options : prix, gains et pertes possibles selon le prix final, grecques expliquées simplement, 7 stratégies classiques." },
    { v: "desks", s: '.nav a[data-nav="desks"]', t: "Salle des marchés", d: "Vega (options de change) et sept desks de banque : obligations, swaps, risques, gestion de portefeuille, crédit, exécution, valorisation. Chaque desk a sa visite guidée, son cours et ses missions notées." },
    { v: "reel", s: '.nav a[data-nav="reel"]', t: "Trading réel", d: "Quand tu es prêt : relie ton propre compte Binance (argent fictif d'abord), avec plafonds et confirmation. QUANTORA ne touche jamais ton argent." },
    { v: "quiz", s: '.nav a[data-nav="quiz"]', t: "Quiz façon Duolingo", d: "5 minutes par jour : théorie, calculs et lecture de graphiques, avec des vies, des combos et des étoiles." },
    { v: "ai", s: '.nav a[data-nav="ai"]', t: "QUANTORA IA", d: "Ton copilote : il s'entraîne chaque jour sur les vrais marchés, bloque tes trades dangereux en Live et te propose une option plus sûre. Il répond aussi à tes questions d'économie, de droit, de géopolitique…" },
    { v: "news", s: '.nav a[data-nav="news"]', t: "Actus", d: "Les communiqués officiels des banques centrales, du FMI, de la Banque mondiale, de l'OMC, des régulateurs… collectés automatiquement à la source." },
    { v: "academy", s: '.nav a[data-nav="academy"]', t: "Académie", d: "Les cours complets : instruments, stratégies, algos, BRVM & UEMOA, options, crypto, psychologie, et un glossaire de plus de 120 termes." },
    { v: "abonnement", s: '.nav a[data-nav="abonnement"]', t: "Gratuit ou Pro", d: "Le Gratuit suffit pour découvrir. Le Pro ouvre tous les cours, missions et outils, dès 300 FCFA la journée, sans prélèvement automatique." },
    { v: "profile", s: '.nav a[data-nav="profile"]', t: "Profil", d: "Ta photo, ton pseudo, tes statistiques et tes badges." },
    { v: "install", s: ".tb-install", t: "Installer l'app", d: "Installe QUANTORA sur ton téléphone : elle s'ouvre comme une vraie application et se met à jour toute seule." },
    { v: "install", s: ".nav-install", t: "Installer l'app", d: "Installe QUANTORA sur ton ordinateur ou ton téléphone : elle s'ouvre comme une vraie application et se met à jour toute seule." },
    { v: "side", s: "#tb-side", t: "Le menu", d: "Sur téléphone, ce bouton ouvre le menu sur la gauche. Sur ordinateur, replie-le avec Ctrl + ." },
    { v: "level", s: "#tb-level", t: "Niveau et XP", d: "Chaque cours lu, quiz réussi, mission ou trade discipliné te rapporte de l'XP. 8 niveaux, du Bébé trader à la Market Legend." },
    { v: "dash", s: "#tb-dash", t: "Mon tableau de bord", d: "Ton niveau, ton objectif de la semaine, ton portefeuille virtuel et ta progression, au même endroit." },
    { v: "streak", s: "#tb-streak", t: "Ta série", d: "Le nombre de jours d'affilée où tu ouvres l'app. Reviens chaque jour pour garder la flamme." },
    { v: "settings", s: '.nav a[data-nav="settings"]', t: "Paramètres", d: "Thème, police, taille du texte, langue, devise (dont FCFA), montants, sons, ton compte, et ce tutoriel." },
    { v: "settings", s: ".tb-gear", t: "Paramètres", d: "Thème, police, taille du texte, langue, devise (dont FCFA), montants, sons, ton compte, et ce tutoriel." },
    { v: "tickers", s: "#tickers", t: "Marchés en direct", d: "Les prix réels et la variation sur 24 h. Touche un actif pour ouvrir son graphique." },
    { v: "daily", s: ".t-daily", t: "Défi du jour", d: "Une mission différente chaque jour : réussis-la avec un bon score de discipline pour gagner de l'XP bonus." },
    { v: "fab", s: "#ai-fab", t: "QUANTORA IA, partout", d: "Ce bouton ouvre le chat de l'IA depuis n'importe quelle page (sauf pendant les exercices)." },
    { v: "end", t: "Dernière astuce 💡", d: "Survole n'importe quel bouton ou terme souligné pour une explication (appui long sur mobile). Bon trading, et pense toujours à ton stop-loss !" }
  ];

  let i = 0, ui = null, onKey = null;

  // ---------- QUANTORA : bulle et voix ----------
  const LANGS = ["fr", "en", "ru", "zh"];
  const lang = () => LANGS.includes(M.state.settings.lang) ? M.state.settings.lang : "fr";
  const calm = () => M.state.settings.motion === false || matchMedia("(prefers-reduced-motion: reduce)").matches;
  let asked = false, voice = false, ac = null, an = null, src = null, turn = 0, raf = 0, lvl = 0;
  const clips = {}, buf = new Uint8Array(256);
  const load = v => {
    const k = lang() + "/" + v;
    return clips[k] = clips[k] || fetch("audio/tour/" + k + ".mp3").then(r => { if (!r.ok) throw new Error("audio"); return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).catch(() => { delete clips[k]; return null; });
  };
  function hush() { turn++; if (src) { try { src.stop(); } catch (e) { /* déjà arrêtée */ } src = null; } }
  async function speak() {
    hush();
    const my = turn, st = STEPS[i];
    if (!voice || !ac || !ui) return;
    const [b] = await Promise.all([load(st.v), new Promise(r => setTimeout(r, 450))]);   // laisse le temps de lire le titre
    if (my !== turn || !b || !voice || !ui) return;
    src = ac.createBufferSource(); src.buffer = b; src.connect(an); src.start();
    let n = i + 1; while (n < STEPS.length && STEPS[n].s && !visible($(STEPS[n].s))) n++;
    if (n < STEPS.length) load(STEPS[n].v);
  }
  function setVoice(on) {
    voice = on;
    if (on && !ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); an = ac.createAnalyser(); an.fftSize = 256; an.connect(ac.destination); } catch (e) { ac = null; }
    }
    if (on && ac) ac.resume();
    const b = ui.querySelector("[data-voice]");
    b.classList.toggle("off", !on); b.setAttribute("aria-pressed", String(on));
    on ? speak() : hush();
  }
  function orb() {
    const cv = ui.querySelector(".tour-orb canvas"), cx = cv.getContext("2d"), d = Math.min(2, devicePixelRatio || 1), W = 76;
    cv.width = cv.height = W * d; cx.scale(d, d);
    const still = calm(), t0 = performance.now();
    (function frame() {
      if (!ui) return;
      if (an && src) { an.getByteTimeDomainData(buf); let m = 0; for (const v of buf) m += Math.abs(v - 128); lvl += (Math.min(1, m / buf.length / 18) - lvl) * .25; }
      else lvl *= .92;
      cx.clearRect(0, 0, W, W);
      M.drawOrb(cx, W / 2, W / 2, 25, still ? 0 : (performance.now() - t0) / 1000, still ? 0 : lvl, 48);
      if (!still) raf = requestAnimationFrame(frame);
    })();
  }
  const onHide = () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); };

  function visible(el) {
    if (!el) return false;
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.display !== "none" && cs.visibility !== "hidden";
  }

  function place() {
    const st = STEPS[i], seen = STEPS.filter(x => x === st || !x.s || visible($(x.s)));
    const el = st.s ? $(st.s) : null;
    const spot = ui.querySelector(".tour-spot"), card = ui.querySelector(".tour-card");
    card.querySelector(".tour-n").textContent = `${seen.indexOf(st) + 1} / ${seen.length}`;
    card.querySelector("h3").textContent = st.t;
    card.querySelector("p").textContent = st.d;
    // Première carte : on demande d'abord si QUANTORA peut parler
    const ask = !asked;
    card.querySelector(".tour-ask").hidden = !ask; card.querySelector(".tour-a").hidden = ask;
    card.querySelector("[data-prev]").disabled = i === 0;
    card.querySelector("[data-next]").textContent = i === STEPS.length - 1 ? "Terminer ✓" : "Suivant →";
    if (!el) {
      spot.style.cssText = "left:50%;top:50%;width:0;height:0";
      card.className = "tour-card glass center";
      card.style.left = card.style.top = card.style.width = "";
      return float(card);
    }
    const r0 = el.getBoundingClientRect();
    if (r0.top < 70 || r0.bottom > innerHeight - 20) el.scrollIntoView({ block: "center" });
    const r = el.getBoundingClientRect(), pad = 6;
    spot.style.cssText = `left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px`;
    card.className = "tour-card glass";
    const cw = Math.min(340, innerWidth - 24), ch = card.offsetHeight || 190;
    let left = Math.min(Math.max(12, r.left + r.width / 2 - cw / 2), innerWidth - cw - 12);
    let top = r.bottom + 14;
    if (top + ch > innerHeight - 12) top = Math.max(12, r.top - ch - 14);
    card.style.left = left + "px"; card.style.top = top + "px"; card.style.width = cw + "px";
    float({ left, top, width: cw });
  }
  // La bulle flotte au coin du texte et le suit d'étape en étape
  function float(c) {
    const o = ui.querySelector(".tour-orb");
    if (c instanceof Element) { const w = c.offsetWidth, h = c.offsetHeight; c = { left: (innerWidth - w) / 2, top: (innerHeight - h) / 2, width: w, mid: true }; }
    o.style.transform = `translate(${Math.round(c.left + c.width - 84)}px, ${Math.round(Math.max(4, c.top + (c.mid ? -12 : 5)))}px)`;
  }

  function go(d) {
    let n = i + d;
    while (n >= 0 && n < STEPS.length && STEPS[n].s && !visible($(STEPS[n].s))) n += d || 1;
    if (n >= STEPS.length) return end(true);
    if (n < 0) return;
    i = n; place(); speak();
  }

  function end(done) {
    if (!ui) return;
    hush(); cancelAnimationFrame(raf);
    if (ac) { ac.close().catch(() => {}); ac = an = null; Object.keys(clips).forEach(k => delete clips[k]); }
    voice = false;
    document.removeEventListener("visibilitychange", onHide);
    ui.remove(); ui = null;
    document.removeEventListener("keydown", onKey);
    window.removeEventListener("resize", place);
    M.state.tourDone = true; M.save();
    if (done) { M.toast("Tutoriel terminé : à toi de jouer 🚀", "win"); M.addXP && M.addXP(15, "tutoriel"); }
  }

  M.startTour = function () {
    if (ui) return;
    const run = () => {
      i = 0; asked = false; lvl = 0;
      ui = document.createElement("div");
      ui.className = "tour";
      ui.innerHTML = `<div class="tour-spot"></div>
        <div class="tour-card glass" role="dialog" aria-live="polite"><span class="tour-n"></span><h3></h3><p></p>
          <div class="tour-ask"><b>Veux-tu que QUANTORA t'accompagne avec sa voix ?</b>
            <button class="btn primary" data-yes>${M.icon("volume")} <span>Oui, parle-moi</span></button><button class="btn ghost" data-no>Non, sans la voix</button>
            <button class="tour-skip" data-skip>Passer le tutoriel</button></div>
          <div class="tour-a"><button class="btn ghost sm" data-skip>Passer</button><button class="btn ghost sm tour-voice" data-voice aria-label="Voix de QUANTORA">${M.icon("volume")}</button><span></span><button class="btn ghost sm" data-prev>← Retour</button><button class="btn primary sm" data-next>Suivant →</button></div></div>
        <div class="tour-orb" aria-hidden="true"><i><canvas></canvas></i></div>`;
      document.body.appendChild(ui);
      ui.querySelectorAll("[data-skip]").forEach(b => b.onclick = () => end(false));
      ui.querySelector("[data-yes]").onclick = () => { asked = true; ui.classList.remove("ask"); ui.classList.add("talk"); place(); setVoice(true); ui.querySelector("[data-next]").focus(); };
      ui.querySelector("[data-no]").onclick = () => { asked = true; ui.classList.remove("ask"); go(1); };
      ui.querySelector("[data-voice]").onclick = () => { ui.classList.add("talk"); setVoice(!voice); };
      ui.querySelector("[data-voice]").classList.add("off");
      document.addEventListener("visibilitychange", onHide);
      ui.querySelector("[data-prev]").onclick = () => go(-1);
      ui.querySelector("[data-next]").onclick = () => go(1);
      onKey = e => { if (e.key === "Escape") end(false); if (!asked) return; if (e.key === "ArrowRight" || (e.key === "Enter" && !e.target.closest("button"))) go(1); if (e.key === "ArrowLeft") go(-1); };
      document.addEventListener("keydown", onKey);
      window.addEventListener("resize", place);
      ui.classList.add("ask"); orb(); place();
    };
    // Le tutoriel se déroule sur l'accueil, où toutes les zones sont visibles
    if (!["", "#", "#/", "#/home"].includes(location.hash)) { M.go("#/home"); setTimeout(run, 600); }
    else setTimeout(run, 200);
  };
})();
