/* Service worker: guarda la app en el equipo para que abra sin internet.
   Escrito en ES5 (Chrome antiguo). La VERSION la actualiza `npm run build`. */
var VERSION = 'canastas-5c9cb72dde';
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

// Archivos de la app: primero se busca la versión nueva en internet (así cada publicación
// se ve de inmediato). Si no hay señal o tarda más de 4 s, se usa la copia guardada en el equipo.
// Las llamadas a Supabase (otro dominio) no pasan por aquí.
var ESPERA_RED = 4000;

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  if (e.request.url.indexOf(self.location.origin) !== 0) return;
  if (/offline\.appcache$/.test(e.request.url)) return;
  var esPagina = e.request.mode === 'navigate';
  e.respondWith(
    caches.open(VERSION).then(function (cache) {
      var copiaLocal = function () {
        return cache.match(e.request).then(function (local) {
          if (local) return local;
          if (esPagina) return cache.match('./index.html');
          return null;
        });
      };
      var red = fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(function (resp) {
        if (resp && resp.ok) {
          cache.put(esPagina ? './index.html' : e.request, resp.clone());
          return resp;
        }
        return copiaLocal().then(function (local) { return local || resp; });
      });
      return new Promise(function (resolver) {
        var listo = false;
        var usarLocal = function () {
          copiaLocal().then(function (local) {
            if (listo) return;
            if (local) { listo = true; resolver(local); }
          });
        };
        var t = setTimeout(usarLocal, ESPERA_RED);
        red.then(function (resp) {
          clearTimeout(t);
          if (!listo) { listo = true; resolver(resp); }
        })['catch'](function () {
          clearTimeout(t);
          copiaLocal().then(function (local) {
            if (!listo) { listo = true; resolver(local || new Response('', { status: 504 })); }
          });
        });
      });
    })
  );
});
