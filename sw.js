// Only cache bundled, public assets inside this deployment. Never store gameplay in Cache Storage.
const prefix = "pokerlab:" + self.registration.scope + ":";
const version = prefix + "f87e066c213fb784";
const assets = ["./", "./app.js", "./app.css", "./sql-wasm.wasm", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];
const allowed = new Set(assets.map(name => new URL(name, self.registration.scope).href));
self.addEventListener("install", event => {
  event.waitUntil(caches.open(version).then(cache =>
    cache.addAll([...allowed].map(url => new Request(url, {cache: "reload"})))
  ));
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== version) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  url.hash = "";
  if (event.request.mode === "navigate") url.search = "";
  if (!allowed.has(url.href)) return;
  event.respondWith(caches.open(version).then(async cache =>
    await cache.match(url.href) || fetch(event.request)
  ));
});
