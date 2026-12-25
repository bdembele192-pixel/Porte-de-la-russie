/* QUANTORA · du texte français aux sons que sa voix sait dire.
   Dictionnaire voix/fr.txt (environ 62 000 mots), puis règles de lecture pour un mot inconnu, nombres et symboles en toutes
   lettres, sigles épelés, liaisons. Utilisé par voice-worker.js, et testé seul par les tests. */
(function (g) {
  let D = new Map();
  const S = o => new Set(o.split(" "));

  // Mots outils : prononcés sans accent, comme dans une phrase
  const F = {};
  "le lə|la la|les le|un œ̃|une yn|des de|du dy|de də|au o|aux o|ce sə|cet sɛt|cette sɛt|ces se|mon mɔ̃|ton tɔ̃|son sɔ̃|ma ma|ta ta|sa sa|mes me|tes te|ses se|notre nɔtʁ|votre vɔtʁ|leur lœʁ|leurs lœʁ|nos no|vos vo|je ʒə|tu ty|il il|elle ɛl|on ɔ̃|nous nu|vous vu|ils il|elles ɛl|me mə|te tə|se sə|y i|en ɑ̃|ne nə|que kə|qui ki|quoi kwˌa|dont dɔ̃|où u|et e|ou u|ni ni|mais mɛ|car kaʁ|donc dˌɔ̃k|si si|comme kɔm|quand kɑ̃|à a|dans dɑ̃|par paʁ|pour puʁ|sur syʁ|sous su|sans sɑ̃|avec avˌɛk|chez ʃe|vers vɛʁ|entre ɑ̃tʁ|contre kɔ̃tʁ|dès dɛ|depuis dəpyˌi|est ɛ|es ɛ|a a|très tʁɛ|plus ply|trop tʁo|pas pa|jamais ʒamˌɛ|tout tu|tous tus|toute tut|toutes tut|aussi osˌi|quel kɛl|quelle kɛl|quels kɛl|quelles kɛl|chaque ʃak|plusieurs plyzjˌœʁ|quelques kˌɛlkə|lorsque lˌɔʁskə|puisque pyˌiskə|alors alˌɔʁ|ainsi ɛ̃sˌi|encore ɑ̃kˌɔʁ|soit swˌa|cela səlˌa|ça sa|ceci səsˌi|après apʁˌɛ|avant avˌɑ̃|sont sɔ̃|ont ɔ̃"
    .split("|").forEach(x => { const [w, p] = x.split(" "); F[w] = p.normalize("NFD"); });
  const EL = { l: "l", d: "d", n: "n", c: "s", s: "s", j: "ʒ", m: "m", t: "t", qu: "k", lorsqu: "lˌɔʁsk", puisqu: "pyˌisk", jusqu: "ʒysk", quelqu: "kɛlk", "presqu": "pʁɛsk" };

  // Mots du métier et noms propres que le français lit mal
  const X = {};
  ("quantora kwɑ̃toʁˈa|quatre-vingt katʁəvˈɛ̃|quatre-vingts katʁəvˈɛ̃|dix-sept disˈɛt|dix-huit dizyˈit|dix-neuf diznˈœf|trade tʁˈɛjd|trades tʁˈɛjd|trader tʁɛjdˈœʁ|traders tʁɛjdˈœʁ|tradeur tʁɛjdˈœʁ|trading tʁɛjdˈiŋ|tradé tʁɛjdˈe|tradée tʁɛjdˈe|copytrading kɔpitʁɛjdˈiŋ|swing swˈiŋ|day dˈɛj|scalping skalpˈiŋ|scalpeur skalpˈœʁ|scalper skalpˈe|broker bʁokˈœʁ|brokers bʁokˈœʁ|bitcoin bitkɔjˈn|bitcoins bitkɔjˈn|ethereum eteʁeˈɔm|ether etˈɛʁ|solana solanˈa|crypto kʁiptˈo|stablecoin stebœlkɔjˈn|stablecoins stebœlkɔjˈn|token tokˈɛn|tokens tokˈɛn|blockchain blɔktʃˈɛjn|wallet walˈɛt|staking stɛjkˈiŋ|mining majnˈiŋ|halving alvˈiŋ|binance binˈans|coinbase kɔjnbˈɛjz|" +
   "bid bˈid|ask ˈask|spread spʁˈɛd|spreads spʁˈɛd|short ʃˈɔʁt|shorts ʃˈɔʁt|shorter ʃɔʁtˈe|long lˈɔ̃|put pˈut|puts pˈut|call kˈol|calls kˈol|strike stʁˈajk|strikes stʁˈajk|swap swˈap|swaps swˈap|forward fɔʁwˈaʁd|forwards fɔʁwˈaʁd|future fjutʃˈœʁ|futures fjutʃˈœʁs|hedge ˈɛdʒ|hedging ɛdʒˈiŋ|hedger ɛdʒˈe|funds fˈœnds|fund fˈœnd|stop stˈɔp|loss lˈɔs|take tˈɛjk|profit pʁɔfˈi|profits pʁɔfˈi|slippage slipˈɛdʒ|gap ɡˈap|gaps ɡˈap|drawdown dʁodˈawn|breakout bʁɛkˈawt|pullback pulbˈak|momentum momɛntˈɔm|trend tʁˈɛnd|carry kaʁˈi|yield jˈild|yields jˈild|leverage levəʁˈɛdʒ|margin maʁdʒˈin|cash kˈaʃ|flow flˈo|flows flˈo|market maʁkˈɛt|maker mɛjkˈœʁ|makers mɛjkˈœʁ|making mɛjkˈiŋ|taker tɛjkˈœʁ|backtest baktˈɛst|backtests baktˈɛst|backtester baktɛstˈe|smile smˈajl|skew skjˈu|gamma ɡamˈa|vega veɡˈa|theta tetˈa|delta dɛltˈa|rho ʁˈo|squeeze skwˈiz|rally ʁalˈi|crash kʁˈaʃ|krach kʁˈak|krachs kʁˈak|boom bˈum|fed fˈɛd|forex fɔʁˈɛks|nasdaq nazdˈak|wall wˈol|street stʁˈit|dow dˈaw|jones dʒˈons|nvidia nvidjˈa|apple apˈœl|google ɡuɡˈœl|tesla tɛslˈa|microsoft majkʁosˈɔft|goldman ɡɔldmˈan|sachs sˈaks|lehman lemˈan|brothers bʁozˈœʁs|bloomberg blumbˈœʁɡ|reuters ʁɔjtˈœʁs|" +
   "watch wˈatʃ|list lˈist|watchlist watʃlˈist|leaderboard lidœʁbˈɔʁd|dashboard daʃbˈɔʁd|desk dˈɛsk|desks dˈɛsk|quiz kwˈiz|score skˈɔʁ|risk ʁˈisk|off ˈɔf|on ɔ̃|pip pˈip|pips pˈip|tick tˈik|ticks tˈik|twap twˈap|vwap vewˈap|fomo fomˈo|fear fˈiʁ|greed ɡʁˈid|funding fœndˈiŋ|rate ʁˈɛjt|setup setˈœp|stock stˈɔk|stocks stˈɔk|picking pikˈiŋ|value valjˈu|growth ɡʁˈɔf|email imˈɛjl|mail mˈɛjl|online onlˈajn|feedback fidbˈak|timing tajmˈiŋ|reporting ʁəpɔʁtˈiŋ|bankroll bɑ̃kʁˈol|chat tʃˈat|live lˈajv|buy bˈaj|sell sˈɛl|hold ˈold|bull bˈul|bear bˈɛʁ|bullish bulˈiʃ|bearish bɛʁˈiʃ|gemini dʒeminˈaj|qwen kwˈɛn|claude klˈod|orange ɔʁˈɑ̃ʒ|money monˈɛ|wave wˈɛjv|bamako bamakˈo|dakar dakˈaʁ|abidjan abidʒˈɑ̃|sonatel sonatˈɛl|uemoa yemoˈa|afrique afʁˈik|franc fʁˈɑ̃|francs fʁˈɑ̃|naira najʁˈa|yuan ɥˈan|yen jˈɛn|usdt yɛsdetˈe|etc ɛtseteʁˈa|versus vɛʁsˈys|ok okˈɛ|web wˈɛb|ira iʁˈa|app ˈap|apps ˈap")
    .split("|").forEach(x => { const [w, p] = x.split(" "); X[w] = p.normalize("NFD"); });
  // Sigles que l'on dit comme un mot
  const WORDY = { FCFA: "ɛf se ɛf ˈa", CFA: "se ɛf ˈa", OPEP: "opˈɛp", OPEC: "opˈɛk", UEMOA: "yemoˈa", CEDEAO: "sedeaˈo", NASDAQ: "nazdˈak", MACD: "makdˈe", VIX: "vˈiks", TWAP: "twˈap", VWAP: "vewˈap", VAR: "vˈaʁ", FOMO: "fomˈo", CAC: "kˈak", DAX: "dˈaks", FED: "fˈɛd", NFT: "ɛn ɛf tˈe", COVID: "kovˈid", QUANTORA: X.quantora, OTC: "o te sˈe", PNL: "pe ɛn ˈɛl", IA: "i ˈa", AI: "i ˈa", DEFI: "defˈi", SOL: "sˈɔl", ONU: "ˈɔny", OK: "okˈɛ", SONATEL: "sonatˈɛl", SWIFT: "swˈift", SOFR: "sofˈɛʁ", ESTR: "ˈɛstœʁ", HODL: "ˈɔdœl", GARCH: "ɡˈaʁtʃ", SAFE: "sˈɛjf", LONG: "lˈɔ̃", SHORT: "ʃˈɔʁt", BUY: "bˈaj", SELL: "sˈɛl", CALL: "kˈol", PUT: "pˈut" };
  const LET = { a: "a", b: "be", c: "se", d: "de", e: "ə", f: "ɛf", g: "ʒe", h: "aʃ", i: "i", j: "ʒi", k: "ka", l: "ɛl", m: "ɛm", n: "ɛn", o: "o", p: "pe", q: "ky", r: "ɛʁ", s: "ɛs", t: "te", u: "y", v: "ve", w: "dublvˈe", x: "iks", y: "iɡʁˈɛk", z: "zˈɛd" };
  const spell = w => { const p = [...w.toLowerCase()].map(c => LET[c] || "").filter(Boolean); if (!p.length) return ""; const z = p.pop(); return p.concat(z.includes("ˈ") ? z : z.replace(/^([^aeiouyɛɔəœø]*)/, "$1ˈ")).join(""); };

  // ---------- Nombres ----------
  const U = "zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf".split(" "), T = ["", "", "vingt", "trente", "quarante", "cinquante", "soixante", "soixante", "quatre-vingt", "quatre-vingt"];
  function n99(n) { if (n < 20) return U[n]; const t = Math.floor(n / 10), k = t === 7 || t === 9 ? n - (t - 1) * 10 : n % 10; const b = T[t]; if (!k) return b; return b + (k === 1 && t < 8 || k === 11 && t === 7 ? " et " : " ") + U[k]; }
  function int(n) {
    if (n < 100) return n99(n);
    if (n < 1000) { const c = Math.floor(n / 100), r = n % 100; return (c > 1 ? U[c] + " " : "") + "cent" + (r ? " " + n99(r) : ""); }
    for (const [v, s, p] of [[1e12, "billion", "billions"], [1e9, "milliard", "milliards"], [1e6, "million", "millions"], [1000, "mille", "mille"]]) if (n >= v) {
      const q = Math.floor(n / v), r = n % v; return (v === 1000 && q === 1 ? "" : int(q) + " ") + (q > 1 ? p : s) + (r ? " " + int(r) : "");
    }
    return "";
  }
  function num(s) {
    s = s.replace(/[\s\u00a0\u202f]/g, "");
    const [a, b] = s.split(/[.,]/);
    if (a.length > 15) return [...a].map(c => U[+c]).join(" ");
    let o = int(+a);
    if (b) { const z = b.match(/^0*/)[0].length; const r = b.slice(z); o += " virgule " + "zéro ".repeat(z) + (r ? (r.length <= 3 ? int(+r) : [...r].map(c => U[+c]).join(" ")) : ""); }
    return o.trim();
  }

  // Le texte tel qu'on le dirait : symboles, unités et chiffres en toutes lettres
  function say(t) {
    const N = "\\d{1,3}(?:[ \\u00a0\\u202f]\\d{3})+(?:[.,]\\d+)?|\\d+(?:[.,]\\d+)?";
    t = " " + t.normalize("NFC").replace(/[’ʼ`´]/g, "'").replace(/[\u00ad\u200b\ufeff\ufe0f]/g, "").replace(/https?:\/\/\S+/g, " lien ").replace(/\p{Extended_Pictographic}/gu, " ") + " ";
    t = t.replace(/\bS&P\b/g, "S et P").replace(/\bP&L\b/gi, "PNL").replace(/\bR&D\b/g, "R et D").replace(/&/g, " et ")
      .replace(/\bvs\.?(?=\s)/gi, "contre").replace(/\bex\.\s*:?/gi, "exemple : ").replace(/\bc\.-à-d\.?/gi, "c'est-à-dire").replace(/\bp\. ex\./gi, "par exemple").replace(/\bn°\s*/gi, "numéro ").replace(/\betc\.(?=\s+[A-ZÀ-Ý])/g, "etc. ").replace(/\betc\.\.\.|\betc…/g, "etc.").replace(/\betc\.(?=\s+[a-zà-ÿ,;:)])/g, "etc,")
      .replace(/\bM\.(?=\s[A-Z])/g, "monsieur").replace(/\b1er\b/g, "premier").replace(/\b1re\b/g, "première").replace(/\b(\d+)e\b/g, (_, n) => int(+n).replace(/f$/, "v").replace(/e$/, "").replace(/q$/, "qu") + "ième")
      .replace(/\b(\d{1,2})\s?h\s?(\d{2})?\b/g, (_, h, m) => int(+h) + (+h === 1 ? "e heure " : " heures ") + (m && +m ? int(+m) : ""));
    t = t.replace(new RegExp(`([$€£¥])\\s?(${N})`, "g"), "$2 $1").replace(new RegExp(`(\\d)\\s?[-–]\\s?(\\d)(?=[\\d\\s.,]*\\s?(?:%|\\$|€|FCFA|jours|ans|mois|minutes|bps?))`, "g"), "$1 à $2");
    t = t.replace(/(^|[\s(=:,])[−–-]\s?(?=\d)/g, "$1 moins ").replace(/(^|[\s(=:,])\+\s?(?=\d)/g, "$1 plus ");
    t = t.replace(new RegExp(`(${N})\\s?(Mds?|bn|M|k|K)(?=[\\s$€.,;)]|$)`, "g"), (_, n, u) => n + ({ k: " mille", K: " mille", M: " millions" }[u] || " milliards"));
    t = t.replace(/%/g, " pour cent ").replace(/‰/g, " pour mille ").replace(/\$/g, " dollars ").replace(/€/g, " euros ").replace(/£/g, " livres ").replace(/¥/g, " yens ").replace(/\bbps?\b/g, " points de base ")
      .replace(/×/g, " fois ").replace(/(\d)\s?x\b/gi, "$1 fois").replace(/\bx\s?(?=\d)/gi, " fois ").replace(/÷/g, " divisé par ").replace(/≈|~/g, " environ ").replace(/≥/g, " supérieur ou égal à ").replace(/≤/g, " inférieur ou égal à ").replace(/=/g, " égale ").replace(/\s>\s/g, " supérieur à ").replace(/\s<\s/g, " inférieur à ").replace(/→|⇒/g, ", ").replace(/√/g, " racine de ").replace(/²/g, " au carré ").replace(/Δ/g, " delta ").replace(/σ/g, " sigma ").replace(/π/g, " pi ").replace(/ρ/g, " rho ")
      .replace(/\s[−]\s/g, " moins ").replace(/\s\+\s/g, " plus ").replace(/\s\*\s/g, " fois ").replace(/(\d)\s?\/\s?(\d)/g, "$1 sur $2").replace(/\//g, " ");
    t = t.replace(new RegExp(N, "g"), n => " " + num(n) + " ");
    return t.replace(/[«»“”"()[\]{}]/g, ", ").replace(/\s[—–-]\s/g, ", ").replace(/…|\.{2,}/g, ". ").replace(/[•·|*_#^\\]/g, " ").replace(/\s+/g, " ").replace(/\s+([,.;:!?])/g, "$1").replace(/([,.;:!?])(?:\s*[,;:])+/g, "$1").replace(/[,;:]\s*([.!?])/g, "$1").trim();
  }

  // ---------- Mot inconnu : règles de lecture ----------
  const RU = [["eaux$", "o"], ["eau", "o"], ["aux$", "o"], ["ouill", "uj"], ["eill?", "ɛj"], ["aill?(?![aeiou]$)", "aj"], ["ill", "ij"], ["tions?$", "sjɔ̃"], ["tion", "sjɔn"], ["oin", "wɛ̃"], ["ien(?![aeiouynm])", "jɛ̃"], ["[ae]in(?![aeiouynm])", "ɛ̃"], ["[iy][nm](?![aeiouyénm])", "ɛ̃"], ["[ae][nm](?![aeiouyénm])", "ɑ̃"], ["o[nm](?![aeiouyénm])", "ɔ̃"], ["un(?![aeiouyénm])", "œ̃"], ["oy", "waj"], ["o[iî]", "wa"], ["o[uùû]", "u"], ["a[iî]", "ɛ"], ["ei", "ɛ"], ["au", "o"], ["œu|eu", "œ"], ["œ", "œ"], ["ph", "f"], ["sch|sh|ch", "ʃ"], ["gn", "ɲ"], ["qu|q", "k"], ["gu(?=[eiéèê])", "ɡ"], ["ge(?=[aou])", "ʒ"], ["g(?=[eiyéèê])", "ʒ"], ["gg?", "ɡ"], ["cc(?=[eiéè])", "ks"], ["c(?=[eiyéèêœ])", "s"], ["ç", "s"], ["cc?|ck", "k"], ["th|tt?", "t"], ["ss", "s"], ["(?<=[aeiouyéèê])s(?=[aeiouyéèê])", "z"], ["s", "s"], ["er$|ez$", "e"], ["et$", "ɛ"], ["e$", ""], ["e(?=[^aeiouyéè]{2})", "ɛ"], ["e", "ə"], ["[éë]", "e"], ["[èê]", "ɛ"], ["[aàâä]", "a"], ["[iîï]", "i"], ["[oôö]", "o"], ["[uùûü]", "y"], ["y", "i"], ["rr?", "ʁ"], ["ll?", "l"], ["mm?", "m"], ["nn?", "n"], ["pp?", "p"], ["bb?", "b"], ["dd?", "d"], ["ff?", "f"], ["v", "v"], ["w", "w"], ["j", "ʒ"], ["k", "k"], ["x", "ks"], ["zz?", "z"], ["h", ""]].map(([a, b]) => [new RegExp(a, "y"), b.normalize("NFD")]);
  function rules(w) {
    if (!/[aeiouyàâéèêëîïôöùûüœ]/.test(w)) return spell(w);
    let s = w.length > 3 ? w.replace(/(?<=[^s])(?:es|s|ent|t|d|x)$/, m => m === "ent" || m === "es" ? "e" : "") : w, o = "", i = 0;
    while (i < s.length) { let hit = false; for (const [r, p] of RU) { r.lastIndex = i; const m = r.exec(s); if (m && m[0]) { o += p; i += m[0].length; hit = true; break; } } if (!hit) i++; }
    return stress(o);
  }
  // Accent sur la dernière voyelle, comme en français
  function stress(p) { if (/ˈ/.test(p)) return p; const m = [...p.matchAll(/[aeiouyɑɔɛœø]/g)]; if (!m.length) return p; const k = m[m.length - 1].index; return p.slice(0, k) + "ˈ" + p.slice(k); }

  function word(w, raw) {
    if (WORDY[raw]) return WORDY[raw].normalize("NFD").replace(/ /g, "");
    if (/^[A-Z]{2,5}s?$/.test(raw) && !(raw.length > 3 && D.has(w) && /[AEIOUY]/.test(raw))) return spell(raw);
    if (F[w] !== undefined) return F[w];
    if (X[w]) return X[w];
    if (w.length === 1) return spell(w);
    const d = D.get(w); if (d) return d;
    if (w.includes("-")) return w.split("-").filter(Boolean).map(x => word(x, x)).join("");
    for (const [a, b] of [[/s$/, ""], [/es$/, ""], [/x$/, ""], [/e$/, ""]]) { const k = w.replace(a, b); if (k !== w && k.length > 2 && a.source !== "e$" && (X[k] || D.has(k))) return X[k] || D.get(k); }
    return rules(w);
  }

  // ---------- Liaisons ----------
  const Z = S("les des ces mes tes ses nos vos aux nous vous ils elles très plus sans dans chez sous quels quelles plusieurs quelques deux trois six dix leurs certains certaines autres grands grandes petits petites premiers mêmes bons nouveaux gros millions milliards"), NN = S("un mon ton son en on aucun bien rien"), TT = S("est sont quand tout ont petit grand cent vingt sept huit");
  const NUM = S("un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize vingt cent mille");
  const HA = /^(hauss|haut|hors|huit|hasard|héros|hont|handicap|hedg|heurt|harcel|hâte|halt|hibou|hockey|hold|hard|hall|hallo|hacke|hub|onze|ouai|yen|yuan|yield|oui)/;
  const vow = w => /^[aeiouyàâéèêëîïôöùûüœh]/.test(w) && !HA.test(w);

  function clause(c) {
    const out = [], ws = c.match(/[\p{L}\d]+(?:[-'][\p{L}\d]+)*'?/gu) || [];
    const L = [];
    ws.forEach(raw => {
      // élisions : l'action, qu'il, aujourd'hui
      let r = raw, m;
      const low = r.toLowerCase();
      if (/^aujourd'hui$/.test(low)) { L.push({ w: low, p: "oʒuʁdyˈi" }); return; }
      if (/^c'est-à-dire$/.test(low)) { L.push({ w: low, p: "sɛtadˈiʁ" }); return; }
      let pre = "";
      while ((m = r.match(/^([a-zA-Z]+)'(.*)$/)) && EL[m[1].toLowerCase()]) { pre += EL[m[1].toLowerCase()]; r = m[2]; }
      if (!r) { if (pre) L.push({ w: "", p: pre }); return; }
      const w = r.toLowerCase();
      L.push({ w, p: null, r, pre });
    });
    L.forEach((x, i) => {
      if (x.p === null) x.p = x.pre + word(x.w, x.r);
      const nx = L[i + 1];
      const isNum = NUM.has(x.w);
      if (nx && nx.r && !nx.pre && !/^[A-Z]{2,}/.test(nx.r) && vow(nx.w) && !(isNum && F[nx.w] !== undefined && !(x.w === "vingt" && nx.w === "et"))) {
        if (Z.has(x.w)) x.p = x.p.replace(/s$/, "") + "z"; else if (NN.has(x.w)) x.p += "n"; else if (TT.has(x.w) && !/t$/.test(x.p)) x.p += "t";
      } else if (nx && (x.w === "six" || x.w === "dix")) x.p = x.w === "six" ? "si" : "di";
      else if (x.w === "six" || x.w === "dix") x.p = x.w === "six" ? "sˈis" : "dˈis";
      if (x.w === "vingt" && nx && NUM.has(nx.w)) x.p = "vˈɛ̃t";
      if (x.w === "huit" && nx && !vow(nx.w)) x.p = "yˈi";
      if (x.w === "tous" && nx && /^(les|ces|mes|tes|ses|nos|vos|leurs)$/.test(nx.w)) x.p = "tu";
      // dernier mot du groupe : toujours accentué
      if (!nx) x.p = stress(x.p.replace(/ˌ/g, "ˈ"));
      out.push(x.p.normalize("NFD"));
    });
    return out.join(" ");
  }
  function phonemes(t) {
    return (say(t).match(/[^,.;:!?]+[,.;:!?]?/g) || []).map(s => { const e = /[,.;:!?]$/.test(s) ? s.slice(-1) : ""; const p = clause(s); return p ? p + e : ""; }).filter(Boolean).join(" ");
  }
  // Découpe un long texte en phrases courtes : la lecture commence vite et s'enchaîne
  function split(t) {
    const o = [];
    t.replace(/\s+/g, " ").trim().split(/(?<=[.!?…])\s+(?=[«"“(]?[\p{Lu}\d«"“])/u).forEach(s => {
      while (s.length > 220) { let k = Math.max(s.lastIndexOf("; ", 200), s.lastIndexOf(" : ", 200), s.lastIndexOf(", ", 200)); if (k < 60) k = s.lastIndexOf(" ", 200); if (k < 60) break; o.push(s.slice(0, k + 1).trim()); s = s.slice(k + 1).trim(); }
      if (/[\p{L}\d]/u.test(s)) o.push(s);
    });
    return o;
  }
  g.FR = { load: txt => { D = new Map(txt.split("\n").map(l => { const k = l.indexOf(" "); return [l.slice(0, k), l.slice(k + 1)]; })); }, phonemes, say, split, has: w => D.has(w) };
})(typeof self !== "undefined" ? self : globalThis);
