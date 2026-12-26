/* Paramètres : apparence (thème, couleur, police, taille, flou, arrondis, fond d'écran, icône),
   profil (pseudo, photo), langue, devise et montants, trading, sons, données. */
window.M = window.M || {};

(function () {
  const BRAND = "QUANTORA";   // nom de l'app, fixé par l'éditeur (décembre 2026)
  const $ = (q, r = document) => r.querySelector(q);
  const $$ = (q, r = document) => Array.from(r.querySelectorAll(q));
  const esc = v => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  M.views = M.views || {};

  M.SETTINGS_DEFAULT = {
    tips: true, tipDelay: 280,
    theme: "cinema", accent: null, font: "inter", fontHead: "grotesk", fs: 1, blur: 14, radius: 18, motion: true,
    wall: null, wallDim: 0.7, heroImg: null, icon: "logo", iconImg: null, appName: "QUANTORA",
    lang: "fr", currency: "USD", startCash: 10000,
    maxLev: 20, defSl: 2, defTp: 4, confirm: false, dayLoss: 0,
    sound: true, haptic: true, discreet: false
  };
  if (M.RU) Object.assign(M.SETTINGS_DEFAULT, { lang: "ru", currency: "RUB" });

  const THEMES = [
    { id: "cinema", n: "Ivoire & Or (défaut)", c: ["#F5F4F0", "#0E0E10", "#E3A73A", "#13A155"] },
    { id: "ornoir", n: "Or noir", c: ["#060606", "#E8B64C", "#F5D98B", "#2BEA8B"] },
    { id: "panthere", n: "Bogolan Néon", c: ["#07060A", "#A855F7", "#E0A458", "#FF3D9A"] },
    { id: "neon", n: "Néon nuit", c: ["#07070C", "#C6FF3D", "#8B5CFF", "#FF4DA6"] },
    { id: "minuit", n: "Minuit violet", c: ["#0B0716", "#B794FF", "#FF4DA6", "#7DD3FC"] },
    { id: "ocean", n: "Océan", c: ["#04111A", "#3DF5FF", "#2D7FF9", "#2BEA8B"] },
    { id: "sunset", n: "Sunset", c: ["#140A0A", "#FF9F43", "#FF4D6D", "#FFD23D"] },
    { id: "matrix", n: "Matrix", c: ["#020A04", "#39FF88", "#1FAF5A", "#9CFFB8"] },
    { id: "bamako", n: "Bamako 🇲🇱", c: ["#120C05", "#FCD116", "#14B866", "#CE1126"] },
    { id: "clair", n: "Clair", c: ["#F4F5FA", "#6D28D9", "#0E7490", "#12131C"] }
  ].filter(t => !M.RU || t.id !== "bamako");
  const FONTS = {
    inter: ["Inter", "Inter"], poppins: ["Poppins", "Poppins"], outfit: ["Outfit", "Outfit"], dmsans: ["DM Sans", "DM+Sans"],
    nunito: ["Nunito", "Nunito"], lexend: ["Lexend", "Lexend"], atkinson: ["Atkinson Hyperlegible", "Atkinson+Hyperlegible"],
    grotesk: ["Space Grotesk", "Space+Grotesk"], unbounded: ["Unbounded", "Unbounded"], sora: ["Sora", "Sora"], mono: ["JetBrains Mono", "JetBrains+Mono"], system: ["system-ui", null]
  };
  const FONT_NAMES = { inter: "Police du thème (défaut)", poppins: "Poppins", outfit: "Outfit", dmsans: "DM Sans", nunito: "Nunito (arrondie)", lexend: "Lexend (lisibilité)", atkinson: "Atkinson (malvoyants)", grotesk: "Space Grotesk", unbounded: "Unbounded (futuriste)", sora: "Sora", mono: "JetBrains Mono", system: "Police du système" };
  const ICONS = ["logo", "flame", "rocket", "chart", "trending", "crown", "zap", "award", "star", "bot", "brain", "map", "globe", "coins", "target", "shield"];
  const CURRENCIES = {
    USD: { sym: "$", dec: 2, n: "Dollar US ($)" },
    EUR: { sym: "€", dec: 2, n: "Euro (€)" },
    XOF: { sym: "FCFA", dec: 0, n: "Franc CFA (FCFA, UEMOA)" },
    RUB: { sym: "₽", dec: 2, n: "Rouble russe (₽)" },
    JPY: { sym: "¥", dec: 0, n: "Yen japonais (¥)" },
    CNY: { sym: "CN¥", dec: 2, n: "Yuan chinois (CN¥)" }
  };
  if (M.RU) delete CURRENCIES.XOF;
  // Taux de repli (unités pour 1 $) si le service de change est injoignable
  const FX_FALLBACK = { RUB: 80, JPY: 150, CNY: 7.1 };
  const XOF_PER_EUR = 655.957; // parité fixe FCFA / euro

  const S = () => (M.state && M.state.settings) || M.SETTINGS_DEFAULT;

  /* Devise d'affichage. Les montants internes sont en dollars. */
  M.currency = function () {
    const code = S().currency || "USD";
    const eurusd = (M.state.fx && M.state.fx.eurusd) || 1.16;
    const fx = (M.state && M.state.fx && M.state.fx.rates) || {};
    const rate = code === "EUR" ? 1 / eurusd : code === "XOF" ? XOF_PER_EUR / eurusd
      : FX_FALLBACK[code] ? (fx[code] || FX_FALLBACK[code]) : 1;
    return Object.assign({ code, rate, approx: !!FX_FALLBACK[code] && !fx[code] }, CURRENCIES[code] || CURRENCIES.USD);
  };
  M.setEurUsd = function (v) {
    if (v > 0.5 && v < 2) { M.state.fx = Object.assign({}, M.state.fx, { eurusd: v }); M.save(); }
  };
  /* Taux du rouble, du yen et du yuan (service public gratuit, rafraîchi toutes les 12 h). */
  M.refreshFx = async function () {
    const fx = M.state.fx || {};
    if (fx.at && Date.now() - fx.at < 12 * 3600e3) return;
    try {
      const r = await fetch("https://open.er-api.com/v6/latest/USD");
      const d = await r.json();
      if (d && d.rates && d.rates.JPY) {
        M.state.fx = Object.assign({}, M.state.fx, { rates: { RUB: d.rates.RUB, JPY: d.rates.JPY, CNY: d.rates.CNY }, at: Date.now() });
        M.save();
      }
    } catch (e) { /* hors ligne : taux de repli */ }
  };

  // ---------- Sons & vibrations ----------
  let actx = null;
  M.sfx = function (kind) {
    if (!S().sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const notes = { ok: [660, 880], ko: [220, 160], open: [520], win: [523, 659, 784], loss: [300, 220], level: [523, 659, 784, 1047], tap: [700] }[kind] || [600];
      notes.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = kind === "ko" || kind === "loss" ? "sawtooth" : "triangle";
        o.frequency.value = f;
        const t = actx.currentTime + i * 0.09;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.12, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        o.connect(g); g.connect(actx.destination);
        o.start(t); o.stop(t + 0.18);
      });
    } catch (e) { /* audio indisponible */ }
    if (S().haptic && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(kind === "ko" || kind === "loss" ? [40, 40, 40] : 25);
  };

  // ---------- Images (photo de profil, fond, icône) ----------
  M.imgToDataURL = function (file, max, square) {
    return new Promise((res, rej) => {
      if (!file || !/^image\//.test(file.type)) return rej(new Error("Ce fichier n'est pas une image."));
      const fr = new FileReader();
      fr.onerror = () => rej(new Error("Lecture impossible."));
      fr.onload = () => {
        const img = new Image();
        img.onerror = () => rej(new Error("Image illisible."));
        img.onload = () => {
          let w = img.width, h = img.height, sx = 0, sy = 0, sw = w, sh = h;
          if (square) { const m = Math.min(w, h); sx = (w - m) / 2; sy = (h - m) / 2; sw = sh = m; w = h = Math.min(m, max); }
          else { const k = Math.min(1, max / Math.max(w, h)); w = Math.round(w * k); h = Math.round(h * k); }
          const cv = document.createElement("canvas");
          cv.width = w; cv.height = h;
          cv.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
          res(cv.toDataURL("image/jpeg", 0.85));
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  };

  // Logo et favicon fixes (QUANTORA) : fichiers du dossier icons/
  function applyIcon() {
    const set = (rel, h, type) => {
      let l = document.querySelector(`link[rel="${rel}"]`);
      if (!l) { l = document.createElement("link"); l.rel = rel; document.head.appendChild(l); }
      if (l.getAttribute("href") !== h) l.href = h;
      if (type) l.type = type;
    };
    set("icon", "icons/favicon-64.png", "image/png");
    set("apple-touch-icon", "icons/apple-touch-icon.png");
    $$(".logo-i").forEach(l => { const z = l.closest(".foot") ? 24 : l.closest(".logo-m") ? 26 : 34; if (!l.querySelector(".logo-q")) l.innerHTML = M.logoSVG(z); });
    $$(".logo .logo-t").forEach(n => n.textContent = BRAND);
  }

  const loadedFonts = {};
  function loadFont(key) {
    const f = FONTS[key];
    if (!f || !f[1] || loadedFonts[key]) return;
    loadedFonts[key] = true;
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = `https://fonts.googleapis.com/css2?family=${f[1]}:wght@400;500;600;700&display=swap`;
    document.head.appendChild(l);
  }

  /* Applique tous les réglages visuels. */
  M.applySettings = function () {
    const s = S(), root = document.documentElement, st = root.style;
    // Décembre 2026 : le nouveau thème « Ivoire & Or » remplace une fois l'ancien thème par défaut
    if (M.state && M.state.settings && !s.v4) { if (!s.theme || s.theme === "ornoir") s.theme = "cinema"; s.v4 = 1; }
    // Logo et nom fixés par l'éditeur : on efface les anciens choix personnels
    if (M.state && M.state.settings) { s.icon = "logo"; s.iconImg = null; s.appName = BRAND; }
    const prevTheme = root.getAttribute("data-theme");
    root.setAttribute("data-theme", s.theme || "cinema");
    if (prevTheme !== root.getAttribute("data-theme") && M.refreshIcons) M.refreshIcons();
    root.setAttribute("data-motion", s.motion === false ? "off" : "on");
    root.lang = ["en", "zh", "ru"].includes(s.lang) ? s.lang : "fr";
    st.removeProperty("--lime");
    if (s.accent) st.setProperty("--lime", s.accent);
    loadFont(s.font); loadFont(s.fontHead);
    const fam = k => FONTS[k] ? `"${FONTS[k][0]}", system-ui, sans-serif` : null;
    if (s.font && s.font !== "inter") st.setProperty("--body", fam(s.font)); else st.removeProperty("--body");
    if (s.fontHead && s.fontHead !== "grotesk") st.setProperty("--head", fam(s.fontHead)); else st.removeProperty("--head");
    st.setProperty("--fs", s.fs || 1);
    root.classList.toggle("big-text", (s.fs || 1) > 1.05);
    st.setProperty("--blur", (s.blur != null ? s.blur : 14) + "px");
    st.setProperty("--r", (s.radius != null ? s.radius : 18) + "px");
    document.body.classList.toggle("has-wall", !!s.wall);
    document.body.classList.toggle("discreet", !!s.discreet);
    if (s.wall) { document.body.style.setProperty("--wall", `url("${s.wall}")`); document.body.style.setProperty("--wall-dim", s.wallDim); }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(root).getPropertyValue("--bg").trim();
    applyIcon();
    if (M.Chart && M.Chart.setTheme) M.Chart.setTheme();
    if (M.contentLang) M.contentLang.sync();
    M.i18n.apply();
  };

  // ---------- Langue (interface) ----------
  const EN = {
    "Accueil": "Home", "Live": "Live", "Missions": "Missions", "Swipe": "Swipe", "Algo Lab": "Algo Lab", "Académie": "Academy", "Quiz": "Quiz", "Profil": "Profile", "Paramètres": "Settings",
    "Apprends à trader.": "Learn to trade.", "Sans te brûler.": "Without getting burned.", "Trader en live": "Trade live", "Rejouer un krach": "Replay a crash",
    "Portefeuille": "Portfolio", "Trades": "Trades", "Cours": "Courses", "Badges": "Badges", "Marchés": "Markets", "en direct": "live",
    "Trading temps réel": "Real-time trading", "Ouvrir le terminal": "Open the terminal", "Rejoue l'histoire": "Replay history", "Choisir une mission": "Pick a mission",
    "Swipe : haut ou bas ?": "Swipe: up or down?", "Jouer": "Play", "4 algos à backtester": "4 algos to backtest", "Lancer un test": "Run a test",
    "Relever le défi": "Take the challenge", "Quiz express": "Quick quiz", "Commencer": "Start",
    "Valeur du compte": "Account value", "Cash dispo": "Available cash", "Mise": "Amount", "Levier": "Leverage", "Stop-loss": "Stop-loss", "Objectif": "Take-profit",
    "Exposition": "Exposure", "Risque si stop": "Risk at stop", "Liquidation": "Liquidation", "Ratio R:R": "R:R ratio", "Historique": "History", "Analyse coach": "Coach review",
    "Clôturer": "Close", "Stop au point mort": "Stop to breakeven", "Entrée": "Entry", "Prix": "Price", "Marge": "Margin", "Aucune position ouverte.": "No open position.",
    "Flux des trades réels": "Live trade feed", "Long": "Long", "Short": "Short", "Position déjà ouverte": "Position already open",
    "Bougie suivante ▶": "Next candle ▶", "Aller à la fin": "Skip to end", "Compte mission": "Mission account", "Pas encore jouée": "Not played yet", "Rejouer": "Replay", "Autres missions": "Other missions",
    "Baisse": "Down", "Hausse": "Up", "Manche": "Round",
    "Lancer le backtest": "Run backtest", "Comparer les 4 algos": "Compare the 4 algos", "Actif": "Asset", "Unité de temps": "Timeframe", "Frais / ordre": "Fees / order",
    "Rendement algo": "Algo return", "Acheter & garder": "Buy & hold", "Perte max": "Max drawdown", "Réussite": "Win rate", "Courbe de capital": "Equity curve", "Derniers trades de l'algo": "Algo's latest trades",
    "Modules": "Modules", "Glossaire": "Glossary", "Chapitre suivant →": "Next chapter →", "← Précédent": "← Previous", "Passer au quiz 🎯": "Take the quiz 🎯", "Quiz final": "Final quiz",
    "Question suivante →": "Next question →", "Voir mon score": "See my score", "À retenir": "Key takeaways", "Refaire le quiz": "Retake quiz",
    "Taux de réussite": "Win rate", "Meilleur trade": "Best trade", "PnL réalisé": "Realized PnL",
    "Vérifier": "Check", "Continuer": "Continue", "Vrai": "True", "Faux": "False", "Bien joué !": "Well done!", "Pas tout à fait…": "Not quite…",
    "Apparence": "Appearance", "Profil & icône": "Profile & icon", "Langue & devise": "Language & currency", "Trading": "Trading", "Sons & confort": "Sound & comfort", "Données": "Data",
    "Thème": "Theme", "Couleur d'accent": "Accent color", "Police du texte": "Body font", "Police des titres": "Heading font", "Taille du texte": "Text size",
    "Intensité du flou": "Blur intensity", "Arrondis": "Corner radius", "Animations": "Animations", "Fond d'écran": "Wallpaper", "Pseudo": "Username", "Photo de profil": "Profile picture",
    "Icône de l'app": "App icon", "Nom de l'app": "App name", "Langue": "Language", "Devise d'affichage": "Display currency", "Capital de départ": "Starting capital",
    "Ajouter des fonds virtuels": "Add virtual funds", "Levier maximum": "Maximum leverage", "Stop-loss par défaut": "Default stop-loss", "Objectif par défaut": "Default take-profit",
    "Confirmer chaque ordre": "Confirm every order", "Limite de perte du jour": "Daily loss limit", "Sons": "Sounds", "Vibrations": "Vibrations", "Infobulles explicatives": "Explanatory tooltips",
    "Mode discret": "Discreet mode", "Exporter ma progression": "Export my progress", "Importer une sauvegarde": "Import a backup", "Réinitialiser le portefeuille": "Reset portfolio", "Tout effacer": "Erase everything",
    "Choisir une image": "Choose an image", "Retirer": "Remove", "Réinitialiser l'apparence": "Reset appearance", "Tes badges": "Your badges"
  };
  let observer = null, busy = false;
  const RX = /^([^\p{L}\d]*)(.*?)([^\p{L}\d.!?…]*)$/u;
  const NUMS = /\d+(?:[ \u00a0\u202f.,]\d+)*/g;
  const AUTO_LOADING = {};
  // Dictionnaire automatique de l'interface (js/content/ui-<langue>.js), chargé seulement pour la langue choisie
  function loadAuto(lang) {
    if ((M.I18N_AUTO || {})[lang] || AUTO_LOADING[lang]) return;
    AUTO_LOADING[lang] = true;
    const sc = document.createElement("script");
    sc.src = "js/content/ui-" + lang + ".js";
    sc.onload = () => { if (M.ruText) M.ruText(); if (S().lang === lang) M.i18n.apply(); };
    sc.onerror = () => { delete AUTO_LOADING[lang]; };
    document.head.appendChild(sc);
  }
  function dicts(lang) {
    const auto = (M.I18N_AUTO || {})[lang] || {}, desk = (M.I18N_DESK || {})[lang] || {};
    if (lang === "en") return [Object.assign({}, EN, (M.I18N && M.I18N.en) || {}), auto, desk];
    return [(M.I18N && M.I18N[lang]) || {}, auto, desk];
  }
  // Traduit un texte français : mot pour mot, puis sans la ponctuation autour, puis avec les nombres remplacés par #
  // Phrases avec un texte variable (« Source : § ») : chaque morceau capturé est traduit à son tour
  const TPL = {};
  function template(t, D) {
    const lang = S().lang, src = (M.I18N_TPL || {})[lang];
    if (!src || t.length < 6 || t.length > 900) return null;
    const L = TPL[lang] = TPL[lang] || src.map(([k, v]) => {
      const p = k.split("§");
      return { v, need: p.reduce((a, b) => b.length > a.length ? b : a, "").trim(), rx: new RegExp("^" + p.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("(.+?)") + "$") };
    });
    for (const e of L) {
      if (!t.includes(e.need)) continue;
      const m = t.match(e.rx);
      if (!m) continue;
      const g = m.slice(1).map(x => lookup(x.trim(), D, true) || x);
      let i = 0;
      return e.v.replace(/§|\{(\d)\}/g, (_, n) => { const x = n != null ? g[+n] : g[i]; i++; return x == null ? "" : x; });
    }
    return null;
  }
  function lookup(t, D, split) {
    if (/\n/.test(t)) t = t.replace(/\s*\n\s*/g, " ");
    for (const d of D) if (d[t]) return d[t];
    const m = t.match(RX);
    if (m && m[2]) for (const d of D) if (d[m[2]]) return m[1] + d[m[2]] + m[3];
    const nums = t.match(NUMS);
    if (nums) {
      const k = t.replace(NUMS, "#");
      // off = nombres déjà placés avant ce morceau (préfixe) ; {i} = i-ème nombre du morceau, # = le suivant
      const fill = (v, off) => {
        if (/\{\d\}/.test(v)) return v.replace(/\{(\d)\}/g, (_, i) => nums[+i + off] != null ? nums[+i + off] : "");
        let i = off; return v.replace(/#/g, () => nums[i++] != null ? nums[i - 1] : "#");
      };
      for (const d of D) if (d[k]) return fill(d[k], 0);
      const mk = k.match(RX);
      if (mk && mk[2]) for (const d of D) if (d[mk[2]]) {
        const pre = (mk[1].match(/#/g) || []).length, mid = (mk[2].match(/#/g) || []).length;
        return fill(mk[1], 0) + fill(d[mk[2]], pre) + fill(mk[3], pre + mid);
      }
    }
    // Libellés composés « Unité 3 · Les ordres », « Niveau 2 · Curieux » : chaque morceau séparément
    if (!split && / · /.test(t)) {
      const parts = t.split(" · "), out = parts.map(x => lookup(x, D, true) || x);
      if (out.some((x, i) => x !== parts[i])) return out.join(" · ");
    }
    return split ? null : template(t, D);
  }
  function tr(node) {
    const lang = S().lang;
    // Le texte a été changé par l'app depuis la dernière traduction : il devient le nouveau texte source
    if (node.__fr == null || (node.__out != null && node.nodeValue !== node.__out && node.nodeValue !== node.__fr)) node.__fr = node.nodeValue;
    const fr = node.__fr;
    if (!["en", "zh", "ru"].includes(lang)) { if (node.nodeValue !== fr) node.nodeValue = fr; node.__out = fr; return; }
    const t = fr.trim();
    if (!t) return;
    const out = lookup(t, dicts(lang));
    const v = out ? fr.replace(t, out) : fr;
    if (node.nodeValue !== v) node.nodeValue = v;
    node.__out = v;
  }
  const ATTRS = ["placeholder", "title", "aria-label", "data-short"];
  function trAttrs(el) {
    const lang = S().lang, on = ["en", "zh", "ru"].includes(lang);
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const key = "fr" + a.replace(/-./g, x => x[1].toUpperCase());
      const cur = el.getAttribute(a);
      if (el.dataset[key] == null || (el.__attrOut && el.__attrOut[a] !== cur)) el.dataset[key] = cur;
      const fr = el.dataset[key];
      const v = on ? (lookup(fr.trim(), dicts(lang)) || fr) : fr;
      if (cur !== v) el.setAttribute(a, v);
      (el.__attrOut = el.__attrOut || {})[a] = v;
    }
  }
  function walk(root) {
    if (root.nodeType === 1) {
      if (/SCRIPT|STYLE|TEXTAREA/.test(root.tagName)) return;
      trAttrs(root);
      root.querySelectorAll("[placeholder],[title],[aria-label],[data-short]").forEach(trAttrs);
    }
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const p = n.parentElement;
      if (p && /SCRIPT|STYLE|TEXTAREA/.test(p.tagName)) continue;
      tr(n);
    }
  }
  M.i18n = {
    apply() {
      const lang = S().lang;
      const on = ["en", "zh", "ru"].includes(lang);
      if (on) loadAuto(lang);
      busy = true;
      walk(document.body);
      busy = false;
      if (M.i18n.frames) M.i18n.frames.forEach(d => { try { if (d.body) walk(d.body); else M.i18n.frames.delete(d); } catch (e) { M.i18n.frames.delete(d); } });
      if (!observer) {
        observer = new MutationObserver(muts => {
          if (busy) return;
          busy = true;
          muts.forEach(m => {
            if (m.type === "characterData") tr(m.target);
            else if (m.type === "attributes") trAttrs(m.target);
            else m.addedNodes.forEach(n => n.nodeType === 3 ? tr(n) : n.nodeType === 1 && walk(n));
          });
          busy = false;
        });
        observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
      }
    },
    t(fr) { const lang = S().lang; return ["en", "zh", "ru"].includes(lang) ? (lookup(fr, dicts(lang)) || fr) : fr; },
    // Traduit aussi un document intégré (Vega et les desks, même origine) et suit ses changements
    applyTo(doc) {
      if (!doc || !doc.body) return;
      const lang = S().lang;
      if (["en", "zh", "ru"].includes(lang)) loadAuto(lang);
      if (doc.documentElement) doc.documentElement.lang = lang;
      let busyF = true; walk(doc.body); busyF = false;
      if (doc.__i18nObs) return;
      doc.__i18nObs = new MutationObserver(muts => {
        if (busyF) return;
        busyF = true;
        muts.forEach(m => {
          if (m.type === "characterData") tr(m.target);
          else if (m.type === "attributes") trAttrs(m.target);
          else m.addedNodes.forEach(n => n.nodeType === 3 ? tr(n) : n.nodeType === 1 && walk(n));
        });
        busyF = false;
      });
      doc.__i18nObs.observe(doc.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
      (M.i18n.frames = M.i18n.frames || new Set()).add(doc);
    }
  };

  // ---------- Vue Paramètres ----------
  M.views.settings = function (el, [section]) {
    const s = S();
    const cur = M.currency();
    const row = (title, sub, ctl, tip) => `<div class="set-row" ${tip ? `data-tip-text="${esc(tip)}"` : ""}><div><b>${title}</b>${sub ? `<small>${sub}</small>` : ""}</div><div class="set-ctl">${ctl}</div></div>`;
    const sw = (id, on) => `<label class="switch"><input type="checkbox" id="${id}" ${on ? "checked" : ""}><i></i></label>`;
    const range = (id, min, max, step, v, fmt) => `<input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}"><span class="val" id="${id}-v">${fmt(v)}</span>`;
    const photo = M.state.photo;

    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Paramètres</p><h1>Fais-la à ton image</h1>
      <p class="lede">Thème, police, taille, flou, photo, icône, devise, montants, sons… Tout est sauvegardé sur cet appareil.</p></div></div>
      <div class="set-layout">
        <nav class="set-nav glass">
          <a href="#/settings/apparence">${M.icon("palette")}<span>Apparence</span></a><a href="#/settings/profil">${M.icon("profile")}<span>Profil & icône</span></a><a href="#/settings/langue">${M.icon("globe")}<span>Langue & devise</span></a>
          <a href="#/settings/trading">${M.icon("chart")}<span>Trading</span></a><a href="#/settings/confort">${M.icon("bell")}<span>Sons & confort</span></a><a href="#/settings/compte">${M.icon("shield")}<span>Compte & sécurité</span></a><a href="#/settings/aide">${M.icon("book")}<span>Aide & tutoriel</span></a><a href="#/settings/donnees">${M.icon("database")}<span>Données</span></a>
        </nav>
        <div>
          <section class="set-sec glass" id="apparence">
            <h2>${M.icon("palette")} Apparence</h2><p class="muted">Les changements s'appliquent immédiatement.</p>
            <div class="set-row"><div><b>Thème</b><small>Ambiance de couleurs de toute l'app.</small></div></div>
            <div class="themes">${THEMES.map(t => `<button class="theme-c ${s.theme === t.id ? "on" : ""}" data-theme="${t.id}" style="background:${t.c[0]}">
              <div class="sw">${t.c.slice(1).map((c, i) => `<i style="background:${c};height:${[34, 24, 16][i]}px"></i>`).join("")}</div>
              <span style="color:${t.id === "clair" || t.id === "cinema" ? "#12131C" : "#F2F3F8"}">${t.n}</span></button>`).join("")}</div>
            ${row("Couleur d'accent", "Remplace la couleur principale du thème (boutons, barres, liens).",
              `<input type="color" class="swatch" id="accent" value="${s.accent || "#C6FF3D"}"><button class="btn ghost sm" id="accent-x">Couleur du thème</button>`)}
            ${row("Police du texte", "", `<select id="font">${Object.keys(FONTS).map(k => `<option value="${k}" ${s.font === k ? "selected" : ""}>${FONT_NAMES[k]}</option>`).join("")}</select>`, "Lexend et Atkinson sont conçues pour faciliter la lecture (dyslexie, basse vision).")}
            ${row("Police des titres", "", `<select id="fontHead">${Object.keys(FONTS).map(k => `<option value="${k}" ${s.fontHead === k ? "selected" : ""}>${k === "grotesk" ? "Police du thème (défaut)" : FONT_NAMES[k].replace(" (défaut)", "")}</option>`).join("")}</select>`)}
            ${row("Taille du texte", "De 80 % à 140 %.", range("fs", 0.8, 1.4, 0.05, s.fs, v => Math.round(v * 100) + " %"))}
            ${row("Intensité du flou", "Effet « verre dépoli » des panneaux. 0 = désactivé (plus rapide sur les vieux téléphones).", range("blur", 0, 40, 1, s.blur, v => v + " px"))}
            <div class="blur-demo"><div>Aperçu du flou</div></div>
            ${row("Arrondis", "Des angles carrés aux bulles toutes rondes.", range("radius", 0, 32, 1, s.radius, v => v + " px"))}
            ${row("Animations", "Désactive les mouvements (confort visuel, économie de batterie).", sw("motion", s.motion !== false))}
            ${row("Fond d'écran", "Ta propre image en arrière-plan, assombrie pour rester lisible.",
              `<label class="btn ghost sm file-btn">🖼 Choisir une image<input type="file" accept="image/*" id="wall"></label>${s.wall ? `<button class="btn ghost sm" id="wall-x">Retirer</button>` : ""}`)}
            ${row("Image de la bannière", "Remplace l'illustration de l'accueil par ta propre image (ex. un visuel de ta marque).",
              `<label class="btn ghost sm file-btn">${M.icon("image")} Choisir une image<input type="file" accept="image/*" id="heroImg"></label>${s.heroImg ? `<button class="btn ghost sm" id="hero-x">Illustration par défaut</button>` : ""}`)}
            ${s.wall ? row("Assombrissement du fond", "", range("wallDim", 0.2, 0.95, 0.05, s.wallDim, v => Math.round(v * 100) + " %")) : ""}
            <div class="preview-box"><h3 style="margin:0 0 4px">Aperçu du titre</h3><p style="margin:0">Le texte ressemblera à ça. <span class="term" data-tip="rsi">RSI</span>, <span class="mono">98 450,20 $</span>.</p></div>
            <div style="margin-top:14px"><button class="btn ghost sm" id="reset-look">↺ Réinitialiser l'apparence</button></div>
          </section>

          <section class="set-sec glass" id="profil">
            <h2>${M.icon("profile")} Profil</h2><p class="muted">Ton identité dans l'app.</p>
            ${row("Pseudo", "", `<span class="inp"><input id="pname" maxlength="20" value="${esc(M.state.name || "")}" placeholder="Ton pseudo"></span>`)}
            ${row("Photo de profil", "Recadrée en carré et stockée uniquement sur cet appareil.",
              `<span class="av" style="width:56px;height:56px;font-size:28px">${photo ? `<img src="${photo}" alt="">` : M.icon("profile")}</span>
               <label class="btn ghost sm file-btn">📷 Choisir une image<input type="file" accept="image/*" id="photo"></label>${photo ? `<button class="btn ghost sm" id="photo-x">Retirer</button>` : ""}`)}
          </section>

          <section class="set-sec glass" id="langue">
            <h2>${M.icon("globe")} Langue & devise</h2><p class="muted">Les prix des marchés restent en dollars (USDT) ; ton portefeuille et tes gains s'affichent dans ta devise.</p>
            ${row("Langue", "Toute l'app passe dans la langue choisie : menus, boutons, cours, quiz, missions et glossaire. Une partie des textes est traduite automatiquement et en cours de relecture ; les actualités restent dans leur langue d'origine.",
              `<select id="lang">${[["fr", "🇫🇷 Français"], ["en", "🇬🇧 English"], ["zh", "🇨🇳 中文"], ["ru", "🇷🇺 Русский"]].map(([k, n]) => `<option value="${k}" ${(s.lang || "fr") === k ? "selected" : ""}>${n}</option>`).join("")}</select>`)}
            ${row("Devise d'affichage", M.RU ? `Курс: 1 $ = ${cur.code === "USD" ? "1 $" : M.fmt$(1)}. Обновляется раз в 12 часов.` : `Taux utilisé : 1 $ = ${cur.code === "USD" ? "1 $" : M.fmt$(1)}. Le FCFA suit la parité fixe avec l'euro (1 € = 655,957 FCFA) ; rouble, yen et yuan sont mis à jour en ligne toutes les 12 h${cur.approx ? " (taux approximatif : hors ligne)" : ""}.`,
              `<select id="currency">${Object.keys(CURRENCIES).map(k => `<option value="${k}" ${s.currency === k ? "selected" : ""}>${CURRENCIES[k].n}</option>`).join("")}</select>`)}
          </section>

          <section class="set-sec glass" id="trading">
            <h2>${M.icon("chart")} Trading</h2><p class="muted">Choisis tes montants et tes garde-fous.</p>
            ${row("Capital de départ", `Utilisé pour les missions et à chaque réinitialisation du portefeuille. Actuellement : <b class="mono">${M.fmt$(M.START_CASH)}</b>`,
              `<span class="inp"><input type="number" id="startCash" min="1" step="any" value="${Math.round(M.START_CASH * cur.rate * 100) / 100}"><em>${cur.sym}</em></span>
               <button class="btn primary sm" id="startCash-ok" data-tip-text="Enregistre ce montant ET remet ton portefeuille live à ce montant (l'historique est effacé).">Appliquer</button>`)}
            ${row("Ajouter des fonds virtuels", `Solde actuel : <b class="mono">${M.fmt$(M.state.wallet.cash)}</b>`,
              `<span class="inp"><input type="number" id="addFunds" min="1" step="any" value="${Math.round(1000 * cur.rate)}"><em>${cur.sym}</em></span>
               <button class="btn ghost sm" id="addFunds-ok">＋ Ajouter</button>`)}
            ${row("Levier maximum", "Mode prudent : limite le levier proposé dans le ticket d'ordre.", range("maxLev", 1, 50, 1, s.maxLev, v => "×" + v))}
            ${row("Stop-loss par défaut", "Distance pré-remplie dans le ticket.", range("defSl", 0.5, 10, 0.5, s.defSl, v => String(v).replace(".", ",") + " %"))}
            ${row("Objectif par défaut", "", range("defTp", 0.5, 20, 0.5, s.defTp, v => String(v).replace(".", ",") + " %"))}
            ${row("Limite de perte du jour", "Bloque les nouveaux ordres live si tu as perdu plus que ce % du capital aujourd'hui. 0 = désactivé.", range("dayLoss", 0, 20, 1, s.dayLoss, v => v ? v + " %" : "off"), "Les pros ont tous une limite de perte quotidienne : c'est le meilleur antidote au revenge trading.")}
            ${row("Confirmer chaque ordre", "Une fenêtre de confirmation avant chaque achat / vente.", sw("confirm", s.confirm))}
          </section>

          <section class="set-sec glass" id="confort">
            <h2>${M.icon("bell")} Sons & confort</h2>
            ${row("Sons", "Petits sons sur les trades, les quiz et les niveaux.", sw("sound", s.sound))}
            ${row("Vibrations", "Sur mobile compatible.", sw("haptic", s.haptic))}
            ${row("Infobulles explicatives", "Les bulles qui expliquent chaque bouton et chaque terme.", sw("tips", s.tips !== false))}
            ${row("Délai des infobulles", "", range("tipDelay", 0, 1200, 50, s.tipDelay, v => v + " ms"))}
            ${row("Mode discret", "Floute les montants (pratique pour filmer ou montrer ton écran).", sw("discreet", s.discreet))}
          </section>

          <section class="set-sec glass" id="compte">
            <h2>${M.icon("shield")} Compte & sécurité</h2>
            <p class="muted">${M.Account && M.Account.enabled() ? (M.Account.session() ? "Tu es connecté : ta progression est synchronisée dans le cloud." : "Crée un compte pour retrouver ta progression sur tous tes appareils.") : "Mode local : ta progression reste dans ce navigateur (aucun compte)."}</p>
            <div class="set-ctl"><a class="btn primary" href="#/account">${M.icon("profile")} Gérer mon compte</a></div>
            ${row("Alertes d'actualité", "Notification quand un nouveau communiqué officiel arrive (banques centrales, FMI…).", sw("newsAlerts", s.newsAlerts !== false))}
          </section>

          <section class="set-sec glass" id="aide">
            <h2>${M.icon("book")} Aide & tutoriel</h2>
            <p class="muted">Revois la visite guidée de l'app, partie par partie. Les bulles d'info restent disponibles partout.</p>
            <div class="set-ctl">
              <button class="btn primary" id="tour-go">${M.icon("target")} Relancer le tutoriel</button>
              <button class="btn ghost" id="onb-go">Revoir tout le démarrage</button>
            </div>
            <p class="muted small">Version <b translate="no">${M.VERSION}</b></p>
            <p class="muted small">Mentions légales, confidentialité et avertissement sur les risques : <a href="legal.html" target="_blank" rel="noopener">lire</a>.</p>
          </section>

          <section class="set-sec glass" id="donnees">
            <h2>${M.icon("database")} Données</h2><p class="muted">Ta progression est stockée dans ce navigateur. Exporte-la pour la garder ou la transférer sur un autre appareil.</p>
            <div class="set-ctl">
              <button class="btn ghost" id="export">⬇️ Exporter ma progression</button>
              <label class="btn ghost file-btn">⬆️ Importer une sauvegarde<input type="file" accept="application/json,.json" id="import"></label>
              <button class="btn ghost" id="rw">💸 Réinitialiser le portefeuille</button>
              <button class="btn danger" id="ra">🗑 Tout effacer</button>
            </div>
            ${row("Mesure d'audience anonyme", "Compte seulement les pages ouvertes (page, langue, type d'appareil), sans cookie ni identifiant. Décoche pour ne pas être compté.", sw("stats", !s.noStats))}
          </section>
          ${M.disclaimer()}
        </div>
      </div>`;

    // Re-dessine la page en gardant la position de défilement
    const rerender = () => { const y = window.scrollY; el.innerHTML = ""; M.views.settings(el, []); M.i18n.apply(); window.scrollTo(0, y); };
    const save = (k, v, again) => { s[k] = v; M.save(); M.applySettings(); if (again) rerender(); };
    const bindRange = (id, fmt, k = id, live = true) => {
      const i = $("#" + id, el); if (!i) return;
      i.oninput = () => { $("#" + id + "-v", el).textContent = fmt(+i.value); if (live) save(k, +i.value); };
      if (!live) i.onchange = () => save(k, +i.value);
    };
    const bindSw = (id, k = id, cb) => { const i = $("#" + id, el); if (i) i.onchange = () => { save(k, i.checked); cb && cb(i.checked); }; };
    const upload = (id, max, square, cb) => {
      const i = $("#" + id, el); if (!i) return;
      i.onchange = async () => {
        try { const url = await M.imgToDataURL(i.files[0], max, square); cb(url); }
        catch (e) { M.toast(e.message, "err"); }
      };
    };

    $$(".theme-c", el).forEach(b => b.onclick = () => { s.accent = null; save("theme", b.dataset.theme, true); });
    $("#accent", el).oninput = e => save("accent", e.target.value);
    $("#accent-x", el).onclick = () => save("accent", null, true);
    $("#font", el).onchange = e => save("font", e.target.value);
    $("#fontHead", el).onchange = e => save("fontHead", e.target.value);
    bindRange("fs", v => Math.round(v * 100) + " %");
    bindRange("blur", v => v + " px");
    bindRange("radius", v => v + " px");
    bindRange("wallDim", v => Math.round(v * 100) + " %");
    bindSw("motion");
    upload("wall", 1600, false, url => {
      try { save("wall", url, true); M.toast("Fond d'écran appliqué 🖼"); }
      catch (e) { s.wall = null; M.toast("Image trop lourde pour ce navigateur.", "err"); }
    });
    const wx = $("#wall-x", el); if (wx) wx.onclick = () => save("wall", null, true);
    upload("heroImg", 1400, false, url => {
      try { save("heroImg", url, true); M.toast("Bannière mise à jour"); }
      catch (e) { s.heroImg = null; M.toast("Image trop lourde pour ce navigateur.", "err"); }
    });
    const hx = $("#hero-x", el); if (hx) hx.onclick = () => save("heroImg", null, true);
    $("#reset-look", el).onclick = () => {
      ["theme", "accent", "font", "fontHead", "fs", "blur", "radius", "motion", "wall", "wallDim", "heroImg"].forEach(k => s[k] = M.SETTINGS_DEFAULT[k]);
      M.save(); M.applySettings(); rerender();
    };

    $("#pname", el).onchange = e => { M.state.name = e.target.value.trim().slice(0, 20); M.save(); M.updateTopbar(); M.toast("Pseudo enregistré ✓"); };
    upload("photo", 320, true, url => { M.state.photo = url; M.save(); M.updateTopbar(); M.toast("Photo de profil mise à jour 📷"); rerender(); });
    const px = $("#photo-x", el); if (px) px.onclick = () => { M.state.photo = null; M.save(); M.updateTopbar(); rerender(); };
    // Logo et nom de l'app : fixés par l'éditeur, plus modifiables dans les réglages

    $("#lang", el).onchange = e => { save("lang", e.target.value); rerender(); };
    $("#currency", el).onchange = e => save("currency", e.target.value, true);

    $("#startCash-ok", el).onclick = () => {
      const v = parseFloat($("#startCash", el).value) / M.currency().rate;
      if (!(v > 0)) return M.toast("Montant invalide", "err");
      if (M.state.wallet.pos && !confirm("Une position est ouverte : elle sera supprimée. Continuer ?")) return;
      s.startCash = v;
      M.state.wallet = { cash: v, pos: null, log: [] };
      if (M.state.week) M.state.week.eq0 = v;
      M.save(true); M.toast("Capital fixé à " + M.fmt$(v) + " 💰"); rerender();
    };
    $("#addFunds-ok", el).onclick = () => {
      const v = parseFloat($("#addFunds", el).value) / M.currency().rate;
      if (!(v > 0)) return M.toast("Montant invalide", "err");
      if (M.Track) M.Track.week().eq0 += v;
      M.state.wallet.cash += v; M.state.wallet.added = (M.state.wallet.added || 0) + v;
      M.save(true); M.toast("+" + M.fmt$(v) + " ajoutés 💸"); rerender();
    };
    bindRange("maxLev", v => "×" + v);
    bindRange("defSl", v => String(v).replace(".", ",") + " %");
    bindRange("defTp", v => String(v).replace(".", ",") + " %");
    bindRange("dayLoss", v => v ? v + " %" : "off");
    bindSw("confirm");
    { const i = $("#stats", el); if (i) i.onchange = () => save("noStats", !i.checked); }

    bindSw("sound", "sound", on => on && M.sfx("ok"));
    bindSw("haptic");
    bindSw("tips");
    bindRange("tipDelay", v => v + " ms");
    bindSw("discreet");
    bindSw("newsAlerts");
    $("#tour-go", el).onclick = () => M.startTour && M.startTour();
    $("#onb-go", el).onclick = () => { M.resetStart(); location.hash = "#/home"; location.reload(); };

    $("#export", el).onclick = () => {
      const blob = new Blob([JSON.stringify(M.state, null, 1)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `meche-progression-${M.u.today()}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
    $("#import", el).onchange = e => {
      const f = e.target.files[0]; if (!f) return;
      const fr = new FileReader();
      fr.onload = () => {
        try {
          const d = JSON.parse(fr.result);
          if (!d || typeof d !== "object" || !d.wallet || d.xp == null) throw new Error();
          if (!confirm("Remplacer ta progression actuelle par cette sauvegarde ?")) return;
          M.freeze(); localStorage.setItem(M.STATE_KEY, JSON.stringify(d));
          location.reload();
        } catch (err) { M.toast("Fichier de sauvegarde invalide", "err"); }
      };
      fr.readAsText(f);
    };
    $("#rw", el).onclick = () => {
      if (!confirm("Remettre le portefeuille à " + M.fmt$(M.START_CASH) + " et effacer l'historique de trades ?")) return;
      M.state.wallet = { cash: M.START_CASH, pos: null, log: [] }; if (M.state.week) M.state.week.eq0 = M.START_CASH; M.save(true); M.toast("Portefeuille réinitialisé"); rerender();
    };
    $("#ra", el).onclick = () => {
      if (!confirm("Effacer TOUTE ta progression (XP, badges, photo, réglages) ? C'est irréversible.")) return;
      M.freeze(); localStorage.removeItem(M.STATE_KEY); location.hash = "#/home"; location.reload();
    };

    // Sommaire : défile vers la section demandée
    const secs = ["apparence", "profil", "langue", "trading", "confort", "compte", "aide", "donnees"];
    $$(".set-nav a", el).forEach(a => a.classList.toggle("on", a.getAttribute("href").endsWith("/" + (section || "apparence"))));
    if (section && secs.includes(section)) setTimeout(() => { const t = $("#" + section, el); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); }, 30);
  };
})();
