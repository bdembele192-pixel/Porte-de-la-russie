/* Publicité des entreprises partenaires.
   Un seul emplacement discret, toujours marqué « Publicité » : bas de l'accueil ou fin d'un cours. Réglé dans
   Administration → Publicité. Jamais pour un compte Pro, jamais dans l'édition Russie ni en langue russe (la loi russe
   exige un marquage à part). Aucun script, cookie ni pisteur d'annonceur : l'image est hébergée par QUANTORA, et seuls
   deux totaux par jour (vues, clics) sont comptés, sans identifiant. */
window.M = window.M || {};

(function () {
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const C = () => M.CONFIG || {};
  const okUrl = u => /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}([/?#][^\s"<>]*)?$/i.test(u || "");
  const okImg = i => /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(i || "");
  let list = null, at = 0, turn = 0;
  const seen = {};

  const call = (fn, body) => fetch(C().supabaseUrl + "/rest/v1/rpc/" + fn, { method: "POST", keepalive: fn === "track_ad", credentials: "omit", cache: "no-store", headers: { "Content-Type": "application/json", apikey: C().supabaseAnonKey }, body: JSON.stringify(body || {}) });
  const allowed = () => !M.RU && C().supabaseUrl && C().supabaseAnonKey && ((M.state.settings || {}).lang || "fr") !== "ru" && !document.body.classList.contains("is-pro");

  async function load() {
    if (list && Date.now() - at < 600000) return list;
    try { const r = await call("get_ads"); if (r.ok) { const a = await r.json(); list = Array.isArray(a) ? a.filter(x => okUrl(x.url)) : []; at = Date.now(); } } catch (e) { /* hors ligne : pas de publicité */ }
    return list || [];
  }
  // Même règle que la mesure d'audience : rien n'est compté si la personne l'a refusé
  function count(id, click) {
    if (C().testAll || (M.state.settings || {}).noStats || navigator.doNotTrack === "1" || navigator.globalPrivacyControl === true) return;
    const k = id + (click ? "c" : "v"); if (seen[k]) return; seen[k] = 1;
    call("track_ad", { p_id: id, p_click: !!click }).catch(() => {});
  }

  const html = a => `<aside class="ad-slot" aria-label="Publicité"><p class="ad-tag"><b>Publicité</b> <span translate="no">${esc(a.sponsor)}</span></p>
      <a class="ad-card" href="${okUrl(a.url) ? esc(a.url) : "#"}" target="_blank" rel="sponsored noopener noreferrer" translate="no">
        ${okImg(a.image) ? `<img src="${a.image}" alt="">` : ""}
        <span class="ad-txt"><b>${esc(a.title)}</b>${a.body ? `<small>${esc(a.body)}</small>` : ""}</span><span class="ad-cta">${esc(a.cta)}</span></a></aside>`;

  // Ajoute la publicité à la fin de « box ». Sans annonce en cours, rien ne s'affiche.
  async function slot(box, place) {
    if (!box || !allowed()) return;
    const L = (await load()).filter(a => a.place === place);
    if (!L.length || !box.isConnected || !allowed() || box.querySelector(".ad-slot")) return;
    const a = L[turn++ % L.length], d = document.createElement("div"); d.innerHTML = html(a);
    const n = d.firstChild; box.appendChild(n);
    n.querySelector("a").addEventListener("click", () => count(a.id, true));
    if (!("IntersectionObserver" in window)) return;
    let t; const io = new IntersectionObserver(e => { clearTimeout(t); if (e[0].isIntersecting) t = setTimeout(() => { if (n.isConnected) count(a.id); io.disconnect(); }, 1000); }, { threshold: .5 });
    io.observe(n);
  }

  // Page à envoyer aux entreprises (#/partenaires). Aucun lien public vers elle : l'éditeur l'envoie lui-même.
  M.views.partenaires = function (el) {
    const demo = { sponsor: "Ton entreprise", title: "Ouvre ton compte en 10 minutes", body: "Exemple d'annonce : une image, un titre, une phrase et un bouton vers ton site.", cta: "En savoir plus", url: "https://exemple.ml", image: "" };
    const tels = (M.AIDE || {}).tels || [];
    const item = (ic, t, d) => `<div class="glass pad ad-pt">${M.icon(ic)}<div><h3>${t}</h3><p>${d}</p></div></div>`;
    el.innerHTML = `<div class="page-head"><div><p class="eyebrow">${M.icon("users")} <span>Entreprises</span></p><h1>Fais connaître ton entreprise dans QUANTORA</h1>
        <p class="lede">QUANTORA enseigne la bourse et la gestion de l'argent, avec de l'argent virtuel. L'app est lancée en Afrique de l'Ouest, d'abord au Mali.</p></div></div>
      <div class="ad-pts">
        ${item("home", "Sur l'accueil", "Une annonce en bas de la page d'accueil, vue à chaque ouverture de l'app.")}
        ${item("academy", "À la fin d'un cours", "Une annonce sous les points à retenir, au moment où la personne termine son apprentissage.")}
        ${item("chart", "Des chiffres clairs", "Tu reçois le nombre de vues et de clics de ton annonce, jour par jour.")}
      </div>
      <h2>À quoi ressemble une annonce</h2><div class="ad-demo">${html(demo)}</div>
      <h2>Nos règles</h2>
      <ul class="ad-rules">
        <li>Chaque annonce porte le mot « Publicité » et le nom de l'entreprise.</li>
        <li>Une banque, une assurance ou une société de bourse doit montrer son agrément.</li>
        <li>Pas de forex ou de crypto sans licence, de promesse de gains, de paris, d'alcool ni de tabac.</li>
        <li>L'annonceur ne reçoit aucune donnée personnelle sur les utilisateurs.</li>
      </ul>
      <div class="glass pad ad-contact"><h2>Réserver un emplacement</h2><p>L'annonce se réserve au mois. Appelle ou écris-nous : nous t'envoyons le tarif et les places libres.</p>
        <div class="cta">${tels.map(([t, n]) => `<a class="btn ghost" href="tel:${esc(n)}">${M.icon("phone")} ${esc(t)}</a>`).join("")}</div></div>`;
    el.querySelector(".ad-demo a").addEventListener("click", e => e.preventDefault());
  };

  M.Ads = { slot, html, okUrl, okImg, reset: () => { list = null; } };
})();
