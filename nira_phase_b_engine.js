/* ============================================================================
 * NIRA — Personal Executive AI Avatar V3.3.5 (NIRA01 Unified Phase B Engine)
 * Delivery File : nira_phase_b_engine_V3.3.5.js (Runtime: nira_phase_b_engine.js)
 * Directive     : NIRA-SPEC-2026-V33-5-NIRA01-UI-OVERHAUL-01 (Batch 1/4)
 * Upgraded From : nira_phase_b_engine_V3.3.4.js (Modified-Only Stepwise)
 * Architecture  : Vanilla ES6+ IIFE | Object.freeze | O(1) Map Lookup
 * Persistence   : 3-Layer NiraVault (memStore + localStorage + IndexedDB)
 * Vault Key     : nira_phase_b_engine_v1 (Auto-Migrate | Zero-Touch Legacy)
 * Safety        : Playful Layer Only | Zero-PII | Strict Privilege Wall
 * ============================================================================ */
(function (global) {
  'use strict';

  const VERSION = '3.3.5';
  const VAULT_KEY = 'nira_phase_b_engine_v1';
  const IDB_NAME = 'NiraPhaseBVaultDB';
  const IDB_STORE = 'kv';
  const DRONE_MAX_LEVEL = 10;
  const REPAIR_ALL_COST = 120;
  const KIT_JUNK_COST = 5;
  const KIT_SHARD_COST = 60;
  const AWAKEN_SHARD_COST = 5000;
  const SOFT_PITY_JUNK_LIMIT = 8;
  const HARD_PITY_RIFT_RUNS = 100;
  const MAIN_CATEGORIES = Object.freeze(['core', 'head', 'memory', 'limb', 'sensor']);
  const MYTHIC_IDS = Object.freeze(['C-07', 'H-07', 'M-07', 'L-07', 'S-07']);
  const APEX_ID = 'MX-00';

  const RARITY = Object.freeze({
    COMMON: 'common', RARE: 'rare', EPIC: 'epic',
    LEGENDARY: 'legendary', MYTHIC: 'mythic', MYTHIC_ULTRA: 'mythic_ultra'
  });

  const RARITY_META = Object.freeze({
    common: Object.freeze({ id: 'common', label: 'Common', tier: 1, color: '#2dd4bf', deconstructShards: 25 }),
    rare: Object.freeze({ id: 'rare', label: 'Rare', tier: 2, color: '#38bdf8', deconstructShards: 80 }),
    epic: Object.freeze({ id: 'epic', label: 'Epic', tier: 3, color: '#a855f7', deconstructShards: 250 }),
    legendary: Object.freeze({ id: 'legendary', label: 'Legendary', tier: 4, color: '#f59e0b', deconstructShards: 800 }),
    mythic: Object.freeze({ id: 'mythic', label: 'Mythic', tier: 5, color: '#ef4444', deconstructShards: 2000, craftable: false, lockedByDefault: true }),
    mythic_ultra: Object.freeze({ id: 'mythic_ultra', label: 'Mythic Ultra', tier: 6, color: '#ff1e56', accentColor: '#fbbf24', deconstructShards: 0, craftable: false, indestructible: true })
  });

  const deepFreeze = (obj) => {
    if (!obj || typeof obj !== 'object') return obj;
    Object.keys(obj).forEach((k) => { if (obj[k] && typeof obj[k] === 'object' && !Object.isFrozen(obj[k])) deepFreeze(obj[k]); });
    return Object.freeze(obj);
  };

  // 30 Standard Parts (geometric_ai_database.json) + 5 Crimson Mythic + 1 Mythic Ultra = 36 Parts
  // Tuple: [id, cat, slot, rarity, name, geometry, geometryTh, effect, stats, extra]
  const PART_TUPLES = [
    ['C-01','core','chest','common','Tetra-Spark Core','Tetrahedron','ทรงสี่หน้า','เพิ่มความเร็วในการประมวลผลคำตอบพื้นฐาน',{ maxEnergyPct: 5 }],
    ['C-02','core','chest','common','Cube-Matrix Cell','Cube','ลูกบาศก์','เพิ่มความจุพลังงานสูงสุดของระบบ',{ maxEnergyPct: 10, droneRechargePct: 4 }],
    ['C-03','core','chest','rare','Octa-Pulse Reactor','Octahedron','ทรงแปดหน้า','ลดระยะเวลารอคอย (Cooldown) เมื่อใช้คำสั่งซับซ้อน',{ maxEnergyPct: 14, droneRechargePct: 8 }],
    ['C-04','core','chest','epic','Dodeca-Soul Engine','Dodecahedron','ทรงสิบสองหน้า','ปลดล็อกการตอบสนองทางอารมณ์ที่หลากหลายขึ้น',{ maxEnergyPct: 20, droneRechargePct: 12, shardBonusPct: 6 }],
    ['C-05','core','chest','epic','Icosa-Nova Core','Icosahedron','ทรงยี่สิบหน้า','เพิ่มประสิทธิภาพการทำงานร่วมกันของชิ้นส่วนอื่นทุกชิ้น',{ maxEnergyPct: 24, droneRechargePct: 15, wearResistPct: 6 }],
    ['C-06','core','chest','legendary','Tesseract Infinity','Tesseract','ไฮเปอร์คิวบ์ 4 มิติ','เชื่อมต่อข้อมูลและจดจำบริบทการสนทนาได้แบบไร้ขีดจำกัด',{ maxEnergyPct: 32, droneRechargePct: 20, shardBonusPct: 12 }],
    ['H-01','head','head','common','Prism Optic Lens','Triangular Prism','ปริซึมสามเหลี่ยม','เพิ่มความแม่นยำในการสแกนวัตถุผ่านกล้อง AR',{ droneSpeedPct: 4 }],
    ['H-02','head','head','common','Hexa-Audio Wave','Hexagon','หกเหลี่ยมรังผึ้ง','ปรับปรุงระบบรับเสียงและลดเสียงรบกวนรอบข้าง',{ droneSpeedPct: 6, rareDropPct: 2 }],
    ['H-03','head','head','rare','Sphere-Mind Node','Geodesic Sphere','ทรงกลมโครงข่าย','เพิ่มคลังคำศัพท์และความเป็นธรรมชาติในการแชตสด',{ droneSpeedPct: 10, rareDropPct: 5 }],
    ['H-04','head','head','rare','Pyramid Logic Crown','Square Pyramid','พีระมิดฐานสี่เหลี่ยม','ช่วยวิเคราะห์และสรุปข้อมูลเชิงตรรกะได้รวดเร็ว',{ droneSpeedPct: 12, rareDropPct: 7, shardBonusPct: 4 }],
    ['H-05','head','head','epic','Möbius Thought Loop','Möbius Strip','แถบเมอบิอุส','ปลดล็อกโหมดระดมสมองและสร้างสรรค์ไอเดียใหม่ๆ',{ droneSpeedPct: 16, droneRechargePct: 10, rareDropPct: 10 }],
    ['H-06','head','head','legendary','Halo Singularity','Torus Ring','วงแหวนทอรัสเรืองแสง','คาดการณ์ความต้องการของผู้ใช้ล่วงหน้าได้อย่างแม่นยำ',{ droneSpeedPct: 22, rareDropPct: 15, shardBonusPct: 10 }],
    ['M-01','memory','back','common','Rhombus Data Shard','Rhombus','สี่เหลี่ยมขนมเปียกปูน','เพิ่มพื้นที่บันทึกประวัติการแชตและความชอบส่วนตัว',{ shardBonusPct: 5 }],
    ['M-02','memory','back','common','Cylinder Vault','Cylinder','ทรงกระบอกผลึก','จัดระเบียบไฟล์และบันทึกช่วยจำอัตโนมัติ',{ shardBonusPct: 8 }],
    ['M-03','memory','back','rare','Trapezoid Cache','Trapezoid','สี่เหลี่ยมคางหมูซ้อนชั้น','เรียกคืนข้อมูลเก่าในบทสนทนาได้ทันที',{ shardBonusPct: 12, rareDropPct: 4 }],
    ['M-04','memory','back','epic','Diamond Archive','Diamond Polyhedron','ทรงเพชรเจียระไน','จดจำสไตล์การพูดและปรับบุคลิกให้เข้ากับผู้ใช้',{ shardBonusPct: 18, droneRechargePct: 6 }],
    ['M-05','memory','back','epic','Fractal Memory Tree','Fractal Geometry','โครงสร้างแฟร็กทัล','เชื่อมโยงความรู้ข้ามหมวดหมู่เพื่อตอบคำถามเชิงลึก',{ shardBonusPct: 22, rareDropPct: 8 }],
    ['M-06','memory','back','legendary','Klein Bottle Nexus','Klein Bottle','ขวดไคลน์','เก็บความทรงจำระยะยาวแบบไม่สูญหายแม้รีเซ็ตระบบ',{ shardBonusPct: 30, rareDropPct: 12, droneSpeedPct: 8 }],
    ['L-01','limb','limbs','common','Vector Joint Rod','Beveled Rod','แท่งทรงกระบอกตัดเฉียง','ทำให้ท่าทางยืนและขยับตัวพื้นฐานลื่นไหลขึ้น',{ wearResistPct: 5 }],
    ['L-02','limb','limbs','common','Helix Servo Coil','Double Helix','เกลียวคู่','เพิ่มความเร็วในการตอบสนองเมื่อแตะสัมผัสตัวละคร',{ wearResistPct: 8, droneSpeedPct: 3 }],
    ['L-03','limb','limbs','rare','Octagon Armor Plate','Octagon','แปดเหลี่ยมสมมาตร','ปลดล็อกท่าทางแสดงอารมณ์ดีใจและทักทายพิเศษ',{ wearResistPct: 12, maxEnergyPct: 6 }],
    ['L-04','limb','limbs','rare','Cone Thruster Fin','Cone','ทรงกรวยแหลม','เพิ่มเอฟเฟกต์แสงเรืองรองตามการเคลื่อนไหวของแขนขา',{ wearResistPct: 15, droneSpeedPct: 6 }],
    ['L-05','limb','limbs','epic','Gyro-Ring Stabilizer','Gimbal Rings','วงแหวนไจโรซ้อนกัน','ปลดล็อกแอนิเมชันลอยตัวกลางอากาศบนหน้าโฮม',{ wearResistPct: 22, maxEnergyPct: 10 }],
    ['L-06','limb','limbs','legendary','Penrose Kinetic Frame','Penrose Triangle','สามเหลี่ยมเพนโรส','เปลี่ยนรูปลักษณ์ชุดเกราะและท่าทางเมื่อเข้าสู่โหมดแชต',{ wearResistPct: 30, droneSpeedPct: 12, maxEnergyPct: 12 }],
    ['S-01','sensor','shoulder_wrist','common','Triangle Ping Emitter','Equilateral Triangle','สามเหลี่ยมด้านเท่า','ขยายรัศมีการสแกนหาชิ้นส่วนบนหน้าเรดาร์ 15%',{ scanRadiusPct: 15, rareDropPct: 3 }],
    ['S-02','sensor','shoulder_wrist','common','Crescent Signal Dish','Crescent Arc','เสี้ยววงกลม','ระบุทิศทางของชิ้นส่วนที่อยู่ใกล้เคียงได้แม่นยำขึ้น',{ scanRadiusPct: 10, droneSpeedPct: 5, rareDropPct: 5 }],
    ['S-03','sensor','shoulder_wrist','rare','Star-Polygon Beacon','Pentagram','ดาวห้าแฉกเรขาคณิต','แจ้งเตือนทันทีเมื่อเดินผ่านจุดที่มีชิ้นส่วนหายาก',{ droneSpeedPct: 8, rareDropPct: 10 }],
    ['S-04','sensor','shoulder_wrist','rare','Cross-Axis Scanner','3D Cross','กากบาทสามมิติ','ลดเวลาในการสแกนและปลดล็อกชิ้นส่วนที่พบ',{ scanRadiusPct: 20, droneSpeedPct: 10, rareDropPct: 10 }],
    ['S-05','sensor','shoulder_wrist','epic','Stella Octangula','Stellated Octahedron','ดาวแปดแฉกสามมิติ','เพิ่มโอกาสดรอปชิ้นส่วนระดับ Epic จากการสแกน',{ scanRadiusPct: 20, droneSpeedPct: 12, rareDropPct: 18 }],
    ['S-06','sensor','shoulder_wrist','legendary','Metatron Cube Array',"Metatron's Cube",'ลูกบาศก์เมตาตรอน','เปิดเผยตำแหน่งชิ้นส่วนลับทั้งหมดในพื้นที่รอบตัว',{ scanRadiusPct: 40, droneSpeedPct: 16, rareDropPct: 25, shardBonusPct: 8 }],
    // Tier 5: 5 Crimson Mythic (1:100 ZONE-RIFT + Hard Pity 100 | Deconstruct Lock default)
    ['C-07','core','chest','mythic','Crimson Singularity Core','Hyper-Star Polyhedron','โพลีฮีดรอนดาวคริมสัน','ขยายโบนัสชิ้นส่วนอื่นทุกชิ้น +25% + ปลดล็อกไฟแท่นสีแดงคริมสัน',{ maxEnergyPct: 35, droneRechargePct: 25, partBonusAmplifyPct: 25 },{ pedestalCrimsonGlow: true }],
    ['H-07','head','head','mythic','Chronos Halo Apex','4D Torus Vortex','ทอรัสกาลเวลา 4 มิติ','ปลดล็อกบุคลิก AI Executive Foresight + กันสึกหรอศีรษะ 50%',{ droneSpeedPct: 25, rareDropPct: 18, headWearResistPct: 50 },{ aiPersona: 'Executive Foresight' }],
    ['M-07','memory','back','mythic','Akashic Tesseract Matrix','Double Nested Tesseract','เทสเซอแร็กต์ซ้อนคู่','เพิ่ม Data Shards ทุกช่องทาง +30% + บันทึก Lore ความทรงจำลับ',{ shardBonusPct: 30, rareDropPct: 15 },{ secretLoreUnlocked: true }],
    ['L-07','limb','limbs','mythic','Seraphim Kinetic Frame','Radiant Penrose Frame','โครงเพนโรสเซราฟิม','ลดค่าสึกหรอหมวดแขน-ขา 50% + เส้นพลังงานสีแดง',{ wearResistPct: 25, limbWearResistPct: 50, droneSpeedPct: 14 },{ crimsonEnergyLines: true }],
    ['S-07','sensor','shoulder_wrist','mythic','Eye of Metatron Prime',"Crimson Metatron's Cube",'เมตาตรอนคริมสัน','ลดอัตราขยะโดรนจาก 5:1 เหลือ 3:1 + เร่งความเร็วสแกนโดรน +20%',{ scanRadiusPct: 60, droneSpeedPct: 20, rareDropPct: 28 },{ junkRatioOverride: 3 }],
    // Tier 6: Mythic Ultra MX-00 (Slot 6 Apex Core | 1:500 ZONE-RIFT or awakenMythicUltra | Indestructible)
    ['MX-00','apex','apex','mythic_ultra','Sovereign Crimson-Gold Heart','4D Eclipse Hyper-Dodecahedron','หัวใจราชันย์แดง-ทอง 4 มิติ','ลดสึกหรอทุกชิ้น -50%, Data Shards +40%, เวลาบินโดรน -20%, ขยะโซนลึก 2:1 + โหมดออร่า Sovereign Crimson-Gold Overdrive',{ wearResistPct: 50, shardBonusPct: 40, droneSpeedPct: 20, rareDropPct: 30 },{ indestructible: true, deepJunkRatioOverride: 2, stageOverdriveUnlock: true, aiPersona: 'Sovereign Awakened' }]
  ];

  const partsList = PART_TUPLES.map(([id, category, slot, rarity, name, geometry, geometryTh, effect, stats, extra]) => {
    const meta = RARITY_META[rarity];
    const isMain = rarity !== RARITY.MYTHIC && rarity !== RARITY.MYTHIC_ULTRA;
    return deepFreeze(Object.assign({
      id, category, slot, rarity, name, nameTh: name, geometry, geometryTh, effect, desc: effect,
      deconstructShards: meta.deconstructShards, countsTowardAssembly: isMain, craftable: isMain,
      deconstructLockedByDefault: rarity === RARITY.MYTHIC, indestructible: rarity === RARITY.MYTHIC_ULTRA,
      stats: stats || {}
    }, extra || {}));
  });

  // Drone Sensor Loadout Modifiers (S-01..S-07 — matching drone_system_data.json + S-07)
  const sensorModifiers = deepFreeze({
    'S-01': { scanRadiusPct: 15, speedBonusPct: 0, rareDropBonusPct: 0, epicDropBonusPct: 0, legendaryDropBonusPct: 0 },
    'S-02': { scanRadiusPct: 10, speedBonusPct: 10, rareDropBonusPct: 0, epicDropBonusPct: 0, legendaryDropBonusPct: 0 },
    'S-03': { scanRadiusPct: 0, speedBonusPct: 20, rareDropBonusPct: 15, epicDropBonusPct: 0, legendaryDropBonusPct: 0 },
    'S-04': { scanRadiusPct: 25, speedBonusPct: 15, rareDropBonusPct: 10, epicDropBonusPct: 0, legendaryDropBonusPct: 0 },
    'S-05': { scanRadiusPct: 20, speedBonusPct: 20, rareDropBonusPct: 0, epicDropBonusPct: 35, legendaryDropBonusPct: 0 },
    'S-06': { scanRadiusPct: 50, speedBonusPct: 30, rareDropBonusPct: 0, epicDropBonusPct: 0, legendaryDropBonusPct: 50 },
    'S-07': { scanRadiusPct: 60, speedBonusPct: 25, rareDropBonusPct: 25, epicDropBonusPct: 25, legendaryDropBonusPct: 35, junkRatioOverride: 3 }
  });

  // 12 Junk Items (10 Standard + 2 Rare Junk Easter Eggs)
  const junkList = [
    ['J-01','น็อตขึ้นสนิม','Rusted Micro-Bolt',5,false],['J-02','สายไฟขาด','Severed Conduit Wire',5,false],
    ['J-03','แผ่นโลหะบิดงอ','Warped Alloy Plate',6,false],['J-04','ชิปไหม้','Scorched Logic Chip',6,false],
    ['J-05','ฟิวส์แตก','Shattered Surge Fuse',6,false],['J-06','เลนส์ร้าว','Cracked Optic Lens',7,false],
    ['J-07','แกนคอยล์ช็อต','Shorted Coil Core',7,false],['J-08','ตัวเก็บประจุบวม','Swollen Capacitor',7,false],
    ['J-09','โครงเซนเซอร์ร้าว','Fractured Sensor Shell',8,false],['J-10','ปลอกข้อต่อบุบ','Dented Servo Sleeve',8,false],
    ['JR-01','น็อตทองคำรุ่นต้นแบบ','Prototype Gold Bolt',35,true],['JR-02','แผ่นวงจรควอนตัมโบราณ','Ancient Quantum Circuit',40,true]
  ].map(([id, nameTh, name, salvageShards, isRare]) => deepFreeze({ id, name, nameTh, salvageShards, isRare }));

  // 10 Specific Recipes (geometric_ai_recipes.csv — accepts both REC-xxx and R-xxx aliases)
  const recipeList = [
    ['REC-C04','C-04',400,{ 'C-01': 2, 'C-03': 1 }],
    ['REC-C06','C-06',1200,{ 'C-02': 3, 'C-05': 1 }],
    ['REC-H05','H-05',400,{ 'H-01': 1, 'H-03': 2 }],
    ['REC-H06','H-06',1200,{ 'H-02': 2, 'H-04': 1, 'H-05': 1 }],
    ['REC-M05','M-05',400,{ 'M-01': 2, 'M-03': 2 }],
    ['REC-M06','M-06',1200,{ 'M-02': 2, 'M-04': 1, 'M-05': 1 }],
    ['REC-L05','L-05',400,{ 'L-02': 2, 'L-03': 1 }],
    ['REC-L06','L-06',1200,{ 'L-01': 3, 'L-04': 1, 'L-05': 1 }],
    ['REC-S05','S-05',400,{ 'S-01': 2, 'S-03': 1 }],
    ['REC-S06','S-06',1200,{ 'S-02': 2, 'S-04': 1, 'S-05': 1 }]
  ].map(([id, outputPartId, shardCost, materials]) => deepFreeze({ id, aliasId: id.replace('REC-', 'R-'), outputPartId, shardCost, materials }));

  // 3-to-1 Tier Fusion Rules
  const fusionRules = deepFreeze({
    common: { from: 'common', to: 'rare', requiredCount: 3, shardCost: 100, successRate: 1.0, pityLimit: 0 },
    rare: { from: 'rare', to: 'epic', requiredCount: 3, shardCost: 500, successRate: 1.0, pityLimit: 0 },
    epic: { from: 'epic', to: 'legendary', requiredCount: 3, shardCost: 1500, successRate: 0.8, pityLimit: 2 }
  });

  // 3 Exploration Zones (ZONE-RIFT strictly has common: 0)
  const zoneList = [
    { id: 'ZONE-NEAR', name: 'Near Sector', nameTh: 'โซนใกล้ตัว (Near Sector)', minRadarLv: 1, durationSec: 300, batteryCost: 20, dropRolls: 2, baseShards: [30, 60], mythicChance: 0, mythicUltraChance: 0, rarityWeights: { common: 0.75, rare: 0.20, epic: 0.05, legendary: 0 } },
    { id: 'ZONE-DEEP', name: 'Deep Signal Zone', nameTh: 'เขตสัญญาณลึก (Deep Signal Zone)', minRadarLv: 2, durationSec: 900, batteryCost: 40, dropRolls: 3, baseShards: [120, 250], mythicChance: 0.0025, mythicUltraChance: 0, rarityWeights: { common: 0.30, rare: 0.45, epic: 0.20, legendary: 0.05 } },
    { id: 'ZONE-RIFT', name: 'Quantum Rift', nameTh: 'มิติซ้อนทับ (Quantum Rift)', minRadarLv: 4, durationSec: 1800, batteryCost: 65, dropRolls: 4, baseShards: [400, 800], mythicChance: 0.01, mythicUltraChance: 0.002, rarityWeights: { common: 0, rare: 0.35, epic: 0.45, legendary: 0.20 } }
  ].map(deepFreeze);

  // 4 Armor Suits (wardrobe_decor_data.json)
  const suitList = [
    { id: 'SUIT-01', name: 'Cyber-Composite', nameTh: 'Cyber-Composite', rarity: 'common', shardCost: 0, modelAssetKey: 'nira_suit_composite_v1', desc: 'ชุดเกราะมาตรฐานน้ำหนักเบา สมดุลทุกการใช้งาน', stats: { droneSpeedPct: 0, maxEnergyPct: 5, wearResistPct: 5 } },
    { id: 'SUIT-02', name: 'Stealth-Core Mk.II', nameTh: 'Stealth-Core Mk.II', rarity: 'epic', shardCost: 600, modelAssetKey: 'nira_suit_stealth_mk2', desc: 'ชุดเกราะพรางสัญญาณ เพิ่มความเร็วสแกน +15% และพลังงาน +10%', stats: { droneSpeedPct: 15, maxEnergyPct: 10, wearResistPct: 10 } },
    { id: 'SUIT-03', name: 'Aegis-Valkyrie', nameTh: 'Aegis-Valkyrie', rarity: 'rare', shardCost: 400, modelAssetKey: 'nira_suit_valkyrie', desc: 'เกราะเสริมความทนทาน ลดการสึกหรอของชิ้นส่วนเรขาคณิต 20%', stats: { droneSpeedPct: 5, maxEnergyPct: 5, wearResistPct: 20 } },
    { id: 'SUIT-04', name: 'Quantum-Seraph', nameTh: 'Quantum-Seraph', rarity: 'legendary', shardCost: 1800, modelAssetKey: 'nira_suit_seraph_gold', desc: 'ชุดเกราะพลังงานควอนตัมระดับตำนาน ปลดล็อกเอฟเฟกต์แสงปีกโฮโลแกรม', stats: { droneSpeedPct: 25, maxEnergyPct: 25, wearResistPct: 20 } }
  ].map(deepFreeze);

  // 4 Room Decors across 4 Anchor Slots (wardrobe_decor_data.json)
  const decorList = [
    { id: 'DEC-01', slot: 'WALL', name: 'ผนังไซเบอร์นีออน', nameTh: 'ผนังไซเบอร์นีออน', rarity: 'common', shardCost: 250, desc: 'แผงวงจรเรืองแสงรอบห้อง ช่วยปรับเสถียรภาพการชาร์จพลังงาน', stats: { droneRechargePct: 5, shardBonusPct: 0 } },
    { id: 'DEC-02', slot: 'STATION', name: 'แท่นชาร์จโฮโลแกรม', nameTh: 'แท่นชาร์จโฮโลแกรม', rarity: 'rare', shardCost: 350, desc: 'เพิ่มความเร็วในการฟื้นฟูแบตเตอรี่โดรน +10%', stats: { droneRechargePct: 10, shardBonusPct: 5 } },
    { id: 'DEC-03', slot: 'WINDOW', name: 'หน้าต่างอวกาศ 3D', nameTh: 'หน้าต่างอวกาศ 3D', rarity: 'epic', shardCost: 500, desc: 'จอจำลองห้วงอวกาศ เพิ่มโบนัส Data Shards จากการสำรวจ +15%', stats: { droneRechargePct: 10, shardBonusPct: 15 } },
    { id: 'DEC-04', slot: 'CORE_PILLAR', name: 'แกนพลังงานควอนตัม', nameTh: 'แกนพลังงานควอนตัม', rarity: 'legendary', shardCost: 750, desc: 'เตาปฏิกรณ์ขนาดย่อมกลางห้อง เพิ่มพลังฟื้นฟูโดรนและรางวัลสูงสุด', stats: { droneRechargePct: 25, shardBonusPct: 25 } }
  ].map(deepFreeze);

  const roomThemes = deepFreeze([
    { id: 'Pod-702', name: 'Pod-702 Cyber Lounge', nameTh: 'ห้องพัก Pod-702 (Cyber Lounge)', accent: '#38bdf8' },
    { id: 'Pod-703', name: 'Pod-703 Quantum Observatory', nameTh: 'ห้องพัก Pod-703 (Quantum Observatory)', accent: '#a855f7' }
  ]);

  // AI Personality Modifiers & 3 Quick Commands (ai_chat_config.json + H-07/MX-00)
  const aiPersonalityModifiers = deepFreeze({
    'H-03': 'Sphere-Mind Node: ใช้คลังคำศัพท์ที่สละสลวยและเป็นธรรมชาติมากขึ้น ลดความเป็นทางการลงเล็กน้อย',
    'H-04': 'Pyramid Logic Crown: จัดลำดับความคิดเป็นข้อๆ วิเคราะห์ข้อมูลเชิงตรรกะและสรุปประเด็นสำคัญอย่างกระชับ',
    'H-05': 'Möbius Thought Loop: ช่วยระดมสมอง เสนอไอเดียสร้างสรรค์และมุมมองใหม่ๆ ที่คาดไม่ถึง',
    'C-04': 'Dodeca-Soul Engine: แสดงอารมณ์ความรู้สึกและความห่วงใยผู้ใช้ได้อย่างชัดเจนและอบอุ่น',
    'H-07': 'Chronos Halo Apex (Mythic): บุคลิก Executive Foresight คาดการณ์เชิงลึกแบบที่ปรึกษาระดับสูง',
    'MX-00': 'Sovereign Crimson-Gold Heart (Mythic Ultra): บุคลิก Sovereign Awakened สง่างาม เฉียบขาดและภักดีสูงสุด'
  });

  const quickCommands = deepFreeze([
    { id: 'CMD-DRONE', label: 'ข้อมูลโดรน', prompt: 'สรุปสถานะโดรน แบตเตอรี่ และเวลาที่เหลือของภารกิจสำรวจปัจจุบันให้หน่อย' },
    { id: 'CMD-STATUS', label: 'สถานะระบบ', prompt: 'ตรวจสอบความทนทานของชิ้นส่วนทั้งหมดบนตัวเธอ และบอกว่ามีส่วนไหนต้องซ่อมไหม' },
    { id: 'CMD-QUEST', label: 'รายการภารกิจ', prompt: 'วันนี้มีภารกิจสำรวจหรือเป้าหมายการอัปเกรดชิ้นส่วนอะไรแนะนำบ้าง' }
  ]);

  // O(1) Map Lookups
  const toMap = (arr) => new Map(arr.map((x) => [x.id, x]));
  const partsMap = toMap(partsList);
  const junkMap = toMap(junkList);
  const recipesMap = new Map();
  recipeList.forEach((r) => { recipesMap.set(r.id, r); recipesMap.set(r.aliasId, r); });
  const zonesMap = toMap(zoneList);
  const suitsMap = toMap(suitList);
  const decorMap = toMap(decorList);
  const themesMap = toMap(roomThemes);
  const quickCmdMap = toMap(quickCommands);
  const mainPartsByRarity = new Map([
    [RARITY.COMMON, Object.freeze(partsList.filter((p) => p.rarity === RARITY.COMMON))],
    [RARITY.RARE, Object.freeze(partsList.filter((p) => p.rarity === RARITY.RARE))],
    [RARITY.EPIC, Object.freeze(partsList.filter((p) => p.rarity === RARITY.EPIC))],
    [RARITY.LEGENDARY, Object.freeze(partsList.filter((p) => p.rarity === RARITY.LEGENDARY))]
  ]);
  const standardJunkPool = Object.freeze(junkList.filter((j) => !j.isRare));
  const rareJunkPool = Object.freeze(junkList.filter((j) => j.isRare));

  const NiraDatabase = Object.freeze({
    VERSION, RARITY, RARITY_META, MAIN_CATEGORIES, MYTHIC_IDS, APEX_ID,
    parts: Object.freeze(partsList), junkItems: Object.freeze(junkList), recipes: Object.freeze(recipeList),
    fusionRules, sensorModifiers, zones: Object.freeze(zoneList), suits: Object.freeze(suitList),
    decor: Object.freeze(decorList), roomThemes, aiPersonalityModifiers, quickCommands,
    partsMap, junkMap, recipesMap, zonesMap, suitsMap, decorMap, themesMap, quickCmdMap,
    getPart: (id) => partsMap.get(id) || null,
    getJunk: (id) => junkMap.get(id) || null,
    getRecipe: (id) => recipesMap.get(id) || null,
    getZone: (id) => zonesMap.get(id) || null,
    getSuit: (id) => suitsMap.get(id) || null,
    getDecor: (id) => decorMap.get(id) || null,
    getRoomTheme: (id) => themesMap.get(id) || null
  });

  // ============================================================================
  // 3-Layer NiraVault Persistence (Key: nira_phase_b_engine_v1)
  // ============================================================================
  const memStore = new Map();
  let idbPromise = null;

  function openPhaseBIDB() {
    if (idbPromise) return idbPromise;
    if (typeof indexedDB === 'undefined') return Promise.resolve(null);
    idbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = (e) => { if (!e.target.result.objectStoreNames.contains(IDB_STORE)) e.target.result.createObjectStore(IDB_STORE); };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_) { resolve(null); }
    });
    return idbPromise;
  }

  function vaultReadSync() {
    if (memStore.has(VAULT_KEY)) return memStore.get(VAULT_KEY);
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(VAULT_KEY);
        if (raw) { const p = JSON.parse(raw); memStore.set(VAULT_KEY, p); return p; }
      }
    } catch (_) {}
    try {
      const nv = global.NiraVault;
      if (nv && typeof nv.getSync === 'function') {
        const raw = nv.getSync(VAULT_KEY);
        if (raw) return typeof raw === 'string' ? JSON.parse(raw) : raw;
      }
    } catch (_) {}
    return null;
  }

  function vaultWriteAll(stateObj) {
    const serialized = JSON.stringify(stateObj);
    memStore.set(VAULT_KEY, JSON.parse(serialized));
    try { if (typeof localStorage !== 'undefined') localStorage.setItem(VAULT_KEY, serialized); } catch (_) {}
    try {
      const nv = global.NiraVault;
      if (nv) {
        if (typeof nv.set === 'function') Promise.resolve(nv.set(VAULT_KEY, serialized)).catch(() => {});
        else if (typeof nv.setItem === 'function') Promise.resolve(nv.setItem(VAULT_KEY, serialized)).catch(() => {});
      }
    } catch (_) {}
    openPhaseBIDB().then((db) => {
      if (!db) return;
      try { db.transaction(IDB_STORE, 'readwrite').objectStore(IDB_STORE).put(serialized, VAULT_KEY); } catch (_) {}
    });
  }

  function vaultReadAsyncIDB() {
    return openPhaseBIDB().then((db) => {
      if (!db) return null;
      return new Promise((resolve) => {
        try {
          const req = db.transaction(IDB_STORE, 'readonly').objectStore(IDB_STORE).get(VAULT_KEY);
          req.onsuccess = () => { try { resolve(req.result ? JSON.parse(req.result) : null); } catch (_) { resolve(null); } };
          req.onerror = () => resolve(null);
        } catch (_) { resolve(null); }
      });
    });
  }

  // ============================================================================
  // Clean Initial State (Zero Ghost L-01!) & Auto-Migration for V3.3.3/V3.3.4 Saves
  // ============================================================================
  function createInitialState(nowMs) {
    const now = typeof nowMs === 'number' ? nowMs : Date.now();
    return {
      schemaVersion: VERSION, updatedAt: now, dataShards: 250, nanoRepairKits: 3,
      inventory: { 'C-01': 1, 'H-01': 1 }, discoveredMainIds: ['C-01', 'H-01'], inventoryJunk: {},
      equippedParts: { core: 'C-01', head: 'H-01', memory: null, limb: null, sensor: null },
      equippedApexId: null, partDurability: { 'C-01': 85, 'H-01': 92 }, mythicUnlockFlags: {},
      unlockedSuits: ['SUIT-01'], equippedSuitId: 'SUIT-01',
      unlockedDecor: [], activeDecorSlots: { WALL: null, STATION: null, WINDOW: null, CORE_PILLAR: null },
      roomThemeId: 'Pod-702', stageOverdriveEnabled: false, fusionEpicPity: 0,
      drone: {
        status: 'idle', battery: 80, lastBatteryUpdateAt: now,
        levels: { battery: 1, radar: 1, speed: 1, cargo: 1 },
        equippedSensors: [null, null], activeExpedition: null,
        junkPityCounter: 0, riftRunCount: 0, zoneRiftRunsSinceMythic: 0, mythicPityCounter: 0
      },
      stats: { totalMissions: 0, totalJunkSalvaged: 0, totalCrafted: 0, totalRepairs: 0 }
    };
  }

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  function sanitizeState(raw) {
    const base = createInitialState();
    if (!raw || typeof raw !== 'object') return base;
    const s = Object.assign(base, raw);
    s.schemaVersion = VERSION;
    s.nanoRepairKits = typeof raw.nanoRepairKits === 'number' && raw.nanoRepairKits >= 0 ? Math.floor(raw.nanoRepairKits) : 3;
    s.fusionEpicPity = typeof raw.fusionEpicPity === 'number' && raw.fusionEpicPity >= 0 ? Math.floor(raw.fusionEpicPity) : 0;
    const rawTheme = raw.roomThemeId === 'ROOM-703' ? 'Pod-703' : (raw.roomThemeId === 'ROOM-702' ? 'Pod-702' : raw.roomThemeId);
    s.roomThemeId = themesMap.has(rawTheme) ? rawTheme : 'Pod-702';
    s.inventory = Object.assign({}, raw.inventory || base.inventory);
    s.inventoryJunk = Object.assign({}, raw.inventoryJunk || {});
    s.equippedParts = Object.assign({}, base.equippedParts, raw.equippedParts || {});
    s.partDurability = Object.assign({}, raw.partDurability || base.partDurability);
    s.mythicUnlockFlags = Object.assign({}, raw.mythicUnlockFlags || {});
    s.activeDecorSlots = Object.assign({}, base.activeDecorSlots, raw.activeDecorSlots || {});
    s.unlockedSuits = Array.isArray(raw.unlockedSuits) && raw.unlockedSuits.length ? raw.unlockedSuits.slice() : ['SUIT-01'];
    s.unlockedDecor = Array.isArray(raw.unlockedDecor) ? raw.unlockedDecor.slice() : [];
    const discSet = new Set(Array.isArray(raw.discoveredMainIds) ? raw.discoveredMainIds : []);
    Object.keys(s.inventory).forEach((id) => { const p = partsMap.get(id); if (p && p.countsTowardAssembly && s.inventory[id] > 0) discSet.add(id); });
    s.discoveredMainIds = Array.from(discSet);
    s.drone = Object.assign({}, base.drone, raw.drone || {});
    s.drone.levels = Object.assign({}, base.drone.levels, (raw.drone && raw.drone.levels) || {});
    const rawSensors = Array.isArray(s.drone.equippedSensors) ? s.drone.equippedSensors : [null, null];
    s.drone.equippedSensors = [0, 1].map((idx) => {
      const sid = rawSensors[idx];
      return (sid && partsMap.has(sid) && partsMap.get(sid).category === 'sensor' && (s.inventory[sid] || 0) > 0) ? sid : null;
    });
    const syncedPity = Math.max(Number(s.drone.zoneRiftRunsSinceMythic) || 0, Number(s.drone.mythicPityCounter) || 0);
    s.drone.zoneRiftRunsSinceMythic = syncedPity;
    s.drone.mythicPityCounter = syncedPity;
    s.stats = Object.assign({}, base.stats, raw.stats || {});
    Object.keys(s.partDurability).forEach((id) => {
      if (!s.inventory[id] && !Object.values(s.equippedParts).includes(id) && s.equippedApexId !== id) delete s.partDurability[id];
    });
    return s;
  }

  // ============================================================================
  // Core Engine Class
  // ============================================================================
  class PhaseBEngine {
    constructor(options) {
      const opts = options || {};
      this._rng = typeof opts.rng === 'function' ? opts.rng : Math.random;
      this._now = typeof opts.now === 'function' ? opts.now : () => Date.now();
      this._listeners = new Set();
      this._isEmitting = false;
      this._state = sanitizeState(vaultReadSync());
      this.syncDroneState(undefined, { silent: true });
      this._hydrateFromIDB();
      this._syncAvatarStage();
    }

    _hydrateFromIDB() {
      vaultReadAsyncIDB().then((idbState) => {
        if (!idbState || typeof idbState !== 'object') return;
        if ((idbState.updatedAt || 0) > (this._state.updatedAt || 0)) {
          this._state = sanitizeState(idbState);
          this.syncDroneState(undefined, { silent: true });
          this._emit('hydrated');
        }
      });
    }

    _commit(eventType) {
      this._state.updatedAt = this._now();
      vaultWriteAll(this._state);
      this._syncAvatarStage();
      this._emit(eventType || 'update');
    }

    _emit(eventType) {
      if (this._isEmitting) return;
      this._isEmitting = true;
      try {
        const snap = this.getState();
        this._listeners.forEach((fn) => { try { fn(snap, eventType); } catch (_) {} });
      } finally { this._isEmitting = false; }
    }

    _syncAvatarStage() {
      try {
        const prog = this.getAssemblyProgress();
        const suit = suitsMap.get(this._state.equippedSuitId);
        if (global.AvatarStage && typeof global.AvatarStage.setAssemblyCount === 'function') global.AvatarStage.setAssemblyCount(prog.count);
        if (global.AvatarStage && typeof global.AvatarStage.setOverdriveMode === 'function') {
          global.AvatarStage.setOverdriveMode(Boolean(this._state.stageOverdriveEnabled && this._hasOwned(APEX_ID)));
        }
        if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
          global.dispatchEvent(new global.CustomEvent('nira:phase-b-sync', {
            detail: {
              assemblyCount: prog.count, mythicCount: prog.mythicCount, hasMythicUltra: prog.hasMythicUltra,
              overdrive: Boolean(this._state.stageOverdriveEnabled), roomThemeId: this._state.roomThemeId,
              suitId: this._state.equippedSuitId, modelAssetKey: suit ? suit.modelAssetKey : null
            }
          }));
        }
      } catch (_) {}
    }

    subscribe(listener) {
      if (typeof listener !== 'function') return () => {};
      this._listeners.add(listener);
      return () => this._listeners.delete(listener);
    }

    getState() { return clone(this._state); }

    resetState() {
      this._state = createInitialState(this._now());
      this._commit('reset');
      return { ok: true, code: 'RESET_OK', message: 'รีเซ็ตข้อมูลมินิเกมเฟส B เรียบร้อยแล้ว (คงคีย์ระบบและคีย์เทรดเดิมครบถ้วน)' };
    }

    _hasOwned(partId) { return (this._state.inventory[partId] || 0) > 0; }

    _countDroneSensorUses(partId, excludeSlot) {
      const arr = this._state.drone.equippedSensors || [null, null];
      let n = 0;
      for (let i = 0; i < arr.length; i++) if (i !== excludeSlot && arr[i] === partId) n += 1;
      return n;
    }

    isPartEquipped(partId) {
      if (this._state.equippedApexId === partId) return true;
      if (MAIN_CATEGORIES.some((cat) => this._state.equippedParts[cat] === partId)) return true;
      return this._countDroneSensorUses(partId, -1) > 0;
    }

    getAvailablePartCount(partId) {
      const total = this._state.inventory[partId] || 0;
      let inUse = this._state.equippedApexId === partId ? 1 : 0;
      MAIN_CATEGORIES.forEach((c) => { if (this._state.equippedParts[c] === partId) inUse += 1; });
      inUse += this._countDroneSensorUses(partId, -1);
      return Math.max(0, total - inUse);
    }

    _addPartToInventory(partId, qty) {
      const count = Math.max(1, Number(qty) || 1);
      const part = partsMap.get(partId);
      if (!part) return;
      this._state.inventory[partId] = (this._state.inventory[partId] || 0) + count;
      if (this._state.partDurability[partId] == null) this._state.partDurability[partId] = 100;
      if (part.countsTowardAssembly && !this._state.discoveredMainIds.includes(partId)) this._state.discoveredMainIds.push(partId);
    }

    getCargoLimit(lvOverride) {
      const lv = typeof lvOverride === 'number' ? lvOverride : (this._state.drone.levels.cargo || 1);
      return Math.min(8, 2 + lv);
    }

    getComputedBonuses() {
      const b = {
        maxEnergyPct: 0, droneRechargePct: 0, shardBonusPct: 0, droneSpeedPct: 0,
        wearResistPct: 0, headWearResistPct: 0, limbWearResistPct: 0, scanRadiusPct: 0,
        rareDropPct: 0, epicDropPct: 0, legendaryDropPct: 0, partBonusAmplifyPct: 0,
        junkRatioBase: 5, junkRatioDeep: 5, pedestalCrimsonGlow: false, crimsonEnergyLines: false,
        secretLoreUnlocked: false, stageOverdriveAvailable: this._hasOwned(APEX_ID)
      };

      const hasC07 = this._state.equippedParts.core === 'C-07';
      const amp = hasC07 ? 1.25 : 1.0;
      if (hasC07) { b.partBonusAmplifyPct = 25; b.pedestalCrimsonGlow = true; }

      MAIN_CATEGORIES.forEach((c) => {
        const id = this._state.equippedParts[c];
        const p = id && partsMap.get(id);
        if (!p) return;
        const m = id === 'C-07' ? 1.0 : amp;
        const st = p.stats || {};
        ['maxEnergyPct','droneRechargePct','shardBonusPct','droneSpeedPct','wearResistPct','scanRadiusPct','rareDropPct'].forEach((k) => {
          if (st[k]) b[k] += st[k] * m;
        });
        if (st.headWearResistPct) b.headWearResistPct += st.headWearResistPct;
        if (st.limbWearResistPct) b.limbWearResistPct += st.limbWearResistPct;
        if (p.crimsonEnergyLines) b.crimsonEnergyLines = true;
        if (p.secretLoreUnlocked) b.secretLoreUnlocked = true;
        if (p.junkRatioOverride) { b.junkRatioBase = Math.min(b.junkRatioBase, p.junkRatioOverride); b.junkRatioDeep = Math.min(b.junkRatioDeep, p.junkRatioOverride); }
      });

      // Slot 6: Mythic Ultra MX-00
      if (this._state.equippedApexId === APEX_ID && this._hasOwned(APEX_ID)) {
        const mx = partsMap.get(APEX_ID).stats;
        b.wearResistPct += mx.wearResistPct; b.shardBonusPct += mx.shardBonusPct;
        b.droneSpeedPct += mx.droneSpeedPct; b.rareDropPct += mx.rareDropPct;
        b.junkRatioDeep = Math.min(b.junkRatioDeep, 2);
      }

      // Drone Sensor Loadout (2 Slots)
      (this._state.drone.equippedSensors || []).forEach((sId) => {
        const mod = sId && sensorModifiers[sId];
        if (!mod) return;
        if (mod.scanRadiusPct) b.scanRadiusPct += mod.scanRadiusPct;
        if (mod.speedBonusPct) b.droneSpeedPct += mod.speedBonusPct;
        if (mod.rareDropBonusPct) b.rareDropPct += mod.rareDropBonusPct;
        if (mod.epicDropBonusPct) b.epicDropPct += mod.epicDropBonusPct;
        if (mod.legendaryDropBonusPct) b.legendaryDropPct += mod.legendaryDropBonusPct;
        if (mod.junkRatioOverride) { b.junkRatioBase = Math.min(b.junkRatioBase, mod.junkRatioOverride); b.junkRatioDeep = Math.min(b.junkRatioDeep, mod.junkRatioOverride); }
      });

      // Suit & Active Decor
      const suit = suitsMap.get(this._state.equippedSuitId);
      if (suit && suit.stats) Object.keys(suit.stats).forEach((k) => { if (typeof b[k] === 'number') b[k] += suit.stats[k]; });
      Object.values(this._state.activeDecorSlots).forEach((dId) => {
        const d = dId && decorMap.get(dId);
        if (d && d.stats) Object.keys(d.stats).forEach((k) => { if (typeof b[k] === 'number') b[k] += d.stats[k]; });
      });

      const lv = this._state.drone.levels;
      b.droneSpeedPct += Math.max(0, (lv.speed || 1) - 1) * 4;
      b.cargoLimit = this.getCargoLimit(lv.cargo || 1);

      ['maxEnergyPct','droneRechargePct','shardBonusPct','scanRadiusPct','rareDropPct','epicDropPct','legendaryDropPct'].forEach((k) => {
        b[k] = Math.round(b[k] * 100) / 100;
      });
      b.droneSpeedPct = Math.min(75, Math.round(b.droneSpeedPct * 100) / 100);
      b.wearResistPct = Math.min(85, Math.round(b.wearResistPct * 100) / 100);
      return b;
    }

    getMaxBattery(lvOverride) {
      const lv = typeof lvOverride === 'number' ? lvOverride : (this._state.drone.levels.battery || 1);
      const b = this.getComputedBonuses();
      return Math.round((70 + lv * 10) * (1 + b.maxEnergyPct / 100) * 100) / 100;
    }

    // Real-time battery recharge — Anti-Recursion & Zero Write Storm (V3.3.4/V3.3.5)
    syncDroneState(nowOverride, options) {
      let now = this._now(), opts = options || {};
      if (typeof nowOverride === 'number') now = nowOverride;
      else if (nowOverride && typeof nowOverride === 'object') opts = nowOverride;
      const silent = Boolean(opts && opts.silent);
      const drone = this._state.drone;
      const maxBat = this.getMaxBattery();
      const b = this.getComputedBonuses();
      let shouldCommit = false, viewStatus = drone.status, viewBattery = drone.battery;
      let viewExp = drone.activeExpedition ? clone(drone.activeExpedition) : null;

      if (drone.activeExpedition && !drone.activeExpedition.isClaimed && now >= drone.activeExpedition.endsAt) {
        viewStatus = 'completed';
        if (viewExp) viewExp.status = 'completed';
        if (!silent && drone.status !== 'completed') {
          drone.status = 'completed'; drone.activeExpedition.status = 'completed'; shouldCommit = true;
        }
      }

      const lastTs = typeof drone.lastBatteryUpdateAt === 'number' ? drone.lastBatteryUpdateAt : now;
      const elapsedMs = Math.max(0, now - lastTs);

      if (viewStatus === 'idle' || viewStatus === 'recharging') {
        if (drone.battery < maxBat) {
          const gained = elapsedMs > 0 ? (elapsedMs / 60000) * (1 + b.droneRechargePct / 100) : 0;
          const projected = Math.min(maxBat, Math.round((drone.battery + gained) * 10000) / 10000);
          const reachedFull = projected >= maxBat;
          const nextStatus = reachedFull ? 'idle' : 'recharging';
          const statusChanged = nextStatus !== drone.status;
          viewBattery = projected; viewStatus = nextStatus;
          if (!silent && (gained >= 1 || reachedFull || statusChanged)) {
            drone.battery = projected; drone.lastBatteryUpdateAt = now; drone.status = nextStatus; shouldCommit = true;
          }
        } else {
          viewBattery = maxBat; viewStatus = 'idle';
          if (!silent) {
            if (drone.battery > maxBat) { drone.battery = maxBat; shouldCommit = true; }
            if (drone.status === 'recharging') { drone.status = 'idle'; shouldCommit = true; }
            drone.lastBatteryUpdateAt = now;
          }
        }
      } else if (!silent && drone.status === 'exploring') {
        drone.lastBatteryUpdateAt = now;
      }

      if (!silent && shouldCommit) this._commit('drone_sync');
      return { status: viewStatus, battery: Math.round(viewBattery * 100) / 100, maxBattery: maxBat, activeExpedition: viewExp };
    }

    getZoneDropRates(zoneId) {
      const z = zonesMap.get(zoneId);
      if (!z) return null;
      const b = this.getComputedBonuses();
      const isDeep = z.id === 'ZONE-DEEP' || z.id === 'ZONE-RIFT';
      const junkRatio = isDeep ? b.junkRatioDeep : b.junkRatioBase;
      const junkPct = Math.round((junkRatio / (junkRatio + 1)) * 10000) / 100;
      const durationSec = Math.max(30, Math.round(z.durationSec * (1 - b.droneSpeedPct / 100)));
      const cargoLv = this._state.drone.levels.cargo || 1;
      const dropRolls = Math.min(this.getCargoLimit(cargoLv), z.dropRolls + Math.floor((cargoLv - 1) / 2));
      return {
        zoneId: z.id, durationSec, batteryCost: z.batteryCost, minRadarLv: z.minRadarLv,
        dropRolls, cargoLimit: b.cargoLimit, scanRadiusPct: b.scanRadiusPct,
        junkRatioLabel: junkRatio + ':1', junkPct, partPct: Math.round((100 - junkPct) * 100) / 100,
        rareJunkPct: 2.0, softPityEvery: SOFT_PITY_JUNK_LIMIT,
        mythicPct: Math.round(z.mythicChance * 10000) / 100,
        mythicHardPityRuns: z.id === 'ZONE-RIFT' ? HARD_PITY_RIFT_RUNS : null,
        mythicUltraPct: Math.round(z.mythicUltraChance * 10000) / 100,
        rarityWeights: clone(z.rarityWeights)
      };
    }

    deployDrone(zoneId) {
      const now = this._now();
      const synced = this.syncDroneState(now, { silent: true });
      this._state.drone.battery = synced.battery; this._state.drone.lastBatteryUpdateAt = now;
      const zone = zonesMap.get(zoneId);
      if (!zone) return { ok: false, code: 'INVALID_ZONE', message: 'ไม่พบโซนสำรวจที่เลือก' };
      const drone = this._state.drone;
      if (drone.activeExpedition && !drone.activeExpedition.isClaimed) return { ok: false, code: 'DRONE_BUSY', message: 'โดรนกำลังปฏิบัติภารกิจหรือรอรับรางวัลอยู่' };
      if ((drone.levels.radar || 1) < zone.minRadarLv) return { ok: false, code: 'RADAR_TOO_LOW', message: 'ต้องอัปเกรดเรดาร์อย่างน้อย Lv.' + zone.minRadarLv };
      if (drone.battery < zone.batteryCost) return { ok: false, code: 'LOW_BATTERY', message: 'แบตเตอรี่ไม่พอ (ต้องการ ' + zone.batteryCost + ' หน่วย)' };
      const rates = this.getZoneDropRates(zoneId);
      drone.battery = Math.max(0, Math.round((drone.battery - zone.batteryCost) * 10000) / 10000);
      drone.lastBatteryUpdateAt = now; drone.status = 'exploring';
      drone.activeExpedition = {
        zoneId: zone.id, startedAt: now, endsAt: now + rates.durationSec * 1000,
        durationSec: rates.durationSec, dropRolls: rates.dropRolls, status: 'exploring', isClaimed: false
      };
      this._commit('drone_deployed');
      return { ok: true, code: 'DEPLOYED', message: 'ส่งโดรนสู่ ' + zone.nameTh + ' สำเร็จ', expedition: clone(drone.activeExpedition) };
    }

    _rollRarity(rarityWeights, bonuses) {
      const b = typeof bonuses === 'object' && bonuses ? bonuses : { rareDropPct: Number(bonuses) || 0, epicDropPct: 0, legendaryDropPct: 0 };
      const rBoost = Math.max(0, Number(b.rareDropPct) || 0) / 100;
      const eBoost = Math.max(0, Number(b.epicDropPct) || 0) / 100;
      const lBoost = Math.max(0, Number(b.legendaryDropPct) || 0) / 100;
      const order = [RARITY.COMMON, RARITY.RARE, RARITY.EPIC, RARITY.LEGENDARY];
      const entries = [];
      let total = 0;
      for (let i = 0; i < order.length; i++) {
        const r = order[i];
        let w = Number(rarityWeights[r]) || 0;
        if (w <= 0) continue;
        if (r === RARITY.RARE) w *= (1 + rBoost * 0.45);
        else if (r === RARITY.EPIC) w *= (1 + rBoost * 0.65 + eBoost);
        else if (r === RARITY.LEGENDARY) w *= (1 + rBoost * 0.85 + lBoost);
        entries.push([r, w]); total += w;
      }
      if (!entries.length) return RARITY.RARE;
      const roll = this._rng() * total;
      let acc = 0;
      for (let i = 0; i < entries.length; i++) { acc += entries[i][1]; if (roll < acc) return entries[i][0]; }
      return entries[entries.length - 1][0];
    }

    _pickUnownedOrRandomMythic() {
      const unowned = MYTHIC_IDS.filter((id) => !this._hasOwned(id));
      const pool = unowned.length ? unowned : MYTHIC_IDS;
      return pool[Math.floor(this._rng() * pool.length) % pool.length];
    }

    claimDroneRewards() {
      const now = this._now();
      this.syncDroneState(now, { silent: true });
      const drone = this._state.drone, exp = drone.activeExpedition;
      if (!exp || exp.isClaimed) return { ok: false, code: 'NO_ACTIVE_EXPEDITION', message: 'ไม่มีภารกิจโดรนที่รอรับรางวัล' };
      if (now < exp.endsAt) {
        const remainingMs = exp.endsAt - now;
        return { ok: false, code: 'EXPEDITION_IN_PROGRESS', remainingMs, message: 'ยังไม่ครบเวลาสำรวจ (เหลืออีก ' + Math.ceil(remainingMs / 1000) + ' วินาที)' };
      }

      const zone = zonesMap.get(exp.zoneId), b = this.getComputedBonuses();
      const junkRatio = (zone.id === 'ZONE-DEEP' || zone.id === 'ZONE-RIFT') ? b.junkRatioDeep : b.junkRatioBase;
      const junkChance = junkRatio / (junkRatio + 1);

      if (zone.id === 'ZONE-RIFT') {
        drone.riftRunCount += 1; drone.zoneRiftRunsSinceMythic += 1; drone.mythicPityCounter = drone.zoneRiftRunsSinceMythic;
      }

      const awardedParts = [], awardedJunk = [], highlights = [];
      let mythicAwarded = false;

      for (let i = 0; i < (exp.dropRolls || zone.dropRolls); i++) {
        if (zone.id === 'ZONE-RIFT' && !this._hasOwned(APEX_ID) && this._rng() < zone.mythicUltraChance) {
          this._addPartToInventory(APEX_ID, 1);
          awardedParts.push({ id: APEX_ID, rarity: RARITY.MYTHIC_ULTRA, source: 'miracle_drop' });
          highlights.push('MIRACLE DROP: Sovereign Crimson-Gold Heart (MX-00)');
          continue;
        }
        const hitHardPity = zone.id === 'ZONE-RIFT' && !mythicAwarded && drone.zoneRiftRunsSinceMythic >= HARD_PITY_RIFT_RUNS;
        const hitMythic = zone.mythicChance > 0 && this._rng() < zone.mythicChance;
        if (hitHardPity || hitMythic) {
          const mId = this._pickUnownedOrRandomMythic();
          this._addPartToInventory(mId, 1); mythicAwarded = true;
          if (zone.id === 'ZONE-RIFT') { drone.zoneRiftRunsSinceMythic = 0; drone.mythicPityCounter = 0; }
          awardedParts.push({ id: mId, rarity: RARITY.MYTHIC, source: hitHardPity ? 'hard_pity' : 'mythic_jackpot' });
          highlights.push((hitHardPity ? 'HARD PITY MYTHIC: ' : 'MYTHIC DROP: ') + mId);
          continue;
        }
        const hitSoftPity = drone.junkPityCounter >= (SOFT_PITY_JUNK_LIMIT - 1);
        if (!hitSoftPity && this._rng() < junkChance) {
          drone.junkPityCounter += 1;
          const pool = this._rng() < 0.02 ? rareJunkPool : standardJunkPool;
          const junk = pool[Math.floor(this._rng() * pool.length) % pool.length];
          this._state.inventoryJunk[junk.id] = (this._state.inventoryJunk[junk.id] || 0) + 1;
          awardedJunk.push({ id: junk.id, nameTh: junk.nameTh, isRare: junk.isRare, salvageShards: junk.salvageShards });
        } else {
          drone.junkPityCounter = 0;
          const rarity = this._rollRarity(zone.rarityWeights, b);
          const pool = mainPartsByRarity.get(rarity) || mainPartsByRarity.get(RARITY.RARE);
          const picked = pool[Math.floor(this._rng() * pool.length) % pool.length];
          this._addPartToInventory(picked.id, 1);
          awardedParts.push({ id: picked.id, rarity: picked.rarity, source: hitSoftPity ? 'soft_pity' : 'standard' });
        }
      }

      const [minS, maxS] = zone.baseShards;
      const shardsGained = Math.round((minS + Math.floor(this._rng() * (maxS - minS + 1))) * (1 + b.shardBonusPct / 100));
      this._state.dataShards += shardsGained; this._state.stats.totalMissions += 1;
      exp.isClaimed = true; exp.status = 'claimed'; drone.activeExpedition = null;
      drone.status = drone.battery < this.getMaxBattery() ? 'recharging' : 'idle'; drone.lastBatteryUpdateAt = now;
      this._applyWearInternal(4, null);
      this._commit('drone_claimed');
      return {
        ok: true, code: 'CLAIMED',
        message: 'รับรางวัลสำเร็จ: +' + shardsGained + ' Shards, ชิ้นส่วน ' + awardedParts.length + ' ชิ้น, ขยะ ' + awardedJunk.length + ' ชิ้น',
        rewards: { shards: shardsGained, parts: awardedParts, junk: awardedJunk, highlights }
      };
    }

    // Sensor Loadout (2 Slots) on Drone
    equipDroneSensor(slotIndex, partId) {
      const idx = Number(slotIndex);
      if (idx !== 0 && idx !== 1) return { ok: false, code: 'INVALID_SLOT', message: 'ช่องเซนเซอร์โดรนมีเฉพาะสล็อต 0 และ 1' };
      const part = partsMap.get(partId);
      if (!part || part.category !== 'sensor') return { ok: false, code: 'NOT_SENSOR', message: 'ติดตั้งได้เฉพาะชิ้นส่วนหมวด Sensor (S-01..S-07)' };
      if (this._state.drone.equippedSensors[idx] === partId) return { ok: true, code: 'ALREADY_EQUIPPED', message: 'ติดตั้ง ' + part.name + ' ในสล็อตนี้อยู่แล้ว' };
      const owned = this._state.inventory[partId] || 0;
      const usedElsewhere = (this._state.equippedParts.sensor === partId ? 1 : 0) + this._countDroneSensorUses(partId, idx);
      if (owned - usedElsewhere < 1) return { ok: false, code: 'NO_SPARE_SENSOR', message: 'ไม่มีเซนเซอร์ ' + part.name + ' ว่างสำหรับติดตั้ง (กำลังใช้งานอยู่แล้ว)' };
      this._state.drone.equippedSensors[idx] = partId;
      this._commit('drone_sensor_equipped');
      return { ok: true, code: 'SENSOR_EQUIPPED', message: 'ติดตั้งเซนเซอร์ ' + part.name + ' บนสล็อตโดรน #' + (idx + 1) + ' สำเร็จ' };
    }

    unequipDroneSensor(slotIndex) {
      const idx = Number(slotIndex);
      if (idx !== 0 && idx !== 1) return { ok: false, code: 'INVALID_SLOT', message: 'ช่องเซนเซอร์โดรนมีเฉพาะสล็อต 0 และ 1' };
      if (!this._state.drone.equippedSensors[idx]) return { ok: false, code: 'SLOT_EMPTY', message: 'สล็อตเซนเซอร์โดรนว่างอยู่แล้ว' };
      this._state.drone.equippedSensors[idx] = null;
      this._commit('drone_sensor_unequipped');
      return { ok: true, code: 'SENSOR_UNEQUIPPED', message: 'ถอดเซนเซอร์ออกจากสล็อตโดรน #' + (idx + 1) + ' แล้ว' };
    }

    upgradeDroneStat(statKey) {
      const levels = this._state.drone.levels;
      if (!Object.prototype.hasOwnProperty.call(levels, statKey)) return { ok: false, code: 'INVALID_STAT', message: 'ไม่พบค่าสถานะโดรนที่ระบุ' };
      const curLv = levels[statKey];
      if (curLv >= DRONE_MAX_LEVEL) return { ok: false, code: 'MAX_LEVEL', message: 'อัปเกรดถึงระดับสูงสุด Lv.' + DRONE_MAX_LEVEL + ' แล้ว' };
      const cost = 80 * curLv;
      if (this._state.dataShards < cost) return { ok: false, code: 'INSUFFICIENT_SHARDS', message: 'Data Shards ไม่พอ (ต้องการ ' + cost + ')' };
      this._state.dataShards -= cost; levels[statKey] = curLv + 1;
      this._state.drone.battery = Math.min(this._state.drone.battery, this.getMaxBattery());
      this.syncDroneState(undefined, { silent: true });
      this._commit('drone_upgraded');
      return { ok: true, code: 'UPGRADED', message: 'อัปเกรด ' + statKey + ' เป็น Lv.' + levels[statKey] + ' สำเร็จ', level: levels[statKey], cost };
    }

    // Stat Diff Calculators (Drone & Part)
    getDroneUpgradeDiff(statKey) {
      const levels = this._state.drone.levels;
      if (!Object.prototype.hasOwnProperty.call(levels, statKey)) return null;
      const curLv = levels[statKey] || 1;
      const isMax = curLv >= DRONE_MAX_LEVEL;
      const nextLv = isMax ? curLv : curLv + 1;
      const cost = isMax ? 0 : 80 * curLv;
      if (statKey === 'battery') return { statKey, label: 'ความจุแบตเตอรี่สูงสุด', current: this.getMaxBattery(curLv) + ' หน่วย', next: this.getMaxBattery(nextLv) + ' หน่วย', cost, isMax, level: curLv, nextLevel: nextLv };
      if (statKey === 'radar') return { statKey, label: 'ระดับเรดาร์สแกน', current: 'Lv.' + curLv, next: 'Lv.' + nextLv, cost, isMax, level: curLv, nextLevel: nextLv };
      if (statKey === 'speed') return { statKey, label: 'โบนัสความเร็วใบพัด', current: '+' + ((curLv - 1) * 4) + '%', next: '+' + ((nextLv - 1) * 4) + '%', cost, isMax, level: curLv, nextLevel: nextLv };
      return { statKey, label: 'ขีดจำกัดช่องเก็บของ', current: this.getCargoLimit(curLv) + ' ชิ้น', next: this.getCargoLimit(nextLv) + ' ชิ้น', cost, isMax, level: curLv, nextLevel: nextLv };
    }

    getPartStatDiff(partId) {
      const nextPart = partsMap.get(partId);
      if (!nextPart) return null;
      const curId = nextPart.category === 'apex' ? this._state.equippedApexId : this._state.equippedParts[nextPart.category];
      const curPart = curId ? partsMap.get(curId) : null;
      const keys = new Set(Object.keys((curPart && curPart.stats) || {}).concat(Object.keys(nextPart.stats || {})));
      const current = {}, next = {}, delta = {};
      keys.forEach((k) => {
        const cv = (curPart && curPart.stats && curPart.stats[k]) || 0;
        const nv = (nextPart.stats && nextPart.stats[k]) || 0;
        current[k] = cv; next[k] = nv; delta[k] = Math.round((nv - cv) * 100) / 100;
      });
      return { partId, currentPartId: curId || null, category: nextPart.category, label: nextPart.name, current, next, delta, cost: 0 };
    }

    // Junk Salvaging & Nano-Repair Kit Crafting
    salvageJunk(junkId, qty) {
      const item = junkMap.get(junkId);
      if (!item) return { ok: false, code: 'INVALID_JUNK', message: 'ไม่พบไอเทมขยะที่ระบุ' };
      const owned = this._state.inventoryJunk[junkId] || 0;
      const amount = qty == null ? owned : Math.floor(Number(qty) || 0);
      if (owned <= 0 || amount <= 0 || amount > owned) return { ok: false, code: 'INSUFFICIENT_JUNK', message: 'จำนวนขยะไม่เพียงพอ' };
      const shards = Math.round(item.salvageShards * amount * (1 + this.getComputedBonuses().shardBonusPct / 100));
      if (owned - amount <= 0) delete this._state.inventoryJunk[junkId];
      else this._state.inventoryJunk[junkId] = owned - amount;
      this._state.dataShards += shards; this._state.stats.totalJunkSalvaged += amount;
      this._commit('junk_salvaged');
      return { ok: true, code: 'JUNK_SALVAGED', message: 'ย่อย ' + item.nameTh + ' x' + amount + ' รับ +' + shards + ' Data Shards', shardsGained: shards, count: amount };
    }

    salvageJunkItem(junkId, qty) { return this.salvageJunk(junkId, qty); }

    salvageAllJunk() {
      const entries = Object.entries(this._state.inventoryJunk).filter(([, c]) => c > 0);
      if (!entries.length) return { ok: false, code: 'NO_JUNK', message: 'ไม่มีชิ้นส่วนขยะในคลังให้ย่อย' };
      let baseTotal = 0, totalCount = 0;
      entries.forEach(([id, count]) => { const item = junkMap.get(id); if (item) { baseTotal += item.salvageShards * count; totalCount += count; } });
      const shards = Math.round(baseTotal * (1 + this.getComputedBonuses().shardBonusPct / 100));
      this._state.inventoryJunk = {}; this._state.dataShards += shards; this._state.stats.totalJunkSalvaged += totalCount;
      this._commit('junk_salvaged_all');
      return { ok: true, code: 'ALL_JUNK_SALVAGED', message: 'ย่อยขยะทั้งหมด ' + totalCount + ' ชิ้น รับ +' + shards + ' Data Shards', shardsGained: shards, count: totalCount };
    }

    craftNanoRepairKit(qty, opts) {
      const n = Math.max(1, Math.floor(Number(qty) || 1));
      const mode = (opts && opts.mode) || (opts && opts.useShards ? 'shards' : 'auto');
      const stdJunkEntries = Object.entries(this._state.inventoryJunk)
        .filter(([id, c]) => c > 0 && junkMap.has(id) && !junkMap.get(id).isRare)
        .sort((a, b) => junkMap.get(a[0]).salvageShards - junkMap.get(b[0]).salvageShards);
      const stdTotal = stdJunkEntries.reduce((acc, [, c]) => acc + c, 0);
      const needJunk = KIT_JUNK_COST * n, needShards = KIT_SHARD_COST * n;

      if (mode !== 'shards' && stdTotal >= needJunk) {
        let rem = needJunk;
        for (let i = 0; i < stdJunkEntries.length && rem > 0; i++) {
          const [jId, have] = stdJunkEntries[i];
          const take = Math.min(have, rem);
          if (have - take <= 0) delete this._state.inventoryJunk[jId];
          else this._state.inventoryJunk[jId] = have - take;
          rem -= take;
        }
        this._state.nanoRepairKits += n;
        this._commit('kit_crafted');
        return { ok: true, code: 'KIT_CRAFTED_JUNK', kits: this._state.nanoRepairKits, message: 'แปลงขยะ ' + needJunk + ' ชิ้นเป็น Nano-Repair Kit x' + n + ' สำเร็จ' };
      }
      if (mode !== 'junk' && this._state.dataShards >= needShards) {
        this._state.dataShards -= needShards; this._state.nanoRepairKits += n;
        this._commit('kit_crafted');
        return { ok: true, code: 'KIT_CRAFTED_SHARDS', kits: this._state.nanoRepairKits, message: 'สร้าง Nano-Repair Kit x' + n + ' ด้วย ' + needShards + ' Shards สำเร็จ' };
      }
      return { ok: false, code: 'INSUFFICIENT_FOR_KIT', message: 'ต้องการขยะทั่วไป ' + needJunk + ' ชิ้น หรือ ' + needShards + ' Data Shards เพื่อสร้าง Nano-Repair Kit' };
    }

    // 3-to-1 Tier Fusion (Common->Rare 100%, Rare->Epic 100%, Epic->Legendary 80% + Pity)
    fuseThreeParts(selectedPartIds) {
      if (!Array.isArray(selectedPartIds) || selectedPartIds.length !== 3) return { ok: false, code: 'NEED_THREE_PARTS', message: 'กรุณาเลือกชิ้นส่วนให้ครบ 3 ชิ้น' };
      const parts = selectedPartIds.map((id) => partsMap.get(id));
      if (parts.some((p) => !p)) return { ok: false, code: 'INVALID_PART', message: 'พบชิ้นส่วนไม่ถูกต้องในรายการหลอมรวม' };
      const cat = parts[0].category, rar = parts[0].rarity;
      if (!MAIN_CATEGORIES.includes(cat) || !parts.every((p) => p.category === cat && p.rarity === rar)) {
        return { ok: false, code: 'MISMATCH_GROUP', message: 'ต้องเลือกชิ้นส่วนในหมวดหมู่และระดับความหายากเดียวกันทั้ง 3 ชิ้น' };
      }
      const rule = fusionRules[rar];
      if (!rule) return { ok: false, code: 'NOT_FUSABLE_TIER', message: 'ไม่สามารถหลอมรวมระดับ Legendary, Mythic หรือ Mythic Ultra ได้' };
      if (this._state.dataShards < rule.shardCost) return { ok: false, code: 'INSUFFICIENT_SHARDS', message: 'Data Shards ไม่พอ (ต้องการ ' + rule.shardCost + ')' };

      const reqCounts = {};
      selectedPartIds.forEach((id) => { reqCounts[id] = (reqCounts[id] || 0) + 1; });
      const reqEntries = Object.entries(reqCounts);
      for (let i = 0; i < reqEntries.length; i++) {
        const [id, need] = reqEntries[i];
        const spare = this.getAvailablePartCount(id);
        if (spare < need) return { ok: false, code: 'INSUFFICIENT_SPARE_MATERIALS', message: 'ชิ้นส่วนว่าง ' + id + ' ไม่พอ (มีว่าง ' + spare + '/' + need + ' — ห้ามหลอมชิ้นที่กำลังสวมใส่)' };
      }

      this._state.dataShards -= rule.shardCost;
      reqEntries.forEach(([id, need]) => {
        this._state.inventory[id] = Math.max(0, (this._state.inventory[id] || 0) - need);
        if (this._state.inventory[id] === 0) delete this._state.inventory[id];
      });

      const guaranteedByPity = rule.pityLimit > 0 && this._state.fusionEpicPity >= rule.pityLimit;
      if (!guaranteedByPity && this._rng() > rule.successRate) {
        this._state.fusionEpicPity += 1;
        this._commit('fusion_failed');
        return { ok: false, code: 'FUSION_FAILED', consumed: true, pity: this._state.fusionEpicPity, message: 'การหลอมรวมล้มเหลว! ชิ้นส่วนไม่เสถียร (สะสม Pity ' + this._state.fusionEpicPity + '/' + rule.pityLimit + ')' };
      }

      const candidates = partsList.filter((p) => p.countsTowardAssembly && p.category === cat && p.rarity === rule.to);
      const unowned = candidates.filter((p) => !this._hasOwned(p.id));
      const pool = unowned.length ? unowned : candidates;
      const picked = pool[Math.floor(this._rng() * pool.length) % pool.length];
      if (rule.pityLimit > 0) this._state.fusionEpicPity = 0;
      this._addPartToInventory(picked.id, 1);
      this._state.stats.totalCrafted += 1;
      this._commit('fused');
      return { ok: true, code: 'FUSED', partId: picked.id, rarity: picked.rarity, message: 'หลอมรวม 3-to-1 สำเร็จ! ได้รับ ' + picked.name + ' (' + picked.id + ')' };
    }

    equipPart(partId) {
      const part = partsMap.get(partId);
      if (!part) return { ok: false, code: 'INVALID_PART', message: 'ไม่พบชิ้นส่วนที่ระบุ' };
      if (!this._hasOwned(partId)) return { ok: false, code: 'NOT_OWNED', message: 'ยังไม่ได้ครอบครองชิ้นส่วนนี้' };
      if (part.category === 'apex') return this.equipApexCore(partId);
      if (part.category === 'sensor' && this._state.equippedParts.sensor !== partId) {
        const droneUses = this._countDroneSensorUses(partId, -1);
        if ((this._state.inventory[partId] || 0) - droneUses < 1) {
          return { ok: false, code: 'SENSOR_ON_DRONE', message: 'เซนเซอร์ชิ้นนี้กำลังติดตั้งอยู่บนโดรน กรุณาถอดจากโดรนก่อน' };
        }
      }
      this._state.equippedParts[part.category] = partId;
      if (this._state.partDurability[partId] == null) this._state.partDurability[partId] = 100;
      this._state.drone.battery = Math.min(this._state.drone.battery, this.getMaxBattery());
      this.syncDroneState(undefined, { silent: true });
      this._commit('part_equipped');
      return { ok: true, code: 'EQUIPPED', message: 'ติดตั้ง ' + part.name + ' เรียบร้อยแล้ว' };
    }

    unequipCategory(category) {
      if (category === 'apex') return this.unequipApexCore();
      if (!MAIN_CATEGORIES.includes(category)) return { ok: false, code: 'INVALID_CATEGORY', message: 'ไม่พบหมวดหมู่ชิ้นส่วน' };
      if (!this._state.equippedParts[category]) return { ok: false, code: 'SLOT_EMPTY', message: 'ช่องนี้ว่างอยู่แล้ว' };
      this._state.equippedParts[category] = null;
      this._state.drone.battery = Math.min(this._state.drone.battery, this.getMaxBattery());
      this.syncDroneState(undefined, { silent: true });
      this._commit('part_unequipped');
      return { ok: true, code: 'UNEQUIPPED', message: 'ถอดชิ้นส่วนหมวด ' + category + ' แล้ว' };
    }

    equipApexCore(partId) {
      if ((partId || APEX_ID) !== APEX_ID) return { ok: false, code: 'INVALID_APEX', message: 'ช่องพิเศษที่ 6 รองรับเฉพาะ MX-00 เท่านั้น' };
      if (!this._hasOwned(APEX_ID)) return { ok: false, code: 'APEX_NOT_OWNED', message: 'ยังไม่ได้ครอบครอง Sovereign Crimson-Gold Heart (MX-00)' };
      this._state.equippedApexId = APEX_ID;
      if (this._state.partDurability[APEX_ID] == null) this._state.partDurability[APEX_ID] = 100;
      this._state.drone.battery = Math.min(this._state.drone.battery, this.getMaxBattery());
      this.syncDroneState(undefined, { silent: true });
      this._commit('apex_equipped');
      return { ok: true, code: 'APEX_EQUIPPED', message: 'ติดตั้งหัวใจราชันย์แดง-ทอง (MX-00) ในช่องพิเศษที่ 6 แล้ว' };
    }

    unequipApexCore() {
      if (!this._state.equippedApexId) return { ok: false, code: 'APEX_EMPTY', message: 'ช่องพิเศษที่ 6 ว่างอยู่แล้ว' };
      this._state.equippedApexId = null;
      this._state.drone.battery = Math.min(this._state.drone.battery, this.getMaxBattery());
      this.syncDroneState(undefined, { silent: true });
      this._commit('apex_unequipped');
      return { ok: true, code: 'APEX_UNEQUIPPED', message: 'ถอดหัวใจราชันย์แดง-ทองออกจากช่องพิเศษแล้ว' };
    }

    awakenMythicUltra() {
      if (this._hasOwned(APEX_ID)) return { ok: false, code: 'ALREADY_AWAKENED', message: 'ครอบครองหัวใจราชันย์แดง-ทอง (MX-00) อยู่แล้ว' };
      const missing = MYTHIC_IDS.filter((id) => !this._hasOwned(id));
      if (missing.length) return { ok: false, code: 'MISSING_MYTHICS', missing, message: 'ต้องสะสม Mythic สีแดงให้ครบ 5/5 ชิ้นก่อน (ยังขาด ' + missing.join(', ') + ')' };
      if (this._state.dataShards < AWAKEN_SHARD_COST) return { ok: false, code: 'INSUFFICIENT_SHARDS', message: 'ต้องใช้ ' + AWAKEN_SHARD_COST + ' Data Shards เพื่อปลุกตื่น' };
      this._state.dataShards -= AWAKEN_SHARD_COST;
      this._addPartToInventory(APEX_ID, 1);
      if (!this._state.equippedApexId) this._state.equippedApexId = APEX_ID;
      this._state.stageOverdriveEnabled = true;
      this._state.drone.battery = Math.min(this._state.drone.battery, this.getMaxBattery());
      this.syncDroneState(undefined, { silent: true });
      this._commit('mythic_ultra_awakened');
      return { ok: true, code: 'MYTHIC_ULTRA_AWAKENED', message: 'ปลุกตื่น Sovereign Crimson-Gold Heart (MX-00) สำเร็จ! ชิ้นส่วน Mythic ทั้ง 5 ชิ้นยังคงอยู่ครบถ้วน' };
    }

    toggleMythicLock(partId) {
      const part = partsMap.get(partId);
      if (!part || part.rarity !== RARITY.MYTHIC) return { ok: false, code: 'NOT_MYTHIC', message: 'ใช้ล็อก/ปลดล็อกได้เฉพาะชิ้นส่วนระดับ Mythic เท่านั้น' };
      const nextUnlocked = !Boolean(this._state.mythicUnlockFlags[partId]);
      this._state.mythicUnlockFlags[partId] = nextUnlocked;
      this._commit('mythic_lock_toggled');
      return { ok: true, code: nextUnlocked ? 'MYTHIC_UNLOCKED' : 'MYTHIC_LOCKED', unlocked: nextUnlocked, message: nextUnlocked ? 'ปลดล็อกการย่อย ' + partId + ' แล้ว' : 'ล็อกป้องกันการเผลอย่อย ' + partId + ' แล้ว' };
    }

    craftSpecificRecipe(recipeId) {
      const recipe = recipesMap.get(recipeId);
      if (!recipe) return { ok: false, code: 'INVALID_RECIPE', message: 'ไม่พบสูตรผสมที่ระบุ' };
      const outPart = partsMap.get(recipe.outputPartId);
      if (!outPart || !outPart.craftable) return { ok: false, code: 'NOT_CRAFTABLE', message: 'ชิ้นส่วนนี้ไม่สามารถคราฟต์ได้' };
      if (this._state.dataShards < recipe.shardCost) return { ok: false, code: 'INSUFFICIENT_SHARDS', message: 'Data Shards ไม่พอ (ต้องการ ' + recipe.shardCost + ')' };
      const matEntries = Object.entries(recipe.materials);
      for (let i = 0; i < matEntries.length; i++) {
        const [matId, reqQty] = matEntries[i];
        const spare = this.getAvailablePartCount(matId);
        if (spare < reqQty) return { ok: false, code: 'INSUFFICIENT_SPARE_MATERIALS', message: 'วัตถุดิบว่าง ' + matId + ' ไม่พอ (มีว่าง ' + spare + '/' + reqQty + ' — ห้ามใช้วัตถุดิบที่กำลังสวมใส่)' };
      }
      this._state.dataShards -= recipe.shardCost;
      matEntries.forEach(([matId, reqQty]) => {
        this._state.inventory[matId] = Math.max(0, (this._state.inventory[matId] || 0) - reqQty);
        if (this._state.inventory[matId] === 0) delete this._state.inventory[matId];
      });
      this._addPartToInventory(recipe.outputPartId, 1);
      this._state.stats.totalCrafted += 1;
      this._commit('crafted');
      return { ok: true, code: 'CRAFTED', message: 'ประกอบสร้าง ' + outPart.name + ' (' + outPart.id + ') สำเร็จ', partId: outPart.id };
    }

    deconstructPart(partId, opts) {
      const options = opts || {}, part = partsMap.get(partId);
      if (!part) return { ok: false, code: 'INVALID_PART', message: 'ไม่พบชิ้นส่วนที่ระบุ' };
      if (part.indestructible || part.rarity === RARITY.MYTHIC_ULTRA) return { ok: false, code: 'INDESTRUCTIBLE_MYTHIC_ULTRA', message: 'Mythic Ultra (MX-00) เป็นชิ้นส่วนถาวร ห้ามย่อยสลาย 100%' };
      if (part.rarity === RARITY.MYTHIC && !Boolean(this._state.mythicUnlockFlags[partId]) && options.allowMythic !== true) {
        return { ok: false, code: 'MYTHIC_DECONSTRUCT_LOCKED', message: 'ชิ้นส่วน Mythic ถูกล็อกป้องกันเผลอย่อย กรุณาปลดล็อกก่อน' };
      }
      if (this.getAvailablePartCount(partId) < 1) {
        return { ok: false, code: this.isPartEquipped(partId) ? 'PART_EQUIPPED' : 'NOT_OWNED', message: this.isPartEquipped(partId) ? 'ไม่สามารถย่อยชิ้นส่วนที่กำลังสวมใส่อยู่ได้' : 'ไม่มีชิ้นส่วนว่างสำหรับย่อย' };
      }
      const shards = Math.round(part.deconstructShards * (1 + this.getComputedBonuses().shardBonusPct / 100));
      this._state.inventory[partId] -= 1;
      if (this._state.inventory[partId] <= 0) { delete this._state.inventory[partId]; delete this._state.partDurability[partId]; }
      this._state.dataShards += shards;
      this._commit('deconstructed');
      return { ok: true, code: 'DECONSTRUCTED', message: 'ย่อย ' + part.name + ' รับ +' + shards + ' Data Shards', shardsGained: shards };
    }

    _applyWearInternal(amount, targetCategory) {
      const raw = Math.max(0, Number(amount) || 0);
      if (raw <= 0) return [];
      const b = this.getComputedBonuses(), cats = targetCategory ? [targetCategory] : MAIN_CATEGORIES, affected = [];
      cats.forEach((cat) => {
        const pId = this._state.equippedParts[cat];
        if (!pId) return;
        let resist = b.wearResistPct / 100;
        if (cat === 'head' && b.headWearResistPct) resist = Math.min(0.9, 1 - (1 - resist) * (1 - b.headWearResistPct / 100));
        if (cat === 'limb' && b.limbWearResistPct) resist = Math.min(0.9, 1 - (1 - resist) * (1 - b.limbWearResistPct / 100));
        const delta = Math.max(0.5, Math.round(raw * (1 - resist) * 100) / 100);
        const cur = this._state.partDurability[pId] != null ? this._state.partDurability[pId] : 100;
        const next = Math.max(0, Math.round((cur - delta) * 100) / 100);
        this._state.partDurability[pId] = next;
        affected.push({ partId: pId, category: cat, durability: next });
      });
      return affected;
    }

    applyWear(amount, targetCategory) {
      const affected = this._applyWearInternal(amount, targetCategory);
      if (affected.length) this._commit('wear_applied');
      return { ok: true, code: 'WEAR_APPLIED', affected };
    }

    // Supports both Nano-Repair Kit ({ useKit: true }) and Data Shards (120) — Strictly rejects if all 100%
    repairAllParts(opts) {
      const options = opts || {};
      const damagedIds = Object.keys(this._state.partDurability).filter((id) => (this._hasOwned(id) || this.isPartEquipped(id)) && Number(this._state.partDurability[id]) < 100);
      if (damagedIds.length === 0) return { ok: false, code: 'ALL_FULL_DURABILITY', message: 'ชิ้นส่วนทุกชิ้นมีความทนทานเต็ม 100% แล้ว ไม่จำเป็นต้องซ่อมบำรุง' };

      if (options.useKit) {
        if (this._state.nanoRepairKits < damagedIds.length) {
          return { ok: false, code: 'INSUFFICIENT_KITS', message: 'Nano-Repair Kit ไม่พอ (ต้องการ ' + damagedIds.length + ' ชิ้น มี ' + this._state.nanoRepairKits + ')' };
        }
        this._state.nanoRepairKits -= damagedIds.length;
        damagedIds.forEach((id) => { this._state.partDurability[id] = 100; });
        this._state.stats.totalRepairs += 1;
        this._commit('repaired_all');
        return { ok: true, code: 'REPAIRED_WITH_KIT', message: 'ใช้ Nano-Repair Kit x' + damagedIds.length + ' ซ่อมชิ้นส่วนทั้งหมดกลับสู่ 100% แล้ว', repairedIds: damagedIds, kitsUsed: damagedIds.length };
      }

      if (this._state.dataShards < REPAIR_ALL_COST) return { ok: false, code: 'INSUFFICIENT_SHARDS', message: 'Data Shards ไม่พอ (ต้องการ ' + REPAIR_ALL_COST + ' Shards)' };
      this._state.dataShards -= REPAIR_ALL_COST;
      damagedIds.forEach((id) => { this._state.partDurability[id] = 100; });
      this._state.stats.totalRepairs += 1;
      this._commit('repaired_all');
      return { ok: true, code: 'REPAIRED_ALL', message: 'ซ่อมบำรุงชิ้นส่วนทั้งหมด ' + damagedIds.length + ' ชิ้น กลับสู่ 100% แล้ว', repairedIds: damagedIds, cost: REPAIR_ALL_COST };
    }

    equipSuit(suitId) {
      const suit = suitsMap.get(suitId);
      if (!suit) return { ok: false, code: 'INVALID_SUIT', message: 'ไม่พบชุดเกราะที่ระบุ' };
      if (!this._state.unlockedSuits.includes(suitId)) {
        if (this._state.dataShards < suit.shardCost) return { ok: false, code: 'INSUFFICIENT_SHARDS', message: 'Data Shards ไม่พอปลดล็อกชุด (ต้องการ ' + suit.shardCost + ')' };
        this._state.dataShards -= suit.shardCost; this._state.unlockedSuits.push(suitId);
      }
      this._state.equippedSuitId = suitId;
      this._state.drone.battery = Math.min(this._state.drone.battery, this.getMaxBattery());
      this.syncDroneState(undefined, { silent: true });
      this._commit('suit_equipped');
      return { ok: true, code: 'SUIT_EQUIPPED', modelAssetKey: suit.modelAssetKey, message: 'สวมใส่ชุด ' + suit.name + ' เรียบร้อยแล้ว' };
    }

    toggleDecor(decorId) {
      const decor = decorMap.get(decorId);
      if (!decor) return { ok: false, code: 'INVALID_DECOR', message: 'ไม่พบของตกแต่งที่ระบุ' };
      if (!this._state.unlockedDecor.includes(decorId)) {
        if (this._state.dataShards < decor.shardCost) return { ok: false, code: 'INSUFFICIENT_SHARDS', message: 'Data Shards ไม่พอปลดล็อกของตกแต่ง (ต้องการ ' + decor.shardCost + ')' };
        this._state.dataShards -= decor.shardCost; this._state.unlockedDecor.push(decorId);
      }
      const isActive = this._state.activeDecorSlots[decor.slot] === decorId;
      this._state.activeDecorSlots[decor.slot] = isActive ? null : decorId;
      this._state.drone.battery = Math.min(this._state.drone.battery, this.getMaxBattery());
      this.syncDroneState(undefined, { silent: true });
      this._commit('decor_toggled');
      return { ok: true, code: isActive ? 'DECOR_REMOVED' : 'DECOR_PLACED', active: !isActive, message: isActive ? 'เก็บ ' + decor.name + ' จากจุด ' + decor.slot + ' แล้ว' : 'ติดตั้ง ' + decor.name + ' บนจุด ' + decor.slot + ' แล้ว' };
    }

    applyRoomDecor(selectedDecorIds) {
      if (!Array.isArray(selectedDecorIds)) return { ok: false, code: 'INVALID_LIST', message: 'รายการของตกแต่งไม่ถูกต้อง' };
      const uniqueIds = Array.from(new Set(selectedDecorIds.filter((id) => decorMap.has(id))));
      const toUnlock = uniqueIds.filter((id) => !this._state.unlockedDecor.includes(id));
      const totalCost = toUnlock.reduce((sum, id) => sum + decorMap.get(id).shardCost, 0);
      if (this._state.dataShards < totalCost) return { ok: false, code: 'INSUFFICIENT_SHARDS', message: 'Data Shards ไม่พอปลดล็อกของตกแต่งทั้งหมด (ต้องการ ' + totalCost + ')' };
      if (totalCost > 0) {
        this._state.dataShards -= totalCost;
        toUnlock.forEach((id) => this._state.unlockedDecor.push(id));
      }
      const nextSlots = { WALL: null, STATION: null, WINDOW: null, CORE_PILLAR: null };
      uniqueIds.forEach((id) => { const d = decorMap.get(id); if (d) nextSlots[d.slot] = id; });
      this._state.activeDecorSlots = nextSlots;
      this._state.drone.battery = Math.min(this._state.drone.battery, this.getMaxBattery());
      this.syncDroneState(undefined, { silent: true });
      this._commit('decor_applied');
      return { ok: true, code: 'DECOR_APPLIED', activeSlots: clone(nextSlots), message: 'บันทึกการตกแต่งห้อง ' + this._state.roomThemeId + ' เรียบร้อยแล้ว' };
    }

    setRoomTheme(themeId) {
      const normalized = themeId === 'ROOM-703' ? 'Pod-703' : (themeId === 'ROOM-702' ? 'Pod-702' : themeId);
      const t = themesMap.get(normalized);
      if (!t) return { ok: false, code: 'INVALID_THEME', message: 'ไม่พบธีมห้องพักที่ระบุ (รองรับ Pod-702 / Pod-703)' };
      this._state.roomThemeId = t.id;
      this._commit('room_theme_changed');
      return { ok: true, code: 'ROOM_THEME_SET', roomThemeId: t.id, message: 'สลับห้องพักเป็น ' + t.nameTh + ' แล้ว' };
    }

    toggleStageOverdrive(forceVal) {
      if (!this._hasOwned(APEX_ID)) return { ok: false, code: 'OVERDRIVE_LOCKED', message: 'ต้องครอบครอง Mythic Ultra (MX-00) ก่อนจึงจะเปิดโหมด Sovereign Crimson-Gold Overdrive ได้' };
      this._state.stageOverdriveEnabled = typeof forceVal === 'boolean' ? forceVal : !this._state.stageOverdriveEnabled;
      this._commit('overdrive_toggled');
      return { ok: true, code: 'OVERDRIVE_TOGGLED', enabled: this._state.stageOverdriveEnabled, message: this._state.stageOverdriveEnabled ? 'เปิดโหมดออร่า Sovereign Crimson-Gold Overdrive แล้ว' : 'สลับกลับโทนออร่ามาตรฐานแล้ว' };
    }

    getAssemblyProgress() {
      const ownedMain = new Set();
      partsList.forEach((p) => { if (p.countsTowardAssembly && (this._hasOwned(p.id) || this._state.discoveredMainIds.includes(p.id))) ownedMain.add(p.id); });
      const byCategory = {};
      MAIN_CATEGORIES.forEach((cat) => {
        const catParts = partsList.filter((p) => p.countsTowardAssembly && p.category === cat);
        byCategory[cat] = { count: catParts.filter((p) => ownedMain.has(p.id)).length, total: catParts.length };
      });
      const mythicOwnedIds = MYTHIC_IDS.filter((id) => this._hasOwned(id));
      const hasMythicUltra = this._hasOwned(APEX_ID);
      const count = ownedMain.size;
      return {
        count, total: 30, percent: Math.round((count / 30) * 100), byCategory,
        mythicCount: mythicOwnedIds.length, mythicTotal: 5, mythicOwnedIds,
        mythicUltraCount: hasMythicUltra ? 1 : 0, mythicUltraTotal: 1, hasMythicUltra
      };
    }

    getQuickStatusReport(commandId) {
      const cmd = quickCmdMap.get(commandId);
      if (!cmd) return { ok: false, code: 'INVALID_CMD', message: 'ไม่พบคำสั่งด่วนที่ระบุ' };
      const drone = this.syncDroneState(undefined, { silent: true });
      const prog = this.getAssemblyProgress();
      let report = '';
      if (commandId === 'CMD-DRONE') {
        const sensors = (this._state.drone.equippedSensors || []).filter(Boolean).join(', ') || 'ยังไม่ติดตั้ง';
        if (drone.activeExpedition) {
          const rem = Math.max(0, Math.ceil((drone.activeExpedition.endsAt - this._now()) / 1000));
          report = rem === 0
            ? 'โดรนสำรวจโซน ' + drone.activeExpedition.zoneId + ' เสร็จสิ้นแล้ว รอรับรางวัลค่ะ (แบต ' + Math.round(drone.battery) + '/' + Math.round(drone.maxBattery) + ' | เซนเซอร์: ' + sensors + ')'
            : 'โดรนกำลังสำรวจ ' + drone.activeExpedition.zoneId + ' เหลือเวลา ' + Math.floor(rem / 60) + ' นาที ' + (rem % 60) + ' วินาทีค่ะ (แบต ' + Math.round(drone.battery) + '/' + Math.round(drone.maxBattery) + ' | เซนเซอร์: ' + sensors + ')';
        } else {
          report = 'โดรนพร้อมปฏิบัติงานค่ะ แบตเตอรี่ ' + Math.round(drone.battery) + '/' + Math.round(drone.maxBattery) + ' หน่วย เรดาร์ Lv.' + this._state.drone.levels.radar + ' (เซนเซอร์เสริม: ' + sensors + ')';
        }
      } else if (commandId === 'CMD-STATUS') {
        const damaged = MAIN_CATEGORIES.map((c) => this._state.equippedParts[c]).filter((id) => id && Number(this._state.partDurability[id] ?? 100) < 100)
          .map((id) => id + ' ' + Math.round(this._state.partDurability[id]) + '%');
        report = damaged.length
          ? 'ตรวจพบชิ้นส่วนที่สึกหรอค่ะ: ' + damaged.join(', ') + ' (มี Nano-Repair Kit ' + this._state.nanoRepairKits + ' ชิ้น และ Shards ' + this._state.dataShards + ' หน่วย พร้อมซ่อมได้ทันทีค่ะ)'
          : 'ชิ้นส่วนที่สวมใส่ทุกชิ้นมีความทนทานสมบูรณ์ 100% ค่ะ (ความคืบหน้าร่างหลัก ' + prog.count + '/30 | ห้อง ' + this._state.roomThemeId + ')';
      } else {
        const junkCnt = Object.values(this._state.inventoryJunk).reduce((a, v) => a + (Number(v) || 0), 0);
        report = 'เป้าหมายแนะนำวันนี้ค่ะ: ประกอบร่างหลัก ' + prog.count + '/30, สะสม Mythic สีแดง ' + prog.mythicCount + '/5' +
          (prog.hasMythicUltra ? ' (ปลุกตื่น MX-00 แล้ว)' : '') + ', ขยะรอคัดแยก ' + junkCnt + ' ชิ้น และสามารถส่งโดรนสำรวจหรือหลอม 3-to-1 เพิ่มระดับชิ้นส่วนได้เลยค่ะ';
      }
      return { ok: true, commandId: cmd.id, label: cmd.label, prompt: cmd.prompt, report };
    }

    buildAIChatSystemPrompt() {
      const prog = this.getAssemblyProgress();
      const drone = this.syncDroneState(undefined, { silent: true });
      const damaged = MAIN_CATEGORIES.map((c) => this._state.equippedParts[c])
        .filter((id) => id && Number(this._state.partDurability[id] ?? 100) < 75)
        .map((id) => id + ' (' + Math.round(this._state.partDurability[id]) + '%)');
      const activeMods = [];
      MAIN_CATEGORIES.forEach((c) => { const id = this._state.equippedParts[c]; if (id && aiPersonalityModifiers[id]) activeMods.push(aiPersonalityModifiers[id]); });
      if (this._state.equippedApexId === APEX_ID && this._hasOwned(APEX_ID)) activeMods.push(aiPersonalityModifiers[APEX_ID]);
      const junkTotal = Object.values(this._state.inventoryJunk).reduce((a, v) => a + (Number(v) || 0), 0);
      const sensors = (this._state.drone.equippedSensors || []).filter(Boolean).join(', ') || 'ไม่มี';
      let droneLine = 'โดรนพร้อมใช้งาน (แบต ' + Math.round(drone.battery) + '/' + Math.round(drone.maxBattery) + ' | เซนเซอร์: ' + sensors + ')';
      if (drone.activeExpedition) {
        const remSec = Math.max(0, Math.ceil((drone.activeExpedition.endsAt - this._now()) / 1000));
        droneLine = remSec === 0 ? 'โดรนสำรวจ ' + drone.activeExpedition.zoneId + ' เสร็จสิ้นแล้ว รอรับรางวัล' : 'โดรนกำลังสำรวจ ' + drone.activeExpedition.zoneId + ' (เหลือ ' + remSec + ' วินาที)';
      }
      const lines = [
        '[NIRA Phase B Context V3.3.5 — Playful Layer Only]',
        '- ความคืบหน้าประกอบร่างหลัก: ' + prog.count + '/30 (' + prog.percent + '%) | Mythic สีแดง: ' + prog.mythicCount + '/5 | Mythic Ultra (MX-00): ' + (prog.hasMythicUltra ? 'ปลุกตื่นแล้ว' : 'ยังไม่ครอบครอง'),
        '- ทรัพยากร: Data Shards ' + this._state.dataShards + ' | Nano-Repair Kit ' + this._state.nanoRepairKits + ' | ขยะ ' + junkTotal + ' ชิ้น | ห้อง ' + this._state.roomThemeId,
        '- สถานะโดรน: ' + droneLine
      ];
      if (damaged.length) lines.push('- แจ้งเตือนความเสียหาย (<75%): ' + damaged.join(', ') + ' (สามารถพูดเตือนผู้บัญชาการให้ซ่อมบำรุงได้)');
      if (activeMods.length) lines.push('- โมดูลบุคลิกที่ทำงานอยู่: ' + activeMods.join(' | '));
      lines.push('- กติกาการพูด: คงคำลงท้ายสุภาพ "ค่ะ" เสมอ และแยกชั้น Playful Layer ออกจากคำสั่งเทรดวิกฤต 2FA อย่างเด็ดขาด');
      return lines.join('\n');
    }
  }

  const instance = new PhaseBEngine();

  global.NiraPhaseBEngine = Object.freeze({
    VERSION, VAULT_KEY, DRONE_MAX_LEVEL, REPAIR_ALL_COST, KIT_JUNK_COST, KIT_SHARD_COST,
    AWAKEN_SHARD_COST, SOFT_PITY_JUNK_LIMIT, HARD_PITY_RIFT_RUNS, RARITY, RARITY_META,
    Database: NiraDatabase, Engine: PhaseBEngine, createInitialState, instance
  });
})(typeof window !== 'undefined' ? window : globalThis);
// EOF_VERIFIED: nira_phase_b_engine_V3.3.5.js
