/* ============================================================================
 * NIRA — Personal Executive AI Avatar V3.3.5 (Phase B Sub-Views, Tab 4 & Chat)
 * Delivery File : nira_phase_b_views_V3.3.5.js (Runtime: nira_phase_b_views.js)
 * Directive     : NIRA-SPEC-2026-V33-5-NIRA01-UI-OVERHAUL-01 (Batch 3/4)
 * Architecture  : Vanilla ES6+ IIFE | Scoped CSS (.pb-*) | 100% Inline SVG
 * Scope         : Tab 2 (4 Sub-Views) + Tab 4 (Wardrobe/Decor) + Tab 1 Quick Cmd
 * Safety        : Playful Layer Only | Zero-PII | Strict Privilege Wall
 * ============================================================================ */
(function (global) {
  'use strict';

  const VERSION = '3.3.5';
  const STYLE_ID = 'nira-phase-b-views-styles';
  const CMD_SHEET_ID = 'pbCmdSheetOverlay';
  const CHAT_BAR_ID = 'pbChatQuickBar';

  const vState = {
    selectedZoneId: 'ZONE-NEAR',
    selectedDroneStat: 'battery',
    selectedSensorSlot: 0,
    selectedSensorId: null,
    roomTab: 'wardrobe',      // 'wardrobe' | 'decor'
    previewSuitId: null,
    draftDecorIds: null,      // array of selected decor IDs for Apply Decor
    cmdTab: 'quests',         // 'quests' | 'settings' | 'status' | 'history'
    cmdSheetOpen: false,
    cmdHistory: [],
    mounted: false
  };

  const DRONE_STATS = Object.freeze([
    { key: 'battery', label: 'แบตเตอรี่', unit: 'พลังงาน' },
    { key: 'speed', label: 'ใบพัด/ความเร็ว', unit: 'เร่งบิน' },
    { key: 'radar', label: 'เรดาร์สแกน', unit: 'ปลดโซน' },
    { key: 'cargo', label: 'ช่องเก็บของ', unit: 'ดรอปเพิ่ม' }
  ]);

  function eng() { return global.NiraPhaseBEngine && global.NiraPhaseBEngine.instance; }
  function db() { return global.NiraPhaseBEngine && global.NiraPhaseBEngine.Database; }
  function ui() { return global.NiraPhaseBUI || null; }
  function esc(s) { return String(s == null ? '' : s).split('&').join('&amp;').split('<').join('&lt;').split('>').join('&gt;').split('"').join('&quot;'); }
  function fmtSec(sec) {
    const U = ui();
    if (U && typeof U.formatSec === 'function') return U.formatSec(sec);
    const s = Math.max(0, Math.ceil(Number(sec) || 0));
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }
  function geomSvg(id, rar, sz) {
    const U = ui();
    return (U && typeof U.renderGeometrySvg === 'function') ? U.renderGeometrySvg(id, rar, sz) : '';
  }

  // ============================================================================
  // Scoped CSS Extension (.pb-v-* ONLY — Zero Collision with Home Shell)
  // ============================================================================
  const VIEW_CSS = `
.pb-v-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-bottom:6px;border-bottom:1px solid rgba(125,211,252,.2)}
.pb-v-title{font-size:13px;font-weight:800;color:#7dd3fc}
.pb-v-zone{display:flex;flex-direction:column;gap:5px;padding:9px;border-radius:13px;background:rgba(7,16,32,.9);border:1.5px solid rgba(125,211,252,.22);cursor:pointer;text-align:left}
.pb-v-zone.pb-active{border-color:#38bdf8;background:rgba(14,42,76,.88);box-shadow:0 0 12px rgba(56,189,248,.3)}
.pb-v-rates{display:flex;flex-wrap:wrap;gap:4px 8px;font-size:9.3px;color:#9cc2e6;padding-top:4px;border-top:1px dashed rgba(125,211,252,.18)}
.pb-v-gauges{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}
.pb-v-gauge{display:flex;flex-direction:column;gap:4px;padding:8px;border-radius:11px;background:rgba(7,16,32,.9);border:1px solid rgba(125,211,252,.22);cursor:pointer;text-align:left}
.pb-v-gauge.pb-active{border-color:#38bdf8;background:rgba(14,42,76,.9);box-shadow:0 0 10px rgba(56,189,248,.3)}
.pb-v-loadout{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.pb-v-sslot{display:flex;align-items:center;gap:7px;padding:7px 8px;border-radius:11px;background:rgba(6,14,27,.9);border:1px dashed rgba(56,189,248,.4);cursor:pointer;text-align:left}
.pb-v-sslot.pb-filled{border-style:solid;border-color:#38bdf8}
.pb-v-rw-banner{text-align:center;padding:10px;border-radius:13px;background:radial-gradient(circle,rgba(16,185,129,.25),rgba(6,15,28,.95));border:1px solid rgba(16,185,129,.55)}
.pb-v-rw-hl{padding:6px 9px;border-radius:10px;background:linear-gradient(135deg,rgba(255,30,86,.32),rgba(251,191,36,.24));border:1px solid #fbbf24;color:#fef08a;font-size:10.4px;font-weight:800;text-align:center}
.pb-v-wardrobe{position:relative;display:grid;grid-template-columns:112px 1fr;gap:8px;align-items:center;padding:10px;border-radius:14px;background:radial-gradient(ellipse at 30% 50%,rgba(56,189,248,.22),rgba(6,13,26,.96) 75%);border:1px solid rgba(56,189,248,.34)}
.pb-v-float-bonus{display:flex;flex-direction:column;gap:4px;padding:8px 9px;border-radius:11px;background:rgba(8,20,38,.88);border:1px solid rgba(125,211,252,.32);box-shadow:0 6px 18px rgba(0,0,0,.4)}
.pb-v-suit-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}
.pb-v-suit{display:flex;flex-direction:column;gap:3px;padding:8px;border-radius:11px;background:rgba(6,14,28,.9);border:1.5px solid rgba(125,211,252,.22);cursor:pointer;text-align:left}
.pb-v-suit.pb-active{border-color:#38bdf8;background:rgba(14,42,76,.88);box-shadow:0 0 10px rgba(56,189,248,.3)}
.pb-v-decor-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}
.pb-v-decor{display:flex;flex-direction:column;gap:4px;padding:8px;border-radius:11px;background:rgba(6,14,28,.9);border:1.5px solid rgba(125,211,252,.2);cursor:pointer;text-align:left}
.pb-v-decor.pb-active{border-color:#10b981;background:rgba(6,44,36,.55);box-shadow:0 0 10px rgba(16,185,129,.3)}
.pb-v-chatbar{display:flex;align-items:center;gap:5px;overflow-x:auto;flex-shrink:0;padding:2px 0;scrollbar-width:none}
.pb-v-chatbar::-webkit-scrollbar{display:none}
.pb-v-qchip{display:inline-flex;align-items:center;gap:4px;padding:4px 9px;border-radius:999px;font-size:10px;font-weight:700;background:rgba(12,28,50,.92);border:1px solid rgba(56,189,248,.38);color:#bae6fd;cursor:pointer;white-space:nowrap;flex-shrink:0}
.pb-v-qchip:active{transform:scale(.95)}
.pb-v-qchip-cmd{background:linear-gradient(135deg,rgba(14,42,74,.95),rgba(30,58,138,.85));border-color:#38bdf8;color:#fff}
.pb-v-sheet-bg{position:fixed;inset:0;z-index:95;background:rgba(2,6,14,.78);backdrop-filter:blur(5px);display:none;align-items:flex-end;justify-content:center}
.pb-v-sheet-bg.pb-open{display:flex}
.pb-v-sheet{width:100%;max-width:440px;max-height:78dvh;overflow-y:auto;background:#091426;border-top:1.5px solid rgba(56,189,248,.55);border-radius:20px 20px 0 0;padding:14px 14px calc(18px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:10px;color:#e6f2ff;box-shadow:0 -12px 36px rgba(0,0,0,.65)}
`;

  function injectViewStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = VIEW_CSS;
    document.head.appendChild(st);
  }

  function renderSuitPreviewSvg(suit) {
    const cMap = { common: '#2dd4bf', rare: '#38bdf8', epic: '#a855f7', legendary: '#f59e0b' };
    const col = cMap[suit && suit.rarity] || '#38bdf8';
    const wings = suit && suit.id === 'SUIT-04'
      ? '<path d="M22,52 L6,34 L14,68 M78,52 L94,34 L86,68" stroke="#fbbf24" stroke-width="1.8" stroke-dasharray="3 2"/>'
      : '';
    return '<svg width="104" height="126" viewBox="0 0 100 130" fill="none">' +
      '<ellipse cx="50" cy="118" rx="34" ry="7" stroke="' + col + '" stroke-opacity=".65" stroke-width="1.6"/>' +
      wings +
      '<circle cx="50" cy="24" r="12" stroke="' + col + '" stroke-width="2" fill="rgba(56,189,248,.12)"/>' +
      '<path d="M35,40 L65,40 L60,82 L40,82 Z" stroke="' + col + '" stroke-width="2" fill="' + col + '22"/>' +
      '<polygon points="50,48 56,57 50,66 44,57" fill="' + col + '" fill-opacity=".65"/>' +
      '<path d="M35,42 L22,74 M65,42 L78,74 M43,82 L38,114 M57,82 L62,114" stroke="' + col + '" stroke-width="2.2" stroke-linecap="round"/>' +
    '</svg>';
  }

  // ============================================================================
  // TAB 2 SUB-VIEWS (4 Screens matching NIRA01 Blueprint)
  // ============================================================================
  function renderZoneSelectSubView(E, D, st, drone) {
    const selZ = D.getZone(vState.selectedZoneId) || D.zones[0];
    const radarLv = st.drone.levels.radar || 1;
    const cards = D.zones.map((z) => {
      const zr = E.getZoneDropRates(z.id);
      const locked = radarLv < z.minRadarLv;
      const active = z.id === selZ.id ? ' pb-active' : '';
      const rates = [
        'ขยะ ' + zr.junkRatioLabel + ' (' + zr.junkPct + '% : ชิ้นส่วน ' + zr.partPct + '%)',
        'Soft Pity ' + st.drone.junkPityCounter + '/' + zr.softPityEvery,
        'ดรอป x' + zr.dropRolls
      ];
      if (zr.mythicPct > 0) rates.push('Mythic ' + zr.mythicPct + '%' + (zr.mythicHardPityRuns ? ' (Pity ' + st.drone.zoneRiftRunsSinceMythic + '/100)' : ''));
      if (zr.mythicUltraPct > 0) rates.push('Mythic Ultra ' + zr.mythicUltraPct + '% (1:500)');
      return '<button type="button" class="pb-v-zone' + active + '" data-pb-act="v-sel-zone" data-pb-id="' + z.id + '">' +
        '<div class="pb-row"><b style="color:#e0f2fe;font-size:11.2px;">' + esc(z.nameTh) + '</b>' +
        '<span class="pb-pill' + (locked ? ' pb-pill-red' : '') + '">' + (locked ? 'ต้องเรดาร์ Lv.' + z.minRadarLv : 'พร้อมสำรวจ') + '</span></div>' +
        '<div class="pb-sub">เวลาบิน: <b>' + fmtSec(zr.durationSec) + '</b> • แบต: <b>' + z.batteryCost + '</b> • รางวัล: ' + z.baseShards[0] + '–' + z.baseShards[1] + ' Shards</div>' +
        '<div class="pb-v-rates">' + rates.map((t) => '<span>• ' + esc(t) + '</span>').join('') + '</div>' +
      '</button>';
    }).join('');

    const canLaunch = radarLv >= selZ.minRadarLv && drone.battery >= selZ.batteryCost && !(drone.activeExpedition && !drone.activeExpedition.isClaimed);
    return '<div class="pb-v-head"><span class="pb-v-title">เลือกโซนสำรวจ (Exploration Zones)</span><button type="button" class="pb-btn pb-btn-sm" data-pb-act="close-sub">✕</button></div>' +
      '<div class="pb-row"><span class="pb-pill">แบตคงเหลือ: ' + Math.floor(drone.battery) + '/' + Math.floor(drone.maxBattery) + '</span><span class="pb-pill">Radar Lv.' + radarLv + '</span></div>' +
      '<div class="pb-list">' + cards + '</div>' +
      '<button type="button" class="pb-btn pb-btn-deploy" data-pb-act="deploy" data-pb-id="' + selZ.id + '"' + (canLaunch ? '' : ' disabled') + '>เริ่มส่งโดรนสำรวจ (Launch Drone)</button>';
  }

  function renderDroneUpgradeSubView(E, D, st) {
    const selKey = vState.selectedDroneStat;
    const diff = E.getDroneUpgradeDiff(selKey);
    const gauges = DRONE_STATS.map((s) => {
      const lv = st.drone.levels[s.key] || 1;
      const pct = Math.min(100, lv * 10);
      return '<button type="button" class="pb-v-gauge' + (selKey === s.key ? ' pb-active' : '') + '" data-pb-act="v-sel-dstat" data-pb-id="' + s.key + '">' +
        '<div class="pb-row"><b>' + s.label + '</b><span class="pb-pill">Lv.' + lv + '/10</span></div>' +
        '<div class="pb-bar"><div class="pb-bar-fill" style="width:' + pct + '%"></div></div>' +
        '<span class="pb-sub">' + s.unit + '</span>' +
      '</button>';
    }).join('');

    const sensors = st.drone.equippedSensors || [null, null];
    const sensorSlots = [0, 1].map((idx) => {
      const sId = sensors[idx], p = sId ? D.getPart(sId) : null;
      return '<button type="button" class="pb-v-sslot' + (p ? ' pb-filled' : '') + '" data-pb-act="v-open-sensor" data-pb-id="' + idx + '">' +
        (p ? geomSvg(p.id, p.rarity, 30) : '<span style="font-size:16px;color:#38bdf8;">+</span>') +
        '<div class="pb-item-info"><div class="pb-item-ttl">สล็อต #' + (idx + 1) + '</div><div class="pb-item-sub">' + esc(p ? p.id + ' ' + p.name : 'แตะเลือกเซนเซอร์') + '</div></div>' +
      '</button>';
    }).join('');

    const canBuy = diff && !diff.isMax && st.dataShards >= diff.cost;
    return '<div class="pb-v-head"><span class="pb-v-title">อัปเกรดโดรน &amp; Sensor Loadout</span><button type="button" class="pb-btn pb-btn-sm" data-pb-act="close-sub">✕</button></div>' +
      '<div class="pb-row"><span class="pb-pill pb-pill-gold">Data Shards: ' + Number(st.dataShards).toLocaleString() + '</span><span class="pb-sub">แตะเลือกค่าเพื่อดู Stat Diff</span></div>' +
      '<div class="pb-v-gauges">' + gauges + '</div>' +
      '<div class="pb-diff">' +
        '<div class="pb-head"><span>Stat Diff: ' + esc(diff ? diff.label : '-') + '</span><span>' + (diff && diff.isMax ? 'MAX' : (diff ? diff.cost + ' Shards' : '')) + '</span></div>' +
        (diff ? '<div class="pb-diff-row"><span>ระดับปัจจุบัน → ถัดไป</span><span>' + esc(diff.current) + ' → <b class="pb-delta-pos">' + esc(diff.next) + '</b></span></div>' : '') +
      '</div>' +
      '<button type="button" class="pb-btn pb-btn-deploy" data-pb-act="v-upg-drone" data-pb-id="' + selKey + '"' + (canBuy ? '' : ' disabled') + '>' +
        (diff && diff.isMax ? 'อัปเกรดถึงระดับสูงสุดแล้ว (MAX)' : 'อัปเกรดโดรน (Upgrade Drone • ' + (diff ? diff.cost : 0) + ' Shards)') +
      '</button>' +
      '<div class="pb-card"><div class="pb-head"><span>ติดตั้งเซนเซอร์เสริม (Sensor Loadout 2 สล็อต)</span></div><div class="pb-v-loadout">' + sensorSlots + '</div></div>';
  }

  function renderSensorSelectSubView(E, D, st, payload) {
    const slotIdx = payload && typeof payload.slot === 'number' ? payload.slot : vState.selectedSensorSlot;
    vState.selectedSensorSlot = slotIdx === 1 ? 1 : 0;
    const curId = (st.drone.equippedSensors || [null, null])[vState.selectedSensorSlot];
    const sensorParts = D.parts.filter((p) => p.category === 'sensor' && (st.inventory[p.id] || 0) > 0);
    if (!vState.selectedSensorId || !sensorParts.some((p) => p.id === vState.selectedSensorId)) {
      vState.selectedSensorId = curId || (sensorParts[0] ? sensorParts[0].id : null);
    }

    const listHtml = !sensorParts.length
      ? '<div class="pb-sub" style="text-align:center;padding:12px;">ยังไม่มีชิ้นส่วนหมวด Sensor (S-01..S-07) ในคลัง ส่งโดรนออกสำรวจเพื่อค้นหาได้เลยค่ะ</div>'
      : sensorParts.map((p) => {
          const mod = D.sensorModifiers[p.id] || {};
          const spare = E.getAvailablePartCount(p.id);
          const isCur = curId === p.id;
          const bonusBits = [];
          if (mod.scanRadiusPct) bonusBits.push('สแกน +' + mod.scanRadiusPct + '%');
          if (mod.speedBonusPct) bonusBits.push('เร็ว +' + mod.speedBonusPct + '%');
          if (mod.rareDropBonusPct) bonusBits.push('Rare +' + mod.rareDropBonusPct + '%');
          if (mod.epicDropBonusPct) bonusBits.push('Epic +' + mod.epicDropBonusPct + '%');
          if (mod.legendaryDropBonusPct) bonusBits.push('Leg +' + mod.legendaryDropBonusPct + '%');
          if (mod.junkRatioOverride) bonusBits.push('ขยะ ' + mod.junkRatioOverride + ':1');
          return '<button type="button" class="pb-item" style="width:100%;text-align:left;cursor:pointer;border-color:' + (vState.selectedSensorId === p.id ? '#38bdf8' : 'rgba(125,211,252,.18)') + '" data-pb-act="v-pick-sensor" data-pb-id="' + p.id + '">' +
            geomSvg(p.id, p.rarity, 34) +
            '<div class="pb-item-info"><div class="pb-item-ttl">' + esc(p.id + ' ' + p.name) + (isCur ? ' [ใส่อยู่]' : '') + '</div>' +
            '<div class="pb-item-sub">' + esc(bonusBits.join(' • ') || p.effect) + '</div></div>' +
            '<span class="pb-pill">ว่าง ' + spare + '</span>' +
          '</button>';
        }).join('');

    const canEquip = Boolean(vState.selectedSensorId && (vState.selectedSensorId === curId || E.getAvailablePartCount(vState.selectedSensorId) > 0));
    return '<div class="pb-v-head"><span class="pb-v-title">เลือกเซนเซอร์เสริม (สล็อต #' + (vState.selectedSensorSlot + 1) + ')</span><button type="button" class="pb-btn pb-btn-sm" data-pb-act="v-back-upg">← กลับ</button></div>' +
      '<div class="pb-tabs"><button type="button" class="pb-chip' + (vState.selectedSensorSlot === 0 ? ' pb-active' : '') + '" data-pb-act="v-open-sensor" data-pb-id="0">สล็อต 1</button>' +
      '<button type="button" class="pb-chip' + (vState.selectedSensorSlot === 1 ? ' pb-active' : '') + '" data-pb-act="v-open-sensor" data-pb-id="1">สล็อต 2</button>' +
      (curId ? '<button type="button" class="pb-btn pb-btn-sm pb-btn-danger" data-pb-act="v-unequip-sensor" data-pb-id="' + vState.selectedSensorSlot + '">ถอดเซนเซอร์</button>' : '') + '</div>' +
      '<div class="pb-list">' + listHtml + '</div>' +
      '<button type="button" class="pb-btn pb-btn-deploy pb-btn-claim" data-pb-act="v-equip-sensor" data-pb-id="' + esc(vState.selectedSensorId || '') + '"' + (canEquip ? '' : ' disabled') + '>ยืนยันการติดตั้ง (Equip Sensor)</button>';
  }

  function renderRewardModalSubView(D, payload) {
    const rw = (payload && payload.rewards) || { shards: 0, parts: [], junk: [], highlights: [] };
    const hlHtml = (rw.highlights || []).map((h) => '<div class="pb-v-rw-hl">' + esc(h) + '</div>').join('');
    const partCards = (rw.parts || []).map((pt) => {
      const p = D.getPart(pt.id); if (!p) return '';
      const meta = D.RARITY_META[p.rarity];
      const inner = '<div class="pb-gc-top"><span>' + esc(p.id) + '</span><span>NEW</span></div>' +
        '<div class="pb-gc-svg">' + geomSvg(p.id, p.rarity, 38) + '</div>' +
        '<div class="pb-gc-bot"><span class="pb-gc-rar" style="color:' + meta.color + '">' + esc(meta.label) + '</span><span class="pb-gc-qty">x1</span></div>';
      return p.rarity === 'mythic_ultra'
        ? '<div class="pb-gcard pb-gcard-mythic_ultra"><div class="pb-gcard-inner">' + inner + '</div></div>'
        : '<div class="pb-gcard pb-gcard-' + p.rarity + '">' + inner + '</div>';
    }).join('');
    const junkCards = (rw.junk || []).map((jk) => {
      const cls = jk.isRare ? 'pb-gcard pb-gcard-rarejunk' : 'pb-gcard pb-gcard-junk';
      return '<div class="' + cls + '"><div class="pb-gc-top"><span>' + esc(jk.id) + '</span><span>+' + jk.salvageShards + '</span></div>' +
        '<div class="pb-gc-svg">' + geomSvg(jk.id, null, 36) + '</div>' +
        '<div class="pb-gc-bot"><span class="pb-gc-rar" style="color:' + (jk.isRare ? '#fbbf24' : '#94a3b8') + '">' + (jk.isRare ? 'Rare Junk' : 'Junk') + '</span><span class="pb-gc-qty">x1</span></div></div>';
    }).join('');

    return '<div class="pb-v-rw-banner"><div style="font-size:14px;font-weight:800;color:#6ee7b7;">โดรนกลับมาแล้ว! ภารกิจสำรวจเสร็จสิ้น</div>' +
      '<div style="margin-top:5px;"><span class="pb-pill pb-pill-gold" style="font-size:11.5px;">+' + Number(rw.shards || 0).toLocaleString() + ' Data Shards</span></div></div>' +
      hlHtml +
      '<div class="pb-grid4">' + (partCards + junkCards || '<div class="pb-sub">รับ Data Shards เรียบร้อยแล้ว</div>') + '</div>' +
      '<div class="pb-dual-act">' +
        '<button type="button" class="pb-btn pb-btn-claim" data-pb-act="close-sub">กดรับรางวัลทั้งหมด</button>' +
        '<button type="button" class="pb-btn pb-btn-deploy" style="padding:7px 10px;font-size:10.6px;" data-pb-act="open-sub" data-pb-id="zone-select">ส่งโดรนสำรวจต่อ</button>' +
      '</div>';
  }

  function renderSubView(name, payload, E, D, st, prog, drone) {
    if (name === 'zone-select') return renderZoneSelectSubView(E, D, st, drone);
    if (name === 'drone-upgrade') return renderDroneUpgradeSubView(E, D, st);
    if (name === 'sensor-select') return renderSensorSelectSubView(E, D, st, payload);
    if (name === 'reward-modal') return renderRewardModalSubView(D, payload);
    return '<div class="pb-v-head"><span class="pb-v-title">' + esc(name) + '</span><button type="button" class="pb-btn pb-btn-sm" data-pb-act="close-sub">✕</button></div>';
  }

  // ============================================================================
  // TAB 4: ROOM & OUTFIT (2 Modes: Wardrobe + Decor — Pod-702 / Pod-703)
  // ============================================================================
  function renderRoomPane(E, D, st, prog, drone) {
    const U = ui();
    const resBar = U ? U.renderResourceBar(st, prog, drone) : '';
    const tabs = '<div class="pb-tabs">' +
      '<button type="button" class="pb-chip' + (vState.roomTab === 'wardrobe' ? ' pb-active' : '') + '" data-pb-act="v-room-tab" data-pb-id="wardrobe">ชุดเกราะ (Wardrobe)</button>' +
      '<button type="button" class="pb-chip' + (vState.roomTab === 'decor' ? ' pb-active' : '') + '" data-pb-act="v-room-tab" data-pb-id="decor">ตกแต่งห้อง (Decor)</button>' +
    '</div>';

    let body = '';
    if (vState.roomTab === 'wardrobe') {
      const selSuit = D.getSuit(vState.previewSuitId) || D.getSuit(st.equippedSuitId) || D.suits[0];
      const unlocked = st.unlockedSuits.includes(selSuit.id);
      const isEq = st.equippedSuitId === selSuit.id;
      const isSolid = document.getElementById('avatarStage') && document.getElementById('avatarStage').classList.contains('is-solid');

      const suitCards = D.suits.map((s) => {
        const unl = st.unlockedSuits.includes(s.id), eq = st.equippedSuitId === s.id;
        const meta = D.RARITY_META[s.rarity] || D.RARITY_META.common;
        return '<button type="button" class="pb-v-suit' + (selSuit.id === s.id ? ' pb-active' : '') + '" data-pb-act="v-sel-suit" data-pb-id="' + s.id + '">' +
          '<div class="pb-row"><b style="color:' + meta.color + ';font-size:10.5px;">' + esc(s.name) + '</b><span class="pb-sub">' + (eq ? 'ใส่อยู่' : (unl ? 'มีแล้ว' : s.shardCost)) + '</span></div>' +
          '<div class="pb-sub">' + esc(meta.label) + ' • สแกน +' + s.stats.droneSpeedPct + '%</div>' +
        '</button>';
      }).join('');

      body = '<div class="pb-v-wardrobe">' +
        '<div style="display:flex;flex-direction:column;align-items:center;gap:4px;">' +
          renderSuitPreviewSvg(selSuit) +
          '<div class="pb-tabs"><button type="button" class="pb-btn pb-btn-sm" data-pb-act="v-spin-360">360°</button>' +
          '<button type="button" class="pb-btn pb-btn-sm" id="btnRoomHoloToggle" data-pb-act="toggle-holo">' + (isSolid ? 'Solid' : 'Holo') + '</button></div>' +
        '</div>' +
        '<div class="pb-v-float-bonus">' +
          '<div class="pb-item-ttl" style="color:#7dd3fc;">' + esc(selSuit.name) + '</div>' +
          '<div class="pb-sub">' + esc(selSuit.desc) + '</div>' +
          '<div class="pb-diff-row"><span>ความเร็วสแกน</span><b class="pb-delta-pos">+' + selSuit.stats.droneSpeedPct + '%</b></div>' +
          '<div class="pb-diff-row"><span>พลังงานสูงสุด</span><b class="pb-delta-pos">+' + selSuit.stats.maxEnergyPct + '%</b></div>' +
          '<div class="pb-diff-row"><span>กันสึกหรอชิ้นส่วน</span><b class="pb-delta-pos">+' + selSuit.stats.wearResistPct + '%</b></div>' +
        '</div>' +
      '</div>' +
      '<div class="pb-v-suit-grid">' + suitCards + '</div>' +
      '<button type="button" class="pb-btn pb-btn-deploy' + (isEq ? ' pb-btn-claim' : '') + '" data-pb-act="v-equip-suit" data-pb-id="' + selSuit.id + '"' + (isEq ? ' disabled' : '') + '>' +
        (isEq ? 'กำลังสวมใส่ชุดนี้อยู่' : (unlocked ? 'สวมใส่ชุดนี้ (Equip Suit)' : 'ปลดล็อกและสวมใส่ (' + selSuit.shardCost + ' Shards)')) +
      '</button>';
    } else {
      const b = E.getComputedBonuses();
      const activeIds = Object.values(st.activeDecorSlots || {}).filter(Boolean);
      const draft = Array.isArray(vState.draftDecorIds) ? vState.draftDecorIds : activeIds.slice();
      if (!Array.isArray(vState.draftDecorIds)) vState.draftDecorIds = draft;

      const themeBtns = D.roomThemes.map((t) =>
        '<button type="button" class="pb-chip' + (st.roomThemeId === t.id ? ' pb-active' : '') + '" data-pb-act="v-set-theme" data-pb-id="' + t.id + '">' + esc(t.id) + '</button>'
      ).join('');

      const decorCards = D.decor.map((d) => {
        const unl = st.unlockedDecor.includes(d.id);
        const sel = draft.includes(d.id);
        return '<button type="button" class="pb-v-decor' + (sel ? ' pb-active' : '') + '" data-pb-act="v-toggle-draft-decor" data-pb-id="' + d.id + '">' +
          '<div class="pb-row"><span class="pb-pill">' + esc(d.slot) + '</span><span class="pb-sub">' + (sel ? 'เลือกแล้ว ✓' : (unl ? 'มีแล้ว' : d.shardCost + ' S')) + '</span></div>' +
          '<div class="pb-item-ttl">' + esc(d.name) + '</div>' +
          '<div class="pb-sub">ชาร์จ +' + d.stats.droneRechargePct + '% • Shards +' + d.stats.shardBonusPct + '%</div>' +
        '</button>';
      }).join('');

      const needUnlockCost = draft.filter((id) => !st.unlockedDecor.includes(id)).reduce((sum, id) => { const x = D.getDecor(id); return sum + (x ? x.shardCost : 0); }, 0);
      body = '<div class="pb-card">' +
        '<div class="pb-head"><span>ห้องพัก ' + esc(st.roomThemeId) + '</span><div class="pb-tabs">' + themeBtns + '</div></div>' +
        '<div class="pb-stat-grid">' +
          '<div class="pb-stat-box"><span>ชาร์จโดรนรวม</span><b>+' + b.droneRechargePct + '%</b></div>' +
          '<div class="pb-stat-box"><span>โบนัส Shards รวม</span><b>+' + b.shardBonusPct + '%</b></div>' +
          '<div class="pb-stat-box"><span>อัตราขยะปกติ</span><b>' + b.junkRatioBase + ':1</b></div>' +
          '<div class="pb-stat-box"><span>อัตราขยะโซนลึก</span><b>' + b.junkRatioDeep + ':1</b></div>' +
        '</div>' +
        '<div class="pb-item" style="border-color:rgba(251,191,36,.48);">' +
          '<div class="pb-item-info"><div class="pb-item-ttl" style="color:#fde68a;">Sovereign Crimson-Gold Overdrive</div>' +
          '<div class="pb-item-sub">' + (prog.hasMythicUltra ? 'สลับออร่าแดง-ทองบนเวทีตัวละคร' : 'ปลดล็อกเมื่อครอบครอง MX-00') + '</div></div>' +
          '<button type="button" class="pb-btn pb-btn-sm' + (st.stageOverdriveEnabled ? ' pb-btn-ultra' : '') + '" data-pb-act="toggle-overdrive"' + (prog.hasMythicUltra ? '' : ' disabled') + '>' + (st.stageOverdriveEnabled ? 'ON' : 'OFF') + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="pb-v-decor-grid">' + decorCards + '</div>' +
      '<button type="button" class="pb-btn pb-btn-deploy pb-btn-claim" data-pb-act="v-apply-decor">บันทึกการตกแต่ง (Apply Decor' + (needUnlockCost > 0 ? ' • ซื้อ ' + needUnlockCost + ' Shards' : '') + ')</button>' +
      '<div class="pb-card"><div class="pb-row"><span class="pb-sub">บรรยากาศพื้นหลังหน้า Home</span>' +
        '<select class="pb-chip" id="selRoomTheme" data-pb-act="room-theme">' +
          '<option value="default"' + (document.body.classList.contains('theme-midnight') || document.body.classList.contains('theme-warm') ? '' : ' selected') + '>Deep Space Cyan</option>' +
          '<option value="midnight"' + (document.body.classList.contains('theme-midnight') ? ' selected' : '') + '>Midnight Executive</option>' +
          '<option value="warm"' + (document.body.classList.contains('theme-warm') ? ' selected' : '') + '>Warm Lounge</option>' +
        '</select></div></div>';
    }
    return '<div class="pb-root">' + resBar + tabs + body + '</div>';
  }

  // ============================================================================
  // TAB 1: NON-DESTRUCTIVE 3 QUICK COMMAND CHIPS + NIRA 01 COMMAND SYSTEM SHEET
  // ============================================================================
  function runQuickCommand(cmdId) {
    const E = eng(); if (!E) return;
    const res = E.getQuickStatusReport(cmdId);
    if (!res || !res.ok) return;
    const nowStr = new Date().toTimeString().slice(0, 8);
    vState.cmdHistory.unshift({ time: nowStr, label: res.label, report: res.report });
    if (vState.cmdHistory.length > 20) vState.cmdHistory.length = 20;

    if (typeof global.BottomDrawerController !== 'undefined') {
      global.BottomDrawerController.selectTab('chat');
      if (global.BottomDrawerController.getSnap() === 'peek') global.BottomDrawerController.snapTo('half');
    }
    if (typeof global.addLog === 'function') {
      global.addLog(esc(res.prompt), 'user');
      global.addLog('[NIRA 01] ' + esc(res.report), 'nira');
    }
    try {
      if (global.LiveVoiceEngine && global.LiveVoiceEngine.isActive()) {
        global.LiveVoiceEngine.sendTextInLive(res.prompt);
      } else if (global.FallbackVoice && typeof global.FallbackVoice.speak === 'function') {
        global.FallbackVoice.speak(res.report);
      }
    } catch (_) {}
  }

  function ensureCmdSheet() {
    let el = document.getElementById(CMD_SHEET_ID);
    if (!el) {
      el = document.createElement('div');
      el.id = CMD_SHEET_ID;
      el.className = 'pb-v-sheet-bg';
      el.addEventListener('click', (ev) => {
        if (ev.target === el) { closeCommandSystem(); return; }
        const btn = ev.target.closest('[data-pb-act]');
        if (btn && eng()) handleAction(btn.getAttribute('data-pb-act'), btn.getAttribute('data-pb-id'), btn, eng());
      });
      document.body.appendChild(el);
    }
    return el;
  }

  function renderCommandSystem() {
    const bg = ensureCmdSheet();
    if (!vState.cmdSheetOpen) { bg.classList.remove('pb-open'); return; }
    const E = eng(), D = db();
    if (!E || !D) return;
    const st = E.getState(), prog = E.getAssemblyProgress(), drone = E.syncDroneState(undefined, { silent: true });
    const tabs = [
      ['quests', 'รายการภารกิจ'], ['settings', 'การตั้งค่า'], ['status', 'สถานะระบบ'], ['history', 'ประวัติ']
    ].map(([k, lbl]) => '<button type="button" class="pb-chip' + (vState.cmdTab === k ? ' pb-active' : '') + '" data-pb-act="v-cmd-tab" data-pb-id="' + k + '">' + lbl + '</button>').join('');

    let content = '';
    if (vState.cmdTab === 'quests') {
      const junkCnt = Object.values(st.inventoryJunk || {}).reduce((a, c) => a + c, 0);
      content = '<div class="pb-list">' +
        '<div class="pb-item"><div class="pb-item-info"><div class="pb-item-ttl">ประกอบร่างหลัก NIRA 01</div><div class="pb-item-sub">ความคืบหน้า ' + prog.count + '/30 (' + prog.percent + '%)</div></div><button type="button" class="pb-btn pb-btn-sm" data-pb-act="v-go-tab" data-pb-id="upgrade">เปิดแท็บ</button></div>' +
        '<div class="pb-item"><div class="pb-item-info"><div class="pb-item-ttl">ไล่ล่าชุด Mythic สีแดง → ปลุกตื่น MX-00</div><div class="pb-item-sub">Mythic ' + prog.mythicCount + '/5 | Hard Pity Rift ' + st.drone.zoneRiftRunsSinceMythic + '/100</div></div><button type="button" class="pb-btn pb-btn-sm" data-pb-act="v-go-tab" data-pb-id="drone">ส่งโดรน</button></div>' +
        '<div class="pb-item"><div class="pb-item-info"><div class="pb-item-ttl">คัดแยกขยะ &amp; หลอม 3-to-1</div><div class="pb-item-sub">ขยะรอคัดแยก ' + junkCnt + ' ชิ้น | Soft Pity ' + st.drone.junkPityCounter + '/8</div></div><button type="button" class="pb-btn pb-btn-sm" data-pb-act="v-qcmd" data-pb-id="CMD-QUEST">อ่านสรุป</button></div>' +
      '</div>';
    } else if (vState.cmdTab === 'settings') {
      content = '<div class="pb-list">' +
        '<div class="pb-item"><div class="pb-item-info"><div class="pb-item-ttl">ตั้งค่าหลัก &amp; 3-Layer NiraVault</div><div class="pb-item-sub">จัดการ API Key, เสียง LIVE และโหมด 3D GLB</div></div><button type="button" class="pb-btn pb-btn-sm" data-pb-act="v-open-app-settings">เปิดตั้งค่า</button></div>' +
        '<div class="pb-item"><div class="pb-item-info"><div class="pb-item-ttl">สลับธีมห้องพัก (Pod-702 / Pod-703)</div><div class="pb-item-sub">ปัจจุบัน: ' + esc(st.roomThemeId) + '</div></div><button type="button" class="pb-btn pb-btn-sm" data-pb-act="v-set-theme" data-pb-id="' + (st.roomThemeId === 'Pod-702' ? 'Pod-703' : 'Pod-702') + '">สลับห้อง</button></div>' +
        '<div class="pb-item"><div class="pb-item-info"><div class="pb-item-ttl">โหมดแสดงผลตัวละคร (Hologram / Solid)</div><div class="pb-item-sub">คงการทำงานร่วมกับเวที 3D/2D เดิม</div></div><button type="button" class="pb-btn pb-btn-sm" data-pb-act="toggle-holo">สลับโหมด</button></div>' +
      '</div>';
    } else if (vState.cmdTab === 'status') {
      const b = E.getComputedBonuses();
      const dmg = D.MAIN_CATEGORIES.map((c) => st.equippedParts[c]).filter((id) => id && Number(st.partDurability[id] ?? 100) < 100);
      content = '<div class="pb-stat-grid">' +
        '<div class="pb-stat-box"><span>Data Shards</span><b>' + st.dataShards.toLocaleString() + '</b></div>' +
        '<div class="pb-stat-box"><span>Nano-Repair Kit</span><b>' + st.nanoRepairKits + '</b></div>' +
        '<div class="pb-stat-box"><span>แบตเตอรี่โดรน</span><b>' + Math.floor(drone.battery) + '/' + Math.floor(drone.maxBattery) + '</b></div>' +
        '<div class="pb-stat-box"><span>โบนัส Shards</span><b>+' + b.shardBonusPct + '%</b></div>' +
      '</div>' +
      '<div class="pb-sub">ชิ้นส่วนที่สึกหรอ: ' + (dmg.length ? esc(dmg.join(', ')) : 'ทุกชิ้น 100% สมบูรณ์') + '</div>' +
      '<button type="button" class="pb-btn pb-btn-sm pb-btn-claim" data-pb-act="v-qcmd" data-pb-id="CMD-STATUS">ส่งรายงานสถานะลงแชท</button>';
    } else {
      const hist = vState.cmdHistory.length
        ? vState.cmdHistory.map((h) => '<div class="pb-item"><div class="pb-item-info"><div class="pb-item-ttl">[' + esc(h.time) + '] ' + esc(h.label) + '</div><div class="pb-item-sub">' + esc(h.report) + '</div></div></div>').join('')
        : '<div class="pb-sub">ยังไม่มีประวัติคำสั่งด่วนในรอบนี้</div>';
      content = '<div class="pb-stat-grid">' +
        '<div class="pb-stat-box"><span>ภารกิจสำเร็จ</span><b>' + st.stats.totalMissions + '</b></div>' +
        '<div class="pb-stat-box"><span>ขยะที่ย่อยแล้ว</span><b>' + st.stats.totalJunkSalvaged + '</b></div>' +
        '<div class="pb-stat-box"><span>คราฟต์/หลอมรวม</span><b>' + st.stats.totalCrafted + '</b></div>' +
        '<div class="pb-stat-box"><span>ซ่อมบำรุง</span><b>' + st.stats.totalRepairs + '</b></div>' +
      '</div><div class="pb-list">' + hist + '</div>';
    }

    bg.innerHTML = '<div class="pb-v-sheet">' +
      '<div class="pb-v-head"><span class="pb-v-title">NIRA 01 ระบบสั่งการ (Command System)</span><button type="button" class="pb-btn pb-btn-sm" data-pb-act="v-close-cmd">✕</button></div>' +
      '<div class="pb-tabs">' + tabs + '</div>' + content +
      '<div class="pb-sub" style="opacity:.75;">Playful Layer Only • แยกอิสระจากระบบเทรดและคำสั่งวิกฤต 2FA 100%</div>' +
    '</div>';
    bg.classList.add('pb-open');
  }

  function openCommandSystem(tab) {
    if (tab) vState.cmdTab = tab;
    vState.cmdSheetOpen = true;
    renderCommandSystem();
  }

  function closeCommandSystem() {
    vState.cmdSheetOpen = false;
    const el = document.getElementById(CMD_SHEET_ID);
    if (el) el.classList.remove('pb-open');
  }

  function injectChatQuickBar() {
    const paneChat = document.getElementById('pane-chat');
    if (!paneChat || document.getElementById(CHAT_BAR_ID)) return;
    const D = db(); if (!D) return;
    const bar = document.createElement('div');
    bar.id = CHAT_BAR_ID;
    bar.className = 'pb-v-chatbar';
    bar.innerHTML = D.quickCommands.map((c) =>
      '<button type="button" class="pb-v-qchip" data-pb-act="v-qcmd" data-pb-id="' + esc(c.id) + '">' + esc(c.label) + '</button>'
    ).join('') + '<button type="button" class="pb-v-qchip pb-v-qchip-cmd" data-pb-act="v-open-cmd">ระบบสั่งการ</button>';
    bar.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-pb-act]');
      if (btn && eng()) handleAction(btn.getAttribute('data-pb-act'), btn.getAttribute('data-pb-id'), btn, eng());
    });
    const consoleBox = document.getElementById('consoleBox');
    if (consoleBox && consoleBox.parentNode === paneChat) paneChat.insertBefore(bar, consoleBox);
    else paneChat.appendChild(bar);
  }

  // ============================================================================
  // Action Router (Plugged into window.NiraPhaseBUI)
  // ============================================================================
  function handleAction(act, id, btn, E) {
    const U = ui(), D = db();
    if (act === 'v-sel-zone') { vState.selectedZoneId = id; if (U) U.renderAll(); return true; }
    if (act === 'v-sel-dstat') { vState.selectedDroneStat = id; if (U) U.renderAll(); return true; }
    if (act === 'v-upg-drone') { const r = E.upgradeDroneStat(id); if (U) U.notify(r); return true; }
    if (act === 'v-open-sensor') { vState.selectedSensorSlot = Number(id) === 1 ? 1 : 0; vState.selectedSensorId = null; if (U) U.openSubView('sensor-select', { slot: vState.selectedSensorSlot }); return true; }
    if (act === 'v-back-upg') { if (U) U.openSubView('drone-upgrade'); return true; }
    if (act === 'v-pick-sensor') { vState.selectedSensorId = id; if (U) U.renderAll(); return true; }
    if (act === 'v-equip-sensor') { const r = E.equipDroneSensor(vState.selectedSensorSlot, id); if (U) { if (r.ok) U.openSubView('drone-upgrade'); U.notify(r); } return true; }
    if (act === 'v-unequip-sensor') { const r = E.unequipDroneSensor(Number(id)); if (U) U.notify(r); return true; }
    if (act === 'v-room-tab') { vState.roomTab = id; if (id === 'decor') vState.draftDecorIds = null; if (U) U.renderAll(); return true; }
    if (act === 'v-sel-suit') { vState.previewSuitId = id; if (U) U.renderAll(); return true; }
    if (act === 'v-equip-suit') { const r = E.equipSuit(id); if (U) U.notify(r); return true; }
    if (act === 'v-spin-360') { if (global.AvatarStage && typeof global.AvatarStage.toggleAutoSpin === 'function') global.AvatarStage.toggleAutoSpin(); return true; }
    if (act === 'v-set-theme') { const r = E.setRoomTheme(id); if (U) U.notify(r); if (vState.cmdSheetOpen) renderCommandSystem(); return true; }
    if (act === 'v-toggle-draft-decor') {
      const cur = Array.isArray(vState.draftDecorIds) ? vState.draftDecorIds.slice() : Object.values(E.getState().activeDecorSlots || {}).filter(Boolean);
      const item = D && D.getDecor(id);
      if (item) {
        const idx = cur.indexOf(id);
        if (idx >= 0) cur.splice(idx, 1);
        else {
          for (let i = cur.length - 1; i >= 0; i--) { const x = D.getDecor(cur[i]); if (x && x.slot === item.slot) cur.splice(i, 1); }
          cur.push(id);
        }
        vState.draftDecorIds = cur;
        if (U) U.renderAll();
      }
      return true;
    }
    if (act === 'v-apply-decor') {
      const ids = Array.isArray(vState.draftDecorIds) ? vState.draftDecorIds : [];
      const r = E.applyRoomDecor(ids);
      if (r.ok) vState.draftDecorIds = null;
      if (U) U.notify(r);
      return true;
    }
    if (act === 'v-qcmd') { runQuickCommand(id); if (vState.cmdSheetOpen) renderCommandSystem(); return true; }
    if (act === 'v-open-cmd') { openCommandSystem(); return true; }
    if (act === 'v-close-cmd') { closeCommandSystem(); return true; }
    if (act === 'v-cmd-tab') { vState.cmdTab = id; renderCommandSystem(); return true; }
    if (act === 'v-go-tab') {
      closeCommandSystem();
      if (global.BottomDrawerController) { global.BottomDrawerController.selectTab(id); global.BottomDrawerController.snapTo('full'); }
      return true;
    }
    if (act === 'v-open-app-settings') { closeCommandSystem(); if (typeof global.openSettings === 'function') global.openSettings(); return true; }
    if (act === 'toggle-holo' && vState.cmdSheetOpen) {
      if (global.AvatarStage && typeof global.AvatarStage.toggleForceSolid === 'function') global.AvatarStage.toggleForceSolid();
      renderCommandSystem();
      return true;
    }
    return false;
  }

  function mount() {
    if (vState.mounted) return true;
    if (!eng() || !db()) return false;
    injectViewStyles();
    injectChatQuickBar();
    vState.mounted = true;
    const U = ui();
    if (U && typeof U.renderAll === 'function') U.renderAll();
    return true;
  }

  function autoInit() {
    if (mount()) return;
    let tries = 0;
    const poll = setInterval(() => { tries += 1; if (mount() || tries > 40) clearInterval(poll); }, 100);
  }

  global.NiraPhaseBViews = Object.freeze({
    VERSION, mount, renderSubView, renderRoomPane, handleAction,
    openCommandSystem, closeCommandSystem, runQuickCommand
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoInit);
  else autoInit();
})(typeof window !== 'undefined' ? window : globalThis);
// EOF_VERIFIED: nira_phase_b_views_V3.3.5.js
