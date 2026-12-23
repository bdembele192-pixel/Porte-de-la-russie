/* État de l'app décidé par l'administrateur (page Administration, section « Gestion de l'app ») :
   annonce affichée à tout le monde, mode maintenance, inscriptions ouvertes ou fermées, compte suspendu.
   Lu au démarrage, au retour dans l'app et toutes les 10 minutes. Sans réseau, l'app s'ouvre normalement. */
window.M = window.M || {};

(function () {
  const C = () => M.CONFIG || {};
  const S = { notice: "", maintenance: false, signups: true, blocked: false };
  let last = 0, wall = null, told = false;

  async function read() {
    if (!C().supabaseUrl || !C().supabaseAnonKey) return null;
    const A = M.Account, s = A && A.session && A.session();
    const r = await fetch(C().supabaseUrl + "/rest/v1/rpc/get_app_status", {
      method: "POST", body: "{}", cache: "no-store",
      headers: { "Content-Type": "application/json", apikey: C().supabaseAnonKey, Authorization: "Bearer " + (s ? s.access_token : C().supabaseAnonKey) }
    });
    return r.ok ? r.json() : null;
  }

  async function check(force) {
    if (!force && Date.now() - last < 60000) return S;
    last = Date.now();
    try { const v = await read(); if (v) Object.assign(S, v); } catch (e) { return S; }
    notice(); await maintenance(); await blocked();
    return S;
  }

  function notice() {
    let b = document.querySelector(".app-notice");
    let seen = ""; try { seen = localStorage.getItem("notice-seen") || ""; } catch (e) { /* stockage bloqué */ }
    if (!S.notice || seen === S.notice) { if (b) b.remove(); return; }
    if (b && b.dataset.t === S.notice) return;
    if (b) b.remove();
    b = document.createElement("div");
    b.className = "app-notice"; b.dataset.t = S.notice; b.setAttribute("role", "status");
    b.innerHTML = `${M.icon("bell")}<p translate="no"></p><button type="button" aria-label="Fermer">${M.icon("x")}</button>`;
    b.querySelector("p").textContent = S.notice;
    b.querySelector("button").onclick = () => { try { localStorage.setItem("notice-seen", S.notice); } catch (e) { /* stockage bloqué */ } b.remove(); };
    const main = document.querySelector("main") || document.body;
    main.parentNode.insertBefore(b, main);
  }

  async function maintenance() {
    let admin = false;
    if (S.maintenance && M.Admin) admin = await M.Admin.check();
    const on = S.maintenance && !admin && !/^#\/account/.test(location.hash);   // la connexion reste possible pour l'administrateur
    if (!on) { if (wall) { wall.remove(); wall = null; } return; }
    if (wall) return;
    wall = document.createElement("div");
    wall.className = "app-wall"; wall.setAttribute("role", "alertdialog"); wall.setAttribute("aria-label", "Maintenance");
    wall.innerHTML = `<div>${M.logoSVG(64)}<h1>QUANTORA revient bientôt</h1><p>Une mise à jour est en cours. Ta progression est gardée.</p>
      <button type="button" class="btn primary">Réessayer</button></div>`;
    wall.querySelector("button").onclick = () => check(true);
    document.body.appendChild(wall);
  }

  async function blocked() {
    const A = M.Account;
    if (!S.blocked || told || !(A && A.session && A.session())) return;
    told = true;
    await A.sb().auth.signOut({ scope: "local" }).catch(() => {});
    M.modal(`<h2>Compte suspendu</h2><p>Ton compte a été suspendu par l'administrateur. Si tu penses que c'est une erreur, contacte l'assistance.</p>
      <div class="cta"><a class="btn primary" href="#/aide" data-close>Contacter l'assistance</a></div>`);
  }

  M.Status = { get: () => S, check };
  document.addEventListener("DOMContentLoaded", () => setTimeout(() => check(true), 1200));
  document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
  document.addEventListener("meche:auth", e => { if (e.detail && e.detail.event === "SIGNED_IN") { told = false; setTimeout(() => check(true), 800); } });
  addEventListener("hashchange", () => { if (S.maintenance) maintenance(); });
  setInterval(() => { if (!document.hidden) check(); }, 600000);
})();
