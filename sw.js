// Casa em Dia — service worker (versão 734f5aee1c). Só guarda as telas; os dados vêm sempre da API.
const CACHE = 'casaemdia-734f5aee1c';
const ARQS = ['./', 'index.html', 'manifest.webmanifest', 'icone.svg', 'icone-180.png', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => { self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQS.map(u => new Request(u, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // API e fontes: direto na rede
  // abre na hora com a cópia guardada e atualiza em segundo plano (a versão nova vale na próxima abertura)
  const daRede = fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); }
    return r;
  });
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(g => {
    if (g) { e.waitUntil(daRede.catch(() => {})); return g; }
    return daRede.catch(() => caches.match('index.html'));
  }));
});
