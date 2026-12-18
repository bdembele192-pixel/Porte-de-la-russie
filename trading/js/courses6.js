/* Académie : le parcours « Salle des marchés », un module par desk (obligations, swaps, risques, gestion d'actifs,
   crédit, exécution, valorisation). Les exemples chiffrés reprennent les valeurs par défaut de chaque desk.
   Même format que courses.js. Les modules commencent par « dk- » ; le bouton de fin de quiz ouvre le desk. */
window.M = window.M || {};

Object.assign(M.GLOSSARY, {
  "rendement-actuariel": { t: "Rendement actuariel", d: "Le taux qui égalise le prix d'une obligation et la valeur actuelle de tous ses flux. C'est ce que rapporte l'obligation si on la garde jusqu'à l'échéance." },
  duration: { t: "Duration", d: "La sensibilité du prix d'une obligation aux taux. Une duration modifiée de 8 : le prix baisse d'environ 8 % si le rendement monte de 1 point." },
  convexite: { t: "Convexité", d: "La courbure de la relation prix-rendement. Grâce à elle, une obligation gagne un peu plus quand les taux baissent qu'elle ne perd quand ils montent." },
  dv01: { t: "DV01", d: "Dollar value of a basis point : la variation de valeur d'une position si les taux montent de 0,01 %. Le chiffre de risque de base des traders de taux." },
  "point-base": { t: "Point de base (pb)", d: "Un centième de pour cent : 0,01 %. Une hausse de 25 pb, c'est +0,25 %." },
  "courbe-taux": { t: "Courbe des taux", d: "Le rendement exigé pour chaque échéance, de 3 mois à 30 ans. Normalement montante ; inversée, elle annonce souvent une récession." },
  irs: { t: "Swap de taux (IRS)", d: "Contrat où deux parties échangent des intérêts fixes contre des intérêts variables sur un même nominal, sans échanger le nominal." },
  "change-terme": { t: "Change à terme", d: "Un achat ou une vente de devises à un cours fixé aujourd'hui pour une date future. Il protège importateurs et exportateurs." },
  "swap-change": { t: "Swap de change", d: "Un échange de devises au comptant combiné à l'échange inverse à terme. L'outil de base de la trésorerie des banques." },
  var: { t: "Value at Risk (VaR)", d: "La perte qui ne devrait être dépassée qu'une fois sur 100 (VaR 99 %) sur un horizon donné. Elle ne dit rien des pertes au-delà." },
  "expected-shortfall": { t: "Expected Shortfall", d: "La perte moyenne les jours où la VaR est dépassée. Elle mesure la gravité des queues de distribution." },
  "stress-test": { t: "Stress test", d: "Appliquer à un portefeuille les mouvements d'une crise (passée ou imaginée) pour mesurer la perte possible." },
  correlation: { t: "Corrélation", d: "La tendance de deux actifs à bouger ensemble, de −1 (sens opposé) à +1 (même sens). Plus elle est faible, plus la diversification fonctionne." },
  "frontiere-efficiente": { t: "Frontière efficiente", d: "L'ensemble des portefeuilles qui offrent le meilleur rendement espéré pour chaque niveau de risque (Markowitz)." },
  pd: { t: "Probabilité de défaut (PD)", d: "La probabilité qu'un emprunteur ne rembourse pas dans l'année. Elle vient de la note de crédit." },
  lgd: { t: "Perte en cas de défaut (LGD)", d: "La part du prêt perdue si l'emprunteur fait défaut, une fois la garantie vendue." },
  "perte-attendue": { t: "Perte attendue", d: "PD × LGD × montant exposé : le coût moyen du risque d'un prêt, que le taux doit couvrir." },
  bale: { t: "Bâle III", d: "Les règles internationales qui fixent les fonds propres minimum des banques selon le risque de leurs actifs. La BCEAO les applique dans l'UEMOA." },
  ifrs9: { t: "IFRS 9", d: "La norme comptable qui oblige les banques à provisionner les pertes attendues sur leurs prêts avant qu'elles n'arrivent." },
  "impact-marche": { t: "Impact de marché", d: "Le mouvement de prix causé par son propre ordre. Il grandit avec la taille de l'ordre et la vitesse d'exécution." },
  "implementation-shortfall": { t: "Implementation shortfall", d: "L'écart entre le prix moyen obtenu et le prix au moment où l'ordre est arrivé. La mesure de référence de la qualité d'exécution." },
  dcf: { t: "DCF", d: "Discounted cash flows : la valeur d'une entreprise est la somme de ses flux de trésorerie futurs, actualisés au coût du capital." },
  cmpc: { t: "CMPC (WACC)", d: "Le coût moyen pondéré du capital : le rendement exigé par les actionnaires et les prêteurs, pondéré par leur part du financement." },
  "valeur-terminale": { t: "Valeur terminale", d: "La valeur de tous les flux d'une entreprise au-delà de la période de prévision. Elle pèse souvent plus de la moitié d'un DCF." },
  "dette-nette": { t: "Dette nette", d: "Les dettes financières d'une entreprise moins sa trésorerie. On la retire de la valeur d'entreprise pour obtenir la valeur des actions." },
  ebitda: { t: "EBITDA", d: "Le résultat avant intérêts, impôts, dépréciations et amortissements : une mesure du cash dégagé par l'activité." }
});

Object.assign((M.IC && M.IC.course) || {}, {
  "dk-bond": "scroll", "dk-swap": "swap", "dk-risk": "shieldalert", "dk-portfolio": "piechart", "dk-credit": "handcoins", "dk-execution": "listorder", "dk-valuation": "calculator"
});

M.COURSES.push(
  // ============================================================================ Bond Desk
  {
    id: "dk-bond",
    emoji: "📜",
    title: "Salle des marchés 1 · Les obligations et la courbe des taux",
    sub: "Prix, rendement, duration, convexité et courbe des taux : de quoi lire un écran de trader obligataire.",
    level: "Intermédiaire",
    mins: 12,
    lessons: [
      {
        h: "Une obligation, c'est un prêt découpé en titres",
        body: `<p>Un État ou une entreprise emprunte en émettant des [[obligation|obligations]]. Chaque titre verse un <b>coupon</b> fixe chaque année (ou chaque semestre) et rembourse le <b>nominal</b> à l'échéance.</p>
<p><b>Exemple du Bond Desk :</b> un emprunt du Trésor américain à 10 ans, coupon 4,25 %, coupons semestriels, nominal 1 000 000 $. Tu reçois 21 250 $ tous les six mois pendant 10 ans, puis 1 000 000 $ à la fin.</p>
<p>Le prix se calcule en actualisant chaque flux au [[rendement-actuariel|rendement]] du marché :</p>
<pre>prix = somme des flux / (1 + rendement / 2) ^ (nombre de semestres)</pre>
<p>Avec un rendement de 4,40 %, supérieur au coupon, l'obligation vaut <b>98,80 %</b> de son nominal : on l'achète un peu moins cher pour compenser son coupon plus faible que le marché.</p>
<p>Retiens la règle d'or : <b>quand les taux montent, le prix des obligations baisse</b>, et inversement.</p>`
      },
      {
        h: "Duration, DV01 et convexité",
        body: `<p>La [[duration]] modifiée mesure la sensibilité du prix aux taux. Pour notre 10 ans, elle vaut <b>8,06</b> : si le rendement monte de 1 point, le prix baisse d'environ 8,06 %.</p>
<p>Les traders parlent plutôt en [[dv01|DV01]] : la perte en monnaie pour une hausse de 0,01 % ([[point-base|1 point de base]]).</p>
<pre>DV01 ≈ prix × duration modifiée × 0,0001
     ≈ 987 970 × 8,06 × 0,0001 ≈ 796 $</pre>
<p>La duration est une ligne droite ; le vrai prix suit une courbe. L'écart s'appelle la [[convexite|convexité]] : elle fait gagner un peu plus quand les taux baissent qu'on ne perd quand ils montent. Dans le desk, compare la courbe noire et la ligne dorée.</p>
<p>Plus l'échéance est longue et le coupon faible, plus la duration est grande. Un zéro-coupon de 10 ans a une duration d'environ 10 ans.</p>`
      },
      {
        h: "La courbe des taux et ses déformations",
        body: `<p>La [[courbe-taux|courbe des taux]] donne le rendement pour chaque échéance. En temps normal, elle monte : prêter 10 ans est plus risqué que prêter 3 mois. Quand elle s'<b>inverse</b> (taux courts au-dessus des longs), les marchés anticipent des baisses de taux, souvent avant une récession, comme aux États-Unis en 2022-2024.</p>
<p>Elle bouge de trois façons, que tu peux tester dans l'onglet Courbe des taux :</p>
<ul>
<li><b>Parallèle</b> : tous les taux montent ou baissent ensemble.</li>
<li><b>Pente</b> : l'écart entre taux longs et courts s'élargit (pentification) ou se réduit (aplatissement, comme en 2022 quand la Fed a monté ses taux).</li>
<li><b>Courbure</b> : le milieu de la courbe bouge seul (papillon).</li>
</ul>
<p>Dans l'onglet Portefeuille, une hausse parallèle de 100 pb fait perdre environ <b>1,5 million de dollars</b> sur 22 millions d'obligations : c'est la duration du portefeuille (environ 6,9) en action. Les « key rate DV01 » montrent que le risque se concentre sur le 10 ans.</p>`
      }
    ],
    key: ["Quand les taux montent, le prix des obligations baisse", "Duration modifiée = perte en % pour +1 point de rendement", "DV01 = perte pour +0,01 %, le chiffre de risque des traders de taux", "Une courbe inversée annonce souvent une récession"],
    quiz: [
      { q: "Les taux du marché montent. Le prix d'une obligation à taux fixe déjà émise…", o: ["Baisse", "Monte", "Ne bouge pas"], a: 0, why: "Ses coupons fixes deviennent moins attractifs que les nouvelles émissions : son prix baisse pour que son rendement rejoigne le marché." },
      { q: "Une obligation a une duration modifiée de 6. Le rendement monte de 0,5 point. Son prix…", o: ["Baisse d'environ 3 %", "Baisse d'environ 6 %", "Monte de 3 %"], a: 0, why: "6 × 0,5 = 3 % de baisse environ." },
      { q: "Le DV01 d'une position est de 5 000 $. Les taux montent de 10 pb. La perte est d'environ…", o: ["50 000 $", "5 000 $", "500 $"], a: 0, why: "10 points de base × 5 000 $ par point = 50 000 $." },
      { q: "Une courbe des taux inversée signifie que…", o: ["Les taux courts sont plus élevés que les taux longs", "Les taux sont négatifs", "Les taux longs montent plus vite que les courts"], a: 0, why: "Le marché anticipe des baisses de taux futures, souvent liées à un ralentissement." }
    ],
    try: "desk:bond"
  },

  // ============================================================================ Swap Desk
  {
    id: "dk-swap",
    emoji: "🔁",
    title: "Salle des marchés 2 · Swaps de taux et change à terme",
    sub: "Comment les banques et les entreprises se protègent contre les taux et les devises.",
    level: "Intermédiaire",
    mins: 11,
    lessons: [
      {
        h: "Le swap de taux : échanger du fixe contre du variable",
        body: `<p>Une PME a emprunté 10 millions de dollars à taux variable (SOFR + marge). Si les taux montent, ses intérêts explosent. Elle signe un [[irs|swap de taux]] : elle <b>paie un taux fixe</b> à la banque et <b>reçoit le taux variable</b>, qui compense celui de son prêt. Son coût devient fixe.</p>
<p>Le nominal n'est jamais échangé : seul le solde des intérêts est payé à chaque date. Le swap ne coûte rien à la signature, car le taux fixe est choisi pour que les deux jambes aient la même valeur : c'est le <b>taux de swap au pair</b>.</p>
<pre>taux au pair = (1 − facteur d'actualisation final) / somme des (durée × facteur d'actualisation)</pre>
<p>Dans le Swap Desk, avec la courbe du dollar, le swap 5 ans au pair vaut environ <b>4,00 %</b>. Un contrat signé à 3,80 % vaut donc environ +91 000 $ pour celui qui paie le fixe : il paie moins que le prix du marché.</p>`
      },
      {
        h: "Le change à terme : bloquer un cours",
        body: `<p>Un importateur de Bamako doit payer 1 million de dollars dans 3 mois. Si le dollar monte, sa facture en francs CFA grimpe. Avec le [[change-terme|change à terme]], il fixe aujourd'hui le cours de son achat futur.</p>
<p>Ce cours à terme ne prédit pas l'avenir : il découle de l'écart de taux entre les deux devises (parité couverte des taux d'intérêt).</p>
<pre>cours à terme = comptant × (1 + taux devise de cotation × jours/360) / (1 + taux devise de base × jours/360)</pre>
<p>Pour l'EUR/USD à 1,1600, taux euro 2,00 % et dollar 3,75 % à 90 jours, le terme vaut environ <b>1,1650</b> : l'euro coûte plus cher à terme parce qu'il rapporte moins d'intérêts que le dollar.</p>
<p>Le franc CFA étant arrimé à l'euro (1 € = 655,957 F), le cours USD/XOF suit celui de l'euro contre le dollar.</p>`
      },
      {
        h: "Le swap de change : la trésorerie au quotidien",
        body: `<p>Une banque de Dakar a des francs CFA mais a besoin de dollars pendant 3 mois. Plutôt que d'emprunter des dollars, elle fait un [[swap-change|swap de change]] : elle échange ses francs contre des dollars aujourd'hui, et s'engage à faire l'échange inverse dans 3 mois au cours à terme.</p>
<p>L'écart entre le cours d'aujourd'hui et le cours à terme représente le coût de l'opération. Par la parité des taux, se procurer des dollars par le swap revient à les payer au <b>taux du dollar</b>, souvent moins cher qu'un emprunt direct (6 % dans l'exemple du desk).</p>
<p>Les swaps de change sont le premier marché des devises dans le monde. Les banques centrales en signent entre elles en temps de crise pour fournir des dollars à leurs banques.</p>`
      }
    ],
    key: ["Un swap de taux échange des intérêts fixes contre variables, sans échanger le nominal", "À la signature, un swap vaut zéro : le taux fixe est le taux au pair", "Le cours à terme vient de l'écart de taux, pas d'une prévision", "Le swap de change permet d'obtenir une devise pour une période sans l'emprunter"],
    quiz: [
      { q: "Une entreprise endettée à taux variable craint une hausse des taux. Dans un swap, elle doit…", o: ["Payer le fixe et recevoir le variable", "Recevoir le fixe et payer le variable", "Acheter des obligations"], a: 0, why: "Le variable reçu compense celui de son prêt : il lui reste un coût fixe." },
      { q: "À la signature, un swap de taux au pair vaut…", o: ["Zéro pour les deux parties", "Le nominal", "Le taux fixe multiplié par la durée"], a: 0, why: "Le taux fixe est choisi pour que les deux jambes aient la même valeur actuelle." },
      { q: "Le dollar rapporte plus d'intérêts que l'euro. Le cours à terme EUR/USD est…", o: ["Plus élevé que le comptant", "Plus bas que le comptant", "Égal au comptant"], a: 0, why: "L'euro, qui rapporte moins, cote plus cher à terme pour éviter un arbitrage sans risque." },
      { q: "Le cours USD/XOF suit principalement…", o: ["Le cours de l'euro contre le dollar", "Le prix du cacao", "Les taux de la Fed seulement"], a: 0, why: "Le franc CFA est arrimé à l'euro : son cours contre le dollar suit l'EUR/USD." }
    ],
    try: "desk:swap"
  },

  // ============================================================================ Risk Desk
  {
    id: "dk-risk",
    emoji: "🛡️",
    title: "Salle des marchés 3 · Mesurer le risque : VaR et stress tests",
    sub: "Le rapport que la direction d'une banque lit chaque matin, expliqué pas à pas.",
    level: "Avancé",
    mins: 12,
    lessons: [
      {
        h: "La Value at Risk",
        body: `<p>La [[var|Value at Risk]] répond à une question simple : <b>quelle perte ne devrait être dépassée qu'un jour sur 100 ?</b> Sur le Risk Desk, le portefeuille de départ (21,5 millions de dollars d'expositions) a une VaR 99 % à 1 jour d'environ <b>300 000 $</b>.</p>
<p>Trois méthodes existent :</p>
<ul>
<li><b>Historique</b> : on rejoue les 500 derniers jours de marché sur le portefeuille actuel et on prend la 5e pire journée.</li>
<li><b>Paramétrique</b> : on suppose des rendements normaux. VaR = 2,33 × écart-type du portefeuille. Rapide, mais sous-estime les crises.</li>
<li><b>Monte-Carlo</b> : on simule des milliers de scénarios. Le plus flexible.</li>
</ul>
<p>La VaR ne dit rien de l'ampleur des pertes au-delà. C'est le rôle de l'[[expected-shortfall|Expected Shortfall]] : la perte moyenne les jours où la VaR est dépassée. Bâle III l'a adoptée pour calculer les fonds propres.</p>`
      },
      {
        h: "La diversification et la contribution au risque",
        body: `<p>La VaR d'un portefeuille est plus petite que la somme des VaR de ses lignes : c'est la diversification. Elle dépend de la [[correlation|corrélation]] entre les actifs. Dans le desk, la diversification réduit le risque d'environ <b>48 %</b>.</p>
<p>Le risk manager regarde ensuite <b>qui consomme le risque</b> : la contribution de chaque position tient compte de ses corrélations. La position courte sur l'euro a une contribution négative : elle réduit le risque, c'est une couverture.</p>
<p>Enfin, il vérifie le modèle par le <b>backtesting</b> : sur 250 jours, une VaR 99 % devrait être dépassée environ 2 à 3 fois. Bâle classe le modèle en feux tricolores : vert (0 à 4 dépassements), orange (5 à 9) et rouge (10 ou plus).</p>`
      },
      {
        h: "Stress tests et limites",
        body: `<p>Un [[stress-test|stress test]] applique au portefeuille d'aujourd'hui les mouvements d'une crise : la faillite de Lehman en 2008 (actions −30 %), le Covid en 2020, la hausse des taux de 2022 (obligations et actions en baisse ensemble), la faillite de FTX.</p>
<p>2022 est instructif : les obligations, censées protéger les portefeuilles, ont chuté en même temps que les actions. Les corrélations changent en période de crise, et la VaR historique calculée sur une période calme ne le voit pas.</p>
<p>La direction fixe des <b>limites</b> : VaR maximale, perte en stress maximale, concentration. Au-delà de 80 % d'utilisation, le risk manager alerte ; au-delà de 100 %, le trader doit réduire ses positions le jour même.</p>`
      }
    ],
    key: ["VaR 99 % : la perte dépassée un jour sur 100", "L'Expected Shortfall mesure la gravité des pertes au-delà de la VaR", "La diversification dépend des corrélations, qui montent en crise", "Stress tests et limites complètent toujours la VaR"],
    quiz: [
      { q: "Une VaR 99 % à 1 jour de 1 million signifie…", o: ["Une perte supérieure à 1 million n'arrive qu'environ un jour sur 100", "On ne peut jamais perdre plus d'1 million", "On gagne 1 million 99 jours sur 100"], a: 0, why: "La VaR fixe un seuil de probabilité, pas une perte maximale." },
      { q: "Pourquoi l'Expected Shortfall complète-t-il la VaR ?", o: ["Il mesure la perte moyenne au-delà de la VaR", "Il est plus facile à calculer", "Il ignore les crises"], a: 0, why: "La VaR dit où commence la queue de distribution, l'ES dit à quel point elle est profonde." },
      { q: "Une position avec une contribution négative à la VaR…", o: ["Réduit le risque du portefeuille", "Est la plus risquée", "Doit être fermée"], a: 0, why: "Elle évolue à l'inverse du reste du portefeuille : c'est une couverture." },
      { q: "Sur 250 jours, une VaR 99 % est dépassée 12 fois. Selon Bâle, le modèle est…", o: ["En zone rouge", "En zone verte", "Parfait"], a: 0, why: "10 dépassements ou plus : le modèle sous-estime le risque et est rejeté." }
    ],
    try: "desk:risk"
  },

  // ============================================================================ Portfolio Desk
  {
    id: "dk-portfolio",
    emoji: "🥧",
    title: "Salle des marchés 4 · Construire un portefeuille",
    sub: "Diversification, frontière efficiente, projection d'épargne et attribution de performance.",
    level: "Intermédiaire",
    mins: 10,
    lessons: [
      {
        h: "Rendement, risque et diversification",
        body: `<p>Chaque classe d'actifs a un rendement espéré et une volatilité. Les actions américaines rapportent plus à long terme (environ 7,5 % par an dans les hypothèses du desk) mais varient beaucoup (17 % de volatilité). Les obligations d'État rapportent moins mais sont plus stables.</p>
<p>Le secret de Harry Markowitz : mélanger des actifs qui ne bougent pas ensemble réduit le risque <b>sans réduire autant le rendement</b>. C'est pourquoi un portefeuille équilibré a une volatilité (environ 9 %) bien plus faible que la moyenne de ses lignes.</p>
<p>Le [[sharpe|ratio de Sharpe]] mesure le rendement obtenu au-delà du taux sans risque, par unité de risque. C'est l'indicateur que tous les gérants comparent.</p>`
      },
      {
        h: "La frontière efficiente",
        body: `<p>Dans le Portfolio Desk, chaque point gris est un portefeuille possible. Le bord haut gauche du nuage est la [[frontiere-efficiente|frontière efficiente]] : pour un risque donné, on ne peut pas faire mieux.</p>
<ul>
<li>Un portefeuille <b>sous la frontière</b> est inefficace : un autre offre plus de rendement pour le même risque.</li>
<li>Le point de <b>variance minimale</b> est le portefeuille le moins risqué possible.</li>
<li>Le point au <b>meilleur Sharpe</b> est celui que la droite tracée depuis le taux sans risque touche : en théorie, le meilleur mélange risqué.</li>
</ul>
<p>Attention : ces calculs reposent sur des hypothèses de rendement incertaines. Les gérants s'en servent comme d'une boussole, pas comme d'une vérité.</p>`
      },
      {
        h: "Projeter et expliquer la performance",
        body: `<p>L'onglet Projection simule 2 000 trajectoires mois par mois. Avec 10 000 au départ et 200 par mois pendant 15 ans dans un portefeuille équilibré, la valeur médiane est d'environ <b>78 000</b> pour 46 000 versés. Mais la fourchette va d'environ 56 000 à 110 000 : un conseiller présente toujours une fourchette, jamais un chiffre unique.</p>
<p>Chaque année, un gérant explique son écart avec un <b>indice de référence</b> (par exemple 60 % actions, 40 % obligations). L'<b>effet allocation</b> mesure ce que ses paris lui ont rapporté : en 2022, détenir moins d'obligations longues que l'indice, ou un peu d'or, a protégé les portefeuilles.</p>`
      }
    ],
    key: ["La diversification réduit le risque sans réduire autant le rendement", "La frontière efficiente regroupe les meilleurs portefeuilles pour chaque risque", "Une projection se présente en fourchette", "L'attribution explique l'écart avec l'indice de référence"],
    quiz: [
      { q: "Pourquoi un portefeuille diversifié est-il moins volatil que la moyenne de ses actifs ?", o: ["Parce que les actifs ne bougent pas tous ensemble", "Parce qu'il contient moins d'actions", "Parce qu'il rapporte moins"], a: 0, why: "Quand les corrélations sont inférieures à 1, les mouvements se compensent en partie." },
      { q: "Un portefeuille situé sous la frontière efficiente…", o: ["Peut être amélioré sans prendre plus de risque", "Est le meilleur possible", "N'existe pas"], a: 0, why: "Un autre portefeuille offre plus de rendement pour le même risque." },
      { q: "Le ratio de Sharpe mesure…", o: ["Le rendement au-delà du taux sans risque, par unité de risque", "Le rendement total", "Le nombre d'actifs"], a: 0, why: "(rendement − taux sans risque) / volatilité." },
      { q: "En 2022, les obligations et les actions ont baissé ensemble. Conséquence ?", o: ["La diversification actions-obligations a mal protégé", "Les obligations ont protégé comme d'habitude", "Le Sharpe a augmenté"], a: 0, why: "La hausse des taux a fait chuter les deux classes d'actifs : leur corrélation est devenue positive." }
    ],
    try: "desk:portfolio"
  },

  // ============================================================================ Credit Desk
  {
    id: "dk-credit",
    emoji: "🤝",
    title: "Salle des marchés 5 · Accorder un prêt comme une banque",
    sub: "Scoring, perte attendue, capital Bâle, taux minimum et provisions IFRS 9.",
    level: "Intermédiaire",
    mins: 12,
    lessons: [
      {
        h: "Étudier un dossier de crédit",
        body: `<p>Le chargé d'affaires vérifie d'abord la <b>capacité de remboursement</b>. Le premier critère est le taux d'endettement : toutes les mensualités divisées par le revenu (ou l'EBE pour une entreprise). Au-delà d'environ 35 à 40 %, le prêt devient dangereux.</p>
<p><b>Exemple du Credit Desk :</b> une PME de Bamako demande 25 millions de FCFA sur 36 mois à 11 %. Mensualité : 818 468 F. Avec 300 000 F d'autres dettes et un EBE de 4,5 millions par mois, le taux d'endettement est de 24,9 % : acceptable.</p>
<p>La banque transforme ensuite le dossier en <b>note</b> avec une grille statistique : ancienneté de l'activité, historique de paiement, garantie, durée. La note donne une [[pd|probabilité de défaut]] à un an. Ici, 740 points, soit une PD d'environ 0,3 % : accord.</p>`
      },
      {
        h: "Perte attendue et capital réglementaire",
        body: `<p>La [[perte-attendue|perte attendue]] se calcule avec trois chiffres :</p>
<pre>perte attendue = PD × LGD × EAD
PD  = probabilité de défaut
LGD = part perdue en cas de défaut, une fois la garantie vendue
EAD = montant exposé</pre>
<p>Une garantie réduit la [[lgd|LGD]], mais la banque applique une décote : un stock nanti ne se revend qu'à environ 50 % de sa valeur, une hypothèque à 70 %.</p>
<p>Pour les pertes <b>inattendues</b>, les règles de [[bale|Bâle]] imposent des fonds propres. La formule dite IRB calcule les pertes d'une très mauvaise année (1 sur 1 000) et donne les actifs pondérés (RWA). La banque doit bloquer environ 11,5 % de ces RWA en fonds propres dans l'exemple.</p>`
      },
      {
        h: "Le bon taux et les provisions",
        body: `<p>Le taux minimum d'un prêt doit couvrir quatre choses :</p>
<ul>
<li>le <b>coût de la ressource</b> (ce que coûte l'argent à la banque) ;</li>
<li>les <b>frais de gestion</b> ;</li>
<li>la <b>perte attendue</b> ;</li>
<li>la <b>rémunération des fonds propres</b> bloqués, au niveau exigé par les actionnaires (15 % par exemple).</li>
</ul>
<p>Le <b>RAROC</b> (rentabilité ajustée du risque) compare le revenu net du prêt au capital mobilisé. Un prêt à un client risqué à un taux trop bas détruit de la valeur, même s'il est remboursé.</p>
<p>Enfin, la norme [[ifrs9|IFRS 9]] oblige à provisionner avant la perte : 12 mois de perte attendue pour un prêt sain (étape 1), toute la durée du prêt si le risque monte (étape 2), la perte estimée en cas de défaut (étape 3). En récession, les provisions grimpent pour tous les prêts à la fois.</p>`
      }
    ],
    key: ["Taux d'endettement : le premier critère d'un dossier", "Perte attendue = PD × LGD × EAD", "Bâle impose des fonds propres pour les pertes inattendues", "Le taux doit couvrir coût de l'argent, frais, perte attendue et capital"],
    quiz: [
      { q: "Un client gagne 1 000 000 F par mois et paie déjà 200 000 F de crédits. Une mensualité de 250 000 F porte son taux d'endettement à…", o: ["45 %", "25 %", "20 %"], a: 0, why: "(200 000 + 250 000) / 1 000 000 = 45 % : trop élevé." },
      { q: "PD 2 %, LGD 50 %, montant 10 millions. La perte attendue est de…", o: ["100 000", "1 000 000", "200 000"], a: 0, why: "0,02 × 0,5 × 10 000 000 = 100 000." },
      { q: "Pourquoi une banque applique-t-elle une décote à la garantie ?", o: ["Parce qu'en cas de défaut, elle la revend moins cher que sa valeur", "Pour réduire les impôts", "Pour augmenter la note du client"], a: 0, why: "Vendre un stock ou un bien en urgence rapporte moins que sa valeur estimée." },
      { q: "Selon IFRS 9, un prêt dont le risque a nettement augmenté (étape 2) est provisionné pour…", o: ["La perte attendue sur toute sa durée", "La perte sur 12 mois", "Rien"], a: 0, why: "L'étape 2 passe à la perte attendue sur la vie entière du prêt." }
    ],
    try: "desk:credit"
  },

  // ============================================================================ Execution Desk
  {
    id: "dk-execution",
    emoji: "📋",
    title: "Salle des marchés 6 · Exécuter un gros ordre",
    sub: "Carnet d'ordres, impact de marché, TWAP, VWAP et coût d'exécution.",
    level: "Intermédiaire",
    mins: 9,
    lessons: [
      {
        h: "Le carnet d'ordres et l'impact de marché",
        body: `<p>Le [[carnet]] montre les ordres en attente : les acheteurs (bid) d'un côté, les vendeurs (ask) de l'autre. Un ordre au marché « mange » les niveaux un par un : plus il est gros, plus il va chercher des prix éloignés.</p>
<p>C'est l'[[impact-marche|impact de marché]]. Il grandit avec la taille de l'ordre et sa vitesse. Sur une action très liquide comme Apple, la fourchette est d'environ 1,5 point de base ; sur une valeur peu liquide de la BRVM, elle peut dépasser 50 points de base et le carnet est mince.</p>
<p>Dans l'Execution Desk, acheter d'un coup 10 % du volume du jour d'Apple coûte environ <b>150 points de base</b>, contre environ 25 pour un ordre découpé sur 2 heures.</p>`
      },
      {
        h: "Les algorithmes d'exécution",
        body: `<p>Les desks actions confient les gros ordres à des algorithmes qui les découpent en petits morceaux :</p>
<ul>
<li><b>[[twap|TWAP]]</b> : la même quantité chaque minute. Simple, mais ignore les heures creuses.</li>
<li><b>[[vwap|VWAP]]</b> : suit la courbe de volume habituelle (beaucoup à l'ouverture et à la clôture, peu à midi). Le plus utilisé.</li>
<li><b>Participation</b> : prend un pourcentage fixe du volume réel (15 % par exemple). La durée s'adapte au marché.</li>
</ul>
<p>Le dilemme du trader : aller vite coûte de l'impact, aller lentement expose au risque que le prix parte. Plus l'ordre est gros par rapport au volume, plus il faut étaler.</p>`
      },
      {
        h: "Mesurer la qualité d'exécution",
        body: `<p>Le gérant qui donne l'ordre veut savoir s'il a été bien exécuté. Deux mesures :</p>
<ul>
<li>L'<b>[[implementation-shortfall|implementation shortfall]]</b> : l'écart entre le prix moyen obtenu et le prix au moment où l'ordre est arrivé (prix d'arrivée), en points de base.</li>
<li>L'écart au <b>VWAP du marché</b> : a-t-on acheté moins cher que la moyenne des échanges de la période ?</li>
</ul>
<p>En Europe, la directive MiFID II oblige les intermédiaires à prouver qu'ils recherchent la meilleure exécution pour leurs clients. Ces mesures servent de preuve.</p>`
      }
    ],
    key: ["Un gros ordre fait bouger le prix contre soi : c'est l'impact de marché", "TWAP découpe dans le temps, VWAP suit le volume", "Aller vite coûte de l'impact, aller lentement expose au risque de prix", "Implementation shortfall = prix moyen contre prix d'arrivée"],
    quiz: [
      { q: "Pourquoi découpe-t-on un gros ordre en petits morceaux ?", o: ["Pour limiter l'impact sur le prix", "Pour payer moins de taxes", "Pour cacher l'ordre au régulateur"], a: 0, why: "De petits ordres se fondent dans le volume et font moins bouger le prix." },
      { q: "L'algorithme VWAP…", o: ["Suit la courbe de volume habituelle de la journée", "Achète tout à l'ouverture", "Achète la même quantité chaque minute"], a: 0, why: "Il exécute davantage quand le marché échange le plus." },
      { q: "Tu achètes avec un prix moyen de 101 alors que le prix d'arrivée était 100. L'implementation shortfall est de…", o: ["100 points de base", "1 point de base", "10 points de base"], a: 0, why: "1 / 100 = 1 % = 100 points de base." },
      { q: "Sur une action peu liquide, il vaut mieux…", o: ["Étaler l'ordre plus longtemps", "Passer un seul ordre au marché", "Augmenter la taille"], a: 0, why: "Le carnet est mince : un ordre rapide paierait des prix très éloignés." }
    ],
    try: "desk:execution"
  },

  // ============================================================================ Valuation Desk
  {
    id: "dk-valuation",
    emoji: "🧮",
    title: "Salle des marchés 7 · Combien vaut une entreprise ?",
    sub: "DCF, coût du capital, valeur terminale, sensibilité et multiples de comparables.",
    level: "Avancé",
    mins: 12,
    lessons: [
      {
        h: "Des flux de trésorerie futurs à la valeur d'entreprise",
        body: `<p>Une entreprise vaut le cash qu'elle produira, ramené à aujourd'hui. C'est la méthode [[dcf|DCF]]. On prévoit d'abord le <b>flux de trésorerie disponible</b> de chaque année :</p>
<pre>flux disponible = EBITDA − impôts sur le résultat d'exploitation
                − investissements − hausse du besoin en fonds de roulement</pre>
<p>Puis on l'actualise au [[cmpc|coût du capital]] (CMPC). Au-delà de 5 ans, on calcule une [[valeur-terminale|valeur terminale]] :</p>
<pre>valeur terminale = flux de l'année 5 × (1 + g) / (CMPC − g)</pre>
<p>où g est la croissance à l'infini, toujours modeste (2 à 3 %). Dans l'exemple de l'opérateur télécom ouest-africain, la valeur terminale représente environ <b>66 %</b> de la valeur d'entreprise : c'est souvent le cas.</p>`
      },
      {
        h: "Le coût du capital",
        body: `<p>Le CMPC (WACC en anglais) mélange le coût des deux financeurs :</p>
<pre>coût des fonds propres = taux sans risque + bêta × prime de marché + prime pays
CMPC = coût des fonds propres × part des fonds propres
     + coût de la dette après impôt × part de la dette</pre>
<p>Le <b>bêta</b> mesure la sensibilité de l'action au marché. La <b>prime pays</b> ajoute le risque d'investir dans un pays donné : elle est plus élevée en Afrique de l'Ouest qu'aux États-Unis, ce qui réduit la valeur des entreprises locales à flux égaux.</p>
<p>Pour l'opérateur télécom de l'exemple : 6 % + 0,8 × 5,5 % + 3,5 % = 13,9 % pour les fonds propres, et un CMPC d'environ <b>12,1 %</b>.</p>`
      },
      {
        h: "De l'entreprise à l'action, et la comparaison avec le marché",
        body: `<p>Valeur des fonds propres = valeur d'entreprise − [[dette-nette|dette nette]]. Divisée par le nombre d'actions, elle donne la valeur par action, comparée au cours de bourse pour formuler une recommandation : acheter, conserver ou vendre.</p>
<p>Le résultat dépend énormément des hypothèses : un demi-point de CMPC ou de croissance change la valeur de 10 à 20 %. C'est pourquoi l'onglet Sensibilité montre une grille, et pourquoi les analystes comparent toujours avec les <b>multiples</b> d'entreprises semblables (valeur d'entreprise / EBITDA, [[per|PER]]).</p>
<p>Les banques d'affaires résument tout dans un graphique « football field » : une barre par méthode, et le cours actuel en pointillés. Une offre de rachat se négocie là où les fourchettes se recoupent.</p>`
      }
    ],
    key: ["Une entreprise vaut ses flux futurs actualisés au coût du capital", "La valeur terminale pèse souvent plus de la moitié de la valeur", "CMPC = coût des fonds propres et de la dette, pondérés", "On présente toujours une fourchette et on la compare aux multiples"],
    quiz: [
      { q: "Le CMPC augmente. La valeur DCF de l'entreprise…", o: ["Baisse", "Monte", "Ne change pas"], a: 0, why: "Les flux futurs sont actualisés à un taux plus élevé : ils valent moins aujourd'hui." },
      { q: "Valeur d'entreprise 500, dette nette 100, 10 actions. La valeur par action est de…", o: ["40", "50", "60"], a: 0, why: "(500 − 100) / 10 = 40." },
      { q: "Pourquoi la croissance à l'infini doit-elle rester modeste ?", o: ["Aucune entreprise ne peut croître plus vite que l'économie pour toujours", "Pour payer moins d'impôts", "Parce que le CMPC est faible"], a: 0, why: "À très long terme, la croissance d'une entreprise ne peut pas dépasser celle de l'économie." },
      { q: "Une prime de risque pays plus élevée…", o: ["Réduit la valeur de l'entreprise à flux égaux", "Augmente la valeur de l'entreprise", "N'a aucun effet"], a: 0, why: "Elle augmente le coût des fonds propres, donc le taux d'actualisation." }
    ],
    try: "desk:valuation"
  }
);
