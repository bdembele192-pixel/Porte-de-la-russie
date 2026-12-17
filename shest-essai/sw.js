/* Service worker : l'appli marche hors ligne après la première visite. */
const CACHE_NAME = 'shest-v8';
const CORE_FILES = ['./', './index.html', './en.html', './ar.html', './zh.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-180.png', './img/salut.webp', './img/reflechit.webp', './img/content.webp', './img/decu.webp', './img/celebre.webp', './img/dort.webp', './img/fin.webp', './img/cpt.webp', './img/geo.webp', './img/bio.webp', './img/pha.webp', './img/inf.webp', './img/med.webp', './img/btp.webp'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  // Supprime les anciennes versions du cache après une mise à jour.
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))));
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // L'espace de gestion n'est jamais mis en cache.
  if (event.request.method !== 'GET' || !event.request.url.startsWith('http') || event.request.url.includes('admin.html')) {
    return;
  }
  // Réseau d'abord pour la page (mises à jour), cache ensuite si hors ligne.
  event.respondWith(fetch(event.request).then((response) => {
    const copy = response.clone();
    caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
    return response;
  }).catch(() => caches.match(event.request).then((hit) => hit || caches.match('./index.html'))));
});
