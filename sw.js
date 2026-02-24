const CACHE_NAME = "her-app-v1";

const urlsToCache = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js"
];

self.addEventListener("install", event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('activate', event => {
  // Remove old caches and take control immediately
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.map(k => { if (k !== CACHE_NAME) return caches.delete(k); })
    ))
    .then(() => self.clients.claim())
  );
});

// Network-first for navigations and app assets, fallback to cache
self.addEventListener("fetch", event => {
  const req = event.request;
  // For navigation requests prefer network
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then(resp => {
        // update the cache in background
        const copy = resp.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
        return resp;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }

  // For other requests try network then fallback to cache
  event.respondWith(
    fetch(req).then(resp => {
      // cache successful responses for offline use
      if (resp && resp.status === 200 && req.method === 'GET') {
        const copy = resp.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
      }
      return resp;
    }).catch(() => caches.match(req))
  );
});