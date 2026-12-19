/* Trader algorithmique : page de présentation. La fonction n'existe pas encore, la page annonce les mises à jour à venir.
   Aucune date promise : l'ordre indique seulement ce qui vient d'abord. */
window.M = window.M || {};

(function () {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const UPDATES = [
    ["layers", "Créer sa stratégie sans coder", "Choisis des conditions toutes faites (RSI, croisement de moyennes, cassure) et assemble-les en règles d'entrée et de sortie, sans écrire une ligne de code."],
    ["bot", "Un robot qui trade en argent virtuel", "Ton robot applique tes règles sur les prix réels du marché, jour et nuit, avec ton portefeuille virtuel. Aucun risque réel."],
    ["shield", "Des garde-fous obligatoires", "Stop-loss, perte maximale par jour et taille de position plafonnée : le robot s'arrête tout seul si une limite est atteinte."],
    ["lab", "Test sur le passé avant de lancer", "Chaque stratégie passe d'abord par un backtest sur de vraies données, frais inclus, pour voir si elle tenait la route."],
    ["chart", "Journal et rapport de performance", "Chaque ordre du robot est expliqué : pourquoi il a acheté, pourquoi il a vendu, ce que ça a rapporté ou coûté."],
    ["trophy", "Classement des stratégies", "Compare ton robot à ceux des autres traders de QUANTORA, à risque égal."]
  ];
  const ORDER = [
    ["Les règles", "Tu choisis les conditions d'entrée et de sortie."],
    ["Le test", "Un backtest te montre ce que la stratégie aurait donné sur le passé."],
    ["Le robot virtuel", "Il tourne sur les prix réels avec de l'argent fictif."],
    ["Le bilan", "Tu lis le journal, tu corriges, tu recommences."]
  ];

  M.views.algo = function (el) {
    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">${M.icon("bot")} <span>Trader algorithmique</span></p>
        <h1>Ton robot de trading, <span class="grad">bientôt</span></h1>
        <p class="lede">Écris des règles, teste-les sur le passé, puis laisse un robot les appliquer en argent virtuel. Cette partie arrive dans les prochaines mises à jour de QUANTORA.</p>
        <p class="algo-soon">${M.icon("clock")} <span>Bientôt disponible</span></p></div></div>
      <h2 class="algo-sec">Les mises à jour à venir</h2>
      <div class="algo-grid">${UPDATES.map(u => `<div class="algo-card glass"><span class="ac-ic">${M.icon(u[0])}</span><b>${esc(u[1])}</b><p>${esc(u[2])}</p><span class="pill sm">À venir</span></div>`).join("")}</div>
      <h2 class="algo-sec">Comment ça marchera</h2>
      <ol class="algo-steps">${ORDER.map(o => `<li><div><b>${esc(o[0])}</b><span>${esc(o[1])}</span></div></li>`).join("")}</ol>
      <h2 class="algo-sec">En attendant</h2>
      <p class="muted">Tu peux déjà t'entraîner avec ce qui existe aujourd'hui.</p>
      <div class="algo-now"><a class="btn primary" href="#/lab">${M.icon("lab")} <span>Tester 4 algorithmes</span></a><a class="btn line-btn" href="#/course/algos">${M.icon("academy")} <span>Le cours sur les algos</span></a></div>
      ${M.disclaimer ? M.disclaimer() : ""}`;
  };
})();
