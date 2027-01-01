/* Offline support: all app files are cached on first visit; afterwards the app
 * opens from the cache with no internet and refreshes the cache when online.
 * Bump VERSION on every release so phones pick up the new files. */
const VERSION = 'panchang-v22';
const FILES = [
  './', './index.html', './style.css', './app.js', './vrat.js', './i18n.js', './calendar-export.js', './update.js', './panchang.js', './kp-engine.js', './cities.js',
  './astronomy.browser.min.js', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png',
  './fonts/kp-deva-400.woff', './fonts/kp-deva-700.woff', './fonts/kp-latin-400.woff', './fonts/kp-latin-700.woff',
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(VERSION).then(async (cache) => {
    const hit = await cache.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request.url, { cache: 'no-cache' }).then((res) => {
      if (res && res.ok) cache.put(e.request, res.clone());
      return res;
    }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    const res = await net;
    return res || (await cache.match('./index.html')) || Response.error();
  }));
});
