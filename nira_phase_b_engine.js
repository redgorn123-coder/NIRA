/* ============================================================================
 * NIRA — Personal Executive AI Avatar V3.3.4 (Phase B Core Engine — QA Remediation)
 * Delivery File : nira_phase_b_engine_V3.3.4.js (Runtime: nira_phase_b_engine.js)
 * Directive : NIRA-SPEC-2026-V33-3-PHASE-B-ENGINE-01 (QA Remediation V3.3.3 -> V3.3.4)
 * Architecture : Vanilla ES6+ IIFE | Object.freeze | O(1) Map Lookup
 * Persistence : 3-Layer NiraVault (memStore + localStorage + IndexedDB)
 * Vault Key : nira_phase_b_engine_v1 (Zero-Touch on Legacy & Trading Keys)
 * Safety : Playful Layer Only | Zero-PII | Strict Privilege Wall
 * ============================================================================ */
(function (global) {
 'use strict';

 const VERSION = '3.3.4';
 const VAULT_KEY = 'nira_phase_b_engine_v1';
 const IDB_NAME = 'NiraPhaseBVaultDB';
 const IDB_STORE = 'kv';
 const DRONE_MAX_LEVEL = 10;
 const REPAIR_ALL_COST = 120;
 const AWAKEN_SHARD_COST = 5000;
 const SOFT_PITY_JUNK_LIMIT = 8;
 const HARD_PITY_RIFT_RUNS = 100;
 const MAIN_CATEGORIES = Object.freeze(['core', 'head', 'memory', 'limb', 'sensor']);
 const MYTHIC_IDS = Object.freeze(['C-07', 'H-07', 'M-07', 'L-07', 'S-07']);
 const APEX_ID = 'MX-00';

 const RARITY = Object.freeze({
 COMMON: 'common',
 RARE: 'rare',
 EPIC: 'epic',
 LEGENDARY: 'legendary',
 MYTHIC: 'mythic',
 MYTHIC_ULTRA: 'mythic_ultra'
 });

 const RARITY_META = Object.freeze({
 common: Object.freeze({ id: 'common', label: 'Common', tier: 1, color: '#2dd4bf', deconstructShards: 15 }),
 rare: Object.freeze({ id: 'rare', label: 'Rare', tier: 2, color: '#38bdf8', deconstructShards: 45 }),
 epic: Object.freeze({ id: 'epic', label: 'Epic', tier: 3, color: '#a855f7', deconstructShards: 150 }),
 legendary: Object.freeze({ id: 'legendary', label: 'Legendary', tier: 4, color: '#f59e0b', deconstructShards: 500 }),
 mythic: Object.freeze({ id: 'mythic', label: 'Mythic', tier: 5, color: '#ef4444', deconstructShards: 2000, craftable: false, lockedByDefault: true }),
 mythic_ultra: Object.freeze({ id: 'mythic_ultra', label: 'Mythic Ultra', tier: 6, color: '#ff1e56', accentColor: '#fbbf24', deconstructShards: 0, craftable: false, indestructible: true })
 });

 const deepFreeze = (obj) => {
 if (!obj || typeof obj !== 'object') return obj;
 Object.keys(obj).forEach((k) => {
 if (obj[k] && typeof obj[k] === 'object' && !Object.isFrozen(obj[k])) deepFreeze(obj[k]);
 });
 return Object.freeze(obj);
 };

 // 30 Main Geometric Parts (5 Categories x 6) + 5 Crimson Mythic + 1 Mythic Ultra = 36 Parts
 // Tuple: [id, cat, rarity, name, nameTh, geometry, stats, extra]
 const PART_TUPLES = [
 // Core (C-01..C-06)
 ['C-01', 'core', 'common', 'Tri-Pulse Reactor', 'แกนพลังงานไตรพัลส์', 'Tetrahedron', { maxEnergyPct: 5 }],
 ['C-02', 'core', 'common', 'Prism Flux Cell', 'เซลล์ฟลักซ์ปริซึม', 'Triangular Prism', { maxEnergyPct: 8, droneRechargePct: 4 }],
 ['C-03', 'core', 'rare', 'Octa-Arc Dynamo', 'ไดนาโมอาร์กแปดหน้า', 'Octahedron', { maxEnergyPct: 12, droneRechargePct: 8 }],
 ['C-04', 'core', 'epic', 'Hexa-Resonance Heart', 'หัวใจเรโซแนนซ์หกเหลี่ยม', 'Hexagonal Bipyramid', { maxEnergyPct: 18, droneRechargePct: 12, shardBonusPct: 6 }],
 ['C-05', 'core', 'epic', 'Dodeca Plasma Core', 'แกนพลาสมาสิบสองหน้า', 'Dodecahedron', { maxEnergyPct: 22, droneRechargePct: 15, wearResistPct: 5 }],
 ['C-06', 'core', 'legendary', 'Icosa Sovereign Reactor', 'เตาปฏิกรณ์ยี่สิบหน้า', 'Icosahedron', { maxEnergyPct: 30, droneRechargePct: 20, shardBonusPct: 10 }],
 // Head (H-01..H-06)
 ['H-01', 'head', 'common', 'Mono Halo Diadem', 'วงแหวนประสาทเริ่มต้น', 'Circle Ring', { droneSpeedPct: 4 }],
 ['H-02', 'head', 'common', 'Diamond Logic Crest', 'ยอดตรรกะทรงเพชร', 'Rhombus Diamond', { droneSpeedPct: 6, rareDropPct: 2 }],
 ['H-03', 'head', 'rare', 'Kite Synaptic Crown', 'มงกุฎซิแนปส์วิเคราะห์', 'Kite Polyhedron', { droneSpeedPct: 10, rareDropPct: 5 }],
 ['H-04', 'head', 'epic', 'Stellated Neural Visor', 'กระบังประสาทดาวแฉก', 'Stellated Octahedron', { droneSpeedPct: 14, rareDropPct: 8, shardBonusPct: 5 }],
 ['H-05', 'head', 'epic', 'Torus Empathy Array', 'วงแหวนทอรัสรับรู้อารมณ์', 'Torus Knot', { droneSpeedPct: 16, droneRechargePct: 10, rareDropPct: 10 }],
 ['H-06', 'head', 'legendary', 'Aurelia Astral Crown', 'มงกุฎดาราออเรเลีย', 'Geodesic Sphere', { droneSpeedPct: 22, rareDropPct: 15, shardBonusPct: 10 }],
 // Memory (M-01..M-06)
 ['M-01', 'memory', 'common', 'Cubic Cache Shard', 'ผลึกแคชลูกบาศก์', 'Cube', { shardBonusPct: 5 }],
 ['M-02', 'memory', 'common', 'Hexa Ledger Crystal', 'คริสตัลบันทึกหกเหลี่ยม', 'Hexagon Slab', { shardBonusPct: 8 }],
 ['M-03', 'memory', 'rare', 'Cubocta Archive Node', 'โหนดคลังคิวบ์ออกตา', 'Cuboctahedron', { shardBonusPct: 12, rareDropPct: 4 }],
 ['M-04', 'memory', 'epic', 'Rhombic Vault Matrix', 'เมทริกซ์คลังรอมบิก', 'Rhombic Dodecahedron', { shardBonusPct: 18, droneRechargePct: 6 }],
 ['M-05', 'memory', 'epic', 'Hyper-Prism Codex', 'คัมภีร์ปริซึมหลายมิติ', 'Antiprism', { shardBonusPct: 22, rareDropPct: 8 }],
 ['M-06', 'memory', 'legendary', 'Chronicle Tesseract', 'เทสเซอแร็กต์บันทึกกาลเวลา', 'Tesseract', { shardBonusPct: 30, rareDropPct: 12, droneSpeedPct: 8 }],
 // Limb (L-01..L-06)
 ['L-01', 'limb', 'common', 'Vector Servo Strut', 'แกนเซอร์โวเวกเตอร์', 'Cylinder Strut', { wearResistPct: 5 }],
 ['L-02', 'limb', 'common', 'Chevron Actuator', 'แขนกลทรงเชฟรอน', 'Chevron Frame', { wearResistPct: 8, droneSpeedPct: 3 }],
 ['L-03', 'limb', 'rare', 'Trapezoid Exo-Joint', 'ข้อต่อเอ็กโซสี่เหลี่ยมคางหมู', 'Trapezoid Lattice', { wearResistPct: 12, maxEnergyPct: 6 }],
 ['L-04', 'limb', 'epic', 'Helix Kinetic Rail', 'รางจลนศาสตร์เกลียวคู่', 'Helix Rib', { wearResistPct: 18, droneSpeedPct: 8 }],
 ['L-05', 'limb', 'epic', 'Mobius Balance Frame', 'โครงสมดุลโมเบียส', 'Mobius Strip', { wearResistPct: 22, maxEnergyPct: 10 }],
 ['L-06', 'limb', 'legendary', 'Valkyrie Wing Chassis', 'โครงปีกวาลคิรีควอนตัม', 'Winged Polyframe', { wearResistPct: 30, droneSpeedPct: 12, maxEnergyPct: 12 }],
 // Sensor (S-01..S-06)
 ['S-01', 'sensor', 'common', 'Pulse Radar Pin', 'เข็มเรดาร์พัลส์', 'Cone Beacon', { rareDropPct: 3 }],
 ['S-02', 'sensor', 'common', 'Bi-Lens Scanner', 'สแกนเนอร์เลนส์คู่', 'Bicone Lens', { rareDropPct: 5, droneSpeedPct: 3 }],
 ['S-03', 'sensor', 'rare', 'Tri-Aperture Eye', 'ดวงตาเซนเซอร์สามช่อง', 'Reuleaux Triangle', { rareDropPct: 9, droneSpeedPct: 6 }],
 ['S-04', 'sensor', 'epic', 'Pentagram Array', 'แผงตรวจจับดาวห้าแฉก', 'Pentagram Star', { rareDropPct: 14, shardBonusPct: 6 }],
 ['S-05', 'sensor', 'epic', 'Sierpinski Dish', 'จานรับสัญญาณแฟร็กทัล', 'Sierpinski Pyramid', { rareDropPct: 18, droneSpeedPct: 10 }],
 ['S-06', 'sensor', 'legendary', 'Omniscience Astrolabe', 'แอสโตรแลบหยั่งรู้', 'Armillary Sphere', { rareDropPct: 24, droneSpeedPct: 14, shardBonusPct: 8 }],
 // Tier 5: 5 Crimson Mythic Parts (1:100, non-craftable, Deconstruct Lock default, 2,000 Shards if unlocked)
 ['C-07', 'core', 'mythic', 'Crimson Singularity Core', 'แกนเอกฐานสีแดงคริมสัน', 'Hyper-Star Polyhedron',
 { maxEnergyPct: 35, droneRechargePct: 25, partBonusAmplifyPct: 25 },
 { pedestalCrimsonGlow: true, desc: 'ขยายโบนัสชิ้นส่วนอื่นทุกชิ้น +25% + ปลดล็อกไฟแท่นสีแดงคริมสัน' }],
 ['H-07', 'head', 'mythic', 'Chronos Halo Apex', 'วงแหวนกาลเวลาเอเพ็กซ์', '4D Torus Vortex',
 { droneSpeedPct: 25, rareDropPct: 18, headWearResistPct: 50 },
 { aiPersona: 'Executive Foresight', desc: 'ปลดล็อกบุคลิก AI Executive Foresight + กันสึกหรอศีรษะ 50%' }],
 ['M-07', 'memory', 'mythic', 'Akashic Tesseract Matrix', 'เมทริกซ์เทสเซอแร็กต์อาคาชิก', 'Double Nested Tesseract',
 { shardBonusPct: 30, rareDropPct: 15 },
 { secretLoreUnlocked: true, desc: 'เพิ่ม Data Shards ทุกช่องทาง +30% + บันทึก Lore ความทรงจำลับ' }],
 ['L-07', 'limb', 'mythic', 'Seraphim Kinetic Frame', 'โครงจลนศาสตร์เซราฟิม', 'Radiant Penrose Frame',
 { wearResistPct: 25, limbWearResistPct: 50, droneSpeedPct: 14 },
 { crimsonEnergyLines: true, desc: 'ลดค่าสึกหรอหมวดแขน-ขา 50% + เส้นพลังงานสีแดง' }],
 ['S-07', 'sensor', 'mythic', 'Eye of Metatron Prime', 'ดวงตาเมตาตรอนไพรม์', "Crimson Metatron's Cube",
 { droneSpeedPct: 20, rareDropPct: 28 },
 { junkRatioOverride: 3, desc: 'ลดอัตราขยะโดรนจาก 5:1 เหลือ 3:1 + เร่งความเร็วสแกนโดรน +20%' }],
 // Tier 6: 1 Mythic Ultra (Apex Core Slot 6, 1:500 ZONE-RIFT or awakenMythicUltra, Indestructible)
 ['MX-00', 'apex', 'mythic_ultra', 'Sovereign Crimson-Gold Heart', 'หัวใจราชันย์แดง-ทอง', '4D Eclipse Hyper-Dodecahedron',
 { wearResistPct: 50, shardBonusPct: 40, droneSpeedPct: 20, rareDropPct: 30 },
 { indestructible: true, deepJunkRatioOverride: 2, stageOverdriveUnlock: true, aiPersona: 'Sovereign Awakened',
 desc: 'ลดสึกหรอทุกชิ้น -50%, Data Shards +40%, เวลาบินโดรน -20%, ขยะโซนลึก 2:1 + โหมดออร่า Sovereign Crimson-Gold Overdrive' }]
 ];

 const partsList = PART_TUPLES.map(([id, category, rarity, name, nameTh, geometry, stats, extra]) => {
 const meta = RARITY_META[rarity];
 const isMain = rarity !== RARITY.MYTHIC && rarity !== RARITY.MYTHIC_ULTRA;
 return deepFreeze(Object.assign({
 id,
 category,
 rarity,
 name,
 nameTh,
 geometry,
 deconstructShards: meta.deconstructShards,
 countsTowardAssembly: isMain,
 craftable: isMain,
 deconstructLockedByDefault: rarity === RARITY.MYTHIC,
 indestructible: rarity === RARITY.MYTHIC_ULTRA,
 stats: stats || {},
 desc: (extra && extra.desc) || (nameTh + ' (' + geometry + ')')
 }, extra || {}));
 });

 // 12 Junk Items (10 Standard + 2 Rare Junk Easter Eggs)
 const junkList = [
 ['J-01', 'น็อตขึ้นสนิม', 'Rusted Micro-Bolt', 5, false],
 ['J-02', 'สายไฟขาด', 'Severed Conduit Wire', 5, false],
 ['J-03', 'แผ่นโลหะบิดงอ', 'Warped Alloy Plate', 6, false],
 ['J-04', 'ชิปไหม้', 'Scorched Logic Chip', 6, false],
 ['J-05', 'ฟิวส์แตก', 'Shattered Surge Fuse', 6, false],
 ['J-06', 'เลนส์ร้าว', 'Cracked Optic Lens', 7, false],
 ['J-07', 'แกนคอยล์ช็อต', 'Shorted Coil Core', 7, false],
 ['J-08', 'ตัวเก็บประจุบวม', 'Swollen Capacitor', 7, false],
 ['J-09', 'โครงเซนเซอร์ร้าว', 'Fractured Sensor Shell', 8, false],
 ['J-10', 'ปลอกข้อต่อบุบ', 'Dented Servo Sleeve', 8, false],
 ['JR-01', 'น็อตทองคำรุ่นต้นแบบ', 'Prototype Gold Bolt', 35, true],
 ['JR-02', 'แผ่นวงจรควอนตัมโบราณ', 'Ancient Quantum Circuit', 40, true]
 ].map(([id, nameTh, name, salvageShards, isRare]) => deepFreeze({ id, name, nameTh, salvageShards, isRare }));

 // 10 Crafting Recipes (R-C04..R-S06 — Main Parts Only, Never Mythic/Ultra)
 const recipeList = [
 ['R-C04', 'C-04', 180, { 'C-02': 2, 'C-03': 1 }],
 ['R-C06', 'C-06', 520, { 'C-04': 1, 'C-05': 2 }],
 ['R-H04', 'H-04', 180, { 'H-02': 2, 'H-03': 1 }],
 ['R-H06', 'H-06', 520, { 'H-04': 1, 'H-05': 2 }],
 ['R-M04', 'M-04', 180, { 'M-02': 2, 'M-03': 1 }],
 ['R-M06', 'M-06', 520, { 'M-04': 1, 'M-05': 2 }],
 ['R-L04', 'L-04', 180, { 'L-02': 2, 'L-03': 1 }],
 ['R-L06', 'L-06', 520, { 'L-04': 1, 'L-05': 2 }],
 ['R-S04', 'S-04', 180, { 'S-02': 2, 'S-03': 1 }],
 ['R-S06', 'S-06', 520, { 'S-04': 1, 'S-05': 2 }]
 ].map(([id, outputPartId, shardCost, materials]) => deepFreeze({ id, outputPartId, shardCost, materials }));

 // 3 Exploration Zones (ZONE-RIFT strictly has common: 0)
 const zoneList = [
 {
 id: 'ZONE-NEAR', name: 'Near Orbit Sector', nameTh: 'วงโคจรใกล้ (Near Sector)',
 minRadarLv: 1, durationSec: 300, batteryCost: 20, dropRolls: 2,
 baseShards: [25, 45], mythicChance: 0, mythicUltraChance: 0,
 rarityWeights: { common: 0.72, rare: 0.23, epic: 0.05, legendary: 0 }
 },
 {
 id: 'ZONE-DEEP', name: 'Deep Quantum Belt', nameTh: 'แนวควอนตัมลึก (Deep Belt)',
 minRadarLv: 3, durationSec: 900, batteryCost: 40, dropRolls: 3,
 baseShards: [70, 115], mythicChance: 0.0025, mythicUltraChance: 0,
 rarityWeights: { common: 0.30, rare: 0.42, epic: 0.22, legendary: 0.06 }
 },
 {
 id: 'ZONE-RIFT', name: 'Crimson Singularity Rift', nameTh: 'รอยแยกเอกฐาน (Singularity Rift)',
 minRadarLv: 6, durationSec: 1800, batteryCost: 65, dropRolls: 4,
 baseShards: [160, 250], mythicChance: 0.01, mythicUltraChance: 0.002,
 rarityWeights: { common: 0, rare: 0.35, epic: 0.45, legendary: 0.20 }
 }
 ].map(deepFreeze);

 // 4 Armor Suits (SUIT-01..SUIT-04)
 const suitList = [
 { id: 'SUIT-01', name: 'Executive Baseline', nameTh: 'ชุดผู้บริหารมาตรฐาน', shardCost: 0, stats: { droneRechargePct: 5 } },
 { id: 'SUIT-02', name: 'Cyber Quant Frame', nameTh: 'ชุดไซเบอร์ควอนท์', shardCost: 450, stats: { shardBonusPct: 10, rareDropPct: 6 } },
 { id: 'SUIT-03', name: 'Tactical Aegis Guard', nameTh: 'ชุดยุทธการเอจิส', shardCost: 900, stats: { wearResistPct: 15, maxEnergyPct: 12 } },
 { id: 'SUIT-04', name: 'Sovereign Quantum Plate', nameTh: 'ชุดเกราะควอนตัมราชันย์', shardCost: 1800, stats: { shardBonusPct: 15, droneSpeedPct: 12, wearResistPct: 12 } }
 ].map(deepFreeze);

 // 4 Room Decor Items across 4 Anchor Slots
 const decorList = [
 { id: 'DEC-01', slot: 'WALL', name: 'Holo-Data Wall Matrix', nameTh: 'ผนังข้อมูลโฮโลแกรม', shardCost: 250, stats: { shardBonusPct: 8 } },
 { id: 'DEC-02', slot: 'STATION', name: 'Quantum Drone Dock', nameTh: 'แท่นชาร์จโดรนควอนตัม', shardCost: 350, stats: { droneRechargePct: 15 } },
 { id: 'DEC-03', slot: 'WINDOW', name: 'Orbital Skyline View', nameTh: 'หน้าต่างวิววงโคจร', shardCost: 500, stats: { rareDropPct: 8 } },
 { id: 'DEC-04', slot: 'CORE_PILLAR', name: 'Resonant Shard Pillar', nameTh: 'เสาผลึกเรโซแนนซ์', shardCost: 750, stats: { maxEnergyPct: 15, wearResistPct: 8 } }
 ].map(deepFreeze);

 const aiPersonalityModifiers = deepFreeze({
 'H-03': 'โหมดวิเคราะห์เชิงระบบ (Synaptic Analyst): สรุปข้อมูลชัดเจน เป็นลำดับขั้น',
 'H-04': 'โหมดยุทธศาสตร์เฉียบคม (Tactical Visor): มองรอบด้านและเตือนความเสี่ยงล่วงหน้า',
 'H-05': 'โหมดอบอุ่นใส่ใจ (Torus Empathy): น้ำเสียงอ่อนโยน ให้กำลังใจและสังเกตอารมณ์ผู้ใช้',
 'C-04': 'โหมดพลังงานสูง (Resonance Drive): กระตือรือร้น พร้อมลุยภารกิจทุกเมื่อ',
 'H-07': 'บุคลิกระดับ Mythic — Executive Foresight: คาดการณ์เชิงลึก มองข้ามช็อตแบบที่ปรึกษาระดับสูง',
 'MX-00': 'บุคลิกขั้นสูงสุด — Sovereign Awakened: สง่างาม เปี่ยมปัญญา เฉียบขาดและภักดีสูงสุดต่อผู้บัญชาการ'
 });

 // O(1) Map Lookups
 const toMap = (arr) => new Map(arr.map((item) => [item.id, item]));
 const partsMap = toMap(partsList);
 const junkMap = toMap(junkList);
 const recipesMap = toMap(recipeList);
 const zonesMap = toMap(zoneList);
 const suitsMap = toMap(suitList);
 const decorMap = toMap(decorList);
 const mainPartsByRarity = new Map([
 [RARITY.COMMON, Object.freeze(partsList.filter((p) => p.rarity === RARITY.COMMON))],
 [RARITY.RARE, Object.freeze(partsList.filter((p) => p.rarity === RARITY.RARE))],
 [RARITY.EPIC, Object.freeze(partsList.filter((p) => p.rarity === RARITY.EPIC))],
 [RARITY.LEGENDARY, Object.freeze(partsList.filter((p) => p.rarity === RARITY.LEGENDARY))]
 ]);
 const standardJunkPool = Object.freeze(junkList.filter((j) => !j.isRare));
 const rareJunkPool = Object.freeze(junkList.filter((j) => j.isRare));

 const NiraDatabase = Object.freeze({
 VERSION,
 RARITY,
 RARITY_META,
 MAIN_CATEGORIES,
 MYTHIC_IDS,
 APEX_ID,
 parts: Object.freeze(partsList),
 junkItems: Object.freeze(junkList),
 recipes: Object.freeze(recipeList),
 zones: Object.freeze(zoneList),
 suits: Object.freeze(suitList),
 decor: Object.freeze(decorList),
 aiPersonalityModifiers,
 partsMap,
 junkMap,
 recipesMap,
 zonesMap,
 suitsMap,
 decorMap,
 getPart: (id) => partsMap.get(id) || null,
 getJunk: (id) => junkMap.get(id) || null,
 getRecipe: (id) => recipesMap.get(id) || null,
 getZone: (id) => zonesMap.get(id) || null,
 getSuit: (id) => suitsMap.get(id) || null,
 getDecor: (id) => decorMap.get(id) || null
 });

 // ============================================================================
 // 3-Layer NiraVault Persistence Adapter (Key: nira_phase_b_engine_v1)
 // Layer 1: memStore | Layer 2: localStorage | Layer 3: IndexedDB (+ NiraVault)
 // ============================================================================
 const memStore = new Map();
 let idbPromise = null;

 function openPhaseBIDB() {
 if (idbPromise) return idbPromise;
 if (typeof indexedDB === 'undefined') return Promise.resolve(null);
 idbPromise = new Promise((resolve) => {
 try {
 const req = indexedDB.open(IDB_NAME, 1);
 req.onupgradeneeded = (e) => {
 const db = e.target.result;
 if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
 };
 req.onsuccess = () => resolve(req.result);
 req.onerror = () => resolve(null);
 } catch (_) {
 resolve(null);
 }
 });
 return idbPromise;
 }

 function vaultReadSync() {
 if (memStore.has(VAULT_KEY)) return memStore.get(VAULT_KEY);
 try {
 if (typeof localStorage !== 'undefined') {
 const raw = localStorage.getItem(VAULT_KEY);
 if (raw) {
 const parsed = JSON.parse(raw);
 memStore.set(VAULT_KEY, parsed);
 return parsed;
 }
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
 try {
 if (typeof localStorage !== 'undefined') localStorage.setItem(VAULT_KEY, serialized);
 } catch (_) {}
 try {
 const nv = global.NiraVault;
 if (nv) {
 if (typeof nv.set === 'function') Promise.resolve(nv.set(VAULT_KEY, serialized)).catch(() => {});
 else if (typeof nv.setItem === 'function') Promise.resolve(nv.setItem(VAULT_KEY, serialized)).catch(() => {});
 }
 } catch (_) {}
 openPhaseBIDB().then((db) => {
 if (!db) return;
 try {
 const tx = db.transaction(IDB_STORE, 'readwrite');
 tx.objectStore(IDB_STORE).put(serialized, VAULT_KEY);
 } catch (_) {}
 });
 }

 function vaultReadAsyncIDB() {
 return openPhaseBIDB().then((db) => {
 if (!db) return null;
 return new Promise((resolve) => {
 try {
 const tx = db.transaction(IDB_STORE, 'readonly');
 const req = tx.objectStore(IDB_STORE).get(VAULT_KEY);
 req.onsuccess = () => {
 try {
 resolve(req.result ? JSON.parse(req.result) : null);
 } catch (_) {
 resolve(null);
 }
 };
 req.onerror = () => resolve(null);
 } catch (_) {
 resolve(null);
 }
 });
 });
 }

 // ============================================================================
 // Clean Initial State (Zero Ghost L-01!)
 // ============================================================================
 function createInitialState(nowMs) {
 const now = typeof nowMs === 'number' ? nowMs : Date.now();
 return {
 schemaVersion: VERSION,
 updatedAt: now,
 dataShards: 250,
 inventory: { 'C-01': 1, 'H-01': 1 },
 discoveredMainIds: ['C-01', 'H-01'],
 inventoryJunk: {},
 equippedParts: { core: 'C-01', head: 'H-01', memory: null, limb: null, sensor: null },
 equippedApexId: null,
 partDurability: { 'C-01': 85, 'H-01': 92 },
 mythicUnlockFlags: {},
 unlockedSuits: ['SUIT-01'],
 equippedSuitId: 'SUIT-01',
 unlockedDecor: [],
 activeDecorSlots: { WALL: null, STATION: null, WINDOW: null, CORE_PILLAR: null },
 stageOverdriveEnabled: false,
 drone: {
 status: 'idle',
 battery: 80,
 lastBatteryUpdateAt: now,
 levels: { battery: 1, radar: 1, speed: 1, cargo: 1 },
 activeExpedition: null,
 junkPityCounter: 0,
 riftRunCount: 0,
 zoneRiftRunsSinceMythic: 0,
 mythicPityCounter: 0
 },
 stats: { totalMissions: 0, totalJunkSalvaged: 0, totalCrafted: 0, totalRepairs: 0 }
 };
 }

 function clone(obj) {
 return JSON.parse(JSON.stringify(obj));
 }

 function sanitizeState(raw) {
 const base = createInitialState();
 if (!raw || typeof raw !== 'object') return base;
 const s = Object.assign(base, raw);
 s.inventory = Object.assign({}, raw.inventory || base.inventory);
 s.inventoryJunk = Object.assign({}, raw.inventoryJunk || {});
 s.equippedParts = Object.assign({}, base.equippedParts, raw.equippedParts || {});
 s.partDurability = Object.assign({}, raw.partDurability || base.partDurability);
 s.mythicUnlockFlags = Object.assign({}, raw.mythicUnlockFlags || {});
 s.activeDecorSlots = Object.assign({}, base.activeDecorSlots, raw.activeDecorSlots || {});
 s.unlockedSuits = Array.isArray(raw.unlockedSuits) && raw.unlockedSuits.length ? raw.unlockedSuits.slice() : ['SUIT-01'];
 s.unlockedDecor = Array.isArray(raw.unlockedDecor) ? raw.unlockedDecor.slice() : [];
 const discSet = new Set(Array.isArray(raw.discoveredMainIds) ? raw.discoveredMainIds : []);
 Object.keys(s.inventory).forEach((id) => {
 const p = partsMap.get(id);
 if (p && p.countsTowardAssembly && s.inventory[id] > 0) discSet.add(id);
 });
 s.discoveredMainIds = Array.from(discSet);
 s.drone = Object.assign({}, base.drone, raw.drone || {});
 s.drone.levels = Object.assign({}, base.drone.levels, (raw.drone && raw.drone.levels) || {});
 const syncedPity = Math.max(Number(s.drone.zoneRiftRunsSinceMythic) || 0, Number(s.drone.mythicPityCounter) || 0);
 s.drone.zoneRiftRunsSinceMythic = syncedPity;
 s.drone.mythicPityCounter = syncedPity;
 s.stats = Object.assign({}, base.stats, raw.stats || {});
 // Guard against legacy ghost durability entries for parts not owned/equipped
 Object.keys(s.partDurability).forEach((id) => {
 if (!s.inventory[id] && !Object.values(s.equippedParts).includes(id) && s.equippedApexId !== id) {
 delete s.partDurability[id];
 }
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
 this._listeners.forEach((fn) => {
 try { fn(snap, eventType); } catch (_) {}
 });
 } finally {
 this._isEmitting = false;
 }
 }

 _syncAvatarStage() {
 try {
 const prog = this.getAssemblyProgress();
 if (global.AvatarStage && typeof global.AvatarStage.setAssemblyCount === 'function') {
 global.AvatarStage.setAssemblyCount(prog.count);
 }
 if (global.AvatarStage && typeof global.AvatarStage.setOverdriveMode === 'function') {
 global.AvatarStage.setOverdriveMode(Boolean(this._state.stageOverdriveEnabled && this._hasOwned(APEX_ID)));
 }
 if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
 global.dispatchEvent(new global.CustomEvent('nira:phase-b-sync', {
 detail: { assemblyCount: prog.count, mythicCount: prog.mythicCount, hasMythicUltra: prog.hasMythicUltra, overdrive: Boolean(this._state.stageOverdriveEnabled) }
 }));
 }
 } catch (_) {}
 }

 subscribe(listener) {
 if (typeof listener !== 'function') return () => {};
 this._listeners.add(listener);
 return () => this._listeners.delete(listener);
 }

 getState() {
 return clone(this._state);
 }

 resetState() {
 this._state = createInitialState(this._now());
 this._commit('reset');
 return { ok: true, code: 'RESET_OK', message: 'รีเซ็ตข้อมูลมินิเกมเฟส B เรียบร้อยแล้ว (คงคีย์ระบบและคีย์เทรดเดิมครบถ้วน)' };
 }

 _hasOwned(partId) {
 return (this._state.inventory[partId] || 0) > 0;
 }

 isPartEquipped(partId) {
 if (this._state.equippedApexId === partId) return true;
 return MAIN_CATEGORIES.some((cat) => this._state.equippedParts[cat] === partId);
 }

 getAvailablePartCount(partId) {
 const total = this._state.inventory[partId] || 0;
 const inUse = this.isPartEquipped(partId) ? 1 : 0;
 return Math.max(0, total - inUse);
 }

 _addPartToInventory(partId, qty) {
 const count = Math.max(1, Number(qty) || 1);
 const part = partsMap.get(partId);
 if (!part) return;
 this._state.inventory[partId] = (this._state.inventory[partId] || 0) + count;
 if (this._state.partDurability[partId] == null) this._state.partDurability[partId] = 100;
 if (part.countsTowardAssembly && !this._state.discoveredMainIds.includes(partId)) {
 this._state.discoveredMainIds.push(partId);
 }
 }

 getComputedBonuses() {
 const b = {
 maxEnergyPct: 0,
 droneRechargePct: 0,
 shardBonusPct: 0,
 droneSpeedPct: 0,
 wearResistPct: 0,
 headWearResistPct: 0,
 limbWearResistPct: 0,
 rareDropPct: 0,
 partBonusAmplifyPct: 0,
 junkRatioBase: 5,
 junkRatioDeep: 5,
 pedestalCrimsonGlow: false,
 crimsonEnergyLines: false,
 secretLoreUnlocked: false,
 stageOverdriveAvailable: this._hasOwned(APEX_ID)
 };

 const equippedMain = MAIN_CATEGORIES.map((c) => this._state.equippedParts[c]).filter(Boolean);
 const hasC07 = this._state.equippedParts.core === 'C-07';
 const amp = hasC07 ? 1.25 : 1.0;
 if (hasC07) {
 b.partBonusAmplifyPct = 25;
 b.pedestalCrimsonGlow = true;
 }

 equippedMain.forEach((id) => {
 const p = partsMap.get(id);
 if (!p) return;
 const mult = (id === 'C-07') ? 1.0 : amp;
 const st = p.stats || {};
 if (st.maxEnergyPct) b.maxEnergyPct += st.maxEnergyPct * mult;
 if (st.droneRechargePct) b.droneRechargePct += st.droneRechargePct * mult;
 if (st.shardBonusPct) b.shardBonusPct += st.shardBonusPct * mult;
 if (st.droneSpeedPct) b.droneSpeedPct += st.droneSpeedPct * mult;
 if (st.wearResistPct) b.wearResistPct += st.wearResistPct * mult;
 if (st.headWearResistPct) b.headWearResistPct += st.headWearResistPct;
 if (st.limbWearResistPct) b.limbWearResistPct += st.limbWearResistPct;
 if (st.rareDropPct) b.rareDropPct += st.rareDropPct * mult;
 if (p.crimsonEnergyLines) b.crimsonEnergyLines = true;
 if (p.secretLoreUnlocked) b.secretLoreUnlocked = true;
 if (p.junkRatioOverride) {
 b.junkRatioBase = Math.min(b.junkRatioBase, p.junkRatioOverride);
 b.junkRatioDeep = Math.min(b.junkRatioDeep, p.junkRatioOverride);
 }
 });

 // Slot 6: Mythic Ultra MX-00 Apex Core
 if (this._state.equippedApexId === APEX_ID && this._hasOwned(APEX_ID)) {
 const mx = partsMap.get(APEX_ID);
 b.wearResistPct += mx.stats.wearResistPct;
 b.shardBonusPct += mx.stats.shardBonusPct;
 b.droneSpeedPct += mx.stats.droneSpeedPct;
 b.rareDropPct += mx.stats.rareDropPct;
 b.junkRatioDeep = Math.min(b.junkRatioDeep, 2);
 }

 // Suit & Decor
 const suit = suitsMap.get(this._state.equippedSuitId);
 if (suit && suit.stats) {
 Object.keys(suit.stats).forEach((k) => { if (typeof b[k] === 'number') b[k] += suit.stats[k]; });
 }
 Object.values(this._state.activeDecorSlots).forEach((dId) => {
 const d = dId && decorMap.get(dId);
 if (d && d.stats) {
 Object.keys(d.stats).forEach((k) => { if (typeof b[k] === 'number') b[k] += d.stats[k]; });
 }
 });

 // Drone Level Upgrades (speed Lv adds +4% per level above 1, cargo adds +1 roll at Lv.5 & Lv.10)
 const lv = this._state.drone.levels;
 b.droneSpeedPct += Math.max(0, (lv.speed || 1) - 1) * 4;
 b.extraDropRolls = (lv.cargo >= 10 ? 2 : (lv.cargo >= 5 ? 1 : 0));

 b.maxEnergyPct = Math.round(b.maxEnergyPct * 100) / 100;
 b.droneRechargePct = Math.round(b.droneRechargePct * 100) / 100;
 b.shardBonusPct = Math.round(b.shardBonusPct * 100) / 100;
 b.droneSpeedPct = Math.min(75, Math.round(b.droneSpeedPct * 100) / 100);
 b.wearResistPct = Math.min(85, Math.round(b.wearResistPct * 100) / 100);
 b.rareDropPct = Math.round(b.rareDropPct * 100) / 100;
 return b;
 }

 getMaxBattery() {
 const lv = this._state.drone.levels.battery || 1;
 const b = this.getComputedBonuses();
 return Math.round((70 + lv * 10) * (1 + b.maxEnergyPct / 100) * 100) / 100;
 }

 // Real-time drone battery recharge (1 unit/min * (1 + rechargePct/100)) — QA V3.3.4 Anti-Recursion / Zero Write Storm
 syncDroneState(nowOverride, options) {
 let now = this._now();
 let opts = options || {};
 if (typeof nowOverride === 'number') {
 now = nowOverride;
 } else if (nowOverride && typeof nowOverride === 'object') {
 opts = nowOverride;
 }
 const silent = Boolean(opts && opts.silent);
 const drone = this._state.drone;
 const maxBat = this.getMaxBattery();
 const b = this.getComputedBonuses();
 let shouldCommit = false;
 let viewStatus = drone.status;
 let viewBattery = drone.battery;
 let viewExp = drone.activeExpedition ? clone(drone.activeExpedition) : null;

 // 1. Expedition completion check (exploring -> completed)
 if (drone.activeExpedition && !drone.activeExpedition.isClaimed) {
 if (now >= drone.activeExpedition.endsAt) {
 viewStatus = 'completed';
 if (viewExp) viewExp.status = 'completed';
 if (!silent && drone.status !== 'completed') {
 drone.status = 'completed';
 drone.activeExpedition.status = 'completed';
 shouldCommit = true;
 }
 }
 }

 // 2. Real-time battery calculation without discarding fractional elapsed time
 const lastTs = typeof drone.lastBatteryUpdateAt === 'number' ? drone.lastBatteryUpdateAt : now;
 const elapsedMs = Math.max(0, now - lastTs);

 if (viewStatus === 'idle' || viewStatus === 'recharging') {
 if (drone.battery < maxBat) {
 const ratePerMin = 1 * (1 + b.droneRechargePct / 100);
 const gained = elapsedMs > 0 ? (elapsedMs / 60000) * ratePerMin : 0;
 const projected = Math.min(maxBat, Math.round((drone.battery + gained) * 10000) / 10000);
 const reachedFull = projected >= maxBat;
 const nextStatus = reachedFull ? 'idle' : 'recharging';
 const statusChanged = nextStatus !== drone.status;
 viewBattery = projected;
 viewStatus = nextStatus;
 // Commit ONLY when accumulated battery >= 1 unit OR status transitions (e.g. recharging -> idle)
 if (!silent && (gained >= 1 || reachedFull || statusChanged)) {
 drone.battery = projected;
 drone.lastBatteryUpdateAt = now;
 drone.status = nextStatus;
 shouldCommit = true;
 }
 // Otherwise keep drone.lastBatteryUpdateAt untouched so fractional elapsed time accumulates cleanly
 } else {
 viewBattery = maxBat;
 viewStatus = 'idle';
 if (!silent) {
 if (drone.battery > maxBat) {
 drone.battery = maxBat;
 shouldCommit = true;
 }
 if (drone.status === 'recharging') {
 drone.status = 'idle';
 shouldCommit = true;
 }
 drone.lastBatteryUpdateAt = now;
 }
 }
 } else if (!silent && drone.status === 'exploring') {
 drone.lastBatteryUpdateAt = now;
 }

 if (!silent && shouldCommit) this._commit('drone_sync');
 return {
 status: viewStatus,
 battery: Math.round(viewBattery * 100) / 100,
 maxBattery: maxBat,
 activeExpedition: viewExp
 };
 }

 getZoneDropRates(zoneId) {
 const z = zonesMap.get(zoneId);
 if (!z) return null;
 const b = this.getComputedBonuses();
 const isDeepOrRift = z.id === 'ZONE-DEEP' || z.id === 'ZONE-RIFT';
 const junkRatio = isDeepOrRift ? b.junkRatioDeep : b.junkRatioBase;
 const junkPct = Math.round((junkRatio / (junkRatio + 1)) * 10000) / 100;
 const partPct = Math.round((100 - junkPct) * 100) / 100;
 const durationSec = Math.max(30, Math.round(z.durationSec * (1 - b.droneSpeedPct / 100)));
 return {
 zoneId: z.id,
 durationSec,
 batteryCost: z.batteryCost,
 minRadarLv: z.minRadarLv,
 dropRolls: z.dropRolls + (b.extraDropRolls || 0),
 junkRatioLabel: junkRatio + ':1',
 junkPct,
 partPct,
 rareJunkPct: 2.0,
 softPityEvery: SOFT_PITY_JUNK_LIMIT,
 mythicPct: Math.round(z.mythicChance * 10000) / 100,
 mythicHardPityRuns: z.id === 'ZONE-RIFT' ? HARD_PITY_RIFT_RUNS : null,
 mythicUltraPct: Math.round(z.mythicUltraChance * 10000) / 100,
 rarityWeights: clone(z.rarityWeights)
 };
 }

 deployDrone(zoneId) {
 const now = this._now();
 const synced = this.syncDroneState(now, { silent: true });
 this._state.drone.battery = synced.battery;
 this._state.drone.lastBatteryUpdateAt = now;
 const zone = zonesMap.get(zoneId);
 if (!zone) return { ok: false, code: 'INVALID_ZONE', message: 'ไม่พบโซนสำรวจที่เลือก' };
 const drone = this._state.drone;
 if (drone.activeExpedition && !drone.activeExpedition.isClaimed) {
 return { ok: false, code: 'DRONE_BUSY', message: 'โดรนกำลังปฏิบัติภารกิจหรือรอรับรางวัลอยู่' };
 }
 if ((drone.levels.radar || 1) < zone.minRadarLv) {
 return { ok: false, code: 'RADAR_TOO_LOW', message: 'ต้องอัปเกรดเรดาร์อย่างน้อย Lv.' + zone.minRadarLv };
 }
 if (drone.battery < zone.batteryCost) {
 return { ok: false, code: 'LOW_BATTERY', message: 'แบตเตอรี่ไม่พอ (ต้องการ ' + zone.batteryCost + ' หน่วย)' };
 }
 const rates = this.getZoneDropRates(zoneId);
 drone.battery = Math.max(0, Math.round((drone.battery - zone.batteryCost) * 10000) / 10000);
 drone.lastBatteryUpdateAt = now;
 drone.status = 'exploring';
 drone.activeExpedition = {
 zoneId: zone.id,
 startedAt: now,
 endsAt: now + rates.durationSec * 1000,
 durationSec: rates.durationSec,
 dropRolls: rates.dropRolls,
 status: 'exploring',
 isClaimed: false
 };
 this._commit('drone_deployed');
 return { ok: true, code: 'DEPLOYED', message: 'ส่งโดรนสู่ ' + zone.nameTh + ' สำเร็จ', expedition: clone(drone.activeExpedition) };
 }

 // QA-Fixed _rollRarity: strictly returns the last rarity with weight > 0 as fallback (NEVER leaks Common into ZONE-RIFT)
 _rollRarity(rarityWeights, rareDropPct) {
 const boost = Math.max(0, Number(rareDropPct) || 0) / 100;
 const order = [RARITY.COMMON, RARITY.RARE, RARITY.EPIC, RARITY.LEGENDARY];
 const entries = [];
 let total = 0;
 for (let i = 0; i < order.length; i++) {
 const r = order[i];
 let w = Number(rarityWeights[r]) || 0;
 if (w <= 0) continue;
 if (r === RARITY.RARE) w *= (1 + boost * 0.35);
 else if (r === RARITY.EPIC) w *= (1 + boost * 0.70);
 else if (r === RARITY.LEGENDARY) w *= (1 + boost);
 entries.push([r, w]);
 total += w;
 }
 if (!entries.length) return RARITY.RARE;
 const roll = this._rng() * total;
 let acc = 0;
 for (let i = 0; i < entries.length; i++) {
 acc += entries[i][1];
 if (roll < acc) return entries[i][0];
 }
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
 const drone = this._state.drone;
 const exp = drone.activeExpedition;
 if (!exp || exp.isClaimed) {
 return { ok: false, code: 'NO_ACTIVE_EXPEDITION', message: 'ไม่มีภารกิจโดรนที่รอรับรางวัล' };
 }
 // QA Fix #1: Strict real-time mission lock
 if (now < exp.endsAt) {
 const remainingMs = exp.endsAt - now;
 return { ok: false, code: 'EXPEDITION_IN_PROGRESS', remainingMs, message: 'ยังไม่ครบเวลาสำรวจ (เหลืออีก ' + Math.ceil(remainingMs / 1000) + ' วินาที)' };
 }

 const zone = zonesMap.get(exp.zoneId);
 const b = this.getComputedBonuses();
 const isDeepOrRift = zone.id === 'ZONE-DEEP' || zone.id === 'ZONE-RIFT';
 const junkRatio = isDeepOrRift ? b.junkRatioDeep : b.junkRatioBase;
 const junkChance = junkRatio / (junkRatio + 1);

 if (zone.id === 'ZONE-RIFT') {
 drone.riftRunCount += 1;
 drone.zoneRiftRunsSinceMythic += 1;
 drone.mythicPityCounter = drone.zoneRiftRunsSinceMythic;
 }

 const awardedParts = [];
 const awardedJunk = [];
 const highlights = [];
 let mythicAwardedThisRun = false;

 for (let i = 0; i < (exp.dropRolls || zone.dropRolls); i++) {
 // Step 1: Independent Miracle Drop (Mythic Ultra 1:500 in ZONE-RIFT)
 if (zone.id === 'ZONE-RIFT' && !this._hasOwned(APEX_ID) && this._rng() < zone.mythicUltraChance) {
 this._addPartToInventory(APEX_ID, 1);
 awardedParts.push({ id: APEX_ID, rarity: RARITY.MYTHIC_ULTRA, source: 'miracle_drop' });
 highlights.push('MIRACLE DROP: Sovereign Crimson-Gold Heart (MX-00)');
 continue;
 }

 // Step 2: Independent Mythic Jackpot (1:100 ZONE-RIFT + Hard Pity 100 | 0.25% ZONE-DEEP)
 const hitHardPity = (zone.id === 'ZONE-RIFT' && !mythicAwardedThisRun && drone.zoneRiftRunsSinceMythic >= HARD_PITY_RIFT_RUNS);
 const hitMythicRoll = (zone.mythicChance > 0 && this._rng() < zone.mythicChance);
 if (hitHardPity || hitMythicRoll) {
 const mId = this._pickUnownedOrRandomMythic();
 this._addPartToInventory(mId, 1);
 mythicAwardedThisRun = true;
 if (zone.id === 'ZONE-RIFT') {
 drone.zoneRiftRunsSinceMythic = 0;
 drone.mythicPityCounter = 0;
 }
 awardedParts.push({ id: mId, rarity: RARITY.MYTHIC, source: hitHardPity ? 'hard_pity' : 'mythic_jackpot' });
 highlights.push((hitHardPity ? 'HARD PITY MYTHIC: ' : 'MYTHIC DROP: ') + mId);
 continue;
 }

 // Step 3 & 4: 5:1 Junk Table + Soft Pity (8th roll guaranteed real geometric part)
 const hitSoftPity = drone.junkPityCounter >= (SOFT_PITY_JUNK_LIMIT - 1);
 if (!hitSoftPity && this._rng() < junkChance) {
 drone.junkPityCounter += 1;
 const isRareJunk = this._rng() < 0.02;
 const pool = isRareJunk ? rareJunkPool : standardJunkPool;
 const junk = pool[Math.floor(this._rng() * pool.length) % pool.length];
 this._state.inventoryJunk[junk.id] = (this._state.inventoryJunk[junk.id] || 0) + 1;
 awardedJunk.push({ id: junk.id, nameTh: junk.nameTh, isRare: junk.isRare, salvageShards: junk.salvageShards });
 } else {
 drone.junkPityCounter = 0;
 const rarity = this._rollRarity(zone.rarityWeights, b.rareDropPct);
 const pool = mainPartsByRarity.get(rarity) || mainPartsByRarity.get(RARITY.RARE);
 const picked = pool[Math.floor(this._rng() * pool.length) % pool.length];
 this._addPartToInventory(picked.id, 1);
 awardedParts.push({ id: picked.id, rarity: picked.rarity, source: hitSoftPity ? 'soft_pity' : 'standard' });
 }
 }

 const [minS, maxS] = zone.baseShards;
 const baseShards = minS + Math.floor(this._rng() * (maxS - minS + 1));
 const shardsGained = Math.round(baseShards * (1 + b.shardBonusPct / 100));
 this._state.dataShards += shardsGained;
 this._state.stats.totalMissions += 1;

 exp.isClaimed = true;
 exp.status = 'claimed';
 drone.activeExpedition = null;
 drone.status = drone.battery < this.getMaxBattery() ? 'recharging' : 'idle';
 drone.lastBatteryUpdateAt = now;

 this._applyWearInternal(4, null);
 this._commit('drone_claimed');

 return {
 ok: true,
 code: 'CLAIMED',
 message: 'รับรางวัลสำเร็จ: +' + shardsGained + ' Shards, ชิ้นส่วน ' + awardedParts.length + ' ชิ้น, ขยะ ' + awardedJunk.length + ' ชิ้น',
 rewards: { shards: shardsGained, parts: awardedParts, junk: awardedJunk, highlights }
 };
 }

 upgradeDroneStat(statKey) {
 const levels = this._state.drone.levels;
 if (!Object.prototype.hasOwnProperty.call(levels, statKey)) {
 return { ok: false, code: 'INVALID_STAT', message: 'ไม่พบค่าสถานะโดรนที่ระบุ' };
 }
 const curLv = levels[statKey];
 if (curLv >= DRONE_MAX_LEVEL) {
 return { ok: false, code: 'MAX_LEVEL', message: 'อัปเกรดถึงระดับสูงสุด Lv.' + DRONE_MAX_LEVEL + ' แล้ว' };
 }
 const cost = 80 * curLv;
 if (this._state.dataShards < cost) {
 return { ok: false, code: 'INSUFFICIENT_SHARDS', message: 'Data Shards ไม่พอ (ต้องการ ' + cost + ')' };
 }
 this._state.dataShards -= cost;
 levels[statKey] = curLv + 1;
 this._state.drone.battery = Math.min(this._state.drone.battery, this.getMaxBattery());
 this.syncDroneState(undefined, { silent: true });
 this._commit('drone_upgraded');
 return { ok: true, code: 'UPGRADED', message: 'อัปเกรด ' + statKey + ' เป็น Lv.' + levels[statKey] + ' สำเร็จ', level: levels[statKey], cost };
 }

 salvageJunk(junkId, qty) {
 const item = junkMap.get(junkId);
 if (!item) return { ok: false, code: 'INVALID_JUNK', message: 'ไม่พบไอเทมขยะที่ระบุ' };
 const owned = this._state.inventoryJunk[junkId] || 0;
 const amount = qty == null ? owned : Math.floor(Number(qty) || 0);
 if (owned <= 0 || amount <= 0 || amount > owned) {
 return { ok: false, code: 'INSUFFICIENT_JUNK', message: 'จำนวนขยะไม่เพียงพอ' };
 }
 const b = this.getComputedBonuses();
 const shards = Math.round(item.salvageShards * amount * (1 + b.shardBonusPct / 100));
 const rem = owned - amount;
 if (rem <= 0) delete this._state.inventoryJunk[junkId];
 else this._state.inventoryJunk[junkId] = rem;
 this._state.dataShards += shards;
 this._state.stats.totalJunkSalvaged += amount;
 this._commit('junk_salvaged');
 return { ok: true, code: 'JUNK_SALVAGED', message: 'ย่อย ' + item.nameTh + ' x' + amount + ' รับ +' + shards + ' Data Shards', shardsGained: shards, count: amount };
 }

 salvageJunkItem(junkId, qty) {
 return this.salvageJunk(junkId, qty);
 }

 salvageAllJunk() {
 const entries = Object.entries(this._state.inventoryJunk).filter(([, c]) => c > 0);
 if (!entries.length) {
 return { ok: false, code: 'NO_JUNK', message: 'ไม่มีชิ้นส่วนขยะในคลังให้ย่อย' };
 }
 const b = this.getComputedBonuses();
 let baseTotal = 0;
 let totalCount = 0;
 entries.forEach(([id, count]) => {
 const item = junkMap.get(id);
 if (item) {
 baseTotal += item.salvageShards * count;
 totalCount += count;
 }
 });
 const shards = Math.round(baseTotal * (1 + b.shardBonusPct / 100));
 this._state.inventoryJunk = {};
 this._state.dataShards += shards;
 this._state.stats.totalJunkSalvaged += totalCount;
 this._commit('junk_salvaged_all');
 return { ok: true, code: 'ALL_JUNK_SALVAGED', message: 'ย่อยขยะทั้งหมด ' + totalCount + ' ชิ้น รับ +' + shards + ' Data Shards', shardsGained: shards, count: totalCount };
 }

 equipPart(partId) {
 const part = partsMap.get(partId);
 if (!part) return { ok: false, code: 'INVALID_PART', message: 'ไม่พบชิ้นส่วนที่ระบุ' };
 if (!this._hasOwned(partId)) return { ok: false, code: 'NOT_OWNED', message: 'ยังไม่ได้ครอบครองชิ้นส่วนนี้' };
 if (part.category === 'apex') return this.equipApexCore(partId);
 this._state.equippedParts[part.category] = partId;
 if (this._state.partDurability[partId] == null) this._state.partDurability[partId] = 100;
 this._state.drone.battery = Math.min(this._state.drone.battery, this.getMaxBattery());
 this.syncDroneState(undefined, { silent: true });
 this._commit('part_equipped');
 return { ok: true, code: 'EQUIPPED', message: 'ติดตั้ง ' + part.nameTh + ' เรียบร้อยแล้ว' };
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
 const target = partId || APEX_ID;
 if (target !== APEX_ID) return { ok: false, code: 'INVALID_APEX', message: 'ช่องพิเศษที่ 6 รองรับเฉพาะ MX-00 เท่านั้น' };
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
 if (this._hasOwned(APEX_ID)) {
 return { ok: false, code: 'ALREADY_AWAKENED', message: 'ครอบครองหัวใจราชันย์แดง-ทอง (MX-00) อยู่แล้ว' };
 }
 const missing = MYTHIC_IDS.filter((id) => !this._hasOwned(id));
 if (missing.length > 0) {
 return { ok: false, code: 'MISSING_MYTHICS', missing, message: 'ต้องสะสม Mythic สีแดงให้ครบ 5/5 ชิ้นก่อน (ยังขาด ' + missing.join(', ') + ')' };
 }
 if (this._state.dataShards < AWAKEN_SHARD_COST) {
 return { ok: false, code: 'INSUFFICIENT_SHARDS', message: 'ต้องใช้ ' + AWAKEN_SHARD_COST + ' Data Shards เพื่อปลุกตื่น' };
 }
 // Deducts ONLY 5,000 Data Shards — strictly preserves all 5 Mythic parts!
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
 if (!part || part.rarity !== RARITY.MYTHIC) {
 return { ok: false, code: 'NOT_MYTHIC', message: 'ใช้ล็อก/ปลดล็อกได้เฉพาะชิ้นส่วนระดับ Mythic เท่านั้น' };
 }
 const nextUnlocked = !Boolean(this._state.mythicUnlockFlags[partId]);
 this._state.mythicUnlockFlags[partId] = nextUnlocked;
 this._commit('mythic_lock_toggled');
 return {
 ok: true,
 code: nextUnlocked ? 'MYTHIC_UNLOCKED' : 'MYTHIC_LOCKED',
 unlocked: nextUnlocked,
 message: nextUnlocked ? 'ปลดล็อกการย่อย ' + partId + ' แล้ว' : 'ล็อกป้องกันการเผลอย่อย ' + partId + ' แล้ว'
 };
 }

 // QA Fix: Craft strictly checks SPARE (unequipped) material counts
 craftSpecificRecipe(recipeId) {
 const recipe = recipesMap.get(recipeId);
 if (!recipe) return { ok: false, code: 'INVALID_RECIPE', message: 'ไม่พบสูตรผสมที่ระบุ' };
 const outPart = partsMap.get(recipe.outputPartId);
 if (!outPart || !outPart.craftable) return { ok: false, code: 'NOT_CRAFTABLE', message: 'ชิ้นส่วนนี้ไม่สามารถคราฟต์ได้' };
 if (this._state.dataShards < recipe.shardCost) {
 return { ok: false, code: 'INSUFFICIENT_SHARDS', message: 'Data Shards ไม่พอ (ต้องการ ' + recipe.shardCost + ')' };
 }
 const matEntries = Object.entries(recipe.materials);
 for (let i = 0; i < matEntries.length; i++) {
 const [matId, reqQty] = matEntries[i];
 const spare = this.getAvailablePartCount(matId);
 if (spare < reqQty) {
 return {
 ok: false,
 code: 'INSUFFICIENT_SPARE_MATERIALS',
 message: 'วัตถุดิบว่าง ' + matId + ' ไม่พอ (มีว่าง ' + spare + '/' + reqQty + ' — ห้ามใช้วัตถุดิบที่กำลังสวมใส่)'
 };
 }
 }
 this._state.dataShards -= recipe.shardCost;
 matEntries.forEach(([matId, reqQty]) => {
 this._state.inventory[matId] = Math.max(0, (this._state.inventory[matId] || 0) - reqQty);
 if (this._state.inventory[matId] === 0) delete this._state.inventory[matId];
 });
 this._addPartToInventory(recipe.outputPartId, 1);
 this._state.stats.totalCrafted += 1;
 this._commit('crafted');
 return { ok: true, code: 'CRAFTED', message: 'ประกอบสร้าง ' + outPart.nameTh + ' (' + outPart.id + ') สำเร็จ', partId: outPart.id };
 }

 // QA Fix: Never deconstruct equipped item, never deconstruct MX-00, respect Mythic Lock
 deconstructPart(partId, opts) {
 const options = opts || {};
 const part = partsMap.get(partId);
 if (!part) return { ok: false, code: 'INVALID_PART', message: 'ไม่พบชิ้นส่วนที่ระบุ' };
 if (part.indestructible || part.rarity === RARITY.MYTHIC_ULTRA) {
 return { ok: false, code: 'INDESTRUCTIBLE_MYTHIC_ULTRA', message: 'Mythic Ultra (MX-00) เป็นชิ้นส่วนถาวร ห้ามย่อยสลาย 100%' };
 }
 if (part.rarity === RARITY.MYTHIC) {
 const isUnlocked = Boolean(this._state.mythicUnlockFlags[partId]) || options.allowMythic === true;
 if (!isUnlocked) {
 return { ok: false, code: 'MYTHIC_DECONSTRUCT_LOCKED', message: 'ชิ้นส่วน Mythic ถูกล็อกป้องกันเผลอย่อย กรุณาปลดล็อกก่อน' };
 }
 }
 const spare = this.getAvailablePartCount(partId);
 if (spare < 1) {
 return {
 ok: false,
 code: this.isPartEquipped(partId) ? 'PART_EQUIPPED' : 'NOT_OWNED',
 message: this.isPartEquipped(partId) ? 'ไม่สามารถย่อยชิ้นส่วนที่กำลังสวมใส่อยู่ได้' : 'ไม่มีชิ้นส่วนว่างสำหรับย่อย'
 };
 }
 const b = this.getComputedBonuses();
 const shards = Math.round(part.deconstructShards * (1 + b.shardBonusPct / 100));
 this._state.inventory[partId] -= 1;
 if (this._state.inventory[partId] <= 0) {
 delete this._state.inventory[partId];
 delete this._state.partDurability[partId];
 }
 this._state.dataShards += shards;
 this._commit('deconstructed');
 return { ok: true, code: 'DECONSTRUCTED', message: 'ย่อย ' + part.nameTh + ' รับ +' + shards + ' Data Shards', shardsGained: shards };
 }

 _applyWearInternal(amount, targetCategory) {
 const raw = Math.max(0, Number(amount) || 0);
 if (raw <= 0) return [];
 const b = this.getComputedBonuses();
 const cats = targetCategory ? [targetCategory] : MAIN_CATEGORIES;
 const affected = [];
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

 // QA Fix: Strictly reject repairAllParts() if NO part has durability < 100%
 repairAllParts() {
 const damagedIds = Object.keys(this._state.partDurability).filter((id) => {
 const owned = this._hasOwned(id) || this.isPartEquipped(id);
 return owned && Number(this._state.partDurability[id]) < 100;
 });
 if (damagedIds.length === 0) {
 return { ok: false, code: 'ALL_FULL_DURABILITY', message: 'ชิ้นส่วนทุกชิ้นมีความทนทานเต็ม 100% แล้ว ไม่จำเป็นต้องซ่อมบำรุง' };
 }
 if (this._state.dataShards < REPAIR_ALL_COST) {
 return { ok: false, code: 'INSUFFICIENT_SHARDS', message: 'Data Shards ไม่พอ (ต้องการ ' + REPAIR_ALL_COST + ' Shards)' };
 }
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
 if (this._state.dataShards < suit.shardCost) {
 return { ok: false, code: 'INSUFFICIENT_SHARDS', message: 'Data Shards ไม่พอปลดล็อกชุด (ต้องการ ' + suit.shardCost + ')' };
 }
 this._state.dataShards -= suit.shardCost;
 this._state.unlockedSuits.push(suitId);
 }
 this._state.equippedSuitId = suitId;
 this._state.drone.battery = Math.min(this._state.drone.battery, this.getMaxBattery());
 this.syncDroneState(undefined, { silent: true });
 this._commit('suit_equipped');
 return { ok: true, code: 'SUIT_EQUIPPED', message: 'สวมใส่ ' + suit.nameTh + ' เรียบร้อยแล้ว' };
 }

 toggleDecor(decorId) {
 const decor = decorMap.get(decorId);
 if (!decor) return { ok: false, code: 'INVALID_DECOR', message: 'ไม่พบของตกแต่งที่ระบุ' };
 if (!this._state.unlockedDecor.includes(decorId)) {
 if (this._state.dataShards < decor.shardCost) {
 return { ok: false, code: 'INSUFFICIENT_SHARDS', message: 'Data Shards ไม่พอปลดล็อกของตกแต่ง (ต้องการ ' + decor.shardCost + ')' };
 }
 this._state.dataShards -= decor.shardCost;
 this._state.unlockedDecor.push(decorId);
 }
 const isActive = this._state.activeDecorSlots[decor.slot] === decorId;
 this._state.activeDecorSlots[decor.slot] = isActive ? null : decorId;
 this._state.drone.battery = Math.min(this._state.drone.battery, this.getMaxBattery());
 this.syncDroneState(undefined, { silent: true });
 this._commit('decor_toggled');
 return {
 ok: true,
 code: isActive ? 'DECOR_REMOVED' : 'DECOR_PLACED',
 active: !isActive,
 message: isActive ? 'เก็บ ' + decor.nameTh + ' จากจุด ' + decor.slot + ' แล้ว' : 'ติดตั้ง ' + decor.nameTh + ' บนจุด ' + decor.slot + ' แล้ว'
 };
 }

 toggleStageOverdrive(forceVal) {
 if (!this._hasOwned(APEX_ID)) {
 return { ok: false, code: 'OVERDRIVE_LOCKED', message: 'ต้องครอบครอง Mythic Ultra (MX-00) ก่อนจึงจะเปิดโหมด Sovereign Crimson-Gold Overdrive ได้' };
 }
 this._state.stageOverdriveEnabled = typeof forceVal === 'boolean' ? forceVal : !this._state.stageOverdriveEnabled;
 this._commit('overdrive_toggled');
 return {
 ok: true,
 code: 'OVERDRIVE_TOGGLED',
 enabled: this._state.stageOverdriveEnabled,
 message: this._state.stageOverdriveEnabled ? 'เปิดโหมดออร่า Sovereign Crimson-Gold Overdrive แล้ว' : 'สลับกลับโทนออร่ามาตรฐานแล้ว'
 };
 }

 // Counts ONLY the 30 unique main geometric parts (0/30 -> 30/30) and separates Mythic (0/5) + Mythic Ultra (0/1)
 getAssemblyProgress() {
 const ownedMain = new Set();
 partsList.forEach((p) => {
 if (p.countsTowardAssembly && (this._hasOwned(p.id) || this._state.discoveredMainIds.includes(p.id))) {
 ownedMain.add(p.id);
 }
 });
 const byCategory = {};
 MAIN_CATEGORIES.forEach((cat) => {
 const catParts = partsList.filter((p) => p.countsTowardAssembly && p.category === cat);
 const ownedInCat = catParts.filter((p) => ownedMain.has(p.id)).length;
 byCategory[cat] = { count: ownedInCat, total: catParts.length };
 });
 const mythicOwnedIds = MYTHIC_IDS.filter((id) => this._hasOwned(id));
 const hasMythicUltra = this._hasOwned(APEX_ID);
 const count = ownedMain.size;
 return {
 count,
 total: 30,
 percent: Math.round((count / 30) * 100),
 byCategory,
 mythicCount: mythicOwnedIds.length,
 mythicTotal: 5,
 mythicOwnedIds,
 mythicUltraCount: hasMythicUltra ? 1 : 0,
 mythicUltraTotal: 1,
 hasMythicUltra
 };
 }

 buildAIChatSystemPrompt() {
 const prog = this.getAssemblyProgress();
 const drone = this.syncDroneState(undefined, { silent: true });
 const damaged = MAIN_CATEGORIES
 .map((c) => this._state.equippedParts[c])
 .filter((id) => id && Number(this._state.partDurability[id] ?? 100) < 75)
 .map((id) => id + ' (' + Math.round(this._state.partDurability[id]) + '%)');

 const activeMods = [];
 MAIN_CATEGORIES.forEach((c) => {
 const id = this._state.equippedParts[c];
 if (id && aiPersonalityModifiers[id]) activeMods.push(aiPersonalityModifiers[id]);
 });
 if (this._state.equippedApexId === APEX_ID && this._hasOwned(APEX_ID)) {
 activeMods.push(aiPersonalityModifiers[APEX_ID]);
 }

 const junkTotal = Object.values(this._state.inventoryJunk).reduce((a, v) => a + (Number(v) || 0), 0);
 let droneLine = 'โดรนพร้อมใช้งาน (แบต ' + Math.round(drone.battery) + '/' + Math.round(drone.maxBattery) + ')';
 if (drone.activeExpedition) {
 const remSec = Math.max(0, Math.ceil((drone.activeExpedition.endsAt - this._now()) / 1000));
 droneLine = remSec === 0
 ? 'โดรนสำรวจ ' + drone.activeExpedition.zoneId + ' เสร็จสิ้นแล้ว รอรับรางวัล'
 : 'โดรนกำลังสำรวจ ' + drone.activeExpedition.zoneId + ' (เหลือ ' + remSec + ' วินาที)';
 }

 const lines = [
 '[NIRA Phase B Context — Playful Layer Only]',
 '- ความคืบหน้าประกอบร่างหลัก: ' + prog.count + '/30 (' + prog.percent + '%) | Mythic สีแดง: ' + prog.mythicCount + '/5 | Mythic Ultra (MX-00): ' + (prog.hasMythicUltra ? 'ปลุกตื่นแล้ว' : 'ยังไม่ครอบครอง'),
 '- ทรัพยากร: Data Shards ' + this._state.dataShards + ' | ชิ้นส่วนขยะรอคัดแยก ' + junkTotal + ' ชิ้น',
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
 VERSION,
 VAULT_KEY,
 DRONE_MAX_LEVEL,
 REPAIR_ALL_COST,
 AWAKEN_SHARD_COST,
 SOFT_PITY_JUNK_LIMIT,
 HARD_PITY_RIFT_RUNS,
 RARITY,
 RARITY_META,
 Database: NiraDatabase,
 Engine: PhaseBEngine,
 createInitialState,
 instance
 });
})(typeof window !== 'undefined' ? window : globalThis);
// EOF_VERIFIED: nira_phase_b_engine_V3.3.4.js