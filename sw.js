// Only intercept Mossbell's two resources. Other Pages projects share this origin.
const prefix = "mossbell-shell-";
const cacheName = prefix + "74818847bdd04949";
const root = self.registration.scope;
const game = root + "index.html";
const manifest = root + "manifest.webmanifest";

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName);
      await cache.addAll(
        [game, manifest].map((url) => new Request(url, { cache: "reload" })),
      );
      await self.skipWaiting();
    })(),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== cacheName)
          await caches.delete(key);
      }
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  url.search = "";
  const key = url.href === root ? game : url.href;
  if (key !== game && key !== manifest) return;
  event.respondWith(
    (async () => {
      try {
        const response = await fetch(request, {
          cache: "no-cache",
          signal: AbortSignal.timeout(4000),
        });
        if (response.ok) return response;
        const saved = await caches.match(key, { cacheName });
        return saved || response;
      } catch (error) {
        const saved = await caches.match(key, { cacheName });
        if (saved) return saved;
        throw error;
      }
    })(),
  );
});
