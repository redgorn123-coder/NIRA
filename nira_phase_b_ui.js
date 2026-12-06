/* ============================================================================
 * NIRA — Personal Executive AI Avatar V3.3.5 (NIRA01 UI Shell & Tabs 2-3)
 * Delivery File : nira_phase_b_ui_V3.3.5.js (Runtime: nira_phase_b_ui.js)
 * Directive     : NIRA-SPEC-2026-V33-5-NIRA01-UI-OVERHAUL-01 (Batch 2/4)
 * Upgraded From : nira_phase_b_ui_V3.3.4.js (Modified-Only Stepwise)
 * Architecture  : Vanilla ES6+ IIFE | Scoped CSS (.pb-*) | 100% Inline SVG
 * Performance   : 60fps | Zero 1s syncDroneState | Timer Paused on hidden
 * Safety        : Playful Layer Only | Zero-PII | Strict Privilege Wall
 * ============================================================================ */
(function (global) {
  'use strict';

  const VERSION = '3.3.5';
  const STYLE_ID = 'nira-phase-b-styles';
  const MODAL_ID = 'pbDetailModal';
  const SUBVIEW_ID = 'pbSubViewOverlay';
  const CAT_LABELS = Object.freeze({ core: 'แกนพลังงาน', head: 'ส่วนหัว', memory: 'ความทรงจำ', limb: 'แขน-ขา', sensor: 'เซนเซอร์', apex: 'เอเพ็กซ์' });
  const STAT_TH = Object.freeze({
    maxEnergyPct: 'พลังงานสูงสุด', droneRechargePct: 'ชาร์จแบตเร็ว', shardBonusPct: 'โบนัส Shards',
    droneSpeedPct: 'ความเร็วโดรน', wearResistPct: 'กันสึกหรอ', scanRadiusPct: 'รัศมีสแกน',
    rareDropPct: 'ดรอปหายาก', partBonusAmplifyPct: 'ขยายบัฟชิ้นส่วน', headWearResistPct: 'กันสึกหรอหัว', limbWearResistPct: 'กันสึกหรอแขน-ขา'
  });

  const uiState = {
    invMode: 'parts',       // 'parts' | 'junk'
    catFilter: 'all',
    upgTab: 'diagram',      // 'diagram' | 'craft' | 'assembly'
    selectedZoneCat: 'core',// 'head' | 'core' | 'limb' | 'sensor' | 'memory'
    previewPartId: null,
    fusionSelected: [],     // up to 3 part IDs
    activeSubView: null,    // { name, payload }
    modalItem: null,        // { type: 'part'|'junk', id }
    toastMsg: '',
    toastErr: false,
    toastTimer: null,
    tickTimer: null,
    tickCount: 0,
    expEndsAt: 0,
    cachedBat: 0,
    cachedMaxBat: 100,
    cachedRatePerSec: 0,
    cachedStatus: 'idle',
    mounted: false,
    unsub: null
  };

  function eng() { return global.NiraPhaseBEngine && global.NiraPhaseBEngine.instance; }
  function db() { return global.NiraPhaseBEngine && global.NiraPhaseBEngine.Database; }
  function views() { return global.NiraPhaseBViews || null; }
  function esc(s) { return String(s == null ? '' : s).split('&').join('&amp;').split('<').join('&lt;').split('>').join('&gt;').split('"').join('&quot;'); }
  function fmtSec(sec) {
    const s = Math.max(0, Math.ceil(Number(sec) || 0));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    return (h > 0 ? String(h).padStart(2, '0') + ':' : '') + String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  // ============================================================================
  // Scoped CSS (.pb-* ONLY — Zero Collision with Home Shell)
  // ============================================================================
  const SCOPED_CSS = `
.pb-root{display:flex;flex-direction:column;gap:8px;color:#e6f2ff;font-size:11.5px;user-select:none;padding-bottom:8px}
.pb-resbar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:5px;padding:7px 10px;border-radius:13px;background:rgba(8,19,36,.9);border:1px solid rgba(56,189,248,.3);font-variant-numeric:tabular-nums}
.pb-pill{display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:999px;background:rgba(15,32,56,.92);border:1px solid rgba(125,211,252,.24);font-size:10px;font-weight:700;color:#bae6fd;white-space:nowrap}
.pb-pill-gold{border-color:rgba(245,158,11,.55);color:#fde68a}
.pb-pill-kit{border-color:rgba(16,185,129,.55);color:#6ee7b7}
.pb-pill-red{border-color:rgba(239,68,68,.55);color:#fca5a5}
.pb-pill-ultra{border-color:rgba(251,191,36,.75);color:#fef08a;background:linear-gradient(135deg,rgba(255,30,86,.38),rgba(251,191,36,.26))}
.pb-toast{padding:6px 10px;border-radius:10px;background:rgba(14,42,74,.95);border:1px solid rgba(56,189,248,.55);color:#e0f2fe;font-size:10.6px;font-weight:600;text-align:center}
.pb-toast-err{background:rgba(69,10,10,.92);border-color:rgba(239,68,68,.65);color:#fecaca}
.pb-card{background:rgba(10,22,40,.88);border:1px solid rgba(125,211,252,.22);border-radius:15px;padding:10px;display:flex;flex-direction:column;gap:8px}
.pb-head{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:12px;font-weight:700;color:#7dd3fc}
.pb-sub{font-size:10px;color:#9bb4d0;line-height:1.4}
.pb-bay{position:relative;display:grid;grid-template-columns:1fr 120px 1fr;align-items:center;gap:6px;padding:10px 8px;border-radius:15px;background:radial-gradient(ellipse at 50% 62%,rgba(56,189,248,.24),rgba(6,13,26,.95) 72%);border:1px solid rgba(56,189,248,.36);overflow:hidden}
.pb-bay-stat{display:flex;flex-direction:column;gap:3px;padding:7px 8px;border-radius:11px;background:rgba(6,15,29,.8);border:1px solid rgba(125,211,252,.22)}
.pb-bay-lbl{font-size:9px;color:#7da0c4;text-transform:uppercase;letter-spacing:.3px}
.pb-bay-val{font-size:12px;font-weight:800;color:#e0f2fe;font-variant-numeric:tabular-nums}
.pb-bay-stage{position:relative;height:104px;display:flex;align-items:center;justify-content:center}
.pb-drone-svg{width:114px;height:100px;overflow:visible}
.pb-drone-hover{animation:pbFloat 2.8s ease-in-out infinite;transform-origin:60px 44px}
.pb-radar-ring{animation:pbSpin 9s linear infinite;transform-origin:60px 80px}
@keyframes pbFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes pbSpin{to{transform:rotate(360deg)}}
@keyframes pbSpinRev{to{transform:rotate(-360deg)}}
@keyframes pbMythicPulse{0%,100%{box-shadow:0 0 8px rgba(239,68,68,.45),inset 0 0 8px rgba(239,68,68,.2)}50%{box-shadow:0 0 16px rgba(239,68,68,.85),inset 0 0 12px rgba(239,68,68,.38)}}
@keyframes pbUltraBorder{to{transform:rotate(360deg)}}
.pb-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:7px 11px;border-radius:999px;border:1px solid rgba(56,189,248,.42);background:rgba(14,34,62,.92);color:#e0f2fe;font-size:10.6px;font-weight:700;cursor:pointer;white-space:nowrap;transition:transform .12s,opacity .15s}
.pb-btn:active{transform:scale(.96)}
.pb-btn:disabled{opacity:.42;cursor:not-allowed}
.pb-btn-deploy{width:100%;padding:10px 14px;border-radius:13px;border:1px solid rgba(125,211,252,.65);background:linear-gradient(135deg,#0284c7,#2563eb 60%,#0ea5e9);color:#fff;font-size:12px;font-weight:800;letter-spacing:.3px;box-shadow:0 0 18px rgba(56,189,248,.42)}
.pb-btn-claim{background:linear-gradient(135deg,#059669,#10b981);border-color:#6ee7b7;box-shadow:0 0 18px rgba(16,185,129,.52)}
.pb-btn-ultra{background:linear-gradient(135deg,#ff1e56,#f59e0b);border-color:#fde68a;color:#fff;box-shadow:0 0 16px rgba(255,30,86,.48)}
.pb-btn-danger{background:rgba(127,29,29,.65);border-color:rgba(248,113,113,.6);color:#fecaca}
.pb-btn-sm{padding:4px 8px;font-size:9.8px;border-radius:8px}
.pb-row{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}
.pb-tabs{display:flex;gap:5px;flex-wrap:wrap;align-items:center}
.pb-chip{padding:4px 9px;border-radius:999px;font-size:10px;font-weight:700;background:rgba(10,22,40,.88);border:1px solid rgba(125,211,252,.22);color:#9bb4d0;cursor:pointer}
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
.pb-gcard-sel{outline:2px solid #fff;outline-offset:1px}
.pb-gc-top{width:100%;display:flex;align-items:center;justify-content:space-between;font-size:8.2px;font-weight:700;color:#94b8dc;line-height:1}
.pb-gc-svg{width:44px;height:44px;display:flex;align-items:center;justify-content:center}
.pb-gc-bot{width:100%;display:flex;align-items:flex-end;justify-content:space-between;gap:2px;line-height:1}
.pb-gc-rar{font-size:7.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pb-gc-qty{font-size:8.4px;font-weight:800;color:#fff;font-variant-numeric:tabular-nums}
.pb-eq-dot{width:6px;height:6px;border-radius:50%;background:#10b981;box-shadow:0 0 6px #10b981;display:inline-block}
.pb-ultra-ring-cw{animation:pbSpin 7s linear infinite;transform-origin:32px 32px}
.pb-ultra-ring-ccw{animation:pbSpinRev 5s linear infinite;transform-origin:32px 32px}
.pb-bar{width:100%;height:6px;border-radius:999px;background:rgba(125,211,252,.14);overflow:hidden}
.pb-bar-fill{height:100%;border-radius:999px;background:linear-gradient(90deg,#38bdf8,#10b981);transition:width .25s ease}
.pb-bar-warn{background:linear-gradient(90deg,#f59e0b,#ef4444)}
.pb-diagram{position:relative;display:grid;grid-template-columns:1fr 94px 1fr;gap:6px;align-items:center;padding:8px 6px;border-radius:14px;background:radial-gradient(ellipse at 50% 50%,rgba(56,189,248,.16),rgba(6,13,26,.95) 75%);border:1px solid rgba(56,189,248,.3)}
.pb-diag-col{display:flex;flex-direction:column;gap:8px}
.pb-node{display:flex;flex-direction:column;gap:3px;padding:6px 7px;border-radius:10px;background:rgba(8,19,36,.88);border:1px solid rgba(125,211,252,.24);cursor:pointer;text-align:left}
.pb-node.pb-active{border-color:#38bdf8;box-shadow:0 0 10px rgba(56,189,248,.35);background:rgba(14,42,76,.9)}
.pb-node-warn{border-color:rgba(245,158,11,.65)}
.pb-node-ttl{font-size:9.4px;font-weight:800;color:#7dd3fc;display:flex;justify-content:space-between}
.pb-node-val{font-size:10px;font-weight:700;color:#e0f2fe;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pb-silhouette{width:92px;height:152px;display:block;margin:0 auto}
.pb-diff{padding:8px 10px;border-radius:12px;background:rgba(5,13,26,.9);border:1px solid rgba(56,189,248,.32);display:flex;flex-direction:column;gap:5px}
.pb-diff-row{display:flex;justify-content:space-between;align-items:center;font-size:10.4px;font-variant-numeric:tabular-nums}
.pb-delta-pos{color:#34d399;font-weight:800}
.pb-delta-neg{color:#f87171;font-weight:800}
.pb-dual-act{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.pb-slot-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}
.pb-slot{padding:7px 8px;border-radius:11px;background:rgba(6,13,25,.88);border:1px solid rgba(125,211,252,.2);display:flex;flex-direction:column;gap:4px}
.pb-slot-apex{border-color:rgba(251,191,36,.68);background:linear-gradient(135deg,rgba(69,10,24,.78),rgba(20,14,10,.92));grid-column:1/-1}
.pb-list{display:flex;flex-direction:column;gap:6px}
.pb-item{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 9px;border-radius:11px;background:rgba(6,13,25,.88);border:1px solid rgba(125,211,252,.18)}
.pb-item-info{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.pb-item-ttl{font-size:10.8px;font-weight:700;color:#e0f2fe}
.pb-item-sub{font-size:9.4px;color:#8cb0d4}
.pb-fusion-bar{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.pb-fusion-slot{height:58px;border-radius:10px;border:1.5px dashed rgba(125,211,252,.35);background:rgba(5,12,24,.85);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:9px;color:#7da0c4;cursor:pointer}
.pb-fusion-slot.pb-filled{border-style:solid;border-color:#38bdf8;color:#e0f2fe}
.pb-modal-bg,.pb-subview-bg{position:fixed;inset:0;z-index:92;background:rgba(2,6,14,.84);backdrop-filter:blur(6px);display:none;align-items:center;justify-content:center;padding:12px}
.pb-modal-bg.pb-open,.pb-subview-bg.pb-open{display:flex}
.pb-modal,.pb-subview-box{width:100%;max-width:380px;max-height:86dvh;overflow-y:auto;background:#0a1527;border:1.5px solid rgba(56,189,248,.5);border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:10px;box-shadow:0 16px 44px rgba(0,0,0,.7);color:#e6f2ff}
.pb-modal-hero{display:flex;align-items:center;gap:12px}
.pb-modal-svg{width:64px;height:64px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:rgba(5,12,24,.9);border:1.5px solid rgba(125,211,252,.35);flex-shrink:0}
.pb-stat-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:5px}
.pb-stat-box{padding:6px 8px;border-radius:10px;background:rgba(6,14,27,.84);border:1px solid rgba(125,211,252,.16);display:flex;justify-content:space-between;font-size:10px}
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
  // Inline SVG Library: 36 NIRA01 Standard Shapes + 12 Junk + Drone + Silhouette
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

  // All 36 NIRA01 Standard Geometries (exact match to geometric_ai_database.json) + 12 Junk
  const GEOM_SHAPES = Object.freeze({
    // Core: Tetrahedron, Cube, Octahedron, Dodecahedron, Icosahedron, Tesseract
    'C-01': '<polygon points="32,8 54,50 10,50"/><path d="M32,8 L32,36 M32,36 L10,50 M32,36 L54,50"/>',
    'C-02': '<rect x="14" y="18" width="28" height="28"/><polygon points="14,18 24,10 52,10 42,18"/><polygon points="42,18 52,10 52,38 42,46"/>',
    'C-03': '<polygon points="32,6 54,32 32,58 10,32"/><path d="M10,32 L54,32 M32,6 L22,32 L32,58 M32,6 L42,32 L32,58"/>',
    'C-04': '<polygon points="32,7 53,22 45,51 19,51 11,22"/><polygon points="32,17 44,26 39,42 25,42 20,26"/><path d="M32,7 L32,17 M53,22 L44,26 M45,51 L39,42 M19,51 L25,42 M11,22 L20,26"/>',
    'C-05': '<polygon points="32,6 54,19 54,45 32,58 10,45 10,19"/><polygon points="32,16 46,42 18,42"/><path d="M32,6 L32,16 M54,19 L46,42 M10,19 L18,42 M32,58 L46,42 M32,58 L18,42"/>',
    'C-06': '<rect x="10" y="10" width="44" height="44"/><rect x="21" y="21" width="22" height="22"/><path d="M10,10 L21,21 M54,10 L43,21 M10,54 L21,43 M54,54 L43,43"/>',
    // Head: Triangular Prism, Hexagon, Geodesic Sphere, Square Pyramid, Möbius Strip, Torus Ring
    'H-01': '<polygon points="22,12 42,12 54,48 10,48"/><polygon points="22,12 32,28 42,12"/><path d="M32,28 L32,48"/>',
    'H-02': '<polygon points="32,8 53,20 53,44 32,56 11,44 11,20"/><polygon points="32,18 44,25 44,39 32,46 20,39 20,25"/>',
    'H-03': '<circle cx="32" cy="32" r="23"/><ellipse cx="32" cy="32" rx="23" ry="9"/><ellipse cx="32" cy="32" rx="9" ry="23"/><polygon points="32,9 49,32 32,55 15,32"/>',
    'H-04': '<polygon points="32,8 54,44 32,56 10,44"/><path d="M32,8 L32,56 M10,44 L54,44 M32,8 L22,44 M32,8 L42,44"/>',
    'H-05': '<path d="M10,32 C10,14 26,14 32,32 C38,50 54,50 54,32 C54,14 38,14 32,32 C26,50 10,50 10,32 Z"/>',
    'H-06': '<circle cx="32" cy="32" r="22"/><circle cx="32" cy="32" r="11"/><ellipse cx="32" cy="32" rx="22" ry="7"/>',
    // Memory: Rhombus, Cylinder, Trapezoid, Diamond Polyhedron, Fractal Geometry, Klein Bottle
    'M-01': '<polygon points="32,7 55,32 32,57 9,32"/><polygon points="32,17 44,32 32,47 20,32"/>',
    'M-02': '<ellipse cx="32" cy="14" rx="16" ry="6"/><ellipse cx="32" cy="50" rx="16" ry="6"/><path d="M16,14 L16,50 M48,14 L48,50 M32,20 L32,44"/>',
    'M-03': '<polygon points="18,12 46,12 55,52 9,52"/><path d="M14,32 L50,32 M22,22 L42,22 M16,42 L48,42"/>',
    'M-04': '<polygon points="32,6 54,22 32,58 10,22"/><path d="M10,22 L54,22 M20,22 L32,6 L44,22 M20,22 L32,58 L44,22"/>',
    'M-05': '<polygon points="32,8 56,52 8,52"/><polygon points="32,52 44,30 20,30"/><polygon points="32,30 38,41 26,41"/>',
    'M-06': '<path d="M22,52 C10,44 12,18 28,12 C44,6 54,24 44,38 C36,48 24,42 28,28 C31,18 42,24 38,52 Z"/>',
    // Limb: Beveled Rod, Double Helix, Octagon, Cone, Gimbal Rings, Penrose Triangle
    'L-01': '<polygon points="24,10 40,10 44,18 44,46 40,54 24,54 20,46 20,18"/><path d="M20,18 L44,18 M20,46 L44,46 M32,10 L32,54"/>',
    'L-02': '<path d="M16,10 C48,18 16,32 48,40 C16,48 48,54 48,54"/><path d="M48,10 C16,18 48,32 16,40 C48,48 16,54 16,54"/>',
    'L-03': '<polygon points="22,8 42,8 56,22 56,42 42,56 22,56 8,42 8,22"/><polygon points="26,18 38,18 46,26 46,38 38,46 26,46 18,38 18,26"/>',
    'L-04': '<polygon points="32,8 52,48 12,48"/><ellipse cx="32" cy="48" rx="20" ry="6"/><circle cx="32" cy="8" r="2.8" fill="currentColor"/>',
    'L-05': '<circle cx="32" cy="32" r="22"/><ellipse cx="32" cy="32" rx="22" ry="8" transform="rotate(45 32 32)"/><ellipse cx="32" cy="32" rx="22" ry="8" transform="rotate(-45 32 32)"/><circle cx="32" cy="32" r="4" fill="currentColor"/>',
    'L-06': '<polygon points="32,7 56,51 8,51"/><polygon points="32,20 45,44 19,44"/><path d="M32,7 L19,44 M56,51 L32,20 M8,51 L45,44"/>',
    // Sensor: Equilateral Triangle, Crescent Arc, Pentagram, 3D Cross, Stellated Octahedron, Metatron's Cube
    'S-01': '<polygon points="32,8 54,50 10,50"/><circle cx="32" cy="36" r="6"/><circle cx="32" cy="36" r="2" fill="currentColor"/>',
    'S-02': '<path d="M44,14 A22,22 0 1,0 44,50 A16,16 0 1,1 44,14 Z"/><circle cx="42" cy="32" r="3" fill="currentColor"/>',
    'S-03': '<polygon points="32,7 40,26 58,26 43,38 49,56 32,45 15,56 21,38 6,26 24,26"/>',
    'S-04': '<polygon points="26,8 38,8 38,26 56,26 56,38 38,38 38,56 26,56 26,38 8,38 8,26 26,26"/><circle cx="32" cy="32" r="5"/>',
    'S-05': '<polygon points="32,6 54,46 10,46"/><polygon points="32,58 54,18 10,18"/><circle cx="32" cy="32" r="5"/>',
    'S-06': '<polygon points="32,6 54,19 54,45 32,58 10,45 10,19"/><polygon points="32,6 54,45 10,45"/><polygon points="32,58 54,19 10,19"/><circle cx="32" cy="32" r="5"/>',
    // Tier 5: 5 Crimson Mythic
    'C-07': '<polygon points="32,4 39,23 59,23 43,35 49,56 32,43 15,56 21,35 5,23 25,23"/><polygon points="32,14 48,44 16,44"/><circle cx="32" cy="32" r="5" fill="currentColor"/>',
    'H-07': '<circle cx="32" cy="32" r="23"/><ellipse cx="32" cy="32" rx="23" ry="10"/><ellipse cx="32" cy="32" rx="23" ry="10" transform="rotate(60 32 32)"/><ellipse cx="32" cy="32" rx="23" ry="10" transform="rotate(-60 32 32)"/><circle cx="32" cy="32" r="5" fill="currentColor"/>',
    'M-07': '<rect x="8" y="8" width="48" height="48"/><rect x="17" y="17" width="30" height="30"/><rect x="25" y="25" width="14" height="14"/><path d="M8,8 L25,25 M56,8 L39,25 M8,56 L25,39 M56,56 L39,39"/>',
    'L-07': '<polygon points="32,6 57,52 7,52"/><polygon points="32,18 46,45 18,45"/><path d="M32,6 L18,45 M57,52 L32,18 M7,52 L46,45"/>',
    'S-07': '<polygon points="32,6 54,19 54,45 32,58 10,45 10,19"/><polygon points="32,6 54,45 10,45"/><polygon points="32,58 54,19 10,19"/><circle cx="32" cy="32" r="6"/><circle cx="32" cy="14" r="3"/><circle cx="32" cy="50" r="3"/>',
    // Tier 6: Mythic Ultra MX-00 (4D Eclipse Hyper-Dodecahedron + Dual Counter-Rotating Aura Rings)
    'MX-00': '<g class="pb-ultra-ring-cw"><circle cx="32" cy="32" r="29" stroke="#fbbf24" stroke-dasharray="6 4" stroke-width="1.4"/></g><g class="pb-ultra-ring-ccw"><circle cx="32" cy="32" r="24" stroke="#ff1e56" stroke-dasharray="4 3" stroke-width="1.4"/></g><polygon points="32,11 49,21 43,45 21,45 15,21" stroke="#fbbf24" stroke-width="1.8"/><polygon points="32,53 49,43 43,19 21,19 15,43" stroke="#ff1e56" stroke-width="1.6"/><circle cx="32" cy="32" r="5" fill="#fbbf24" stroke="#ff1e56" stroke-width="1.5"/>',
    // 12 Junk Items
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
    const color = meta ? meta.color : (itemId && itemId.startsWith('JR-') ? '#fbbf24' : '#94a3b8');
    const sz = size || 42;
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

  function renderSilhouetteSvg(activeCat) {
    const c = (k) => activeCat === k ? '#fbbf24' : '#38bdf8';
    return '<svg class="pb-silhouette" viewBox="0 0 100 165" fill="none">' +
      '<ellipse cx="50" cy="154" rx="34" ry="7" stroke="#38bdf8" stroke-opacity=".55" stroke-width="1.5"/>' +
      '<circle cx="50" cy="24" r="14" stroke="' + c('head') + '" stroke-width="2" fill="rgba(56,189,248,.1)"/>' +
      '<path d="M35,44 L65,44 L60,92 L40,92 Z" stroke="' + c('core') + '" stroke-width="2" fill="rgba(56,189,248,.12)"/>' +
      '<polygon points="50,54 57,65 50,76 43,65" fill="' + c('core') + '" fill-opacity=".5" stroke="' + c('core') + '"/>' +
      '<path d="M34,46 L18,86 L24,90 L38,58 M66,46 L82,86 L76,90 L62,58" stroke="' + c('limb') + '" stroke-width="2"/>' +
      '<path d="M41,94 L35,148 L45,148 L49,102 M59,94 L65,148 L55,148 L51,102" stroke="' + c('sensor') + '" stroke-width="2"/>' +
      '<line x1="6" y1="24" x2="35" y2="24" stroke="' + c('head') + '" stroke-dasharray="3 2"/>' +
      '<line x1="65" y1="65" x2="94" y2="65" stroke="' + c('core') + '" stroke-dasharray="3 2"/>' +
      '<line x1="6" y1="84" x2="21" y2="84" stroke="' + c('limb') + '" stroke-dasharray="3 2"/>' +
      '<line x1="63" y1="126" x2="94" y2="126" stroke="' + c('sensor') + '" stroke-dasharray="3 2"/>' +
    '</svg>';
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
    if (typeof global.showToast === 'function') { try { global.showToast(msg); } catch (_) {} }
    renderAll();
  }

  function renderResourceBar(st, prog, drone) {
    const toastHtml = uiState.toastMsg
      ? '<div class="pb-toast' + (uiState.toastErr ? ' pb-toast-err' : '') + '">' + esc(uiState.toastMsg) + '</div>' : '';
    return '<div class="pb-resbar">' +
      '<span class="pb-pill pb-pill-gold">Shards: ' + Number(st.dataShards || 0).toLocaleString() + '</span>' +
      '<span class="pb-pill pb-pill-kit">Kit: ' + Number(st.nanoRepairKits || 0) + '</span>' +
      '<span class="pb-pill">ร่าง ' + prog.count + '/30</span>' +
      '<span class="pb-pill pb-pill-red">Mythic ' + prog.mythicCount + '/5</span>' +
      (prog.hasMythicUltra ? '<span class="pb-pill pb-pill-ultra">MX-00</span>' : '<span class="pb-pill">แบต ' + Math.floor(drone.battery) + '/' + Math.floor(drone.maxBattery) + '</span>') +
    '</div>' + toastHtml;
  }

  // ============================================================================
  // TAB 2: DRONE BAY MAIN + 4-COLUMN INVENTORY (#pane-drone — Ref image_962597e1.jpg)
  // ============================================================================
  function renderDronePane(E, D, st, prog, drone) {
    const exp = drone.activeExpedition;
    const remSec = exp ? Math.max(0, Math.ceil((exp.endsAt - Date.now()) / 1000)) : 0;
    const isCompleted = exp && remSec === 0;
    const leftVal = exp ? (isCompleted ? 'เสร็จสิ้น!' : fmtSec(remSec)) : (drone.status === 'recharging' ? 'กำลังชาร์จ' : 'พร้อมบิน');
    const batPct = Math.min(100, Math.round((drone.battery / Math.max(1, drone.maxBattery)) * 100));
    const sensors = (st.drone.equippedSensors || [null, null]).filter(Boolean);

    let mainBtn = '<button type="button" class="pb-btn pb-btn-deploy" data-pb-act="open-sub" data-pb-id="zone-select">ส่งโดรนสำรวจ (Deploy Drone)</button>';
    if (isCompleted) {
      mainBtn = '<button type="button" class="pb-btn pb-btn-deploy pb-btn-claim" data-pb-act="claim">รับรางวัลภารกิจ (Claim Rewards)</button>';
    } else if (exp) {
      mainBtn = '<button type="button" class="pb-btn pb-btn-deploy" disabled>โดรนกำลังสำรวจ ' + esc(exp.zoneId) + ' (' + fmtSec(remSec) + ')</button>';
    }

    const junkEntries = Object.entries(st.inventoryJunk || {}).filter(([, c]) => c > 0);
    const junkTotal = junkEntries.reduce((a, [, c]) => a + c, 0);
    const stdJunkCount = junkEntries.reduce((a, [id, c]) => { const j = D.getJunk(id); return a + (j && !j.isRare ? c : 0); }, 0);
    let gridHtml = '';

    if (uiState.invMode === 'parts') {
      const owned = D.parts.filter((p) => (st.inventory[p.id] || 0) > 0 && (uiState.catFilter === 'all' || p.category === uiState.catFilter));
      gridHtml = !owned.length
        ? '<div class="pb-sub" style="text-align:center;padding:12px;">ยังไม่มีชิ้นส่วนในหมวดนี้ ส่งโดรนออกสำรวจได้เลยค่ะ</div>'
        : '<div class="pb-grid4">' + owned.map((p) => {
            const qty = st.inventory[p.id] || 0, eq = E.isPartEquipped(p.id), meta = D.RARITY_META[p.rarity];
            const lockedM = p.rarity === 'mythic' && !st.mythicUnlockFlags[p.id];
            const inner =
              '<div class="pb-gc-top"><span>' + (eq ? '<span class="pb-eq-dot"></span> ' : '') + (lockedM ? renderLockIcon(true) : esc(p.id)) + '</span><span>' + renderCatIcon(p.category) + '</span></div>' +
              '<div class="pb-gc-svg">' + renderGeometrySvg(p.id, p.rarity, 40) + '</div>' +
              '<div class="pb-gc-bot"><span class="pb-gc-rar" style="color:' + meta.color + '">' + esc(meta.label) + '</span><span class="pb-gc-qty">x' + qty + '</span></div>';
            if (p.rarity === 'mythic_ultra') return '<button type="button" class="pb-gcard pb-gcard-mythic_ultra" data-pb-act="inspect-part" data-pb-id="' + p.id + '"><div class="pb-gcard-inner">' + inner + '</div></button>';
            return '<button type="button" class="pb-gcard pb-gcard-' + p.rarity + '" data-pb-act="inspect-part" data-pb-id="' + p.id + '">' + inner + '</button>';
          }).join('') + '</div>';
    } else {
      gridHtml = !junkEntries.length
        ? '<div class="pb-sub" style="text-align:center;padding:12px;">คลังขยะสะอาดเรียบร้อยค่ะ ไม่มีชิ้นส่วนขยะค้างอยู่</div>'
        : '<div class="pb-grid4">' + junkEntries.map(([jId, qty]) => {
            const j = D.getJunk(jId); if (!j) return '';
            const cls = j.isRare ? 'pb-gcard pb-gcard-rarejunk' : 'pb-gcard pb-gcard-junk';
            return '<button type="button" class="' + cls + '" data-pb-act="inspect-junk" data-pb-id="' + j.id + '">' +
              '<div class="pb-gc-top"><span>' + esc(j.id) + '</span><span>+' + j.salvageShards + '</span></div>' +
              '<div class="pb-gc-svg">' + renderGeometrySvg(j.id, null, 38) + '</div>' +
              '<div class="pb-gc-bot"><span class="pb-gc-rar" style="color:' + (j.isRare ? '#fbbf24' : '#94a3b8') + '">' + (j.isRare ? 'Rare Junk' : 'Junk') + '</span><span class="pb-gc-qty">x' + qty + '</span></div>' +
            '</button>';
          }).join('') + '</div>';
    }

    const catChips = uiState.invMode === 'parts'
      ? '<div class="pb-tabs">' + ['all', 'core', 'head', 'memory', 'limb', 'sensor', 'apex'].map((c) =>
          '<button type="button" class="pb-chip' + (uiState.catFilter === c ? ' pb-active' : '') + '" data-pb-act="cat-filter" data-pb-id="' + c + '">' + (c === 'all' ? 'ทั้งหมด' : CAT_LABELS[c]) + '</button>'
        ).join('') + '</div>'
      : '<div class="pb-row"><span class="pb-sub">ขยะทั่วไป ' + stdJunkCount + ' ชิ้น (แปลง 5 ชิ้น = 1 Nano-Repair Kit)</span>' +
        '<button type="button" class="pb-btn pb-btn-sm pb-btn-claim" data-pb-act="craft-kit-junk"' + (stdJunkCount >= 5 ? '' : ' disabled') + '>แปลง 5 ขยะ → Kit</button></div>';

    return '<div class="pb-root">' +
      renderResourceBar(st, prog, drone) +
      '<div class="pb-bay">' +
        '<div class="pb-bay-stat"><span class="pb-bay-lbl">สถานะภารกิจ</span><span class="pb-bay-val" id="pbMissionClock">' + esc(leftVal) + '</span><span class="pb-bay-lbl">' + esc(exp ? exp.zoneId : 'Radar Lv.' + st.drone.levels.radar) + '</span></div>' +
        '<div class="pb-bay-stage">' + renderDroneBaySvg(isCompleted ? 'completed' : drone.status) + '</div>' +
        '<div class="pb-bay-stat"><span class="pb-bay-lbl">แบตเตอรี่ &amp; เซนเซอร์</span><span class="pb-bay-val" id="pbBatPct">' + batPct + '%</span><span class="pb-bay-lbl">Sensor ' + sensors.length + '/2</span></div>' +
      '</div>' +
      '<div class="pb-dual-act">' +
        '<button type="button" class="pb-btn" data-pb-act="open-sub" data-pb-id="drone-upgrade">อัปเกรดโดรน</button>' +
        '<button type="button" class="pb-btn" data-pb-act="open-sub" data-pb-id="sensor-select" data-pb-slot="0">เซนเซอร์โดรน (' + sensors.length + '/2)</button>' +
      '</div>' +
      mainBtn +
      '<div class="pb-card">' +
        '<div class="pb-row">' +
          '<div class="pb-tabs">' +
            '<button type="button" class="pb-chip' + (uiState.invMode === 'parts' ? ' pb-active' : '') + '" data-pb-act="inv-mode" data-pb-id="parts">คลังชิ้นส่วน</button>' +
            '<button type="button" class="pb-chip' + (uiState.invMode === 'junk' ? ' pb-active' : '') + '" data-pb-act="inv-mode" data-pb-id="junk">คลังขยะ (' + junkTotal + ')</button>' +
          '</div>' +
          '<button type="button" class="pb-btn pb-btn-sm" data-pb-act="salvage-all"' + (junkTotal ? '' : ' disabled') + '>ย่อยขยะทั้งหมด</button>' +
        '</div>' +
        catChips + gridHtml +
      '</div>' +
    '</div>';
  }

  // ============================================================================
  // TAB 3: DIAGRAM 4-ZONE, STAT DIFF, REPAIR KIT, 10 RECIPES, 3-TO-1 & MX-00
  // ============================================================================
  function renderUpgradePane(E, D, st, prog, drone) {
    const subTabs = '<div class="pb-tabs">' +
      '<button type="button" class="pb-chip' + (uiState.upgTab === 'diagram' ? ' pb-active' : '') + '" data-pb-act="upg-tab" data-pb-id="diagram">ผังตัวละคร &amp; ซ่อม</button>' +
      '<button type="button" class="pb-chip' + (uiState.upgTab === 'craft' ? ' pb-active' : '') + '" data-pb-act="upg-tab" data-pb-id="craft">คราฟต์ 10 สูตร &amp; หลอม 3:1</button>' +
      '<button type="button" class="pb-chip' + (uiState.upgTab === 'assembly' ? ' pb-active' : '') + '" data-pb-act="upg-tab" data-pb-id="assembly">ร่าง ' + prog.count + '/30 &amp; MX-00</button>' +
    '</div>';

    let bodyHtml = '';
    if (uiState.upgTab === 'diagram') {
      const selCat = uiState.selectedZoneCat;
      const nodeCard = (cat, title) => {
        const pId = st.equippedParts[cat], p = pId ? D.getPart(pId) : null;
        const dur = p ? Math.round(Number(st.partDurability[pId] ?? 100)) : 100;
        const cls = 'pb-node' + (selCat === cat ? ' pb-active' : '') + (p && dur < 75 ? ' pb-node-warn' : '');
        return '<button type="button" class="' + cls + '" data-pb-act="sel-zone-cat" data-pb-id="' + cat + '">' +
          '<div class="pb-node-ttl"><span>' + title + '</span><span>' + (p ? dur + '%' : 'ว่าง') + '</span></div>' +
          '<div class="pb-node-val">' + esc(p ? p.id + ' ' + p.name : 'แตะเพื่อติดตั้ง') + '</div>' +
          (p ? '<div class="pb-bar"><div class="pb-bar-fill' + (dur < 75 ? ' pb-bar-warn' : '') + '" style="width:' + dur + '%"></div></div>' : '') +
        '</button>';
      };

      const ownedInCat = D.parts.filter((p) => p.category === selCat && (st.inventory[p.id] || 0) > 0);
      const activePreview = (uiState.previewPartId && ownedInCat.some((p) => p.id === uiState.previewPartId))
        ? uiState.previewPartId : (ownedInCat[0] ? ownedInCat[0].id : null);
      const diff = activePreview ? E.getPartStatDiff(activePreview) : null;
      let diffRows = '<div class="pb-sub">เลือกชิ้นส่วนด้านล่างเพื่อเปรียบเทียบค่าพลังก่อนติดตั้ง</div>';
      if (diff) {
        const ks = Object.keys(diff.delta);
        diffRows = ks.length ? ks.map((k) => {
          const dVal = diff.delta[k];
          const cls = dVal > 0 ? 'pb-delta-pos' : (dVal < 0 ? 'pb-delta-neg' : '');
          return '<div class="pb-diff-row"><span>' + esc(STAT_TH[k] || k) + '</span><span>' + diff.current[k] + '% → <b>' + diff.next[k] + '%</b> <span class="' + cls + '">(' + (dVal >= 0 ? '+' : '') + dVal + '%)</span></span></div>';
        }).join('') : '<div class="pb-sub">ค่าพลังคงเดิม</div>';
      }

      const damagedCount = Object.keys(st.partDurability || {}).filter((id) => ((st.inventory[id] || 0) > 0 || E.isPartEquipped(id)) && Number(st.partDurability[id]) < 100).length;
      const canUseKit = damagedCount > 0 && (st.nanoRepairKits || 0) >= damagedCount;
      const eqCur = activePreview && st.equippedParts[selCat] === activePreview;

      const candHtml = !ownedInCat.length
        ? '<div class="pb-sub">ยังไม่มีชิ้นส่วนหมวด ' + CAT_LABELS[selCat] + ' ในคลัง</div>'
        : '<div class="pb-tabs">' + ownedInCat.map((p) =>
            '<button type="button" class="pb-chip' + (activePreview === p.id ? ' pb-active' : '') + '" data-pb-act="preview-part" data-pb-id="' + p.id + '">' + esc(p.id + ' ' + p.name) + (st.equippedParts[selCat] === p.id ? ' ✓' : '') + '</button>'
          ).join('') + '</div>';

      bodyHtml = '<div class="pb-diagram">' +
        '<div class="pb-diag-col">' + nodeCard('head', 'ประมวลผล (Head)') + nodeCard('limb', 'แขน-ขา (Limb)') + '</div>' +
        renderSilhouetteSvg(selCat) +
        '<div class="pb-diag-col">' + nodeCard('core', 'แกนกลาง (Core)') + nodeCard('sensor', 'เซนเซอร์ (Sensor)') + '</div>' +
      '</div>' +
      '<div class="pb-row"><span class="pb-sub">สล็อตความทรงจำ (Back): ' + esc(st.equippedParts.memory || 'ว่าง') + '</span>' +
        '<button type="button" class="pb-chip' + (selCat === 'memory' ? ' pb-active' : '') + '" data-pb-act="sel-zone-cat" data-pb-id="memory">จัดการ Memory</button></div>' +
      '<div class="pb-diff">' +
        '<div class="pb-head"><span>เปรียบเทียบค่าพลัง (Stat Diff — ' + CAT_LABELS[selCat] + ')</span>' +
          (activePreview && !eqCur ? '<button type="button" class="pb-btn pb-btn-sm pb-btn-claim" data-pb-act="equip-part" data-pb-id="' + activePreview + '">ติดตั้ง ' + esc(activePreview) + '</button>' : '') +
        '</div>' +
        candHtml + diffRows +
      '</div>' +
      '<div class="pb-dual-act">' +
        '<button type="button" class="pb-btn pb-btn-claim" data-pb-act="' + (canUseKit ? 'repair-kit' : 'repair-all') + '"' + (damagedCount ? '' : ' disabled') + '>' +
          (damagedCount ? (canUseKit ? 'ซ่อมด้วย Kit (x' + damagedCount + ')' : 'ซ่อมทั้งหมด (120 Shards)') : 'ความทนทานเต็ม 100%') +
        '</button>' +
        '<button type="button" class="pb-btn" data-pb-act="upg-tab" data-pb-id="craft">อัปเกรด/หลอมชิ้นส่วน</button>' +
      '</div>';
    } else if (uiState.upgTab === 'craft') {
      // 3-to-1 Tier Fusion Section
      const sel = uiState.fusionSelected;
      const firstP = sel[0] ? D.getPart(sel[0]) : null;
      const rule = firstP ? D.fusionRules[firstP.rarity] : null;
      const slotsHtml = [0, 1, 2].map((i) => {
        const id = sel[i], p = id ? D.getPart(id) : null;
        return '<button type="button" class="pb-fusion-slot' + (p ? ' pb-filled' : '') + '" data-pb-act="fusion-remove" data-pb-id="' + i + '">' +
          (p ? renderGeometrySvg(p.id, p.rarity, 26) + '<span>' + esc(p.id) + '</span>' : '<span>สล็อต ' + (i + 1) + '</span>') +
        '</button>';
      }).join('');

      const fusableParts = D.parts.filter((p) => {
        if (!p.countsTowardAssembly || !D.fusionRules[p.rarity]) return false;
        if (firstP && (p.category !== firstP.category || p.rarity !== firstP.rarity)) return false;
        const usedInSel = sel.filter((x) => x === p.id).length;
        return E.getAvailablePartCount(p.id) - usedInSel > 0;
      });

      const fusionPoolHtml = !fusableParts.length
        ? '<div class="pb-sub">ไม่มีชิ้นส่วนว่างที่ตรงเงื่อนไขหลอมรวม (ต้องเป็นหมวดและระดับเดียวกัน 3 ชิ้น)</div>'
        : '<div class="pb-tabs">' + fusableParts.map((p) => {
            const left = E.getAvailablePartCount(p.id) - sel.filter((x) => x === p.id).length;
            return '<button type="button" class="pb-chip" data-pb-act="fusion-add" data-pb-id="' + p.id + '">' + esc(p.id) + ' (' + p.rarity + ') x' + left + '</button>';
          }).join('') + '</div>';

      const recipesHtml = D.recipes.map((r) => {
        const out = D.getPart(r.outputPartId);
        let ok = st.dataShards >= r.shardCost;
        const matStr = Object.entries(r.materials).map(([mId, req]) => {
          const sp = E.getAvailablePartCount(mId); if (sp < req) ok = false;
          return mId + ' (' + sp + '/' + req + ')';
        }).join(' + ');
        return '<div class="pb-item">' + renderGeometrySvg(out.id, out.rarity, 30) +
          '<div class="pb-item-info"><div class="pb-item-ttl">' + esc(out.id + ' ' + out.name) + '</div><div class="pb-item-sub">ว่าง: ' + esc(matStr) + ' • ' + r.shardCost + ' Shards</div></div>' +
          '<button type="button" class="pb-btn pb-btn-sm" data-pb-act="craft" data-pb-id="' + r.id + '"' + (ok ? '' : ' disabled') + '>คราฟต์</button></div>';
      }).join('');

      bodyHtml = '<div class="pb-card">' +
        '<div class="pb-head"><span>หลอมรวม 3-to-1 Tier Fusion</span><span class="pb-sub">' + (rule ? (rule.from + ' → ' + rule.to + ' (' + Math.round(rule.successRate * 100) + '% | ' + rule.shardCost + ' Shards)') : 'เลือก 3 ชิ้นว่างหมวด/ระดับเดียวกัน') + '</span></div>' +
        '<div class="pb-fusion-bar">' + slotsHtml + '</div>' +
        fusionPoolHtml +
        '<div class="pb-row">' +
          '<button type="button" class="pb-btn pb-btn-sm" data-pb-act="fusion-clear"' + (sel.length ? '' : ' disabled') + '>ล้างช่อง</button>' +
          '<button type="button" class="pb-btn pb-btn-claim" data-pb-act="fusion-exec"' + (sel.length === 3 && rule && st.dataShards >= rule.shardCost ? '' : ' disabled') + '>หลอมรวม 3 ชิ้น' + (rule ? ' (' + rule.shardCost + ')' : '') + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="pb-card">' +
        '<div class="pb-head"><span>สูตรผสมเฉพาะทาง 10 สูตร (NIRA01)</span><button type="button" class="pb-btn pb-btn-sm" data-pb-act="craft-kit-auto">+ สร้าง Repair Kit</button></div>' +
        '<div class="pb-list">' + recipesHtml + '</div>' +
      '</div>';
    } else {
      const catBars = D.MAIN_CATEGORIES.map((cat) => {
        const c = prog.byCategory[cat] || { count: 0, total: 6 };
        return '<span class="pb-pill">' + CAT_LABELS[cat] + ' ' + c.count + '/' + c.total + '</span>';
      }).join('');
      const mx = D.getPart('MX-00'), eqMx = st.equippedApexId === 'MX-00';
      const mBadges = D.MYTHIC_IDS.map((mId) => '<span class="pb-pill' + ((st.inventory[mId] || 0) > 0 ? ' pb-pill-red' : '') + '" style="opacity:' + ((st.inventory[mId] || 0) > 0 ? '1' : '.4') + '">' + mId + '</span>').join('');
      const apexBox = prog.hasMythicUltra
        ? '<div class="pb-slot pb-slot-apex"><div class="pb-row"><div class="pb-row">' + renderGeometrySvg('MX-00', 'mythic_ultra', 38) +
          '<div><div class="pb-item-ttl" style="color:#fde68a;">ช่องที่ 6 Apex Core: ' + esc(mx.name) + '</div><div class="pb-item-sub">Mythic Ultra ถาวร (ห้ามย่อย 100%)</div></div></div>' +
          '<button type="button" class="pb-btn pb-btn-sm pb-btn-ultra" data-pb-act="' + (eqMx ? 'unequip-apex' : 'equip-apex') + '">' + (eqMx ? 'ถอดออก' : 'ติดตั้ง') + '</button></div></div>'
        : '<div class="pb-slot pb-slot-apex"><div class="pb-head"><span style="color:#fde68a;">ช่องที่ 6 Apex Resonance Awakening</span><span class="pb-pill pb-pill-red">Mythic ' + prog.mythicCount + '/5</span></div>' +
          '<div class="pb-sub">สะสม Mythic สีแดงครบ 5/5 + 5,000 Shards เพื่อปลุกตื่น MX-00 (ไม่กินชิ้น Mythic หาย)</div>' +
          '<div class="pb-tabs">' + mBadges + '</div>' +
          '<button type="button" class="pb-btn pb-btn-ultra" data-pb-act="awaken-ultra"' + (prog.mythicCount >= 5 && st.dataShards >= global.NiraPhaseBEngine.AWAKEN_SHARD_COST ? '' : ' disabled') + '>ปลุกตื่นหัวใจราชันย์ (5,000 Shards)</button></div>';

      bodyHtml = '<div class="pb-card">' +
        '<div class="pb-head"><span>ความคืบหน้าประกอบร่างหลัก</span><span>' + prog.count + '/30 (' + prog.percent + '%)</span></div>' +
        '<div class="pb-bar"><div class="pb-bar-fill" style="width:' + prog.percent + '%"></div></div>' +
        '<div class="pb-tabs">' + catBars + '</div>' +
      '</div>' + apexBox;
    }

    return '<div class="pb-root">' + renderResourceBar(st, prog, drone) + subTabs + bodyHtml + '</div>';
  }

  // ============================================================================
  // TAB 4 FALLBACK (Delegated to window.NiraPhaseBViews in Batch 3/4)
  // ============================================================================
  function renderRoomFallback(E, D, st, prog, drone) {
    const V = views();
    if (V && typeof V.renderRoomPane === 'function') return V.renderRoomPane(E, D, st, prog, drone);
    const isSolid = document.getElementById('avatarStage') && document.getElementById('avatarStage').classList.contains('is-solid');
    return '<div class="pb-root">' + renderResourceBar(st, prog, drone) +
      '<div class="pb-card"><div class="pb-head"><span>ห้องพัก ' + esc(st.roomThemeId) + ' &amp; ชุดเกราะ</span><span class="pb-pill">Views Pending</span></div>' +
        '<div class="pb-row"><span class="pb-sub">โหมดตัวละคร (Hologram / Solid)</span><button type="button" class="pb-btn pb-btn-sm" id="btnRoomHoloToggle" data-pb-act="toggle-holo">' + (isSolid ? 'Solid 100%' : 'Hologram') + '</button></div>' +
        '<div class="pb-row"><span class="pb-sub">Sovereign Overdrive (MX-00)</span><button type="button" class="pb-btn pb-btn-sm' + (st.stageOverdriveEnabled ? ' pb-btn-ultra' : '') + '" data-pb-act="toggle-overdrive"' + (prog.hasMythicUltra ? '' : ' disabled') + '>' + (st.stageOverdriveEnabled ? 'ON' : 'OFF') + '</button></div>' +
      '</div></div>';
  }

  // ============================================================================
  // Sub-View Hook (openSubView -> Delegates to Batch 3/4 with Safe Fallback)
  // ============================================================================
  function ensureOverlayEl(id, cls, onClose) {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('div');
      el.id = id;
      el.className = cls;
      el.addEventListener('click', (ev) => { if (ev.target === el) onClose(); });
      el.addEventListener('click', handleActionClick);
      document.body.appendChild(el);
    }
    return el;
  }

  function closeSubView() {
    uiState.activeSubView = null;
    const el = document.getElementById(SUBVIEW_ID);
    if (el) el.classList.remove('pb-open');
  }

  function renderSubView(E, D, st, prog, drone) {
    const bg = ensureOverlayEl(SUBVIEW_ID, 'pb-subview-bg', closeSubView);
    if (!uiState.activeSubView) { bg.classList.remove('pb-open'); return; }
    const { name, payload } = uiState.activeSubView;
    const V = views();
    if (V && typeof V.renderSubView === 'function') {
      bg.innerHTML = '<div class="pb-subview-box">' + V.renderSubView(name, payload, E, D, st, prog, drone) + '</div>';
      bg.classList.add('pb-open');
      return;
    }
    // Lightweight Safe Fallback when Batch 3/4 (nira_phase_b_views.js) is not loaded yet
    let body = '<div class="pb-sub">หน้าย่อย ' + esc(name) + ' พร้อมเชื่อมต่อกับโมดูล nira_phase_b_views.js (ชุดที่ 3/4)</div>';
    if (name === 'zone-select') {
      body = D.zones.map((z) => {
        const zr = E.getZoneDropRates(z.id);
        return '<div class="pb-item"><div class="pb-item-info"><div class="pb-item-ttl">' + esc(z.nameTh) + '</div>' +
          '<div class="pb-item-sub">' + fmtSec(zr.durationSec) + ' • แบต ' + z.batteryCost + ' • ขยะ ' + zr.junkRatioLabel + (zr.mythicPct ? ' • Mythic ' + zr.mythicPct + '%' : '') + '</div></div>' +
          '<button type="button" class="pb-btn pb-btn-sm pb-btn-claim" data-pb-act="deploy" data-pb-id="' + z.id + '">ส่งโดรน</button></div>';
      }).join('');
    } else if (name === 'reward-modal' && payload && payload.rewards) {
      const rw = payload.rewards;
      body = '<div class="pb-pill pb-pill-gold">+' + rw.shards + ' Data Shards</div>' +
        '<div class="pb-sub">ชิ้นส่วนที่พบ: ' + rw.parts.length + ' ชิ้น | ขยะ: ' + rw.junk.length + ' ชิ้น</div>';
    }
    bg.innerHTML = '<div class="pb-subview-box"><div class="pb-head"><span>' + esc(name) + '</span><button type="button" class="pb-btn pb-btn-sm" data-pb-act="close-sub">✕</button></div>' + body + '</div>';
    bg.classList.add('pb-open');
  }

  function openSubView(viewName, payload) {
    uiState.activeSubView = { name: String(viewName || ''), payload: payload || null };
    renderAll();
  }

  // ============================================================================
  // Item Detail Modal
  // ============================================================================
  function closeDetailModal() {
    uiState.modalItem = null;
    const el = document.getElementById(MODAL_ID);
    if (el) el.classList.remove('pb-open');
  }

  function renderDetailModal(E, D, st) {
    const bg = ensureOverlayEl(MODAL_ID, 'pb-modal-bg', closeDetailModal);
    if (!uiState.modalItem) { bg.classList.remove('pb-open'); return; }
    const { type, id } = uiState.modalItem;
    let html = '';
    if (type === 'part') {
      const p = D.getPart(id); if (!p) { closeDetailModal(); return; }
      const meta = D.RARITY_META[p.rarity], qty = st.inventory[id] || 0, spare = E.getAvailablePartCount(id);
      const eq = E.isPartEquipped(id), dur = Math.round(Number(st.partDurability[id] ?? 100));
      const isM = p.rarity === 'mythic', isU = p.rarity === 'mythic_ultra', unlM = Boolean(st.mythicUnlockFlags[id]);
      const eqBtn = p.category === 'apex'
        ? '<button type="button" class="pb-btn pb-btn-ultra" data-pb-act="' + (eq ? 'unequip-apex' : 'equip-apex') + '">' + (eq ? 'ถอดช่องที่ 6' : 'ติดตั้งช่องที่ 6') + '</button>'
        : '<button type="button" class="pb-btn" data-pb-act="' + (eq ? 'unequip-cat' : 'equip-part') + '" data-pb-id="' + (eq ? p.category : p.id) + '">' + (eq ? 'ถอดออก' : 'ติดตั้ง') + '</button>';
      const lockBtn = isM ? '<button type="button" class="pb-btn pb-btn-sm" data-pb-act="toggle-mythic-lock" data-pb-id="' + p.id + '">' + renderLockIcon(!unlM) + (unlM ? ' ปลดล็อก' : ' ล็อก') + '</button>' : '';
      const decOff = isU || spare < 1 || (isM && !unlM);
      html = '<div class="pb-modal"><div class="pb-modal-hero"><div class="pb-modal-svg" style="border-color:' + meta.color + '">' + renderGeometrySvg(p.id, p.rarity, 52) + '</div>' +
        '<div class="pb-item-info"><div class="pb-item-ttl" style="color:' + meta.color + '">' + esc(p.id + ' • ' + meta.label) + '</div>' +
        '<div class="pb-item-ttl">' + esc(p.name) + '</div><div class="pb-item-sub">' + esc(p.geometryTh || p.geometry) + ' | x' + qty + ' (ว่าง ' + spare + ') | ' + dur + '%</div></div></div>' +
        '<div class="pb-sub">' + esc(p.effect || p.desc) + '</div>' +
        '<div class="pb-row">' + eqBtn + lockBtn + '<button type="button" class="pb-btn pb-btn-danger" data-pb-act="deconstruct" data-pb-id="' + p.id + '"' + (decOff ? ' disabled' : '') + '>' + (isU ? 'ห้ามย่อยถาวร' : 'ย่อย +' + p.deconstructShards) + '</button></div>' +
        '<button type="button" class="pb-btn pb-btn-sm" data-pb-act="close-modal">ปิด</button></div>';
    } else {
      const j = D.getJunk(id), qty = st.inventoryJunk[id] || 0;
      if (!j || qty <= 0) { closeDetailModal(); return; }
      html = '<div class="pb-modal"><div class="pb-modal-hero"><div class="pb-modal-svg">' + renderGeometrySvg(j.id, null, 50) + '</div>' +
        '<div class="pb-item-info"><div class="pb-item-ttl" style="color:' + (j.isRare ? '#fbbf24' : '#cbd5e1') + '">' + esc(j.nameTh) + '</div>' +
        '<div class="pb-item-sub">' + esc(j.name) + ' | x' + qty + ' | +' + j.salvageShards + ' Shards/ชิ้น</div></div></div>' +
        '<div class="pb-row"><button type="button" class="pb-btn" data-pb-act="salvage-one" data-pb-id="' + j.id + '">ย่อย 1 ชิ้น</button>' +
        '<button type="button" class="pb-btn pb-btn-claim" data-pb-act="salvage-stack" data-pb-id="' + j.id + '">ย่อยทั้งหมด (x' + qty + ')</button></div>' +
        '<button type="button" class="pb-btn pb-btn-sm" data-pb-act="close-modal">ปิด</button></div>';
    }
    bg.innerHTML = html;
    bg.classList.add('pb-open');
  }

  // ============================================================================
  // Event Delegation & Performance-Hardened Clock (ZERO 1s syncDroneState!)
  // ============================================================================
  function handleActionClick(ev) {
    const btn = ev.target.closest('[data-pb-act]');
    if (!btn) return;
    const E = eng(); if (!E) return;
    const act = btn.getAttribute('data-pb-act'), id = btn.getAttribute('data-pb-id');

    const V = views();
    if (V && typeof V.handleAction === 'function' && V.handleAction(act, id, btn, E) === true) return;

    if (act === 'inv-mode') { uiState.invMode = id; renderAll(); return; }
    if (act === 'cat-filter') { uiState.catFilter = id; renderAll(); return; }
    if (act === 'upg-tab') { uiState.upgTab = id; renderAll(); return; }
    if (act === 'sel-zone-cat') { uiState.selectedZoneCat = id; uiState.previewPartId = null; renderAll(); return; }
    if (act === 'preview-part') { uiState.previewPartId = id; renderAll(); return; }
    if (act === 'inspect-part') { uiState.modalItem = { type: 'part', id }; renderAll(); return; }
    if (act === 'inspect-junk') { uiState.modalItem = { type: 'junk', id }; renderAll(); return; }
    if (act === 'close-modal') { closeDetailModal(); return; }
    if (act === 'close-sub') { closeSubView(); return; }
    if (act === 'open-sub') { openSubView(id, { slot: Number(btn.getAttribute('data-pb-slot') || 0) }); return; }
    if (act === 'fusion-add') { if (uiState.fusionSelected.length < 3) { uiState.fusionSelected.push(id); renderAll(); } return; }
    if (act === 'fusion-remove') { uiState.fusionSelected.splice(Number(id), 1); renderAll(); return; }
    if (act === 'fusion-clear') { uiState.fusionSelected = []; renderAll(); return; }
    if (act === 'toggle-holo') { if (global.AvatarStage && typeof global.AvatarStage.toggleForceSolid === 'function') global.AvatarStage.toggleForceSolid(); renderAll(); return; }

    let res = null;
    if (act === 'deploy') { res = E.deployDrone(id); if (res.ok) closeSubView(); }
    else if (act === 'claim') {
      res = E.claimDroneRewards();
      if (res && res.ok) { openSubView('reward-modal', res); notify(res); return; }
    }
    else if (act === 'salvage-all') res = E.salvageAllJunk();
    else if (act === 'salvage-one') res = E.salvageJunk(id, 1);
    else if (act === 'salvage-stack') { res = E.salvageJunk(id); closeDetailModal(); }
    else if (act === 'craft-kit-junk') res = E.craftNanoRepairKit(1, { mode: 'junk' });
    else if (act === 'craft-kit-auto') res = E.craftNanoRepairKit(1);
    else if (act === 'fusion-exec') { res = E.fuseThreeParts(uiState.fusionSelected.slice()); uiState.fusionSelected = []; }
    else if (act === 'equip-part') res = E.equipPart(id);
    else if (act === 'unequip-cat') res = E.unequipCategory(id);
    else if (act === 'equip-apex') res = E.equipApexCore('MX-00');
    else if (act === 'unequip-apex') res = E.unequipApexCore();
    else if (act === 'awaken-ultra') res = E.awakenMythicUltra();
    else if (act === 'toggle-mythic-lock') res = E.toggleMythicLock(id);
    else if (act === 'deconstruct') { res = E.deconstructPart(id); if (res && res.ok && !(E.getState().inventory[id] > 0)) closeDetailModal(); }
    else if (act === 'repair-kit') res = E.repairAllParts({ useKit: true });
    else if (act === 'repair-all') res = E.repairAllParts({ useKit: false });
    else if (act === 'craft') res = E.craftSpecificRecipe(id);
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

  // Strictly UI-only countdown; syncDroneState() called ONLY on tab open, at 00:00 once, or every 30s!
  function syncClock() {
    if (!isDroneTabVisible()) { stopClock(); return; }
    if (uiState.tickTimer) return;
    uiState.tickCount = 0;
    uiState.tickTimer = setInterval(() => {
      if (!isDroneTabVisible()) { stopClock(); return; }
      uiState.tickCount += 1;
      const clockEl = document.getElementById('pbMissionClock');
      const batEl = document.getElementById('pbBatPct');

      if (uiState.cachedStatus === 'recharging' && uiState.cachedBat < uiState.cachedMaxBat) {
        uiState.cachedBat = Math.min(uiState.cachedMaxBat, uiState.cachedBat + uiState.cachedRatePerSec);
        if (batEl) batEl.textContent = Math.min(100, Math.round((uiState.cachedBat / Math.max(1, uiState.cachedMaxBat)) * 100)) + '%';
      }

      if (uiState.expEndsAt > 0 && clockEl) {
        const rem = Math.max(0, Math.ceil((uiState.expEndsAt - Date.now()) / 1000));
        if (rem === 0) {
          const pane = document.getElementById('pane-drone');
          if (!pane || !pane.querySelector('[data-pb-act="claim"]')) {
            const E = eng(); if (E) E.syncDroneState();
            renderAll();
          }
          return;
        }
        clockEl.textContent = fmtSec(rem);
      }

      if (uiState.tickCount % 30 === 0) {
        const E = eng();
        if (E) {
          const d = E.syncDroneState();
          uiState.cachedBat = d.battery; uiState.cachedMaxBat = d.maxBattery; uiState.cachedStatus = d.status;
          if (batEl) batEl.textContent = Math.min(100, Math.round((d.battery / Math.max(1, d.maxBattery)) * 100)) + '%';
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
    const bon = E.getComputedBonuses();

    uiState.expEndsAt = (drone.activeExpedition && !drone.activeExpedition.isClaimed) ? drone.activeExpedition.endsAt : 0;
    uiState.cachedBat = drone.battery; uiState.cachedMaxBat = drone.maxBattery;
    uiState.cachedRatePerSec = (1 + bon.droneRechargePct / 100) / 60;
    uiState.cachedStatus = drone.status;

    document.body.classList.toggle('pb-overdrive-on', Boolean(st.stageOverdriveEnabled && prog.hasMythicUltra));

    const pDrone = document.getElementById('pane-drone');
    const pUpg = document.getElementById('pane-upgrade');
    const pRoom = document.getElementById('pane-room');
    if (pDrone) pDrone.innerHTML = renderDronePane(E, D, st, prog, drone);
    if (pUpg) pUpg.innerHTML = renderUpgradePane(E, D, st, prog, drone);
    if (pRoom) pRoom.innerHTML = renderRoomFallback(E, D, st, prog, drone);
    if (uiState.modalItem) renderDetailModal(E, D, st);
    if (uiState.activeSubView) renderSubView(E, D, st, prog, drone);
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
    uiState.unsub = eng().subscribe(() => renderAll());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopClock();
      else { if (isDroneTabVisible() && eng()) eng().syncDroneState(); syncClock(); }
    });
    const pDrone = document.getElementById('pane-drone');
    if (pDrone && typeof MutationObserver !== 'undefined') {
      new MutationObserver(() => {
        if (isDroneTabVisible() && eng()) { eng().syncDroneState(); renderAll(); }
        else stopClock();
      }).observe(pDrone, { attributes: true, attributeFilter: ['class'] });
    }
    uiState.mounted = true;
    renderAll();
    return true;
  }

  function autoInit() {
    if (mount()) return;
    let tries = 0;
    const poll = setInterval(() => { tries += 1; if (mount() || tries > 40) clearInterval(poll); }, 100);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoInit);
  else autoInit();

  global.NiraPhaseBUI = Object.freeze({
    VERSION, mount, renderAll, renderGeometrySvg, renderCatIcon, renderLockIcon,
    renderResourceBar, notify, openSubView, closeSubView, closeDetailModal,
    formatSec: fmtSec, getUiState: () => Object.assign({}, uiState)
  });
})(typeof window !== 'undefined' ? window : globalThis);
// EOF_VERIFIED: nira_phase_b_ui_V3.3.5.js
