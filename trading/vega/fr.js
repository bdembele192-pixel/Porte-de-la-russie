/* Vega en français.
   Le simulateur est écrit en anglais, la langue des salles de marché. Cette couche traduit à l'affichage tout ce
   que l'utilisateur lit (libellés, messages des clients, coach, événements macro, rapports), sans toucher à la
   logique du simulateur. Le bouton « FR / EN » en bas à gauche rebascule en anglais pour apprendre le jargon réel.
   Choix stocké dans localStorage « vega:lang » (fr par défaut). */
(function () {
  'use strict';
  var KEY = 'vega:lang';
  var RU = window.VEGA_RU;
  var lang = 'fr';
  try { lang = localStorage.getItem(KEY) || 'fr'; } catch (e) {}

  // ---------- Libellés exacts (texte entier d'un nœud) ----------
  var D = {
    // Onglets et titres
    'Market': 'Marché', 'Vol Surface': 'Surface de vol', 'Client RFQ': 'Demandes clients', 'Pricer': 'Calculateur',
    'My RFQ': 'Mes demandes', 'Book': 'Positions', 'Greeks': 'Grecques', 'Hedging': 'Couverture',
    'PnL Attribution': 'Analyse du P&L', 'Training': 'Entraînement', 'Focus mode': 'Mode focus',
    'FX Options Desk · EUR/USD': 'Desk d’options de change · EUR/USD',
    'Implied Vol Surface – EUR/USD': 'Surface de volatilité implicite – EUR/USD',
    'Trading Book – EUR/USD Options': 'Positions – options EUR/USD',
    'Option Pricer – GK Model': 'Calculateur d’options – modèle Garman-Kohlhagen',
    'PnL Attribution – Session': 'Analyse du P&L – session',
    'Greeks Bucketing – Heatmap by Tenor': 'Grecques par échéance – carte de chaleur',
    'Aggregate Greeks by Tenor': 'Grecques cumulées par échéance',
    'Greeks Impact – Taker vs MM': 'Impact sur les grecques – preneur vs teneur de marché',
    'Taker Trade Analysis – Broker Trades': 'Analyse des achats en preneur – trades auprès des banques',
    'Taker Execution Stats': 'Statistiques d’exécution (preneur)',
    'Book Deformation vs Spot – Instant T (Vol & Time Constant)': 'Déformation du book selon le spot – instant t (vol et temps constants)',
    'P&L Profile vs Spot – Instant T': 'Profil de P&L selon le spot – instant t',
    'Book Explainer – AI Analysis': 'Explication du book – analyse automatique',
    'Book Impact Preview': 'Aperçu de l’impact sur le book', 'Book Risk Explanation': 'Explication du risque du book',
    'Dealer Market Intelligence': 'Ce que voient les banques', 'Macro Event History': 'Historique des événements macro',
    'Gamma Scalping Module': 'Module de gamma scalping', 'Greek Limit Settings': 'Réglage des limites de risque',
    'Greek Risk Limits': 'Limites de risque (grecques)', 'Hedge Proposals (Auto-Generated)': 'Propositions de couverture (automatiques)',
    'What-If Scenario Analysis': 'Scénarios « et si ? »', 'Spot Deformation Table': 'Tableau de déformation selon le spot',
    'Spot Hedge History': 'Historique des couvertures au comptant', 'Snapshot Compare': 'Comparer les photos du book',
    'Snapshots at key spot levels': 'Photos du book à des niveaux clés du spot', 'Session Journal': 'Journal de session',
    'Session Score': 'Note de la session', 'SESSION RATING': 'NIVEAU DE LA SESSION', 'Concepts to Review': 'Notions à revoir',
    'Feedback': 'Retours du coach', 'End of Day Report': 'Rapport de fin de journée', 'EOD REPORT': 'RAPPORT DU JOUR',
    'Portfolio Summary': 'Résumé du portefeuille', 'PnL by Strategy Type': 'P&L par type de stratégie', 'PnL by Trade': 'P&L par opération',
    'Gamma vs Theta P&L': 'P&L gamma vs theta', 'Theta vs Gamma': 'Theta vs gamma', 'RR/BF History': 'Historique RR / BF',
    'Regime History': 'Historique des régimes', 'RFQ History': 'Historique des demandes', 'LIVE DEALER QUOTES': 'PRIX DES BANQUES EN DIRECT',
    'Limit Orders – Spot': 'Ordres à cours limité – spot', 'Market Rates': 'Taux du marché', 'ATM Term Structure': 'Structure par échéance (ATM)',
    'Smile – 1M': 'Smile – 1 mois', 'Greeks Output': 'Résultats : grecques', 'QUICK SCENARIOS': 'SCÉNARIOS RAPIDES',
    'INCOMING CLIENT RFQ': 'DEMANDE CLIENT EN COURS', 'You are the TAKER': 'Ici, tu es le PRENEUR (client)',
    'Journal – why this trade?': 'Journal – pourquoi ce trade ?', 'Focus Areas Based on Your Session:': 'Points à travailler d’après ta session :',
    'Delta – Exposition Directionnelle': 'Delta – exposition directionnelle', 'Gamma – Convexite': 'Gamma – convexité',
    'Theta – Erosion Temporelle': 'Theta – érosion du temps', 'Vega – Sensibilite a la Volatilite Implicite': 'Vega – sensibilité à la volatilité implicite',
    'Vanna – dDelta/dVol (Sensibilite Croisee Spot x Vol)': 'Vanna – dDelta/dVol (sensibilité croisée spot × vol)',
    'Volga – Convexite par Rapport a la Vol': 'Volga – convexité par rapport à la vol',
    // Boutons
    '+ ADD TO BOOK': '+ AJOUTER AU BOOK', '+ PLACE ORDER': '+ PASSER L’ORDRE', '+ Take Snapshot': '+ Prendre une photo',
    'GENERATE CLIENT RFQ': 'FAIRE VENIR UN CLIENT', 'REQUEST QUOTES FROM DEALERS': 'DEMANDER DES PRIX AUX BANQUES',
    'Send RFQ to Dealers': 'Envoyer la demande aux banques', 'EXECUTE': 'EXÉCUTER', 'EXPLAIN BOOK': 'EXPLIQUER LE BOOK',
    'PASS': 'PASSER', 'PAUSE': 'PAUSE', 'SAVE': 'SAUVER', 'Save': 'Enregistrer', 'LOAD': 'CHARGER', 'Cancel': 'Annuler', 'Skip': 'Passer',
    'CLOSE': 'FERMER', '✕ CLOSE': '✕ FERMER', '↺ REFRESH': '↺ ACTUALISER', '▶ LIVE': '▶ DIRECT', '→ OPEN': '→ OUVRIR', 'NOW': 'MAINTENANT',
    '▸ 50% PARTIAL HEDGE': '▸ COUVRIR 50 %', '▸ FULL DELTA HEDGE': '▸ COUVRIR TOUT LE DELTA', '▸ QUOTE': '▸ COTER',
    'SNAPSHOT': 'PHOTO', 'NEWS': 'ACTUS', 'Real Time': 'Temps réel', 'Adjust sliders above': 'Règle les curseurs ci-dessus',
    'BUY EUR': 'ACHETER EUR', 'SELL EUR': 'VENDRE EUR', '+BUY': '+ACHAT', '+SELL': '+VENTE', 'Buy': 'Acheter', 'Sell': 'Vendre',
    // Colonnes et petits libellés
    'Action': 'Action', 'After': 'Après', 'All': 'Tout', 'Amount': 'Montant', 'Analysis': 'Analyse', 'Ask': 'Vente (ask)', 'Bid': 'Achat (bid)',
    'Avg Spread Captured': 'Écart moyen gagné', 'B/O Spread (bps)': 'Écart achat/vente (pb)', 'Break-even Move': 'Mouvement d’équilibre',
    'CALM': 'CALME', 'RISKOFF': 'AVERSION AU RISQUE', 'CLIENT ASK (BUY)': 'PRIX DE VENTE (le client achète)', 'CLIENT BID (SELL)': 'PRIX D’ACHAT (le client vend)',
    'Call': 'Call', 'Put': 'Put', 'Call Bid': 'Achat call', 'Put Bid': 'Achat put', 'Call delta (undiscounted)': 'Delta du call (non actualisé)',
    'Component': 'Composante', 'Convexity': 'Convexité', 'Corporate Treasury · low': 'Trésorerie d’entreprise · peu informé',
    'Cost vs Mid': 'Coût vs mid', 'vs Mid': 'vs mid', 'Count': 'Nombre', 'Current': 'Actuel', 'Current spot:': 'Spot actuel :',
    'Daily Theta Cost': 'Coût du temps par jour', 'Day 0': 'Jour 0', 'Dealer': 'Banque', 'Dealing': 'Négociation', 'Description': 'Description',
    'Delta After': 'Delta après', 'Delta Before': 'Delta avant', 'Delta P&L': 'P&L delta', 'Delta PnL': 'P&L delta', 'Delta Spot': 'Delta spot',
    'Delta Hedging': 'Couverture du delta', 'Delta management': 'Gestion du delta', 'Hedging discipline': 'Discipline de couverture',
    'Dir': 'Sens', 'EST. BOOK PNL': 'P&L ESTIMÉ DU BOOK', 'Est. P&L': 'P&L estimé', 'Event': 'Événement', 'Expiry': 'Échéance',
    'FAIR VALUE': 'JUSTE VALEUR', 'Fair': 'Juste', 'Fair Val': 'Juste val.', 'Fair Value': 'Juste valeur', 'Flatter': 'Plus plat', 'Steeper': 'Plus pentu',
    'Forward 1M': 'Terme 1 mois', 'Fwd 1M': 'Terme 1M', 'Fwd Pts': 'Points de terme', 'Full notional': 'Nominal complet',
    'G/T Ratio': 'Ratio gamma/theta', 'GK Model:': 'Modèle GK :', 'Gamma P&L': 'P&L gamma', 'Gamma P&L per 1%': 'P&L gamma pour 1 %',
    'Garman-Kohlhagen mid price': 'Prix milieu Garman-Kohlhagen', 'Greek': 'Grecque', 'Greeks bucketing': 'Grecques par échéance',
    'Gross Premium': 'Prime brute', 'Hedge': 'Couverture', 'Hedge Actions': 'Actions de couverture', 'Hedge Needed': 'Couverture nécessaire',
    'Hedge P&L': 'P&L de couverture', 'Hedge PnL': 'P&L de couverture', 'Hedge Position': 'Position de couverture', 'High': 'Élevé', 'Low': 'Faible',
    'History': 'Historique', 'IV / RV ratio': 'Ratio vol implicite / réalisée', 'Limit': 'Limite', 'LIMITS': 'LIMITES', 'LONG': 'ACHETEUR',
    'SHORT': 'VENDEUR', 'Long Δ': 'Δ acheteur', 'Market Making': 'Tenue de marché', 'Max gain:': 'Gain max :', '| Max loss:': '| Perte max :',
    'Metric': 'Indicateur', 'Mid + 2.5bps': 'Mid + 2,5 pb', 'Mid - 2.5bps': 'Mid − 2,5 pb', 'MtM PnL': 'P&L latent', 'My Trades (Taker)': 'Mes trades (preneur)',
    'N(d1) = delta hedge ratio': 'N(d1) = ratio de couverture delta', 'NOTIONAL': 'NOMINAL', 'Notional': 'Nominal', 'Notional (M EUR)': 'Nominal (M EUR)',
    'Notional (M)': 'Nominal (M)', 'NOVICE': 'DÉBUTANT', 'Net Delta': 'Delta net', 'Net Delta (EUR)': 'Delta net (EUR)', 'Net Gamma $/1%': 'Gamma net $/1 %',
    'Net Gamma (EUR)': 'Gamma net (EUR)', 'Net Premium': 'Prime nette', 'Net Theta /day': 'Theta net /jour', 'Net Theta/day ($)': 'Theta net/jour ($)',
    'Net Vega': 'Vega net', 'Net Vega /1%': 'Vega net /1 %', 'Neutral': 'Neutre', 'No Active RFQ': 'Aucune demande en cours',
    'No broker trades yet – use My RFQ to execute taker trades': 'Pas encore de trade auprès des banques : utilise « Mes demandes » pour acheter en preneur',
    'No open orders': 'Aucun ordre en attente', 'No snapshots yet. Press SNAPSHOT in the toolbar above.': 'Pas encore de photo. Appuie sur PHOTO dans la barre du haut.',
    'No taker trades yet.': 'Pas encore de trade en preneur.', 'Now:': 'Maintenant :', 'Open': 'Ouvert', 'PAUSED – Book frozen': 'EN PAUSE – book figé',
    'Per Pip': 'Par pip', 'PnL Edge': 'Avantage de P&L', 'PnL Live': 'P&L en direct', 'PnL attribution': 'Analyse du P&L', 'Practice': 'Entraînement',
    'Premium': 'Prime', 'Premium $': 'Prime $', 'Premium ($)': 'Prime ($)', 'Premium:': 'Prime :', 'Press "Generate RFQ" to receive a client request': 'Appuie sur « Faire venir un client » pour recevoir une demande',
    'Price': 'Prix', 'Product': 'Produit', 'RFQ Count': 'Nombre de demandes', 'Range': 'Fourchette', 'Rate': 'Taux', 'Rd (USD)': 'Taux USD (rd)', 'Rf (EUR)': 'Taux EUR (rf)',
    'Regime': 'Régime', 'REGIME': 'RÉGIME', 'Residual': 'Résidu', 'Result': 'Résultat', 'Rich': 'Cher', 'Risk': 'Risque', 'Rho Dom': 'Rho USD', 'Rho For': 'Rho EUR',
    'Risk-neutral probability ITM': 'Probabilité de finir dans la monnaie (risque neutre)', 'RV (1.5d sim)': 'Vol réalisée (1,5 j simulé)',
    'SHORT GAMMA:': 'VENDEUR DE GAMMA :', 'SHORT gamma': 'VENDEUR de gamma', 'SIMULATION': 'SIMULATION', 'SKEW SHIFT': 'DÉCALAGE DU SKEW', 'SPOT MOVE': 'MOUVEMENT DU SPOT',
    'Session': 'Session', 'Session $': 'Session $', 'Side': 'Sens', 'Sim Date': 'Date simulée', 'Sim Day': 'Jour simulé', 'Skew Dir': 'Sens du skew',
    'Skew adjustment': 'Ajustement du skew', 'Spot range ±': 'Plage du spot ±', 'Status': 'Statut', 'Steps': 'Étapes', 'Strategy': 'Stratégie',
    'Strike K': 'Prix d’exercice K', 'Strike K1': 'Prix d’exercice K1', 'Strike K2': 'Prix d’exercice K2', 'Strike': 'Prix d’exercice',
    'Studies': 'Indicateurs', 'Taker': 'Preneur', 'Tenor': 'Échéance', 'Tenor↓ / Delta→': 'Échéance↓ / Delta→', 'Theme': 'Thème',
    'Theoretical Value': 'Valeur théorique', 'Theta $/d': 'Theta $/j', 'Theta /day': 'Theta /jour', 'Theta P&L': 'P&L theta', 'Theta/day': 'Theta/jour',
    'Time': 'Heure', 'Timeframe': 'Unité de temps', 'Today': 'Aujourd’hui', 'Today $': 'Aujourd’hui $', 'Total PnL': 'P&L total', 'TOTAL': 'TOTAL',
    'Trade': 'Opération', 'Type': 'Type', 'Updated every tick ▸': 'Mis à jour à chaque tick ▸', 'VOL SHIFT (VOLS)': 'DÉCALAGE DE VOL (POINTS)', 'VOL SPIKE': 'PIC DE VOL',
    'Value': 'Valeur', 'Vanilla': 'Vanille', 'Vanilla Call': 'Call vanille', 'Vanilla Put': 'Put vanille', 'Vanna P&L': 'P&L vanna', 'Vanna positif': 'Vanna positif',
    'Vega P&L': 'P&L vega', 'Vega PnL': 'P&L vega', 'Vol (%)': 'Vol (%)', 'Vol override': 'Vol imposée', 'Vol used': 'Vol utilisée', 'Volga P&L': 'P&L volga',
    'Volga negatif': 'Volga négatif', 'WHAT-IF': 'ET SI ?', 'Win Rate': 'Taux de réussite', 'Winner': 'Gagnant', 'Ton book': 'Ton book',
    'ATM Straddle': 'Straddle ATM', 'ATM Vol': 'Vol ATM', 'Butterflies (25D)': 'Butterflies (25 delta)', 'Butterfly': 'Butterfly (papillon)',
    'Call Spread': 'Call spread (écart de calls)', 'Put Spread': 'Put spread (écart de puts)', 'Condor': 'Condor', 'Seagull': 'Seagull (mouette)',
    'Straddle': 'Straddle', 'Strangle': 'Strangle', 'Strangle (25D)': 'Strangle (25 delta)', 'Risk Reversal': 'Risk reversal', 'Risk Reversal (25D)': 'Risk reversal (25 delta)',
    'Risk Reversals (25D)': 'Risk reversals (25 delta)', '10D Call': 'Call 10 delta', '10D Put': 'Put 10 delta', '25D Call': 'Call 25 delta', '25D Put': 'Put 25 delta',
    '1M Vol': 'Vol 1 mois', 'Sell 3M ATM option, Buy 1W ATM option to shift tenor exposure': 'Vendre une option ATM 3 mois, acheter une option ATM 1 semaine pour déplacer l’exposition',
    '1 – Spot Delta Hedge': '1 – Couverture du delta au comptant', '2 – ATM Option Hedge (3M)': '2 – Couverture par une option ATM (3 mois)',
    '3 – Calendar Hedge (3M vs 1W)': '3 – Couverture calendaire (3 mois vs 1 semaine)',
    'When delta > risk limit or before large spot move expected.': 'Quand le delta dépasse la limite, ou avant un gros mouvement attendu du spot.',
    'When vega concentration on one tenor is too large.': 'Quand le vega est trop concentré sur une seule échéance.',
    'When book is too concentrated in one tenor bucket. Use when term structure is steep.': 'Quand le book est trop concentré sur une échéance. Utile quand la structure par échéance est pentue.',
    'Check Greeks Matrix → Spot Deformation to see impact on your book': 'Regarde Grecques → Déformation selon le spot pour voir l’impact sur ton book',
    'Tip: Press "Generate RFQ" in the RFQ tab to start market making': 'Astuce : appuie sur « Faire venir un client » dans Demandes clients pour commencer à coter',
    'The market rewards discipline, not impatience.': 'Le marché récompense la discipline, pas l’impatience.',
    'MtM gain/loss si le spot bouge maintenant': 'Gain ou perte latents si le spot bouge maintenant',
    'Les graphiques ci-dessous montrent comment Delta, Gamma et Vega de ton book': 'Les graphiques ci-dessous montrent comment le delta, le gamma et le vega de ton book',
    'évoluent immédiatement': 'évoluent immédiatement', 'instantanée à t=0': 'instantanée à t = 0',
    'si le spot EUR/USD bouge maintenant – à vol constante, temps constant. C\'est la déformation': 'si l’EUR/USD bouge maintenant – à vol et temps constants. C’est la déformation',
    '(pas de theta, pas de vol dynamics). La ligne verticale rouge = niveau spot actuel.': '(sans theta ni mouvement de vol). La ligne verticale rouge = niveau actuel du spot.',
    '% (blank = surface)': '% (vide = surface)', 'Snapshots': 'Photos', 'dV/dt (calendar)': 'dV/dt (calendaire)', 'd²V/dσ² (vol convexity)': 'd²V/dσ² (convexité en vol)',
    'dV/dσ (per 1% vol)': 'dV/dσ (pour 1 % de vol)', 'dV/dRd per 1%': 'dV/dRd pour 1 %', 'dV/dRf per 1%': 'dV/dRf pour 1 %', 'dΔ/dS per EUR mn': 'dΔ/dS par million d’EUR',
    'Delta near limit': 'Delta proche de la limite', 'Δ Change': 'Variation de Δ', 'Δ Spot': 'Δ spot',
    'Your edge, your rationale, your risk.': 'Ton avantage, ta raison, ton risque.', 'Your price (decimal)': 'Ton prix (décimal)',
    'EUR amount': 'Montant en EUR', 'Limit price': 'Prix limite', 'Click for history': 'Clique pour l’historique', 'Hover for RV/IV detail': 'Survole pour le détail vol réalisée / implicite',
    '→ Run more RFQs to build experience': '→ Réponds à plus de demandes pour prendre de l’expérience',
    '$/1%vol': '$/1 % de vol', '$/1%▲spot': '$/1 % ▲spot', '$/day': '$/jour', 'BEST ASK – YOU BUY': 'MEILLEUR PRIX DE VENTE – TU ACHÈTES',
    'BEST BID – YOU SELL': 'MEILLEUR PRIX D’ACHAT – TU VENDS', 'BOOK AFTER TRADE': 'BOOK APRÈS LE TRADE', 'Balanced / Market Neutral': 'Équilibré / neutre',
    'Prudent / Wide on exotic': 'Prudent / large sur les exotiques', 'Client:': 'Client :', 'DELTA vs SPOT': 'DELTA selon le SPOT', 'GAMMA vs SPOT': 'GAMMA selon le SPOT',
    'VEGA vs SPOT': 'VEGA selon le SPOT', 'MY EXPOSURE IF TRADE DONE': 'MON EXPOSITION SI LE TRADE SE FAIT', 'MY PRICE (decimal):': 'MON PRIX (décimal) :',
    'Market Signals:': 'Signaux du marché :', 'Short Δ': 'Δ vendeur', 'Short γ': 'γ vendeur', 'Long γ': 'γ acheteur', 'YOU BUY': 'TU ACHÈTES', 'YOU SELL': 'TU VENDS',
    'buy': 'achat', 'sell': 'vente', 'high': 'élevé', 'low': 'faible', 'medium': 'moyen', 'long tenors (6M-1Y)': 'échéances longues (6 mois à 1 an)',
    'short tenors (1W-1M)': 'échéances courtes (1 semaine à 1 mois)', 'Δ HEDGE NEEDED': 'COUVERTURE DU Δ NÉCESSAIRE', 'EUR/USD Spot': 'EUR/USD au comptant',
    'ATM 1M vol:': 'Vol ATM 1 mois :', '• ATM 1M vol:': '• Vol ATM 1 mois :', 'Formule:': 'Formule :', '→ You': '→ ton sens :',
    'LIVE RFQ': 'DEMANDE EN DIRECT', 'IND. BID': 'ACHAT INDICATIF', 'IND. ASK': 'VENTE INDICATIVE', 'Notional:': 'Nominal :', 'Sophistication:': 'Profil :',
    'Informed:': 'Informé :', '▸ SUBMIT': '▸ ENVOYER', 'SUBMIT': 'ENVOYER', 'MY PX': 'MON PRIX', 'BUYS': 'ACHÈTE', 'SELLS': 'VEND', 'Client': 'Client',
    'Hedge Fund': 'Fonds spéculatif', 'Corporate Treasury': 'Trésorerie d’entreprise', 'Real Money': 'Gérant d’actifs', 'Central Bank': 'Banque centrale',
    'Bank Desk': 'Desk bancaire', 'Retail Aggregator': 'Plateforme de particuliers', 'Pension Fund': 'Fonds de pension', 'Asset Manager': 'Gérant d’actifs',
    'WON': 'GAGNÉ', 'LOST': 'PERDU', 'PASSED': 'PASSÉ', 'EXPIRED': 'EXPIRÉ', 'Won': 'Gagné', 'Lost': 'Perdu', 'Passed': 'Passé', 'Expired': 'Expiré',
    'Bank Flow Desk': 'Desk de flux bancaire',
    'Banking Crisis': 'Crise bancaire',
    'CPI Shock': 'Choc d’inflation (CPI)',
    'Calm Drift': 'Dérive calme',
    'China PMI Surprise': 'Surprise sur l’industrie chinoise',
    'ECB Lagarde Speech': 'Discours de Lagarde (BCE)',
    'ECB Rate Decision': 'Décision de taux de la BCE',
    'ECB Surprise Cut': 'Baisse surprise de la BCE',
    'ECB Surprise Hike': 'Hausse surprise de la BCE',
    'Energy Shock': 'Choc énergétique',
    'Fed FOMC Minutes': 'Compte rendu de la Fed',
    'Fed Surprise Cut': 'Baisse surprise de la Fed',
    'Fed Surprise Hike': 'Hausse surprise de la Fed',
    'Flash Crash': 'Krach éclair',
    'French Political Risk': 'Risque politique en France',
    'Gamma PnL': 'P&L gamma',
    'Germany PMI Miss': 'Industrie allemande décevante',
    'Hedge PnL': 'P&L de couverture',
    'NFP Shock': 'Choc sur l’emploi US (NFP)',
    'Prop Trader': 'Trader pour compte propre',
    'Risk-Off Equity Selloff': 'Chute des actions (aversion au risque)',
    'Risk-Off Selloff': 'Vente panique (aversion au risque)',
    'SNB Intervention Rumour': 'Rumeur d’intervention de la BNS',
    'Theta PnL': 'P&L theta',
    'US CPI Hot Print': 'Inflation US plus forte que prévu',
    'US GDP Beat': 'Croissance US meilleure que prévu',
    'US Non-Farm Payrolls': 'Emplois US (NFP)',
    'Vanna PnL': 'P&L vanna',
    'Volga PnL': 'P&L volga',
    'DEALER A': 'BANQUE A',
    'DEALER B': 'BANQUE B',
    'DEALER C': 'BANQUE C',
    'Journal entry saved': 'Note ajoutée au journal', 'Limit order cancelled': 'Ordre limite annulé', 'Limits reset to defaults': 'Limites remises par défaut',
    'MARKET SHOCK – Large spot move detected': 'CHOC DE MARCHÉ – gros mouvement du spot', 'No active RFQ': 'Aucune demande en cours',
    'No saved session found': 'Aucune session sauvegardée', 'Quote not yet received': 'Prix pas encore reçu', 'Quotes expired – send new RFQ': 'Prix expirés – refais une demande',
    'Quotes expired. Send a new RFQ.': 'Prix expirés. Refais une demande.', 'RFQ passed': 'Demande passée', 'Enter a valid limit price': 'Saisis un prix limite valide',
    'Enter a valid price': 'Saisis un prix valide', 'Incompatible save version': 'Sauvegarde incompatible', 'Invalid fair value – RFQ cancelled': 'Juste valeur invalide – demande annulée',
    '✓ Limit settings saved': '✓ Limites enregistrées',
    'DEALER BID': 'ACHAT DE LA BANQUE', 'DEALER ASK': 'VENTE DE LA BANQUE'
  };

  // ---------- Phrases (traduites aussi à l'intérieur d'un texte plus long) ----------
  var P = [
    ['ADVERSE SELECTION RISK: This client is highly informed', 'RISQUE DE SÉLECTION ADVERSE : ce client est très bien informé'],
    ['Algo-triggered flash move. EUR/USD drops 120 pips in 90 seconds then partially recovers. Vol surface dislocated. Spreads widen 5x.', 'Krach éclair déclenché par des algorithmes. L’EUR/USD perd 120 pips en 90 secondes puis se reprend en partie. Surface de vol désorganisée. Écarts multipliés par 5.'],
    ['BUY straddle or strangle to cover short vega position.', 'ACHÈTE un straddle ou un strangle pour couvrir ta position vendeuse de vega.'],
    ['Book is within limits. Continue managing delta around ±', 'Le book est dans ses limites. Continue à gérer le delta autour de ±'],
    ['Butterfly: sell vol at mid, buy wings. Short vega, low cost, profits if spot stays range.', 'Butterfly : vendre la vol au centre, acheter les ailes. Vendeur de vega, peu coûteux, gagne si le spot reste dans sa zone.'],
    ['CPI +0.4% MoM vs +0.2% exp. Massive USD bid. 1W vol explodes +3 vols. Skew gapped to put side. Liquidity thin.', 'Inflation US +0,4 % sur le mois contre +0,2 % attendu. Forte demande de dollars. Vol 1 semaine +3 points. Le skew saute du côté des puts. Peu de liquidité.'],
    ['Call spread: capped upside, reduced premium. Less vega than naked call.', 'Call spread : gain plafonné, prime réduite. Moins de vega qu’un call seul.'],
    ['China manufacturing recovery at 52.1 vs 49.5 exp. Risk-on mood. EUR/USD supported. Vol gently offered. Carry back in fashion.', 'Rebond de l’industrie chinoise à 52,1 contre 49,5 attendu. Appétit pour le risque. L’EUR/USD soutenu. La vol baisse doucement. Le carry revient à la mode.'],
    ['Condor: wider range than butterfly. Collects premium if spot stays in corridor.', 'Condor : zone plus large que le butterfly. Encaisse la prime si le spot reste dans le couloir.'],
    ['Convexite negative: chaque mouvement de spot aggrave ton delta. Grand mouvement = grande perte.', 'Convexité négative : chaque mouvement du spot aggrave ton delta. Grand mouvement = grande perte.'],
    ['Convexite positive: chaque mouvement de spot ameliore ton delta. Tu beneficies de la volatilite.', 'Convexité positive : chaque mouvement du spot améliore ton delta. Tu profites de la volatilité.'],
    ['Convexite negative: chaque mouvement de spot aggrave ton delta.', 'Convexité négative : chaque mouvement du spot aggrave ton delta.'],
    ['Delta was the main PnL driver – spot moves dominated.', 'Le delta a fait l’essentiel du P&L : ce sont les mouvements du spot qui ont dominé.'],
    ['Does not reduce vega, gamma, or theta. Must re-hedge as delta changes.', 'Ne réduit ni le vega, ni le gamma, ni le theta. Il faut recouvrir quand le delta change.'],
    ['ECB surprises with +25bp hike vs expected hold. EUR jumps 80 pips. Front-end vol spikes 2.5 vols. 25D RR flattens as call demand surges.', 'Surprise de la BCE : hausse de 0,25 point au lieu du statu quo attendu. L’euro bondit de 80 pips. La vol courte prend 2,5 points. Le RR 25 delta se redresse avec la ruée sur les calls.'],
    ['ECB surprises with hike. EUR rallies. Front-end vol bid.', 'La BCE surprend avec une hausse des taux. L’euro monte. La vol courte est demandée.'],
    ['EUR delta change per 1% vol shock (e.g. 60000)', 'Variation du delta en EUR pour un choc de vol de 1 % (ex. 60000)'],
    ['EUR/USD downtrend. Put demand elevated. Risk reversals moving more negative.', 'EUR/USD en baisse. Forte demande de puts. Les risk reversals deviennent plus négatifs.'],
    ['Lagarde signals end of rate cycle, hints at cuts. EUR well-bid. 25D RR flattens. Vol offered on the surface.', 'Lagarde annonce la fin du cycle de hausse et laisse entrevoir des baisses. L’euro est recherché. Le RR 25 delta se redresse. La vol baisse sur la surface.'],
    ['Long EUR: spot monte = gain, spot descend = perte.', 'Acheteur d’euros : le spot monte = gain, le spot baisse = perte.'],
    ['Short EUR: spot descend = gain, spot monte = perte.', 'Vendeur d’euros : le spot baisse = gain, le spot monte = perte.'],
    ['Long call: directional + long vol. Delta hedge immediately if not directional.', 'Achat de call : pari sur la hausse + achat de vol. Couvre le delta tout de suite si tu ne veux pas parier sur le sens.'],
    ['Long put: hedge or directional downside. Short put = premium collection + short gamma.', 'Achat de put : protection ou pari sur la baisse. Vente de put = encaisser la prime + vendeur de gamma.'],
    ['Long vega benefited from rising implied vol.', 'Ta position acheteuse de vega a profité de la hausse de la vol implicite.'],
    ['Long vol convexity: tu beneficies des grands mouvements de vol implicite.', 'Convexité en vol positive : tu profites des grands mouvements de vol implicite.'],
    ['Short vol convexity: tu perds quand la vol est tres mobile. Cle pour butterflies et condors.', 'Convexité en vol négative : tu perds quand la vol bouge beaucoup. Essentiel pour les butterflies et les condors.'],
    ['Short vol convexity: tu perds quand la vol est tres mobile.', 'Convexité en vol négative : tu perds quand la vol bouge beaucoup.'],
    ['Market calm. Spreads are at their tightest. Best time to transact large notional.', 'Marché calme. Les écarts sont au plus bas : le meilleur moment pour traiter de gros montants.'],
    ['Minutes signal hawkish tilt. Dollar bid. Front vols up 1.5, long end +0.8. Curve flattens in vol space.', 'Le compte rendu de la Fed penche vers plus de fermeté. Le dollar est demandé. Vol courte +1,5 point, longue +0,8. La courbe de vol s’aplatit.'],
    ['NFP beats at +280k vs +180k exp. USD rallies. EUR/USD falls 60 pips. Vol spikes across tenors. Short-dated put vol up most.', 'Emplois US (NFP) : +280 000 contre +180 000 attendus. Le dollar monte. L’EUR/USD perd 60 pips. La vol grimpe sur toutes les échéances, surtout celle des puts courts.'],
    ['Political uncertainty in France weighs on EUR. Peripheral spreads widen. EUR put demand surges. 25D RR moves sharply negative.', 'L’incertitude politique en France pèse sur l’euro. Les écarts de taux s’élargissent. Ruée sur les puts EUR. Le RR 25 delta devient très négatif.'],
    ['Proche de la limite – spot hedge recommande.', 'Proche de la limite – couverture au comptant recommandée.'],
    ['Put spread: limited downside hedge. Cheaper than naked put.', 'Put spread : protection limitée à la baisse. Moins cher qu’un put seul.'],
    ['RISK-OFF: Spreads widening significantly. Liquidity fragmented. Execute in smaller clips.', 'AVERSION AU RISQUE : les écarts s’élargissent nettement. Liquidité éclatée. Exécute en petits morceaux.'],
    ['Reduces concentration risk. Improves theta/vega ratio. Vol curve positioning.', 'Réduit le risque de concentration. Améliore le ratio theta/vega. Positionnement sur la courbe de vol.'],
    ['Reduces vega and gamma on concentrated tenor. Improves vol risk.', 'Réduit le vega et le gamma sur l’échéance concentrée. Améliore le risque de vol.'],
    ['Adds basis risk between tenors. Complex to manage.', 'Ajoute un risque de base entre échéances. Plus complexe à gérer.'],
    ['Adds theta bleed. Increases premium outlay.', 'Ajoute un coût du temps. Augmente la prime payée.'],
    ['Immediate delta neutralization. Simple, liquid, fast execution.', 'Neutralise le delta tout de suite. Simple, liquide, exécution rapide.'],
    ['Regime RISK-OFF: vol en hausse, pression sur short vega.', 'Régime d’aversion au risque : vol en hausse, pression sur les vendeurs de vega.'],
    ['Regime CALM: vol stable.', 'Régime calme : vol stable.'],
    ['Risk Reversal skew reflects market fear/greed. Negative EUR RR = put premium vs call.', 'Le skew du risk reversal mesure la peur ou l’avidité du marché. RR EUR négatif = les puts coûtent plus cher que les calls.'],
    ['Risk Reversal: skew play. Long call/short put = long delta + mild long vol. Skew exposure.', 'Risk reversal : pari sur le skew. Achat de call / vente de put = acheteur de delta + un peu acheteur de vol. Exposition au skew.'],
    ['Rumours of SNB buying EUR. Cross-currency flows spill into EUR/USD. Short-dated vol bid. Market nervous ahead of official statement.', 'Rumeurs d’achats d’euros par la BNS (Suisse). Les flux débordent sur l’EUR/USD. La vol courte est demandée. Marché nerveux avant le communiqué officiel.'],
    ['S&P -2.5% triggers USD safe-haven flows. EUR/USD breaks 1.08 support. Vol bid across the board. Correlation to equities evident.', 'Le S&P 500 perd 2,5 % : fuite vers le dollar valeur refuge. L’EUR/USD casse le support de 1,08. La vol monte partout. Le lien avec les actions est net.'],
    ['SELL ATM straddle to reduce long vega before theta bleeding.', 'VENDS un straddle ATM pour réduire ton vega acheteur avant que le temps ne te coûte trop.'],
    ['Straddle: pure vol play. Profit if realized vol > implied. Gamma scalp to extract value.', 'Straddle : pari pur sur la vol. Gagne si la vol réalisée dépasse l’implicite. Fais du gamma scalping pour en tirer la valeur.'],
    ['Strangle: cheaper than straddle but needs bigger move. Wider breakevens.', 'Strangle : moins cher que le straddle mais demande un plus gros mouvement. Points morts plus éloignés.'],
    ['Strong risk appetite. EUR/USD buoyant. Vol offered.', 'Fort appétit pour le risque. L’EUR/USD tient bien. La vol baisse.'],
    ['Systemic risk fears. USD safe haven bid. Vol surface dislocates.', 'Peur d’une crise systémique. Le dollar valeur refuge est recherché. La surface de vol se désorganise.'],
    ['The spot moved against your delta.', 'Le spot a bougé contre ton delta.'],
    ['Use taker trades to hedge MM book Greeks intentionally.', 'Utilise tes achats en preneur pour couvrir volontairement les grecques de ton book.'],
    ['Vanna exposure means your delta changes as vol moves. Important in risk-off regimes.', 'Avec du vanna, ton delta change quand la vol bouge. Important en période d’aversion au risque.'],
    ['Vega was the dominant driver – vol changes drove most of the P&L.', 'Le vega a dominé : ce sont les variations de vol qui ont fait l’essentiel du P&L.'],
    ['Volga (vol of vol): Your book gains/loses if realized vol deviates from implied.', 'Volga (vol de la vol) : ton book gagne ou perd si la vol réalisée s’écarte de l’implicite.'],
    ['Watch Vanna – delta will shift if vol moves. Hedge delta after any vol spike.', 'Surveille le vanna : le delta bougera si la vol bouge. Recouvre le delta après chaque pic de vol.'],
    ['You were correctly positioned for the spot move.', 'Tu étais bien placé pour ce mouvement du spot.'],
    ['Short vega was hurt by vol expansion.', 'Ta position vendeuse de vega a souffert de la hausse de la vol.'],
    ['(spot was too stable for your long gamma position).', '(le spot a trop peu bougé pour ta position acheteuse de gamma).'],
    ['worked in your favour (short options).', 'a joué en ta faveur (options vendues).'],
    ['vol increase is beneficial.', 'une hausse de la vol t’est favorable.'],
    ['you benefit from volatility.', 'tu profites de la volatilité.'],
    ['This increases delta. Book delta:', 'Cela augmente le delta. Delta du book :'],
    ['This trade reduces your delta exposure – good hedge.', 'Ce trade réduit ton exposition au delta : bonne couverture.'],
    ['Excellent execution: less than 1 pip from mid.', 'Excellente exécution : à moins de 1 pip du mid.'],
    ['Put skew is steep. Buying puts will be expensive vs fair value – consider RR instead.', 'Le skew des puts est fort : acheter des puts coûtera cher par rapport à leur juste valeur. Pense plutôt à un risk reversal.'],
    ['Skew is mild. ATM options are best value for directional or vega plays.', 'Le skew est faible : les options ATM sont les plus intéressantes pour parier sur le sens ou sur la vol.'],
    ['Vega risk : High vega exposure. Consider ATM options to hedge.', 'Risque de vega : forte exposition. Pense aux options ATM pour te couvrir.'],
    ['Delta management : Your net delta is large. Practice spot hedging.', 'Gestion du delta : ton delta net est élevé. Entraîne-toi à couvrir au comptant.'],
    ['Hedging discipline : No hedges executed yet. Practice in the Hedging tab.', 'Discipline de couverture : aucune couverture pour l’instant. Entraîne-toi dans l’onglet Couverture.'],
    [': Your net delta is large. Practice spot hedging.', ' : ton delta net est élevé. Entraîne-toi à couvrir au comptant.'],
    [': No hedges executed yet. Practice in the Hedging tab.', ' : aucune couverture pour l’instant. Entraîne-toi dans l’onglet Couverture.'],
    [': Monitor the ratio in the Hedging tab.', ' : surveille ce ratio dans l’onglet Couverture.'],
    [': Review each component in the PnL tab to understand your edge.', ' : revois chaque composante dans l’onglet Analyse du P&L pour comprendre ton avantage.'],
    [': Review the Greeks Matrix tab daily.', ' : consulte chaque jour la matrice des grecques.'],
    ['Si la vol monte de 1%, ton book', 'Si la vol monte de 1 %, ton book'],
    ['Si la vol monte de 1%, ton delta change de', 'Si la vol monte de 1 %, ton delta change de'],
    ['Si spot monte ET vol monte (risk-off), ton delta augmente plus que prevu. Double exposition.', 'Si le spot monte ET la vol monte (aversion au risque), ton delta augmente plus que prévu. Double exposition.'],
    ['Si spot monte mais vol baisse, ton delta se reduit automatiquement. Effet amortisseur.', 'Si le spot monte mais la vol baisse, ton delta se réduit tout seul. Effet amortisseur.'],
    ['Particulierement actif lors des events macro (BCE, NFP).', 'Particulièrement actif pendant les annonces macro (BCE, emplois US).'],
    ['Relation: Theta = -0.5 x Gamma x sigma2 x S2.', 'Relation : theta = −0,5 × gamma × σ² × S².'],
    ['Acheteur net: tu paies le temps mais es long gamma (gagnes si spot bouge). Sur 5 jours:', 'Acheteur net : tu paies le temps mais tu es acheteur de gamma (tu gagnes si le spot bouge). Sur 5 jours :'],
    ['Pour 1 pip de spot, ton delta change de ~', 'Pour 1 pip de spot, ton delta change d’environ'],
    ['P&L pour un mouvement de 1%:', 'P&L pour un mouvement de 1 % :'],
    ['de delta net. Mouvement spot +1%', 'de delta net. Mouvement du spot +1 %'],
    ['RFQ EXPIRED – Trade went to', 'DEMANDE EXPIRÉE – le trade est parti chez'],
    ['Risk-On Rally', 'Rallye d’appétit pour le risque'],
    ['Dealer B balanced – use as benchmark for fair spread.', 'La banque B est équilibrée : prends-la comme référence d\u2019un écart juste.'],
    ['Dealer A typically tightest on', 'La banque A est souvent la moins chère sur les'],
    ['Dealer C tightest on', 'La banque C est la moins chère sur les'],
    ['Calm regime: hit the best dealer directly. No urgency.', 'Régime calme : traite directement avec la meilleure banque. Rien ne presse.'],
    ['Risk-off regime: split the order and ask several dealers.', 'Aversion au risque : découpe l\u2019ordre et interroge plusieurs banques.'],
    ['Exposition dans les limites.', 'Exposition dans les limites.'],
    ['German manufacturing PMI 41.5 vs 44.0 exp. EUR weakness. Put skew widened. 1M RR moves -0.3.', 'Industrie allemande : PMI 41,5 contre 44,0 attendu. L’euro faiblit. Le skew des puts s’accentue. Le RR 1 mois perd 0,3.'],
    ['US Q3 GDP 3.2% vs 2.5% exp. Exceptionalism narrative. USD strengthens. EUR/USD down 35 pips. Rate differentials widen.', 'Croissance US au 3e trimestre : 3,2 % contre 2,5 % attendu. Le récit de l’« exception américaine » revient. Le dollar se renforce. L’EUR/USD perd 35 pips. L’écart de taux se creuse.'],
    ['ECB cuts 50bp unexpectedly. EUR sells off sharply. Vol spikes front end.', 'La BCE baisse ses taux de 0,5 point par surprise. L’euro chute. La vol courte s’envole.'],
    ['Fed emergency cut. Dollar weakness. EUR/USD gap higher.', 'Baisse d’urgence de la Fed. Le dollar faiblit. L’EUR/USD ouvre en forte hausse.'],
    ['Fed hikes unexpectedly. Dollar bid. EUR/USD drops hard.', 'La Fed relève ses taux par surprise. Le dollar est demandé. L’EUR/USD chute nettement.'],
    ['NFP misses badly. Dollar weakness. Vol spike across tenors.', 'Emplois US très décevants. Le dollar faiblit. La vol grimpe sur toutes les échéances.'],
    ['Hot CPI print. Rate expectations reprice. Short-dated vol explodes.', 'Inflation plus forte que prévu. Les anticipations de taux se réajustent. La vol courte explose.'],
    ['Liquidity evaporates. EUR/USD flash crash. Market-wide panic.', 'La liquidité disparaît. Krach éclair sur l’EUR/USD. Panique générale.'],
    ['Oil supply shock hits Europe harder. EUR sold. Put skew surges.', 'Choc sur l’offre de pétrole, plus dur pour l’Europe. L’euro est vendu. Le skew des puts s’envole.'],
    ['Equity selloff triggers USD safe-haven flows. Vol bid.', 'La chute des actions pousse vers le dollar valeur refuge. La vol monte.'],
    ['Low volatility drift higher. Option sellers rewarded.', 'Lente hausse sans volatilité. Les vendeurs d’options sont récompensés.'],
    ['Notional:', 'Nominal :'], ['Sophistication:', 'Profil :'], ['Informed:', 'Informé :'],
    ['Collect theta', 'Encaisse le theta'],
    ['FX Options Simulator initialized – EUR/USD book loaded with', 'Simulateur d’options de change prêt – book EUR/USD chargé avec']
  ];

  // ---------- Modèles dynamiques ----------
  var SIDE = { BUY: 'ACHETER', SELL: 'VENDRE', buy: 'acheter', sell: 'vendre' };
  var R = [
    [/^Client wants to (BUY|SELL) /, function (m, s) { return 'Le client veut ' + SIDE[s] + ' '; }],
    [/^Client wants to$/, 'Le client veut'],
    [/^INCOMING RFQ from (.+?) – (\d+) min to respond!$/, 'DEMANDE de $1 – $2 min pour répondre !'],
    [/^Delta near limit: (.+?) EUR EUR$/, 'Delta proche de la limite : $1 EUR'],
    [/^Delta near limit: (.+)$/, 'Delta proche de la limite : $1'],
    [/^Delta exposure now >500K EUR\. Consider spot hedge\. Net delta: (.+) EUR\.$/, 'Exposition au delta > 500 000 EUR. Pense à couvrir au comptant. Delta net : $1 EUR.'],
    [/^(\d+) positions \| Net Delta: (.+) \| Net Vega: (.+)$/, '$1 positions | Delta net : $2 | Vega net : $3'],
    [/^(\d+) trades?$/, function (m, n) { return n + (n === '1' || n === '0' ? ' trade' : ' trades'); }],
    [/^(\d+) candles @ (\d+)s( – building…)?$/, function (m, n, s, b) { return n + ' bougies de ' + s + ' s' + (b ? ' – en construction…' : ''); }],
    [/^Regime: (calm|riskoff|riskon|trending|\w+) \| Tick: (\d+)$/, function (m, r, t) { return 'Régime : ' + ({ calm: 'calme', riskoff: 'aversion au risque', riskon: 'appétit pour le risque' }[r] || r) + ' | Tick : ' + t; }],
    [/^(BUY|SELL) costs \+\$(.+)$/, function (m, s, v) { return (s === 'BUY' ? 'ACHAT' : 'VENTE') + ' coûte +$' + v; }],
    [/^(BUY|SELL) receives \+\$(.+)$/, function (m, s, v) { return (s === 'BUY' ? 'ACHAT' : 'VENTE') + ' rapporte +$' + v; }],
    [/^(BUY|SELL) €(\S+) spot( @ (.+))?$/, function (m, s, v, x, p) { return SIDE[s] + ' ' + v + ' € au comptant' + (p ? ' à ' + p : ''); }],
    [/^(BUY|SELL) (EUR\/USD .+?), ~€(.+) notional$/, function (m, s, p, n) { return SIDE[s] + ' ' + p + ', nominal ≈ ' + n + ' €'; }],
    [/^(LONG|SHORT) (\S+) EUR$/, function (m, s, v) { return (s === 'LONG' ? 'ACHETEUR ' : 'VENDEUR ') + v + ' EUR'; }],
    [/^(LONG|SHORT) vega \$(.+)$/, function (m, s, v) { return (s === 'LONG' ? 'ACHETEUR' : 'VENDEUR') + ' de vega $' + v; }],
    [/^gagne \$(.+)$/, 'gagne $$$1'], [/^perd \$(.+)\/jour$/, 'perd $$$1/jour'],
    [/^max (\d+)$/, 'max $1'],
    [/^MACRO: (.+?) \| Spot: (.+?) \| Vol (.+)$/, 'MACRO : $1 | Spot : $2 | Vol $3'],
    [/^Short RV: (.+?) \| Long RV: (.+?) \| ATM IV: (.+?) \| Ratio RV\/IV: (.+)$/, 'Vol réalisée courte : $1 | longue : $2 | Vol implicite ATM : $3 | Ratio réalisée/implicite : $4'],
    [/^Forward: (.+?) \| T: (.+?) \| σ: (.+?) \| rd: (.+?) \| rf: (.+)$/, 'Terme : $1 | T : $2 | σ : $3 | rd : $4 | rf : $5'],
    [/^SHORT GAMMA: You lose from large spot moves\. Collect theta \(\$(.+?)\/day\) while spot stays range-bound\. Critical hedge levels: ±(.+?) pips from current spot\. Avoid letting spot run without re-hedging\.$/,
      'VENDEUR DE GAMMA : tu perds sur les grands mouvements du spot. Encaisse le theta ($$$1/jour) tant que le spot reste dans sa zone. Niveaux critiques de couverture : ±$2 pips autour du spot actuel. Ne laisse pas filer le spot sans recouvrir.'],
    [/^You lose from large spot moves\. Collect theta \(\$(.+?)\/day\) while spot stays range-bound\. Critical hedge levels: ±(.+?) pips from current spot\. Avoid letting spot run without re-hedging\.$/,
      'Tu perds sur les grands mouvements du spot. Encaisse le theta ($$$1/jour) tant que le spot reste dans sa zone. Niveaux critiques de couverture : ±$2 pips autour du spot actuel. Ne laisse pas filer le spot sans recouvrir.'],
    [/^LONG GAMMA: You benefit from large spot moves\. Hedge when spot moves >(.+?) pips from current level\. Each hedge resets your delta to zero, capturing the convexity gain\. Theta costs \$(.+?)\/day – spot must move to compensate\.$/,
      'ACHETEUR DE GAMMA : tu profites des grands mouvements du spot. Couvre-toi quand le spot s’écarte de plus de $1 pips. Chaque couverture remet ton delta à zéro et encaisse le gain de convexité. Le theta coûte $$$2/jour : le spot doit bouger pour compenser.'],
    [/^Gamma scalping: Your book has (.+?) gamma per pip²\. Each 1% spot move P&L ≈ \$(.+?)\.$/, 'Gamma scalping : ton book a $1 de gamma par pip². Chaque mouvement de 1 % du spot rapporte ≈ $$$2.'],
    [/^Theta bleed: You lose ~\$(.+?) per day in time value \(if long options\)\.$/, 'Coût du temps : tu perds ≈ $$$1 par jour de valeur temps (si tu détiens des options).'],
    [/^(BUY|SELL) €(.+)$/, function (m, sd, v) { return (sd === 'BUY' ? 'ACHAT ' : 'VENTE ') + v + ' €'; }],
    [/^Delta hedge: (\d+)% – (Sold|Bought) €(.+)$/, function (m, pc, sd, v) { return 'Couverture du delta : ' + pc + ' % – ' + (sd === 'Sold' ? 'vendu ' : 'acheté ') + v + ' €'; }],
    [/^Spot: (.+?) \| Vol: (.+?) \| T: (.+?) \| Client(.*)$/, function (m, a, b, c, d) { return 'Spot : ' + a + ' | Vol : ' + b + ' | Échéance : ' + (TENOR[c] || c) + ' | Client' + d; }],
    [/^RFQ: (.+)$/, function (m, r) { return 'Demande : ' + tr(r); }],
    [/^LIMIT FILLED: (.+)$/, 'ORDRE LIMITE EXÉCUTÉ : $1'],
    [/^Limit order placed: (.+)$/, 'Ordre limite placé : $1'],
    [/^Load failed: (.+)$/, 'Échec du chargement : $1'], [/^Save failed: (.+)$/, 'Échec de la sauvegarde : $1'],
    [/^Session restored from (.+)$/, 'Session restaurée ($1)'], [/^Snapshot #(\d+)(.*)$/, 'Photo n° $1$2'],
    [/^Buy limit must be BELOW current spot \((.+)$/, 'Une limite d’achat doit être SOUS le spot actuel ($1'],
    [/^Sell limit must be ABOVE current spot \((.+)$/, 'Une limite de vente doit être AU-DESSUS du spot actuel ($1'],
    [/^CLIENT DECLINED – (.+)$/, 'LE CLIENT REFUSE – $1'],
    [/^Manual spot: (BUY|SELL) €(\S+) @ (.+)$/, function (m, sd, v, p) { return 'Comptant manuel : ' + SIDE[sd] + ' ' + v + ' € à ' + p; }],
    [/^TRADE WON: (.+?) \| Edge: (.+)bps$/, function (m, d, e) { return 'TRADE GAGNÉ : ' + tr(d) + ' | Marge : ' + e + ' pb'; }],
    [/^Trade (.+) closed$/, 'Opération $1 clôturée'], [/^Chart: (.+)$/, 'Graphique : $1'],
    [/^Added to book: (.+)$/, 'Ajouté au book : $1'],
    [/^RFQ sent to (\d+) dealers – waiting for quotes\.\.\.$/, 'Demande envoyée à $1 banques – en attente des prix…'],
    [/^TRADE LOST to (.+)$/, 'TRADE PERDU au profit de $1'],
    [/^ADVERSE SELECTION: Won trade from informed client \((.+?)\)\. Watch for toxic flow\.$/, 'SÉLECTION ADVERSE : trade gagné face à un client bien informé ($1). Méfie-toi de ce flux « toxique ».'],
    [/^Sell (\S+) ATM option, Buy (\S+) ATM option to shift tenor exposure$/, 'Vendre une option ATM $1, acheter une option ATM $2 pour déplacer l’exposition'],
    [/^Long gamma: you benefit from vol\. Watch theta bleed: \$(.*)$/, 'Acheteur de gamma : tu profites de la vol. Surveille le coût du temps : $$$1'],
    [/^(.+) Strangle \((.+) Call \/ (.+) Put\)$/, '$1 Strangle (call $2 / put $3)']
  ];

  // Termes isolés dans les descriptions de produits (« EUR/USD 6M 25D Put (RR) »…)
  var TENOR = { '1W': '1 sem.', '2W': '2 sem.', '1M': '1 mois', '2M': '2 mois', '3M': '3 mois', '6M': '6 mois', '9M': '9 mois', '1Y': '1 an' };

  // Descriptions de produits : « EUR/USD 3M 25DC Call @ 1.09 », « Seagull (Buy 1.09C / Sell 1.08C / Buy 1.07P) »…
  function product(o) {
    return o.replace(/\bClient wants to (BUY|SELL)\b/g, function (x, sd) { return 'Le client veut ' + SIDE[sd]; })
      .replace(/\b(\d+[WMY])\b(?= (?:ATM|\d+D|\d\.\d+|Call|Put|Straddle|Strangle|Butterfly|Condor|Seagull|Risk|\d))/g, function (x) { return TENOR[x] || x; })
      .replace(/\b(\d+)DC Call\b/g, 'Call $1 delta').replace(/\b(\d+)DP Put\b/g, 'Put $1 delta')
      .replace(/\b(\d+)D (Call|Put)\b/g, function (x, d, cp) { return cp + ' ' + d + ' delta'; })
      .replace(/\b(\d+)D (Butterfly|Strangle|Risk Reversal)\b/g, '$2 $1 delta')
      .replace(/\bATM (Call|Put)\b/g, '$1 ATM').replace(/\(Straddle\)/g, '(straddle)')
      .replace(/\((Buy|Sell) /g, function (x, b) { return '(' + (b === 'Buy' ? 'achat ' : 'vente '); })
      .replace(/ \/ (Buy|Sell) /g, function (x, b) { return ' / ' + (b === 'Buy' ? 'achat ' : 'vente '); })
      .replace(/\(Long (\S+) Call \/ Short (\S+) Put\)/g, '(achat call $1 / vente put $2)')
      .replace(/ (Put|Call) Spread\b/g, function (x, cp) { return ' ' + cp.toLowerCase() + ' spread'; });
  }

  // Russe : mêmes mécanismes, autres dictionnaires (ru.js)
  if (lang === 'ru' && RU) { D = RU.D; P = RU.P; R = RU.R; TENOR = RU.TENOR; product = RU.product; }
  var local = lang === 'fr' || (lang === 'ru' && !!RU);

  var cache = new Map();
  function core(s) {
    if (Object.prototype.hasOwnProperty.call(D, s)) return D[s];
    for (var i = 0; i < R.length; i++) { if (R[i][0].test(s)) return s.replace(R[i][0], R[i][1]); }
    return null;
  }
  function tr(raw) {
    if (!local || !raw || !/[A-Za-z]{2}/.test(raw)) return raw;
    if (cache.has(raw)) return cache.get(raw);
    var lead = raw.match(/^\s*/)[0], tail = raw.match(/\s*$/)[0], s = raw.trim().replace(/\s+/g, ' '), out = core(s);
    if (out == null) {
      // Préfixe décoratif (✓ ✗ → ▸ …) puis texte connu
      var m = s.match(/^([✓✗✕→▸•\-––\s]+)(.+)$/);
      if (m) { var c = core(m[2]); if (c != null) out = m[1] + c; }
    }
    if (out == null) {
      out = s;
      for (var k = 0; k < P.length; k++) if (out.indexOf(P[k][0]) !== -1) out = out.split(P[k][0]).join(P[k][1]);
    }
    if (out.indexOf('EUR/USD ') !== -1 || /\b\d+[WMY]\b/.test(out)) out = product(out);
    out = lead + out + tail;
    if (cache.size > 6000) cache.clear();
    cache.set(raw, out);
    return out;
  }

  var done = new WeakMap();
  function node(n) {
    var v = n.nodeValue; if (!v || done.get(n) === v) return;
    var p = n.parentNode; if (p && (p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE' || (p.closest && p.closest('[data-no-tr]')))) return;
    var t = tr(v); done.set(n, t); if (t !== v) n.nodeValue = t;
  }
  var ATTR = ['title', 'placeholder', 'aria-label'];
  function el(e) {
    for (var i = 0; i < ATTR.length; i++) { var v = e.getAttribute && e.getAttribute(ATTR[i]); if (v) { var t = tr(v); if (t !== v) e.setAttribute(ATTR[i], t); } }
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) return node(root);
    if (root.nodeType !== 1) return;
    el(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) node(n); else el(n); }
  }

  function toggle() {
    try { var back = 'fr'; try { back = localStorage.getItem('vega:lang:app') === 'ru' ? 'ru' : 'fr'; } catch (e) {} localStorage.setItem(KEY, local ? 'en' : back); } catch (e) {}
    location.reload();
  }
  function button() {
    if (document.getElementById('vega-lang')) return;
    var b = document.createElement('button');
    b.id = 'vega-lang'; b.type = 'button'; b.setAttribute('data-no-tr', '');
    var ruApp = false; try { ruApp = localStorage.getItem('vega:lang:app') === 'ru'; } catch (e) {}
    b.textContent = local ? (lang === 'ru' ? 'RU → EN' : 'FR → EN') : ruApp ? 'EN → RU' : 'EN → FR';
    b.title = ruApp ? (local ? 'Показать английские термины настоящих дилинговых залов' : 'Вернуться к русскому') : local ? 'Afficher les termes anglais utilisés dans les vraies salles de marché' : 'Revenir au français';
    b.setAttribute('aria-label', b.title);
    var bar = document.getElementById('sim-controls');
    if (bar) { b.className = 'sc-btn'; b.style.marginLeft = '4px'; bar.appendChild(b); }
    else { b.style.cssText = 'position:fixed;right:150px;bottom:14px;z-index:9000;padding:6px 11px;border-radius:99px;border:1px solid var(--border,#444);background:var(--bg-1,#14110d);color:var(--text-1,#cbbfae);font:600 11.5px system-ui,sans-serif;cursor:pointer'; document.body.appendChild(b); }
    b.onclick = toggle;
  }

  function start() {
    button();
    if (!local) return;
    document.documentElement.lang = lang;
    var st = document.createElement('style'); st.textContent = ".rfq-box::before{content:'" + (lang === 'ru' ? RU.live : 'DEMANDE EN DIRECT') + "'}"; document.head.appendChild(st);
    walk(document.body);
    var mo = new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var r = list[i];
        if (r.type === 'characterData') node(r.target);
        else if (r.type === 'attributes') el(r.target);
        else for (var j = 0; j < r.addedNodes.length; j++) walk(r.addedNodes[j]);
      }
    });
    mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR });
    // Les fenêtres natives (alert/confirm) aussi
    ['alert', 'confirm'].forEach(function (f) { var o = window[f]; if (typeof o === 'function') window[f] = function (msg) { return o.call(window, tr(String(msg))); }; });
  }
  window.vegaTr = tr;
  window.vegaLang = function () { return lang; };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
