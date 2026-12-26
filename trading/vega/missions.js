/* Missions guidées de Vega : des exercices pas à pas, vérifiés automatiquement dans le simulateur.
   Chaque mission a des étapes ; une étape se coche toute seule quand l'action est faite (onglet ouvert,
   demande traitée, couverture passée, delta ramené sous un seuil…). La progression est gardée dans
   localStorage « vega:missions ». Si Vega est ouvert dans QUANTORA, chaque mission réussie rapporte de l'XP.
   Lit l'état du simulateur (state, computeBookGreeks, myRFQState, snapshots…) sans jamais le modifier,
   sauf la mission « annonce », qui déclenche un événement macro à la demande du joueur. */
(function () {
  'use strict';
  var KEY = 'vega:missions';
  var save = {};
  try { save = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { save = {}; }
  var L = window.vegaL || function (s) { return s; };
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }

  // ---------- Journal des actions du joueur (en enveloppant les fonctions du simulateur) ----------
  var ev = { tabs: {}, calls: {} };
  function mark(name) { ev.calls[name] = (ev.calls[name] || 0) + 1; ev.calls[name + '@'] = Date.now(); }
  function wrap(name, after) {
    var f = window[name]; if (typeof f !== 'function' || f.__vm) return;
    var g = function () { var r = f.apply(this, arguments); try { mark(name); after && after(arguments); } catch (e) {} return r; };
    g.__vm = true; window[name] = g;
  }
  function hook() {
    wrap('showTab', function (a) { ev.tabs[a[0]] = Date.now(); });
    // Le scénario « panique » : spot −1 % et vol +1 point en même temps
    wrap('runWhatIf', function () { var a = document.getElementById('wi-spot'), v = document.getElementById('wi-vol'); if (a && v && +a.value === -1 && +v.value === 1) mark('whatifPanic'); });
    ['explainBook', 'showEODReport', 'updatePricer', 'addPricerToBook', 'takeSnapshot', 'deltaHedge', 'manualHedge', 'executeSpotHedge'].forEach(function (n) { wrap(n); });
  }

  // ---------- Lecture de l'état du simulateur ----------
  function S() { try { return state; } catch (e) { return null; } }
  function delta() { try { return computeBookGreeks().totals.delta; } catch (e) { return NaN; } }
  function n(x) { return x ? x.length : 0; }
  function rfqs() { var s = S(); return s ? n(s.rfqHistory) : 0; }
  function hedges() { var s = S(); return s ? n(s.hedgeHistory) : 0; }
  function book() { var s = S(); return s ? n(s.book) : 0; }
  function taker() { try { return myRFQState.takerTrades; } catch (e) { return []; } }
  function snaps() { try { return snapshots.length; } catch (e) { return 0; } }
  function fmtM(x) { return (Math.abs(x) / 1e6).toFixed(2).replace('.', ',') + L(' M€'); }
  function since(name, t0) { return (ev.calls[name + '@'] || 0) >= t0; }
  function tabSince(t, t0) { return (ev.tabs[t] || 0) >= t0; }

  // Chaque mission : start() mémorise le point de départ ; chaque étape a un test check(base) et une aide
  var MISSIONS = [
    {
      id: 'tour', t: 'Le tour du desk', lvl: 'Découverte', xp: 20, lesson: ['vg-marche', 0],
      intro: "Repère les quatre écrans que tu utiliseras tout le temps.",
      start: function () { return { t0: Date.now() }; },
      steps: [
        { d: "Ouvre l'onglet Marché et repère le régime dans la barre du haut.", ok: function (b) { return tabSince('market', b.t0); } },
        { d: "Ouvre Surface de vol : regarde le smile et le risk reversal.", ok: function (b) { return tabSince('volsurface', b.t0); } },
        { d: "Ouvre Positions et clique sur « EXPLIQUER LE BOOK » en haut.", ok: function (b) { return since('explainBook', b.t0); } },
        { d: "Ouvre Grecques : repère la case la plus rouge de la carte de chaleur.", ok: function (b) { return tabSince('greeks', b.t0); } }
      ]
    },
    {
      id: 'rfq', t: 'Ta première cotation', lvl: 'Débutant', xp: 40, lesson: ['vg-rfq', 1],
      intro: "Réponds à des clients : juste valeur + écart, et attention au sens.",
      start: function () { return { r: rfqs() }; },
      steps: [
        { d: "Ouvre Demandes clients et clique sur « FAIRE VENIR UN CLIENT ».", ok: function () { var s = S(); return !!(s && (s.rfqActive || 0)); }, sticky: true },
        { d: "Traite 3 demandes (envoie un prix ou passe).", ok: function (b) { return rfqs() - b.r >= 3; }, prog: function (b) { return Math.min(3, rfqs() - b.r) + ' / 3'; } },
        { d: "Gagne au moins une demande avec une marge positive (ton prix meilleur que la juste valeur pour toi).", ok: function (b) {
            var s = S(); if (!s) return false; var k = rfqs() - b.r;
            for (var i = 0; i < k && i < s.rfqHistory.length; i++) { var r = s.rfqHistory[i]; if (r.result === 'WON' && r.pnlEdge > 0) return true; }
            return false; } }
      ]
    },
    {
      id: 'hedge', t: 'Neutraliser le delta', lvl: 'Débutant', xp: 40, lesson: ['vg-couverture', 0],
      intro: "Ton book de départ est très acheteur d'euros. Ramène-le près de zéro.",
      start: function () { return { h: hedges(), t0: Date.now() }; },
      steps: [
        { d: "Ouvre l'onglet Couverture.", ok: function (b) { return tabSince('hedging', b.t0); } },
        { d: "Passe une couverture au comptant (50 % ou tout le delta).", ok: function (b) { return hedges() > b.h; } },
        { d: "Ramène le delta net sous 500 000 €.", ok: function () { return Math.abs(delta()) < 5e5; }, prog: function () { return L('delta : ') + fmtM(delta()); } }
      ]
    },
    {
      id: 'pricer', t: 'Pricer une option', lvl: 'Intermédiaire', xp: 40, lesson: ['vg-pricer', 2],
      intro: "Calcule le juste prix d'une option, ajoute-la au book et observe son effet.",
      start: function () { return { t0: Date.now(), bk: book() }; },
      steps: [
        { d: "Ouvre le Calculateur.", ok: function (b) { return tabSince('pricer', b.t0); } },
        { d: "Change un paramètre (strike, échéance, vol…) et regarde la prime et les grecques bouger.", ok: function (b) { return since('updatePricer', b.t0) && (ev.tabs.pricer || 0) < (ev.calls['updatePricer@'] || 0); } },
        { d: "Clique sur « + AJOUTER AU BOOK ».", ok: function (b) { return book() > b.bk; } },
        { d: "Ouvre Grecques et vois comment ton risque a changé.", ok: function (b) { return book() > b.bk && (ev.tabs.greeks || 0) > (ev.calls['addPricerToBook@'] || Infinity); } }
      ]
    },
    {
      id: 'taker', t: 'Côté client', lvl: 'Intermédiaire', xp: 40, lesson: ['vg-taker', 1],
      intro: "Demande des prix à trois banques et exécute au meilleur prix.",
      start: function () { return { k: n(taker()), t0: Date.now() }; },
      steps: [
        { d: "Ouvre Mes demandes.", ok: function (b) { return tabSince('myrfq', b.t0); } },
        { d: "Clique sur « DEMANDER DES PRIX AUX BANQUES » puis exécute chez une banque.", ok: function (b) { return n(taker()) > b.k; } },
        { d: "Exécute un trade à moins de 3 pips de la juste valeur (choisis le meilleur prix).", ok: function (b) {
            var t = taker(), k = n(t) - b.k;
            for (var i = 0; i < k; i++) if (Math.abs((t[i].price - t[i].fv) * 1e4) < 3) return true;
            return false; } }
      ]
    },
    {
      id: 'scenario', t: 'Préparer un choc', lvl: 'Intermédiaire', xp: 40, lesson: ['vg-couverture', 3],
      intro: "La routine d'un pro avant une annonce : photo, scénario, bilan.",
      start: function () { return { s: snaps(), t0: Date.now() }; },
      steps: [
        { d: "Prends une PHOTO de ton book (barre du haut).", ok: function (b) { return snaps() > b.s; } },
        { d: "Clique sur « ET SI ? » et teste « spot −1 % » avec « vol +1 ».", ok: function (b) { return since('whatifPanic', b.t0); } },
        { d: "Ouvre le RAPPORT DU JOUR et lis d'où vient ton P&L.", ok: function (b) { return since('showEODReport', b.t0); } }
      ]
    },
    {
      id: 'macro', t: "Survivre à une annonce", lvl: 'Avancé', xp: 60, lesson: ['vg-cas', 0],
      intro: "Les chiffres de l'inflation américaine arrivent. Prépare ton book, encaisse le choc, recouvre-toi.",
      start: function () { return { fired: 0, h: hedges() }; },
      steps: [
        { d: "Avant l'annonce : ramène ton delta sous 1 000 000 €.", ok: function (b) { return b.fired ? true : Math.abs(delta()) < 1e6; }, prog: function () { return L('delta : ') + fmtM(delta()); } },
        { d: "Déclenche l'annonce avec le bouton ci-dessous.", ok: function (b) { return !!b.fired; }, action: 'fire' },
        { d: "Après le choc, recouvre-toi : delta sous 500 000 €.", ok: function (b) { return b.fired && hedges() > b.hAfter && Math.abs(delta()) < 5e5; }, prog: function () { return L('delta : ') + fmtM(delta()); } },
        { d: "Ouvre Analyse du P&L : quelle grecque a le plus pesé ?", ok: function (b) { return b.fired && (ev.tabs.pnl || 0) > b.fired; } }
      ]
    },
    {
      id: 'scalp', t: 'Gamma scalping', lvl: 'Avancé', xp: 60, lesson: ['vg-couverture', 2],
      intro: "Achète de la convexité et encaisse-la en recouvrant ton delta quand le spot bouge.",
      start: function () { return { bk: book(), h: hedges() }; },
      steps: [
        { d: "Dans le Calculateur, ACHÈTE une option (côté achat) et ajoute-la au book.", ok: function (b) { var s = S(); if (!s || book() <= b.bk) return false; for (var i = b.bk; i < s.book.length; i++) if (s.book[i].side === 'long') return true; return false; }, sticky: true },
        { d: "Couvre ton delta au comptant.", ok: function (b) { if (hedges() > b.h) { if (!b.spot0) { var s = S(); b.spot0 = s ? s.spot : 0; b.h1 = hedges(); } return true; } return false; }, sticky: true },
        { d: "Attends que le spot bouge d'au moins 15 pips, puis recouvre.", ok: function (b) { var s = S(); return !!(b.spot0 && s && hedges() > b.h1 && Math.abs(s.spot - b.spot0) >= 0.0015); },
          prog: function (b) { var s = S(); return b.spot0 && s ? L('écart : ') + (Math.abs(s.spot - b.spot0) * 1e4).toFixed(1) + L(' pips') : ''; } }
      ]
    },
    {
      id: 'day', t: 'Une journée complète', lvl: 'Avancé', xp: 100, lesson: ['vg-coach', 2],
      intro: "Tout ensemble : coter, couvrir, garder son risque, faire le bilan.",
      start: function () { return { r: rfqs(), h: hedges() }; },
      steps: [
        { d: "Traite 5 demandes clients.", ok: function (b) { return rfqs() - b.r >= 5; }, prog: function (b) { return Math.min(5, rfqs() - b.r) + ' / 5'; } },
        { d: "Fais au moins 2 couvertures.", ok: function (b) { return hedges() - b.h >= 2; }, prog: function (b) { return Math.min(2, hedges() - b.h) + ' / 2'; } },
        { d: "Termine avec un delta net sous 1 000 000 €.", ok: function (b) { var k = rfqs() - b.r >= 5 && Math.abs(delta()) < 1e6; if (k && !b.t3) b.t3 = Date.now(); return k; }, prog: function () { return L('delta : ') + fmtM(delta()); } },
        { d: "Ouvre le RAPPORT DU JOUR.", ok: function (b) { return !!b.t3 && (ev.calls['showEODReport@'] || 0) > b.t3; } }
      ]
    }
  ];

  if (window.vegaRuTexts) MISSIONS.forEach(function (m) { var x = window.vegaRuTexts.missions[m.id]; if (!x) return; m.t = x[0]; m.lvl = x[1]; m.intro = x[2]; m.steps.forEach(function (s, k) { if (x[3][k]) s.d = x[3][k]; }); });

  // ---------- Moteur ----------
  var cur = null;   // { m, base, done:[] }
  function get(id) { for (var i = 0; i < MISSIONS.length; i++) if (MISSIONS[i].id === id) return MISSIONS[i]; return null; }
  function begin(id) {
    var m = get(id); if (!m) return;
    cur = { m: m, base: m.start(), done: m.steps.map(function () { return false; }) };
    save.active = id; persist(); render(); open(true);
  }
  function fire() {
    if (!cur || cur.m.id !== 'macro' || cur.base.fired) return;
    try {
      var e = null; for (var i = 0; i < MACRO_EVENTS.length; i++) if (MACRO_EVENTS[i].name === 'US CPI Hot Print') e = MACRO_EVENTS[i];
      fireMacroEvent(e || MACRO_EVENTS[0]);
      cur.base.fired = Date.now(); cur.base.hAfter = hedges();
    } catch (err) { toast(L("L'annonce n'a pas pu être déclenchée.")); }
    tick();
  }
  function tick() {
    if (!cur) return;
    var changed = false, steps = cur.m.steps;
    for (var i = 0; i < steps.length; i++) {
      if (cur.done[i] && steps[i].sticky !== false) continue;
      if (i > 0 && !cur.done[i - 1]) break;   // les étapes se font dans l'ordre
      var ok = false; try { ok = !!steps[i].ok(cur.base); } catch (e) {}
      if (ok !== cur.done[i]) { cur.done[i] = ok; changed = true; }
    }
    if (cur.done.every(Boolean)) return finish();
    var nx = cur.done.indexOf(false); if (changed && nx > 0 && cur.done[nx - 1] && nx !== cur.said && QVoix.wants()) { cur.said = nx; QVoix.say([steps[nx].d], L('Missions du desk')); }
    if (changed || panelOpen()) render();
  }
  function finish() {
    var m = cur.m, first = !save[m.id];
    save[m.id] = { done: true, at: Date.now() }; save.active = null; persist();
    cur = null;
    toast(L('🎯 Mission réussie : ') + m.t + (first ? ' (+' + m.xp + ' XP)' : ''));
    try { if (first && window.parent !== window && window.parent.M && window.parent.M.addXP) window.parent.M.addXP(m.xp, L('mission Vega')); } catch (e) {}
    render(); open(true);
    if (QVoix.wants()) QVoix.say([L('Mission réussie')], L('Missions du desk'));
  }
  function quit() { cur = null; save.active = null; persist(); render(); QVoix.stop(); }
  function toast(msg) {
    try { if (window.parent !== window && window.parent.M && window.parent.M.toast) { window.parent.M.toast(msg); return; } } catch (e) {}
    try { if (typeof showNotif === 'function') { showNotif(msg, 'info'); return; } } catch (e) {}
  }

  // ---------- Interface ----------
  var ui, btn;
  function panelOpen() { return ui && ui.classList.contains('open'); }
  function open(v) { if (!ui) return; ui.classList.toggle('open', v == null ? !panelOpen() : v); if (panelOpen()) render(); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function render() {
    if (!ui) return;
    var doneN = MISSIONS.filter(function (m) { return save[m.id] && save[m.id].done; }).length;
    btn.textContent = L('🎯 Missions ') + doneN + '/' + MISSIONS.length;
    var h = '<div class="vm-head"><b>' + L('Missions du desk') + '</b><button type="button" class="vm-x" data-act="close" aria-label="' + L('Fermer') + '">×</button></div>';
    if (cur) {
      var m = cur.m;
      h += '<div class="vm-cur"><p class="vm-lvl">' + esc(m.lvl) + ' · +' + m.xp + ' XP</p><h4>' + esc(m.t) + '</h4><p class="vm-intro">' + esc(m.intro) + '</p><ol>';
      m.steps.forEach(function (s, i) {
        var st = cur.done[i] ? 'ok' : (i === 0 || cur.done[i - 1]) ? 'now' : '';
        var p = ''; try { p = s.prog && st === 'now' ? s.prog(cur.base) : ''; } catch (e) {}
        h += '<li class="' + st + '"><span>' + (cur.done[i] ? '✓' : i + 1) + '</span><div>' + esc(s.d) + (p ? '<small>' + esc(p) + '</small>' : '') +
          (s.action === 'fire' && st === 'now' ? '<button type="button" class="vm-go" data-act="fire">' + L('⚡ Déclencher l’annonce (inflation US)') + '</button>' : '') + '</div></li>';
      });
      h += '</ol><div class="vm-row"><button type="button" class="vm-link" data-act="say">🔊 ' + L('Écouter') + '</button><button type="button" class="vm-link" data-act="lesson">' + L('📖 La leçon') + '</button><button type="button" class="vm-link" data-act="quit">' + L('Abandonner') + '</button></div></div>';
    } else {
      h += '<p class="vm-intro">' + L('Des exercices guidés : chaque étape se coche toute seule quand tu la fais dans le desk.') + '</p><ul class="vm-list">';
      MISSIONS.forEach(function (m) {
        var d = save[m.id] && save[m.id].done;
        h += '<li><button type="button" data-act="start" data-id="' + m.id + '" class="' + (d ? 'done' : '') + '"><span>' + (d ? '✓' : '▶') + '</span><b>' + esc(m.t) + '</b><small>' + esc(m.lvl) + ' · ' + m.steps.length + L(' étapes · +') + m.xp + ' XP</small></button></li>';
      });
      h += '</ul>';
    }
    ui.querySelector('.vm-body').innerHTML = h;
  }
  function sayMission() { QVoix.say([cur.m.t, cur.m.intro].concat(cur.m.steps.map(function (s) { return s.d; })), L('Missions du desk')); }
  function build() {
    var css = document.createElement('style');
    css.textContent =
      '#vm-btn{position:fixed;right:14px;bottom:56px;z-index:9001;padding:7px 12px;border-radius:99px;border:1px solid var(--accent-yellow,#E8B84A);background:var(--bg-1,#14110d);color:var(--accent-yellow,#E8B84A);font:700 12px system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.35)}' +
      '#vm{position:fixed;right:14px;bottom:98px;z-index:9002;width:min(360px,calc(100vw - 28px));max-height:min(70vh,560px);overflow:auto;display:none;background:var(--bg-1,#14110d);color:var(--text-0,#f6efe4);border:1px solid var(--accent-yellow,#E8B84A);border-radius:12px;box-shadow:0 16px 50px rgba(0,0,0,.55);font:13px/1.45 system-ui,sans-serif}' +
      '#vm.open{display:block}.vm-body{padding:12px 14px}.vm-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}.vm-x{background:none;border:0;color:inherit;font-size:20px;cursor:pointer}' +
      '.vm-intro{color:var(--text-2,#a99d8c);margin:4px 0 10px}.vm-list{list-style:none;margin:0;padding:0;display:grid;gap:6px}' +
      '.vm-list button{width:100%;display:grid;grid-template-columns:22px 1fr;gap:2px 8px;text-align:left;padding:8px 10px;border-radius:8px;border:1px solid var(--border,#3a332a);background:var(--bg-2,#1c1813);color:inherit;cursor:pointer}' +
      '.vm-list button span{grid-row:span 2;color:var(--accent-yellow,#E8B84A);font-weight:700}.vm-list button small{color:var(--text-3,#93887a)}.vm-list button.done span{color:var(--accent-green,#3fb27f)}' +
      '.vm-lvl{margin:0;color:var(--accent-yellow,#E8B84A);font-size:11px;letter-spacing:.5px;text-transform:uppercase}.vm-cur h4{margin:2px 0 4px;font-size:16px}' +
      '.vm-cur ol{list-style:none;margin:0;padding:0;display:grid;gap:8px}.vm-cur li{display:grid;grid-template-columns:24px 1fr;gap:8px;opacity:.55}.vm-cur li.now,.vm-cur li.ok{opacity:1}' +
      '.vm-cur li>span{width:22px;height:22px;border-radius:50%;border:1px solid var(--border,#555);display:grid;place-items:center;font-size:11px;font-weight:700}' +
      '.vm-cur li.now>span{border-color:var(--accent-yellow,#E8B84A);color:var(--accent-yellow,#E8B84A)}.vm-cur li.ok>span{background:var(--accent-green,#3fb27f);border-color:transparent;color:#111}' +
      '.vm-cur small{display:block;color:var(--accent-yellow,#E8B84A);margin-top:2px}.vm-row{display:flex;gap:8px;margin-top:12px}' +
      '.vm-link,.vm-go{padding:6px 10px;border-radius:7px;border:1px solid var(--border,#3a332a);background:var(--bg-2,#1c1813);color:inherit;cursor:pointer;font:600 12px system-ui,sans-serif}' +
      '.vm-go{display:block;margin-top:6px;border-color:var(--accent-yellow,#E8B84A);color:var(--accent-yellow,#E8B84A)}';
    document.head.appendChild(css);
    btn = document.createElement('button'); btn.id = 'vm-btn'; btn.type = 'button'; btn.setAttribute('data-no-tr', '');
    btn.onclick = function () { open(); };
    ui = document.createElement('div'); ui.id = 'vm'; ui.setAttribute('data-no-tr', ''); ui.setAttribute('role', 'dialog'); ui.setAttribute('aria-label', L('Missions du desk'));
    ui.innerHTML = '<div class="vm-body"></div>';
    ui.addEventListener('click', function (e) {
      var t = e.target.closest('[data-act]'); if (!t) return;
      var a = t.dataset.act;
      if (a === 'close') open(false);
      else if (a === 'start') { begin(t.dataset.id); if (cur && QVoix.wants()) sayMission(); }
      else if (a === 'quit') quit();
      else if (a === 'fire') fire();
      else if (a === 'say' && cur) sayMission();
      else if (a === 'lesson' && cur && window.vegaOpenLesson) window.vegaOpenLesson(cur.m.lesson[0], cur.m.lesson[1]);
    });
    document.body.appendChild(btn); document.body.appendChild(ui);
    render();
  }

  function init() {
    hook(); build();
    if (save.active && get(save.active)) begin(save.active), open(false);
    setInterval(tick, 1000);
  }
  window.vegaMissions = { start: begin, open: function () { open(true); }, list: MISSIONS };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
