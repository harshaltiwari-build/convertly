// Offline support for your own website. Bump VERSION when you upload changes.
const VERSION = 'convertly-5';
const CORE = ['./', 'index.html', 'js/config.js', 'js/app.js', 'js/extras.js', 'js/i18n.js', 'js/pdf-core.js', 'js/pdf-ui.js', 'enc/worker.js', 'enc/webp_enc_simd.js', 'enc/wasm_simd.js',
  'lib/pako.min.js', 'lib/UPNG.js', 'lib/jszip.min.js', 'img/logo.png', 'img/logo-dark.png', 'img/mark-64.png', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
// Network first, so visitors get updates; the saved copy is used when offline.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Pages are always checked against the server, so an old page never runs with a newer script.
  const load = e.request.mode === 'navigate' ? fetch(e.request.url, { cache: 'no-cache' }).then(r => r.redirected ? Response.redirect(r.url) : r) : fetch(e.request);
  e.respondWith(load.then(r => { if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); } return r; })
    .catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
