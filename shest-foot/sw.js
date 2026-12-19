// Hors ligne : réseau d'abord, cache en secours.
var CACHE_NAME = 'shest-foot-v5';
var FILES = ['./', 'index.html', 'data.js?v=5', 'test.js?v=5', 'manifest.webmanifest', 'icons/icon-192.png', 'img/salut.webp', 'img/content.webp', 'img/celebre.webp'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE_NAME).then(function (c) { return c.addAll(FILES); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n !== CACHE_NAME; }).map(function (n) { return caches.delete(n); })); })); self.clients.claim(); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // no-cache : toujours redemander au serveur s'il y a une version plus récente
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(function (r) { var c = r.clone(); caches.open(CACHE_NAME).then(function (x) { x.put(e.request, c); }); return r; }).catch(function () { return caches.match(e.request); }));
});
