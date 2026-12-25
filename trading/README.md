# Mèche — apprends à trader sans te brûler

Simulateur de trading pour la Gen Z : **vrais prix du marché**, argent virtuel, coach intégré.
Application web statique (HTML/CSS/JS, aucune dépendance, aucun build) : ouvre `index.html` ou publie le dossier sur GitHub Pages.

## Fonctionnalités

| Section | Ce que ça fait |
|---|---|
| ⚡ **Live** | Trading papier sur les prix réels (WebSocket public Binance) : BTC, ETH, SOL, BNB, XRP, DOGE, or (PAXG), EUR/USD. Long/short, levier ×1–20, stop-loss, objectif, liquidation, frais 0,1 %. Flux des **transactions réelles** en direct (🐋 = grosses transactions). Les stops restent surveillés même si tu changes d'actif, et sont rattrapés à la réouverture de l'app. **Aussi échangeables** (cours différés, relus toutes les 30 s) : 14 indices et actions (S&P 500, CAC 40, Apple, Nvidia…), 7 matières premières, 6 paires de devises et 48 actions de la **BRVM**, avec des règles réalistes : horaires de séance de chaque place, levier max par marché (actions ×5, indices et matières ×10, devises ×20), pas de levier ni de vente à découvert à la BRVM, limite de ±7,5 % par séance. |
| ⏳ **Time Machine** | **112 vrais moments de marché** (2017-2025) rejoués bougie par bougie avec l'historique réel : ICO chinoises, futures Bitcoin, Covid, Elon/Dogecoin, Terra/Luna, FTX, SVB, ETF Bitcoin, lundi noir du yen, élection US 2024, tarifs 2025, liquidation record d'octobre 2025, or, EUR/USD… Les chiffres de chaque histoire sont calculés sur les vraies bougies (`scripts/missions/build-missions.js`). Filtres par actif, période, difficulté, statut, recherche, mission au hasard. Débrief + note du coach. Défi du jour. |
| 👆 **Swipe** | Mini-jeu « haut ou bas ? » sur de vraies bougies tirées au hasard. |
| 🧪 **Algo Lab** | Backtest de 4 algos (Trend Following EMA+ATR, Breakout Donchian/Turtles, Mean Reversion Bollinger+RSI, Pairs Trading ETH/BTC) sur données réelles, frais inclus, sans biais d'anticipation. Comparateur des 4 algos. |
| 🏦 **Vega Desk** | Le simulateur de teneur de marché sur options EUR/USD (le cadeau du grand frère), intégré à l'app et à ses couleurs (`vega/index.html`) : RFQ clients, pricer, book, grecques, couverture et scénarios « Et si ? », surface de volatilité, attribution du P&L, note de session. Guide des onglets et cours associés. |
| **Labo options** | Prix d'une option (Black-Scholes), courbe de gain à l'échéance et avant, grecques expliquées simplement, 7 stratégies (call, put, assurance, call couvert, spread, straddle, vente de put). |
| 🎓 **Académie** | 27 modules / 117 chapitres + quiz : marché, instruments, styles, analyse technique et fondamentale, indicateurs, outils avancés (Fibonacci, pivots, profil de volume, Ichimoku), stratégies, algos, options, volatilité, teneur de marché, desk Vega, chocs macro, exécution, portefeuille, crises financières, crypto avancé, forex, risque, psychologie, macro 2024-2026, BRVM & UEMOA, options de change, plan de trading, finances perso, passer en réel sans arnaque. |
| 🦉 **Quiz** | Parcours façon Duolingo : 15 unités, 122 questions + exercices pratiques générés à l'infini (calculs de risque, lecture de bougies, tendances, RSI), 3 vies, combos, étoiles. |
| ⚙️ **Paramètres** | 8 thèmes dont « Panthère » (thème principal : noir, violet vibrant, argent), clair et « Bamako », couleur d'accent, police du texte et des titres, taille du texte, flou, arrondis, animations, fond d'écran perso, photo de profil, icône et nom de l'app, langue (FR, EN, 中文, Русский : interface, Académie, quiz, glossaire ; les histoires des nouvelles missions restent en français), devise (USD, EUR, FCFA, RUB, JPY, CNY), capital de départ et ajout de fonds, levier max, stop/objectif par défaut, limite de perte du jour, sons, vibrations, mode discret, export/import de la progression. |
| 🤖 **Mèche IA** | Modèle d'apprentissage (régression logistique) entraîné automatiquement sur les vraies bougies Binance (8 actifs, 1h et 4h) à chaque ouverture en ligne, validé honnêtement sur la période la plus récente, et affiné par les trades live des utilisateurs (pondérés par leur discipline). **Copilote** : analyse chaque ordre Live avant envoi (stop, risque, levier, liquidation, tendance, RSI, volatilité, revenge trading, historique perso, probabilité du modèle), bloque les ordres risqués et propose une version plus sûre ; alertes sur les positions ouvertes (notifications). N'intervient jamais dans les missions, le Swipe ni le quiz. **Chat** : glossaire + cours + base multi-domaines (économie, finance, politique, droit, écologie, géopolitique, psychologie, commerce, théorie) + apprentissage sur Wikipédia ; cerveau Claude optionnel (clé API Anthropic, recherche web). |
| 📰 **Actus** | Communiqués officiels (Fed, BCE, Banque d'Angleterre, Banque du Japon, BRI, FMI, Banque mondiale, OMC, ONU, BAD, SEC, CFTC, BLS, BEA, EIA) collectés toutes les 5 min par un robot GitHub Actions (`.github/workflows/news.yml` → `data/news.json`), relus par l'app toutes les 2 min, avec alertes ; mouvements des marchés en direct ; Mèche IA les connaît et les explique. |
| 🔐 **Comptes** | Connexion sans mot de passe (code e-mail ou SMS), réseaux (Google, Apple, GitHub, Facebook), double authentification TOTP, synchronisation de la progression, données cloisonnées par utilisateur. Nécessite un projet Supabase : voir `docs/COMPTES.md`. |
| 📴 **Hors ligne** | Installable (PWA : Android, iPhone, Windows, macOS). Un service worker garde l'app, les cours, le quiz et les dernières données : elle s'ouvre sans connexion. Bandeau « hors ligne » et « nouvelle version ». |
| ⚖️ **Légal** | `legal.html` : avertissement sur les risques, mentions légales, politique de confidentialité, sources des données, conditions d'utilisation. Lien en bas de chaque page. Suppression complète du compte depuis l'app. |
| 🧭 **Tutoriel** | Visite guidée à la première ouverture, relançable dans Paramètres → Aide & tutoriel. |
| 💬 **Infobulles** | Survole n'importe quel bouton ou terme souligné (appui long sur mobile) : ~125 définitions du glossaire. |
| 🏆 **Progression** | XP, 8 niveaux, 20 badges, série de jours, coach qui note la discipline (stop, taille, levier, revenge trading, surtrading). |

Si l'API de marché est injoignable (réseau d'entreprise, pays bloqué…), l'app bascule automatiquement sur des données simulées, signalées par un badge **DÉMO**.

## Structure

```
index.html            coquille + navigation
css/app.css           design
js/glossary.js        définitions (infobulles)
js/courses.js         contenu de l'Académie
js/missions.js        scénarios Time Machine
js/market.js          données Binance (REST + WebSocket) et repli simulé
js/indicators.js      SMA, EMA, RSI, Bollinger, ATR, MACD, Donchian, VWAP
js/chart.js           graphique chandeliers (canvas)
js/algos.js           4 algos + moteur de backtest
js/trader.js          moteur de paper trading + coach
js/tooltip.js         infobulles
js/settings.js        paramètres, thèmes, devise, langue, sons
js/quizbank.js        questions du parcours Quiz
js/quiz.js            parcours Quiz (façon Duolingo)
js/courses2.js        modules supplémentaires de l'Académie
js/icons.js           icônes vectorielles
js/i18n.js            traductions EN / 中文 / Русский
js/kb.js              base de connaissances du chat
js/ai.js              Mèche IA : modèle, copilote, alertes, chat
js/config.js          URLs des actus, configuration des comptes
js/news.js            section Actus
js/account.js         comptes et synchronisation
js/tour.js            tutoriel guidé
js/quotetrade.js      trading sur les cours différés (bourses, matières, devises, BRVM) : horaires, levier, règles
js/offline.js         mode hors ligne, installation, bandeau réseau
sw.js                 service worker (cache de l'app et des données)
legal.html            mentions légales, confidentialité, risques
vega/index.html       Vega FX Options Desk (habillage Mèche)
js/vega.js            section Vega Desk
js/courses4.js        6 modules de plus (desk, chocs macro, exécution, portefeuille, crises, outils avancés)
js/quizbank2.js       3 unités de quiz de plus
js/missions2.js       102 missions de plus (généré par scripts/missions/build-missions.js)
js/contentlang.js     contenu pédagogique dans la langue choisie
js/content/           traductions EN, 中文, RU (chargées à la demande)
voix/                 voix de QUANTORA pour la lecture à voix haute, calculée sur l'appareil : modèles Piper « siwis » (corpus SIWIS, CC BY 4.0) réduits en 8 bits, ONNX Runtime Web (MIT), dictionnaire de prononciation français
audio/                introduction et tutoriel (musique originale ; voix de synthèse, timbre de référence issu du corpus SIWIS, CC BY 4.0 ; prononciation native : LJ Speech (domaine public) pour l'anglais, voix « denis » (CC0) pour le russe, Kokoro (Apache 2.0) pour le chinois)
icons/                icônes de l'app (PNG, SVG, iPhone)
scripts/fetch-news.mjs  robot de collecte des actus
supabase/             base de données (migrations), fonctions de paiement, tests
js/account.js         comptes : e-mail (code ou mot de passe), SMS, Google, Apple, 2FA
js/subscribe.js       abonnements (#/abonnement)
js/access.js          région du client, limites du Gratuit et accès Pro
js/real.js            trading réel : compte Binance chiffré + courtiers agréés (#/reel)
js/vendor/            bibliothèque Supabase (copie figée)
js/app.js             état, XP, badges, routeur, accueil, académie, profil
js/live.js            terminal live
js/play.js            missions + swipe
js/lab.js             Algo Lab
js/options.js         Labo options
```

La progression est sauvegardée dans le `localStorage` du navigateur (clé `meche:v1`).

## Avant de commercialiser

- **Nom** : « Mèche » est un nom de travail — vérifier sa disponibilité (INPI / EUIPO) avant dépôt.
- **Argent réel** : Mèche ne détient jamais de fonds. La section « Trading réel » pilote le **propre compte Binance** de l'utilisateur (clé sans retrait, chiffrée sur son appareil, ordres envoyés par son navigateur) et oriente vers des courtiers agréés (`docs/TRADING-REEL.md`). Exécuter des ordres *pour le compte de clients* demanderait un agrément (PSAN/CASP MiCA pour la crypto, PSI pour les titres).
- **Abonnements** : pilote en Afrique de l'Ouest, Gratuit limité + Pro en 3 pass prépayés (300 FCFA la journée, 1 000 FCFA la semaine, 3 000 FCFA le mois, 3 jours offerts), via CinetPay (`docs/PAIEMENTS.md`).
- **Données** : l'API publique Binance est gratuite mais ses conditions d'utilisation doivent être vérifiées pour un usage commercial ; pour actions/indices, prévoir un fournisseur de données sous licence.
- **Contenu** : les cours restent éducatifs ; aucun conseil en investissement personnalisé (activité réglementée).
- **Comptes utilisateurs** : prêts (Supabase, robot `.github/workflows/supabase.yml`, voir `docs/COMPTES.md`) ; la politique de confidentialité et les conditions de vente sont dans `legal.html`.

## Mèche IA : ce qu'elle fait vraiment

- Elle **n'invente pas de données** : elle ne s'entraîne que sur des bougies réelles (jamais sur les données simulées du mode démo).
- Sa précision est **mesurée sur des données qu'elle n'a pas vues** et affichée dans l'onglet Copilote. Si le modèle n'apporte rien sur la période récente, il n'est pas adopté et le copilote s'appuie sur les règles de gestion du risque.
- Elle ne peut **pas** garantir l'absence de pertes : son rôle est d'éviter les erreurs qui ruinent et d'orienter vers des trades au profil gain/risque favorable.
- Le cerveau Claude appelle l'API Anthropic directement depuis le navigateur avec la clé de l'utilisateur : pratique pour tester, mais pour une app publique il faut un serveur intermédiaire qui garde la clé secrète.
