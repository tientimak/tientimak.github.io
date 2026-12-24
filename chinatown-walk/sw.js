// Guide version 202612241330
const PREFIX = 'audiowalk-';
const CACHE = PREFIX + '202612241330';
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg", "./walks/index.json", "./walks/reference.json", "./walks/shanghai-bund.json", "./walks/shanghai-oldcity.json", "./walks/shanghai-frenchconcession.json", "./walks/shanghai-food.json", "./walks/suzhou-garden.json", "./walks/suzhou-pingjiang.json", "./walks/suzhou-nets.json", "./walks/nanjing-xiaoling.json", "./walks/nanjing-qinhuai.json", "./walks/hangzhou-westlake.json", "./walks/hangzhou-longjing.json", "./walks/hangzhou-wuzhen.json", "./walks/hangzhou-hefang.json", "./walks/wuyishan-raft.json", "./walks/wuyishan-dahongpao.json", "./walks/wuyishan-palace.json", "./walks/melbourne.json", "./walks/shanghai-welcome.json", "./walks/suzhou-welcome.json", "./walks/nanjing-welcome.json", "./walks/hangzhou-welcome.json", "./walks/wuyishan-welcome.json"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => {
    if (!self.registration.active) return self.skipWaiting();   // first install: take over at once
    return caches.has('audiowalk-v1').then(old => { if (old) return self.skipWaiting(); });   // pilot copy had no update banner
  }));
});
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
// Only clear this guide's old caches: the site is shared with other pages.
const mine = k => k === 'audiowalk-v1' || (k.startsWith(PREFIX) && /^\d/.test(k.slice(PREFIX.length)));
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && mine(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true, cacheName: CACHE }).then(hit => hit || fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match('./index.html', { cacheName: CACHE }))));
});
