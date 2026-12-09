// Guide version 2026-12-09.1442
const PREFIX = 'audiowalk-gpstest-';
const CACHE = PREFIX + '2026-12-09.1442';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon.svg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => {
    if (!self.registration.active) return self.skipWaiting();   // first install: take over at once
  }));
});
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
// Only clear this walk's old caches: every walk shares one site, so caches are shared too.
const mine = k => /^\d/.test(k.slice(PREFIX.length)) && k.startsWith(PREFIX);
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && mine(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true, cacheName: CACHE }).then(hit => hit || fetch(e.request).then(res => {
    const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res;
  }).catch(() => caches.match('./index.html', { cacheName: CACHE }))));
});
