/* Premier lancement : 1) langue ; 2) conditions d'utilisation à accepter ; 3) introduction (musique et voix).
   Suivent le choix du niveau (js/app.js) et le tutoriel (js/tour.js).
   · Rien ne s'ouvre avant l'acceptation, enregistrée sur l'appareil avec sa date et la version du texte.
   · Le son part après l'appui sur « Accepter » : les navigateurs interdisent le son sans geste de l'utilisateur.
   · Voix et musique originales, créées pour QUANTORA (audio/intro-*.mp3). Sous-titres dans les quatre langues. */
window.M = window.M || {};

(function () {
  const VERSION = "2026-12-24";   // à changer si les conditions changent : elles seront redemandées à tout le monde
  const START = 2;                // à augmenter pour remontrer tout le démarrage à tout le monde
  const LANGS = [["fr", "Français"], ["en", "English"], ["ru", "Русский"], ["zh", "中文"]];
  // Début et fin de chaque phrase, en secondes (produits avec les fichiers audio)
  const TIMES = /*TIMES*/{"fr": [[2.6, 5.09], [6.04, 10.38], [11.33, 16.54], [17.49, 22.42], [23.37, 26.61], [27.91, 29.63]], "en": [[2.6, 5.12], [6.07, 10.16], [11.11, 17.52], [18.47, 23.05], [24.0, 27.03], [28.33, 30.31]], "ru": [[2.6, 5.36], [6.31, 11.17], [12.12, 18.32], [19.27, 25.23], [26.18, 30.12], [31.42, 33.29]], "zh": [[2.6, 6.17], [7.12, 11.64], [12.59, 19.26], [20.21, 26.01], [26.96, 29.86], [31.16, 33.08]]}/*END*/;
  const LINES = {
    fr: ["Bonjour. Je suis la voix de QUANTORA.", "Ici, tu apprends le trading sur les vrais marchés, avec de l'argent virtuel.", "Commence par les cours. Passe aux missions. Puis entraîne-toi en direct, sans risquer un seul franc.", "Après chaque trade, tu comprends ce que tu as bien fait, et ce que tu peux corriger.", "Je ne te promets pas la richesse. Je te donne la méthode.", "Tu es prêt. Commençons."],
    en: ["Hello. I am the voice of QUANTORA.", "Here, you learn to trade on real markets, with virtual money.", "Start with the courses. Move on to the missions. Then train live, without risking a single coin.", "After every trade, you understand what you did well, and what you can improve.", "I do not promise you wealth. I give you the method.", "You are ready. Let us begin."],
    ru: ["Здравствуй. Я голос QUANTORA.", "Здесь ты учишься трейдингу на реальных рынках, с виртуальными деньгами.", "Начни с курсов. Перейди к миссиям. Затем тренируйся в реальном времени, ничем не рискуя.", "После каждой сделки ты понимаешь, что сделал хорошо, и что можно исправить.", "Я не обещаю тебе богатство. Я даю тебе метод.", "Всё готово. Начнём."],
    zh: ["你好。我是 QUANTORA 的声音。", "在这里，你用虚拟资金，在真实市场中学习交易。", "先学习课程，再完成任务，然后进行实时练习，不用承担任何真实风险。", "每次交易之后，你都会明白哪里做得好，哪里可以改进。", "我不承诺财富。我给你方法。", "准备好了。我们开始吧。"]
  };
  const lang = () => { const l = M.state.settings.lang; return LINES[l] ? l : "fr"; };
  const cache = {};
  const loadAudio = l => cache[l] = cache[l] || fetch("audio/intro-" + l + ".mp3").then(r => { if (!r.ok) throw new Error("audio"); return r.arrayBuffer(); }).catch(() => { delete cache[l]; return null; });

  function layer(cls, html, label) {
    const el = document.createElement("div");
    el.className = "gate " + cls;
    el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", label);
    el.innerHTML = html;
    document.body.appendChild(el);
    document.documentElement.classList.add("gated");
    // Le reste de l'app n'est ni cliquable ni atteignable au clavier tant que l'écran est ouvert
    const others = [...document.body.children].filter(x => x !== el && !/^(SCRIPT|STYLE)$/.test(x.tagName) && !x.inert);
    others.forEach(x => { x.inert = true; });
    return { el, close() { others.forEach(x => { x.inert = false; }); document.documentElement.classList.remove("gated"); el.classList.add("out"); setTimeout(() => el.remove(), 450); } };
  }

  // ---------- 0. Langue ----------
  function language() {
    return new Promise(done => {
      const g = layer("terms", `<div class="gt-box lg-box">
        <div class="lg-logo">${document.documentElement.dataset.theme === "cinema" ? M.logoFull(230) : M.logoSVG(110)}</div>
        <h1>Choisis ta langue</h1>
        <div class="lg-list">${LANGS.map(([k, n]) => `<button type="button" data-l="${k}" class="${k === lang() ? "on" : ""}" lang="${k}" translate="no"><b>${n}</b>${M.icon("arrow")}</button>`).join("")}</div>
        </div>`, "Choisis ta langue");
      g.el.querySelectorAll("[data-l]").forEach(b => b.onclick = () => {
        const st = M.state.settings, neu = st.lang !== b.dataset.l;
        st.lang = b.dataset.l; st.langSet = true; M.save(true);
        if (neu) { M.applySettings(); if (M.route) M.route(); }
        g.close(); done();
      });
      const on = g.el.querySelector(".on"); if (on) setTimeout(() => on.focus({ preventScroll: true }), 50);
    });
  }

  // ---------- 1. Conditions d'utilisation ----------
  const POINTS = [
    ["wallet", "Argent virtuel", "Le simulateur utilise de l'argent fictif. Aucun gain ne peut être retiré."],
    ["book", "But éducatif", "Rien dans QUANTORA n'est un conseil en investissement."],
    ["alert", "Risque réel", "Trader avec de l'argent réel peut te faire perdre tout ton capital. Un bon résultat ici ne garantit rien ailleurs."],
    ["lock", "Tes données", "Sans compte, ta progression reste sur ton appareil. Avec un compte, tu peux tout supprimer quand tu veux."],
    ["crown", "Abonnement", "Le Pro est facultatif et payé d'avance, sans prélèvement automatique."]
  ];
  function terms() {
    return new Promise(done => {
      const g = layer("terms", `<div class="gt-box">
        <div class="gt-top"><div class="gt-logo">${M.logoSVG(44)}</div>
          <button type="button" class="gt-back">${M.icon("globe")} <span translate="no">${LANGS.find(x => x[0] === lang())[1]}</span></button></div>
        <div class="gt-scroll" tabindex="0">
          <h1>Conditions d'utilisation</h1>
          <p class="gt-lede">Avant de commencer, lis l'essentiel et donne ton accord.</p>
          <ul class="gt-points">${POINTS.map(p => `<li>${M.icon(p[0])}<div><b>${p[1]}</b><span>${p[2]}</span></div></li>`).join("")}</ul>
          <button type="button" class="gt-full" aria-expanded="false">${M.icon("book")} <span>Lire le texte complet</span></button>
          <iframe class="gt-doc" title="Conditions d'utilisation" hidden></iframe>
        </div>
        <div class="gt-foot">
          <label class="gt-ok"><input type="checkbox" id="gt-c"> <span>J'ai lu et j'accepte les conditions d'utilisation et la politique de confidentialité.</span></label>
          <button type="button" class="btn primary wide" id="gt-go" disabled>Accepter et continuer</button>
        </div></div>`, "Conditions d'utilisation");
      const q = s => g.el.querySelector(s);
      const preload = () => { if (!M.state.introSeen && M.state.settings.sound !== false) loadAudio(lang()); };
      preload();
      q("#gt-c").onchange = e => { q("#gt-go").disabled = !e.target.checked; };
      q(".gt-full").onclick = e => {
        const f = q(".gt-doc"), open = f.hidden;
        if (open && !f.src) f.src = M.RU ? "legal-ru.html" : "legal.html";
        f.hidden = !open; e.currentTarget.setAttribute("aria-expanded", String(open));
        if (open) f.scrollIntoView({ block: "start", behavior: "smooth" });
      };
      // Retour au choix de la langue
      q(".gt-back").onclick = () => { g.close(); language().then(terms).then(done); };
      q("#gt-go").onclick = () => {
        if (!q("#gt-c").checked) return;
        // Le son est débloqué ici, pendant l'appui
        let ac = null;
        if (!M.state.introSeen && M.state.settings.sound !== false) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) { ac = null; } }
        M.state.terms = VERSION; M.state.termsAt = new Date().toISOString(); M.save(true);
        g.close(); done(ac);
      };
      setTimeout(() => q(".gt-scroll").focus({ preventScroll: true }), 50);
    });
  }

  // Représentation de QUANTORA : anneaux dorés et bleus déformés par sa voix (introduction et tutoriel)
  M.drawOrb = function (cx, x, y, R, t, k, pts) {
    const N = pts || 96;
    for (let i = 0; i < 7; i++) {
      const f = i / 6, tilt = Math.cos((f - .5) * Math.PI + t * .25), rot = i * .45 + t * .08;
      cx.beginPath();
      for (let j = 0; j <= N; j++) {
        const a = j / N * 6.2832, w = 1 + k * .22 * Math.sin(a * (3 + i) + t * 3 + i);
        const px = Math.cos(a) * R * w, py = Math.sin(a) * R * w * tilt;
        const X = x + px * Math.cos(rot) - py * Math.sin(rot), Y = y + px * Math.sin(rot) + py * Math.cos(rot);
        j ? cx.lineTo(X, Y) : cx.moveTo(X, Y);
      }
      cx.strokeStyle = i % 2 ? `rgba(126,200,245,${.22 + k * .4})` : `rgba(240,195,100,${.3 + k * .5})`;
      cx.lineWidth = 1.2; cx.stroke();
    }
  };

  // ---------- 2. Introduction ----------
  function intro(ac) {
    return new Promise(done => {
      const l = lang(), lines = LINES[l], times = TIMES[l] || lines.map((_, i) => [2.5 + i * 5.5, 7.5 + i * 5.5]);
      const total = times[times.length - 1][1] + 3.2;
      const calm = M.state.settings.motion === false || matchMedia("(prefers-reduced-motion: reduce)").matches;
      const g = layer("intro", `<canvas aria-hidden="true"></canvas>
        <div class="in-hud" aria-hidden="true"><span translate="no">QUANTORA</span></div>
        <div class="in-end" aria-hidden="true">${M.logoSVG(130)}<b translate="no">QUANTORA</b></div>
        <p class="in-sub" aria-live="polite" translate="no"></p>
        <div class="in-bar"><i></i></div>
        <div class="in-btns"><button type="button" class="in-mute">${M.icon("volume")} <span>Son</span></button><button type="button" class="in-skip"><span>Passer</span> ${M.icon("forward")}</button></div>`, "Introduction");
      const q = s => g.el.querySelector(s), cv = q("canvas"), cx = cv.getContext("2d"), sub = q(".in-sub");
      let an = null, gain = null, src = null, t0 = null, raf = 0, ended = false, cur = -1, lvl = 0, W = 0, H = 0;
      const buf = new Uint8Array(256);
      const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); };
      size(); addEventListener("resize", size);
      const now = () => t0 == null ? 0 : ac && src ? ac.currentTime - t0 : (performance.now() / 1000 - t0);

      function finish() {
        if (ended) return; ended = true;
        cancelAnimationFrame(raf); removeEventListener("resize", size); document.removeEventListener("keydown", key); document.removeEventListener("visibilitychange", vis);
        if (gain) { try { gain.gain.setTargetAtTime(0, ac.currentTime, .12); } catch (e) { /* contexte fermé */ } }
        setTimeout(() => { try { ac && ac.close(); } catch (e) { /* déjà fermé */ } }, 700);
        M.state.introSeen = true; M.save(true);
        g.close(); done();
      }
      const key = e => { if (e.key === "Escape") finish(); };
      // Appel, écran éteint : la voix se met en pause au lieu de parler dans le vide
      const vis = () => { if (!ac) return; document.hidden ? ac.suspend() : ac.resume(); };
      document.addEventListener("keydown", key); document.addEventListener("visibilitychange", vis);
      q(".in-skip").onclick = finish;
      const mute = q(".in-mute"); let off = false;
      if (!ac) mute.hidden = true;
      mute.onclick = () => { off = !off; if (gain) gain.gain.setTargetAtTime(off ? 0 : 1, ac.currentTime, .05); mute.classList.toggle("off", off); mute.setAttribute("aria-pressed", String(off)); };

      const P = Array.from({ length: calm ? 0 : 90 }, () => ({ a: Math.random() * 6.283, r: .9 + Math.random() * 1.5, s: (.04 + Math.random() * .12) * (Math.random() < .5 ? -1 : 1), z: Math.random() }));
      function frame() {
        const t = now();
        if (an) { an.getByteTimeDomainData(buf); let m = 0; for (const v of buf) m += Math.abs(v - 128); lvl += (Math.min(1, m / buf.length / 22) - lvl) * .25; }
        else lvl += (((cur >= 0) ? .35 + .2 * Math.sin(t * 9) : .08) - lvl) * .12;
        const x = W / 2, y = H * .4, R = Math.min(W, H) * .17, k = calm ? 0 : lvl, end = t > times[times.length - 1][1] + .3;
        cx.clearRect(0, 0, W, H);
        const gr = cx.createRadialGradient(x, y, R * .2, x, y, R * (3.2 + k));
        gr.addColorStop(0, `rgba(231,178,74,${.2 + k * .25})`); gr.addColorStop(.45, "rgba(70,150,210,.09)"); gr.addColorStop(1, "rgba(0,0,0,0)");
        cx.fillStyle = gr; cx.fillRect(0, 0, W, H);
        if (!end) {
          // Sphère : anneaux de lignes déformés par la voix
          M.drawOrb(cx, x, y, R, t, k);
          for (const p of P) {
            p.a += p.s * .02;
            const rr = R * (p.r + k * .25), X = x + Math.cos(p.a) * rr, Y = y + Math.sin(p.a) * rr * (.45 + p.z * .55);
            cx.fillStyle = p.z > .5 ? `rgba(246,207,110,${.25 + p.z * .5})` : `rgba(150,215,255,${.2 + p.z * .5})`;
            cx.fillRect(X, Y, 1 + p.z * 1.6, 1 + p.z * 1.6);
          }
          // Onde de la voix
          cx.beginPath();
          for (let i = 0; i <= 64; i++) { const f = i / 64, v = an ? (buf[(i * 4) % 256] - 128) / 128 : Math.sin(i * .7 + t * 8) * lvl * .5; const Y = H * .66 + v * 60 * Math.sin(f * Math.PI); const X = W * (.2 + .6 * f); i ? cx.lineTo(X, Y) : cx.moveTo(X, Y); }
          cx.strokeStyle = "rgba(240,195,100,.75)"; cx.lineWidth = 1.5; cx.stroke();
        }
        g.el.classList.toggle("final", end);
        const i = times.findIndex(([a, b]) => t >= a - .1 && t < b + .35);
        if (i !== cur) { cur = i; sub.classList.remove("on"); if (i >= 0) { sub.textContent = lines[i]; void sub.offsetWidth; sub.classList.add("on"); } }
        q(".in-bar i").style.transform = `scaleX(${Math.min(1, t / total)})`;
        if (t >= total) return finish();
        raf = requestAnimationFrame(frame);
      }
      const silent = () => { t0 = performance.now() / 1000; src = null; mute.hidden = true; };
      frame();   // l'image vit pendant le chargement du son
      if (!ac) return silent();
      // Connexion trop lente : l'introduction part sans le son, avec les sous-titres
      Promise.race([loadAudio(l), new Promise(r => setTimeout(r, 6000, null))]).then(ab => ab ? ac.decodeAudioData(ab.slice(0)) : null).then(b => {
        if (ended) return;
        if (!b) return silent();
        src = ac.createBufferSource(); src.buffer = b; gain = ac.createGain(); an = ac.createAnalyser(); an.fftSize = 256;
        src.connect(an); an.connect(gain); gain.connect(ac.destination); if (off) gain.gain.value = 0;
        t0 = ac.currentTime + .05; src.start(t0);
      }).catch(() => { src = null; an = null; if (!ended) silent(); });
    });
  }

  // Appelé au démarrage : renvoie une promesse tenue quand l'app peut s'ouvrir
  M.gate = async function () {
    // Nouveau démarrage (langue, conditions, introduction, niveau, tutoriel) : montré une fois à tout le monde.
    // L'adresse « ?debut » le remontre à volonté. La progression n'est jamais touchée.
    const again = /[?&]debut\b/.test(location.search);
    if (again) history.replaceState(null, "", location.pathname + (M.RU ? "?ed=ru" : "") + location.hash);
    if (again || M.state.start !== START) M.resetStart();
    let ac = null;
    if (M.state.terms !== VERSION) { if (!M.RU) await language(); ac = await terms(); }
    else if (M.state.introSeen) return;
    if (!M.state.introSeen) await intro(ac);
  };
  M.resetStart = function () {
    Object.assign(M.state, { start: START, terms: null, introSeen: false, onboarded: false, tourDone: false });
    M.save(true);
  };
})();
