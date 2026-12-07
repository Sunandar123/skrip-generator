// Service worker Skrip Generat. Naikkan V setiap kali ?v= di halaman dinaikkan.
const V = '21';
const CACHE = 'skrip-generat-' + V;
const CORE = ['./', 'index.html', 'generator.html', 'panduan.html', 'manifest.json',
  'assets/base.css?v=' + V, 'assets/site.css?v=' + V, 'assets/app.js?v=' + V, 'assets/pwa.js?v=' + V,
  'assets/icons/icon-192.png', 'assets/icons/icon-512.png', 'assets/icons/favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('skrip-generat-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  // Halaman: ambil versi terbaru dari jaringan, pakai cache saat offline
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); return res; })
      .catch(() => caches.match(r, {ignoreSearch: true}).then(m => m || caches.match('generator.html'))));
    return;
  }
  // Aset situs dan font Google: tampilkan dari cache, perbarui di belakang
  if (u.origin === location.origin || u.host === 'fonts.googleapis.com' || u.host === 'fonts.gstatic.com') {
    e.respondWith(caches.open(CACHE).then(c => c.match(r).then(m => {
      const net = fetch(r).then(res => { if (res.ok || res.type === 'opaque') c.put(r, res.clone()); return res; }).catch(() => m);
      return m || net;
    })));
  }
});
