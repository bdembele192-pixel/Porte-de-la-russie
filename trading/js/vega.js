/* Vega – FX Options Desk, intégré à QUANTORA.
   Le simulateur de teneur de marché sur options EUR/USD (vega/index.html, habillage QUANTORA) s'ouvre dans la page,
   avec le thème de l'app, un guide des onglets et le lien vers les cours qui l'accompagnent. */
window.M = window.M || {};

(function () {
  const TABS = [
    ["Marché (Market)", "Le cours EUR/USD simulé, ses bougies, le RSI et les annonces qui font bouger le marché.", "vg-marche"],
    ["Surface de vol (Vol Surface)", "La surface de volatilité : smile, skew (risk reversal), butterfly et structure par échéance.", "vg-surface"],
    ["Demandes clients (Client RFQ)", "Les clients te demandent des prix. Tu cotes : trop cher, tu ne traites pas ; trop bon marché, tu perds de l'argent.", "vg-rfq"],
    ["Calculateur (Pricer)", "Calcule le prix d'une option ou d'une stratégie avec le modèle de Garman-Kohlhagen et la volatilité du marché.", "vg-pricer"],
    ["Mes demandes (My RFQ)", "Toi, côté client : tu demandes des prix à trois banques et tu compares au juste prix (coût vs mid).", "vg-taker"],
    ["Positions (Book)", "Toutes tes positions d'options, avec leur delta, gamma, vega et theta.", "vg-grecques"],
    ["Grecques (Greeks)", "Tes risques par échéance : où tu es exposé si le marché bouge ou si la volatilité change, et tes limites.", "vg-grecques"],
    ["Couverture (Hedging)", "Couvre ton delta au comptant et teste les scénarios « et si ? » : banque centrale, krach éclair, crise bancaire…", "vg-couverture"],
    ["Analyse du P&L (PnL Attribution)", "D'où vient ton résultat : delta, gamma, vega, theta, couverture. Un gain de hasard n'est pas une compétence.", "vg-pnl"],
    ["Entraînement (Training)", "Ta note de session, les retours du coach, ton journal et les notions à revoir.", "vg-coach"]
  ];

  // Le parcours Vega de l'Académie (modules « vg- »), avec la progression de lecture et de quiz
  function path() {
    const mods = (M.COURSES || []).filter(c => c.id.indexOf("vg-") === 0);
    if (!mods.length) return "";
    const st = M.state || {}, ls = st.lessons || {}, qz = st.quiz || {};
    const read = c => Object.keys(ls[c.id] || {}).length / c.lessons.length;
    const done = mods.filter(c => read(c) === 1).length;
    return `<section class="glass pad vega-path">
      <div class="vp-head"><b>Le parcours Vega</b><small class="muted">${done}/${mods.length} modules lus · ${mods.reduce((a, c) => a + c.lessons.length, 0)} chapitres · ${mods.reduce((a, c) => a + c.quiz.length, 0)} questions de quiz</small></div>
      <div class="vp-grid">${mods.map((c, i) => {
        const r = read(c), q = qz[c.id];
        return `<a class="vp-i ${r === 1 ? "done" : ""}" href="#/course/${c.id}"><span>${r === 1 ? "✓" : i + 1}</span><div><b>${c.title.replace(/^Vega \d+ · /, "")}</b>
          <i style="--p:${Math.round(r * 100)}%"></i>${q != null ? `<small>Quiz ${Math.round(q * 100)} %</small>` : ""}</div></a>`;
      }).join("")}</div>
    </section>`;
  }

  M.views.vega = function (el) {
    const theme = (M.state.settings && M.state.settings.theme) || "ornoir";
    const src = `vega/index.html?embed=1&theme=${encodeURIComponent(theme)}`;
    // Vega suit la langue de l'app : français en français, anglais (la langue des salles de marché) sinon
    try {
      const appLang = (M.state && M.state.settings && M.state.settings.lang) || "fr";
      const want = appLang === "fr" || appLang === "ru" ? appLang : "en";
      if (localStorage.getItem("vega:lang:app") !== appLang || (appLang === "ru" && !localStorage.getItem("vega:ru"))) { localStorage.setItem("vega:lang", want); localStorage.setItem("vega:lang:app", appLang); if (appLang === "ru") localStorage.setItem("vega:ru", "1"); }
    } catch (e) { /* stockage bloqué : Vega garde son propre réglage */ }
    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Vega · FX Options Desk</p><h1>Dans la peau d'un trader d'options</h1>
      <p class="lede">Le simulateur du grand frère : tu tiens un desk d'options EUR/USD dans une banque. Des clients demandent des prix, le marché bouge, la volatilité s'emballe. À toi de coter, de couvrir et de garder ton book sous contrôle.</p></div>
      <div class="cta"><a class="btn gold-btn" href="${src}" target="_blank" rel="noopener" data-tip-text="Ouvre Vega dans un nouvel onglet, sur tout l'écran.">${M.icon("arrow")} Plein écran</a>
      <button class="btn line-btn" id="vega-tour" type="button" data-tip-text="Visite guidée de l'interface du desk, onglet par onglet.">${M.icon("compass")} Visite guidée</button>
      <button class="btn line-btn" id="vega-missions" type="button" data-tip-text="Exercices guidés, vérifiés automatiquement dans le desk.">${M.icon("flag")} Missions</button>
      <a class="btn line-btn" href="#/course/vg-bases" data-tip-text="Le parcours complet en 12 modules qui explique tout ce que tu fais dans Vega.">${M.icon("academy")} Le parcours Vega</a></div></div>
      ${path()}
      <details class="glass pad vega-guide">
        <summary><b>Guide des onglets</b> <small class="muted">à lire avant ta première session</small></summary>
        <div class="vega-tabs">${TABS.map(([t, d, c]) => `<a href="#/course/${c}"><b>${t}</b><p>${d}</p><small>Lire la leçon →</small></a>`).join("")}</div>
        <p class="muted small">Vega est en français ; le bouton « FR → EN » de sa barre du haut affiche les termes anglais des vraies salles de marché. Chaque panneau a un bouton « ? » qui l'explique et renvoie vers la bonne leçon. Ta session est enregistrée dans ce navigateur.</p>
      </details>
      <div class="vega-frame glass is-load">${M.waiting("mid")}<iframe src="${src}" title="Vega FX Options Desk" loading="lazy" allow="fullscreen"></iframe></div>
      ${M.disclaimer()}`;
    // Hors français : la visite guidée et les textes restés en français dans Vega passent par le traducteur de l'app
    const vf = el.querySelector(".vega-frame iframe");
    vf.addEventListener("load", () => { const p = vf.parentElement; p.classList.remove("is-load"); const g = p.querySelector(".wait-g"); if (g) g.remove(); });
    vf.addEventListener("load", () => {
      if (((M.state.settings && M.state.settings.lang) || "fr") === "fr" || !M.loadDeskLang) return;
      M.loadDeskLang(() => { try { M.i18n.applyTo(vf.contentDocument); } catch (e) { /* autre origine */ } });
    });
    // Visite guidée de l'interface de Vega (le script vit dans la page Vega, même origine)
    el.querySelector("#vega-tour").onclick = () => {
      const f = el.querySelector(".vega-frame iframe");
      try { f.scrollIntoView({ behavior: "smooth", block: "start" }); f.contentWindow.vegaTour(); }
      catch { M.toast("Vega se charge encore, réessaie dans un instant."); }
    };
    el.querySelector("#vega-missions").onclick = () => {
      const f = el.querySelector(".vega-frame iframe");
      try { f.scrollIntoView({ behavior: "smooth", block: "start" }); f.contentWindow.vegaMissions.open(); }
      catch { M.toast("Vega se charge encore, réessaie dans un instant."); }
    };
    return () => {};
  };
})();
