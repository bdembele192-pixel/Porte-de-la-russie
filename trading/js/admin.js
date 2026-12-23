/* QUANTORA · Espace administrateur (#/admin).
   Visible seulement pour les comptes listés dans public.admins (Supabase). Toutes les données passent par les
   fonctions admin_* du serveur, qui refusent tout compte non admin : cacher le menu n'est qu'un confort,
   la vraie protection est côté serveur. Aucune donnée d'admin n'est gardée dans le navigateur. */
(function () {
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const A = () => M.Account;
  const sb = () => A() && A().sb && A().sb();
  const fmtDate = d => d ? new Date(d).toLocaleString(M.loc(), { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—";
  const fmtNum = n => Number(n || 0).toLocaleString("fr-FR");
  const PLAN_NAMES = { gratuit: "Gratuit", "pro-essai": "Essai Pro", "pro-1j": "Pro 1 jour", "pro-7j": "Pro 7 jours", "pro-1m": "Pro 1 mois", "pro-3m": "Pro 3 mois", "pro-6m": "Pro 6 mois" };
  const PROJECT = "eqrdgqczhjexcfnzkeae";
  let admin = null;   // null = pas encore vérifié

  async function check() {
    const c = sb();
    if (!c || !A().session()) { admin = false; return false; }
    try {
      const { data, error } = await c.rpc("is_admin");
      admin = !error && data === true;
    } catch (e) { admin = false; }
    return admin;
  }

  // Lien « Admin » dans le menu, ajouté seulement pour un admin connecté
  async function showNav() {
    const ok = await check();
    const nav = document.querySelector("nav.nav");
    let link = document.querySelector('nav.nav a[data-nav="admin"]');
    if (ok && nav && !link) {
      const set = nav.querySelector('a[data-nav="settings"]');
      link = document.createElement("a");
      link.href = "#/admin";
      link.dataset.nav = "admin";
      link.dataset.short = "Admin";
      link.innerHTML = `${M.icon("shield")}<span>Administration</span>`;
      (set ? set.parentNode : nav).insertBefore(link, set ? set.nextSibling : null);
    }
    if (!ok && link) link.remove();
  }

  async function rpc(name, args) {
    const { data, error } = await sb().rpc(name, args || {});
    if (error) throw new Error(error.message || "Erreur serveur");
    return data;
  }

  function card(label, value, sub) {
    return `<div class="glass pad adm-card"><p class="muted small">${esc(label)}</p><b class="adm-big">${value}</b>${sub ? `<p class="muted small">${sub}</p>` : ""}</div>`;
  }

  async function loadStats(box) {
    box.innerHTML = `<p class="muted">Chargement…</p>`;
    try {
      const s = await rpc("admin_stats");
      const paid = Object.entries(s.paid_30d || {}).map(([c, v]) => `${fmtNum(v)} ${esc(c === "XOF" ? "FCFA" : c)}`).join(" · ") || "0";
      const plans = Object.entries(s.pro_by_plan || {}).map(([p, n]) => `${esc(PLAN_NAMES[p] || p)} : ${fmtNum(n)}`).join(" · ");
      const countries = Object.entries(s.by_country || {}).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([c, n]) => `${esc(c)} ${fmtNum(n)}`).join(" · ");
      box.innerHTML = `<div class="adm-cards">
        ${card("Comptes", fmtNum(s.users), `${fmtNum(s.new_7d)} nouveaux en 7 jours`)}
        ${card("Actifs (7 jours)", fmtNum(s.active_7d), "connectés au moins une fois")}
        ${card("Pro en cours", fmtNum(s.pro_active), plans)}
        ${card("Encaissé (30 jours)", paid, `${fmtNum(s.payments_30d)} paiements réels`)}
        ${card("Paiements en attente", fmtNum(s.pending), "créés ces 2 derniers jours")}
        ${card("Pays des comptes", countries || "—", "selon la région choisie")}
      </div>`;
    } catch (e) { box.innerHTML = `<p class="dn">${esc(e.message)}</p>`; }
  }

  async function loadUsers(box, q) {
    box.innerHTML = `<p class="muted">Chargement…</p>`;
    try {
      const rows = await rpc("admin_users", { q: q || "", lim: 200 });
      if (!rows.length) { box.innerHTML = `<p class="muted">Aucun compte trouvé.</p>`; return; }
      const now = Date.now();
      box.innerHTML = `<table class="tbl adm-tbl"><tr><th>E-mail</th><th>Pseudo</th><th>Pays</th><th>Inscrit</th><th>Dernière connexion</th><th>Offre</th><th>Fin</th><th>Actions</th></tr>
        ${rows.map(r => {
          const pro = r.status === "active" && r.period_end && new Date(r.period_end).getTime() > now && r.plan_id !== "gratuit";
          return `<tr><td>${esc(r.email)}</td><td>${esc(r.display_name || "—")}</td><td>${esc(r.country || "—")}</td>
            <td class="mono">${fmtDate(r.created_at)}</td><td class="mono">${fmtDate(r.last_sign_in_at)}</td>
            <td>${r.blocked ? `<b class="dn" title="${esc(r.block_reason || "")}">Bloqué</b> ` : ""}${pro ? `<b class="up">${esc(PLAN_NAMES[r.plan_id] || r.plan_id)}</b>${r.provider === "admin" ? " <span class=\"muted small\">(offert)</span>" : ""}` : `<span class="muted">${r.status === "canceled" ? "Retiré" : "Gratuit"}</span>`}</td>
            <td class="mono">${pro ? fmtDate(r.period_end) : "—"}</td>
            <td><button class="btn ghost sm" data-give="${esc(r.email)}">Donner du Pro</button>${pro ? ` <button class="btn ghost sm" data-revoke="${esc(r.email)}">Retirer</button>` : ""}
              <button class="btn ghost sm" data-block="${esc(r.email)}" data-on="${r.blocked ? "" : "1"}">${r.blocked ? "Débloquer" : "Bloquer"}</button></td></tr>`;
        }).join("")}</table>`;
    } catch (e) { box.innerHTML = `<p class="dn">${esc(e.message)}</p>`; }
  }

  async function loadPayments(box) {
    box.innerHTML = `<p class="muted">Chargement…</p>`;
    try {
      const rows = await rpc("admin_payments", { lim: 100 });
      box.innerHTML = rows.length ? `<table class="tbl adm-tbl"><tr><th>Date</th><th>E-mail</th><th>Offre</th><th>Moyen</th><th>Montant</th><th>Statut</th><th>Payé le</th><th>Référence</th></tr>
        ${rows.map(r => `<tr><td class="mono">${fmtDate(r.created_at)}</td><td>${esc(r.email || "—")}</td><td>${esc(PLAN_NAMES[r.plan_id] || r.plan_id)}</td>
          <td>${esc(r.provider === "test" ? "Test" : r.provider === "orange_money" ? "Orange Money" : r.provider)}</td><td class="mono">${fmtNum(r.amount)} ${esc(r.currency === "XOF" ? "FCFA" : r.currency)}</td>
          <td>${r.status === "paid" ? `<b class="up">Payé</b>` : r.status === "pending" ? "En attente" : `<span class="dn">${esc(r.status === "failed" ? "Échoué" : "Annulé")}</span>`}</td>
          <td class="mono">${fmtDate(r.paid_at)}</td><td class="mono small">${esc(r.provider_ref || "—")}</td></tr>`).join("")}</table>`
        : `<p class="muted">Aucun paiement pour l'instant.</p>`;
    } catch (e) { box.innerHTML = `<p class="dn">${esc(e.message)}</p>`; }
  }

  async function loadJournal(box) {
    try {
      const rows = await rpc("admin_journal", { lim: 50 });
      const ACT = { set_pro: "Pro donné", revoke_pro: "Pro retiré", om_approve: "Orange Money accepté", om_reject: "Orange Money refusé", set_om: "Réglages Orange Money", block: "Compte bloqué", unblock: "Compte débloqué", set_app: "Gestion de l'app" };
      box.innerHTML = rows.length ? `<table class="tbl adm-tbl"><tr><th>Date</th><th>Admin</th><th>Action</th><th>Compte</th><th>Détail</th></tr>
        ${rows.map(r => `<tr><td class="mono">${fmtDate(r.at)}</td><td>${esc(r.admin_email || "—")}</td><td>${esc(ACT[r.action] || r.action)}</td><td>${esc(r.target || "")}</td>
          <td class="small">${r.details && r.details.days ? `${esc(r.details.days)} jours, ${esc(PLAN_NAMES[r.details.plan] || r.details.plan)}, jusqu'au ${fmtDate(r.details.until)}` : esc(r.action === "set_app" ? [r.details.maintenance ? "maintenance" : "en ligne", r.details.signups ? "inscriptions ouvertes" : "inscriptions fermées", r.details.notice].filter(Boolean).join(" · ") : (r.details && r.details.reason) || "")}</td></tr>`).join("")}</table>`
        : `<p class="muted">Aucune action pour l'instant.</p>`;
    } catch (e) { box.innerHTML = `<p class="dn">${esc(e.message)}</p>`; }
  }

  function giveDialog(email, done) {
    const m = M.modal(`<h3>Donner du Pro</h3><p class="muted small">${esc(email)}</p>
      <label class="small">Durée (jours) <input id="adm-days" type="number" min="1" max="366" value="30" inputmode="numeric"></label>
      <p class="muted small">Si le compte a déjà du Pro, la durée s'ajoute à sa date de fin. L'action est enregistrée dans le journal.</p>
      <p class="dn small" id="adm-err"></p>
      <div class="cta"><button class="btn primary" id="adm-ok">Donner</button><button class="btn ghost" data-close>Annuler</button></div>`);
    const q = sel => m.el.querySelector(sel);
    q("#adm-ok").onclick = async () => {
      const days = Math.round(+q("#adm-days").value);
      if (!(days >= 1 && days <= 366)) { q("#adm-err").textContent = "Entre 1 et 366 jours."; return; }
      try {
        const until = await rpc("admin_set_pro", { target_email: email, days, plan: days <= 1 ? "pro-1j" : days <= 7 ? "pro-7j" : days <= 31 ? "pro-1m" : days <= 92 ? "pro-3m" : "pro-6m" });
        m.close();
        M.toast(`Pro donné jusqu'au ${fmtDate(until)}`);
        done();
      } catch (e) { q("#adm-err").textContent = e.message; }
    };
    q("#adm-days").focus();
  }

  function blockDialog(email, on, done) {
    const m = M.modal(`<h3>${on ? "Bloquer ce compte ?" : "Débloquer ce compte ?"}</h3><p class="muted small">${esc(email)}</p>
      <p>${on ? "La personne est déconnectée, ne peut plus se connecter, payer ni apparaître au classement. Ses données et la durée de son Pro sont gardées : tu peux la débloquer à tout moment." : "La personne pourra se reconnecter et retrouvera sa progression."}</p>
      ${on ? `<label class="small">Raison (visible par toi seul) <input id="adm-why" maxlength="200" placeholder="Fraude, insultes, faux paiement…"></label>` : ""}
      <p class="dn small" id="adm-err"></p>
      <div class="cta"><button class="btn primary" id="adm-ok">${on ? "Bloquer" : "Débloquer"}</button><button class="btn ghost" data-close>Annuler</button></div>`);
    const q = s => m.el.querySelector(s);
    q("#adm-ok").onclick = async () => {
      q("#adm-ok").disabled = true;
      try { await rpc("admin_block", { target_email: email, p_block: on, p_reason: on ? q("#adm-why").value.trim() : "" }); m.close(); M.toast(on ? "Compte bloqué" : "Compte débloqué"); done(); }
      catch (e) { q("#adm-err").textContent = e.message; q("#adm-ok").disabled = false; }
    };
  }

  // Annonce, maintenance, inscriptions
  async function appSettings(box) {
    let v = { notice: "", maintenance: false, signups: true };
    try { v = Object.assign(v, await rpc("get_app_status")); } catch (e) { box.innerHTML = `<p class="dn">${esc(e.message)}</p>`; return; }
    box.innerHTML = `<label class="adm-lab">Annonce affichée à tout le monde (vide = aucune)
        <textarea id="ap-n" maxlength="280" rows="2" placeholder="Exemple : nouveau cours disponible sur l'or">${esc(v.notice)}</textarea></label>
      <label class="adm-sw"><input type="checkbox" id="ap-s" ${v.signups ? "checked" : ""}> <span><b>Inscriptions ouvertes</b><small>Décoche pour refuser tout nouveau compte. Les comptes existants continuent.</small></span></label>
      <label class="adm-sw"><input type="checkbox" id="ap-m" ${v.maintenance ? "checked" : ""}> <span><b>Mode maintenance</b><small>Tout le monde voit « QUANTORA revient bientôt », sauf toi.</small></span></label>
      <p class="dn small" id="ap-e"></p><button class="btn primary sm" id="ap-ok">Enregistrer</button>`;
    const q = s => box.querySelector(s);
    q("#ap-ok").onclick = async () => {
      q("#ap-ok").disabled = true; q("#ap-e").textContent = "";
      try { await rpc("admin_set_app", { p_notice: q("#ap-n").value, p_maintenance: q("#ap-m").checked, p_signups: q("#ap-s").checked }); M.toast("Enregistré, visible par tous sous 10 minutes"); if (M.Status) M.Status.check(true); }
      catch (e) { q("#ap-e").textContent = e.message; }
      q("#ap-ok").disabled = false;
    };
  }

  M.views.admin = function (el) {
    el.innerHTML = `<div class="page-head"><div><p class="eyebrow">${M.icon("shield")} <span>Administration</span></p>
      <h1>Tableau de bord</h1><p class="lede">Comptes, abonnements et paiements de QUANTORA. Réservé aux administrateurs : le serveur refuse ces données à tout autre compte.</p></div></div>
      <div id="adm-body"><p class="muted">Vérification de ton accès…</p></div>`;
    const body = el.querySelector("#adm-body");
    (async () => {
      if (!(A() && A().enabled())) { body.innerHTML = `<div class="glass pad"><p>Les comptes ne sont pas activés sur cette version de l'app.</p></div>`; return; }
      if (!A().session()) { body.innerHTML = `<div class="glass pad"><p>Connecte-toi avec ton compte administrateur.</p><a class="btn primary" href="#/account">Se connecter</a></div>`; return; }
      if (!(await check())) { body.innerHTML = `<div class="glass pad"><p>Ce compte n'a pas accès à l'administration.</p></div>`; return; }
      body.innerHTML = `
        <div id="adm-stats"></div>
        <div class="adm-charts" id="adm-charts"></div>
        <div class="glass pad adm-sec"><h3>${M.icon("settings")} Gestion de l'app</h3><div id="adm-app"></div>
          <details class="om-set"><summary>${M.icon("refresh")} Mettre l'app à jour</summary>
            <ol class="adm-test small">
              <li>Demande la modification à Claude dans la discussion : il change le code, le teste et le publie.</li>
              <li>La nouvelle version arrive en ligne en 2 minutes environ. Rien à réinstaller : chaque appareil la prend seul à l'ouverture suivante.</li>
              <li>Pour une grosse mise à jour, écris d'abord une annonce, puis active la maintenance le temps du changement.</li>
              <li>En cas de problème, demande à Claude de revenir à la version précédente : toutes les versions sont gardées.</li>
            </ol></details></div>
        <div class="glass pad adm-sec">
          <div class="adm-head"><h3>Comptes</h3><input id="adm-q" type="search" placeholder="Chercher un e-mail ou un pseudo" aria-label="Chercher un compte"><button class="btn ghost sm" id="adm-reload">${M.icon("refresh")} Actualiser</button></div>
          <div id="adm-users"></div></div>
        <div class="glass pad adm-sec adm-om">
          <div class="adm-head"><h3>${M.icon("phone")} Paiements Orange Money à valider</h3>
            <div class="seg" id="om-f"><button class="on" data-f="pending">En attente</button><button data-f="all">Tous</button></div></div>
          <p class="muted small">Vérifie dans ton appli Orange Money qu'un paiement de ce montant porte bien cet identifiant de transaction, puis accepte : le Pro s'active tout de suite pour la durée achetée.</p>
          <div id="om-list"></div>
          <details class="om-set"><summary>${M.icon("settings")} Mon QR code et mon numéro Orange Money</summary><div id="om-cfg"></div></details>
        </div>
        <div class="glass pad adm-sec"><h3>${M.icon("chart")} Audience (30 jours)</h3><p class="muted small">Compteur anonyme des pages ouvertes : ni cookie, ni identifiant, ni adresse IP. Les visiteurs qui refusent le suivi ne sont pas comptés.</p><div id="adm-aud"></div></div>
        <div class="glass pad adm-sec"><h3>${M.icon("users")} Test avec 5 vrais utilisateurs</h3>
          <ol class="adm-test small">
            <li>Choisis 5 personnes du public visé (étudiants, jeunes actifs, débutants en bourse) qui ne connaissent pas l'app.</li>
            <li>Donne-leur une tâche à la fois, sans aide : « Crée ton profil et choisis ton objectif », « Passe un trade avec un stop-loss », « Trouve le cours sur les obligations », « Réussis une mission du Bond Desk », « Paie un pass d'un jour » (sans payer pour de vrai).</li>
            <li>Demande-leur de penser à voix haute. Note sans intervenir : où ils hésitent, où ils se trompent, combien de temps chaque tâche prend.</li>
            <li>À la fin : « Qu'est-ce qui t'a le plus gêné ? » et « Tu la conseillerais à un ami, de 0 à 10 ? ».</li>
            <li>Corrige d'abord ce qui a bloqué au moins 2 personnes sur 5, avant d'ajouter des fonctions.</li>
          </ol></div>
        <div class="glass pad adm-sec"><h3>Derniers paiements</h3><div id="adm-pay"></div></div>
        <div class="glass pad adm-sec"><h3>Journal des actions</h3><p class="muted small">Chaque Pro donné ou retiré depuis cette page, avec l'admin qui l'a fait.</p><div id="adm-log"></div></div>
        <div class="glass pad adm-sec"><h3>Raccourcis</h3><div class="adm-links">
          <a class="btn ghost sm" target="_blank" rel="noopener" href="https://supabase.com/dashboard/project/${PROJECT}/auth/users">Supabase · utilisateurs</a>
          <a class="btn ghost sm" target="_blank" rel="noopener" href="https://supabase.com/dashboard/project/${PROJECT}/editor">Supabase · tables</a>
          <a class="btn ghost sm" target="_blank" rel="noopener" href="https://github.com/bdembele192-pixel/Porte-de-la-russie/actions">GitHub · robots</a>
          <a class="btn ghost sm" target="_blank" rel="noopener" href="https://github.com/bdembele192-pixel/Porte-de-la-russie/pulls">GitHub · modifications</a>
          <a class="btn ghost sm" target="_blank" rel="noopener" href="https://dash.cloudflare.com">Cloudflare</a></div></div>`;
      let omF = "pending";
      const refresh = () => { loadAudience(body.querySelector("#adm-aud")); loadOM(body.querySelector("#om-list"), omF); loadStats(body.querySelector("#adm-stats")); loadCharts(body.querySelector("#adm-charts")); loadUsers(body.querySelector("#adm-users"), body.querySelector("#adm-q").value.trim()); loadPayments(body.querySelector("#adm-pay")); loadJournal(body.querySelector("#adm-log")); };
      let t;
      body.querySelector("#adm-q").addEventListener("input", e => { clearTimeout(t); t = setTimeout(() => loadUsers(body.querySelector("#adm-users"), e.target.value.trim()), 350); });
      body.querySelector("#adm-reload").onclick = refresh;
      body.querySelectorAll("#om-f button").forEach(b => b.onclick = () => { omF = b.dataset.f; body.querySelectorAll("#om-f button").forEach(x => x.classList.toggle("on", x === b)); loadOM(body.querySelector("#om-list"), omF); });
      body.querySelector("#om-list").addEventListener("click", async e => {
        const b = e.target.closest("[data-om]"); if (!b) return;
        const ok = b.dataset.act === "ok";
        if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = ok ? "Confirmer l'acceptation" : "Confirmer le refus"; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = ok ? "Accepter" : "Refuser"; } }, 4000); return; }
        b.disabled = true;
        try { const until = await rpc("admin_decide_om", { p_id: b.dataset.om, p_approve: ok }); M.toast(ok ? `Pro activé jusqu'au ${fmtDate(until)}` : "Demande refusée"); refresh(); }
        catch (err) { M.toast(err.message); b.disabled = false; }
      });
      omSettings(body.querySelector("#om-cfg"));
      appSettings(body.querySelector("#adm-app"));
      body.querySelector("#adm-users").addEventListener("click", async e => {
        const g = e.target.closest("[data-give]"), r = e.target.closest("[data-revoke]"), bl = e.target.closest("[data-block]");
        if (bl) blockDialog(bl.dataset.block, !!bl.dataset.on, refresh);
        if (g) giveDialog(g.dataset.give, refresh);
        if (r && confirmRevoke(r.dataset.revoke)) {
          try { await rpc("admin_revoke_pro", { target_email: r.dataset.revoke }); M.toast("Pro retiré"); refresh(); }
          catch (err) { M.toast(err.message); }
        }
      });
      refresh();
    })();
  };

  // Orange Money : demandes déclarées par les clients
  async function loadOM(box, f) {
    if (!box) return;
    try {
      const rows = await rpc("admin_om_requests", { p_status: f, lim: 100 });
      const ST = { pending: ["En attente", "warn"], paid: ["Accepté", "up"], failed: ["Refusé", "dn"] };
      box.innerHTML = rows.length ? `<table class="tbl adm-tbl om-tbl"><tr><th>Date</th><th>Compte</th><th>Offre</th><th>Montant</th><th>Transaction</th><th>N° Orange Money</th><th>État</th><th></th></tr>
        ${rows.map(r => `<tr><td class="mono">${fmtDate(r.created_at)}</td><td>${esc(r.email)}</td><td>${esc(PLAN_NAMES[r.plan_id] || r.plan_id)}</td>
          <td class="mono">${fmtNum(r.amount)} FCFA</td><td class="mono"><b>${esc(r.txn)}</b></td><td class="mono">${esc(r.phone || "")}</td>
          <td><span class="${(ST[r.status] || ["", ""])[1]}">${esc((ST[r.status] || [r.status])[0])}</span></td>
          <td class="adm-act">${r.status === "pending" ? `<button class="btn primary sm" data-om="${esc(r.id)}" data-act="ok">Accepter</button><button class="btn ghost sm" data-om="${esc(r.id)}" data-act="no">Refuser</button>` : ""}</td></tr>`).join("")}</table>`
        : `<p class="muted">${f === "pending" ? "Aucune demande en attente." : "Aucun paiement Orange Money pour l'instant."}</p>`;
    } catch (e) { box.innerHTML = `<p class="dn">${esc(e.message)}</p>`; }
  }

  // Réglages : numéro, nom et image du QR code affichés aux clients
  async function omSettings(box) {
    if (!box) return;
    let cfg = {};
    try { cfg = await rpc("get_om", {}) || {}; } catch (e) { /* pas encore réglé */ }
    let qr = "";
    box.innerHTML = `<div class="om-form">
      <label>Numéro Orange Money <input id="om-num" inputmode="tel" maxlength="20" value="${esc(cfg.number || "")}" placeholder="+223 …"></label>
      <label>Nom du bénéficiaire <input id="om-name" maxlength="60" value="${esc(cfg.name || "")}" placeholder="Ton nom tel qu'il apparaît au client"></label>
      <label>Image du QR code <input id="om-qr" type="file" accept="image/png,image/jpeg,image/webp"></label>
      <div class="om-prev">${M.omQrOk(cfg.qr) ? `<img src="${esc(cfg.qr)}" alt="QR code actuel">` : `<span class="muted small">Aucun QR enregistré.</span>`}</div>
      <p class="dn small" id="om-err"></p>
      <button class="btn primary sm" id="om-save">Enregistrer</button></div>`;
    const q = s => box.querySelector(s);
    q("#om-qr").onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      if (f.size > 5e6) { q("#om-err").textContent = "Image trop lourde (5 Mo au plus)."; return; }
      // Réduit l'image (600 px au plus) pour qu'elle reste légère et lisible
      const img = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = URL.createObjectURL(f); });
      const k = Math.min(1, 600 / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingEnabled = k < 1; x.drawImage(img, 0, 0, c.width, c.height);
      qr = c.toDataURL("image/png");
      if (qr.length > 590000) qr = c.toDataURL("image/jpeg", 0.9);
      q(".om-prev").innerHTML = `<img src="${qr}" alt="Nouveau QR code">`;
      q("#om-err").textContent = "";
    };
    q("#om-save").onclick = async () => {
      q("#om-save").disabled = true;
      try { await rpc("admin_set_om", { p_number: q("#om-num").value.trim(), p_name: q("#om-name").value.trim(), p_qr: qr || null }); M.toast("Réglages Orange Money enregistrés"); q("#om-err").textContent = ""; }
      catch (e) { q("#om-err").textContent = e.message; }
      q("#om-save").disabled = false;
    };
  }

  // Tendances des 30 derniers jours (inscriptions, actifs, revenus, paiements)
  async function loadCharts(box) {
    if (!box) return;
    box.innerHTML = `<div class="card3 glass"><p class="muted">Chargement des tendances…</p></div>`;
    try {
      const rows = await rpc("admin_series", { days: 30 });
      const lab = rows.map(r => new Date(r.day).toLocaleDateString(M.loc(), { day: "numeric", month: "short" }));
      const sum = k => rows.reduce((a, r) => a + (+r[k] || 0), 0);
      const card = (ic, t, k, color, fmt) => `<div class="card3 glass"><h3><span>${M.icon(ic)} ${t}</span><small>${fmt(sum(k))} sur 30 jours</small></h3>
        ${M.MiniChart.bars(rows.map(r => +r[k] || 0), { labels: lab, color, fmt })}</div>`;
      const n = v => Math.round(v).toLocaleString("fr-FR");
      box.innerHTML = card("users", "Inscriptions", "signups", "#7C3AED", n)
        + card("flame", "Utilisateurs actifs", "active", "#F97316", n)
        + card("coins", "Revenus (FCFA)", "paid", "#C8901A", v => n(v) + " FCFA")
        + card("wallet", "Paiements reçus", "payments", "#2563EB", n);
    } catch (e) { box.innerHTML = `<div class="card3 glass"><p class="muted">Tendances indisponibles : ${esc(e.message || "erreur")}</p></div>`; }
  }

  async function loadAudience(box) {
    if (!box) return;
    try {
      const a = await rpc("admin_audience", { days: 30 }) || {};
      const n = v => Math.round(+v || 0).toLocaleString("fr-FR");
      const LANG = { fr: "Français", en: "Anglais", ru: "Russe", zh: "Chinois" }, DEV = { mobile: "Téléphone", desktop: "Ordinateur" };
      const days = a.by_day || [];
      box.innerHTML = `<div class="adm-aud"><div><b class="mono">${n(a.total)}</b><small>pages ouvertes</small></div>
          ${Object.entries(a.by_device || {}).map(([k, v]) => `<div><b class="mono">${n(v)}</b><small>${esc(DEV[k] || k)}</small></div>`).join("")}
          ${Object.entries(a.by_lang || {}).map(([k, v]) => `<div><b class="mono">${n(v)}</b><small>${esc(LANG[k] || k)}</small></div>`).join("")}</div>
        ${days.length ? M.MiniChart.bars(days.map(d => +d.n || 0), { labels: days.map(d => new Date(d.day).toLocaleDateString(M.loc(), { day: "numeric", month: "short" })), color: "#C8901A", fmt: n }) : ""}
        <table class="adm-t small"><tr><th>Page</th><th class="n">Ouvertures</th></tr>${(a.by_route || []).map(r => `<tr><td>${esc(r.route)}</td><td class="n mono">${n(r.n)}</td></tr>`).join("")}</table>`;
    } catch (e) { box.innerHTML = `<p class="muted small">Audience indisponible pour l'instant (elle démarre après la mise en ligne).</p>`; }
  }

  // Confirmation dans la page (pas de fenêtre du navigateur) : deuxième clic dans les 4 secondes
  const pending = {};
  function confirmRevoke(email) {
    if (pending[email] && Date.now() - pending[email] < 4000) { delete pending[email]; return true; }
    pending[email] = Date.now();
    M.toast("Clique encore sur « Retirer » pour confirmer");
    return false;
  }

  M.Admin = { check, showNav };
  document.addEventListener("DOMContentLoaded", () => { setTimeout(showNav, 1500); });
  document.addEventListener("meche:auth", showNav);
})();
