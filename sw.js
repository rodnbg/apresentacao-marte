// Service worker do app MARTE: guarda as páginas para uso sem internet.
// Página (index.html): busca primeiro na rede, para mostrar sempre a versão nova;
// sem internet, usa a cópia guardada. Imagens e demais arquivos: cópia guardada primeiro.
const CACHE = 'marte-apresentacao-v10';
const FILES = [
  './', './index.html', './manifest.webmanifest',
  './img/vl8.webp', './img/vl6.webp', './img/logo-negativo.png',
  './img/logo-cor.png', './img/icon-192.png', './img/icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const save = (req, res) => {
  if (res.ok && new URL(req.url).origin === location.origin) {
    const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy));
  }
  return res;
};

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const page = req.mode === 'navigate' || /\/(index\.html)?$/.test(new URL(req.url).pathname);
  if (page) {
    e.respondWith(fetch(req, {cache: 'no-store'}).then(res => save(req, res))
      .catch(() => caches.match(req).then(hit => hit || caches.match('./index.html'))));
    return;
  }
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => save(req, res))
      .catch(() => caches.match('./index.html')))
  );
});
