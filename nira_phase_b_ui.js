/* ============================================================================
 * NIRA — Personal Executive AI Avatar V3.3.4 (Phase B Interactive UI — QA Remediation)
 * Delivery File : nira_phase_b_ui_V3.3.4.js (Runtime: nira_phase_b_ui.js)
 * Directive : NIRA-SPEC-2026-V33-3-PHASE-B-ENGINE-01 (QA Remediation V3.3.3 -> V3.3.4)
 * Architecture : Vanilla ES6+ IIFE | Scoped CSS (.pb-*) | 100% Inline SVG
 * Performance : 60fps | O(1) Engine Lookup | Timer Paused on document.hidden
 * Safety : Playful Layer Only | Zero-PII | Strict Privilege Wall
 * ============================================================================ */
(function (global) {
 'use strict';

 const VERSION = '3.3.4';
 const STYLE_ID = 'nira-phase-b-styles';
 const MODAL_ID = 'pbDetailModal';
 const CAT_LABELS = Object.freeze({ core: 'แกนพลังงาน', head: 'ส่วนหัว', memory: 'ความทรงจำ', limb: 'แขน-ขา', sensor: 'เซนเซอร์', apex: 'เอเพ็กซ์' });
 const STAT_LABELS = Object.freeze({ battery: 'แบตเตอรี่', radar: 'เรดาร์', speed: 'ความเร็ว', cargo: 'ช่องเก็บของ' });

 const uiState = {
 selectedZone: 'ZONE-NEAR',
 invMode: 'parts', // 'parts' | 'junk'
 catFilter: 'all',
 showDroneUpgrades: false,
 modalItem: null, // { type: 'part'|'junk', id }
 toastMsg: '',
 toastTimer: null,
 tickTimer: null,
 mounted: false,
 unsub: null
 };

 function eng() { return global.NiraPhaseBEngine && global.NiraPhaseBEngine.instance; }
 function db() { return global.NiraPhaseBEngine && global.NiraPhaseBEngine.Database; }
 function esc(s) { return String(s == null ? '' : s).split('&').join('&amp;').split('<').join('&lt;').split('>').join('&gt;').split('"').join('&quot;'); }
 function fmtSec(sec) {
 const s = Math.max(0, Math.ceil(Number(sec) || 0));
 const m = Math.floor(s / 60), r = s % 60;
 return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
 }

 // ============================================================================
 // Scoped CSS (.pb-* ONLY — Zero Collision with Home Shell)
 // ============================================================================
 const SCOPED_CSS = `
.pb-root{display:flex;flex-direction:column;gap:8px;color:#e6f2ff;font-size:11.5px;user-select:none;padding-bottom:6px}
.pb-resbar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:5px;padding:7px 10px;border-radius:13px;background:rgba(8,19,36,.88);border:1px solid rgba(56,189,248,.28);font-variant-numeric:tabular-nums}
.pb-pill{display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:999px;background:rgba(15,32,56,.9);border:1px solid rgba(125,211,252,.22);font-size:10.2px;font-weight:700;color:#bae6fd;white-space:nowrap}
.pb-pill-gold{border-color:rgba(245,158,11,.5);color:#fde68a}
.pb-pill-red{border-color:rgba(239,68,68,.55);color:#fca5a5}
.pb-pill-ultra{border-color:rgba(251,191,36,.7);color:#fef08a;background:linear-gradient(135deg,rgba(255,30,86,.35),rgba(251,191,36,.25))}
.pb-toast{padding:6px 10px;border-radius:10px;background:rgba(14,42,74,.95);border:1px solid rgba(56,189,248,.55);color:#e0f2fe;font-size:10.8px;font-weight:600;text-align:center}
.pb-toast-err{background:rgba(69,10,10,.92);border-color:rgba(239,68,68,.65);color:#fecaca}
.pb-card{background:rgba(10,22,40,.86);border:1px solid rgba(125,211,252,.22);border-radius:15px;padding:10px;display:flex;flex-direction:column;gap:8px}
.pb-head{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:12px;font-weight:700;color:#7dd3fc}
.pb-sub{font-size:10.2px;color:#9bb4d0;line-height:1.42}
.pb-bay{position:relative;display:grid;grid-template-columns:1fr 122px 1fr;align-items:center;gap:6px;padding:10px 8px;border-radius:15px;background:radial-gradient(ellipse at 50% 62%,rgba(56,189,248,.22),rgba(6,13,26,.94) 72%);border:1px solid rgba(56,189,248,.34);overflow:hidden}
.pb-bay-stat{display:flex;flex-direction:column;gap:3px;padding:7px 8px;border-radius:11px;background:rgba(6,15,29,.78);border:1px solid rgba(125,211,252,.2)}
.pb-bay-lbl{font-size:9.2px;color:#7da0c4;text-transform:uppercase;letter-spacing:.3px}
.pb-bay-val{font-size:12px;font-weight:800;color:#e0f2fe;font-variant-numeric:tabular-nums}
.pb-bay-stage{position:relative;height:106px;display:flex;align-items:center;justify-content:center}
.pb-drone-svg{width:116px;height:102px;overflow:visible}
.pb-drone-hover{animation:pbFloat 2.8s ease-in-out infinite;transform-origin:60px 44px}
.pb-radar-ring{animation:pbSpin 9s linear infinite;transform-origin:60px 80px}
@keyframes pbFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes pbSpin{to{transform:rotate(360deg)}}
@keyframes pbSpinRev{to{transform:rotate(-360deg)}}
@keyframes pbMythicPulse{0%,100%{box-shadow:0 0 8px rgba(239,68,68,.45),inset 0 0 8px rgba(239,68,68,.2)}50%{box-shadow:0 0 16px rgba(239,68,68,.85),inset 0 0 12px rgba(239,68,68,.38)}}
@keyframes pbUltraBorder{to{transform:rotate(360deg)}}
.pb-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:7px 11px;border-radius:999px;border:1px solid rgba(56,189,248,.42);background:rgba(14,34,62,.9);color:#e0f2fe;font-size:10.8px;font-weight:700;cursor:pointer;white-space:nowrap;transition:transform .12s,opacity .15s}
.pb-btn:active{transform:scale(.96)}
.pb-btn:disabled{opacity:.45;cursor:not-allowed}
.pb-btn-deploy{width:100%;padding:10px 14px;border-radius:13px;border:1px solid rgba(125,211,252,.65);background:linear-gradient(135deg,#0284c7,#2563eb 60%,#0ea5e9);color:#fff;font-size:12px;font-weight:800;letter-spacing:.3px;box-shadow:0 0 18px rgba(56,189,248,.45)}
.pb-btn-claim{background:linear-gradient(135deg,#059669,#10b981);border-color:#6ee7b7;box-shadow:0 0 18px rgba(16,185,129,.55)}
.pb-btn-ultra{background:linear-gradient(135deg,#ff1e56,#f59e0b);border-color:#fde68a;color:#fff;box-shadow:0 0 18px rgba(255,30,86,.5)}
.pb-btn-danger{background:rgba(127,29,29,.65);border-color:rgba(248,113,113,.6);color:#fecaca}
.pb-btn-sm{padding:4px 8px;font-size:10px;border-radius:8px}
.pb-zones{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}
.pb-zone{display:flex;flex-direction:column;gap:2px;padding:6px;border-radius:11px;background:rgba(6,14,27,.88);border:1px solid rgba(125,211,252,.2);cursor:pointer;text-align:left}
.pb-zone.pb-active{border-color:#38bdf8;background:rgba(14,42,76,.85);box-shadow:0 0 10px rgba(56,189,248,.28)}
.pb-zone-name{font-size:10px;font-weight:700;color:#e0f2fe;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pb-zone-meta{font-size:9px;color:#8cb0d4;font-variant-numeric:tabular-nums}
.pb-rates{display:flex;flex-wrap:wrap;gap:4px 8px;padding:6px 8px;border-radius:10px;background:rgba(5,12,24,.82);border:1px dashed rgba(56,189,248,.25);font-size:9.6px;color:#a5c4e4}
.pb-row{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}
.pb-tabs{display:flex;gap:5px;flex-wrap:wrap;align-items:center}
.pb-chip{padding:4px 9px;border-radius:999px;font-size:10px;font-weight:700;background:rgba(10,22,40,.85);border:1px solid rgba(125,211,252,.22);color:#9bb4d0;cursor:pointer}
.pb-chip.pb-active{background:rgba(56,189,248,.22);border-color:#38bdf8;color:#fff}
.pb-grid4{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.pb-gcard{position:relative;aspect-ratio:1/1.16;border-radius:11px;padding:5px 4px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;background:radial-gradient(circle at 50% 42%,rgba(18,38,68,.92),rgba(6,13,26,.98));border:1.5px solid #2dd4bf;cursor:pointer;overflow:hidden;transition:transform .12s}
.pb-gcard:active{transform:scale(.95)}
.pb-gcard-common{border-color:#2dd4bf;box-shadow:0 0 7px rgba(45,212,191,.22),inset 0 0 8px rgba(45,212,191,.12)}
.pb-gcard-rare{border-color:#38bdf8;box-shadow:0 0 8px rgba(56,189,248,.28),inset 0 0 9px rgba(56,189,248,.14)}
.pb-gcard-epic{border-color:#a855f7;box-shadow:0 0 10px rgba(168,85,247,.36),inset 0 0 10px rgba(168,85,247,.18)}
.pb-gcard-legendary{border-color:#f59e0b;box-shadow:0 0 11px rgba(245,158,11,.42),inset 0 0 10px rgba(245,158,11,.2)}
.pb-gcard-mythic{border-color:#ef4444;animation:pbMythicPulse 2.2s ease-in-out infinite}
.pb-gcard-mythic_ultra{border:none;padding:2px;background:transparent;box-shadow:0 0 16px rgba(255,30,86,.55),0 0 22px rgba(251,191,36,.35)}
.pb-gcard-mythic_ultra::before{content:"";position:absolute;inset:-50%;background:conic-gradient(#ff1e56,#fbbf24,#ff1e56,#fde047,#ff1e56);animation:pbUltraBorder 3.2s linear infinite;z-index:0}
.pb-gcard-inner{position:relative;z-index:1;width:100%;height:100%;border-radius:9px;padding:4px 3px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;background:radial-gradient(circle at 50% 42%,rgba(45,12,24,.95),rgba(10,8,18,.98))}
.pb-gcard-junk{border-color:#64748b;box-shadow:inset 0 0 8px rgba(100,116,139,.18)}
.pb-gcard-rarejunk{border-color:#fbbf24;box-shadow:0 0 9px rgba(251,191,36,.38),inset 0 0 9px rgba(251,191,36,.18)}
.pb-gc-top{width:100%;display:flex;align-items:center;justify-content:space-between;font-size:8.4px;font-weight:700;color:#94b8dc;line-height:1}
.pb-gc-svg{width:46px;height:46px;display:flex;align-items:center;justify-content:center}
.pb-gc-bot{width:100%;display:flex;align-items:flex-end;justify-content:space-between;gap:2px;line-height:1}
.pb-gc-rar{font-size:7.6px;font-weight:800;letter-spacing:.15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pb-gc-qty{font-size:8.5px;font-weight:800;color:#fff;font-variant-numeric:tabular-nums}
.pb-eq-dot{width:6px;height:6px;border-radius:50%;background:#10b981;box-shadow:0 0 6px #10b981;display:inline-block}
.pb-ultra-ring-cw{animation:pbSpin 7s linear infinite;transform-origin:32px 32px}
.pb-ultra-ring-ccw{animation:pbSpinRev 5s linear infinite;transform-origin:32px 32px}
.pb-bar{width:100%;height:6px;border-radius:999px;background:rgba(125,211,252,.14);overflow:hidden}
.pb-bar-fill{height:100%;border-radius:999px;background:linear-gradient(90deg,#38bdf8,#10b981);transition:width .25s ease}
.pb-bar-warn{background:linear-gradient(90deg,#f59e0b,#ef4444)}
.pb-slot-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}
.pb-slot{padding:7px 8px;border-radius:11px;background:rgba(6,13,25,.88);border:1px solid rgba(125,211,252,.2);display:flex;flex-direction:column;gap:4px}
.pb-slot-apex{border-color:rgba(251,191,36,.65);background:linear-gradient(135deg,rgba(69,10,24,.75),rgba(20,14,10,.9));grid-column:1/-1}
.pb-list{display:flex;flex-direction:column;gap:6px}
.pb-item{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 9px;border-radius:11px;background:rgba(6,13,25,.86);border:1px solid rgba(125,211,252,.18)}
.pb-item-info{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.pb-item-ttl{font-size:11px;font-weight:700;color:#e0f2fe}
.pb-item-sub{font-size:9.6px;color:#8cb0d4}
.pb-stat-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:5px}
.pb-stat-box{padding:6px 8px;border-radius:10px;background:rgba(6,14,27,.84);border:1px solid rgba(125,211,252,.16);display:flex;justify-content:space-between;font-size:10px}
.pb-modal-bg{position:fixed;inset:0;z-index:90;background:rgba(2,6,14,.8);backdrop-filter:blur(5px);display:none;align-items:center;justify-content:center;padding:14px}
.pb-modal-bg.pb-open{display:flex}
.pb-modal{width:100%;max-width:350px;background:#0a1527;border:1.5px solid rgba(56,189,248,.5);border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:10px;box-shadow:0 16px 40px rgba(0,0,0,.65);color:#e6f2ff}
.pb-modal-hero{display:flex;align-items:center;gap:12px}
.pb-modal-svg{width:68px;height:68px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:rgba(5,12,24,.9);border:1.5px solid rgba(125,211,252,.35);flex-shrink:0}
body.pb-overdrive-on #avatarPedestal .pedestal-outer-ring{border-color:#fbbf24!important;box-shadow:0 0 28px rgba(255,30,86,.85),inset 0 0 22px rgba(251,191,36,.6)!important}
body.pb-overdrive-on .stage-ambient-glow{background:radial-gradient(circle,rgba(255,30,86,.32) 0%,rgba(251,191,36,.14) 48%,transparent 74%)!important}
`;

 function injectStyles() {
 if (document.getElementById(STYLE_ID)) return;
 const st = document.createElement('style');
 st.id = STYLE_ID;
 st.textContent = SCOPED_CSS;
 document.head.appendChild(st);
 }

 // ============================================================================
 // Inline SVG Library: Category Icons, Holographic Drone & ALL 36+12 Shapes
 // ============================================================================
 function renderCatIcon(cat) {
 const p = {
 core: '<polygon points="12,3 20,12 12,21 4,12"/>',
 head: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/>',
 memory: '<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 5v14M15 5v14"/>',
 limb: '<path d="M6 18L12 6l6 12M8 14h8"/>',
 sensor: '<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.5"/>',
 apex: '<polygon points="12,2 15,9 22,12 15,15 12,22 9,15 2,12 9,9"/>'
 };
 return '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' + (p[cat] || p.core) + '</svg>';
 }

 function renderLockIcon(locked) {
 return locked
 ? '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fca5a5" stroke-width="2.2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'
 : '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#6ee7b7" stroke-width="2.2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.4-2"/></svg>';
 }

 // Distinct wireframe crystal geometry path map for ALL 36 parts + 12 junk types
 const GEOM_SHAPES = Object.freeze({
 // Core (C-01..C-06)
 'C-01': '<polygon points="32,8 54,50 10,50"/><path d="M32,8 L32,36 M32,36 L10,50 M32,36 L54,50"/>',
 'C-02': '<polygon points="22,10 42,10 54,48 10,48"/><polygon points="22,10 32,26 42,10"/><path d="M32,26 L32,48"/>',
 'C-03': '<polygon points="32,6 54,32 32,58 10,32"/><path d="M10,32 L54,32 M32,6 L22,32 L32,58 M32,6 L42,32 L32,58"/>',
 'C-04': '<polygon points="32,6 52,22 52,42 32,58 12,42 12,22"/><path d="M32,6 L32,58 M12,22 L52,42 M52,22 L12,42"/>',
 'C-05': '<polygon points="32,7 53,22 45,51 19,51 11,22"/><polygon points="32,17 44,26 39,42 25,42 20,26"/><path d="M32,7 L32,17 M53,22 L44,26 M45,51 L39,42 M19,51 L25,42 M11,22 L20,26"/>',
 'C-06': '<polygon points="32,6 54,19 54,45 32,58 10,45 10,19"/><polygon points="32,16 46,42 18,42"/><path d="M32,6 L32,16 M54,19 L46,42 M10,19 L18,42 M32,58 L46,42 M32,58 L18,42"/>',
 // Head (H-01..H-06)
 'H-01': '<circle cx="32" cy="32" r="21"/><circle cx="32" cy="32" r="11"/><circle cx="32" cy="32" r="3" fill="currentColor"/>',
 'H-02': '<polygon points="32,7 55,32 32,57 9,32"/><polygon points="32,16 45,32 32,48 19,32"/>',
 'H-03': '<polygon points="32,6 52,24 32,58 12,24"/><path d="M32,6 L32,58 M12,24 L52,24 M22,24 L32,42 L42,24"/>',
 'H-04': '<polygon points="32,6 54,46 10,46"/><polygon points="32,58 54,18 10,18"/><circle cx="32" cy="32" r="5"/>',
 'H-05': '<ellipse cx="32" cy="32" rx="23" ry="11" transform="rotate(30 32 32)"/><ellipse cx="32" cy="32" rx="23" ry="11" transform="rotate(-30 32 32)"/><circle cx="32" cy="32" r="7"/>',
 'H-06': '<circle cx="32" cy="32" r="23"/><ellipse cx="32" cy="32" rx="23" ry="9"/><ellipse cx="32" cy="32" rx="9" ry="23"/><polygon points="32,9 49,32 32,55 15,32"/>',
 // Memory (M-01..M-06)
 'M-01': '<rect x="14" y="14" width="36" height="36"/><path d="M14,14 L24,24 L50,24 M24,24 L24,50"/>',
 'M-02': '<polygon points="32,8 53,20 53,44 32,56 11,44 11,20"/><polygon points="32,18 44,25 44,39 32,46 20,39 20,25"/>',
 'M-03': '<rect x="14" y="14" width="36" height="36"/><polygon points="32,8 56,32 32,56 8,32"/><circle cx="32" cy="32" r="5"/>',
 'M-04': '<polygon points="32,6 52,18 52,46 32,58 12,46 12,18"/><polygon points="32,18 44,32 32,46 20,32"/><path d="M32,6 L32,18 M32,46 L32,58 M12,18 L20,32 M52,18 L44,32"/>',
 'M-05': '<polygon points="20,10 44,10 52,24 12,24"/><polygon points="12,40 52,40 44,54 20,54"/><path d="M12,24 L20,54 M52,24 L44,54 M20,10 L12,40 M44,10 L52,40"/>',
 'M-06': '<rect x="10" y="10" width="44" height="44"/><rect x="21" y="21" width="22" height="22"/><path d="M10,10 L21,21 M54,10 L43,21 M10,54 L21,43 M54,54 L43,43"/>',
 // Limb (L-01..L-06)
 'L-01': '<ellipse cx="32" cy="14" rx="14" ry="5"/><ellipse cx="32" cy="50" rx="14" ry="5"/><path d="M18,14 L18,50 M46,14 L46,50 M32,19 L32,45"/>',
 'L-02': '<polyline points="12,24 32,10 52,24"/><polyline points="12,38 32,24 52,38"/><polyline points="12,52 32,38 52,52"/>',
 'L-03': '<polygon points="18,10 46,10 55,52 9,52"/><path d="M18,10 L55,52 M46,10 L9,52 M14,31 L50,31"/>',
 'L-04': '<path d="M16,10 C48,18 16,32 48,40 C16,48 48,54 48,54"/><path d="M48,10 C16,18 48,32 16,40 C48,48 16,54 16,54"/>',
 'L-05': '<path d="M10,32 C10,14 26,14 32,32 C38,50 54,50 54,32 C54,14 38,14 32,32 C26,50 10,50 10,32 Z"/>',
 'L-06': '<polygon points="32,14 58,20 46,52 32,38 18,52 6,20"/><path d="M32,14 L32,54 M16,28 L48,28"/>',
 // Sensor (S-01..S-06)
 'S-01': '<polygon points="32,8 50,48 14,48"/><ellipse cx="32" cy="48" rx="18" ry="5"/><circle cx="32" cy="8" r="3" fill="currentColor"/>',
 'S-02': '<polygon points="32,6 50,32 32,58 14,32"/><ellipse cx="32" cy="32" rx="18" ry="6"/>',
 'S-03': '<path d="M32,9 A28,28 0 0,1 53,48 A28,28 0 0,1 11,48 A28,28 0 0,1 32,9 Z"/><circle cx="32" cy="34" r="7"/>',
 'S-04': '<polygon points="32,7 40,26 58,26 43,38 49,56 32,45 15,56 21,38 6,26 24,26"/>',
 'S-05': '<polygon points="32,8 56,52 8,52"/><polygon points="32,52 44,30 20,30"/><polygon points="32,30 38,41 26,41"/>',
 'S-06': '<circle cx="32" cy="32" r="22"/><ellipse cx="32" cy="32" rx="22" ry="8" transform="rotate(45 32 32)"/><ellipse cx="32" cy="32" rx="22" ry="8" transform="rotate(-45 32 32)"/><circle cx="32" cy="32" r="4" fill="currentColor"/>',
 // Tier 5: 5 Crimson Mythic Shapes
 'C-07': '<polygon points="32,4 39,23 59,23 43,35 49,56 32,43 15,56 21,35 5,23 25,23"/><polygon points="32,14 48,44 16,44"/><circle cx="32" cy="32" r="5" fill="currentColor"/>',
 'H-07': '<circle cx="32" cy="32" r="23"/><ellipse cx="32" cy="32" rx="23" ry="10"/><ellipse cx="32" cy="32" rx="23" ry="10" transform="rotate(60 32 32)"/><ellipse cx="32" cy="32" rx="23" ry="10" transform="rotate(-60 32 32)"/><circle cx="32" cy="32" r="5" fill="currentColor"/>',
 'M-07': '<rect x="8" y="8" width="48" height="48"/><rect x="17" y="17" width="30" height="30"/><rect x="25" y="25" width="14" height="14"/><path d="M8,8 L25,25 M56,8 L39,25 M8,56 L25,39 M56,56 L39,39"/>',
 'L-07': '<polygon points="32,6 57,52 7,52"/><polygon points="32,18 46,45 18,45"/><path d="M32,6 L18,45 M57,52 L32,18 M7,52 L46,45"/>',
 'S-07': '<polygon points="32,6 54,19 54,45 32,58 10,45 10,19"/><polygon points="32,6 54,45 10,45"/><polygon points="32,58 54,19 10,19"/><circle cx="32" cy="32" r="6"/><circle cx="32" cy="14" r="3"/><circle cx="32" cy="50" r="3"/>',
 // Tier 6: Mythic Ultra MX-00 (4D Eclipse Hyper-Dodecahedron + Dual Counter-Rotating Aura Rings)
 'MX-00': '<g class="pb-ultra-ring-cw"><circle cx="32" cy="32" r="29" stroke="#fbbf24" stroke-dasharray="6 4" stroke-width="1.4"/></g><g class="pb-ultra-ring-ccw"><circle cx="32" cy="32" r="24" stroke="#ff1e56" stroke-dasharray="4 3" stroke-width="1.4"/></g><polygon points="32,11 49,21 43,45 21,45 15,21" stroke="#fbbf24" stroke-width="1.8"/><polygon points="32,53 49,43 43,19 21,19 15,43" stroke="#ff1e56" stroke-width="1.6"/><circle cx="32" cy="32" r="5" fill="#fbbf24" stroke="#ff1e56" stroke-width="1.5"/>',
 // Junk Items (J-01..J-10 + JR-01..JR-02)
 'J-01': '<polygon points="24,14 40,14 46,24 40,34 24,34 18,24"/><rect x="27" y="34" width="10" height="18"/><path d="M27,40 h10 M27,46 h10"/>',
 'J-02': '<path d="M10,44 C18,24 26,38 30,28 M36,34 C42,20 48,32 54,18"/><path d="M28,24 L33,20 M34,38 L39,42"/>',
 'J-03': '<polygon points="10,20 48,12 54,46 16,52"/><path d="M18,26 L44,38 M24,42 L42,22"/>',
 'J-04': '<rect x="18" y="18" width="28" height="28" rx="3"/><path d="M24,10 v8 M32,10 v8 M40,10 v8 M24,46 v8 M32,46 v8 M40,46 v8 M18,26 L46,40"/>',
 'J-05': '<rect x="12" y="24" width="40" height="16" rx="4"/><path d="M22,24 L28,34 L34,28 L42,40"/>',
 'J-06': '<circle cx="32" cy="32" r="19"/><path d="M20,20 L34,34 L28,48 M34,34 L48,26"/>',
 'J-07': '<path d="M14,22 h36 M14,32 h36 M14,42 h36"/><rect x="22" y="14" width="20" height="36" rx="4"/>',
 'J-08': '<rect x="20" y="16" width="24" height="30" rx="6"/><path d="M26,46 v10 M38,46 v10 M20,24 h24"/>',
 'J-09': '<path d="M12,42 A22,22 0 0,1 52,42"/><path d="M22,42 L32,20 L42,42 M32,20 L38,14"/>',
 'J-10': '<rect x="18" y="12" width="28" height="40" rx="5"/><path d="M18,28 L28,32 L18,36 M46,24 L38,30 L46,36"/>',
 'JR-01': '<polygon points="22,12 42,12 50,24 42,36 22,36 14,24" stroke="#fbbf24"/><rect x="27" y="36" width="10" height="18" stroke="#fbbf24"/><circle cx="32" cy="24" r="5" fill="#fbbf24"/>',
 'JR-02': '<rect x="14" y="14" width="36" height="36" rx="5" stroke="#fbbf24"/><polygon points="32,20 44,32 32,44 20,32" stroke="#fde047"/><circle cx="32" cy="32" r="4" fill="#fbbf24"/>'
 });

 function renderGeometrySvg(itemId, rarity, size) {
 const D = db();
 const meta = (D && D.RARITY_META[rarity]) || null;
 const isRareJunk = itemId && itemId.startsWith('JR-');
 const color = meta ? meta.color : (isRareJunk ? '#fbbf24' : '#94a3b8');
 const sz = size || 44;
 const shape = GEOM_SHAPES[itemId] || '<polygon points="32,8 54,32 32,56 10,32"/>';
 return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 64 64" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 5px ' + color + '88)">' + shape + '</svg>';
 }

 function renderDroneBaySvg(status) {
 const glow = status === 'exploring' ? '#38bdf8' : (status === 'completed' ? '#10b981' : '#7dd3fc');
 return '<svg class="pb-drone-svg" viewBox="0 0 120 104" fill="none">' +
 '<ellipse cx="60" cy="82" rx="44" ry="13" stroke="' + glow + '" stroke-opacity=".55" stroke-width="1.5"/>' +
 '<g class="pb-radar-ring"><ellipse cx="60" cy="82" rx="34" ry="9" stroke="' + glow + '" stroke-dasharray="8 6" stroke-width="1.4"/></g>' +
 '<ellipse cx="60" cy="82" rx="16" ry="4.5" fill="' + glow + '" fill-opacity=".22"/>' +
 '<g class="pb-drone-hover">' +
 '<path d="M24,38 L44,44 M96,38 L76,44 M32,54 L46,50 M88,54 L74,50" stroke="#7dd3fc" stroke-width="2.2" stroke-linecap="round"/>' +
 '<ellipse cx="22" cy="36" rx="12" ry="3.2" stroke="#38bdf8" stroke-width="1.5"/>' +
 '<ellipse cx="98" cy="36" rx="12" ry="3.2" stroke="#38bdf8" stroke-width="1.5"/>' +
 '<polygon points="60,24 78,42 68,56 52,56 42,42" fill="#0c2240" stroke="' + glow + '" stroke-width="2"/>' +
 '<circle cx="60" cy="43" r="6.5" fill="' + glow + '" fill-opacity=".35" stroke="' + glow + '" stroke-width="1.8"/>' +
 '<circle cx="60" cy="43" r="2.6" fill="#fff"/>' +
 '</g></svg>';
 }

 // ============================================================================
 // Shared Header Bar & Toast Feedback
 // ============================================================================
 function notify(res) {
 if (!res) return;
 const msg = res.message || (res.ok ? 'ดำเนินการสำเร็จ' : 'ไม่สามารถดำเนินการได้');
 uiState.toastMsg = (res.ok ? '✓ ' : '! ') + msg;
 uiState.toastErr = !res.ok;
 clearTimeout(uiState.toastTimer);
 uiState.toastTimer = setTimeout(() => { uiState.toastMsg = ''; renderAll(); }, 3200);
 if (typeof global.showToast === 'function') {
 try { global.showToast(msg); } catch (_) {}
 }
 renderAll();
 }

 function renderResourceBar(st, prog, drone) {
 const junkCount = Object.values(st.inventoryJunk || {}).reduce((a, b) => a + (Number(b) || 0), 0);
 const toastHtml = uiState.toastMsg
 ? '<div class="pb-toast' + (uiState.toastErr ? ' pb-toast-err' : '') + '">' + esc(uiState.toastMsg) + '</div>'
 : '';
 return '<div class="pb-resbar">' +
 '<span class="pb-pill pb-pill-gold">Shards: ' + Number(st.dataShards || 0).toLocaleString() + '</span>' +
 '<span class="pb-pill">ร่าง ' + prog.count + '/30 (' + prog.percent + '%)</span>' +
 '<span class="pb-pill pb-pill-red">Mythic ' + prog.mythicCount + '/5</span>' +
 (prog.hasMythicUltra ? '<span class="pb-pill pb-pill-ultra">Ultra 1/1</span>' : '<span class="pb-pill">ขยะ ' + junkCount + '</span>') +
 '<span class="pb-pill">แบต ' + Math.floor(drone.battery) + '/' + Math.floor(drone.maxBattery) + '</span>' +
 '</div>' + toastHtml;
 }

 // ============================================================================
 // TAB 2: DRONE BAY & 4-COLUMN GEOMETRIC INVENTORY (#pane-drone — Ref 7150.jpg)
 // ============================================================================
 function renderDronePane(E, D, st, prog, drone) {
 const exp = drone.activeExpedition;
 const now = Date.now();
 const remSec = exp ? Math.max(0, Math.ceil((exp.endsAt - now) / 1000)) : 0;
 const isCompleted = exp && remSec === 0;
 const statusLabel = isCompleted ? 'เสร็จสิ้น!' : (exp ? 'กำลังสำรวจ' : (drone.status === 'recharging' ? 'กำลังชาร์จ' : 'พร้อมบิน'));
 const leftVal = exp ? (isCompleted ? 'รอรับรางวัล' : fmtSec(remSec)) : statusLabel;
 const batPct = Math.min(100, Math.round((drone.battery / Math.max(1, drone.maxBattery)) * 100));
 const selZone = D.getZone(uiState.selectedZone) || D.zones[0];
 const rates = E.getZoneDropRates(selZone.id);

 let mainBtn = '<button type="button" class="pb-btn pb-btn-deploy" data-pb-act="deploy" data-pb-id="' + selZone.id + '">ส่งโดรนสำรวจ (Deploy Drone)</button>';
 if (isCompleted) {
 mainBtn = '<button type="button" class="pb-btn pb-btn-deploy pb-btn-claim" data-pb-act="claim">รับรางวัลภารกิจ (Claim Rewards)</button>';
 } else if (exp) {
 mainBtn = '<button type="button" class="pb-btn pb-btn-deploy" disabled>โดรนกำลังสำรวจ ' + esc(exp.zoneId) + ' (' + fmtSec(remSec) + ')</button>';
 }

 const zonesHtml = D.zones.map((z) => {
 const zr = E.getZoneDropRates(z.id);
 const locked = (st.drone.levels.radar || 1) < z.minRadarLv;
 const active = z.id === selZone.id ? ' pb-active' : '';
 return '<button type="button" class="pb-zone' + active + '" data-pb-act="sel-zone" data-pb-id="' + z.id + '">' +
 '<div class="pb-zone-name">' + esc(z.id.replace('ZONE-', '')) + (locked ? ' [Lv.' + z.minRadarLv + ']' : '') + '</div>' +
 '<div class="pb-zone-meta">' + fmtSec(zr.durationSec) + ' • แบต ' + z.batteryCost + '</div>' +
 '<div class="pb-zone-meta">ดรอป x' + zr.dropRolls + '</div>' +
 '</button>';
 }).join('');

 // Transparent Drop Rates (Play Store Compliant)
 const rateBits = [
 'ขยะ ' + rates.junkRatioLabel + ' (' + rates.junkPct + '% : ชิ้นส่วน ' + rates.partPct + '%)',
 'Rare Junk ' + rates.rareJunkPct + '%',
 'Soft Pity: ' + st.drone.junkPityCounter + '/' + rates.softPityEvery
 ];
 if (rates.mythicPct > 0) rateBits.push('Mythic ' + rates.mythicPct + '%' + (rates.mythicHardPityRuns ? ' (Pity ' + st.drone.zoneRiftRunsSinceMythic + '/100)' : ''));
 if (rates.mythicUltraPct > 0) rateBits.push('Mythic Ultra ' + rates.mythicUltraPct + '% (1:500)');

 // Optional Drone Upgrade Panel (4 Stats Lv.1..10)
 let upgHtml = '';
 if (uiState.showDroneUpgrades) {
 upgHtml = '<div class="pb-slot-grid">' + Object.keys(STAT_LABELS).map((k) => {
 const lv = st.drone.levels[k] || 1;
 const max = lv >= global.NiraPhaseBEngine.DRONE_MAX_LEVEL;
 const cost = 80 * lv;
 return '<div class="pb-slot"><div class="pb-row"><b>' + STAT_LABELS[k] + '</b><span>Lv.' + lv + '/10</span></div>' +
 '<button type="button" class="pb-btn pb-btn-sm" data-pb-act="upg-drone" data-pb-id="' + k + '"' + (max ? ' disabled' : '') + '>' + (max ? 'MAX' : 'อัป (' + cost + ')') + '</button></div>';
 }).join('') + '</div>';
 }

 // Inventory Section (Parts 4-Col Grid OR Junk 4-Col Grid)
 const junkEntries = Object.entries(st.inventoryJunk || {}).filter(([, c]) => c > 0);
 const junkTotal = junkEntries.reduce((a, [, c]) => a + c, 0);
 let gridHtml = '';

 if (uiState.invMode === 'parts') {
 const ownedParts = D.parts.filter((p) => (st.inventory[p.id] || 0) > 0 && (uiState.catFilter === 'all' || p.category === uiState.catFilter));
 if (!ownedParts.length) {
 gridHtml = '<div class="pb-sub" style="text-align:center;padding:12px;">ยังไม่มีชิ้นส่วนในหมวดนี้ ส่งโดรนออกสำรวจเพื่อค้นหาได้เลยค่ะ</div>';
 } else {
 gridHtml = '<div class="pb-grid4">' + ownedParts.map((p) => {
 const qty = st.inventory[p.id] || 0;
 const eq = E.isPartEquipped(p.id);
 const meta = D.RARITY_META[p.rarity];
 const isLockedMythic = p.rarity === 'mythic' && !st.mythicUnlockFlags[p.id];
 const inner =
 '<div class="pb-gc-top"><span>' + (eq ? '<span class="pb-eq-dot"></span> ' : '') + (isLockedMythic ? renderLockIcon(true) : esc(p.id)) + '</span><span>' + renderCatIcon(p.category) + '</span></div>' +
 '<div class="pb-gc-svg">' + renderGeometrySvg(p.id, p.rarity, 42) + '</div>' +
 '<div class="pb-gc-bot"><span class="pb-gc-rar" style="color:' + meta.color + '">' + esc(meta.label) + '</span><span class="pb-gc-qty">x' + qty + '</span></div>';
 if (p.rarity === 'mythic_ultra') {
 return '<button type="button" class="pb-gcard pb-gcard-mythic_ultra" data-pb-act="inspect-part" data-pb-id="' + p.id + '"><div class="pb-gcard-inner">' + inner + '</div></button>';
 }
 return '<button type="button" class="pb-gcard pb-gcard-' + p.rarity + '" data-pb-act="inspect-part" data-pb-id="' + p.id + '">' + inner + '</button>';
 }).join('') + '</div>';
 }
 } else {
 if (!junkEntries.length) {
 gridHtml = '<div class="pb-sub" style="text-align:center;padding:12px;">คลังขยะสะอาดเรียบร้อยค่ะ ไม่มีชิ้นส่วนขยะค้างอยู่</div>';
 } else {
 gridHtml = '<div class="pb-grid4">' + junkEntries.map(([jId, qty]) => {
 const j = D.getJunk(jId);
 if (!j) return '';
 const cls = j.isRare ? 'pb-gcard pb-gcard-rarejunk' : 'pb-gcard pb-gcard-junk';
 const lblColor = j.isRare ? '#fbbf24' : '#94a3b8';
 return '<button type="button" class="' + cls + '" data-pb-act="inspect-junk" data-pb-id="' + j.id + '">' +
 '<div class="pb-gc-top"><span>' + esc(j.id) + '</span><span>+' + j.salvageShards + '</span></div>' +
 '<div class="pb-gc-svg">' + renderGeometrySvg(j.id, null, 40) + '</div>' +
 '<div class="pb-gc-bot"><span class="pb-gc-rar" style="color:' + lblColor + '">' + (j.isRare ? 'Rare Junk' : 'Junk') + '</span><span class="pb-gc-qty">x' + qty + '</span></div>' +
 '</button>';
 }).join('') + '</div>';
 }
 }

 const catChips = uiState.invMode === 'parts'
 ? '<div class="pb-tabs">' + ['all', 'core', 'head', 'memory', 'limb', 'sensor', 'apex'].map((c) =>
 '<button type="button" class="pb-chip' + (uiState.catFilter === c ? ' pb-active' : '') + '" data-pb-act="cat-filter" data-pb-id="' + c + '">' + (c === 'all' ? 'ทั้งหมด' : CAT_LABELS[c]) + '</button>'
 ).join('') + '</div>'
 : '';

 return '<div class="pb-root">' +
 renderResourceBar(st, prog, drone) +
 '<div class="pb-bay">' +
 '<div class="pb-bay-stat"><span class="pb-bay-lbl">สถานะภารกิจ</span><span class="pb-bay-val" id="pbMissionClock">' + esc(leftVal) + '</span><span class="pb-bay-lbl">' + esc(exp ? exp.zoneId : selZone.id) + '</span></div>' +
 '<div class="pb-bay-stage">' + renderDroneBaySvg(isCompleted ? 'completed' : drone.status) + '</div>' +
 '<div class="pb-bay-stat"><span class="pb-bay-lbl">แบต &amp; เรดาร์</span><span class="pb-bay-val" id="pbBatPct">' + batPct + '%</span><span class="pb-bay-lbl">Radar Lv.' + (st.drone.levels.radar || 1) + '</span></div>' +
 '</div>' +
 mainBtn +
 '<div class="pb-card">' +
 '<div class="pb-head"><span>เลือกโซนสำรวจ (3 โซน)</span><button type="button" class="pb-btn pb-btn-sm" data-pb-act="toggle-drone-upg">' + (uiState.showDroneUpgrades ? 'ซ่อนอัปเกรดโดรน' : 'อัปเกรดโดรน 4 ค่า') + '</button></div>' +
 '<div class="pb-zones">' + zonesHtml + '</div>' +
 '<div class="pb-rates">' + rateBits.map((r) => '<span>• ' + esc(r) + '</span>').join('') + '</div>' +
 upgHtml +
 '</div>' +
 '<div class="pb-card">' +
 '<div class="pb-row">' +
 '<div class="pb-tabs">' +
 '<button type="button" class="pb-chip' + (uiState.invMode === 'parts' ? ' pb-active' : '') + '" data-pb-act="inv-mode" data-pb-id="parts">ชิ้นส่วนเรขาคณิต</button>' +
 '<button type="button" class="pb-chip' + (uiState.invMode === 'junk' ? ' pb-active' : '') + '" data-pb-act="inv-mode" data-pb-id="junk">คลังขยะ (' + junkTotal + ')</button>' +
 '</div>' +
 '<button type="button" class="pb-btn pb-btn-sm" data-pb-act="salvage-all"' + (junkTotal ? '' : ' disabled') + '>ย่อยขยะทั้งหมด</button>' +
 '</div>' +
 catChips +
 gridHtml +
 '</div>' +
 '</div>';
 }

 // ============================================================================
 // TAB 3: ASSEMBLY 0/30, APEX SLOT 6, REPAIR & 10 RECIPES (#pane-upgrade)
 // ============================================================================
 function renderUpgradePane(E, D, st, prog, drone) {
 const catBars = D.MAIN_CATEGORIES.map((cat) => {
 const c = prog.byCategory[cat] || { count: 0, total: 6 };
 return '<span class="pb-pill">' + CAT_LABELS[cat] + ' ' + c.count + '/' + c.total + '</span>';
 }).join('');

 // Slot 6: Apex Core Slot & Awakening Panel
 const mxPart = D.getPart('MX-00');
 const hasMx = prog.hasMythicUltra;
 const eqMx = st.equippedApexId === 'MX-00';
 const mythicBadges = D.MYTHIC_IDS.map((mId) => {
 const owned = (st.inventory[mId] || 0) > 0;
 return '<span class="pb-pill' + (owned ? ' pb-pill-red' : '') + '" style="opacity:' + (owned ? '1' : '.42') + '">' + mId + '</span>';
 }).join('');

 let apexHtml = '';
 if (hasMx) {
 apexHtml = '<div class="pb-slot pb-slot-apex">' +
 '<div class="pb-row"><div class="pb-row">' + renderGeometrySvg('MX-00', 'mythic_ultra', 38) +
 '<div><div class="pb-item-ttl" style="color:#fde68a;">ช่องที่ 6 Apex Core: ' + esc(mxPart.nameTh) + '</div><div class="pb-item-sub">Mythic Ultra ถาวร (ห้ามย่อย 100%)</div></div></div>' +
 '<button type="button" class="pb-btn pb-btn-sm pb-btn-ultra" data-pb-act="' + (eqMx ? 'unequip-apex' : 'equip-apex') + '">' + (eqMx ? 'ถอดออก' : 'ติดตั้ง') + '</button></div></div>';
 } else {
 const canAwaken = prog.mythicCount >= 5 && st.dataShards >= global.NiraPhaseBEngine.AWAKEN_SHARD_COST;
 apexHtml = '<div class="pb-slot pb-slot-apex">' +
 '<div class="pb-head"><span style="color:#fde68a;">Apex Resonance Awakening (ช่องที่ 6)</span><span class="pb-pill pb-pill-red">Mythic ' + prog.mythicCount + '/5</span></div>' +
 '<div class="pb-sub">สะสม Mythic สีแดงครบ 5/5 + 5,000 Shards เพื่อปลุกตื่น MX-00 (ไม่กินชิ้น Mythic หาย)</div>' +
 '<div class="pb-tabs">' + mythicBadges + '</div>' +
 '<button type="button" class="pb-btn pb-btn-ultra" data-pb-act="awaken-ultra"' + (canAwaken ? '' : ' disabled') + '>ปลุกตื่นหัวใจราชันย์ (5,000 Shards)</button>' +
 '</div>';
 }

 // 5 Main Equipped Slots + Durability
 const damagedCount = Object.keys(st.partDurability || {}).filter((id) => ((st.inventory[id] || 0) > 0 || E.isPartEquipped(id)) && Number(st.partDurability[id]) < 100).length;
 const mainSlotsHtml = D.MAIN_CATEGORIES.map((cat) => {
 const pId = st.equippedParts[cat];
 const p = pId ? D.getPart(pId) : null;
 const dur = p ? Math.round(Number(st.partDurability[pId] ?? 100)) : 0;
 return '<div class="pb-slot">' +
 '<div class="pb-row"><b>' + CAT_LABELS[cat] + '</b>' + (p ? '<button type="button" class="pb-btn pb-btn-sm" data-pb-act="unequip-cat" data-pb-id="' + cat + '">ถอด</button>' : '<span class="pb-sub">ว่าง</span>') + '</div>' +
 (p ? '<div class="pb-row">' + renderGeometrySvg(p.id, p.rarity, 28) + '<div class="pb-item-info"><span class="pb-item-ttl">' + esc(p.id) + '</span><span class="pb-item-sub">ทนทาน ' + dur + '%</span></div></div>' +
 '<div class="pb-bar"><div class="pb-bar-fill' + (dur < 75 ? ' pb-bar-warn' : '') + '" style="width:' + dur + '%"></div></div>'
 : '<div class="pb-sub">เลือกสวมใส่ได้จากแท็บโดรน/คลัง</div>') +
 '</div>';
 }).join('');

 // 10 Crafting Recipes (Comparing against SPARE unequipped count!)
 const recipesHtml = D.recipes.map((r) => {
 const out = D.getPart(r.outputPartId);
 const mats = Object.entries(r.materials);
 let okMats = st.dataShards >= r.shardCost;
 const matText = mats.map(([mId, req]) => {
 const spare = E.getAvailablePartCount(mId);
 if (spare < req) okMats = false;
 return mId + ' (' + spare + '/' + req + ')';
 }).join(' + ');
 return '<div class="pb-item">' +
 renderGeometrySvg(out.id, out.rarity, 32) +
 '<div class="pb-item-info"><div class="pb-item-ttl">' + esc(out.id + ' ' + out.nameTh) + '</div><div class="pb-item-sub">วัตถุดิบว่าง: ' + esc(matText) + ' • ' + r.shardCost + ' Shards</div></div>' +
 '<button type="button" class="pb-btn pb-btn-sm" data-pb-act="craft" data-pb-id="' + r.id + '"' + (okMats ? '' : ' disabled') + '>คราฟต์</button>' +
 '</div>';
 }).join('');

 return '<div class="pb-root">' +
 renderResourceBar(st, prog, drone) +
 '<div class="pb-card">' +
 '<div class="pb-head"><span>ความคืบหน้าประกอบร่างหลัก</span><span>' + prog.count + '/30 (' + prog.percent + '%)</span></div>' +
 '<div class="pb-bar"><div class="pb-bar-fill" style="width:' + prog.percent + '%"></div></div>' +
 '<div class="pb-tabs">' + catBars + '</div>' +
 '</div>' +
 '<div class="pb-card">' +
 '<div class="pb-head"><span>ช่องติดตั้งอุปกรณ์ (5+1) &amp; ซ่อมบำรุง</span><button type="button" class="pb-btn pb-btn-sm" data-pb-act="repair-all"' + (damagedCount ? '' : ' disabled') + '>ซ่อมทั้งหมด (120)</button></div>' +
 '<div class="pb-slot-grid">' + apexHtml + mainSlotsHtml + '</div>' +
 '</div>' +
 '<div class="pb-card">' +
 '<div class="pb-head"><span>สูตรผสมชิ้นส่วนเฉพาะทาง (10 สูตร)</span><span class="pb-sub">นับเฉพาะชิ้นว่าง</span></div>' +
 '<div class="pb-list">' + recipesHtml + '</div>' +
 '</div>' +
 '</div>';
 }

 // ============================================================================
 // TAB 4: COMMAND ROOM, 4 SUITS, 4 ANCHOR DECOR & OVERDRIVE (#pane-room)
 // ============================================================================
 function renderRoomPane(E, D, st, prog, drone) {
 const b = E.getComputedBonuses();
 const statPairs = [
 ['แบตสูงสุด', '+' + b.maxEnergyPct + '%'],
 ['ชาร์จแบตเร็ว', '+' + b.droneRechargePct + '%'],
 ['โบนัส Shards', '+' + b.shardBonusPct + '%'],
 ['เร่งเวลาโดรน', '-' + b.droneSpeedPct + '%'],
 ['ลดสึกหรอรวม', '-' + b.wearResistPct + '%'],
 ['เพิ่มดรอปหายาก', '+' + b.rareDropPct + '%'],
 ['อัตราขยะปกติ', b.junkRatioBase + ':1'],
 ['อัตราขยะโซนลึก', b.junkRatioDeep + ':1']
 ];
 if (b.partBonusAmplifyPct > 0) statPairs.push(['C-07 ขยายบัฟ', '+' + b.partBonusAmplifyPct + '%']);

 const suitsHtml = D.suits.map((s) => {
 const unlocked = st.unlockedSuits.includes(s.id);
 const eq = st.equippedSuitId === s.id;
 const statStr = Object.entries(s.stats).map(([k, v]) => k.replace('Pct', '%') + ' +' + v).join(', ');
 return '<div class="pb-item"><div class="pb-item-info"><div class="pb-item-ttl">' + esc(s.nameTh) + '</div><div class="pb-item-sub">' + esc(statStr) + '</div></div>' +
 '<button type="button" class="pb-btn pb-btn-sm' + (eq ? ' pb-btn-claim' : '') + '" data-pb-act="equip-suit" data-pb-id="' + s.id + '"' + (eq ? ' disabled' : '') + '>' + (eq ? 'ใส่อยู่' : (unlocked ? 'สวมใส่' : 'ปลดล็อก ' + s.shardCost)) + '</button></div>';
 }).join('');

 const decorHtml = D.decor.map((d) => {
 const unlocked = st.unlockedDecor.includes(d.id);
 const active = st.activeDecorSlots[d.slot] === d.id;
 const statStr = Object.entries(d.stats).map(([k, v]) => k.replace('Pct', '%') + ' +' + v).join(', ');
 return '<div class="pb-item"><div class="pb-item-info"><div class="pb-item-ttl">[' + esc(d.slot) + '] ' + esc(d.nameTh) + '</div><div class="pb-item-sub">' + esc(statStr) + '</div></div>' +
 '<button type="button" class="pb-btn pb-btn-sm' + (active ? ' pb-btn-claim' : '') + '" data-pb-act="toggle-decor" data-pb-id="' + d.id + '">' + (active ? 'วางอยู่ (เก็บ)' : (unlocked ? 'ติดตั้ง' : 'ซื้อ ' + d.shardCost)) + '</button></div>';
 }).join('');

 const overdriveRow = '<div class="pb-item" style="border-color:rgba(251,191,36,.45);">' +
 '<div class="pb-item-info"><div class="pb-item-ttl" style="color:#fde68a;">Sovereign Crimson-Gold Overdrive</div>' +
 '<div class="pb-item-sub">' + (prog.hasMythicUltra ? 'สลับออร่าแดง-ทองบนเวทีตัวละคร' : 'ปลดล็อกเมื่อครอบครอง Mythic Ultra (MX-00)') + '</div></div>' +
 '<button type="button" class="pb-btn pb-btn-sm' + (st.stageOverdriveEnabled ? ' pb-btn-ultra' : '') + '" data-pb-act="toggle-overdrive"' + (prog.hasMythicUltra ? '' : ' disabled') + '>' + (st.stageOverdriveEnabled ? 'ON' : 'OFF') + '</button></div>';

 return '<div class="pb-root">' +
 renderResourceBar(st, prog, drone) +
 '<div class="pb-card">' +
 '<div class="pb-head"><span>สรุปโบนัสรวมปัจจุบัน</span><span class="pb-pill">' + (b.pedestalCrimsonGlow ? 'Crimson Glow' : 'Standard') + '</span></div>' +
 '<div class="pb-stat-grid">' + statPairs.map(([k, v]) => '<div class="pb-stat-box"><span>' + k + '</span><b>' + v + '</b></div>').join('') + '</div>' +
 overdriveRow +
 '</div>' +
 '<div class="pb-card"><div class="pb-head"><span>ชุดเกราะปฏิบัติการ (4 ชุด)</span></div><div class="pb-list">' + suitsHtml + '</div></div>' +
 '<div class="pb-card"><div class="pb-head"><span>ของตกแต่งห้องบัญชาการ (4 Anchor Slots)</span></div><div class="pb-list">' + decorHtml + '</div></div>' +
 '<div class="pb-card"><div class="pb-head"><span>โหมดแสดงผลเวทีหน้า Home</span></div>' +
 '<div class="pb-row"><span class="pb-sub">โหมดตัวละคร (Hologram / Solid)</span>' +
 '<button type="button" class="pb-btn pb-btn-sm" id="btnRoomHoloToggle" data-pb-act="toggle-holo">' + (document.getElementById('avatarStage') && document.getElementById('avatarStage').classList.contains('is-solid') ? 'Solid 100%' : 'Hologram') + '</button>' +
 '</div>' +
 '<div class="pb-row"><span class="pb-sub">สลับบรรยากาศพื้นหลัง</span>' +
 '<select class="pb-chip" id="selRoomTheme" data-pb-act="room-theme">' +
 '<option value="default"' + (document.body.classList.contains('theme-midnight') || document.body.classList.contains('theme-warm') ? '' : ' selected') + '>Deep Space Cyan</option>' +
 '<option value="midnight"' + (document.body.classList.contains('theme-midnight') ? ' selected' : '') + '>Midnight Executive</option>' +
 '<option value="warm"' + (document.body.classList.contains('theme-warm') ? ' selected' : '') + '>Warm Lounge</option>' +
 '</select>' +
 '</div>' +
 '</div>' +
 '</div>';
 }

 // ============================================================================
 // Item Detail Modal (Inspect / Equip / Lock / Deconstruct / Salvage)
 // ============================================================================
 function ensureModalEl() {
 let bg = document.getElementById(MODAL_ID);
 if (!bg) {
 bg = document.createElement('div');
 bg.id = MODAL_ID;
 bg.className = 'pb-modal-bg';
 bg.addEventListener('click', (ev) => { if (ev.target === bg) closeDetailModal(); });
 document.body.appendChild(bg);
 }
 return bg;
 }

 function closeDetailModal() {
 uiState.modalItem = null;
 const bg = document.getElementById(MODAL_ID);
 if (bg) bg.classList.remove('pb-open');
 }

 function renderDetailModal(E, D, st) {
 const bg = ensureModalEl();
 if (!uiState.modalItem) { bg.classList.remove('pb-open'); return; }
 const { type, id } = uiState.modalItem;
 let html = '';

 if (type === 'part') {
 const p = D.getPart(id);
 if (!p) { closeDetailModal(); return; }
 const meta = D.RARITY_META[p.rarity];
 const qty = st.inventory[id] || 0;
 const spare = E.getAvailablePartCount(id);
 const eq = E.isPartEquipped(id);
 const dur = Math.round(Number(st.partDurability[id] ?? 100));
 const isMythic = p.rarity === 'mythic';
 const isUltra = p.rarity === 'mythic_ultra';
 const unlockedMythic = Boolean(st.mythicUnlockFlags[id]);

 const eqBtn = p.category === 'apex'
 ? '<button type="button" class="pb-btn pb-btn-ultra" data-pb-act="' + (eq ? 'unequip-apex' : 'equip-apex') + '">' + (eq ? 'ถอดจากช่องที่ 6' : 'ติดตั้งช่องที่ 6') + '</button>'
 : '<button type="button" class="pb-btn" data-pb-act="' + (eq ? 'unequip-cat' : 'equip-part') + '" data-pb-id="' + (eq ? p.category : p.id) + '">' + (eq ? 'ถอดชิ้นส่วน' : 'ติดตั้ง') + '</button>';

 const lockBtn = isMythic
 ? '<button type="button" class="pb-btn pb-btn-sm" data-pb-act="toggle-mythic-lock" data-pb-id="' + p.id + '">' + renderLockIcon(!unlockedMythic) + ' ' + (unlockedMythic ? 'ปลดล็อกอยู่ (กดล็อก)' : 'ล็อกกันย่อยอยู่') + '</button>'
 : '';

 const decDisabled = isUltra || spare < 1 || (isMythic && !unlockedMythic);
 const decLbl = isUltra ? 'ห้ามย่อยถาวร' : ('ย่อย +' + p.deconstructShards + ' Shards');

 html = '<div class="pb-modal">' +
 '<div class="pb-modal-hero">' +
 '<div class="pb-modal-svg" style="border-color:' + meta.color + '">' + renderGeometrySvg(p.id, p.rarity, 54) + '</div>' +
 '<div class="pb-item-info"><div class="pb-item-ttl" style="color:' + meta.color + '">' + esc(p.id + ' • ' + meta.label) + '</div>' +
 '<div class="pb-item-ttl">' + esc(p.nameTh) + '</div>' +
 '<div class="pb-item-sub">ทรง: ' + esc(p.geometry) + ' | มี x' + qty + ' (ว่าง ' + spare + ') | ทนทาน ' + dur + '%</div></div>' +
 '</div>' +
 '<div class="pb-sub">' + esc(p.desc) + '</div>' +
 '<div class="pb-row">' + eqBtn + lockBtn +
 '<button type="button" class="pb-btn pb-btn-danger" data-pb-act="deconstruct" data-pb-id="' + p.id + '"' + (decDisabled ? ' disabled' : '') + '>' + decLbl + '</button>' +
 '</div>' +
 '<button type="button" class="pb-btn pb-btn-sm" data-pb-act="close-modal">ปิดหน้าต่าง</button>' +
 '</div>';
 } else {
 const j = D.getJunk(id);
 const qty = st.inventoryJunk[id] || 0;
 if (!j || qty <= 0) { closeDetailModal(); return; }
 html = '<div class="pb-modal">' +
 '<div class="pb-modal-hero">' +
 '<div class="pb-modal-svg">' + renderGeometrySvg(j.id, null, 52) + '</div>' +
 '<div class="pb-item-info"><div class="pb-item-ttl" style="color:' + (j.isRare ? '#fbbf24' : '#cbd5e1') + '">' + esc(j.nameTh) + '</div>' +
 '<div class="pb-item-sub">' + esc(j.name) + ' | จำนวน x' + qty + ' | ย่อยได้ +' + j.salvageShards + '/ชิ้น</div></div>' +
 '</div>' +
 '<div class="pb-row">' +
 '<button type="button" class="pb-btn" data-pb-act="salvage-one" data-pb-id="' + j.id + '">ย่อย 1 ชิ้น</button>' +
 '<button type="button" class="pb-btn pb-btn-claim" data-pb-act="salvage-stack" data-pb-id="' + j.id + '">ย่อยทั้งหมด (x' + qty + ')</button>' +
 '</div>' +
 '<button type="button" class="pb-btn pb-btn-sm" data-pb-act="close-modal">ปิดหน้าต่าง</button>' +
 '</div>';
 }

 bg.innerHTML = html;
 bg.classList.add('pb-open');
 }

 // ============================================================================
 // Event Delegation & Render Cycle (60fps + Timer Paused on document.hidden)
 // ============================================================================
 function handleActionClick(ev) {
 const btn = ev.target.closest('[data-pb-act]');
 if (!btn) return;
 const E = eng();
 if (!E) return;
 const act = btn.getAttribute('data-pb-act');
 const id = btn.getAttribute('data-pb-id');

 if (act === 'sel-zone') { uiState.selectedZone = id; renderAll(); return; }
 if (act === 'inv-mode') { uiState.invMode = id; renderAll(); return; }
 if (act === 'cat-filter') { uiState.catFilter = id; renderAll(); return; }
 if (act === 'toggle-drone-upg') { uiState.showDroneUpgrades = !uiState.showDroneUpgrades; renderAll(); return; }
 if (act === 'inspect-part') { uiState.modalItem = { type: 'part', id }; renderAll(); return; }
 if (act === 'inspect-junk') { uiState.modalItem = { type: 'junk', id }; renderAll(); return; }
 if (act === 'close-modal') { closeDetailModal(); return; }
 if (act === 'toggle-holo') {
 if (global.AvatarStage && typeof global.AvatarStage.toggleForceSolid === 'function') global.AvatarStage.toggleForceSolid();
 renderAll();
 return;
 }

 let res = null;
 if (act === 'deploy') res = E.deployDrone(id);
 else if (act === 'claim') res = E.claimDroneRewards();
 else if (act === 'upg-drone') res = E.upgradeDroneStat(id);
 else if (act === 'salvage-all') res = E.salvageAllJunk();
 else if (act === 'salvage-one') res = E.salvageJunk(id, 1);
 else if (act === 'salvage-stack') { res = E.salvageJunk(id); closeDetailModal(); }
 else if (act === 'equip-part') res = E.equipPart(id);
 else if (act === 'unequip-cat') res = E.unequipCategory(id);
 else if (act === 'equip-apex') res = E.equipApexCore('MX-00');
 else if (act === 'unequip-apex') res = E.unequipApexCore();
 else if (act === 'awaken-ultra') res = E.awakenMythicUltra();
 else if (act === 'toggle-mythic-lock') res = E.toggleMythicLock(id);
 else if (act === 'deconstruct') { res = E.deconstructPart(id); if (res && res.ok && !(E.getState().inventory[id] > 0)) closeDetailModal(); }
 else if (act === 'repair-all') res = E.repairAllParts();
 else if (act === 'craft') res = E.craftSpecificRecipe(id);
 else if (act === 'equip-suit') res = E.equipSuit(id);
 else if (act === 'toggle-decor') res = E.toggleDecor(id);
 else if (act === 'toggle-overdrive') res = E.toggleStageOverdrive();
 if (res) notify(res);
 }

 function isDroneTabVisible() {
 if (document.hidden) return false;
 const p = document.getElementById('pane-drone');
 return Boolean(p && p.classList.contains('active'));
 }

 function stopClock() {
 if (uiState.tickTimer) { clearInterval(uiState.tickTimer); uiState.tickTimer = null; }
 }

 function syncClock() {
 if (!isDroneTabVisible()) { stopClock(); return; }
 if (uiState.tickTimer) return;
 uiState.tickTimer = setInterval(() => {
 if (!isDroneTabVisible()) { stopClock(); return; }
 const E = eng();
 if (!E) return;
 const d = E.syncDroneState();
 const clockEl = document.getElementById('pbMissionClock');
 const batEl = document.getElementById('pbBatPct');
 if (batEl) batEl.textContent = Math.min(100, Math.round((d.battery / Math.max(1, d.maxBattery)) * 100)) + '%';
 if (d.activeExpedition && clockEl) {
 const rem = Math.max(0, Math.ceil((d.activeExpedition.endsAt - Date.now()) / 1000));
 if (rem === 0) {
 const pane = document.getElementById('pane-drone');
 if (!pane || !pane.querySelector('[data-pb-act="claim"]')) renderAll();
 } else {
 clockEl.textContent = fmtSec(rem);
 }
 }
 }, 1000);
 }

 function renderAll() {
 const E = eng(), D = db();
 if (!E || !D) return;
 const st = E.getState();
 const prog = E.getAssemblyProgress();
 const drone = E.syncDroneState(undefined, { silent: true });

 document.body.classList.toggle('pb-overdrive-on', Boolean(st.stageOverdriveEnabled && prog.hasMythicUltra));

 const pDrone = document.getElementById('pane-drone');
 const pUpg = document.getElementById('pane-upgrade');
 const pRoom = document.getElementById('pane-room');
 if (pDrone) pDrone.innerHTML = renderDronePane(E, D, st, prog, drone);
 if (pUpg) pUpg.innerHTML = renderUpgradePane(E, D, st, prog, drone);
 if (pRoom) pRoom.innerHTML = renderRoomPane(E, D, st, prog, drone);
 if (uiState.modalItem) renderDetailModal(E, D, st);
 syncClock();
 }

 function mount() {
 if (uiState.mounted) return true;
 if (!eng() || !db()) return false;
 injectStyles();
 ['pane-drone', 'pane-upgrade', 'pane-room'].forEach((id) => {
 const el = document.getElementById(id);
 if (el) {
 el.addEventListener('click', handleActionClick);
 el.addEventListener('change', (ev) => {
 const sel = ev.target.closest('[data-pb-act="room-theme"]');
 if (sel && typeof global.applyAmbienceTheme === 'function') global.applyAmbienceTheme(sel.value);
 });
 }
 });
 ensureModalEl().addEventListener('click', handleActionClick);

 uiState.unsub = eng().subscribe(() => renderAll());
 document.addEventListener('visibilitychange', () => {
 if (document.hidden) stopClock();
 else syncClock();
 });
 // Observe active tab class changes on #pane-drone to start/stop timer automatically
 const pDrone = document.getElementById('pane-drone');
 if (pDrone && typeof MutationObserver !== 'undefined') {
 new MutationObserver(() => syncClock()).observe(pDrone, { attributes: true, attributeFilter: ['class'] });
 }
 uiState.mounted = true;
 renderAll();
 return true;
 }

 function autoInit() {
 if (mount()) return;
 let tries = 0;
 const poll = setInterval(() => {
 tries += 1;
 if (mount() || tries > 40) clearInterval(poll);
 }, 100);
 }

 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoInit);
 else autoInit();

 global.NiraPhaseBUI = Object.freeze({
 VERSION,
 mount,
 renderAll,
 renderGeometrySvg,
 closeDetailModal
 });
})(typeof window !== 'undefined' ? window : globalThis);
// EOF_VERIFIED: nira_phase_b_ui_V3.3.4.js