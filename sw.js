/* ============================================================================
   NIRA FEMALE VIRTUAL COMPANION V3.2.7 — Command Deck HUD + Live Voice SW
   Delivery File: sw_V3.2.5.js (Runtime: sw.js)
   Directive: NIRA-SPEC-2026-V32-7-HUD-LIVE-MERGE-01
   Upgraded From: sw_V3.2.4.js (Modified-Only Stepwise Versioning)
   Policy:
   - Precache App Shell + nira_01_avatar.png under Network-First architecture.
   - Purges legacy V3.2.5 / V3.2.4 / V3.2.3 caches (nira-pwa-v325-*, etc.) on activate.
   - Strictly bypasses WebSocket, POST, Gemini Live, OpenAI Realtime,
     Telegram Bot API, and Read-Only Telemetry Bridge requests.
   - Audio-Only Background Alert notification display & click focus
     (STRICT PRIVILEGE WALL: NEVER auto-execute critical commands).
   ============================================================================ */
const SHELL_CACHE = 'nira-pwa-v327-shell';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './nira_01_avatar.png'
];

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
        keys.filter((k) => k !== SHELL_CACHE).map((k) => caches.delete(k))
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

  // Strictly bypass cross-origin traffic (Gemini Live, OpenAI Realtime, Telegram, Telemetry Bridge)
  if (url.origin !== self.location.origin) return;

  // Network-First for App Shell and nira_01_avatar.png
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
  const title = String(data.title || 'NIRA 01 HUD Alert').slice(0, 80);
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
