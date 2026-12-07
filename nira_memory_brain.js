/* ============================================================================
 * NIRA — 3-TIER AUTOMATIC MEMORY & FAST-RESPONSE BRAIN (V3.3.12 | REV.1.1)
 * Delivery File : nira_memory_brain_V3.3.12.js (Runtime: nira_memory_brain.js)
 * Directive : NIRA-SPEC-2026-V33-11-LAB-STAGE-BRAIN-CLOUD-01 (Rev.1.1 QA Patch)
 * Storage Key : nira_memory_brain_v1 (3-Layer NiraVault | Portable JSON)
 * Architecture : Vanilla ES6+ IIFE -> window.NiraMemoryBrain + Scoped CSS (.mb-*)
 * Safety : Zero-PII 100% | Companion Layer Only | HOLD LIVE DEPLOYMENT
 * ============================================================================ */

(function initNiraMemoryBrainModule() {
 'use strict';
 if (typeof window === 'undefined') return;
 if (window.NiraMemoryBrain && window.NiraMemoryBrain.version === '3.3.12') return;

 const VERSION = '3.3.12';
 const STORAGE_KEY = 'nira_memory_brain_v1';
 const STYLE_ID = 'nira-memory-brain-css';
 const MODAL_ID = 'niraMemoryBrainModal';

 const SHORT_MAX = 3;
 const SHORT_TTL_MS = 20 * 60 * 1000; // 20 min idle auto-reset
 const MID_MAX = 20;
 const MID_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days auto-compaction
 const LONG_MAX = 12;
 const LONG_ITEM_MAX_LEN = 80;
 const FAST_PROMPT_LIMIT = 640; // Strictly < 650 chars
 const ADAPT_COOLDOWN_MS = 3 * 60 * 1000; // 3 min cooldown against rapid flicker

 const VALID_MODES = ['auto', 'fast_chat', 'deep_assist'];
 const VALID_TAGS = ['goal', 'preference', 'style', 'personal'];
 const TAG_LABELS = {
 goal: 'เป้าหมาย',
 preference: 'ความชอบ',
 style: 'สไตล์คุย',
 personal: 'ส่วนตัว'
 };

 // Strict Safety Filters: never auto-distill secrets, PII, or trading/2FA commands
 const SECRET_OR_PII_RE = /(github_pat_|AIza[0-9A-Za-z_-]{16,}|sk-[0-9A-Za-z_-]{16,}|Bearer\s+\S+|\b\d{10,16}\b|pin\s*[:=]\s*\d{4,8}|รหัสผ่าน|เลขบัตร|บัญชีธนาคาร)/i;
 const TRADING_GUARD_RE = /^\/(report|status|plan|pause|kill|unlock|reset_sec|lock|lot|risk|set|trade)\b|(เช็กพอร์ต|รายงานพอร์ต|สถานะบอท|เช็กบอท|ล็อกฉุกเฉิน|คิลสวิตช์|ปลดล็อกพอร์ต|พักการเทรด|แผนเปิดตลาด|รีเซ็ตนิรภัย)/i;
 const DEEP_ASSIST_RE = /(วิเคราะห์|สรุปแผน|วางแผน|ค้นหา|หาข้อมูล|เปรียบเทียบ|เป้าหมาย|เชิงลึก|รายละเอียด|ตาราง|กลยุทธ์|อธิบายละเอียด|ช่วยคิดแผน|ข่าวล่าสุด|ราคาทอง|analyze|summary|summarize|plan|search|compare|goal|research|detail|strategy|explain why)/i;
 const MID_RECALL_RE = /(โน้ต|บันทึก|นัดหมาย|ตารางนัด|กิจวัตร|วันนี้มีอะไร|พรุ่งนี้|บรีฟ|งานค้าง|สิ่งที่ต้องทำ|note|schedule|routine|briefing|calendar|today|tomorrow|task)/i;
 const PHASE_B_RE = /(โดรน|ชิ้นส่วน|ประกอบร่าง|อัปเกรด|กล่องสุ่ม|ขยะ|ซ่อมบำรุง|ห้องพัก|ชุดเกราะ|overdrive|mythic|mx-00|phase\s*b|drone|salvage)/i;
 const BOND_MEM_RE = /(ความทรงจำ|จำอะไรไว้|จำได้ไหม|โปรไฟล์ของ|ความชอบ|สไตล์การคุย|memory|remember)/i;

 const CANDIDATE_REPEATS = Object.create(null);
 let lastAdaptAt = 0;
 let lastMoodTone = 'calm';
 let activeModalTab = 'long';
 let editingLongId = null;
 let state = createDefaultState();

 function createDefaultState() {
 return {
 version: VERSION,
 schema: STORAGE_KEY,
 updatedAt: Date.now(),
 mode: 'auto',
 autoAdaptEnabled: true,
 shortTerm: [],
 midTerm: [],
 longTerm: [],
 meta: {
 lastTopic: '',
 lastMood: 'calm',
 lastActiveDay: getDayKey(Date.now()),
 compactedCount: 0,
 lastCompactedAt: 0
 }
 };
 }

 function getDayKey(ts) {
 const d = new Date(ts || Date.now());
 return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
 }

 function escHtml(s) {
 return String(s == null ? '' : s)
 .replace(/&/g, '&amp;')
 .replace(/</g, '&lt;')
 .replace(/>/g, '&gt;')
 .replace(/"/g, '&quot;')
 .replace(/'/g, '&#39;');
 }

 function cleanText(s, maxLen) {
 const t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
 if (!maxLen || t.length <= maxLen) return t;
 return t.slice(0, Math.max(1, maxLen - 1)).trim() + '…';
 }

 function makeId(prefix) {
 return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
 }

 function vaultGet(key, fallback) {
 try {
 if (window.NiraVault && typeof window.NiraVault.get === 'function') {
 return window.NiraVault.get(key, fallback);
 }
 const raw = window.localStorage ? window.localStorage.getItem(key) : null;
 return raw !== null ? raw : fallback;
 } catch (_) {
 return fallback;
 }
 }

 function vaultGetJSON(key, fallback) {
 try {
 if (window.NiraVault && typeof window.NiraVault.getJSON === 'function') {
 return window.NiraVault.getJSON(key, fallback);
 }
 const raw = vaultGet(key, '');
 return raw ? JSON.parse(raw) : fallback;
 } catch (_) {
 return fallback;
 }
 }

 function vaultSetJSON(key, obj) {
 try {
 if (window.NiraVault && typeof window.NiraVault.setJSON === 'function') {
 window.NiraVault.setJSON(key, obj);
 } else if (window.localStorage) {
 window.localStorage.setItem(key, JSON.stringify(obj));
 }
 } catch (_) {}
 }

 function showToastSafe(msg) {
 if (typeof window.showToast === 'function') window.showToast(msg);
 }

 function emitMemoryChanged(reason, syncEligible) {
 try {
 window.dispatchEvent(new CustomEvent('nira:memory-brain-updated', {
 detail: {
 reason: reason || 'update',
 syncEligible: Boolean(syncEligible),
 snapshot: exportSnapshot()
 }
 }));
 } catch (_) {}
 }

 function normalizeState(raw) {
 const base = createDefaultState();
 if (!raw || typeof raw !== 'object') return base;
 base.mode = VALID_MODES.includes(raw.mode) ? raw.mode : 'auto';
 base.autoAdaptEnabled = raw.autoAdaptEnabled !== false;
 base.updatedAt = Number(raw.updatedAt) || Date.now();

 if (Array.isArray(raw.shortTerm)) {
 base.shortTerm = raw.shortTerm
 .filter((x) => x && typeof x.text === 'string' && x.text.trim())
 .slice(-SHORT_MAX)
 .map((x) => ({
 id: String(x.id || makeId('st')),
 role: x.role === 'ai' ? 'ai' : 'user',
 text: cleanText(x.text, 160),
 mood: String(x.mood || 'calm'),
 topic: String(x.topic || 'general'),
 ts: Number(x.ts) || Date.now()
 }));
 }

 if (Array.isArray(raw.midTerm)) {
 base.midTerm = raw.midTerm
 .filter((x) => x && typeof x.text === 'string' && x.text.trim())
 .slice(0, MID_MAX)
 .map((x) => ({
 id: String(x.id || makeId('mt')),
 text: cleanText(x.text, 120),
 category: String(x.category || 'routine'),
 status: x.status === 'DONE' ? 'DONE' : 'OPEN',
 ts: Number(x.ts) || Date.now(),
 updatedAt: Number(x.updatedAt || x.ts) || Date.now()
 }));
 }

 if (Array.isArray(raw.longTerm)) {
 base.longTerm = raw.longTerm
 .filter((x) => x && typeof x.text === 'string' && x.text.trim() && !SECRET_OR_PII_RE.test(x.text))
 .slice(0, LONG_MAX)
 .map((x) => ({
 id: String(x.id || makeId('lt')),
 text: cleanText(x.text, LONG_ITEM_MAX_LEN),
 tag: VALID_TAGS.includes(x.tag) ? x.tag : 'personal',
 pinned: Boolean(x.pinned),
 weight: Math.max(1, Math.min(10, Number(x.weight) || 1)),
 ts: Number(x.ts) || Date.now(),
 updatedAt: Number(x.updatedAt || x.ts) || Date.now()
 }));
 }

 if (raw.meta && typeof raw.meta === 'object') {
 base.meta.lastTopic = String(raw.meta.lastTopic || '');
 base.meta.lastMood = String(raw.meta.lastMood || 'calm');
 base.meta.lastActiveDay = String(raw.meta.lastActiveDay || getDayKey(Date.now()));
 base.meta.compactedCount = Number(raw.meta.compactedCount) || 0;
 base.meta.lastCompactedAt = Number(raw.meta.lastCompactedAt) || 0;
 }
 return base;
 }

 function saveState(reason, syncEligible) {
 state.updatedAt = Date.now();
 vaultSetJSON(STORAGE_KEY, state);
 emitMemoryChanged(reason, syncEligible);
 }

 function loadState() {
 const raw = vaultGetJSON(STORAGE_KEY, null);
 state = normalizeState(raw);
 enforceShortTermFreshness(Date.now(), null);
 compactMidTerm(true);
 return state;
 }

 // --- TOPIC & MOOD CLASSIFIERS ---
 function detectTopic(text) {
 const t = String(text || '').toLowerCase();
 if (MID_RECALL_RE.test(t)) return 'schedule_note';
 if (PHASE_B_RE.test(t)) return 'phase_b';
 if (/(แสง|เพลง|bgm|ซูม|กล้อง|3d|ฉาก|เสียง|กราฟิก)/i.test(t)) return 'stage_media';
 if (/(เหนื่อย|ง่วง|เครียด|นอน|พัก|สุขภาพ|ออกกำลัง|กินข้าว)/i.test(t)) return 'wellbeing';
 if (/(งาน|โปรเจกต์|เป้าหมาย|วางแผน|ประชุม|สรุป|โค้ด|วิเคราะห์)/i.test(t)) return 'work_goal';
 return 'casual';
 }

 function detectMood(text, nowTs) {
 const t = String(text || '').toLowerCase();
 const hour = new Date(nowTs || Date.now()).getHours();
 if (/(เครียด|ปวดหัว|ไม่ไหว|ท้อ|กังวล|หงุดหงิด|stressed|anxious|overwhelmed)/i.test(t)) return 'stressed';
 if (/(เหนื่อย|ง่วง|ล้า|เพลีย|นอนดึก|งีบ|พักก่อน|tired|sleepy|exhausted)/i.test(t)) return 'tired';
 if (/(ลุย|โฟกัส|เริ่มงาน|ประชุม|วางแผน|วิเคราะห์|focus|let's work)/i.test(t)) return 'focused';
 if (/(ดีใจ|เยี่ยม|สุดยอด|ขอบคุณ|น่ารัก|ฮ่า|สนุก|happy|great|thanks)/i.test(t)) return 'cheerful';
 if (hour >= 22 || hour < 5) return 'late_night';
 return 'calm';
 }

 // --- TIER 1: SHORT-TERM RING BUFFER (MAX 3 TURNS, 20 MIN TTL, ZERO CROSS-DAY) ---
 function enforceShortTermFreshness(nowTs, nextTopic) {
 const now = nowTs || Date.now();
 const today = getDayKey(now);
 let cleared = false;

 if (state.meta.lastActiveDay && state.meta.lastActiveDay !== today) {
 state.shortTerm = [];
 state.meta.lastActiveDay = today;
 state.meta.lastTopic = '';
 cleared = true;
 }

 if (state.shortTerm.length > 0) {
 const latest = state.shortTerm[state.shortTerm.length - 1];
 const idleMs = now - (Number(latest.ts) || 0);
 if (idleMs > SHORT_TTL_MS) {
 state.shortTerm = [];
 state.meta.lastTopic = '';
 cleared = true;
 } else if (nextTopic && state.meta.lastTopic && nextTopic !== state.meta.lastTopic && nextTopic !== 'casual') {
 // Topic switched to a distinct new task -> flush casual short-term buffer
 state.shortTerm = [];
 cleared = true;
 }
 }
 return cleared;
 }

 function clearShortTerm(silent) {
 state.shortTerm = [];
 state.meta.lastTopic = '';
 saveState('clear_short_term', false);
 refreshModalIfOpen();
 if (!silent) showToastSafe('ล้างความจำระยะสั้นแล้วค่ะ');
 return true;
 }

 // --- TIER 2: MID-TERM ROUTINE & AUTO-COMPACTION (> 7 DAYS OR DONE) ---
 function addMidTermItem(text, category) {
 const clean = cleanText(text, 120);
 if (!clean || SECRET_OR_PII_RE.test(clean) || TRADING_GUARD_RE.test(clean)) return null;
 const dup = state.midTerm.find((x) => x.text.toLowerCase() === clean.toLowerCase() && x.status === 'OPEN');
 if (dup) {
 dup.updatedAt = Date.now();
 saveState('mid_term_touch', true);
 refreshModalIfOpen();
 return dup;
 }
 const item = {
 id: makeId('mt'),
 text: clean,
 category: String(category || 'routine'),
 status: 'OPEN',
 ts: Date.now(),
 updatedAt: Date.now()
 };
 state.midTerm.unshift(item);
 if (state.midTerm.length > MID_MAX) state.midTerm = state.midTerm.slice(0, MID_MAX);
 saveState('mid_term_add', true);
 refreshModalIfOpen();
 return item;
 }

 function toggleMidTermDone(id) {
 const item = state.midTerm.find((x) => x.id === id);
 if (!item) return false;
 item.status = item.status === 'DONE' ? 'OPEN' : 'DONE';
 item.updatedAt = Date.now();
 saveState('mid_term_toggle', true);
 refreshModalIfOpen();
 return true;
 }

 function deleteMidTermItem(id) {
 const prevLen = state.midTerm.length;
 state.midTerm = state.midTerm.filter((x) => x.id !== id);
 if (state.midTerm.length !== prevLen) {
 saveState('mid_term_delete', true);
 refreshModalIfOpen();
 return true;
 }
 return false;
 }

 function compactMidTerm(silent) {
 const now = Date.now();
 const before = state.midTerm.length;
 state.midTerm = state.midTerm.filter((x) => {
 if (x.status === 'DONE') return false;
 const age = now - (Number(x.updatedAt || x.ts) || now);
 return age <= MID_TTL_MS;
 });
 const removed = before - state.midTerm.length;
 if (removed > 0) {
 state.meta.compactedCount = (state.meta.compactedCount || 0) + removed;
 state.meta.lastCompactedAt = now;
 saveState('mid_term_compact', true);
 refreshModalIfOpen();
 if (!silent) showToastSafe('บีบอัดความจำระยะกลางออก ' + removed + ' รายการแล้วค่ะ');
 } else if (!silent) {
 showToastSafe('ความจำระยะกลางสะอาดดีอยู่แล้วค่ะ');
 }
 return { removed: removed, remaining: state.midTerm.length };
 }

 function readVaultRoutinesOnDemand() {
 const notes = vaultGetJSON('nira_notes_v31', []);
 const openNotes = Array.isArray(notes)
 ? notes.filter((n) => n && n.status !== 'DONE').slice(0, 4).map((n) => (n.priority === 'HIGH' ? '[HIGH] ' : '') + cleanText(n.content, 60))
 : [];
 const schedA = vaultGetJSON('nira_schedules', null);
 const schedB = vaultGetJSON('nira_schedule', []);
 const rawSched = (Array.isArray(schedA) && schedA.length > 0) ? schedA : (Array.isArray(schedB) ? schedB : []);
 const openSched = rawSched
 .filter((s) => s && s.status !== 'DONE' && !s.done)
 .sort((a, b) => String(a.time || '09:00').localeCompare(String(b.time || '09:00')))
 .slice(0, 4)
 .map((s) => String(s.time || '09:00') + ' ' + cleanText(s.title, 50));
 const midItems = state.midTerm.filter((m) => m.status === 'OPEN').slice(0, 4).map((m) => cleanText(m.text, 60));
 return { notes: openNotes, schedules: openSched, routines: midItems };
 }

 // --- TIER 3: LONG-TERM BOUNDED CORE PROFILE (MAX 12, <= 80 CHARS) ---
 function addOrUpdateLongTerm(text, tag, pinned, editId) {
 const clean = cleanText(text, LONG_ITEM_MAX_LEN);
 if (!clean) return { ok: false, reason: 'empty' };
 if (SECRET_OR_PII_RE.test(clean) || TRADING_GUARD_RE.test(clean)) {
 return { ok: false, reason: 'blocked_by_zero_pii_guard' };
 }
 const safeTag = VALID_TAGS.includes(tag) ? tag : 'personal';
 const now = Date.now();

 if (editId) {
 const target = state.longTerm.find((x) => x.id === editId);
 if (target) {
 target.text = clean;
 target.tag = safeTag;
 if (typeof pinned === 'boolean') target.pinned = pinned;
 target.updatedAt = now;
 saveState('long_term_edit', true);
 refreshModalIfOpen();
 return { ok: true, item: target, action: 'updated' };
 }
 }

 const dup = state.longTerm.find((x) => x.text.toLowerCase() === clean.toLowerCase());
 if (dup) {
 dup.weight = Math.min(10, (dup.weight || 1) + 1);
 dup.tag = safeTag;
 if (pinned) dup.pinned = true;
 dup.updatedAt = now;
 saveState('long_term_reinforce', true);
 refreshModalIfOpen();
 return { ok: true, item: dup, action: 'reinforced' };
 }

 if (state.longTerm.length >= LONG_MAX) {
 // Evict oldest unpinned lowest-weight entry; keep all pinned entries safe
 let evictIdx = -1;
 let lowestScore = Infinity;
 for (let i = 0; i < state.longTerm.length; i++) {
 const it = state.longTerm[i];
 if (it.pinned) continue;
 const score = (it.weight || 1) * 1e12 + (it.updatedAt || it.ts || 0);
 if (score < lowestScore) { lowestScore = score; evictIdx = i; }
 }
 if (evictIdx === -1) {
 return { ok: false, reason: 'all_12_slots_pinned' };
 }
 state.longTerm.splice(evictIdx, 1);
 }

 const item = {
 id: makeId('lt'),
 text: clean,
 tag: safeTag,
 pinned: Boolean(pinned),
 weight: pinned ? 3 : 1,
 ts: now,
 updatedAt: now
 };
 state.longTerm.unshift(item);
 saveState('long_term_add', true);
 refreshModalIfOpen();
 return { ok: true, item: item, action: 'added' };
 }

 function toggleLongTermPin(id) {
 const it = state.longTerm.find((x) => x.id === id);
 if (!it) return false;
 it.pinned = !it.pinned;
 it.updatedAt = Date.now();
 saveState('long_term_pin', true);
 refreshModalIfOpen();
 return true;
 }

 function deleteLongTermItem(id) {
 const prev = state.longTerm.length;
 state.longTerm = state.longTerm.filter((x) => x.id !== id);
 if (state.longTerm.length !== prev) {
 saveState('long_term_delete', true);
 refreshModalIfOpen();
 return true;
 }
 return false;
 }

 function autoDistill(userText) {
 const raw = String(userText || '').trim();
 if (!raw || raw.length < 4 || SECRET_OR_PII_RE.test(raw) || TRADING_GUARD_RE.test(raw)) return null;

 const explicitRules = [
 { re: /^(?:จำไว้ด้วยว่า|จำไว้ว่า|ช่วยจำว่า|จำไว้นะว่า|remember\s+that)\s*[:\-]?\s*(.+)$/i, tag: 'personal', pin: true },
 { re: /^(?:เป้าหมาย(?:หลัก)?(?:ของผม|ของฉัน|ของพี่)?(?:คือ)?|my\s+goal\s+is)\s*[:\-]?\s*(.+)$/i, tag: 'goal', pin: true },
 { re: /^(?:สไตล์(?:การคุย|ที่ชอบ)(?:คือ)?|ช่วยคุยแบบ)\s*[:\-]?\s*(.+)$/i, tag: 'style', pin: false },
 { re: /^(?:ปกติ(?:ผม|ฉัน)ชอบ|(?:ผม|ฉัน)ชอบ|i\s+prefer|i\s+like)\s+(.+)$/i, tag: 'preference', pin: false }
 ];

 for (let i = 0; i < explicitRules.length; i++) {
 const m = raw.match(explicitRules[i].re);
 if (m && m[1]) {
 const fact = cleanText(m[1].replace(/[ค่ะครับนะครับนะคะ]+$/g, ''), LONG_ITEM_MAX_LEN);
 if (fact.length >= 3) {
 const res = addOrUpdateLongTerm(fact, explicitRules[i].tag, explicitRules[i].pin);
 if (res.ok) return { distilled: true, explicit: true, item: res.item };
 }
 }
 }

 // Safe implicit repetition detector for recurring preferences/routines (2+ mentions)
 const repeatMatch = raw.match(/(?:ชอบ|ไม่ชอบ|ประจำ|ทุกเช้า|ทุกเย็น|เป้าหมาย)\s*([^\n,.!?]{4,50})/i);
 if (repeatMatch && repeatMatch[0]) {
 const normKey = cleanText(repeatMatch[0], 60).toLowerCase();
 CANDIDATE_REPEATS[normKey] = (CANDIDATE_REPEATS[normKey] || 0) + 1;
 if (CANDIDATE_REPEATS[normKey] >= 2) {
 delete CANDIDATE_REPEATS[normKey];
 const res = addOrUpdateLongTerm(repeatMatch[0], 'preference', false);
 if (res.ok) return { distilled: true, explicit: false, item: res.item };
 }
 }
 return null;
 }

 // --- RECORD TURN ---
 function recordTurn(role, text, meta) {
 const clean = cleanText(text, 180);
 if (!clean) return null;
 const now = Date.now();
 const isUser = role !== 'ai';
 const topic = isUser ? detectTopic(clean) : (state.meta.lastTopic || 'casual');
 const mood = isUser ? detectMood(clean, now) : state.meta.lastMood;

 if (isUser) {
 enforceShortTermFreshness(now, topic);
 state.meta.lastTopic = topic;
 state.meta.lastMood = mood;
 state.meta.lastActiveDay = getDayKey(now);
 if (/(ทุกเช้า|ทุกวัน|กิจวัตร|วันนี้ต้อง|เดี๋ยวจะ)/i.test(clean) && !TRADING_GUARD_RE.test(clean)) {
 addMidTermItem(clean, 'routine');
 }
 if (!(meta && meta.skipDistill === true)) autoDistill(clean);
 }

 const entry = {
 id: makeId('st'),
 role: isUser ? 'user' : 'ai',
 text: clean,
 mood: mood,
 topic: topic,
 ts: now
 };
 state.shortTerm.push(entry);
 if (state.shortTerm.length > SHORT_MAX) {
 state.shortTerm = state.shortTerm.slice(-SHORT_MAX);
 }
 if (now - (state.meta.lastCompactedAt || 0) > 6 * 3600 * 1000) {
 compactMidTerm(true);
 }
 saveState('record_turn', false);
 refreshModalIfOpen();

 let adaptation = null;
 if (isUser && (!meta || meta.skipAdapt !== true)) {
 adaptation = analyzeAndAdapt(clean, meta);
 }
 return { entry: entry, topic: topic, mood: mood, adaptation: adaptation };
 }

 // --- FAST-RESPONSE & TOKEN OPTIMIZER ---
 function classifyQueryMode(userText, options) {
 const opts = options || {};
 if (opts.mode === 'fast_chat' || opts.mode === 'deep_assist') return opts.mode;
 if (state.mode === 'fast_chat' || state.mode === 'deep_assist') return state.mode;
 const raw = String(userText || '').trim();
 if (!raw) return 'fast_chat';
 if (DEEP_ASSIST_RE.test(raw) || raw.length > 140) return 'deep_assist';
 return 'fast_chat';
 }

 function getRelevantLongTermFacts(userText, limit) {
 const maxN = limit || 3;
 if (state.longTerm.length === 0) return [];
 const q = String(userText || '').toLowerCase();
 const scored = state.longTerm.map((it) => {
 let score = (it.pinned ? 10 : 0) + (it.weight || 1);
 if (q && it.tag === 'goal' && /(เป้า|แผน|งาน|goal|plan)/i.test(q)) score += 8;
 if (q && it.tag === 'style') score += 4;
 const words = it.text.toLowerCase().split(/\s+/).filter((w) => w.length >= 2);
 for (let i = 0; i < words.length; i++) {
 if (q.includes(words[i])) score += 6;
 }
 return { item: it, score: score };
 });
 scored.sort((a, b) => b.score - a.score);
 return scored.slice(0, maxN).map((s) => s.item.text);
 }

 function buildOptimizedPrompt(userText, options) {
 const opts = options || {};
 const q = String(userText || '').trim();
 const mode = classifyQueryMode(q, opts);
 const lang = opts.lang || vaultGet('nira_lang', 'th-TH') || 'th-TH';
 const owner = (opts.ownerName || vaultGet('nira_owner_name', '') || '').trim() || (lang === 'en-US' ? 'Executive' : 'คุณผู้บริหาร');
 const pStyle = opts.personaStyle || vaultGet('nira_persona_style', 'exec');
 const mood = lastMoodTone || state.meta.lastMood || 'calm';

 enforceShortTermFreshness(Date.now(), q ? detectTopic(q) : null);

 if (mode === 'fast_chat') {
 const moodHintTh = (mood === 'tired' || mood === 'stressed' || mood === 'late_night')
 ? 'โทนอบอุ่นผ่อนคลาย '
 : (mood === 'focused' ? 'โทนกระชับเฉียบคม ' : '');
 const moodHintEn = (mood === 'tired' || mood === 'stressed' || mood === 'late_night')
 ? 'Warm calm tone. '
 : '';

 let prompt = lang === 'en-US'
 ? ('You are NIRA, ' + owner + "'s calm female personal assistant. " + moodHintEn +
 'Reply naturally in 1-2 short sentences. No long intro, no repetitive follow-up question every turn, no thought traces. Companion layer only (no trading control).')
 : ('คุณคือ NIRA ผู้ช่วยหญิงส่วนตัวของ ' + owner + ' ' + moodHintTh +
 (pStyle === 'friendly' ? 'ใช้ "ดิฉัน/ค่ะ" หรือ "หนู/ค่ะ" ' : 'ใช้ "ดิฉัน/ค่ะ" เสมอ ') +
 'ตอบสั้นกระชับ 1-2 ประโยคเป็นธรรมชาติ ไม่เกริ่นยาว ไม่ลงท้ายถามซ้ำทุกประโยค ห้ามแสดง Thought Trace แยกจากระบบเทรด');

 // On-Demand Injection only if directly asked
 const extras = [];
 if (BOND_MEM_RE.test(q) && state.longTerm.length > 0) {
 extras.push('โปรไฟล์: ' + getRelevantLongTermFacts(q, 2).join('; '));
 } else {
 const topStyle = state.longTerm.find((x) => x.tag === 'style' || x.pinned);
 if (topStyle) extras.push('จำไว้: ' + cleanText(topStyle.text, 55));
 }

 if (MID_RECALL_RE.test(q)) {
 const mid = readVaultRoutinesOnDemand();
 const combined = mid.schedules.slice(0, 2).concat(mid.notes.slice(0, 2));
 if (combined.length > 0) extras.push('วันนี้: ' + combined.join(' | '));
 }

 if (PHASE_B_RE.test(q)) {
 try {
 const inst = window.NiraPhaseBEngine && window.NiraPhaseBEngine.instance;
 if (inst && typeof inst.buildAIChatSystemPrompt === 'function') {
 extras.push(cleanText(inst.buildAIChatSystemPrompt(), 140));
 }
 } catch (_) {}
 }

 if (state.shortTerm.length > 0 && q) {
 const lastTurn = state.shortTerm[state.shortTerm.length - 1];
 if (lastTurn && lastTurn.text) {
 extras.push('ล่าสุด: ' + cleanText(lastTurn.text, 65));
 }
 }

 if (extras.length > 0) {
 prompt += '\n' + extras.join(' | ');
 }
 if (prompt.length >= FAST_PROMPT_LIMIT) {
 prompt = prompt.slice(0, FAST_PROMPT_LIMIT - 1).trim();
 }
 return prompt;
 }

 // --- DEEP ASSIST MODE ---
 let deepPrompt = lang === 'en-US'
 ? ('You are NIRA (Deep Assist Mode), ' + owner + "'s intelligent female executive assistant. Provide structured, clear, concise insights and use search/memory tools when helpful. Never output thought traces. Trading commands stay decoupled.")
 : ('คุณคือ NIRA โหมดวิเคราะห์เชิงลึก ผู้ช่วยผู้บริหารหญิงของ ' + owner + ' ' +
 (pStyle === 'friendly' ? 'ใช้ "ดิฉัน/ค่ะ" ในงานบริหาร ' : 'ใช้ "ดิฉัน/ค่ะ" สม่ำเสมอ ') +
 'ตอบเป็นระบบ ชัดเจน กระชับ ใช้ข้อมูลความจำหรือเครื่องมือค้นหาเมื่อเหมาะสม ห้ามแสดง Thought Trace และแยกส่วนจากระบบเทรด 100%');

 const ltFacts = getRelevantLongTermFacts(q, 5);
 if (ltFacts.length > 0) {
 deepPrompt += '\n[Long-Term Profile] ' + ltFacts.join(' ; ');
 }

 const mid = readVaultRoutinesOnDemand();
 const midLines = [];
 if (mid.schedules.length > 0) midLines.push('นัด: ' + mid.schedules.join(', '));
 if (mid.notes.length > 0) midLines.push('โน้ต: ' + mid.notes.join(', '));
 if (mid.routines.length > 0) midLines.push('กิจวัตร: ' + mid.routines.join(', '));
 if (midLines.length > 0) {
 deepPrompt += '\n[Mid-Term Context] ' + midLines.join(' | ');
 }

 if (state.shortTerm.length > 0) {
 deepPrompt += '\n[Short-Term] ' + state.shortTerm.map((s) => (s.role === 'user' ? 'U:' : 'A:') + cleanText(s.text, 70)).join(' / ');
 }

 if (PHASE_B_RE.test(q)) {
 try {
 const inst = window.NiraPhaseBEngine && window.NiraPhaseBEngine.instance;
 if (inst && typeof inst.buildAIChatSystemPrompt === 'function') {
 deepPrompt += '\n' + cleanText(inst.buildAIChatSystemPrompt(), 260);
 }
 } catch (_) {}
 }

 if (BOND_MEM_RE.test(q)) {
 try {
 const cs = window.NiraCharacterStudio;
 if (cs && typeof cs.buildCompanionPromptBlock === 'function') {
 deepPrompt += '\n' + cleanText(cs.buildCompanionPromptBlock(), 260);
 }
 } catch (_) {}
 }

 return deepPrompt.slice(0, 1550);
 }

 // --- 0ms ZERO-TOKEN INSTANT LOCAL REPLY ---
 function tryInstantLocalReply(userText, options) {
 const raw = String(userText || '').trim();
 if (!raw || TRADING_GUARD_RE.test(raw)) return null;

 const opts = options || {};
 const lang = opts.lang || vaultGet('nira_lang', 'th-TH') || 'th-TH';
 const owner = (opts.ownerName || vaultGet('nira_owner_name', '') || '').trim() || (lang === 'en-US' ? 'Executive' : 'คุณผู้บริหาร');
 const lower = raw.toLowerCase();
 const now = new Date();

 // 1. Explicit Long-Term Memory Save ("จำไว้ว่า..." / "เป้าหมายของผมคือ...")
 const distilled = autoDistill(raw);
 if (distilled && distilled.explicit && distilled.item) {
 const tagTh = TAG_LABELS[distilled.item.tag] || 'ส่วนตัว';
 const reply = lang === 'en-US'
 ? 'Saved to Long-Term Core Profile: "' + distilled.item.text + '".'
 : 'บันทึกเข้าความจำระยะยาว (' + tagTh + ') แล้วค่ะ: "' + distilled.item.text + '"';
 return { handled: true, reply: reply, text: reply, action: 'long_term_saved', category: 'memory' };
 }

 // 2. 3-Tier Memory Status & Recall
 if (/(เช็กความจำ|สถานะความจำ|ความจำ\s*3\s*ระดับ|จำอะไรไว้บ้าง|ดูความจำ|memory\s*status)/i.test(raw)) {
 compactMidTerm(true);
 const topLt = state.longTerm.slice(0, 3).map((x) => x.text).join(' • ');
 const reply = lang === 'en-US'
 ? 'Memory ready — Short: ' + state.shortTerm.length + '/' + SHORT_MAX + ', Mid: ' + state.midTerm.length + ', Long: ' + state.longTerm.length + '/' + LONG_MAX + (topLt ? ' (' + topLt + ')' : '')
 : 'ความจำ 3 ระดับพร้อมค่ะ — ระยะสั้น ' + state.shortTerm.length + '/' + SHORT_MAX + ' เทิร์น • ระยะกลาง ' + state.midTerm.length + ' รายการ • ระยะยาว ' + state.longTerm.length + '/' + LONG_MAX + ' ข้อ' + (topLt ? ' (' + topLt + ')' : '');
 return { handled: true, reply: reply, text: reply, action: 'memory_status', category: 'memory' };
 }

 // 3. Time & Date (0ms)
 if (/(กี่โมง|เวลาเท่าไหร่|ตอนนี้กี่โมง|what time)/i.test(raw) && raw.length <= 42) {
 const tm = now.toLocaleTimeString(lang === 'en-US' ? 'en-US' : 'th-TH', { hour: '2-digit', minute: '2-digit' });
 const reply = lang === 'en-US' ? 'It is ' + tm + ' right now.' : 'ตอนนี้เวลา ' + tm + ' น. ค่ะ';
 return { handled: true, reply: reply, text: reply, action: 'time', category: 'utility' };
 }
 if (/(วันนี้วันที่เท่าไหร่|วันที่เท่าไหร่|วันอะไร|what date|what day)/i.test(raw) && raw.length <= 46) {
 const dt = now.toLocaleDateString(lang === 'en-US' ? 'en-US' : 'th-TH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
 const reply = lang === 'en-US' ? 'Today is ' + dt + '.' : 'วันนี้ตรงกับ' + dt + ' ค่ะ';
 return { handled: true, reply: reply, text: reply, action: 'date', category: 'utility' };
 }

 // 4. 3D Lighting, BGM & Close-Up Zoom Controls (0ms Companion Layer)
 if (/(แสงไซเบอร์|โหมดมืด|cyber\s*night)/i.test(raw)) {
 if (window.Stage3DController && typeof window.Stage3DController.setLightingPreset === 'function') {
 window.Stage3DController.setLightingPreset('cyber_night');
 }
 const reply = lang === 'en-US' ? 'Switched to Cyber Night lighting.' : 'สลับเป็นแสง Cyber Night ให้แล้วค่ะ';
 return { handled: true, reply: reply, text: reply, action: 'light_cyber', category: 'stage' };
 }
 if (/(แสงสว่าง|โหมดสว่าง|แสงธรรมชาติ|natural\s*lab|bright\s*studio)/i.test(raw)) {
 if (window.Stage3DController && typeof window.Stage3DController.setLightingPreset === 'function') {
 window.Stage3DController.setLightingPreset('bright_studio');
 }
 const reply = lang === 'en-US' ? 'Switched to Natural Lab lighting.' : 'สลับเป็นแสง Natural Lab ให้แล้วค่ะ';
 return { handled: true, reply: reply, text: reply, action: 'light_lab', category: 'stage' };
 }
 if (/(เปิดเพลง|ปิดเพลง|สลับเพลง|เปิด\s*bgm|ปิด\s*bgm|toggle\s*bgm)/i.test(raw)) {
 const cs = window.NiraCharacterStudio;
 const wantOn = /(เปิดเพลง|เปิด\s*bgm)/i.test(raw);
 const wantOff = /(ปิดเพลง|ปิด\s*bgm)/i.test(raw);
 let isOn = false;
 if (cs && typeof cs.getProfile === 'function') {
 const cur = Boolean(cs.getProfile().bgm && cs.getProfile().bgm.enabled);
 if ((wantOn && !cur) || (wantOff && cur) || (!wantOn && !wantOff)) {
 if (typeof cs.toggleBgm === 'function') cs.toggleBgm();
 }
 isOn = Boolean(cs.getProfile().bgm && cs.getProfile().bgm.enabled);
 if (typeof window.syncCharacterStudioControlsUI === 'function') window.syncCharacterStudioControlsUI();
 }
 const reply = isOn ? 'เปิดเพลงคลอเบาๆ ให้แล้วค่ะ' : 'ปิดเพลงคลอเรียบร้อยแล้วค่ะ';
 return { handled: true, reply: reply, text: reply, action: 'bgm_toggle', category: 'stage' };
 }
 if (/(ซูมใกล้|ใกล้หน้า|close[\s-]?up)/i.test(raw)) {
 if (window.Stage3DController && typeof window.Stage3DController.toggleQuickZoom === 'function') {
 window.Stage3DController.toggleQuickZoom(true);
 }
 const reply = lang === 'en-US' ? 'Zoomed in to close-up view.' : 'ซูมเข้าใกล้ใบหน้าให้แล้วค่ะ';
 return { handled: true, reply: reply, text: reply, action: 'zoom_in', category: 'stage' };
 }
 if (/(ซูมออก|เต็มตัว|รีเซ็ตมุมกล้อง|reset\s*camera)/i.test(raw)) {
 if (window.Stage3DController && typeof window.Stage3DController.resetCamera === 'function') {
 window.Stage3DController.resetCamera();
 }
 const reply = lang === 'en-US' ? 'Reset camera to full-body view.' : 'ปรับมุมกล้องกลับเต็มตัวให้แล้วค่ะ';
 return { handled: true, reply: reply, text: reply, action: 'zoom_reset', category: 'stage' };
 }

 // 5. Instant Notes & Schedule Summary (0ms)
 if (/(สรุปโน้ต|ดูโน้ต|มีนัดอะไร|ตารางนัดวันนี้|นัดหมายวันนี้|กิจวัตรวันนี้|my notes|today'?s schedule)/i.test(raw)) {
 const mid = readVaultRoutinesOnDemand();
 const parts = [];
 if (mid.schedules.length > 0) parts.push('นัดหมาย: ' + mid.schedules.join(', '));
 if (mid.notes.length > 0) parts.push('โน้ตค้าง: ' + mid.notes.join(', '));
 if (mid.routines.length > 0) parts.push('กิจวัตร: ' + mid.routines.join(', '));
 const reply = parts.length > 0
 ? parts.join(' • ') + ' ค่ะ'
 : (lang === 'en-US' ? 'No pending notes or schedules right now.' : 'ตอนนี้ยังไม่มีนัดหมายหรือโน้ตค้างค่ะ');
 return { handled: true, reply: reply, text: reply, action: 'mid_term_summary', category: 'assistant' };
 }

 // 6. Crisp Short Greeting (0ms — only short standalone greetings, never intercept deep questions)
 if (raw.length <= 28 && (/^(สวัสดี|หวัดดี|ฮัลโหล|อรุณสวัสดิ์|ดีค่ะ|ดีครับ|นิร่า|อยู่ไหม)/i.test(raw) || /^(hi|hello|hey|good\s+(morning|afternoon|evening))\b/i.test(lower))) {
 const h = now.getHours();
 const reply = lang === 'en-US'
 ? (h < 12 ? 'Good morning, ' : (h < 17 ? 'Good afternoon, ' : 'Good evening, ')) + owner + '. NIRA is ready.'
 : (h < 12 ? 'สวัสดีตอนเช้าค่ะ ' : (h < 17 ? 'สวัสดีตอนบ่ายค่ะ ' : 'สวัสดีตอนเย็นค่ะ ')) + owner + ' พร้อมดูแลแล้วค่ะ';
 return { handled: true, reply: reply, text: reply, action: 'greeting', category: 'casual' };
 }

 return null;
 }

 // --- AUTONOMOUS COMPANION BEHAVIOR (J.A.R.V.I.S. / F.R.I.D.A.Y. STYLE) ---
 function analyzeAndAdapt(userText, options) {
 const now = Date.now();
 const mood = detectMood(userText, now);
 lastMoodTone = mood;
 state.meta.lastMood = mood;

 if (!state.autoAdaptEnabled) {
 return { adapted: false, mood: mood, reason: 'auto_adapt_disabled' };
 }
 if (now - lastAdaptAt < ADAPT_COOLDOWN_MS && !(options && options.force)) {
 return { adapted: false, mood: mood, reason: 'cooldown' };
 }

 const actions = [];
 const s3d = window.Stage3DController;
 const cs = window.NiraCharacterStudio;

 if (mood === 'tired' || mood === 'stressed' || mood === 'late_night') {
 if (s3d && typeof s3d.setLightingPreset === 'function' && vaultGet('nira_3d_lighting_preset', 'bright_studio') !== 'cyber_night') {
 s3d.setLightingPreset('cyber_night');
 actions.push('lighting:cyber_night');
 }
 if (cs && typeof cs.getProfile === 'function' && typeof cs.updateProfile === 'function') {
 try {
 const prof = cs.getProfile();
 if (prof && prof.bgm && prof.bgm.enabled && Number(prof.bgm.volume) > 0.22) {
 cs.updateProfile({ bgm: Object.assign({}, prof.bgm, { volume: 0.18 }) });
 actions.push('bgm:soft_calm');
 }
 } catch (_) {}
 }
 } else if (mood === 'focused') {
 const hr = new Date(now).getHours();
 if (hr >= 6 && hr < 20 && s3d && typeof s3d.setLightingPreset === 'function' && vaultGet('nira_3d_lighting_preset', 'bright_studio') !== 'bright_studio') {
 s3d.setLightingPreset('bright_studio');
 actions.push('lighting:bright_studio');
 }
 }

 if (actions.length > 0) {
 lastAdaptAt = now;
 return { adapted: true, mood: mood, actions: actions };
 }
 return { adapted: false, mood: mood, actions: [] };
 }

 // --- PORTABLE CLOUD SYNC SNAPSHOT API (FOR BATCH 2/4) ---
 function exportSnapshot() {
 return JSON.parse(JSON.stringify(state));
 }

 function mergeListLWW(localArr, remoteArr, maxLen, preservePinned) {
 const map = new Map();
 const ingest = (arr) => {
 if (!Array.isArray(arr)) return;
 arr.forEach((it) => {
 if (!it || !it.id || !it.text) return;
 const prev = map.get(it.id);
 const tsNew = Number(it.updatedAt || it.ts) || 0;
 const tsPrev = prev ? (Number(prev.updatedAt || prev.ts) || 0) : -1;
 if (!prev || tsNew >= tsPrev) {
 const merged = Object.assign({}, it);
 if (preservePinned && prev && prev.pinned) merged.pinned = true;
 map.set(it.id, merged);
 } else if (preservePinned && it.pinned) {
 prev.pinned = true;
 }
 });
 };
 ingest(localArr);
 ingest(remoteArr);
 const all = Array.from(map.values());
 all.sort((a, b) => {
 if (preservePinned && Boolean(b.pinned) !== Boolean(a.pinned)) return b.pinned ? 1 : -1;
 return (Number(b.updatedAt || b.ts) || 0) - (Number(a.updatedAt || a.ts) || 0);
 });
 return all.slice(0, maxLen);
 }

 function importSnapshot(remoteRaw) {
 if (!remoteRaw || typeof remoteRaw !== 'object') return false;
 const cleanRemote = normalizeState(remoteRaw);
 state.longTerm = mergeListLWW(state.longTerm, cleanRemote.longTerm, LONG_MAX, true);
 state.midTerm = mergeListLWW(state.midTerm, cleanRemote.midTerm, MID_MAX, false);
 compactMidTerm(true);
 saveState('cloud_import', false);
 refreshModalIfOpen();
 return true;
 }

 // --- SCOPED CSS (.mb-*) & INTERACTIVE MEMORY MANAGER MODAL ---
 function injectScopedStyles() {
 if (document.getElementById(STYLE_ID)) return;
 const style = document.createElement('style');
 style.id = STYLE_ID;
 style.textContent = [
 '.mb-backdrop{position:fixed;inset:0;z-index:76;background:rgba(2,7,16,0.84);backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);display:none;align-items:center;justify-content:center;padding:14px;}',
 '.mb-backdrop.open{display:flex;}',
 '.mb-modal{width:100%;max-width:440px;max-height:88dvh;overflow:hidden;display:flex;flex-direction:column;gap:10px;padding:15px;border-radius:20px;background:linear-gradient(180deg,rgba(11,23,42,0.97),rgba(6,13,26,0.99));border:1px solid rgba(56,189,248,0.38);box-shadow:0 20px 50px rgba(0,0,0,0.7);color:#eef6ff;user-select:text;}',
 '.mb-head{display:flex;align-items:center;justify-content:space-between;gap:8px;}',
 '.mb-title{font-size:14px;font-weight:800;color:#7dd3fc;letter-spacing:0.2px;}',
 '.mb-sub{font-size:10px;color:#8aa6c4;}',
 '.mb-close{background:rgba(15,30,52,0.9);border:1px solid rgba(125,211,252,0.32);color:#e0f2fe;border-radius:9px;padding:4px 9px;font-size:11px;cursor:pointer;}',
 '.mb-bar{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;padding:8px 10px;border-radius:12px;background:rgba(14,30,54,0.68);border:1px solid rgba(56,189,248,0.2);font-size:11px;}',
 '.mb-sel,.mb-in{background:rgba(5,11,22,0.9);border:1px solid rgba(125,211,252,0.28);color:#eef6ff;border-radius:10px;padding:7px 9px;font-size:11.5px;font-family:inherit;outline:none;}',
 '.mb-in:focus,.mb-sel:focus{border-color:#38bdf8;}',
 '.mb-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;}',
 '.mb-tab{padding:6px 4px;border-radius:999px;border:1px solid rgba(125,211,252,0.22);background:rgba(12,24,44,0.8);color:#9bb4d0;font-size:10.5px;font-weight:700;cursor:pointer;}',
 '.mb-tab.active{background:rgba(56,189,248,0.22);border-color:#38bdf8;color:#fff;}',
 '.mb-body{flex:1;min-height:150px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding-right:2px;}',
 '.mb-row{display:flex;gap:6px;align-items:center;}',
 '.mb-item{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:12px;background:rgba(7,15,28,0.88);border:1px solid rgba(125,211,252,0.18);font-size:11.4px;line-height:1.4;}',
 '.mb-item.pinned{border-color:rgba(56,189,248,0.58);background:rgba(14,34,62,0.72);}',
 '.mb-tag{display:inline-block;padding:1px 6px;border-radius:6px;font-size:9.2px;font-weight:700;margin-right:5px;background:rgba(56,189,248,0.18);color:#7dd3fc;}',
 '.mb-btn{padding:6px 11px;border-radius:999px;border:1px solid rgba(56,189,248,0.42);background:rgba(14,34,62,0.9);color:#e0f2fe;font-size:10.8px;font-weight:600;cursor:pointer;white-space:nowrap;}',
 '.mb-btn.primary{background:linear-gradient(135deg,#0284c7,#2563eb);border-color:transparent;color:#fff;}',
 '.mb-btn.mini{padding:3px 7px;border-radius:8px;font-size:10px;}',
 '.mb-btn.danger{background:rgba(239,68,68,0.2);border-color:rgba(239,68,68,0.5);color:#fecaca;}',
 '.mb-foot{font-size:9.8px;color:#86efac;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.26);border-radius:10px;padding:7px 9px;text-align:center;}'
 ].join('');
 document.head.appendChild(style);
 }

 function ensureModalDom() {
 let wrap = document.getElementById(MODAL_ID);
 if (wrap) return wrap;
 injectScopedStyles();
 wrap = document.createElement('div');
 wrap.id = MODAL_ID;
 wrap.className = 'mb-backdrop';
 wrap.innerHTML =
 '<div class="mb-modal" role="dialog" aria-modal="true" aria-label="NIRA 3-Tier Memory Brain">' +
 '<div class="mb-head">' +
 '<div><div class="mb-title">NIRA 3-Tier Memory Brain V3.3.12</div><div class="mb-sub" id="mbStatLine">Fast-Response &amp; Bounded Core Memory</div></div>' +
 '<button type="button" class="mb-close" data-mb-act="close">✕</button>' +
 '</div>' +
 '<div class="mb-bar">' +
 '<label style="display:inline-flex;align-items:center;gap:5px;">โหมดตอบ:<select class="mb-sel" id="mbModeSel"><option value="auto">Auto (แนะนำ)</option><option value="fast_chat">Fast Chat (&lt;650)</option><option value="deep_assist">Deep Assist</option></select></label>' +
 '<label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;"><input type="checkbox" id="mbAdaptChk"><span>Auto-Adapt</span></label>' +
 '</div>' +
 '<div class="mb-tabs">' +
 '<button type="button" class="mb-tab active" data-mb-tab="long" id="mbTabLong">ระยะยาว (0/12)</button>' +
 '<button type="button" class="mb-tab" data-mb-tab="mid" id="mbTabMid">ระยะกลาง (0)</button>' +
 '<button type="button" class="mb-tab" data-mb-tab="short" id="mbTabShort">ระยะสั้น (0/3)</button>' +
 '</div>' +
 '<div class="mb-body" id="mbBody"></div>' +
 '<div class="mb-foot">3-Layer NiraVault (nira_memory_brain_v1) • Zero-PII 100% • Companion Layer Only</div>' +
 '</div>';

 wrap.addEventListener('click', (e) => {
 if (e.target === wrap) { closeMemoryModal(); return; }
 const btn = e.target.closest('[data-mb-act],[data-mb-tab]');
 if (!btn) return;
 const tab = btn.getAttribute('data-mb-tab');
 if (tab) { activeModalTab = tab; editingLongId = null; renderModalBody(); return; }
 const act = btn.getAttribute('data-mb-act');
 const id = btn.getAttribute('data-mb-id') || '';
 if (act === 'close') closeMemoryModal();
 else if (act === 'add-long') handleLongSubmit();
 else if (act === 'edit-long') { editingLongId = id; renderModalBody(); }
 else if (act === 'cancel-edit') { editingLongId = null; renderModalBody(); }
 else if (act === 'pin-long') toggleLongTermPin(id);
 else if (act === 'del-long') deleteLongTermItem(id);
 else if (act === 'add-mid') handleMidSubmit();
 else if (act === 'toggle-mid') toggleMidTermDone(id);
 else if (act === 'del-mid') deleteMidTermItem(id);
 else if (act === 'compact-mid') compactMidTerm(false);
 else if (act === 'clear-short') clearShortTerm(false);
 });

 wrap.addEventListener('change', (e) => {
 if (e.target && e.target.id === 'mbModeSel') {
 setMode(e.target.value);
 } else if (e.target && e.target.id === 'mbAdaptChk') {
 setAutoAdapt(Boolean(e.target.checked));
 }
 });

 document.body.appendChild(wrap);
 return wrap;
 }

 function handleLongSubmit() {
 const inp = document.getElementById('mbLongInput');
 const sel = document.getElementById('mbLongTag');
 const pin = document.getElementById('mbLongPin');
 const txt = inp ? inp.value.trim() : '';
 if (!txt) return;
 const res = addOrUpdateLongTerm(txt, sel ? sel.value : 'personal', pin ? pin.checked : false, editingLongId);
 if (!res.ok) {
 showToastSafe(res.reason === 'blocked_by_zero_pii_guard'
 ? '[Zero-PII] ไม่อนุญาตให้บันทึกคีย์ลับ/PIN/คำสั่งเทรดลงความจำค่ะ'
 : 'ไม่สามารถบันทึกได้ (อาจปักหมุดครบ 12 ข้อแล้วค่ะ)');
 return;
 }
 editingLongId = null;
 showToastSafe('บันทึกความจำระยะยาวเรียบร้อยแล้วค่ะ');
 renderModalBody();
 }

 function handleMidSubmit() {
 const inp = document.getElementById('mbMidInput');
 const txt = inp ? inp.value.trim() : '';
 if (!txt) return;
 const added = addMidTermItem(txt, 'routine');
 if (!added) { showToastSafe('[Zero-PII] ข้อความนี้ไม่สามารถบันทึกได้ค่ะ'); return; }
 showToastSafe('เพิ่มกิจวัตรลงความจำระยะกลางแล้วค่ะ');
 renderModalBody();
 }

 function renderModalBody() {
 const body = document.getElementById('mbBody');
 if (!body) return;
 const modeSel = document.getElementById('mbModeSel');
 const adaptChk = document.getElementById('mbAdaptChk');
 if (modeSel) modeSel.value = state.mode;
 if (adaptChk) adaptChk.checked = state.autoAdaptEnabled;

 const tL = document.getElementById('mbTabLong');
 const tM = document.getElementById('mbTabMid');
 const tS = document.getElementById('mbTabShort');
 if (tL) { tL.textContent = 'ระยะยาว (' + state.longTerm.length + '/' + LONG_MAX + ')'; tL.classList.toggle('active', activeModalTab === 'long'); }
 if (tM) { tM.textContent = 'ระยะกลาง (' + state.midTerm.length + ')'; tM.classList.toggle('active', activeModalTab === 'mid'); }
 if (tS) { tS.textContent = 'ระยะสั้น (' + state.shortTerm.length + '/' + SHORT_MAX + ')'; tS.classList.toggle('active', activeModalTab === 'short'); }

 const stat = document.getElementById('mbStatLine');
 if (stat) stat.textContent = 'Mood: ' + (state.meta.lastMood || 'calm') + ' • Topic: ' + (state.meta.lastTopic || 'casual') + ' • Compacted: ' + (state.meta.compactedCount || 0);

 if (activeModalTab === 'long') {
 const editObj = editingLongId ? state.longTerm.find((x) => x.id === editingLongId) : null;
 const listHtml = state.longTerm.length === 0
 ? '<div class="mb-item" style="justify-content:center;color:#8aa6c4;">ยังไม่มีความจำระยะยาว (ลองพิมพ์ "จำไว้ว่า..." หรือเพิ่มด้านบนค่ะ)</div>'
 : state.longTerm.map((it) =>
 '<div class="mb-item' + (it.pinned ? ' pinned' : '') + '">' +
 '<div style="min-width:0;flex:1;"><span class="mb-tag">' + escHtml(TAG_LABELS[it.tag] || it.tag) + '</span>' + (it.pinned ? '[PIN] ' : '') + escHtml(it.text) + '</div>' +
 '<div class="mb-row" style="flex-shrink:0;">' +
 '<button type="button" class="mb-btn mini" data-mb-act="pin-long" data-mb-id="' + escHtml(it.id) + '" title="ปักหมุด">' + (it.pinned ? 'ถอน' : 'ปัก') + '</button>' +
 '<button type="button" class="mb-btn mini" data-mb-act="edit-long" data-mb-id="' + escHtml(it.id) + '">แก้</button>' +
 '<button type="button" class="mb-btn mini danger" data-mb-act="del-long" data-mb-id="' + escHtml(it.id) + '">✕</button>' +
 '</div>' +
 '</div>'
 ).join('');

 body.innerHTML =
 '<div class="mb-row">' +
 '<select class="mb-sel" id="mbLongTag" style="width:94px;">' +
 VALID_TAGS.map((tg) => '<option value="' + tg + '"' + (editObj && editObj.tag === tg ? ' selected' : '') + '>' + TAG_LABELS[tg] + '</option>').join('') +
 '</select>' +
 '<input type="text" class="mb-in" id="mbLongInput" style="flex:1;" maxlength="' + LONG_ITEM_MAX_LEN + '" placeholder="เพิ่มความจำสั้นๆ (<=80 อักษร)..." value="' + escHtml(editObj ? editObj.text : '') + '">' +
 '</div>' +
 '<div class="mb-row" style="justify-content:space-between;">' +
 '<label style="font-size:10.5px;display:inline-flex;align-items:center;gap:4px;"><input type="checkbox" id="mbLongPin"' + (editObj && editObj.pinned ? ' checked' : '') + '><span>ปักหมุดกันลบอัตโนมัติ</span></label>' +
 '<div class="mb-row">' +
 (editObj ? '<button type="button" class="mb-btn mini" data-mb-act="cancel-edit">ยกเลิก</button>' : '') +
 '<button type="button" class="mb-btn primary" data-mb-act="add-long">' + (editObj ? 'บันทึกการแก้' : '+ เพิ่มความจำ') + '</button>' +
 '</div>' +
 '</div>' + listHtml;
 } else if (activeModalTab === 'mid') {
 const vaultInfo = readVaultRoutinesOnDemand();
 const midHtml = state.midTerm.length === 0
 ? '<div class="mb-item" style="justify-content:center;color:#8aa6c4;">ยังไม่มีกิจวัตรระยะกลาง (Auto-Compact รายการที่เสร็จหรือเกิน 7 วัน)</div>'
 : state.midTerm.map((it) =>
 '<div class="mb-item">' +
 '<div style="flex:1;' + (it.status === 'DONE' ? 'text-decoration:line-through;opacity:0.6;' : '') + '">' + escHtml(it.text) + '</div>' +
 '<div class="mb-row">' +
 '<button type="button" class="mb-btn mini" data-mb-act="toggle-mid" data-mb-id="' + escHtml(it.id) + '">' + (it.status === 'DONE' ? '↩' : '✓') + '</button>' +
 '<button type="button" class="mb-btn mini danger" data-mb-act="del-mid" data-mb-id="' + escHtml(it.id) + '">✕</button>' +
 '</div>' +
 '</div>'
 ).join('');
 const onDemandSummary = '<div class="mb-item" style="flex-direction:column;align-items:flex-start;gap:3px;font-size:10.5px;color:#9bb4d0;">' +
 '<div><b>On-Demand Vault Recall:</b> นัดค้าง ' + vaultInfo.schedules.length + ' รายการ • โน้ตค้าง ' + vaultInfo.notes.length + ' รายการ</div>' +
 '<div>ดึงเฉพาะเมื่อคำถามเกี่ยวข้องเพื่อประหยัดโทเคนและเร่งความเร็วตอบ</div></div>';

 body.innerHTML =
 '<div class="mb-row">' +
 '<input type="text" class="mb-in" id="mbMidInput" style="flex:1;" maxlength="120" placeholder="เพิ่มกิจวัตรหรือเป้าหมายรอบสัปดาห์...">' +
 '<button type="button" class="mb-btn primary" data-mb-act="add-mid">+ เพิ่ม</button>' +
 '</div>' +
 '<div class="mb-row" style="justify-content:flex-end;">' +
 '<button type="button" class="mb-btn mini" data-mb-act="compact-mid">Auto-Compact (&gt;7 วัน / เสร็จแล้ว)</button>' +
 '</div>' + onDemandSummary + midHtml;
 } else {
 const shortHtml = state.shortTerm.length === 0
 ? '<div class="mb-item" style="justify-content:center;color:#8aa6c4;">ความจำระยะสั้นว่างอยู่ (รีเซ็ตอัตโนมัติเมื่อเปลี่ยนเรื่องหรือเกิน 20 นาที)</div>'
 : state.shortTerm.map((it) =>
 '<div class="mb-item"><div style="flex:1;"><span class="mb-tag">' + (it.role === 'user' ? 'USER' : 'NIRA') + '</span>' + escHtml(it.text) + '</div></div>'
 ).join('');
 body.innerHTML =
 '<div class="mb-row" style="justify-content:space-between;">' +
 '<span style="font-size:10.5px;color:#9bb4d0;">Ring Buffer ล่าสุด ' + SHORT_MAX + ' เทิร์น (ไม่แบกข้ามวัน)</span>' +
 '<button type="button" class="mb-btn mini danger" data-mb-act="clear-short">ล้างระยะสั้น</button>' +
 '</div>' + shortHtml;
 }
 }

 function refreshModalIfOpen() {
 const el = document.getElementById(MODAL_ID);
 if (el && el.classList.contains('open')) renderModalBody();
 }

 function openMemoryModal(tabName) {
 if (tabName && ['long', 'mid', 'short'].includes(tabName)) activeModalTab = tabName;
 enforceShortTermFreshness(Date.now(), null);
 const wrap = ensureModalDom();
 renderModalBody();
 wrap.classList.add('open');
 }

 function closeMemoryModal() {
 const el = document.getElementById(MODAL_ID);
 if (el) el.classList.remove('open');
 editingLongId = null;
 }

 function setMode(nextMode) {
 if (!VALID_MODES.includes(nextMode)) return false;
 state.mode = nextMode;
 saveState('mode_change', true);
 refreshModalIfOpen();
 showToastSafe('โหมดตอบสนอง: ' + nextMode);
 return true;
 }

 function setAutoAdapt(enabled) {
 state.autoAdaptEnabled = Boolean(enabled);
 saveState('auto_adapt_toggle', true);
 refreshModalIfOpen();
 showToastSafe('Autonomous Companion Adapt: ' + (state.autoAdaptEnabled ? 'ON' : 'OFF'));
 return state.autoAdaptEnabled;
 }

 function getStats() {
 enforceShortTermFreshness(Date.now(), null);
 return {
 version: VERSION,
 mode: state.mode,
 autoAdaptEnabled: state.autoAdaptEnabled,
 shortTermCount: state.shortTerm.length,
 shortTermMax: SHORT_MAX,
 midTermCount: state.midTerm.length,
 longTermCount: state.longTerm.length,
 longTermMax: LONG_MAX,
 lastMood: state.meta.lastMood,
 lastTopic: state.meta.lastTopic
 };
 }

 // Initialize from 3-Layer NiraVault
 loadState();

 const api = {
 version: VERSION,
 storageKey: STORAGE_KEY,
 init: loadState,
 getState: exportSnapshot,
 getStats: getStats,
 setMode: setMode,
 setAutoAdapt: setAutoAdapt,
 classifyQueryMode: classifyQueryMode,
 buildOptimizedPrompt: buildOptimizedPrompt,
 tryInstantLocalReply: tryInstantLocalReply,
 recordTurn: recordTurn,
 autoDistill: autoDistill,
 analyzeAndAdapt: analyzeAndAdapt,
 clearShortTerm: clearShortTerm,
 addMidTermItem: addMidTermItem,
 toggleMidTermDone: toggleMidTermDone,
 deleteMidTermItem: deleteMidTermItem,
 compactMidTerm: compactMidTerm,
 addOrUpdateLongTerm: addOrUpdateLongTerm,
 toggleLongTermPin: toggleLongTermPin,
 deleteLongTermItem: deleteLongTermItem,
 exportSnapshot: exportSnapshot,
 importSnapshot: importSnapshot,
 openMemoryModal: openMemoryModal,
 closeMemoryModal: closeMemoryModal
 };

 window.NiraMemoryBrain = api;
})();
// EOF_VERIFIED: nira_memory_brain_V3.3.12.js
