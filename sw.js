const CACHE = 'preditiva-v4';
const ARQUIVOS = [
  './',
  './index.html',
  './manifest.json',
  'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.allSettled(ARQUIVOS.map(a => c.add(a))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(chaves => Promise.all(
        chaves.filter(k => k !== CACHE).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const ehPagina = e.request.mode === 'navigate' || url.pathname.endsWith('index.html');

  if (ehPagina) {
    // Com internet: busca a versão nova. Sem internet: usa a guardada.
    e.respondWith(
      fetch(e.request).then(resposta => {
        const copia = resposta.clone();
        caches.open(CACHE).then(c => c.put('./index.html', copia));
        return resposta;
      }).catch(() => caches.match('./index.html', { ignoreSearch: true }))
    );
    return;
  }

  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(cache => {
      return cache || fetch(e.request).then(resposta => {
        const copia = resposta.clone();
        caches.open(CACHE).then(c => c.put(e.request, copia));
        return resposta;
      });
    })
  );
});
