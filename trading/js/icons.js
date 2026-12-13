/* Icônes vectorielles au trait (style applis natives). Usage : M.icon("home") → <svg>. */
window.M = window.M || {};

(function () {
  const P = {
    panel: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/><path d="m14 10 2 2-2 2"/>',
    panelclose: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/><path d="m16 10-2 2 2 2"/>',
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
    live: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    missions: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
    swipe: '<path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>',
    lab: '<path d="M9 3h6"/><path d="M10 3v6.5L4.6 18.8A1.5 1.5 0 0 0 5.9 21h12.2a1.5 1.5 0 0 0 1.3-2.2L14 9.5V3"/><path d="M7.5 15h9"/>',
    quiz: '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z"/>',
    academy: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2.5 9 2.5 12 0v-5"/><path d="M22 10v5"/>',
    profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    ai: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4"/><circle cx="12" cy="3" r="1"/><path d="M9 13v1.5M15 13v1.5"/><path d="M2 14h2M20 14h2"/>',
    flame: '<path d="M12 22c4 0 7-3 7-7 0-4-3-6.5-4-9.5-1.2 2-2.2 3-3.5 3.3C11.7 6.5 11 4.3 9 2c0 4-5 6.5-5 13 0 4 3.5 7 8 7z"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4A4.6 4.6 0 0 0 21 9.8C21 6 17 3 12 3z"/><circle cx="7.5" cy="10.5" r="1"/><circle cx="10.5" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18"/>',
    chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10 21a2 2 0 0 0 4 0"/>',
    database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 15h10l1-15"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    compass: '<circle cx="12" cy="12" r="9.5"/><path d="m16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3z"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3"/><path d="M1 14h6M9 8h6M17 16h6"/>',
    flag: '<path d="M4 22V4"/><path d="M4 4h13l-2 4 2 4H4"/>',
    brain: '<path d="M9.5 3A3 3 0 0 0 6.5 6a3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3 2.5 2.5 0 0 0 2.5-2.5v-11A2.5 2.5 0 0 0 9.5 3z"/><path d="M14.5 3a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3 2.5 2.5 0 0 1-2.5-2.5"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    map: '<path d="m9 4-6 2v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    ticket: '<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z"/><path d="M14 7v10"/>',
    key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.3-9.3M17 6l3 3M14 9l2 2"/>',
    repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="m7 22-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 4 13c0-6 7-10 16-10 0 9-4 16-10 17z"/><path d="M2 22c3-4 6-7 11-10"/>',
    virus: '<circle cx="12" cy="12" r="5"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5M4.9 4.9l3.5 3.5M15.6 15.6l3.5 3.5M4.9 19.1l3.5-3.5M15.6 8.4l3.5-3.5"/>',
    rocket: '<path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1z"/><path d="M12 15l-3-3a22 22 0 0 1 2-4A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22 22 0 0 1-4 2z"/><path d="M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    merge: '<circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M6 21V9a9 9 0 0 0 9 9"/>',
    bank: '<path d="M3 21h18M3 10h18M5 6l7-3 7 3"/><path d="M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3"/>',
    vote: '<path d="m9 12 2 2 4-4"/><path d="M5 7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v12H5z"/><path d="M22 19H2"/>',
    receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z"/><path d="M8 7h8M8 11h8M8 15h5"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M8.2 13 7 22l5-3 5 3-1.2-9"/>',
    yen: '<path d="m12 10 5-7M12 10 7 3M12 10v11M7 13h10M7 17h10"/>',
    trending: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    magnet: '<path d="M6 3v8a6 6 0 0 0 12 0V3"/><path d="M6 3h4v8a2 2 0 0 0 4 0V3h4M6 7h4M14 7h4"/>',
    scale: '<path d="M12 3v18M5 21h14M3 7h18"/><path d="m6 7-3 7a3 3 0 0 0 6 0zM18 7l-3 7a3 3 0 0 0 6 0z"/>',
    shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
    calculator: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15v4M8 19h4"/>',
    sprout: '<path d="M7 21h10M12 21v-9"/><path d="M12 12c0-4-3-6-7-6 0 4 3 6 7 6zM12 10c0-3 2-5 6-5 0 3-2 5-6 5z"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    waves: '<path d="M2 7c2 0 2 2 4 2s2-2 4-2 2 2 4 2 2-2 4-2 2 2 4 2M2 13c2 0 2 2 4 2s2-2 4-2 2 2 4 2 2-2 4-2 2 2 4 2M2 19c2 0 2 2 4 2s2-2 4-2 2 2 4 2 2-2 4-2 2 2 4 2"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.8"/><path d="M16 14a5.5 5.5 0 0 1 5.5 5.5"/>',
    dashboard: '<path d="M3 16a9 9 0 0 1 18 0"/><path d="M12 16l4-5"/><circle cx="12" cy="16" r="1.5"/>',
    crown: '<path d="m2 18 2-11 5 5 3-7 3 7 5-5 2 11z"/><path d="M4 21h16"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3a3 3 0 0 1-3 4M7 5H4a3 3 0 0 0 3 4"/>',
    skull: '<path d="M12 3a8 8 0 0 0-5 14.2V21h10v-3.8A8 8 0 0 0 12 3z"/><circle cx="9" cy="11" r="1.5"/><circle cx="15" cy="11" r="1.5"/><path d="M10 21v-3M14 21v-3"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/>',
    lifebuoy: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m4.9 4.9 4.3 4.3M14.8 14.8l4.3 4.3M14.8 9.2l4.3-4.3M4.9 19.1l4.3-4.3"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
    coins: '<circle cx="9" cy="9" r="6"/><path d="M15.5 9.5a6 6 0 1 1-6 6"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
    upload: '<path d="M12 21V9M7 14l5-5 5 5M4 3h16"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    cloud: '<path d="M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 8z"/>',
    pause: '<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    wallet: '<path d="M3 7a2 2 0 0 1 2-2h12v4"/><path d="M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2z"/><circle cx="16" cy="14.5" r="1.3"/>',
    eyeo: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    star: '<path d="m12 2 3 6.5 7 .9-5.2 4.8 1.4 7L12 17.8 5.8 21.2l1.4-7L2 9.4l7-.9z"/>'
  };
  const sprite = '<svg xmlns="http://www.w3.org/2000/svg" style="display:none">' +
    Object.entries(P).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${v}</symbol>`).join("") + "</svg>";
  M.IC = {
    level: ["sprout", "eye", "book", "chart", "waves", "shield", "bot", "crown"],
    course: { bases: "compass", instruments: "layers", styles: "clock", technique: "chart", indicateurs: "sliders", strategies: "flag", algos: "bot", risque: "shield", psycho: "brain", macro: "globe", reel: "lock", afrique: "map", fondamentale: "search", options: "ticket", crypto2: "key", forex: "repeat", plan: "edit", argent: "leaf", volatilite: "waves", "market-making": "bank", "options-change": "repeat", "vg-bases": "compass", "vg-marche": "chart", "vg-surface": "waves", "vg-pricer": "sliders", "vg-rfq": "bank", "vg-taker": "search", "vg-grecques": "layers", "vg-couverture": "shield", "vg-pnl": "edit", "vg-coach": "brain", "vg-cas": "flag", "vg-memo": "ticket" },
    unit: { u1: "compass", u2: "sliders", u3: "layers", u4: "chart", u5: "live", u6: "shield", u7: "brain", u8: "bot", u9: "globe", u10: "map", u11: "lock", u12: "waves" },
    mission: { covid: "virus", doge: "rocket", luna: "moon", merge: "merge", ftx: "flame", etf: "bank", yen: "yen", election: "vote", tariffs: "receipt", gold: "award" },
    algo: { trend: "rocket", breakout: "trending", meanrev: "magnet", pairs: "scale" },
    badge: { first_trade: "play", first_stop: "shield", first_win: "coins", liquidated: "skull", mission_1: "missions", survivor: "lifebuoy", mission_all: "book", swipe_game: "swipe", swipe_7: "eye", lab_run: "lab", lab_compare: "flag", course_1: "academy", course_all: "brain", quiz_perfect: "check", coach_90: "target", streak_3: "flame", quiz_first: "quiz", quiz_combo: "zap", quiz_all: "award", ai_saved: "lifebuoy" }
  };
  M.iconPath = n => P[n];
  // Icône d'app : le logo, ou une icône au trait sur fond sombre avec dégradé
  M.appIconSVG = (name, size = 64, tile) => {
    if (!name || name === "logo" || !P[name]) return tile
      ? `<svg width="${size}" height="${size}" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0A0806"/>${M.logoSVG(46).replace("<svg ", '<svg x="9" y="8" ')}</svg>`
      : (document.documentElement.getAttribute("data-theme") === "cinema" ? M.logoCineSVG(size) : M.logoSVG(size));
    return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="lga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBE3A1"/><stop offset=".5" stop-color="#E8B64C"/><stop offset="1" stop-color="#A9761F"/></linearGradient></defs><rect x="5" y="5" width="54" height="54" rx="15" fill="#0A0806" stroke="url(#lga)" stroke-width="2.5"/><g transform="translate(14 14) scale(1.5)" fill="none" stroke="url(#lga)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[name]}</g></svg>`;
  };
  M.ico = (kind, id, cls = "") => M.icon((M.IC[kind] && M.IC[kind][id]) || "star", cls);
  // Logo : flamme (la « mèche ») dans un losange, liseré façon bogolan
  M.logoSVG = (size = 32) => `<svg class="logo-svg" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="lgm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBE3A1"/><stop offset=".5" stop-color="#E8B64C"/><stop offset="1" stop-color="#A9761F"/></linearGradient></defs><path d="M10 56V18q3 8 10 12l12 14 12-14q7-4 10-12v38" fill="none" stroke="url(#lgm)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M19 56V40l13 13 13-13v16" fill="none" stroke="url(#lgm)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M32 4c3 6 8 9 8 16a8 8 0 0 1-16 0c0-4 3-6 4-9 1 3 2 4 3 4-1-4 0-7 1-11z" fill="url(#lgm)"/></svg>`;
  // Logo du thème Ivoire & Or : cerveau au trait noir, bougies noir et or, trajectoire dorée
  M.logoCineSVG = (size = 40) => `<svg class="logo-svg logo-cine" width="${size}" height="${Math.round(size * 0.8)}" viewBox="0 0 100 80" aria-hidden="true"><defs><linearGradient id="lgc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6CF6E"/><stop offset=".5" stop-color="#E3A73A"/><stop offset="1" stop-color="#B97A16"/></linearGradient></defs>`
    + `<path d="M8 60C28 76 74 72 96 34" fill="none" stroke="url(#lgc)" stroke-width="2.6" stroke-linecap="round"/>`
    + `<g fill="none" stroke="#0E0E10" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 47C12 46 9 33 18 27C17 16 29 9 37 14C43 6 57 7 61 15C68 13 75 18 75 25"/><path d="M22 47C21 54 30 58 36 54C41 60 50 59 54 53"/><path d="M31 22C35 26 41 24 42 30M47 15C45 21 51 25 49 32M24 36C30 33 35 39 43 37M36 47C38 43 45 43 47 46M56 24C53 29 57 33 62 33"/></g>`
    + `<g stroke-linecap="round"><path d="M64 34v26M72 28v24M80 30v22M88 16v24M95 8v22" stroke="#0E0E10" stroke-width="1.6"/>`
    + `<rect x="61" y="40" width="6" height="14" rx="1" fill="url(#lgc)"/><rect x="69" y="33" width="6" height="13" rx="1" fill="#0E0E10"/><rect x="77" y="35" width="6" height="11" rx="1" fill="url(#lgc)"/><rect x="85" y="21" width="6" height="13" rx="1" fill="#0E0E10"/><rect x="92" y="12" width="6" height="12" rx="1" fill="url(#lgc)"/></g></svg>`;
  M.icon = (name, cls = "") => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  /* Remplace automatiquement les emojis de l'interface par des icônes vectorielles. */
  const EMO = {
    "🔥": "flame", "⚠": "alert", "🎯": "target", "📚": "layers", "📖": "book", "⏱": "clock", "🧪": "lab", "🏁": "flag", "🏆": "trophy", "🐢": "trending",
    "📷": "camera", "🖼": "image", "⬇": "download", "⬆": "upload", "💸": "coins", "💰": "coins", "🗑": "trash", "✅": "check", "❌": "x", "💡": "quiz",
    "📰": "globe", "🔁": "refresh", "⚡": "zap", "⏳": "missions", "🎓": "academy", "🧠": "brain", "🦉": "quiz", "🚀": "rocket", "🔒": "lock", "🔐": "lock",
    "🛡": "shield", "📡": "live", "📝": "edit", "🧭": "compass", "🎉": "star", "💯": "check", "🌊": "waves", "🐋": "waves", "💀": "skull", "🪂": "shield",
    "🎬": "play", "🧘": "leaf", "🔮": "eye", "🌀": "refresh", "😤": "alert", "📐": "chart", "⭐": "star", "📱": "phone", "✉": "mail", "☁": "cloud",
    "🔀": "shuffle", "🧮": "calculator", "▶": "play", "⏸": "pause", "⏭": "play", "👉": "trending", "📈": "chart", "📉": "trending", "🤖": "bot", "🌍": "globe",
    "🏦": "bank", "💎": "star", "👑": "crown", "🥇": "award", "🏅": "award", "🛟": "lifebuoy", "📊": "chart", "🔔": "bell", "💾": "database", "🎨": "palette",
    "👤": "profile", "⚙": "settings", "🧭": "compass", "⏹": "pause", "🔍": "search", "🔎": "search", "🗓": "clock", "📅": "clock", "🧰": "layers", "🎛": "sliders"
  };
  const SEV = { "🔴": "#FF4D6D", "🟠": "#FF9F43", "🟡": "#FFD23D", "🟢": "#2BEA8B", "●": null };
  const RX = /(\p{Extended_Pictographic})\uFE0F?/gu;
  const SKIP = /^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION|CANVAS|svg|SVG)$/;
  function swap(node) {
    const t = node.nodeValue;
    if (!t || !RX.test(t)) return;
    RX.lastIndex = 0;
    const frag = document.createDocumentFragment();
    let last = 0, m;
    while ((m = RX.exec(t))) {
      if (m.index > last) frag.appendChild(document.createTextNode(t.slice(last, m.index)));
      const e = m[1];
      if (SEV[e]) { const i = document.createElement("i"); i.className = "sev"; i.style.background = SEV[e]; frag.appendChild(i); }
      else if (EMO[e]) { const sp = document.createElement("span"); sp.className = "ei"; sp.innerHTML = M.icon(EMO[e]); frag.appendChild(sp); }
      last = m.index + m[0].length;
    }
    if (last < t.length) frag.appendChild(document.createTextNode(t.slice(last).replace(/^ (?=\S)/, last ? " " : "")));
    node.parentNode.replaceChild(frag, node);
  }
  M.deEmoji = function (root) {
    if (!root) return;
    if (root.nodeType === 3) { if (root.parentElement && !SKIP.test(root.parentElement.tagName)) swap(root); return; }
    if (root.nodeType !== 1 || SKIP.test(root.tagName)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement && !SKIP.test(n.parentElement.tagName) && !n.parentElement.closest(".chart-legend, select") ? 1 : 2 });
    const list = []; let n;
    while ((n = w.nextNode())) list.push(n);
    list.forEach(swap);
  };

  // ---------- Icônes en couleur (thème Ivoire & Or), façon emoji plat avec dégradé ----------
  const lg = (id, a, b, h) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="${h ? 1 : 0}" y2="${h ? 0 : 1}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
  const gear = (id, a, b, hole) => lg(id, a, b) + `<g fill="url(#${id})"><circle cx="12" cy="12" r="7.2"/>` +
    [0, 45, 90, 135, 180, 225, 270, 315].map(r => `<rect x="10.2" y="1.6" width="3.6" height="4.6" rx="1.1" transform="rotate(${r} 12 12)"/>`).join("") + `</g><circle cx="12" cy="12" r="3.1" fill="${hole}"/>`;
  const C = {
    home: lg("ch1", "#FFB547", "#F57C00") + '<path d="M4 11v9a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 20v-9l-8-6.5z" fill="url(#ch1)"/><path d="M2.2 11.6 12 3.4l9.8 8.2a1 1 0 0 1-1.3 1.5L12 6 3.5 13.1a1 1 0 0 1-1.3-1.5z" fill="#E65100"/><rect x="9.5" y="14" width="5" height="7.5" rx="1" fill="#FFF3E0"/>',
    live: lg("cl1", "#34D399", "#16A34A", 1) + '<path d="M3 17l5.5-5.5 4 4L20 8" fill="none" stroke="url(#cl1)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M14.8 7.5h5.7v5.7" fill="none" stroke="#16A34A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    briefcase: lg("cz1", "#60A5FA", "#2563EB") + '<path d="M8.5 7V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5V7" fill="none" stroke="#1E40AF" stroke-width="2"/><rect x="2.5" y="7" width="19" height="13.5" rx="2.5" fill="url(#cz1)"/><rect x="2.5" y="11.6" width="19" height="2" fill="#1D4ED8" opacity=".55"/><rect x="10.4" y="10.8" width="3.2" height="3.6" rx=".8" fill="#FDE68A"/>',
    globe: lg("cg1", "#A78BFA", "#6D28D9") + '<circle cx="12" cy="12" r="9.5" fill="url(#cg1)"/><g fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.3"><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19M4 7.5h16M4 16.5h16"/></g>',
    bank: lg("cm1", "#F87171", "#DC2626") + '<path d="M12 2.5 2.5 7.5v1.8h19V7.5z" fill="#DC2626"/><g fill="url(#cm1)"><rect x="4.5" y="10.5" width="3" height="7.5" rx=".6"/><rect x="10.5" y="10.5" width="3" height="7.5" rx=".6"/><rect x="16.5" y="10.5" width="3" height="7.5" rx=".6"/></g><rect x="3" y="19" width="18" height="2.5" rx=".8" fill="#B91C1C"/>',
    lab: lg("cb1", "#C4B5FD", "#8B5CF6") + '<path d="M9 2.5h6v1.8h-1v4.8l5.6 9.6A2 2 0 0 1 17.9 21.5H6.1a2 2 0 0 1-1.7-2.8L10 9.1V4.3H9z" fill="url(#cb1)"/><path d="M6.6 15h10.8l1.9 3.4a1.3 1.3 0 0 1-1.1 2H5a1.3 1.3 0 0 1-1.1-2z" fill="#7C3AED"/><circle cx="10" cy="17.6" r="1" fill="#fff" opacity=".85"/><circle cx="13.6" cy="18.6" r=".7" fill="#fff" opacity=".75"/>',
    gear: gear("co1", "#FDBA74", "#EA580C", "#FFF7ED"),
    settings: gear("cse", "#CBD5E1", "#64748B", "#F8FAFC"),
    scale: lg("cs1", "#5EEAD4", "#14B8A6") + '<path d="M12 3v17M5 7h14" fill="none" stroke="#0F766E" stroke-width="2" stroke-linecap="round"/><path d="M2.5 13.5 5 7.5l2.5 6zM16.5 13.5 19 7.5l2.5 6z" fill="url(#cs1)"/><path d="M2.5 13.5h5a2.5 2.5 0 0 1-5 0zM16.5 13.5h5a2.5 2.5 0 0 1-5 0z" fill="#0D9488"/><rect x="8" y="19.5" width="8" height="2" rx="1" fill="#0F766E"/>',
    bot: lg("ca1", "#5EEAD4", "#0D9488") + '<path d="M12 7V4.4" stroke="#0F766E" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="3.4" r="1.6" fill="#F59E0B"/><rect x="1.8" y="11.5" width="2.4" height="5" rx="1" fill="#0F766E"/><rect x="19.8" y="11.5" width="2.4" height="5" rx="1" fill="#0F766E"/><rect x="4" y="7" width="16" height="13" rx="4" fill="url(#ca1)"/><rect x="7" y="10.5" width="10" height="5.5" rx="2.7" fill="#134E4A"/><circle cx="9.8" cy="13.2" r="1.2" fill="#5EEAD4"/><circle cx="14.2" cy="13.2" r="1.2" fill="#5EEAD4"/>',
    academy: lg("cc1", "#60A5FA", "#1D4ED8") + '<path d="M6 11.5v4.3c3.3 2.7 8.7 2.7 12 0v-4.3L12 14.5z" fill="#1E3A8A"/><path d="M12 4 1.5 9 12 14l10.5-5z" fill="url(#cc1)"/><path d="M21.5 9.5v5.5" stroke="#F59E0B" stroke-width="1.6" stroke-linecap="round"/><circle cx="21.5" cy="15.6" r="1.3" fill="#F59E0B"/>',
    quiz: lg("cq1", "#4ADE80", "#16A34A") + '<circle cx="12" cy="12" r="10" fill="url(#cq1)"/><path d="M9.2 9.3a2.9 2.9 0 1 1 4.2 2.6c-.9.5-1.4 1.1-1.4 2.1v.4" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="17.6" r="1.3" fill="#fff"/>',
    swipe: lg("cw1", "#FB7185", "#E11D48") + '<rect x="3" y="5" width="11" height="15" rx="2" transform="rotate(-12 8.5 12.5)" fill="#F9A8D4"/><rect x="9" y="4" width="11" height="15" rx="2" transform="rotate(8 14.5 11.5)" fill="url(#cw1)"/><path d="M14.5 9.2c-.9-1.2-3-.6-2.7 1 .3 1.4 2.7 2.8 2.7 2.8s2.4-1.4 2.7-2.8c.3-1.6-1.8-2.2-2.7-1z" fill="#fff"/>',
    profile: lg("cp1", "#A78BFA", "#7C3AED") + '<circle cx="12" cy="7.5" r="4.5" fill="url(#cp1)"/><path d="M3.5 21a8.5 8.5 0 0 1 17 0z" fill="url(#cp1)"/>',
    crown: lg("cr1", "#FDE68A", "#F59E0B") + '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-1.8 10.5H4.8z" fill="url(#cr1)"/><rect x="4.8" y="18.5" width="14.4" height="2.6" rx="1" fill="#B45309"/><circle cx="3" cy="7.5" r="1.4" fill="#F59E0B"/><circle cx="12" cy="4.5" r="1.4" fill="#F59E0B"/><circle cx="21" cy="7.5" r="1.4" fill="#F59E0B"/>',
    chart: lg("cch", "#FB923C", "#F97316") + '<rect x="3" y="12" width="4.5" height="9" rx="1.2" fill="#FDBA74"/><rect x="9.75" y="7" width="4.5" height="14" rx="1.2" fill="url(#cch)"/><rect x="16.5" y="3" width="4.5" height="18" rx="1.2" fill="#EA580C"/>',
    wallet: lg("cwl", "#60A5FA", "#2563EB") + '<path d="M4 7.5 15.5 3.3a1.5 1.5 0 0 1 2 1.4V7.5" fill="#93C5FD"/><rect x="2.5" y="7" width="19" height="14" rx="3" fill="url(#cwl)"/><rect x="15" y="11.5" width="7" height="5" rx="2" fill="#1E40AF"/><circle cx="17.5" cy="14" r="1.1" fill="#FDE68A"/>',
    star: lg("cst", "#FDE047", "#F59E0B") + '<path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5-4.9-4.5 6.6-.8z" fill="url(#cst)" stroke="#F59E0B" stroke-width=".8" stroke-linejoin="round"/>',
    trending: lg("ctr", "#C084FC", "#7C3AED", 1) + '<path d="M2.5 17.5 9 11l4 4 8-8" fill="none" stroke="url(#ctr)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.5 6.5H21V12" fill="none" stroke="#7C3AED" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    news: lg("cnw", "#FB923C", "#EA580C") + '<path d="M18.5 8h2a1 1 0 0 1 1 1v9.5a2 2 0 0 1-2 2h-1" fill="#FDBA74"/><rect x="2.5" y="4" width="16" height="16.5" rx="2" fill="url(#cnw)"/><rect x="5" y="7" width="5" height="4.5" rx=".6" fill="#fff"/><path d="M12 8h4M12 10.5h4M5 14h11M5 17h11" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>',
    trophy: lg("cty", "#FDE68A", "#F59E0B") + '<path d="M7 5H4.2a.7.7 0 0 0-.7.8C3.8 8.7 5.3 10.5 7.6 10.8M17 5h2.8a.7.7 0 0 1 .7.8c-.3 2.9-1.8 4.7-4.1 5" fill="none" stroke="#F59E0B" stroke-width="1.6"/><path d="M7 3.5h10v5a5 5 0 0 1-10 0z" fill="url(#cty)"/><rect x="10.8" y="13" width="2.4" height="4" fill="#D97706"/><rect x="7.5" y="17" width="9" height="3.5" rx="1" fill="#92400E"/>',
    flame: lg("cfl", "#FB923C", "#DC2626") + '<path d="M12 22c4.4 0 7.5-3.1 7.5-7.3 0-4.2-3-6.4-4.2-9.7-1.2 2.1-2.4 3.1-3.8 3.5C11.8 6.4 11 4.2 9 2c.1 4.1-5.5 6.6-5.5 12.7C3.5 18.9 7.6 22 12 22z" fill="url(#cfl)"/><path d="M12 22c-2 0-3.5-1.5-3.5-3.5 0-2.3 2-3.4 2.7-5.5 1.6 1.4 4.3 2.9 4.3 5.7 0 1.9-1.5 3.3-3.5 3.3z" fill="#FDE047"/>',
    target: lg("ctg", "#F87171", "#DC2626") + '<circle cx="12" cy="12" r="10" fill="#FCA5A5"/><circle cx="12" cy="12" r="7" fill="#fff"/><circle cx="12" cy="12" r="4.5" fill="url(#ctg)"/><circle cx="12" cy="12" r="1.8" fill="#fff"/>',
    dashboard: lg("cda", "#F87171", "#34D399", 1) + '<path d="M2.8 16.5a9.2 9.2 0 0 1 18.4 0" fill="none" stroke="url(#cda)" stroke-width="3.8" stroke-linecap="round"/><path d="M12 16.5l4.6-5.6" stroke="#0E0E10" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="16.5" r="2.3" fill="#0E0E10"/>',
    shield: lg("csh", "#60A5FA", "#1D4ED8") + '<path d="M12 2.5 20 5.5v6c0 5-3.4 8.9-8 10.5-4.6-1.6-8-5.5-8-10.5v-6z" fill="url(#csh)"/><path d="m8.5 12 2.5 2.5 4.8-5" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    book: lg("cbk", "#93C5FD", "#3B82F6") + '<path d="M3 5.5C5.5 4 9 4 12 6v14c-3-2-6.5-2-9-.5z" fill="url(#cbk)"/><path d="M21 5.5C18.5 4 15 4 12 6v14c3-2 6.5-2 9-.5z" fill="#2563EB"/>',
    users: lg("cus", "#FDBA74", "#F97316") + '<circle cx="8.5" cy="8" r="3.6" fill="url(#cus)"/><path d="M1.8 20a6.7 6.7 0 0 1 13.4 0z" fill="url(#cus)"/><circle cx="16.8" cy="9" r="3" fill="#A78BFA"/><path d="M14.6 13.6A5.8 5.8 0 0 1 22.4 19h-5.6c0-2-.8-3.9-2.2-5.4z" fill="#7C3AED"/>',
    coins: lg("ccn", "#FDE68A", "#F59E0B") + '<ellipse cx="9" cy="16" rx="6.5" ry="3" fill="#D97706"/><ellipse cx="9" cy="14.5" rx="6.5" ry="3" fill="url(#ccn)"/><ellipse cx="15" cy="9.5" rx="6.5" ry="3" fill="#D97706"/><ellipse cx="15" cy="8" rx="6.5" ry="3" fill="url(#ccn)"/>',
    bell: lg("cbe", "#FDE68A", "#F59E0B") + '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.8 2.2H4.2z" fill="url(#cbe)"/><path d="M10 20a2 2 0 0 0 4 0z" fill="#B45309"/>',
    brain: lg("cbr", "#F9A8D4", "#DB2777") + '<path d="M11.4 4.2A3.3 3.3 0 0 0 5 5.6a3.3 3.3 0 0 0-1.6 5.6 3.6 3.6 0 0 0 2.3 6 3.4 3.4 0 0 0 5.7 1.2zM12.6 4.2A3.3 3.3 0 0 1 19 5.6a3.3 3.3 0 0 1 1.6 5.6 3.6 3.6 0 0 1-2.3 6 3.4 3.4 0 0 1-5.7 1.2z" fill="url(#cbr)"/>',
    rocket: lg("crk", "#CBD5E1", "#64748B") + '<path d="M14 3.5c3.5-.8 6.3-.3 6.5 0 .3.2.8 3-0 6.5L13.5 17 7 10.5z" fill="url(#crk)"/><circle cx="15" cy="9" r="2" fill="#38BDF8"/><path d="M7 10.5 3.5 10l3-4h4.5zM13.5 17l.5 3.5 4-3v-4.5z" fill="#EF4444"/><path d="M6 15.5c-1.6.6-2.4 2.3-2.5 5 2.7-.1 4.4-.9 5-2.5z" fill="#F59E0B"/>',
    compass: lg("cco", "#7DD3FC", "#0284C7") + '<circle cx="12" cy="12" r="10" fill="url(#cco)"/><circle cx="12" cy="12" r="7.6" fill="#E0F2FE"/><path d="M12 5.5 14 12h-4z" fill="#EF4444"/><path d="M12 18.5 10 12h4z" fill="#334155"/><circle cx="12" cy="12" r="1.3" fill="#0F172A"/>',
    clock: lg("cck", "#A5B4FC", "#4F46E5") + '<circle cx="12" cy="12" r="10" fill="url(#cck)"/><circle cx="12" cy="12" r="7.5" fill="#EEF2FF"/><path d="M12 7.5V12l3 2" fill="none" stroke="#3730A3" stroke-width="2" stroke-linecap="round"/>',
    sliders: lg("csl", "#5EEAD4", "#0D9488") + '<rect x="2.5" y="3" width="19" height="18" rx="4" fill="url(#csl)"/><path d="M7 7v10M12 7v10M17 7v10" stroke="#fff" stroke-opacity=".45" stroke-width="1.6" stroke-linecap="round"/><circle cx="7" cy="14" r="2" fill="#fff"/><circle cx="12" cy="9" r="2" fill="#FDE68A"/><circle cx="17" cy="12.5" r="2" fill="#fff"/>',
    flag: lg("cfg", "#F87171", "#DC2626") + '<path d="M5 3v18.5" stroke="#475569" stroke-width="2" stroke-linecap="round"/><path d="M5.5 4h13l-3 4.5 3 4.5h-13z" fill="url(#cfg)"/>',
    lock: lg("clk", "#FDE68A", "#F59E0B") + '<path d="M7.5 10.5V8a4.5 4.5 0 0 1 9 0v2.5" fill="none" stroke="#64748B" stroke-width="2.2"/><rect x="4" y="10" width="16" height="11.5" rx="3" fill="url(#clk)"/><circle cx="12" cy="15" r="1.7" fill="#92400E"/><path d="M12 15.5v2.5" stroke="#92400E" stroke-width="1.6" stroke-linecap="round"/>',
    moon: lg("cmo", "#FDE68A", "#EAB308") + '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" fill="url(#cmo)"/><circle cx="10" cy="13" r="1.3" fill="#CA8A04" opacity=".6"/><circle cx="13" cy="17" r=".9" fill="#CA8A04" opacity=".6"/>',
    award: lg("caw", "#FDE68A", "#F59E0B") + '<path d="M8 13.5 6 22l6-3 6 3-2-8.5z" fill="#DC2626"/><circle cx="12" cy="9" r="7" fill="url(#caw)"/><circle cx="12" cy="9" r="4.5" fill="#FEF3C7"/><path d="m12 6.5.9 1.8 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" fill="#D97706"/>',
    eye: lg("cey", "#93C5FD", "#2563EB") + '<path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z" fill="#EFF6FF" stroke="#BFDBFE"/><circle cx="12" cy="12" r="4.2" fill="url(#cey)"/><circle cx="12" cy="12" r="1.8" fill="#0F172A"/><circle cx="13.3" cy="10.7" r=".8" fill="#fff"/>',
    sprout: lg("csp", "#86EFAC", "#16A34A") + '<path d="M12 21v-8" stroke="#15803D" stroke-width="2.2" stroke-linecap="round"/><path d="M12 13C12 8 8.5 5 3.5 5c0 5 3.5 8 8.5 8z" fill="url(#csp)"/><path d="M12 11c0-4 3-6.5 8-6.5 0 4-3 6.5-8 6.5z" fill="#22C55E"/><path d="M6 21h12" stroke="#A16207" stroke-width="2.2" stroke-linecap="round"/>',
    waves: lg("cwv", "#7DD3FC", "#0284C7") + '<path d="M2 9c2.5-2 5-2 7.5 0s5 2 7.5 0 3.3-1.6 5 0v12.5H2z" fill="url(#cwv)"/><path d="M2 14c2.5-2 5-2 7.5 0s5 2 7.5 0 3.3-1.6 5 0" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.5"/>',
    map: lg("cmp", "#86EFAC", "#22C55E") + '<path d="M2.5 5.5 8.5 3l7 2.5 6-2.5v15.5l-6 2.5-7-2.5-6 2.5z" fill="url(#cmp)"/><path d="M8.5 3v15.5M15.5 5.5V21" stroke="#15803D" stroke-opacity=".5" stroke-width="1.2"/><path d="M12.5 8.5a2 2 0 1 1 4 0c0 1.6-2 3.6-2 3.6s-2-2-2-3.6z" fill="#EF4444"/>',
    layers: lg("cly", "#A5B4FC", "#6366F1") + '<path d="M12 13.5 2 9l10-4.5L22 9z" fill="url(#cly)"/><path d="M4.2 11.5 2 12.5l10 4.5 10-4.5-2.2-1L12 15z" fill="#818CF8"/><path d="M4.2 15 2 16l10 4.5L22 16l-2.2-1L12 18.5z" fill="#4F46E5"/>',
    key: lg("cky", "#FDE68A", "#F59E0B") + '<circle cx="8" cy="12" r="5.5" fill="url(#cky)"/><circle cx="7" cy="12" r="1.8" fill="#FFFBEB"/><path d="M13 11h9v2.6h-2v2.4h-2.6v-2.4H13z" fill="#D97706"/>',
    virus: lg("cvi", "#86EFAC", "#16A34A") + '<g stroke="#15803D" stroke-width="1.8" stroke-linecap="round"><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/></g><circle cx="12" cy="12" r="6.2" fill="url(#cvi)"/><circle cx="10" cy="10.5" r="1.2" fill="#BBF7D0"/><circle cx="14" cy="13.5" r="1.6" fill="#BBF7D0"/>',
    merge: lg("cmg", "#C4B5FD", "#7C3AED") + '<path d="M6 3v6c0 3 6 3.5 6 7v5M18 3v6c0 3-6 3.5-6 7" fill="none" stroke="url(#cmg)" stroke-width="3" stroke-linecap="round"/><circle cx="6" cy="3.5" r="2" fill="#7C3AED"/><circle cx="18" cy="3.5" r="2" fill="#7C3AED"/>',
    yen: lg("cyn", "#FDE68A", "#F59E0B") + '<circle cx="12" cy="12" r="10" fill="url(#cyn)"/><path d="m8 6.5 4 5.5 4-5.5M12 12v6M8.5 12.5h7M8.5 15.5h7" fill="none" stroke="#92400E" stroke-width="2" stroke-linecap="round"/>',
    vote: lg("cvo", "#93C5FD", "#2563EB") + '<rect x="3" y="11" width="18" height="10" rx="2" fill="url(#cvo)"/><rect x="7.5" y="3" width="9" height="11" rx="1.2" fill="#fff" stroke="#BFDBFE"/><path d="m9.5 8 2 2 3.5-4" fill="none" stroke="#16A34A" stroke-width="2" stroke-linecap="round"/><rect x="6" y="13" width="12" height="1.6" rx=".8" fill="#1E3A8A"/>',
    receipt: lg("crc", "#E2E8F0", "#94A3B8") + '<path d="M5 2.5h14v19l-2.3-1.6-2.4 1.6-2.3-1.6-2.3 1.6-2.4-1.6L5 21.5z" fill="url(#crc)"/><path d="M8 7h8M8 10.5h8M8 14h5" stroke="#475569" stroke-width="1.6" stroke-linecap="round"/>',
    magnet: lg("cmn", "#F87171", "#DC2626") + '<path d="M4 4h5v8a3 3 0 0 0 6 0V4h5v8a8 8 0 0 1-16 0z" fill="url(#cmn)"/><path d="M4 4h5v3.5H4zM15 4h5v3.5h-5z" fill="#E2E8F0"/>',
    skull: lg("csk", "#F1F5F9", "#94A3B8") + '<path d="M12 2.5c-5 0-8.5 3.4-8.5 8 0 2.8 1.4 4.8 3.5 5.9V20a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-3.6c2.1-1.1 3.5-3.1 3.5-5.9 0-4.6-3.5-8-8.5-8z" fill="url(#csk)"/><circle cx="8.8" cy="11" r="2.2" fill="#1E293B"/><circle cx="15.2" cy="11" r="2.2" fill="#1E293B"/><path d="M10 18v3M14 18v3" stroke="#64748B" stroke-width="1.4"/>',
    lifebuoy: lg("clb", "#FCA5A5", "#DC2626") + '<circle cx="12" cy="12" r="10" fill="#fff" stroke="#E2E8F0"/><path d="M12 2a10 10 0 0 1 7.1 2.9L15.5 8.5A5 5 0 0 0 12 7zM21.9 12a10 10 0 0 1-2.9 7.1l-3.5-3.6A5 5 0 0 0 17 12zM12 22a10 10 0 0 1-7.1-2.9l3.6-3.6A5 5 0 0 0 12 17zM2 12a10 10 0 0 1 2.9-7.1l3.6 3.6A5 5 0 0 0 7 12z" fill="url(#clb)"/><circle cx="12" cy="12" r="4.4" fill="none" stroke="#E2E8F0"/>',
    play: lg("cpl", "#86EFAC", "#16A34A") + '<circle cx="12" cy="12" r="10" fill="url(#cpl)"/><path d="M10 8v8l6.2-4z" fill="#fff"/>',
  };
  // Le menu et la barre du bas utilisent ces équivalents en couleur
  const NAVC = { zap: "briefcase", ai: "bot", layers: "gear", missions: "bank", lab: "lab" };
  M.hasColorIcon = (n, nav) => !!C[(nav && NAVC[n]) || n];
  M.cicon = (name, cls = "", nav) => { const k = (nav && NAVC[name]) || name; return C[k] ? `<svg class="ic cic ${cls}" aria-hidden="true"><use href="#c-${k}"/></svg>` : M.icon(name, cls); };
  const cinema = () => document.documentElement.getAttribute("data-theme") === "cinema";
  // Passe les icônes des titres, du menu et des vignettes en couleur (thème Ivoire & Or seulement)
  const CSEL = ".nav [data-icon], .mtab [data-icon], h1 > svg.ic, h2 > svg.ic, h3 > svg.ic, h4 > svg.ic, .eyebrow > svg.ic, .fc-art > svg.ic, .cic-on svg.ic, .tile-ic > svg.ic, .m-emoji > svg.ic, .c-emoji > svg.ic, .u-e > svg.ic, .al-e > svg.ic, .nw-ic > svg.ic, .ei > svg.ic, .qnode > svg.ic, .db-ic > svg.ic, .ph-art svg.ic, .pd-crown > svg.ic, .rk-empty > svg.ic";
  M.colorIcons = root => {
    if (!cinema() || !root || !root.querySelectorAll) return;
    const list = root.matches && root.matches(CSEL) ? [root] : [];
    root.querySelectorAll(CSEL).forEach(e => list.push(e));
    list.forEach(el => {
      if (el.dataset && el.dataset.icon) { if (M.hasColorIcon(el.dataset.icon, true) && !el.querySelector(".cic")) el.innerHTML = M.cicon(el.dataset.icon, "", true); return; }
      const u = el.querySelector("use"); if (!u) return;
      const h = u.getAttribute("href") || "", n = h.replace("#i-", "");
      if (h.startsWith("#i-") && C[n]) { u.setAttribute("href", "#c-" + n); el.classList.add("cic"); }
    });
  };
  const csprite = '<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">' +
    Object.entries(C).map(([k, v]) => `<symbol id="c-${k}" viewBox="0 0 24 24"><g stroke="none">${v}</g></symbol>`).join("") + "</svg>";

  // Après un changement de thème : icônes du menu remises au trait, puis en couleur si besoin
  M.refreshIcons = () => {
    if (!document.body) return;
    document.querySelectorAll("[data-icon]").forEach(el => { el.innerHTML = M.icon(el.dataset.icon); });
    M.colorIcons(document.body);
  };

  document.addEventListener("DOMContentLoaded", () => {
    document.body.insertAdjacentHTML("afterbegin", sprite + csprite);
    M.deEmoji(document.body);
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { M.deEmoji(n); if (n.nodeType === 1) M.colorIcons(n); }))).observe(document.body, { childList: true, subtree: true });
    // Remplace les emojis des zones marquées data-icon par l'icône vectorielle
    document.querySelectorAll("[data-icon]").forEach(el => { el.innerHTML = M.icon(el.dataset.icon); });
    M.colorIcons(document.body);
    document.querySelectorAll("[data-logo]").forEach(el => { el.innerHTML = M.logoSVG(+el.dataset.logo || 32); });
  });
})();
