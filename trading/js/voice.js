/* QUANTORA lit à voix haute (réponses de l'IA, chapitres de l'Académie, glossaire) et écoute les questions (micro).
   - En français : sa vraie voix, calculée sur l'appareil. Elle se télécharge une seule fois, avec l'accord de la personne,
     puis marche sans connexion. Rien n'est envoyé à un serveur. Téléphone modeste : version légère ; sinon version complète.
   - En russe : les cours et le glossaire sont enregistrés avec sa voix (audio/cours-ru, un fichier par paragraphe,
     nommé d'après son texte). Un texte modifié sans nouvel enregistrement est lu par la voix de l'appareil.
   - En anglais et chinois, pour les réponses de l'IA en russe (ou si la personne préfère) : la voix féminine installée sur l'appareil. */
window.M = window.M || {};

(function () {
  const $ = (q, r = document) => r.querySelector(q);
  const CACHE = "quantora-voix-1";   // conservé par le service worker d'une version à l'autre
  const LANGS = { fr: "fr-FR", en: "en-US", ru: "ru-RU", zh: "zh-CN" };
  const lang = () => LANGS[M.state.settings.lang] ? M.state.settings.lang : "fr";
  // Téléphones Android modestes : version légère, plus rapide et deux fois moins lourde
  const phone = /Android/i.test(navigator.userAgent) && (navigator.deviceMemory || 4) < 8;
  const PACK = {
    mo: phone ? 10 : 20, rate: phone ? 16000 : 22050,
    files: [["model", phone ? "fr-tel.onnx" : "fr-ordi.onnx", phone ? 5735054 : 16520290], ["wasm", "ort-wasm-simd-threaded.wasm", 14848852], ["dict", "fr.txt", 1262451], ["ort", "ort.wasm.min.js", 53000], ["mjs", "ort-wasm-simd-threaded.mjs", 24000]]
  };
  const MAP = {"_":0,"^":1,"$":2," ":3,"!":4,"'":5,"(":6,")":7,",":8,"-":9,".":10,":":11,";":12,"?":13,"a":14,"b":15,"c":16,"d":17,"e":18,"f":19,"h":20,"i":21,"j":22,"k":23,"l":24,"m":25,"n":26,"o":27,"p":28,"q":29,"r":30,"s":31,"t":32,"u":33,"v":34,"w":35,"x":36,"y":37,"z":38,"æ":39,"ç":40,"ð":41,"ø":42,"ħ":43,"ŋ":44,"œ":45,"ǀ":46,"ǁ":47,"ǂ":48,"ǃ":49,"ɐ":50,"ɑ":51,"ɒ":52,"ɓ":53,"ɔ":54,"ɕ":55,"ɖ":56,"ɗ":57,"ɘ":58,"ə":59,"ɚ":60,"ɛ":61,"ɜ":62,"ɞ":63,"ɟ":64,"ɠ":65,"ɡ":66,"ɢ":67,"ɣ":68,"ɤ":69,"ɥ":70,"ɦ":71,"ɧ":72,"ɨ":73,"ɪ":74,"ɫ":75,"ɬ":76,"ɭ":77,"ɮ":78,"ɯ":79,"ɰ":80,"ɱ":81,"ɲ":82,"ɳ":83,"ɴ":84,"ɵ":85,"ɶ":86,"ɸ":87,"ɹ":88,"ɺ":89,"ɻ":90,"ɽ":91,"ɾ":92,"ʀ":93,"ʁ":94,"ʂ":95,"ʃ":96,"ʄ":97,"ʈ":98,"ʉ":99,"ʊ":100,"ʋ":101,"ʌ":102,"ʍ":103,"ʎ":104,"ʏ":105,"ʐ":106,"ʑ":107,"ʒ":108,"ʔ":109,"ʕ":110,"ʘ":111,"ʙ":112,"ʛ":113,"ʜ":114,"ʝ":115,"ʟ":116,"ʡ":117,"ʢ":118,"ʲ":119,"ˈ":120,"ˌ":121,"ː":122,"ˑ":123,"˞":124,"β":125,"θ":126,"χ":127,"ᵻ":128,"ⱱ":129,"0":130,"1":131,"2":132,"3":133,"4":134,"5":135,"6":136,"7":137,"8":138,"9":139,"̧":140,"̃":141,"̪":142,"̯":143,"̩":144,"ʰ":145,"ˤ":146,"ε":147,"↓":148,"#":149,"\"":150,"↑":151,"̺":152,"̻":153};

  // ---------- Téléchargement de la voix (une seule fois) ----------
  const open = () => window.caches ? caches.open(CACHE).catch(() => null) : Promise.resolve(null);
  const url = f => new URL("voix/" + f, document.baseURI).href;
  async function have() { const c = await open(); if (!c) return false; for (const f of PACK.files) if (!await c.match(url(f[1]))) return false; return true; }
  async function get([key, f, size], c, on) {
    let r = c && await c.match(url(f));
    if (!r) {
      const net = await fetch(url(f));
      if (!net.ok) throw new Error("réseau");
      let got = 0; const parts = [];
      if (net.body && net.body.getReader) { const rd = net.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; on && on(key, Math.min(got, size)); } }
      else parts.push(await net.arrayBuffer());
      const b = new Blob(parts, { type: (net.headers.get("content-type") || "application/octet-stream").split(";")[0] });
      if (b.size < size * 0.9) throw new Error("incomplet");
      if (c) await c.put(url(f), new Response(b, { headers: { "Content-Type": b.type } })).catch(() => {});
      r = new Response(b);
    }
    on && on(key, size);
    return r;
  }
  let engine = null;
  function start(on) {
    return engine = engine || (async () => {
      const c = await open(), done = {}, all = PACK.files.reduce((a, f) => a + f[2], 0);
      const tick = (k, n) => { done[k] = n; on && on(Object.values(done).reduce((a, b) => a + b, 0) / all); };
      const rs = {};
      for (const f of PACK.files) rs[f[0]] = await get(f, c, tick);
      const w = new Worker("js/voice-worker.js"), wait = {}; let n = 0;
      w.onmessage = e => { const p = wait[e.data.id]; delete wait[e.data.id]; if (p) e.data.err ? p[1](new Error(e.data.err)) : p[0](e.data); };
      const fail = () => { Object.values(wait).forEach(p => p[1](new Error("moteur"))); engine = null; };
      w.onerror = fail;
      const call = (m, tr) => new Promise((ok, ko) => { const id = ++n; wait[id] = [ok, ko]; w.postMessage(Object.assign({ id }, m), tr || []); });
      const model = await rs.model.arrayBuffer(), wasm = await rs.wasm.arrayBuffer();
      await call({ init: { model, wasm, dict: await rs.dict.text(), map: phone ? Object.fromEntries(Object.entries(MAP).filter(x => x[1] < 130)) : MAP, rate: PACK.rate } }, [model, wasm]);
      return { say: text => call({ text }) };
    })().catch(e => { engine = null; throw e; });
  }

  // Première écoute : on dit la taille et on laisse le choix
  function choose() {
    return new Promise(res => {
      let out = null, busy = false;
      const m = M.modal(`<div class="vx-ask"><canvas width="152" height="152" aria-hidden="true"></canvas><h2>La voix de QUANTORA</h2>
        <p>Pour lire à voix haute, QUANTORA télécharge sa voix une seule fois. Ensuite elle marche même sans connexion, et tes textes restent sur ton appareil.</p>
        <p class="vx-size">${M.icon("download")} <b>${PACK.mo} Mo</b> <span>environ, de préférence en Wi-Fi</span></p>
        <div class="vx-load" hidden><div class="vx-bar"><i></i></div>${M.waiting ? M.waiting() : ""}</div>
        <div class="vx-cta"><button class="btn primary" data-dl>Télécharger sa voix</button>${window.speechSynthesis ? `<button class="btn ghost" data-tel>Utiliser la voix de mon appareil</button>` : ""}</div></div>`, { onClose: () => { live = false; res(out); } });
      let live = true; const cv = $("canvas", m.el), cx = cv.getContext("2d");
      (function f(t) { if (!live) return; cx.clearRect(0, 0, 152, 152); if (M.drawOrb) M.drawOrb(cx, 76, 76, 50, (t || 0) / 1000, .15, 48); requestAnimationFrame(f); })();
      $("[data-dl]", m.el).onclick = async e => {
        if (busy) return; busy = true; const b = e.currentTarget; b.disabled = true; b.textContent = "Téléchargement…";
        $(".vx-load", m.el).hidden = false; const tel = $("[data-tel]", m.el); if (tel) tel.hidden = true;
        try { await start(p => { $(".vx-bar i", m.el).style.width = Math.round(p * 100) + "%"; }); if (!live) return; out = "q"; m.close(); }
        catch (err) { busy = false; b.disabled = false; b.textContent = "Réessayer"; if (tel) tel.hidden = false; $(".vx-load", m.el).hidden = true; M.toast("La voix n'a pas pu être téléchargée. Vérifie ta connexion.", "err"); }
      };
      const tel = $("[data-tel]", m.el); if (tel) tel.onclick = () => { out = "tel"; m.close(); };
    });
  }

  // ---------- Voix de l'appareil ----------
  const FEM = /siri|google|amelie|amélie|audrey|aurelie|aurélie|marie|julie|hortense|denise|eloise|samantha|zira|aria|jenny|ava|allison|susan|milena|irina|svetlana|katya|tingting|ting-ting|xiaoxiao|huihui|yaoyao|female|femme/i;
  function deviceVoice(l) {
    const all = (window.speechSynthesis ? speechSynthesis.getVoices() : []).filter(v => v.lang.toLowerCase().replace("_", "-").startsWith(l === "zh" ? "zh" : l));
    return all.find(v => FEM.test(v.name)) || all[0] || null;
  }
  if (window.speechSynthesis) speechSynthesis.getVoices();
  function cut(t) { const o = []; t.split(/(?<=[.!?…。！？])\s*/).forEach(s => { while (s.length > 180) { let k = s.lastIndexOf(", ", 170); if (k < 50) k = s.lastIndexOf(" ", 170); if (k < 50) k = 170; o.push(s.slice(0, k + 1)); s = s.slice(k + 1); } if (s.trim()) o.push(s); }); return o; }

  // ---------- Lecture ----------
  let ac = null, an = null, inn = null, job = null, bar = null;
  const buf = new Uint8Array(256);
  function audio() {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      // Timbre doux, comme dans l'introduction : un peu de chaleur, aigus adoucis
      const f = (type, hz, g) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = hz; if (g !== undefined) b.gain.value = g; return b; };
      inn = f("highpass", 95); an = ac.createAnalyser(); an.fftSize = 256;
      inn.connect(f("lowshelf", 260, 1.5)).connect(f("highshelf", 5200, phone ? -2 : -5)).connect(an).connect(ac.destination);
    }
    ac.resume();
  }

  function stop() {
    const j = job; job = null;
    if (!j) return;
    j.off = true; if (j.src) try { j.src.stop(); } catch (e) { /* déjà arrêtée */ }
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (j.wake) j.wake();
    if (j.el) j.el.classList.remove("vx-on");
    if (bar) { bar.remove(); bar = null; }
    document.querySelectorAll(".vx-b.on").forEach(b => { b.classList.remove("on"); b.setAttribute("aria-pressed", "false"); });
  }

  function showBar(j) {
    bar = document.createElement("div"); bar.className = "vx glass"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "Lecture à voix haute");
    bar.innerHTML = `<canvas width="88" height="88" aria-hidden="true"></canvas><div><b></b><small>Préparation…</small></div>
      <button class="btn ghost sm" data-pause aria-label="Pause">${M.icon("pause")}</button><button class="btn ghost sm" data-stop aria-label="Arrêter la lecture">${M.icon("x")}</button>`;
    $("b", bar).textContent = j.title;
    document.body.appendChild(bar);
    $("[data-stop]", bar).onclick = stop;
    $("[data-pause]", bar).onclick = e => {
      j.paused = !j.paused; const b = e.currentTarget; b.innerHTML = M.icon(j.paused ? "play" : "pause"); b.setAttribute("aria-label", j.paused ? "Reprendre" : "Pause");
      $("small", bar).textContent = j.paused ? "En pause" : "Lecture en cours";
      if (j.dev) { if (j.paused) speechSynthesis.cancel(); else if (j.wake) j.wake(); } else j.paused ? ac.suspend() : ac.resume();
    };
    const cv = $("canvas", bar), cx = cv.getContext("2d"), still = M.state.settings.motion === false || matchMedia("(prefers-reduced-motion: reduce)").matches; let lvl = 0;
    (function f(t) {
      if (job !== j || !bar) return;
      if (an && j.src && !j.paused) { an.getByteTimeDomainData(buf); let m = 0; for (const v of buf) m += Math.abs(v - 128); lvl += (Math.min(1, m / buf.length / 18) - lvl) * .25; }
      else if (j.dev && j.talk && !j.paused) lvl += (.35 + .25 * Math.sin((t || 0) / 90) - lvl) * .2; else lvl *= .92;
      cx.clearRect(0, 0, 88, 88); if (M.drawOrb) M.drawOrb(cx, 44, 44, 29, still ? 0 : (t || 0) / 1000, still ? 0 : lvl, 40);
      still ? setTimeout(f, 400) : requestAnimationFrame(f);
    })();
  }
  function mark(j, el) {
    if (j.el === el) return;
    if (j.el) j.el.classList.remove("vx-on");
    j.el = el || null;
    if (el && el.isConnected) { el.classList.add("vx-on"); const r = el.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 150) el.scrollIntoView({ block: "center", behavior: "smooth" }); }
  }
  const status = s => { if (bar) $("small", bar).textContent = s; };

  async function playOwn(j, list) {
    const eng = await start();
    const next = []; const ask = i => next[i] = next[i] || (i < list.length ? eng.say(list[i].t) : null);
    for (let i = 0; i < list.length && !j.off; i++) {
      const p = ask(i), r = await p; next[i] = null; ask(i + 1);
      if (j.off) return;
      status(j.paused ? "En pause" : "Lecture en cours"); mark(j, list[i].el);
      if (!r.pcm.length) continue;
      const b = ac.createBuffer(1, r.pcm.length, r.rate); b.copyToChannel(r.pcm, 0);
      await new Promise(ok => { j.wake = ok; const s = j.src = ac.createBufferSource(); s.buffer = b; s.connect(inn); s.onended = ok; s.start(); });
      j.src = null;
      if (!j.off) await new Promise(ok => setTimeout(ok, list[i + 1] && list[i + 1].el !== list[i].el ? 420 : 160));
    }
  }
  // Lectures russes enregistrées
  const REC = "audio/cours-ru/"; let recs = null;
  const recList = () => recs = recs || fetch(REC + "index.json").then(r => { if (!r.ok) throw new Error("audio"); return r.json(); }).then(a => new Set(a)).catch(() => { recs = null; return new Set(); });
  function recName(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h = Math.imul(h ^ (c & 255), 0x01000193) >>> 0; h = Math.imul(h ^ (c >> 8), 0x01000193) >>> 0; } return h.toString(16).padStart(8, "0"); }
  async function playRec(j, list) {
    const next = {}; const ask = i => next[i] = next[i] || (i < list.length ? fetch(REC + recName(list[i].t) + ".mp3").then(r => { if (!r.ok) throw new Error("audio"); return r.arrayBuffer(); }).then(b => new Promise((ok, ko) => ac.decodeAudioData(b, ok, ko))) : null);
    for (let i = 0; i < list.length && !j.off; i++) {
      const p = ask(i), n = ask(i + 1); if (n) n.catch(() => { delete next[i + 1]; });
      const b = await p; delete next[i];
      if (j.off) return;
      status(j.paused ? "En pause" : "Lecture en cours"); mark(j, list[i].el);
      await new Promise(ok => { j.wake = ok; const s = j.src = ac.createBufferSource(); s.buffer = b; s.connect(inn); s.onended = ok; s.start(); });
      j.src = null;
      if (!j.off) await new Promise(ok => setTimeout(ok, 380));
    }
  }
  async function playDevice(j, list, l) {
    j.dev = true;
    let v = deviceVoice(l);
    if (!v && window.speechSynthesis) { await new Promise(ok => { speechSynthesis.onvoiceschanged = ok; setTimeout(ok, 1200); }); v = deviceVoice(l); }
    if (!window.speechSynthesis || !v && speechSynthesis.getVoices().length) { M.toast("Aucune voix n'est installée pour cette langue sur ton appareil. Ajoute-la dans les réglages de synthèse vocale.", "err"); return; }
    if (!v) { M.toast("Ce navigateur ne sait pas lire à voix haute. Ouvre QUANTORA dans Chrome, Edge ou Safari.", "err"); return; }
    for (let i = 0; i < list.length && !j.off;) {
      if (j.paused) { await new Promise(ok => { j.wake = ok; }); continue; }
      status("Lecture en cours"); mark(j, list[i].el);
      const u = j.utt = new SpeechSynthesisUtterance(list[i].t); u.voice = v; u.lang = v.lang; u.rate = .95; u.pitch = 1.05;
      let started = false; j.talk = true;
      await new Promise(ok => { u.onstart = () => { started = true; }; u.onend = u.onerror = ok; speechSynthesis.speak(u); setTimeout(() => { if (!started) ok(); }, 6000); });
      j.talk = false;
      if (!started && !j.paused && !j.off) { speechSynthesis.cancel(); M.toast("La voix de ton appareil ne répond pas. Réessaie.", "err"); return; }
      if (!j.paused) i++;
    }
  }

  // Lit une suite de blocs ({ t, el } ou éléments de la page). Même bouton une deuxième fois : arrêt.
  async function read(what, { title, btn } = {}) {
    if (job && btn && job.btn === btn) { stop(); return; }
    stop();
    const parts = (what instanceof Element ? blocks(what) : typeof what === "string" ? [{ t: what }] : what).filter(p => p.t && /[\p{L}\d]/u.test(p.t));
    if (!parts.length) return;
    try { audio(); } catch (e) { /* pas d'audio : la voix de l'appareil suffit */ }
    const l = lang(), s = M.state.settings;
    let own = l === "fr" && !!ac && !!window.Worker && typeof WebAssembly === "object";
    if (own && s.voix === "tel") own = false;
    if (own && !engine && !(await have())) {
      const c = await choose(); if (!c) return;
      if (c === "tel") { s.voix = "tel"; M.save(); own = false; } else { delete s.voix; M.save(); }
      if (ac) ac.resume();
    }
    const rec = l === "ru" && ac && s.voix !== "tel" ? await recList().then(k => parts.every(p => k.has(recName(p.t)))) : false;
    stop();   // deux touches rapprochées : une seule lecture
    const j = job = { title: title || "QUANTORA lit pour toi", btn };
    if (btn) { btn.classList.add("on"); btn.setAttribute("aria-pressed", "true"); }
    showBar(j);
    if (rec) {
      try { await playRec(j, parts); } catch (e) { if (!j.off) M.toast("La lecture n'a pas pu démarrer. Vérifie ta connexion.", "err"); }
      if (job === j) stop();
      return;
    }
    const list = [];
    for (const p of parts) for (const t of (own ? cut(p.t).reduce((a, x) => { const k = a.length - 1; if (k >= 0 && a[k].length + x.length < 120) a[k] += " " + x; else a.push(x); return a; }, []) : cut(p.t))) list.push({ t: t.trim(), el: p.el });
    try { if (own) await playOwn(j, list); else await playDevice(j, list, l); }
    catch (e) { if (!j.off) { if (window.speechSynthesis) { M.toast("Cet appareil ne peut pas faire tourner la voix de QUANTORA. Lecture avec la voix de l'appareil.", "err"); try { await playDevice(j, list, l); } catch (x) { /* rien de plus à tenter */ } } else M.toast("La lecture n'a pas pu démarrer.", "err"); } }
    if (job === j) stop();
  }

  // Découpe un contenu de la page en blocs lisibles (paragraphe, titre, ligne de liste…), dans la langue affichée
  function blocks(root) {
    const o = [], BLK = /^(block|list-item|flex|grid|table|table-row|table-row-group|table-header-group)$/;
    const end = t => { t = t.replace(/\s+/g, " ").trim(); return t && !/[.!?…:;。！？]$/.test(t) ? t + "." : t; };
    (function walk(el) {
      if (el.matches("svg,button,canvas,script,style,.vx-b,.chart,[hidden]")) return;
      const kids = [...el.children], split = getComputedStyle(el).display !== "table-row" && kids.some(k => BLK.test(getComputedStyle(k).display) && !k.matches("svg,button,canvas"));
      if (!split) { const c = el.cloneNode(true); c.querySelectorAll("svg,button,canvas,[hidden],.muted[data-src]").forEach(x => x.remove()); c.querySelectorAll("br").forEach(b => b.replaceWith(". ")); c.querySelectorAll("td,th").forEach(x => x.append(", ")); const t = end(c.textContent.replace(/([.!?:;,])\s*\.(?=\s)/g, "$1").replace(/,\s*$/, "")); if (t) o.push({ t, el }); return; }
      let txt = "";
      const flush = () => { const t = end(txt.replace(/([.!?:;,])\s*\.(?=\s)/g, "$1")); if (/[\p{L}\d]/u.test(t)) o.push({ t, el }); txt = ""; };
      for (const n of el.childNodes) {
        if (n.nodeType === 3) txt += n.textContent;
        else if (n.nodeType === 1) { if (n.tagName === "BR") txt += ". "; else if (BLK.test(getComputedStyle(n).display)) { flush(); walk(n); } else if (!n.matches("svg,button,canvas,[hidden]")) txt += n.textContent; }
      }
      flush();
    })(root);
    return o;
  }

  // ---------- Micro ----------
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  function listen(btn, input, done) {
    if (rec) { rec.stop(); return; }
    stop();
    if (!Rec) { M.toast("Ce navigateur n'a pas de micro pour la dictée. Touche le micro de ton clavier, ou ouvre QUANTORA dans Chrome, Edge ou Safari.", "err"); input.focus(); return; }
    try { audio(); } catch (e) { /* la réponse sera lue par l'appareil */ }
    const r = rec = new Rec(), ph = input.placeholder; let txt = "", err = "";
    r.lang = LANGS[lang()]; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
    btn.classList.add("on"); btn.setAttribute("aria-pressed", "true"); input.value = ""; input.placeholder = "Je t'écoute…";
    r.onresult = e => { txt = [...e.results].map(x => x[0].transcript).join(" ").trim(); input.value = txt.slice(0, input.maxLength > 0 ? input.maxLength : 500); };
    r.onerror = e => { err = e.error; };
    r.onend = () => {
      rec = null; btn.classList.remove("on"); btn.setAttribute("aria-pressed", "false"); input.placeholder = ph;
      if (txt) return done(input.value);
      if (err === "not-allowed" || err === "service-not-allowed") M.toast("Le micro est bloqué. Autorise-le pour QUANTORA dans les réglages du navigateur.", "err");
      else if (err === "network") M.toast("La dictée a besoin d'une connexion. Écris ta question, ou réessaie.", "err");
      else if (err !== "aborted") M.toast("Je n'ai rien entendu. Touche le micro et parle.", "err");
    };
    try { r.start(); } catch (e) { rec = null; r.onend(); }
  }

  const button = (label, cls = "") => `<button type="button" class="btn ghost sm vx-b ${cls}" aria-pressed="false">${M.icon("volume")} <span>${label}</span></button>`;
  window.addEventListener("hashchange", stop);
  window.addEventListener("pagehide", stop);
  M.Voice = { read, stop, listen, button, blocks, busy: () => !!job };
})();
