/* Mèche · Espace administrateur (#/admin).
   Visible seulement pour les comptes listés dans public.admins (Supabase). Toutes les données passent par les
   fonctions admin_* du serveur, qui refusent tout compte non admin : cacher le menu n'est qu'un confort,
   la vraie protection est côté serveur. Aucune donnée d'admin n'est gardée dans le navigateur. */
(function () {
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const A = () => M.Account;
  const sb = () => A() && A().sb && A().sb();
  const fmtDate = d => d ? new Date(d).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—";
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
            <td>${pro ? `<b class="up">${esc(PLAN_NAMES[r.plan_id] || r.plan_id)}</b>${r.provider === "admin" ? " <span class=\"muted small\">(offert)</span>" : ""}` : `<span class="muted">${r.status === "canceled" ? "Retiré" : "Gratuit"}</span>`}</td>
            <td class="mono">${pro ? fmtDate(r.period_end) : "—"}</td>
            <td><button class="btn ghost sm" data-give="${esc(r.email)}">Donner du Pro</button>${pro ? ` <button class="btn ghost sm" data-revoke="${esc(r.email)}">Retirer</button>` : ""}</td></tr>`;
        }).join("")}</table>`;
    } catch (e) { box.innerHTML = `<p class="dn">${esc(e.message)}</p>`; }
  }

  async function loadPayments(box) {
    box.innerHTML = `<p class="muted">Chargement…</p>`;
    try {
      const rows = await rpc("admin_payments", { lim: 100 });
      box.innerHTML = rows.length ? `<table class="tbl adm-tbl"><tr><th>Date</th><th>E-mail</th><th>Offre</th><th>Moyen</th><th>Montant</th><th>Statut</th><th>Payé le</th><th>Référence</th></tr>
        ${rows.map(r => `<tr><td class="mono">${fmtDate(r.created_at)}</td><td>${esc(r.email || "—")}</td><td>${esc(PLAN_NAMES[r.plan_id] || r.plan_id)}</td>
          <td>${esc(r.provider === "test" ? "Test" : r.provider)}</td><td class="mono">${fmtNum(r.amount)} ${esc(r.currency === "XOF" ? "FCFA" : r.currency)}</td>
          <td>${r.status === "paid" ? `<b class="up">Payé</b>` : r.status === "pending" ? "En attente" : `<span class="dn">${esc(r.status === "failed" ? "Échoué" : "Annulé")}</span>`}</td>
          <td class="mono">${fmtDate(r.paid_at)}</td><td class="mono small">${esc(r.provider_ref || "—")}</td></tr>`).join("")}</table>`
        : `<p class="muted">Aucun paiement pour l'instant.</p>`;
    } catch (e) { box.innerHTML = `<p class="dn">${esc(e.message)}</p>`; }
  }

  async function loadJournal(box) {
    try {
      const rows = await rpc("admin_journal", { lim: 50 });
      const ACT = { set_pro: "Pro donné", revoke_pro: "Pro retiré" };
      box.innerHTML = rows.length ? `<table class="tbl adm-tbl"><tr><th>Date</th><th>Admin</th><th>Action</th><th>Compte</th><th>Détail</th></tr>
        ${rows.map(r => `<tr><td class="mono">${fmtDate(r.at)}</td><td>${esc(r.admin_email || "—")}</td><td>${esc(ACT[r.action] || r.action)}</td><td>${esc(r.target || "")}</td>
          <td class="small">${r.details && r.details.days ? `${esc(r.details.days)} jours, ${esc(PLAN_NAMES[r.details.plan] || r.details.plan)}, jusqu'au ${fmtDate(r.details.until)}` : ""}</td></tr>`).join("")}</table>`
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

  M.views.admin = function (el) {
    el.innerHTML = `<div class="page-head"><div><p class="eyebrow">${M.icon("shield")} <span>Administration</span></p>
      <h1>Tableau de bord</h1><p class="lede">Comptes, abonnements et paiements de Mèche. Réservé aux administrateurs : le serveur refuse ces données à tout autre compte.</p></div></div>
      <div id="adm-body"><p class="muted">Vérification de ton accès…</p></div>`;
    const body = el.querySelector("#adm-body");
    (async () => {
      if (!(A() && A().enabled())) { body.innerHTML = `<div class="glass pad"><p>Les comptes ne sont pas activés sur cette version de l'app.</p></div>`; return; }
      if (!A().session()) { body.innerHTML = `<div class="glass pad"><p>Connecte-toi avec ton compte administrateur.</p><a class="btn primary" href="#/account">Se connecter</a></div>`; return; }
      if (!(await check())) { body.innerHTML = `<div class="glass pad"><p>Ce compte n'a pas accès à l'administration.</p></div>`; return; }
      body.innerHTML = `
        <div id="adm-stats"></div>
        <div class="adm-charts" id="adm-charts"></div>
        <div class="glass pad adm-sec">
          <div class="adm-head"><h3>Comptes</h3><input id="adm-q" type="search" placeholder="Chercher un e-mail ou un pseudo" aria-label="Chercher un compte"><button class="btn ghost sm" id="adm-reload">${M.icon("refresh")} Actualiser</button></div>
          <div id="adm-users"></div></div>
        <div class="glass pad adm-sec"><h3>Derniers paiements</h3><div id="adm-pay"></div></div>
        <div class="glass pad adm-sec"><h3>Journal des actions</h3><p class="muted small">Chaque Pro donné ou retiré depuis cette page, avec l'admin qui l'a fait.</p><div id="adm-log"></div></div>
        <div class="glass pad adm-sec"><h3>Raccourcis</h3><div class="adm-links">
          <a class="btn ghost sm" target="_blank" rel="noopener" href="https://supabase.com/dashboard/project/${PROJECT}/auth/users">Supabase · utilisateurs</a>
          <a class="btn ghost sm" target="_blank" rel="noopener" href="https://supabase.com/dashboard/project/${PROJECT}/editor">Supabase · tables</a>
          <a class="btn ghost sm" target="_blank" rel="noopener" href="https://github.com/bdembele192-pixel/Porte-de-la-russie/actions">GitHub · robots</a>
          <a class="btn ghost sm" target="_blank" rel="noopener" href="https://github.com/bdembele192-pixel/Porte-de-la-russie/pulls">GitHub · modifications</a>
          <a class="btn ghost sm" target="_blank" rel="noopener" href="https://dash.cloudflare.com">Cloudflare</a></div></div>`;
      const refresh = () => { loadStats(body.querySelector("#adm-stats")); loadCharts(body.querySelector("#adm-charts")); loadUsers(body.querySelector("#adm-users"), body.querySelector("#adm-q").value.trim()); loadPayments(body.querySelector("#adm-pay")); loadJournal(body.querySelector("#adm-log")); };
      let t;
      body.querySelector("#adm-q").addEventListener("input", e => { clearTimeout(t); t = setTimeout(() => loadUsers(body.querySelector("#adm-users"), e.target.value.trim()), 350); });
      body.querySelector("#adm-reload").onclick = refresh;
      body.querySelector("#adm-users").addEventListener("click", async e => {
        const g = e.target.closest("[data-give]"), r = e.target.closest("[data-revoke]");
        if (g) giveDialog(g.dataset.give, refresh);
        if (r && confirmRevoke(r.dataset.revoke)) {
          try { await rpc("admin_revoke_pro", { target_email: r.dataset.revoke }); M.toast("Pro retiré"); refresh(); }
          catch (err) { M.toast(err.message); }
        }
      });
      refresh();
    })();
  };

  // Tendances des 30 derniers jours (inscriptions, actifs, revenus, paiements)
  async function loadCharts(box) {
    if (!box) return;
    box.innerHTML = `<div class="card3 glass"><p class="muted">Chargement des tendances…</p></div>`;
    try {
      const rows = await rpc("admin_series", { days: 30 });
      const lab = rows.map(r => new Date(r.day).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }));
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
