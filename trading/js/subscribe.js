/* Abonnement (#/abonnement), pilote Afrique de l'Ouest :
   · deux offres : Gratuit (limité) et Pro (accès complet) ;
   · le Pro se paie en pass prépayés (une journée, une semaine, un mois) par Orange Money : le client scanne
     le QR code de l'administrateur, paie, puis déclare l'identifiant de transaction reçu par SMS ;
   · dès que les clés PayDunya (ou CinetPay) sont sur le serveur, ce paiement manuel est remplacé par un paiement
     automatique : le serveur vérifie chez le prestataire et active le Pro tout de suite (M.payCheck) ;
   · le montant vient de la base (table plans), jamais du navigateur ; l'administrateur vérifie la transaction dans
     son appli Orange Money et l'accepte dans l'espace Administration, ce qui active le Pro (fonction admin_decide_om). */
window.M = window.M || {};

(function () {
  const $ = (q, r = document) => r.querySelector(q);
  const $$ = (q, r = document) => Array.from(r.querySelectorAll(q));
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const C = () => M.CONFIG || {};

  const PROVIDERS = {
    om: { cur: "XOF", name: "Orange Money", sub: "Scanne le QR code avec l'appli Orange Money, puis indique l'identifiant de transaction reçu par SMS", ic: "phone", hosts: [] },
    paydunya: { cur: "XOF", name: "Mobile money ou carte", sub: "Orange Money, Moov, Wave, carte · activation immédiate", ic: "phone", hosts: ["paydunya.com"] },
    cinetpay: { cur: "XOF", name: "Mobile money ou carte", sub: "Orange Money, Wave, Moov, MTN, Free, Visa, Mastercard · FCFA", ic: "phone", hosts: ["cinetpay.com"] },
    stripe: { cur: "EUR", name: "Carte bancaire", sub: "Visa, Mastercard, Apple Pay, Google Pay", ic: "wallet", hosts: ["checkout.stripe.com"] },
    test: { cur: "XOF", name: "Paiement de test", sub: "Simulation pour essayer le parcours : aucun argent n'est débité", ic: "lab", hosts: [] }
  };
  // Pass Pro par défaut (identiques au contenu initial de la table plans), affichés tant que la base n'est pas reliée
  const PASSES = [
    { id: "pro-1j", name: "Pro · 1 jour", period_days: 1, prices: { XOF: 300 } },
    { id: "pro-7j", name: "Pro · 7 jours", period_days: 7, prices: { XOF: 1000 } },
    { id: "pro-1m", name: "Pro · 1 mois", period_days: 30, prices: { XOF: 3000 } }
  ];
  const OFFERS = [1, 7, 30];   // les trois offres vendues : une journée, une semaine, un mois
  const COMPARE = [
    ["Trading live en argent virtuel", "Oui", "Oui"],
    ["Cours de l'Académie", "5 modules + gestion du risque", "Tous les modules"],
    ["Missions (krachs historiques)", "6 missions", "Toutes les missions"],
    ["Quiz", "6 unités", "Toutes les unités"],
    ["QUANTORA IA", "Gemini et Qwen, 5 questions par jour", "Gemini, Qwen et Claude, sans limite"],
    ["Backtest", "Non", "Oui"],
    ["Labo options", "1 stratégie", "Toutes les stratégies"],
    ["Salle des marchés (Vega et 7 desks)", "Présentation seulement", "Accès complet, cours et missions"],
    ["Trading réel (ton compte Binance)", "Mode test (argent fictif)", "Mode test et compte réel"],
    ["Synchronisation entre appareils", "Non", "Oui"]
  ];
  const label = d => d === 1 ? "1 jour" : d === 7 ? "1 semaine" : d === 30 ? "1 mois" : d + " jours";
  const fcfa = v => new Intl.NumberFormat("fr-FR").format(v) + " FCFA";
  const fmt = (v, cur) => v == null ? null : cur === "XOF" ? fcfa(v) : new Intl.NumberFormat("fr-FR", { style: "currency", currency: cur }).format(v);
  const safeUrl = (u, p) => {
    try {
      const x = new URL(u, location.href);
      if (p === PROVIDERS.test) return x.origin === location.origin;   // la page de test est dans l'app elle-même
      return x.protocol === "https:" && p.hosts.some(h => x.hostname === h || x.hostname.endsWith("." + h));
    } catch { return false; }
  };

  // Page de paiement simulée (mode test) : remplace la page du prestataire, rien n'est débité
  async function testCheckout(el, id) {
    const A = M.Account;
    el.innerHTML = `<div class="glass pad test-pay"><p class="eyebrow">${M.icon("lab")} Paiement de test</p><h2>Chargement…</h2>${M.waiting()}</div>`;
    await A.client();
    const box = $(".test-pay", el);
    if (!A.session()) { box.innerHTML = `<h2>Connecte-toi pour continuer</h2><a class="btn primary" href="#/account">Mon compte</a>`; return; }
    const { data: pay } = await A.sb().from("payments").select("id, plan_id, amount, currency, status").eq("id", id).maybeSingle();
    if (!pay) { box.innerHTML = `<h2>Paiement introuvable</h2><a class="btn ghost" href="#/abonnement">Retour</a>`; return; }
    box.innerHTML = `<p class="eyebrow">${M.icon("lab")} Paiement de test · simulation</p>
      <h2>${esc((PASSES.find(x => x.id === pay.plan_id) || { name: pay.plan_id }).name)} · ${fcfa(Number(pay.amount))}</h2>
      <div class="risk-band test">${M.icon("shield")} Aucun argent n'est débité. Cette page remplace celle du prestataire de paiement le temps des essais : elle permet de vérifier que le Pro s'active bien après un paiement confirmé par le serveur.</div>
      ${pay.status !== "pending" ? `<p>Ce paiement est déjà « ${esc(pay.status)} ».</p><a class="btn ghost" href="#/abonnement">Retour</a>` :
      `<div class="cta"><button class="btn primary" id="tp-ok">${M.icon("check")} Simuler un paiement réussi</button><button class="btn ghost" id="tp-no">Simuler un refus</button></div>`}`;
    const send = async result => {
      $$("button", box).forEach(b => b.disabled = true);
      const { error } = await A.sb().functions.invoke("payment-webhook?provider=test", { body: { payment_id: id, result } });
      if (error) { let m = error.message; try { const j = await error.context.json(); if (j && j.error) m = j.error; } catch { /* sans JSON */ } M.toast(m, "err"); $$("button", box).forEach(b => b.disabled = false); return; }
      if (M.Access) await M.Access.refresh();
      M.go(result === "ok" ? "#/abonnement/ok" : "#/abonnement/annule");
    };
    const ok = $("#tp-ok", box), no = $("#tp-no", box);
    if (ok) ok.onclick = () => send("ok");
    if (no) no.onclick = () => send("refus");
  }

  M.views.abonnement = function (el, [ret, payId]) {
    const A = M.Account, on = A && A.enabled();
    if (ret === "test" && payId) { testCheckout(el, payId); return; }
    let pays = ["om"], leaving = false;   // QR code validé à la main tant qu'aucun paiement automatique n'est configuré sur le serveur
    let passes = PASSES, pick = "pro-1m";
    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">${M.icon("crown")} <span>Abonnement</span></p>
        <h1>Gratuit ou <span class="grad">Pro</span></h1>
        <p class="lede">Le Gratuit suffit pour découvrir. Le Pro ouvre tout : tous les cours, toutes les missions, la Salle des marchés, le Backtest, QUANTORA IA sans limite (avec Claude en plus) et le trading réel encadré. Tu paies seulement la durée que tu choisis, sans prélèvement automatique. QUANTORA ouvre d'abord en Afrique de l'Ouest, à commencer par le Mali : d'autres pays suivront.</p></div></div>
      <div id="sub-ret"></div>
      <div id="sub-region"></div>
      <div id="sub-me"></div>
      <div class="plans two">
        <div class="glass pad plan">
          <h3>Gratuit</h3><p class="muted small">Pour découvrir QUANTORA, sans limite de temps.</p>
          <div class="plan-price"><b>0 FCFA</b><span>pour toujours</span></div>
          <ul class="plan-f">${COMPARE.map(([k, f]) => `<li class="${f === "Non" ? "no" : ""}">${M.icon(f === "Non" ? "x" : "check")} <span><b>${esc(k)}</b> : ${esc(f)}</span></li>`).join("")}</ul>
        </div>
        <div class="glass pad plan hot">
          <span class="plan-tag">Accès complet</span>
          <h3>Pro</h3><p class="muted small">Tout QUANTORA, pour la durée de ton choix.</p>
          <div class="plan-price"><b id="pro-from">3 000 FCFA</b><span>par mois · ou 1 000 FCFA la semaine, 300 FCFA la journée</span></div>
          <ul class="plan-f">${COMPARE.map(([k, , p]) => `<li>${M.icon("check")} <span><b>${esc(k)}</b> : ${esc(p)}</span></li>`).join("")}</ul>
          <div id="passes" class="passes"></div>
          <div id="pay" class="plan-pay"></div>
        </div>
      </div>
      <div id="om-mine"></div>
      <div class="glass pad sub-pay">
        <h4>${M.icon("shield")} Comment se passe le paiement</h4>
        <ol class="om-steps" id="sub-how"><li>Choisis ta durée, puis « Payer avec Orange Money ».</li><li>Scanne le QR code avec l'appli Orange Money (ou envoie au numéro affiché) le montant exact.</li><li>Recopie l'identifiant de transaction reçu par SMS. Ton Pro s'active dès que le paiement est vérifié, en général dans la journée.</li></ol>
        <p class="small muted">QUANTORA ne te demande jamais ton code secret Orange Money. Le montant est fixé par le serveur. Chaque pass s'ajoute à ta période en cours, rien n'est prélevé ensuite. Voir les <a href="legal.html#paiements" target="_blank" rel="noopener">conditions de vente</a>.</p>
      </div>`;

    if (ret === "ok" || ret === "retour") $("#sub-ret", el).innerHTML = `<div class="glass pad sub-note win">${M.icon("check")} <b>Merci !</b> Ton paiement est en cours de vérification. Le Pro s'active dès que le prestataire le confirme (en général moins d'une minute). <button class="btn ghost sm" id="sub-refresh">${M.icon("refresh")} Actualiser</button></div>`;
    if (ret === "actif") $("#sub-ret", el).innerHTML = `<div class="glass pad sub-note win">${M.icon("check")} <b>Ton Pro est actif.</b> Tout QUANTORA est débloqué. Bon apprentissage !</div>`;
    if (ret === "annule") $("#sub-ret", el).innerHTML = `<div class="glass pad sub-note">Paiement annulé : rien n'a été débité.</div>`;
    const rf = $("#sub-refresh", el);
    if (rf) rf.onclick = () => drawMe(true).catch(e => M.toast(e.message, "err"));

    function drawRegion() {
      const r = M.Region && M.Region.get();
      $("#sub-region", el).innerHTML = `<div class="glass pad sub-note">${M.icon("globe")} Ta région : <b>${r ? esc(r.name) : "pas encore choisie"}</b>${r && !M.Region.open() ? " · <span class='warn'>les abonnements n'y sont pas encore ouverts : le pilote commence en Afrique de l'Ouest. Le Gratuit reste disponible.</span>" : ""} <button class="btn ghost sm" id="sub-rg">${r ? "Changer" : "Choisir"}</button></div>`;
      $("#sub-rg", el).onclick = async () => { await M.Region.pick(); drawRegion(); drawPasses(); };
    }
    async function drawMe(force) {
      const box = $("#sub-me", el);
      if (!on) { box.innerHTML = `<div class="glass pad sub-note">${M.icon("lock")} Les abonnements ouvriront avec les comptes. En attendant, tout QUANTORA reste accessible gratuitement.</div>`; return; }
      await A.client();
      if (!A.session()) { box.innerHTML = `<div class="glass pad sub-note">${M.icon("profile")} <a href="#/account">Crée ton compte</a> : <b>3 jours de Pro offerts</b>, sans moyen de paiement. Ton abonnement suivra ton compte sur tous tes appareils.</div>`; return; }
      const s = await A.subscription(force).catch(() => null);
      if (M.Access) M.Access.refresh();
      const end = s && new Date(s.current_period_end).toLocaleString(M.loc(), { dateStyle: "long", timeStyle: "short" });
      box.innerHTML = s && s.active
        ? `<div class="glass pad sub-note win">${M.icon("crown")} ${s.plan_id === "pro-essai" ? "Essai Pro offert" : "Pro actif"} jusqu'au <b>${end}</b>. Un nouveau pass s'ajoute à la suite.</div>`
        : `<div class="glass pad sub-note">${M.icon("profile")} Tu es sur le Gratuit.${s && !s.active ? ` Ton Pro a pris fin le ${end}.` : ""}</div>`;
    }
    function drawPasses() {
      const day = passes.find(p => p.period_days === 1);
      const dayPrice = day && day.prices && day.prices.XOF;
      $("#passes", el).innerHTML = `<p class="small muted" style="margin:6px 0;grid-column:1/-1">Choisis ta durée :</p>` + passes.map(p => {
        const v = p.prices && p.prices.XOF, perDay = v ? Math.round(v / p.period_days) : null;
        const save = dayPrice && p.period_days > 1 && v ? Math.round((1 - v / (dayPrice * p.period_days)) * 100) : 0;
        return `<button class="pass ${p.id === pick ? "on" : ""}" data-p="${esc(p.id)}" ${v ? "" : "disabled"}>
          <b>${label(p.period_days)}</b><span class="mono">${v ? fcfa(v) : "–"}</span><small>${perDay ? perDay + " FCFA / jour" : ""}${save > 0 ? ` · -${save} %` : ""}</small></button>`;
      }).join("");
      $$(".pass", el).forEach(b => b.onclick = () => { pick = b.dataset.p; drawPasses(); });
      const p = passes.find(x => x.id === pick) || passes[0];
      const regionOk = !M.Region || !M.Region.get() || M.Region.open();
      $("#pay", el).innerHTML = pays.map(k => {
        const v = p.prices && p.prices[PROVIDERS[k].cur];
        return `<button class="btn ${k === "test" ? "ghost" : "primary"}" data-prov="${k}" ${v && regionOk ? "" : "disabled"}>${M.icon(PROVIDERS[k].ic)} Payer ${v ? fmt(v, PROVIDERS[k].cur) : ""} ${PROVIDERS[k].hosts.length ? "" : "avec " + PROVIDERS[k].name}</button>`;
      }).join("") || `<p class="small muted">Paiement bientôt disponible.</p>`;
      $$("[data-prov]", el).forEach(b => b.onclick = () => buy(p, b.dataset.prov, b));
    }
    async function buy(p, prov, btn) {
      if (!on) return M.toast("Les abonnements ouvriront avec les comptes.", "err");
      await A.client();
      if (!A.session()) { M.toast("Crée ton compte d'abord : 3 jours de Pro offerts"); return M.go("#/account"); }
      if (!M.Region.get()) { await M.Region.pick("Choisis ta région avant de payer."); if (!M.Region.get()) return; drawRegion(); }
      if (!M.Region.open()) return M.toast("Les abonnements ne sont pas encore ouverts dans ta région.", "err");
      const P = PROVIDERS[prov], v = p.prices[P.cur];
      if (prov === "om") return payOM(p, v, btn);
      const md = M.modal(`<h2>${M.icon("crown")} ${esc(p.name)}</h2>
        <p>Montant : <b>${fmt(v, P.cur)}</b> pour ${label(p.period_days)} d'accès complet, payé par <b>${P.name}</b>.</p>
        <p class="small muted">Tu vas être redirigé vers la page sécurisée du prestataire. Paiement unique : rien n'est prélevé ensuite. La durée s'ajoute à ton abonnement en cours.</p>
        <div class="cta"><button class="btn primary" id="go-pay">Continuer vers le paiement</button><button class="btn ghost" data-close>Annuler</button></div>`);
      $("#go-pay", md.el).onclick = async () => {
        const go = $("#go-pay", md.el); go.disabled = true; go.textContent = "Préparation…"; btn.disabled = true;
        try {
          const { data, error } = await A.sb().functions.invoke("checkout", { body: { plan_id: p.id, provider: prov } });
          if (error) {
            let msg = error.message;
            try { const j = await error.context.json(); if (j && j.error) msg = j.error; } catch { /* réponse sans JSON */ }
            throw new Error(msg);
          }
          if (!data || !safeUrl(data.url, P)) throw new Error("Adresse de paiement inattendue : paiement bloqué par sécurité.");
          if (prov !== "test") { try { localStorage.setItem(PAY_KEY, JSON.stringify({ id: data.payment_id, at: Date.now() })); } catch (e) { /* stockage bloqué */ } }
          md.close();   // la page de test est dans l'app : la fenêtre ne doit pas rester ouverte par-dessus
          location.href = data.url;
        } catch (e) { M.toast(e.message, "err"); md.close(); btn.disabled = false; }
      };
    }

    // Paiement Orange Money : QR code, montant, puis déclaration de la transaction
    async function payOM(p, v, btn) {
      let cfg = {};
      try { const r = await A.sb().rpc("get_om"); cfg = r.data || {}; } catch (e) { /* hors ligne */ }
      if (!cfg.number && !cfg.qr) cfg = Object.assign({}, M.CONFIG.om || {});
      const qr = M.omQrOk(cfg.qr) ? cfg.qr : "";
      if (!qr && !cfg.number) return M.toast("Le paiement Orange Money ouvre très bientôt. Réessaie plus tard.", "err");
      const md = M.modal(`<h2>${M.icon("phone")} Payer ${esc(fcfa(v))}</h2>
        <p class="small muted">${esc(p.name)} · ${label(p.period_days)} d'accès complet</p>
        <div class="om-pay">
          ${qr ? `<img class="om-qr" src="${esc(qr)}" alt="QR code Orange Money de QUANTORA">` : ""}
          <div class="om-info"><span>Montant exact</span><b class="mono">${esc(fcfa(v))}</b>
            ${cfg.number ? `<span>Numéro Orange Money</span><b class="mono">${esc(cfg.number)}</b>` : ""}
            ${cfg.name ? `<span>Bénéficiaire</span><b>${esc(cfg.name)}</b>` : ""}</div>
        </div>
        <ol class="om-steps small"><li>Ouvre l'appli Orange Money (ou #144#) et scanne ce QR code. Si le scan est refusé, envoie au numéro indiqué.</li><li>Paie exactement <b>${esc(fcfa(v))}</b>.</li><li>Recopie ci-dessous l'identifiant de transaction reçu par SMS.</li></ol>
        <label class="small">Identifiant de transaction (SMS) <input id="om-txn" autocomplete="off" maxlength="40" placeholder="Ex. : MP251218.1234.A56789"></label>
        <label class="small">Ton numéro Orange Money <input id="om-ph" inputmode="tel" maxlength="20" placeholder="Ex. : +223 70 00 00 00"></label>
        <p class="dn small" id="om-err"></p>
        <div class="cta"><button class="btn primary" id="om-send">J'ai payé, envoyer</button><button class="btn ghost" data-close>Annuler</button></div>`);
      const q = s => md.el.querySelector(s);
      q("#om-send").onclick = async () => {
        const txn = q("#om-txn").value.trim(), ph = q("#om-ph").value.trim();
        if (!/^[A-Za-z0-9.\-]{6,40}$/.test(txn)) { q("#om-err").textContent = "Recopie l'identifiant de transaction tel qu'il est dans le SMS (6 à 40 caractères)."; return; }
        if (!/^\+?[0-9 ]{8,20}$/.test(ph)) { q("#om-err").textContent = "Indique le numéro Orange Money qui a payé."; return; }
        q("#om-send").disabled = true; btn.disabled = true;
        try {
          const { error } = await A.sb().rpc("request_om_payment", { p_plan: p.id, p_txn: txn, p_phone: ph });
          if (error) throw new Error(error.message);
          md.close();
          M.toast("Paiement déclaré : ton Pro s'active dès sa vérification");
          M.omAskNotify(); setTimeout(M.omWatch, 800);
          drawMine();
        } catch (e) { q("#om-err").textContent = e.message; q("#om-send").disabled = false; }
        btn.disabled = false;
      };
      q("#om-txn").focus();
    }
    // Mes paiements Orange Money (lecture de mes propres lignes, protégée par la base)
    async function drawMine() {
      const box = $("#om-mine", el);
      if (!on || !A.session()) { box.innerHTML = ""; return; }
      try {
        const { data } = await A.sb().from("payments").select("plan_id,amount,status,provider_ref,created_at,paid_at").eq("provider", "orange_money").order("created_at", { ascending: false }).limit(10);
        if (!data || !data.length) { box.innerHTML = ""; return; }
        const ST = { pending: ["En vérification", "warn"], paid: ["Validé", "up"], failed: ["Refusé", "dn"] };
        box.innerHTML = `<div class="glass pad om-mine"><h4>${M.icon("phone")} Mes paiements Orange Money</h4>
          ${data.map(r => `<div class="om-row"><span class="mono">${new Date(r.created_at).toLocaleDateString(M.loc())}</span><span>${esc((passes.find(x => x.id === r.plan_id) || {}).name || r.plan_id)}</span>
            <span class="mono">${esc(fcfa(r.amount))}</span><span class="mono small">${esc(r.provider_ref || "")}</span><b class="${(ST[r.status] || ["", ""])[1]}">${esc((ST[r.status] || [r.status])[0])}</b></div>`).join("")}
          <p class="small muted">Un paiement refusé n'a pas pu être retrouvé : écris-nous avec le SMS de confirmation.</p></div>`;
      } catch (e) { box.innerHTML = ""; }
    }

    if (ret === "annule") clearPay();
    if (ret === "ok" || ret === "retour") M.payCheck(true);
    // Paiement automatique : proposé de lui-même dès que ses clés sont sur le serveur
    if (on) autoMethods().then(m => {
      if (leaving || !m.length) return;
      pays = [m[0]]; drawPasses();
      const how = $("#sub-how", el);
      if (how) how.innerHTML = `<li>Choisis ta durée, puis « Payer ».</li><li>Paie sur la page sécurisée du prestataire, avec Orange Money, Moov, Wave ou ta carte.</li><li>Reviens dans l'app : ton Pro est déjà actif.</li>`;
    });
    drawRegion();
    drawPasses();
    drawMe().catch(() => { /* hors ligne */ });
    if (on) A.client().then(drawMine).catch(() => { /* hors ligne */ });
    if (on) A.plans().then(d => {
      const pro = (d || []).filter(p => p.buyable !== false && (p.perks || []).includes("pro") && OFFERS.includes(p.period_days)).sort((a, b) => a.period_days - b.period_days);
      if (pro.length) {
        passes = pro;
        if (!passes.some(p => p.id === pick)) pick = (passes.find(p => p.period_days === 30) || passes[0]).id;
        const m = passes.find(p => p.period_days === 30);
        if (m && m.prices.XOF) $("#pro-from", el).textContent = fcfa(m.prices.XOF);
        drawPasses();
      }
    }).catch(e => console.warn("Offres :", e.message));
    const onRegion = () => { drawRegion(); drawPasses(); };
    document.addEventListener("meche:region", onRegion);
    return () => { leaving = true; document.removeEventListener("meche:region", onRegion); };
  };

  // ---------- Paiement automatique (PayDunya, CinetPay) ----------
  // Le prestataire prévient le serveur, qui active le Pro. L'app demande l'état de SON paiement au retour du client,
  // au redémarrage et au retour au premier plan (application Android : le paiement se fait dans le navigateur).
  const PAY_KEY = "pay-wait";
  const clearPay = () => { try { localStorage.removeItem(PAY_KEY); } catch (e) { /* stockage bloqué */ } };
  async function autoMethods() {
    try {
      const r = await fetch(M.CONFIG.supabaseUrl.replace(/\/$/, "") + "/functions/v1/payment-webhook?provider=methodes");
      const d = await r.json();
      return (d.methods || []).filter(k => k === "paydunya" || k === "cinetpay");
    } catch (e) { return []; }
  }
  let payRun = 0;
  M.payCheck = async function (insist) {
    let w = null; try { w = JSON.parse(localStorage.getItem(PAY_KEY) || "null"); } catch (e) { w = null; }
    if (!w || !w.id) return;
    if (Date.now() - w.at > 864e5) return clearPay();
    const A = M.Account, my = ++payRun;
    if (!A || !A.enabled()) return;
    // Au retour du paiement : toutes les 3 s pendant 2 minutes. Sinon une seule vérification.
    for (let i = 0; i < (insist ? 40 : 1) && my === payRun; i++) {
      try {
        await A.client();
        if (!A.session()) return;
        const { data } = await A.sb().functions.invoke("payment-webhook?provider=etat", { body: { payment_id: w.id } });
        if (my !== payRun) return;
        if (data && data.status === "paid") {
          clearPay();
          if (M.Access) await M.Access.refresh();
          M.toast("Paiement reçu : ton accès Pro est actif !", "win");
          notify("QUANTORA : paiement reçu", "Ton accès Pro est actif. Bon apprentissage !");
          M.go("#/abonnement/actif");
          return;
        }
        if (data && (data.status === "failed" || data.status === "canceled")) {
          clearPay(); M.toast("Le paiement n'a pas abouti : rien n'est activé.", "err"); M.go("#/abonnement/annule"); return;
        }
      } catch (e) { /* réseau instable : on réessaie */ }
      if (insist) await new Promise(r => setTimeout(r, 3000));
    }
  };
  document.addEventListener("DOMContentLoaded", () => setTimeout(() => { if (!/^#\/abonnement\/(ok|retour)/.test(location.hash)) M.payCheck(); }, 2500));
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") M.payCheck(/^#\/abonnement/.test(location.hash)); });

  // ---------- Suivi des paiements Orange Money ----------
  // Vérifie l'état de mes demandes au démarrage, au retour sur l'app et toutes les 2 minutes tant qu'une demande attend :
  // un paiement validé ou refusé est signalé (message dans l'app, et notification du téléphone si elle est autorisée).
  const OM_SEEN = "om-status";
  async function myOm() {
    const A = M.Account;
    if (!A || !A.enabled || !A.enabled() || !A.session()) return null;
    const { data, error } = await A.sb().from("payments").select("id,plan_id,amount,status,provider_ref,created_at,paid_at").eq("provider", "orange_money").order("created_at", { ascending: false }).limit(10);
    return error ? null : (data || []);
  }
  let omTimer = null;
  M.omWatch = async function () {
    let rows = null;
    try { await M.Account.client(); rows = await myOm(); } catch (e) { rows = null; }
    if (!rows) return;
    let seen = {}; try { seen = JSON.parse(localStorage.getItem(OM_SEEN) || "{}"); } catch (e) { seen = {}; }
    let paid = false;
    rows.forEach(r => {
      const was = seen[r.id];
      if (was === "pending" && r.status === "paid") {
        M.toast("Paiement Orange Money validé : ton accès Pro est actif.");
        notify("QUANTORA : paiement validé", "Ton accès Pro est actif. Bon apprentissage !");
        paid = true;
      } else if (was === "pending" && r.status === "failed") {
        M.toast("Paiement Orange Money refusé : écris-nous avec le SMS de confirmation.", "err");
        notify("QUANTORA : paiement non retrouvé", "Ouvre l'app pour voir le détail.");
      }
      seen[r.id] = r.status;
    });
    if (paid && M.Access) M.Access.refresh().then(() => { if (/^#\/abonnement/.test(location.hash)) M.go("#/abonnement"); });   // déverrouille tout de suite
    try { localStorage.setItem(OM_SEEN, JSON.stringify(seen)); } catch (e) { /* stockage bloqué */ }
    clearTimeout(omTimer);
    if (rows.some(r => r.status === "pending")) omTimer = setTimeout(M.omWatch, 120000);
    M.omPending = rows.filter(r => r.status === "pending").length;
    const b = document.querySelector('.nav a[data-nav="profile"]'); if (b) b.classList.toggle("dot", M.omPending > 0);
  };
  function notify(title, body) {
    try { if ("Notification" in window && Notification.permission === "granted") new Notification(title, { body, icon: "icons/icon-192.png" }); } catch (e) { /* non pris en charge */ }
  }
  M.omAskNotify = () => { try { if ("Notification" in window && Notification.permission === "default") Notification.requestPermission(); } catch (e) { /* non pris en charge */ } };
  // Carte « Mes paiements » du profil
  M.omStatusCard = async function (box) {
    if (!box) return;
    let rows = null; try { await M.Account.client(); rows = await myOm(); } catch (e) { rows = null; }
    if (!rows || !rows.length) { box.innerHTML = ""; return; }
    const ST = { pending: ["En vérification", "warn"], paid: ["Validé", "up"], failed: ["Refusé", "dn"] };
    box.innerHTML = `<div class="glass pad om-mine"><h4>${M.icon("phone")} Mes paiements Orange Money</h4>
      ${rows.slice(0, 5).map(r => `<div class="om-row"><span class="mono">${new Date(r.created_at).toLocaleDateString(M.loc())}</span><span>${esc(r.plan_id)}</span>
        <span class="mono">${esc(fcfa(r.amount))}</span><span class="mono small">${esc(r.provider_ref || "")}</span><b class="${(ST[r.status] || ["", ""])[1]}">${esc((ST[r.status] || [r.status])[0])}</b></div>`).join("")}
      ${rows.some(r => r.status === "pending") ? `<p class="small muted">« En vérification » : l'administrateur compare ta transaction avec son relevé Orange Money, en général dans la journée. Tu seras prévenu ici dès la validation.</p>` : ""}</div>`;
  };
  document.addEventListener("DOMContentLoaded", () => setTimeout(M.omWatch, 2500));
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") M.omWatch(); });

  // Compatibilité : ancienne aide « fonction réservée aux abonnés »
  M.premium = async function (perk) {
    if (!M.Access || M.Access.pro()) return true;
    return M.Access.gate(perk);
  };
})();
