/* Visite guidée de Vega (en français) : met en lumière chaque zone de l'interface du desk, ouvre l'onglet
   correspondant et explique à quoi il sert et quoi y faire. Lancée à la première ouverture, relançable par le
   bouton « Visite guidée » (dans Vega et dans la page Vega Desk de QUANTORA) ou par window.vegaTour(). */
(function () {
  var KEY = 'vega:tourDone';
  var STEPS = [
    { t: 'Bienvenue sur le desk 👋', d: "Tu es teneur de marché sur les options EUR/USD dans une banque. En 2 minutes, je te montre chaque zone du desk. Tout est en français ; le bouton « FR → EN » affiche les termes anglais des vraies salles de marché. Chaque panneau a un bouton « ? » qui l'explique, et le bouton « 🎯 Missions » te propose des exercices guidés." },
    { s: '#tb-spot', t: 'Spot EUR/USD', d: "Le cours de l'euro en dollars, qui bouge en continu. À côté : la variation, le forward (cours à terme) et la volatilité réalisée." },
    { s: '#tb-atm1m', t: 'Volatilité du marché', d: "ATM 1M : la volatilité implicite à 1 mois, le « prix » des options. RR (risk reversal) : les calls sont-ils plus chers que les puts ?" },
    { s: '#tb-pnl', t: 'Ton résultat et ton risque', d: "P&L : ce que tu gagnes ou perds depuis le début. Delta : ton exposition au mouvement de l'euro. Garde-le proche de zéro." },
    { s: '#sim-controls', t: 'Le temps de la simulation', d: "Pause, temps réel ou accéléré (×5, ×10). À droite : sauvegarder ta session, les actualités, le « What-If » et le rapport de fin de journée." },
    { s: '.tab[data-tab="market"]', tab: 'market', t: 'Marché (Market)', d: "Le graphique EUR/USD, les indicateurs et les annonces qui font bouger les cours. Commence toujours ici pour sentir le marché." },
    { s: '.tab[data-tab="volsurface"]', tab: 'volsurface', t: 'Surface de vol (Vol Surface)', d: "Le smile, le skew et la structure par échéance. C'est la « matière première » de tes prix d'options." },
    { s: '.tab[data-tab="rfq"]', tab: 'rfq', t: 'Demandes clients (Client RFQ)', d: "Un client veut acheter ou vendre une option. Tu cotes un prix d'achat et un prix de vente. Trop cher, il part ; trop bon marché, tu perds de l'argent." },
    { s: '.tab[data-tab="pricer"]', tab: 'pricer', t: 'Calculateur (Pricer)', d: "Calcule le juste prix d'une option ou d'une stratégie (modèle de Garman-Kohlhagen) avant de répondre au client." },
    { s: '.tab[data-tab="myrfq"]', tab: 'myrfq', t: 'Mes demandes (My RFQ) : toi, côté client', d: "Inverse les rôles : demande des prix à plusieurs banques et compare-les au juste prix (« cost vs mid »)." },
    { s: '.tab[data-tab="book"]', tab: 'book', t: 'Positions (Book)', d: "Toutes les options que tu as traitées, avec leurs grecques. C'est ton portefeuille de risques." },
    { s: '.tab[data-tab="greeks"]', tab: 'greeks', t: 'Grecques (Greeks) : où est ton risque', d: "Delta, gamma, vega, theta par échéance et par strike, avec tes limites. Une case rouge = un risque à réduire." },
    { s: '.tab[data-tab="hedging"]', tab: 'hedging', t: 'Couverture (Hedging)', d: "Couvre ton delta au comptant et teste les chocs : banque centrale, flash crash, crise bancaire. Le bon trader se protège avant la tempête." },
    { s: '.tab[data-tab="pnl"]', tab: 'pnl', t: 'Analyse du P&L (PnL Attribution)', d: "D'où vient ton gain ou ta perte : delta, gamma, vega, theta, couverture. Un gain dû au hasard n'est pas une compétence." },
    { s: '.tab[data-tab="training"]', tab: 'training', t: 'Entraînement (Training) : ta note et le coach', d: "Ta note de session, les conseils du coach et les notions à revoir. Reviens-y à la fin de chaque session." },
    { s: '#focus-btn', t: 'Mode focus', d: "Masque les menus pour te concentrer sur le panneau ouvert. Pratique sur petit écran." },
    { t: 'À toi de jouer 🚀', d: "Méthode conseillée : Marché → réponds à 3 demandes clients avec le Calculateur → vérifie tes Grecques → couvre-toi dans Couverture → lis ton Analyse du P&L. Pour apprendre pas à pas, ouvre « Missions » en bas à droite. Le bouton FR → EN dans la barre du haut affiche les termes anglais des vraies salles de marché." }
  ];
  var L = window.vegaL || function (s) { return s; };
  if (window.vegaRuTexts) window.vegaRuTexts.tour.forEach(function (x, k) { if (STEPS[k]) { STEPS[k].t = x[0]; STEPS[k].d = x[1]; } });
  var i = 0, ui = null;
  var $ = function (q) { return document.querySelector(q); };
  var visible = function (el) { if (!el) return false; var r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden'; };

  function css() {
    if ($('#vt-style')) return;
    var s = document.createElement('style'); s.id = 'vt-style';
    s.textContent = '.vt{position:fixed;inset:0;z-index:99999;pointer-events:none}' +
      '.vt-spot{position:fixed;border-radius:8px;box-shadow:0 0 0 9999px rgba(0,0,0,.62),0 0 0 2px var(--accent-yellow,#E8B84A);transition:all .25s;pointer-events:none}' +
      '.vt-card{position:fixed;pointer-events:auto;max-width:340px;background:var(--bg-1,#14110d);color:var(--text-0,#f6efe4);border:1px solid var(--accent-yellow,#E8B84A);border-radius:12px;padding:14px 16px;box-shadow:0 18px 50px rgba(0,0,0,.5);font-family:inherit}' +
      '.vt-card.center{left:50%!important;top:50%!important;transform:translate(-50%,-50%)}' +
      '.vt-card h3{margin:2px 0 6px;font-size:16px}.vt-card p{margin:0 0 12px;font-size:13.5px;line-height:1.5;color:var(--text-1,#cbbfae)}' +
      '.vt-n{font-size:11px;color:var(--text-3,#93887a)}.vt-a{display:flex;gap:6px;align-items:center}.vt-a span{flex:1}' +
      '.vt-a button{padding:5px 10px;border-radius:6px;border:1px solid var(--border,#444);background:transparent;color:inherit;cursor:pointer;font-size:12px}' +
      '.vt-a button.p{background:var(--accent-yellow,#E8B84A);color:#111;border-color:transparent;font-weight:700}.vt-a button:disabled{opacity:.4}' +
      '#vt-launch{position:fixed;right:14px;bottom:14px;z-index:9000;padding:7px 12px;border-radius:99px;border:1px solid var(--accent-yellow,#E8B84A);background:var(--bg-1,#14110d);color:var(--accent-yellow,#E8B84A);font-size:12px;font-weight:700;cursor:pointer}' +
      '@media (max-width:700px){.vt-card{max-width:calc(100vw - 24px)}}';
    document.head.appendChild(s);
  }

  // Lit la carte affichée, une fois traduite
  var wait = 0;
  function speak() { clearTimeout(wait); QVoix.stop(); wait = setTimeout(function () { var c = ui && ui.querySelector('.vt-card'); if (c) QVoix.say([c.querySelector('h3').textContent, c.querySelector('p').textContent], L('Visite guidée')); }, 450); }
  function place() {
    var st = STEPS[i], el = st.s ? $(st.s) : null, spot = ui.querySelector('.vt-spot'), card = ui.querySelector('.vt-card');
    if (st.tab && typeof window.showTab === 'function') { try { window.showTab(st.tab); } catch (e) {} }
    card.querySelector('.vt-n').textContent = (i + 1) + ' / ' + STEPS.length;
    card.querySelector('h3').textContent = st.t;
    card.querySelector('p').textContent = st.d;
    card.querySelector('[data-prev]').disabled = i === 0;
    card.querySelector('[data-next]').textContent = i === STEPS.length - 1 ? L('Terminer ✓') : L('Suivant →');
    if (!el || !visible(el)) { spot.style.cssText = 'left:50%;top:50%;width:0;height:0'; card.className = 'vt-card center'; card.style.left = card.style.top = ''; return; }
    el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    var r = el.getBoundingClientRect(), pad = 5;
    spot.style.cssText = 'left:' + (r.left - pad) + 'px;top:' + (r.top - pad) + 'px;width:' + (r.width + pad * 2) + 'px;height:' + (r.height + pad * 2) + 'px';
    card.className = 'vt-card';
    var cw = Math.min(340, innerWidth - 24), ch = card.offsetHeight || 170;
    // À droite de l'élément s'il y a la place (onglets du menu de gauche), sinon dessous ou dessus
    var left, top;
    if (r.right + 16 + cw < innerWidth) { left = r.right + 16; top = Math.min(Math.max(12, r.top - 10), innerHeight - ch - 12); }
    else { left = Math.min(Math.max(12, r.left + r.width / 2 - cw / 2), innerWidth - cw - 12); top = r.bottom + 12; if (top + ch > innerHeight - 12) top = Math.max(12, r.top - ch - 12); }
    card.style.left = left + 'px'; card.style.top = top + 'px'; card.style.width = cw + 'px';
  }
  function go(d) {
    var n = i + d;
    while (n > 0 && n < STEPS.length - 1 && STEPS[n].s && !STEPS[n].tab && !visible($(STEPS[n].s))) n += d || 1;
    if (n >= STEPS.length) return end(true);
    if (n < 0) return;
    i = n; place(); if (QVoix.wants()) speak();
  }
  function key(e) { if (!ui) return; if (e.key === 'Escape') end(false); if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') go(-1); }
  function end(done) {
    if (!ui) return;
    ui.remove(); ui = null; QVoix.stop();
    document.removeEventListener('keydown', key); window.removeEventListener('resize', place);
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
    try { if (typeof window.showTab === 'function') window.showTab('market'); } catch (e) {}
    try { if (done && window.parent !== window && window.parent.M && window.parent.M.toast) window.parent.M.toast(L('Visite de Vega terminée : bonne session 🚀'), 'win'); } catch (e) {}
  }
  window.vegaTour = function () {
    if (ui) return;
    css(); i = 0;
    ui = document.createElement('div'); ui.className = 'vt';
    ui.innerHTML = '<div class="vt-spot"></div><div class="vt-card" role="dialog" aria-live="polite"><span class="vt-n"></span><h3></h3><p></p>' +
      '<div class="vt-a"><button data-skip>' + L('Passer') + '</button><span></span><button data-prev>' + L('← Retour') + '</button><button class="p" data-next>' + L('Suivant →') + '</button></div></div>';
    document.body.appendChild(ui);
    var vb = QVoix.toggle('', L('Voix'), speak); ui.querySelector('.vt-a').insertBefore(vb, ui.querySelector('.vt-a span'));
    ui.querySelector('[data-skip]').onclick = function () { end(false); };
    ui.querySelector('[data-prev]').onclick = function () { go(-1); };
    ui.querySelector('[data-next]').onclick = function () { go(1); };
    document.addEventListener('keydown', key); window.addEventListener('resize', place);
    place(); if (QVoix.wants()) speak();
  };
  function init() {
    css();
    var b = document.createElement('button'); b.id = 'vt-launch'; b.type = 'button'; b.textContent = L('? Visite guidée');
    b.onclick = function () { window.vegaTour(); };
    document.body.appendChild(b);
    var done = false; try { done = localStorage.getItem(KEY) === '1'; } catch (e) {}
    if (!done) setTimeout(window.vegaTour, 900);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
