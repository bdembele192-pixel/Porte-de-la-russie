/* Académie : le parcours Vega Desk complet, en 12 modules (un par onglet du desk, plus les bases, des études de cas
   et une fiche mémo). Tous les exemples chiffrés sont calculés avec le modèle de Garman-Kohlhagen sur les mêmes
   paramètres que le simulateur : EUR/USD 1,0850, taux USD 5,25 %, taux EUR 3,75 %, volatilité 7,85 %.
   Même format que courses.js. Les modules commencent par « vg- » ; vega/help.js renvoie vers leurs chapitres. */
window.M = window.M || {};

Object.assign(M.GLOSSARY, {
  atm: { t: "ATM (à la monnaie)", d: "Une option dont le prix d'exercice est égal au cours actuel (ou au cours à terme). C'est la plus échangée et la plus sensible à la volatilité." },
  nominal: { t: "Nominal", d: "Le montant sur lequel porte l'option, par exemple 5 millions d'euros. La prime et les grecques se multiplient par ce montant." },
  "points-terme": { t: "Points de terme", d: "L'écart entre le cours à terme et le cours au comptant, en pips. Il vient de la différence de taux d'intérêt entre les deux devises." },
  "garman-kohlhagen": { t: "Garman-Kohlhagen", d: "La version de Black-Scholes pour les devises : elle tient compte des deux taux d'intérêt (celui de l'euro et celui du dollar)." },
  skew: { t: "Skew", d: "La différence de volatilité entre les calls et les puts éloignés. Un skew « côté puts » veut dire que le marché paie plus cher la protection contre la baisse." },
  "surface-vol": { t: "Surface de volatilité", d: "Le tableau des volatilités implicites pour chaque échéance et chaque niveau de prix d'exercice. C'est la « carte des prix » d'un desk d'options." },
  "structure-echeance": { t: "Structure par échéance", d: "Comment la volatilité ATM varie selon l'échéance (1 semaine, 1 mois, 1 an…). Elle monte en général avec le temps et s'inverse en période de crise." },
  butterfly: { t: "Butterfly (papillon)", d: "Stratégie qui gagne si le prix reste près d'un niveau. En volatilité, le butterfly 25 delta mesure à quel point les ailes du smile sont plus chères que le centre." },
  straddle: { t: "Straddle", d: "Achat (ou vente) d'un call et d'un put au même prix d'exercice. L'acheteur gagne si le prix bouge beaucoup, dans un sens ou dans l'autre." },
  strangle: { t: "Strangle", d: "Comme le straddle, mais avec un call et un put éloignés du cours. Moins cher, mais il faut un plus grand mouvement pour gagner." },
  condor: { t: "Condor", d: "Stratégie à quatre options qui gagne si le prix reste dans un couloir. Plus large et plus prudente que le butterfly." },
  seagull: { t: "Seagull (mouette)", d: "Stratégie de couverture d'entreprise à trois options : on achète une protection et on la finance en vendant une option éloignée." },
  vanna: { t: "Vanna", d: "Combien ton delta change quand la volatilité bouge. Elle crée des surprises quand le spot et la vol bougent en même temps." },
  volga: { t: "Volga", d: "Combien ton vega change quand la volatilité bouge : la « convexité en vol ». Positive, elle te fait gagner sur les grands mouvements de vol." },
  "gamma-scalping": { t: "Gamma scalping", d: "Technique de l'acheteur d'options : couvrir son delta à chaque mouvement pour encaisser, petit à petit, le gain de convexité." },
  book: { t: "Book", d: "L'ensemble des positions d'un trader ou d'un desk. On parle de « gérer son book »." },
  "biais-inventaire": { t: "Biais d'inventaire", d: "Ajuster son prix selon ses positions : plus généreux si le trade réduit ton risque, plus cher s'il l'aggrave." },
  "juste-valeur": { t: "Juste valeur", d: "Le prix théorique d'une option donné par le modèle, au milieu entre le prix d'achat et le prix de vente." },
  regime: { t: "Régime de marché", d: "L'humeur du marché : calme, aversion au risque (panique, vol en hausse) ou appétit pour le risque (optimisme, vol en baisse)." },
  "risque-base": { t: "Risque de base", d: "Le risque qu'une couverture ne bouge pas exactement comme la position couverte, par exemple deux échéances différentes." },
  bucket: { t: "Bucket (case d'échéance)", d: "Une tranche d'échéance (1 semaine, 1 mois, 3 mois…) dans laquelle on regroupe les risques pour voir où ils se concentrent." },
  "break-even": { t: "Point mort", d: "Le niveau que le prix doit atteindre pour qu'une stratégie couvre exactement ce qu'elle a coûté." }
});

M.COURSES.push(
  // ============================================================================ 1
  {
    id: "vg-bases",
    emoji: "🧭",
    title: "Vega 1 · Les options de change, de zéro",
    sub: "EUR/USD, pip, nominal, cours à terme, call et put : tout ce qu'il faut avant d'ouvrir le desk.",
    level: "Intermédiaire",
    mins: 14,
    lessons: [
      {
        h: "Ce que tu échanges : l'EUR/USD",
        body: `<p>L'<b>EUR/USD</b> donne le prix d'un euro en dollars. À 1,0850, un euro vaut 1,0850 dollar. L'euro est la devise <b>de base</b>, le dollar la devise <b>de cotation</b> : tous les prix et tous les gains du desk sont en dollars.</p>
<p>Le plus petit mouvement suivi s'appelle le [[pip]] : 0,0001. Si l'EUR/USD passe de 1,0850 à 1,0862, il a pris <b>12 pips</b>.</p>
<p>Le [[nominal]] est le montant en euros sur lequel porte un trade. C'est lui qui transforme des pips en argent :</p>
<pre>gain en $ = nominal en € × mouvement
1 000 000 € × 0,0001 = 100 $ par pip</pre>
<p>Retiens ce repère : <b>1 million d'euros = 100 dollars par pip</b>. Avec 7 millions d'euros d'exposition, chaque pip vaut 700 dollars, et un mouvement de 50 pips vaut 35 000 dollars.</p>`
      },
      {
        h: "Le cours à terme et les deux taux d'intérêt",
        body: `<p>Une option de change livre des devises <b>plus tard</b>. Son prix dépend donc du [[forward|cours à terme]], et non du cours d'aujourd'hui. Ce cours à terme vient de la différence de taux entre les deux monnaies :</p>
<pre>F = S × e^((rd − rf) × T)
S = spot, rd = taux du dollar, rf = taux de l'euro, T = durée en années</pre>
<p><b>Exemple Vega :</b> spot 1,0850, taux USD 5,25 %, taux EUR 3,75 %, échéance 30 jours (T = 30/365 = 0,0822).</p>
<pre>F = 1,0850 × e^(0,015 × 0,0822) = 1,08634</pre>
<p>Le cours à terme est plus haut de <b>13,4 pips</b> : ce sont les [[points-terme|points de terme]]. Pourquoi ? Parce que le dollar rapporte plus que l'euro : pour qu'il n'y ait pas d'argent gratuit, l'euro doit valoir un peu plus cher à terme. Tu vois ce chiffre en haut du desk (« Terme 1M ») et dans le Calculateur.</p>`
      },
      {
        h: "Call, put, prix d'exercice et prime",
        body: `<p>Un <b>[[call]] EUR</b> donne le droit d'acheter des euros à un prix fixé, le [[strike|prix d'exercice]]. Un <b>[[put]] EUR</b> donne le droit d'en vendre. L'acheteur paie une [[prime]] ; le vendeur l'encaisse et prend le risque.</p>
<ul>
<li><b>Dans la monnaie</b> : l'option aurait une valeur si elle finissait aujourd'hui (call avec strike sous le cours).</li>
<li><b>[[atm|À la monnaie (ATM)]]</b> : strike égal au cours (ou au cours à terme). C'est l'option de référence.</li>
<li><b>En dehors de la monnaie</b> : strike éloigné, option moins chère, gain moins probable.</li>
</ul>
<p>Sur le desk, la prime s'affiche de trois façons. Pour un call ATM 1 mois sur 5 millions d'euros (paramètres ci-dessus) :</p>
<pre>prime = 0,009711 $ par €   (soit 97,1 pips)
      = 0,895 % du nominal
      = 5 000 000 × 0,009711 = 48 556 $</pre>`
      },
      {
        h: "Les options désignées par leur delta",
        body: `<p>Sur le marché des changes, on désigne souvent une option par son [[delta]] plutôt que par son strike. Un <b>call 25 delta</b> est un call dont le delta vaut 0,25 : il a grossièrement une chance sur quatre de finir dans la monnaie.</p>
<p>Pourquoi ? Parce que le strike change chaque fois que le cours bouge, alors que « 25 delta » garde le même sens pour tout le monde. Avec les paramètres du desk, le call 25 delta à 1 mois a un strike autour de <b>1,1031</b>, soit environ 180 pips au-dessus du spot.</p>
<p>Repères utilisés dans Vega :</p>
<ul>
<li><b>ATM</b> : delta d'environ 0,50, l'option la plus liquide.</li>
<li><b>25 delta</b> : options « des ailes », pour le [[risk-reversal|risk reversal]] et le [[butterfly]].</li>
<li><b>10 delta</b> : options très éloignées, peu chères, surtout utiles en cas de crise.</li>
</ul>`
      },
      {
        h: "Une règle de calcul mental",
        body: `<p>Pas besoin de calculatrice pour estimer une option ATM. Retiens :</p>
<pre>prime ATM ≈ 0,4 × σ × √T × S</pre>
<p>Avec σ = 7,85 %, T = 1 mois (√0,0822 = 0,287) et S = 1,0850 :</p>
<pre>0,4 × 0,0785 × 0,287 × 1,0850 = 0,00977, soit ≈ 97,7 pips</pre>
<p>Le vrai prix calculé par le modèle est de 97,1 pips : l'erreur est de moins de 1 %. Cette règle te permet de vérifier d'un coup d'œil qu'un prix de client ou de banque est cohérent.</p>
<p>Deux conséquences importantes :</p>
<ul>
<li>la prime est <b>proportionnelle à la volatilité</b> : vol doublée, prime ATM doublée ;</li>
<li>elle croît comme la <b>racine du temps</b> : une option 4 mois coûte environ 2 fois une option 1 mois, pas 4 fois.</li>
</ul>`
      }
    ],
    key: ["1 million d'euros = 100 $ par pip", "Cours à terme = spot × e^((rd − rf) T) : l'euro est plus cher à terme car le dollar rapporte plus", "Une option se désigne souvent par son delta : ATM, 25 delta, 10 delta", "Prime ATM ≈ 0,4 × σ × √T × S"],
    quiz: [
      { q: "Tu es exposé à 3 millions d'euros. L'EUR/USD monte de 20 pips. Ton gain ?", o: ["6 000 $", "600 $", "60 000 $"], a: 0, why: "3 millions × 100 $ par pip et par million = 300 $ par pip ; × 20 pips = 6 000 $." },
      { q: "Le taux du dollar est plus élevé que celui de l'euro. Le cours à terme EUR/USD est…", o: ["Plus haut que le spot", "Plus bas que le spot", "Égal au spot"], a: 0, why: "F = S × e^((rd − rf) T) avec rd > rf : l'euro vaut plus cher à terme, sinon on pourrait gagner de l'argent sans risque." },
      { q: "Une option ATM 1 mois vaut 100 pips. La même option à 4 mois vaut environ…", o: ["200 pips", "400 pips", "100 pips"], a: 0, why: "La prime croît comme la racine du temps : √4 = 2." },
      { q: "Un « call 25 delta » est…", o: ["Un call éloigné du cours, qui a environ une chance sur quatre de finir dans la monnaie", "Un call qui vaut 25 pips", "Un call à 25 jours"], a: 0, why: "On désigne l'option par son delta, pas par son strike ni son prix." }
    ],
    try: "vega"
  },

  // ============================================================================ 2
  {
    id: "vg-marche",
    emoji: "📈",
    title: "Vega 2 · L'onglet Marché : lire le décor avant d'agir",
    sub: "Graphique, indicateurs, régimes et annonces macro : ce que tu regardes avant chaque décision.",
    level: "Intermédiaire",
    mins: 10,
    lessons: [
      {
        h: "La barre du haut, ton tableau de bord",
        body: `<p>Avant même d'ouvrir un onglet, la barre du haut de Vega te dit l'essentiel :</p>
<ul>
<li><b>EUR/USD</b> et sa variation : la direction du moment.</li>
<li>Le <b>[[regime|régime]]</b> : CALME, AVERSION AU RISQUE… Il change la façon dont la volatilité réagit.</li>
<li><b>Terme 1M</b> : le cours à terme à 1 mois.</li>
<li><b>Vol réalisée</b> : de combien le marché a <i>vraiment</i> bougé récemment.</li>
<li><b>ATM 1M</b> : la [[vol-implicite|volatilité implicite]], ce que le marché <i>prévoit</i>.</li>
<li><b>25D RR 1M</b> : le [[risk-reversal|risk reversal]], qui dit si le marché a plus peur de la hausse ou de la baisse.</li>
<li><b>P&L total</b> et <b>Delta net</b> : ton résultat et ton exposition à la direction.</li>
</ul>
<p>Prends l'habitude de comparer <b>vol réalisée</b> et <b>vol implicite</b> : si le marché bouge plus que ce que les options prévoient, les acheteurs d'options sont avantagés, et inversement.</p>`
      },
      {
        h: "Le graphique et ses indicateurs",
        body: `<p>Le graphique affiche l'EUR/USD en bougies. Tu peux changer l'<b>unité de temps</b> et ajouter des <b>indicateurs</b> :</p>
<ul>
<li><b>SMA / EMA</b> : moyennes mobiles, pour voir la tendance de fond.</li>
<li><b>RSI</b> : mesure l'essoufflement d'un mouvement (au-dessus de 70, mouvement tendu à la hausse ; sous 30, à la baisse).</li>
</ul>
<p>Sur un desk d'options, le graphique ne sert pas à parier sur la direction. Il sert à <b>anticiper la volatilité</b> : un marché qui s'approche d'un niveau clé ou qui accélère va probablement faire bouger ton delta et ton gamma.</p>`
      },
      {
        h: "Les trois régimes de marché",
        body: `<table><tr><th>Régime</th><th>Ce qui se passe</th><th>Ce que ça change pour toi</th></tr>
<tr><td><b>Calme</b></td><td>Peu de mouvement, vol stable ou en baisse lente</td><td>Les vendeurs d'options encaissent le theta. Écarts serrés : bon moment pour traiter gros.</td></tr>
<tr><td><b>Aversion au risque</b></td><td>Panique, dollar recherché, vol en hausse, skew côté puts</td><td>Les vendeurs de vol souffrent. Élargis tes prix, découpe tes ordres, couvre plus souvent.</td></tr>
<tr><td><b>Appétit pour le risque</b></td><td>Optimisme, actions en hausse, vol offerte</td><td>La vol baisse : un book acheteur de vega perd doucement.</td></tr></table>
<p>Le régime peut basculer d'un coup après une annonce. C'est pour ça qu'un bon trader d'options garde toujours un œil sur le <b>calendrier macro</b>.</p>`
      },
      {
        h: "Les annonces qui font bouger le desk",
        body: `<p>Vega simule les grands événements macro. Voici leur effet typique sur l'EUR/USD et la volatilité :</p>
<table><tr><th>Événement</th><th>Spot</th><th>Volatilité</th></tr>
<tr><td>Hausse surprise de la BCE</td><td>Euro en hausse</td><td>Vol courte en forte hausse, demande de calls</td></tr>
<tr><td>Emplois US (NFP) meilleurs que prévu</td><td>Dollar en hausse, EUR/USD en baisse</td><td>Vol en hausse, surtout les puts courts</td></tr>
<tr><td>Inflation US (CPI) plus forte que prévu</td><td>Dollar très demandé</td><td>Vol 1 semaine qui explose, skew vers les puts</td></tr>
<tr><td>Chute des actions</td><td>Dollar valeur refuge</td><td>Vol en hausse partout</td></tr>
<tr><td>Krach éclair</td><td>Chute brutale puis rebond partiel</td><td>Surface désorganisée, écarts × 5</td></tr>
<tr><td>Dérive calme</td><td>Lente hausse</td><td>Vol en baisse : les vendeurs gagnent</td></tr></table>
<p>Une annonce <b>attendue</b> par tout le monde bouge peu les prix : elle est déjà « [[priced-in|dans le prix]] ». C'est la <b>surprise</b> qui fait le mouvement.</p>`
      }
    ],
    key: ["Compare toujours vol réalisée et vol implicite", "Le graphique sert à anticiper la volatilité, pas à parier sur la direction", "Régime calme = les vendeurs gagnent ; aversion au risque = les vendeurs souffrent", "C'est la surprise d'une annonce qui fait bouger, pas l'annonce elle-même"],
    quiz: [
      { q: "La vol réalisée est de 11 %, la vol implicite ATM de 8 %. Qui est avantagé ?", o: ["L'acheteur d'options", "Le vendeur d'options", "Personne"], a: 0, why: "Le marché bouge plus que ce que les options ont prévu : l'acheteur, couvert en delta, encaisse plus de gamma qu'il ne paie de theta." },
      { q: "Le régime bascule en aversion au risque. Ta première réaction de teneur de marché ?", o: ["Élargir mes prix et couvrir plus souvent", "Vendre beaucoup de volatilité", "Ne rien changer"], a: 0, why: "Écarts plus larges, liquidité éclatée : on protège son book et on se fait mieux payer le risque." },
      { q: "La BCE baisse ses taux exactement comme prévu. L'euro…", o: ["Bouge peu", "S'effondre", "S'envole"], a: 0, why: "L'information était déjà dans le prix ; seule une surprise fait bouger nettement." }
    ],
    try: "vega"
  },

  // ============================================================================ 3
  {
    id: "vg-surface",
    emoji: "🌊",
    title: "Vega 3 · La surface de volatilité",
    sub: "Smile, skew, risk reversal, butterfly et structure par échéance, avec les formules du desk.",
    level: "Avancé",
    mins: 13,
    lessons: [
      {
        h: "Pourquoi il n'y a pas une seule volatilité",
        body: `<p>Le modèle de prix suppose une volatilité unique. Le marché, lui, en utilise une différente pour chaque échéance et chaque prix d'exercice : c'est la [[surface-vol|surface de volatilité]].</p>
<p>Pourquoi ? Parce que les vrais marchés font plus souvent de grands sauts que ce que prévoit le modèle, et que la peur n'est pas symétrique. Les options éloignées, qui protègent contre ces sauts, se paient donc plus cher.</p>
<p>Dans l'onglet <b>Surface de vol</b>, tu lis cette surface de deux façons :</p>
<ul>
<li>le <b>[[smile]]</b> : pour une échéance, la vol selon le strike (ou le delta) ;</li>
<li>la <b>[[structure-echeance|structure par échéance]]</b> : la vol ATM selon l'échéance.</li>
</ul>`
      },
      {
        h: "Risk reversal et butterfly : décrire le smile en deux chiffres",
        body: `<p>Les traders résument le smile avec trois chiffres :</p>
<pre>ATM = vol de l'option à la monnaie
RR  = vol du call 25Δ − vol du put 25Δ
BF  = moyenne (call 25Δ, put 25Δ) − ATM</pre>
<p>Et dans l'autre sens, pour retrouver la vol de chaque aile :</p>
<pre>vol call 25Δ = ATM + BF + RR/2
vol put 25Δ  = ATM + BF − RR/2</pre>
<p><b>Exemple :</b> ATM 7,85 %, RR −0,60, BF +0,25.</p>
<pre>call 25Δ = 7,85 + 0,25 − 0,30 = 7,80 %
put 25Δ  = 7,85 + 0,25 + 0,30 = 8,40 %</pre>
<p>Lecture : le [[risk-reversal|RR]] négatif dit que les puts EUR coûtent plus cher que les calls, donc que le marché a plus peur d'une baisse de l'euro. Le [[butterfly|BF]] positif dit que les deux ailes sont plus chères que le centre : le marché paie pour se protéger des grands mouvements.</p>`
      },
      {
        h: "Le skew raconte la peur du marché",
        body: `<p>Le [[skew]] bouge avec l'actualité :</p>
<ul>
<li><b>RR qui devient plus négatif</b> : ruée sur les puts EUR (crise politique en Europe, choc énergétique, données US fortes).</li>
<li><b>RR qui remonte vers zéro ou devient positif</b> : demande de calls EUR (BCE plus ferme que prévu, dollar en baisse).</li>
</ul>
<p>Conséquence pratique : quand le skew est très marqué côté puts, acheter un put pour se couvrir coûte cher par rapport à sa juste valeur. Le coach de Vega te le signale (« le skew des puts est fort… pense plutôt à un risk reversal »). Quand le skew est faible, les options ATM sont souvent le meilleur rapport qualité-prix.</p>`
      },
      {
        h: "La structure par échéance",
        body: `<p>Par temps calme, la vol ATM monte légèrement avec l'échéance : la courbe est <b>pentue</b>. En crise, c'est l'inverse : la vol 1 semaine explose bien plus que la vol 1 an, la courbe <b>s'inverse</b>.</p>
<p>Exemple typique d'un choc d'inflation US dans Vega : vol 1 semaine +3 points, vol 1 an à peine +0,5. Un book vendeur d'options courtes souffre beaucoup plus qu'un book vendeur d'options longues.</p>
<p>C'est pour ça qu'on regarde ses risques <b>par échéance</b> ([[bucket|buckets]]) et pas seulement au total : un vega de +5 000 $ sur 1 an et −5 000 $ sur 1 semaine fait zéro au total, mais peut perdre beaucoup si la courbe s'inverse.</p>`
      },
      {
        h: "Vol implicite contre vol réalisée",
        body: `<p>Survole l'indicateur de vol réalisée en haut du desk : Vega affiche la vol réalisée courte et longue, la vol implicite ATM et leur <b>ratio</b>.</p>
<table><tr><th>Ratio réalisée / implicite</th><th>Lecture</th><th>Avantage</th></tr>
<tr><td>Moins de 80 %</td><td>Le marché bouge moins que prévu</td><td>Vendeurs d'options</td></tr>
<tr><td>80 à 120 %</td><td>Options à leur juste prix</td><td>Personne en particulier</td></tr>
<tr><td>Plus de 120 %</td><td>Le marché bouge plus que prévu</td><td>Acheteurs d'options couverts en delta</td></tr></table>
<p>C'est la base du métier : un trader de volatilité achète la vol quand il pense que le marché bougera plus que ce que disent les options, et la vend dans le cas contraire.</p>`
      }
    ],
    key: ["RR = vol call 25Δ − vol put 25Δ ; BF = moyenne des ailes − ATM", "RR négatif : peur d'une baisse de l'euro", "En crise, la vol courte monte bien plus que la vol longue", "Ratio vol réalisée / implicite > 120 % : avantage aux acheteurs d'options"],
    quiz: [
      { q: "ATM 8,0 %, RR −1,0, BF +0,3. La vol du put 25 delta vaut…", o: ["8,8 %", "7,8 %", "9,3 %"], a: 0, why: "Put 25Δ = ATM + BF − RR/2 = 8,0 + 0,3 + 0,5 = 8,8 %." },
      { q: "Le RR 25 delta passe de −0,4 à −1,2. Le marché…", o: ["Craint davantage une baisse de l'euro", "Craint une hausse de l'euro", "Se calme"], a: 0, why: "Les puts EUR deviennent plus chers que les calls : la demande de protection contre la baisse augmente." },
      { q: "Ton vega est +5 000 $ sur 1 an et −5 000 $ sur 1 semaine. Un choc fait exploser la vol courte. Tu…", o: ["Perds de l'argent", "Ne bouges pas, le total fait zéro", "Gagnes de l'argent"], a: 0, why: "La vol courte monte bien plus que la longue : la perte sur 1 semaine dépasse le gain sur 1 an." },
      { q: "Le ratio vol réalisée / implicite est à 65 % depuis des semaines. Qui gagne en moyenne ?", o: ["Les vendeurs d'options", "Les acheteurs d'options", "Les deux"], a: 0, why: "Le marché bouge bien moins que ce que les options font payer : le theta encaissé dépasse les pertes de gamma." }
    ],
    try: "vega"
  },

  // ============================================================================ 4
  {
    id: "vg-pricer",
    emoji: "🧮",
    title: "Vega 4 · Le Calculateur : pricer une option pas à pas",
    sub: "Le modèle Garman-Kohlhagen, un exemple complet chiffré et les huit stratégies du desk.",
    level: "Avancé",
    mins: 15,
    lessons: [
      {
        h: "Les données d'entrée du modèle",
        body: `<p>Le <b>Calculateur</b> utilise le modèle de [[garman-kohlhagen|Garman-Kohlhagen]], la version « devises » de Black-Scholes. Il lui faut six chiffres :</p>
<table><tr><th>Donnée</th><th>Exemple</th><th>Où la trouver</th></tr>
<tr><td>Spot S</td><td>1,0850</td><td>Barre du haut</td></tr>
<tr><td>Prix d'exercice K</td><td>1,08634 (ATM à terme)</td><td>Tu le choisis</td></tr>
<tr><td>Échéance T</td><td>30 jours = 0,0822 an</td><td>Tu la choisis</td></tr>
<tr><td>Taux USD rd</td><td>5,25 %</td><td>Taux du marché</td></tr>
<tr><td>Taux EUR rf</td><td>3,75 %</td><td>Taux du marché</td></tr>
<tr><td>Volatilité σ</td><td>7,85 %</td><td>Surface de vol (ou vol imposée)</td></tr></table>
<p>Le champ <b>Vol imposée</b> te permet de remplacer la vol de la surface par la tienne, par exemple pour voir ce que vaudrait l'option si la vol montait de 1 point.</p>`
      },
      {
        h: "La formule, sans peur",
        body: `<pre>d1 = [ ln(F/K) + σ² T / 2 ] / (σ √T)
d2 = d1 − σ √T
Call = e^(−rd T) × [ F × N(d1) − K × N(d2) ]
Put  = e^(−rd T) × [ K × N(−d2) − F × N(−d1) ]</pre>
<p>N(x) est la probabilité qu'une variable normale soit inférieure à x. Tu n'as pas à la calculer : le Calculateur le fait. Ce qu'il faut comprendre :</p>
<ul>
<li><b>F × N(d1)</b> : ce que l'option te fera recevoir en moyenne si elle finit dans la monnaie ;</li>
<li><b>K × N(d2)</b> : ce que tu paieras ; <b>N(d2)</b> est la probabilité « risque neutre » de finir dans la monnaie, affichée dans le Calculateur ;</li>
<li><b>e^(−rd T)</b> : on ramène le tout à aujourd'hui.</li>
</ul>
<p>Le Calculateur affiche aussi <b>N(d1) = ratio de couverture</b> : c'est (presque) le delta, la quantité d'euros à acheter pour couvrir un call vendu.</p>`
      },
      {
        h: "Exemple complet : call ATM 1 mois sur 5 millions d'euros",
        body: `<p>Avec les données de la leçon 1 (strike = cours à terme 1,08634) :</p>
<pre>d1 = 0,0113    d2 = −0,0113
prime        = 0,009711 $/€ = 97,1 pips = 0,895 % du nominal
prime totale = 5 000 000 × 0,009711 = 48 556 $
delta        = 0,503 → 2 514 683 €
vega         = 6 185 $ par point de vol
theta        = −921 $ par jour
gamma        = le delta varie de 883 548 € si le spot bouge de 1 %</pre>
<p>Ce que tu dois savoir lire sans réfléchir :</p>
<ul>
<li>Pour couvrir ce call, il faut vendre environ <b>2,5 millions d'euros</b> au comptant.</li>
<li>Si la vol passe de 7,85 % à 8,85 %, l'option prend environ <b>6 185 $</b>.</li>
<li>Chaque jour qui passe, elle perd environ <b>921 $</b> de valeur temps.</li>
<li>Le put ATM à terme vaut le même prix (97,1 pips) : c'est la parité call-put.</li>
</ul>`
      },
      {
        h: "Les stratégies du desk",
        body: `<table><tr><th>Stratégie</th><th>Composition</th><th>Pour qui</th></tr>
<tr><td>[[straddle|Straddle]]</td><td>Call + put au même strike</td><td>Pari pur sur la vol : gagne si le marché bouge beaucoup</td></tr>
<tr><td>[[strangle|Strangle]]</td><td>Call et put éloignés (25Δ)</td><td>Pari sur la vol moins cher, mais il faut un plus grand mouvement</td></tr>
<tr><td>Call spread</td><td>Achat call K1, vente call K2 plus haut</td><td>Hausse modérée, prime réduite</td></tr>
<tr><td>Put spread</td><td>Achat put K2, vente put K1 plus bas</td><td>Protection limitée à la baisse, moins chère</td></tr>
<tr><td>[[risk-reversal|Risk reversal]]</td><td>Achat call 25Δ, vente put 25Δ</td><td>Pari directionnel et sur le skew, souvent à coût quasi nul</td></tr>
<tr><td>[[butterfly|Butterfly]]</td><td>Ailes achetées, centre vendu</td><td>Gagne si le prix reste près du centre</td></tr>
<tr><td>[[condor|Condor]]</td><td>Quatre strikes</td><td>Gagne si le prix reste dans un couloir plus large</td></tr>
<tr><td>[[seagull|Seagull]]</td><td>Trois options : une protection achetée (souvent un écart d'options), financée par la vente d'une troisième option</td><td>Couverture d'entreprise à coût réduit</td></tr></table>
<p>Le Calculateur affiche pour chaque stratégie la prime nette, le <b>gain max</b>, la <b>perte max</b> et le profil de gain à l'échéance.</p>`
      },
      {
        h: "Le point mort du straddle",
        body: `<p>Un straddle ATM 1 mois coûte un call + un put :</p>
<pre>97,1 + 97,1 = 194,2 pips</pre>
<p>Pour gagner à l'échéance, l'EUR/USD doit finir à plus de <b>195 pips</b> du strike (prime payée aujourd'hui, ajustée des intérêts), dans un sens ou dans l'autre. C'est le [[break-even|point mort]].</p>
<p>Ce chiffre a un sens : avec une vol de 7,85 %, l'écart type sur 1 mois est d'environ 1,0850 × 7,85 % × 0,287 = 244 pips. Le marché fait donc payer le straddle à peu près ce qu'il s'attend à voir bouger. Acheter un straddle, c'est parier que le marché bougera <b>plus</b> que ce que dit la vol implicite.</p>`
      }
    ],
    key: ["Six données : spot, strike, échéance, deux taux, volatilité", "N(d2) = probabilité de finir dans la monnaie ; N(d1) ≈ delta", "Call ATM 1 mois 5 M€ : ≈ 48 600 $, vega ≈ 6 200 $/point, theta ≈ −920 $/jour", "Point mort d'un straddle = prime totale"],
    quiz: [
      { q: "Le Calculateur affiche un vega de 6 000 $ par point. La vol passe de 8 % à 10 %. L'option gagne environ…", o: ["12 000 $", "6 000 $", "2 000 $"], a: 0, why: "Vega × variation de vol = 6 000 × 2 points = 12 000 $." },
      { q: "Le delta d'un call vendu sur 5 M€ est de 0,50. Pour te couvrir, tu…", o: ["Achètes 2,5 M€ au comptant", "Vends 2,5 M€ au comptant", "Achètes 5 M€ au comptant"], a: 0, why: "Vendre un call te rend vendeur d'euros (delta −2,5 M€) : tu achètes 2,5 M€ pour revenir à zéro." },
      { q: "Un straddle coûte 194 pips. Il est gagnant à l'échéance si l'EUR/USD finit…", o: ["À plus de ~195 pips du strike, dans un sens ou l'autre", "Exactement au strike", "Au-dessus du strike seulement"], a: 0, why: "Le straddle gagne avec le mouvement, quelle que soit la direction, au-delà de son coût." },
      { q: "Tu veux une protection contre la baisse moins chère qu'un put seul. Tu choisis…", o: ["Un put spread", "Un straddle", "Un call spread"], a: 0, why: "Le put spread vend un put plus bas pour financer une partie de la prime : la protection est plafonnée, mais moins chère." }
    ],
    try: "vega"
  },

  // ============================================================================ 5
  {
    id: "vg-rfq",
    emoji: "💬",
    title: "Vega 5 · Coter un client (Demandes clients)",
    sub: "Lire une demande, construire son prix, éviter la sélection adverse : le cœur du métier.",
    level: "Avancé",
    mins: 14,
    lessons: [
      {
        h: "Lire la carte d'une demande",
        body: `<p>Clique sur <b>Faire venir un client</b>. Une carte apparaît :</p>
<ul>
<li><b>La phrase du haut</b> : ce que veut le client (« Le client veut ACHETER EUR/USD 1 mois call ATM »). Attention : s'il <b>achète</b>, toi tu <b>vends</b>.</li>
<li><b>Client, nominal, profil, informé</b> : qui est en face. Une trésorerie d'entreprise couvre un vrai besoin ; un fonds spéculatif très informé sait peut-être quelque chose que tu ignores.</li>
<li><b>Juste valeur</b> : le prix du modèle, en pips. <b>Achat / vente indicatifs</b> : une suggestion de prix avec un écart.</li>
<li><b>Mon exposition si le trade se fait</b> : les grecques que tu vas prendre.</li>
<li><b>Book après le trade</b> : ton delta, gamma et vega totaux après ce trade.</li>
<li><b>Couverture du Δ nécessaire</b> : ce qu'il faudra acheter ou vendre au comptant pour rester neutre.</li>
</ul>
<p>Tu as un temps limité pour répondre. Une demande expirée part chez un concurrent.</p>`
      },
      {
        h: "Construire ton prix en trois couches",
        body: `<pre>ton prix = juste valeur ± écart de base ± biais d'inventaire</pre>
<ol>
<li><b>Juste valeur</b> : le point de départ, jamais le prix final.</li>
<li><b>Écart de base</b> : ce que tu te fais payer pour le service et le risque. Il s'élargit si :
<ul><li>le nominal est gros ;</li><li>l'échéance est très courte (gamma élevé) ;</li><li>le produit est complexe (seagull, condor) ;</li><li>le régime est agité ;</li><li>le client est très informé.</li></ul></li>
<li><b>[[biais-inventaire|Biais d'inventaire]]</b> : si le trade réduit un risque que tu as en trop, sois plus généreux pour le gagner. S'il l'aggrave, sois plus cher.</li>
</ol>
<p>Le simulateur suggère un écart d'environ ±2,5 points de base autour du mid (« Mid ± 2,5 pb ») : c'est une base, à ajuster avec les critères ci-dessus.</p>`
      },
      {
        h: "Exemple chiffré : un client achète un call",
        body: `<p>Une trésorerie d'entreprise, peu informée, veut <b>acheter</b> un call EUR ATM 1 mois sur <b>5 M€</b>. Régime calme. Juste valeur : <b>97,1 pips</b>.</p>
<p>Tu ajoutes 2 pips d'écart : tu vends à <b>99,1 pips</b>.</p>
<pre>prime reçue = 5 000 000 × 0,00991 = 49 550 $
juste valeur = 48 556 $
marge immédiate ≈ 994 $</pre>
<p>Mais tu viens de prendre du risque :</p>
<ul>
<li>delta <b>−2,51 M€</b> → achète 2,51 M€ au comptant pour être neutre ;</li>
<li>vega <b>−6 185 $</b> par point de vol → si la vol monte de 1 point, tu perds plus que ta marge ;</li>
<li>theta <b>+921 $</b> par jour → le temps travaille pour toi ;</li>
<li>gamma négatif → les grands mouvements te coûtent.</li>
</ul>
<p>La marge de 994 $ n'est un vrai gain que si tu gères ce risque jusqu'au bout.</p>`
      },
      {
        h: "La sélection adverse",
        body: `<p>Certains clients ont une longueur d'avance : ils savent qu'une annonce arrive ou qu'un gros flux va passer. Quand tu traites avec eux, tu gagnes souvent… juste avant que le marché parte contre toi. C'est la [[selection-adverse|sélection adverse]].</p>
<p>Vega te le signale (« RISQUE DE SÉLECTION ADVERSE : ce client est très bien informé »). Avec ces clients :</p>
<ul>
<li>élargis ton écart ;</li>
<li>réduis le nominal que tu acceptes, ou passe ;</li>
<li>couvre-toi <b>immédiatement</b> après le trade.</li>
</ul>
<p>Repère utile : si tu gagnes presque toutes les demandes, tes prix sont trop bas. Un teneur de marché sain gagne une partie des demandes, pas toutes.</p>`
      },
      {
        h: "Passer est aussi une décision",
        body: `<p>Le bouton <b>Passer</b> n'est pas un échec. Passe quand :</p>
<ul>
<li>le trade ferait dépasser une de tes limites de risque ;</li>
<li>le client est très informé et le marché nerveux ;</li>
<li>tu ne comprends pas bien le produit demandé.</li>
</ul>
<p>Le coach de l'onglet Entraînement regarde la <b>qualité</b> de tes décisions, pas leur nombre. Dix demandes bien gérées valent mieux que trente traitées à la va-vite.</p>`
      }
    ],
    key: ["Si le client achète, tu vends : lis toujours le sens", "Prix = juste valeur ± écart ± biais d'inventaire", "La marge d'un trade n'est réelle que si tu gères le risque pris", "Gagner toutes les demandes = prix trop bas"],
    quiz: [
      { q: "Le client veut VENDRE un put EUR. Après le trade, tu es…", o: ["Acheteur du put", "Vendeur du put", "Sans position"], a: 0, why: "Le client vend, donc tu achètes." },
      { q: "Ton book est déjà très vendeur de vega. Un client veut t'acheter un straddle. Ton prix doit être…", o: ["Plus cher que d'habitude", "Plus généreux que d'habitude", "Exactement la juste valeur"], a: 0, why: "Le trade aggraverait ton risque (encore plus vendeur de vega) : biais d'inventaire, tu te fais payer plus." },
      { q: "Tu vends 5 M€ d'un call à 99,1 pips, juste valeur 97,1. Ta marge théorique ?", o: ["≈ 1 000 $", "≈ 10 000 $", "≈ 100 $"], a: 0, why: "2 pips × 5 M€ × 100 $ par pip et par million = 1 000 $." },
      { q: "Tu as gagné 29 demandes sur 30 aujourd'hui. Le plus probable ?", o: ["Tes prix sont trop bas", "Tu es le meilleur du marché", "Les clients sont mal informés"], a: 0, why: "Un taux de réussite trop élevé signifie que tu laisses de la marge sur la table." }
    ],
    try: "vega"
  },

  // ============================================================================ 6
  {
    id: "vg-taker",
    emoji: "🛒",
    title: "Vega 6 · Côté client : Mes demandes",
    sub: "Interroger plusieurs banques, mesurer ce que l'exécution t'a coûté et choisir au bon moment.",
    level: "Avancé",
    mins: 9,
    lessons: [
      {
        h: "Inverser les rôles",
        body: `<p>Dans <b>Mes demandes</b>, c'est toi le client ([[taker|preneur de prix]]). Tu choisis un produit, tu cliques sur <b>Demander des prix aux banques</b>, et trois banques te répondent avec un prix d'achat et un prix de vente.</p>
<p>Pourquoi c'est utile pour un teneur de marché ? Parce que ton book a parfois besoin d'une couverture qu'aucun client ne t'apportera. Exemple : ton vega est trop négatif, tu achètes un straddle aux banques pour le réduire.</p>
<p>Le coach le rappelle : utilise tes achats en preneur <b>volontairement</b>, pour couvrir les grecques de ton book, pas par réflexe.</p>`
      },
      {
        h: "Comparer les banques",
        body: `<p>Exemple : tu veux <b>acheter</b> un call ATM 1 mois sur 5 M€. Juste valeur 97,1 pips.</p>
<table><tr><th>Banque</th><th>Achat</th><th>Vente</th></tr>
<tr><td>A</td><td>96,0</td><td>99,5</td></tr>
<tr><td>B</td><td>96,5</td><td><b>98,5</b></td></tr>
<tr><td>C</td><td>95,5</td><td>100,0</td></tr></table>
<p>Tu achètes, donc tu prends le meilleur <b>prix de vente</b> : la banque B à 98,5.</p>
<pre>coût vs mid = 98,5 − 97,1 = 1,4 pip
coût en $  = 5 000 000 × 0,00014 = 700 $</pre>
<p>Ce [[cost-mid|coût vs mid]] est ce que l'exécution t'a coûté. L'onglet Entraînement le mesure trade par trade : moins de 1 pip du mid = exécution excellente.</p>`
      },
      {
        h: "Les profils des banques",
        body: `<p>Les banques de Vega ont des habitudes, comme dans la réalité :</p>
<ul>
<li><b>Banque A</b> : souvent la moins chère sur certains produits ;</li>
<li><b>Banque B</b> : équilibrée, une bonne référence d'un écart juste ;</li>
<li><b>Banque C</b> : très compétitive sur d'autres produits.</li>
</ul>
<p>La carte « Ce que voient les banques » te donne ces indices. Avec l'expérience, tu sauras qui interroger selon le produit.</p>`
      },
      {
        h: "Quand et comment exécuter",
        body: `<ul>
<li><b>Régime calme</b> : traite directement avec la meilleure banque. Rien ne presse et les écarts sont serrés.</li>
<li><b>Aversion au risque</b> : les écarts s'élargissent et la liquidité s'éclate. Découpe ton ordre en plusieurs morceaux et interroge plusieurs banques.</li>
<li><b>Avant une annonce</b> : les prix intègrent déjà la peur. Acheter de la vol juste avant coûte cher.</li>
</ul>
<p>Le tableau <b>Analyse des achats en preneur</b> te montre, pour chaque trade, le prix payé, la juste valeur, le coût vs mid et l'effet sur tes grecques.</p>`
      }
    ],
    key: ["Côté client, on prend le meilleur prix de vente pour acheter, le meilleur prix d'achat pour vendre", "Coût vs mid = ce que l'exécution t'a coûté", "Achète aux banques pour couvrir un risque précis, pas par réflexe", "En période agitée, découpe tes ordres"],
    quiz: [
      { q: "Tu veux VENDRE une option. Trois banques proposent un prix d'achat de 96,0 / 96,5 / 95,5. Tu choisis…", o: ["96,5", "95,5", "96,0"], a: 0, why: "Tu vends : tu prends le prix d'achat le plus élevé." },
      { q: "Tu achètes à 98,5 une option dont le mid est 97,1, sur 5 M€. Ton coût d'exécution ?", o: ["700 $", "7 000 $", "70 $"], a: 0, why: "1,4 pip × 5 M€ × 100 $ par pip et par million = 700 $." },
      { q: "Les écarts sont 5 fois plus larges que d'habitude après un krach éclair. Tu dois couvrir un gros vega. Tu…", o: ["Découpes l'ordre et interroges plusieurs banques", "Exécutes tout d'un coup chez la première banque", "Attends la semaine prochaine sans couvrir"], a: 0, why: "En liquidité éclatée, découper limite l'impact ; ne pas couvrir du tout laisserait le risque ouvert." }
    ],
    try: "vega"
  },

  // ============================================================================ 7
  {
    id: "vg-grecques",
    emoji: "🎛️",
    title: "Vega 7 · Positions et Grecques : où est ton risque",
    sub: "Delta, gamma, vega, theta, vanna, volga : ce que chaque chiffre veut dire en dollars.",
    level: "Avancé",
    mins: 16,
    lessons: [
      {
        h: "L'onglet Positions : ton book",
        body: `<p><b>Positions</b> liste chaque option de ton [[book]] : produit, sens, nominal, strike, échéance, prime, valeur actuelle et grecques. Le résumé du haut donne le nombre de positions, le <b>delta net</b> et le <b>vega net</b>.</p>
<p>Le bouton <b>Expliquer le book</b> rédige une analyse de ton risque en français : quel est ton plus gros danger, à quel niveau de spot il faut recouvrir, combien le temps te rapporte ou te coûte. Utilise-le dès que tu as un doute.</p>
<p>Au démarrage, Vega te confie un book de 7 positions déjà ouvertes : tu n'arrives jamais sur un desk vide. Ton premier travail est de comprendre ce que ce book craint.</p>`
      },
      {
        h: "Delta : la direction, en dollars",
        body: `<p>Le [[delta]] du book est affiché en euros. C'est la quantité d'euros que ton book « possède » en équivalent.</p>
<pre>P&L delta ≈ delta (€) × mouvement du spot</pre>
<p><b>Exemple :</b> delta net +7 100 000 €. L'EUR/USD baisse de 30 pips.</p>
<pre>7 100 000 × (−0,0030) = −21 300 $</pre>
<p>C'est beaucoup pour un simple pari sur la direction que tu n'as pas choisi. Un teneur de marché ramène son delta près de zéro par une couverture au comptant (module 8). Le desk te prévient quand le delta approche de sa limite (« Delta proche de la limite »).</p>`
      },
      {
        h: "Gamma : la vitesse du delta",
        body: `<p>Le [[gamma]] dit de combien ton delta change quand le spot bouge. Vega l'affiche en <b>$ pour 1 %</b> : ce que la convexité te fait gagner (gamma positif) ou perdre (gamma négatif) si le spot bouge de 1 %.</p>
<p>Ce gain croît avec le <b>carré</b> du mouvement :</p>
<pre>mouvement de 1 % → 1 × gamma $/1 %
mouvement de 2 % → 4 × gamma $/1 %
mouvement de 3 % → 9 × gamma $/1 %</pre>
<p><b>Exemple :</b> pour un call ATM 1 mois de 5 M€ acheté, le gamma vaut environ <b>+4 800 $ pour 1 %</b>. Si tu as <b>vendu</b> ce call, c'est −4 800 $ pour 1 %, et −19 200 $ pour 2 %. Voilà pourquoi les vendeurs d'options craignent les krachs éclairs.</p>
<p>Le gamma est le plus fort sur les options <b>courtes et ATM</b> : une option qui expire demain et dont le strike est au cours est une bombe de gamma.</p>`
      },
      {
        h: "Vega et theta : la peur et le temps",
        body: `<p>Le [[vega]] est ce que tu gagnes si la vol implicite monte de 1 point :</p>
<pre>P&L vega ≈ vega × variation de vol (en points)</pre>
<p>Le [[theta]] est ce que le temps te rapporte (vendeur) ou te coûte (acheteur) chaque jour. Gamma et theta sont les deux faces d'une même pièce :</p>
<pre>theta ≈ −½ × gamma × σ² × S²</pre>
<p>Traduction : <b>on ne peut pas avoir le beurre et l'argent du beurre</b>. Si tu es acheteur de gamma (tu gagnes sur les mouvements), tu paies du theta chaque jour. Si tu es vendeur de gamma, le temps te paie, mais un grand mouvement te coûte. Le panneau <b>Theta vs gamma</b> te montre de combien le spot doit bouger chaque jour pour que l'un compense l'autre.</p>`
      },
      {
        h: "Vanna et volga : les risques croisés",
        body: `<p>Deux grecques de second ordre font la différence entre un débutant et un pro :</p>
<ul>
<li><b>[[vanna|Vanna]]</b> : combien ton delta change quand la vol bouge. En aversion au risque, le spot <b>et</b> la vol bougent ensemble : ton delta peut glisser bien plus que prévu. Règle de desk : <b>recouvre ton delta après chaque pic de vol</b>.</li>
<li><b>[[volga|Volga]]</b> : combien ton vega change quand la vol bouge. Volga négative = tu perds quand la vol est très mobile. C'est le risque caché des butterflies et des condors vendus.</li>
</ul>
<p>Les panneaux Vanna et Volga de l'onglet Grecques donnent chaque fois une phrase d'explication en plus du chiffre.</p>`
      },
      {
        h: "L'onglet Grecques : la carte de chaleur et les limites",
        body: `<p>L'onglet <b>Grecques</b> range tes risques par échéance ([[bucket|buckets]]) dans une carte de chaleur : plus une case est colorée, plus le risque y est concentré. Les cases rouges vives sont tes priorités.</p>
<p>Les <b>limites de risque</b> sont fixées comme sur un vrai desk. Exemple de lecture :</p>
<table><tr><th>Grecque</th><th>Valeur</th><th>Limite</th><th>Lecture</th></tr>
<tr><td>Delta</td><td>7,1 M€</td><td>8 M€</td><td>Proche : couvre maintenant</td></tr>
<tr><td>Vega</td><td>8 900 $</td><td>20 000 $</td><td>Confortable</td></tr>
<tr><td>Gamma</td><td>−3 000 $/1 %</td><td>−8 000</td><td>Dans les clous, surveille les annonces</td></tr></table>
<p>Le <b>tableau de déformation selon le spot</b> et les graphiques <b>delta / gamma / vega selon le spot</b> montrent ce que deviendrait ton book si le spot bougeait maintenant, à vol et temps constants. Regarde-les avant chaque gros trade.</p>`
      }
    ],
    key: ["P&L delta ≈ delta (€) × mouvement ; 1 M€ = 100 $ par pip", "Le gain ou la perte de gamma croît avec le carré du mouvement", "Acheteur de gamma = payeur de theta, et inversement", "Recouvre ton delta après chaque pic de vol (vanna)"],
    quiz: [
      { q: "Ton delta net est −4 M€. L'EUR/USD monte de 25 pips. Ton P&L delta ?", o: ["−10 000 $", "+10 000 $", "−1 000 $"], a: 0, why: "−4 000 000 × 0,0025 = −10 000 $ : tu es vendeur d'euros et l'euro monte." },
      { q: "Ton gamma est de −5 000 $ pour 1 %. Le spot bouge de 2 %. Ta perte de gamma est d'environ…", o: ["20 000 $", "10 000 $", "5 000 $"], a: 0, why: "L'effet gamma croît avec le carré du mouvement : 2² × 5 000 = 20 000 $." },
      { q: "Tu es acheteur de gamma. Le marché ne bouge pas pendant une semaine. Tu…", o: ["Perds de l'argent à cause du theta", "Gagnes grâce au gamma", "Restes à zéro"], a: 0, why: "Sans mouvement, le gamma ne rapporte rien mais le theta coûte chaque jour." },
      { q: "Pourquoi recouvrir son delta après un pic de vol ?", o: ["La vanna a fait glisser le delta", "Le theta a changé de signe", "Le nominal a changé"], a: 0, why: "Vanna = sensibilité du delta à la vol : quand la vol saute, le delta bouge même si le spot n'a pas bougé." }
    ],
    try: "vega"
  },

  // ============================================================================ 8
  {
    id: "vg-couverture",
    emoji: "🛡️",
    title: "Vega 8 · Couverture et scénarios",
    sub: "Couvrir son delta, son vega et ses échéances, faire du gamma scalping et tester les crises.",
    level: "Avancé",
    mins: 15,
    lessons: [
      {
        h: "Couvrir son delta au comptant",
        body: `<p>La [[delta-hedge|couverture delta]] est le geste de base. Dans l'onglet <b>Couverture</b> :</p>
<ul>
<li><b>Couvrir tout le delta</b> : ramène ton delta à zéro d'un coup. Delta +7,1 M€ → tu vends 7,1 M€ au comptant.</li>
<li><b>Couvrir 50 %</b> : vend 3,55 M€, garde la moitié du risque. Utile si tu as une opinion sur la direction, ou pour étaler l'exécution.</li>
</ul>
<p>Avantages : simple, liquide, rapide. Limite : ça ne réduit <b>ni le gamma, ni le vega, ni le theta</b>. Dès que le spot bouge, ton delta revient : il faut recouvrir régulièrement.</p>
<p>L'<b>historique des couvertures au comptant</b> garde chaque opération : sens, montant, cours, delta avant et après.</p>`
      },
      {
        h: "Les trois propositions automatiques",
        body: `<table><tr><th>Couverture</th><th>Quand</th><th>Pour</th><th>Contre</th></tr>
<tr><td><b>1 — Delta au comptant</b></td><td>Delta au-dessus de la limite ou gros mouvement attendu</td><td>Neutralise le delta tout de suite</td><td>Ne touche pas au gamma ni au vega</td></tr>
<tr><td><b>2 — Option ATM 3 mois</b></td><td>Vega trop concentré sur une échéance</td><td>Réduit vega et gamma là où ils sont concentrés</td><td>Ajoute du theta, coûte une prime</td></tr>
<tr><td><b>3 — Calendaire 3 mois / 1 semaine</b></td><td>Book trop concentré sur une échéance, courbe pentue</td><td>Déplace l'exposition le long de la courbe</td><td>Ajoute un [[risque-base|risque de base]] entre échéances</td></tr></table>
<p>Il n'y a pas de couverture parfaite : chacune enlève un risque et en ajoute un autre. Le métier consiste à choisir celui que tu préfères garder.</p>`
      },
      {
        h: "Le gamma scalping, pas à pas",
        body: `<p>Tu as <b>acheté</b> le call ATM 1 mois de 5 M€ et couvert son delta (vendu 2,51 M€). Tu es acheteur de gamma.</p>
<ol>
<li>L'EUR/USD monte de 1 % : ton delta passe à environ +0,88 M€. Tu <b>vends</b> 0,88 M€ à ce cours plus haut.</li>
<li>Le marché revient au point de départ : ton delta repasse à −0,88 M€ par rapport à ta couverture. Tu <b>rachètes</b> 0,88 M€, moins cher.</li>
<li>Tu as vendu haut et racheté bas : c'est le [[gamma-scalping|gamma scalping]].</li>
</ol>
<pre>gain sur chaque mouvement de 1 % couvert ≈ ½ × gamma × (ΔS)² ≈ 4 800 $
aller-retour complet (1 % puis retour)  ≈ 9 600 $
coût du temps                           ≈ 921 $ par jour</pre>
<p>Conclusion : il faut un mouvement de 1 % environ tous les 5 jours pour que ton call se rembourse. Si le marché bouge plus que ça, tu gagnes ; sinon, le theta gagne. Le <b>module de gamma scalping</b> de l'onglet Couverture te donne le seuil à partir duquel recouvrir.</p>`
      },
      {
        h: "Les scénarios « et si ? »",
        body: `<p>Avant un gros trade ou une annonce, teste ton book. Le bouton <b>ET SI ?</b> et les <b>scénarios rapides</b> te laissent choisir :</p>
<ul>
<li>un <b>mouvement du spot</b> (−2 % à +2 %) ;</li>
<li>un <b>décalage de vol</b> (−1 à +3 points) ;</li>
<li>un <b>décalage du skew</b> ;</li>
<li>ou un scénario prêt : pic de vol, surprise de banque centrale, krach éclair…</li>
</ul>
<p><b>Règle de desk :</b> regarde toujours la case « spot −1 % et vol +1 point » (le scénario classique de panique). Si la perte affichée te fait peur, réduis la taille ou couvre tout de suite.</p>`
      },
      {
        h: "Photos du book et ordres à cours limité",
        body: `<p>Le bouton <b>PHOTO</b> enregistre l'état de ton book. Dans <b>Comparer les photos du book</b>, tu vois comment tes grecques ont changé entre deux moments : très utile pour comprendre ce qu'un trade ou un mouvement de marché a fait à ton risque.</p>
<p>Les <b>ordres à cours limité</b> te permettent de préparer une couverture : « vendre 2 M€ si l'EUR/USD touche 1,0900 ». Pratique pour un acheteur de gamma qui veut recouvrir automatiquement aux niveaux clés.</p>`
      }
    ],
    key: ["La couverture au comptant neutralise le delta, pas le gamma ni le vega", "Chaque couverture enlève un risque et en ajoute un autre", "Gamma scalping : vendre haut, racheter bas grâce à la convexité ; il faut que le marché bouge plus que le theta ne coûte", "Teste toujours « spot −1 % et vol +1 » avant un gros trade"],
    quiz: [
      { q: "Ton delta est +6 M€. Tu cliques sur « Couvrir 50 % ». Tu…", o: ["Vends 3 M€ au comptant", "Achètes 3 M€ au comptant", "Vends 6 M€ au comptant"], a: 0, why: "Tu es acheteur d'euros : pour réduire de moitié, tu en vends la moitié." },
      { q: "Après une couverture delta complète, ton vega…", o: ["N'a pas changé", "Est revenu à zéro", "A doublé"], a: 0, why: "Le comptant n'a ni gamma ni vega : seule une option peut réduire ces risques." },
      { q: "Ton call acheté coûte 900 $/jour de theta et rapporte ≈ 4 800 $ par mouvement de 1 % couvert. Il faut environ…", o: ["Un mouvement de 1 % tous les 5 jours", "Un mouvement de 1 % par mois", "Aucun mouvement"], a: 0, why: "4 800 ÷ 900 ≈ 5 jours de theta." },
      { q: "Ton vega est concentré sur l'échéance 3 mois. La proposition adaptée est…", o: ["Une couverture par option ATM 3 mois", "Une couverture au comptant", "Ne rien faire"], a: 0, why: "Seule une option sur la même échéance réduit le vega là où il est concentré." }
    ],
    try: "vega"
  },

  // ============================================================================ 9
  {
    id: "vg-pnl",
    emoji: "🧾",
    title: "Vega 9 · Analyse du P&L : talent ou chance ?",
    sub: "Découper ton résultat grecque par grecque pour savoir d'où vient vraiment ton argent.",
    level: "Avancé",
    mins: 10,
    lessons: [
      {
        h: "La formule de l'attribution",
        body: `<p>L'[[pnl-attribution|analyse du P&L]] découpe ton résultat selon sa source :</p>
<pre>P&L ≈ delta × ΔS
    + ½ × gamma × ΔS²
    + vega × Δσ
    + theta × Δt
    + vanna × ΔS × Δσ
    + ½ × volga × Δσ²
    + résidu</pre>
<p>Le <b>résidu</b> est ce que les grecques n'expliquent pas (grands mouvements, effets d'ordre supérieur). S'il est grand, ton book est plus complexe que tu ne le crois.</p>
<p>L'onglet <b>Analyse du P&L</b> affiche chaque ligne, ainsi que le P&L de tes couvertures, le P&L par type de stratégie et par opération.</p>`
      },
      {
        h: "Exemple : une journée décortiquée",
        body: `<p>Ton book en début de journée : delta +2 M€, gamma −3 000 $ pour 1 %, vega −6 000 $, theta +900 $/jour. Pendant la journée, l'EUR/USD prend 40 pips (+0,37 %) et la vol monte de 0,5 point.</p>
<table><tr><th>Source</th><th>Calcul</th><th>P&L</th></tr>
<tr><td>Delta</td><td>2 000 000 × 0,0040</td><td>+8 000 $</td></tr>
<tr><td>Gamma</td><td>−3 000 × 0,37²</td><td>−411 $</td></tr>
<tr><td>Vega</td><td>−6 000 × 0,5</td><td>−3 000 $</td></tr>
<tr><td>Theta</td><td>1 jour</td><td>+900 $</td></tr>
<tr><td><b>Total</b></td><td></td><td><b>+5 489 $</b></td></tr></table>
<p>Ta journée est positive, mais tout vient du <b>delta</b> : un pari sur la direction que tu n'avais pas couvert. Ta gestion de la volatilité, elle, a perdu de l'argent. Un chef de desk ne te félicitera pas.</p>`
      },
      {
        h: "Ce qu'est un bon P&L de teneur de marché",
        body: `<ul>
<li><b>La marge des demandes clients</b> (l'écart gagné) : c'est ton vrai métier.</li>
<li><b>Un theta et un gamma équilibrés</b> : tu as été payé correctement pour le risque de mouvement.</li>
<li><b>Un delta proche de zéro</b> en moyenne : tu n'as pas joué au casino sur la direction.</li>
<li><b>Des couvertures dont le coût est maîtrisé</b>.</li>
</ul>
<p>Le coach te le dit à sa façon : « Le delta a fait l'essentiel du P&L : ce sont les mouvements du spot qui ont dominé. » Traduction : ce jour-là, tu as eu de la chance, pas du talent. Refais la même chose dix fois et tu finiras par perdre.</p>`
      }
    ],
    key: ["P&L ≈ delta·ΔS + ½gamma·ΔS² + vega·Δσ + theta·Δt + termes croisés + résidu", "Un gain qui vient du delta est un pari, pas une compétence", "Le vrai P&L d'un desk vient de l'écart gagné et d'un risque maîtrisé", "Un gros résidu = un book plus complexe que tu ne le crois"],
    quiz: [
      { q: "Ton P&L du jour : delta +12 000 $, vega −1 000 $, theta +800 $, marge clients +300 $. Ton chef dira…", o: ["Tu as surtout eu de la chance sur la direction", "Excellente gestion du risque", "Tu dois vendre plus de vol"], a: 0, why: "L'essentiel vient d'un delta non couvert, pas du métier de teneur de marché." },
      { q: "Vega −4 000 $, la vol baisse de 1,5 point. Ton P&L vega ?", o: ["+6 000 $", "−6 000 $", "+4 000 $"], a: 0, why: "−4 000 × (−1,5) = +6 000 $ : vendeur de vol, tu gagnes quand elle baisse." },
      { q: "Le résidu de ton attribution est énorme. Cela signifie…", o: ["Les grecques n'expliquent pas bien ton book", "Tu as gagné beaucoup de theta", "Ton delta est nul"], a: 0, why: "Le résidu, c'est ce qui reste inexpliqué : signe de risques que tu ne mesures pas bien." }
    ],
    try: "vega"
  },

  // ============================================================================ 10
  {
    id: "vg-coach",
    emoji: "🎓",
    title: "Vega 10 · Entraînement : ta note, le coach et la routine du desk",
    sub: "Comprendre ta note, tenir un journal et suivre la routine d'une journée de trader d'options.",
    level: "Avancé",
    mins: 9,
    lessons: [
      {
        h: "Ta note de session",
        body: `<p>L'onglet <b>Entraînement</b> te note comme un chef de desk. La <b>note de la session</b> et ton <b>niveau</b> (de Débutant à Expert) tiennent compte de :</p>
<ul>
<li>la qualité de tes prix aux clients (marge gagnée, demandes gagnées ou perdues) ;</li>
<li>ta gestion du risque (limites respectées, delta tenu près de zéro) ;</li>
<li>ta discipline de couverture ;</li>
<li>ta qualité d'exécution côté client (coût vs mid).</li>
</ul>
<p>Les <b>retours du coach</b> se filtrent par tenue de marché ou par trades en preneur. Les <b>notions à revoir</b> renvoient directement vers les modules de ce parcours.</p>`
      },
      {
        h: "Le journal : la meilleure habitude",
        body: `<p>À chaque trade, Vega te propose d'écrire <b>pourquoi</b> tu le fais : « Ton avantage, ta raison, ton risque. » Prends 10 secondes pour remplir les trois :</p>
<ul>
<li><b>Avantage</b> : « Le client est peu informé, je gagne 2 pips d'écart. »</li>
<li><b>Raison</b> : « Ce trade réduit mon vega trop négatif. »</li>
<li><b>Risque</b> : « Je deviens vendeur de gamma avant les chiffres de l'emploi US. »</li>
</ul>
<p>En relisant ton journal en fin de journée, tu verras tes erreurs qui reviennent. C'est exactement ce que font les professionnels.</p>`
      },
      {
        h: "La routine d'une journée de desk",
        body: `<p><b>Avant d'ouvrir</b></p>
<ul><li>Regarde le régime, la vol implicite contre réalisée et les annonces prévues.</li><li>Clique sur « Expliquer le book » et lis les niveaux critiques de couverture.</li><li>Prends une PHOTO de ton book.</li></ul>
<p><b>Pendant la séance</b></p>
<ul><li>Cote les clients avec la méthode du module 5.</li><li>Après chaque trade : vérifie « Book après le trade » et couvre si besoin.</li><li>Après chaque annonce ou pic de vol : recouvre ton delta.</li><li>Garde chaque grecque sous sa limite.</li></ul>
<p><b>En fin de journée</b></p>
<ul><li>Ouvre le RAPPORT DU JOUR et l'Analyse du P&L : d'où vient ton résultat ?</li><li>Relis ton journal et les retours du coach.</li><li>Sauvegarde ta session (SAUVER) pour la reprendre demain.</li></ul>`
      },
      {
        h: "Les sept erreurs classiques",
        body: `<ol>
<li><b>Coter la juste valeur sans écart</b> : tu prends le risque gratuitement.</li>
<li><b>Gagner toutes les demandes</b> : tes prix sont trop bas.</li>
<li><b>Oublier le sens</b> : le client achète, donc toi tu vends.</li>
<li><b>Laisser courir le delta</b> : tu deviens parieur sans l'avoir décidé.</li>
<li><b>Vendre de la vol juste avant une annonce</b> : le gamma te punit.</li>
<li><b>Regarder les risques seulement au total</b> : les échéances se compensent en apparence.</li>
<li><b>Accélérer la simulation trop tôt</b> : commence en temps réel, passe à ×5 ou ×10 quand la routine est automatique.</li>
</ol>`
      }
    ],
    key: ["La note récompense la qualité des décisions, pas leur nombre", "Journal à chaque trade : avantage, raison, risque", "Routine : préparer, coter, couvrir, analyser", "Commence en temps réel, accélère quand la routine est acquise"],
    quiz: [
      { q: "Juste avant les chiffres de l'emploi US, le geste le plus prudent pour un book vendeur de gamma est…", o: ["Réduire le gamma vendu ou se couvrir", "Vendre encore plus d'options", "Accélérer la simulation"], a: 0, why: "Une annonce peut provoquer un grand mouvement : un vendeur de gamma y perd avec le carré du mouvement." },
      { q: "Que noter dans le journal pour chaque trade ?", o: ["Avantage, raison, risque", "Seulement le prix", "Rien, le coach s'en charge"], a: 0, why: "C'est la méthode proposée par Vega : elle t'oblige à penser au risque avant d'agir." },
      { q: "En fin de journée, la première chose à regarder est…", o: ["D'où vient ton P&L (Analyse du P&L)", "Le nombre de demandes reçues", "Le thème de couleur"], a: 0, why: "Savoir si ton résultat vient du métier ou de la chance est la base pour progresser." }
    ],
    try: "vega"
  },

  // ============================================================================ 11
  {
    id: "vg-cas",
    emoji: "🧩",
    title: "Vega 11 · Études de cas : six journées sur le desk",
    sub: "Six situations réelles du simulateur, ce qu'il faut voir et ce qu'il faut faire.",
    level: "Avancé",
    mins: 14,
    lessons: [
      {
        h: "Cas 1 · Vendeur de gamma, la BCE surprend",
        body: `<p><b>Situation :</b> tu as vendu des options 1 semaine toute la matinée. Gamma −6 000 $ pour 1 %, vega −8 000 $. La BCE relève ses taux par surprise : l'euro bondit de 80 pips (0,74 %) et la vol courte prend 2,5 points.</p>
<pre>gamma ≈ −6 000 × 0,74² ≈ −3 300 $
vega  ≈ −8 000 × 2,5   = −20 000 $</pre>
<p><b>Ce qu'il fallait faire :</b> réduire le gamma et le vega courts <b>avant</b> l'annonce, en rachetant une partie des options (Mes demandes) ou en élargissant fortement tes prix. <b>Après :</b> recouvre ton delta (la vanna l'a fait glisser) et n'essaie pas de te « refaire » en vendant encore de la vol.</p>`
      },
      {
        h: "Cas 2 · Le krach éclair",
        body: `<p><b>Situation :</b> l'EUR/USD perd 120 pips en 90 secondes puis remonte en partie. Les écarts des banques sont multipliés par 5.</p>
<p><b>Les pièges :</b> couvrir tout ton delta au pire moment, au pire prix ; vendre dans la panique.</p>
<p><b>La bonne méthode :</b> couvrir par morceaux (50 %, puis le reste), regarder l'Analyse du P&L pour comprendre ce qui s'est passé, et attendre que les écarts se resserrent avant de traiter de gros montants. Si tu étais acheteur de gamma, c'est ta journée : recouvre aux niveaux extrêmes pour encaisser la convexité.</p>`
      },
      {
        h: "Cas 3 · La dérive calme",
        body: `<p><b>Situation :</b> rien ne se passe pendant des jours. La vol réalisée tombe à 5 %, la vol implicite reste à 8 %. Ratio réalisée / implicite : environ 65 %.</p>
<p><b>Lecture :</b> les options sont trop chères par rapport à ce que le marché bouge. Les vendeurs encaissent le theta tous les jours.</p>
<p><b>Ce qu'il faut faire :</b> un book légèrement vendeur de vol est logique, avec des limites strictes et des ordres à cours limité prêts. <b>Ce qu'il ne faut pas faire :</b> vendre sans limite parce que « ça marche depuis des semaines ». Le calme précède souvent les plus grands mouvements.</p>`
      },
      {
        h: "Cas 4 · Le client trop bien informé",
        body: `<p><b>Situation :</b> un fonds spéculatif « très informé » te demande à acheter des puts EUR 1 semaine sur 20 M€, quelques minutes avant un discours politique en France.</p>
<p><b>Lecture :</b> sélection adverse classique. Il sait peut-être que l'euro va baisser.</p>
<p><b>Ce qu'il faut faire :</b> élargir fortement ton prix, proposer un nominal plus petit, ou passer. Si tu traites, achète immédiatement de la protection chez les banques (Mes demandes) et couvre ton delta : tu deviens vendeur de puts, donc acheteur d'euros en delta, juste avant une possible baisse.</p>`
      },
      {
        h: "Cas 5 · Long vega dans une semaine sans histoire",
        body: `<p><b>Situation :</b> tu as acheté des straddles 3 mois en pensant que la vol allait monter. Vega +12 000 $, theta −700 $/jour. La semaine est calme, la vol baisse de 0,8 point.</p>
<pre>vega  ≈ 12 000 × (−0,8) = −9 600 $
theta ≈ −700 × 5 jours  = −3 500 $</pre>
<p><b>Leçon :</b> être acheteur de vol coûte cher quand rien ne se passe. Il faut une raison précise (annonce, vol implicite anormalement basse par rapport à la réalisée) et une date limite pour couper la position si la raison ne se matérialise pas.</p>`
      },
      {
        h: "Cas 6 · Tout le risque sur une échéance",
        body: `<p><b>Situation :</b> la carte de chaleur de l'onglet Grecques est rouge vif sur l'échéance 1 mois : 80 % de ton vega et de ton gamma y sont concentrés. Ton vega total semble pourtant raisonnable.</p>
<p><b>Lecture :</b> un choc qui touche surtout cette échéance (une annonce dans 3 semaines, par exemple) te ferait beaucoup plus mal que le total ne le laisse croire.</p>
<p><b>Ce qu'il faut faire :</b> utiliser la couverture calendaire (vendre une option sur l'échéance concentrée, en acheter une sur une autre) ou une option ATM sur la même échéance, puis vérifier que la carte de chaleur s'est équilibrée.</p>`
      }
    ],
    key: ["Avant une annonce, réduis le gamma et le vega courts", "En krach, couvre par morceaux et attends que les écarts se resserrent", "Le calme rapporte aux vendeurs, mais il précède les grands mouvements", "Un risque concentré sur une échéance est plus dangereux que le total ne le montre"],
    quiz: [
      { q: "Gamma −6 000 $/1 %, le spot bouge de 1,5 %. Perte de gamma ≈…", o: ["13 500 $", "9 000 $", "6 000 $"], a: 0, why: "1,5² × 6 000 = 2,25 × 6 000 = 13 500 $." },
      { q: "Pendant un krach éclair, les écarts sont × 5. Tu dois couvrir 6 M€ de delta. Le mieux ?", o: ["Couvrir par morceaux", "Tout couvrir d'un coup immédiatement", "Ne jamais couvrir"], a: 0, why: "Découper limite le coût d'exécution tout en réduisant le risque." },
      { q: "Vega +10 000 $, theta −600 $/jour. La vol baisse de 1 point en 5 jours. Perte totale ≈…", o: ["13 000 $", "3 000 $", "10 000 $"], a: 0, why: "Vega : −10 000 $ ; theta : −3 000 $ ; total −13 000 $." }
    ],
    try: "vega"
  },

  // ============================================================================ 12
  {
    id: "vg-memo",
    emoji: "📌",
    title: "Vega 12 · Fiche mémo du desk",
    sub: "Toutes les formules, les repères chiffrés et le vocabulaire anglais/français sur une page.",
    level: "Avancé",
    mins: 8,
    lessons: [
      {
        h: "Les formules à connaître",
        body: `<pre>Gain en $            = nominal (€) × mouvement   → 1 M€ = 100 $ / pip
Cours à terme        F = S × e^((rd − rf) T)
Prime ATM (≈)        0,4 × σ × √T × S
Vol call 25Δ         ATM + BF + RR/2
Vol put 25Δ          ATM + BF − RR/2
P&L delta            delta × ΔS
P&L gamma            gamma $/1 % × (mouvement en %)²
P&L vega             vega × Δσ (en points)
Theta et gamma       theta ≈ −½ × gamma × σ² × S²
Prix client          juste valeur ± écart ± biais d'inventaire
Coût d'exécution     |prix payé − mid| × nominal</pre>`
      },
      {
        h: "Les repères chiffrés (paramètres du desk)",
        body: `<p>EUR/USD 1,0850 · taux USD 5,25 % · taux EUR 3,75 % · vol 7,85 % · call ATM 1 mois sur 5 M€ :</p>
<table><tr><th>Mesure</th><th>Valeur</th></tr>
<tr><td>Cours à terme 1 mois</td><td>1,08634 (+13,4 pips)</td></tr>
<tr><td>Prime</td><td>97,1 pips = 48 556 $</td></tr>
<tr><td>Delta</td><td>0,503 → 2,51 M€</td></tr>
<tr><td>Vega</td><td>6 185 $ par point de vol</td></tr>
<tr><td>Theta</td><td>−921 $ par jour</td></tr>
<tr><td>Gamma</td><td>≈ 4 800 $ pour un mouvement de 1 %</td></tr>
<tr><td>Straddle ATM 1 mois</td><td>194 pips, point mort ≈ ±195 pips</td></tr>
<tr><td>Strike du call 25Δ 1 mois</td><td>≈ 1,1031</td></tr></table>`
      },
      {
        h: "Le vocabulaire : français et anglais",
        body: `<p>Le bouton <b>FR → EN</b> dans la barre du haut de Vega affiche l'interface en anglais, la langue des vraies salles de marché. Les correspondances :</p>
<table><tr><th>Français (Vega)</th><th>Anglais (salle de marché)</th></tr>
<tr><td>Marché</td><td>Market</td></tr>
<tr><td>Surface de vol</td><td>Vol Surface</td></tr>
<tr><td>Demandes clients</td><td>Client RFQ (Request For Quote)</td></tr>
<tr><td>Calculateur</td><td>Pricer</td></tr>
<tr><td>Mes demandes</td><td>My RFQ</td></tr>
<tr><td>Positions</td><td>Book</td></tr>
<tr><td>Grecques</td><td>Greeks</td></tr>
<tr><td>Couverture</td><td>Hedging</td></tr>
<tr><td>Analyse du P&L</td><td>PnL Attribution</td></tr>
<tr><td>Entraînement</td><td>Training</td></tr>
<tr><td>Juste valeur</td><td>Fair value</td></tr>
<tr><td>Prix d'achat / de vente</td><td>Bid / Ask (ou offer)</td></tr>
<tr><td>Preneur / teneur de marché</td><td>Taker / Market maker</td></tr>
<tr><td>Acheteur / vendeur (de vega…)</td><td>Long / Short</td></tr>
<tr><td>Couverture au comptant</td><td>Spot hedge</td></tr>
<tr><td>Nominal</td><td>Notional</td></tr>
<tr><td>Échéance</td><td>Tenor / Expiry</td></tr>
<tr><td>Prix d'exercice</td><td>Strike</td></tr>
<tr><td>Sélection adverse</td><td>Adverse selection</td></tr>
<tr><td>Aversion au risque</td><td>Risk-off</td></tr>
<tr><td>Passer</td><td>Pass</td></tr>
<tr><td>Rapport du jour</td><td>EOD report (End Of Day)</td></tr></table>`
      },
      {
        h: "La checklist avant chaque trade",
        body: `<ol>
<li>Quel est le <b>sens</b> ? (Le client achète = je vends.)</li>
<li>Quelle est la <b>juste valeur</b>, et ma règle 0,4 × σ × √T × S est-elle cohérente ?</li>
<li>Quel <b>écart</b> pour ce nominal, cette échéance, ce client, ce régime ?</li>
<li>Ce trade <b>réduit-il ou aggrave-t-il</b> mon book ? (biais d'inventaire)</li>
<li>Que devient mon book dans le scénario <b>spot −1 %, vol +1</b> ?</li>
<li>Une <b>annonce</b> arrive-t-elle bientôt ?</li>
<li>Après le trade : <b>couvrir le delta</b>, noter le trade dans le <b>journal</b>.</li>
</ol>`
      }
    ],
    key: ["1 M€ = 100 $ par pip", "Prime ATM ≈ 0,4 × σ × √T × S", "Gamma au carré, vega en ligne droite, theta chaque jour", "Sens, juste valeur, écart, inventaire, scénario, annonces, couverture"],
    quiz: [
      { q: "« Short vega » se dit en français…", o: ["Vendeur de vega", "Acheteur de vega", "Vega nul"], a: 0, why: "Short = vendeur, long = acheteur." },
      { q: "Prime ATM 1 mois à 10 % de vol, spot 1,10 (√T = 0,29) ≈…", o: ["128 pips", "64 pips", "290 pips"], a: 0, why: "0,4 × 0,10 × 0,29 × 1,10 = 0,01276, soit environ 128 pips." },
      { q: "Dans la checklist, juste après avoir vérifié le sens et la juste valeur, tu…", o: ["Choisis l'écart selon le nominal, l'échéance, le client et le régime", "Exécutes tout de suite", "Accélères la simulation"], a: 0, why: "Le prix se construit en couches : juste valeur, puis écart, puis biais d'inventaire." }
    ],
    try: "vega"
  }
);
