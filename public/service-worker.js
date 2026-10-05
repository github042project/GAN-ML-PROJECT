const CACHE_NAME = "two-networks-one-game-v1";
const APP_BASE = new URL("./", self.registration.scope);
const APP_INDEX = new URL("index.html", APP_BASE).href;
const APP_SHELL = [APP_BASE.href, APP_INDEX];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(APP_SHELL);
      const response = await fetch(APP_INDEX);
      if (!response.ok) throw new Error("Unable to cache the app shell.");
      const html = await response.text();
      const assets = Array.from(html.matchAll(/(?:src|href)=["']([^"']+)["']/g))
        .map((match) => match[1])
        .filter((asset) => typeof asset === "string" && asset.startsWith(APP_BASE.pathname));
      await cache.addAll(assets);
    }),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    Promise.all([
      caches
        .keys()
        .then((names) =>
          Promise.all(
            names
              .filter((name) => name.startsWith("two-networks-one-game-") && name !== CACHE_NAME)
              .map((name) => caches.delete(name)),
          ),
        ),
      self.clients.claim(),
    ]),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  const networkFirst = request.mode === "navigate" || url.pathname.endsWith(".onnx");
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request);
      if (cached && !networkFirst) return cached;

      try {
        const response = await fetch(request);
        if (response.ok && response.type === "basic") {
          await cache.put(request, response.clone());
        }
        return response;
      } catch (error) {
        if (cached) return cached;
        if (request.mode === "navigate") {
          const appShell = await cache.match(APP_INDEX);
          if (appShell) return appShell;
        }
        throw error;
      }
    }),
  );
});
