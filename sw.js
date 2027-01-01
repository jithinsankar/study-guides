const CACHE_NAME = 'study-guides-v2';
const ASSETS = [
  './',
  './index.html',
  './aci-cheat-sheet.html',
  './aci-ec2-study-guide.html',
  './aci-top-5-questions.html',
  './drl-cheat-sheet.html',
  './drl-ec2-study-guide.html',
  './drl-top-5-questions.html',
  './nlp-cheat-sheet.html',
  './nlp-ec2-study-guide.html',
  './nlp-top-5-questions.html',
  './udl-cheat-sheet.html',
  './udl-ec2-study-guide.html',
  './udl-top-5-questions.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
