/* Salle des marchés : Vega et les sept desks bancaires (desks/*.html), intégrés dans la page avec le thème
   et la langue de l'app. Chaque desk est une page autonome, ouvrable aussi en plein écran. */
window.M = window.M || {};

(function () {
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DESKS = [
    { id: "vega", n: "Vega Desk", ic: "scale", m: "Options de change", d: "Tiens un desk d'options EUR/USD : coter les clients, couvrir le delta, gérer la volatilité.", who: "Trader d'options" },
    { id: "bond", n: "Bond Desk", ic: "scroll", m: "Obligations", d: "Prix, rendement, duration, courbe des taux et chocs de taux sur un portefeuille d'obligations.", who: "Trader obligataire" },
    { id: "swap", n: "Swap Desk", ic: "swap", m: "Taux et change", d: "Swaps de taux, change à terme et swaps de change : les outils de la trésorerie d'une banque.", who: "Trésorier" },
    { id: "risk", n: "Risk Desk", ic: "shieldalert", m: "Risques de marché", d: "Value at Risk, Expected Shortfall, stress tests de crises réelles et limites du desk.", who: "Risk manager" },
    { id: "portfolio", n: "Portfolio Desk", ic: "piechart", m: "Gestion d'actifs", d: "Allocation, frontière efficiente, projection d'épargne et attribution de performance.", who: "Gérant de portefeuille" },
    { id: "credit", n: "Credit Desk", ic: "handcoins", m: "Crédit", d: "Étudier une demande de prêt, fixer le taux, calculer le capital Bâle et les provisions IFRS 9.", who: "Analyste crédit" },
    { id: "execution", n: "Execution Desk", ic: "listorder", m: "Exécution d'ordres", d: "Carnet d'ordres, impact de marché et algorithmes TWAP, VWAP et participation.", who: "Trader actions" },
    { id: "valuation", n: "Valuation Desk", ic: "calculator", m: "Valorisation", d: "DCF, coût du capital, sensibilité et comparables : combien vaut une entreprise ?", who: "Analyste financier" }
  ];
  M.DESKS = DESKS;
  const theme = () => (M.state.settings && M.state.settings.theme) || "cinema";
  // Traductions des desks (js/content/desk-<langue>.js), chargées seulement à l'ouverture d'un desk
  const loading = {};
  M.loadDeskLang = cb => {
    const l = (M.state.settings && M.state.settings.lang) || "fr";
    if (!["en", "ru", "zh"].includes(l) || (M.I18N_DESK || {})[l]) return cb && cb();
    if (loading[l]) return loading[l].push(cb);
    loading[l] = [cb];
    const sc = document.createElement("script"); sc.src = "js/content/desk-" + l + ".js";
    sc.onload = sc.onerror = () => { const q = loading[l]; delete loading[l]; q.forEach(f => f && f()); if (M.i18n) M.i18n.apply(); };
    document.head.appendChild(sc);
  };

  // Liste fermée des missions et de leur XP (les desks ne peuvent pas en déclarer d'autres)
  const MIS = {
    bond: { prime: 20, inv: 25, gain: 30 }, swap: { par: 25, deport: 20, save: 30 }, risk: { limit: 30, green: 30, crash: 20 },
    portfolio: { sharpe: 25, goal: 25, beat: 30 }, credit: { rescue: 35, price: 25, gradeA: 20 }, execution: { vwap: 25, snts: 30 }, valuation: { fair: 25, tv: 25 }
  };
  const MIS_TOTAL = Object.fromEntries(Object.entries(MIS).map(([k, v]) => [k, Object.keys(v).length]));
  // Missions réussies dans les desks (enregistrées par chaque desk sur l'appareil) : XP versée une seule fois
  M.syncDeskMissions = function () {
    const st = M.state.deskMissions || (M.state.deskMissions = {});
    let gained = 0;
    DESKS.forEach(d => {
      let done = null; try { done = JSON.parse(localStorage.getItem("desk-mis:" + d.id + ".html") || "null"); } catch (e) { done = null; }
      if (!done) return;
      Object.keys(done).forEach(k => { const xp = (MIS[d.id] || {})[k], key = d.id + ":" + k; if (!xp || st[key]) return; st[key] = Date.now(); gained += xp; });
    });
    if (gained) { M.addXP(gained, "mission de desk"); M.save(true); }
    return gained;
  };
  window.addEventListener("message", e => { if (e.origin === location.origin && e.data && e.data.type === "quantora-desk-mission") M.syncDeskMissions(); });
  const missionCount = id => Object.keys(MIS[id] || {}).filter(k => (M.state.deskMissions || {})[id + ":" + k]).length;

  M.views.desks = function (el) {
    M.loadDeskLang();
    M.syncDeskMissions();
    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">${M.icon("building")} Salle des marchés</p><h1>Les postes d'une vraie banque</h1>
      <p class="lede">Huit desks inspirés des outils des salles de marché, de la trésorerie et des métiers du crédit. Chaque desk se manipule comme un logiciel professionnel, avec une aide sur chaque panneau.</p></div></div>
      <div class="cta" style="margin:4px 0 6px"><a class="btn line-btn" href="#/course/dk-bond">${M.icon("academy")} Le parcours de cours (7 modules)</a></div>
      <div class="desk-grid">${DESKS.map(d => `<a class="desk-card glass" href="#/desk/${d.id}">
        <span class="dc-ic">${M.icon(d.ic)}</span><div><small>${esc(d.m)}</small><b>${esc(d.n)}</b><p>${esc(d.d)}</p><span class="dc-who">${M.icon("profile")} ${esc(d.who)}</span>${MIS_TOTAL[d.id] ? `<span class="dc-mis">${M.icon("target")} Missions ${missionCount(d.id)}/${MIS_TOTAL[d.id]}</span>` : ""}</div></a>`).join("")}</div>
      ${M.disclaimer ? M.disclaimer() : ""}`;
  };

  M.views.desk = function (el, [id]) {
    const d = DESKS.find(x => x.id === id);
    if (!d) { location.hash = "#/desks"; return; }
    if (d.id === "vega") { location.hash = "#/vega"; return; }
    (M.state.deskSeen || (M.state.deskSeen = {}))[d.id] = Date.now(); M.save(true);
    M.syncDeskMissions();
    const src = `desks/${d.id}.html?embed=1&theme=${encodeURIComponent(theme())}`;
    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">${M.icon(d.ic)} ${esc(d.m)}</p><h1>${esc(d.n)}</h1><p class="lede">${esc(d.d)}</p>
      <div class="cta"><button class="btn gold-btn" type="button" id="dk-tour">${M.icon("compass")} Visite guidée</button>
      <a class="btn line-btn" href="#/course/dk-${d.id}" data-tip-text="Le cours qui explique tout ce que tu fais dans ce desk, avec un quiz.">${M.icon("academy")} Le cours</a>
      <a class="btn line-btn" href="#/desks">${M.icon("grid")} Tous les desks</a>
      <a class="btn line-btn" href="desks/${d.id}.html?theme=${encodeURIComponent(theme())}" target="_blank" rel="noopener" data-tip-text="Ouvre le desk dans un nouvel onglet, sur tout l'écran.">${M.icon("external")} Plein écran</a></div></div></div>
      <div class="desk-frame"><iframe src="${src}" title="${esc(d.n)}" loading="eager"></iframe></div>
      <nav class="desk-next">${DESKS.filter(x => x.id !== d.id).map(x => `<a href="#/desk/${x.id}">${M.icon(x.ic)} ${esc(x.n)}</a>`).join("")}</nav>`;
    const f = el.querySelector("iframe");
    el.querySelector("#dk-tour").onclick = () => { try { f.contentWindow.deskTour(); } catch (e) { M.toast("Le desk se charge encore, réessaie dans un instant."); } };
    let ro;
    const fit = () => { try { const h = f.contentDocument.documentElement.scrollHeight; if (h) f.style.height = h + "px"; } catch (e) { /* autre origine : hauteur fixe */ } };
    f.addEventListener("load", () => {
      try {
        const doc = f.contentDocument;
        M.loadDeskLang(() => { if (M.i18n && M.i18n.applyTo) M.i18n.applyTo(doc); });
        ro = new ResizeObserver(fit); ro.observe(doc.body); fit();
      } catch (e) { f.style.height = "1400px"; }
    });
    return () => { if (ro) ro.disconnect(); };
  };
})();
