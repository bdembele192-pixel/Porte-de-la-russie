// Édition Russie : cours de la Bourse de Moscou (API ISS, gratuit, différé de 15 min) et communiqués de la Banque de Russie.
// Écrit trading/data/ru.json. Lancé par .github/workflows/quotes.yml. Une source en panne garde la copie précédente.
import { readFile, writeFile } from "node:fs/promises";
import https from "node:https";
import { X509Certificate } from "node:crypto";
import { parse } from "./news-core.mjs";

const OUT = new URL("../data/ru.json", import.meta.url), DRY = process.argv.includes("--dry"), now = Date.now();
await import("../js/marketdata.js");
const { MOEX, moexUrls, moexCandles, parseMoex, parseCandles, moexOpen } = globalThis.M.MD;
const get = async u => {
  const r = await fetch(u, { headers: { "user-agent": "Mozilla/5.0 (compatible; QuantoraBot/1.0)", origin: "https://bdembele192-pixel.github.io" }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error("HTTP " + r.status);
  if (DRY) console.log(r.status, "CORS:", r.headers.get("access-control-allow-origin"), u.slice(0, 90));
  return r;
};
// iss.moex.com présente un certificat du centre russe (НУЦ Минцифры), inconnu de Node. On l'accepte pour ce seul serveur,
// après contrôle de l'empreinte publiée de la racine. La vérification TLS n'est jamais désactivée.
const ROOT = "D2:6D:2D:02:31:B7:C3:9F:92:CC:73:85:12:BA:54:10:35:19:E4:40:5D:68:B5:BD:70:3E:97:88:CA:8E:CF:31";
const pem = (await readFile(new URL("./moex-ca.txt", import.meta.url), "utf8")).match(/-----BEGIN[\s\S]*?END CERTIFICATE-----/g);
if (new X509Certificate(pem[0]).fingerprint256 !== ROOT) throw new Error("certificat racine inattendu");
const moex = u => new Promise((ok, ko) => {
  const url = new URL(u); if (url.hostname !== "iss.moex.com") return ko(new Error("hôte"));
  https.get(url, { ca: pem, timeout: 20000, headers: { "user-agent": "QuantoraBot/1.0", origin: "https://bdembele192-pixel.github.io" } }, r => {
    let b = ""; r.setEncoding("utf8"); r.on("data", x => b += x);
    r.on("end", () => { if (DRY) console.log(r.statusCode, "CORS:", r.headers["access-control-allow-origin"], u.slice(45, 110)); if (r.statusCode !== 200) return ko(new Error("HTTP " + r.statusCode)); try { ok(JSON.parse(b)); } catch (e) { ko(e); } });
  }).on("error", ko).on("timeout", function () { this.destroy(new Error("délai")); });
});
let prev = {}; try { prev = JSON.parse(await readFile(OUT, "utf8")); } catch { /* premier passage */ }
const log = [], out = { generatedAt: prev.generatedAt, items: prev.items || [], hist: prev.hist || {}, histAt: prev.histAt || 0, news: prev.news || [] };

try {
  const docs = []; for (const u of moexUrls()) docs.push(await moex(u));
  const items = parseMoex(docs, now);
  if (items.length < 5) throw new Error(items.length + " cours");
  out.items = items; log.push("OK MOEX " + items.length);
} catch (e) { log.push("KO MOEX " + e.message + " " + ((e.cause && e.cause.code) || "")); }

// La Bourse de Moscou refuse souvent les serveurs étrangers : copie de secours par TradingView
if (log[0].startsWith("KO")) try {
  const r = await fetch("https://scanner.tradingview.com/russia/scan", { method: "POST", headers: { "content-type": "application/json", "user-agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(20000),
    body: JSON.stringify({ symbols: { tickers: MOEX.flatMap(([id]) => ["RUS:" + id, "MOEX:" + id]) }, columns: ["close", "change", "open", "high", "low", "Value.Traded", "update_time"] }) });
  if (!r.ok) throw new Error("HTTP " + r.status);
  const by = {}; ((await r.json()).data || []).forEach(x => { const id = x.s.split(":")[1]; if (x.d[0] > 0) by[id] = x; });
  if (DRY) console.log(Object.values(by).map(x => x.s + " " + x.d.join(",")).join("\n"));
  const items = MOEX.filter(([id]) => by[id]).map(([id, name]) => {
    const d = by[id].d, idx = id === "IMOEX" || id === "RTSI", t = d[6] ? d[6] * 1000 : now;
    return { id: "MOEX:" + id, name, short: id, type: idx ? "MOEX indice" : "MOEX", cur: idx ? "pts" : "RUB", price: d[0], prev: +(d[0] / (1 + (d[1] || 0) / 100)).toPrecision(7), chg: +(d[1] || 0).toFixed(3),
      open: d[2], high: d[3], low: d[4], vol: Math.round(d[5] || 0), time: t, at: now, rt: false, open_: moexOpen(now) && now - t < 3600e3, delay: "différé 15 min", src: "TradingView" };
  });
  if (items.length < 5) throw new Error(items.length + " cours");
  out.items = items; log.push("OK TradingView " + items.length);
  // Une bougie par séance, en attendant l'historique direct
  for (const i of items) {
    const day = Math.floor((i.time + 3 * 3600e3) / 864e5) * 864e5 - 3 * 3600e3, h = out.hist[i.id] = out.hist[i.id] || [], b = [day, i.open || i.price, i.high || i.price, i.low || i.price, i.price, i.vol], l = h[h.length - 1];
    if (l && l[0] === day) h[h.length - 1] = b; else h.push(b);
    if (h.length > 262) h.shift();
  }
} catch (e) { log.push("KO TradingView " + e.message); }

if (now - out.histAt > 6 * 3600e3 && log[0].startsWith("OK")) {
  let n = 0;
  for (const [id] of MOEX) try {
    const h = parseCandles(await moex(moexCandles(id, 24, new Date(now - 380 * 864e5).toISOString().slice(0, 10))));
    if (h.length > 20) { out.hist["MOEX:" + id] = h.slice(-262); n++; }
  } catch (e) { /* on garde l'ancien */ }
  if (n) out.histAt = now;
  log.push("historique " + n);
}
for (const u of ["https://www.cbr.ru/rss/RssPress", "https://www.cbr.ru/rss/RssNews"]) try {
  const src = { id: "cbr", name: "Банк России", cat: "Banques centrales" };
  const xml = await get(u), buf = Buffer.from(await xml.arrayBuffer()), enc = (buf.toString("latin1").match(/encoding=["']([\w-]+)/) || [])[1] || "utf-8";
  const it = await parse(new TextDecoder(enc).decode(buf), src);
  if (!it.length) throw new Error("vide");
  const by = new Map(out.news.map(x => [x.id, x])); it.forEach(x => by.set(x.id, { ...x, date: x.date || (by.get(x.id) || {}).date || new Date(now).toISOString() }));
  out.news = [...by.values()].sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 40);
  log.push("OK Banque de Russie " + it.length);
} catch (e) { log.push("KO Banque de Russie " + e.message); }

console.log(log.join("\n"));
const strip = o => JSON.stringify([o.items && o.items.map(i => [i.id, i.price, i.time]), o.histAt, o.news]);
if (DRY) console.log(out.items.slice(0, 4), out.news.slice(0, 2), Object.entries(out.hist).slice(0, 1).map(([k, v]) => [k, v.length, v.at(-1)]));
else if (strip(out) !== strip(prev)) { out.generatedAt = new Date(now).toISOString(); await writeFile(OUT, JSON.stringify(out).replace(/\},\{"id"/g, '},\n{"id"').replace(/\]\],"/g, ']],\n"') + "\n"); }
