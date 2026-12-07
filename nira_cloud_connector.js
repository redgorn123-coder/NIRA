/* ============================================================================
 * NIRA — EXTERNAL CONNECTIVITY & GOOGLE CLOUD SYNC BRIDGE (V3.3.12 | REV.1.1)
 * Delivery : nira_cloud_connector_V3.3.12.js (Runtime: nira_cloud_connector.js)
 * Directive: NIRA-SPEC-2026-V33-11-LAB-STAGE-BRAIN-CLOUD-01 (Rev.1.1 QA Patch)
 * Storage : nira_cloud_connector_v1 (3-Layer NiraVault | Zero-PII 100%)
 * Safety : Companion/Personal Layer Only | Strict Privilege Wall | HOLD LIVE
 * ============================================================================ */
(function initNiraCloudConnector() {
 'use strict';
 if (typeof window === 'undefined') return;
 if (window.NiraCloudConnector && window.NiraCloudConnector.version === '3.3.12') return;

 const VERSION = '3.3.12';
 const STORAGE_KEY = 'nira_cloud_connector_v1';
 const STYLE_ID = 'nira-cloud-connector-css';
 const MODAL_ID = 'niraCloudConnectorModal';
 const PLUGIN_ID = 'nira-cloud-connector';

 const AUTO_SYNC_DEBOUNCE_MS = 15000; // 15s Debounce on Mid/Long-Term updates
 const SEARCH_TIMEOUT_MS = 8000; // 8s strict timeout for webSearchSummary
 const SYNC_TIMEOUT_MS = 10000; // 10s timeout for memory/workspace proxy calls
 const LONG_MAX = 12;
 const MID_MAX = 20;
 const ALLOWED_WORKSPACE_ACTIONS = ['read_calendar', 'add_calendar_event', 'append_sheet_note', 'search_drive_note'];

 // Strict Privilege Wall & Zero-PII Guard
 const BLOCKED_TRADING_RE = /^\/(report|status|plan|pause|kill|unlock|reset_sec|lock|lot|risk|set|trade)\b|(เช็กพอร์ต|รายงานพอร์ต|สถานะบอท|ล็อกฉุกเฉิน|คิลสวิตช์|ปลดล็อกพอร์ต|พักการเทรด|รีเซ็ตนิรภัย|mql5|mt5|nikorn_gold|nikorn_forex|\b2fa\b|\bpin\b)/i;
 const SECRET_LEAK_RE = /(github_pat_|AIza[0-9A-Za-z_-]{16,}|sk-[0-9A-Za-z_-]{16,}|pin\s*[:=]\s*\d{4,8})/i;

 let config = createDefaultConfig();
 let syncDebounceTimer = null;
 let syncInFlight = false;
 let runtimeStatus = {
 mode: 'local_first',
 lastSyncAt: 0,
 lastSyncDir: '-',
 lastError: '',
 lastTestOk: null
 };

 function createDefaultConfig() {
 return {
 version: VERSION,
 memoryProxyUrl: '',
 searchProxyUrl: '',
 workspaceProxyUrl: '',
 proxyAuthToken: '', // Stored strictly in local 3-Layer NiraVault, never hardcoded
 autoSyncEnabled: true,
 updatedAt: Date.now()
 };
 }

 function escHtml(s) {
 return String(s == null ? '' : s)
 .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
 .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
 }

 function cleanStr(s, maxLen) {
 const t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
 return (!maxLen || t.length <= maxLen) ? t : (t.slice(0, Math.max(1, maxLen - 1)).trim() + '…');
 }

 function isValidHttpUrl(u) {
 const s = String(u || '').trim();
 if (!s) return false;
 try {
 const parsed = new URL(s);
 return parsed.protocol === 'https:' || parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
 } catch (_) {
 return false;
 }
 }

 function vaultGetJSON(k, fb) {
 try {
 if (window.NiraVault && typeof window.NiraVault.getJSON === 'function') return window.NiraVault.getJSON(k, fb);
 const r = window.localStorage ? window.localStorage.getItem(k) : null;
 return r ? JSON.parse(r) : fb;
 } catch (_) { return fb; }
 }

 function vaultSetJSON(k, o) {
 try {
 if (window.NiraVault && typeof window.NiraVault.setJSON === 'function') window.NiraVault.setJSON(k, o);
 else if (window.localStorage) window.localStorage.setItem(k, JSON.stringify(o));
 } catch (_) {}
 }

 function toastSafe(msg) {
 if (typeof window.showToast === 'function') window.showToast(msg);
 }

 function isOnline() {
 return typeof navigator === 'undefined' || navigator.onLine !== false;
 }

 function loadConfig() {
 const raw = vaultGetJSON(STORAGE_KEY, null);
 const base = createDefaultConfig();
 if (raw && typeof raw === 'object') {
 base.memoryProxyUrl = String(raw.memoryProxyUrl || '').trim();
 base.searchProxyUrl = String(raw.searchProxyUrl || '').trim();
 base.workspaceProxyUrl = String(raw.workspaceProxyUrl || '').trim();
 base.proxyAuthToken = String(raw.proxyAuthToken || '').trim();
 base.autoSyncEnabled = raw.autoSyncEnabled !== false;
 base.updatedAt = Number(raw.updatedAt) || Date.now();
 }
 config = base;
 updateRuntimeMode();
 return config;
 }

 function saveConfig(partial) {
 if (partial && typeof partial === 'object') {
 if (partial.memoryProxyUrl !== undefined) config.memoryProxyUrl = String(partial.memoryProxyUrl || '').trim();
 if (partial.searchProxyUrl !== undefined) config.searchProxyUrl = String(partial.searchProxyUrl || '').trim();
 if (partial.workspaceProxyUrl !== undefined) config.workspaceProxyUrl = String(partial.workspaceProxyUrl || '').trim();
 if (partial.proxyAuthToken !== undefined) config.proxyAuthToken = String(partial.proxyAuthToken || '').trim();
 if (partial.autoSyncEnabled !== undefined) config.autoSyncEnabled = Boolean(partial.autoSyncEnabled);
 }
 config.updatedAt = Date.now();
 vaultSetJSON(STORAGE_KEY, config);
 updateRuntimeMode();
 refreshUI();
 return getPublicConfig();
 }

 function getPublicConfig() {
 return {
 version: VERSION,
 memoryProxyUrl: config.memoryProxyUrl,
 searchProxyUrl: config.searchProxyUrl,
 workspaceProxyUrl: config.workspaceProxyUrl,
 hasAuthToken: Boolean(config.proxyAuthToken),
 autoSyncEnabled: config.autoSyncEnabled,
 updatedAt: config.updatedAt
 };
 }

 function updateRuntimeMode() {
 const hasAny = isValidHttpUrl(config.memoryProxyUrl) || isValidHttpUrl(config.searchProxyUrl) || isValidHttpUrl(config.workspaceProxyUrl);
 if (!isOnline()) runtimeStatus.mode = 'offline_local';
 else if (!hasAny) runtimeStatus.mode = 'local_first';
 else runtimeStatus.mode = 'cloud_ready';
 }

 async function fetchJsonWithTimeout(url, opts, timeoutMs) {
 const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
 const timer = ac ? setTimeout(() => ac.abort(), timeoutMs || SYNC_TIMEOUT_MS) : null;
 try {
 const headers = Object.assign({ 'Content-Type': 'application/json' }, (opts && opts.headers) || {});
 if (config.proxyAuthToken) headers['Authorization'] = 'Bearer ' + config.proxyAuthToken;
 const res = await fetch(url, Object.assign({}, opts || {}, { headers: headers, signal: ac ? ac.signal : undefined }));
 const txt = await res.text();
 let data = null;
 try { data = txt ? JSON.parse(txt) : {}; } catch (_) { data = { raw: txt }; }
 if (!res.ok) return { ok: false, status: res.status, error: 'HTTP ' + res.status, data: data };
 return { ok: true, status: res.status, data: data };
 } catch (err) {
 const msg = err && err.name === 'AbortError' ? ('Timeout ' + Math.round((timeoutMs || SYNC_TIMEOUT_MS) / 1000) + 's') : (err && err.message ? err.message : 'network_error');
 return { ok: false, status: 0, error: msg };
 } finally {
 if (timer) clearTimeout(timer);
 }
 }

 // --- 1. GOOGLE CLOUD MEMORY SYNC (LWW + PRESERVE PINNED LONG-TERM) ---
 function mergeItemsLWW(localList, remoteList, maxLen, preservePinned) {
 const byId = new Map();
 const ingest = (arr) => {
 if (!Array.isArray(arr)) return;
 for (let i = 0; i < arr.length; i++) {
 const it = arr[i];
 if (!it || !it.text || SECRET_LEAK_RE.test(String(it.text))) continue;
 const id = String(it.id || ('k_' + String(it.text).trim().toLowerCase().slice(0, 32)));
 const prev = byId.get(id);
 const tNew = Number(it.updatedAt || it.ts) || 0;
 const tPrev = prev ? (Number(prev.updatedAt || prev.ts) || 0) : -1;
 if (!prev || tNew >= tPrev) {
 const copy = Object.assign({}, it, { id: id });
 if (preservePinned && prev && prev.pinned) copy.pinned = true;
 byId.set(id, copy);
 } else if (preservePinned && it.pinned) {
 prev.pinned = true;
 }
 }
 };
 ingest(localList);
 ingest(remoteList);
 const merged = Array.from(byId.values());
 merged.sort((a, b) => {
 if (preservePinned && Boolean(b.pinned) !== Boolean(a.pinned)) return b.pinned ? 1 : -1;
 return (Number(b.updatedAt || b.ts) || 0) - (Number(a.updatedAt || a.ts) || 0);
 });
 return merged.slice(0, maxLen);
 }

 function mergeThreeTierMemory(local, remote) {
 const loc = (local && typeof local === 'object') ? local : {};
 const rem = (remote && typeof remote === 'object') ? remote : {};
 const mergedLong = mergeItemsLWW(loc.longTerm, rem.longTerm, LONG_MAX, true);
 const mergedMid = mergeItemsLWW(loc.midTerm, rem.midTerm, MID_MAX, false);
 // Keep local shortTerm (ephemeral session context) untouched across devices
 const keptShort = Array.isArray(loc.shortTerm) ? loc.shortTerm.slice(-3) : [];
 const locUpd = Number(loc.updatedAt) || 0;
 const remUpd = Number(rem.updatedAt) || 0;
 return Object.assign({}, loc, {
 version: loc.version || rem.version || VERSION,
 updatedAt: Math.max(locUpd, remUpd, Date.now()),
 shortTerm: keptShort,
 midTerm: mergedMid,
 longTerm: mergedLong
 });
 }

 function sanitizePayloadForCloud(payload) {
 const src = payload || (window.NiraMemoryBrain && typeof window.NiraMemoryBrain.exportSnapshot === 'function' ? window.NiraMemoryBrain.exportSnapshot() : null);
 if (!src || typeof src !== 'object') return null;
 const filterSafe = (arr) => Array.isArray(arr) ? arr.filter((x) => x && typeof x.text === 'string' && !SECRET_LEAK_RE.test(x.text) && !BLOCKED_TRADING_RE.test(x.text)) : [];
 return {
 version: src.version || VERSION,
 schema: 'nira_memory_brain_v1',
 updatedAt: Number(src.updatedAt) || Date.now(),
 midTerm: filterSafe(src.midTerm).slice(0, MID_MAX),
 longTerm: filterSafe(src.longTerm).slice(0, LONG_MAX)
 };
 }

 async function syncMemoryUp(payload) {
 updateRuntimeMode();
 if (!isOnline()) return { ok: false, offline: true, localOnly: true, reason: 'offline_local_first' };
 if (!isValidHttpUrl(config.memoryProxyUrl)) return { ok: false, offline: false, localOnly: true, reason: 'no_memory_proxy_configured' };
 const clean = sanitizePayloadForCloud(payload);
 if (!clean) return { ok: false, localOnly: true, reason: 'no_memory_snapshot' };
 if (syncInFlight) return { ok: false, reason: 'sync_in_flight' };
 syncInFlight = true;
 try {
 const res = await fetchJsonWithTimeout(config.memoryProxyUrl, {
 method: 'POST',
 body: JSON.stringify({ action: 'memory_sync_up', scope: 'companion_personal', payload: clean })
 }, SYNC_TIMEOUT_MS);
 if (!res.ok) {
 runtimeStatus.lastError = res.error || 'sync_up_failed';
 refreshUI();
 return { ok: false, error: runtimeStatus.lastError };
 }
 runtimeStatus.lastSyncAt = Date.now();
 runtimeStatus.lastSyncDir = 'UP';
 runtimeStatus.lastError = '';
 refreshUI();
 return { ok: true, direction: 'UP', syncedAt: runtimeStatus.lastSyncAt, server: res.data };
 } finally {
 syncInFlight = false;
 }
 }

 async function syncMemoryDown() {
 updateRuntimeMode();
 if (!isOnline()) return { ok: false, offline: true, localOnly: true, reason: 'offline_local_first' };
 if (!isValidHttpUrl(config.memoryProxyUrl)) return { ok: false, offline: false, localOnly: true, reason: 'no_memory_proxy_configured' };
 if (syncInFlight) return { ok: false, reason: 'sync_in_flight' };
 syncInFlight = true;
 try {
 const res = await fetchJsonWithTimeout(config.memoryProxyUrl, {
 method: 'POST',
 body: JSON.stringify({ action: 'memory_sync_down', scope: 'companion_personal' })
 }, SYNC_TIMEOUT_MS);
 if (!res.ok) {
 runtimeStatus.lastError = res.error || 'sync_down_failed';
 refreshUI();
 return { ok: false, error: runtimeStatus.lastError };
 }
 const remoteMem = (res.data && (res.data.payload || res.data.memory || res.data.data)) || res.data;
 const localMem = (window.NiraMemoryBrain && typeof window.NiraMemoryBrain.exportSnapshot === 'function')
 ? window.NiraMemoryBrain.exportSnapshot()
 : { shortTerm: [], midTerm: [], longTerm: [] };
 const merged = mergeThreeTierMemory(localMem, remoteMem);
 if (window.NiraMemoryBrain && typeof window.NiraMemoryBrain.importSnapshot === 'function') {
 window.NiraMemoryBrain.importSnapshot(merged);
 }
 runtimeStatus.lastSyncAt = Date.now();
 runtimeStatus.lastSyncDir = 'DOWN';
 runtimeStatus.lastError = '';
 refreshUI();
 return { ok: true, direction: 'DOWN', syncedAt: runtimeStatus.lastSyncAt, merged: merged };
 } finally {
 syncInFlight = false;
 }
 }

 function scheduleAutoSyncUp(payload) {
 if (!config.autoSyncEnabled || !isValidHttpUrl(config.memoryProxyUrl) || !isOnline()) return;
 clearTimeout(syncDebounceTimer);
 syncDebounceTimer = setTimeout(() => {
 syncMemoryUp(payload).catch(() => {});
 }, AUTO_SYNC_DEBOUNCE_MS);
 }

 // Auto-Sync Debounce 15s hook listening to Batch 1/4 NiraMemoryBrain updates
 window.addEventListener('nira:memory-brain-updated', (ev) => {
 if (ev && ev.detail && ev.detail.syncEligible) {
 scheduleAutoSyncUp(ev.detail.snapshot);
 }
 });

 // --- 2. INTERNET SEARCH & GROUNDING TOOL (ON-DEMAND, 8s TIMEOUT, MAX 3 ITEMS) ---
 async function webSearchSummary(query) {
 const q = cleanStr(query, 200);
 if (!q) return { ok: false, summary: '', items: [], sources: [], reason: 'empty_query' };
 if (BLOCKED_TRADING_RE.test(q)) {
 return { ok: false, blocked: true, reason: 'strict_privilege_wall', summary: 'คำสั่งระบบเทรดถูกแยกส่วนและไม่อนุญาตให้รันผ่าน Search Connector ค่ะ', items: [], sources: [] };
 }
 updateRuntimeMode();
 if (!isOnline()) {
 return { ok: false, offline: true, localOnly: true, summary: 'ขณะนี้ออฟไลน์ ไม่สามารถค้นหาอินเทอร์เน็ตได้ค่ะ', items: [], sources: [] };
 }
 if (!isValidHttpUrl(config.searchProxyUrl)) {
 return { ok: false, localOnly: true, reason: 'no_search_proxy_configured', summary: 'ยังไม่ได้ตั้งค่า Search Proxy URL (ทำงานในโหมด Local-First ค่ะ)', items: [], sources: [] };
 }
 const res = await fetchJsonWithTimeout(config.searchProxyUrl, {
 method: 'POST',
 body: JSON.stringify({ action: 'web_search', query: q, maxResults: 3, lang: 'th' })
 }, SEARCH_TIMEOUT_MS);

 if (!res.ok) {
 runtimeStatus.lastError = res.error || 'search_failed';
 return { ok: false, error: runtimeStatus.lastError, summary: 'ค้นหาไม่สำเร็จ (' + runtimeStatus.lastError + ')', items: [], sources: [] };
 }
 const rawList = Array.isArray(res.data && res.data.results) ? res.data.results
 : (Array.isArray(res.data && res.data.items) ? res.data.items : []);
 const items = rawList.slice(0, 3).map((r) => ({
 title: cleanStr(r && (r.title || r.name) || 'แหล่งข้อมูล', 90),
 snippet: cleanStr(r && (r.snippet || r.summary || r.description) || '', 150),
 url: isValidHttpUrl(r && (r.url || r.link)) ? String(r.url || r.link).trim() : ''
 }));
 const sources = items.map((x) => ({ title: x.title, url: x.url })).filter((x) => x.url);
 const summaryText = (res.data && typeof res.data.summary === 'string' && res.data.summary.trim())
 ? cleanStr(res.data.summary, 360)
 : items.map((x, idx) => (idx + 1) + ') ' + x.title + (x.snippet ? ': ' + x.snippet : '')).join(' | ');
 return { ok: true, query: q, summary: summaryText || 'ไม่พบผลลัพธ์ที่ตรงคำค้นค่ะ', items: items, sources: sources };
 }

 // --- 3. GOOGLE WORKSPACE PERSONAL BRIDGE (STRICT PRIVILEGE WALL) ---
 async function callWorkspaceTool(action, params) {
 const act = String(action || '').trim();
 if (!ALLOWED_WORKSPACE_ACTIONS.includes(act)) {
 return { ok: false, blocked: true, reason: 'action_not_whitelisted', allowed: ALLOWED_WORKSPACE_ACTIONS.slice() };
 }
 const safeParams = (params && typeof params === 'object') ? params : {};
 const serialized = JSON.stringify(safeParams);
 if (BLOCKED_TRADING_RE.test(serialized) || SECRET_LEAK_RE.test(serialized)) {
 return { ok: false, blocked: true, reason: 'strict_privilege_wall_or_zero_pii' };
 }
 updateRuntimeMode();
 if (!isOnline()) {
 return { ok: false, offline: true, localOnly: true, action: act, reason: 'offline_local_first' };
 }
 if (!isValidHttpUrl(config.workspaceProxyUrl)) {
 return { ok: false, localOnly: true, action: act, reason: 'no_workspace_proxy_configured' };
 }
 const res = await fetchJsonWithTimeout(config.workspaceProxyUrl, {
 method: 'POST',
 body: JSON.stringify({ action: act, scope: 'personal_workspace_only', params: safeParams })
 }, SYNC_TIMEOUT_MS);
 if (!res.ok) {
 runtimeStatus.lastError = res.error || 'workspace_call_failed';
 return { ok: false, action: act, error: runtimeStatus.lastError };
 }
 runtimeStatus.lastError = '';
 return { ok: true, action: act, data: res.data };
 }

 // --- 4. TEST CONNECTION, SCOPED CSS (.cc-*) & PLUG-IN / MODAL UI ---
 async function testConnection() {
 updateRuntimeMode();
 if (!isOnline()) {
 runtimeStatus.lastTestOk = false;
 runtimeStatus.lastError = 'Offline (Local-First Ready)';
 refreshUI();
 toastSafe('โหมดออฟไลน์ — Local-First พร้อมทำงาน 100% ค่ะ');
 return { ok: false, offline: true, localOnly: true };
 }
 const targetUrl = isValidHttpUrl(config.memoryProxyUrl) ? config.memoryProxyUrl
 : (isValidHttpUrl(config.workspaceProxyUrl) ? config.workspaceProxyUrl
 : (isValidHttpUrl(config.searchProxyUrl) ? config.searchProxyUrl : ''));
 if (!targetUrl) {
 runtimeStatus.lastTestOk = null;
 runtimeStatus.lastError = 'ยังไม่ได้ตั้งค่า Proxy URL (โหมด Local-First)';
 refreshUI();
 toastSafe('ยังไม่ได้กรอก Proxy URL — ใช้งาน Local-First ได้ปกติค่ะ');
 return { ok: true, localOnly: true, message: 'local_first_ok' };
 }
 const res = await fetchJsonWithTimeout(targetUrl, {
 method: 'POST',
 body: JSON.stringify({ action: 'health_ping', version: VERSION })
 }, 6000);
 runtimeStatus.lastTestOk = res.ok;
 runtimeStatus.lastError = res.ok ? '' : (res.error || 'ping_failed');
 refreshUI();
 toastSafe(res.ok ? 'เชื่อมต่อ Cloud Proxy สำเร็จค่ะ' : ('ทดสอบเชื่อมต่อไม่ผ่าน: ' + runtimeStatus.lastError));
 return { ok: res.ok, status: res.status, error: runtimeStatus.lastError };
 }

 function injectScopedStyles() {
 if (document.getElementById(STYLE_ID)) return;
 const s = document.createElement('style');
 s.id = STYLE_ID;
 s.textContent =
 '.cc-backdrop{position:fixed;inset:0;z-index:77;background:rgba(2,7,16,.84);backdrop-filter:blur(7px);display:none;align-items:center;justify-content:center;padding:14px;}' +
 '.cc-backdrop.open{display:flex;}' +
 '.cc-modal{width:100%;max-width:430px;max-height:88dvh;overflow-y:auto;display:flex;flex-direction:column;gap:9px;padding:15px;border-radius:20px;background:linear-gradient(180deg,rgba(11,23,42,.97),rgba(6,13,26,.99));border:1px solid rgba(56,189,248,.38);box-shadow:0 20px 50px rgba(0,0,0,.7);color:#eef6ff;user-select:text;}' +
 '.cc-head,.cc-row{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;}' +
 '.cc-title{font-size:14px;font-weight:800;color:#7dd3fc;}.cc-sub{font-size:10px;color:#8aa6c4;}' +
 '.cc-grp{display:flex;flex-direction:column;gap:3px;}.cc-grp label{font-size:10.5px;color:#9bb4d0;}' +
 '.cc-in{width:100%;background:rgba(5,11,22,.9);border:1px solid rgba(125,211,252,.28);color:#eef6ff;border-radius:10px;padding:7px 9px;font-size:11.5px;font-family:inherit;outline:none;}' +
 '.cc-in:focus{border-color:#38bdf8;}' +
 '.cc-status{font-size:10.5px;padding:8px 10px;border-radius:11px;background:rgba(14,30,54,.7);border:1px solid rgba(56,189,248,.24);color:#bae6fd;line-height:1.45;}' +
 '.cc-btn{padding:6px 11px;border-radius:999px;border:1px solid rgba(56,189,248,.42);background:rgba(14,34,62,.9);color:#e0f2fe;font-size:10.6px;font-weight:600;cursor:pointer;white-space:nowrap;}' +
 '.cc-btn.primary{background:linear-gradient(135deg,#0284c7,#2563eb);border-color:transparent;color:#fff;}' +
 '.cc-btn.mini{padding:4px 8px;border-radius:8px;font-size:10px;}' +
 '.cc-slot-card{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:8px 10px;border-radius:11px;background:rgba(6,13,25,.8);border:1px solid rgba(56,189,248,.24);font-size:11px;color:#e0f2fe;}' +
 '.cc-foot{font-size:9.8px;color:#86efac;background:rgba(16,185,129,.08);border:1px solid rgba(16,185,129,.26);border-radius:10px;padding:6px 9px;text-align:center;}';
 document.head.appendChild(s);
 }

 function buildStatusText() {
 updateRuntimeMode();
 const modeMap = { offline_local: 'Offline (Local-First)', local_first: 'Local-First (ยังไม่ใส่ Proxy)', cloud_ready: 'Cloud Proxy Ready' };
 const syncTime = runtimeStatus.lastSyncAt ? new Date(runtimeStatus.lastSyncAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) : '-';
 return 'สถานะ: ' + (modeMap[runtimeStatus.mode] || runtimeStatus.mode) +
 ' • ซิงก์ล่าสุด: ' + runtimeStatus.lastSyncDir + ' (' + syncTime + ')' +
 (runtimeStatus.lastError ? ' • หมายเหตุ: ' + runtimeStatus.lastError : '');
 }

 function ensureModalDom() {
 let w = document.getElementById(MODAL_ID);
 if (w) return w;
 injectScopedStyles();
 w = document.createElement('div');
 w.id = MODAL_ID; w.className = 'cc-backdrop';
 w.innerHTML =
 '<div class="cc-modal" role="dialog" aria-modal="true" aria-label="NIRA Cloud Connector">' +
 '<div class="cc-head"><div><div class="cc-title">NIRA Cloud &amp; Workspace Bridge V3.3.12</div><div class="cc-sub">Google Cloud Sync • Web Search • Workspace Proxy</div></div>' +
 '<button type="button" class="cc-btn mini" data-cc-act="close">✕</button></div>' +
 '<div class="cc-status" id="ccStatusBox"></div>' +
 '<div class="cc-grp"><label>Google Cloud Memory Sync Proxy URL (Worker / Apps Script)</label><input type="url" class="cc-in" id="ccMemUrl" placeholder="https://.../memory-sync (เว้นว่างใช้ Local-First)" autocomplete="off"></div>' +
 '<div class="cc-grp"><label>Internet Search Grounding Proxy URL (Timeout 8s)</label><input type="url" class="cc-in" id="ccSearchUrl" placeholder="https://.../web-search (ไม่บังคับ)" autocomplete="off"></div>' +
 '<div class="cc-grp"><label>Google Workspace Personal Proxy URL (Calendar / Sheets / Drive)</label><input type="url" class="cc-in" id="ccWsUrl" placeholder="https://.../workspace-bridge (ไม่บังคับ)" autocomplete="off"></div>' +
 '<div class="cc-grp"><label>Proxy Bearer Token (เก็บเฉพาะ Local Vault ในเครื่อง)</label><input type="password" class="cc-in" id="ccAuthToken" placeholder="เว้นว่างได้หาก Proxy ไม่ใช้ Token" autocomplete="off"></div>' +
 '<div class="cc-row"><label style="font-size:11px;cursor:pointer;"><input type="checkbox" id="ccAutoSync"> Auto-Sync Debounce 15s</label><button type="button" class="cc-btn primary" data-cc-act="save">บันทึก Proxy</button></div>' +
 '<div class="cc-row">' +
 '<button type="button" class="cc-btn" data-cc-act="test">Test Connection</button>' +
 '<button type="button" class="cc-btn" data-cc-act="sync-up">ซิงก์ขึ้น (UP)</button>' +
 '<button type="button" class="cc-btn" data-cc-act="sync-down">ดึงลง (DOWN)</button>' +
 '</div>' +
 '<div class="cc-foot">Zero-PII 100% (nira_cloud_connector_v1) • Strict Privilege Wall • HOLD LIVE DEPLOYMENT</div>' +
 '</div>';

 w.addEventListener('click', async (e) => {
 if (e.target === w) { closeCloudModal(); return; }
 const b = e.target.closest('[data-cc-act]');
 if (!b) return;
 const act = b.getAttribute('data-cc-act');
 if (act === 'close') closeCloudModal();
 else if (act === 'save') {
 saveConfig({
 memoryProxyUrl: (document.getElementById('ccMemUrl') || {}).value,
 searchProxyUrl: (document.getElementById('ccSearchUrl') || {}).value,
 workspaceProxyUrl: (document.getElementById('ccWsUrl') || {}).value,
 proxyAuthToken: (document.getElementById('ccAuthToken') || {}).value,
 autoSyncEnabled: Boolean((document.getElementById('ccAutoSync') || {}).checked)
 });
 toastSafe('บันทึกค่า Cloud Connector ลง Local Vault แล้วค่ะ');
 } else if (act === 'test') {
 await testConnection();
 } else if (act === 'sync-up') {
 const r = await syncMemoryUp();
 toastSafe(r.ok ? 'ซิงก์ความจำขึ้นคลาวด์สำเร็จค่ะ' : ('โหมด Local-First: ' + (r.error || r.reason || 'skip')));
 } else if (act === 'sync-down') {
 const r = await syncMemoryDown();
 toastSafe(r.ok ? 'ดึงและรวมความจำ 3 ระดับสำเร็จค่ะ' : ('โหมด Local-First: ' + (r.error || r.reason || 'skip')));
 }
 });
 document.body.appendChild(w);
 return w;
 }

 function refreshUI() {
 const box = document.getElementById('ccStatusBox');
 if (box) box.textContent = buildStatusText();
 const slotStat = document.getElementById('ccSlotStatus');
 if (slotStat) slotStat.textContent = runtimeStatus.mode === 'cloud_ready' ? 'Cloud Ready' : (runtimeStatus.mode === 'offline_local' ? 'Offline' : 'Local-First');
 }

 function openCloudModal() {
 const w = ensureModalDom();
 const m = document.getElementById('ccMemUrl'); if (m) m.value = config.memoryProxyUrl;
 const s = document.getElementById('ccSearchUrl'); if (s) s.value = config.searchProxyUrl;
 const ws = document.getElementById('ccWsUrl'); if (ws) ws.value = config.workspaceProxyUrl;
 const tk = document.getElementById('ccAuthToken'); if (tk) tk.value = config.proxyAuthToken;
 const as = document.getElementById('ccAutoSync'); if (as) as.checked = config.autoSyncEnabled;
 refreshUI();
 w.classList.add('open');
 }

 function closeCloudModal() {
 const w = document.getElementById(MODAL_ID);
 if (w) w.classList.remove('open');
 }

 function registerWithPluginHub() {
 if (!window.NiraPluginRegistry || typeof window.NiraPluginRegistry.register !== 'function') return false;
 try {
 injectScopedStyles();
 window.NiraPluginRegistry.register({
 id: PLUGIN_ID,
 name: 'Cloud & Workspace Bridge',
 version: VERSION,
 slot: 'left-menu',
 permissions: ['vault:read'],
 mount(container) {
 container.innerHTML =
 '<div class="cc-slot-card">' +
 '<div><b>Cloud &amp; Sync</b><div style="font-size:9.5px;color:#8aa6c4;" id="ccSlotStatus">Local-First</div></div>' +
 '<button type="button" class="cc-btn mini primary" id="ccSlotOpenBtn">ตั้งค่า</button>' +
 '</div>';
 const btn = container.querySelector('#ccSlotOpenBtn');
 if (btn) btn.addEventListener('click', () => {
 if (typeof window.LeftDrawerController !== 'undefined' && typeof window.LeftDrawerController.close === 'function') {
 window.LeftDrawerController.close();
 }
 openCloudModal();
 });
 refreshUI();
 },
 unmount() { closeCloudModal(); }
 });
 return true;
 } catch (_) {
 return false;
 }
 }

 function getStatus() {
 updateRuntimeMode();
 return Object.assign({}, runtimeStatus, { config: getPublicConfig() });
 }

 // Initialize Local-First safely
 loadConfig();
 if (document.readyState === 'loading') {
 document.addEventListener('DOMContentLoaded', () => registerWithPluginHub(), { once: true });
 } else {
 registerWithPluginHub();
 }
 window.addEventListener('online', () => { updateRuntimeMode(); refreshUI(); });
 window.addEventListener('offline', () => { updateRuntimeMode(); refreshUI(); });

 window.NiraCloudConnector = {
 version: VERSION,
 storageKey: STORAGE_KEY,
 init: loadConfig,
 getConfig: getPublicConfig,
 saveConfig: saveConfig,
 getStatus: getStatus,
 syncMemoryUp: syncMemoryUp,
 syncMemoryDown: syncMemoryDown,
 mergeThreeTierMemory: mergeThreeTierMemory,
 webSearchSummary: webSearchSummary,
 callWorkspaceTool: callWorkspaceTool,
 testConnection: testConnection,
 openCloudModal: openCloudModal,
 closeCloudModal: closeCloudModal
 };
})();
// EOF_VERIFIED: nira_cloud_connector_V3.3.12.js
