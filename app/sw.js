/* Service worker: guarda la app en el equipo para que abra sin internet.
   Escrito en ES5 (Chrome antiguo). La VERSION la actualiza `npm run build`. */
var VERSION = 'canastas-72de4b2dde';
var ARCHIVOS = [
  './',
  './index.html',
  './css/styles.css',
  './js/config.js',
  './js/app.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (cache) {
      return Promise.all(ARCHIVOS.map(function (url) {
        return fetch(new Request(url, { cache: 'reload' })).then(function (resp) {
          if (resp.ok) return cache.put(url, resp);
        });
      }));
    }).then(function () { if (self.skipWaiting) return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches['delete'](k); }));
    }).then(function () { if (self.clients && self.clients.claim) return self.clients.claim(); })
  );
});

// Archivos de la app: primero la copia local (abre sin red) y se actualiza en segundo plano.
// Las llamadas a Supabase (otro dominio) no pasan por aquí.
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  if (e.request.url.indexOf(self.location.origin) !== 0) return;
  if (/offline\.appcache$/.test(e.request.url)) return;
  e.respondWith(
    caches.open(VERSION).then(function (cache) {
      return cache.match(e.request).then(function (local) {
        var red = fetch(e.request).then(function (resp) {
          if (resp && resp.ok) cache.put(e.request, resp.clone());
          return resp;
        })['catch'](function () { return null; });
        if (local) return local;
        return red.then(function (resp) {
          if (resp) return resp;
          if (e.request.mode === 'navigate') return cache.match('./index.html');
          return new Response('', { status: 504 });
        });
      });
    })
  );
});
