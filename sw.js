const CACHE_NAME = "nira-pwa-v330-shell";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./nira_01_avatar.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && (key.startsWith("nira-pwa-") || key.startsWith("nira-")))
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  // Bypass external origins, WebSockets, or API calls
  if (url.origin !== self.location.origin || req.headers.get("upgrade") === "websocket") {
    return;
  }

  const isShellAsset = APP_SHELL.some((p) => url.pathname.endsWith(p.replace("./", "/")) || (p === "./" && url.pathname.endsWith("/")));
  if (!isShellAsset) {
    return;
  }

  // Network-First for App Shell with Cache Fallback
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match("./index.html")))
  );
});
