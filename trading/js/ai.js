/* QUANTORA IA
   1. Modèle d'apprentissage (régression logistique) qui s'entraîne sur les VRAIES bougies du marché
      à chaque ouverture de l'app en ligne, et sur les trades des utilisateurs (pondérés par leur discipline).
      Cible : « un trade discipliné façon pro (stop 1,5 ATR, objectif 2R) aurait-il atteint son objectif ? »
   2. Copilote : analyse chaque ordre LIVE avant envoi, signale les risques et propose une version plus sûre.
      Surveille aussi les positions ouvertes. N'intervient jamais dans les missions, le swipe ni le quiz.
   3. Chat : glossaire + cours + base de connaissances + Wikipédia (apprentissage en ligne),
      et en option le « cerveau Claude » (API Anthropic, avec recherche web). */
window.M = window.M || {};

(function () {
  const I = M.Ind;
  const $ = (q, r = document) => r.querySelector(q);
  const $$ = (q, r = document) => Array.from(r.querySelectorAll(q));
  const esc = v => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clip = (v, a, b) => Math.max(a, Math.min(b, v));
  const sig = z => 1 / (1 + Math.exp(-z));
  const pct = v => (v * 100).toFixed(1).replace(".", ",") + " %";
  const NF = 8;
  // A priori « expert » : suivre la tendance aide, acheter un excès ou une volatilité extrême pénalise.
  const PRIOR = [0.15, 0.45, -0.15, 0.25, -0.1, -0.2, 0.1, Math.log(1 / 2)];
  const STOP_ATR = 1.5, RR = 2, HORIZON = 48;

  // Du plus précis au plus léger : si Google retire ou limite un modèle, on passe seul au suivant
  const GEMINI = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"];

  function st() {
    const s = M.state;
    if (!s.ai) s.ai = {};
    const a = s.ai;
    if (!a.w || a.w.length !== NF) a.w = PRIOR.slice();
    a.metrics = a.metrics || null;
    a.n = a.n || 0; a.userN = a.userN || 0;
    a.learned = a.learned || [];
    a.chat = a.chat || [];
    a.cfg = Object.assign({ guard: true, notify: true, strict: false, claudeKey: "", claudeModel: "claude-opus-5-5", geminiKey: "", geminiModel: "gemini-3.8-flash", qwenKey: "", qwenModel: "qwen-plus", deepseekKey: "", gigachatKey: "", provider: "" }, a.cfg || {});
    if (!GEMINI.includes(a.cfg.geminiModel)) a.cfg.geminiModel = GEMINI[0];   // modèle retiré par Google
    return a;
  }

  // ---------- Caractéristiques ----------
  function pre(bars) {
    const c = bars.map(b => b.c), v = bars.map(b => b.v || 0);
    const atr = I.atr(bars, 14);
    const atrPct = atr.map((a, i) => a ? a / c[i] : null).filter(x => x);
    const sorted = atrPct.slice().sort((a, b) => a - b);
    return {
      c, ema20: I.ema(c, 20), ema50: I.ema(c, 50), rsi: I.rsi(c, 14), atr,
      bb: I.bollinger(c, 20, 2), sd: I.stdev(c, 20), vs: I.sma(v, 20), v,
      medAtr: sorted[Math.floor(sorted.length / 2)] || 0.01
    };
  }
  function feat(P, bars, i, dir) {
    const c = P.c[i], a = P.atr[i];
    if (i < 60 || !a || P.ema50[i] == null || P.rsi[i] == null || !P.sd[i]) return null;
    return [
      dir * clip((c - P.ema20[i]) / a, -4, 4) / 4,
      dir * clip((P.ema20[i] - P.ema50[i]) / a, -4, 4) / 4,
      dir * (P.rsi[i] / 100 - 0.5) * 2,
      dir * clip((c - P.c[i - 10]) / (a * 3.16), -3, 3) / 3,
      dir * clip((c - P.bb.mid[i]) / (2 * P.sd[i]), -2, 2) / 2,
      clip((a / c) / P.medAtr - 1, -1, 2) / 2,
      P.vs[i] ? clip(P.v[i] / P.vs[i] - 1, -1, 3) / 3 : 0,
      1
    ];
  }
  // Étiquette « triple barrière » : objectif 2R touché avant le stop (1), stop d'abord (0), sinon ignoré.
  function label(bars, P, i, dir) {
    const e = P.c[i], a = P.atr[i];
    const stop = e - dir * STOP_ATR * a, tp = e + dir * STOP_ATR * a * RR;
    for (let j = i + 1; j < Math.min(bars.length, i + 1 + HORIZON); j++) {
      const b = bars[j];
      if (dir > 0 ? b.l <= stop : b.h >= stop) return 0;
      if (dir > 0 ? b.h >= tp : b.l <= tp) return 1;
    }
    return null;
  }
  // Probabilités bornées à [3 %, 97 %] : le modèle ne doit jamais se croire certain.
  const predict = (x, w = st().w) => clip(sig(x.reduce((s, xi, k) => s + xi * w[k], 0)), 0.03, 0.97);

  function sgd(w, data, { epochs = 4, lr = 0.05, l2 = 0.002 } = {}) {
    for (let ep = 0; ep < epochs; ep++) {
      for (let k = data.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [data[k], data[j]] = [data[j], data[k]]; }
      const a = lr / (1 + ep);
      for (const s of data) {
        const g = (predict(s.x, w) - s.y) * (s.wt || 1);
        for (let f = 0; f < NF; f++) w[f] -= a * (g * s.x[f] + l2 * (w[f] - PRIOR[f]));
      }
    }
    return w;
  }

  // ---------- Entraînement sur le marché réel ----------
  let training = null;
  async function train({ force, onProgress } = {}) {
    const a = st();
    if (training) return training;
    if (!force && a.at && Date.now() - a.at < 3 * 3600e3) return null;
    training = (async () => {
      const series = [];
      const jobs = [];
      M.Market.ASSETS.forEach(as => ["1h", "4h"].forEach(tf => jobs.push([as.sym, tf])));
      let done = 0;
      for (const [sym, tf] of jobs) {
        const r = await M.Market.klines(sym, tf, { limit: 1000 });
        done++;
        onProgress && onProgress(done / jobs.length, sym, tf, r.live);
        if (r.live && r.bars.length > 200) series.push(r.bars); // jamais de données simulées
      }
      if (!series.length) return { ok: false, why: "Marché injoignable : pas d'entraînement sur des données simulées." };
      const tr = [], va = [];
      series.forEach(bars => {
        const P = pre(bars);
        const cut = Math.floor(bars.length * 0.75);
        for (let i = 60; i < bars.length - 1; i++) {
          for (const dir of [1, -1]) {
            const x = feat(P, bars, i, dir); if (!x) continue;
            const y = label(bars, P, i, dir); if (y == null) continue;
            (i < cut ? tr : va).push({ x, y });
          }
        }
      });
      // Validation honnête : on entraîne sur le passé et on mesure sur la période la plus récente, jamais vue.
      const w = sgd(a.w.slice(), tr);
      const base = va.reduce((s, d) => s + d.y, 0) / (va.length || 1);
      let brier = 0, brier0 = 0, right = 0, picked = 0, pickedWin = 0;
      va.forEach(d => {
        const p = predict(d.x, w);
        brier += (p - d.y) ** 2; brier0 += (base - d.y) ** 2;
        if ((p >= 0.5) === (d.y === 1)) right++;
        if (p > base + 0.05) { picked++; pickedWin += d.y; }
      });
      const n = va.length || 1;
      const skill = 1 - brier / (brier0 || 1);
      const rAll = base * RR - (1 - base), rPick = picked ? (pickedWin / picked) * RR - (1 - pickedWin / picked) : null;
      // Le modèle n'est adopté que s'il ne fait pas pire que la simple moyenne sur les données récentes.
      if (skill > -0.002) a.w = sgd(w, va, { epochs: 2 });
      a.n += tr.length + va.length;
      a.at = Date.now();
      a.metrics = { base, skill, acc: right / n, nVal: va.length, nTrain: tr.length, rAll, rPick, picked, series: series.length, adopted: skill > -0.002 };
      M.save();
      return { ok: true, metrics: a.metrics };
    })();
    try { return await training; } finally { training = null; }
  }

  // ---------- Apprentissage sur les trades des utilisateurs ----------
  function snapshot(bars, dir) {
    if (!bars || bars.length < 80) return null;
    const P = pre(bars), i = bars.length - 1;
    const x = feat(P, bars, i, dir);
    return x ? { x, p: predict(x) } : null;
  }
  function learnFromTrade(t, snap) {
    if (!snap) return;
    const a = st();
    // Les trades disciplinés (stop posé, risque ≤ 2 %) comptent pleinement : c'est le comportement des traders qui durent.
    const risk = t.sl ? Math.abs(t.entry - t.sl) * t.qty / Math.max(t.equityBefore, 1) : 1;
    const wt = t.sl && risk <= 0.021 && t.lev <= 5 ? 1 : 0.25;
    sgd(a.w, [{ x: snap.x, y: t.pnl > 0 ? 1 : 0, wt }], { epochs: 1, lr: 0.03 });
    a.userN++;
    M.save();
  }

  // ---------- Copilote : revue d'un ordre live ----------
  function review(c, dir, ctx) {
    const a = st(), m = a.metrics;
    const bars = ctx.bars || [];
    const out = { issues: [], good: [], score: 100 };
    const add = (lvl, t) => { out.issues.push({ lvl, t }); out.score -= { high: 30, mid: 12, low: 5 }[lvl]; };
    const price = c.price, tr = ctx.trader;
    const P = bars.length > 80 ? pre(bars) : null, i = bars.length - 1;
    const atr = P && P.atr[i] ? P.atr[i] : price * 0.01;
    const eq = tr.equity(price);
    const slDist = c.slPrice ? Math.abs(price - c.slPrice) : null;
    const tpDist = c.tpPrice ? Math.abs(c.tpPrice - price) : null;
    const trend = P ? Math.sign(P.ema20[i] - P.ema50[i]) : 0;
    const xD = P && feat(P, bars, i, dir), xO = P && feat(P, bars, i, -dir);
    const pD = xD ? predict(xD) : null, pO = xO ? predict(xO) : null;
    const base = m ? m.base : 1 / 3, trusted = m && m.skill > 0.002;

    if (!c.slPrice) add("high", "Aucun stop-loss : une seule mauvaise nouvelle peut emporter toute ta mise.");
    if (c.liq && c.slPrice && (dir > 0 ? c.liq >= c.slPrice : c.liq <= c.slPrice)) add("high", "Ta liquidation arrive AVANT ton stop : le stop ne te protège pas.");
    if (c.riskPct > 0.05) add("high", `Tu risques ${pct(c.riskPct)} de ton compte sur un seul trade.`);
    else if (c.riskPct > 0.021) add("mid", `Risque de ${pct(c.riskPct)} du compte : au-dessus de la règle des 1-2 %.`);
    else if (c.slPrice) out.good.push(`Risque maîtrisé (${pct(c.riskPct)} du compte).`);
    if (c.L > 10) add("high", `Levier ×${c.L} : un mouvement de ${(100 / c.L).toFixed(1).replace(".", ",")} % suffit à te liquider.`);
    else if (c.L > 5) add("mid", `Levier ×${c.L} élevé pour ce type de trade.`);
    if (slDist && slDist < 0.8 * atr) add("mid", `Stop trop serré : ${((slDist / atr)).toFixed(1).replace(".", ",")} ATR seulement, il risque d'être touché par le bruit normal du marché.`);
    if (slDist && tpDist && tpDist / slDist < 1.5) add("mid", `Ratio gain/risque de 1:${(tpDist / slDist).toFixed(1).replace(".", ",")} : il faudrait gagner plus de ${Math.round(100 / (1 + tpDist / slDist))} % du temps pour être rentable.`);
    if (!c.tpPrice) add("low", "Pas d'objectif : décide AVANT d'entrer où tu prendras tes gains.");
    if (P && trend && trend !== dir && (P.c[i] - P.ema50[i]) * dir < 0) add("mid", `Tu vas ${dir > 0 ? "acheter" : "vendre"} contre la tendance (EMA 20 ${dir > 0 ? "sous" : "au-dessus de"} l'EMA 50, prix ${dir > 0 ? "sous" : "au-dessus de"} l'EMA 50).`);
    else if (P && trend === dir) out.good.push("Dans le sens de la tendance.");
    if (P && P.rsi[i] != null && (dir > 0 ? P.rsi[i] > 75 : P.rsi[i] < 25)) add("low", `RSI à ${P.rsi[i].toFixed(0)} : tu entres sur un excès, le risque de repli est élevé.`);
    if (P && atr / price > 2.2 * P.medAtr) add("mid", "Volatilité exceptionnelle en ce moment : les stops sautent plus facilement, réduis la taille.");
    if (trusted && pD != null) {
      if (pD < base - 0.04) add("mid", `Le modèle estime ce setup moins favorable que la moyenne (${pct(pD)} contre ${pct(base)} habituellement).`);
      else if (pD > base + 0.04) out.good.push(`Le modèle voit ce setup plus favorable que la moyenne (${pct(pD)} contre ${pct(base)}).`);
    }
    const log = tr.s.log, last = log[log.length - 1];
    if (last && last.pnl < 0 && Date.now() - (last.closeAt || 0) < 15 * 60e3 && c.m * c.L > last.margin * last.lev * 1.4)
      add("high", "Revenge trading détecté : tu augmentes ta taille juste après une perte.");
    const d0 = new Date(); d0.setHours(0, 0, 0, 0);
    const todayLosses = log.filter(t => (t.closeAt || 0) >= d0.getTime() && t.pnl < 0).length;
    if (todayLosses >= 3) add("mid", `${todayLosses} pertes aujourd'hui : la fatigue émotionnelle augmente le risque d'erreur.`);
    const mine = log.filter(t => t.sym === ctx.sym);
    if (mine.length >= 5) {
      const wr = mine.filter(t => t.pnl > 0).length / mine.length;
      if (wr < 0.35) add("low", `Historiquement, tu gagnes seulement ${Math.round(wr * 100)} % de tes trades sur ${M.Market.asset(ctx.sym).short}.`);
    }

    // Proposition plus favorable : même sens, stop hors du bruit, objectif 2R, risque 1 % (0,5 % si signaux rouges).
    let sd = slDist && slDist >= 1.2 * atr && slDist <= 3 * atr ? slDist : STOP_ATR * atr;
    const td = Math.max(RR * sd, tpDist && tpDist > RR * sd ? tpDist : 0);
    const severe = out.issues.some(x => x.lvl === "high") || todayLosses >= 3;
    const riskTarget = eq * (severe ? 0.005 : 0.01);
    let notional = riskTarget / (sd / price + 2 * M.FEE);
    let L = Math.max(1, Math.min(c.L, 3, Math.floor(price / (1.25 * sd))));
    let margin = notional / L;
    if (margin > tr.s.cash * 0.9) { margin = tr.s.cash * 0.9; notional = margin * L; }
    const prop = {
      dir, m: margin, L, slp: sd / price * 100, tpp: td / price * 100,
      slPrice: price - dir * sd, tpPrice: price + dir * td,
      riskUsd: notional * (sd / price + 2 * M.FEE), notional, liq: L > 1 ? price * (1 - dir / L) : null
    };
    prop.riskPct = prop.riskUsd / Math.max(eq, 1);
    // Probabilités : modèle si fiable, sinon approximation « marche aléatoire » (stop / (stop + objectif))
    const rw = (s, t) => s / (s + t);
    const edge = trusted && pD != null ? clip(pD / base, 0.6, 1.5) : 1;
    prop.p = trusted && pD != null ? pD : rw(sd, td);
    prop.ev = prop.p * prop.riskUsd * (td / sd) - (1 - prop.p) * prop.riskUsd;
    const user = { p: slDist && tpDist ? clip(rw(slDist, tpDist) * edge, 0.02, 0.98) : null };
    if (user.p != null) user.ev = user.p * c.notional * (tpDist / price) - (1 - user.p) * c.riskUsd;
    out.prop = prop; out.user = user; out.trusted = trusted; out.pOpp = pO; out.pDir = pD; out.base = base;
    out.wait = P && trend && trend !== dir && (!trusted || (pO != null && pO > (pD || 0) + 0.06));
    out.score = Math.max(0, out.score);
    out.block = out.issues.some(x => x.lvl === "high" || x.lvl === "mid") || (a.cfg.strict && out.issues.length > 0);
    return out;
  }

  /* Appelé par le ticket d'ordre LIVE uniquement. Retourne true si le copilote prend la main. */
  function advise(c, dir, ctx, actions) {
    const a = st();
    if (!a.cfg.guard) return false;
    const r = review(c, dir, ctx);
    if (!r.block) {
      M.toast(`Copilote : ordre validé (score ${r.score}/100)`, "win");
      return false;
    }
    const f = M.Market.fmtPrice, fm = v => M.fmt$(v);
    const row = (k, u, p, tip) => `<div class="cmp-r" ${tip ? `data-tip-text="${esc(tip)}"` : ""}><span>${k}</span><span class="mono">${u}</span><span class="mono up">${p}</span></div>`;
    const prop = r.prop, u = c;
    const noEdge = r.wait || prop.ev <= 0;
    const md = M.modal(`
      <div class="ai-review">
        <p class="eyebrow">${M.icon("shield")} <span>Alerte du copilote</span></p>
        <h2>Ce trade peut te coûter cher</h2>
        <div class="ai-score"><div class="ring" style="--p:${r.score}"><b>${r.score}</b></div>
          <div class="cl bad">${r.issues.map(x => `<p>${x.lvl === "high" ? "🔴" : x.lvl === "mid" ? "🟠" : "🟡"} ${esc(x.t)}</p>`).join("")}</div></div>
        ${r.good.length ? `<div class="cl good">${r.good.map(x => `<p>✅ ${esc(x)}</p>`).join("")}</div>` : ""}
        ${r.wait ? `<p class="cl tips">⏸ <b>Option la plus sûre : attendre.</b> Le marché va dans l'autre sens ; laisse la tendance se retourner (EMA 20 qui recroise l'EMA 50) avant d'entrer. Si tu tiens à entrer, voici la version la moins risquée :</p>` : ""}
        <div class="cmp ai-cmp">
          <div class="cmp-r head"><span></span><span>Ton ordre</span><span>Proposition IA</span></div>
          ${row("Sens", dir > 0 ? "Long" : "Short", dir > 0 ? "Long" : "Short")}
          ${row("Mise", fm(u.m), fm(prop.m))}
          ${row("Levier", "×" + u.L, "×" + prop.L)}
          ${row("Stop", u.slPrice ? f(u.slPrice) : "aucun", f(prop.slPrice), "Proposition : 1,5 ATR, en dehors du bruit normal du marché.")}
          ${row("Objectif", u.tpPrice ? f(u.tpPrice) : "aucun", f(prop.tpPrice), "Proposition : au moins 2 fois la distance du stop.")}
          ${row("Risque max", fm(u.riskUsd) + " · " + pct(u.riskPct), fm(prop.riskUsd) + " · " + pct(prop.riskPct), "Ce que tu perds si le stop est touché (frais inclus).")}
          ${row("Liquidation", u.liq ? f(u.liq) : "–", prop.liq ? f(prop.liq) : "–")}
          ${row("Chance d'atteindre l'objectif", r.user.p != null ? pct(r.user.p) : "?", pct(prop.p), r.trusted ? "Estimée par le modèle entraîné sur l'historique réel du marché." : "Estimation statistique (modèle pas encore assez fiable sur ce marché).")}
          ${row("Espérance du trade", r.user.ev != null ? fm(r.user.ev) : "?", fm(prop.ev), "Gain moyen attendu si on répétait ce trade un grand nombre de fois. Ce n'est PAS une garantie.")}
        </div>
        <p class="muted small">L'IA réduit tes chances de grosses pertes ; elle ne peut pas les supprimer. Aucune proposition n'est une garantie de gain.</p>
        ${noEdge ? `<p class="cl tips">🧭 <b>Conseil de l'IA : ne pas trader maintenant.</b> Même avec un risque réduit, l'espérance estimée de ce trade est négative. La proposition ci-dessus limite juste les dégâts si tu tiens absolument à entrer.</p>` : ""}
        <div class="cta">
          ${noEdge ? `<button class="btn primary" id="ai-wait">${M.icon("shield")} Attendre (recommandé)</button>` : ""}
          <button class="btn ${noEdge ? "ghost" : "primary"}" id="ai-apply">${noEdge ? "Version à risque réduit" : M.icon("shield") + " Appliquer la proposition"}</button>
          <button class="btn ghost" id="ai-keep">Garder mon ordre</button>
          <button class="btn ghost" data-close>Annuler</button>
        </div>
      </div>`, { wide: true });
    $("#ai-apply", md.el).onclick = () => { md.close(); M.unlock("ai_saved"); actions.apply(prop); };
    const w = $("#ai-wait", md.el);
    if (w) w.onclick = () => { md.close(); M.unlock("ai_saved"); M.toast("Sage décision : pas de trade vaut mieux qu'un mauvais trade 🧘", "win"); };
    $("#ai-keep", md.el).onclick = () => { md.close(); actions.keep(); };
    M.sfx("ko");
    return true;
  }

  // ---------- Surveillance des positions live ----------
  const sent = {};
  function monitor(trader, price, bars, actions) {
    const a = st(), p = trader.pos;
    if (!a.cfg.guard || !p || !price) return;
    const key = p.at + ":";
    const once = (k, fn) => { if (sent[key + k]) return; sent[key + k] = 1; fn(); };
    const R = p.sl ? Math.abs(p.entry - p.sl) : null;
    const gain = p.dir * (price - p.entry);
    if (R && gain >= R && p.sl !== p.entry && (p.dir > 0 ? p.sl < p.entry : p.sl > p.entry))
      once("be", () => notify("Ton trade a gagné 1R", "Sécurise-le : remonte ton stop au prix d'entrée. Le trade ne pourra plus devenir perdant (hors gap).", [{ t: "Stop au point mort", f: actions.breakeven }]));
    if (R && gain < 0 && -gain >= 0.7 * R)
      once("sl", () => notify("Ton stop approche", "Le prix est à 70 % du chemin vers ton stop. Laisse le plan travailler : ne déplace pas ton stop plus loin.", []));
    if (p.liq && Math.abs(price - p.liq) / price < 0.02)
      once("liq", () => notify("⚠️ Liquidation proche", "Tu es à moins de 2 % de ta liquidation. Réduis le risque maintenant.", [{ t: "Clôturer", f: actions.close }]));
    if (bars && bars.length > 60) {
      const P = pre(bars), i = bars.length - 1;
      if (Math.sign(P.ema20[i] - P.ema50[i]) === -p.dir && Math.sign(P.ema20[i - 1] - P.ema50[i - 1]) !== -p.dir)
        once("flip", () => notify("La tendance se retourne", `L'EMA 20 vient de croiser l'EMA 50 contre ta position ${p.dir > 0 ? "longue" : "courte"}. Envisage de resserrer ton stop ou de sécuriser une partie.`, []));
    }
  }

  function notify(title, body, acts) {
    const box = $("#ai-notes") || (() => { const d = document.createElement("div"); d.id = "ai-notes"; document.body.appendChild(d); return d; })();
    const n = document.createElement("div");
    n.className = "ai-note glass";
    n.innerHTML = `<div class="an-h">${M.icon("bot")}<b>${esc(title)}</b><button class="an-x" aria-label="Fermer">${M.icon("x")}</button></div><p>${esc(body)}</p>
      <div class="an-a">${acts.map((x, k) => `<button class="btn primary sm" data-k="${k}">${esc(x.t)}</button>`).join("")}</div>`;
    box.appendChild(n);
    $(".an-x", n).onclick = () => n.remove();
    $$("[data-k]", n).forEach(b => b.onclick = () => { acts[+b.dataset.k].f(); n.remove(); });
    setTimeout(() => n.remove(), 20000);
    M.sfx("tap");
    try {
      if (st().cfg.notify && document.hidden && "Notification" in window && Notification.permission === "granted")
        new Notification("QUANTORA IA · " + title, { body });
    } catch (e) { /* notifications indisponibles */ }
  }

  // ---------- Chat : recherche dans les connaissances ----------
  const STOP = new Set("le la les un une des de du d l et ou a au aux en dans sur pour par avec sans ce cet cette ces que qui quoi quel quelle quels quelles est sont etre c qu je tu il elle on nous vous ils elles me te se mon ma mes ton ta tes son sa ses comment pourquoi quand combien explique expliquer moi definition definir veut dire signifie cest stp svp peux tu dit dis parle parler sais savoir y a t ne pas plus moins tres".split(" "));
  const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const toks = s => norm(s).split(/[^a-z0-9]+/).filter(w => w.length > 1 && !STOP.has(w)).map(w => w.length > 4 ? w.replace(/(s|x)$/, "") : w);
  let index = null;
  function buildIndex() {
    const docs = [];
    Object.entries(M.GLOSSARY).forEach(([k, g]) => docs.push({ t: g.t, d: "Glossaire", text: g.d, key: k + " " + g.t, src: "#/glossary" }));
    M.COURSES.forEach(c => c.lessons.forEach((l, i) => docs.push({
      t: l.h, d: "Cours · " + c.title, text: l.body.replace(/\[\[([^\]|]+)\|?([^\]]*)\]\]/g, (_, k, lab) => lab || (M.GLOSSARY[k] ? M.GLOSSARY[k].t : k)).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
      key: c.title + " " + l.h, src: `#/course/${c.id}/${i}`
    })));
    M.KB.forEach(e => docs.push({ t: e.t, d: e.d, text: e.a, key: e.k + " " + e.t }));
    st().learned.forEach(e => docs.push({ t: e.t, d: "Appris en ligne", text: e.a, key: e.t, src: e.url, ext: true }));
    // Communiqués officiels récents (section Actus)
    ((M.News && M.News.items) || []).slice(0, 120).forEach(n => docs.push({ t: n.title, d: "Actualité · " + n.source, text: (n.summary || n.title) + ` (${new Date(n.date).toLocaleDateString(M.loc())})`, key: n.source + " " + n.title, src: n.url, ext: true }));
    docs.forEach(d => { d.tk = toks(d.key + " " + d.key + " " + d.t + " " + d.text); d.len = d.tk.length; });
    const df = {};
    docs.forEach(d => new Set(d.tk).forEach(w => df[w] = (df[w] || 0) + 1));
    const avg = docs.reduce((s, d) => s + d.len, 0) / docs.length;
    index = { docs, df, avg, N: docs.length };
  }
  function search(q, k = 3) {
    if (!index) buildIndex();
    const qt = [...new Set(toks(q))];
    if (!qt.length) return [];
    const { docs, df, avg, N } = index;
    return docs.map(d => {
      let s = 0;
      const tt = d.tt || (d.tt = [...new Set(toks(d.t))]);
      const inTitle = tt.filter(w => qt.includes(w)).length;
      if (inTitle && tt.length) s += 1.5 * inTitle / tt.length * (inTitle / qt.length);
      qt.forEach(w => {
        const f = d.tk.filter(x => x === w).length;
        if (!f) return;
        const idf = Math.log(1 + (N - df[w] + 0.5) / (df[w] + 0.5));
        s += idf * f * 2.4 / (f + 1.4 * (0.3 + 0.7 * d.len / avg));
        if (norm(d.t).includes(w)) s += idf * 0.8;
      });
      return { d, s: s / Math.sqrt(qt.length) };
    }).filter(r => r.s > 0).sort((a, b) => b.s - a.s).slice(0, k);
  }

  const ASSET_RX = [
    [/\b(btc|bitcoin)\b/, "BTCUSDT"], [/\b(eth|ethereum|ether)\b/, "ETHUSDT"], [/\b(sol|solana)\b/, "SOLUSDT"], [/\bbnb\b/, "BNBUSDT"],
    [/\b(xrp|ripple)\b/, "XRPUSDT"], [/\b(doge|dogecoin)\b/, "DOGEUSDT"], [/\b(or|gold|paxg)\b/, "PAXGUSDT"], [/\b(euro|eur|eurusd)\b/, "EURUSDT"]
  ];
  const assetOf = q => { const n = norm(q); const f = ASSET_RX.find(([rx]) => rx.test(n)); return f ? f[1] : null; };

  async function analysis(sym) {
    const as = M.Market.asset(sym);
    const [h1, h4] = await Promise.all([M.Market.klines(sym, "1h", { limit: 300 }), M.Market.klines(sym, "4h", { limit: 300 })]);
    const a = st(), m = a.metrics, trusted = m && m.skill > 0.002;
    const line = (r, tf) => {
      const b = r.bars, P = pre(b), i = b.length - 1, c = P.c[i];
      const trend = P.ema20[i] > P.ema50[i] ? "haussière" : "baissière";
      const d = I.donchian(b, 20);
      const pl = predict(feat(P, b, i, 1)), ps = predict(feat(P, b, i, -1));
      return { tf, c, trend, up: P.ema20[i] > P.ema50[i], rsi: P.rsi[i], atr: P.atr[i], hi: d.hi[i], lo: d.lo[i], pl, ps };
    };
    const A = line(h1, "1h"), B = line(h4, "4h");
    const f = M.Market.fmtPrice;
    const live = h1.live && h4.live;
    let verdict, setup = "";
    const eq = new M.Trader(M.state.wallet).equity(A.c);
    if (M.aiRu && M.state.settings.lang === "ru") {
      const dir = A.up !== B.up ? 0 : A.up ? 1 : -1, ok = !trusted || (dir > 0 ? A.pl : A.ps) >= (m ? m.base : 0), sd = STOP_ATR * A.atr;
      return M.aiRu.analysis({ as, A, B, live, f, trusted, m, dir, ok, money: M.fmt$, s: dir && ok ? { c: A.c, stop: A.c - dir * sd, tp: A.c + dir * sd * RR, risk: eq * .01, qty: eq * .01 / sd } : null });
    }
    const mk = dir => {
      const sd = STOP_ATR * A.atr, stop = A.c - dir * sd, tp = A.c + dir * sd * RR;
      const qty = eq * 0.01 / sd;
      return `<b>Setup éducatif ${dir > 0 ? "LONG" : "SHORT"}</b> : entrée ~${f(A.c)}, stop ${f(stop)} (1,5 ATR), objectif ${f(tp)} (2R). Pour risquer 1 % de ton compte (${M.fmt$(eq * 0.01)}) : environ ${qty.toLocaleString("fr-FR", { maximumFractionDigits: 4 })} ${as.short}.`;
    };
    if (A.up === B.up) {
      const dir = A.up ? 1 : -1;
      const p = dir > 0 ? A.pl : A.ps;
      const ok = !trusted || p >= m.base;
      verdict = `Les tendances 1h et 4h sont alignées (${A.trend}). ${ok ? "Le contexte favorise plutôt les trades dans ce sens." : "Mais le modèle ne voit pas d'avantage statistique en ce moment : patience."}`;
      if (ok) setup = mk(dir);
    } else verdict = "Les tendances 1h et 4h se contredisent : pas de setup clair. L'option la plus sûre est d'attendre que les deux s'alignent.";
    const rsiTxt = r => r > 70 ? "suracheté" : r < 30 ? "survendu" : "neutre";
    return `<b>${as.name} (${as.short}/USDT)</b>${live ? "" : " · <i>données simulées (marché injoignable)</i>"}<br>
      Prix : <b>${f(A.c)}</b><br>
      • 1h : tendance ${A.trend}, RSI ${A.rsi.toFixed(0)} (${rsiTxt(A.rsi)}), zone ${f(A.lo)} – ${f(A.hi)}<br>
      • 4h : tendance ${B.trend}, RSI ${B.rsi.toFixed(0)} (${rsiTxt(B.rsi)}), zone ${f(B.lo)} – ${f(B.hi)}<br>
      ${trusted ? `• Modèle (1h) : objectif 2R atteint avant le stop dans ~${pct(A.pl)} des cas pour un long, ~${pct(A.ps)} pour un short (moyenne ${pct(m.base)}).<br>` : "• Modèle : pas encore assez fiable sur les données récentes, je m'appuie sur les règles de tendance et de risque.<br>"}
      <br>${verdict}${setup ? "<br><br>" + setup : ""}
      <br><br><small class="muted">Analyse éducative, pas un conseil en investissement. Aucun setup n'est garanti : le stop est obligatoire.</small>`;
  }

  async function wiki(q) {
    const lang = ["en", "zh", "ru"].includes(M.state.settings.lang) ? M.state.settings.lang : "fr";
    const clean = q.replace(/[?!.]/g, " ").replace(/^\s*(что такое|что значит|объясни(,? что такое)?|расскажи (про|о|об)|кто такой|кто такая)\s+/i, " ").replace(/\b(c'est quoi|qu'est-ce que|qu'est ce que|explique(-moi)?|definition de|définition de|parle(-moi)? de|que veut dire|c est quoi)\b/gi, " ").trim();
    const s = await fetch(`https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(clean)}&format=json&origin=*&srlimit=1`).then(r => r.json());
    const hit = s && s.query && s.query.search && s.query.search[0];
    if (!hit) return null;
    const sum = await fetch(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(hit.title)}`).then(r => r.json());
    if (!sum || !sum.extract) return null;
    const e = { t: sum.title, a: sum.extract.slice(0, 1200), url: (sum.content_urls && sum.content_urls.desktop && sum.content_urls.desktop.page) || `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(hit.title)}`, at: Date.now() };
    const a = st();
    if (!a.learned.some(x => x.t === e.t)) { a.learned.unshift(e); a.learned = a.learned.slice(0, 150); M.save(); index = null; }
    return e;
  }

  function stats() {
    const log = M.state.wallet.log;
    if (!log.length) return "Tu n'as encore aucun trade live clôturé. Lance-toi dans <b>Live</b> avec une petite taille : je t'analyserai ensuite.";
    const wins = log.filter(t => t.pnl > 0), pnl = log.reduce((s, t) => s + t.pnl, 0);
    const noSl = log.filter(t => !t.sl).length;
    const bySym = {};
    log.forEach(t => { const b = bySym[t.sym] = bySym[t.sym] || { n: 0, w: 0, p: 0 }; b.n++; b.p += t.pnl; if (t.pnl > 0) b.w++; });
    const worst = Object.entries(bySym).sort((a, b) => a[1].p - b[1].p)[0];
    const c = M.coach(log.slice(-20));
    return `<b>Ton bilan</b> : ${log.length} trades, ${Math.round(wins.length / log.length * 100)} % gagnants, PnL réalisé ${M.fmt$(pnl)}.<br>
      ${noSl ? `• ${noSl} trade(s) sans stop-loss.<br>` : "• Stop-loss sur tous tes trades 👏<br>"}
      ${worst && worst[1].p < 0 ? `• Ton actif le plus coûteux : ${M.Market.asset(worst[0]).short} (${M.fmt$(worst[1].p)}).<br>` : ""}
      • Score de discipline du coach (20 derniers) : <b>${c.score != null ? c.score + "/100" : "–"}</b>.<br>
      ${c.tips.slice(0, 2).map(t => "👉 " + esc(t)).join("<br>")}`;
  }

  // ---------- Cerveau Claude (optionnel, clé API de l'utilisateur) ----------
  // Appel direct de l'API Messages : aucun code tiers chargé à la volée, la clé ne part que vers api.anthropic.com
  async function callClaude(key, body, beta) {
    const headers = { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" };
    const payload = Object.assign({}, body);
    if (beta && payload.betas) { headers["anthropic-beta"] = payload.betas.join(","); }
    delete payload.betas;
    const r = await fetch("https://api.anthropic.com/v1/messages" + (beta ? "?beta=true" : ""), { method: "POST", headers, body: JSON.stringify(payload) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw apiError("Claude", r.status, (d.error && d.error.message) || "");
    return d;
  }
  // ---------- Cerveaux Gemini et Qwen (clé personnelle, gratuits à essayer) ----------
  // Gemini (Google AI Studio) et Qwen (Alibaba Cloud Model Studio) : accessibles à tous, Gratuit comme Pro.
  // Claude (recherche web comprise) est réservé au Pro. Les clés restent sur l'appareil, jamais dans le cloud.
  const BRAINS = {
    gemini: { name: "Gemini", pro: false, key: c => c.geminiKey },
    qwen: { name: "Qwen", pro: false, key: c => c.qwenKey },
    claude: { name: "Claude", pro: true, key: c => c.claudeKey }
  };
  // Édition Russie : deux IA utilisables depuis la Russie, en plus des autres
  if (M.RU) { BRAINS.gigachat = { name: "GigaChat", pro: false, key: c => c.gigachatKey }; BRAINS.deepseek = { name: "DeepSeek", pro: false, key: c => c.deepseekKey }; }
  const ORDER = M.RU ? ["gigachat", "deepseek", "gemini", "qwen", "claude"] : ["gemini", "qwen", "claude"];
  const gated = () => !!(M.Access && M.Access.on && M.Access.on() && !M.Access.pro());
  // Fournisseur utilisé : le choix de la personne s'il est utilisable, sinon le premier qui a une clé (Gemini, Qwen, Claude)
  function brainOf(a) {
    const usable = id => BRAINS[id] && BRAINS[id].key(a.cfg) && !(BRAINS[id].pro && gated());
    if (a.cfg.provider && usable(a.cfg.provider)) return a.cfg.provider;
    return ORDER.find(usable) || null;
  }
  const chatSystem = context => `${M.RU ? RULES_RU : RULES}\n\nDonnées de l'app (${new Date().toLocaleString(M.loc())}) :\n${context || "(aucune)"}`;
  const chatHistory = () => {
    const h = st().chat.slice(-10, -1).filter(x => x.plain || x.text).map(x => ({ role: x.role === "user" ? "user" : "assistant", content: (x.plain || x.text.replace(/<[^>]+>/g, " ")).slice(0, 3000) })).filter(x => x.content.trim());
    while (h.length && h[0].role !== "user") h.shift();
    return h;
  };
  const timeout = ms => { const k = new AbortController(); setTimeout(() => k.abort(), ms); return k.signal; };
  // Message clair selon la cause, avec quoi faire
  function apiError(name, status, msg) {
    const m = /location|region|country|territor/i.test(msg) ? name + " n'est pas disponible dans le pays où tu te trouves. Choisis une autre IA."
      : status === 401 || status === 403 || /api.?key|authenticat|permission|invalid.*key/i.test(msg) ? "Clé refusée par " + name + ". Vérifie que tu l'as copiée en entier."
      : status === 402 || /arrear|billing|credit|balance|quota.*free/i.test(msg) ? "Le crédit de ton compte " + name + " est épuisé."
      : status === 429 ? "Limite de questions atteinte chez " + name + ". Réessaie dans quelques minutes."
      : status >= 500 ? name + " est surchargé. Réessaie dans un instant."
      : name + " a refusé la demande (" + status + ").";
    const e = new Error(m); e.clear = true; return e;
  }
  const whyFail = e => e.clear ? e.message : e.name === "AbortError" ? "La réponse a mis trop de temps. Réessaie." : /fetch|network|load failed/i.test(e.message) ? "Connexion impossible. Vérifie ton réseau." : e.message;
  const ASK = { gemini: (q, c) => askGemini(q, c), qwen: (q, c) => askQwen(q, c), claude: (q, c) => claude(q, c),
    deepseek: (q, c) => askDeepseek(q, c), gigachat: (q, c) => askGigachat(q, c) };

  // ---------- Connexion guidée d'une IA ----------
  const SETUP = {
    gemini: { ph: "AIza…", field: "geminiKey", url: "https://aistudio.google.com/apikey", note: "Gratuit, sans carte bancaire. Ouvert au Mali et en Afrique de l'Ouest, pas en Russie.",
      steps: ["Ouvre Google AI Studio et connecte-toi avec ton compte Google.", "Touche « Créer une clé API », puis copie la clé.", "Reviens ici et colle-la."] },
    qwen: { ph: "sk-…", field: "qwenKey", url: "https://modelstudio.console.alibabacloud.com/?tab=api#/api-key", note: "IA d'Alibaba Cloud. À choisir si Gemini n'est pas ouvert dans ton pays.",
      steps: ["Ouvre Alibaba Cloud Model Studio, région Singapour, et crée ton compte.", "Dans « API Key », crée une clé, puis copie-la.", "Reviens ici et colle-la."] },
    claude: { ph: "sk-ant-…", field: "claudeKey", url: "https://console.anthropic.com/settings/keys", note: "Cherche aussi sur le web. Payant à l'usage, réservé au Pro.",
      steps: ["Ouvre la console Anthropic et ajoute un peu de crédit.", "Crée une clé API, puis copie-la.", "Reviens ici et colle-la."] }
  };
  if (M.RU) Object.assign(SETUP, {
    gigachat: { ph: "Authorization Key", field: "gigachatKey", url: "https://developers.sber.ru/studio", note: "ИИ Сбера, работает в России без VPN. Для физических лиц есть бесплатный лимит на 12 месяцев (личное использование). Ключ проходит через защищённый шлюз QUANTORA прямо в Сбер и нигде не сохраняется.",
      steps: ["Открой GigaChat Studio и войди по Сбер ID.", "Создай проект «GigaChat API», нажми «Получить ключ» и скопируй Authorization Key (его показывают один раз).", "Вернись сюда и вставь ключ."] },
    deepseek: { ph: "sk-…", field: "deepseekKey", url: "https://platform.deepseek.com/api_keys", note: "Китайский ИИ, открывается в России без VPN. API платный (недорогой), российские карты для пополнения обычно не принимаются.",
      steps: ["Открой DeepSeek Platform и создай аккаунт.", "Пополни баланс, затем в разделе «API keys» создай ключ и скопируй его.", "Вернись сюда и вставь ключ."] }
  });
  function connect(after) {
    const cf = () => st().cfg;   // st() recrée l'objet des réglages : toujours le relire
    let id = brainOf(st()) || ORDER[0];
    const m = M.modal(`<div class="ai-con"><h2>Connecter une IA</h2><p class="muted">Avec ta propre clé, QUANTORA IA répond à tout, dans ta langue. La clé reste sur cet appareil : elle n'est jamais envoyée à QUANTORA.</p>
      <div class="tabs ac-tabs">${ORDER.map(k => `<button type="button" data-p="${k}" translate="no">${BRAINS[k].name}</button>`).join("")}</div><div class="ac-body"></div></div>`, { onClose: () => after && after() });
    const q = x => m.el.querySelector(x);
    const draw = () => {
      const p = SETUP[id], on = !!cf()[p.field], locked = BRAINS[id].pro && gated();
      m.el.querySelectorAll("[data-p]").forEach(b => b.classList.toggle("on", b.dataset.p === id));
      q(".ac-body").innerHTML = `<p>${p.note}</p>${locked ? `<div class="cta"><a class="btn primary" href="#/abonnement" data-close>Voir le Pro</a></div>` : `
        <ol>${p.steps.map((x, k) => `<li>${x}${k === 0 ? `<br><a class="btn ghost sm" href="${p.url}" target="_blank" rel="noopener">Ouvrir la page des clés</a>` : ""}</li>`).join("")}</ol>
        <label class="small"><span>Ta clé</span><input type="password" id="ac-key" autocomplete="off" spellcheck="false" placeholder="${p.ph}" value="${esc(cf()[p.field])}"></label>
        <p class="ac-msg" role="status"></p>
        <div class="cta"><button class="btn primary" id="ac-ok">Tester et connecter</button>${on ? `<button class="btn ghost" id="ac-off">Déconnecter</button>` : ""}</div>`}`;
      if (locked) return;
      const msg = (t, ok) => { const e = q(".ac-msg"); e.textContent = t; e.className = "ac-msg " + (ok ? "up" : "dn"); };
      q("#ac-ok").onclick = async () => {
        const key = q("#ac-key").value.replace(/\s+/g, ""), old = cf()[p.field], b = q("#ac-ok");
        if (key.length < 10) return msg("Colle d'abord ta clé.");
        b.disabled = true; msg("Test en cours…", true); cf()[p.field] = key;
        try {
          await ASK[id]("Réponds seulement : ok", "");
          cf().provider = id; M.save(true); m.close(); M.toast("IA connectée ✓", "win");
        } catch (e) { cf()[p.field] = old; msg(whyFail(e)); b.disabled = false; }
      };
      const off = q("#ac-off"); if (off) off.onclick = () => { cf()[p.field] = ""; if (cf().provider === id) cf().provider = ""; M.save(true); draw(); };
    };
    m.el.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { id = b.dataset.p; draw(); });
    draw();
  }

  async function askGemini(question, context) {
    const c = st().cfg;
    const contents = chatHistory().map(x => ({ role: x.role === "user" ? "user" : "model", parts: [{ text: x.content }] })).concat([{ role: "user", parts: [{ text: question }] }]);
    const models = [c.geminiModel].concat(GEMINI.filter(m => m !== c.geminiModel));
    let d = {}, err = null;
    for (const m of models) {
      const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(m) + ":generateContent", {
        method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": c.geminiKey }, signal: timeout(60000),
        body: JSON.stringify({ systemInstruction: { parts: [{ text: chatSystem(context) }] }, contents, generationConfig: { maxOutputTokens: 8192 } })
      });
      d = await r.json().catch(() => ({}));
      if (r.ok) { err = null; break; }
      err = apiError("Gemini", r.status, (d.error && d.error.message) || "");
      if (![404, 429, 500, 503].includes(r.status)) break;   // clé, pays… : changer de modèle ne servirait à rien
    }
    if (err) throw err;
    const cand = (d.candidates || [])[0];
    const text = ((cand && cand.content && cand.content.parts) || []).map(p => p.text || "").join("").trim();
    return text || "Je n'ai pas de réponse fiable à cette question.";
  }
  async function askQwen(question, context) {
    const c = st().cfg;
    const messages = [{ role: "system", content: chatSystem(context) }].concat(chatHistory(), [{ role: "user", content: question }]);
    const r = await fetch("https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions", {
      method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + c.qwenKey }, signal: timeout(60000),
      body: JSON.stringify({ model: c.qwenModel || "qwen-plus", messages, max_tokens: 2000 })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw apiError("Qwen", r.status, (d.error && d.error.message) || "");
    const m = d.choices && d.choices[0] && d.choices[0].message;
    return ((m && m.content) || "").trim() || "Je n'ai pas de réponse fiable à cette question.";
  }

  // DeepSeek : appel direct du navigateur, même format que Qwen
  async function askDeepseek(question, context) {
    const messages = [{ role: "system", content: chatSystem(context) }].concat(chatHistory(), [{ role: "user", content: question }]);
    const r = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + st().cfg.deepseekKey }, signal: timeout(90000),
      body: JSON.stringify({ model: "deepseek-flash", thinking: { type: "disabled" }, messages, max_tokens: 2000 })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw apiError("DeepSeek", r.status, (d.error && d.error.message) || "");
    const m = d.choices && d.choices[0] && d.choices[0].message;
    return ((m && m.content) || "").trim() || "Je n'ai pas de réponse fiable à cette question.";
  }
  // GigaChat (Sber) n'accepte pas les appels du navigateur : simple passage par une fonction qui n'enregistre rien
  async function askGigachat(question, context) {
    const messages = [{ role: "system", content: chatSystem(context) }].concat(chatHistory(), [{ role: "user", content: question }]);
    const r = await fetch("https://eqrdgqczhjexcfnzkeae.supabase.co/functions/v1/gigachat", {
      method: "POST", headers: { "content-type": "application/json" }, signal: timeout(90000), body: JSON.stringify({ key: st().cfg.gigachatKey, messages })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw apiError("GigaChat", r.status, "");
    return (d.text || "").trim() || "Je n'ai pas de réponse fiable à cette question.";
  }

  async function claude(question, context) {
    const a = st();
    const key = a.cfg.claudeKey;
    const model = a.cfg.claudeModel || "claude-opus-5-5";
    const isHaiku = /haiku/.test(model);
    const history = a.chat.slice(-10).filter(x => x.text).map(x => ({ role: x.role, content: x.plain || x.text.replace(/<[^>]+>/g, " ") }));
    while (history.length && history[0].role !== "user") history.shift();
    const messages = history.concat([{ role: "user", content: question }]);
    const system = `Tu es QUANTORA IA, l'assistant de l'application éducative de trading QUANTORA, conçue pour les jeunes (${M.RU ? "édition Russie : Bourse de Moscou, rouble, Banque de Russie, ИИС-3" : "notamment en Afrique de l'Ouest"}).
Tu réponds aux questions d'économie, finance, trading, politique, droit (${M.RU ? "dont droit financier russe" : "dont OHADA, UEMOA"}), écologie, géopolitique, psychologie, commerce et théorie économique.
Règles : réponds dans la langue de l'utilisateur, de façon claire et concise. Sois exact : si tu n'es pas sûr, dis-le, et utilise la recherche web pour les faits récents en citant tes sources.
Tu ne donnes pas d'instruction d'investissement personnalisée avec de l'argent réel : tu expliques, tu analyses de façon éducative, et tu rappelles le risque et l'importance du stop-loss.
Contexte de l'application (données réelles ou simulées si indiqué) :
${context}`;
    let res, guard = 0;
    const body = {
      model, max_tokens: 4000, system, messages, output_config: { effort: "medium" },
      tools: [isHaiku ? { type: "web_search_20250305", name: "web_search", max_uses: 3 } : { type: "web_search_20260209", name: "web_search", max_uses: 3 }]
    };
    // Repli automatique côté serveur si un modèle refuse (non disponible sur Haiku)
    if (!isHaiku) { body.betas = ["server-side-fallback-2026-07-01"]; body.fallbacks = "default"; }
    do {
      res = await callClaude(key, body, !isHaiku);
      if (res.stop_reason === "pause_turn") body.messages = body.messages.concat([{ role: "assistant", content: res.content }]);
    } while (res.stop_reason === "pause_turn" && ++guard < 3);
    if (res.stop_reason === "refusal") return "Je ne peux pas répondre à cette demande.";
    const text = res.content.filter(b => b.type === "text").map(b => b.text).join("").trim();
    return text || "Je n'ai pas de réponse fiable à cette question.";
  }

  function mdLite(s) {
    return esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/^#+\s*(.+)$/gm, "<b>$1</b>").replace(/^[-*]\s+/gm, "• ").replace(/\n/g, "<br>");
  }

  // ---------- Compréhension de la question ----------
  // Écriture SMS courante → français standard (avant toute analyse)
  const SMS = [[/\bc koi\b|\bc quoi\b|\bcest koi\b/g, "c'est quoi"], [/\bkoi\b/g, "quoi"], [/\bpk\b|\bpq\b|\bpkoi\b/g, "pourquoi"], [/\bcmt\b|\bcomen\b/g, "comment"],
    [/\bbcp\b/g, "beaucoup"], [/\bqd\b/g, "quand"], [/\bjsp\b/g, "je ne sais pas"], [/\bstp\b|\bsvp\b/g, ""], [/\bdc\b/g, "donc"], [/\bpr\b/g, "pour"], [/\bds\b/g, "dans"], [/\bya\b/g, "il y a"]];
  const expand = q => SMS.reduce((t, [rx, r]) => t.replace(rx, r), " " + q.toLowerCase() + " ").replace(/\s+/g, " ").trim();

  // Cours mondiaux et BRVM (M.Quotes) cités dans la question
  const Q_ALIAS = { SPX: "s&p|sp500|s p 500|sp 500|s&p500", NDX: "nasdaq", DJI: "dow jones|dow", CAC: "cac 40|cac40|\\bcac\\b", DAX: "\\bdax\\b", FTSE: "ftse|footsie", N225: "nikkei", HSI: "hang seng",
    BRENT: "brent|petrole|baril", WTI: "\\bwti\\b", GOLD: "once d'or\\b|cours de l'or\\b|prix de l'or\\b", SILVER: "once d'argent|metal argent", COTTON: "coton", COCOA: "cacao", COFFEE: "\\bcafe\\b",
    USDNGN: "naira", USDZAR: "\\brand\\b", USDJPY: "\\byen\\b", USDCNY: "yuan|renminbi", GBPUSD: "livre sterling|\\bgbp\\b", US10Y: "taux (americain|us) (a )?10 ans|10 ans americain|treasury",
    "BRVM:BRVM-C": "brvm composite|brvm-c|indice brvm|la brvm aujourd", "BRVM:BRVM-30": "brvm 30|brvm-30" };
  const GENERIC = new Set("cote ivoire senegal mali burkina faso niger togo benin bank banque africa afrique of the de du group groupe sa holding compagnie societe".split(" "));
  function quoteOf(q) {
    const items = (M.Quotes && M.Quotes.items) || [];
    if (!items.length) return null;
    const n = " " + norm(q) + " ";
    for (const [id, rx] of Object.entries(Q_ALIAS)) if (new RegExp(rx).test(n) && M.Quotes.byId[id]) return M.Quotes.byId[id];
    const COUNTRY = /^(cote|ivoire|senegal|mali|burkina|faso|niger|togo|benin|ci)$/;
    const acro = i => { const w = norm(i.name).split(/[^a-z0-9]+/).filter(Boolean), k = w.findIndex(x => COUNTRY.test(x)); return k > 1 ? w.slice(0, k).map(x => x[0]).join("") + " " + w.slice(k).join(" ") : null; };
    return items.find(i => i.type === "BRVM" && acro(i) && n.includes(" " + acro(i).split(" ").slice(0, 2).join(" "))) ||
      items.find(i => i.type === "BRVM" && (new RegExp("\\b" + i.short.toLowerCase() + "\\b").test(n) ||
      norm(i.name).split(/[^a-z0-9]+/).some(w => w.length >= 4 && !GENERIC.has(w) && new RegExp("\\b" + w + "\\b").test(n)))) ||
      items.find(i => i.type === "Action" && new RegExp("\\b(" + norm(i.name) + "|" + i.id.toLowerCase() + ")\\b").test(n)) || null;
  }
  const qFmt = q => (q.cur === "XOF" ? Math.round(q.price).toLocaleString("fr-FR") + " FCFA" : M.Quotes.fmt(q.price) + ({ USD: " $", EUR: " €", GBP: " £", JPY: " ¥", pts: " points", "%": " %" }[q.cur] || " " + q.cur));
  function quoteLine(q) {
    return `<b>${esc(q.name)}</b> : ${qFmt(q)} (${q.chg >= 0 ? "+" : ""}${(+q.chg).toFixed(2).replace(".", ",")} % ${/^BRVM/.test(q.type) ? "sur la séance" : "depuis la veille"}) · <small class="muted">${esc(M.Quotes.fresh(q))}, source ${esc(q.src || (/^BRVM/.test(q.type) ? "brvm.org" : "CNBC"))}</small>`;
  }

  // Actualités récentes qui parlent d'un sujet
  function newsAbout(words, n = 3) {
    const all = (M.News && M.News.items) || [];
    const rx = new RegExp("\\b(" + words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "i");
    return all.filter(i => rx.test(norm(i.title + " " + (i.summary || "")))).slice(0, n);
  }
  const DRIVERS = {
    crypto: ["l'humeur générale envers les actifs risqués (quand les bourses baissent, la crypto suit souvent, en plus fort)", "les décisions et discours de la Fed sur les taux d'intérêt et la force du dollar", "les flux des ETF Bitcoin et les gros portefeuilles (« baleines »)", "les liquidations en cascade de positions à effet de levier", "la réglementation et les incidents (piratages, faillites de plateformes)"],
    Indice: ["les résultats des grandes entreprises", "les taux d'intérêt et les chiffres d'inflation et d'emploi", "les tensions géopolitiques et commerciales (droits de douane)", "les prévisions des banques centrales"],
    Action: ["les résultats trimestriels et les prévisions de l'entreprise", "les annonces (produits, contrats, procès, dirigeants)", "le mouvement général du marché et de son secteur", "les taux d'intérêt"],
    "Matière première": ["l'offre (production, OPEP+, météo et récoltes pour le coton, le cacao ou le café)", "la demande mondiale (croissance de la Chine, des États-Unis)", "le dollar (une hausse du dollar pèse souvent sur les matières premières)", "les stocks et les tensions géopolitiques"],
    Forex: ["l'écart de taux d'intérêt entre les deux pays", "l'inflation et la croissance relatives", "les réserves de change et les interventions de la banque centrale", "la demande de dollars pour le commerce et la dette"],
    BRVM: ["la faible liquidité : quelques ordres suffisent à faire bouger un titre", "les résultats annuels et les annonces de dividendes (détachement du dividende)", "la limite de variation quotidienne de la BRVM (±7,5 %)", "la conjoncture des pays de l'UEMOA"]
  };
  async function whyMove(q, sym, quote) {
    const up = /(monte|hausse|grimpe|augmente|s'envole|remonte|progresse)/.test(norm(q));
    let fact = "", type, words;
    if (sym) {
      const r = await M.Market.tickers([sym]); const d = r.data[sym], as = M.Market.asset(sym);
      fact = `<b>${as.name}</b> : ${M.Market.fmtPrice(d.last)} $, ${d.chg >= 0 ? "+" : ""}${d.chg.toFixed(2).replace(".", ",")} % sur 24 h${r.live ? " (Binance, en direct)" : " (prix simulé : marché injoignable)"}.`;
      type = as.type === "Forex" ? "Forex" : as.type === "Matière première" ? "Matière première" : "crypto";
      words = [as.short.toLowerCase(), norm(as.name), "crypto", "bitcoin", "digital asset", "fed", "rate", "taux"];
    } else {
      fact = quoteLine(quote);
      type = quote.type === "BRVM indice" ? "BRVM" : quote.type === "Taux" ? "Forex" : quote.type;
      words = [norm(quote.name), quote.short.toLowerCase(), ...(type === "BRVM" ? ["uemoa", "bceao", "brvm"] : ["rate", "taux", "inflation"])];
    }
    const hl = newsAbout(words, 3);
    return `${fact}<br><br>Je ne peux pas affirmer la cause exacte d'un mouvement : elle est rarement unique. Ce qui fait le plus souvent ${up ? "monter" : "baisser"} ce type d'actif :<br>` +
      (DRIVERS[type] || DRIVERS.Indice).map(x => "• " + x).join("<br>") +
      (hl.length ? `<br><br><b>Communiqués récents qui peuvent jouer</b><br>` + hl.map(i => `• <a href="${esc(M.safeUrl(i.url))}" target="_blank" rel="noopener">${esc(M.News.text ? M.News.text(i).title : i.title)}</a> <small class="muted">${esc(i.source)} · ${M.News.ago(i.date)}</small>`).join("<br>") : "") +
      `<br><br><small class="muted">Pour une explication à partir de l'actualité du jour, connecte une IA avec le bouton en haut du chat.</small>`;
  }

  // « Différence entre A et B », « A ou B ? », « A vs B »
  function comparison(q) {
    const n = norm(q).replace(/[?!.]/g, " ");
    const m = n.match(/difference(?:s)? entre (?:une? |les? |la |l')?(.+?) et (?:une? |les? |la |l')?(.+)$/) || n.match(/^(?:c'est quoi |quelle est )?(?:la difference )?(.+?) (?:vs|versus|contre|ou bien) (.+)$/);
    if (!m) return null;
    const pick = t => { const h = search(t, 1)[0]; return h && h.s > 1.2 && toks(h.d.t + " " + h.d.key).some(w => toks(t).includes(w)) ? h.d : null; };
    const A = pick(m[1].trim()), B = pick(m[2].trim());
    if (!A || !B || A === B) return null;
    const cut = t => t.length > 420 ? t.slice(0, 420) + "…" : t;
    return `<b>${esc(A.t)}</b><br>${esc(cut(A.text))}<br><br><b>${esc(B.t)}</b><br>${esc(cut(B.text))}`;
  }

  // Petite conversation
  function smallTalk(n) {
    if (/^(merci|thanks|thank you|nickel|super merci|parfait)\b/.test(n)) return "Avec plaisir ! Une autre question ? Je peux aussi analyser un marché ou faire le bilan de tes trades (« mes stats »).";
    if (/^(ca va|comment vas tu|comment tu vas|la forme)\b/.test(n)) return "Ça va bien, merci ! Prêt à parler marchés. Qu'est-ce que tu veux comprendre aujourd'hui ?";
    if (/^(qui es tu|t'es qui|tu es qui|c'est quoi meche ia|que sais tu faire|tu sers a quoi)\b/.test(n)) return "Je suis <b>QUANTORA IA</b>, l'assistant de l'app. J'explique le trading, la finance, l'économie, le droit des affaires et la géopolitique, je donne les cours (cryptos, bourses mondiales, BRVM), j'analyse un marché et je surveille tes ordres en Live pour t'éviter les erreurs coûteuses.";
    if (/^(au revoir|bye|a plus|a\+|bonne nuit|ciao)\b/.test(n)) return "À plus ! Et n'oublie pas : un stop-loss sur chaque trade.";
    if (/^(ok|d'accord|dac|cool|top|compris|ah ok)\b/.test(n) && n.length < 20) return "Parfait. Si tu veux aller plus loin, demande-moi par exemple « c'est quoi le levier ? » ou « analyse le BTC ».";
    return null;
  }

  // Questions dont la réponse change avec le temps : ne jamais répondre avec une définition à la place
  const TIMELY = /\b(qui est|qui dirige|quel est le (taux|cours|prix|niveau)|quelle est la (valeur|decision)|actuel(le)?|actuellement|aujourd'hui|en ce moment|cette (semaine|annee)|ce mois|recemment|derniere?s? (decision|chiffre|annonce))\b/;

  // L'IA choisie d'abord ; si elle échoue, les autres IA connectées prennent le relais
  async function askKeys(own, q, ctx) {
    const a = st(), order = [own].concat(ORDER.filter(k => k !== own && BRAINS[k].key(a.cfg) && !(BRAINS[k].pro && gated())));
    let first = null;
    for (const k of order) { try { return { text: await ASK[k](q, ctx), sources: [], by: k }; } catch (e) { first = first || e; } }
    throw first;
  }
  async function answer(q0) {
    // Question en russe : lue par ai-ru.js, qui répond directement ou rend la même demande dans les mots de ce fichier
    const R = M.aiRu && M.state.settings.lang === "ru" && (M.RU || /[а-яё]/i.test(q0)) ? await M.aiRu.read(q0) : null;
    if (R && R.html) return { html: R.html };
    const q = expand(R && R.fr || q0);
    const n = norm(q).trim();
    const sym = R && R.sym || assetOf(q);
    const a = st();
    if (/^(bonjour|salut|hello|hey|yo|cc|coucou|bonsoir|slt|salam|bjr)\b/.test(n) && n.length < 25)
      return { html: `Salut ${esc(M.state.name || "")} ! Je suis <b>QUANTORA IA</b>. Je peux :<br>• analyser un marché (« analyse le BTC »),<br>• donner un cours (« prix de l'ETH », « cours de la Sonatel », « S&P 500 »),<br>• expliquer une notion d'économie, finance, droit, géopolitique, écologie, psychologie, commerce…,<br>• comparer deux notions (« différence entre action et obligation »),<br>• faire le bilan de tes trades (« mes stats »).<br>En Live, je surveille aussi tes ordres et je te propose une version plus sûre quand un trade est risqué.` };
    const talk = smallTalk(n);
    if (talk) return { html: talk };
    if (/\b(mes stats|mes trades|mon bilan|mes erreurs|mes performances)\b/.test(n)) return { html: stats() };
    const own = brainOf(a);
    const brain = own ? "key" : sampleFn ? "sample" : relayUrl() ? "relay" : null;
    // Décryptage d'un communiqué de la section Actus (mode local)
    const nm = !brain && q0.match(/«\s*(.+?)\s*»/);
    const item = nm && ((M.News && M.News.items) || []).find(i => i.title === nm[1]);
    if (item) return { html: explainNews(item) };
    if (M.Quotes && !M.Quotes.loaded) await M.Quotes.load();
    const quote = sym ? null : quoteOf(q);
    const priceAsk = /\b(prix|cours|combien|vaut|coute|price|niveau|valeur)\b/.test(n) || n.split(" ").length <= 3;
    const whyAsk = /\bpourquoi\b/.test(n) && /(baisse|chute|recule|degringole|s'effondre|plonge|monte|hausse|grimpe|augmente|s'envole|remonte|progresse)/.test(n);
    if (!brain) {
      const askNews = /\b(actu|actus|actualite|actualites|news|nouvelles|quoi de neuf|annonce|annonces|communique|communiques)\b/.test(n) ||
        (/(que dit|qu'a dit|derniere|dernieres|decision|vient de)/.test(n) && INST.some(([rx]) => rx.test(n)));
      if (askNews) return { html: headlines(n) };
      if ((sym || quote) && whyAsk) return { html: await whyMove(q, sym, quote) };
      if (quote && priceAsk) return { html: quoteLine(quote) };
      if (sym && priceAsk && !/\b(analyse|analyser|acheter|vendre)\b/.test(n)) {
        const r = await M.Market.tickers([sym]); const d = r.data[sym];
        return { html: `<b>${M.Market.asset(sym).name}</b> : ${M.Market.fmtPrice(d.last)} $ (${d.chg >= 0 ? "+" : ""}${d.chg.toFixed(2).replace(".", ",")} % sur 24 h)${r.live ? " · source Binance, en direct" : " · <i>prix simulé (marché injoignable)</i>"}.` };
      }
      if (sym && /\b(analyse|analyser|acheter|vendre|long|short|avis|penses|trader|entrer|signal|prevision|tendance|setup)\b/.test(n))
        return { html: await analysis(sym) };
      const cmp = comparison(q);
      if (cmp) return { html: cmp };
    }
    const hits = R && R.hits || search(q, 3);
    if (brain) {
      let ctx = hits.map(h => `- ${h.d.t} (${h.d.d}) : ${h.d.text.slice(0, 500)}`).join("\n");
      if (sym) {
        try { ctx += "\n\nAnalyse technique calculée par l'app :\n" + new DOMParser().parseFromString((await analysis(sym)).split("<br>").join("\n"), "text/html").body.textContent; } catch (e) { /* ignoré */ }
      }
      if (quote) ctx += `\n\nCours dans l'app : ${quote.name} ${qFmt(quote)}, ${quote.chg >= 0 ? "+" : ""}${quote.chg} % (${M.Quotes.fresh(quote)}, source ${quote.src}).`;
      const hl = ((M.News && M.News.items) || []).slice(0, 10);
      if (hl.length) ctx += "\n\nDerniers communiqués officiels collectés par l'app :\n" + hl.map(i => `- ${new Date(i.date).toLocaleString(M.loc())} · ${i.source} : ${i.title}${i.summary ? " – " + i.summary.slice(0, 200) : ""} (${i.url})`).join("\n");
      if (a.metrics) ctx += `\n\nModèle interne : précision ${pct(a.metrics.acc)}, compétence ${a.metrics.skill.toFixed(3)} sur ${a.metrics.nVal} cas récents.`;
      try {
        const r = brain === "key" ? await askKeys(own, q0, ctx || "(aucun)") : brain === "sample" ? await sampleAsk(q0, ctx) : await relayAsk(q0, ctx);
        const links = (r.sources || []).map(x => `<a href="${esc(M.safeUrl(x.url))}" target="_blank" rel="noopener">${esc(x.title)}</a>`).join(" · ");
        return { html: mdLite(r.text) + (links ? `<br><small class="muted">Sources : ${links}</small>` : ""), plain: r.text, src: brain === "key" ? BRAINS[r.by].name : "Claude" };
      } catch (e) {
        const local = await localAnswer(q, n, hits, sym, quote, whyAsk, priceAsk, R);
        return { html: `<p class="ai-fail">${esc(whyFail(e))}</p><small class="muted">En attendant, voici ce que je sais :</small><br>` + local.html };
      }
    }
    return localAnswer(q, n, hits, sym, quote, whyAsk, priceAsk, R);
  }

  // Réponse sans cerveau Claude : connaissances de l'app, puis Wikipédia, en refusant de répondre à côté
  async function localAnswer(q, n, hits, sym, quote, whyAsk, priceAsk, R) {
    if (R && R.hits) {
      const best = R.best(); if (best) return { html: best };
      try { const w = await wiki(q); if (w) return { html: `<b>${esc(w.t)}</b><br>${esc(w.a)}<br><br><small class="muted">Источник: <a href="${esc(M.safeUrl(w.url))}" target="_blank" rel="noopener">Википедия</a>. Проверь дату: информация могла измениться.</small>` }; } catch (e) { /* hors ligne */ }
      return { html: R.near.length ? `Точного ответа у меня нет. Возможно, ты имеешь в виду: ${R.near.map(x => `<b>${esc(x)}</b>`).join(", ")}? Уточни вопрос или подключи ИИ кнопкой вверху чата.` : "На это я пока не могу ответить. Уточни ключевое слово (например, «инфляция», «ИИС», «плечо») или подключи ИИ кнопкой вверху чата." };
    }
    if (quote && (priceAsk || whyAsk)) return { html: whyAsk ? await whyMove(q, null, quote) : quoteLine(quote) };
    const qt = [...new Set(toks(q))];
    // Pertinent = score suffisant ET au moins un mot important de la question dans le titre ou les mots-clés de la fiche
    // (comparaison sur les 6 premières lettres : « diversifier » ↔ « diversification »)
    const stem = w => w.length > 6 ? w.slice(0, 6) : w;
    const onTopic = h => h && qt.some(w => toks(h.d.t + " " + h.d.key).some(x => x === w || stem(x) === stem(w)));
    const best = hits.find(h => h.s > 1.6 && onTopic(h));
    const timely = TIMELY.test(n);
    if (best && !timely) return { html: fromHits([best].concat(hits.filter(h => h !== best))) };
    // Pas trouvé localement (ou question d'actualité) : Wikipédia, si la page correspond vraiment à la question
    try {
      const w = await wiki(q);
      if (w && toks(w.t + " " + w.a).filter(x => qt.includes(x)).length >= Math.min(2, qt.length))
        return { html: `${esc(w.a)}<br><br><small class="muted">Appris à l'instant sur Wikipédia : <a href="${esc(M.safeUrl(w.url))}" target="_blank" rel="noopener">${esc(w.t)}</a>${timely ? " (vérifie la date : l'information a pu changer)" : ""}. Je m'en souviendrai.</small>` };
    } catch (e) { /* hors ligne */ }
    if (timely) return { html: `C'est une information qui change avec le temps, et je n'ai pas de source à jour en ce moment : je préfère ne pas te répondre au hasard.${best ? `<br><br>Ce que je peux t'expliquer :<br>` + fromHits([best]) : ""}<br><br><small class="muted">Pour ces questions, connecte une IA avec le bouton en haut du chat.</small>` };
    if (best) return { html: fromHits([best]) };
    if (hits.length) return { html: `Je ne suis pas sûr d'avoir compris. Tu parles peut-être de : ${hits.map(h => `<b>${esc(h.d.t)}</b>`).join(", ")} ? Reformule avec le mot exact et je t'explique.` };
    return { html: "Je ne sais pas encore répondre à ça, et je n'ai pas pu chercher en ligne. Reformule avec un mot-clé (ex. « inflation », « OHADA », « levier »), ou connecte une IA avec le bouton en haut du chat pour des réponses complètes." };
  }

  // ---------- Cerveau Claude intégré (page ouverte sur claude.ai : compte Claude de la personne, sans clé) ----------
  let sampleFn = null;
  if (window.claude && window.claude.use) window.claude.use("sample").then(f => { sampleFn = f || null; }).catch(() => {});
  const RULES = `Tu es QUANTORA IA, l'assistant de QUANTORA, une application éducative de trading pour les jeunes, en particulier en Afrique de l'Ouest (Mali, UEMOA, BRVM, franc CFA).
Tu réponds aux questions de trading, finance, options, économie, politique, droit (OHADA, UEMOA, BCEAO), géopolitique, écologie, psychologie et commerce.
- Réponds dans la langue de la question, avec des phrases simples et des exemples concrets (en FCFA quand c'est naturel). Va droit au but : 3 à 8 phrases ou une courte liste, sauf si on te demande plus.
- Sois exact. Tu n'as pas accès au web : pour un fait qui a pu changer (taux, dirigeant, cours, actualité), utilise les « Données de l'app » si elles le donnent, sinon dis jusqu'à quand ton information est sûre et invite à vérifier.
- Pour expliquer un mouvement de marché, distingue les faits des hypothèses.
- Pas d'ordre d'investissement personnalisé avec de l'argent réel : explique, analyse de façon éducative, rappelle le risque, la taille de position et le stop-loss. Mets en garde contre les arnaques.
- Formatage léger : **gras** pour les mots clés, listes avec « - ». Pas de tableaux.`;
  const RULES_RU = RULES.replace("pour les jeunes, en particulier en Afrique de l'Ouest (Mali, UEMOA, BRVM, franc CFA)", "édition Russie (Bourse de Moscou, rouble, Banque de Russie, ИИС-3)").replace("droit (OHADA, UEMOA, BCEAO)", "droit financier russe").replace("en FCFA", "en roubles");
  async function sampleAsk(q, context) {
    const history = st().chat.slice(-9, -1).filter(x => x.plain || x.text).map(x => ({ role: x.role === "user" ? "user" : "assistant", content: (x.plain || x.text.replace(/<[^>]+>/g, " ")).slice(0, 3000) })).filter(x => x.content.trim());
    while (history.length && history[0].role !== "user") history.shift();
    const turns = [{ role: "user", content: (M.RU ? RULES_RU : RULES) }].concat(history, [{ role: "user", content: `Données de l'app (${new Date().toLocaleString(M.loc())}) :\n${context || "(aucune)"}\n\nQuestion : ${q}` }]);
    try {
      const r = await sampleFn(turns, { cache: false });
      return { text: r.text, sources: [] };
    } catch (e) {
      // Refus ou indisponible : on n'insiste pas pendant cette visite
      if (/not_granted|sampling_disabled|not_declared|capability_/.test(e.code)) sampleFn = null;
      throw new Error(e.code === "rate_limited" ? "trop de questions d'affilée" : e.code === "not_granted" ? "accès à Claude refusé" : e.message || e.code);
    }
  }

  // ---------- Cerveau Claude via le relais (sans clé pour l'utilisateur) ----------
  const relayUrl = () => (M.CONFIG && M.CONFIG.relayUrl || "").replace(/\/$/, "");
  async function relayAsk(q, context) {
    const history = st().chat.slice(-9, -1).filter(x => x.plain || x.text).map(x => ({ role: x.role, content: x.plain || x.text.replace(/<[^>]+>/g, " ") }));
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 90000);
    try {
      const r = await fetch(relayUrl() + "/ai", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ q, context, history }), signal: ctl.signal });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.text) throw new Error(d.error || "HTTP " + r.status);
      return d;
    } finally { clearTimeout(to); }
  }
  function fromHits(hits) {
    const h = hits[0].d;
    const more = hits.slice(1).filter(x => x.s > hits[0].s * 0.5);
    return `<b>${esc(h.t)}</b> <span class="chip">${esc(h.d)}</span><br>${esc(h.text.length > 900 ? h.text.slice(0, 900) + "…" : h.text)}
      ${h.src ? `<br><a class="small" href="${esc(M.safeUrl(h.src))}" ${h.ext ? 'target="_blank" rel="noopener"' : ""}>${h.ext ? "Source" : h.d === "Glossaire" ? "Voir le glossaire" : "Lire le cours complet"} →</a>` : ""}
      ${more.length ? `<br><br><small class="muted">En lien : ${more.map(x => esc(x.d.t)).join(" · ")}</small>` : ""}`;
  }

  // ---------- Interface du chat ----------
  const SUGG = M.RU ? ["Анализ BTC", "Индекс МосБиржи", "Цена Сбербанка", "Что такое ИИС-3?", "Ключевая ставка", "Новости Банка России", "Как купить акции?", "Налоги с инвестиций", "Как распознать мошенников?", "Моя статистика"] : ["Analyse le BTC", "Les dernières actus", "Que dit la Fed ?", "C'est quoi l'inflation ?", "Explique l'OHADA", "Qu'est-ce que l'AES ?", "Comment éviter le FOMO ?", "Mes stats", "Prix de l'or", "C'est quoi l'avantage comparatif ?"];
  const INST = [[/\bfed\b|reserve federale/, "fed"], [/\bbce\b|ecb|banque centrale europeenne/, "ecb"], [/\bfmi\b|\bimf\b/, "imf"], [/banque mondiale|world bank/, "wb"],
    [/\bomc\b|\bwto\b/, "wto"], [/\bsec\b/, "sec"], [/cftc/, "cftc"], [/emploi|chomage|inflation|\bcpi\b|\bbls\b/, "bls"], [/japon|\bboj\b/, "boj"], [/angleterre|\bboe\b/, "boe"],
    [/\bbri\b|\bbis\b/, "bis"], [/afrique|\bbad\b|afdb/, "afdb"], [/\bonu\b|nations unies/, "un"], [/energie|petrole|\beia\b/, "eia"]];
  function headlines(n) {
    const all = (M.News && M.News.items) || [];
    if (!all.length) return "Je n'ai pas encore reçu de communiqués officiels (la collecte automatique démarre une fois l'app en ligne). Ouvre la section <a href=\"#/news\">Actus</a>.";
    const hit = INST.find(([rx]) => rx.test(n));
    const list = (hit ? all.filter(i => i.sid === hit[1]) : all).slice(0, 6);
    if (!list.length) return `Aucun communiqué récent de cette institution dans mes sources. Voir toutes les <a href="#/news">Actus</a>.`;
    return `<b>Derniers communiqués officiels${hit ? " · " + esc(list[0].source) : ""}</b><br>` + list.map(i => `• <a href="${esc(M.safeUrl(i.url))}" target="_blank" rel="noopener">${esc(M.News.text ? M.News.text(i).title : i.title)}</a> <small class="muted">${esc(i.source)} · ${M.News.ago(i.date)}</small>`).join("<br>") +
      `<br><br><small class="muted">Clique sur « Expliquer avec l'IA » dans la section Actus pour un décryptage.</small>`;
  }

  const SID_KB = { fed: "Fed (Réserve fédérale américaine)", ecb: "BCE (Banque centrale européenne)", imf: "FMI (Fonds monétaire international)", wb: "Banque mondiale", wto: "OMC (Organisation mondiale du commerce)", bis: "BRI (Banque des règlements internationaux)", sec: "SEC et CFTC (régulateurs américains)", cftc: "SEC et CFTC (régulateurs américains)", afdb: "BAD (Banque africaine de développement)" };
  /* Explication locale d'un communiqué : qui parle, ce que ça dit, et les effets habituels sur les marchés. */
  function explainNews(it) {
    const t = norm(it.title + " " + it.summary);
    const kb = M.KB.find(k => k.t === SID_KB[it.sid]);
    const rules = [
      [/(lower|cut|reduc|baiss|decrease).{0,40}(rate|taux)|(rate|taux).{0,40}(lower|cut|reduc|baiss)/, "Une <b>baisse des taux</b> rend l'argent moins cher : historiquement, cela tend à soutenir les actions, l'or et la crypto, et à affaiblir la devise concernée. L'effet dépend de ce que le marché anticipait déjà."],
      [/(rais|increas|hike|hausse|relev).{0,40}(rate|taux)|(rate|taux).{0,40}(rais|increas|hausse)/, "Une <b>hausse des taux</b> rend l'argent plus cher : elle pèse souvent sur les actions de croissance et la crypto, et renforce la devise concernée."],
      [/(maintain|unchanged|keep|hold|inchang|maintien)/, "Un <b>statu quo</b> est souvent déjà anticipé ; le marché réagit surtout au ton du communiqué (indices sur les prochaines décisions)."],
      [/(inflation|consumer price|cpi|prix a la consommation)/, "Un chiffre d'<b>inflation</b> plus élevé que prévu fait craindre des taux hauts plus longtemps (négatif pour les actifs risqués) ; plus bas que prévu, l'inverse."],
      [/(employment|payroll|jobs|unemployment|emploi|chomage)/, "Les chiffres de l'<b>emploi</b> renseignent sur la santé de l'économie et donc sur les prochaines décisions de taux de la banque centrale."],
      [/(minutes|compte rendu)/, "Les <b>minutes</b> détaillent les débats de la dernière réunion : le marché y cherche des indices sur la suite (combien de membres veulent baisser ou monter les taux)."],
      [/(review|program|programme|loan|pret|financ|disburse|decaiss)/, "Un accord ou une revue de <b>programme de financement</b> rassure généralement les investisseurs sur la capacité du pays à payer ses dettes, et peut débloquer d'autres financements."],
      [/(enforcement|charges|fraud|sanction|penalt|amende)/, "Une <b>sanction d'un régulateur</b> vise un acteur précis ; elle peut faire chuter l'actif ou la plateforme concernés et rappelle l'importance d'utiliser des intermédiaires régulés."],
      [/(etf|crypto|bitcoin|digital asset)/, "Une décision réglementaire sur la <b>crypto</b> peut faire bouger tout le marché crypto en quelques minutes."],
      [/(oil|petrol|crude|natural gas|energy|gaz)/, "Une information sur l'<b>énergie</b> influence le prix du pétrole et du gaz, donc l'inflation et les budgets des pays importateurs et exportateurs."]
    ];
    const impact = rules.filter(([rx]) => rx.test(t)).slice(0, 2).map(r => "• " + r[1]).join("<br>") ||
      "• Les communiqués officiels peuvent provoquer des mouvements rapides : évite d'ouvrir une position juste avant ou juste après, le temps que le marché digère l'information.";
    return `<b>${esc(it.title)}</b><br><small class="muted">${esc(it.source)} · ${new Date(it.date).toLocaleString(M.loc())}</small><br><br>
      <b>Ce que dit le communiqué</b><br>${esc(it.summary || "Le résumé n'est pas fourni par la source : ouvre le lien officiel pour le texte complet.")}<br><br>
      ${kb ? `<b>Qui parle ?</b><br>${esc(kb.a)}<br><br>` : ""}
      <b>Effets habituels sur les marchés</b><br>${impact}<br><br>
      <a href="${esc(M.safeUrl(it.url))}" target="_blank" rel="noopener">Lire le communiqué officiel →</a><br>
      <small class="muted">Explication générale et éducative. Pour une analyse détaillée de ce texte précis, connecte une IA avec le bouton en haut du chat.</small>`;
  }

  let pendingQ = null;
  function openChat(q) { pendingQ = q; if (location.hash.startsWith("#/ai") && !location.hash.includes("copilote")) M.views.ai(document.getElementById("view"), []); else M.go("#/ai"); }

  function chatUI(el, { compact } = {}) {
    const a = st();
    el.innerHTML = `
      <div class="chat ${compact ? "compact" : ""}">
        <div class="chat-ai"></div>
        <div class="chat-log" id="chat-log"></div>
        <div class="chat-sugg">${SUGG.map(s => `<button class="chip-b">${esc(s)}</button>`).join("")}</div>
        <form class="chat-in" id="chat-form">
          <input id="chat-q" autocomplete="off" placeholder="Pose ta question : marché, économie, droit, géopolitique…" maxlength="500">
          <button class="btn ghost mic" type="button" id="chat-mic" aria-pressed="false" aria-label="Parler" data-tip-text="Pose ta question à voix haute. Ton navigateur transforme ta voix en texte, puis QUANTORA lit la réponse.">${M.icon("mic")}</button>
          <button class="btn primary" type="submit" aria-label="Envoyer">${M.icon("send")}</button>
        </form>
      </div>`;
    const log = $("#chat-log", el);
    const draw = () => {
      log.innerHTML = (a.chat.length ? "" : `<div class="msg bot">${M.icon("ai")}<div>Salut ! Je suis <b>QUANTORA IA</b>. Pose-moi une question, ou demande « analyse le BTC ».</div></div>`) +
        a.chat.map(m => `<div class="msg ${m.role === "user" ? "me" : "bot"}">${m.role === "user" ? "" : M.icon("ai")}<div>${m.text}${m.src ? `<small class="muted"> · ${esc(m.src)}</small>` : ""}${m.role === "user" ? "" : M.Voice.button("Écouter")}</div></div>`).join("");
      $$(".msg.bot .vx-b", log).forEach(b => b.onclick = () => M.Voice.read(b.parentElement, { title: "Réponse de QUANTORA", btn: b }));
      log.scrollTop = log.scrollHeight;
    };
    const state = () => {
      const b = brainOf(a), box = $(".chat-ai", el), other = !b && (sampleFn || relayUrl());
      box.innerHTML = other ? "" : b ? `<span><i class="on"></i><b translate="no">${BRAINS[b].name}</b> <span>connecté</span></span><button type="button" class="btn ghost sm">Changer</button>`
        : `<span><i></i><span>Réponses de base. Connecte une IA pour des réponses complètes.</span></span><button type="button" class="btn primary sm">Connecter une IA</button>`;
      const k = $("button", box); if (k) k.onclick = () => connect(state);
    };
    state();
    const ask = async (q, aloud) => {
      q = q.trim(); if (!q) return;
      a.chat.push({ role: "user", text: esc(q), plain: q });
      draw();
      const wait = document.createElement("div");
      wait.className = "msg bot"; wait.innerHTML = `${M.icon("ai")}<div><div class="typing"><i></i><i></i><i></i></div>${M.waiting()}</div>`;
      log.appendChild(wait); log.scrollTop = log.scrollHeight;
      let r;
      if (M.Access && !M.Access.use("ia")) {
        r = { html: `Tu as utilisé tes ${M.Access.LIMITS.ia} questions gratuites du jour. Reviens demain, ou passe au <a href="#/abonnement">Pro</a> pour des questions sans limite.` };
      } else {
        try { r = await answer(q); } catch (e) { r = { html: "Oups, une erreur est survenue. Réessaie." }; }
      }
      a.chat.push({ role: "assistant", text: r.html, plain: r.plain, src: r.src });
      a.chat = a.chat.slice(-40);
      M.save();
      draw();
      // Question posée à voix haute : réponse à voix haute
      if (aloud && el.isConnected) { const b = $$(".msg.bot .vx-b", log).pop(); if (b) b.click(); }
    };
    $("#chat-mic", el).onclick = e => { const i = $("#chat-q", el); M.Voice.listen(e.currentTarget, i, q => { i.value = ""; ask(q, true); }); };
    $("#chat-form", el).onsubmit = e => { e.preventDefault(); const i = $("#chat-q", el); const q = i.value; i.value = ""; ask(q); };
    $$(".chip-b", el).forEach(b => b.onclick = () => ask(b.textContent));
    if (pendingQ && !compact) { const q0 = pendingQ; pendingQ = null; setTimeout(() => ask(q0), 50); }
    draw();
  }

  // ---------- Vue « IA » ----------
  M.views.ai = function (el, [tab]) {
    const a = st();
    tab = tab === "copilote" ? "copilote" : "chat";
    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">${M.icon("ai")} <span>QUANTORA IA</span></p><h1>Ton copilote financier <span class="grad">qui apprend tous les jours</span></h1>
      <p class="lede">Il s'entraîne sur les vraies données du marché à chaque ouverture de l'app, apprend de tes trades, te prévient avant un trade risqué et répond à tes questions.</p></div></div>
      <div class="tabs"><a class="${tab === "chat" ? "on" : ""}" href="#/ai">${M.icon("ai")} <span>Chat</span></a><a class="${tab === "copilote" ? "on" : ""}" href="#/ai/copilote">${M.icon("shield")} <span>Copilote</span></a></div>
      <div id="ai-body"></div>`;
    const body = $("#ai-body", el);
    if (tab === "chat") {
      body.innerHTML = `<div class="glass pad"><div id="chat"></div><div style="margin-top:10px"><button class="btn ghost sm" id="chat-clear">${M.icon("trash")} <span>Effacer la conversation</span></button></div></div>`;
      chatUI($("#chat", body));
      $("#chat-clear", body).onclick = () => { a.chat = []; M.save(); M.go("#/ai"); };
      return;
    }
    const m = a.metrics;
    const ago = t => { if (!t) return "jamais"; const mn = Math.round((Date.now() - t) / 60000); return mn < 60 ? `il y a ${mn} min` : mn < 1440 ? `il y a ${Math.round(mn / 60)} h` : `il y a ${Math.round(mn / 1440)} j`; };
    body.innerHTML = `
      <div class="stats">
        ${M.stat("Exemples appris", a.n.toLocaleString("fr-FR"), "Situations de marché réelles analysées (bougies Binance 1h et 4h, 8 actifs), cumulées à chaque entraînement.")}
        ${M.stat("Trades utilisateur appris", a.userN, "Tes trades live clôturés. Les trades disciplinés (stop, risque ≤ 2 %, levier ≤ 5) comptent 4 fois plus.")}
        ${M.stat("Précision sur données non vues", m ? pct(m.acc) : "–", "Mesurée sur la période la plus récente, que le modèle n'a pas vue pendant l'entraînement.")}
        ${M.stat("Gain de prédiction", m ? (m.skill >= 0 ? "+" : "") + (m.skill * 100).toFixed(1).replace(".", ",") + " %" : "–", "Amélioration par rapport à une prédiction « moyenne » (score de Brier). Proche de 0 = le marché est très difficile à prévoir : l'IA s'appuie alors surtout sur les règles de risque.")}
        ${M.stat("Dernier entraînement", ago(a.at), "L'IA se ré-entraîne automatiquement à l'ouverture de l'app (au plus une fois toutes les 3 h) quand internet est disponible.")}
      </div>
      <div class="glass pad" style="margin-top:14px">
        <div class="set-row"><div><b>Entraînement</b><small id="tr-msg">${m ? `Dernier : ${m.series} séries, ${m.nTrain.toLocaleString("fr-FR")} cas d'entraînement, ${m.nVal.toLocaleString("fr-FR")} cas de validation. Taux de réussite moyen d'un trade discipliné (stop 1,5 ATR, objectif 2R) : ${pct(m.base)}${m.rPick != null ? `, et ${pct((m.rPick + 1) / (RR + 1))} sur les cas que le modèle juge favorables` : ""}.` : "Pas encore entraîné."}</small></div>
          <div class="set-ctl"><button class="btn primary" id="tr-go">${M.icon("refresh")} <span>Entraîner maintenant</span></button></div></div>
        <div class="xpbar"><i id="tr-bar" style="width:0"></i></div>
      </div>
      <div class="glass pad set-sec" style="margin-top:14px">
        <h2>${M.icon("shield")} Copilote de trading</h2>
        <p class="muted">Actif uniquement sur tes trades <b>Live</b> (vrais prix). Il n'intervient jamais dans les missions, le Swipe ni le quiz.</p>
        <div class="set-row"><div><b>Analyser mes ordres avant envoi</b><small>Bloque les ordres risqués et propose une version plus sûre.</small></div><div class="set-ctl"><label class="switch"><input type="checkbox" id="c-guard" ${a.cfg.guard ? "checked" : ""}><i></i></label></div></div>
        <div class="set-row"><div><b>Mode strict</b><small>Te prévient aussi pour les petits défauts (pas d'objectif, RSI extrême…).</small></div><div class="set-ctl"><label class="switch"><input type="checkbox" id="c-strict" ${a.cfg.strict ? "checked" : ""}><i></i></label></div></div>
        <div class="set-row"><div><b>Notifications</b><small>Alertes sur tes positions (1R atteint, stop proche, tendance qui se retourne, liquidation proche), même quand l'onglet est en arrière-plan.</small></div><div class="set-ctl"><button class="btn ghost sm" id="c-notif">${"Notification" in window && Notification.permission === "granted" ? "✅ Autorisées" : "Autoriser les notifications"}</button></div></div>
        <div class="set-row"><div><b>Ce qu'il surveille</b><small>Stop absent ou trop serré · risque > 2 % · levier excessif · liquidation avant le stop · ratio gain/risque faible · trade contre la tendance · RSI extrême · volatilité anormale · revenge trading · série de pertes · tes actifs perdants · probabilité estimée par le modèle.</small></div></div>
      </div>
      <div class="glass pad" style="margin-top:14px">
        <h4>Ce que l'IA ne peut pas faire</h4>
        <p class="small muted">Aucune IA ne connaît le futur. Les marchés sont en grande partie imprévisibles à court terme : l'objectif de QUANTORA IA n'est pas de deviner, mais de te faire éviter les erreurs qui ruinent (pas de stop, trop de levier, trop grosse taille, revenge trading) et de t'orienter vers des trades au profil gain/risque favorable. Il n'existe pas de trader qui ne perd jamais : les meilleurs perdent souvent, mais peu à chaque fois. C'est ce comportement que l'IA apprend et encourage.</p>
      </div>`;
    const msg = $("#tr-msg", body), bar = $("#tr-bar", body);
    $("#tr-go", body).onclick = async () => {
      const b = $("#tr-go", body); b.disabled = true;
      msg.textContent = "Téléchargement des données réelles du marché…";
      const r = await train({ force: true, onProgress: (p, sym, tf) => { bar.style.width = Math.round(p * 100) + "%"; msg.textContent = `Analyse de ${M.Market.asset(sym).short} ${tf}…`; } });
      b.disabled = false;
      if (r && r.ok) { M.toast("IA entraînée ✓", "win"); M.go("#/ai/copilote"); }
      else { msg.textContent = (r && r.why) || "Entraînement impossible."; M.toast(msg.textContent, "err"); }
    };
    const save = () => M.save();
    $("#c-guard", body).onchange = e => { a.cfg.guard = e.target.checked; save(); };
    $("#c-strict", body).onchange = e => { a.cfg.strict = e.target.checked; save(); };
    $("#c-notif", body).onclick = async e => {
      if (!("Notification" in window)) return M.toast("Ton navigateur ne gère pas les notifications.", "err");
      const p = await Notification.requestPermission();
      a.cfg.notify = p === "granted"; save();
      e.target.textContent = p === "granted" ? "✅ Autorisées" : "Refusées";
    };
  };

  // ---------- Bouton flottant (chat accessible partout, sauf pendant les exercices) ----------
  function fab() {
    const b = document.createElement("button");
    b.id = "ai-fab"; b.className = "ai-fab";
    b.setAttribute("data-tip-text", "QUANTORA IA : pose une question ou demande une analyse");
    b.innerHTML = M.icon("ai");
    document.body.appendChild(b);
    const panel = document.createElement("div");
    panel.id = "ai-panel"; panel.className = "ai-panel glass";
    panel.innerHTML = `<div class="ap-h">${M.icon("ai")}<b>QUANTORA IA</b><a class="btn ghost sm" href="#/ai">Plein écran</a><button class="an-x" aria-label="Fermer">${M.icon("x")}</button></div><div id="ap-chat"></div>`;
    document.body.appendChild(panel);
    b.onclick = () => { panel.classList.toggle("on"); if (panel.classList.contains("on")) { chatUI($("#ap-chat", panel), { compact: true }); setTimeout(() => $("#chat-q", panel).focus(), 50); } };
    $(".an-x", panel).onclick = () => { panel.classList.remove("on"); M.Voice.stop(); };
    const upd = () => {
      const r = location.hash.replace(/^#\/?/, "").split("/")[0];
      const hide = ["mission", "swipe", "ai"].includes(r) || (r === "quiz" && location.hash.includes("/play/"));
      b.style.display = hide ? "none" : "";
      if (hide) panel.classList.remove("on");
    };
    window.addEventListener("hashchange", upd); upd();
  }

  document.addEventListener("DOMContentLoaded", () => {
    st();
    fab();
    if (M.refreshFx) M.refreshFx();
    // Auto-entraînement en arrière-plan quelques secondes après l'ouverture (si en ligne)
    setTimeout(() => { if (navigator.onLine !== false) train().catch(() => {}); }, 4000);
  });

  M.AI = { train, review, advise, monitor, snapshot, learnFromTrade, predict, answer, search, notify, openChat, resetIndex: () => { index = null; }, state: st, brain: () => brainOf(st()) ? "key" : sampleFn ? "sample" : relayUrl() ? "relay" : null };
})();
