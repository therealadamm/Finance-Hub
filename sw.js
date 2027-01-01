// Caches the app's own files so it opens offline. Never touches your data.
const CACHE = 'finance-v16';
const FILES = ['./', 'index.html', 'styles.css', 'app.js', 'core.js', 'city.js', 'vault.js', 'swipe.js', 'car3d.js', 'pictures.js', 'vendor/three.min.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png',
  'art/lift.jpg', 'art/bodoni-moda.woff2', 'art/hanken-grotesk.woff2',
  'logos/maybank.png', 'logos/cimb.png', 'logos/tng.png', 'logos/wahed.png', 'logos/asnb.png', 'logos/kwsp.png', 'logos/ryt.png'];

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
));
// Network first so updates arrive; cache when offline.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { // always check GitHub for a newer version
    const copy = r.clone();
    caches.open(CACHE).then((c) => c.put(e.request, copy));
    return r;
  }).catch(() => caches.match(e.request)));
});
