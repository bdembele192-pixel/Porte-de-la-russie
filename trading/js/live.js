/* Terminal live : vrais prix en temps réel, flux des transactions réelles, ticket d'ordre et position.
   Le ticket (M.ticket) et la carte de position (M.posCard) servent aussi aux missions. */
window.M = window.M || {};

(function () {
  const { $, $$, esc, pct } = M.u;

  /* Ticket d'ordre réutilisable.
     opts : { trader, price(), sym, maxLev, onOpen(tr) } */
  // Raisons proposées dans le journal du ticket
  const WHY = ["Tendance", "Support / résistance", "Cassure", "Actualité", "Intuition"];

  M.ticket = function (el, opts) {
    const cfg = M.state.settings;
    const cur = M.currency();
    const maxLev = Math.max(1, Math.min(opts.maxLev || 20, cfg.maxLev || 20));
    const st = { dir: 1, lev: 1 };
    el.innerHTML = `
      <div class="ticket">
        <div class="seg">
          <button class="seg-b long on" data-d="1" data-tip="long">▲ Long</button>
          <button class="seg-b short" data-d="-1" data-tip="short">▼ Short</button>
        </div>
        <label class="fld" data-tip="marge"><span>Mise</span>
          <span class="inp"><input type="number" id="t-amt" min="0" step="any" inputmode="decimal"><em>${cur.sym}</em></span></label>
        <div class="chips-row">${[10, 25, 50, 100].map(p => `<button class="mini" data-p="${p}" data-tip-text="Miser ${p} % du cash disponible.">${p}%</button>`).join("")}</div>
        <small class="muted" id="t-hint" style="margin-top:-6px">Tape le montant que tu veux, ou utilise les raccourcis.</small>
        <label class="fld" data-tip="levier"><span>Levier <b id="t-levv">×1</b></span>
          <input type="range" id="t-lev" min="1" max="${maxLev}" step="1" value="1"></label>
        <div class="two">
          <label class="fld" data-tip="stop-loss"><span>Stop-loss</span>
            <span class="inp"><input type="number" id="t-sl" min="0" step="0.1" value="${cfg.defSl}" inputmode="decimal"><em>%</em></span><small id="t-slp">–</small></label>
          <label class="fld" data-tip="take-profit"><span>Objectif</span>
            <span class="inp"><input type="number" id="t-tp" min="0" step="0.1" value="${cfg.defTp}" inputmode="decimal"><em>%</em></span><small id="t-tpp">–</small></label>
        </div>
        ${opts.journal ? `<div class="fld t-why" data-tip-text="Ton journal de trading : note pourquoi tu entres. Le coach compare ensuite tes raisons à tes résultats.">
          <span>Pourquoi ce trade ? <small>journal</small></span>
          <div class="why-chips">${WHY.map(w => `<button type="button" data-w="${w}">${w}</button>`).join("")}</div>
          <input type="text" id="t-why" maxlength="140" placeholder="Ex. : rebond sur le support, stop sous le dernier creux">
        </div>` : ""}
        <div class="riskbox" id="t-risk"></div>
        <button class="go long" id="t-go" data-tip-text="Envoie l'ordre au prix actuel du marché." data-tip-kbd="B = long · S = short">Acheter</button>
      </div>`;
    const amt = $("#t-amt", el), lev = $("#t-lev", el), sl = $("#t-sl", el), tp = $("#t-tp", el);
    const tr = opts.trader;
    const why = $("#t-why", el);
    let whyTag = "";
    $$(".why-chips button", el).forEach(b => b.onclick = () => {
      whyTag = whyTag === b.dataset.w ? "" : b.dataset.w;
      $$(".why-chips button", el).forEach(x => x.classList.toggle("on", x.dataset.w === whyTag));
    });

    function setDir(d) {
      st.dir = d;
      $$(".seg-b", el).forEach(b => b.classList.toggle("on", +b.dataset.d === d));
      const go = $("#t-go", el);
      go.className = "go " + (d > 0 ? "long" : "short");
      refresh();
    }
    $$(".seg-b", el).forEach(b => b.onclick = () => setDir(+b.dataset.d));
    // Le champ « Mise » est dans la devise d'affichage ; le moteur travaille en dollars.
    const toInput = usd => { const v = usd * cur.rate; return cur.dec ? Math.floor(v * 100) / 100 : Math.floor(v); };
    $$(".mini", el).forEach(b => b.onclick = () => { amt.value = toInput(tr.s.cash * (+b.dataset.p / 100) / (1 + M.FEE * st.lev)); refresh(); });
    lev.oninput = () => { st.lev = +lev.value; refresh(); };
    [amt, sl, tp].forEach(i => i.oninput = refresh);
    if (!amt.value) amt.value = toInput(tr.s.cash * 0.1);

    function calc() {
      const price = opts.price();
      const m = Math.max(0, (parseFloat(amt.value) || 0) / cur.rate), L = st.lev;
      const slp = parseFloat(sl.value), tpp = parseFloat(tp.value);
      const slPrice = slp > 0 ? price * (1 - st.dir * slp / 100) : null;
      const tpPrice = tpp > 0 ? price * (1 + st.dir * tpp / 100) : null;
      const notional = m * L;
      const riskUsd = slPrice ? notional * slp / 100 + notional * M.FEE * 2 : m;
      const eq = tr.s.cash;
      const liq = L > 1 ? price * (1 - st.dir / L) : null;
      return { price, m, L, slp, tpp, slPrice, tpPrice, notional, riskUsd, riskPct: riskUsd / Math.max(eq, 1), liq };
    }

    // Limites du marché choisi (levier max, vente à découvert) : voir js/quotetrade.js
    function limits() {
      const L = opts.limits ? opts.limits() : null;
      const mx = Math.max(1, Math.min(maxLev, (L && L.maxLev) || maxLev));
      if (+lev.max !== mx) { lev.max = mx; if (st.lev > mx) { st.lev = mx; lev.value = mx; } }
      const noShort = L && L.canShort === false;
      const sb = $(".seg-b.short", el);
      sb.disabled = !!noShort;
      sb.setAttribute("data-tip-text", noShort ? "Vente à découvert impossible sur ce marché (BRVM : on ne vend que ce qu'on possède)." : "Parier sur la baisse.");
      if (noShort && st.dir < 0) setDir(1);
    }

    function refresh() {
      limits();
      const c = calc();
      $("#t-levv", el).textContent = "×" + c.L;
      $("#t-levv", el).className = c.L > 10 ? "dn" : c.L > 3 ? "warn" : "";
      $("#t-slp", el).textContent = c.slPrice ? M.Market.fmtPrice(c.slPrice) : "aucun stop !";
      $("#t-slp", el).className = c.slPrice ? "" : "dn";
      $("#t-tpp", el).textContent = c.tpPrice ? M.Market.fmtPrice(c.tpPrice) : "–";
      const liqBeforeSl = c.liq && c.slPrice && (st.dir > 0 ? c.liq >= c.slPrice : c.liq <= c.slPrice);
      const lvl = !c.slPrice || c.riskPct > 0.05 || liqBeforeSl ? "bad" : c.riskPct > 0.021 ? "warn" : "ok";
      const msg = !c.slPrice ? "Sans stop, tu risques toute ta mise (voire la liquidation)."
        : liqBeforeSl ? "Ton stop est AU-DELÀ du prix de liquidation : tu seras liquidé avant. Baisse le levier."
        : c.riskPct > 0.05 ? "Plus de 5 % du compte en jeu sur un seul trade : c'est du casino."
        : c.riskPct > 0.021 ? "Un peu au-dessus de la règle des 1-2 %. Réduis la mise ou rapproche le stop."
        : "Risque maîtrisé. Le coach valide ✅";
      $("#t-risk", el).innerHTML = `
        <div data-tip-text="Valeur totale de la position = mise × levier."><span>Exposition</span><b class="mono">${M.fmt$(c.notional)}</b></div>
        <div data-tip="regle-1pc"><span>Risque si stop</span><b class="mono ${lvl === "ok" ? "up" : lvl === "warn" ? "warn" : "dn"}">${M.fmt$(c.riskUsd)} · ${(c.riskPct * 100).toFixed(1).replace(".", ",")} %</b></div>
        ${c.liq ? `<div data-tip="liquidation"><span>Liquidation</span><b class="mono dn">${M.Market.fmtPrice(c.liq)}</b></div>` : ""}
        ${c.slp > 0 && c.tpp > 0 ? `<div data-tip="rr"><span>Ratio R:R</span><b class="mono">1 : ${(c.tpp / c.slp).toFixed(1).replace(".", ",")}</b></div>` : ""}
        <p class="coach-hint ${lvl}">${msg}</p>`;
      const go = $("#t-go", el);
      const busy = !!tr.pos;
      go.disabled = busy || c.m <= 0 || !(c.price > 0);
      const T = x => (M.i18n && M.i18n.t ? M.i18n.t(x) : x);
      go.textContent = busy ? T("Position déjà ouverte") : (st.dir > 0 ? "▲ " + T("Acheter / Long") + " " : "▼ " + T("Vendre / Short") + " ") + (opts.sym ? M.Market.asset(opts.sym()).short : "");
    }

    function send(d, bypass) {
      if (d) setDir(d);
      const c = calc();
      if (tr.pos || !(c.price > 0)) return;
      if (c.m > tr.s.cash) { M.toast("Mise supérieure à ton cash (" + M.fmt$(tr.s.cash) + "). Ajoute des fonds dans Paramètres → Trading.", "err"); return; }
      if (opts.guard) { const why = opts.guard(c, st.dir); if (why) { M.toast(why, "err"); M.sfx("ko"); return; } }
      // Copilote IA (trading live uniquement) : peut proposer une version plus sûre de l'ordre
      if (opts.advisor && !bypass && opts.advisor(c, st.dir, { keep: () => send(null, true), apply: p => { apply(p); send(null, true); } })) return;
      if (cfg.confirm && !confirm(`${st.dir > 0 ? "Acheter (long)" : "Vendre (short)"} pour ${M.fmt$(c.m)}${c.L > 1 ? " ×" + c.L : ""} ?\nStop : ${c.slPrice ? M.Market.fmtPrice(c.slPrice) : "aucun"} · Objectif : ${c.tpPrice ? M.Market.fmtPrice(c.tpPrice) : "aucun"}`)) return;
      const r = tr.open({ dir: st.dir, margin: c.m, lev: c.L, sl: c.slPrice, tp: c.tpPrice, price: c.price, at: opts.at ? opts.at() : Date.now(), sym: opts.sym ? opts.sym() : "",
        why: why ? { tag: whyTag, note: why.value.trim() } : null });
      if (r.err) { M.toast(r.err, "err"); return; }
      if (why) { why.value = ""; whyTag = ""; $$(".why-chips button", el).forEach(x => x.classList.remove("on")); }
      M.sfx("open");
      M.unlock("first_trade");
      if (c.slPrice) M.unlock("first_stop");
      opts.onOpen && opts.onOpen(r.pos);
      refresh();
    }
    $("#t-go", el).onclick = () => send();
    refresh();
    function apply(p) {
      setDir(p.dir);
      st.lev = p.L; lev.value = p.L;
      amt.value = toInput(p.m);
      sl.value = (+p.slp).toFixed(2); tp.value = (+p.tpp).toFixed(2);
      refresh();
    }
    return { refresh, send, setDir, apply };
  };

  /* Carte de la position ouverte. */
  M.posCard = function (el, { trader, price, onClose }) {
    let wiOpen = false, held = false;
    // Le prix redessine la carte plusieurs fois par seconde : on attend la fin de l'appui, sinon le clic sur un bouton se perd
    el.addEventListener("pointerdown", () => {
      held = true;
      const free = () => { window.removeEventListener("pointerup", free); window.removeEventListener("pointercancel", free); setTimeout(() => { held = false; if (el.isConnected) draw(); }, 80); };
      window.addEventListener("pointerup", free); window.addEventListener("pointercancel", free);
    });
    // « Et si ? » : résultat de la position si le prix bougeait maintenant de X %, stop et liquidation compris
    function whatIf(p, px) {
      const eq = trader.equity(px);
      return [-10, -5, -2, 2, 5, 10].map(m => {
        const t = px * (1 + m / 100), long = p.dir > 0;
        let exit = t, why = "";
        if (p.liq && (long ? t <= p.liq : t >= p.liq) && !(p.sl && (long ? p.sl > p.liq : p.sl < p.liq))) { return { m, pnl: -p.margin - p.fees, why: "liquidé : toute la mise perdue", eq }; }
        if (p.sl && (long ? t <= p.sl : t >= p.sl)) { exit = p.sl; why = "stop touché, perte limitée"; }
        else if (p.tp && (long ? t >= p.tp : t <= p.tp)) { exit = p.tp; why = "objectif atteint"; }
        const pnl = p.dir * (exit - p.entry) * p.qty - p.fees - p.qty * exit * M.FEE;
        return { m, pnl, why, eq };
      });
    }
    function draw() {
      if (held) return;
      const p = trader.pos;
      if (!p) { el.innerHTML = `<div class="nopos">Aucune position ouverte.<br><small>Choisis un sens, une mise, un stop… et lance-toi.</small></div>`; return; }
      const px = price();
      const u = trader.upnl(px);
      const roe = u / p.margin;
      el.innerHTML = `
        <div class="pos ${p.dir > 0 ? "long" : "short"}">
          <div class="pos-h"><span class="pside">${p.dir > 0 ? "▲ LONG" : "▼ SHORT"} ${p.lev > 1 ? "×" + p.lev : ""}</span>
            <span class="mono ${u >= 0 ? "up" : "dn"} pnl" data-tip="pnl">${u >= 0 ? "+" : ""}${M.fmt$(u)} <small>(${pct(roe, 1)})</small></span></div>
          <div class="pos-g">
            <div data-tip-text="Prix moyen auquel tu es entré."><small>Entrée</small><b class="mono">${M.Market.fmtPrice(p.entry)}</b></div>
            <div data-tip-text="Dernier prix du marché."><small>Prix</small><b class="mono">${M.Market.fmtPrice(px)}</b></div>
            <div data-tip="stop-loss"><small>Stop</small><b class="mono dn">${p.sl ? M.Market.fmtPrice(p.sl) : "–"}</b></div>
            <div data-tip="take-profit"><small>Objectif</small><b class="mono up">${p.tp ? M.Market.fmtPrice(p.tp) : "–"}</b></div>
            ${p.liq ? `<div data-tip="liquidation"><small>Liquidation</small><b class="mono dn">${M.Market.fmtPrice(p.liq)}</b></div>` : ""}
            <div data-tip="marge"><small>Marge</small><b class="mono">${M.fmt$(p.margin)}</b></div>
          </div>
          <div class="pos-a">
            <button class="btn ghost sm" id="p-be" data-tip-text="Déplace le stop-loss à ton prix d'entrée : le trade ne peut plus être perdant (hors frais et gap). Possible seulement si tu es en gain." ${u > 0 ? "" : "disabled"}>🔒 Stop au point mort</button>
            <button class="btn sm closeb" id="p-x" data-tip-text="Ferme toute la position au prix du marché." data-tip-kbd="X">Clôturer</button>
          </div>
          ${p.why && (p.why.tag || p.why.note) ? `<p class="wi-note">Journal : ${esc([p.why.tag, p.why.note].filter(Boolean).join(" – "))}</p>` : ""}
          <div class="whatif">
            <button type="button" id="p-wi" aria-expanded="${wiOpen}" data-tip-text="Teste ta position : ce que tu gagnes ou perds si le prix bouge d'un coup, stop et liquidation compris.">Et si le prix bougeait ? <em>${wiOpen ? "masquer" : "tester"}</em></button>
            ${wiOpen ? `<div class="wi-rows">${whatIf(p, px).map(r => `<div class="wi-r"><b class="mono ${r.m > 0 ? "up" : "dn"}">${r.m > 0 ? "+" : "−"}${Math.abs(r.m)} %</b><small>${r.why || "position toujours ouverte"}</small><b class="mono ${r.pnl >= 0 ? "up" : "dn"}">${r.pnl >= 0 ? "+" : ""}${M.fmt$(r.pnl)} <small>${pct(r.pnl / Math.max(r.eq, 1), 1)}</small></b></div>`).join("")}</div>
            <p class="wi-note">Le pourcentage est rapporté à la valeur de ton compte. Un mouvement brutal peut sauter ton stop (gap) : la perte réelle serait alors plus grande.</p>` : ""}
          </div>
        </div>`;
      $("#p-wi", el).onclick = () => { wiOpen = !wiOpen; draw(); };
      $("#p-x", el).onclick = () => onClose("manual");
      $("#p-be", el).onclick = () => { p.sl = p.entry; M.save(); M.toast("Stop déplacé au point mort 🔒"); draw(); onClose(null); };
    }
    draw();
    return { draw };
  };

  /* Message + XP + badges après la clôture d'un trade. */
  M.afterTrade = function (tr) {
    if (!tr) return;
    const r = { sl: "Stop-loss touché", tp: "Objectif atteint 🎯", liq: "LIQUIDÉ 💀", manual: "Position clôturée", end: "Fin de session" }[tr.reason] || "Clôturé";
    M.toast(`${r} · ${tr.pnl >= 0 ? "+" : ""}${M.fmt$(tr.pnl)}`, tr.pnl >= 0 ? "win" : "loss");
    M.sfx(tr.pnl >= 0 ? "win" : "loss");
    if (tr.reason === "liq") M.unlock("liquidated");
    if (tr.pnl > 0) M.unlock("first_win");
    // Seuls les trades live portent un instantané IA : missions et entraînements ne l'alimentent pas
    if (tr.ai && M.AI) M.AI.learnFromTrade(tr, tr.ai);
  };

  // ------------------------------------------------------------------
  M.views.live = function (el, [symParam]) {
    const s = M.state;
    const QT = M.QTrade;
    const known = x => x && (M.Market.ASSETS.some(a => a.sym === x) || (QT && QT.isQ(x)));
    let sym = known(symParam) ? symParam : known(s.lastSym) ? s.lastSym : "BTCUSDT";
    let wlTab = QT && QT.isQ(sym) ? null : "Crypto";
    let tf = s.lastTf || "15m";
    const ind = Object.assign({ ema20: true, ema50: false, bb: false, vwap: false, rsi: false }, s.liveInd || {});
    const trader = new M.Trader(s.wallet);
    let price = null, stream = null, posStream = null, tape = null, chart = null, alive = true, mode = "…";
    let posPrice = null, posLost = false;                    // position sur un autre actif : son prix, et s'il est à jour
    let priceSym = null, simNow = false, loadN = 0, watchN = 0, catching = false, catchTry = 0;
    // Prix utilisable pour la position ouverte : jamais celui d'un autre actif, ni un prix simulé pour une position prise au vrai prix
    function posPx() {
      const p = trader.pos;
      if (!p) return null;
      if (p.sym !== sym) return posLost ? null : posPrice;
      return priceSym === sym && mode !== "lost" && !!p.sim === simNow ? price : null;
    }
    const shownPx = p => posPx() || p.lastPx || p.entry;

    el.innerHTML = `
      <div class="live">
        <aside class="watch glass">
          <h4 data-tip-text="Clique sur un actif pour afficher son graphique et le trader.">Marchés</h4>
          <div class="wl-tabs" id="wl-tabs"></div>
          <div id="wl"></div>
        </aside>

        <section class="chartcol">
          <div class="chart-top glass">
            <div class="ct-l">
              <span class="tk-ic" id="ct-ic"></span>
              <div><b id="ct-name"></b><small id="ct-type"></small></div>
              <div class="ct-price"><b class="mono" id="ct-p">–</b><small class="mono" id="ct-c"></small></div>
              <span class="pill" id="ct-mode">connexion…</span>
            </div>
            <div class="ct-r">
              <div class="tfs" data-tip="timeframe">${Object.keys(M.Market.TF).map(t => `<button class="tf ${t === tf ? "on" : ""}" data-tf="${t}">${t}</button>`).join("")}</div>
              <div class="inds">
                <button class="ind" data-i="ema20" data-tip="ema">EMA 20</button>
                <button class="ind" data-i="ema50" data-tip="ema">EMA 50</button>
                <button class="ind" data-i="bb" data-tip="bollinger">Bollinger</button>
                <button class="ind" data-i="vwap" data-tip="vwap">VWAP</button>
                <button class="ind" data-i="rsi" data-tip="rsi">RSI</button>
              </div>
            </div>
          </div>
          <div class="chartbox glass" id="chart" data-tip-text="Molette ou pincement = zoom · glisser = se déplacer dans le temps · double-clic = revenir au présent."></div>
          <div class="tape glass" id="tapebox">
            <div class="tape-h"><h4 data-tip-text="Chaque ligne est une vraie transaction qui vient d'avoir lieu sur Binance : prix, quantité, et qui a été agressif (acheteur en vert, vendeur en rouge). 🐋 = grosse transaction.">Flux des trades réels <span class="pill sm" id="tape-mode">…</span></h4>
              <div class="flow" data-tip-text="Part des volumes à l'achat (vert) et à la vente (rouge) sur les dernières transactions. Indique quel camp est le plus pressé."><i id="flow-b"></i></div></div>
            <div class="tape-rows" id="tape"></div>
          </div>
        </section>

        <aside class="side">
          <div class="wallet glass">
            <div data-tip="equity"><small>Valeur du compte</small><b class="mono" id="w-eq">–</b></div>
            <div data-tip-text="Argent disponible pour ouvrir une position."><small>Cash dispo</small><b class="mono" id="w-cash">–</b></div>
          </div>
          <div class="glass pad" id="tk"></div>
          <div class="glass pad" id="pc"></div>
          <div class="glass pad hist">
            <div class="sec-head sm"><h4>Historique</h4><button class="btn ghost sm" id="coachb" data-tip-text="Le coach analyse tes 20 derniers trades : stop, taille, levier, revenge trading…">🧠 Analyse coach</button></div>
            <div id="hist"></div>
          </div>
        </aside>
      </div>
      ${M.disclaimer()}`;

    const ticket = M.ticket($("#tk", el), {
      trader, maxLev: 20, journal: true, price: () => price, sym: () => sym,
      limits: () => { const a = M.Market.asset(sym); return a.quote ? { maxLev: a.maxLev, canShort: a.canShort } : null; },
      guard(c, dir) {
        if (mode === "lost") return "Connexion au marché perdue : le prix est figé. Réessaie dès qu'elle revient.";
        if (QT) { const w = QT.guard(sym, dir, c.L, c.price); if (w) return w; }
        const lim = M.state.settings.dayLoss;
        if (!lim) return null;
        const d0 = new Date(); d0.setHours(0, 0, 0, 0);
        const lost = trader.s.log.filter(t => (t.closeAt || 0) >= d0.getTime()).reduce((a, t) => a + t.pnl, 0);
        return lost <= -M.START_CASH * lim / 100 ? `Limite de perte du jour atteinte (${lim} %). Pause jusqu'à demain 🧘 C'est ce que font les pros.` : null;
      },
      advisor: (c, dir, actions) => M.AI ? M.AI.advise(c, dir, { bars: chart ? chart.bars : [], trader, sym, tf }, actions) : false,
      onOpen(pos) {
        // L'IA mémorise la situation de marché à l'entrée pour apprendre du résultat
        if (M.AI && chart && pos) pos.ai = M.AI.snapshot(chart.bars, pos.dir);
        if (pos) { pos.lastCheck = Date.now(); if (simNow) pos.sim = true; }
        M.save(true); posCard.draw(); drawLines(); drawWallet(); watchPos();
      }
    });
    const posCard = M.posCard($("#pc", el), {
      trader, price: () => shownPx(trader.pos),
      onClose(reason) {
        if (reason) closePos(reason);
        drawLines();
      }
    });

    function closePos(reason) {
      const p = trader.pos;
      if (!p) return;
      const px = posPx();
      if (!px) { M.toast("Prix du marché indisponible : ta position reste ouverte et protégée. Réessaie dans un instant.", "err"); return; }
      const t = trader.close(px, reason, Date.now());
      M.save(true);
      M.afterTrade(t);
      if (t) M.addXP(t.sl ? 8 : 3, "trade clôturé");
      after();
    }
    function after() {
      posCard.draw(); ticket.refresh(); drawLines(); drawWallet(); drawHist();
      if (posStream && !trader.pos) { posStream.close(); posStream = null; }
    }

    function drawWallet() {
      const p = trader.pos;
      const px = p ? shownPx(p) : 0;
      $("#w-eq", el).textContent = M.fmt$(trader.equity(px));
      $("#w-cash", el).textContent = M.fmt$(trader.s.cash);
    }
    function drawHist() {
      const log = trader.s.log.slice(-8).reverse();
      $("#hist", el).innerHTML = log.length ? log.map(t => `
        <div class="h-i"><span class="${t.dir > 0 ? "up" : "dn"}">${t.dir > 0 ? "▲" : "▼"} ${M.Market.asset(t.sym).short}${t.lev > 1 ? " ×" + t.lev : ""}</span>
        <span class="muted">${{ sl: "stop", tp: "objectif", liq: "liquidé", manual: "manuel" }[t.reason] || ""}</span>
        <b class="mono ${t.pnl >= 0 ? "up" : "dn"}">${t.pnl >= 0 ? "+" : ""}${M.fmt$(t.pnl)}</b>
        ${t.why && (t.why.tag || t.why.note) ? `<span class="h-why">${esc([t.why.tag, t.why.note].filter(Boolean).join(" – "))}</span>` : ""}</div>`).join("")
        : `<p class="muted small">Tes trades clôturés apparaîtront ici.</p>`;
    }
    function drawLines() {
      if (!chart) return;
      const p = trader.pos;
      if (!p || p.sym !== sym) { chart.setLines([]); return; }
      chart.setLines([
        { price: p.entry, color: "#B4B8CC", label: p.dir > 0 ? "Entrée long" : "Entrée short", dash: true },
        p.sl && { price: p.sl, color: "#FF4D6D", label: "Stop", dash: true },
        p.tp && { price: p.tp, color: "#2BEA8B", label: "Objectif", dash: true },
        p.liq && { price: p.liq, color: "#FFD23D", label: "Liquidation", dash: true }
      ].filter(Boolean));
    }

    function overlays() {
      const o = [];
      if (ind.ema20) o.push({ type: "ema", n: 20, color: "#C6FF3D" });
      if (ind.ema50) o.push({ type: "ema", n: 50, color: "#8B5CFF" });
      if (ind.bb) o.push({ type: "bb", n: 20, k: 2, color: "#FF4DA6" });
      if (ind.vwap) o.push({ type: "vwap", color: "#3DF5FF" });
      return o;
    }
    $$(".ind", el).forEach(b => {
      b.classList.toggle("on", !!ind[b.dataset.i]);
      b.onclick = () => {
        ind[b.dataset.i] = !ind[b.dataset.i];
        b.classList.toggle("on", ind[b.dataset.i]);
        s.liveInd = ind; M.save();
        if (chart) { chart.setOverlays(overlays()); chart.setRsi(ind.rsi); }
      };
    });
    $$(".tf", el).forEach(b => b.onclick = () => {
      tf = b.dataset.tf; s.lastTf = tf; M.save();
      $$(".tf", el).forEach(x => x.classList.toggle("on", x === b));
      load();
    });
    // Liste des marchés : cryptos Binance (temps réel) + cours différés échangeables (bourses, matières, devises, BRVM)
    function wlItem(a) {
      return `<button class="wl-i ${a.sym === sym ? "on" : ""}" data-s="${a.sym}" data-tip-title="${esc(a.name)}" data-tip-text="${esc(a.type)} · ${esc((M.GLOSSARY[a.tip] || {}).d || "")}">
              ${M.logo(a.sym, 28, a.name)}<span class="wl-n"><b>${esc(a.short)}</b><small>${esc(a.name)}</small></span>
              <span class="wl-p mono"><b data-wp="${a.sym}">–</b><small data-wc="${a.sym}">–</small></span>
            </button>`;
    }
    function drawWl() {
      const groups = [["Crypto", M.Market.ASSETS]].concat(QT ? QT.groups().map(([n, qs]) => [n, qs.map(q => M.Market.asset("Q:" + q.id))]) : []);
      if (!wlTab || !groups.some(g => g[0] === wlTab)) {
        wlTab = (groups.find(g => g[1].some(x => x.sym === sym)) || groups[0])[0];
      }
      $("#wl-tabs", el).innerHTML = groups.length > 1 ? groups.map(([n, l]) => `<button type="button" class="${n === wlTab ? "on" : ""}" data-g="${n}" data-tip-text="${n === "Crypto" ? "Cryptos, or et euro : prix Binance en temps réel, 24 h/24." : n === "Bourse de Moscou" ? "Actions de la Bourse de Moscou : cours différés de 15 min, sans levier ni vente à découvert." : n === "BRVM" ? "Actions de la Bourse régionale d'Abidjan (UEMOA) : cours différés, séance 9 h 45 – 15 h GMT, sans levier ni vente à découvert." : "Cours gratuits différés de quelques minutes, échangeables pendant les heures d'ouverture de leur place."}">${n} <small>${l.length}</small></button>`).join("") : "";
      const g = groups.find(x => x[0] === wlTab) || groups[0];
      $("#wl", el).innerHTML = g[1].map(wlItem).join("");
      $$(".wl-tabs button", el).forEach(b => b.onclick = () => { wlTab = b.dataset.g; drawWl(); watchlist(); });
      $$(".wl-i", el).forEach(b => b.onclick = () => { history.replaceState(null, "", "#/live/" + b.dataset.s); sym = b.dataset.s; s.lastSym = sym; M.save(); load(); });
    }
    drawWl();
    if (QT && !M.Quotes.loaded) M.Quotes.load().then(() => { if (alive) { drawWl(); watchlist(); if (QT.isQ(sym)) load(); } });

    function setMode(m) {
      mode = m;
      const pill = $("#ct-mode", el);
      if (!pill) return;
      const map = {
        live: ["● LIVE", "live", "Connecté en temps réel au flux WebSocket de Binance : ce sont les vrais prix du marché."],
        poll: ["● LIVE (4 s)", "live", "Prix réels de Binance, rafraîchis toutes les 4 secondes."],
        sim: ["● DÉMO", "demo", "Marché injoignable depuis ton réseau : les prix sont simulés. Le fonctionnement reste identique."],
        lost: ["● HORS LIGNE", "demo", "Connexion au marché perdue : le prix est figé et aucun ordre ne passe. Nouvel essai automatique."],
        qlive: ["● DIFFÉRÉ", "live", "Vrai cours, relu toutes les 30 secondes, avec quelques minutes de différé selon la source. Suffisant pour s'entraîner, pas pour du trading à la seconde."],
        qfile: ["● COPIE", "demo", "Dernière copie des cours enregistrée par le robot de collecte : le cours peut dater de plusieurs heures."],
        closed: ["● FERMÉ", "demo", "Marché fermé : le cours ne bouge plus jusqu'à la prochaine séance. Les ordres sont refusés, ta position reste ouverte."]
      }[m];
      pill.textContent = map[0]; pill.className = "pill " + map[1]; pill.setAttribute("data-tip-text", map[2]);
    }

    function showPrice() {
      if (price == null || !chart) return;
      const bars = chart.bars;
      const ref = bars.length > 1 ? bars[Math.max(0, bars.length - 1 - Math.round(86400e3 / M.Market.TF[tf]))].o : price;
      const qa = QT && QT.isQ(sym) ? M.Quotes.byId[sym.slice(2)] : null;
      const ch = qa && qa.prev > 0 ? price / qa.prev - 1 : price / ref - 1;
      $("#ct-p", el).textContent = M.Market.fmtPrice(price) + (qa ? ({ USD: " $", EUR: " €", GBP: " £", JPY: " ¥", HKD: " HK$", XOF: " FCFA", RUB: " ₽" }[qa.cur] || "") : "");
      $("#ct-c", el).textContent = pct(ch) + (qa ? " (séance)" : " (24h)");
      $("#ct-c", el).className = "mono " + (ch >= 0 ? "up" : "dn");
      document.title = `${M.Market.asset(sym).short} ${M.Market.fmtPrice(price)} · QUANTORA`;
    }

    let lastSave = 0;
    let lastMon = 0;
    function onTick(bar) {
      price = bar.c;
      if (M.AI && trader.pos && trader.pos.sym === sym && Date.now() - lastMon > 4000) {
        lastMon = Date.now();
        M.AI.monitor(trader, price, chart && chart.bars, {
          breakeven: () => { if (trader.pos) { trader.pos.sl = trader.pos.entry; M.save(); posCard.draw(); drawLines(); M.toast("Stop déplacé au point mort 🔒"); } },
          close: () => closePos("manual")
        });
      }
      if (trader.pos && trader.pos.sym === sym) watchTick(bar.c);
      showPrice(); ticket.refresh(); drawWallet();
    }

    // Un nouveau prix arrive pour l'actif de la position : stop, objectif, liquidation
    function watchTick(px) {
      const p = trader.pos;
      if (!p || catching || !posPx()) return;
      p.lastPx = px;
      // Trou dans la surveillance (téléphone en veille, coupure) : on rejoue d'abord ce qui s'est passé entre-temps
      if (Date.now() - (p.lastCheck || p.at) > 90e3 && Date.now() - catchTry > 15e3) { catchUp().then(() => { if (alive && trader.pos === p && posPx()) checkNow(posPx()); }); return; }
      checkNow(px);
    }
    function checkNow(px) {
      const p = trader.pos;
      const t = trader.check({ o: px, h: px, l: px }, Date.now());
      if (t) { M.save(true); M.afterTrade(t); M.addXP(t.sl ? 8 : 3, "trade clôturé"); after(); return; }
      if (Date.now() - (p.lastCheck || p.at) <= 90e3) p.lastCheck = Date.now();
      posCard.draw(); drawWallet();
      if (Date.now() - lastSave > 5000) { lastSave = Date.now(); M.save(); }
    }
    // Position prise sur des prix simulés, puis retour des vrais prix : elle n'a plus de sens, la mise et les frais sont rendus
    function voidSim() {
      const p = trader.pos;
      if (!p || !p.sim) return;
      trader.s.cash += p.margin + p.fees; trader.s.pos = null;
      M.save(true); M.toast("Vrais prix de retour : ta position de démonstration est annulée et ta mise rendue.");
      after();
    }

    async function load() {
      const my = ++loadN;
      if (stream) { stream.close(); stream = null; }
      if (tape) { tape.close(); tape = null; }
      if (priceSym !== sym) { price = null; $("#ct-p", el).textContent = "–"; $("#ct-c", el).textContent = ""; ticket.refresh(); }
      const a = M.Market.asset(sym);
      $$(".wl-i", el).forEach(b => b.classList.toggle("on", b.dataset.s === sym));
      $("#ct-ic", el).innerHTML = M.logo(a.sym, 36, a.name); $("#ct-ic", el).classList.add("has-lg");
      const qa = a.quote ? M.Quotes.byId[a.id] : null;
      const ses = qa && QT.session(qa);
      $("#ct-name", el).textContent = a.quote ? a.name + " · " + a.short : a.name + " · " + a.short + "/USDT";
      $("#ct-type", el).textContent = a.quote ? `${a.type} · ${ses ? (ses.open ? "ouvert" : "fermé") + " · " + ses.place : ""}${a.maxLev > 1 ? " · levier max ×" + a.maxLev : " · sans levier"}` : a.type;
      $("#ct-type", el).setAttribute("data-tip-text", a.quote ? `Horaires : ${ses ? ses.hours : "–"}. Produit simulé : ${a.how}. Le gain ou la perte suit le pourcentage de variation du cours, sans risque de change.` : "");
      // Unités de temps disponibles : les cours différés n'existent pas en 1 et 5 minutes
      $$(".tf", el).forEach(b => { const off = a.quote && !QT.QTF.includes(b.dataset.tf); b.disabled = off; b.title = off ? "Indisponible pour ce marché (bougies de 15 min minimum)" : ""; });
      const tfx = a.quote && !QT.QTF.includes(tf) ? "15m" : tf;
      $$(".tf", el).forEach(x => x.classList.toggle("on", x.dataset.tf === tfx));
      $("#ct-name", el).parentElement.setAttribute("data-tip", a.tip);
      const box = $("#chart", el);
      box.classList.add("loading");
      const r = await M.Market.klines(sym, tfx, { limit: 400 });
      if (!alive || my !== loadN) return;   // un autre actif ou une autre unité de temps a été choisi entre-temps
      box.classList.remove("loading");
      if (!chart) chart = new M.Chart(box, { tf: tfx, rsi: ind.rsi, visible: 110 });
      chart.opts.tf = tfx;
      chart.setOverlays(overlays());
      chart.setRsi(ind.rsi);
      chart.setData(r.bars);
      price = r.empty ? null : r.bars[r.bars.length - 1].c; priceSym = sym;
      simNow = !r.live && !a.quote;
      setMode(a.quote ? (ses && !ses.open ? "closed" : qa && qa.fromFile ? "qfile" : "qlive") : r.live ? "live" : "sim");
      if (!simNow && trader.pos && trader.pos.sym === sym) voidSim();
      showPrice(); drawLines(); ticket.refresh(); posCard.draw(); drawWallet();
      stream = M.Market.stream(sym, tfx, r.bars[r.bars.length - 1], (b) => { chart.push(b); onTick(b); }, m => setMode(a.quote && ses && !ses.open ? "closed" : m));
      if (simNow) stream.forceSim();
      tape = a.quote ? noTape(a) : startTape(sym, () => price, !r.live);
      watchPos();
    }

    // Une position ouverte sur un autre actif continue d'être surveillée, toujours au vrai prix de cet actif.
    let watchT = null;
    function watchPos() {
      const my = ++watchN;
      clearTimeout(watchT);
      if (posStream) { posStream.close(); posStream = null; }
      posPrice = null; posLost = false;
      const p = trader.pos;
      if (!p || p.sym === sym) return;
      const quote = QT && QT.isQ(p.sym);
      M.Market.klines(p.sym, "1m", { limit: 2 }).then(r => {
        if (!alive || my !== watchN || trader.pos !== p) return;
        // Marché injoignable : on ne simule rien, on réessaie
        if (r.empty || (!r.live && !quote)) { watchT = setTimeout(watchPos, 15000); return; }
        if (p.sim) { voidSim(); return; }
        posPrice = r.bars[r.bars.length - 1].c;
        posStream = M.Market.stream(p.sym, "1m", r.bars[r.bars.length - 1],
          b => { if (trader.pos !== p) return; posLost = false; posPrice = b.c; watchTick(b.c); },
          m => { posLost = m === "lost"; });
        watchTick(posPrice);
      });
    }

    // Vraies bougies depuis « since » : à la minute d'abord, puis plus larges si l'absence a été longue
    async function replay(symb, since) {
      if (QT && QT.isQ(symb)) return (await M.Quotes.bars(symb.slice(2), "1S").catch(() => [])).filter(b => b.t > since);
      const out = [];
      let from = since;
      for (const u of ["1m", "15m", "1h", "1d"]) {
        const w = M.Market.TF[u], r = await M.Market.klines(symb, u, { limit: 1000, min: 1, startTime: Math.floor(u === "1m" ? from : Math.floor(from / w) * w) });
        if (!r.live) return null;
        out.push(...r.bars);
        from = r.bars[r.bars.length - 1].t + w;
        if (r.bars.length < 1000 || from >= Date.now()) break;
      }
      return out;
    }
    // Rattrapage : si l'app était fermée ou en veille, on rejoue les bougies depuis la dernière vérification.
    async function catchUp() {
      const p = trader.pos;
      const since = p && (p.lastCheck || p.at);
      if (!p || p.sim || !since || catching || Date.now() - since < 60e3) return;
      catching = true; catchTry = Date.now();
      try {
        const bars = await replay(p.sym, since);
        if (!bars || trader.pos !== p) return;
        for (const b of bars) {
          const t = trader.check(b, b.t);
          if (!t) continue;
          M.save(true);
          if (!alive) return;
          M.modal(`<h2>Pendant ton absence…</h2><p>Ta position ${t.dir > 0 ? "long" : "short"} sur ${M.Market.asset(t.sym).short} a été fermée : <b>${{ sl: "stop-loss touché", tp: "objectif atteint", liq: "liquidation" }[t.reason]}</b> à ${M.Market.fmtPrice(t.exit)}.</p>
            <p class="big mono ${t.pnl >= 0 ? "up" : "dn"}">${t.pnl >= 0 ? "+" : ""}${M.fmt$(t.pnl)}</p><p class="muted">C'est exactement pour ça qu'on pose des ordres stop et objectif : le marché ne dort jamais, toi si.</p>
            <button class="btn primary" data-close>Compris</button>`);
          M.afterTrade(t);
          after();
          return;
        }
        p.lastCheck = Date.now();
        M.save();
      } finally { catching = false; }
    }
    // Marché injoignable à l'ouverture : on retente les vrais prix régulièrement
    const back = setInterval(async () => {
      if (mode !== "sim") return;
      const my = loadN, r = await M.Market.klines(sym, "1m", { limit: 2 });
      if (alive && my === loadN && r.live) load().then(catchUp);
    }, 10000);

    $("#coachb", el).onclick = () => showCoach(trader.s.log.slice(-20), "Tes 20 derniers trades");

    const keys = e => {
      // Pas de raccourci pendant une saisie, une fenêtre ouverte ou une combinaison du navigateur (Ctrl+S, Ctrl+B…)
      if (/input|textarea|select/i.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey || e.repeat || document.querySelector(".modal-wrap")) return;
      if (e.key === "b" || e.key === "B") ticket.send(1);
      if (e.key === "s" || e.key === "S") ticket.send(-1);
      if ((e.key === "x" || e.key === "X") && trader.pos) closePos("manual");
    };
    document.addEventListener("keydown", keys);

    // Prix de la liste de marchés
    async function watchlist() {
      const r = await M.Market.tickers($$(".wl-i", el).map(b => b.dataset.s).concat(["EURUSDT"]).filter((x, i, l) => l.indexOf(x) === i));
      if (!alive) return;
      if (r.live && r.data.EURUSDT) M.setEurUsd(r.data.EURUSDT.last);
      Object.entries(r.data).forEach(([k, d]) => {
        const p = $(`[data-wp="${k}"]`, el), c = $(`[data-wc="${k}"]`, el);
        if (p) p.textContent = M.Market.fmtPrice(d.last);
        if (c) { c.textContent = pct(d.chg / 100); c.className = d.chg >= 0 ? "up" : "dn"; }
      });
    }
    watchlist();
    const wiv = setInterval(watchlist, 20000);
    const onQ = () => { if (alive && wlTab !== "Crypto") watchlist(); };
    document.addEventListener("quotes:update", onQ);

    drawHist();
    load().then(catchUp);

    return () => {
      alive = false;
      document.removeEventListener("keydown", keys);
      document.removeEventListener("quotes:update", onQ);
      clearInterval(wiv); clearInterval(back); clearTimeout(watchT);
      if (stream) stream.close();
      if (posStream) posStream.close();
      if (tape) tape.close();
      if (chart) chart.destroy();
      document.title = "QUANTORA · Apprends à trader sans te brûler";
      M.save(true);
    };
  };

  /* Cours différés : pas de flux public des transactions. */
  function noTape(a) {
    const box = document.getElementById("tape"), modeEl = document.getElementById("tape-mode"), flowEl = document.getElementById("flow-b");
    if (modeEl) { modeEl.textContent = "indisponible"; modeEl.className = "pill sm demo"; }
    if (flowEl) flowEl.style.width = "50%";
    if (box) box.innerHTML = `<p class="muted small pad">Pas de flux gratuit des transactions pour ${esc(a.name)} : seules les cryptos publient chaque transaction en direct. ${a.type === "BRVM" ? "À la BRVM, les échanges sont peu nombreux : quelques ordres suffisent à faire bouger un titre (faible liquidité)." : "Sur les bourses classiques, ce flux est vendu par les places de cotation."}</p>`;
    return { close() {} };
  }

  /* Flux des transactions réelles (aggTrade). Repli : transactions simulées. */
  function startTape(sym, getPrice, forceSim) {
    const box = document.getElementById("tape");
    const modeEl = document.getElementById("tape-mode");
    const flowEl = document.getElementById("flow-b");
    let ws = null, sim = null, buf = [], closed = false, buyV = 0, sellV = 0;
    const whale = { BTCUSDT: 250000, ETHUSDT: 150000 }[sym] || 50000;
    const rows = [];

    function flush() {
      if (!buf.length || closed) return;
      buf.forEach(t => {
        const n = t.p * t.q;
        if (t.sell) sellV += n; else buyV += n;
        rows.unshift(`<div class="tp-r ${t.sell ? "dn" : "up"} ${n >= whale ? "whale" : ""}">
          <span>${new Date(t.t).toLocaleTimeString(M.loc())}</span><span class="mono">${M.Market.fmtPrice(t.p)}</span>
          <span class="mono">${t.q < 1 ? t.q.toFixed(4) : t.q.toLocaleString("fr-FR", { maximumFractionDigits: 2 })}</span>
          <span class="mono">${n >= whale ? "🐋 " : ""}${Math.round(n).toLocaleString("fr-FR")} $</span></div>`);
      });
      rows.length = Math.min(rows.length, 40);
      buf = [];
      box.innerHTML = rows.join("");
      buyV *= 0.97; sellV *= 0.97;
      const tot = buyV + sellV;
      if (flowEl && tot) flowEl.style.width = (buyV / tot * 100).toFixed(1) + "%";
    }
    const iv = setInterval(flush, 350);

    function setMode(live) {
      if (!modeEl) return;
      modeEl.textContent = live ? "réel" : "simulé";
      modeEl.className = "pill sm " + (live ? "live" : "demo");
    }
    function startSim() {
      setMode(false);
      const r = M.Market.rng(Date.now() & 0xffff);
      sim = setInterval(() => {
        const p = getPrice(); if (!p) return;
        const k = 1 + Math.floor(r() * 3);
        for (let i = 0; i < k; i++) {
          const notional = Math.exp(r() * 9) * 8;
          buf.push({ t: Date.now(), p: p * (1 + (r() - 0.5) * 0.0004), q: notional / p, sell: r() < 0.5 });
        }
      }, 450);
    }
    let again = null, got = false;
    function connect() {
      try {
        ws = new WebSocket("wss://data-stream.binance.vision/ws/" + sym.toLowerCase() + "@aggTrade");
        ws.onmessage = ev => {
          got = true;
          try { const d = JSON.parse(ev.data); buf.push({ t: d.T, p: +d.p, q: +d.q, sell: d.m }); } catch (e) { /* ignoré */ }
          if (buf.length > 200) buf.splice(0, buf.length - 200);
        };
        ws.onopen = () => { got = true; setMode(true); };   // connecté mais calme (paire peu échangée) : on attend, on n'invente rien
        ws.onclose = () => { if (closed || sim) return; if (got) again = setTimeout(connect, 3000); else startSim(); };
      } catch (e) { startSim(); }
    }
    if (forceSim) startSim();
    else {
      connect();
      setTimeout(() => { if (!got && !closed && !sim) { if (ws) { ws.onclose = null; ws.close(); } startSim(); } }, 7000);
    }
    return {
      close() {
        closed = true; clearInterval(iv); clearInterval(sim); clearTimeout(again);
        if (ws) { ws.onclose = null; try { ws.close(); } catch (e) { /* déjà fermé */ } }
      }
    };
  }

  /* Fenêtre du coach. */
  function showCoach(log, title, extra = "") {
    const c = M.coach(log);
    if (c.score != null && c.score >= 90 && log.length >= 3) M.unlock("coach_90");
    M.modal(`
      <div class="coach">
        <p class="eyebrow">🧠 Coach · ${title}</p>
        ${c.score != null ? `<div class="ring big" style="--p:${c.score}"><b>${c.score}</b></div>
        <h2>${c.score >= 85 ? "Discipline de pro" : c.score >= 60 ? "Pas mal, mais…" : "On doit parler 😬"}</h2>` : `<h2>Rien à analyser</h2>`}
        ${extra}
        ${c.good.length ? `<div class="cl good">${c.good.map(x => `<p>${x}</p>`).join("")}</div>` : ""}
        ${c.bad.length ? `<div class="cl bad">${c.bad.map(x => `<p>${x}</p>`).join("")}</div>` : ""}
        <div class="cl tips"><h4>Conseils</h4>${c.tips.map(x => `<p>👉 ${x}</p>`).join("")}</div>
        <button class="btn primary" data-close>Compris</button>
      </div>`);
  }
  M.showCoach = showCoach;
})();
