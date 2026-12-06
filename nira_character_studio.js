/* ============================================================================
 * NIRA — Character Studio & Companion Personalization Engine V3.3.7
 * Delivery File : nira_character_studio_V3.3.7.js
 * Runtime File  : nira_character_studio.js
 * Directive     : NIRA-SPEC-2026-V33-7-CHARACTER-STUDIO-GLB-01 (Batch 1/3)
 * Architecture  : Vanilla ES6+ IIFE | Scoped CSS (.cs-*) | Portable JSON Schema
 * Persistence   : 3-Layer NiraVault (Key: nira_character_studio_v1)
 * Security      : Local-First Zero-PII 100% | Strict Privilege Wall (Companion Only)
 * Features (10) :
 *   1. Voice & Tone Studio (Kore/Aoede, 4 Tones, Softness/Pitch/Rate, LP Filter, Preview)
 *   2. Personality Trait Mixer (5 Axes 0-100%, Presets, Adaptive Mirroring)
 *   3. First-Run Auto Graphic Spec (<0.5s Eco/Balanced/Ultra + Override + Thermal Guard)
 *   4. Ambient BGM & Auto-Ducking (4 Procedural Web Audio Tracks, 15-20% Duck 250ms)
 *   5. Custom Naming & Pronouns (Character Name, Self/User Pronouns, Closeness)
 *   6. Comfort-First Mood Mode (Distress Keyword Guard + Warm Comfort Glow)
 *   7. Focus & Cozy Presence (Ambient Desk Mode + Optional 45/60m Gentle Check-in)
 *   8. Night Wind-Down & Sleep Timer (0/15/30/60m + Screen Dim + Late-Night Whisper)
 *   9. Editable Bond Memory (CRUD up to 30 Items, Local-First Zero-PII)
 *  10. Warm Welcome-Back (>4h / Evening / New Day Personalized Greeting)
 * ============================================================================ */
(function (global) {
  'use strict';

  const VERSION = '3.3.7';
  const SCHEMA_VERSION = '1.0.0';
  const VAULT_KEY = 'nira_character_studio_v1';
  const IDB_NAME = 'NiraCharacterStudioDB';
  const IDB_STORE = 'kv_studio';
  const MAX_MEMORIES = 30;
  const STYLE_ID = 'nira-cs-scoped-styles';
  const MODAL_ID = 'nira-cs-modal-backdrop';
  const DIMMER_ID = 'nira-cs-sleep-dimmer';
  const WELCOME_ID = 'nira-cs-welcome-banner';
  const COZY_BADGE_ID = 'nira-cs-cozy-badge';

  // --- Immutable Reference Tables (Zero-PII, Flutter-Portable) ---
  const VOICE_BASES = Object.freeze([
    { id: 'Kore', label: 'Kore (อบอุ่น นุ่มนวล)', openai: 'coral' },
    { id: 'Aoede', label: 'Aoede (ใส เป็นกันเอง)', openai: 'shimmer' }
  ]);

  const TONE_STYLES = Object.freeze({
    soft_warm: {
      id: 'soft_warm',
      label: 'นุ่มละมุน (Soft & Warm)',
      pitchDelta: -0.02,
      rateDelta: -0.04,
      lpFreq: 3400,
      promptHint: 'ใช้น้ำเสียงนุ่มละมุน อบอุ่น อ่อนโยน ชวนผ่อนคลาย'
    },
    bright: {
      id: 'bright',
      label: 'สดใสร่าเริง (Bright)',
      pitchDelta: 0.05,
      rateDelta: 0.04,
      lpFreq: 5600,
      promptHint: 'ใช้น้ำเสียงสดใส ร่าเริง มีพลังบวก กระฉับกระเฉง'
    },
    calm: {
      id: 'calm',
      label: 'สุขุมผ่อนคลาย (Calm)',
      pitchDelta: -0.03,
      rateDelta: -0.05,
      lpFreq: 3800,
      promptHint: 'ใช้น้ำเสียงสุขุม ใจเย็น สงบ เป็นระเบียบ น่าเชื่อถือ'
    },
    late_night_whisper: {
      id: 'late_night_whisper',
      label: 'กระซิบเบาๆ ยามดึก (Late-Night Whisper)',
      pitchDelta: -0.06,
      rateDelta: -0.10,
      lpFreq: 2400,
      promptHint: 'ใช้โทนเสียงเบานุ่ม ช้าลง อ่อนโยนแบบคุยก่อนนอนยามดึก ไม่เร่งรีบ'
    }
  });

  const PERSONALITY_PRESETS = Object.freeze({
    warm_companion: {
      id: 'warm_companion',
      label: 'คู่หูอบอุ่น',
      traits: { playful: 55, chatty: 60, affectionate: 55, caring: 85, serious: 35 }
    },
    playful_sweet: {
      id: 'playful_sweet',
      label: 'ขี้อ้อนขี้เล่น',
      traits: { playful: 88, chatty: 78, affectionate: 85, caring: 75, serious: 15 }
    },
    pro_secretary: {
      id: 'pro_secretary',
      label: 'เลขามือโปร',
      traits: { playful: 20, chatty: 45, affectionate: 15, caring: 65, serious: 90 }
    },
    late_night_comfort: {
      id: 'late_night_comfort',
      label: 'ปลอบใจยามดึก',
      traits: { playful: 30, chatty: 40, affectionate: 70, caring: 95, serious: 25 }
    }
  });

  const GRAPHIC_PRESETS = Object.freeze({
    eco: {
      id: 'eco',
      label: 'Eco (ประหยัดพลังงาน)',
      dpr: 1.0,
      shadows: false,
      bloom: false,
      targetFps: 30,
      lightingPreset: 'bright_studio'
    },
    balanced: {
      id: 'balanced',
      label: 'Balanced (สมดุล 60fps)',
      dpr: 1.5,
      shadows: false,
      bloom: true,
      targetFps: 60,
      lightingPreset: 'bright_studio'
    },
    ultra: {
      id: 'ultra',
      label: 'Ultra (คมชัดเต็มระบบ)',
      dpr: 2.0,
      shadows: true,
      bloom: true,
      targetFps: 60,
      lightingPreset: 'bright_studio'
    }
  });

  const BGM_TRACKS = Object.freeze([
    { id: 'warm_lofi', label: 'Lo-Fi อบอุ่น (Warm Lo-Fi Pad)' },
    { id: 'night_piano', label: 'เปียโนช้าๆ ยามดึก (Soft Night Piano)' },
    { id: 'window_rain', label: 'เสียงฝนตกนอกหน้าต่าง (Window Rain)' },
    { id: 'morning_cafe', label: 'ร้านกาแฟยามเช้า (Morning Cafe)' }
  ]);

  const SELF_PRONOUNS = Object.freeze(['นิร่า', 'หนู', 'ฉัน', 'เค้า', 'ดิฉัน']);
  const USER_PRONOUNS = Object.freeze(['พี่', 'คุณ', 'บอส', 'เธอ']);
  const COMFORT_KEYWORDS_RE = /(เหนื่อย|เครียด|เหงา|ท้อ|เศร้า|ไม่ไหว|หมดแรง|ร้องไห้|กังวล|ปวดหัว|กดดัน|นอนไม่หลับ|เบื่อชีวิต|stressed|tired|lonely|sad|anxious|exhausted|overwhelmed|burnout)/i;
  const DPR_STEPS = Object.freeze([1.0, 1.25, 1.5, 2.0]);

  // --- Portable JSON Default Profile (Cross-Platform Web + Flutter Schema) ---
  function createDefaultProfile() {
    return {
      schemaVersion: SCHEMA_VERSION,
      appVersion: VERSION,
      voice: {
        baseVoice: 'Kore',
        toneStyle: 'soft_warm',
        softness: 68,
        pitch: 1.04,
        rate: 0.98,
        voiceVolume: 95
      },
      personality: {
        preset: 'warm_companion',
        traits: {
          playful: 55,
          chatty: 60,
          affectionate: 55,
          caring: 85,
          serious: 35
        },
        adaptiveMirroring: true,
        adaptiveStats: {
          sampleCount: 0,
          avgMsgLength: 28,
          casualScore: 50,
          preferredHourBucket: 'evening'
        }
      },
      graphics: {
        profile: 'balanced',
        dpr: 1.5,
        shadows: false,
        bloom: true,
        targetFps: 60,
        thermalGuard: true,
        autoDetected: false,
        hardwareSummary: 'Pending auto-detect'
      },
      bgm: {
        enabled: false,
        track: 'warm_lofi',
        volume: 32,
        autoDucking: true,
        duckRatio: 0.18
      },
      naming: {
        characterName: 'นิร่า',
        selfPronoun: 'นิร่า',
        userPronoun: 'คุณ',
        closeness: 65
      },
      companion: {
        comfortFirstEnabled: true,
        comfortActiveNow: false,
        cozyPresenceEnabled: false,
        cozyGentleCheckIn: true,
        cozyIntervalMin: 45,
        sleepTimerMin: 0,
        nightWindDownActive: false
      },
      memories: [],
      session: {
        lastActiveAt: 0,
        lastWelcomeAt: 0
      }
    };
  }

  // --- 3-Layer Local-First Persistence (NiraVault + localStorage + IndexedDB + memStore) ---
  const StudioVault = (() => {
    const mem = new Map();
    let idbPromise = null;

    function openIDB() {
      if (idbPromise) return idbPromise;
      idbPromise = new Promise((resolve) => {
        try {
          if (!('indexedDB' in global)) return resolve(null);
          const req = global.indexedDB.open(IDB_NAME, 1);
          req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(IDB_STORE)) {
              db.createObjectStore(IDB_STORE);
            }
          };
          req.onsuccess = (e) => resolve(e.target.result);
          req.onerror = () => resolve(null);
        } catch (_) {
          resolve(null);
        }
      });
      return idbPromise;
    }

    function readSync() {
      if (mem.has(VAULT_KEY)) return mem.get(VAULT_KEY);
      try {
        if (global.NiraVault && typeof global.NiraVault.get === 'function') {
          const v = global.NiraVault.get(VAULT_KEY, '');
          if (v) {
            const parsed = JSON.parse(v);
            mem.set(VAULT_KEY, parsed);
            return parsed;
          }
        }
      } catch (_) {}
      try {
        const raw = global.localStorage && global.localStorage.getItem(VAULT_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          mem.set(VAULT_KEY, parsed);
          return parsed;
        }
      } catch (_) {}
      return null;
    }

    function readAsyncIDB() {
      return openIDB().then((db) => new Promise((resolve) => {
        if (!db) return resolve(null);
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
      }));
    }

    function writeAll(obj) {
      const jsonStr = JSON.stringify(obj);
      mem.set(VAULT_KEY, obj);
      try {
        if (global.NiraVault && typeof global.NiraVault.set === 'function') {
          global.NiraVault.set(VAULT_KEY, jsonStr);
        }
      } catch (_) {}
      try {
        if (global.localStorage) global.localStorage.setItem(VAULT_KEY, jsonStr);
      } catch (_) {}
      openIDB().then((db) => {
        if (!db) return;
        try {
          db.transaction(IDB_STORE, 'readwrite').objectStore(IDB_STORE).put(jsonStr, VAULT_KEY);
        } catch (_) {}
      });
    }

    return { readSync, readAsyncIDB, writeAll };
  })();

  // --- Helpers & Sanitization ---
  function clamp(num, min, max, fallback) {
    const n = Number(num);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function sanitizeProfile(raw) {
    const base = createDefaultProfile();
    if (!raw || typeof raw !== 'object') return base;

    if (raw.voice && typeof raw.voice === 'object') {
      base.voice.baseVoice = raw.voice.baseVoice === 'Aoede' ? 'Aoede' : 'Kore';
      base.voice.toneStyle = TONE_STYLES[raw.voice.toneStyle] ? raw.voice.toneStyle : 'soft_warm';
      base.voice.softness = Math.round(clamp(raw.voice.softness, 0, 100, 68));
      base.voice.pitch = Number(clamp(raw.voice.pitch, 0.85, 1.15, 1.04).toFixed(2));
      base.voice.rate = Number(clamp(raw.voice.rate, 0.85, 1.15, 0.98).toFixed(2));
      base.voice.voiceVolume = Math.round(clamp(raw.voice.voiceVolume, 0, 100, 95));
    }

    if (raw.personality && typeof raw.personality === 'object') {
      base.personality.preset = typeof raw.personality.preset === 'string' ? raw.personality.preset : 'warm_companion';
      const t = raw.personality.traits || {};
      ['playful', 'chatty', 'affectionate', 'caring', 'serious'].forEach((k) => {
        base.personality.traits[k] = Math.round(clamp(t[k], 0, 100, base.personality.traits[k]));
      });
      base.personality.adaptiveMirroring = raw.personality.adaptiveMirroring !== false;
      const st = raw.personality.adaptiveStats || {};
      base.personality.adaptiveStats = {
        sampleCount: Math.max(0, Math.round(Number(st.sampleCount) || 0)),
        avgMsgLength: Math.round(clamp(st.avgMsgLength, 4, 300, 28)),
        casualScore: Math.round(clamp(st.casualScore, 0, 100, 50)),
        preferredHourBucket: ['morning', 'afternoon', 'evening', 'night'].includes(st.preferredHourBucket) ? st.preferredHourBucket : 'evening'
      };
    }

    if (raw.graphics && typeof raw.graphics === 'object') {
      base.graphics.profile = ['eco', 'balanced', 'ultra', 'custom'].includes(raw.graphics.profile) ? raw.graphics.profile : 'balanced';
      base.graphics.dpr = Number(clamp(raw.graphics.dpr, 1.0, 2.0, 1.5).toFixed(2));
      base.graphics.shadows = Boolean(raw.graphics.shadows);
      base.graphics.bloom = raw.graphics.bloom !== false;
      base.graphics.targetFps = raw.graphics.targetFps === 30 ? 30 : 60;
      base.graphics.thermalGuard = raw.graphics.thermalGuard !== false;
      base.graphics.autoDetected = Boolean(raw.graphics.autoDetected);
      base.graphics.hardwareSummary = String(raw.graphics.hardwareSummary || 'Auto-detected').slice(0, 120);
    }

    if (raw.bgm && typeof raw.bgm === 'object') {
      base.bgm.enabled = Boolean(raw.bgm.enabled);
      base.bgm.track = BGM_TRACKS.some((t) => t.id === raw.bgm.track) ? raw.bgm.track : 'warm_lofi';
      base.bgm.volume = Math.round(clamp(raw.bgm.volume, 0, 100, 32));
      base.bgm.autoDucking = raw.bgm.autoDucking !== false;
      base.bgm.duckRatio = Number(clamp(raw.bgm.duckRatio, 0.15, 0.20, 0.18).toFixed(2));
    }

    if (raw.naming && typeof raw.naming === 'object') {
      base.naming.characterName = String(raw.naming.characterName || 'นิร่า').trim().slice(0, 32) || 'นิร่า';
      base.naming.selfPronoun = String(raw.naming.selfPronoun || 'นิร่า').trim().slice(0, 24) || 'นิร่า';
      base.naming.userPronoun = String(raw.naming.userPronoun || 'คุณ').trim().slice(0, 32) || 'คุณ';
      base.naming.closeness = Math.round(clamp(raw.naming.closeness, 0, 100, 65));
    }

    if (raw.companion && typeof raw.companion === 'object') {
      base.companion.comfortFirstEnabled = raw.companion.comfortFirstEnabled !== false;
      base.companion.comfortActiveNow = Boolean(raw.companion.comfortActiveNow);
      base.companion.cozyPresenceEnabled = Boolean(raw.companion.cozyPresenceEnabled);
      base.companion.cozyGentleCheckIn = raw.companion.cozyGentleCheckIn !== false;
      base.companion.cozyIntervalMin = raw.companion.cozyIntervalMin === 60 ? 60 : 45;
      base.companion.sleepTimerMin = [0, 15, 30, 60].includes(Number(raw.companion.sleepTimerMin)) ? Number(raw.companion.sleepTimerMin) : 0;
      base.companion.nightWindDownActive = Boolean(raw.companion.nightWindDownActive);
    }

    if (Array.isArray(raw.memories)) {
      base.memories = raw.memories
        .filter((m) => m && typeof m.text === 'string' && m.text.trim())
        .slice(0, MAX_MEMORIES)
        .map((m, idx) => ({
          id: String(m.id || ('mem_' + Date.now() + '_' + idx)),
          text: String(m.text).trim().slice(0, 160),
          updatedAt: Number(m.updatedAt) || Date.now()
        }));
    }

    if (raw.session && typeof raw.session === 'object') {
      base.session.lastActiveAt = Math.max(0, Number(raw.session.lastActiveAt) || 0);
      base.session.lastWelcomeAt = Math.max(0, Number(raw.session.lastWelcomeAt) || 0);
    }

    return base;
  }

  function showStudioToast(msg) {
    if (typeof global.showToast === 'function') {
      global.showToast(msg);
      return;
    }
    const el = document.getElementById('niraToast');
    if (el) {
      el.textContent = String(msg || '');
      el.classList.add('show');
      setTimeout(() => el.classList.remove('show'), 2600);
    }
  }

  // --- Feature 4: Procedural Web Audio Ambient BGM + Auto-Ducking Engine ---
  const AmbientBgmEngine = (() => {
    let ctx = null;
    let masterGain = null;
    let duckGain = null;
    let isPlaying = false;
    let currentTrack = 'warm_lofi';
    let targetVol = 0.32;
    let autoDuck = true;
    let duckRatio = 0.18;
    let voiceActiveCount = 0;
    let activeNodes = [];
    let schedTimer = null;
    let pausedByHidden = false;
    let stepIndex = 0;

    function ensureContext() {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) {
        ctx = new AC();
        masterGain = ctx.createGain();
        duckGain = ctx.createGain();
        masterGain.gain.setValueAtTime(targetVol * 0.25, ctx.currentTime);
        duckGain.gain.setValueAtTime(1.0, ctx.currentTime);
        masterGain.connect(duckGain);
        duckGain.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    function clearNodes() {
      if (schedTimer) {
        clearInterval(schedTimer);
        schedTimer = null;
      }
      activeNodes.forEach((n) => {
        try {
          if (typeof n.stop === 'function') n.stop();
        } catch (_) {}
        try {
          if (typeof n.disconnect === 'function') n.disconnect();
        } catch (_) {}
      });
      activeNodes = [];
    }

    function createNoiseBuffer(audioCtx, type) {
      const len = audioCtx.sampleRate * 3;
      const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        if (type === 'brown') {
          lastOut = (lastOut + 0.02 * white) / 1.02;
          data[i] = lastOut * 2.8;
        } else {
          lastOut = 0.96 * lastOut + 0.04 * white;
          data[i] = lastOut * 1.9 + white * 0.08;
        }
      }
      return buf;
    }

    function playSoftTone(audioCtx, freq, durSec, peakGain, wave, cutoff) {
      if (!audioCtx || !masterGain || !isPlaying) return;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const flt = audioCtx.createBiquadFilter();
      const env = audioCtx.createGain();
      osc.type = wave || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(cutoff || 1200, now);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peakGain, now + 0.08);
      env.gain.exponentialRampToValueAtTime(0.0001, now + durSec);
      osc.connect(flt);
      flt.connect(env);
      env.connect(masterGain);
      osc.start(now);
      osc.stop(now + durSec + 0.05);
    }

    function startTrackInternal(trackId) {
      const audioCtx = ensureContext();
      if (!audioCtx) return false;
      clearNodes();
      currentTrack = trackId || 'warm_lofi';
      isPlaying = true;
      stepIndex = 0;

      if (currentTrack === 'window_rain') {
        const src = audioCtx.createBufferSource();
        src.buffer = createNoiseBuffer(audioCtx, 'pink');
        src.loop = true;
        const bp = audioCtx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(950, audioCtx.currentTime);
        bp.Q.setValueAtTime(0.55, audioCtx.currentTime);
        const lp = audioCtx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(2200, audioCtx.currentTime);
        src.connect(bp);
        bp.connect(lp);
        lp.connect(masterGain);
        src.start();
        activeNodes.push(src, bp, lp);

        // Subtle soft water-drop harmonics
        schedTimer = setInterval(() => {
          if (!isPlaying || document.hidden) return;
          const dropFreq = 520 + Math.random() * 440;
          playSoftTone(audioCtx, dropFreq, 0.25, 0.035, 'sine', 1600);
        }, 1900);
      } else if (currentTrack === 'morning_cafe') {
        const src = audioCtx.createBufferSource();
        src.buffer = createNoiseBuffer(audioCtx, 'brown');
        src.loop = true;
        const lp = audioCtx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(620, audioCtx.currentTime);
        const g = audioCtx.createGain();
        g.gain.setValueAtTime(0.55, audioCtx.currentTime);
        src.connect(lp);
        lp.connect(g);
        g.connect(masterGain);
        src.start();
        activeNodes.push(src, lp, g);

        const cafeNotes = [261.63, 329.63, 392.0, 493.88, 349.23, 440.0];
        schedTimer = setInterval(() => {
          if (!isPlaying || document.hidden) return;
          const f = cafeNotes[stepIndex % cafeNotes.length];
          stepIndex++;
          playSoftTone(audioCtx, f, 2.6, 0.07, 'triangle', 1400);
        }, 2800);
      } else if (currentTrack === 'night_piano') {
        const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 392.0, 329.63, 246.94];
        const playStep = () => {
          if (!isPlaying || document.hidden) return;
          const f = notes[stepIndex % notes.length];
          playSoftTone(audioCtx, f, 3.4, 0.14, 'sine', 1500);
          if (stepIndex % 4 === 0) {
            playSoftTone(audioCtx, f * 0.5, 4.2, 0.09, 'triangle', 700);
          }
          stepIndex++;
        };
        playStep();
        schedTimer = setInterval(playStep, 2400);
      } else {
        // Default: warm_lofi (Warm Lo-Fi Pad + Soft Vinyl Bed)
        const src = audioCtx.createBufferSource();
        src.buffer = createNoiseBuffer(audioCtx, 'brown');
        src.loop = true;
        const lp = audioCtx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(420, audioCtx.currentTime);
        const ng = audioCtx.createGain();
        ng.gain.setValueAtTime(0.22, audioCtx.currentTime);
        src.connect(lp);
        lp.connect(ng);
        ng.connect(masterGain);
        src.start();
        activeNodes.push(src, lp, ng);

        const chords = [
          [220.0, 261.63, 329.63, 392.0],
          [174.61, 220.0, 261.63, 329.63],
          [196.0, 246.94, 293.66, 349.23],
          [164.81, 196.0, 246.94, 293.66]
        ];
        const playChord = () => {
          if (!isPlaying || document.hidden) return;
          const chord = chords[stepIndex % chords.length];
          chord.forEach((freq) => playSoftTone(audioCtx, freq, 4.4, 0.065, 'triangle', 1050));
          stepIndex++;
        };
        playChord();
        schedTimer = setInterval(playChord, 4200);
      }

      applyMasterGain(targetVol, 0.35);
      return true;
    }

    function applyMasterGain(vol01, rampSec) {
      targetVol = clamp(vol01, 0, 1, 0.32);
      if (!ctx || !masterGain) return;
      const now = ctx.currentTime;
      const scaled = targetVol * 0.28;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(masterGain.gain.value, now);
      masterGain.gain.linearRampToValueAtTime(scaled, now + (rampSec || 0.15));
    }

    function stop() {
      isPlaying = false;
      pausedByHidden = false;
      clearNodes();
    }

    function fadeOutAndStop(durationSec) {
      if (!isPlaying || !ctx || !masterGain) {
        stop();
        return;
      }
      const dur = Math.max(0.5, Number(durationSec) || 2.0);
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(masterGain.gain.value, now);
      masterGain.gain.linearRampToValueAtTime(0.0001, now + dur);
      setTimeout(() => {
        if (isPlaying) stop();
      }, Math.round(dur * 1000) + 120);
    }

    function setDuckingConfig(enabled, ratio) {
      autoDuck = Boolean(enabled);
      duckRatio = clamp(ratio, 0.15, 0.20, 0.18);
      if (!autoDuck && ctx && duckGain) {
        const now = ctx.currentTime;
        duckGain.gain.cancelScheduledValues(now);
        duckGain.gain.setValueAtTime(duckGain.gain.value, now);
        duckGain.gain.linearRampToValueAtTime(1.0, now + 0.25);
      }
    }

    function setVoiceActive(active) {
      voiceActiveCount = active ? voiceActiveCount + 1 : Math.max(0, voiceActiveCount - 1);
      if (!autoDuck || !ctx || !duckGain) return;
      const now = ctx.currentTime;
      duckGain.gain.cancelScheduledValues(now);
      duckGain.gain.setValueAtTime(duckGain.gain.value, now);
      if (voiceActiveCount > 0) {
        // Auto-Duck to 15-20% within 250ms
        duckGain.gain.linearRampToValueAtTime(duckRatio, now + 0.25);
      } else {
        // Gentle restore over 600ms
        duckGain.gain.linearRampToValueAtTime(1.0, now + 0.60);
      }
    }

    function playWarmPreviewChime(softness) {
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      const cutoff = 1800 + (100 - clamp(softness, 0, 100, 68)) * 32;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const lp = audioCtx.createBiquadFilter();
      const env = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.18);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(cutoff, now);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.08, now + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      osc.connect(lp);
      lp.connect(env);
      env.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.5);
    }

    document.addEventListener('visibilitychange', () => {
      if (!ctx) return;
      if (document.hidden) {
        if (isPlaying && ctx.state === 'running') {
          pausedByHidden = true;
          ctx.suspend().catch(() => {});
        }
      } else if (pausedByHidden && isPlaying) {
        pausedByHidden = false;
        ctx.resume().catch(() => {});
      }
    });

    return {
      start: startTrackInternal,
      stop,
      fadeOutAndStop,
      setVolume: (pct) => applyMasterGain(clamp(pct, 0, 100, 32) / 100, 0.15),
      setDuckingConfig,
      setVoiceActive,
      playWarmPreviewChime,
      isPlaying: () => isPlaying
    };
  })();

  // --- Feature 3: First-Run Auto Graphic Spec (< 0.5s) & Thermal/FPS Guard ---
  const GraphicSpecEngine = (() => {
    let fpsRaf = null;
    let lowFpsStreak = 0;
    let lastSampleTime = 0;
    let frameCounter = 0;
    let thermalCallback = null;

    function probeWebGLRenderer() {
      try {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
        if (!gl) return { supported: false, renderer: 'No WebGL' };
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const name = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || 'WebGL GPU') : 'WebGL GPU';
        return { supported: true, renderer: name.slice(0, 64) };
      } catch (_) {
        return { supported: false, renderer: 'WebGL Error' };
      }
    }

    function runMiniFrameBenchmark() {
      // Fast 6-frame benchmark (< 120ms on 60Hz, guaranteed < 300ms timeout)
      return new Promise((resolve) => {
        const start = performance.now();
        let frames = 0;
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          const elapsed = Math.max(16, performance.now() - start);
          resolve(frames > 0 ? elapsed / frames : 33.3);
        };
        const guard = setTimeout(finish, 260);
        const step = () => {
          if (done) return;
          frames++;
          if (frames >= 6) {
            clearTimeout(guard);
            finish();
          } else {
            requestAnimationFrame(step);
          }
        };
        requestAnimationFrame(step);
      });
    }

    async function detectSpec() {
      const t0 = performance.now();
      const cores = Number(navigator.hardwareConcurrency) || 4;
      const ramGb = Number(navigator.deviceMemory) || 4;
      const gpu = probeWebGLRenderer();
      const avgFrameMs = await runMiniFrameBenchmark();
      const elapsedMs = Math.round(performance.now() - t0);

      const lowGpuRe = /(mali-4|mali-t|mali-g5|adreno\s*\(tm\)\s*[345]\d\d|powervr\s*ge8|swiftshader|llvmpipe)/i;
      const highGpuRe = /(adreno\s*\(tm\)\s*[78]\d\d|immortalis|mali-g7[1289]|apple\s*gpu|rtx|radeon|iris\s*xe)/i;

      let tier = 'balanced';
      if (!gpu.supported || ramGb <= 4 && (cores <= 4 || lowGpuRe.test(gpu.renderer)) || avgFrameMs > 30) {
        tier = 'eco';
      } else if (ramGb >= 8 && cores >= 8 && (highGpuRe.test(gpu.renderer) || avgFrameMs <= 18.5)) {
        tier = 'ultra';
      } else if (ramGb <= 3) {
        tier = 'eco';
      }

      const preset = GRAPHIC_PRESETS[tier];
      return {
        profile: tier,
        dpr: preset.dpr,
        shadows: preset.shadows,
        bloom: preset.bloom,
        targetFps: preset.targetFps,
        autoDetected: true,
        hardwareSummary: tier.toUpperCase() + ' | ' + cores + 'C / ' + ramGb + 'GB | ' + gpu.renderer + ' (' + elapsedMs + 'ms)'
      };
    }

    function startThermalMonitor(onThermalStepDown) {
      thermalCallback = onThermalStepDown;
      stopThermalMonitor();
      lastSampleTime = performance.now();
      frameCounter = 0;
      lowFpsStreak = 0;

      const loop = (now) => {
        if (document.hidden) {
          fpsRaf = null;
          return;
        }
        frameCounter++;
        const dt = now - lastSampleTime;
        if (dt >= 2000) {
          const fps = (frameCounter * 1000) / dt;
          frameCounter = 0;
          lastSampleTime = now;
          const is3dRunning = global.Stage3DController && typeof global.Stage3DController.isActive === 'function' && global.Stage3DController.isActive();
          if (is3dRunning && fps < 24) {
            lowFpsStreak++;
            if (lowFpsStreak >= 3) {
              lowFpsStreak = 0;
              if (typeof thermalCallback === 'function') thermalCallback(Math.round(fps));
            }
          } else {
            lowFpsStreak = 0;
          }
        }
        fpsRaf = requestAnimationFrame(loop);
      };
      fpsRaf = requestAnimationFrame(loop);
    }

    function stopThermalMonitor() {
      if (fpsRaf) {
        cancelAnimationFrame(fpsRaf);
        fpsRaf = null;
      }
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopThermalMonitor();
      else if (thermalCallback) startThermalMonitor(thermalCallback);
    });

    return { detectSpec, startThermalMonitor, stopThermalMonitor };
  })();

  // --- Main Controller ---
  let profile = sanitizeProfile(StudioVault.readSync());
  const listeners = new Set();
  let activeModalTab = 'voice';
  let sleepInterval = null;
  let sleepEndsAt = 0;
  let cozyCheckInTimer = null;
  let initialized = false;

  function saveAndEmit(reason) {
    profile.session.lastActiveAt = Date.now();
    StudioVault.writeAll(profile);
    listeners.forEach((fn) => {
      try { fn(deepClone(profile), reason); } catch (_) {}
    });
    try {
      global.dispatchEvent(new CustomEvent('nira:character-studio-updated', {
        detail: { profile: deepClone(profile), reason: reason || 'update' }
      }));
    } catch (_) {}
  }

  function applyGraphicsSpec(customSpec) {
    if (customSpec && typeof customSpec === 'object') {
      Object.assign(profile.graphics, customSpec);
    }
    const g = profile.graphics;
    try {
      if (global.NiraVault && typeof global.NiraVault.set === 'function') {
        global.NiraVault.set('nira_3d_bloom_enabled', g.bloom ? '1' : '0');
      }
    } catch (_) {}
    try {
      if (global.Stage3DController && typeof global.Stage3DController.applyGraphicSpec === 'function') {
        global.Stage3DController.applyGraphicSpec(deepClone(g));
      }
    } catch (_) {}
    try {
      global.dispatchEvent(new CustomEvent('nira:graphics-spec-applied', { detail: deepClone(g) }));
    } catch (_) {}

    if (g.thermalGuard) {
      GraphicSpecEngine.startThermalMonitor(handleThermalStepDown);
    } else {
      GraphicSpecEngine.stopThermalMonitor();
    }
  }

  function handleThermalStepDown(measuredFps) {
    if (!profile.graphics.thermalGuard) return;
    const curDpr = profile.graphics.dpr;
    const lowerSteps = DPR_STEPS.filter((d) => d < curDpr - 0.01);
    if (lowerSteps.length === 0 && !profile.graphics.bloom) return;

    if (lowerSteps.length > 0) {
      profile.graphics.dpr = lowerSteps[lowerSteps.length - 1];
    }
    if (profile.graphics.bloom && profile.graphics.dpr <= 1.25) {
      profile.graphics.bloom = false;
    }
    profile.graphics.profile = 'custom';
    applyGraphicsSpec();
    saveAndEmit('thermal-guard');
    showStudioToast('Thermal Guard: ลด DPR เหลือ ' + profile.graphics.dpr + 'x (FPS ' + measuredFps + ') เพื่อความลื่นไหลค่ะ');
    renderModalContentIfOpen();
  }

  async function detectAutoGraphicSpec(forceRedetect) {
    if (profile.graphics.autoDetected && !forceRedetect) {
      applyGraphicsSpec();
      return deepClone(profile.graphics);
    }
    const detected = await GraphicSpecEngine.detectSpec();
    profile.graphics = Object.assign({}, profile.graphics, detected);
    applyGraphicsSpec();
    saveAndEmit('auto-graphic-spec');
    if (forceRedetect) {
      showStudioToast('ตรวจสเปกอัตโนมัติ: ' + profile.graphics.profile.toUpperCase() + ' (DPR ' + profile.graphics.dpr + 'x)');
    }
    renderModalContentIfOpen();
    return deepClone(profile.graphics);
  }

  // --- Feature 6: Comfort-First Glow & Detection ---
  function applyComfortVisualState(active) {
    profile.companion.comfortActiveNow = Boolean(active);
    document.body.classList.toggle('cs-comfort-glow', profile.companion.comfortActiveNow);
    if (profile.companion.comfortActiveNow && profile.bgm.enabled && profile.bgm.track !== 'night_piano') {
      profile.bgm.track = 'night_piano';
      AmbientBgmEngine.start('night_piano');
    }
  }

  // --- Feature 7: Cozy Presence ---
  function applyCozyPresenceState() {
    if (cozyCheckInTimer) {
      clearInterval(cozyCheckInTimer);
      cozyCheckInTimer = null;
    }
    const on = Boolean(profile.companion.cozyPresenceEnabled);
    document.body.classList.toggle('cs-cozy-mode', on);

    let badge = document.getElementById(COZY_BADGE_ID);
    if (on) {
      if (!badge) {
        badge = document.createElement('div');
        badge.id = COZY_BADGE_ID;
        badge.className = 'cs-cozy-badge';
        document.body.appendChild(badge);
      }
      badge.innerHTML = '<span class="cs-cozy-dot"></span><span>Cozy Presence • อยู่เป็นเพื่อนเงียบๆ</span>';
      badge.style.display = 'inline-flex';

      if (profile.companion.cozyGentleCheckIn) {
        const ms = (profile.companion.cozyIntervalMin === 60 ? 60 : 45) * 60 * 1000;
        cozyCheckInTimer = setInterval(() => {
          if (document.hidden) return;
          const liveOn = global.LiveVoiceEngine && typeof global.LiveVoiceEngine.isActive === 'function' && global.LiveVoiceEngine.isActive();
          if (liveOn) return;
          const me = profile.naming.selfPronoun;
          const you = profile.naming.userPronoun;
          showStudioToast(me + 'อยู่เป็นเพื่อนตรงนี้นะคะ ' + you + ' อย่าลืมพักสายตาสักครู่นะคะ');
        }, ms);
      }
    } else if (badge) {
      badge.style.display = 'none';
    }
  }

  // --- Feature 8: Night Wind-Down & Sleep Timer ---
  function ensureSleepDimmer() {
    let dim = document.getElementById(DIMMER_ID);
    if (!dim) {
      dim = document.createElement('div');
      dim.id = DIMMER_ID;
      dim.className = 'cs-sleep-dimmer';
      document.body.appendChild(dim);
    }
    return dim;
  }

  function stopSleepTimer() {
    if (sleepInterval) {
      clearInterval(sleepInterval);
      sleepInterval = null;
    }
    sleepEndsAt = 0;
    profile.companion.sleepTimerMin = 0;
    profile.companion.nightWindDownActive = false;
    const dim = document.getElementById(DIMMER_ID);
    if (dim) dim.style.opacity = '0';
    saveAndEmit('sleep-timer-stop');
    renderModalContentIfOpen();
  }

  function startSleepTimer(minutes) {
    const mins = [0, 15, 30, 60].includes(Number(minutes)) ? Number(minutes) : 0;
    if (sleepInterval) {
      clearInterval(sleepInterval);
      sleepInterval = null;
    }
    profile.companion.sleepTimerMin = mins;
    const dim = ensureSleepDimmer();

    if (mins === 0) {
      sleepEndsAt = 0;
      profile.companion.nightWindDownActive = false;
      dim.style.opacity = '0';
      saveAndEmit('sleep-timer-off');
      renderModalContentIfOpen();
      return { active: false, remainingSec: 0 };
    }

    sleepEndsAt = Date.now() + mins * 60 * 1000;
    profile.companion.nightWindDownActive = true;
    profile.voice.toneStyle = 'late_night_whisper';
    dim.style.opacity = '0.22';
    saveAndEmit('sleep-timer-start');
    showStudioToast('ตั้งเวลาส่งเข้านอน ' + mins + ' นาที (โทนกระซิบยามดึก) แล้วค่ะ');

    let fadeTriggered = false;
    sleepInterval = setInterval(() => {
      const remMs = sleepEndsAt - Date.now();
      const totalMs = mins * 60 * 1000;
      const ratio = clamp(1 - remMs / totalMs, 0, 1, 0);
      dim.style.opacity = (0.18 + ratio * 0.44).toFixed(2);

      const timerLabel = document.getElementById('csSleepCountdown');
      if (timerLabel) {
        const sec = Math.max(0, Math.ceil(remMs / 1000));
        const mm = String(Math.floor(sec / 60)).padStart(2, '0');
        const ss = String(sec % 60).padStart(2, '0');
        timerLabel.textContent = 'เหลือเวลา ' + mm + ':' + ss;
      }

      if (remMs <= 30000 && !fadeTriggered) {
        fadeTriggered = true;
        AmbientBgmEngine.fadeOutAndStop(Math.max(2, remMs / 1000));
      }
      if (remMs <= 0) {
        clearInterval(sleepInterval);
        sleepInterval = null;
        sleepEndsAt = 0;
        profile.bgm.enabled = false;
        profile.companion.sleepTimerMin = 0;
        profile.companion.nightWindDownActive = false;
        AmbientBgmEngine.stop();
        dim.style.opacity = '0.55';
        saveAndEmit('sleep-timer-complete');
        showStudioToast('ฝันดีนะคะ ปิดเสียงเพลงคลอให้เรียบร้อยแล้วค่ะ');
        renderModalContentIfOpen();
      }
    }, 1000);

    renderModalContentIfOpen();
    return { active: true, remainingSec: mins * 60 };
  }

  function triggerNightWindDown() {
    profile.voice.toneStyle = 'late_night_whisper';
    profile.companion.nightWindDownActive = true;
    profile.companion.comfortActiveNow = true;
    profile.bgm.track = 'night_piano';
    profile.bgm.enabled = true;
    AmbientBgmEngine.setVolume(Math.min(profile.bgm.volume, 28));
    AmbientBgmEngine.start('night_piano');
    applyComfortVisualState(true);
    if (!profile.companion.sleepTimerMin) {
      startSleepTimer(30);
    } else {
      saveAndEmit('night-wind-down');
    }
    const me = profile.naming.selfPronoun;
    const you = profile.naming.userPronoun;
    const msg = 'คืนนี้พักผ่อนให้สบายนะคะ ' + you + ' วางเรื่องหนักใจไว้ตรงนี้ก่อนแล้วค่อยๆ หายใจเข้าลึกๆ ' + me + 'อยู่คุยเป็นเพื่อนจนกว่าจะง่วงเลยค่ะ';
    if (typeof global.addLog === 'function') {
      global.addLog('[NIGHT] ' + escHtml(msg), 'nira');
    }
    speakWithStudioParams(msg);
  }

  // --- Feature 1: Voice Parameters & Live Preview ---
  function getVoiceParams() {
    const tone = TONE_STYLES[profile.voice.toneStyle] || TONE_STYLES.soft_warm;
    const softShift = ((profile.voice.softness - 50) / 50) * -0.04;
    const pitch = Number(clamp(profile.voice.pitch + tone.pitchDelta + softShift, 0.80, 1.20, 1.02).toFixed(2));
    const rate = Number(clamp(profile.voice.rate + tone.rateDelta, 0.78, 1.20, 0.96).toFixed(2));
    return {
      baseVoice: profile.voice.baseVoice,
      toneStyle: tone.id,
      softness: profile.voice.softness,
      pitch,
      rate,
      lpFreq: tone.lpFreq,
      voiceVolume: clamp(profile.voice.voiceVolume / 100, 0.05, 1.0, 0.95)
    };
  }

  function notifyVoiceActivity(isActive) {
    AmbientBgmEngine.setVoiceActive(Boolean(isActive));
  }

  function speakWithStudioParams(text) {
    const vp = getVoiceParams();
    notifyVoiceActivity(true);
    AmbientBgmEngine.playWarmPreviewChime(vp.softness);

    const releaseDuck = () => notifyVoiceActivity(false);
    try {
      if ('speechSynthesis' in global && typeof SpeechSynthesisUtterance !== 'undefined') {
        global.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(String(text || ''));
        const voices = global.speechSynthesis.getVoices ? global.speechSynthesis.getVoices() : [];
        const thVoices = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('th'));
        const pick = thVoices.find((v) => /(female|premwadee|kanya|google ไทย)/i.test(v.name)) || thVoices[0];
        if (pick) u.voice = pick;
        u.lang = 'th-TH';
        u.pitch = vp.pitch;
        u.rate = vp.rate;
        u.volume = vp.voiceVolume;
        const safetyTimer = setTimeout(releaseDuck, Math.max(2500, String(text).length * 130));
        u.onend = () => { clearTimeout(safetyTimer); releaseDuck(); };
        u.onerror = () => { clearTimeout(safetyTimer); releaseDuck(); };
        global.speechSynthesis.speak(u);
        return true;
      }
    } catch (_) {}
    setTimeout(releaseDuck, 1800);
    return false;
  }

  function previewVoice() {
    const me = profile.naming.selfPronoun;
    const you = profile.naming.userPronoun;
    const tone = TONE_STYLES[profile.voice.toneStyle] || TONE_STYLES.soft_warm;
    let sample = 'สวัสดีค่ะ ' + you + ' ' + me + 'พร้อมอยู่เป็นเพื่อนคุยแล้วนะคะ วันนี้เป็นยังไงบ้างคะ';
    if (tone.id === 'late_night_whisper') {
      sample = 'ดึกแล้วนะคะ ' + you + ' พักผ่อนให้สบายใจนะ ' + me + 'จะอยู่เป็นเพื่อนเบาๆ ตรงนี้ค่ะ';
    } else if (tone.id === 'bright') {
      sample = 'เย้ สวัสดีค่ะ ' + you + ' วันนี้' + me + 'พร้อมลุยและคุยเป็นเพื่อนเต็มที่เลยค่ะ';
    } else if (tone.id === 'calm') {
      sample = 'สวัสดีค่ะ ' + you + ' บรรยากาศวันนี้เงียบสงบดีนะคะ มีเรื่องอะไรให้' + me + 'ช่วยดูแลไหมคะ';
    }
    showStudioToast('กำลังเล่นตัวอย่างเสียง (' + profile.voice.baseVoice + ' • ' + tone.label + ')');
    return speakWithStudioParams(sample);
  }

  // --- Feature 2 & 6: Adaptive Mirroring + Comfort-First Input Observer ---
  function recordUserMessage(text) {
    const raw = String(text || '').trim();
    if (!raw) return { comfortTriggered: false };

    let comfortTriggered = false;
    if (profile.companion.comfortFirstEnabled && COMFORT_KEYWORDS_RE.test(raw)) {
      comfortTriggered = true;
      applyComfortVisualState(true);
    } else if (profile.companion.comfortActiveNow && /(ดีขึ้นแล้ว|โอเคแล้ว|หายเหนื่อย|ขอบคุณนะ|สบายใจขึ้น)/i.test(raw)) {
      applyComfortVisualState(false);
    }

    if (profile.personality.adaptiveMirroring) {
      const st = profile.personality.adaptiveStats;
      const n = st.sampleCount + 1;
      st.avgMsgLength = Math.round((st.avgMsgLength * Math.min(st.sampleCount, 20) + raw.length) / (Math.min(st.sampleCount, 20) + 1));
      st.sampleCount = n;
      const isCasual = /(จ้า|นะ|อะ|อ่ะ|ฮ่า|555|อิอิ|เหงา|เหนื่อย|คุยกัน)/i.test(raw);
      const isFormal = /(กรุณา|สรุป|รายงาน|นัดหมาย|บันทึก|วิเคราะห์)/i.test(raw);
      if (isCasual) st.casualScore = Math.min(100, st.casualScore + 3);
      else if (isFormal) st.casualScore = Math.max(0, st.casualScore - 2);
      const h = new Date().getHours();
      st.preferredHourBucket = h < 12 ? 'morning' : (h < 17 ? 'afternoon' : (h < 22 ? 'evening' : 'night'));
    }

    saveAndEmit('user-message-observed');
    return { comfortTriggered };
  }

  // --- Feature 9: Editable Bond Memory CRUD (Max 30, Local-First Zero-PII) ---
  function addMemory(text) {
    const clean = String(text || '').trim().slice(0, 160);
    if (!clean) return { ok: false, error: 'empty' };
    if (profile.memories.length >= MAX_MEMORIES) {
      showStudioToast('ความทรงจำเต็ม ' + MAX_MEMORIES + ' ข้อแล้วค่ะ กรุณาลบรายการเก่าก่อนเพิ่มใหม่');
      return { ok: false, error: 'max_reached' };
    }
    const item = { id: 'mem_' + Date.now() + '_' + Math.floor(Math.random() * 1000), text: clean, updatedAt: Date.now() };
    profile.memories.unshift(item);
    saveAndEmit('memory-added');
    renderModalContentIfOpen();
    return { ok: true, item };
  }

  function editMemory(id, newText) {
    const clean = String(newText || '').trim().slice(0, 160);
    if (!clean) return { ok: false, error: 'empty' };
    const idx = profile.memories.findIndex((m) => m.id === id);
    if (idx === -1) return { ok: false, error: 'not_found' };
    profile.memories[idx].text = clean;
    profile.memories[idx].updatedAt = Date.now();
    saveAndEmit('memory-edited');
    renderModalContentIfOpen();
    return { ok: true, item: profile.memories[idx] };
  }

  function deleteMemory(id) {
    const before = profile.memories.length;
    profile.memories = profile.memories.filter((m) => m.id !== id);
    if (profile.memories.length === before) return { ok: false, error: 'not_found' };
    saveAndEmit('memory-deleted');
    renderModalContentIfOpen();
    return { ok: true };
  }

  // --- Feature 10: Warm Welcome-Back ---
  function checkWelcomeBack() {
    const now = Date.now();
    const prev = profile.session.lastActiveAt || 0;
    const lastWelc = profile.session.lastWelcomeAt || 0;
    profile.session.lastActiveAt = now;

    if (!prev || (now - lastWelc) < 2 * 3600 * 1000) {
      StudioVault.writeAll(profile);
      return null;
    }

    const diffHours = (now - prev) / 3600000;
    const prevDate = new Date(prev);
    const nowDate = new Date(now);
    const isNewDay = prevDate.toDateString() !== nowDate.toDateString();
    const hour = nowDate.getHours();
    const isEveningReturn = hour >= 18 && diffHours >= 2.5;

    if (diffHours < 4 && !isNewDay && !isEveningReturn) {
      StudioVault.writeAll(profile);
      return null;
    }

    const me = profile.naming.selfPronoun;
    const you = profile.naming.userPronoun;
    let greeting = '';
    if (isNewDay) {
      greeting = (hour < 12 ? 'อรุณสวัสดิ์วันใหม่ค่ะ ' : 'สวัสดีวันใหม่ค่ะ ') + you + ' ดีใจที่ได้เจอกันอีกวันนะคะ ' + me + 'พร้อมดูแลแล้วค่ะ';
    } else if (isEveningReturn) {
      greeting = 'ยินดีต้อนรับกลับตอนค่ำค่ะ ' + you + ' วันนี้เหนื่อยไหมคะ พักดื่มน้ำแล้วมาคุยผ่อนคลายกับ' + me + 'ได้เลยนะคะ';
    } else {
      greeting = 'คิดถึงจังเลยค่ะ ' + you + ' หายไปตั้ง ' + Math.round(diffHours) + ' ชั่วโมง ' + me + 'รออยู่ตรงนี้นะคะ';
    }

    profile.session.lastWelcomeAt = now;
    StudioVault.writeAll(profile);
    showWelcomeBanner(greeting);
    return greeting;
  }

  function showWelcomeBanner(message) {
    let el = document.getElementById(WELCOME_ID);
    if (!el) {
      el = document.createElement('div');
      el.id = WELCOME_ID;
      el.className = 'cs-welcome-banner';
      document.body.appendChild(el);
    }
    el.innerHTML =
      '<div class="cs-welcome-text">' + escHtml(message) + '</div>' +
      '<button type="button" class="cs-btn-icon" aria-label="ปิด" id="csWelcomeClose">✕</button>';
    el.classList.add('cs-show');
    const closeBtn = document.getElementById('csWelcomeClose');
    if (closeBtn) closeBtn.onclick = () => el.classList.remove('cs-show');
    setTimeout(() => { if (el) el.classList.remove('cs-show'); }, 8500);
  }

  // --- Prompt Builder (Injected into Chat & Full-Duplex LIVE Voice) ---
  function buildCompanionPromptBlock() {
    const tone = TONE_STYLES[profile.voice.toneStyle] || TONE_STYLES.soft_warm;
    const tr = profile.personality.traits;
    const nm = profile.naming;
    const closenessLabel = nm.closeness >= 70 ? 'กันเองอบอุ่นใกล้ชิด' : (nm.closeness >= 35 ? 'สุภาพเป็นกันเอง' : 'สุภาพนุ่มนวลทางการ');

    const lines = [
      '[CHARACTER STUDIO PERSONALIZATION V3.3.7 — STRICT COMPANION LAYER ONLY]',
      '- ชื่อตัวละคร: ' + nm.characterName + ' | สรรพนามแทนตัวเอง: "' + nm.selfPronoun + '" | เรียกผู้ใช้ว่า: "' + nm.userPronoun + '" | ลงท้ายด้วยคำว่า "ค่ะ" อย่างนุ่มนวลเสมอ (ห้ามใช้ ครับ/ผม)',
      '- ระดับความสนิท: ' + closenessLabel + ' (' + nm.closeness + '%) | โทนน้ำเสียง: ' + tone.promptHint,
      '- เมทริกซ์อุปนิสัย: ขี้เล่น ' + tr.playful + '%, คุยเก่ง ' + tr.chatty + '%, ชอบอ้อน ' + tr.affectionate + '%, ห่วงใยเอาใจเก่ง ' + tr.caring + '%, จริงจัง ' + tr.serious + '%'
    ];

    if (profile.personality.adaptiveMirroring && profile.personality.adaptiveStats.sampleCount > 0) {
      const ad = profile.personality.adaptiveStats;
      const lenHint = ad.avgMsgLength <= 22 ? 'ผู้ใช้ชอบคุยสั้นกระชับ ตอบกระชับ 1-2 ประโยค' : 'ผู้ใช้ชอบคุยเล่าเรื่อง ตอบละเอียดอบอุ่น 2-3 ประโยค';
      lines.push('- Adaptive Mirroring: ' + lenHint + ' (ความกันเองสะสม ' + ad.casualScore + '%)');
    }

    if (profile.companion.comfortFirstEnabled || profile.companion.comfortActiveNow) {
      lines.push('- โหมด Comfort-First' + (profile.companion.comfortActiveNow ? ' (กำลังทำงาน)' : '') + ': หากผู้ใช้ดูเหนื่อย เครียด หรือเหงา ให้เน้นรับฟัง ปลอบโยน ชวนหายใจลึกๆ และอยู่เป็นเพื่อนก่อนเสนอวิธีแก้ปัญหา');
    }

    if (profile.companion.nightWindDownActive) {
      lines.push('- โหมดส่งเข้านอน (Night Wind-Down): พูดช้าลง อบอุ่น ผ่อนคลาย ช่วยให้ผู้ใช้คลายกังวลก่อนนอน');
    }

    if (profile.memories.length > 0) {
      const memStr = profile.memories.slice(0, 12).map((m) => '• ' + m.text).join(' ');
      lines.push('- สมุดความทรงจำร่วมกัน (Local Vault): ' + memStr);
    }

    lines.push('- กฎนิรภัยเด็ดขาด (Strict Privilege Wall): โหมดนี้เป็นเพื่อนคู่คิดเท่านั้น ห้ามเข้าถึงคำสั่งเทรด พอร์ต หรือสั่งคำสั่งวิกฤต 2FA (/kill, /unlock, /reset_sec) โดยเด็ดขาด');
    return lines.join('\n');
  }

  // --- Scoped CSS (.cs-*) Injection (Zero Conflict with Home Shell & .pb-*) ---
  function injectScopedStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      'body.cs-comfort-glow .ambient-aura-edge{box-shadow:inset 0 0 0 2px rgba(251,146,60,0.48),inset 0 0 46px rgba(251,146,60,0.22)!important;}',
      'body.cs-comfort-glow .stage-ambient-glow{background:radial-gradient(circle,rgba(251,146,60,0.26) 0%,rgba(245,158,11,0.10) 48%,transparent 72%)!important;}',
      '.cs-sleep-dimmer{position:fixed;inset:0;background:#02050b;opacity:0;pointer-events:none;z-index:22;transition:opacity 1.2s ease;}',
      '.cs-cozy-badge{position:fixed;top:calc(66px + env(safe-area-inset-top,0px));left:14px;z-index:26;display:none;align-items:center;gap:6px;padding:5px 11px;border-radius:999px;background:rgba(14,28,48,0.78);backdrop-filter:blur(12px);border:1px solid rgba(125,211,252,0.34);color:#bae6fd;font-size:10.5px;font-weight:600;box-shadow:0 4px 16px rgba(0,0,0,0.38);}',
      '.cs-cozy-dot{width:7px;height:7px;border-radius:50%;background:#38bdf8;box-shadow:0 0 8px #38bdf8;animation:csPulse 2.4s ease-in-out infinite;}',
      '@keyframes csPulse{0%,100%{opacity:0.45;transform:scale(0.9);}50%{opacity:1;transform:scale(1.2);}}',
      '.cs-welcome-banner{position:fixed;top:calc(66px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%) translateY(-14px);z-index:78;width:min(92vw,390px);padding:10px 14px;border-radius:16px;background:rgba(11,24,44,0.94);backdrop-filter:blur(16px);border:1px solid rgba(125,211,252,0.45);box-shadow:0 12px 32px rgba(0,0,0,0.55);color:#eef6ff;display:flex;align-items:center;justify-content:space-between;gap:10px;opacity:0;pointer-events:none;transition:all 0.28s ease;}',
      '.cs-welcome-banner.cs-show{opacity:1;pointer-events:auto;transform:translateX(-50%) translateY(0);}',
      '.cs-welcome-text{font-size:11.6px;line-height:1.45;color:#e0f2fe;}',
      '.cs-backdrop{position:fixed;inset:0;z-index:76;background:rgba(2,6,14,0.84);backdrop-filter:blur(7px);display:none;align-items:center;justify-content:center;padding:12px;}',
      '.cs-backdrop.cs-open{display:flex;}',
      '.cs-modal{width:100%;max-width:440px;max-height:90dvh;display:flex;flex-direction:column;background:linear-gradient(180deg,#0c192e 0%,#07101f 100%);border:1px solid rgba(125,211,252,0.34);border-radius:22px;box-shadow:0 20px 54px rgba(0,0,0,0.72);overflow:hidden;color:#eef6ff;font-family:inherit;user-select:text;}',
      '.cs-head{display:flex;align-items:center;justify-content:space-between;padding:14px 16px 10px;border-bottom:1px solid rgba(125,211,252,0.18);flex-shrink:0;}',
      '.cs-title-wrap{display:flex;align-items:center;gap:8px;}',
      '.cs-title{font-size:14.5px;font-weight:800;color:#7dd3fc;}',
      '.cs-sub{font-size:10px;color:#8aa4c4;}',
      '.cs-tabs{display:flex;gap:5px;padding:9px 12px;overflow-x:auto;border-bottom:1px solid rgba(125,211,252,0.14);flex-shrink:0;scrollbar-width:none;}',
      '.cs-tabs::-webkit-scrollbar{display:none;}',
      '.cs-tab{padding:6px 11px;border-radius:999px;border:1px solid rgba(125,211,252,0.22);background:rgba(14,28,48,0.7);color:#9bb4d0;font-size:11px;font-weight:600;cursor:pointer;white-space:nowrap;flex-shrink:0;}',
      '.cs-tab.cs-active{background:rgba(56,189,248,0.22);border-color:#38bdf8;color:#fff;}',
      '.cs-body{flex:1;min-height:0;overflow-y:auto;padding:12px 14px 16px;display:flex;flex-direction:column;gap:10px;}',
      '.cs-card{background:rgba(14,28,48,0.62);border:1px solid rgba(125,211,252,0.18);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:9px;}',
      '.cs-card-h{font-size:11.8px;font-weight:700;color:#7dd3fc;display:flex;align-items:center;justify-content:space-between;gap:6px;}',
      '.cs-row{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;color:#e2efff;}',
      '.cs-col{display:flex;flex-direction:column;gap:4px;}',
      '.cs-lbl{font-size:11px;color:#9bb4d0;display:flex;justify-content:space-between;align-items:center;}',
      '.cs-range{width:100%;accent-color:#38bdf8;cursor:pointer;}',
      '.cs-input,.cs-select{width:100%;background:rgba(5,10,20,0.9);border:1px solid rgba(125,211,252,0.26);color:#eef6ff;padding:8px 10px;border-radius:10px;font-size:12px;outline:none;font-family:inherit;}',
      '.cs-input:focus,.cs-select:focus{border-color:#38bdf8;}',
      '.cs-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:7px 12px;border-radius:999px;border:1px solid rgba(56,189,248,0.4);background:rgba(14,34,62,0.9);color:#e0f2fe;font-size:11.2px;font-weight:600;cursor:pointer;white-space:nowrap;}',
      '.cs-btn:active{transform:scale(0.96);}',
      '.cs-btn-primary{background:linear-gradient(135deg,#0284c7,#2563eb);border-color:transparent;color:#fff;}',
      '.cs-btn-warm{background:linear-gradient(135deg,#ea580c,#d97706);border-color:transparent;color:#fff;}',
      '.cs-btn-danger{background:rgba(239,68,68,0.2);border-color:rgba(239,68,68,0.52);color:#fecaca;}',
      '.cs-btn-icon{width:30px;height:30px;border-radius:50%;border:1px solid rgba(125,211,252,0.3);background:rgba(14,28,48,0.8);color:#e0f2fe;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;}',
      '.cs-chips{display:flex;flex-wrap:wrap;gap:6px;}',
      '.cs-chip{padding:5px 10px;border-radius:999px;border:1px solid rgba(125,211,252,0.24);background:rgba(8,18,34,0.84);color:#bae6fd;font-size:10.8px;font-weight:600;cursor:pointer;}',
      '.cs-chip.cs-active{background:rgba(56,189,248,0.22);border-color:#38bdf8;color:#fff;}',
      '.cs-mem-item{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:11px;background:rgba(6,13,25,0.85);border:1px solid rgba(125,211,252,0.16);font-size:11.6px;}',
      '.cs-mem-text{flex:1;min-width:0;word-break:break-word;color:#e0f2fe;}',
      '.cs-hint{font-size:10.4px;color:#8aa4c4;line-height:1.45;}',
      '.cs-badge{font-size:9.8px;font-weight:700;padding:2px 8px;border-radius:999px;background:rgba(16,185,129,0.18);border:1px solid rgba(16,185,129,0.42);color:#6ee7b7;}',
      '.cs-ico{width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0;}'
    ].join('\n');
    document.head.appendChild(style);
  }

  // --- Character Studio Modal UI ---
  function ensureModal() {
    let bg = document.getElementById(MODAL_ID);
    if (bg) return bg;
    bg = document.createElement('div');
    bg.id = MODAL_ID;
    bg.className = 'cs-backdrop';
    bg.addEventListener('click', (e) => {
      if (e.target === bg) closeStudioModal();
    });
    bg.innerHTML =
      '<div class="cs-modal" role="dialog" aria-modal="true" aria-label="Character Studio">' +
      '  <div class="cs-head">' +
      '    <div class="cs-title-wrap">' +
      '      <svg class="cs-ico" style="width:18px;height:18px;color:#38bdf8;" viewBox="0 0 24 24"><path d="M12 2l3 7h7l-5.5 4.2 2.1 6.8L12 16l-6.6 4 2.1-6.8L2 9h7z"></path></svg>' +
      '      <div><div class="cs-title">Character Studio V3.3.7</div><div class="cs-sub">ปรับแต่งเสียง นิสัย กราฟิก เพลงคลอ และความทรงจำ (Local-First)</div></div>' +
      '    </div>' +
      '    <button type="button" class="cs-btn-icon" id="csBtnClose" aria-label="ปิด">✕</button>' +
      '  </div>' +
      '  <div class="cs-tabs" id="csTabs">' +
      '    <button type="button" class="cs-tab" data-cs-tab="voice">เสียง &amp; เพลงคลอ</button>' +
      '    <button type="button" class="cs-tab" data-cs-tab="persona">นิสัย &amp; ชื่อเรียก</button>' +
      '    <button type="button" class="cs-tab" data-cs-tab="companion">ปลอบใจ &amp; เข้านอน</button>' +
      '    <button type="button" class="cs-tab" data-cs-tab="memory">ความทรงจำ</button>' +
      '    <button type="button" class="cs-tab" data-cs-tab="graphics">กราฟิกอัตโนมัติ</button>' +
      '  </div>' +
      '  <div class="cs-body" id="csModalBody"></div>' +
      '</div>';
    document.body.appendChild(bg);

    const closeBtn = document.getElementById('csBtnClose');
    if (closeBtn) closeBtn.addEventListener('click', closeStudioModal);

    const tabsEl = document.getElementById('csTabs');
    if (tabsEl) {
      tabsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cs-tab]');
        if (!btn) return;
        activeModalTab = btn.getAttribute('data-cs-tab');
        renderModalContent();
      });
    }
    return bg;
  }

  function renderVoiceAndBgmTab() {
    const v = profile.voice;
    const b = profile.bgm;
    const voiceOpts = VOICE_BASES.map((vb) =>
      '<option value="' + vb.id + '"' + (v.baseVoice === vb.id ? ' selected' : '') + '>' + escHtml(vb.label) + '</option>'
    ).join('');
    const toneOpts = Object.values(TONE_STYLES).map((ts) =>
      '<option value="' + ts.id + '"' + (v.toneStyle === ts.id ? ' selected' : '') + '>' + escHtml(ts.label) + '</option>'
    ).join('');
    const bgmOpts = BGM_TRACKS.map((tr) =>
      '<option value="' + tr.id + '"' + (b.track === tr.id ? ' selected' : '') + '>' + escHtml(tr.label) + '</option>'
    ).join('');

    return (
      '<div class="cs-card">' +
      '  <div class="cs-card-h"><span>1. Voice &amp; Tone Studio (สตูดิโอเสียง)</span><button type="button" class="cs-btn cs-btn-primary" id="csBtnVoicePreview">ลองฟังเสียง</button></div>' +
      '  <div class="cs-col"><label class="cs-lbl"><span>เนื้อเสียงผู้หญิงพื้นฐาน</span></label><select class="cs-select" id="csVoiceBase">' + voiceOpts + '</select></div>' +
      '  <div class="cs-col"><label class="cs-lbl"><span>สไตล์น้ำเสียง (4 โหมด)</span></label><select class="cs-select" id="csVoiceTone">' + toneOpts + '</select></div>' +
      '  <div class="cs-col"><label class="cs-lbl"><span>ความนุ่มนวล (Softness / LP Warmth)</span><b id="csValSoft">' + v.softness + '%</b></label><input type="range" class="cs-range" id="csVoiceSoft" min="0" max="100" value="' + v.softness + '"></div>' +
      '  <div class="cs-col"><label class="cs-lbl"><span>ระดับเสียง (Pitch)</span><b id="csValPitch">' + v.pitch.toFixed(2) + 'x</b></label><input type="range" class="cs-range" id="csVoicePitch" min="0.85" max="1.15" step="0.01" value="' + v.pitch + '"></div>' +
      '  <div class="cs-col"><label class="cs-lbl"><span>ความเร็วการพูด (Rate)</span><b id="csValRate">' + v.rate.toFixed(2) + 'x</b></label><input type="range" class="cs-range" id="csVoiceRate" min="0.85" max="1.15" step="0.01" value="' + v.rate + '"></div>' +
      '  <div class="cs-col"><label class="cs-lbl"><span>ความดังเสียงพูด NIRA</span><b id="csValVoiceVol">' + v.voiceVolume + '%</b></label><input type="range" class="cs-range" id="csVoiceVol" min="10" max="100" value="' + v.voiceVolume + '"></div>' +
      '</div>' +
      '<div class="cs-card">' +
      '  <div class="cs-card-h"><span>4. Ambient BGM &amp; Auto-Ducking</span><button type="button" class="cs-btn ' + (b.enabled ? 'cs-btn-primary' : '') + '" id="csBtnBgmToggle">' + (b.enabled ? 'กำลังเล่น (ON)' : 'ปิดอยู่ (OFF)') + '</button></div>' +
      '  <div class="cs-col"><label class="cs-lbl"><span>บรรยากาศเสียงคลอ (Web Audio Procedural)</span></label><select class="cs-select" id="csBgmTrack">' + bgmOpts + '</select></div>' +
      '  <div class="cs-col"><label class="cs-lbl"><span>ความดังเสียงเพลงคลอ (แยกอิสระ)</span><b id="csValBgmVol">' + b.volume + '%</b></label><input type="range" class="cs-range" id="csBgmVol" min="0" max="100" value="' + b.volume + '"></div>' +
      '  <div class="cs-row"><span>Auto-Ducking (ลดเสียงเหลือ 18% ตอนพูด/ฟัง)</span><button type="button" class="cs-btn ' + (b.autoDucking ? 'cs-btn-primary' : '') + '" id="csBtnDuckToggle">' + (b.autoDucking ? 'ON' : 'OFF') + '</button></div>' +
      '  <div class="cs-hint">เสียงสังเคราะห์น้ำหนักเบา ไม่กินเน็ต และหยุดอัตโนมัติเมื่อพับหน้าจอ</div>' +
      '</div>'
    );
  }

  function renderPersonaAndNamingTab() {
    const p = profile.personality;
    const t = p.traits;
    const nm = profile.naming;
    const presetBtns = Object.values(PERSONALITY_PRESETS).map((pr) =>
      '<button type="button" class="cs-chip ' + (p.preset === pr.id ? 'cs-active' : '') + '" data-cs-preset="' + pr.id + '">' + escHtml(pr.label) + '</button>'
    ).join('');
    const selfChips = SELF_PRONOUNS.map((w) =>
      '<button type="button" class="cs-chip ' + (nm.selfPronoun === w ? 'cs-active' : '') + '" data-cs-self="' + escHtml(w) + '">' + escHtml(w) + '</button>'
    ).join('');
    const userChips = USER_PRONOUNS.map((w) =>
      '<button type="button" class="cs-chip ' + (nm.userPronoun === w ? 'cs-active' : '') + '" data-cs-user="' + escHtml(w) + '">' + escHtml(w) + '</button>'
    ).join('');
    const axes = [
      ['playful', 'ขี้เล่น (Playful)'],
      ['chatty', 'คุยเก่ง (Chatty)'],
      ['affectionate', 'ชอบอ้อน (Affectionate)'],
      ['caring', 'เอาใจเก่ง-ห่วงใย (Caring)'],
      ['serious', 'จริงจัง-เป๊ะ (Serious)']
    ];
    const slidersHtml = axes.map(([k, lbl]) =>
      '<div class="cs-col"><label class="cs-lbl"><span>' + lbl + '</span><b id="csValTrait_' + k + '">' + t[k] + '%</b></label>' +
      '<input type="range" class="cs-range" data-cs-trait="' + k + '" min="0" max="100" value="' + t[k] + '"></div>'
    ).join('');

    return (
      '<div class="cs-card">' +
      '  <div class="cs-card-h"><span>2. Personality Trait Mixer (5 แกน)</span></div>' +
      '  <div class="cs-chips">' + presetBtns + '</div>' +
      slidersHtml +
      '  <div class="cs-row"><span>ปรับเปลี่ยนตามผู้ใช้ (Adaptive Mirroring)</span><button type="button" class="cs-btn ' + (p.adaptiveMirroring ? 'cs-btn-primary' : '') + '" id="csBtnAdaptive">' + (p.adaptiveMirroring ? 'ON' : 'OFF') + '</button></div>' +
      '  <div class="cs-hint">เรียนรู้สไตล์การคุยในเครื่องเท่านั้น (ตัวอย่างสะสม: ' + p.adaptiveStats.sampleCount + ' ข้อความ)</div>' +
      '</div>' +
      '<div class="cs-card">' +
      '  <div class="cs-card-h"><span>5. Custom Naming &amp; Pronouns (ชื่อเรียกและสรรพนาม)</span></div>' +
      '  <div class="cs-col"><label class="cs-lbl"><span>ชื่อเรียกตัวละคร</span></label><input type="text" class="cs-input" id="csCharName" maxlength="32" value="' + escHtml(nm.characterName) + '"></div>' +
      '  <div class="cs-col"><label class="cs-lbl"><span>สรรพนามแทนตัวเองของ NIRA</span></label><div class="cs-chips">' + selfChips + '</div><input type="text" class="cs-input" id="csSelfPronoun" maxlength="24" value="' + escHtml(nm.selfPronoun) + '" placeholder="หรือพิมพ์กำหนดเอง..."></div>' +
      '  <div class="cs-col"><label class="cs-lbl"><span>สรรพนาม / ชื่อเล่นเรียกคุณ</span></label><div class="cs-chips">' + userChips + '</div><input type="text" class="cs-input" id="csUserPronoun" maxlength="32" value="' + escHtml(nm.userPronoun) + '" placeholder="หรือพิมพ์ชื่อเล่น..."></div>' +
      '  <div class="cs-col"><label class="cs-lbl"><span>ระดับความสนิท (สุภาพละมุน - กันเองอบอุ่น)</span><b id="csValClose">' + nm.closeness + '%</b></label><input type="range" class="cs-range" id="csCloseness" min="0" max="100" value="' + nm.closeness + '"></div>' +
      '</div>'
    );
  }

  function renderCompanionTab() {
    const c = profile.companion;
    const sleepChips = [0, 15, 30, 60].map((m) =>
      '<button type="button" class="cs-chip ' + (c.sleepTimerMin === m ? 'cs-active' : '') + '" data-cs-sleep="' + m + '">' + (m === 0 ? 'ปิด' : m + ' นาที') + '</button>'
    ).join('');
    const remTxt = sleepEndsAt > Date.now()
      ? 'เหลือเวลา ' + Math.ceil((sleepEndsAt - Date.now()) / 60000) + ' นาที'
      : 'ยังไม่ได้ตั้งเวลา';

    return (
      '<div class="cs-card">' +
      '  <div class="cs-card-h"><span>6. Comfort-First Mood Mode (รับฟังก่อนแนะนำ)</span><button type="button" class="cs-btn ' + (c.comfortFirstEnabled ? 'cs-btn-primary' : '') + '" id="csBtnComfortToggle">' + (c.comfortFirstEnabled ? 'ON' : 'OFF') + '</button></div>' +
      '  <div class="cs-row"><span>เปิดแสงออร่าโทนส้มอุ่น (Warm Comfort Glow) ตอนนี้</span><button type="button" class="cs-btn ' + (c.comfortActiveNow ? 'cs-btn-warm' : '') + '" id="csBtnComfortNow">' + (c.comfortActiveNow ? 'กำลังปลอบโยน' : 'ทดสอบโหมดปลอบใจ') + '</button></div>' +
      '  <div class="cs-hint">จับคำว่าเหนื่อย เครียด เหงา อัตโนมัติ เน้นรับฟัง ชวนหายใจลึกๆ และปรับเพลงเป็นเปียโนนุ่ม</div>' +
      '</div>' +
      '<div class="cs-card">' +
      '  <div class="cs-card-h"><span>7. Focus &amp; Cozy Presence (อยู่เป็นเพื่อนเงียบๆ)</span><button type="button" class="cs-btn ' + (c.cozyPresenceEnabled ? 'cs-btn-primary' : '') + '" id="csBtnCozyToggle">' + (c.cozyPresenceEnabled ? 'ON' : 'OFF') + '</button></div>' +
      '  <div class="cs-row"><span>ทักทายเบาๆ ระหว่างอยู่เป็นเพื่อน</span><button type="button" class="cs-btn ' + (c.cozyGentleCheckIn ? 'cs-btn-primary' : '') + '" id="csBtnCozyCheckIn">' + (c.cozyGentleCheckIn ? 'เปิด' : 'เงียบสนิท') + '</button></div>' +
      '  <div class="cs-row"><span>รอบทักทายเบาๆ</span><div class="cs-chips"><button type="button" class="cs-chip ' + (c.cozyIntervalMin === 45 ? 'cs-active' : '') + '" data-cs-cozymin="45">45 นาที</button><button type="button" class="cs-chip ' + (c.cozyIntervalMin === 60 ? 'cs-active' : '') + '" data-cs-cozymin="60">60 นาที</button></div></div>' +
      '</div>' +
      '<div class="cs-card">' +
      '  <div class="cs-card-h"><span>8. Night Wind-Down &amp; Sleep Timer</span><span class="cs-badge" id="csSleepCountdown">' + remTxt + '</span></div>' +
      '  <div class="cs-chips">' + sleepChips + '</div>' +
      '  <button type="button" class="cs-btn cs-btn-warm" id="csBtnWindDown">ชวนคุยผ่อนคลายก่อนนอน (1 แตะ)</button>' +
      '  <div class="cs-hint">หรี่แสงหน้าจออัตโนมัติ สลับน้ำเสียงเป็นกระซิบยามดึก และเฟดปิดเพลงคลอเมื่อครบเวลา</div>' +
      '</div>'
    );
  }

  function renderMemoryTab() {
    const items = profile.memories;
    const listHtml = items.length === 0
      ? '<div class="cs-hint">ยังไม่มีความทรงจำร่วมกัน ลองเพิ่มเรื่องที่อยากให้ ' + escHtml(profile.naming.characterName) + ' จำ เช่น "ชอบดื่มอเมริกาโน่ไม่หวาน" หรือ "ชอบฟังเพลงช้าๆ ตอนดึก"</div>'
      : items.map((m) =>
        '<div class="cs-mem-item">' +
        '  <div class="cs-mem-text">' + escHtml(m.text) + '</div>' +
        '  <button type="button" class="cs-btn" style="padding:4px 8px;font-size:10px;" data-cs-mem-edit="' + escHtml(m.id) + '">แก้</button>' +
        '  <button type="button" class="cs-btn cs-btn-danger" style="padding:4px 8px;font-size:10px;" data-cs-mem-del="' + escHtml(m.id) + '">ลบ</button>' +
        '</div>'
      ).join('');

    return (
      '<div class="cs-card">' +
      '  <div class="cs-card-h"><span>9. Editable Bond Memory (สมุดความทรงจำร่วมกัน)</span><span class="cs-badge">' + items.length + '/' + MAX_MEMORIES + '</span></div>' +
      '  <div class="cs-row"><input type="text" class="cs-input" id="csMemInput" maxlength="160" placeholder="เพิ่มความทรงจำสั้นๆ (เก็บในเครื่อง 100%)..."><button type="button" class="cs-btn cs-btn-primary" id="csBtnMemAdd">+ เพิ่ม</button></div>' +
      '  <div class="cs-col" style="gap:6px;">' + listHtml + '</div>' +
      '  <div class="cs-hint">ข้อมูลทั้งหมดเก็บแบบ Local-First Zero-PII ใน 3-Layer NiraVault ไม่ส่งขึ้นเซิร์ฟเวอร์ภายนอก</div>' +
      '</div>'
    );
  }

  function renderGraphicsTab() {
    const g = profile.graphics;
    const presetChips = ['eco', 'balanced', 'ultra'].map((id) =>
      '<button type="button" class="cs-chip ' + (g.profile === id ? 'cs-active' : '') + '" data-cs-gfx="' + id + '">' + escHtml(GRAPHIC_PRESETS[id].label) + '</button>'
    ).join('');
    const dprChips = DPR_STEPS.map((d) =>
      '<button type="button" class="cs-chip ' + (Math.abs(g.dpr - d) < 0.05 ? 'cs-active' : '') + '" data-cs-dpr="' + d + '">' + d.toFixed(d % 1 === 0 ? 1 : 2) + 'x</button>'
    ).join('');

    return (
      '<div class="cs-card">' +
      '  <div class="cs-card-h"><span>3. First-Run Auto Graphic Spec &amp; Thermal Guard</span><span class="cs-badge">' + escHtml(g.profile.toUpperCase()) + '</span></div>' +
      '  <div class="cs-hint">ผลการตรวจเครื่อง: <b>' + escHtml(g.hardwareSummary) + '</b></div>' +
      '  <div class="cs-col"><label class="cs-lbl"><span>โปรไฟล์กราฟิก (Manual Override)</span></label><div class="cs-chips">' + presetChips + '</div></div>' +
      '  <div class="cs-col"><label class="cs-lbl"><span>ความละเอียดเรนเดอร์ 3D (DPR)</span></label><div class="cs-chips">' + dprChips + '</div></div>' +
      '  <div class="cs-row"><span>เงาตัวละคร 3D (Shadows)</span><button type="button" class="cs-btn ' + (g.shadows ? 'cs-btn-primary' : '') + '" id="csBtnGfxShadows">' + (g.shadows ? 'ON' : 'OFF') + '</button></div>' +
      '  <div class="cs-row"><span>Soft Selective Bloom</span><button type="button" class="cs-btn ' + (g.bloom ? 'cs-btn-primary' : '') + '" id="csBtnGfxBloom">' + (g.bloom ? 'ON' : 'OFF') + '</button></div>' +
      '  <div class="cs-row"><span>Thermal / FPS Guard (ลด DPR อัตโนมัติเมื่อกระตุก)</span><button type="button" class="cs-btn ' + (g.thermalGuard ? 'cs-btn-primary' : '') + '" id="csBtnThermal">' + (g.thermalGuard ? 'ON' : 'OFF') + '</button></div>' +
      '  <div class="cs-row" style="margin-top:4px;"><button type="button" class="cs-btn cs-btn-primary" id="csBtnRedetect">ตรวจสเปกใหม่อัตโนมัติ</button><button type="button" class="cs-btn cs-btn-danger" id="csBtnResetStudio">รีเซ็ตค่าเริ่มต้น</button></div>' +
      '</div>'
    );
  }

  function renderModalContent() {
    const body = document.getElementById('csModalBody');
    if (!body) return;
    document.querySelectorAll('#csTabs [data-cs-tab]').forEach((btn) => {
      btn.classList.toggle('cs-active', btn.getAttribute('data-cs-tab') === activeModalTab);
    });

    if (activeModalTab === 'voice') body.innerHTML = renderVoiceAndBgmTab();
    else if (activeModalTab === 'persona') body.innerHTML = renderPersonaAndNamingTab();
    else if (activeModalTab === 'companion') body.innerHTML = renderCompanionTab();
    else if (activeModalTab === 'memory') body.innerHTML = renderMemoryTab();
    else body.innerHTML = renderGraphicsTab();

    bindTabEvents();
  }

  function renderModalContentIfOpen() {
    const bg = document.getElementById(MODAL_ID);
    if (bg && bg.classList.contains('cs-open')) renderModalContent();
  }

  function bindTabEvents() {
    const byId = (id) => document.getElementById(id);

    // Tab 1: Voice & BGM
    if (byId('csBtnVoicePreview')) byId('csBtnVoicePreview').onclick = previewVoice;
    if (byId('csVoiceBase')) byId('csVoiceBase').onchange = (e) => {
      profile.voice.baseVoice = e.target.value;
      if (global.NiraVault && typeof global.NiraVault.set === 'function') {
        global.NiraVault.set('nira_live_voice', profile.voice.baseVoice);
      }
      saveAndEmit('voice-base');
    };
    if (byId('csVoiceTone')) byId('csVoiceTone').onchange = (e) => { profile.voice.toneStyle = e.target.value; saveAndEmit('voice-tone'); };
    if (byId('csVoiceSoft')) byId('csVoiceSoft').oninput = (e) => {
      profile.voice.softness = Number(e.target.value);
      if (byId('csValSoft')) byId('csValSoft').textContent = profile.voice.softness + '%';
      saveAndEmit('voice-softness');
    };
    if (byId('csVoicePitch')) byId('csVoicePitch').oninput = (e) => {
      profile.voice.pitch = Number(e.target.value);
      if (byId('csValPitch')) byId('csValPitch').textContent = profile.voice.pitch.toFixed(2) + 'x';
      saveAndEmit('voice-pitch');
    };
    if (byId('csVoiceRate')) byId('csVoiceRate').oninput = (e) => {
      profile.voice.rate = Number(e.target.value);
      if (byId('csValRate')) byId('csValRate').textContent = profile.voice.rate.toFixed(2) + 'x';
      saveAndEmit('voice-rate');
    };
    if (byId('csVoiceVol')) byId('csVoiceVol').oninput = (e) => {
      profile.voice.voiceVolume = Number(e.target.value);
      if (byId('csValVoiceVol')) byId('csValVoiceVol').textContent = profile.voice.voiceVolume + '%';
      saveAndEmit('voice-volume');
    };
    if (byId('csBtnBgmToggle')) byId('csBtnBgmToggle').onclick = () => { toggleBgm(); renderModalContent(); };
    if (byId('csBgmTrack')) byId('csBgmTrack').onchange = (e) => { setBgmTrack(e.target.value); };
    if (byId('csBgmVol')) byId('csBgmVol').oninput = (e) => {
      setBgmVolume(Number(e.target.value));
      if (byId('csValBgmVol')) byId('csValBgmVol').textContent = profile.bgm.volume + '%';
    };
    if (byId('csBtnDuckToggle')) byId('csBtnDuckToggle').onclick = () => {
      profile.bgm.autoDucking = !profile.bgm.autoDucking;
      AmbientBgmEngine.setDuckingConfig(profile.bgm.autoDucking, profile.bgm.duckRatio);
      saveAndEmit('bgm-ducking');
      renderModalContent();
    };

    // Tab 2: Persona & Naming
    document.querySelectorAll('[data-cs-preset]').forEach((btn) => {
      btn.onclick = () => {
        const pr = PERSONALITY_PRESETS[btn.getAttribute('data-cs-preset')];
        if (!pr) return;
        profile.personality.preset = pr.id;
        profile.personality.traits = Object.assign({}, pr.traits);
        saveAndEmit('persona-preset');
        renderModalContent();
      };
    });
    document.querySelectorAll('[data-cs-trait]').forEach((inp) => {
      inp.oninput = () => {
        const k = inp.getAttribute('data-cs-trait');
        profile.personality.traits[k] = Number(inp.value);
        profile.personality.preset = 'custom';
        const lbl = byId('csValTrait_' + k);
        if (lbl) lbl.textContent = inp.value + '%';
        saveAndEmit('persona-trait');
      };
    });
    if (byId('csBtnAdaptive')) byId('csBtnAdaptive').onclick = () => {
      profile.personality.adaptiveMirroring = !profile.personality.adaptiveMirroring;
      saveAndEmit('adaptive-toggle');
      renderModalContent();
    };
    if (byId('csCharName')) byId('csCharName').oninput = (e) => { profile.naming.characterName = e.target.value.trim() || 'นิร่า'; saveAndEmit('naming-char'); };
    if (byId('csSelfPronoun')) byId('csSelfPronoun').oninput = (e) => { profile.naming.selfPronoun = e.target.value.trim() || 'นิร่า'; saveAndEmit('naming-self'); };
    if (byId('csUserPronoun')) byId('csUserPronoun').oninput = (e) => { profile.naming.userPronoun = e.target.value.trim() || 'คุณ'; saveAndEmit('naming-user'); };
    document.querySelectorAll('[data-cs-self]').forEach((btn) => {
      btn.onclick = () => { profile.naming.selfPronoun = btn.getAttribute('data-cs-self'); saveAndEmit('naming-self'); renderModalContent(); };
    });
    document.querySelectorAll('[data-cs-user]').forEach((btn) => {
      btn.onclick = () => { profile.naming.userPronoun = btn.getAttribute('data-cs-user'); saveAndEmit('naming-user'); renderModalContent(); };
    });
    if (byId('csCloseness')) byId('csCloseness').oninput = (e) => {
      profile.naming.closeness = Number(e.target.value);
      if (byId('csValClose')) byId('csValClose').textContent = profile.naming.closeness + '%';
      saveAndEmit('naming-closeness');
    };

    // Tab 3: Companion & Sleep
    if (byId('csBtnComfortToggle')) byId('csBtnComfortToggle').onclick = () => {
      profile.companion.comfortFirstEnabled = !profile.companion.comfortFirstEnabled;
      if (!profile.companion.comfortFirstEnabled) applyComfortVisualState(false);
      saveAndEmit('comfort-toggle');
      renderModalContent();
    };
    if (byId('csBtnComfortNow')) byId('csBtnComfortNow').onclick = () => {
      applyComfortVisualState(!profile.companion.comfortActiveNow);
      saveAndEmit('comfort-now');
      renderModalContent();
    };
    if (byId('csBtnCozyToggle')) byId('csBtnCozyToggle').onclick = () => {
      toggleCozyPresence();
      renderModalContent();
    };
    if (byId('csBtnCozyCheckIn')) byId('csBtnCozyCheckIn').onclick = () => {
      profile.companion.cozyGentleCheckIn = !profile.companion.cozyGentleCheckIn;
      applyCozyPresenceState();
      saveAndEmit('cozy-checkin');
      renderModalContent();
    };
    document.querySelectorAll('[data-cs-cozymin]').forEach((btn) => {
      btn.onclick = () => {
        profile.companion.cozyIntervalMin = Number(btn.getAttribute('data-cs-cozymin')) === 60 ? 60 : 45;
        applyCozyPresenceState();
        saveAndEmit('cozy-interval');
        renderModalContent();
      };
    });
    document.querySelectorAll('[data-cs-sleep]').forEach((btn) => {
      btn.onclick = () => startSleepTimer(Number(btn.getAttribute('data-cs-sleep')));
    });
    if (byId('csBtnWindDown')) byId('csBtnWindDown').onclick = () => {
      triggerNightWindDown();
      closeStudioModal();
    };

    // Tab 4: Memory
    const submitMem = () => {
      const inp = byId('csMemInput');
      if (!inp || !inp.value.trim()) return;
      const res = addMemory(inp.value);
      if (res.ok) showStudioToast('เพิ่มความทรงจำแล้วค่ะ');
    };
    if (byId('csBtnMemAdd')) byId('csBtnMemAdd').onclick = submitMem;
    if (byId('csMemInput')) byId('csMemInput').onkeydown = (e) => { if (e.key === 'Enter') submitMem(); };
    document.querySelectorAll('[data-cs-mem-edit]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-cs-mem-edit');
        const cur = profile.memories.find((m) => m.id === id);
        if (!cur) return;
        const edited = global.prompt('แก้ไขความทรงจำ:', cur.text);
        if (edited !== null && edited.trim()) {
          editMemory(id, edited);
          showStudioToast('แก้ไขความทรงจำแล้วค่ะ');
        }
      };
    });
    document.querySelectorAll('[data-cs-mem-del]').forEach((btn) => {
      btn.onclick = () => {
        deleteMemory(btn.getAttribute('data-cs-mem-del'));
        showStudioToast('ลบความทรงจำแล้วค่ะ');
      };
    });

    // Tab 5: Graphics
    document.querySelectorAll('[data-cs-gfx]').forEach((btn) => {
      btn.onclick = () => {
        const p = GRAPHIC_PRESETS[btn.getAttribute('data-cs-gfx')];
        if (!p) return;
        profile.graphics.profile = p.id;
        profile.graphics.dpr = p.dpr;
        profile.graphics.shadows = p.shadows;
        profile.graphics.bloom = p.bloom;
        profile.graphics.targetFps = p.targetFps;
        applyGraphicsSpec();
        saveAndEmit('gfx-preset');
        renderModalContent();
      };
    });
    document.querySelectorAll('[data-cs-dpr]').forEach((btn) => {
      btn.onclick = () => {
        profile.graphics.profile = 'custom';
        profile.graphics.dpr = Number(btn.getAttribute('data-cs-dpr'));
        applyGraphicsSpec();
        saveAndEmit('gfx-dpr');
        renderModalContent();
      };
    });
    if (byId('csBtnGfxShadows')) byId('csBtnGfxShadows').onclick = () => {
      profile.graphics.profile = 'custom';
      profile.graphics.shadows = !profile.graphics.shadows;
      applyGraphicsSpec();
      saveAndEmit('gfx-shadows');
      renderModalContent();
    };
    if (byId('csBtnGfxBloom')) byId('csBtnGfxBloom').onclick = () => {
      profile.graphics.profile = 'custom';
      profile.graphics.bloom = !profile.graphics.bloom;
      applyGraphicsSpec();
      saveAndEmit('gfx-bloom');
      renderModalContent();
    };
    if (byId('csBtnThermal')) byId('csBtnThermal').onclick = () => {
      profile.graphics.thermalGuard = !profile.graphics.thermalGuard;
      applyGraphicsSpec();
      saveAndEmit('gfx-thermal');
      renderModalContent();
    };
    if (byId('csBtnRedetect')) byId('csBtnRedetect').onclick = () => detectAutoGraphicSpec(true);
    if (byId('csBtnResetStudio')) byId('csBtnResetStudio').onclick = () => {
      if (global.confirm('รีเซ็ตการตั้งค่า Character Studio กลับเป็นค่าเริ่มต้น (ไม่กระทบ API Key และโน้ต)?')) {
        resetProfile();
        renderModalContent();
      }
    };
  }

  // --- Public Controls ---
  function toggleBgm(forceState) {
    const next = typeof forceState === 'boolean' ? forceState : !profile.bgm.enabled;
    profile.bgm.enabled = next;
    AmbientBgmEngine.setDuckingConfig(profile.bgm.autoDucking, profile.bgm.duckRatio);
    AmbientBgmEngine.setVolume(profile.bgm.volume);
    if (next) {
      AmbientBgmEngine.start(profile.bgm.track);
      showStudioToast('เปิดเพลงคลอ: ' + (BGM_TRACKS.find((t) => t.id === profile.bgm.track) || BGM_TRACKS[0]).label);
    } else {
      AmbientBgmEngine.stop();
      showStudioToast('ปิดเสียงเพลงคลอแล้วค่ะ');
    }
    saveAndEmit('bgm-toggle');
    return next;
  }

  function setBgmTrack(trackId) {
    if (!BGM_TRACKS.some((t) => t.id === trackId)) return false;
    profile.bgm.track = trackId;
    if (profile.bgm.enabled) AmbientBgmEngine.start(trackId);
    saveAndEmit('bgm-track');
    return true;
  }

  function setBgmVolume(vol) {
    profile.bgm.volume = Math.round(clamp(vol, 0, 100, 32));
    AmbientBgmEngine.setVolume(profile.bgm.volume);
    saveAndEmit('bgm-volume');
  }

  function setVoiceVolume(vol) {
    profile.voice.voiceVolume = Math.round(clamp(vol, 10, 100, 95));
    saveAndEmit('voice-volume');
  }

  function toggleCozyPresence(forceState) {
    profile.companion.cozyPresenceEnabled = typeof forceState === 'boolean' ? forceState : !profile.companion.cozyPresenceEnabled;
    applyCozyPresenceState();
    saveAndEmit('cozy-toggle');
    showStudioToast(profile.companion.cozyPresenceEnabled ? 'เปิดโหมดอยู่เป็นเพื่อนเงียบๆ (Cozy Presence) แล้วค่ะ' : 'ปิดโหมด Cozy Presence แล้วค่ะ');
    return profile.companion.cozyPresenceEnabled;
  }

  function openStudioModal(initialTab) {
    injectScopedStyles();
    if (initialTab && ['voice', 'persona', 'companion', 'memory', 'graphics'].includes(initialTab)) {
      activeModalTab = initialTab;
    }
    const bg = ensureModal();
    renderModalContent();
    bg.classList.add('cs-open');
  }

  function closeStudioModal() {
    const bg = document.getElementById(MODAL_ID);
    if (bg) bg.classList.remove('cs-open');
  }

  function updateProfile(patch) {
    if (!patch || typeof patch !== 'object') return deepClone(profile);
    const merged = deepClone(profile);
    Object.keys(patch).forEach((k) => {
      if (patch[k] && typeof patch[k] === 'object' && !Array.isArray(patch[k]) && merged[k] && typeof merged[k] === 'object') {
        merged[k] = Object.assign({}, merged[k], patch[k]);
      } else {
        merged[k] = patch[k];
      }
    });
    profile = sanitizeProfile(merged);
    applyGraphicsSpec();
    applyCozyPresenceState();
    applyComfortVisualState(profile.companion.comfortActiveNow);
    AmbientBgmEngine.setDuckingConfig(profile.bgm.autoDucking, profile.bgm.duckRatio);
    AmbientBgmEngine.setVolume(profile.bgm.volume);
    saveAndEmit('profile-patch');
    renderModalContentIfOpen();
    return deepClone(profile);
  }

  function resetProfile() {
    AmbientBgmEngine.stop();
    stopSleepTimer();
    profile = createDefaultProfile();
    applyComfortVisualState(false);
    applyCozyPresenceState();
    saveAndEmit('profile-reset');
    detectAutoGraphicSpec(true);
    return deepClone(profile);
  }

  function subscribe(fn) {
    if (typeof fn !== 'function') return () => {};
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  async function init() {
    if (initialized) return deepClone(profile);
    initialized = true;
    injectScopedStyles();

    // Hydrate from IndexedDB if localStorage was cleared
    const idbData = await StudioVault.readAsyncIDB();
    if (idbData && !StudioVault.readSync()) {
      profile = sanitizeProfile(idbData);
      StudioVault.writeAll(profile);
    }

    AmbientBgmEngine.setDuckingConfig(profile.bgm.autoDucking, profile.bgm.duckRatio);
    AmbientBgmEngine.setVolume(profile.bgm.volume);
    applyComfortVisualState(profile.companion.comfortActiveNow);
    applyCozyPresenceState();

    // Feature 3: First-Run Auto Graphic Spec (< 0.5s)
    await detectAutoGraphicSpec(false);

    // Feature 10: Warm Welcome-Back
    checkWelcomeBack();

    // Sync periodic activity timestamp safely
    global.addEventListener('beforeunload', () => {
      profile.session.lastActiveAt = Date.now();
      StudioVault.writeAll(profile);
    });

    return deepClone(profile);
  }

  const API = Object.freeze({
    VERSION,
    SCHEMA_VERSION,
    VAULT_KEY,
    VOICE_BASES,
    TONE_STYLES,
    PERSONALITY_PRESETS,
    GRAPHIC_PRESETS,
    BGM_TRACKS,
    init,
    openStudioModal,
    closeStudioModal,
    getProfile: () => deepClone(profile),
    updateProfile,
    resetProfile,
    buildCompanionPromptBlock,
    buildCharacterStudioPrompt: buildCompanionPromptBlock,
    applyGraphicsSpec,
    detectAutoGraphicSpec,
    notifyVoiceActivity,
    getVoiceParams,
    previewVoice,
    toggleBgm,
    setBgmTrack,
    setBgmVolume,
    setVoiceVolume,
    recordUserMessage,
    toggleCozyPresence,
    startSleepTimer,
    stopSleepTimer,
    triggerNightWindDown,
    addMemory,
    editMemory,
    deleteMemory,
    checkWelcomeBack,
    subscribe
  });

  global.NiraCharacterStudio = API;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { API.init(); }, { once: true });
  } else {
    API.init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
// EOF_VERIFIED: nira_character_studio_V3.3.7.js
