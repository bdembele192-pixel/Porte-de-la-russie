/* QUANTORA · mode hors ligne (service worker).
   - Coquille de l'app (HTML, CSS, JS, icônes) : mise en cache à l'installation. La liste des fichiers est lue
     dans index.html : rien à tenir à jour à la main quand on ajoute un script.
   - Fichiers de l'app : servis depuis le cache puis rafraîchis en arrière-plan.
   - Données (cours, historique, actus du robot) : réseau d'abord, dernière copie si pas de connexion.
   - Polices Google : cache d'abord.
   - Prix en direct (Binance, CNBC), relais, comptes, IA : jamais mis en cache.
   Changer VERSION force le renouvellement complet du cache. */
const VERSION = "meche-v50-2026-12-26";
const SHELL = VERSION + "-app", DATA = VERSION + "-data", FONTS = "meche-fonts", VOIX = "quantora-voix-1";
const EXTRA = ["./", "index.html", "manifest.webmanifest", "legal.html", "legal-ru.html", "installer.html", "js/installer.js", "icons/installer-qr.png", "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png",
  "icons/maskable-192.png", "icons/maskable-512.png", "icons/apple-touch-icon.png", "icons/favicon-64.png", "icons/quantora-mark.webp", "icons/quantora-logo.webp", "icons/om-qr.png", "data/curves.json", "data/quotes.json", "data/news.json", "data/news-i18n.json", "data/history.json",
  "js/content/en.js", "js/content/zh.js", "js/content/ru.js", "js/content/en-plus.js", "js/content/zh-plus.js", "js/content/ru-plus.js", "js/content/vega-en.js", "js/content/vega-ru.js",
  "js/content/ui-en.js", "js/content/ui-zh.js", "js/content/ui-ru.js", "js/i18n2.js", "js/content/desk-en.js", "js/content/desk-ru.js", "js/content/desk-zh.js", "js/desks.js", "js/voice-rec.js", "js/voice-worker.js", "js/voice-fr.js", "vega/index.html", "vega/tour.js", "vega/ru.js", "vega/fr.js", "vega/help.js", "vega/missions.js", "desks/desk.css", "desks/desk.js", "desks/bond.html", "desks/swap.html", "desks/risk.html", "desks/portfolio.html", "desks/credit.html", "desks/execution.html", "desks/valuation.html", "js/vendor/three-hero-0.187.min.js", "js/hero3d-folds.js", "icons/hero-brain.webp"];

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    let files = [];
    try {
      const html = await (await fetch("index.html", { cache: "no-store" })).text();
      files = [...html.matchAll(/(?:src|href)="((?:js|css)\/[^"?#]+)"/g)].map(m => m[1]);
    } catch (err) { /* hors ligne pendant l'installation : on garde l'essentiel */ }
    await Promise.all([...new Set(EXTRA.concat(files))].map(u => c.add(new Request(u, { cache: "reload" })).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const keep = [SHELL, DATA, FONTS, VOIX];   // la voix téléchargée reste d'une version à l'autre
    // Les versions d'avant la 33 ne savent pas se mettre à jour seules : leurs pages ouvertes sont rechargées d'ici
    let old = false;
    for (const k of await caches.keys()) if (!keep.includes(k)) {
      const v = (k.match(/^meche-v(\d+)/) || [])[1];
      if (v && +v < 33) old = true;
      await caches.delete(k);
    }
    await self.clients.claim();
    if (old) for (const c of await self.clients.matchAll({ type: "window" })) c.navigate(c.url).catch(() => {});
  })());
});

const strip = u => { const x = new URL(u); x.search = ""; return x.href; };

async function networkFirst(req, cacheName) {
  const c = await caches.open(cacheName);
  try {
    const r = await fetch(req);
    if (r && r.ok) c.put(strip(req.url), r.clone());
    return r;
  } catch (err) {
    const hit = await c.match(strip(req.url)) || await caches.match(req, { ignoreSearch: true });
    if (hit) return hit;
    throw err;
  }
}

async function staleWhileRevalidate(req, e) {
  const c = await caches.open(SHELL);
  const hit = await c.match(req, { ignoreSearch: true });
  const net = fetch(req, { cache: "no-cache" }).then(r => { if (r && r.ok && r.type === "basic") c.put(req, r.clone()); return r; }).catch(() => null);
  if (hit) { e.waitUntil(net); return hit; }
  const r = await net;
  if (r) return r;
  // Navigation hors ligne vers une adresse inconnue : on sert l'app (le routeur lit le #)
  if (req.mode === "navigate") return (await c.match("index.html")) || (await c.match("./")) || Response.error();
  return Response.error();
}

async function cacheFirst(req, cacheName) {
  const c = await caches.open(cacheName);
  const hit = await c.match(req);
  if (hit) return hit;
  const r = await fetch(req);
  if (r && (r.ok || r.type === "opaque")) c.put(req, r.clone());
  return r;
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const same = url.origin === self.location.origin;
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) { e.respondWith(cacheFirst(req, FONTS)); return; }
  // Copies du robot GitHub (cours, historique, actus) : sur GitHub ou dans le dossier data/
  if ((url.hostname === "raw.githubusercontent.com" && /\/trading\/data\/[^/]+\.json$/.test(url.pathname)) || (same && /\/data\/[^/]+\.json$/.test(url.pathname))) {
    e.respondWith(networkFirst(req, DATA)); return;
  }
  // Téléchargements (APK Android) : toujours depuis le réseau, jamais copiés dans le cache de l'app
  if (same && /\/download\//.test(url.pathname)) return;
  // Voix de QUANTORA : téléchargée une seule fois par js/voice.js, puis servie depuis sa copie (même hors ligne)
  if (same && /\/voix\/[^/]+$/.test(url.pathname)) { e.respondWith((async () => (await (await caches.open(VOIX)).match(url.origin + url.pathname)) || fetch(req))()); return; }
  // L'app vérifie si une nouvelle version existe : réponse du site, jamais la copie enregistrée
  if (same && url.searchParams.has("fresh")) return;
  if (same) { e.respondWith(staleWhileRevalidate(req, e)); return; }
  // Tout le reste (Binance, CNBC, relais, Supabase, Anthropic, Wikipédia…) : réseau direct, sans cache
});
