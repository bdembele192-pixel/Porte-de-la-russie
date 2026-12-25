/* QUANTORA · Espace administrateur (#/admin).
   Visible seulement pour les comptes listés dans public.admins (Supabase). Toutes les données passent par les
   fonctions admin_* du serveur, qui refusent tout compte non admin : cacher le menu n'est qu'un confort,
   la vraie protection est côté serveur. Aucune donnée d'admin n'est gardée dans le navigateur. */
(function () {
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const A = () => M.Account;
  const sb = () => A() && A().sb && A().sb();
  const fmtDate = d => d ? new Date(d).toLocaleString(M.loc(), { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" }) : "–";
  const fmtDay = d => d ? new Date(d).toLocaleDateString(M.loc(), { day: "numeric", month: "short" }) : "–";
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
        ${card("Comptes", fmtNum(s.users), `+${fmtNum(s.new_7d)} en 7 jours`)}
        ${card("Actifs (7 jours)", fmtNum(s.active_7d), "connectés au moins une fois")}
        ${card("Pro en cours", fmtNum(s.pro_active), plans)}
        ${card("Encaissé (30 jours)", paid, `${fmtNum(s.payments_30d)} paiement${s.payments_30d > 1 ? "s" : ""} reçu${s.payments_30d > 1 ? "s" : ""}`)}
        ${card("Paiements en attente", fmtNum(s.pending), "créés ces 2 derniers jours")}
        ${card("Pays des comptes", countries || "–", "selon la région choisie")}
      </div>`;
    } catch (e) { box.innerHTML = `<p class="dn">${esc(e.message)}</p>`; }
  }

  const isPro = r => r.status === "active" && r.period_end && new Date(r.period_end).getTime() > Date.now() && r.plan_id !== "gratuit";
  const daysLeft = d => Math.ceil((new Date(d).getTime() - Date.now()) / 864e5);
  const left = d => { const n = daysLeft(d); return n <= 1 ? "se termine aujourd'hui" : `encore ${n} jours`; };
  function state(r) {
    if (r.blocked) return `<span class="adm-tag dn">Bloqué</span>`;
    if (isPro(r)) return `<span class="adm-tag up">${esc(PLAN_NAMES[r.plan_id] || r.plan_id)}</span>`;
    return `<span class="adm-tag">${r.status === "canceled" ? "Pro retiré" : "Gratuit"}</span>`;
  }
  const FILTERS = {
    all: ["Tous", () => true], pro: ["Pro", r => isPro(r) && !r.blocked], free: ["Gratuit", r => !isPro(r) && !r.blocked],
    soon: ["Fin proche", r => isPro(r) && daysLeft(r.period_end) <= 3], fresh: ["Nouveaux", r => Date.now() - new Date(r.created_at) < 7 * 864e5],
    blocked: ["Bloqués", r => r.blocked]
  };
  let users = [], uFilter = "all";

  function drawUsers(box, bar) {
    bar.innerHTML = Object.entries(FILTERS).map(([k, [t, f]]) => `<button type="button" data-uf="${k}" aria-pressed="${k === uFilter}">${t} <i>${fmtNum(users.filter(f).length)}</i></button>`).join("");
    const rows = users.filter(FILTERS[uFilter][1]);
    box.innerHTML = rows.length ? rows.map(r => `<button type="button" class="adm-row" data-user="${esc(r.email)}">
        <span class="adm-av" aria-hidden="true">${esc((r.display_name || r.email || "?").trim().charAt(0).toUpperCase())}</span>
        <span class="adm-who"><b>${esc(r.display_name || r.email)}</b><small>${esc([r.display_name ? r.email : "", r.country].filter(Boolean).join(" · ") || "Pays non choisi")}</small></span>
        <span class="adm-st">${state(r)}<small>${isPro(r) ? left(r.period_end) : `inscrit le ${fmtDay(r.created_at)}`}</small></span>${M.icon("chevron")}</button>`).join("")
      : `<p class="muted">Aucun compte dans cette liste.</p>`;
  }

  async function loadUsers(box, bar, q) {
    try { users = await rpc("admin_users", { q: q || "", lim: 500 }) || []; drawUsers(box, bar); }
    catch (e) { box.innerHTML = `<p class="dn">${esc(e.message)}</p>`; }
  }

  // Fiche d'un compte : tout ce qu'il faut savoir et toutes les actions au même endroit
  async function sheet(email, done) {
    const m = M.modal(`<div class="adm-sheet"><p class="muted">Chargement…</p></div>`, { wide: true });
    const box = m.el.querySelector(".adm-sheet");
    let u;
    try { u = await rpc("admin_user", { target_email: email }); } catch (e) { box.innerHTML = `<p class="dn">${esc(e.message)}</p>`; return; }
    const pro = isPro(u), li = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
    box.innerHTML = `<h3>${esc(u.display_name || u.email)}</h3><p class="adm-mail">${u.display_name ? esc(u.email) : ""} ${state(u)}${u.admin ? ` <span class="adm-tag">Administrateur</span>` : ""}</p>
      ${u.blocked ? `<p class="adm-warn">${M.icon("lock")} <span>Bloqué${u.block_reason ? ` : ${esc(u.block_reason)}` : ""}</span></p>` : ""}
      <dl class="adm-dl">
        ${li("Pro", pro ? `jusqu'au ${fmtDate(u.period_end)}${u.provider === "admin" ? " (offert)" : ""}` : "non")}
        ${li("Total payé", `${fmtNum(u.paid)} FCFA`)}
        ${li("Pays", esc(u.country || "non choisi"))}
        ${li("Inscrit le", fmtDate(u.created_at))}
        ${li("Dernière connexion", fmtDate(u.last_sign_in_at))}
        ${li("Jours actifs sur 30", fmtNum(u.days_30))}
        ${li("Niveau", u.level != null ? `${fmtNum(u.level)} (${fmtNum(u.xp)} XP)` : "–")}
        ${li("E-mail confirmé", u.confirmed ? "oui" : "non")}
      </dl>
      <div class="cta adm-cta"><button class="btn primary" data-do="give">${pro ? "Prolonger le Pro" : "Donner du Pro"}</button>
        ${pro ? `<button class="btn ghost" data-do="revoke">Retirer le Pro</button>` : ""}
        ${u.admin ? "" : `<button class="btn ghost" data-do="block">${u.blocked ? "Débloquer" : "Bloquer"}</button>`}</div>
      <h4>Paiements</h4>${u.payments.length ? `<ul class="adm-ul">${u.payments.map(p => `<li><span>${esc(PLAN_NAMES[p.plan_id] || p.plan_id)}<small>${fmtDate(p.created_at)} · ${esc(way(p.provider))}</small></span><span class="mono">${money(p)}</span>${payState(p.status)}</li>`).join("")}</ul>` : `<p class="muted small">Aucun paiement.</p>`}
      ${u.log.length ? `<h4>Tes actions sur ce compte</h4><ul class="adm-ul">${u.log.map(l => `<li><span>${esc(ACT[l.action] || l.action)}<small>${fmtDate(l.at)}${detail(l) ? ` · ${detail(l)}` : ""}</small></span></li>`).join("")}</ul>` : ""}`;
    const after = () => { done(); };
    box.addEventListener("click", async e => {
      const b = e.target.closest("[data-do]"); if (!b) return;
      if (b.dataset.do === "give") { m.close(); giveDialog(email, after); }
      if (b.dataset.do === "block") { m.close(); blockDialog(email, !u.blocked, after); }
      if (b.dataset.do === "revoke" && sure(b, "Confirmer le retrait")) {
        b.disabled = true;
        try { await rpc("admin_revoke_pro", { target_email: email }); m.close(); M.toast("Pro retiré"); after(); }
        catch (err) { M.toast(err.message); b.disabled = false; }
      }
    });
  }

  // Deuxième clic dans les 4 secondes pour confirmer (pas de fenêtre du navigateur)
  function sure(b, text) {
    if (b.dataset.sure) return true;
    const old = b.textContent;
    b.dataset.sure = "1"; b.textContent = text;
    setTimeout(() => { if (b.isConnected && !b.disabled) { delete b.dataset.sure; b.textContent = old; } }, 4000);
    return false;
  }

  // Export pour Excel : séparateur « ; », accents gardés, formules neutralisées
  function csv(name, head, rows) {
    const c = v => { let t = String(v == null ? "" : v); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return `"${t.replace(/"/g, '""')}"`; };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + [head, ...rows].map(r => r.map(c).join(";")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
    a.download = `quantora-${name}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  const way = p => ({ test: "Test", orange_money: "Orange Money", paydunya: "PayDunya", admin: "Offert" }[p] || p);
  const money = p => `${fmtNum(p.amount)} ${esc(p.currency === "XOF" ? "FCFA" : p.currency)}`;
  const PAY = { paid: ["Payé", "up"], pending: ["En attente", "warn"], failed: ["Échoué", "dn"] };
  const payState = s => `<span class="adm-tag ${(PAY[s] || ["", "dn"])[1]}">${(PAY[s] || ["Annulé"])[0]}</span>`;
  const ACT = { set_pro: "Pro donné", revoke_pro: "Pro retiré", om_approve: "Orange Money accepté", om_reject: "Orange Money refusé", set_om: "Réglages Orange Money", block: "Compte bloqué", unblock: "Compte débloqué", set_app: "Réglages de l'app" };
  function detail(r) {
    const d = r.details || {};
    if (d.days) return `${fmtNum(d.days)} jours, jusqu'au ${fmtDate(d.until)}`;
    if (r.action === "set_app") return esc([d.maintenance ? "maintenance" : "en ligne", d.signups ? "inscriptions ouvertes" : "inscriptions fermées", d.notice].filter(Boolean).join(" · "));
    return esc(d.reason || "");
  }

  // Choses à faire aujourd'hui, la plus urgente en premier
  async function loadTodo(box, badge) {
    let t = {}, app = {};
    try { [t, app] = await Promise.all([rpc("admin_todo"), rpc("get_app_status")]); }
    catch (e) { box.innerHTML = `<p class="dn">${esc(e.message)}</p>`; return; }
    const it = [];
    if (app.maintenance) it.push(["alert", "L'app est en maintenance", "Personne ne peut l'utiliser, sauf toi.", "app", "Voir"]);
    if (t.om_pending) it.push(["phone", `${fmtNum(t.om_pending)} paiement${t.om_pending > 1 ? "s" : ""} Orange Money à valider`, `Le plus ancien attend depuis le ${fmtDate(t.om_oldest)}.`, "paiements", "Valider"]);
    if (app.signups === false) it.push(["lock", "Les inscriptions sont fermées", "Aucun nouveau compte ne peut être créé.", "app", "Voir"]);
    (t.expiring || []).slice(0, 5).forEach(e => it.push(["clock", esc(e.email), `${esc(PLAN_NAMES[e.plan] || e.plan)} : fin le ${fmtDate(e.end)}.`, "@" + e.email, "Ouvrir"]));
    badge(t.om_pending || 0);
    box.innerHTML = it.length ? it.map(([ic, a, b, to, l]) => `<div class="adm-do">${M.icon(ic)}<span><b>${a}</b><small>${b}</small></span><button type="button" class="btn ghost sm" ${to[0] === "@" ? `data-user="${esc(to.slice(1))}"` : `data-tab="${to}"`}>${l}</button></div>`).join("")
      : `<p class="adm-ok">${M.icon("check")} Rien à traiter pour l'instant.</p>`;
  }

  let pays = [];
  async function loadPayments(box) {
    try {
      pays = await rpc("admin_payments", { lim: 300 }) || [];
      box.innerHTML = pays.length ? `<ul class="adm-ul">${pays.slice(0, 100).map(r => `<li><span>${esc(r.email || "Compte supprimé")}<small>${esc(PLAN_NAMES[r.plan_id] || r.plan_id)} · ${esc(way(r.provider))} · ${fmtDate(r.paid_at || r.created_at)}${r.provider_ref ? ` · ${esc(r.provider_ref)}` : ""}</small></span><span class="mono">${money(r)}</span>${payState(r.status)}</li>`).join("")}</ul>`
        : `<p class="muted">Aucun paiement pour l'instant.</p>`;
    } catch (e) { box.innerHTML = `<p class="dn">${esc(e.message)}</p>`; }
  }

  async function loadJournal(box) {
    try {
      const rows = await rpc("admin_journal", { lim: 100 }) || [];
      box.innerHTML = rows.length ? `<ul class="adm-ul">${rows.map(r => `<li><span>${esc(ACT[r.action] || r.action)}${r.target ? ` : ${esc(r.target)}` : ""}<small>${fmtDate(r.at)}${detail(r) ? ` · ${detail(r)}` : ""}${r.admin_email ? ` · par ${esc(r.admin_email)}` : ""}</small></span></li>`).join("")}</ul>`
        : `<p class="muted">Aucune action pour l'instant.</p>`;
    } catch (e) { box.innerHTML = `<p class="dn">${esc(e.message)}</p>`; }
  }

  function giveDialog(email, done) {
    const m = M.modal(`<h3>Donner du Pro</h3><p class="muted small">${esc(email)}</p>
      <div class="adm-chips" id="adm-quick">${[[1, "1 jour"], [7, "1 semaine"], [30, "1 mois"]].map(([d, t]) => `<button type="button" data-d="${d}" aria-pressed="${d === 30}">${t}</button>`).join("")}</div>
      <label class="adm-lab">Ou une autre durée, en jours <input id="adm-days" type="number" min="1" max="366" value="30" inputmode="numeric"></label>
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
    const mark = () => m.el.querySelectorAll("#adm-quick button").forEach(b => b.setAttribute("aria-pressed", b.dataset.d === q("#adm-days").value));
    q("#adm-quick").onclick = e => { const b = e.target.closest("[data-d]"); if (b) { q("#adm-days").value = b.dataset.d; mark(); } };
    q("#adm-days").oninput = mark;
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

  const TABS = [["jour", "dashboard", "Aujourd'hui"], ["comptes", "users", "Comptes"], ["paiements", "coins", "Paiements"], ["app", "settings", "App"], ["suivi", "chart", "Suivi"]];

  M.views.admin = function (el, [first] = []) {
    el.innerHTML = `<div class="page-head"><div><p class="eyebrow">${M.icon("shield")} <span>Réservé à l'administrateur</span></p><h1>Administration</h1></div></div>
      <div id="adm-body"><p class="muted">Vérification de ton accès…</p></div>`;
    const body = el.querySelector("#adm-body"), $ = s => body.querySelector(s);
    (async () => {
      if (!(A() && A().enabled())) { body.innerHTML = `<div class="glass pad"><p>Les comptes ne sont pas activés sur cette version de l'app.</p></div>`; return; }
      if (!A().session()) { body.innerHTML = `<div class="glass pad"><p>Connecte-toi avec ton compte administrateur.</p><a class="btn primary" href="#/account">Se connecter</a></div>`; return; }
      if (!(await check())) { body.innerHTML = `<div class="glass pad"><p>Ce compte n'a pas accès à l'administration.</p></div>`; return; }
      const pane = (id, html) => `<section role="tabpanel" id="adm-p-${id}" aria-labelledby="adm-t-${id}" hidden>${html}</section>`;
      const sec = (title, html, tools = "") => `<div class="glass pad adm-sec"><div class="adm-head"><h3>${title}</h3>${tools}</div>${html}</div>`;
      const wait = `<p class="muted">Chargement…</p>`;
      body.innerHTML = `<div class="adm-tabs" role="tablist" aria-label="Sections">${TABS.map(([id, ic, t]) => `<button type="button" role="tab" id="adm-t-${id}" data-tab="${id}" aria-controls="adm-p-${id}">${M.icon(ic)}<span>${t}</span>${id === "paiements" ? `<i id="adm-badge" hidden></i>` : ""}</button>`).join("")}</div>
        ${pane("jour", `${sec("À traiter", `<div id="adm-todo">${wait}</div>`, `<button class="btn ghost sm" data-reload>${M.icon("refresh")} Actualiser</button>`)}
          <div id="adm-stats"></div><div class="adm-charts" id="adm-charts"></div>`)}
        ${pane("comptes", sec("Comptes", `<div class="adm-chips" id="adm-uf"></div><div id="adm-users">${wait}</div>`,
          `<input id="adm-q" type="search" placeholder="E-mail ou pseudo" aria-label="Chercher un compte"><button class="btn ghost sm" id="adm-ucsv">${M.icon("download")} Excel</button>`))}
        ${pane("paiements", `<div class="glass pad adm-sec"><div class="adm-head"><h3>Orange Money à valider</h3>
            <div class="seg" id="om-f"><button class="on" data-f="pending">En attente</button><button data-f="all">Tous</button></div></div>
          <p class="muted small">Vérifie dans ton appli Orange Money que le paiement est arrivé, avec le même montant et le même identifiant, puis accepte. Le Pro s'active tout de suite.</p>
          <div id="om-list">${wait}</div>
          <details class="om-set"><summary>${M.icon("settings")} Mon QR code et mon numéro Orange Money</summary><div id="om-cfg"></div></details></div>
          ${sec("Tous les paiements", `<div id="adm-pay">${wait}</div>`, `<button class="btn ghost sm" id="adm-pcsv">${M.icon("download")} Excel</button>`)}`)}
        ${pane("app", `${sec("Réglages visibles par tous", `<div id="adm-app">${wait}</div>`)}
          ${sec("Mettre l'app à jour", `<ol class="adm-test small">
              <li>Demande la modification à Claude dans la discussion : il change l'app, la teste et la publie.</li>
              <li>Chaque appareil prend la nouvelle version seul, à l'ouverture suivante. Rien à réinstaller.</li>
              <li>Pour une grosse mise à jour, écris une annonce, puis active la maintenance le temps du changement.</li>
              <li>En cas de problème, demande à revenir à la version précédente : toutes sont gardées.</li></ol>
              <p class="muted small">Version de cet appareil : <b class="mono">${esc(M.VERSION || "–")}</b></p>`)}
          ${sec("Outils", `<div class="adm-links">
          <a class="btn ghost sm" target="_blank" rel="noopener" href="https://supabase.com/dashboard/project/${PROJECT}">Supabase (base de données)</a>
          <a class="btn ghost sm" target="_blank" rel="noopener" href="https://github.com/bdembele192-pixel/Porte-de-la-russie/actions">GitHub (robots)</a>
          <a class="btn ghost sm" target="_blank" rel="noopener" href="https://dash.cloudflare.com">Cloudflare</a></div>`)}`)}
        ${pane("suivi", `${sec("Audience sur 30 jours", `<p class="muted small">Compteur anonyme des pages ouvertes : ni cookie, ni identifiant, ni adresse IP.</p><div id="adm-aud">${wait}</div>`)}
          ${sec("Journal des actions", `<p class="muted small">Tout ce qui a été fait depuis cet espace, et par qui.</p><div id="adm-log">${wait}</div>`)}
          <details class="glass pad adm-sec"><summary><b>Faire tester l'app par 5 personnes</b></summary>
          <ol class="adm-test small">
            <li>Choisis 5 personnes du public visé qui ne connaissent pas l'app.</li>
            <li>Donne une tâche à la fois, sans aider : « Crée ton profil », « Passe un trade avec un stop-loss », « Trouve le cours sur les obligations », « Réussis une mission ».</li>
            <li>Demande-leur de penser à voix haute. Note où elles hésitent et combien de temps prend chaque tâche.</li>
            <li>À la fin : « Qu'est-ce qui t'a le plus gêné ? » et « Tu la conseillerais à un ami, de 0 à 10 ? ».</li>
            <li>Corrige d'abord ce qui a bloqué au moins 2 personnes sur 5.</li></ol></details>`)}`;

      const badge = n => { const b = $("#adm-badge"); if (!b) return; b.hidden = !n; b.textContent = n; };
      let omF = "pending", now = "";
      const LOAD = {
        jour: () => { loadTodo($("#adm-todo"), badge); loadStats($("#adm-stats")); loadCharts($("#adm-charts")); },
        comptes: () => loadUsers($("#adm-users"), $("#adm-uf"), $("#adm-q").value.trim()),
        paiements: () => { loadOM($("#om-list"), omF); loadPayments($("#adm-pay")); if (!$("#om-cfg").children.length) omSettings($("#om-cfg")); },
        app: () => appSettings($("#adm-app")),
        suivi: () => { loadAudience($("#adm-aud")); loadJournal($("#adm-log")); }
      };
      const open = id => {
        if (!LOAD[id]) id = "jour";
        now = id;
        TABS.forEach(([t]) => { const on = t === id, b = $("#adm-t-" + t); $("#adm-p-" + t).hidden = !on; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
        try { history.replaceState(null, "", "#/admin" + (id === "jour" ? "" : "/" + id)); } catch (e) { /* aperçu sans historique */ }
        LOAD[id]();
      };
      // Après une action : la section ouverte et la pastille se mettent à jour
      const refresh = () => { if (!body.isConnected) return; LOAD[now](); if (now !== "jour") loadTodo($("#adm-todo"), badge); };
      body.addEventListener("click", e => {
        const t = e.target.closest("[data-tab]"), u = e.target.closest("[data-user]"), f = e.target.closest("[data-uf]");
        if (t) { open(t.dataset.tab); if (!t.closest(".adm-tabs")) { $("#adm-t-" + now).focus(); scrollTo({ top: 0 }); } }
        if (u) sheet(u.dataset.user, refresh);
        if (f) { uFilter = f.dataset.uf; drawUsers($("#adm-users"), $("#adm-uf")); }
        if (e.target.closest("[data-reload]")) refresh();
      });
      $(".adm-tabs").addEventListener("keydown", e => {
        const i = TABS.findIndex(t => t[0] === now), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!d) return;
        e.preventDefault(); open(TABS[(i + d + TABS.length) % TABS.length][0]); $("#adm-t-" + now).focus();
      });
      let t;
      $("#adm-q").addEventListener("input", () => { clearTimeout(t); t = setTimeout(LOAD.comptes, 350); });
      $("#adm-ucsv").onclick = () => csv("comptes", ["E-mail", "Pseudo", "Pays", "Inscrit le", "Dernière connexion", "Offre", "Fin du Pro", "Bloqué"],
        users.filter(FILTERS[uFilter][1]).map(r => [r.email, r.display_name, r.country, fmtDate(r.created_at), fmtDate(r.last_sign_in_at), isPro(r) ? PLAN_NAMES[r.plan_id] || r.plan_id : "Gratuit", isPro(r) ? fmtDate(r.period_end) : "", r.blocked ? "oui" : "non"]));
      $("#adm-pcsv").onclick = () => csv("paiements", ["Date", "E-mail", "Offre", "Moyen", "Montant", "Devise", "Statut", "Payé le", "Référence"],
        pays.map(r => [fmtDate(r.created_at), r.email, PLAN_NAMES[r.plan_id] || r.plan_id, way(r.provider), r.amount, r.currency, (PAY[r.status] || ["Annulé"])[0], r.paid_at ? fmtDate(r.paid_at) : "", r.provider_ref]));
      body.querySelectorAll("#om-f button").forEach(b => b.onclick = () => { omF = b.dataset.f; body.querySelectorAll("#om-f button").forEach(x => x.classList.toggle("on", x === b)); loadOM($("#om-list"), omF); });
      $("#om-list").addEventListener("click", async e => {
        const b = e.target.closest("[data-om]"); if (!b) return;
        const ok = b.dataset.act === "ok";
        if (!sure(b, ok ? "Confirmer l'acceptation" : "Confirmer le refus")) return;
        b.disabled = true;
        try { const until = await rpc("admin_decide_om", { p_id: b.dataset.om, p_approve: ok }); M.toast(ok ? `Pro activé jusqu'au ${fmtDate(until)}` : "Demande refusée"); refresh(); }
        catch (err) { M.toast(err.message); b.disabled = false; }
      });
      open(first);
      if (now !== "jour") loadTodo($("#adm-todo"), badge);
    })();
  };

  // Orange Money : demandes déclarées par les clients
  async function loadOM(box, f) {
    if (!box) return;
    try {
      const rows = await rpc("admin_om_requests", { p_status: f, lim: 100 });
      box.innerHTML = rows.length ? rows.map(r => `<div class="adm-om1"><div><b>${fmtNum(r.amount)} FCFA</b> <span class="muted">${esc(PLAN_NAMES[r.plan_id] || r.plan_id)}</span>${payState(r.status)}</div>
          <p>Identifiant <b class="mono">${esc(r.txn)}</b></p>
          <p class="muted small">${esc(r.email)}${r.phone ? ` · ${esc(r.phone)}` : ""} · ${fmtDate(r.created_at)}</p>
          ${r.status === "pending" ? `<div class="cta"><button class="btn primary sm" data-om="${esc(r.id)}" data-act="ok">Accepter</button><button class="btn ghost sm" data-om="${esc(r.id)}" data-act="no">Refuser</button></div>` : ""}</div>`).join("")
        : `<p class="adm-ok">${M.icon("check")} ${f === "pending" ? "Aucune demande en attente." : "Aucun paiement Orange Money pour l'instant."}</p>`;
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
      const PAGE = { home: "Accueil", live: "Trading live", news: "Marchés & actus", missions: "Krachs historiques", mission: "Une mission", lab: "Backtest", options: "Labo options", desks: "Salle des marchés", desk: "Un desk", vega: "Vega", ai: "QUANTORA IA", academy: "Académie", course: "Un cours", glossary: "Glossaire", quiz: "Quiz", swipe: "Swipe", classement: "Classement", profile: "Profil", tableau: "Mon tableau de bord", abonnement: "Abonnement", aide: "Aide et FAQ", settings: "Paramètres", account: "Compte", reel: "Trading réel", algo: "Trader algorithmique" };
      const days = a.by_day || [];
      box.innerHTML = `<div class="adm-aud"><div><b class="mono">${n(a.total)}</b><small>pages ouvertes</small></div>
          ${Object.entries(a.by_device || {}).map(([k, v]) => `<div><b class="mono">${n(v)}</b><small>${esc(DEV[k] || k)}</small></div>`).join("")}
          ${Object.entries(a.by_lang || {}).map(([k, v]) => `<div><b class="mono">${n(v)}</b><small>${esc(LANG[k] || k)}</small></div>`).join("")}</div>
        ${days.length ? M.MiniChart.bars(days.map(d => +d.n || 0), { labels: days.map(d => new Date(d.day).toLocaleDateString(M.loc(), { day: "numeric", month: "short" })), color: "#C8901A", fmt: n }) : ""}
        <table class="adm-t small"><tr><th>Page</th><th class="n">Ouvertures</th></tr>${(a.by_route || []).map(r => `<tr><td>${esc(PAGE[r.route] || r.route)}</td><td class="n mono">${n(r.n)}</td></tr>`).join("")}</table>`;
    } catch (e) { box.innerHTML = `<p class="muted small">Audience indisponible pour l'instant (elle démarre après la mise en ligne).</p>`; }
  }

  M.Admin = { check, showNav };
  document.addEventListener("DOMContentLoaded", () => { setTimeout(showNav, 1500); });
  document.addEventListener("meche:auth", showNav);
})();
