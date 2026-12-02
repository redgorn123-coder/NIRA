/* ============================================================================
   NIRA FEMALE VIRTUAL COMPANION V3.2.2 FULL-BODY 2.5D LIVE — Service Worker
   Delivery File: sw_V3.2.2.js (Runtime: sw.js)
   Directive: NIRA-SPEC-2026-V32-FULLBODY-25D-01
   Upgraded From: sw_V3.2.js (Modified-Only Stepwise Versioning)
   Policy:
     - Network-First for same-origin app shell, rig metadata, Tri-Outfit,
       and 4 Living Sanctuary Scenes (.webp/.jpg).
     - NEVER intercept WebSocket, POST, Gemini Live, OpenAI Realtime,
       Telegram Bot API, or Read-Only Telemetry Bridge.
     - Audio-Only Background Alert notification display & click focus
       (STRICT PRIVILEGE WALL: NEVER auto-execute critical commands).
   ============================================================================ */
const CACHE_NAME = 'nira-pwa-v322-fullbody-live';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './nira_rig_metadata.json'
];
const OPTIONAL_ASSETS = [
  './outfit_exec.webp',
  './outfit_cyber.webp',
  './outfit_tactical.webp',
  './outfit_exec.jpg',
  './outfit_cyber.jpg',
  './outfit_tactical.jpg',
  './scene_morning.webp',
  './scene_exec_night.webp',
  './scene_cozy_night.webp',
  './scene_tactical.webp',
  './scene_morning.jpg',
  './scene_exec_night.jpg',
  './scene_cozy_night.jpg',
  './scene_tactical.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async (cache) => {
        await Promise.allSettled(APP_SHELL.map((u) => cache.add(u)));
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
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }

  // Strictly pass through all cross-origin traffic (Gemini, OpenAI, Telegram, Telemetry Bridge)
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

// Pure Additive V3.2.2: Audio-Only Background Alert Notification Bridge (Zero Auto-Execute)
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
