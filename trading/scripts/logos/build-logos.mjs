// Génère trading/js/logos.js : logos des marchés en SVG intégré (aucun appel réseau dans l'appli).
// Sources (npm) : cryptocurrency-icons (CC0), simple-icons (CC0, marques citées à titre d'identification),
// flag-icons (MIT), lucide-static (ISC). Usage : node build-logos.mjs <dossier node_modules> <sortie>
import fs from "fs";
import path from "path";
const NM = process.argv[2], OUT = process.argv[3];
const rd = p => fs.readFileSync(path.join(NM, p), "utf8");
// Retire la déclaration XML et tous les commentaires (balayage caractère par caractère, sans expression régulière)
function noComments(s) {
  let out = "", i = 0;
  while (i < s.length) {
    const a = s.indexOf("<!--", i);
    if (a < 0) { out += s.slice(i); break; }
    out += s.slice(i, a);
    const e1 = s.indexOf("-->", a + 4), e2 = s.indexOf("--!>", a + 4);
    const ends = [e1 < 0 ? Infinity : e1 + 3, e2 < 0 ? Infinity : e2 + 4];
    const end = Math.min(...ends);
    if (end === Infinity) break;          // commentaire jamais fermé : on ignore la suite
    i = end;
  }
  return out;
}
const strip = s => { s = noComments(s); const x = s.indexOf("?>"); if (s.trimStart().startsWith("<?xml") && x >= 0) s = s.slice(x + 2); return s.split("\n").map(l => l.trim()).join(" ").split("> <").join("><").trim(); };
const inner = s => strip(s).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
const vb = s => (strip(s).match(/viewBox="([^"]+)"/) || [, "0 0 24 24"])[1];
const L = {};
// Cryptos : pastille officielle en couleur
const CRYPTO = { BTCUSDT: "btc", ETHUSDT: "eth", SOLUSDT: "sol", BNBUSDT: "bnb", XRPUSDT: "xrp", DOGEUSDT: "doge", PAXGUSDT: "paxg" };
for (const [k, f] of Object.entries(CRYPTO)) { const s = rd(`cryptocurrency-icons/svg/color/${f}.svg`); L[k] = { t: "full", vb: vb(s), b: inner(s) }; }
// Actions : logo blanc sur la couleur de la marque
const sim = JSON.parse(rd("simple-icons/data/simple-icons.json"));
const SIC = n => { const f = rd(`simple-icons/icons/${n}.svg`); return { vb: vb(f), b: inner(f).replace(/<title>[^<]*<\/title>/, "") }; };
const brand = (id, slug, bg) => { const g = SIC(slug); L[id] = { t: "glyph", bg, vb: g.vb, b: g.b }; };
brand("AAPL", "apple", "#111111"); brand("NVDA", "nvidia", "#76B900"); brand("TSLA", "tesla", "#CC0000"); brand("META", "meta", "#0467DF");
brand("BRVM:ORAC", "orange", "#FF7900"); brand("BRVM:SNTS", "orange", "#FF7900"); brand("BRVM:UNLC", "unilever", "#1F36C7");
// Marques absentes de simple-icons : dessin simple
L.MSFT = { t: "full", vb: "0 0 24 24", b: '<rect width="24" height="24" rx="12" fill="#fff"/><rect x="5" y="5" width="6.6" height="6.6" fill="#F25022"/><rect x="12.4" y="5" width="6.6" height="6.6" fill="#7FBA00"/><rect x="5" y="12.4" width="6.6" height="6.6" fill="#00A4EF"/><rect x="12.4" y="12.4" width="6.6" height="6.6" fill="#FFB900"/>' };
L.AMZN = { t: "full", vb: "0 0 24 24", b: '<rect width="24" height="24" rx="12" fill="#232F3E"/><text x="12" y="13.6" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="9.5" fill="#fff">a</text><path d="M7.2 15.4c3.1 1.9 6.6 1.9 9.6 0" fill="none" stroke="#FF9900" stroke-width="1.3" stroke-linecap="round"/><path d="M15.4 14.5l1.6.8-.5 1.6" fill="none" stroke="#FF9900" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>' };
// Drapeaux (indices, devises, BRVM)
const FL = {};
for (const c of "us fr de gb jp hk eu cn ng za ci sn bf bj tg ml ne gw".split(" ")) { const s = rd(`flag-icons/flags/1x1/${c}.svg`); FL[c] = { vb: vb(s), b: inner(s).replace(/ id="[^"]*"/g, "") }; }
const IDX = { SPX: "us", NDX: "us", DJI: "us", CAC: "fr", DAX: "de", FTSE: "gb", N225: "jp", HSI: "hk", US10Y: "us" };
for (const [k, c] of Object.entries(IDX)) L[k] = { t: "flag", f: c };
const FX = { EURUSD: ["eu", "us"], EURUSDT: ["eu", "us"], GBPUSD: ["gb", "us"], USDJPY: ["us", "jp"], USDCNY: ["us", "cn"], USDNGN: ["us", "ng"], USDZAR: ["us", "za"] };
for (const [k, p] of Object.entries(FX)) L[k] = { t: "pair", f: p };
// Matières premières : pictogramme sobre sur la couleur du produit
const LU = n => inner(rd(`lucide-static/icons/${n}.svg`));
const com = (id, icon, bg, fg = "#fff") => { L[id] = { t: "line", bg, fg, b: LU(icon) }; };
com("BRENT", "droplet", "#1F2937"); com("WTI", "droplet", "#374151"); com("COTTON", "flower-2", "#E7E2D6", "#5B5346");
com("COCOA", "bean", "#5D3A1A"); com("COFFEE", "coffee", "#4B2E1E");
L.GOLD = { t: "full", vb: "0 0 24 24", b: '<rect width="24" height="24" rx="12" fill="#F4E3A1"/><path d="M5.5 15.5l2-5h9l2 5z" fill="#D4A017" stroke="#9A7209" stroke-width=".8" stroke-linejoin="round"/><path d="M8 10.5l1.3-3h5.4l1.3 3" fill="#E9C349" stroke="#9A7209" stroke-width=".8" stroke-linejoin="round"/>' };
L.SILVER = { t: "full", vb: "0 0 24 24", b: '<rect width="24" height="24" rx="12" fill="#E5E7EB"/><path d="M5.5 15.5l2-5h9l2 5z" fill="#B8BEC6" stroke="#6B7280" stroke-width=".8" stroke-linejoin="round"/><path d="M8 10.5l1.3-3h5.4l1.3 3" fill="#D1D5DB" stroke="#6B7280" stroke-width=".8" stroke-linejoin="round"/>' };
const out = `/* Logos des marchés (généré par scripts/logos/build-logos.mjs, ne pas modifier à la main).
   Cryptos : cryptocurrency-icons (CC0). Actions : simple-icons (CC0) ; les marques appartiennent à leurs
   propriétaires et ne servent qu'à identifier l'actif. Drapeaux : flag-icons (MIT). Pictogrammes : Lucide (ISC). */
window.M = window.M || {};
M.LOGOS = ${JSON.stringify(L)};
M.FLAGS = ${JSON.stringify(FL)};
`;
fs.writeFileSync(OUT, out);
console.log(Object.keys(L).length, "logos,", (out.length / 1024).toFixed(1), "Ko");
