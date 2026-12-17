// Quadernino – service worker: funziona anche senza internet
const VERSION = 'quadernino-v7';
const SHELL = [
  './', './index.html', './manifest.webmanifest', './css/style.css',
  './fonts/fonts.css', './fonts/Andika-400.woff2', './fonts/Andika-700.woff2', './fonts/Grandstander-700.woff2',
  './fonts/PlaywriteITModerna-var.woff2', './fonts/PlusJakartaSans-800.woff2',
  './js/avvio.js', './js/core.js', './js/engines.js', './js/app.js',
  './js/content/italiano.js', './js/content/matematica.js', './js/content/scienze.js',
  './js/content/storia.js', './js/content/geografia.js', './js/content/inglese.js',
  './js/content/coding.js', './js/content/logica.js', './js/content/arte.js',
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
  if (url.origin !== location.origin) return;
  // app: prima la rete (così gli aggiornamenti arrivano), poi la copia salvata
  e.respondWith(fetch(req).then(res => {
    if (res.ok) caches.open(VERSION).then(c => c.put(req, res.clone()));
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
