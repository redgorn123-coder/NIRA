/* ============================================================================
 * NIRA — Personal Executive AI Avatar V3.3.0 (Standard Home & Drawer Shell)
 * Delivery File: sw_V3.2.6.js (Runtime: sw.js)
 * Directive: NIRA-SPEC-2026-V33-0-HOME-DRAWER-SHELL-01
 * Upgraded From: sw_V3.2.5.js (Modified-Only Stepwise Versioning)
 * Policy:
 *  - Precache App Shell + nira_01_avatar.png under Network-First architecture.
 *  - Purges legacy V3.2.7 and older caches (nira-pwa-v327-*, nira-pwa-v325-*, etc.) on activate.
 *  - Strictly bypasses WebSocket, non-GET, and cross-origin external API traffic
 *    (Gemini Live, OpenAI Realtime, etc.).
 *  - Background Notification Bridge with Strict Privilege Wall
 *    (NEVER auto-execute critical commands).
 * ============================================================================ */

const SHELL_CACHE = 'nira-pwa-v330-shell';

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

  // Strictly bypass cross-origin & non-HTTP(S) traffic (Gemini Live, OpenAI Realtime, etc.)
  if (url.origin !== self.location.origin) return;
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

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

// Notification & Cache Control Message Bridge (Strict Privilege Wall: Zero Auto-Execute)
self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;

  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }

  if (data.type === 'CLEAR_SHELL_CACHE') {
    event.waitUntil(
      caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k)))).catch(() => {})
    );
    return;
  }

  if (data.type !== 'SHOW_BG_ALERT') return;
  const title = String(data.title || 'NIRA Executive AI').slice(0, 80);
  const body = String(data.body || '').slice(0, 180);
  const level = data.level === 'critical' ? 'critical' : 'routine';
  const tag = String(data.tag || ('nira-v330-' + level));
  const safePanel = ['home', 'notifications', 'plugin'].includes(data.openPanel) ? data.openPanel : 'home';

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      tag,
      renotify: level === 'critical',
      requireInteraction: level === 'critical',
      silent: false,
      data: {
        alertLevel: level,
        openPanel: safePanel
      }
    }).catch(() => {})
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const payload = (event.notification && event.notification.data) || {};
  const panel = ['home', 'notifications', 'plugin'].includes(payload.openPanel) ? payload.openPanel : 'home';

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
