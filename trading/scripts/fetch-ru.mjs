// Édition Russie : cours de la Bourse de Moscou (API ISS, gratuit, différé de 15 min) et communiqués de la Banque de Russie.
// Écrit trading/data/ru.json. Lancé par .github/workflows/quotes.yml. Une source en panne garde la copie précédente.
import { readFile, writeFile } from "node:fs/promises";
import { parse } from "./news-core.mjs";

const OUT = new URL("../data/ru.json", import.meta.url), DRY = process.argv.includes("--dry"), now = Date.now();
await import("../js/marketdata.js");
const { MOEX, moexUrls, moexCandles, parseMoex, parseCandles } = globalThis.M.MD;
const get = async u => {
  const r = await fetch(u, { headers: { "user-agent": "Mozilla/5.0 (compatible; QuantoraBot/1.0)", origin: "https://bdembele192-pixel.github.io" }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error("HTTP " + r.status);
  if (DRY) console.log(r.status, "CORS:", r.headers.get("access-control-allow-origin"), u.slice(0, 90));
  return r;
};
let prev = {}; try { prev = JSON.parse(await readFile(OUT, "utf8")); } catch { /* premier passage */ }
const log = [], out = { generatedAt: prev.generatedAt, items: prev.items || [], hist: prev.hist || {}, histAt: prev.histAt || 0, news: prev.news || [] };

try {
  const docs = []; for (const u of moexUrls()) docs.push(await (await get(u)).json());
  const items = parseMoex(docs, now);
  if (items.length < 5) throw new Error(items.length + " cours");
  out.items = items; log.push("OK MOEX " + items.length);
} catch (e) { log.push("KO MOEX " + e.message); }

if (now - out.histAt > 6 * 3600e3 && log[0].startsWith("OK")) {
  let n = 0;
  for (const [id] of MOEX) try {
    const h = parseCandles(await (await get(moexCandles(id, 24, new Date(now - 380 * 864e5).toISOString().slice(0, 10)))).json());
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
