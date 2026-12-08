// Quadernino â€“ service worker: funziona anche senza internet
const VERSION = 'quadernino-v5';
const SHELL = [
  './', './index.html', './manifest.webmanifest', './css/style.css',
  './js/core.js', './js/engines.js', './js/app.js',
  './js/content/italiano.js', './js/content/matematica.js', './js/content/scienze.js',
  './js/content/storia.js', './js/content/geografia.js', './js/content/inglese.js',
  './js/content/coding.js', './js/content/arte.js',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // font di Google: li salvo la prima volta che arrivano
  if (url.hostname.endsWith('googleapis.com') || url.hostname.endsWith('gstatic.com')) {
    e.respondWith(caches.open(VERSION + '-font').then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      try { const res = await fetch(req); if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }
      catch { return hit || Response.error(); }
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  // app: prima la rete (cosÃ¬ gli aggiornamenti arrivano), poi la copia salvata
  e.respondWith(fetch(req).then(res => {
    if (res.ok) caches.open(VERSION).then(c => c.put(req, res.clone()));
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
