/* Classement des utilisateurs, tableau de bord personnel et petits graphiques SVG.
   Le score (XP, performance du portefeuille virtuel) part au serveur seulement si le compte est connecté ;
   l'utilisateur choisit son pseudo et peut ne pas apparaître dans le classement. */
window.M = window.M || {};
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const A = () => M.Account;
  const day = (d = new Date()) => d.toISOString().slice(0, 10);
  function isoWeek(d = new Date()) {
    const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    const n = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - n);
    const y = t.getUTCFullYear(), w = Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7);
    return `${y}-W${String(w).padStart(2, "0")}`;
  }
  const pctTxt = v => (v >= 0 ? "+" : "−") + Math.abs(v * 100).toFixed(1).replace(".", ",") + " %";
  const nf = n => Math.round(n).toLocaleString("fr-FR");

  // ---------- Suivi : XP par jour, semaine en cours, capital en début de semaine ----------
  const equity = () => { const w = M.state.wallet; return w.cash + (w.pos ? (w.pos.margin || 0) : 0); };
  function week() {
    const s = M.state, id = isoWeek();
    if (!s.week || s.week.id !== id) s.week = { id, xp: 0, eq0: equity() };
    return s.week;
  }
  M.Track = {
    week, equity,
    // Les fonds virtuels ajoutés à la main ne sont pas une performance
    perf: () => equity() / (M.START_CASH + (M.state.wallet.added || 0)) - 1,
    perfWeek: () => { const w = week(); return w.eq0 ? equity() / w.eq0 - 1 : 0; },
    days(n = 14) {
      const xd = M.state.xpDays || {}, out = [];
      for (let i = n - 1; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5); out.push({ d: day(d), v: xd[day(d)] || 0 }); }
      return out;
    }
  };
  function hookXP() {
    if (!M.addXP || M.addXP.__tracked) return;
    const orig = M.addXP;
    M.addXP = function (n, why) {
      const s = M.state;
      week().xp += n;
      s.xpDays = s.xpDays || {};
      s.xpDays[day()] = (s.xpDays[day()] || 0) + n;
      const keys = Object.keys(s.xpDays).sort();
      while (keys.length > 90) delete s.xpDays[keys.shift()];
      const before = M.level().idx;
      orig.call(this, n, why);
      if (M.level().idx > before && M.Immersive) M.Immersive.levelUp(M.level());
      M.Rank.submitSoon();
    };
    M.addXP.__tracked = true;
  }

  // ---------- Envoi du score ----------
  let tSubmit = null;
  async function submit() {
    const acc = A();
    if (!acc || !acc.enabled() || !acc.session() || !acc.sb()) return false;
    const s = M.state, set = s.settings;
    const pseudo = (set.rankPseudo || s.name || "").slice(0, 24);
    try {
      const { error } = await acc.sb().rpc("submit_score", {
        p_pseudo: pseudo, p_visible: set.rankVisible !== false, p_level: M.level().idx, p_xp: s.xp,
        p_xp_week: week().xp, p_perf: +M.Track.perf().toFixed(4), p_perf_week: +M.Track.perfWeek().toFixed(4),
        p_trades: (s.wallet.log || []).length
      });
      if (error) throw error;
      s.rankSentAt = Date.now();
      return true;
    } catch (e) { console.warn("Classement :", e.message || e); return false; }
  }
  M.Rank = {
    submit,
    submitSoon() { clearTimeout(tSubmit); tSubmit = setTimeout(submit, 15000); },
    async list(kind, period) {
      const acc = A();
      if (!acc || !acc.enabled() || !acc.sb()) return null;
      const { data, error } = await acc.sb().rpc("leaderboard", { kind, period, lim: 50 });
      if (error) throw error;
      return data || [];
    }
  };

  // ---------- Petits graphiques SVG (barres et courbe) ----------
  M.MiniChart = {
    bars(vals, { h = 120, color = "var(--gold)", labels = [], fmt = nf } = {}) {
      const max = Math.max(1, ...vals), n = vals.length, w = 100 / n;
      return `<svg class="mc mc-bars" viewBox="0 0 100 ${h}" preserveAspectRatio="none" role="img" aria-label="Graphique">
        ${vals.map((v, i) => { const bh = Math.max(v ? 2 : 0.6, (v / max) * (h - 18)); return `<rect x="${(i * w + w * 0.18).toFixed(2)}" y="${(h - 14 - bh).toFixed(2)}" width="${(w * 0.64).toFixed(2)}" height="${bh.toFixed(2)}" rx="1.2" fill="${color}" opacity="${v ? 1 : 0.25}"><title>${esc((labels[i] || "") + " : " + fmt(v))}</title></rect>`; }).join("")}
      </svg>${labels.length ? `<div class="mc-x"><span>${esc(labels[0])}</span><span>${esc(labels[labels.length - 1])}</span></div>` : ""}`;
    },
    line(vals, { h = 120, up = true } = {}) {
      if (vals.length < 2) return `<div class="mc-empty">Pas encore assez de données.</div>`;
      const lo = Math.min(...vals), hi = Math.max(...vals), n = vals.length;
      const pts = vals.map((v, i) => [(i / (n - 1)) * 100, h - 8 - ((v - lo) / ((hi - lo) || 1)) * (h - 20)]);
      const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(2) + " " + p[1].toFixed(2)).join("");
      const c = up ? "var(--up)" : "var(--dn)";
      return `<svg class="mc mc-line" viewBox="0 0 100 ${h}" preserveAspectRatio="none" role="img" aria-label="Courbe">
        <defs><linearGradient id="mcg${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".25"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs>
        <path d="${d}L100 ${h}L0 ${h}Z" fill="url(#mcg${n})"/><path d="${d}" fill="none" stroke="${c}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
    }
  };

  // ---------- Vue : classement ----------
  const MEDAL = ["or", "argent", "bronze"];
  M.views.classement = function (el) {
    let kind = "xp", period = "week", alive = true;
    const s = M.state, acc = A();
    const logged = acc && acc.enabled() && acc.session();
    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">${M.icon("trophy")} <span>Classement</span></p>
        <h1>Les meilleurs traders <span class="grad">de QUANTORA</span></h1>
        <p class="lede">Qui apprend le plus, qui gère le mieux son portefeuille virtuel. Le classement de la semaine repart à zéro chaque lundi.</p></div></div>
      <div class="rk-tools">
        <div class="seg" id="rk-kind"><button data-k="xp" class="on">${M.icon("flame")} XP (apprentissage)</button><button data-k="perf">${M.icon("trending")} Performance</button></div>
        <div class="seg" id="rk-per"><button data-p="week" class="on">Cette semaine</button><button data-p="all">Général</button></div>
      </div>
      <div id="rk-body"><div class="rk-skel">${M.waiting()}</div></div>
      <div class="glass pad rk-me">
        <h3>${M.icon("profile")} Ma place dans le classement</h3>
        ${logged ? `<div class="rk-form">
          <label>Pseudo affiché <input id="rk-ps" maxlength="24" autocomplete="nickname" value="${esc(s.settings.rankPseudo || s.name || "")}" placeholder="Ton pseudo"></label>
          <label class="rk-check"><input type="checkbox" id="rk-vis" ${s.settings.rankVisible !== false ? "checked" : ""}> Apparaître dans le classement</label>
          <button class="btn primary sm" id="rk-save">Enregistrer</button></div>
          <p class="muted small">Seuls ton pseudo, ton niveau, tes XP et ta performance en pourcentage sont visibles. Ni ton e-mail ni tes montants.</p>`
        : `<p>Connecte-toi pour apparaître dans le classement avec le pseudo de ton choix.</p><a class="btn primary sm" href="#/account">Se connecter</a>`}
      </div>`;
    async function draw() {
      const body = $("#rk-body", el);
      body.innerHTML = `<div class="rk-skel">${M.waiting()}</div>`;
      let rows = null;
      try { rows = await Promise.race([M.Rank.list(kind, period), new Promise((_, ko) => setTimeout(() => ko(new Error("délai")), 9000))]); } catch (e) { rows = null; }
      if (!alive) return;
      if (rows === null) { body.innerHTML = `<div class="glass pad rk-empty">${M.icon("trophy")}<b>Classement indisponible pour l'instant.</b><span>Il a besoin d'une connexion internet. Réessaie dans un moment.</span><button class="btn ghost sm" id="rk-retry" type="button">Réessayer</button></div>`; const rt = $("#rk-retry", el); if (rt) rt.onclick = draw; return; }
      if (!rows.length) { body.innerHTML = `<div class="glass pad rk-empty">${M.icon("trophy")}<b>Personne encore ${period === "week" ? "cette semaine" : ""}.</b><span>Gagne des XP ou fais au moins 3 trades pour ouvrir le classement.</span></div>`; return; }
      const val = r => kind === "xp" ? `${nf(r.value)} XP` : pctTxt(+r.value);
      const top = rows.filter(r => r.rank <= 3), rest = rows.filter(r => r.rank > 3);
      const pod = [top[1], top[0], top[2]].filter(Boolean);
      body.innerHTML = `
        <div class="podium">${pod.map(r => `<div class="pd pd-${r.rank} ${r.is_me ? "me" : ""}">
          <div class="pd-av">${r.rank === 1 ? `<span class="pd-crown">${M.icon("crown")}</span>` : ""}${esc((r.pseudo || "?").slice(0, 1).toUpperCase())}</div>
          <b class="pd-n">${esc(r.pseudo)}</b><span class="pd-v">${val(r)}</span><small>Niveau ${r.level}</small>
          <div class="pd-step"><span>${r.rank}</span><em>${MEDAL[r.rank - 1]}</em></div></div>`).join("")}</div>
        ${rest.length ? `<ol class="rk-list glass">${rest.map(r => `<li class="${r.is_me ? "me" : ""}"><span class="rk-n">${r.rank}</span>
          <span class="rk-av">${esc((r.pseudo || "?").slice(0, 1).toUpperCase())}</span><b>${esc(r.pseudo)}${r.is_me ? ' <em>toi</em>' : ""}</b>
          <small>Niv. ${r.level}${kind === "perf" ? ` · ${r.trades} trades` : ""}</small><span class="rk-v mono">${val(r)}</span></li>`).join("")}</ol>` : ""}
        <p class="muted small rk-total">${rows[0].total} trader${rows[0].total > 1 ? "s" : ""} classé${rows[0].total > 1 ? "s" : ""}${kind === "perf" ? " · minimum 3 trades" : ""}</p>`;
    }
    $$("#rk-kind button", el).forEach(b => b.onclick = () => { kind = b.dataset.k; $$("#rk-kind button", el).forEach(x => x.classList.toggle("on", x === b)); draw(); });
    $$("#rk-per button", el).forEach(b => b.onclick = () => { period = b.dataset.p; $$("#rk-per button", el).forEach(x => x.classList.toggle("on", x === b)); draw(); });
    const save = $("#rk-save", el);
    if (save) save.onclick = async () => {
      s.settings.rankPseudo = $("#rk-ps", el).value.trim().slice(0, 24);
      s.settings.rankVisible = $("#rk-vis", el).checked;
      M.save(true);
      save.disabled = true;
      const ok = await submit();
      save.disabled = false;
      M.toast(ok ? "Classement mis à jour" : "Envoi impossible pour l'instant");
      draw();
    };
    if (logged) submit().then(draw); else draw();
    return () => { alive = false; };
  };

  // ---------- Vue : mon tableau de bord ----------
  M.views.tableau = function (el) {
    const s = M.state, lv = M.level(), w = week(), log = s.wallet.log || [];
    const wins = log.filter(t => t.pnl > 0).length, best = log.reduce((m, t) => Math.max(m, t.pnl), 0);
    let tot = 0, done = 0;
    (M.COURSES || []).forEach(c => { tot += c.lessons.length; done += Math.min(c.lessons.length, Object.keys(s.lessons[c.id] || {}).length); });
    const qs = s.qstats || { right: 0, total: 0 };
    const goal = s.settings.weekGoal || 300;
    const days = M.Track.days(14);
    let eq = M.START_CASH; const curve = [eq];
    log.slice().sort((a, b) => (a.closeAt || 0) - (b.closeAt || 0)).forEach(t => { eq += t.pnl; curve.push(eq); });
    const perf = M.Track.perf(), missions = Object.keys(s.missions || {}).length;
    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">${M.icon("dashboard")} <span>Mon tableau de bord</span></p>
        <h1>Ta progression <span class="grad">en un coup d'œil</span></h1>
        <p class="lede">Ton niveau, ton objectif de la semaine, ton portefeuille virtuel et ce qu'il te reste à apprendre.</p></div></div>
      <div class="db-kpis">
        <div class="db-k glass cic-on"><span class="db-ic">${M.icon("trophy")}</span><small>Niveau</small><b>${lv.idx} · ${esc(lv.name)}</b><span class="db-bar"><i style="width:${Math.round(lv.progress * 100)}%"></i></span><em>${nf(s.xp)} XP${lv.nextName ? ` · prochain : ${esc(lv.nextName)}` : ""}</em></div>
        <div class="db-k glass cic-on"><span class="db-ic">${M.icon("target")}</span><small>Objectif de la semaine</small><b>${nf(w.xp)} / ${nf(goal)} XP</b><span class="db-bar"><i style="width:${Math.min(100, Math.round(w.xp / goal * 100))}%"></i></span><em><button class="link" id="db-goal" type="button">Changer l'objectif</button></em></div>
        <div class="db-k glass cic-on"><span class="db-ic">${M.icon("wallet")}</span><small>Portefeuille virtuel</small><b class="mono">${M.fmt$(M.Track.equity())}</b><em class="${perf >= 0 ? "up" : "dn"}">${pctTxt(perf)} depuis le départ · ${pctTxt(M.Track.perfWeek())} cette semaine</em></div>
        <div class="db-k glass cic-on"><span class="db-ic">${M.icon("flame")}</span><small>Série</small><b>${(s.streak && s.streak.days) || 0} jour${((s.streak && s.streak.days) || 0) > 1 ? "s" : ""}</b><em>Reviens chaque jour pour la garder</em></div>
      </div>
      <div class="db-grid">
        <div class="card3 glass"><h3>${M.icon("chart")} XP des 14 derniers jours</h3>${M.MiniChart.bars(days.map(d => d.v), { labels: days.map(d => new Date(d.d).toLocaleDateString(M.loc(), { day: "numeric", month: "short" })), fmt: v => nf(v) + " XP" })}</div>
        <div class="card3 glass"><h3>${M.icon("trending")} Capital après chaque trade</h3>${M.MiniChart.line(curve, { up: curve[curve.length - 1] >= curve[0] })}
          <div class="db-mini"><span><small>Trades</small><b>${log.length}</b></span><span><small>Gagnants</small><b>${log.length ? Math.round(wins / log.length * 100) : 0} %</b></span><span><small>Meilleur</small><b class="up">${M.fmt$(best)}</b></span></div></div>
        <div class="card3 glass"><h3>${M.icon("academy")} Apprentissage</h3>
          <div class="db-prog"><span>Leçons</span><span class="db-bar"><i style="width:${tot ? Math.round(done / tot * 100) : 0}%"></i></span><b>${done}/${tot}</b></div>
          <div class="db-prog"><span>Quiz réussis</span><span class="db-bar"><i style="width:${qs.total ? Math.round(qs.right / qs.total * 100) : 0}%"></i></span><b>${qs.total ? Math.round(qs.right / qs.total * 100) : 0} %</b></div>
          <div class="db-prog"><span>Krachs rejoués</span><span class="db-bar"><i style="width:${Math.min(100, missions)}%"></i></span><b>${missions}</b></div>
          <a class="btn ghost sm" href="#/academy">Continuer les cours ${M.icon("arrow")}</a></div>
        <div class="card3 glass" id="db-rank"><h3>${M.icon("trophy")} Mon classement</h3><p class="muted">Chargement…</p>${M.waiting()}</div>
      </div>`;
    $("#db-goal", el).onclick = () => {
      const opts = [150, 300, 600, 1000];
      const i = (opts.indexOf(goal) + 1) % opts.length;
      s.settings.weekGoal = opts[i]; M.save(true); M.views.tableau(el);
    };
    (async () => {
      const box = $("#db-rank", el);
      const acc = A();
      if (!acc || !acc.enabled() || !acc.session()) { box.innerHTML = `<h3>${M.icon("trophy")} Mon classement</h3><p>Connecte-toi pour entrer dans le classement de la semaine.</p><a class="btn primary sm" href="#/account">Se connecter</a>`; return; }
      await submit();
      try {
        const [a, b] = await Promise.all([M.Rank.list("xp", "week"), M.Rank.list("perf", "all")]);
        const me = l => (l || []).find(r => r.is_me);
        const x = me(a), p = me(b);
        if (!box.isConnected) return;
        box.innerHTML = `<h3>${M.icon("trophy")} Mon classement</h3>
          <div class="db-mini"><span><small>XP cette semaine</small><b>${x ? `${x.rank}<sup>e</sup> / ${x.total}` : "—"}</b></span>
          <span><small>Performance</small><b>${p ? `${p.rank}<sup>e</sup> / ${p.total}` : "3 trades min."}</b></span></div>
          <a class="btn ghost sm" href="#/classement">Voir le classement ${M.icon("arrow")}</a>`;
      } catch (e) { box.innerHTML = `<h3>${M.icon("trophy")} Mon classement</h3><p class="muted">Classement indisponible pour l'instant.</p>`; }
    })();
  };

  document.addEventListener("DOMContentLoaded", () => {
    hookXP(); week();
    setTimeout(() => { const acc = A(); if (acc && acc.enabled() && acc.session()) submit(); }, 4000);
  });
  document.addEventListener("meche:auth", () => setTimeout(submit, 1500));
})();
