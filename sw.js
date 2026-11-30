/* ============================================================================
   NIRA FEMALE VIRTUAL COMPANION V3.2 LIVE — Service Worker (sw_V3.2.js -> sw.js)
   Directive: NIRA-SPEC-V32-FEMALE-AVATAR-01
   Policy: Network-First for same-origin app shell & dual-outfit assets (.webp/.jpg);
   NEVER intercept WebSocket, POST, Gemini Live, OpenAI Realtime, Telegram, or Telemetry.
   ============================================================================ */
const CACHE_NAME = 'nira-pwa-v32-live';
const APP_SHELL = ['./', './index.html', './manifest.json'];
const OPTIONAL_ASSETS = ['./outfit_exec.webp', './outfit_cyber.webp', './outfit_exec.jpg', './outfit_cyber.jpg'];
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async (cache) => {
        await cache.addAll(APP_SHELL);
        await Promise.allSettled(OPTIONAL_ASSETS.map((u) => cache.add(u)));
      })
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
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
  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
  );
});
