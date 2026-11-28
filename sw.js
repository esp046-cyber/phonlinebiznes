/* PH Online Biz 2026 — service worker
   - Navigation: network first, then cached app shell, then offline.html
   - Icons / images: cache first
   - CSS, JS, manifest, other same-origin assets: stale-while-revalidate */
'use strict';

var VERSION = 'v1.1.0';
var SHELL_CACHE = 'phbiz-shell-' + VERSION;
var ASSET_CACHE = 'phbiz-assets-' + VERSION;
var ICON_CACHE = 'phbiz-icons-' + VERSION;
var KEEP = [SHELL_CACHE, ASSET_CACHE, ICON_CACHE];

var SHELL_URLS = [
  './',
  './index.html',
  './offline.html',
  './css/styles.css',
  './js/app.js',
  './manifest.webmanifest'
];

var ICON_URLS = [
  './favicon.svg',
  './favicon.ico',
  './apple-touch-icon.png',
  './icons/favicon-16x16.png',
  './icons/favicon-32x32.png',
  './icons/icon-72.png',
  './icons/icon-96.png',
  './icons/icon-128.png',
  './icons/icon-144.png',
  './icons/icon-152.png',
  './icons/icon-192.png',
  './icons/icon-384.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png',
  './images/hero-illustration.svg',
  './images/empty-state.svg'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    Promise.all([
      caches.open(SHELL_CACHE).then(function (c) { return c.addAll(SHELL_URLS); }),
      caches.open(ICON_CACHE).then(function (c) { return c.addAll(ICON_URLS); })
    ]).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k.indexOf('phbiz-') === 0 && KEEP.indexOf(k) === -1; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () {
      if (self.registration.navigationPreload) return self.registration.navigationPreload.enable();
    }).then(function () { return self.clients.claim(); })
  );
});

function isIconRequest(url, request) {
  return /\/(icons|images)\//.test(url.pathname) ||
    /\/(favicon\.(ico|svg)|apple-touch-icon\.png|og-image\.png)$/.test(url.pathname) ||
    request.destination === 'image';
}

function navigationHandler(event) {
  return Promise.resolve(event.preloadResponse).then(function (pre) {
    return pre || fetch(event.request);
  }).then(function (res) {
    if (res && res.ok) {
      var copy = res.clone();
      caches.open(SHELL_CACHE).then(function (c) { c.put('./index.html', copy); });
    }
    return res;
  }).catch(function () {
    var url = new URL(event.request.url);
    var scopePath = new URL(self.registration.scope).pathname;
    var isAppUrl = url.pathname === scopePath || url.pathname === scopePath + 'index.html';
    return caches.match(event.request, { ignoreSearch: true }).then(function (exact) {
      if (exact) return exact;
      if (isAppUrl) return caches.match('./index.html', { cacheName: SHELL_CACHE });
      return null;
    }).then(function (hit) {
      return hit || caches.match('./offline.html', { cacheName: SHELL_CACHE });
    }).then(function (res) {
      return res || new Response('You are offline.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    });
  });
}

function cacheFirst(request, cacheName) {
  return caches.open(cacheName).then(function (cache) {
    return cache.match(request).then(function (hit) {
      if (hit) return hit;
      return fetch(request).then(function (res) {
        if (res && res.ok) cache.put(request, res.clone());
        return res;
      });
    });
  });
}

function staleWhileRevalidate(request) {
  return caches.open(ASSET_CACHE).then(function (cache) {
    return caches.match(request).then(function (hit) {
      var network = fetch(request).then(function (res) {
        if (res && res.ok) cache.put(request, res.clone());
        return res;
      }).catch(function () { return hit; });
      return hit || network;
    });
  });
}

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;
  var url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(navigationHandler(event));
    return;
  }
  if (isIconRequest(url, request)) {
    event.respondWith(cacheFirst(request, ICON_CACHE).catch(function () { return caches.match(request); }));
    return;
  }
  event.respondWith(staleWhileRevalidate(request).then(function (res) {
    return res || new Response('', { status: 504, statusText: 'Offline' });
  }));
});

self.addEventListener('message', function (event) {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
