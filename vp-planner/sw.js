// Takes over from the arcade's own sw.js on phones that opened it at this old address. It keeps only the page that
// leads to /arcade/, so an old home screen icon works without internet too.
'use strict';
var CACHE = 'vb-old-address', PAGE = new URL('./', self.location).href;

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return fetch(PAGE, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('no page'); return c.put(PAGE, r); });
  }));
});

// The old copy of the arcade goes. The new address keeps its files in the same cache ("vb-arcade-..."), so only what
// was saved under this address is removed.
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (names) {
    return Promise.all(names.filter(function (n) { return /^vb-arcade-/.test(n); }).map(function (n) {
      return caches.open(n).then(function (c) {
        return c.keys().then(function (reqs) {
          return Promise.all(reqs.filter(function (q) { return q.url.indexOf(PAGE) === 0; }).map(function (q) { return c.delete(q); }));
        });
      });
    }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(function () {
    return caches.open(CACHE).then(function (c) { return c.match(PAGE); });
  }));
});
