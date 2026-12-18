// Courbes de taux réelles pour le Bond Desk : Trésor américain (taux au pair publiés chaque jour)
// et zone euro (courbe des États notés AAA publiée par la BCE). Écrit trading/data/curves.json.
// Chaque courbe est résumée par les 4 paramètres de Nelson-Siegel utilisés par le desk (b0, b1, b2, tau).
import { writeFile, readFile } from "node:fs/promises";

const OUT = new URL("../data/curves.json", import.meta.url);
const UA = { "User-Agent": "QUANTORA-curves/1.0 (simulateur éducatif)" };

async function get(url) {
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`${url} → ${r.status}`);
  return r.text();
}

// Ajuste Nelson-Siegel : grille sur tau, moindres carrés linéaires pour b0, b1, b2
function fitNS(pts) {
  const basis = (t, tau) => { const x = Math.max(t, 1e-4) / tau, e = (1 - Math.exp(-x)) / x; return [1, e, e - Math.exp(-x)]; };
  let best = null;
  for (let tau = 0.3; tau <= 8; tau += 0.05) {
    const X = pts.map(([t]) => basis(t, tau)), y = pts.map(p => p[1]);
    // Équations normales 3 x 3
    const A = [0, 1, 2].map(i => [0, 1, 2].map(j => X.reduce((s, r) => s + r[i] * r[j], 0)));
    const b = [0, 1, 2].map(i => X.reduce((s, r, k) => s + r[i] * y[k], 0));
    const sol = solve3(A, b); if (!sol) continue;
    const err = X.reduce((s, r, k) => s + (r[0] * sol[0] + r[1] * sol[1] + r[2] * sol[2] - y[k]) ** 2, 0);
    if (!best || err < best.err) best = { err, p: [...sol, tau] };
  }
  if (!best) throw new Error("ajustement impossible");
  const r2 = v => Math.round(v * 100) / 100;
  return { ns: best.p.map(r2), rmse: Math.round(Math.sqrt(best.err / pts.length) * 1000) / 1000 };
}
function solve3(A, b) {
  const M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < 3; c++) {
    let p = c; for (let r = c + 1; r < 3; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-12) return null;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < 3; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k < 4; k++) M[r][k] -= f * M[c][k]; }
  }
  return [0, 1, 2].map(i => M[i][3] / M[i][i]);
}

async function us() {
  const y = new Date().getUTCFullYear();
  let csv = await get(`https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv/${y}/all?type=daily_treasury_yield_curve&field_tdr_date_value=${y}&page&_format=csv`);
  if (csv.trim().split("\n").length < 2) csv = await get(`https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv/${y - 1}/all?type=daily_treasury_yield_curve&field_tdr_date_value=${y - 1}&page&_format=csv`);
  const [head, row] = csv.trim().split("\n");
  const cols = head.split(",").map(s => s.replace(/"/g, "").trim()), vals = row.split(",");
  const T = { "1 Mo": 1 / 12, "2 Mo": 2 / 12, "3 Mo": 0.25, "4 Mo": 4 / 12, "6 Mo": 0.5, "1 Yr": 1, "2 Yr": 2, "3 Yr": 3, "5 Yr": 5, "7 Yr": 7, "10 Yr": 10, "20 Yr": 20, "30 Yr": 30 };
  const pts = cols.map((c, i) => [T[c] && Math.round(T[c] * 1000) / 1000, parseFloat(vals[i])]).filter(([t, v]) => t && isFinite(v));
  const [m, d, yy] = vals[0].split("/");
  if (pts.length < 6) throw new Error("Trésor : trop peu de points");
  return { date: `${yy}-${m}-${d}`, source: "U.S. Department of the Treasury, taux au pair", pts, ...fitNS(pts) };
}

async function eu() {
  const keys = ["3M", "6M", "1Y", "2Y", "3Y", "5Y", "7Y", "10Y", "15Y", "20Y", "30Y"];
  const csv = await get(`https://data-api.ecb.europa.eu/service/data/YC/B.U2.EUR.4F.G_N_A.SV_C_YM.${keys.map(k => "SR_" + k).join("+")}?lastNObservations=1&format=csvdata`);
  const lines = csv.trim().split("\n"), head = lines[0].split(",");
  const iK = head.indexOf("DATA_TYPE_FM"), iD = head.indexOf("TIME_PERIOD"), iV = head.indexOf("OBS_VALUE");
  const yr = k => k.endsWith("M") ? parseInt(k) / 12 : parseInt(k);
  let date = "";
  const pts = lines.slice(1).map(l => { const c = l.split(","); date = c[iD] > date ? c[iD] : date; return [yr(c[iK].replace("SR_", "")), parseFloat(c[iV])]; })
    .filter(([t, v]) => t && isFinite(v)).sort((a, b) => a[0] - b[0]).map(([t, v]) => [t, Math.round(v * 1000) / 1000]);
  if (pts.length < 6) throw new Error("BCE : trop peu de points");
  return { date, source: "Banque centrale européenne, courbe des États notés AAA", pts, ...fitNS(pts) };
}

let old = {}; try { old = JSON.parse(await readFile(OUT, "utf8")); } catch { /* premier passage */ }
const out = { updated: new Date().toISOString() };
for (const [k, f] of [["us", us], ["eu", eu]]) {
  try { out[k] = await f(); console.log(k, out[k].date, out[k].ns, "rmse", out[k].rmse); }
  catch (e) { console.error(k, e.message); if (old[k]) out[k] = old[k]; }
}
if (!out.us && !out.eu) { console.error("Aucune courbe"); process.exit(old.us || old.eu ? 0 : 1); }
await writeFile(OUT, JSON.stringify(out) + "\n");
