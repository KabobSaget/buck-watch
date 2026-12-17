/* Buck Watch service worker: lets the app install and open offline.
   Pages load fresh from the network when online (so GitHub updates show up right away)
   and fall back to the last saved copy when offline. Live rate requests are never cached here;
   the app keeps its own last-known daily rates in the browser. */
const VERSION = 'bw-v6';
const SHELL = ['./', 'index.html', 'contact.html', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png',
  'icons/favicon.svg', 'icons/favicon-32.png', 'images/hero.webp', 'images/hero-mobile.webp', 'images/feature.webp'];
const STATIC_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
const MAP_DATA = 'cdn.jsdelivr.net/npm/world-atlas';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const timeout = (ms) => new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Pages: network first, cached copy when offline or very slow
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const res = await Promise.race([fetch(req), timeout(6000)]);
        const c = await caches.open(VERSION); c.put(req, res.clone());
        return res;
      } catch (err) {
        return (await caches.match(req, { ignoreSearch: true })) || (await caches.match('index.html')) || Response.error();
      }
    })());
    return;
  }

  // Our own files, fonts and the world map outline: serve saved copy, refresh in the background
  const sameOrigin = url.origin === self.location.origin;
  if (sameOrigin || STATIC_HOSTS.includes(url.hostname) || req.url.includes(MAP_DATA)) {
    e.respondWith((async () => {
      const c = await caches.open(VERSION);
      const hit = await c.match(req);
      const net = fetch(req).then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()); return res; }).catch(() => null);
      return hit || (await net) || Response.error();
    })());
  }
  // Everything else (live rates, comments, contact form) goes straight to the network
});
