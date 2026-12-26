/* Desks de QUANTORA : outils communs (thème, aide, onglets, formats, graphiques SVG, statistiques).
   Aucune dépendance. Chaque desk définit window.HELP = { clé: [titre, texte] } et appelle D.boot(). */
(function () {
  const D = window.D = {};
  const q = new URLSearchParams(location.search);
  const theme = q.get("theme") || "cinema";
  if (!/^(cinema|clair)$/.test(theme)) document.documentElement.setAttribute("data-dark", "");
  if (q.get("embed")) document.documentElement.classList.add("embed");
  D.$ = (s, r = document) => r.querySelector(s);
  D.$$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  D.out = {};   // derniers résultats calculés, lus par les missions
  D.esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- Formats (français : espace fine pour les milliers, virgule décimale) ----------
  D.fmt = (v, d = 2) => v == null || !isFinite(v) ? "–" : (v < 0 ? "−" : "") + Math.abs(v).toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
  D.pct = (v, d = 2) => v == null || !isFinite(v) ? "–" : D.fmt(v * 100, d) + " %";
  D.sgn = (v, d = 2, suf = "") => (v > 0 ? "+" : "") + D.fmt(v, d) + suf;
  D.big = (v, d = 1) => { const a = Math.abs(v); return a >= 1e9 ? D.fmt(v / 1e9, d) + " Md" : a >= 1e6 ? D.fmt(v / 1e6, d) + " M" : a >= 1e4 ? D.fmt(v / 1e3, d) + " k" : D.fmt(v, 0); };
  D.cls = v => v > 0 ? "up" : v < 0 ? "dn" : "";
  // Valeur d'un champ : nombre si c'est un nombre, sinon texte échappé (il peut finir dans du HTML)
  D.val = id => { const e = document.getElementById(id); if (!e) return NaN; const v = e.type === "checkbox" ? e.checked : e.value; if (typeof v !== "string") return v; const t = v.trim().replace(/^[\u2212\u2013]/, "-"); return /^-?[\d\s.,]+$/.test(t) ? parseFloat(t.replace(/\s/g, "").replace(",", ".")) : D.esc(v); };
  D.set = (id, html) => { const e = document.getElementById(id); if (e) e.innerHTML = html; };
  D.kpi = (label, value, sub = "", cls = "") => `<div class="kpi ${cls}"><span>${label}</span><b>${value}</b>${sub ? `<small>${sub}</small>` : ""}</div>`;

  // ---------- Statistiques ----------
  D.rng = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  D.randn = r => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  D.ncdf = x => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989422804014327 * Math.exp(-x * x / 2);
    const p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x > 0 ? 1 - p : p; };
  D.npdf = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  D.ninv = p => { // Acklam
    const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239],
      b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572],
      c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783],
      d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416], pl = 0.02425;
    if (p <= 0) return -Infinity; if (p >= 1) return Infinity;
    if (p < pl) { const qq = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * qq + c[1]) * qq + c[2]) * qq + c[3]) * qq + c[4]) * qq + c[5]) / ((((d[0] * qq + d[1]) * qq + d[2]) * qq + d[3]) * qq + 1); }
    if (p > 1 - pl) return -D.ninv(1 - p);
    const qq = p - 0.5, r = qq * qq; return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * qq / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  };
  D.mean = a => a.reduce((s, x) => s + x, 0) / a.length;
  D.std = a => { const m = D.mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
  D.quant = (a, p) => { const s = a.slice().sort((x, y) => x - y), i = (s.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i); return s[lo] + (s[hi] - s[lo]) * (i - lo); };
  D.chol = A => { const n = A.length, L = A.map(() => Array(n).fill(0));
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = A[i][j]; for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k]; L[i][j] = i === j ? Math.sqrt(Math.max(s, 1e-12)) : s / L[j][j]; }
    return L; };

  // ---------- Graphique en lignes (SVG, dessiné à la largeur réelle, info-bulle au survol) ----------
  const NS = "http://www.w3.org/2000/svg";
  const nice = (lo, hi, n = 5) => { if (lo === hi) { lo -= 1; hi += 1; } const span = hi - lo, step0 = span / n, mag = Math.pow(10, Math.floor(Math.log10(step0))), st = [1, 2, 5, 10].map(x => x * mag).find(x => x >= step0) || mag * 10;
    const a = Math.floor(lo / st) * st, b = Math.ceil(hi / st) * st, out = []; for (let v = a; v <= b + st / 2; v += st) out.push(+v.toFixed(10)); return out; };
  D.chart = (host, o) => {
    host.innerHTML = ""; host.classList.add("ch");
    const draw = () => {
      host.innerHTML = "";
      const W = host.clientWidth || 600, H = host.clientHeight || 260, pl = o.padL || 56, pr = 14, pt = 10, pb = o.xlabel ? 38 : 26;
      const all = o.series.flatMap(s => s.pts);
      if (!all.length) return;
      let x0 = Math.min(...all.map(p => p[0])), x1 = Math.max(...all.map(p => p[0]));
      let y0 = o.ymin != null ? o.ymin : Math.min(...all.map(p => p[1])), y1 = o.ymax != null ? o.ymax : Math.max(...all.map(p => p[1]));
      if (o.zero) { y0 = Math.min(y0, 0); y1 = Math.max(y1, 0); }
      (o.marks || []).forEach(m => { if (m.y != null) { y0 = Math.min(y0, m.y); y1 = Math.max(y1, m.y); } });
      const yt = nice(y0, y1, o.yticks || 5); y0 = yt[0]; y1 = yt[yt.length - 1];
      if (x0 === x1) { x0 -= 1; x1 += 1; }
      const X = x => pl + (x - x0) / (x1 - x0) * (W - pl - pr), Y = y => pt + (1 - (y - y0) / (y1 - y0)) * (H - pt - pb);
      const svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const xt = o.xticks || nice(x0, x1, Math.max(3, Math.min(7, Math.floor(W / 90)))).filter(v => v >= x0 - 1e-9 && v <= x1 + 1e-9);
      let h = `<g class="ax">`;
      yt.forEach(v => { h += `<line class="gl" x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${pl - 8}" y="${Y(v) + 4}" text-anchor="end">${(o.yfmt || (x => D.fmt(x, 2)))(v)}</text>`; });
      xt.forEach(v => { h += `<text x="${X(v)}" y="${H - pb + 16}" text-anchor="middle">${(o.xfmt || (x => D.fmt(x, 0)))(v)}</text>`; });
      if (o.xlabel) h += `<text x="${(pl + W - pr) / 2}" y="${H - 4}" text-anchor="middle">${D.esc(o.xlabel)}</text>`;
      if (y0 < 0 && y1 > 0) h += `<line x1="${pl}" x2="${W - pr}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--line2)"/>`;
      h += `</g>`;
      o.series.forEach(s => {
        if (!s.pts.length) return;
        const d = s.pts.map((p, i) => (i ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1)).join("");
        if (s.area) h += `<path d="${d}L${X(s.pts[s.pts.length - 1][0])} ${Y(Math.max(y0, 0))}L${X(s.pts[0][0])} ${Y(Math.max(y0, 0))}Z" fill="${s.color}" opacity=".10"/>`;
        if (s.dots) s.pts.forEach(p => { h += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="${s.r || 2.2}" fill="${s.color}" opacity="${s.op || .55}"/>`; });
        else h += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="${s.w || 2}" ${s.dash ? `stroke-dasharray="${s.dash}"` : ""} stroke-linejoin="round" stroke-linecap="round"/>`;
      });
      (o.marks || []).forEach(m => {
        if (m.x != null && m.y == null) h += `<line x1="${X(m.x)}" x2="${X(m.x)}" y1="${pt}" y2="${H - pb}" stroke="${m.color || "var(--mut)"}" stroke-dasharray="4 4"/><text x="${X(m.x) + 4}" y="${pt + 12}" font-size="11" fill="${m.color || "var(--mut)"}">${D.esc(m.label || "")}</text>`;
        else if (m.x == null && m.y != null) h += `<line x1="${pl}" x2="${W - pr}" y1="${Y(m.y)}" y2="${Y(m.y)}" stroke="${m.color || "var(--mut)"}" stroke-dasharray="4 4"/><text x="${W - pr - 4}" y="${Y(m.y) - 5}" text-anchor="end" font-size="11" fill="${m.color || "var(--mut)"}">${D.esc(m.label || "")}</text>`;
        else h += `<circle cx="${X(m.x)}" cy="${Y(m.y)}" r="${m.r || 6}" fill="${m.color || "var(--acc)"}" stroke="var(--pn)" stroke-width="2"/>${m.label ? `<text x="${X(m.x) + 9}" y="${Y(m.y) - 8}" font-size="11.5" font-weight="700" fill="var(--ink)">${D.esc(m.label)}</text>` : ""}`;
      });
      h += `<line class="xh" x1="0" x2="0" y1="${pt}" y2="${H - pb}" stroke="var(--mut)" stroke-width="1" opacity="0"/>`;
      svg.innerHTML = h; host.appendChild(svg);
      const tip = document.createElement("div"); tip.className = "tip"; host.appendChild(tip);
      const main = o.series.find(s => !s.dots && s.pts.length > 1);
      if (!main || o.notip) return;
      const xh = svg.querySelector(".xh");
      const move = ev => {
        const r = svg.getBoundingClientRect(), px = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left, xv = x0 + (px - pl) / (W - pl - pr) * (x1 - x0);
        if (px < pl || px > W - pr) { tip.style.display = "none"; xh.setAttribute("opacity", 0); return; }
        const lines = o.series.filter(s => !s.dots && s.pts.length > 1).map(s => { let b = s.pts[0]; s.pts.forEach(p => { if (Math.abs(p[0] - xv) < Math.abs(b[0] - xv)) b = p; }); return [s, b]; });
        const b = lines[0][1];
        xh.setAttribute("x1", X(b[0])); xh.setAttribute("x2", X(b[0])); xh.setAttribute("opacity", .5);
        tip.innerHTML = `${(o.xfmt || (x => D.fmt(x, 0)))(b[0])}${o.xunit || ""}<br>` + lines.map(([s, p]) => `${s.name ? D.esc(s.name) + " : " : ""}<b>${(o.yfmt || (x => D.fmt(x, 2)))(p[1])}</b>`).join("<br>");
        tip.style.display = "block"; tip.style.left = X(b[0]) + "px"; tip.style.top = Y(b[1]) + "px";
      };
      svg.addEventListener("mousemove", move); svg.addEventListener("touchmove", move, { passive: true });
      svg.addEventListener("mouseleave", () => { tip.style.display = "none"; xh.setAttribute("opacity", 0); });
    };
    draw();
    if (!host.__ro) { host.__ro = new ResizeObserver(() => { if (host.__w !== host.clientWidth) { host.__w = host.clientWidth; draw(); } }); host.__ro.observe(host); }
    host.__w = host.clientWidth;
  };
  // Barres verticales (histogramme, cascade) : bars = [{label, v, color, base}]
  D.bars = (host, bars, o = {}) => {
    host.classList.add("ch");
    const draw = () => {
      host.innerHTML = "";
      const W = host.clientWidth || 600, H = host.clientHeight || 220, pl = o.padL || 52, pr = 10, pt = 10, pb = o.rot ? 54 : 30;
      const vals = bars.flatMap(b => [b.base || 0, (b.base || 0) + b.v]).concat(o.marks ? o.marks.map(m => m.y).filter(v => v != null) : []);
      const yt = nice(Math.min(0, ...vals), Math.max(0, ...vals), 5), y0 = yt[0], y1 = yt[yt.length - 1];
      const Y = y => pt + (1 - (y - y0) / (y1 - y0)) * (H - pt - pb), bw = (W - pl - pr) / bars.length;
      let h = `<g class="ax">`; yt.forEach(v => { h += `<line class="gl" x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${pl - 8}" y="${Y(v) + 4}" text-anchor="end">${(o.yfmt || (x => D.fmt(x, 0)))(v)}</text>`; }); h += `</g>`;
      bars.forEach((b, i) => {
        const a = Y((b.base || 0) + Math.max(0, b.v)), z = Y((b.base || 0) + Math.min(0, b.v)), x = pl + i * bw + bw * 0.14;
        h += `<rect x="${x}" y="${a}" width="${bw * 0.72}" height="${Math.max(1, z - a)}" rx="${Math.min(4, bw * .15)}" fill="${b.color || "var(--ink)"}"><title>${D.esc(b.label)} : ${(o.vfmt || o.yfmt || (x => D.fmt(x, 2)))(b.v)}</title></rect>`;
        if (o.labels !== false && (bars.length <= 14 || i % Math.ceil(bars.length / 12) === 0)) h += `<text x="${x + bw * 0.36}" y="${H - pb + 15}" font-size="11" fill="var(--mut)" text-anchor="${o.rot ? "end" : "middle"}" ${o.rot ? `transform="rotate(-35 ${x + bw * 0.36} ${H - pb + 15})"` : ""}>${D.esc(b.label)}</text>`;
        if (o.values) h += `<text x="${x + bw * 0.36}" y="${a - 4}" font-size="11" font-weight="700" fill="var(--ink)" text-anchor="middle">${(o.vfmt || (x => D.fmt(x, 1)))(b.v)}</text>`;
      });
      (o.marks || []).forEach(m => { if (m.i != null) { const x = pl + m.i * bw; h += `<line x1="${x}" x2="${x}" y1="${pt}" y2="${H - pb}" stroke="${m.color}" stroke-width="2" stroke-dasharray="5 4"/><text x="${x + 4}" y="${pt + 12}" font-size="11.5" font-weight="700" fill="${m.color}">${D.esc(m.label)}</text>`; } });
      const svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.innerHTML = h; host.appendChild(svg);
    };
    draw();
    if (!host.__rob) { host.__rob = new ResizeObserver(() => { if (host.__wb !== host.clientWidth) { host.__wb = host.clientWidth; draw(); } }); host.__rob.observe(host); }
    host.__wb = host.clientWidth;
  };
  // Barres horizontales : rows = [{label, v, max, cls, txt}]
  D.hbars = (host, rows) => {
    const mx = Math.max(...rows.map(r => Math.abs(r.max != null ? r.max : r.v)), 1e-12);
    host.className = "hb";
    host.innerHTML = rows.map(r => `<div class="r"><span>${D.esc(r.label)}</span><span class="bar"><i class="${r.cls || ""}" style="width:${Math.min(100, Math.abs(r.v) / mx * 100).toFixed(1)}%"></i></span><b class="num">${r.txt != null ? r.txt : D.fmt(r.v)}</b></div>`).join("");
  };
  D.COL = ["#0E0E10", "#C8901A", "#1D4ED8", "#0A733A", "#B8233A", "#6D28D9", "#0E7490", "#9A3412"];
  if (document.documentElement.hasAttribute("data-dark")) D.COL = ["#EDEDF2", "#E8B64C", "#60A5FA", "#2EBD85", "#F6465D", "#A78BFA", "#22D3EE", "#FB923C"];


  // ---------- Visite guidée (window.TOUR = [[sélecteur, titre, texte, onglet?], ...]) ----------
  D.tour = () => {
    const T = window.TOUR || []; if (!T.length) return;
    let i = 0, card = document.createElement("div"), hl;
    card.className = "tour"; card.setAttribute("role", "dialog");
    document.body.appendChild(card);
    // QUANTORA lit l'étape affichée, dans la langue affichée (le traducteur passe juste après l'affichage)
    let wait;
    const speak = () => { clearTimeout(wait); QVoix.stop(); wait = setTimeout(() => { if (card.isConnected) QVoix.say([D.$("h3", card).textContent, D.$("p", card).textContent], "Visite guidée"); }, 450); };
    const end = () => { clearTimeout(wait); QVoix.stop(); card.remove(); if (hl) hl.classList.remove("tour-hl"); try { localStorage.setItem("desk-tour:" + location.pathname.split("/").pop(), "1"); } catch (e) { /* stockage bloqué */ } };
    const show = () => {
      const [sel, t, d, tab] = T[i];
      if (tab) { const b = document.querySelector(`.tabs button[data-tab="${tab}"]`); if (b && !b.classList.contains("on")) b.click(); }
      if (hl) hl.classList.remove("tour-hl");
      const el = document.querySelector(sel); hl = el ? (el.closest(".pn") || el) : document.querySelector(".dk-h");
      hl.classList.add("tour-hl");
      card.innerHTML = `<small>Étape ${i + 1} sur ${T.length}</small><h3>${D.esc(t)}</h3><p>${D.esc(d)}</p><div class="tour-b">
        <button type="button" class="dk-btn" data-t="x">Quitter</button>${i ? `<button type="button" class="dk-btn" data-t="p">Précédent</button>` : ""}
        <button type="button" class="dk-btn pri" data-t="n">${i === T.length - 1 ? "Terminer" : "Suivant"}</button></div>`;
      card.querySelector(".tour-b").prepend(QVoix.toggle("dk-btn", "Voix de QUANTORA", speak));
      if (QVoix.wants()) speak();
      // La carte se place sous l'élément décrit (pas sous tout le panneau) pour ne pas le cacher
      const tg = el || hl, r = tg.getBoundingClientRect(), below = r.bottom + window.scrollY + 12;
      card.style.top = below + "px";
      tg.scrollIntoView({ behavior: "smooth", block: "center" });
      card.querySelector('[data-t="n"]').focus({ preventScroll: true });
    };
    card.addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (!b) return; const a = b.dataset.t; if (a === "x" || (a === "n" && i === T.length - 1)) return end(); i += a === "n" ? 1 : -1; show(); });
    show();
  };
  window.deskTour = D.tour;

  // ---------- Réglages gardés d'une visite à l'autre (stockage du navigateur, sur l'appareil) ----------
  const FILE = location.pathname.split("/").pop() || "desk";
  const SKEY = "desk-set:" + FILE, MKEY = "desk-mis:" + FILE;
  const store = { get: k => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* stockage plein ou bloqué */ } } };
  const fields = () => D.$$("input[id], select[id]").filter(e => !e.matches("[data-own], [data-nosave], [type=file], [type=button]"));
  D.snap = () => {
    const o = { v: {}, tab: (D.$(".tabs button.on") || {}).dataset ? D.$(".tabs button.on").dataset.tab : null };
    fields().forEach(e => { o.v[e.id] = e.type === "checkbox" ? e.checked : e.value; });
    if (window.DESK_STATE && window.DESK_STATE.save) o.x = window.DESK_STATE.save();
    store.set(SKEY, o);
  };
  function restore() {
    const o = store.get(SKEY); if (!o || !o.v) return false;
    fields().forEach(e => { if (!(e.id in o.v)) return; if (e.type === "checkbox") e.checked = !!o.v[e.id]; else if (e.tagName !== "SELECT" || [...e.options].some(x => x.value === o.v[e.id])) e.value = o.v[e.id]; });
    D.$$("label.f input[type=range]").forEach(r => r.dispatchEvent(new Event("input")));
    if (o.x && window.DESK_STATE && window.DESK_STATE.load) { try { window.DESK_STATE.load(o.x); } catch (e) { /* ancien format */ } }
    if (o.tab) { const b = D.$(`.tabs button[data-tab="${o.tab}"]`); if (b) { D.$$("button", b.parentNode).forEach(x => x.classList.toggle("on", x === b)); D.$$("[data-pane]").forEach(p => p.classList.toggle("hide", p.dataset.pane !== o.tab)); } }
    return true;
  }
  D.resetSettings = () => { try { localStorage.removeItem(SKEY); } catch (e) { /* rien */ } location.reload(); };

  // ---------- Missions notées (window.MISSIONS = [{ id, t, d, xp, ok: () => bool }]) ----------
  function missions() {
    const L = window.MISSIONS || []; if (!L.length) return () => {};
    const done = store.get(MKEY) || {};
    const box = document.createElement("section");
    box.className = "pn dk-mis"; box.setAttribute("aria-label", "Missions");
    const draw = () => {
      const n = L.filter(m => done[m.id]).length;
      box.innerHTML = `<div class="ph"><h2>Missions du desk</h2><span class="mis-n">${n}/${L.length}</span></div>
        <ol class="mis-l">${L.map(m => `<li class="${done[m.id] ? "ok" : ""}"><span class="mis-i">${done[m.id] ? "✓" : "○"}</span><div><b>${D.esc(m.t)}</b><small>${D.esc(m.d)}</small></div><em>+${m.xp} XP</em></li>`).join("")}</ol>`;
      D.$(".ph", box).appendChild(QVoix.button("dk-btn dk-v", "Écouter", () => D.$$(".mis-l li div", box).flatMap(x => [D.$("b", x).textContent, D.$("small", x).textContent]), "Missions du desk"));
    };
    draw();
    const h = D.$(".dk-h"); if (h && h.parentNode) h.parentNode.insertBefore(box, h.nextSibling);
    return () => {
      let changed = false;
      L.forEach(m => { if (done[m.id]) return; let ok = false; try { ok = !!m.ok(D.out); } catch (e) { ok = false; }
        if (!ok) return;
        done[m.id] = { at: Date.now(), xp: m.xp }; changed = true;
        const t = document.createElement("div"); t.className = "mis-toast"; t.setAttribute("role", "status");
        t.innerHTML = `<b>Mission réussie</b> ${D.esc(m.t)} <em>+${m.xp} XP</em>`; document.body.appendChild(t); setTimeout(() => t.remove(), 4200);
        if (QVoix.wants()) setTimeout(() => QVoix.say([D.$("b", t).textContent], "Missions du desk"), 450);
      });
      if (!changed) return;
      store.set(MKEY, done); draw();
      try { if (window.parent !== window) window.parent.postMessage({ type: "quantora-desk-mission", file: FILE }, location.origin); } catch (e) { /* page seule */ }
    };
  }

  // ---------- Aide, onglets, champs ----------
  D.boot = userChange => {
    const check = missions();
    let booted = false;
    const onChange = (ev, id) => { if (userChange) userChange(ev, id); if (booted) { D.snap(); check(); } };
    const had = restore();
    const pop = document.createElement("div"); pop.className = "pop"; pop.innerHTML = `<div role="dialog" aria-modal="true"><h3></h3><div class="pb"></div><button class="dk-btn pri" type="button" data-ok>Compris</button></div>`;
    document.body.appendChild(pop);
    const popText = () => [D.$("h3", pop).textContent, ...D.$$(".pb p", pop).map(x => x.textContent)];
    const listen = QVoix.button("dk-btn", "Écouter", popText, "Aide du desk"); listen.style.marginLeft = "8px"; D.$("[data-ok]", pop).after(listen);
    D.$$(".lesson").forEach(x => { const get = () => { const c = x.cloneNode(true); D.$$("button", c).forEach(b => b.remove()); return [c.textContent]; }; const b = QVoix.button("dk-btn", "Écouter", get, "À retenir"); b.style.cssText = "display:block;margin-top:10px"; x.appendChild(b); });
    const close = () => { if (pop.classList.contains("on")) QVoix.stop(); pop.classList.remove("on"); };
    pop.addEventListener("click", e => { if (e.target === pop || e.target.closest("[data-ok]")) close(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
    document.addEventListener("click", e => {
      const b = e.target.closest("[data-help]"); if (!b) return;
      const hlp = (window.HELP || {})[b.dataset.help]; if (!hlp) return;
      pop.querySelector("h3").textContent = hlp[0];
      pop.querySelector(".pb").innerHTML = hlp[1].split("\n").map(p => `<p>${p}</p>`).join("");
      pop.classList.add("on"); pop.querySelector(".dk-btn").focus();
      if (QVoix.wants()) setTimeout(() => { if (pop.classList.contains("on") && listen.getAttribute("aria-pressed") !== "true") QVoix.say(popText(), "Aide du desk", listen); }, 450);
    });
    D.$$(".tabs").forEach(t => t.addEventListener("click", e => {
      const b = e.target.closest("button[data-tab]"); if (!b) return;
      D.$$("button", t).forEach(x => x.classList.toggle("on", x === b));
      D.$$("[data-pane]").forEach(p => p.classList.toggle("hide", p.dataset.pane !== b.dataset.tab));
      window.dispatchEvent(new Event("resize")); onChange("tab", b.dataset.tab);
    }));
    D.$$("label.f input[type=range]:not([data-own])").forEach(r => { const out = r.closest("label").querySelector(".rv"); const upd = () => { if (out) out.textContent = (r.dataset.fmt === "pct" ? D.fmt(+r.value, +(r.dataset.d || 1)) + " %" : D.fmt(+r.value, +(r.dataset.d || 0))) + (r.dataset.unit || ""); }; r.addEventListener("input", upd); upd(); });
    let tm; document.addEventListener("input", e => { if (e.target.matches("input,select")) { clearTimeout(tm); tm = setTimeout(() => onChange("input", e.target.id), 60); } });
    document.addEventListener("change", e => { if (e.target.matches("select,input")) onChange("change", e.target.id); });
    onChange("boot");
    booted = true;
    if ((window.MISSIONS || []).length || had) {
      const h = document.querySelector(".dk-h");
      if (h && had) { const b = document.createElement("button"); b.type = "button"; b.className = "dk-btn"; b.textContent = "Réglages d'origine"; b.title = "Efface les réglages gardés de ce desk"; b.onclick = D.resetSettings; h.appendChild(b); }
    }
    if ((window.TOUR || []).length) {
      const h = document.querySelector(".dk-h");
      if (h) { const b = document.createElement("button"); b.type = "button"; b.className = "dk-btn"; b.textContent = "Visite guidée"; b.onclick = D.tour; h.appendChild(b); }
      let seen = false; try { seen = !!localStorage.getItem("desk-tour:" + location.pathname.split("/").pop()); } catch (e) { seen = true; }
      if (!seen) setTimeout(D.tour, 600);
    }
  };
})();
