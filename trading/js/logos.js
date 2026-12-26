/* Logos des marchés : M.logo(id, taille) renvoie une pastille ronde (logo officiel, drapeau ou monogramme).
   id = symbole Binance (BTCUSDT), identifiant de cours (SPX, AAPL, EURUSD) ou action BRVM (BRVM:SNTS). */
window.M = window.M || {};
(function () {
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const svg = (vb, b, extra = "") => `<svg viewBox="${vb}" aria-hidden="true" ${extra}>${b}</svg>`;
  const flag = c => { const f = (M.FLAGS || {})[c]; return f ? svg(f.vb, f.b, 'preserveAspectRatio="xMidYMid slice"') : ""; };
  const COUNTRY = [[/c[oô]te d.ivoire/i, "ci"], [/s[eé]n[eé]gal/i, "sn"], [/burkina/i, "bf"], [/b[eé]nin/i, "bj"], [/togo/i, "tg"], [/mali\b/i, "ml"], [/niger\b/i, "ne"], [/bissau/i, "gw"]];
  const SECTOR = [
    [/bank|banque|ecobank|coris|bici|nsia|societe generale|sgb|oragroup|bridge/i, "#1E3A8A"],
    [/orange|sonatel|onatel|telecom/i, "#EA580C"],
    [/total|vivo|energ|cie |sode|shell|petro/i, "#047857"],
    [/palm|saph|sogb|sucri|nestl|solibra|sitab|unilever|agro|cacao|sicor/i, "#7C5A2A"],
    [/motors|cfao|tractafric|logistics|servair|air/i, "#475569"]
  ];
  // Monogramme : 2 à 3 lettres tirées du symbole (BRVM : dernière lettre = pays)
  function mono(id, name) {
    id = String(id).replace(/^Q:/, "");
    const t = String(id).replace(/^(BRVM|MOEX):/, "").replace(/USDT$/, "");
    const RUC = { SBER: "#1A9A3A", GAZP: "#1F6FB5", LKOH: "#C8102E", ROSN: "#B58A00", YDEX: "#E0331F", VTBR: "#0A4DA2", OZON: "#0B5BFF", T: "#2B2B2B", MTSS: "#C8102E", MGNT: "#C8102E", IMOEX: "#B3261E", RTSI: "#B3261E", MOEX: "#B3261E" };
    const letters = /^BRVM:/.test(id) && t.length > 3 ? t.slice(0, t.length - 1).slice(0, 3) : t.slice(0, 3);
    const col = (SECTOR.find(([r]) => r.test(name || "")) || [, (/^MOEX:/.test(id) && RUC[t]) || "#3F3F46"])[1];
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="${col}"/><text x="12" y="15.3" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="${letters.length > 2 ? 7.2 : 8.6}" fill="#fff" letter-spacing=".2">${esc(letters.toUpperCase())}</text></svg>`;
  }
  M.logo = function (id, size = 28, name = "") {
    const L = (M.LOGOS || {})[id];
    const st = `style="--lg:${size}px"`;
    let body = "", cls = "lg", badge = "";
    if (L && L.t === "full") body = svg(L.vb, L.b);
    else if (L && L.t === "glyph") body = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="${L.bg}"/><svg x="6" y="6" width="12" height="12" viewBox="${L.vb}" fill="#fff">${L.b}</svg></svg>`;
    else if (L && L.t === "line") body = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="${L.bg}"/><svg x="5.5" y="5.5" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="${L.fg}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${L.b}</svg></svg>`;
    else if (L && L.t === "flag") body = flag(L.f);
    else if (L && L.t === "pair") return `<span class="lg-pair" ${st} aria-hidden="true"><span class="lg">${flag(L.f[0])}</span><span class="lg">${flag(L.f[1])}</span></span>`;
    else body = mono(id, name);
    if (/^BRVM:/.test(id) && !/^BRVM:BRVM/.test(id)) {
      const c = (COUNTRY.find(([r]) => r.test(name || "")) || [])[1];
      if (c) badge = `<span class="lg-fl">${flag(c)}</span>`;
    }
    if (/^BRVM:BRVM/.test(id)) body = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="#0F5132"/><path d="M5 16.5l4-4 3 2.5 6.5-7" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    return `<span class="${cls}-w" ${st}><span class="${cls}">${body}</span>${badge}</span>`;
  };
  // Logo d'un actif Binance de l'appli ou d'un cours (objet avec id/sym et name)
  M.logoOf = (a, size) => M.logo(a.sym || a.id, size, a.name || a.sub || "");
})();
