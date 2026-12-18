// Keeps a copy of the app on the phone so it opens without a connection.
// The page itself is fetched fresh when there is one, so updates arrive on the next open.
const C = 'night-train-1', FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const keep = r => { const k = r.clone(); caches.open(C).then(c => c.put(page ? './' : e.request, k)).catch(() => {}); return r; };
  const page = e.request.mode === 'navigate';
  if (page) {
    const net = fetch(e.request).then(r => r.ok ? keep(r) : r), slow = new Promise(r => setTimeout(r, 3000)).then(() => caches.match('./')).then(r => r || net);
    e.respondWith(Promise.race([net, slow]).catch(() => caches.match('./')));
  } else e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(keep)));
});
