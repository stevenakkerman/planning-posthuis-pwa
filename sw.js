/* Planning Posthuis PWA Service Worker (pp-pwa-v1.48.86-b0519b947b) */
'use strict';
var CACHE_NAAM = "pp-pwa-v1.48.86-b0519b947b";
var BESTANDEN = [
  "./",
  "./app.js",
  "./styles.css",
  "./logo.js",
  "./delen/saldo.js",
  "./delen/afasicons.js",
  "./delen/hulp.js",
  "./delen/ntk.js",
  "./delen/lijsten.js",
  "./delen/ovatic.js",
  "./delen/beheerx.js",
  "./delen/verlofkaart.js",
  "./transport.js",
  "./opslag.js",
  "./app-stijl.css",
  "./veilig.js",
  "./toestel.js",
  "./toestellen-ui.js",
  "./afas-mobiel.js",
  "./afas-optimistisch.js",
  "./privacy.js",
  "./platform.js",
  "./start.js",
  "./pwa.js",
  "./vendor/qrcode.js",
  "./config.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./manifest.webmanifest",
  "./index.html"
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAAM).then(function (cache) {
      return cache.addAll(BESTANDEN);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (namen) {
      return Promise.all(namen.map(function (n) {
        if (n.indexOf('pp-pwa-') === 0 && n !== CACHE_NAAM) return caches.delete(n);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      caches.match('./index.html').then(function (hit) {
        return hit || fetch(req);
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: false }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok && res.type === 'basic') {
          var kopie = res.clone();
          caches.open(CACHE_NAAM).then(function (c) { c.put(req, kopie); }).catch(function () { });
        }
        return res;
      });
    })
  );
});
