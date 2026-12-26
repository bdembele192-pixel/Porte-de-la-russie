/* Aide sur place : un bouton « ? » sur chaque panneau de Vega.
   Un clic ouvre une explication courte en français (ce que montre le panneau, comment le lire, quoi en faire)
   et un lien vers le chapitre du parcours Vega de l'Académie QUANTORA qui l'explique en détail.
   Ce script s'exécute avant fr.js : il repère les panneaux par leur titre anglais d'origine. */
(function () {
  'use strict';
  // titre anglais (début) → [explication, module, chapitre]
  var H = {
    // Marché
    'EUR/USD Spot': ["Le cours de l'euro en dollars, en bougies. Ajoute des indicateurs (SMA, EMA, RSI) et change l'unité de temps. Sur un desk d'options, ce graphique sert surtout à anticiper la volatilité : un marché qui accélère va faire bouger ton delta et ton gamma.", 'vg-marche', 1],
    'Market Rates': ["Les taux du dollar (rd) et de l'euro (rf), le cours à terme et les points de terme. La différence de taux explique pourquoi l'euro est plus cher à terme qu'au comptant.", 'vg-bases', 1],
    'Regime History': ["L'humeur du marché au fil du temps : calme, aversion au risque, appétit pour le risque. En aversion au risque, élargis tes prix et couvre plus souvent.", 'vg-marche', 2],
    'ATM Term Structure': ["La volatilité ATM selon l'échéance. Pentue par temps calme, inversée en crise (la vol courte monte bien plus que la longue).", 'vg-surface', 3],
    'Smile – 1M': ["La volatilité selon le prix d'exercice pour l'échéance 1 mois. Les ailes plus hautes que le centre = le marché paie pour se protéger des grands mouvements.", 'vg-surface', 0],
    // Surface de vol
    'Implied Vol Surface': ["Toutes les volatilités implicites, par échéance et par delta. C'est la « carte des prix » du desk : chaque option se price avec la vol de sa case.", 'vg-surface', 0],
    'Risk Reversals': ["RR = vol du call 25Δ − vol du put 25Δ. Négatif : les puts EUR coûtent plus cher, le marché craint une baisse de l'euro.", 'vg-surface', 1],
    'Butterflies': ["BF = moyenne des ailes 25Δ − vol ATM. Plus il est haut, plus le marché paie pour les grands mouvements.", 'vg-surface', 1],
    // Demandes clients
    'No Active RFQ': ["Ici arrivent les demandes de prix des clients. Lis le sens (si le client achète, tu vends), regarde la juste valeur, ajoute ton écart, vérifie « Book après le trade », puis envoie ton prix ou passe.", 'vg-rfq', 0],
    'RFQ History': ["Toutes tes demandes : gagnées, perdues, passées, expirées, et l'avantage de P&L de chacune. Si tu gagnes presque tout, tes prix sont trop bas.", 'vg-rfq', 3],
    // Calculateur
    'Option Pricer': ["Calcule le juste prix d'une option ou d'une stratégie avec le modèle de Garman-Kohlhagen : spot, strike, échéance, deux taux et volatilité. « Vol imposée » te laisse tester ta propre vol.", 'vg-pricer', 0],
    'Greeks Output': ["Les grecques de l'option calculée : delta (direction), gamma (vitesse du delta), vega (sensibilité à la vol), theta (coût du temps), rho (taux). N(d2) = probabilité de finir dans la monnaie.", 'vg-pricer', 2],
    // Mes demandes
    'Send RFQ to Dealers': ["Toi, côté client : choisis un produit et demande un prix à trois banques. Utile pour couvrir un risque de ton book qu'aucun client ne t'apporte.", 'vg-taker', 0],
    'Theoretical Value': ["Le juste prix du produit demandé. Il te sert à mesurer ce que l'exécution te coûte (coût vs mid).", 'vg-taker', 1],
    'Book Impact Preview': ["Ce que deviendraient tes grecques si tu exécutais ce trade. Vérifie qu'il réduit bien le risque que tu veux couvrir.", 'vg-taker', 0],
    'LIVE DEALER QUOTES': ["Les prix des banques. Pour acheter, prends le meilleur prix de vente ; pour vendre, le meilleur prix d'achat.", 'vg-taker', 1],
    'My Trades (Taker)': ["Tes trades en tant que client, avec le coût par rapport au juste prix. Moins de 1 pip du mid = excellente exécution.", 'vg-taker', 1],
    'Dealer Market Intelligence': ["Les habitudes de chaque banque et le conseil du moment selon le régime. En aversion au risque, découpe tes ordres.", 'vg-taker', 2],
    // Positions
    'Trading Book': ["Chaque option de ton book avec ses grecques. Au départ, Vega te confie 7 positions : ton premier travail est de comprendre ce que ce book craint.", 'vg-grecques', 0],
    'Portfolio Summary': ["Le total de tes risques : delta net (en €), gamma, vega et theta. Un book sain a des grecques que tu peux expliquer en une phrase.", 'vg-grecques', 0],
    'Spot Hedge History': ["Toutes tes couvertures au comptant : sens, montant, cours, delta avant et après.", 'vg-couverture', 0],
    // Grecques
    'Book Deformation vs Spot': ["Comment ton delta, ton gamma et ton vega changeraient si le spot bougeait maintenant (vol et temps constants). Regarde-le avant chaque gros trade.", 'vg-grecques', 5],
    'P&L Profile vs Spot': ["Ton gain ou ta perte latents selon le niveau du spot, tout de suite. Une courbe en cloche inversée = tu es vendeur de gamma.", 'vg-grecques', 2],
    'Spot Deformation Table': ["Le même calcul sous forme de tableau : delta et P&L pour plusieurs niveaux de spot.", 'vg-grecques', 5],
    'Greek Risk Limits': ["Tes limites de risque, comme sur un vrai desk. Quand une grecque approche de sa limite, couvre-toi avant de la dépasser.", 'vg-grecques', 5],
    'Book Risk Explanation': ["Ton risque expliqué en phrases : ce que tu gagnes ou perds si le spot ou la vol bougent, et les niveaux où recouvrir.", 'vg-grecques', 1],
    'Snapshot Compare': ["Compare deux photos de ton book pour voir ce qu'un trade ou un mouvement de marché a changé.", 'vg-couverture', 4],
    'Greeks Bucketing': ["Tes risques rangés par échéance. Une case rouge vif = risque concentré : c'est là qu'il faut agir en premier.", 'vg-grecques', 5],
    'Aggregate Greeks by Tenor': ["Le total de chaque grecque par échéance. Un vega nul au total peut cacher +5 000 $ sur 1 an et −5 000 $ sur 1 semaine.", 'vg-surface', 3],
    // Couverture
    'Delta Hedging': ["Ramène ton delta à zéro (ou à moitié) en achetant ou vendant des euros au comptant. Ça ne réduit ni le gamma, ni le vega, ni le theta.", 'vg-couverture', 0],
    'Gamma Scalping Module': ["Si tu es acheteur de gamma, recouvre ton delta à chaque mouvement pour encaisser la convexité. Ce module te donne le seuil de recouvrement et le coût du temps à battre.", 'vg-couverture', 2],
    'Gamma vs Theta P&L': ["Les deux faces de la même pièce : ce que le mouvement te rapporte (gamma) contre ce que le temps te coûte (theta), ou l'inverse si tu es vendeur.", 'vg-grecques', 3],
    'Limit Orders': ["Prépare une couverture qui se déclenche à un niveau : « vendre 2 M€ si l'EUR/USD touche 1,0900 ».", 'vg-couverture', 4],
    'Hedge Proposals': ["Trois couvertures proposées avec leurs avantages et leurs limites : au comptant, par option ATM, ou calendaire entre deux échéances.", 'vg-couverture', 1],
    // Analyse du P&L
    'PnL Attribution': ["Ton résultat découpé par source : delta, gamma, vega, theta, vanna, volga, couverture, résidu. Un gain qui vient du delta est un pari, pas une compétence.", 'vg-pnl', 0],
    'PnL by Trade': ["Le résultat de chaque opération depuis qu'elle est dans le book.", 'vg-pnl', 2],
    'PnL by Strategy Type': ["Le résultat par famille de produits : vanilles, straddles, spreads… Pour savoir ce que tu gères bien et mal.", 'vg-pnl', 2],
    // Entraînement
    'Session Score': ["Ta note de session : qualité des prix, respect des limites, discipline de couverture, qualité d'exécution.", 'vg-coach', 0],
    'Feedback': ["Les retours du coach, filtrables : tenue de marché ou trades en preneur.", 'vg-coach', 0],
    'Taker Trade Analysis': ["Chaque trade que tu as fait auprès des banques, avec son coût vs mid et son effet sur tes grecques.", 'vg-taker', 3],
    'Taker Execution Stats': ["Tes statistiques d'exécution côté client : coût moyen, meilleures banques.", 'vg-taker', 1],
    'Greeks Impact – Taker vs MM': ["Ce que tes trades de client et tes trades de teneur de marché ont fait à tes grecques.", 'vg-taker', 0],
    'Concepts to Review': ["Les notions où tu as fait des erreurs. Chaque notion a son chapitre dans le parcours Vega.", 'vg-coach', 3],
    'Session Journal': ["Ton journal : pour chaque trade, ton avantage, ta raison et ton risque. Relis-le en fin de journée.", 'vg-coach', 1],
    'What-If Scenario Analysis': ["Teste ton book : spot de −2 % à +2 %, vol de −1 à +3 points, choc de skew. Regarde toujours « spot −1 % et vol +1 ».", 'vg-couverture', 3],
    'Book Explainer': ["Une analyse de ton book en phrases : plus gros risque, niveaux critiques, coût du temps.", 'vg-grecques', 0],
    'End of Day Report': ["Le bilan de ta journée : P&L, attribution, trades, respect des limites.", 'vg-coach', 2],
    'Macro Event History': ["Les annonces passées et leur effet sur le spot et la vol.", 'vg-marche', 3],
    'RR/BF History': ["L'évolution du risk reversal et du butterfly : comment la peur du marché a changé.", 'vg-surface', 2],
    'Greek Limit Settings': ["Règle tes propres limites de risque pour t'entraîner avec plus ou moins de marge.", 'vg-grecques', 5]
  };
  var COURSE = {
    'vg-bases': 'Vega 1 · Les options de change', 'vg-marche': 'Vega 2 · Marché', 'vg-surface': 'Vega 3 · Surface de vol', 'vg-pricer': 'Vega 4 · Calculateur',
    'vg-rfq': 'Vega 5 · Demandes clients', 'vg-taker': 'Vega 6 · Mes demandes', 'vg-grecques': 'Vega 7 · Grecques', 'vg-couverture': 'Vega 8 · Couverture',
    'vg-pnl': 'Vega 9 · Analyse du P&L', 'vg-coach': 'Vega 10 · Entraînement'
  };

  function find(t) {
    t = (t || '').replace(/\s+/g, ' ').trim();
    var RT = window.vegaRuTexts;
    for (var k in H) if (t.indexOf(k) === 0) return RT && RT.help[k] ? [RT.help[k], H[k][1], H[k][2]] : H[k];
    return null;
  }
  // Ouvre un chapitre de l'Académie : dans QUANTORA si Vega y est intégré, sinon dans un nouvel onglet
  function openLesson(id, k) {
    var hash = '#/course/' + id + '/' + k;
    try { if (window.parent !== window && window.parent.M && window.parent.location) { window.parent.location.hash = hash; return; } } catch (e) {}
    window.open('../index.html' + hash, '_blank', 'noopener');
  }
  window.vegaOpenLesson = openLesson;

  var L = window.vegaL || function (s) { return s; };
  var pop = null;
  function close() { if (pop) { pop.remove(); pop = null; QVoix.stop(); } }
  function show(btn, h) {
    close();
    pop = document.createElement('div');
    pop.className = 'vh-pop'; pop.setAttribute('data-no-tr', ''); pop.setAttribute('role', 'dialog');
    var p = document.createElement('p'); p.textContent = h[0];
    var a = document.createElement('button'); a.type = 'button'; a.className = 'vh-go';
    var RT = window.vegaRuTexts;
    a.textContent = L('📖 Lire la leçon : ') + ((RT ? RT.course : COURSE)[h[1]] || L('Académie')) + L(', chapitre ') + (h[2] + 1);
    a.onclick = function () { openLesson(h[1], h[2]); close(); };
    var x = document.createElement('button'); x.type = 'button'; x.className = 'vh-x'; x.textContent = '×'; x.setAttribute('aria-label', L('Fermer')); x.onclick = close;
    pop.appendChild(x); pop.appendChild(p); pop.appendChild(a);
    var v = QVoix.button('vh-go', L('Écouter'), function () { return [h[0]]; }, L('Aide du desk')); v.style.marginLeft = '8px'; pop.appendChild(v);
    if (QVoix.wants()) QVoix.say([h[0]], L('Aide du desk'), v);
    document.body.appendChild(pop);
    var r = btn.getBoundingClientRect(), w = Math.min(320, innerWidth - 20);
    pop.style.width = w + 'px';
    pop.style.left = Math.max(10, Math.min(r.left - w / 2, innerWidth - w - 10)) + 'px';
    var top = r.bottom + 8; if (top + pop.offsetHeight > innerHeight - 10) top = Math.max(10, r.top - pop.offsetHeight - 8);
    pop.style.top = top + 'px';
  }

  function decorate(root) {
    var list = (root || document).querySelectorAll('.card-title');
    for (var i = 0; i < list.length; i++) {
      var t = list[i];
      if (t.dataset.vh) continue;
      var h = find(t.dataset.vhSrc || t.textContent);
      t.dataset.vh = '1';
      if (!h) continue;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'vh-btn'; b.textContent = '?'; b.setAttribute('data-no-tr', '');
      b.setAttribute('aria-label', L('Explication de ce panneau'));
      (function (h, b) { b.onclick = function (e) { e.stopPropagation(); show(b, h); }; })(h, b);
      t.appendChild(b);
    }
  }

  var css = document.createElement('style');
  css.textContent = '.vh-btn{margin-left:6px;width:17px;height:17px;border-radius:50%;border:1px solid var(--accent-yellow,#E8B84A);background:transparent;color:var(--accent-yellow,#E8B84A);font:700 10.5px/15px system-ui,sans-serif;cursor:pointer;padding:0;vertical-align:middle;opacity:.8}' +
    '.vh-btn:hover,.vh-btn:focus-visible{opacity:1;background:var(--accent-yellow,#E8B84A);color:#111}' +
    '.vh-pop{position:fixed;z-index:99998;background:var(--bg-1,#14110d);color:var(--text-0,#f6efe4);border:1px solid var(--accent-yellow,#E8B84A);border-radius:10px;padding:12px 14px 12px;box-shadow:0 12px 40px rgba(0,0,0,.5);font:13px/1.5 system-ui,sans-serif;text-transform:none;letter-spacing:0}' +
    '.vh-pop p{margin:0 18px 10px 0;color:var(--text-1,#cbbfae)}.vh-x{position:absolute;top:6px;right:8px;background:none;border:0;color:inherit;font-size:18px;cursor:pointer}' +
    '.vh-go{display:block;width:100%;text-align:left;padding:7px 10px;border-radius:7px;border:1px solid var(--border,#444);background:var(--bg-2,#1c1813);color:var(--accent-yellow,#E8B84A);cursor:pointer;font:600 12.5px system-ui,sans-serif}';
  document.head.appendChild(css);

  // Repère les titres d'origine (anglais) avant toute traduction, puis suit les panneaux ajoutés plus tard
  var all = document.querySelectorAll('.card-title');
  for (var i = 0; i < all.length; i++) all[i].dataset.vhSrc = all[i].textContent;
  decorate(document);
  new MutationObserver(function (l) {
    for (var i = 0; i < l.length; i++) for (var j = 0; j < l[i].addedNodes.length; j++) {
      var n = l[i].addedNodes[j];
      if (n.nodeType !== 1) continue;
      var ts = n.matches && n.matches('.card-title') ? [n] : n.querySelectorAll ? n.querySelectorAll('.card-title:not([data-vh-src])') : [];
      for (var k = 0; k < ts.length; k++) if (!ts[k].dataset.vhSrc) ts[k].dataset.vhSrc = ts[k].textContent;
      decorate(n.parentNode || document);
    }
  }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('click', function (e) { if (pop && !pop.contains(e.target)) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();
