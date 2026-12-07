/* ============================================================================
 * NIRA — Personal Executive AI Avatar V3.3.11 (Memory Brain & Cloud Sync SW)
 * Delivery File : sw_V3.2.11.js (Runtime: sw.js)
 * Directive     : NIRA-SPEC-2026-V33-11-LAB-STAGE-BRAIN-CLOUD-01 (Batch 3/4)
 * Upgraded From : sw_V3.2.10.js (Modified-Only Stepwise Versioning)
 * Policy:
 *  - Precache lightweight App Shell + nira_01_avatar.png (2D Auto-Fallback)
 *    + Phase B External Modules (engine, ui, views) + Character Studio
 *    + V3.3.11 Brain/Cloud Modules (./nira_memory_brain.js, ./nira_cloud_connector.js)
 *    + Cyber Lab Capsule Backdrop (./scene_lab.png) using Network-First strategy.
 *  - Automatically purges all legacy caches (nira-pwa-v337-studio-shell and
 *    earlier) during the activate event.
 *  - Strictly BYPASSES Shell Cache for heavy 3D assets (.glb / .gltf / .bin /
 *    .wasm / .hdr / .exr) and all cross-origin CDNs / Proxy / Workers / R2 /
 *    Live Voice APIs so SW install never hangs and cache stays <= 1.5 GB cap.
 *  - Background Notification & Cache Control Message Bridge under Strict
 *    Privilege Wall (Zero Auto-Execute).
 * ============================================================================ */

const SHELL_CACHE = 'nira-pwa-v3311-brain-shell';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './nira_01_avatar.png',
  './scene_lab.png',
  './nira_phase_b_engine.js',
  './nira_phase_b_ui.js',
  './nira_phase_b_views.js',
  './nira_character_studio.js',
  './nira_memory_brain.js',
  './nira_cloud_connector.js'
];

function isHeavy3DAssetPath(pathname) {
  return /\.(?:glb|gltf|bin|wasm|hdr|exr)$/i.test(pathname || '');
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

  // Strictly bypass cross-origin traffic (Three.js CDN, Draco CDN, Cloud/Search/Workspace Proxies, Cloudflare Worker/R2, Gemini Live, OpenAI Realtime)
  if (url.origin !== self.location.origin) return;
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Strictly bypass heavy 3D assets (.glb/.gltf/.bin/.wasm/.hdr/.exr) from Shell Cache to prevent cache bloat
  if (isHeavy3DAssetPath(url.pathname)) {
    return;
  }

  // Network-First for lightweight App Shell, Brain/Cloud/Phase B/Character Studio modules, nira_01_avatar.png & scene_lab.png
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
  const tag = String(data.tag || ('nira-v3311-' + level));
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
// EOF_VERIFIED: sw_V3.2.11.js
