/* Aide : contact, dépannage rapide et questions fréquentes (FAQ).
   Page #/aide. Aucun appel réseau : tout est écrit ici. Les réponses restent volontairement générales
   (pas de détail technique sur le fonctionnement interne).
   Contact : les numéros sont affichés ici ; l'adresse e-mail figure dans les mentions légales (legal.html#mentions).
   Un bouton « Nous écrire » s'ajoute de lui-même si config.js définit supportEmail. */
window.M = window.M || {};

(function () {
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  // Numéros d'assistance : [affichage, numéro pour le lien d'appel]
  const TELS = M.RU ? [M.ruTel] : [["+223 71 23 31 52", "+22371233152"], ["+7 980 850 81 00", "+79808508100"]];

  // [catégorie, icône, [[question, réponse], ...]]
  const FAQ = M.RU ? M.ruFaq : [
    ["Démarrer", "rocket", [
      ["Par où commencer ?", "Touche « Commencer » sur l'accueil : tu arrives sur la page des cours, avec le premier cours (les bases du marché) mis en avant. Chaque cours finit par un quiz. Quand tu es prêt, passe au Trading live pour t'entraîner avec de l'argent virtuel."],
      ["QUANTORA, c'est de l'argent réel ?", "Non. Le trading live et les missions utilisent des prix réels du marché, mais avec de l'argent fictif : tu ne peux rien perdre. Le Trading réel est une option à part, réservée à ceux qui la choisissent."],
      ["Dans quels pays le service est-il ouvert ?", "QUANTORA est lancé en Afrique de l'Ouest, d'abord au Mali. D'autres pays suivront progressivement. Tu peux utiliser l'app partout ; ce sont les moyens de paiement qui s'ouvrent pays par pays."],
      ["Dans quelles langues l'app est-elle disponible ?", "Français, anglais, russe et chinois. Change la langue dans Paramètres, section Langue & devise. Certains nouveaux textes arrivent d'abord en français."],
      ["Faut-il créer un compte ?", "Pas pour apprendre : tout se passe sur ton appareil. Le compte sert à retrouver ta progression sur un autre appareil et à activer un abonnement. Les comptes ouvrent bientôt."]
    ]],
    ["Offres et paiement", "crown", [
      ["Que contient l'offre gratuite ?", "5 modules de cours plus la gestion du risque, 6 missions, 6 unités de quiz, le Trading live en argent virtuel, QUANTORA IA (5 questions par jour avec Gemini ou Qwen) et le Labo options avec 1 stratégie. Backtest, Vega Desk et les 7 desks sont présentés mais leur contenu reste réservé au Pro."],
      ["Quelles sont les offres Pro et leurs prix ?", "Trois pass prépayés : 300 FCFA la journée, 1 000 FCFA la semaine, 3 000 FCFA le mois. Tu choisis la durée qui te convient, sans abonnement qui se renouvelle tout seul."],
      ["Comment payer ?", "Le paiement se fait en FCFA depuis la page Abonnement. Si le paiement automatique est affiché, tu paies avec Orange Money, Moov, Wave ou ta carte, et ton Pro s'active tout de suite. Sinon, tu scannes le QR code avec ton appli Orange Money, puis tu indiques l'identifiant de transaction reçu par SMS : ton Pro s'active après vérification. QUANTORA ne te demande jamais ton code secret."],
      ["J'ai payé mais mon accès Pro n'est pas actif", "Patiente quelques minutes, puis ferme et rouvre l'app. Si rien ne change, contacte-nous avec ton numéro Orange Money, le montant et l'identifiant de transaction. Nous vérifions et activons ton accès."],
      ["Mon pass est terminé, que se passe-t-il ?", "Tu repasses sur l'offre gratuite. Tes données et ta progression restent. Tu peux reprendre un pass quand tu veux : il s'ajoute à ta période en cours."],
      ["Peut-on être remboursé ?", "Les pass sont prépayés et courts. Si un paiement a échoué ou a été débité par erreur, contacte-nous : nous regardons chaque cas."]
    ]],
    ["QUANTORA IA", "ai", [
      ["Comment activer QUANTORA IA ?", "Ouvre le chat QUANTORA IA et touche « Connecter une IA ». Gemini est gratuit et ouvert en Afrique de l'Ouest. Qwen est à choisir si Gemini n'est pas ouvert dans ton pays. Claude est réservé au Pro."],
      ["Où trouver une clé Gemini ou Qwen ?", "Chez Google (Gemini, via Google AI Studio) ou chez Alibaba Cloud (Qwen, via Model Studio). Crée un compte, génère une clé, copie-la dans QUANTORA. Les offres gratuites de ces services peuvent changer : vérifie leurs conditions."],
      ["Ma clé est-elle en sécurité ?", "Elle reste enregistrée sur ton appareil et n'est envoyée qu'à ton fournisseur d'IA, jamais à QUANTORA. Ne la partage avec personne, pas même avec nous. Si tu la crois exposée, supprime-la chez le fournisseur et crée-en une autre."],
      ["Combien de questions puis-je poser ?", "En gratuit : 5 par jour. En Pro : sans limite côté QUANTORA. Ton fournisseur (Gemini, Qwen ou Claude) peut avoir ses propres limites."],
      ["L'IA donne-t-elle des conseils d'investissement ?", "Non. QUANTORA IA explique, aide à comprendre et à analyser. Ce n'est pas un conseil financier, et aucune décision de trading ne doit reposer sur elle seule."]
    ]],
    ["Installer l'app", "phone", [
      ["Comment installer QUANTORA sur Android ?", "Touche « Installer l'app » (dans la barre du haut sur téléphone, dans le menu sur ordinateur), puis télécharge le fichier d'installation Android. Autorise l'installation quand ton téléphone le demande. L'app apparaît ensuite dans ton menu d'applications."],
      ["Et sur iPhone ?", "Ouvre QUANTORA dans Safari, touche le bouton Partager, puis « Sur l'écran d'accueil »."],
      ["L'app ne se met pas à jour", "L'app se met à jour toute seule : ferme-la complètement puis rouvre-la. Si besoin, ouvre la page de mise à jour (bouton plus haut sur cette page) : elle recharge la dernière version sans effacer ta progression."],
      ["L'app est lente au premier lancement", "Le premier démarrage télécharge l'app, puis elle est gardée sur ton appareil : les ouvertures suivantes sont bien plus rapides, même avec un réseau faible."]
    ]],
    ["Compte et données", "lock", [
      ["Où sont mes données ?", "Ta progression, tes réglages et ton portefeuille virtuel sont enregistrés sur ton appareil. Si tu vides les données du navigateur ou désinstalles l'app, ils disparaissent : exporte ta progression (Paramètres, section Données) avant de le faire."],
      ["Puis-je changer d'appareil sans tout perdre ?", "Oui avec le Pro et un compte : ta progression se synchronise. Sans compte, utilise « Exporter ma progression » puis « Importer une sauvegarde » (Paramètres, section Données)."],
      ["Comment supprimer mes données ?", "Dans Paramètres, section Données, « Tout effacer » vide cet appareil (exporte avant si tu veux garder ta progression). Pour supprimer ton compte, ouvre Mon compte puis « Supprimer mon compte »."],
      ["Quelles informations QUANTORA collecte-t-il ?", "Le minimum nécessaire. Le détail est dans les Conditions d'utilisation et la politique de confidentialité, accessibles en bas de page."]
    ]],
    ["Dépannage", "lifebuoy", [
      ["Une page reste vide ou ne répond plus", "Recharge la page. Si le problème revient, ouvre la page de mise à jour, puis réessaie. Indique-nous la page concernée si ça continue."],
      ["Les prix ne bougent pas", "Vérifie ta connexion. Sans réseau, l'app montre les dernières données gardées. Certains marchés sont fermés le soir et le week-end."],
      ["Le son, les animations ou l'affichage sont gênants", "Dans Paramètres, section Sons & confort, tu peux couper les sons, et l'option Animations désactive les mouvements. Les thèmes et la taille du texte se règlent dans Apparence."],
      ["Je n'ai pas trouvé ma réponse", "Contacte-nous (bloc en haut de cette page) : décris ce que tu faisais, ce que tu attendais et ce qui s'est passé. Une capture d'écran aide beaucoup."]
    ]]
  ];

  // Bouton e-mail seulement si config.js définit supportEmail ; sinon renvoi vers les mentions légales
  function mailButton() {
    const to = String((M.CONFIG || {}).supportEmail || "").trim();
    if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(to)) return `<a class="btn primary" href="legal.html#mentions">${M.icon("mail")} Voir l'adresse e-mail</a>`;
    let lang = "fr"; try { lang = (M.state.settings || {}).lang || "fr"; } catch { /* sans état */ }
    const body = "Bonjour,\n\nMon problème ou ma question :\n\n\n\n---\nAppareil : " + (navigator.userAgent || "").slice(0, 120) + "\nLangue : " + lang + "\n(N'écris jamais ici ton mot de passe, ta clé ou ton code secret.)";
    return `<a class="btn primary" href="mailto:${esc(to)}?subject=${encodeURIComponent("QUANTORA : aide")}&body=${encodeURIComponent(body)}">${M.icon("mail")} Nous écrire par e-mail</a>`;
  }

  M.views.aide = function (el) {
    let q = "";
    el.classList.toggle("help-ru", !!M.RU);
    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">${M.icon("lifebuoy")} <span>Aide</span></p><h1>Un problème ? <span class="grad">Une question ?</span></h1>
      <p class="lede">Cherche d'abord dans les questions fréquentes. Si tu ne trouves pas, contacte-nous : nous t'aidons.</p></div></div>
      <div class="help-contact glass pad">
        <div class="hc-h"><h2>${M.icon("mail")} Nous contacter</h2><p class="muted">Décris ce que tu faisais, ce que tu attendais et ce qui s'est passé. Une capture d'écran aide beaucoup.</p></div>
        <div class="hc-l">
          ${M.RU ? "" : mailButton()}
          ${TELS.map(([t, n]) => `<a class="btn ghost" href="tel:${esc(n)}">${M.icon("phone")} ${esc(t)}</a>`).join("")}
        </div>
        <p class="small muted">Ne nous envoie jamais ton mot de passe, ta clé d'IA ou ton code secret Orange Money : nous ne les demandons pas.</p>
      </div>
      <div class="help-quick">
        <a class="glass pad hq" href="maj.html">${M.icon("refresh")}<b>L'app ne se met pas à jour</b><span>Recharge la dernière version</span><small class="muted">Version <span translate="no">${M.VERSION}</span></small></a>
        <a class="glass pad hq" href="#/abonnement">${M.icon("crown")}<b>Offres et paiement</b><span>${M.RU ? "Для себя, вуза или компании" : "300, 1 000 ou 3 000 FCFA"}</span></a>
      </div>
      <div class="sec-head"><h2>Questions fréquentes</h2></div>
      <input class="search" id="faq-q" type="search" placeholder="Rechercher : paiement, clé IA, mise à jour…" autocomplete="off" aria-label="Rechercher dans les questions fréquentes">
      <div id="faq-list" class="faq"></div>
      ${M.disclaimer ? M.disclaimer() : ""}`;

    const list = el.querySelector("#faq-list");
    function draw() {
      const k = norm(q.trim());
      let n = 0;
      const html = FAQ.map(([cat, ic, items]) => {
        const rows = items.filter(([a, b]) => !k || norm(a + " " + b + " " + cat).includes(k));
        if (!rows.length) return "";
        n += rows.length;
        return `<section class="faq-g"><h3>${M.icon(ic)} ${esc(cat)}</h3>${rows.map(([a, b]) =>
          `<details class="faq-i glass"${k ? " open" : ""}><summary>${esc(a)}</summary><p>${esc(b)}</p></details>`).join("")}</section>`;
      }).join("");
      list.innerHTML = n ? html : `<div class="glass pad faq-none"><b>Aucun résultat.</b><p class="muted">Essaie un autre mot, ou contacte-nous : nous te répondons.</p></div>`;
      if (M.i18n && M.i18n.apply) M.i18n.apply();
    }
    el.querySelector("#faq-q").addEventListener("input", e => { q = e.target.value; draw(); });
    draw();
  };

  M.AIDE = { tels: TELS, faq: FAQ };
})();
