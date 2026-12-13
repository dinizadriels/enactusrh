const offlinePage = "/offline.html";
const offlineCache = "rh-enactus-offline-v1";

// O único recurso armazenado é uma página estática, sem dados nem sessão.
self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(offlineCache);
    await cache.add(new Request(offlinePage, {
      credentials: "omit",
      cache: "reload",
      redirect: "error",
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  // Exclusivo para abrir uma página. Formulários, ações e dados do Next seguem direto ao servidor.
  if (request.method !== "GET" || request.mode !== "navigate" || request.destination !== "document") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;

  event.respondWith(fetch(request).catch(async () => {
    const offline = await caches.match(offlinePage, { cacheName: offlineCache });
    return offline ?? Response.error();
  }));
});
