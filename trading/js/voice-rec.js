/* QUANTORA · ses lectures enregistrées et son timbre, partagés par l'app, les desks et Vega.
   Un fichier par paragraphe dans audio/cours-<langue>, nommé d'après son texte ; index.json liste ceux qui existent. */
(function () {
  const here = document.currentScript.src.replace(/js\/voice-rec\.js.*$/, "");
  const idx = {};
  const V = window.QVoix = {};
  V.langOf = t => /[а-яё]/i.test(t) ? "ru" : "fr";
  V.list = l => l !== "fr" && l !== "ru" ? Promise.resolve(new Set()) : idx[l] = idx[l] || fetch(here + "audio/cours-" + l + "/index.json").then(r => { if (!r.ok) throw new Error("audio"); return r.json(); }).then(a => new Set(a)).catch(() => { delete idx[l]; return new Set(); });
  V.name = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h = Math.imul(h ^ (c & 255), 0x01000193) >>> 0; h = Math.imul(h ^ (c >> 8), 0x01000193) >>> 0; } return h.toString(16).padStart(8, "0"); };
  V.has = (l, texts) => V.list(l).then(k => texts.length > 0 && texts.every(t => k.has(V.name(t))));
  V.clip = (ac, l, t) => fetch(here + "audio/cours-" + l + "/" + V.name(t) + ".mp3").then(r => { if (!r.ok) throw new Error("audio"); return r.arrayBuffer(); }).then(b => new Promise((ok, ko) => ac.decodeAudioData(b, ok, ko)));

  // Le même traitement que l'introduction et le tutoriel : chaleur, aigus adoucis, léger doublage, un peu d'espace
  V.chain = (ac, treble = -2) => {
    const f = (type, hz, g) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = hz; if (g !== undefined) b.gain.value = g; return b; };
    const gain = v => { const g = ac.createGain(); g.gain.value = v; return g; };
    const input = f("highpass", 95), an = ac.createAnalyser(); an.fftSize = 256;
    const sat = ac.createWaveShaper(), c = new Float32Array(2049); for (let i = 0; i < c.length; i++) c[i] = Math.tanh((i / 1024 - 1) * 1.6) / 1.6; sat.curve = c;
    input.connect(f("lowshelf", 260, 1.5)).connect(f("highshelf", 5200, treble)).connect(sat);
    const mix = ac.createChannelMerger(2);
    [[.013, .0007, .6], [.018, .0008, .5]].forEach(([d, dep, hz], i) => {
      sat.connect(mix, 0, i);
      const dl = ac.createDelay(.05), o = ac.createOscillator(), g = gain(dep), w = gain(.13); dl.delayTime.value = d; o.frequency.value = hz; o.connect(g).connect(dl.delayTime); o.start();
      sat.connect(dl); dl.connect(w); w.connect(mix, 0, i);
    });
    const n = Math.round(1.5 * ac.sampleRate), ir = ac.createBuffer(2, n, ac.sampleRate), lo = 1 - Math.exp(-6.2832 * 4500 / ac.sampleRate), hi = 1 - Math.exp(-6.2832 * 350 / ac.sampleRate);
    for (let k = 0; k < 2; k++) {
      const x = ir.getChannelData(k); let a = 0, b = 0, e = 0;
      for (let i = 0; i < n; i++) { a += lo * ((Math.random() * 2 - 1) * Math.exp(-4.5 * i / ac.sampleRate) - a); b += hi * (a - b); x[i] = a - b; e += x[i] * x[i]; }
      e = 1 / Math.sqrt(e); for (let i = 0; i < n; i++) x[i] *= e;
    }
    const rv = ac.createConvolver(); rv.normalize = false; rv.buffer = ir;
    mix.connect(an); mix.connect(rv); rv.connect(gain(.13)).connect(an); an.connect(ac.destination);
    return { input, an };
  };

  // ---------- Pages des desks et de Vega ----------
  const KEY = "quantora:voix-desk";
  V.wants = v => { try { if (v === undefined) return localStorage.getItem(KEY) === "1"; localStorage.setItem(KEY, v ? "1" : "0"); } catch (e) { /* stockage bloqué */ } return !!v; };
  const app = () => { try { return window.parent !== window && window.parent.M && window.parent.M.Voice ? window.parent.M.Voice : null; } catch (e) { return null; } };
  let ac = null, inp = null, src = null, turn = 0, btn = null;
  const off = () => { if (btn) { btn.classList.remove("on"); btn.setAttribute("aria-pressed", "false"); btn = null; } };
  V.stop = () => { turn++; const a = app(); if (a) a.stop(); if (src) { try { src.stop(); } catch (e) { /* déjà arrêtée */ } src = null; } off(); };
  // Lit une suite de textes. Dans l'app : le lecteur de l'app. Desk ouvert en plein écran : lecture directe.
  V.say = async (texts, title, b) => {
    if (b && b === btn) { V.stop(); return; }
    V.stop(); const my = turn, L = texts.map(t => t.replace(/\s+/g, " ").trim()).filter(t => /[\p{L}\d]/u.test(t)).map(t => /[.!?…:;]$/.test(t) ? t : t + ".");
    if (!L.length) return;
    if (V.spy) V.spy(L);
    if (b) { btn = b; b.classList.add("on"); b.setAttribute("aria-pressed", "true"); }
    const a = app();
    if (a) { await a.read(L.map(t => ({ t })), { title }); if (my === turn) off(); return; }
    try {
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); inp = V.chain(ac, -2).input; }
      ac.resume();
      const l = V.langOf(L.join(" ")), k = await V.list(l);
      for (const t of L) {
        if (my !== turn) return;
        if (!k.has(V.name(t))) continue;
        const buf = await V.clip(ac, l, t); if (my !== turn) return;
        await new Promise(ok => { const s = src = ac.createBufferSource(); s.buffer = buf; s.connect(inp); s.onended = ok; s.start(); });
        await new Promise(ok => setTimeout(ok, 380));
      }
    } catch (e) { /* hors ligne : pas de voix */ }
    if (my === turn) off();
  };
  const ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg> ';
  // Bouton « Écouter » : get() rend les textes affichés, dans la langue affichée
  V.button = (cls, label, get, title) => { const b = document.createElement("button"); b.type = "button"; b.className = cls + " qv-b"; b.setAttribute("aria-pressed", "false"); b.innerHTML = ICON + "<span></span>"; b.lastChild.textContent = label; b.addEventListener("click", e => { e.stopPropagation(); V.say(get(), title, b); }); return b; };
  // Bouton des visites guidées : QUANTORA explique chaque étape si la personne le veut
  V.toggle = (cls, label, speak) => { const b = document.createElement("button"); b.type = "button"; b.className = cls + " qv-t"; b.innerHTML = ICON + "<span></span>"; b.lastChild.textContent = label; const p = () => { const w = V.wants(); b.setAttribute("aria-pressed", String(w)); b.style.opacity = w ? 1 : .72; b.classList.toggle("on", w); }; p(); b.addEventListener("click", e => { e.stopPropagation(); V.wants(!V.wants()); p(); V.wants() ? speak() : V.stop(); }); return b; };
  window.addEventListener("pagehide", () => { if (src) V.stop(); });
})();
