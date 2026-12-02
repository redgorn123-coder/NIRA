/* ============================================================================
   NIRA FEMALE VIRTUAL COMPANION V3.2.5 — Lazy-Load Full-Screen Service Worker
   Delivery File: sw_V3.2.4.js (Runtime: sw.js)
   Directive: NIRA-SPEC-2026-V32-5-QA-REMEDIATION-01
   Upgraded From: sw_V3.2.3.js (Modified-Only Stepwise Versioning)
   Policy:
     - Precache ONLY lightweight app shell + 3 Tri-Outfit core images.
     - LAZY-LOAD the 4 compressed 9:16 scene images (<= 500KB JPEG) on demand
       into a bounded scene cache (max 2 scenes cached) to keep vivo WebView RAM < 150MB.
     - NEVER intercept WebSocket, POST, Gemini Live, OpenAI Realtime,
       Telegram Bot API, or Read-Only Telemetry Bridge.
     - Audio-Only Background Alert notification display & click focus
       (STRICT PRIVILEGE WALL: NEVER auto-execute critical commands).
   ============================================================================ */
const SHELL_CACHE = 'nira-pwa-v325-shell';
const SCENE_CACHE = 'nira-pwa-v325-scenes-lazy';
const MAX_CACHED_SCENES = 2;

const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './nira_rig_metadata.json',
  './outfit_exec.jpg',
  './outfit_cyber.jpg',
  './outfit_tactical.jpg'
];

function isSceneAssetPath(pathname) {
  return /\/scene_(morning|exec_night|cozy_night|tactical)(?:_V[\d.]+)?\.(?:jpe?g|webp)$/i.test(pathname || '');
}

async function trimSceneCache() {
  try {
    const cache = await caches.open(SCENE_CACHE);
    const keys = await cache.keys();
    while (keys.length > MAX_CACHED_SCENES) {
      const oldest = keys.shift();
      if (oldest) await cache.delete(oldest);
    }
  } catch (e) {}
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => Promise.allSettled(APP_SHELL.map((u) => cache.add(u))))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== SHELL_CACHE && k !== SCENE_CACHE).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }

  // Strictly pass through cross-origin traffic (Gemini, OpenAI, Telegram, Telemetry Bridge)
  if (url.origin !== self.location.origin) return;

  // Lazy-Load Cache-First (with background refresh & LRU cap = 2) for 9:16 Scene Images
  if (isSceneAssetPath(url.pathname)) {
    event.respondWith(
      caches.open(SCENE_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        const netPromise = fetch(req).then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            cache.put(req, res.clone()).then(() => trimSceneCache()).catch(() => {});
          }
          return res;
        }).catch(() => null);
        if (cached) return cached;
        const netRes = await netPromise;
        return netRes || Response.error();
      })
    );
    return;
  }

  // Network-First for app shell, rig metadata, and core outfit assets
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(SHELL_CACHE).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
  );
});

// Audio-Only Background Alert Notification Bridge (Zero Auto-Execute)
self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || data.type !== 'SHOW_BG_ALERT') return;
  const title = String(data.title || 'NIRA Companion Alert').slice(0, 80);
  const body = String(data.body || '').slice(0, 180);
  const level = data.level === 'critical' ? 'critical' : 'routine';
  const tag = String(data.tag || ('nira-' + level));
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      tag,
      renotify: level === 'critical',
      requireInteraction: level === 'critical',
      silent: false,
      data: {
        alertLevel: level,
        openPanel: data.openPanel === 'telemetry' ? 'telemetry' : 'home'
      }
    }).catch(() => {})
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const payload = (event.notification && event.notification.data) || {};
  const panel = payload.openPanel === 'telemetry' ? 'telemetry' : 'home';

  // Strict Privilege Wall: Only focus/open UI for manual review; NEVER trigger 2FA/critical execution
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientsList) => {
      for (const client of clientsList) {
        if (client.url && client.url.indexOf(self.location.origin) === 0 && 'focus' in client) {
          client.postMessage({ type: 'BG_ALERT_OPENED', panel, alertLevel: payload.alertLevel || 'routine' });
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow('./index.html?panel=' + encodeURIComponent(panel));
      }
      return undefined;
    })
  );
});
