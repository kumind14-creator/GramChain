const CACHE_NAME = "gramchain-shell-v7";
const APP_SHELL = [
  "/",
  "/index.html",
  "/speaking-test",
  "/speaking-test.html",
  "/styles.css",
  "/speaking-test.css",
  "/gramchain-app.js",
  "/gramchain-v2.js",
  "/grammar-info.js",
  "/app-features.js",
  "/speaking-measures.js",
  "/practice-session.js",
  "/speaking-test.js",
  "/pwa.js",
  "/manifest.webmanifest",
  "/app-icon.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys
        .filter((key) => key.startsWith("gramchain-shell-") && key !== CACHE_NAME)
        .map((key) => caches.delete(key))
    ))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // API calls and uploads must never be served from a cache.
  if (request.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/")) {
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(() => caches.match(url.pathname === "/speaking-test" ? "/speaking-test.html" : "/index.html"))
    );
    return;
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request))
  );
});
