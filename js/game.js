// ============================================================================
// NOÔRBIS — MOTEUR DE JEU HTML5 CANVAS (MONDE TORIQUE 4x4, RADAR, JOYSTICK, ENTITÉS)
// ============================================================================

window.NoorbisGame = (function () {
  const C = window.NoorbisCatalog;
  const A = window.NoorbisAudio;

  const WORLD_SIZE = 4.0;
  const VIEW_SIZE = 1.0;

  // ==========================================================================
  // ENVIRONNEMENT NEURO-COSMIQUE (PARALLAXE 3 COUCHES, ONDES, RUBAN & SHAKE)
  // ==========================================================================
  function wrapRange(val, span, offset) {
    return (((val % span) + span) % span) + offset;
  }

  const neuroBg = (function initNeuroBackground() {
    // 1. Ondes cérébrales vivantes (5 grands halos translucides plus chaleureux)
    const waves = [
      { x: 0.20, y: 0.25, vx: 0.005, vy: 0.003, baseRadius: 0.42, baseAlpha: 0.17, breathSpeed: 0.32, phase: 0.4, colorIdx: 0 },
      { x: 1.15, y: 0.35, vx: -0.004, vy: 0.005, baseRadius: 0.36, baseAlpha: 0.15, breathSpeed: 0.41, phase: 1.9, colorIdx: 1 },
      { x: 0.65, y: 1.10, vx: 0.006, vy: -0.004, baseRadius: 0.44, baseAlpha: 0.16, breathSpeed: 0.27, phase: 3.2, colorIdx: 2 },
      { x: 1.45, y: 1.25, vx: -0.005, vy: -0.003, baseRadius: 0.35, baseAlpha: 0.14, breathSpeed: 0.46, phase: 4.7, colorIdx: 3 },
      { x: 0.90, y: 0.65, vx: 0.003, vy: 0.006, baseRadius: 0.38, baseAlpha: 0.13, breathSpeed: 0.36, phase: 5.5, colorIdx: 4 }
    ];

    // Palettes neuro-cosmiques chaleureuses (ambre, corail, prune solaire, or doux & cyan équilibré)
    const palettes = [
      [[234, 138, 46], [198, 68, 138], [116, 56, 178], [245, 178, 56], [24, 168, 184]],
      [[224, 96, 86], [245, 166, 48], [134, 58, 186], [204, 72, 136], [36, 178, 162]],
      [[242, 148, 48], [186, 62, 152], [96, 58, 176], [238, 104, 78], [28, 174, 198]],
      [[216, 84, 118], [246, 172, 62], [122, 64, 194], [228, 118, 56], [42, 172, 148]]
    ];

    // 2. Couche lointaine : trame neuronale (nœuds + filaments/axones)
    const FAR_SPAN = 1.3;
    const FAR_COUNT = 42;
    const farNodes = [];
    for (let i = 0; i < FAR_COUNT; i++) {
      farNodes.push({
        x: Math.random() * FAR_SPAN,
        y: Math.random() * FAR_SPAN,
        size: 1.0 + Math.random() * 1.1
      });
    }
    const farEdges = [];
    const linkCounts = new Uint8Array(FAR_COUNT);
    for (let i = 0; i < FAR_COUNT; i++) {
      for (let j = i + 1; j < FAR_COUNT; j++) {
        if (linkCounts[i] >= 3 || linkCounts[j] >= 3) continue;
        let dx = Math.abs(farNodes[i].x - farNodes[j].x);
        let dy = Math.abs(farNodes[i].y - farNodes[j].y);
        if (dx > FAR_SPAN * 0.5) dx = FAR_SPAN - dx;
        if (dy > FAR_SPAN * 0.5) dy = FAR_SPAN - dy;
        if (dx * dx + dy * dy < 0.27 * 0.27) {
          farEdges.push([i, j]);
          linkCounts[i]++;
          linkCounts[j]++;
        }
      }
    }

    // 3. Couche intermédiaire : synapses pulsantes organiques
    const midSynapses = [];
    for (let i = 0; i < 68; i++) {
      const r = Math.random();
      midSynapses.push({
        x: Math.random() * 1.1,
        y: Math.random() * 1.1,
        size: 1.2 + Math.random() * 1.5,
        baseAlpha: 0.25 + Math.random() * 0.45,
        pulseSpeed: 1.0 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        tint: r < 0.18 ? 1 : r < 0.32 ? 2 : 0 // 0: blanc-azur, 1: cyan, 2: violet
      });
    }

    // 4. Couche proche : neurotransmetteurs bio-électriques fluides
    const nearSparks = [];
    for (let i = 0; i < 46; i++) {
      const r = Math.random();
      nearSparks.push({
        x: Math.random() * 1.1,
        y: Math.random() * 1.1,
        size: 1.6 + Math.random() * 1.5,
        baseAlpha: 0.42 + Math.random() * 0.42,
        driftSpeed: 0.45 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        tint: r < 0.30 ? 1 : r < 0.45 ? 2 : 0
      });
    }

    return {
      waves,
      palettes,
      farNodes,
      farEdges,
      farScreenX: new Float32Array(FAR_COUNT),
      farScreenY: new Float32Array(FAR_COUNT),
      midSynapses,
      nearSparks
    };
  })();

  function drawNeuroCosmicBackground(ctx, w, h, nowSec, camX, camY, levelNumber) {
    const maxDim = Math.max(w, h);
    const palette = neuroBg.palettes[Math.floor(((levelNumber || 1) - 1) / 3) % neuroBg.palettes.length];

    // --- ONDES CÉRÉBRALES VIVANTES (halos organiques qui respirent) ---
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < neuroBg.waves.length; i++) {
      const wave = neuroBg.waves[i];
      const u = wrapRange(wave.x - camX * 0.15 + wave.vx * nowSec, 1.8, -0.4);
      const v = wrapRange(wave.y - camY * 0.15 + wave.vy * nowSec, 1.8, -0.4);
      const sx = u * w;
      const sy = v * h;
      const breath = Math.sin(nowSec * wave.breathSpeed + wave.phase);
      const radius = wave.baseRadius * maxDim * (1 + 0.10 * breath);
      const alpha = wave.baseAlpha * (0.82 + 0.18 * breath);
      const rgb = palette[wave.colorIdx];

      const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, radius);
      grad.addColorStop(0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`);
      grad.addColorStop(0.5, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(alpha * 0.38).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // --- COUCHE 1 (LOINTAINE) : TRAME NEURONALE EN PARALLAXE ---
    const farCount = neuroBg.farNodes.length;
    const fxArr = neuroBg.farScreenX;
    const fyArr = neuroBg.farScreenY;
    for (let i = 0; i < farCount; i++) {
      const n = neuroBg.farNodes[i];
      fxArr[i] = wrapRange(n.x - camX * 0.22, 1.3, -0.15) * w;
      fyArr[i] = wrapRange(n.y - camY * 0.22, 1.3, -0.15) * h;
    }

    // Filaments/axones tracés en un seul beginPath/stroke (60 FPS mobile)
    ctx.beginPath();
    const maxEdgeW = w * 0.40;
    const maxEdgeH = h * 0.40;
    for (let i = 0; i < neuroBg.farEdges.length; i++) {
      const a = neuroBg.farEdges[i][0];
      const b = neuroBg.farEdges[i][1];
      if (Math.abs(fxArr[a] - fxArr[b]) < maxEdgeW && Math.abs(fyArr[a] - fyArr[b]) < maxEdgeH) {
        ctx.moveTo(fxArr[a], fyArr[a]);
        ctx.lineTo(fxArr[b], fyArr[b]);
      }
    }
    ctx.strokeStyle = "rgba(251, 191, 112, 0.095)";
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // Nœuds neuronaux lointains
    ctx.fillStyle = "rgba(254, 215, 170, 0.30)";
    ctx.beginPath();
    for (let i = 0; i < farCount; i++) {
      const sx = fxArr[i];
      const sy = fyArr[i];
      if (sx >= -6 && sx <= w + 6 && sy >= -6 && sy <= h + 6) {
        const r = neuroBg.farNodes[i].size;
        ctx.moveTo(sx + r, sy);
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
      }
    }
    ctx.fill();

    // --- COUCHE 2 (INTERMÉDIAIRE) : SYNAPSES PULSANTES ---
    for (let i = 0; i < neuroBg.midSynapses.length; i++) {
      const s = neuroBg.midSynapses[i];
      const sx = wrapRange(s.x - camX * 0.52, 1.1, -0.05) * w;
      const sy = wrapRange(s.y - camY * 0.52, 1.1, -0.05) * h;
      if (sx < -10 || sx > w + 10 || sy < -10 || sy > h + 10) continue;

      const pulse = 0.5 + 0.5 * Math.sin(nowSec * s.pulseSpeed + s.phase);
      const alpha = s.baseAlpha * (0.35 + 0.65 * pulse);

      if (s.tint === 1) {
        ctx.fillStyle = `rgba(251, 191, 36, ${alpha.toFixed(3)})`; // Or ambré
      } else if (s.tint === 2) {
        ctx.fillStyle = `rgba(244, 114, 142, ${alpha.toFixed(3)})`; // Corail rosé
      } else {
        ctx.fillStyle = `rgba(255, 241, 224, ${alpha.toFixed(3)})`; // Blanc chaud
      }

      ctx.beginPath();
      ctx.arc(sx, sy, s.size * (0.85 + 0.25 * pulse), 0, Math.PI * 2);
      ctx.fill();

      // Micro-éclat synaptique or ou corail au pic de pulsation
      if (s.tint !== 0 && pulse > 0.82) {
        const flashAlpha = ((pulse - 0.82) / 0.18) * 0.26;
        ctx.fillStyle = s.tint === 1
          ? `rgba(251, 191, 36, ${flashAlpha.toFixed(3)})`
          : `rgba(244, 114, 142, ${flashAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.size * 3.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // --- COUCHE 3 (PROCHE) : NEUROTRANSMETTEURS BIO-ÉLECTRIQUES ---
    for (let i = 0; i < neuroBg.nearSparks.length; i++) {
      const p = neuroBg.nearSparks[i];
      const driftX = Math.sin(nowSec * p.driftSpeed + p.phase) * 0.012;
      const driftY = Math.cos(nowSec * p.driftSpeed * 0.8 + p.phase) * 0.012;
      const sx = wrapRange(p.x - camX * 0.88 + driftX, 1.1, -0.05) * w;
      const sy = wrapRange(p.y - camY * 0.88 + driftY, 1.1, -0.05) * h;
      if (sx < -12 || sx > w + 12 || sy < -12 || sy > h + 12) continue;

      const glow = 0.65 + 0.35 * Math.sin(nowSec * 2.2 + p.phase);
      const alpha = p.baseAlpha * glow;

      // Halo doux chaleureux sans shadowBlur
      ctx.fillStyle = p.tint === 1
        ? `rgba(251, 191, 36, ${(alpha * 0.22).toFixed(3)})`
        : p.tint === 2
          ? `rgba(249, 115, 102, ${(alpha * 0.20).toFixed(3)})`
          : `rgba(255, 237, 213, ${(alpha * 0.18).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, p.size * 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Cœur lumineux
      ctx.fillStyle = p.tint === 1
        ? `rgba(254, 240, 138, ${alpha.toFixed(3)})`
        : p.tint === 2
          ? `rgba(254, 205, 211, ${alpha.toFixed(3)})`
          : `rgba(255, 247, 237, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawEnergyRibbonTrail(ctx, toScreenX, toScreenY, minDim, sphereColor, nowSec) {
    const trail = state.PlayerTrail;
    if (!trail || trail.length < 2) return;

    // Collecte la portion continue la plus récente (évite les traits à travers l'écran lors d'un warp torique)
    const worldPts = [{ x: state.playerX, y: state.playerY }];
    for (let i = trail.length - 1; i >= 0; i--) {
      const prev = worldPts[worldPts.length - 1];
      const cur = trail[i];
      if (Math.hypot(prev.x - cur.x, prev.y - cur.y) > 0.35) break;
      worldPts.push(cur);
    }
    if (worldPts.length < 2) return;
    worldPts.reverse();

    const pts = [];
    for (let i = 0; i < worldPts.length; i++) {
      pts.push({ x: toScreenX(worldPts[i].x), y: toScreenY(worldPts[i].y) });
    }

    const isSpeed = state.speedBoostTimer > 0;
    const isMyelin = state.myelinTimer > 0;
    const mainColor = isSpeed ? "#FBBF24" : isMyelin ? "#10B981" : sphereColor.primaryHex;
    const coreColor = isSpeed ? "#FEF08A" : isMyelin ? "#A7F3D0" : "#FFFFFF";
    const maxWidth = state.playerRadius * minDim * (isSpeed ? 1.30 : isMyelin ? 1.22 : 1.05);

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const n = pts.length;
    for (let i = 1; i < n; i++) {
      const t = i / (n - 1);
      const pulse = 1 + 0.12 * Math.sin(nowSec * 12 - i * 0.7);
      const s0x = i === 1 ? pts[0].x : (pts[i - 1].x + pts[i].x) * 0.5;
      const s0y = i === 1 ? pts[0].y : (pts[i - 1].y + pts[i].y) * 0.5;
      const s1x = i === n - 1 ? pts[n - 1].x : (pts[i].x + pts[i + 1].x) * 0.5;
      const s1y = i === n - 1 ? pts[n - 1].y : (pts[i].y + pts[i + 1].y) * 0.5;

      // Ruban externe lumineux (épaisseur et opacité dégressives)
      ctx.beginPath();
      ctx.moveTo(s0x, s0y);
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, s1x, s1y);
      ctx.strokeStyle = mainColor;
      ctx.globalAlpha = 0.34 * t * t;
      ctx.lineWidth = Math.max(1.2, maxWidth * t * t * pulse);
      ctx.stroke();

      // Filament interne d'influx nerveux
      ctx.beginPath();
      ctx.moveTo(s0x, s0y);
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, s1x, s1y);
      ctx.strokeStyle = coreColor;
      ctx.globalAlpha = 0.62 * t * t;
      ctx.lineWidth = Math.max(0.7, maxWidth * 0.30 * t * t);
      ctx.stroke();
    }

    ctx.restore();
  }

  // Ressenti d'impact léger (Screen Shake court ~0.15s, max 5-6 px)
  const cameraShakeState = {
    lastTimeSec: 0,
    lastShields: null,
    lastLevel: null,
    timer: 0,
    duration: 0.15,
    magnitude: 0,
    seenEffects: new WeakSet()
  };

  function getCameraShakeOffset(nowSec) {
    const dt = cameraShakeState.lastTimeSec > 0
      ? Math.min(0.05, Math.max(0, nowSec - cameraShakeState.lastTimeSec))
      : 0.016;
    cameraShakeState.lastTimeSec = nowSec;

    const curShields = Math.max(0, state.shields || 0);
    if (cameraShakeState.lastLevel !== state.levelNumber || cameraShakeState.lastShields === null) {
      cameraShakeState.lastLevel = state.levelNumber;
      cameraShakeState.lastShields = curShields;
      cameraShakeState.timer = 0;
    } else if (curShields < cameraShakeState.lastShields) {
      cameraShakeState.duration = 0.16;
      cameraShakeState.timer = 0.16;
      cameraShakeState.magnitude = 5.5;
    }
    cameraShakeState.lastShields = curShields;

    // Détection des ondes EMP / Nova (FIRE_NOVA, EMP_WAVE, GAMMA_WAVE)
    for (let i = 0; i < state.specialEffects.length; i++) {
      const fx = state.specialEffects[i];
      if (!cameraShakeState.seenEffects.has(fx)) {
        cameraShakeState.seenEffects.add(fx);
        const fxKind = fx.kind || fx.type;
        if (fxKind === "EMP_WAVE" || fxKind === "FIRE_NOVA" || fxKind === "GAMMA_WAVE") {
          cameraShakeState.duration = 0.15;
          cameraShakeState.timer = Math.max(cameraShakeState.timer, 0.15);
          cameraShakeState.magnitude = Math.max(cameraShakeState.magnitude, 5.0);
        }
      }
    }

    if (cameraShakeState.timer <= 0) {
      return { x: 0, y: 0 };
    }

    cameraShakeState.timer = Math.max(0, cameraShakeState.timer - dt);
    const decay = cameraShakeState.timer / Math.max(0.001, cameraShakeState.duration);
    const amp = cameraShakeState.magnitude * decay;
    return {
      x: (Math.random() * 2 - 1) * amp,
      y: (Math.random() * 2 - 1) * amp
    };
  }

  let canvas = null;
  let ctx = null;
  let animFrameId = null;
  let lastTime = 0;
  let onStateChange = null;

  // Keyboard state
  const keysDown = new Set();

  // Pointer / Joystick state
  let joystickTouchId = null;
  let joystickVec = { x: 0, y: 0 };
  let canvasPointerDown = false;
  let canvasPointerWorld = null;

  // Active Game State
  const state = {
    levelNumber: 1,
    sector: C.getSector(1),
    playerX: 2.0,
    playerY: 2.0,
    targetX: 2.0,
    targetY: 2.0,
    cameraX: 1.5,
    cameraY: 1.5,
    playerRadius: 0.038,
    shields: 3,
    maxShields: 3,
    invulnerableTimer: 0,
    speedBoostTimer: 0,
    magnetTimer: 0,
    antiAsteroidTimer: 0,
    antiDroneTimer: 0,
    antiMineTimer: 0,
    freeWillTimer: 0,
    metacognitionTimer: 0,
    humilityTimer: 0,
    myelinTimer: 0,
    phaseShiftTimer: 0,
    plenitudeTimer: 0,
    peaceAuraTimer: 0,
    shieldBarrierTimer: 0,
    playerVelX: 0,
    playerVelY: 0,
    isInMentalMire: false,
    isObscurantismActive: false,
    activeSanctuaryFruit: null,
    sanctuaryProgress: 0,
    obstacles: [],
    relics: [],
    meditationFlames: [],
    meditationShields: [],
    powerUps: [],
    rescueTargets: [],
    infectedNeurons: [],
    virtueProjectiles: [],
    specialEffects: [],
    particles: [],
    floatingTexts: [],
    borderWarpEffects: [],
    PlayerTrail: [],
    targetsSavedCount: 0,
    targetsDestroyedCount: 0,
    totalTargetsCount: 0,
    neuronsPurifiedCount: 0,
    totalNeuronsCount: 0,
    purificationEnergy: 0,
    nearbyTargetNeuronId: null,
    isVirtueMenuOpen: false,
    obstacleTimeScale: 1.0,
    virtueCooldowns: {},
    collectedCount: 0,
    totalFruitRelicsCount: 1,
    isBrainBonusCollected: false,
    score: 0,
    isPaused: false,
    isMissionBriefingOpen: false,
    newUnlockedElements: [],
    isEndTargetsScoreDialogOpen: false,
    isLevelComplete: false,
    isGameOver: false,
    lastCollectedMeditation: null,
    newlyCollectedThisLevel: [],
    powerUpSpawnTimer: 6.0,
    virtueTouchCooldown: 0
  };

  function getMilestoneUnlocks(level) {
    const list = [];
    if (level === 1) {
      list.push(
        { emoji: "⚠️", title: "Relique Piège → 🔥 Décodage → 🛡️ Parole Bouclier", category: "Quête en 3 Étapes", desc: "Harmonisez la Relique du secteur pour démasquer la Situation-Piège (+100 pts), rejoignez la 🔥 Flamme pour Le Décodage (+50 pts), puis saisissez le 🛡️ Bouclier pour la Parole Bouclier (+50 pts).", color: "#00E5FF" },
        { emoji: "🧠", title: "Relique Cerveau (135 Fragments)", category: "Droit & Esprit Critique", desc: "Chaque secteur abrite un fragment de pensée libre, de droit ou de neurobiologie (+150 pts).", color: "#F43F5E" },
        { emoji: "✨", title: "Pensées Pures à Sauver", category: "Sauvetage (+10 / -20 pts)", desc: "Secourez les Étincelles de Lucidité avant que les obstacles ne les brisent (+10 pts & +10 Énergie).", color: "#38BDF8" },
        { emoji: "🦠", title: "Neurones Infectés & Remèdes", category: "Purification Synaptique", desc: "Cliquez sur votre sphère près d'un neurone corrompu (≥10 Énergie) pour projeter la vertu adaptée !", color: "#A855F7" }
      );
    }
    C.SimpleObstacleVariants.forEach(v => {
      if (v.minLevel === level && level > 1) {
        list.push({
          emoji: v.symbolEmoji,
          title: v.displayName,
          category: "Nouvel Obstacle Juridique / Cognitif",
          desc: v.definition,
          color: v.accentHex
        });
      }
    });
    Object.values(C.ObstacleTypes).forEach(o => {
      if (o.minLevel === level && level > 1) {
        list.push({
          emoji: "⚠️",
          title: o.displayName,
          category: "Archétype Complexe",
          desc: o.description,
          color: o.strokeHex
        });
      }
    });
    Object.values(C.NeuronCorruptionTypes).forEach(n => {
      if (n.minLevel === level && level > 1) {
        list.push({
          emoji: "🧬",
          title: n.displayName,
          category: "Nouvelle Corruption Neuronale",
          desc: `Symptôme : ${n.symptomLabel}. Remède idéal : ${C.VirtueRemedyTypes[n.idealRemedy].displayName}.`,
          color: n.corruptedColorHex
        });
      }
    });
    Object.values(C.VirtueRemedyTypes).forEach(r => {
      if (r.minLevel === level && level > 1) {
        list.push({
          emoji: r.emoji,
          title: r.displayName,
          category: "Nouveau Remède de la Sphère",
          desc: r.description,
          color: r.colorHex
        });
      }
    });
    Object.values(C.PowerUpTypes).forEach(p => {
      if (p.minLevel === level && level > 1) {
        list.push({
          emoji: p.iconLabel,
          title: p.displayName,
          category: "Nouveau Bonus Protecteur",
          desc: p.description,
          color: p.colorHex
        });
      }
    });
    return list;
  }

  function randomFarFromCenter(minDist = 0.35) {
    let x = 2.0, y = 2.0;
    for (let attempts = 0; attempts < 30; attempts++) {
      x = 0.22 + Math.random() * (WORLD_SIZE - 0.44);
      y = 0.22 + Math.random() * (WORLD_SIZE - 0.44);
      if (Math.hypot(x - 2.0, y - 2.0) >= minDist) break;
    }
    return { x, y };
  }

  function spawnMeditationFlame(med) {
    if (!med || med.id === undefined || med.id === null) return null;
    const existing = state.meditationFlames.find(f => String(f.medId) === String(med.id));
    if (existing) return existing;

    let bestX = 2.0, bestY = 2.0, bestDist = -1;
    for (let attempts = 0; attempts < 40; attempts++) {
      const cx = 0.28 + Math.random() * (WORLD_SIZE - 0.56);
      const cy = 0.28 + Math.random() * (WORLD_SIZE - 0.56);
      const distPlayer = Math.hypot(cx - state.playerX, cy - state.playerY);
      const farFromOtherFlames = state.meditationFlames.every(
        f => Math.hypot(cx - f.x, cy - f.y) >= 0.35
      );
      if (distPlayer >= 0.40 && distPlayer <= 0.85 && farFromOtherFlames) {
        bestX = cx;
        bestY = cy;
        bestDist = distPlayer;
        break;
      }
      if (bestDist < 0 || Math.abs(distPlayer - 0.55) < Math.abs(bestDist - 0.55)) {
        bestDist = distPlayer;
        bestX = cx;
        bestY = cy;
      }
    }

    const flame = {
      id: Date.now() + Math.random(),
      medId: med.id,
      meditation: med,
      x: bestX,
      y: bestY,
      radius: 0.028,
      phase: Math.random() * Math.PI * 2
    };
    state.meditationFlames.push(flame);
    spawnBurst(bestX, bestY, "#F97316", 14);
    notifyUI();
    return flame;
  }

  function drawMeditationFlame(ctx, sx, sy, fr, phase, nowSec) {
    const t = nowSec + phase;
    const swayTip = Math.sin(t * 6.4) * fr * 0.18 + Math.sin(t * 11.2) * fr * 0.06;
    const swayMid = Math.sin(t * 5.2 + 0.9) * fr * 0.10;
    const stretch = 1 + 0.08 * Math.sin(t * 7.4);
    const tipY = -fr * 1.32 * stretch;
    const baseY = fr * 0.56;

    ctx.save();
    ctx.translate(sx, sy);
    ctx.globalCompositeOperation = "lighter";

    // 1. Halo ambiant doux et discret (sans shadowBlur)
    const haloR = fr * 1.85 * (1 + 0.05 * Math.sin(t * 4.5));
    const halo = ctx.createRadialGradient(0, -fr * 0.12, fr * 0.08, 0, -fr * 0.12, haloR);
    halo.addColorStop(0, "rgba(255, 185, 70, 0.36)");
    halo.addColorStop(0.45, "rgba(249, 115, 22, 0.14)");
    halo.addColorStop(1, "rgba(249, 115, 22, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, -fr * 0.12, haloR, 0, Math.PI * 2);
    ctx.fill();

    // 2. Petite flammèche latérale dansante (aspect naturel)
    const wispSide = Math.sin(t * 4.6) >= 0 ? 1 : -1;
    const wispTipX = wispSide * fr * 0.34 + Math.cos(t * 8.2) * fr * 0.08;
    const wispTipY = -fr * 0.85 * stretch;
    ctx.beginPath();
    ctx.moveTo(wispSide * fr * 0.10, baseY * 0.72);
    ctx.quadraticCurveTo(wispSide * fr * 0.54, fr * 0.05, wispTipX, wispTipY);
    ctx.quadraticCurveTo(wispSide * fr * 0.22, -fr * 0.22, 0, baseY * 0.65);
    ctx.closePath();
    ctx.fillStyle = "rgba(249, 115, 22, 0.52)";
    ctx.fill();

    // 3. Langue principale élancée (dégradé vertical orange -> or)
    const outerGrad = ctx.createLinearGradient(0, baseY, 0, tipY);
    outerGrad.addColorStop(0, "rgba(234, 88, 12, 0.88)");
    outerGrad.addColorStop(0.42, "rgba(249, 115, 22, 0.92)");
    outerGrad.addColorStop(0.82, "rgba(251, 191, 36, 0.82)");
    outerGrad.addColorStop(1, "rgba(254, 240, 138, 0.40)");

    ctx.beginPath();
    ctx.moveTo(0, baseY);
    ctx.bezierCurveTo(-fr * 0.60, fr * 0.48, -fr * 0.56, -fr * 0.22, swayTip, tipY);
    ctx.bezierCurveTo(fr * 0.56, -fr * 0.22, fr * 0.60, fr * 0.48, 0, baseY);
    ctx.closePath();
    ctx.fillStyle = outerGrad;
    ctx.fill();

    // 4. Corps interne lumineux (ambre -> jaune crème)
    const midTipY = -fr * 0.86 * stretch;
    const innerGrad = ctx.createLinearGradient(0, baseY * 0.85, 0, midTipY);
    innerGrad.addColorStop(0, "rgba(251, 191, 36, 0.90)");
    innerGrad.addColorStop(0.55, "rgba(253, 224, 71, 0.95)");
    innerGrad.addColorStop(1, "rgba(254, 249, 195, 0.85)");

    ctx.beginPath();
    ctx.moveTo(0, baseY * 0.85);
    ctx.bezierCurveTo(-fr * 0.36, fr * 0.36, -fr * 0.33, -fr * 0.14, swayMid, midTipY);
    ctx.bezierCurveTo(fr * 0.33, -fr * 0.14, fr * 0.36, fr * 0.36, 0, baseY * 0.85);
    ctx.closePath();
    ctx.fillStyle = innerGrad;
    ctx.fill();

    // 5. Cœur incandescent (blanc chaud)
    ctx.beginPath();
    ctx.moveTo(0, baseY * 0.68);
    ctx.bezierCurveTo(-fr * 0.18, fr * 0.26, -fr * 0.15, -fr * 0.04, swayMid * 0.45, -fr * 0.34 * stretch);
    ctx.bezierCurveTo(fr * 0.15, -fr * 0.04, fr * 0.18, fr * 0.26, 0, baseY * 0.68);
    ctx.closePath();
    ctx.fillStyle = "rgba(255, 253, 235, 0.96)";
    ctx.fill();

    // 6. Base bleutée/cyan subtile (rappel de la combustion chaude & style NOÖRBIS)
    ctx.beginPath();
    ctx.ellipse(0, baseY * 0.78, fr * 0.22, fr * 0.10, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(56, 189, 248, 0.55)";
    ctx.fill();

    // 7. 5 micro-braises fines ascendantes
    for (let i = 0; i < 5; i++) {
      const life = (t * 0.55 + i * 0.20) % 1;
      const ex = Math.sin(t * 3.8 + i * 2.3) * fr * (0.22 + life * 0.28);
      const ey = fr * 0.12 - life * fr * 1.95;
      const eAlpha = Math.sin(life * Math.PI) * 0.85;
      ctx.fillStyle = i % 2 === 0
        ? `rgba(254, 240, 138, ${eAlpha.toFixed(2)})`
        : `rgba(251, 146, 60, ${eAlpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(ex, ey, Math.max(0.9, (1 - life) * 2.0), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function spawnShieldWord(med) {
    if (!med || med.id === undefined || med.id === null) return null;
    const existing = state.meditationShields.find(s => String(s.medId) === String(med.id));
    if (existing) return existing;

    let bestX = 2.0, bestY = 2.0, bestDist = -1;
    for (let attempts = 0; attempts < 45; attempts++) {
      const cx = 0.28 + Math.random() * (WORLD_SIZE - 0.56);
      const cy = 0.28 + Math.random() * (WORLD_SIZE - 0.56);
      const distPlayer = Math.hypot(cx - state.playerX, cy - state.playerY);
      const farFromFlames = state.meditationFlames.every(
        f => Math.hypot(cx - f.x, cy - f.y) >= 0.35
      );
      const farFromShields = state.meditationShields.every(
        s => Math.hypot(cx - s.x, cy - s.y) >= 0.35
      );
      if (distPlayer >= 0.42 && distPlayer <= 0.90 && farFromFlames && farFromShields) {
        bestX = cx;
        bestY = cy;
        bestDist = distPlayer;
        break;
      }
      if (bestDist < 0 || Math.abs(distPlayer - 0.60) < Math.abs(bestDist - 0.60)) {
        bestDist = distPlayer;
        bestX = cx;
        bestY = cy;
      }
    }

    const shieldEntity = {
      id: Date.now() + Math.random(),
      medId: med.id,
      meditation: med,
      x: bestX,
      y: bestY,
      radius: 0.032,
      phase: Math.random() * Math.PI * 2
    };
    state.meditationShields.push(shieldEntity);
    spawnBurst(bestX, bestY, "#10B981", 16);
    spawnBurst(bestX, bestY, "#38BDF8", 10);
    notifyUI();
    return shieldEntity;
  }

  function drawShieldWord(ctx, sx, sy, sr, phase, nowSec) {
    const t = nowSec + phase;
    const bobY = Math.sin(t * 3.8) * sr * 0.14;
    const pulse = 1 + 0.06 * Math.sin(t * 4.6);
    const s = sr * pulse;

    ctx.save();
    ctx.translate(sx, sy + bobY);

    // 1. Halo cristallin émeraude / cyan (lighter, sans shadowBlur)
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const haloR = s * 2.05;
    const halo = ctx.createRadialGradient(0, 0, s * 0.12, 0, 0, haloR);
    halo.addColorStop(0, "rgba(110, 231, 183, 0.48)");
    halo.addColorStop(0.48, "rgba(16, 185, 129, 0.20)");
    halo.addColorStop(1, "rgba(6, 78, 59, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, haloR, 0, Math.PI * 2);
    ctx.fill();

    // Anneau runique orbital discret
    ctx.rotate(t * 0.9);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
    ctx.lineWidth = 1.4;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, s * 1.38, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Tracé héraldique du Bouclier
    const traceShieldPath = (scale) => {
      const r = s * scale;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.12);
      ctx.quadraticCurveTo(r * 0.52, -r * 0.96, r * 0.92, -r * 0.68);
      ctx.bezierCurveTo(r * 0.96, r * 0.06, r * 0.64, r * 0.72, 0, r * 1.18);
      ctx.bezierCurveTo(-r * 0.64, r * 0.72, -r * 0.96, r * 0.06, -r * 0.92, -r * 0.68);
      ctx.quadraticCurveTo(-r * 0.52, -r * 0.96, 0, -r * 1.12);
      ctx.closePath();
    };

    // 2. Corps du bouclier en volume 3D
    traceShieldPath(1.0);
    const bodyGrad = ctx.createLinearGradient(-s * 0.85, -s * 1.0, s * 0.85, s * 1.1);
    bodyGrad.addColorStop(0, "#ECFDF5");
    bodyGrad.addColorStop(0.28, "#34D399");
    bodyGrad.addColorStop(0.68, "#059669");
    bodyGrad.addColorStop(1, "#064E3B");
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // 3. Bordure extérieure brillante émeraude-cyan
    ctx.strokeStyle = "#A7F3D0";
    ctx.lineWidth = 2.0;
    ctx.stroke();

    // 4. Facette interne sombre pour la profondeur 3D + reflet balayant
    ctx.save();
    traceShieldPath(0.76);
    const innerGrad = ctx.createRadialGradient(-s * 0.22, -s * 0.30, s * 0.08, 0, 0, s * 0.95);
    innerGrad.addColorStop(0, "#10B981");
    innerGrad.addColorStop(0.55, "#065F46");
    innerGrad.addColorStop(1, "#022C22");
    ctx.fillStyle = innerGrad;
    ctx.fill();
    ctx.clip();

    // Reflet diagonal glissant sur le bouclier
    const sweep = (((t * 0.75) % 2) - 1) * s * 2.2;
    ctx.globalCompositeOperation = "lighter";
    ctx.rotate(-0.55);
    ctx.fillStyle = "rgba(255, 255, 255, 0.36)";
    ctx.fillRect(sweep - s * 0.20, -s * 1.4, s * 0.26, s * 2.8);
    ctx.restore();

    // 5. Liseré intérieur cyan
    traceShieldPath(0.76);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.72)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // 6. Étoile de lucidité sculptée au centre du bouclier
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const starOut = s * 0.44;
    const starIn = s * 0.14;
    ctx.beginPath();
    for (let k = 0; k < 4; k++) {
      const a0 = (k * Math.PI) / 2;
      const aMid = a0 + Math.PI / 4;
      const xTip = Math.cos(a0) * starOut;
      const yTip = Math.sin(a0) * starOut;
      const xIn = Math.cos(aMid) * starIn;
      const yIn = Math.sin(aMid) * starIn;
      if (k === 0) ctx.moveTo(xTip, yTip);
      else ctx.lineTo(xTip, yTip);
      ctx.lineTo(xIn, yIn);
    }
    ctx.closePath();
    ctx.fillStyle = "rgba(236, 253, 245, 0.96)";
    ctx.fill();
    ctx.restore();

    // 7. 4 particules cristallines émeraude/cyan ascendantes
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 4; i++) {
      const life = (t * 0.48 + i * 0.25) % 1;
      const px = Math.sin(t * 3.2 + i * 2.1) * s * (0.35 + life * 0.45);
      const py = s * 0.25 - life * s * 1.95;
      const pAlpha = Math.sin(life * Math.PI) * 0.85;
      ctx.fillStyle = i % 2 === 0
        ? `rgba(167, 243, 208, ${pAlpha.toFixed(2)})`
        : `rgba(56, 189, 248, ${pAlpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px, py, Math.max(1.0, (1 - life) * 2.2), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.restore();
  }

  function spawnObstacle(id, level, speedMult) {
    const pos = randomFarFromCenter(0.42);
    const baseSpeed = (0.14 + Math.random() * 0.14) * speedMult;

    // Determine archetype
    const unlockedArchetypes = ["ASTEROID", "LASER_DRONE", "PULSAR_MINE"];
    if (level >= 20) unlockedArchetypes.push("CONFORMISM_SWARM");
    if (level >= 40) unlockedArchetypes.push("DOGMATIC_PRISM");
    if (level >= 60) unlockedArchetypes.push("OBSCURANTISM_VEIL");
    if (level >= 80) unlockedArchetypes.push("MENTAL_MIRE");
    if (level >= 100) unlockedArchetypes.push("NARCISSUS_MIRROR");

    let type = unlockedArchetypes[id % unlockedArchetypes.length];
    if (id < 3) type = ["ASTEROID", "LASER_DRONE", "PULSAR_MINE"][id % 3];

    // Prisme Dogmatique : trajectoire strictement orthogonale (0°, 90°, 180°, 270°)
    const cardinalAngles = [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2];
    const angle = type === "DOGMATIC_PRISM"
      ? cardinalAngles[id % 4]
      : Math.random() * Math.PI * 2;

    let variant = null;
    if (type === "ASTEROID" || type === "LASER_DRONE" || type === "PULSAR_MINE") {
      const matchingVariants = C.SimpleObstacleVariants.filter(
        v => v.baseArchetype === type && v.minLevel <= level
      );
      if (matchingVariants.length > 0) {
        variant = matchingVariants[(id + level) % matchingVariants.length];
      }
    }

    const radius = type === "MENTAL_MIRE" ? 0.11 : type === "OBSCURANTISM_VEIL" ? 0.09 : 0.036 + (id % 3) * 0.008;

    return {
      id,
      x: pos.x,
      y: pos.y,
      vx: Math.cos(angle) * baseSpeed,
      vy: Math.sin(angle) * baseSpeed,
      baseSpeed,
      baseRadius: radius,
      heading: angle,
      dashTimer: 0.55 + (id % 5) * 0.3,
      stasisTimer: 0,
      slowTimer: 0,
      phaseHarvestCooldown: 0,
      radius,
      type,
      variant,
      rotation: type === "DOGMATIC_PRISM" ? ((id % 4) * 90) : Math.random() * 360,
      rotationSpeed: type === "DOGMATIC_PRISM" ? 0 : (Math.random() - 0.5) * 90,
      phase: Math.random() * Math.PI * 2
    };
  }

  function spawnPowerUp(id, level) {
    const unlocked = Object.values(C.PowerUpTypes).filter(p => p.minLevel <= level);
    const chosen = unlocked[Math.floor(Math.random() * unlocked.length)] || C.PowerUpTypes.SHIELD;
    const pos = randomFarFromCenter(0.28);
    return {
      id,
      x: pos.x,
      y: pos.y,
      radius: 0.034,
      type: chosen.id,
      phase: Math.random() * Math.PI * 2
    };
  }

  const MAX_PARTICLES = 90;
  const MAX_FLOATING_TEXTS = 18;
  let energyRegenAccumulator = 0;
  let myelinEnergyAccumulator = 0;

  function initLevel(levelNumber, appState, skipBriefing = false) {
    if (typeof A.silenceProximity === "function") A.silenceProximity();
    const clamped = Math.max(1, Math.min(135, levelNumber));
    const sector = C.getSector(clamped);

    const collectedIdsSet = new Set(
      appState && Array.isArray(appState.collectedItems)
        ? appState.collectedItems.map(i => i.id)
        : []
    );
    if (typeof C.syncCollectedFragments === "function") {
      C.syncCollectedFragments(collectedIdsSet);
    }
    const assignedIdsInLevel = new Set();

    state.levelNumber = clamped;
    state.sector = sector;
    state.playerX = 2.0;
    state.playerY = 2.0;
    state.targetX = 2.0;
    state.targetY = 2.0;
    state.cameraX = 1.5;
    state.cameraY = 1.5;
    state.playerVelX = 0;
    state.playerVelY = 0;
    state.maxShields = appState ? appState.maxShields : 3;
    state.shields = state.maxShields;
    state.invulnerableTimer = 0;
    state.speedBoostTimer = 0;
    state.magnetTimer = 0;
    state.antiAsteroidTimer = 0;
    state.antiDroneTimer = 0;
    state.antiMineTimer = 0;
    state.freeWillTimer = 0;
    state.metacognitionTimer = 0;
    state.humilityTimer = 0;
    state.myelinTimer = 0;
    state.phaseShiftTimer = 0;
    state.plenitudeTimer = 0;
    state.peaceAuraTimer = 0;
    state.shieldBarrierTimer = 0;
    state.isInMentalMire = false;
    state.activeSanctuaryFruit = null;
    state.sanctuaryProgress = 0;
    state.virtueProjectiles.length = 0;
    state.specialEffects.length = 0;
    state.particles.length = 0;
    state.floatingTexts.length = 0;
    state.borderWarpEffects.length = 0;
    state.PlayerTrail.length = 0;
    state.collectedCount = 0;
    state.totalFruitRelicsCount = 1;
    state.isBrainBonusCollected = false;
    state.score = 0;
    state.isPaused = false;
    state.isVirtueMenuOpen = false;
    state.obstacleTimeScale = 1.0;
    state.virtueCooldowns = {};
    state.isEndTargetsScoreDialogOpen = false;
    state.isLevelComplete = false;
    state.isGameOver = false;
    state.lastCollectedMeditation = null;
    state.newlyCollectedThisLevel = [];
    state.virtueTouchCooldown = 0;
    energyRegenAccumulator = 0;
    myelinEnergyAccumulator = 0;

    // Aucune flamme ni bouclier au démarrage : ils apparaissent en chaîne (Relique -> Flamme -> Bouclier)
    state.meditationFlames = [];
    state.meditationShields = [];

    // Relics: 1 Relique Situation-Piège signature du secteur + 1 Relique Cerveau (quadrants opposés)
    state.relics = [];
    const quadrantOffsets = [
      { x: 0.85, y: 0.85 },
      { x: 3.15, y: 0.85 },
      { x: 3.15, y: 3.15 },
      { x: 0.85, y: 3.15 }
    ];
    const trapQuadIdx = (clamped - 1) % 4;
    const brainQuadIdx = (trapQuadIdx + 2) % 4;
    const qTrap = quadrantOffsets[trapQuadIdx];
    const fruitName = sector.fruits[0] || "La paix";
    const preAssignedMed =
      (typeof C.getTrapForLevel === "function" ? C.getTrapForLevel(clamped) : null) ||
      C.getNextMeditationForFruit(fruitName, collectedIdsSet, clamped, assignedIdsInLevel);
    if (preAssignedMed && typeof preAssignedMed.id === "number") {
      assignedIdsInLevel.add(preAssignedMed.id);
    }
    state.relics.push({
      id: 0,
      x: Math.max(0.25, Math.min(WORLD_SIZE - 0.25, qTrap.x + (Math.random() - 0.5) * 0.7)),
      y: Math.max(0.25, Math.min(WORLD_SIZE - 0.25, qTrap.y + (Math.random() - 0.5) * 0.7)),
      radius: 0.044,
      sanctuaryRadius: 0.20,
      harmonizationProgress: 0,
      fruitName: preAssignedMed ? preAssignedMed.situation : fruitName,
      assignedMeditation: preAssignedMed || null,
      isCollected: false,
      isBrainBonus: false
    });
    state.totalFruitRelicsCount = 1;

    const qb = quadrantOffsets[brainQuadIdx];
    const levelRec = appState && appState.levelRecords ? appState.levelRecords[clamped] : null;
    const alreadyGotBrainInThisLevel = Boolean(levelRec && levelRec.brainBonusCollected);

    const uncollectedBrainFrag = !alreadyGotBrainInThisLevel
      ? (typeof C.getUncollectedBrainBonusForLevel === "function"
          ? C.getUncollectedBrainBonusForLevel(clamped, collectedIdsSet, assignedIdsInLevel)
          : C.getBrainBonusForLevel(clamped))
      : null;
    if (uncollectedBrainFrag && !collectedIdsSet.has(uncollectedBrainFrag.id)) {
      assignedIdsInLevel.add(uncollectedBrainFrag.id);
      const formattedBrain = typeof C.formatBrainMeditation === "function"
        ? C.formatBrainMeditation(uncollectedBrainFrag)
        : {
            id: uncollectedBrainFrag.id,
            fruit: `🧠 ${uncollectedBrainFrag.categoryLabel}`,
            situation: `${uncollectedBrainFrag.emoji} ${uncollectedBrainFrag.title}`,
            reference: uncollectedBrainFrag.scientificRef,
            content: `${uncollectedBrainFrag.content}\n\n💡 Clé neuro-juridique : ${uncollectedBrainFrag.takeaway}`,
            reflection: uncollectedBrainFrag.takeaway
          };
      state.relics.push({
        id: 99,
        x: Math.max(0.25, Math.min(WORLD_SIZE - 0.25, qb.x + (Math.random() - 0.5) * 0.7)),
        y: Math.max(0.25, Math.min(WORLD_SIZE - 0.25, qb.y + (Math.random() - 0.5) * 0.7)),
        radius: 0.046,
        sanctuaryRadius: 0.20,
        harmonizationProgress: 0,
        fruitName: `🧠 ${uncollectedBrainFrag.title}`,
        assignedMeditation: formattedBrain,
        isCollected: false,
        isBrainBonus: true
      });
    } else {
      // Les 135 fragments Cerveau ont tous été collectés : aucun doublon proposé
      state.isBrainBonusCollected = true;
    }

    // Rescue Targets: 3 base + 1 every 2 levels
    const targetCount = 3 + Math.floor((clamped - 1) / 2);
    const targetTypes = Object.keys(C.RescueTargetTypes);
    state.rescueTargets = [];
    for (let i = 0; i < targetCount; i++) {
      const pos = randomFarFromCenter(0.30);
      const angle = Math.random() * Math.PI * 2;
      const tType = targetTypes[i % targetTypes.length];
      state.rescueTargets.push({
        id: i,
        x: pos.x,
        y: pos.y,
        vx: Math.cos(angle) * 0.055,
        vy: Math.sin(angle) * 0.055,
        radius: 0.030,
        type: tType,
        isSaved: false,
        isDestroyed: false,
        protectedTimer: 0,
        phase: Math.random() * Math.PI * 2
      });
    }
    state.targetsSavedCount = 0;
    state.targetsDestroyedCount = 0;
    state.totalTargetsCount = targetCount;

    // Infected Neurons: 2 base + 1 every 10 levels
    const neuronCount = 2 + Math.floor((clamped - 1) / 10);
    const unlockedCorruptions = Object.values(C.NeuronCorruptionTypes).filter(c => c.minLevel <= clamped);
    state.infectedNeurons = [];
    for (let i = 0; i < neuronCount; i++) {
      const pos = randomFarFromCenter(0.45);
      const corr = unlockedCorruptions[i % unlockedCorruptions.length];
      state.infectedNeurons.push({
        id: i + 1,
        x: pos.x,
        y: pos.y,
        radius: 0.052,
        corruptionType: corr.id,
        purificationProgress: 0,
        isPurified: false,
        spinAngle: 0,
        phase: Math.random() * Math.PI * 2
      });
    }
    state.neuronsPurifiedCount = 0;
    state.totalNeuronsCount = neuronCount;
    state.purificationEnergy = 10; // Start with 10 energy so player can test remedies early
    state.nearbyTargetNeuronId = null;

    // Obstacles
    state.obstacles = [];
    for (let i = 0; i < sector.obstacleCount; i++) {
      state.obstacles.push(spawnObstacle(i, clamped, sector.obstacleSpeed));
    }

    // Initial Power-Ups
    state.powerUps = [];
    for (let i = 0; i < 4; i++) {
      state.powerUps.push(spawnPowerUp(i, clamped));
    }

    // Check milestone unlocks
    const unlocks = getMilestoneUnlocks(clamped);
    state.newUnlockedElements = unlocks;
    state.isMissionBriefingOpen = skipBriefing ? false : unlocks.length > 0;

    notifyUI();
  }

  function spawnBurst(x, y, colorHex, count = 14) {
    const allowed = Math.min(count, Math.max(4, MAX_PARTICLES - state.particles.length));
    for (let i = 0; i < allowed; i++) {
      const angle = (Math.PI * 2 * i) / allowed + (Math.random() - 0.5) * 0.3;
      const speed = 0.08 + Math.random() * 0.26;
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2.5 + Math.random() * 3.5,
        alpha: 1.0,
        color: colorHex
      });
    }
  }

  function addFloatingText(x, y, text, colorHex) {
    if (state.floatingTexts.length >= MAX_FLOATING_TEXTS) {
      state.floatingTexts.shift();
    }
    state.floatingTexts.push({
      x,
      y,
      text,
      color: colorHex,
      alpha: 1.0,
      vy: -0.12
    });
  }

  function getObstacleBottomLabel(o) {
    if (!o) return "";
    if (o.type === "MENTAL_MIRE") return "🕸️ Marécage Mental";
    if (o.type === "OBSCURANTISM_VEIL") return "🌑 Voile d'Obscurantisme";
    if (o.variant && o.variant.shortLabel) return o.variant.shortLabel;
    const arch = C.ObstacleTypes[o.type];
    return arch ? arch.displayName : "Obstacle";
  }

  function spawnKillLabelGrowFade(wx, wy, worldRadius, labelText, colorHex) {
    if (!labelText) return;
    if (state.floatingTexts.length >= MAX_FLOATING_TEXTS) {
      state.floatingTexts.shift();
    }
    state.floatingTexts.push({
      x: wx,
      y: wy + (worldRadius || 0.04) + 0.022,
      text: labelText,
      color: colorHex || "#F8FAFC",
      alpha: 1.0,
      vy: 0.014,
      isKillLabelGrow: true,
      scale: 1.0,
      maxScale: 2.35,
      age: 0,
      duration: 0.95
    });
  }

  function checkLevelCompletion(appCallbacks) {
    if (state.isLevelComplete || state.isEndTargetsScoreDialogOpen || state.isGameOver) {
      return false;
    }

    // Condition de victoire : Relique Piège + Flamme (Décodage) + Parole Bouclier récupérés, neurones purifiés et pensées pures résolues
    let remainingFruitRelics = 0;
    for (let i = 0; i < state.relics.length; i++) {
      if (!state.relics[i].isBrainBonus && !state.relics[i].isCollected) {
        remainingFruitRelics++;
      }
    }

    let remainingUnpurifiedNeurons = 0;
    for (let i = 0; i < state.infectedNeurons.length; i++) {
      if (!state.infectedNeurons[i].isPurified) {
        remainingUnpurifiedNeurons++;
      }
    }

    const allFruitRelicsDone =
      remainingFruitRelics === 0 || state.collectedCount >= (state.totalFruitRelicsCount || 1);
    const allTargetsResolved =
      state.rescueTargets.length === 0 ||
      (state.targetsSavedCount + state.targetsDestroyedCount) >= state.totalTargetsCount;
    const allNeuronsPurified =
      remainingUnpurifiedNeurons === 0 ||
      state.neuronsPurifiedCount >= state.totalNeuronsCount;
    const allFlamesCollected =
      !Array.isArray(state.meditationFlames) || state.meditationFlames.length === 0;
    const allShieldsCollected =
      !Array.isArray(state.meditationShields) || state.meditationShields.length === 0;

    if (allFruitRelicsDone && allTargetsResolved && allNeuronsPurified && allFlamesCollected && allShieldsCollected) {
      const readerModal = document.getElementById("modal-meditation-reader");
      const isReaderModalOpen = Boolean(readerModal && readerModal.classList.contains("open"));

      if (state.lastCollectedMeditation && isReaderModalOpen) {
        // Attend que le joueur ferme la fenêtre de méditation
        return false;
      }

      state.lastCollectedMeditation = null;
      state.isVirtueMenuOpen = false;
      state.isEndTargetsScoreDialogOpen = true;
      notifyUI();
      if (appCallbacks && appCallbacks.onTriggerEndMissionTally) {
        appCallbacks.onTriggerEndMissionTally();
      }
      return true;
    }
    return false;
  }

  function getAvailableVirtues() {
    return Object.values(C.VirtueRemedyTypes).filter(r => r.minLevel <= state.levelNumber);
  }

  function getAvailableVirtueIdsSet() {
    return new Set(getAvailableVirtues().map(r => r.id));
  }

  function isVirtueInListForNeuron(neuron, availableVirtueIds) {
    if (!neuron || neuron.isPurified) return false;
    const corr = C.NeuronCorruptionTypes[neuron.corruptionType];
    if (!corr) return false;
    const ids = availableVirtueIds || getAvailableVirtueIdsSet();
    return ids.has(corr.idealRemedy) ||
      (Array.isArray(corr.partialRemedies) && corr.partialRemedies.some(id => ids.has(id)));
  }

  function isVirtueInListForObstacle(obs, availableVirtueIds) {
    if (!obs) return false;
    const ids = availableVirtueIds || getAvailableVirtueIdsSet();
    if (obs.type === "DOGMATIC_PRISM") {
      return ids.has("VERITE_DISCERNEMENT") || ids.has("PLASTICITE_RECADRAGE");
    }
    if (obs.type === "OBSCURANTISM_VEIL") {
      return ids.has("VERITE_DISCERNEMENT") || ids.has("RESONANCE_GAMMA");
    }
    if (obs.type === "MENTAL_MIRE") {
      return ids.has("ELAN_ACTION");
    }
    if (obs.type === "NARCISSUS_MIRROR") {
      return ids.has("PLASTICITE_RECADRAGE") || ids.has("VERITE_DISCERNEMENT");
    }
    return false;
  }

  function getNearbyVirtueTarget(maxNeuronDist = 0.55, maxObstacleDist = 0.50) {
    const availableIds = getAvailableVirtueIdsSet();
    let bestNeuron = null;
    let bestNDist = maxNeuronDist;
    for (let i = 0; i < state.infectedNeurons.length; i++) {
      const n = state.infectedNeurons[i];
      if (!n.isPurified && isVirtueInListForNeuron(n, availableIds)) {
        const d = Math.hypot(n.x - state.playerX, n.y - state.playerY);
        if (d <= bestNDist) {
          bestNDist = d;
          bestNeuron = n;
        }
      }
    }
    if (bestNeuron) {
      return { kind: "NEURON", entity: bestNeuron, dist: bestNDist };
    }

    let bestObs = null;
    let bestODist = maxObstacleDist;
    for (let i = 0; i < state.obstacles.length; i++) {
      const o = state.obstacles[i];
      if (isVirtueInListForObstacle(o, availableIds)) {
        const d = Math.hypot(o.x - state.playerX, o.y - state.playerY);
        if (d <= bestODist) {
          bestODist = d;
          bestObs = o;
        }
      }
    }
    if (bestObs) {
      return { kind: "OBSTACLE", entity: bestObs, dist: bestODist };
    }
    return null;
  }

  function canOpenVirtueMenu() {
    return getNearbyVirtueTarget() !== null;
  }

  function tryOpenVirtueMenu() {
    const target = getNearbyVirtueTarget();
    if (!target) {
      state.isVirtueMenuOpen = false;
      notifyUI();
      return false;
    }
    if (target.kind === "NEURON") {
      state.nearbyTargetNeuronId = target.entity.id;
    }
    if (state.purificationEnergy < 10) {
      state.purificationEnergy = 10;
    }
    state.isVirtueMenuOpen = true;
    canvasPointerDown = false;
    canvasPointerWorld = null;
    joystickVec.x = 0;
    joystickVec.y = 0;
    notifyUI();
    return true;
  }

  function closeVirtueMenu() {
    state.isVirtueMenuOpen = false;
    state.virtueTouchCooldown = 1.6;
    notifyUI();
  }

  const VIRTUE_COOLDOWN_SECONDS = 5.0;

  function getVirtueCooldownRemaining(remedyId) {
    if (!state.virtueCooldowns) return 0;
    return Math.max(0, state.virtueCooldowns[remedyId] || 0);
  }

  function getVirtueCooldownDuration() {
    return VIRTUE_COOLDOWN_SECONDS;
  }

  function fireVirtueRemedy(remedyId) {
    const availableIds = getAvailableVirtueIdsSet();
    if (!availableIds.has(remedyId)) return false;
    if (getVirtueCooldownRemaining(remedyId) > 0) return false;
    const remedy = C.VirtueRemedyTypes[remedyId];
    if (!remedy) return false;
    if (state.purificationEnergy < 10) {
      state.purificationEnergy = 10;
    }

    // Find nearest unpurified neuron or targetable complex obstacle whose virtue is in the list
    let bestTarget = null;
    let bestDist = 0.75;

    if (state.nearbyTargetNeuronId !== null) {
      const pinned = state.infectedNeurons.find(n => n.id === state.nearbyTargetNeuronId && !n.isPurified);
      if (pinned && isVirtueInListForNeuron(pinned, availableIds)) {
        bestTarget = { kind: "NEURON", id: pinned.id, x: pinned.x, y: pinned.y };
      }
    }

    if (!bestTarget) {
      for (let i = 0; i < state.infectedNeurons.length; i++) {
        const n = state.infectedNeurons[i];
        if (!n.isPurified && isVirtueInListForNeuron(n, availableIds)) {
          const d = Math.hypot(n.x - state.playerX, n.y - state.playerY);
          if (d < bestDist) {
            bestDist = d;
            bestTarget = { kind: "NEURON", id: n.id, x: n.x, y: n.y };
          }
        }
      }
    }

    if (!bestTarget) {
      for (let i = 0; i < state.obstacles.length; i++) {
        const o = state.obstacles[i];
        if (isVirtueInListForObstacle(o, availableIds)) {
          const d = Math.hypot(o.x - state.playerX, o.y - state.playerY);
          if (d < bestDist) {
            bestDist = d;
            bestTarget = { kind: "OBSTACLE", id: o.id, x: o.x, y: o.y };
          }
        }
      }
    }

    if (!bestTarget) return false;

    state.purificationEnergy = Math.max(0, state.purificationEnergy - 10);
    if (!state.virtueCooldowns) state.virtueCooldowns = {};
    state.virtueCooldowns[remedyId] = VIRTUE_COOLDOWN_SECONDS;
    state.isVirtueMenuOpen = false;
    state.virtueTouchCooldown = 1.2;
    A.playVirtueProjectile();

    state.virtueProjectiles.push({
      id: Date.now() + Math.random(),
      x: state.playerX,
      y: state.playerY,
      targetKind: bestTarget.kind,
      targetId: bestTarget.id,
      remedyId: remedy.id,
      word: remedy.word,
      colorHex: remedy.colorHex,
      speed: 1.15
    });

    notifyUI();
    return true;
  }

  function spawnSpecialEffect(kind, x, y, colorHex, maxRadius = 0.36, duration = 0.9, extra = {}) {
    if (state.specialEffects.length >= 24) {
      state.specialEffects.shift();
    }
    state.specialEffects.push({
      kind,
      x,
      y,
      x2: extra.x2 !== undefined ? extra.x2 : x,
      y2: extra.y2 !== undefined ? extra.y2 : y,
      colorHex: colorHex || "#00E5FF",
      secondaryHex: extra.secondaryHex || "#FFFFFF",
      maxRadius,
      duration,
      age: 0
    });
  }

  function purifyNeuronEntity(neuronIndex, points, labelText, colorHex, appCallbacks) {
    const n = state.infectedNeurons[neuronIndex];
    if (!n) return;
    const corr = C.NeuronCorruptionTypes[n.corruptionType];
    if (corr && corr.symptomLabel) {
      // Le nom de l'affect négatif écrit sous le neurone grossit puis disparaît quand il est purifié
      spawnKillLabelGrowFade(n.x, n.y, n.radius, corr.symptomLabel, corr.corruptedColorHex || colorHex);
    }
    n.purificationProgress = 1.0;
    n.isPurified = true;
    n.spinAngle = n.spinAngle || 0;
    state.neuronsPurifiedCount = Math.min(state.totalNeuronsCount, state.neuronsPurifiedCount + 1);
    state.score += points;
    spawnBurst(n.x, n.y, colorHex, 20);
    addFloatingText(n.x, n.y, labelText, colorHex);
    // Le neurone purifié reste visible sur la carte principale, tourne sur lui-même et disparaît de la mini-carte
    if (appCallbacks && appCallbacks.onPositiveThoughtEarned) {
      appCallbacks.onPositiveThoughtEarned(1);
    }
  }

  /// Effets spéciaux propres à chacune des 11 Vertus lors de leur impact
  function triggerVirtueSpecialEffect(remedyId, originX, originY, appCallbacks) {
    switch (remedyId) {
      case "PAIX": {
        // 1. PAIX (🕊️) : Onde de Colombe qui repousse et ralentit de 50% les obstacles proches + 3.5s d'Aura de Paix
        spawnSpecialEffect("PEACE_RIPPLE", originX, originY, "#00E5FF", 0.48, 1.05, { secondaryHex: "#E0F2FE" });
        state.peaceAuraTimer = Math.max(state.peaceAuraTimer, 3.5);
        for (let j = 0; j < state.obstacles.length; j++) {
          const o = state.obstacles[j];
          const dx = o.x - originX;
          const dy = o.y - originY;
          const d = Math.hypot(dx, dy);
          if (d < 0.48 && d > 0.001) {
            o.vx = Math.abs(o.baseSpeed || 0.16) * Math.sign(dx);
            o.vy = Math.abs(o.baseSpeed || 0.16) * Math.sign(dy);
            o.slowTimer = Math.max(o.slowTimer || 0, 5.0);
          }
        }
        addFloatingText(originX, originY - 0.05, "🕊️ Onde de Paix (Ralentissement)", "#00E5FF");
        break;
      }
      case "JOIE": {
        // 2. JOIE (☀️) : Éruption Solaire à 12 rayons qui attire les Pensées Pures proches et donne +15 Énergie
        spawnSpecialEffect("SOLAR_FLARE", originX, originY, "#FBBF24", 0.50, 1.0, { secondaryHex: "#FEF08A" });
        state.purificationEnergy += 15;
        for (let j = 0; j < state.rescueTargets.length; j++) {
          const t = state.rescueTargets[j];
          const dx = state.playerX - t.x;
          const dy = state.playerY - t.y;
          const d = Math.hypot(dx, dy);
          if (d < 0.70 && d > 0.01) {
            t.x += (dx / d) * 0.18;
            t.y += (dy / d) * 0.18;
          }
        }
        addFloatingText(originX, originY - 0.05, "☀️ Rayonnement de Joie (+15 ⚡)", "#FBBF24");
        break;
      }
      case "MAITRISE_DE_SOI": {
        // 3. MAITRISE_DE_SOI (🌿) : Champ Hexagonal cristallin qui fige sur place les obstacles proches pendant 4.5s
        spawnSpecialEffect("STASIS_HEX", originX, originY, "#A855F7", 0.52, 1.15, { secondaryHex: "#E9D5FF" });
        let frozenCount = 0;
        for (let j = 0; j < state.obstacles.length; j++) {
          const o = state.obstacles[j];
          if (Math.hypot(o.x - originX, o.y - originY) < 0.55) {
            o.stasisTimer = Math.max(o.stasisTimer || 0, 4.5);
            frozenCount++;
          }
        }
        addFloatingText(originX, originY - 0.05, `🌿 Stase de Tempérance (${frozenCount} figés)`, "#C084FC");
        break;
      }
      case "AMOUR": {
        // 4. AMOUR (💖) : Onde Cardiaque qui restaure +1 Cœur (ou +40 pts) et protège les Pensées Pures proches pendant 7s
        spawnSpecialEffect("HEART_WAVE", originX, originY, "#F43F5E", 0.50, 1.1, { secondaryHex: "#FDA4AF" });
        if (state.shields < state.maxShields) {
          state.shields += 1;
          addFloatingText(state.playerX, state.playerY - 0.05, "💖 Grâce d'Amour (+1 Cœur)", "#F43F5E");
        } else {
          state.score += 40;
          addFloatingText(originX, originY - 0.05, "💖 Plénitude d'Amour (+40 pts)", "#F43F5E");
        }
        for (let j = 0; j < state.rescueTargets.length; j++) {
          state.rescueTargets[j].protectedTimer = Math.max(state.rescueTargets[j].protectedTimer || 0, 7.0);
        }
        break;
      }
      case "VERITE_DISCERNEMENT": {
        // 5. VERITE_DISCERNEMENT (⚖️) : Croix Laser de Vérité qui dissout un Prisme/Voile/Miroir proche et active le Phare Sonar (6s)
        spawnSpecialEffect("TRUTH_BEAM", originX, originY, "#10B981", 0.55, 1.0, { secondaryHex: "#A7F3D0" });
        state.metacognitionTimer = Math.max(state.metacognitionTimer, 6.0);
        for (let j = state.obstacles.length - 1; j >= 0; j--) {
          const o = state.obstacles[j];
          if (
            (o.type === "DOGMATIC_PRISM" || o.type === "OBSCURANTISM_VEIL" || o.type === "NARCISSUS_MIRROR") &&
            Math.hypot(o.x - originX, o.y - originY) < 0.65
          ) {
            spawnBurst(o.x, o.y, "#10B981", 14);
            spawnKillLabelGrowFade(o.x, o.y, o.radius, getObstacleBottomLabel(o), "#10B981");
            if (typeof A.playObstacleDestroyed === "function") {
              A.playObstacleDestroyed(o.type, (o.x - state.playerX) * 2);
            }
            state.obstacles.splice(j, 1);
            state.score += 50;
            break;
          }
        }
        addFloatingText(originX, originY - 0.05, "⚖️ Lumière de Vérité (Sonar 6s)", "#10B981");
        break;
      }
      case "REGULATION_SOUFFLE": {
        // 6. REGULATION_SOUFFLE (🌬️) : Vortex Éolien qui balaye au loin tous les obstacles dans un rayon de 0.60 + Boost Vitesse 4.5s
        spawnSpecialEffect("WIND_SPIRAL", originX, originY, "#38BDF8", 0.58, 1.05, { secondaryHex: "#BAE6FD" });
        state.speedBoostTimer = Math.max(state.speedBoostTimer, 4.5);
        for (let j = 0; j < state.obstacles.length; j++) {
          const o = state.obstacles[j];
          const dx = o.x - originX;
          const dy = o.y - originY;
          const d = Math.hypot(dx, dy);
          if (d < 0.60 && d > 0.001) {
            o.x = Math.max(0.1, Math.min(WORLD_SIZE - 0.1, originX + (dx / d) * 0.62));
            o.y = Math.max(0.1, Math.min(WORLD_SIZE - 0.1, originY + (dy / d) * 0.62));
            o.vx = Math.abs(o.baseSpeed || 0.16) * Math.sign(dx);
            o.vy = Math.abs(o.baseSpeed || 0.16) * Math.sign(dy);
          }
        }
        addFloatingText(originX, originY - 0.05, "🌬️ Souffle Régulateur (Balayage)", "#38BDF8");
        break;
      }
      case "ELAN_ACTION": {
        // 7. ELAN_ACTION (🔥) : Nova Ignée qui vaporise les Marécages Mentaux + 1 obstacle proche et propulse la sphère (5s)
        spawnSpecialEffect("FIRE_NOVA", originX, originY, "#F97316", 0.54, 0.95, { secondaryHex: "#FDE047" });
        state.speedBoostTimer = Math.max(state.speedBoostTimer, 5.0);
        let vaporized = 0;
        for (let j = state.obstacles.length - 1; j >= 0; j--) {
          const o = state.obstacles[j];
          const d = Math.hypot(o.x - originX, o.y - originY);
          if ((o.type === "MENTAL_MIRE" && d < 0.72) || (d < 0.42 && vaporized < 2)) {
            spawnBurst(o.x, o.y, "#F97316", 14);
            spawnKillLabelGrowFade(o.x, o.y, o.radius, getObstacleBottomLabel(o), "#F97316");
            if (typeof A.playObstacleDestroyed === "function") {
              A.playObstacleDestroyed(o.type, (o.x - state.playerX) * 2);
            }
            state.obstacles.splice(j, 1);
            state.score += 40;
            vaporized++;
          }
        }
        addFloatingText(originX, originY - 0.05, "🔥 Nova d'Élan Vital !", "#F97316");
        break;
      }
      case "PLASTICITE_RECADRAGE": {
        // 8. PLASTICITE_RECADRAGE (🔄) : Hélice de Recadrage qui transmute l'obstacle le plus proche en Pensée Pure sauvée !
        spawnSpecialEffect("PLASTICITY_HELIX", originX, originY, "#EC4899", 0.48, 1.05, { secondaryHex: "#FBCFE8" });
        let nearestIdx = -1;
        let nearestD = 0.60;
        for (let j = 0; j < state.obstacles.length; j++) {
          const d = Math.hypot(state.obstacles[j].x - originX, state.obstacles[j].y - originY);
          if (d < nearestD) {
            nearestD = d;
            nearestIdx = j;
          }
        }
        if (nearestIdx !== -1) {
          const o = state.obstacles[nearestIdx];
          spawnSpecialEffect("LIGHTNING_ARC", originX, originY, "#EC4899", 0.25, 0.7, { x2: o.x, y2: o.y, secondaryHex: "#38BDF8" });
          spawnBurst(o.x, o.y, "#38BDF8", 16);
          if (typeof A.playObstacleDestroyed === "function") {
            A.playObstacleDestroyed(o.type, (o.x - state.playerX) * 2);
          }
          state.obstacles.splice(nearestIdx, 1);
          state.score += 45;
          state.purificationEnergy += 10;
          if (appCallbacks && appCallbacks.onPositiveThoughtEarned) {
            appCallbacks.onPositiveThoughtEarned(1);
          }
          addFloatingText(o.x, o.y, "🔄 Obstacle Recadré en Pensée (+45 pts)", "#EC4899");
        } else {
          addFloatingText(originX, originY - 0.05, "🔄 Souplesse Cognitive (+10 ⚡)", "#EC4899");
          state.purificationEnergy += 10;
        }
        break;
      }
      case "HOMEOSTASIE_PRESENCE": {
        // 9. HOMEOSTASIE_PRESENCE (🧘) : Mandala de Lotus qui fait progresser l'harmonisation des reliques (+30%) et protège (4s)
        spawnSpecialEffect("LOTUS_MANDALA", originX, originY, "#14B8A6", 0.52, 1.2, { secondaryHex: "#99F6E4" });
        spawnSpecialEffect("LOTUS_MANDALA", state.playerX, state.playerY, "#14B8A6", 0.28, 1.2, { secondaryHex: "#99F6E4" });
        state.invulnerableTimer = Math.max(state.invulnerableTimer, 4.0);
        state.purificationEnergy += 10;
        for (let j = 0; j < state.relics.length; j++) {
          if (!state.relics[j].isCollected) {
            state.relics[j].harmonizationProgress = Math.min(0.95, (state.relics[j].harmonizationProgress || 0) + 0.30);
          }
        }
        addFloatingText(originX, originY - 0.05, "🧘 Mandala de Présence (Reliques +30%)", "#14B8A6");
        break;
      }
      case "INFLUX_BIOELECTRIQUE": {
        // 10. INFLUX_BIOELECTRIQUE (⚡) : Arcs d'éclairs bioélectriques visibles + Gaine de Myéline (4.5s)
        spawnSpecialEffect("PEACE_RIPPLE", originX, originY, "#22D3EE", 0.65, 0.9, { secondaryHex: "#FFFFFF" });
        state.myelinTimer = Math.max(state.myelinTimer, 4.5);
        for (let k = state.infectedNeurons.length - 1; k >= 0; k--) {
          const other = state.infectedNeurons[k];
          if (!other.isPurified && Math.hypot(other.x - originX, other.y - originY) < 0.78) {
            spawnSpecialEffect("LIGHTNING_ARC", originX, originY, "#22D3EE", 0.3, 0.85, { x2: other.x, y2: other.y, secondaryHex: "#E0F2FE" });
            purifyNeuronEntity(k, 80, "⚡ Arc Synaptique 100% (+80 pts)", "#22D3EE", appCallbacks);
          }
        }
        break;
      }
      case "RESONANCE_GAMMA": {
        // 11. RESONANCE_GAMMA (🧠) : Onde Gamma ciblée — +50% sur 1 neurone proche max et ralentit les obstacles sans les détruire
        spawnSpecialEffect("GAMMA_WAVE", originX, originY, "#E879F9", 0.45, 1.0, { secondaryHex: "#FDE047" });

        // Avance la purification d'au plus 1 neurone proche de +50% (au lieu de tout guérir à 100%)
        let assisted = false;
        for (let k = state.infectedNeurons.length - 1; k >= 0; k--) {
          const other = state.infectedNeurons[k];
          if (!other.isPurified && Math.hypot(other.x - originX, other.y - originY) < 0.40) {
            spawnSpecialEffect("LIGHTNING_ARC", originX, originY, "#E879F9", 0.25, 0.65, { x2: other.x, y2: other.y, secondaryHex: "#FDE047" });
            other.purificationProgress = Math.min(1.0, (other.purificationProgress || 0) + 0.5);
            if (other.purificationProgress >= 1.0) {
              purifyNeuronEntity(k, 50, "🧠 Résonance Gamma (+50 pts)", "#E879F9", appCallbacks);
            } else {
              spawnBurst(other.x, other.y, "#E879F9", 10);
              addFloatingText(other.x, other.y, "🧠 +50% Résonance", "#E879F9");
            }
            assisted = true;
            break;
          }
        }

        // Repousse et ralentit brièvement les obstacles proches (sans les détruire ni activer Plénitude)
        for (let j = 0; j < state.obstacles.length; j++) {
          const o = state.obstacles[j];
          const dx = o.x - originX;
          const dy = o.y - originY;
          const d = Math.hypot(dx, dy);
          if (d < 0.36 && d > 0.001) {
            o.vx = Math.abs(o.baseSpeed || 0.16) * Math.sign(dx);
            o.vy = Math.abs(o.baseSpeed || 0.16) * Math.sign(dy);
            o.slowTimer = Math.max(o.slowTimer || 0, 3.0);
          }
        }
        if (!assisted) {
          addFloatingText(originX, originY - 0.05, "🧠 Onde Gamma (Ralentissement)", "#E879F9");
        }
        break;
      }
    }
  }

  function update(dt, appCallbacks) {
    const launchModal = document.getElementById("modal-launch-start");
    if (launchModal && launchModal.classList.contains("open")) {
      if (typeof A.silenceProximity === "function") A.silenceProximity();
      return;
    }

    const settingsModal = document.getElementById("modal-settings");
    if (settingsModal && settingsModal.classList.contains("open")) {
      state.isPaused = true;
      if (typeof A.silenceProximity === "function") A.silenceProximity();
      return;
    }

    const glossaryModal = document.getElementById("modal-glossary");
    if (glossaryModal && glossaryModal.classList.contains("open")) {
      state.isPaused = true;
      if (typeof A.silenceProximity === "function") A.silenceProximity();
      return;
    }

    const readerModal = document.getElementById("modal-meditation-reader");
    const isReaderModalOpen = Boolean(readerModal && readerModal.classList.contains("open"));

    if (!isReaderModalOpen && state.lastCollectedMeditation) {
      state.lastCollectedMeditation = null;
    }

    if (
      state.isPaused ||
      state.isMissionBriefingOpen ||
      state.isEndTargetsScoreDialogOpen ||
      state.isLevelComplete ||
      state.isGameOver ||
      (state.lastCollectedMeditation && isReaderModalOpen)
    ) {
      if (typeof A.silenceProximity === "function") A.silenceProximity();
      return;
    }

    // Vérifier immédiatement si toutes les conditions de fin de mission sont déjà remplies
    if (checkLevelCompletion(appCallbacks)) {
      if (typeof A.silenceProximity === "function") A.silenceProximity();
      return;
    }

    // Decrement timers
    const dec = (t) => Math.max(0, t - dt);
    state.invulnerableTimer = dec(state.invulnerableTimer);
    state.speedBoostTimer = dec(state.speedBoostTimer);
    state.magnetTimer = dec(state.magnetTimer);
    state.antiAsteroidTimer = dec(state.antiAsteroidTimer);
    state.antiDroneTimer = dec(state.antiDroneTimer);
    state.antiMineTimer = dec(state.antiMineTimer);
    state.freeWillTimer = dec(state.freeWillTimer);
    state.metacognitionTimer = dec(state.metacognitionTimer);
    state.humilityTimer = dec(state.humilityTimer);
    state.myelinTimer = dec(state.myelinTimer);
    state.phaseShiftTimer = dec(state.phaseShiftTimer);
    state.plenitudeTimer = dec(state.plenitudeTimer);
    state.peaceAuraTimer = dec(state.peaceAuraTimer);
    state.shieldBarrierTimer = dec(state.shieldBarrierTimer);
    state.virtueTouchCooldown = dec(state.virtueTouchCooldown);
    if (state.virtueCooldowns) {
      for (const key in state.virtueCooldowns) {
        if (state.virtueCooldowns[key] > 0) {
          state.virtueCooldowns[key] = Math.max(0, state.virtueCooldowns[key] - dt);
        }
      }
    }

    // Fondu de vitesse des obstacles : ralentissement rapide à l'ouverture (~0.12s), reprise progressive à la fermeture (~1.0s)
    const targetTimeScale = state.isVirtueMenuOpen ? 0.25 : 1.0;
    const rampRate = state.isVirtueMenuOpen ? 6.0 : 0.75;
    if (state.obstacleTimeScale < targetTimeScale) {
      state.obstacleTimeScale = Math.min(targetTimeScale, state.obstacleTimeScale + rampRate * dt);
    } else if (state.obstacleTimeScale > targetTimeScale) {
      state.obstacleTimeScale = Math.max(targetTimeScale, state.obstacleTimeScale - rampRate * dt);
    }

    // Régénération automatique d'énergie si des neurones restent à purifier et que l'énergie est < 10 (anti-blocage)
    const hasUnpurifiedNeurons = state.infectedNeurons.some(n => !n.isPurified);
    if (hasUnpurifiedNeurons && state.purificationEnergy < 10) {
      energyRegenAccumulator += dt * 2.5;
      if (energyRegenAccumulator >= 1) {
        const gain = Math.floor(energyRegenAccumulator);
        energyRegenAccumulator -= gain;
        state.purificationEnergy = Math.min(10, state.purificationEnergy + gain);
        notifyUI();
      }
    } else {
      energyRegenAccumulator = 0;
    }

    // Periodic Power-Up spawn
    state.powerUpSpawnTimer -= dt;
    if (state.powerUpSpawnTimer <= 0) {
      state.powerUpSpawnTimer = 7.5;
      if (state.powerUps.length < 6) {
        state.powerUps.push(spawnPowerUp(Date.now(), state.levelNumber));
      }
    }

    // Compute input vector from Keyboard + Joystick + Direct Canvas Drag
    let inputX = joystickVec.x;
    let inputY = joystickVec.y;

    if (keysDown.has("ArrowLeft") || keysDown.has("KeyA") || keysDown.has("KeyQ")) inputX -= 1;
    if (keysDown.has("ArrowRight") || keysDown.has("KeyD")) inputX += 1;
    if (keysDown.has("ArrowUp") || keysDown.has("KeyW") || keysDown.has("KeyZ")) inputY -= 1;
    if (keysDown.has("ArrowDown") || keysDown.has("KeyS")) inputY += 1;

    const inputMag = Math.hypot(inputX, inputY);
    if (inputMag > 1) {
      inputX /= inputMag;
      inputY /= inputMag;
    }

    // Check Mental Mire slowdown & Obscurantism Veil radar jamming
    let inMire = false;
    let hasVeil = false;
    for (let i = 0; i < state.obstacles.length; i++) {
      const o = state.obstacles[i];
      if (o.type === "MENTAL_MIRE") {
        if (Math.hypot(o.x - state.playerX, o.y - state.playerY) < o.radius + state.playerRadius) {
          inMire = true;
        }
      } else if (o.type === "OBSCURANTISM_VEIL") {
        hasVeil = true;
      }
    }
    state.isInMentalMire = inMire && state.humilityTimer <= 0 && state.myelinTimer <= 0 && state.phaseShiftTimer <= 0;
    state.isObscurantismActive = hasVeil && state.metacognitionTimer <= 0 && state.plenitudeTimer <= 0;

    let moveSpeed = 0.62;
    if (state.speedBoostTimer > 0) moveSpeed *= 1.55;
    if (state.myelinTimer > 0) moveSpeed *= 1.75;
    if (state.isInMentalMire) moveSpeed *= 0.42;

    const prevPlayerX = state.playerX;
    const prevPlayerY = state.playerY;

    if (Math.abs(inputX) > 0.01 || Math.abs(inputY) > 0.01) {
      state.playerX += inputX * moveSpeed * dt;
      state.playerY += inputY * moveSpeed * dt;
      state.targetX = state.playerX;
      state.targetY = state.playerY;
    } else if (canvasPointerDown && canvasPointerWorld) {
      const dx = canvasPointerWorld.x - state.playerX;
      const dy = canvasPointerWorld.y - state.playerY;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.01) {
        const step = Math.min(dist, moveSpeed * dt);
        state.playerX += (dx / dist) * step;
        state.playerY += (dy / dist) * step;
      }
    }

    state.playerVelX = (state.playerX - prevPlayerX) / Math.max(0.001, dt);
    state.playerVelY = (state.playerY - prevPlayerY) / Math.max(0.001, dt);
    const playerMovedDist = Math.hypot(state.playerX - prevPlayerX, state.playerY - prevPlayerY);

    // Effet spécial Gaine de Myéline (MYELIN_SHEATH) : régénère +3 Énergie/s en mouvement
    if (state.myelinTimer > 0 && playerMovedDist > 0.0005) {
      myelinEnergyAccumulator += dt * 3.0;
      if (myelinEnergyAccumulator >= 1) {
        const gain = Math.floor(myelinEnergyAccumulator);
        myelinEnergyAccumulator -= gain;
        state.purificationEnergy += gain;
        notifyUI();
      }
    }

    // Effet spécial Hyper-Impulsion (SPEED_BOOST) : souffle plasma arrière qui repousse les astéroïdes proches
    if (state.speedBoostTimer > 0 && playerMovedDist > 0.0005) {
      for (let i = 0; i < state.obstacles.length; i++) {
        const o = state.obstacles[i];
        const dx = o.x - state.playerX;
        const dy = o.y - state.playerY;
        const d = Math.hypot(dx, dy);
        if (d < 0.22 && d > 0.001) {
          o.vx += (dx / d) * 0.45 * dt;
          o.vy += (dy / d) * 0.45 * dt;
        }
      }
    }

    // Toroidal Wrap on Borders (0..4.0)
    const margin = 0.025;
    let warpedSide = null;
    if (state.playerX < margin) {
      state.playerX = WORLD_SIZE - margin - 0.01;
      warpedSide = "LEFT";
    } else if (state.playerX > WORLD_SIZE - margin) {
      state.playerX = margin + 0.01;
      warpedSide = "RIGHT";
    }
    if (state.playerY < margin) {
      state.playerY = WORLD_SIZE - margin - 0.01;
      warpedSide = "TOP";
    } else if (state.playerY > WORLD_SIZE - margin) {
      state.playerY = margin + 0.01;
      warpedSide = "BOTTOM";
    }

    if (warpedSide) {
      state.targetX = state.playerX;
      state.targetY = state.playerY;
      state.cameraX = Math.max(0, Math.min(WORLD_SIZE - VIEW_SIZE, state.playerX - VIEW_SIZE / 2));
      state.cameraY = Math.max(0, Math.min(WORLD_SIZE - VIEW_SIZE, state.playerY - VIEW_SIZE / 2));
      if (state.borderWarpEffects.length < 6) {
        state.borderWarpEffects.push({ side: warpedSide, pos: 0.5, progress: 0 });
      }
      spawnBurst(state.playerX, state.playerY, "#00E5FF", 16);
      A.playBorderWarp();
    } else {
      // Smooth camera tracking
      const desiredCamX = Math.max(0, Math.min(WORLD_SIZE - VIEW_SIZE, state.playerX - VIEW_SIZE / 2));
      const desiredCamY = Math.max(0, Math.min(WORLD_SIZE - VIEW_SIZE, state.playerY - VIEW_SIZE / 2));
      state.cameraX += (desiredCamX - state.cameraX) * Math.min(1, dt * 10);
      state.cameraY += (desiredCamY - state.cameraY) * Math.min(1, dt * 10);
    }
    // Player trail
    state.PlayerTrail.push({ x: state.playerX, y: state.playerY, alpha: 0.65 });
    if (state.PlayerTrail.length > 16) state.PlayerTrail.shift();
    for (let i = 0; i < state.PlayerTrail.length; i++) {
      state.PlayerTrail[i].alpha *= 0.91;
    }

    // Border warp effects update in-place
    for (let i = state.borderWarpEffects.length - 1; i >= 0; i--) {
      state.borderWarpEffects[i].progress += dt * 1.8;
      if (state.borderWarpEffects[i].progress >= 1.0) {
        state.borderWarpEffects.splice(i, 1);
      }
    }

    // Relics & Sanctuaries of Harmonization (suppression physique à la collecte + anti-doublon)
    let currentSanctuary = null;
    let currentSanctuaryProg = 0;
    const effectiveMagnet = state.magnetTimer > 0 || state.plenitudeTimer > 0;
    const sanctRateMult = state.plenitudeTimer > 0 ? 1.9 : 1.0;

    for (let i = state.relics.length - 1; i >= 0; i--) {
      const r = state.relics[i];
      if (r.isCollected) {
        state.relics.splice(i, 1);
        continue;
      }
      const dx = state.playerX - r.x;
      const dy = state.playerY - r.y;
      const dist = Math.hypot(dx, dy);

      if (effectiveMagnet && dist < 0.55 && dist > 0.01) {
        r.x += (dx / dist) * 0.28 * dt;
        r.y += (dy / dist) * 0.28 * dt;
      }

      if (dist <= r.sanctuaryRadius) {
        r.harmonizationProgress = Math.min(1.0, r.harmonizationProgress + dt * 0.95 * sanctRateMult);
        currentSanctuary = r.fruitName;
        currentSanctuaryProg = r.harmonizationProgress;
      } else {
        r.harmonizationProgress = Math.max(0, r.harmonizationProgress - dt * 0.35);
      }

      if (dist <= state.playerRadius + r.radius || r.harmonizationProgress >= 1.0) {
        r.isCollected = true;
        // Retirer immédiatement l'entité relique de la liste active
        state.relics.splice(i, 1);

        A.playRelicCollected();
        spawnBurst(r.x, r.y, r.isBrainBonus ? "#F43F5E" : "#F59E0B", 22);
        spawnSpecialEffect("LOTUS_MANDALA", r.x, r.y, r.isBrainBonus ? "#F43F5E" : "#F59E0B", 0.32, 0.85);

        const collectedSet = appCallbacks ? appCallbacks.getCollectedIdsSet() : new Set();
        const alreadyInLevelIds = new Set(state.newlyCollectedThisLevel.map(m => m.id));

        if (r.isBrainBonus) {
          state.isBrainBonusCollected = true;
          state.score += 150;
          state.purificationEnergy += 20;

          let med = r.assignedMeditation;
          if (!med || collectedSet.has(med.id) || alreadyInLevelIds.has(med.id)) {
            med = C.getBrainBonusMeditationText(state.levelNumber, collectedSet, alreadyInLevelIds);
          }
          if (med) {
            C.markFragmentCollected(med.id);
            state.lastCollectedMeditation = med;
            state.newlyCollectedThisLevel.push(med);
            if (appCallbacks && appCallbacks.onCollectMeditation) {
              appCallbacks.onCollectMeditation(med);
            }
          }
          addFloatingText(r.x, r.y, "🧠 +150 pts !", "#F43F5E");
        } else {
          state.collectedCount += 1;
          state.score += 100;
          state.purificationEnergy += 15;

          let med = r.assignedMeditation;
          if (!med) {
            med =
              (typeof C.getTrapForLevel === "function" ? C.getTrapForLevel(state.levelNumber) : null) ||
              C.getNextMeditationForFruit(
                r.fruitName,
                collectedSet,
                state.levelNumber,
                alreadyInLevelIds
              );
          }
          if (med) {
            C.markFragmentCollected(med.id);
            state.lastCollectedMeditation = med;
            state.newlyCollectedThisLevel.push(med);
            if (appCallbacks && appCallbacks.onCollectMeditation) {
              appCallbacks.onCollectMeditation(med);
            }
          }
          addFloatingText(r.x, r.y, "+100 pts", "#F59E0B");
        }
        notifyUI();
        checkLevelCompletion(appCallbacks);
      }
    }
    state.activeSanctuaryFruit = currentSanctuary;
    state.sanctuaryProgress = currentSanctuaryProg;

    // Étape 2 : Flammes de feu (dévoilent Le Décodage et allument le Bouclier)
    for (let i = state.meditationFlames.length - 1; i >= 0; i--) {
      const fl = state.meditationFlames[i];
      const dx = state.playerX - fl.x;
      const dy = state.playerY - fl.y;
      const dist = Math.hypot(dx, dy);

      if (effectiveMagnet && dist < 0.55 && dist > 0.01) {
        fl.x += (dx / dist) * 0.28 * dt;
        fl.y += (dy / dist) * 0.28 * dt;
      }

      if (dist <= state.playerRadius + fl.radius + 0.014) {
        state.meditationFlames.splice(i, 1);
        A.playRelicCollected();
        spawnBurst(fl.x, fl.y, "#F97316", 20);
        spawnBurst(fl.x, fl.y, "#FDE047", 12);
        state.score += 50;
        state.lastCollectedMeditation = fl.meditation;
        addFloatingText(fl.x, fl.y, "🔥 Le Décodage ! (+50 pts)", "#FBBF24");
        if (appCallbacks && appCallbacks.onCollectMeditationFlame) {
          appCallbacks.onCollectMeditationFlame(fl.meditation);
        }
        notifyUI();
        checkLevelCompletion(appCallbacks);
      }
    }

    // Étape 3 : Entité Parole Bouclier (dévoile la Parole Bouclier + 4s d'Aura de Paix)
    for (let i = state.meditationShields.length - 1; i >= 0; i--) {
      const sh = state.meditationShields[i];
      const dx = state.playerX - sh.x;
      const dy = state.playerY - sh.y;
      const dist = Math.hypot(dx, dy);

      if (effectiveMagnet && dist < 0.55 && dist > 0.01) {
        sh.x += (dx / dist) * 0.28 * dt;
        sh.y += (dy / dist) * 0.28 * dt;
      }

      if (dist <= state.playerRadius + sh.radius + 0.014) {
        state.meditationShields.splice(i, 1);
        if (typeof A.playPowerUp === "function") {
          A.playPowerUp();
        } else {
          A.playRelicCollected();
        }
        spawnBurst(sh.x, sh.y, "#10B981", 22);
        spawnBurst(sh.x, sh.y, "#38BDF8", 14);
        spawnSpecialEffect("STASIS_HEX", sh.x, sh.y, "#10B981", 0.36, 0.9, { secondaryHex: "#A7F3D0" });
        state.score += 50;
        state.peaceAuraTimer = Math.max(state.peaceAuraTimer, 4.0);
        state.lastCollectedMeditation = sh.meditation;
        addFloatingText(sh.x, sh.y, "🛡️ Parole Bouclier ! (+50 pts)", "#34D399");
        if (appCallbacks && appCallbacks.onCollectShieldWord) {
          appCallbacks.onCollectShieldWord(sh.meditation);
        }
        notifyUI();
        checkLevelCompletion(appCallbacks);
      }
    }

    // Power-Ups collision & effets spéciaux propres à chacun des 13 Bonus
    for (let i = state.powerUps.length - 1; i >= 0; i--) {
      const p = state.powerUps[i];
      p.phase += dt * 3;
      const dx = state.playerX - p.x;
      const dy = state.playerY - p.y;
      const dist = Math.hypot(dx, dy);

      // L'Attracteur d'Esprit (MAGNET) ou l'Arche de Plénitude attire aussi les autres bonus proches
      if (effectiveMagnet && dist < 0.48 && dist > 0.01) {
        p.x += (dx / dist) * 0.24 * dt;
        p.y += (dy / dist) * 0.24 * dt;
      }

      if (dist <= state.playerRadius + p.radius) {
        state.powerUps.splice(i, 1);
        A.playPowerUp();
        const pInfo = C.PowerUpTypes[p.type];
        const pColor = pInfo ? pInfo.colorHex : "#00E5FF";
        spawnBurst(p.x, p.y, pColor, 18);
        addFloatingText(p.x, p.y, `${pInfo ? pInfo.iconLabel : "✨"} ${pInfo ? pInfo.displayName : ""}`, pColor);

        switch (p.type) {
          case "SHIELD":
            state.shields = Math.min(state.maxShields, state.shields + 1);
            state.shieldBarrierTimer = 4.0;
            spawnSpecialEffect("STASIS_HEX", p.x, p.y, "#10B981", 0.34, 0.85, { secondaryHex: "#A7F3D0" });
            break;
          case "SPEED_BOOST":
            state.speedBoostTimer = 10.0;
            spawnSpecialEffect("WIND_SPIRAL", p.x, p.y, "#00E5FF", 0.38, 0.85, { secondaryHex: "#E0F2FE" });
            break;
          case "MAGNET":
            state.magnetTimer = 12.0;
            spawnSpecialEffect("SOLAR_FLARE", p.x, p.y, "#F59E0B", 0.44, 0.9, { secondaryHex: "#FDE68A" });
            break;
          case "ANTI_ASTEROID":
            state.antiAsteroidTimer = 12.0;
            spawnSpecialEffect("PEACE_RIPPLE", p.x, p.y, "#38BDF8", 0.38, 0.85, { secondaryHex: "#BAE6FD" });
            break;
          case "ANTI_DRONE":
            state.antiDroneTimer = 12.0;
            spawnSpecialEffect("TRUTH_BEAM", p.x, p.y, "#F43F5E", 0.38, 0.85, { secondaryHex: "#FECDD3" });
            break;
          case "ANTI_MINE":
            state.antiMineTimer = 12.0;
            spawnSpecialEffect("STASIS_HEX", p.x, p.y, "#A855F7", 0.38, 0.85, { secondaryHex: "#E9D5FF" });
            break;
          case "EMP_BLAST":
            spawnSpecialEffect("EMP_WAVE", state.playerX, state.playerY, "#EC4899", 0.85, 1.15, { secondaryHex: "#FBCFE8" });
            for (let j = state.obstacles.length - 1; j >= 0; j--) {
              const o = state.obstacles[j];
              if (Math.hypot(o.x - state.playerX, o.y - state.playerY) < 0.82) {
                spawnBurst(o.x, o.y, "#EC4899", 10);
                spawnKillLabelGrowFade(
                  o.x,
                  o.y,
                  o.radius,
                  getObstacleBottomLabel(o),
                  o.variant ? o.variant.accentHex : "#EC4899"
                );
                if (typeof A.playObstacleDestroyed === "function") {
                  A.playObstacleDestroyed(o.type, (o.x - state.playerX) * 2);
                }
                state.score += 25;
                state.obstacles.splice(j, 1);
              } else {
                // Les obstacles hors du rayon sont figés pendant 3.5s par l'impulsion électromagnétique
                o.stasisTimer = Math.max(o.stasisTimer || 0, 3.5);
              }
            }
            break;
          case "FREE_WILL_AEGIS":
            state.freeWillTimer = 14.0;
            spawnSpecialEffect("HEART_WAVE", p.x, p.y, "#F472B6", 0.42, 0.95, { secondaryHex: "#FBCFE8" });
            break;
          case "METACOGNITION_BEACON":
            state.metacognitionTimer = 15.0;
            spawnSpecialEffect("TRUTH_BEAM", p.x, p.y, "#FDE047", 0.55, 1.0, { secondaryHex: "#FEF9C3" });
            break;
          case "HUMILITY_ANCHOR":
            state.humilityTimer = 14.0;
            spawnSpecialEffect("LOTUS_MANDALA", p.x, p.y, "#A3E635", 0.42, 0.95, { secondaryHex: "#ECFCCB" });
            break;
          case "MYELIN_SHEATH":
            state.myelinTimer = 12.0;
            state.purificationEnergy += 10;
            spawnSpecialEffect("PLASTICITY_HELIX", p.x, p.y, "#22D3EE", 0.42, 0.95, { secondaryHex: "#CFFAFE" });
            break;
          case "CONTEMPLATIVE_PHASE_SHIFT":
            state.phaseShiftTimer = 10.0;
            spawnSpecialEffect("GAMMA_WAVE", p.x, p.y, "#C084FC", 0.44, 0.95, { secondaryHex: "#F3E8FF" });
            break;
          case "PLENITUDE_ARK":
            state.plenitudeTimer = 12.0;
            spawnSpecialEffect("SOLAR_FLARE", p.x, p.y, "#FBBF24", 0.56, 1.1, { secondaryHex: "#FFFFFF" });
            break;
        }
        notifyUI();
      }
    }

    // Si la relique du secteur, sa flamme, son bouclier et tous les neurones sont accomplis, attirer automatiquement les dernières pensées pures
    const allFruitDoneNow =
      state.collectedCount >= (state.totalFruitRelicsCount || 1) &&
      state.meditationFlames.length === 0 &&
      state.meditationShields.length === 0;
    const allNeuronsDoneNow = state.infectedNeurons.every(n => n.isPurified);
    const autoHomeRemainingTargets = allFruitDoneNow && allNeuronsDoneNow;

    // Rescue Targets update (suppression in-place dès qu'une pensée est sauvée)
    for (let i = state.rescueTargets.length - 1; i >= 0; i--) {
      const t = state.rescueTargets[i];
      if (t.isSaved || t.isDestroyed) {
        state.rescueTargets.splice(i, 1);
        continue;
      }
      t.phase += dt * 3.5;
      t.protectedTimer = Math.max(0, (t.protectedTimer || 0) - dt);
      t.x += t.vx * dt;
      t.y += t.vy * dt;
      if (t.x < 0.12 || t.x > WORLD_SIZE - 0.12) t.vx *= -1;
      if (t.y < 0.12 || t.y > WORLD_SIZE - 0.12) t.vy *= -1;

      const dx = state.playerX - t.x;
      const dy = state.playerY - t.y;
      const dist = Math.hypot(dx, dy);

      if (autoHomeRemainingTargets && dist > 0.01) {
        t.x += (dx / dist) * 1.35 * dt;
        t.y += (dy / dist) * 1.35 * dt;
      } else if (effectiveMagnet && dist < 0.58 && dist > 0.01) {
        t.x += (dx / dist) * 0.36 * dt;
        t.y += (dy / dist) * 0.36 * dt;
      }

      if (dist <= state.playerRadius + t.radius) {
        t.isSaved = true;
        state.rescueTargets.splice(i, 1);
        state.targetsSavedCount += 1;
        state.purificationEnergy += 10;
        A.playTargetSaved();
        const tInfo = C.RescueTargetTypes[t.type];
        spawnBurst(t.x, t.y, tInfo.colorHex, 14);
        addFloatingText(t.x, t.y, "✨ Sauvée (+10 Énergie)", tInfo.colorHex);
        if (appCallbacks && appCallbacks.onPositiveThoughtEarned) {
          appCallbacks.onPositiveThoughtEarned(1);
        }
        notifyUI();
        checkLevelCompletion(appCallbacks);
      }
    }

    // Infected Neurons proximity, touch interaction & rotation sur eux-mêmes une fois purifiés
    const availableVirtueIds = getAvailableVirtueIdsSet();
    let nearestNeuron = null;
    let nearestNeuronDist = 0.55;
    for (let i = state.infectedNeurons.length - 1; i >= 0; i--) {
      const n = state.infectedNeurons[i];
      if (n.isPurified) {
        n.phase += dt * 2.0;
        // Les neurones purifiés tournent continuellement sur eux-mêmes
        n.spinAngle = (n.spinAngle || 0) + dt * 2.8;
        continue;
      }
      n.phase += dt * 2.8;
      const d = Math.hypot(n.x - state.playerX, n.y - state.playerY);
      const hasVirtueInList = isVirtueInListForNeuron(n, availableVirtueIds);
      if (hasVirtueInList && d < nearestNeuronDist) {
        nearestNeuronDist = d;
        nearestNeuron = n.id;
      }

      // Quand le joueur touche un neurone infecté, le neurone n'explose PAS :
      // la sphère s'arrête au contact et ouvre le choix des vertus (seulement si la vertu se trouve dans la liste)
      const contactDist = n.radius + state.playerRadius + 0.012;
      if (d <= contactDist) {
        if (d > 0.0001) {
          const pushDist = contactDist + 0.004;
          state.playerX = n.x + ((state.playerX - n.x) / d) * pushDist;
          state.playerY = n.y + ((state.playerY - n.y) / d) * pushDist;
        }
        canvasPointerDown = false;
        canvasPointerWorld = null;
        joystickVec.x = 0;
        joystickVec.y = 0;

        if (hasVirtueInList && state.virtueTouchCooldown <= 0 && !state.isVirtueMenuOpen) {
          state.nearbyTargetNeuronId = n.id;
          if (state.purificationEnergy < 10) {
            state.purificationEnergy = 10;
          }
          state.isVirtueMenuOpen = true;
          state.virtueTouchCooldown = 1.6;
          notifyUI();
        }
      }
    }
    state.nearbyTargetNeuronId = nearestNeuron;

    // Virtue Projectiles homing update (in-place) : purification stricte à 0%, 50% ou 100% + effet spécial par Vertu
    for (let i = state.virtueProjectiles.length - 1; i >= 0; i--) {
      const p = state.virtueProjectiles[i];
      let targetObj = null;
      let targetIdx = -1;

      if (p.targetKind === "NEURON") {
        targetIdx = state.infectedNeurons.findIndex(n => n.id === p.targetId && !n.isPurified);
        if (targetIdx !== -1) targetObj = state.infectedNeurons[targetIdx];
      } else {
        targetIdx = state.obstacles.findIndex(o => o.id === p.targetId);
        if (targetIdx !== -1) targetObj = state.obstacles[targetIdx];
      }

      if (!targetObj) {
        state.virtueProjectiles.splice(i, 1);
        continue;
      }

      const dx = targetObj.x - p.x;
      const dy = targetObj.y - p.y;
      const dist = Math.hypot(dx, dy);

      if (dist <= targetObj.radius + 0.025) {
        state.virtueProjectiles.splice(i, 1);
        if (p.targetKind === "NEURON") {
          const affinity = C.getRemedyAffinity(targetObj.corruptionType, p.remedyId);
          const originX = targetObj.x;
          const originY = targetObj.y;

          if (affinity >= 1.0) {
            // 100% Purifié !
            A.playNeuronPurified(1.0);
            purifyNeuronEntity(targetIdx, 80, "✨ 100% PURIFIÉ ! (+80 pts)", "#10B981", appCallbacks);
            triggerVirtueSpecialEffect(p.remedyId, originX, originY, appCallbacks);
          } else if (affinity >= 0.5) {
            // 50% Purifié !
            targetObj.purificationProgress = Math.min(1.0, (targetObj.purificationProgress || 0) + 0.5);
            if (targetObj.purificationProgress >= 1.0) {
              A.playNeuronPurified(1.0);
              purifyNeuronEntity(targetIdx, 60, "✨ 100% PURIFIÉ ! (+60 pts)", "#10B981", appCallbacks);
            } else {
              A.playNeuronPurified(0.5);
              state.score += 30;
              if (state.purificationEnergy < 10) {
                state.purificationEnergy = 10;
              }
              spawnBurst(targetObj.x, targetObj.y, "#38BDF8", 14);
              addFloatingText(targetObj.x, targetObj.y, "⚡ 50% PURIFIÉ ! (+30 pts)", "#38BDF8");
            }
            triggerVirtueSpecialEffect(p.remedyId, originX, originY, appCallbacks);
          } else {
            // 0% Purifié ! (Vertu inadaptée : la progression reste à 0%)
            A.playNeuronPurified(0.0);
            if (state.purificationEnergy < 10) {
              state.purificationEnergy = 10;
            }
            spawnBurst(targetObj.x, targetObj.y, "#EF4444", 12);
            addFloatingText(targetObj.x, targetObj.y, "❌ 0% PURIFIÉ ! (Vertu inadaptée)", "#EF4444");
          }
          notifyUI();
          checkLevelCompletion(appCallbacks);
        } else {
          // Targetable complex obstacle dissolved by matching Virtue
          const obsType = targetObj.type;
          const remId = p.remedyId;
          const originX = targetObj.x;
          const originY = targetObj.y;
          const matchesObstacle =
            remId === "INFLUX_BIOELECTRIQUE" ||
            (obsType === "DOGMATIC_PRISM" && (remId === "VERITE_DISCERNEMENT" || remId === "PLASTICITE_RECADRAGE")) ||
            (obsType === "OBSCURANTISM_VEIL" && (remId === "VERITE_DISCERNEMENT" || remId === "RESONANCE_GAMMA")) ||
            (obsType === "MENTAL_MIRE" && remId === "ELAN_ACTION") ||
            (obsType === "NARCISSUS_MIRROR" && (remId === "PLASTICITE_RECADRAGE" || remId === "VERITE_DISCERNEMENT"));
          if (matchesObstacle) {
            spawnKillLabelGrowFade(
              targetObj.x,
              targetObj.y,
              targetObj.radius,
              getObstacleBottomLabel(targetObj),
              targetObj.variant ? targetObj.variant.accentHex : p.colorHex
            );
            if (typeof A.playObstacleDestroyed === "function") {
              A.playObstacleDestroyed(targetObj.type, (targetObj.x - state.playerX) * 2);
            }
            state.obstacles.splice(targetIdx, 1);
            state.score += 60;
            spawnBurst(originX, originY, p.colorHex, 18);
            addFloatingText(originX, originY, `${p.word} ! (+60 pts)`, p.colorHex);
            triggerVirtueSpecialEffect(remId, originX, originY, appCallbacks);
          } else {
            if (state.purificationEnergy < 10) {
              state.purificationEnergy = 10;
            }
            spawnBurst(originX, originY, "#EF4444", 10);
            addFloatingText(originX, originY, "❌ 0% (Vertu inadaptée)", "#EF4444");
          }
          notifyUI();
        }
      } else {
        p.x += (dx / dist) * p.speed * dt;
        p.y += (dy / dist) * p.speed * dt;
      }
    }

    // Obstacles movement (chaque Archétype possède son propre pattern cinématique) & collisions
    const PROXIMITY_RANGE = 0.42;
    const closestByType = {};
    for (let i = state.obstacles.length - 1; i >= 0; i--) {
      const o = state.obstacles[i];
      o.stasisTimer = Math.max(0, (o.stasisTimer || 0) - dt);
      o.slowTimer = Math.max(0, (o.slowTimer || 0) - dt);
      o.phaseHarvestCooldown = Math.max(0, (o.phaseHarvestCooldown || 0) - dt);

      const menuSlowMult = state.obstacleTimeScale;
      const baseSpd = (o.baseSpeed || 0.16) * (o.slowTimer > 0 ? 0.45 : 1.0) * menuSlowMult;

      // Si l'obstacle n'est pas figé par Tempérance (MAITRISE_DE_SOI) ou Onde de Sérénité (EMP_BLAST)
      if (o.stasisTimer <= 0) {
        o.phase += dt * 3.0 * menuSlowMult;

        switch (o.type) {
          case "ASTEROID": {
            // 1. Pensée Parasite (Rumination) : dérive sinusoïdale en boucle répétitive
            o.rotation += o.rotationSpeed * dt * menuSlowMult;
            o.heading = (o.heading || 0) + Math.sin(o.phase * 0.7) * 0.85 * dt * menuSlowMult;
            const perpAngle = o.heading + Math.PI / 2;
            const waveAmp = Math.cos(o.phase * 1.6) * baseSpd * 0.55;
            o.vx = Math.cos(o.heading) * baseSpd + Math.cos(perpAngle) * waveAmp;
            o.vy = Math.sin(o.heading) * baseSpd + Math.sin(perpAngle) * waveAmp;
            break;
          }
          case "LASER_DRONE": {
            // 2. Foyer d'Angoisse (Tension) : patrouille anguleuse par pointages et accélérations brusques en zig-zag
            const droneJammed = state.antiDroneTimer > 0 && Math.hypot(o.x - state.playerX, o.y - state.playerY) < 0.38;
            const effSpd = droneJammed ? baseSpd * 0.38 : baseSpd;
            o.dashTimer = (o.dashTimer || 0) - dt * menuSlowMult;
            if (o.dashTimer <= 0) {
              o.dashTimer = 0.85 + (o.id % 3) * 0.22;
              const toPlayerAng = Math.atan2(state.playerY - o.y, state.playerX - o.x);
              const zigOffset = ((Math.floor(o.phase) % 2 === 0) ? 1 : -1) * (Math.PI / 3.2);
              o.heading = Math.hypot(o.x - state.playerX, o.y - state.playerY) < 0.95
                ? toPlayerAng + zigOffset * 0.45
                : (o.heading || 0) + zigOffset;
            }
            const isAimingPhase = o.dashTimer > 0.62;
            const burstMult = isAimingPhase ? 0.25 : 1.85;
            o.rotation += (isAimingPhase ? 260 : 95) * dt * menuSlowMult;
            o.vx = Math.cos(o.heading || 0) * effSpd * burstMult;
            o.vy = Math.sin(o.heading || 0) * effSpd * burstMult;
            break;
          }
          case "PULSAR_MINE": {
            // 3. Crise de Panique (Impulsion) : contraction lente puis bond explosif soudain + pulsation de rayon
            const minePacified = state.antiMineTimer > 0 && Math.hypot(o.x - state.playerX, o.y - state.playerY) < 0.38;
            const pulseWave = Math.sin(o.phase * 1.35);
            const isLunging = !minePacified && pulseWave > 0.72;
            const lungeMult = minePacified ? 0.35 : isLunging ? 2.35 : 0.38;
            o.radius = (o.baseRadius || 0.04) * (1 + (isLunging ? 0.26 : 0.08 * Math.abs(pulseWave)));
            o.rotation += (isLunging ? 220 : 45) * dt * menuSlowMult;
            if (isLunging && Math.random() < 0.08) {
              o.heading = Math.atan2(state.playerY - o.y, state.playerX - o.x) + (Math.random() - 0.5) * 0.7;
            }
            o.vx = Math.cos(o.heading || 0) * baseSpd * lungeMult;
            o.vy = Math.sin(o.heading || 0) * baseSpd * lungeMult;
            break;
          }
          case "CONFORMISM_SWARM": {
            // 4. Nuée de Conformisme (Pression Sociale) : mouvement grégaire en banc synchronisé (Boids)
            let avgVx = o.vx;
            let avgVy = o.vy;
            let neighbors = 1;
            for (let k = 0; k < state.obstacles.length; k++) {
              const other = state.obstacles[k];
              if (other !== o && other.type === "CONFORMISM_SWARM") {
                const d = Math.hypot(other.x - o.x, other.y - o.y);
                if (d < 0.75) {
                  avgVx += other.vx;
                  avgVy += other.vy;
                  neighbors++;
                }
              }
            }
            avgVx /= neighbors;
            avgVy /= neighbors;
            const toPlayerX = state.playerX - o.x;
            const toPlayerY = state.playerY - o.y;
            const distP = Math.hypot(toPlayerX, toPlayerY);
            if (distP > 0.01 && distP < 1.1 && state.freeWillTimer <= 0) {
              avgVx += (toPlayerX / distP) * baseSpd * 0.35;
              avgVy += (toPlayerY / distP) * baseSpd * 0.35;
            }
            const mag = Math.hypot(avgVx, avgVy) || 1;
            o.vx = (avgVx / mag) * baseSpd * 1.18;
            o.vy = (avgVy / mag) * baseSpd * 1.18;
            o.heading = Math.atan2(o.vy, o.vx);
            o.rotation = (o.heading * 180) / Math.PI;
            break;
          }
          case "DOGMATIC_PRISM": {
            // 5. Prisme Dogmatique (Pensée Binaire) : déplacement strictement orthogonal en escalier (0°, 90°, 180°, 270°)
            o.dashTimer = (o.dashTimer || 0) - dt * menuSlowMult;
            if (o.dashTimer <= 0) {
              o.dashTimer = 1.45 + (o.id % 3) * 0.25;
              const turnDir = ((o.id + Math.floor(o.phase)) % 2 === 0) ? 1 : -1;
              const snappedQuarter = Math.round((o.heading || 0) / (Math.PI / 2)) + turnDir;
              o.heading = snappedQuarter * (Math.PI / 2);
              o.rotation = ((snappedQuarter % 4) * 90);
            }
            o.vx = Math.cos(o.heading) * baseSpd * 1.22;
            o.vy = Math.sin(o.heading) * baseSpd * 1.22;
            break;
          }
          case "OBSCURANTISM_VEIL": {
            // 6. Voile d'Obscurantisme : dérive nébuleuse ondulante en 8 (Lissajous) + respiration du rayon
            o.radius = (o.baseRadius || 0.09) * (1 + 0.18 * Math.sin(o.phase * 0.65));
            o.vx = Math.cos(o.phase * 0.35 + o.id) * baseSpd * 0.72;
            o.vy = Math.sin(o.phase * 0.70 + o.id) * baseSpd * 0.72;
            break;
          }
          case "MENTAL_MIRE": {
            // 7. Marécage Mental (Procrastination) : reptation visqueuse lente attirée vers la sphère + tourbillon interne
            o.rotation += 28 * dt * menuSlowMult;
            const dx = state.playerX - o.x;
            const dy = state.playerY - o.y;
            const d = Math.hypot(dx, dy) || 1;
            o.vx = (dx / d) * baseSpd * 0.28 + Math.cos(o.phase * 0.5) * 0.02 * menuSlowMult;
            o.vy = (dy / d) * baseSpd * 0.28 + Math.sin(o.phase * 0.5) * 0.02 * menuSlowMult;
            break;
          }
          case "NARCISSUS_MIRROR": {
            // 8. Miroir de Narcisse (Illusion de l'Ego) : imite en miroir inversé les mouvements de la sphère lorsqu'elle approche
            o.rotation += 40 * dt * menuSlowMult;
            const distP = Math.hypot(state.playerX - o.x, state.playerY - o.y);
            if (distP < 0.95 && (Math.abs(state.playerVelX) > 0.01 || Math.abs(state.playerVelY) > 0.01)) {
              o.vx = (-state.playerVelX * 0.68 + Math.cos(o.phase) * 0.04) * menuSlowMult;
              o.vy = (state.playerVelY * 0.68 + Math.sin(o.phase) * 0.04) * menuSlowMult;
            } else {
              o.vx = Math.cos(o.heading || 0) * baseSpd * 0.85;
              o.vy = Math.sin(o.heading || 0) * baseSpd * 0.85;
            }
            break;
          }
        }

        o.x += o.vx * dt;
        o.y += o.vy * dt;

        if (o.x < 0.08) {
          o.x = 0.08;
          o.vx = Math.abs(o.vx);
          o.heading = Math.atan2(o.vy, o.vx);
        } else if (o.x > WORLD_SIZE - 0.08) {
          o.x = WORLD_SIZE - 0.08;
          o.vx = -Math.abs(o.vx);
          o.heading = Math.atan2(o.vy, o.vx);
        }
        if (o.y < 0.08) {
          o.y = 0.08;
          o.vy = Math.abs(o.vy);
          o.heading = Math.atan2(o.vy, o.vx);
        } else if (o.y > WORLD_SIZE - 0.08) {
          o.y = WORLD_SIZE - 0.08;
          o.vy = -Math.abs(o.vy);
          o.heading = Math.atan2(o.vy, o.vx);
        }
      }

      // Sanctuary repulsion
      for (let rIdx = 0; rIdx < state.relics.length; rIdx++) {
        const r = state.relics[rIdx];
        const dx = o.x - r.x;
        const dy = o.y - r.y;
        const d = Math.hypot(dx, dy);
        if (d < r.sanctuaryRadius + o.radius && d > 0.001) {
          o.vx = Math.abs(o.vx || baseSpd) * Math.sign(dx);
          o.vy = Math.abs(o.vy || baseSpd) * Math.sign(dy);
          o.heading = Math.atan2(o.vy, o.vx);
          o.x = r.x + (dx / d) * (r.sanctuaryRadius + o.radius + 0.005);
          o.y = r.y + (dy / d) * (r.sanctuaryRadius + o.radius + 0.005);
        }
      }

      // Peace Aura, Shield Barrier & Free Will Aegis repulsion
      const repulseRadius = state.peaceAuraTimer > 0 ? 0.24 : state.shieldBarrierTimer > 0 ? 0.16 : 0;
      if (repulseRadius > 0) {
        const dx = o.x - state.playerX;
        const dy = o.y - state.playerY;
        const d = Math.hypot(dx, dy);
        if (d < repulseRadius && d > 0.001) {
          o.x = state.playerX + (dx / d) * (repulseRadius + 0.005);
          o.y = state.playerY + (dy / d) * (repulseRadius + 0.005);
          o.vx = Math.abs(o.vx || baseSpd) * Math.sign(dx);
          o.vy = Math.abs(o.vy || baseSpd) * Math.sign(dy);
          o.heading = Math.atan2(o.vy, o.vx);
        }
      }

      // Check collision with Rescue Targets (sauf si l'obstacle est figé ou que la Pensée est protégée par Amour 💖)
      if (o.stasisTimer <= 0 && o.type !== "MENTAL_MIRE" && o.type !== "OBSCURANTISM_VEIL") {
        for (let tIdx = state.rescueTargets.length - 1; tIdx >= 0; tIdx--) {
          const t = state.rescueTargets[tIdx];
          const dtarg = Math.hypot(o.x - t.x, o.y - t.y);
          if (dtarg < o.radius + t.radius * 0.85) {
            if ((t.protectedTimer || 0) > 0) {
              // Bouclier d'Amour protège la pensée pure et fait rebondir l'obstacle
              o.vx *= -1;
              o.vy *= -1;
              o.heading = Math.atan2(o.vy, o.vx);
              continue;
            }
            const tInfo = C.RescueTargetTypes[t.type];
            spawnKillLabelGrowFade(
              t.x,
              t.y,
              t.radius,
              tInfo ? tInfo.displayName : "Pensée",
              "#F43F5E"
            );
            t.isDestroyed = true;
            state.rescueTargets.splice(tIdx, 1);
            state.targetsDestroyedCount += 1;
            spawnBurst(t.x, t.y, "#F43F5E", 12);
            addFloatingText(t.x, t.y, "💔 Pensée Perdue", "#F43F5E");
            notifyUI();
            checkLevelCompletion(appCallbacks);
          }
        }
      }

      // Interception orbitale à courte portée des bonus ANTI_ASTEROID, ANTI_DRONE, ANTI_MINE, FREE_WILL_AEGIS, HUMILITY_ANCHOR
      const distPlayer = Math.hypot(o.x - state.playerX, o.y - state.playerY);

      if (o.stasisTimer <= 0) {
        const surfaceDist = Math.max(0, distPlayer - o.radius - state.playerRadius);
        if (surfaceDist < PROXIMITY_RANGE) {
          const norm = 1 - surfaceDist / PROXIMITY_RANGE;
          const intensity = Math.pow(norm, 1.35);
          const prev = closestByType[o.type];
          if (!prev || intensity > prev.intensity) {
            closestByType[o.type] = {
              type: o.type,
              intensity,
              pan: (o.x - state.playerX) / PROXIMITY_RANGE
            };
          }
        }
      }

      const orbitalInterceptRadius = o.radius + state.playerRadius + 0.048;
      const canDestroyOrbital =
        state.plenitudeTimer > 0 ||
        (o.type === "ASTEROID" && state.antiAsteroidTimer > 0) ||
        (o.type === "LASER_DRONE" && state.antiDroneTimer > 0) ||
        (o.type === "PULSAR_MINE" && state.antiMineTimer > 0) ||
        ((o.type === "CONFORMISM_SWARM" || o.type === "DOGMATIC_PRISM") && state.freeWillTimer > 0) ||
        (o.type === "OBSCURANTISM_VEIL" && state.metacognitionTimer > 0) ||
        ((o.type === "NARCISSUS_MIRROR" || o.type === "MENTAL_MIRE") && state.humilityTimer > 0);

      if (canDestroyOrbital && distPlayer < orbitalInterceptRadius) {
        spawnKillLabelGrowFade(
          o.x,
          o.y,
          o.radius,
          getObstacleBottomLabel(o),
          o.variant ? o.variant.accentHex : "#00E5FF"
        );
        spawnSpecialEffect("LIGHTNING_ARC", state.playerX, state.playerY, "#00E5FF", 0.18, 0.45, { x2: o.x, y2: o.y });
        if (typeof A.playObstacleDestroyed === "function") {
          A.playObstacleDestroyed(o.type, (o.x - state.playerX) * 2);
        }
        state.obstacles.splice(i, 1);
        state.score += 35;
        spawnBurst(o.x, o.y, "#00E5FF", 14);
        addFloatingText(o.x, o.y, "+35 Dissous !", "#00E5FF");
        notifyUI();
        continue;
      }

      // Check collision with Player
      if (distPlayer < o.radius + state.playerRadius) {
        // Effet spécial Déphasage Contemplatif (CONTEMPLATIVE_PHASE_SHIFT) : traverse les obstacles en récoltant +15 pts & +5 Énergie
        if (state.phaseShiftTimer > 0) {
          if ((o.phaseHarvestCooldown || 0) <= 0) {
            o.phaseHarvestCooldown = 2.0;
            state.score += 15;
            state.purificationEnergy += 5;
            spawnBurst(o.x, o.y, "#C084FC", 8);
            addFloatingText(o.x, o.y, "🌌 Déphasage (+15 pts & +5 ⚡)", "#C084FC");
            notifyUI();
          }
          continue;
        }

        if (o.stasisTimer > 0 || o.type === "MENTAL_MIRE" || o.type === "OBSCURANTISM_VEIL") {
          continue;
        }

        if (o.type === "CONFORMISM_SWARM" && state.freeWillTimer <= 0) {
          state.playerX += o.vx * dt * 1.4;
          state.playerY += o.vy * dt * 1.4;
          continue;
        }

        if (o.type === "NARCISSUS_MIRROR" && state.humilityTimer <= 0) {
          const nx = (state.playerX - o.x) / Math.max(0.001, distPlayer);
          const ny = (state.playerY - o.y) / Math.max(0.001, distPlayer);
          state.playerX = o.x + nx * (o.radius + state.playerRadius + 0.06);
          state.playerY = o.y + ny * (o.radius + state.playerRadius + 0.06);
          state.score = Math.max(0, state.score - 15);
          addFloatingText(o.x, o.y, "🪞 Illusion (-15)", "#FDE047");
          A.playObstacleHit();
          notifyUI();
          continue;
        }

        if (state.invulnerableTimer <= 0 && state.shieldBarrierTimer <= 0 && state.activeSanctuaryFruit === null) {
          state.shields -= 1;
          state.invulnerableTimer = 1.6;
          A.playObstacleHit();
          spawnBurst(state.playerX, state.playerY, "#F43F5E", 18);
          addFloatingText(state.playerX, state.playerY, "💔 -1 Bouclier", "#F43F5E");
          if (state.shields <= 0) {
            state.isGameOver = true;
            A.playGameOver();
          }
          notifyUI();
        }
      }
    }

    if (typeof A.updateObstacleProximity === "function") {
      A.updateObstacleProximity(Object.values(closestByType));
    }

    // Update special visual effects in-place
    for (let i = state.specialEffects.length - 1; i >= 0; i--) {
      const fx = state.specialEffects[i];
      fx.age += dt;
      if (fx.age >= fx.duration) {
        state.specialEffects.splice(i, 1);
      }
    }

    // Update particles & floating texts in-place
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.alpha -= dt * 1.45;
      if (pt.alpha <= 0) {
        state.particles.splice(i, 1);
      }
    }

    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      if (ft.isKillLabelGrow) {
        ft.age = (ft.age || 0) + dt;
        const prog = Math.min(1, ft.age / (ft.duration || 0.95));
        ft.scale = 1.0 + prog * ((ft.maxScale || 2.35) - 1.0);
        ft.y += (ft.vy || 0.014) * dt;
        ft.alpha = prog < 0.22 ? 1.0 : Math.max(0, 1.0 - ((prog - 0.22) / 0.78));
        if (prog >= 1.0 || ft.alpha <= 0) {
          state.floatingTexts.splice(i, 1);
        }
      } else {
        ft.y += ft.vy * dt;
        ft.alpha -= dt * 0.9;
        if (ft.alpha <= 0) {
          state.floatingTexts.splice(i, 1);
        }
      }
    }

    // Vérification systématique de la condition de fin de mission à chaque tick
    checkLevelCompletion(appCallbacks);
  }

  // État visuel léger du bouclier holographique (flash d'impact & dispersion d'arc)
  const shieldFxState = {
    lastShields: null,
    lastLevel: null,
    lastTimeSec: 0,
    impactFlash: 0,
    breakSparks: []
  };

  function drawHolographicShield(ctx, px, py, pr, nowSec) {
    const dt = shieldFxState.lastTimeSec > 0
      ? Math.min(0.05, Math.max(0, nowSec - shieldFxState.lastTimeSec))
      : 0.016;
    shieldFxState.lastTimeSec = nowSec;

    const currentShields = Math.max(0, state.shields || 0);
    const maxShields = Math.max(1, state.maxShields || 3);
    const hasBarrier = (state.shieldBarrierTimer || 0) > 0;

    // Réinitialisation propre lors d'un changement de secteur
    if (shieldFxState.lastLevel !== state.levelNumber || shieldFxState.lastShields === null) {
      shieldFxState.lastLevel = state.levelNumber;
      shieldFxState.lastShields = currentShields;
      shieldFxState.impactFlash = 0;
      shieldFxState.breakSparks.length = 0;
    }

    const shieldR = pr * (hasBarrier ? 2.05 : 1.85);
    const arcRotation = nowSec * 0.65;

    // Détection de perte d'une charge -> flash + dispersion de particules sur l'arc perdu
    if (currentShields < shieldFxState.lastShields) {
      shieldFxState.impactFlash = 1.0;
      const lostSlot = currentShields;
      const slotSpan = (Math.PI * 2) / maxShields;
      const startAng = arcRotation + lostSlot * slotSpan;
      const sparkCount = 14;
      for (let i = 0; i < sparkCount; i++) {
        const ang = startAng + (slotSpan * 0.72 * i) / Math.max(1, sparkCount - 1);
        const speed = 36 + Math.random() * 68;
        shieldFxState.breakSparks.push({
          x: Math.cos(ang) * shieldR,
          y: Math.sin(ang) * shieldR,
          vx: Math.cos(ang) * speed + (Math.random() - 0.5) * 24,
          vy: Math.sin(ang) * speed + (Math.random() - 0.5) * 24,
          size: 1.8 + Math.random() * 2.2,
          alpha: 1.0,
          color: i % 3 === 0 ? "#F43F5E" : i % 3 === 1 ? "#FFFFFF" : "#00E5FF"
        });
      }
    }
    shieldFxState.lastShields = currentShields;

    // Décroissance du flash et mise à jour des particules de rupture
    if (shieldFxState.impactFlash > 0) {
      shieldFxState.impactFlash = Math.max(0, shieldFxState.impactFlash - dt * 2.4);
    }
    for (let i = shieldFxState.breakSparks.length - 1; i >= 0; i--) {
      const sp = shieldFxState.breakSparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= 0.94;
      sp.vy *= 0.94;
      sp.alpha -= dt * 2.2;
      if (sp.alpha <= 0) {
        shieldFxState.breakSparks.splice(i, 1);
      }
    }

    // Ne rien dessiner si aucun bouclier actif et aucun effet résiduel
    if (currentShields <= 0 && !hasBarrier && shieldFxState.impactFlash <= 0 && shieldFxState.breakSparks.length === 0) {
      return;
    }

    const pulse = 0.5 + 0.5 * Math.sin(nowSec * 3.0);
    const flash = shieldFxState.impactFlash;

    ctx.save();
    ctx.translate(px, py);

    if (currentShields > 0 || hasBarrier || flash > 0) {
      ctx.globalCompositeOperation = "lighter";

      // ----------------------------------------------------------------------
      // COUCHE 1 : Halo d'énergie interne (dégradé radial cyan #00E5FF pulsant)
      // ----------------------------------------------------------------------
      const haloR = shieldR * (1.02 + 0.04 * pulse);
      const haloGrad = ctx.createRadialGradient(0, 0, pr * 0.55, 0, 0, haloR);
      const baseHaloAlpha = (hasBarrier ? 0.24 : 0.14) + 0.06 * pulse + 0.22 * flash;
      haloGrad.addColorStop(0, "rgba(0, 229, 255, 0)");
      haloGrad.addColorStop(0.62, `rgba(0, 229, 255, ${(baseHaloAlpha * 0.45).toFixed(3)})`);
      haloGrad.addColorStop(0.92, `rgba(0, 229, 255, ${baseHaloAlpha.toFixed(3)})`);
      haloGrad.addColorStop(1, "rgba(0, 229, 255, 0)");

      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(0, 0, haloR, 0, Math.PI * 2);
      ctx.fill();

      // ----------------------------------------------------------------------
      // COUCHE 2 : Trame hexagonale discrète (nid d'abeille en 1 seul stroke)
      // ----------------------------------------------------------------------
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, shieldR * 0.96, 0, Math.PI * 2);
      ctx.clip();
      ctx.rotate(nowSec * 0.16);

      const cellR = shieldR * 0.36;
      const dxHex = cellR * 1.5;
      const dyHex = cellR * Math.sqrt(3);
      const hexCenters = [
        [0, 0],
        [dxHex, dyHex * 0.5],
        [dxHex, -dyHex * 0.5],
        [-dxHex, dyHex * 0.5],
        [-dxHex, -dyHex * 0.5],
        [0, dyHex],
        [0, -dyHex]
      ];

      ctx.beginPath();
      for (let c = 0; c < hexCenters.length; c++) {
        const cx = hexCenters[c][0];
        const cy = hexCenters[c][1];
        for (let s = 0; s < 6; s++) {
          const a = (s * Math.PI) / 3;
          const vx = cx + Math.cos(a) * cellR;
          const vy = cy + Math.sin(a) * cellR;
          if (s === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
      }
      const hexAlpha = 0.14 + 0.04 * pulse + 0.52 * flash;
      ctx.strokeStyle = flash > 0.15
        ? `rgba(224, 247, 255, ${Math.min(0.85, hexAlpha).toFixed(3)})`
        : `rgba(0, 229, 255, ${hexAlpha.toFixed(3)})`;
      ctx.lineWidth = flash > 0.15 ? 1.5 : 1.0;
      ctx.stroke();
      ctx.restore();

      // ----------------------------------------------------------------------
      // COUCHE 4 (arrière) : 2 rubans orbitaux elliptiques en contre-rotation
      // ----------------------------------------------------------------------
      ctx.save();
      ctx.rotate(nowSec * 0.55 + 0.35);
      ctx.beginPath();
      ctx.ellipse(0, 0, shieldR * 1.12, shieldR * 0.72, 0, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(168, 85, 247, 0.36)"; // Reflet violet subtil
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.rotate(-nowSec * 0.42 - 0.5);
      ctx.beginPath();
      ctx.ellipse(0, 0, shieldR * 1.08, shieldR * 0.78, 0, 0, Math.PI * 2);
      ctx.strokeStyle = hasBarrier
        ? "rgba(251, 191, 36, 0.5)" // Reflet or renforcé si barrière active
        : "rgba(251, 191, 36, 0.28)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();

      // ----------------------------------------------------------------------
      // COUCHE 3 : Arcs orbitaux segmentés (1 arc par charge restante)
      // Double tracé pour un effet néon fluide sans shadowBlur coûteux
      // ----------------------------------------------------------------------
      if (currentShields > 0) {
        const slotCount = Math.max(currentShields, maxShields);
        const slotSpan = (Math.PI * 2) / slotCount;
        const gap = slotCount === 1 ? 0.35 : 0.26;
        const arcLen = Math.max(0.25, slotSpan - gap);

        ctx.lineCap = "round";
        for (let i = 0; i < currentShields; i++) {
          const aStart = arcRotation + i * slotSpan + gap * 0.5;
          const aEnd = aStart + arcLen;

          // Halo externe de l'arc
          ctx.beginPath();
          ctx.arc(0, 0, shieldR, aStart, aEnd);
          ctx.strokeStyle = hasBarrier
            ? "rgba(56, 189, 248, 0.42)"
            : "rgba(0, 229, 255, 0.30)";
          ctx.lineWidth = 7.5;
          ctx.stroke();

          // Corps lumineux de l'arc
          ctx.beginPath();
          ctx.arc(0, 0, shieldR, aStart, aEnd);
          ctx.strokeStyle = flash > 0.25 ? "#FFFFFF" : "#00E5FF";
          ctx.lineWidth = 3.2;
          ctx.stroke();

          // Filet blanc interne pour l'aspect holographique
          ctx.beginPath();
          ctx.arc(0, 0, shieldR, aStart + 0.04, aEnd - 0.04);
          ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }
      }

      // ----------------------------------------------------------------------
      // COUCHE 4 (avant) : Poussière d'étoiles scintillante sur le bord
      // ----------------------------------------------------------------------
      const dustCount = 8;
      for (let d = 0; d < dustCount; d++) {
        const dir = d % 2 === 0 ? 1 : -1;
        const ang = nowSec * (0.75 + (d % 3) * 0.22) * dir + (d * Math.PI * 2) / dustCount;
        const dist = shieldR * (1.03 + 0.09 * Math.sin(nowSec * 2.3 + d * 1.7));
        const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(nowSec * 4.2 + d * 2.1));
        const sx = Math.cos(ang) * dist;
        const sy = Math.sin(ang) * dist;

        ctx.fillStyle = d % 3 === 0
          ? `rgba(253, 224, 71, ${twinkle.toFixed(2)})`   // Or
          : d % 3 === 1
            ? `rgba(192, 132, 252, ${twinkle.toFixed(2)})` // Violet
            : `rgba(224, 247, 255, ${twinkle.toFixed(2)})`; // Cyan clair
        ctx.beginPath();
        ctx.arc(sx, sy, 1.3 + (d % 2) * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Particules de dispersion lors de la perte d'une charge
    if (shieldFxState.breakSparks.length > 0) {
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < shieldFxState.breakSparks.length; i++) {
        const sp = shieldFxState.breakSparks[i];
        ctx.globalAlpha = Math.max(0, sp.alpha);
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }
  function drawCoreArchetypeObstacle(ctx, o, or, strokeHex, nowSec) {
    ctx.save();

    if (o.type === "ASTEROID") {
      // 1. PENSÉE PARASITE (Rumination) : noyau sombre + boucles sinusoïdales entrelacées
      const t = nowSec + o.phase;

      // Halo ambiant doux violacé/bleu-nuit
      const haloR = or * 1.45;
      const halo = ctx.createRadialGradient(0, 0, or * 0.2, 0, 0, haloR);
      halo.addColorStop(0, "rgba(79, 70, 229, 0.24)");
      halo.addColorStop(0.6, "rgba(56, 189, 248, 0.10)");
      halo.addColorStop(1, "rgba(15, 23, 42, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Noyau sombre violacé/bleu-nuit (garde l'émoji de variante très lisible)
      const coreR = or * 0.72;
      const coreGrad = ctx.createRadialGradient(-coreR * 0.2, -coreR * 0.2, coreR * 0.1, 0, 0, coreR);
      coreGrad.addColorStop(0, "#1E1B4B");
      coreGrad.addColorStop(0.7, "#0F172A");
      coreGrad.addColorStop(1, "#090D1C");
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(0, 0, coreR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // 2 boucles sinusoïdales fermées en contre-rotation
      ctx.globalCompositeOperation = "lighter";
      const loops = [
        { rot: t * 1.05, lobes: 3, wave: 0.16, baseR: 0.96, glow: "rgba(251, 191, 36, 0.22)", line: "rgba(253, 224, 71, 0.78)", width: 1.8 },
        { rot: -t * 0.82, lobes: 2, wave: 0.20, baseR: 0.92, glow: "rgba(56, 189, 248, 0.20)", line: "rgba(148, 210, 235, 0.78)", width: 1.6 }
      ];

      for (let l = 0; l < loops.length; l++) {
        const lp = loops[l];
        ctx.save();
        ctx.rotate(lp.rot);
        ctx.beginPath();
        const segs = 28;
        for (let s = 0; s <= segs; s++) {
          const a = (s / segs) * Math.PI * 2;
          const r = or * (lp.baseR + lp.wave * Math.sin(a * lp.lobes + t * (2.4 + l)));
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle = lp.glow;
        ctx.lineWidth = lp.width * 2.5;
        ctx.stroke();
        ctx.strokeStyle = lp.line;
        ctx.lineWidth = lp.width;
        ctx.stroke();

        // Point de rumination qui tourne en boucle sur le filament
        const dotA = t * (l === 0 ? 2.2 : -1.9);
        const dotR = or * (lp.baseR + lp.wave * Math.sin(dotA * lp.lobes + t * (2.4 + l)));
        ctx.fillStyle = l === 0 ? "#FEF08A" : "#BAE6FD";
        ctx.beginPath();
        ctx.arc(Math.cos(dotA) * dotR, Math.sin(dotA) * dotR, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (o.type === "LASER_DRONE") {
      // 2. FOYER D'ANGOISSE (Tension) : noyau orange-corail + pointes électriques vibrantes
      const isAiming = (o.dashTimer || 0) > 0.62;
      const vibFreq = isAiming ? 34 : 22;

      // Halo électrique serré
      const haloR = or * (isAiming ? 1.55 : 1.38);
      const halo = ctx.createRadialGradient(0, 0, or * 0.15, 0, 0, haloR);
      halo.addColorStop(0, "rgba(251, 146, 60, 0.34)");
      halo.addColorStop(0.55, "rgba(244, 63, 94, 0.16)");
      halo.addColorStop(1, "rgba(244, 63, 94, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, haloR, 0, Math.PI * 2);
      ctx.fill();

      // 7 pointes / micro-éclairs brisés vibrants autour du noyau
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const spikes = 7;
      const rotRad = (o.rotation * Math.PI) / 180;
      ctx.lineJoin = "miter";

      for (let k = 0; k < spikes; k++) {
        const jitterA = Math.sin(nowSec * vibFreq + k * 2.3 + o.id) * (isAiming ? 0.14 : 0.08);
        const jitterR = Math.cos(nowSec * (vibFreq * 0.85) + k * 1.7) * 0.12;
        const baseA = rotRad + (k * Math.PI * 2) / spikes + jitterA;
        const elbowA = baseA + (k % 2 === 0 ? 0.14 : -0.14);

        const x0 = Math.cos(baseA) * or * 0.62;
        const y0 = Math.sin(baseA) * or * 0.62;
        const x1 = Math.cos(elbowA) * or * 0.92;
        const y1 = Math.sin(elbowA) * or * 0.92;
        const x2 = Math.cos(baseA) * or * (1.16 + jitterR);
        const y2 = Math.sin(baseA) * or * (1.16 + jitterR);

        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = "rgba(251, 113, 133, 0.34)";
        ctx.lineWidth = 4.2;
        ctx.stroke();

        ctx.strokeStyle = isAiming ? "#FEF08A" : "#FDBA74";
        ctx.lineWidth = 1.7;
        ctx.stroke();
      }
      ctx.restore();

      // Noyau nerveux anguleux (losange tendu)
      ctx.save();
      ctx.rotate(rotRad + Math.sin(nowSec * vibFreq) * 0.06);
      const coreR = or * 0.72;
      ctx.beginPath();
      for (let s = 0; s < 4; s++) {
        const a = (s * Math.PI) / 2;
        const px = Math.cos(a) * coreR;
        const py = Math.sin(a) * coreR;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      const coreGrad = ctx.createRadialGradient(0, 0, coreR * 0.1, 0, 0, coreR);
      coreGrad.addColorStop(0, "#7C2D12");
      coreGrad.addColorStop(0.65, "#3B1018");
      coreGrad.addColorStop(1, "#1F0A10");
      ctx.fillStyle = coreGrad;
      ctx.fill();
      ctx.strokeStyle = isAiming ? "#FDE047" : (strokeHex || "#FB923C");
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();
    } else if (o.type === "PULSAR_MINE") {
      // 3. CRISE DE PANIQUE (Impulsion) : nœud explosif rouge-magenta + couronne fracturée pulsante
      const pulseWave = Math.sin(o.phase * 1.35);
      const normPulse = (pulseWave + 1) * 0.5; // 0 (contraction) -> 1 (impulsion)
      const isLunging = pulseWave > 0.72;
      const ringScale = 0.84 + 0.24 * normPulse;

      // Halo cramoisi pulsant
      const haloR = or * (1.35 + 0.30 * normPulse);
      const halo = ctx.createRadialGradient(0, 0, or * 0.1, 0, 0, haloR);
      halo.addColorStop(0, `rgba(244, 63, 94, ${(0.28 + 0.22 * normPulse).toFixed(2)})`);
      halo.addColorStop(0.55, "rgba(190, 24, 93, 0.14)");
      halo.addColorStop(1, "rgba(190, 24, 93, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Onde de choc lumineuse lors d'un bond impulsif
      if (isLunging) {
        const shockProg = (pulseWave - 0.72) / 0.28; // 0 -> 1
        const shockR = or * (1.05 + shockProg * 0.52);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.beginPath();
        ctx.arc(0, 0, shockR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(251, 113, 133, ${(0.72 * (1 - shockProg * 0.65)).toFixed(2)})`;
        ctx.lineWidth = 3.0;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, shockR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 241, 242, ${(0.85 * (1 - shockProg * 0.7)).toFixed(2)})`;
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.restore();
      }

      // Couronne fracturée (4 segments d'anneau brisés qui se contractent et se dilatent)
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.rotate(nowSec * (isLunging ? 2.6 : 1.1) + o.id);
      ctx.lineCap = "round";
      const segCount = 4;
      const segSpan = (Math.PI * 2) / segCount;
      const gap = isLunging ? 0.52 : 0.34;
      const crownR = or * ringScale;

      for (let s = 0; s < segCount; s++) {
        const a0 = s * segSpan + gap * 0.5;
        const a1 = (s + 1) * segSpan - gap * 0.5;

        ctx.beginPath();
        ctx.arc(0, 0, crownR, a0, a1);
        ctx.strokeStyle = "rgba(244, 63, 94, 0.34)";
        ctx.lineWidth = 6.0;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 0, crownR, a0, a1);
        ctx.strokeStyle = isLunging ? "#FFF1F2" : "#FB7185";
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }
      ctx.restore();

      // Nœud central explosif + cœur incandescent blanc-rose
      const coreR = or * (0.68 + 0.08 * normPulse);
      const coreGrad = ctx.createRadialGradient(0, 0, coreR * 0.08, 0, 0, coreR);
      coreGrad.addColorStop(0, isLunging ? "#FFF1F2" : "#FDA4AF");
      coreGrad.addColorStop(0.35, "#E11D48");
      coreGrad.addColorStop(0.78, "#4C0519");
      coreGrad.addColorStop(1, "#2A0410");
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(0, 0, coreR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isLunging ? "#FFE4E6" : "#F43F5E";
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    ctx.restore();
  }
  function render(appCallbacks) {
    if (!canvas || !ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const minDim = Math.min(w, h);
    const nowSec = performance.now() / 1000;
    const settings = appCallbacks ? appCallbacks.getSettings() : {};
    const sphereColor = appCallbacks ? appCallbacks.getSphereColor() : C.AvailableSphereColors[0];

    ctx.clearRect(0, 0, w, h);

    // 1. Deep space gradient background (fixe pour éviter tout bord vide lors du screen shake)
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.4, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    bgGrad.addColorStop(0, "#231536");
    bgGrad.addColorStop(0.55, "#140D26");
    bgGrad.addColorStop(1, "#080512");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    const toScreenX = (wx) => (wx - state.cameraX) * w;
    const toScreenY = (wy) => (wy - state.cameraY) * h;

    // Début du léger tremblement de caméra (monde uniquement)
    const shake = getCameraShakeOffset(nowSec);
    ctx.save();
    if (shake.x !== 0 || shake.y !== 0) {
      ctx.translate(shake.x, shake.y);
    }

    // 2. Ondes cérébrales vivantes + Fond neuro-cosmique en parallaxe (3 couches)
    drawNeuroCosmicBackground(ctx, w, h, nowSec, state.cameraX, state.cameraY, state.levelNumber);

    // 3. Optional Tactical Grid
    if (settings.showGridEnabled) {
      ctx.strokeStyle = "rgba(0, 229, 255, 0.06)";
      ctx.lineWidth = 1;
      const step = 0.25;
      for (let gx = 0; gx <= WORLD_SIZE; gx += step) {
        const sx = toScreenX(gx);
        if (sx >= 0 && sx <= w) {
          ctx.beginPath();
          ctx.moveTo(sx, 0);
          ctx.lineTo(sx, h);
          ctx.stroke();
        }
      }
      for (let gy = 0; gy <= WORLD_SIZE; gy += step) {
        const sy = toScreenY(gy);
        if (sy >= 0 && sy <= h) {
          ctx.beginPath();
          ctx.moveTo(0, sy);
          ctx.lineTo(w, sy);
          ctx.stroke();
        }
      }
    }

    // 4. Toroidal World Borders (0.0 to 4.0)
    const leftX = toScreenX(0.02);
    const rightX = toScreenX(WORLD_SIZE - 0.02);
    const topY = toScreenY(0.02);
    const bottomY = toScreenY(WORLD_SIZE - 0.02);

    ctx.save();
    ctx.strokeStyle = "rgba(251, 191, 36, 0.55)";
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 8]);
    ctx.lineDashOffset = -nowSec * 40;
    ctx.strokeRect(leftX, topY, rightX - leftX, bottomY - topY);
    ctx.restore();

    // Border Warp Wave Flash Effects
    state.borderWarpEffects.forEach(bw => {
      const alpha = (1 - bw.progress) * 0.65;
      ctx.fillStyle = `rgba(0, 229, 255, ${alpha})`;
      if (bw.side === "LEFT") ctx.fillRect(0, 0, 24 * (1 - bw.progress), h);
      if (bw.side === "RIGHT") ctx.fillRect(w - 24 * (1 - bw.progress), 0, 24, h);
      if (bw.side === "TOP") ctx.fillRect(0, 0, w, 24 * (1 - bw.progress));
      if (bw.side === "BOTTOM") ctx.fillRect(0, h - 24 * (1 - bw.progress), w, 24);
    });

    const playerScreenX = toScreenX(state.playerX);
    const playerScreenY = toScreenY(state.playerY);

    function drawProximityInteractionLink(tx, ty, targetRadiusPx, colorHex, labelText) {
      ctx.save();
      ctx.strokeStyle = colorHex;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([10, 6]);
      ctx.lineDashOffset = -nowSec * 48;
      ctx.beginPath();
      ctx.moveTo(playerScreenX, playerScreenY);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = nowSec * 36;
      ctx.beginPath();
      ctx.arc(tx, ty, targetRadiusPx * 1.42, 0, Math.PI * 2);
      ctx.stroke();

      if (labelText) {
        ctx.setLineDash([]);
        ctx.font = "bold 10px 'Plus Jakarta Sans', sans-serif";
        ctx.fillStyle = colorHex;
        ctx.textAlign = "center";
        ctx.fillText(labelText, tx, ty - targetRadiusPx * 1.65);
      }
      ctx.restore();
    }

    // 5. Relics & Sanctuaries of Harmonization
    state.relics.forEach(r => {
      if (r.isCollected) return;
      const sx = toScreenX(r.x);
      const sy = toScreenY(r.y);
      const sr = r.sanctuaryRadius * minDim;
      const rr = r.radius * minDim;

      if (sx < -sr - 40 || sx > w + sr + 40 || sy < -sr - 40 || sy > h + sr + 40) return;

      const baseColor = r.isBrainBonus ? "#F43F5E" : "#F59E0B";
      const distPlayer = Math.hypot(r.x - state.playerX, r.y - state.playerY);
      if (distPlayer <= Math.max(r.sanctuaryRadius * 1.9, 0.45)) {
        const linkColor = r.harmonizationProgress > 0.01 ? "#10B981" : baseColor;
        const linkLabel = r.harmonizationProgress > 0.01
          ? `🕊️ ${Math.round(r.harmonizationProgress * 100)}%`
          : "✨ À PROXIMITÉ";
        drawProximityInteractionLink(sx, sy, rr * 1.25, linkColor, linkLabel);
      }

      const t = nowSec + (r.id || 0) * 1.3;
      const pulse = 1 + 0.07 * Math.sin(t * 3.4);

      // 1. Dôme de Sanctuaire en volume (plus dense sur la membrane externe)
      ctx.save();
      const domeGrad = ctx.createRadialGradient(sx, sy, sr * 0.15, sx, sy, sr);
      if (r.isBrainBonus) {
        domeGrad.addColorStop(0, "rgba(244, 63, 94, 0.02)");
        domeGrad.addColorStop(0.76, "rgba(244, 63, 94, 0.08)");
        domeGrad.addColorStop(0.96, "rgba(251, 113, 133, 0.24)");
        domeGrad.addColorStop(1, "rgba(244, 63, 94, 0)");
      } else {
        domeGrad.addColorStop(0, "rgba(245, 158, 11, 0.02)");
        domeGrad.addColorStop(0.76, "rgba(245, 158, 11, 0.08)");
        domeGrad.addColorStop(0.96, "rgba(251, 191, 36, 0.24)");
        domeGrad.addColorStop(1, "rgba(245, 158, 11, 0)");
      }
      ctx.fillStyle = domeGrad;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();

      // Fin liseré tournant du Sanctuaire
      ctx.strokeStyle = r.isBrainBonus ? "rgba(251, 113, 133, 0.36)" : "rgba(251, 191, 36, 0.36)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -nowSec * 18;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Onde d'harmonisation intérieure qui respire
      const waveProg = (nowSec * 0.45 + (r.id || 0) * 0.3) % 1;
      ctx.strokeStyle = r.isBrainBonus
        ? `rgba(253, 164, 175, ${(0.22 * (1 - waveProg)).toFixed(2)})`
        : `rgba(253, 224, 71, ${(0.22 * (1 - waveProg)).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(sx, sy, rr + (sr - rr) * waveProg, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 2. Arc de progression d'harmonisation lumineux
      if (r.harmonizationProgress > 0.01) {
        const endAng = -Math.PI / 2 + Math.PI * 2 * r.harmonizationProgress;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(sx, sy, sr, -Math.PI / 2, endAng);
        ctx.strokeStyle = "rgba(16, 185, 129, 0.38)";
        ctx.lineWidth = 8;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(sx, sy, sr, -Math.PI / 2, endAng);
        ctx.strokeStyle = "#10B981";
        ctx.lineWidth = 3.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(sx, sy, sr, -Math.PI / 2, endAng);
        ctx.strokeStyle = "rgba(236, 253, 245, 0.85)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }

      // 3. Corps de la Relique en volume 3D
      ctx.save();
      ctx.translate(sx, sy);

      if (r.isBrainBonus) {
        // --- RELIQUE CERVEAU (135 Fragments) : Profil anatomique 3D (cortex, cervelet, tronc & circonvolutions) ---
        const s = rr * 0.96 * pulse;

        // 1. Halo neuro-lumineux rose-magenta
        const haloR = s * 1.95;
        const halo = ctx.createRadialGradient(0, -s * 0.05, s * 0.15, 0, -s * 0.05, haloR);
        halo.addColorStop(0, "rgba(244, 63, 94, 0.44)");
        halo.addColorStop(0.55, "rgba(190, 24, 93, 0.16)");
        halo.addColorStop(1, "rgba(15, 23, 42, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, -s * 0.05, haloR, 0, Math.PI * 2);
        ctx.fill();

        // 2. Tronc cérébral (tige courte en bas au centre-arrière)
        ctx.beginPath();
        ctx.moveTo(s * 0.02, s * 0.30);
        ctx.quadraticCurveTo(s * 0.04, s * 0.62, s * 0.14, s * 0.84);
        ctx.quadraticCurveTo(s * 0.26, s * 0.86, s * 0.32, s * 0.78);
        ctx.quadraticCurveTo(s * 0.24, s * 0.56, s * 0.26, s * 0.32);
        ctx.closePath();
        const stemGrad = ctx.createLinearGradient(0, s * 0.30, s * 0.28, s * 0.84);
        stemGrad.addColorStop(0, "#E11D48");
        stemGrad.addColorStop(0.6, "#9F1239");
        stemGrad.addColorStop(1, "#4C0519");
        ctx.fillStyle = stemGrad;
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 228, 230, 0.45)";
        ctx.lineWidth = 1.1;
        ctx.stroke();

        // 3. Cervelet (lobe strié niché sous l'arrière du cortex)
        ctx.save();
        ctx.translate(s * 0.46, s * 0.44);
        ctx.rotate(-0.22);
        const cbGrad = ctx.createRadialGradient(-s * 0.10, -s * 0.08, s * 0.04, 0, 0, s * 0.38);
        cbGrad.addColorStop(0, "#FDA4AF");
        cbGrad.addColorStop(0.55, "#BE123C");
        cbGrad.addColorStop(1, "#4C0519");
        ctx.fillStyle = cbGrad;
        ctx.beginPath();
        ctx.ellipse(0, 0, s * 0.35, s * 0.23, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 228, 230, 0.50)";
        ctx.lineWidth = 1.1;
        ctx.stroke();

        // Fines stries caractéristiques du cervelet
        ctx.strokeStyle = "rgba(76, 5, 25, 0.65)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-s * 0.24, -s * 0.07);
        ctx.quadraticCurveTo(0, -s * 0.02, s * 0.24, -s * 0.08);
        ctx.moveTo(-s * 0.26, s * 0.04);
        ctx.quadraticCurveTo(0, s * 0.09, s * 0.24, s * 0.03);
        ctx.moveTo(-s * 0.18, s * 0.14);
        ctx.quadraticCurveTo(0, s * 0.17, s * 0.18, s * 0.13);
        ctx.stroke();
        ctx.restore();

        // 4. Cortex cérébral (silhouette de profil reconnaissable : lobes frontal, pariétal, occipital & temporal)
        ctx.beginPath();
        ctx.moveTo(-s * 0.78, s * 0.22);
        // Lobe frontal (gauche) -> sommet
        ctx.bezierCurveTo(-s * 1.06, s * 0.02, -s * 1.02, -s * 0.54, -s * 0.56, -s * 0.78);
        // Sommet pariétal
        ctx.bezierCurveTo(-s * 0.18, -s * 0.98, s * 0.38, -s * 0.96, s * 0.74, -s * 0.66);
        // Lobe occipital (droite)
        ctx.bezierCurveTo(s * 1.06, -s * 0.40, s * 1.06, s * 0.10, s * 0.76, s * 0.28);
        // Creux au-dessus du cervelet -> lobe temporal (bas)
        ctx.bezierCurveTo(s * 0.50, s * 0.40, s * 0.20, s * 0.34, -s * 0.04, s * 0.42);
        ctx.bezierCurveTo(-s * 0.38, s * 0.48, -s * 0.64, s * 0.38, -s * 0.78, s * 0.22);
        ctx.closePath();

        const cortexGrad = ctx.createRadialGradient(-s * 0.32, -s * 0.38, s * 0.10, 0, -s * 0.12, s * 1.18);
        cortexGrad.addColorStop(0, "#FFE4E6");
        cortexGrad.addColorStop(0.30, "#FB7185");
        cortexGrad.addColorStop(0.72, "#BE123C");
        cortexGrad.addColorStop(1, "#4C0519");
        ctx.fillStyle = cortexGrad;
        ctx.fill();

        ctx.strokeStyle = "rgba(255, 228, 230, 0.72)";
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // 5. Circonvolutions cérébrales (sillons sombres + bordure claire en relief 3D)
        const traceGyri = () => {
          ctx.beginPath();
          // Scissure de Sylvius (séparation lobe temporal)
          ctx.moveTo(-s * 0.54, s * 0.16);
          ctx.bezierCurveTo(-s * 0.22, s * 0.12, s * 0.06, s * 0.06, s * 0.32, -s * 0.10);
          // Pli frontal (gauche)
          ctx.moveTo(-s * 0.74, -s * 0.20);
          ctx.bezierCurveTo(-s * 0.58, -s * 0.54, -s * 0.24, -s * 0.44, -s * 0.28, -s * 0.14);
          ctx.moveTo(-s * 0.56, -s * 0.12);
          ctx.quadraticCurveTo(-s * 0.42, -s * 0.24, -s * 0.36, -s * 0.04);
          // Plis pariétaux (haut centre)
          ctx.moveTo(-s * 0.14, -s * 0.76);
          ctx.bezierCurveTo(s * 0.02, -s * 0.50, -s * 0.14, -s * 0.32, s * 0.04, -s * 0.18);
          ctx.moveTo(s * 0.26, -s * 0.72);
          ctx.bezierCurveTo(s * 0.42, -s * 0.48, s * 0.16, -s * 0.34, s * 0.36, -s * 0.22);
          // Pli occipital (droite)
          ctx.moveTo(s * 0.58, -s * 0.46);
          ctx.bezierCurveTo(s * 0.80, -s * 0.26, s * 0.72, s * 0.02, s * 0.46, s * 0.08);
          // Pli temporal inférieur (bas)
          ctx.moveTo(-s * 0.34, s * 0.28);
          ctx.quadraticCurveTo(-s * 0.06, s * 0.22, s * 0.16, s * 0.26);
        };

        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // Reflet clair légèrement décalé (donne le bombé des circonvolutions)
        ctx.save();
        ctx.translate(-1, -1);
        traceGyri();
        ctx.strokeStyle = "rgba(255, 228, 230, 0.42)";
        ctx.lineWidth = Math.max(1.2, s * 0.075);
        ctx.stroke();
        ctx.restore();

        // Sillon sombre principal
        traceGyri();
        ctx.strokeStyle = "rgba(76, 5, 25, 0.74)";
        ctx.lineWidth = Math.max(1.5, s * 0.09);
        ctx.stroke();

        // 6. Étincelles synaptiques lumineuses qui parcourent le cortex
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const sparks = [
          { x: -s * 0.42, y: -s * 0.34, col: "#38BDF8" },
          { x: s * 0.06, y: -s * 0.46, col: "#FEF08A" },
          { x: s * 0.48, y: -s * 0.12, col: "#FFFFFF" }
        ];
        for (let i = 0; i < sparks.length; i++) {
          const sp = sparks[i];
          const glow = 0.35 + 0.65 * Math.abs(Math.sin(t * 3.2 + i * 2.1));
          ctx.globalAlpha = glow;
          ctx.fillStyle = sp.col;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, Math.max(1.8, s * 0.09), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else {
        // --- RELIQUE DE FRUIT : gemme dorée 3D + couronne de pétales lumineux ---
        const haloR = rr * 1.85 * pulse;
        const halo = ctx.createRadialGradient(0, 0, rr * 0.15, 0, 0, haloR);
        halo.addColorStop(0, "rgba(254, 240, 138, 0.48)");
        halo.addColorStop(0.5, "rgba(245, 158, 11, 0.20)");
        halo.addColorStop(1, "rgba(15, 23, 42, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, haloR, 0, Math.PI * 2);
        ctx.fill();

        // Couronne de 4 pétales lumineux en rotation lente
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.rotate(t * 0.55);
        for (let p = 0; p < 4; p++) {
          ctx.save();
          ctx.rotate((p * Math.PI) / 2);
          const petGrad = ctx.createLinearGradient(0, 0, rr * 1.32, 0);
          petGrad.addColorStop(0, "rgba(254, 249, 195, 0.75)");
          petGrad.addColorStop(0.55, "rgba(245, 158, 11, 0.42)");
          petGrad.addColorStop(1, "rgba(245, 158, 11, 0)");
          ctx.fillStyle = petGrad;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(rr * 0.65, -rr * 0.34, rr * 1.30, 0);
          ctx.quadraticCurveTo(rr * 0.65, rr * 0.34, 0, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();

        // Sphère/gemme dorée principale en volume 3D
        const gemR = rr * 0.78 * pulse;
        const gemGrad = ctx.createRadialGradient(-gemR * 0.34, -gemR * 0.34, gemR * 0.08, 0, 0, gemR);
        gemGrad.addColorStop(0, "#FFFBEB");
        gemGrad.addColorStop(0.28, "#FDE047");
        gemGrad.addColorStop(0.68, "#D97706");
        gemGrad.addColorStop(1, "#78350F");
        ctx.fillStyle = gemGrad;
        ctx.beginPath();
        ctx.arc(0, 0, gemR, 0, Math.PI * 2);
        ctx.fill();

        // Fin biseau doré
        ctx.strokeStyle = "rgba(254, 243, 199, 0.78)";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Reflet spéculaire cristallin en haut à gauche
        ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
        ctx.beginPath();
        ctx.ellipse(-gemR * 0.30, -gemR * 0.30, gemR * 0.28, gemR * 0.14, -0.65, 0, Math.PI * 2);
        ctx.fill();

        // Cœur incandescent
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const innerGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, gemR * 0.55);
        innerGlow.addColorStop(0, "rgba(255, 255, 255, 0.85)");
        innerGlow.addColorStop(1, "rgba(253, 224, 71, 0)");
        ctx.fillStyle = innerGlow;
        ctx.beginPath();
        ctx.arc(0, 0, gemR * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // Label
      ctx.fillStyle = "#F8FAFC";
      ctx.font = "bold 12px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(r.fruitName, sx, sy + rr + 16);
    });

    // 5.5 Flammes de feu (Étape 2 : Le Décodage)
    state.meditationFlames.forEach(fl => {
      const sx = toScreenX(fl.x);
      const sy = toScreenY(fl.y);
      const fr = Math.max(13, Math.min(24, fl.radius * minDim));
      if (sx < -fr * 3 || sx > w + fr * 3 || sy < -fr * 3 || sy > h + fr * 3) return;

      const distPlayer = Math.hypot(fl.x - state.playerX, fl.y - state.playerY);
      if (distPlayer <= 0.45) {
        drawProximityInteractionLink(sx, sy, fr * 1.15, "#F97316", "🔥 LE DÉCODAGE");
      }

      drawMeditationFlame(ctx, sx, sy, fr, fl.phase, nowSec);

      ctx.save();
      ctx.fillStyle = "#FDE68A";
      ctx.font = "600 11px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Le Décodage", sx, sy + fr * 0.72 + 14);
      ctx.restore();
    });

    // 5.6 Boucliers cristallins (Étape 3 : Parole Bouclier)
    state.meditationShields.forEach(sh => {
      const sx = toScreenX(sh.x);
      const sy = toScreenY(sh.y);
      const sr = Math.max(14, Math.min(25, sh.radius * minDim));
      if (sx < -sr * 3 || sx > w + sr * 3 || sy < -sr * 3 || sy > h + sr * 3) return;

      const distPlayer = Math.hypot(sh.x - state.playerX, sh.y - state.playerY);
      if (distPlayer <= 0.45) {
        drawProximityInteractionLink(sx, sy, sr * 1.18, "#10B981", "🛡️ BOUCLIER");
      }

      drawShieldWord(ctx, sx, sy, sr, sh.phase, nowSec);

      ctx.save();
      ctx.fillStyle = "#A7F3D0";
      ctx.font = "600 11px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Parole Bouclier", sx, sy + sr * 1.15 + 14);
      ctx.restore();
    });

    // 6. Power-Ups (Capsules cristallines 3D)
    state.powerUps.forEach(p => {
      const sx = toScreenX(p.x);
      const sy = toScreenY(p.y);
      const pr = p.radius * minDim;
      if (sx < -50 || sx > w + 50 || sy < -50 || sy > h + 50) return;

      const info = C.PowerUpTypes[p.type] || C.PowerUpTypes.SHIELD;
      const pColor = info.colorHex || "#00E5FF";
      const distPlayer = Math.hypot(p.x - state.playerX, p.y - state.playerY);
      if (distPlayer <= 0.40) {
        drawProximityInteractionLink(sx, sy, pr, pColor, null);
      }

      const rCur = pr * (1 + 0.07 * Math.sin(p.phase));
      ctx.save();
      ctx.translate(sx, sy);

      // 1. Halo ambiant doux
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const halo = ctx.createRadialGradient(0, 0, rCur * 0.25, 0, 0, rCur * 1.75);
      halo.addColorStop(0, `${pColor}66`);
      halo.addColorStop(0.55, `${pColor}22`);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, rCur * 1.75, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 2. Bague métallique/cristalline extérieure en volume
      const rimGrad = ctx.createLinearGradient(-rCur, -rCur, rCur, rCur);
      rimGrad.addColorStop(0, "#FFFFFF");
      rimGrad.addColorStop(0.35, pColor);
      rimGrad.addColorStop(1, "#0F172A");
      ctx.fillStyle = rimGrad;
      ctx.beginPath();
      ctx.arc(0, 0, rCur * 1.08, 0, Math.PI * 2);
      ctx.fill();

      // 3. Cœur en verre bombé sombre (garde l'icône très lisible)
      const orbGrad = ctx.createRadialGradient(-rCur * 0.32, -rCur * 0.32, rCur * 0.08, 0, 0, rCur * 0.96);
      orbGrad.addColorStop(0, "#334155");
      orbGrad.addColorStop(0.45, "#0F172A");
      orbGrad.addColorStop(0.88, "#060B18");
      orbGrad.addColorStop(1, pColor);
      ctx.fillStyle = orbGrad;
      ctx.beginPath();
      ctx.arc(0, 0, rCur * 0.94, 0, Math.PI * 2);
      ctx.fill();

      // 4. Anneau orbital discret qui tourne autour de la capsule
      ctx.save();
      ctx.rotate(nowSec * 1.4 + p.phase);
      ctx.strokeStyle = `${pColor}AA`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, rCur * 1.24, -0.5, 1.3);
      ctx.stroke();
      ctx.restore();

      // 5. Reflet spéculaire supérieur (effet bulle de verre)
      ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
      ctx.beginPath();
      ctx.ellipse(-rCur * 0.28, -rCur * 0.36, rCur * 0.38, rCur * 0.16, -0.45, 0, Math.PI * 2);
      ctx.fill();

      // Icône centrale
      ctx.font = `${Math.round(rCur * 1.05)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(info.iconLabel, 0, 1);
      ctx.restore();
    });

    // 7. Rescue Targets (Pensées Pures : perles cristallines + pétales lumineux 3D)
    state.rescueTargets.forEach(t => {
      if (t.isSaved || t.isDestroyed) return;
      const sx = toScreenX(t.x);
      const sy = toScreenY(t.y);
      const tr = t.radius * minDim;
      if (sx < -50 || sx > w + 50 || sy < -50 || sy > h + 50) return;

      const info = C.RescueTargetTypes[t.type] || { colorHex: "#38BDF8" };
      const tColor = info.colorHex || "#38BDF8";
      const distPlayer = Math.hypot(t.x - state.playerX, t.y - state.playerY);
      if (distPlayer <= 0.42) {
        drawProximityInteractionLink(sx, sy, tr, tColor, null);
      }

      const time = nowSec + (t.phase || 0);
      const rCur = tr * (1.02 + 0.08 * Math.sin(t.phase));
      ctx.save();
      ctx.translate(sx, sy);

      // 1. Bulle protectrice d'Amour en verre rosé bombé si active
      if ((t.protectedTimer || 0) > 0) {
        const shieldR = rCur * 1.72;
        const shieldGrad = ctx.createRadialGradient(-shieldR * 0.3, -shieldR * 0.3, shieldR * 0.15, 0, 0, shieldR);
        shieldGrad.addColorStop(0, "rgba(255, 228, 230, 0.26)");
        shieldGrad.addColorStop(0.72, "rgba(244, 63, 94, 0.14)");
        shieldGrad.addColorStop(0.95, "rgba(251, 113, 133, 0.42)");
        shieldGrad.addColorStop(1, "rgba(244, 63, 94, 0)");
        ctx.fillStyle = shieldGrad;
        ctx.beginPath();
        ctx.arc(0, 0, shieldR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "rgba(255, 241, 242, 0.48)";
        ctx.beginPath();
        ctx.ellipse(-shieldR * 0.32, -shieldR * 0.36, shieldR * 0.28, shieldR * 0.11, -0.55, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Halo radieux ambiant
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const halo = ctx.createRadialGradient(0, 0, rCur * 0.15, 0, 0, rCur * 2.05);
      halo.addColorStop(0, `${tColor}88`);
      halo.addColorStop(0.45, `${tColor}28`);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, rCur * 2.05, 0, Math.PI * 2);
      ctx.fill();

      // 3. Couronne de 4 pétales de lumière effilés en rotation douce
      ctx.rotate(time * 0.75);
      for (let p = 0; p < 4; p++) {
        ctx.save();
        ctx.rotate((p * Math.PI) / 2);
        const petGrad = ctx.createLinearGradient(0, 0, rCur * 1.55, 0);
        petGrad.addColorStop(0, "rgba(255, 255, 255, 0.72)");
        petGrad.addColorStop(0.45, `${tColor}77`);
        petGrad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = petGrad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(rCur * 0.72, -rCur * 0.36, rCur * 1.52, 0);
        ctx.quadraticCurveTo(rCur * 0.72, rCur * 0.36, 0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // 4. Perle opalescente bombée en volume 3D
      const orbR = rCur * 0.86;
      const pearlGrad = ctx.createRadialGradient(-orbR * 0.34, -orbR * 0.34, orbR * 0.08, 0, 0, orbR);
      pearlGrad.addColorStop(0, "#FFFFFF");
      pearlGrad.addColorStop(0.30, tColor);
      pearlGrad.addColorStop(0.76, "#1E293B");
      pearlGrad.addColorStop(1, "#090D1C");
      ctx.fillStyle = pearlGrad;
      ctx.beginPath();
      ctx.arc(0, 0, orbR, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(255, 255, 255, 0.74)";
      ctx.lineWidth = 1.3;
      ctx.stroke();

      // 5. Étincelle cristalline sculptée à 4 pointes au cœur (remplace l'émoji)
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.rotate(-time * 0.9);
      const starR = orbR * 0.62;
      const starIn = orbR * 0.18;
      ctx.beginPath();
      for (let k = 0; k < 4; k++) {
        const a0 = (k * Math.PI) / 2;
        const aMid = a0 + Math.PI / 4;
        const xTip = Math.cos(a0) * starR;
        const yTip = Math.sin(a0) * starR;
        const xIn = Math.cos(aMid) * starIn;
        const yIn = Math.sin(aMid) * starIn;
        if (k === 0) ctx.moveTo(xTip, yTip);
        else ctx.lineTo(xTip, yTip);
        ctx.lineTo(xIn, yIn);
      }
      ctx.closePath();
      ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
      ctx.fill();
      ctx.restore();

      // 6. Reflet nacré supérieur
      ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
      ctx.beginPath();
      ctx.ellipse(-orbR * 0.30, -orbR * 0.32, orbR * 0.28, orbR * 0.13, -0.62, 0, Math.PI * 2);
      ctx.fill();

      // 7. 2 micro-lucioles orbitales
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let m = 0; m < 2; m++) {
        const ma = time * 2.1 + m * Math.PI;
        const mx = Math.cos(ma) * rCur * 1.24;
        const my = Math.sin(ma) * rCur * 0.92;
        ctx.fillStyle = m === 0 ? "#FFFFFF" : tColor;
        ctx.beginPath();
        ctx.arc(mx, my, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.restore();
    });

    // 8. Infected & Purified Neurons (Cellules organiques 3D + dendrites charnues + noyau sculpté)
    const renderAvailableVirtueIds = getAvailableVirtueIdsSet();
    state.infectedNeurons.forEach(n => {
      const sx = toScreenX(n.x);
      const sy = toScreenY(n.y);
      const nr = n.radius * minDim;
      if (sx < -80 || sx > w + 80 || sy < -80 || sy > h + 80) return;

      const corr = C.NeuronCorruptionTypes[n.corruptionType];
      const progPct = Math.round((n.purificationProgress || 0) * 100);
      const color = n.isPurified ? "#10B981" : progPct >= 50 ? "#38BDF8" : (corr.corruptedColorHex || "#A855F7");
      const distPlayer = Math.hypot(n.x - state.playerX, n.y - state.playerY);
      if (!n.isPurified && distPlayer <= 0.55 && isVirtueInListForNeuron(n, renderAvailableVirtueIds)) {
        const linkColor = state.purificationEnergy >= 10 ? "#FBBF24" : "#00E5FF";
        const linkLabel = progPct > 0 ? `🎯 ${progPct}% PURIFIÉ` : "🎯 À PROXIMITÉ";
        drawProximityInteractionLink(sx, sy, nr, linkColor, linkLabel);
      }

      const t = nowSec + (n.phase || 0);
      const somaR = nr * (0.94 + 0.06 * Math.sin(n.phase));
      ctx.save();
      ctx.translate(sx, sy);

      // 1. Halo cellulaire volumétrique
      const haloR = nr * (n.isPurified ? 2.05 : 1.78);
      const halo = ctx.createRadialGradient(0, 0, nr * 0.18, 0, 0, haloR);
      halo.addColorStop(0, n.isPurified ? "rgba(16, 185, 129, 0.36)" : `${color}42`);
      halo.addColorStop(0.58, n.isPurified ? "rgba(16, 185, 129, 0.14)" : `${color}16`);
      halo.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Rotation harmonieuse continue une fois purifié
      if (n.isPurified) {
        ctx.rotate(n.spinAngle || 0);
      }

      // 2. 6 dendrites charnues effilées en volume + influx bioélectrique + bourgeons 3D
      for (let d = 0; d < 6; d++) {
        const sway = n.isPurified ? 0 : Math.sin(n.phase * 0.75 + d * 1.15) * 0.16;
        const ang = (Math.PI * 2 * d) / 6 + sway;
        const dirX = Math.cos(ang);
        const dirY = Math.sin(ang);
        const perpX = -dirY;
        const perpY = dirX;

        const bend = (d % 2 === 0 ? 1 : -1) * nr * (n.isPurified ? 0.18 : 0.24);
        const ctrlX = dirX * nr * 0.92 + perpX * bend;
        const ctrlY = dirY * nr * 0.92 + perpY * bend;
        const tipX = dirX * nr * 1.52;
        const tipY = dirY * nr * 1.52;

        const wBase = nr * 0.25;
        const wMid = nr * 0.095;
        const wTip = nr * 0.045;

        const bLx = dirX * nr * 0.34 + perpX * wBase;
        const bLy = dirY * nr * 0.34 + perpY * wBase;
        const bRx = dirX * nr * 0.34 - perpX * wBase;
        const bRy = dirY * nr * 0.34 - perpY * wBase;

        const cLx = ctrlX + perpX * wMid;
        const cLy = ctrlY + perpY * wMid;
        const cRx = ctrlX - perpX * wMid;
        const cRy = ctrlY - perpY * wMid;

        const tLx = tipX + perpX * wTip;
        const tLy = tipY + perpY * wTip;
        const tRx = tipX - perpX * wTip;
        const tRy = tipY - perpY * wTip;

        // Bras organique plein en dégradé (base charnue -> pointe lumineuse)
        const armGrad = ctx.createLinearGradient(0, 0, tipX, tipY);
        if (n.isPurified) {
          armGrad.addColorStop(0, "#065F46");
          armGrad.addColorStop(0.55, "#10B981");
          armGrad.addColorStop(1, "#A7F3D0");
        } else {
          armGrad.addColorStop(0, "#0F172A");
          armGrad.addColorStop(0.52, `${color}CC`);
          armGrad.addColorStop(1, color);
        }
        ctx.fillStyle = armGrad;
        ctx.beginPath();
        ctx.moveTo(bLx, bLy);
        ctx.quadraticCurveTo(cLx, cLy, tLx, tLy);
        ctx.lineTo(tRx, tRy);
        ctx.quadraticCurveTo(cRx, cRy, bRx, bRy);
        ctx.closePath();
        ctx.fill();

        // Gouttelette d'influx nerveux qui voyage le long de la dendrite
        const u = n.isPurified
          ? (nowSec * 0.95 + d * 0.17) % 1
          : (Math.sin(t * 2.1 + d * 1.7) * 0.5 + 0.5);
        const impX = 2 * (1 - u) * u * ctrlX + u * u * tipX;
        const impY = 2 * (1 - u) * u * ctrlY + u * u * tipY;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = n.isPurified ? "rgba(236, 253, 245, 0.90)" : "rgba(255, 255, 255, 0.72)";
        ctx.beginPath();
        ctx.arc(impX, impY, n.isPurified ? 2.4 : 1.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Bourgeon synaptique bombé en volume 3D au bout de la dendrite
        const bulbR = n.isPurified ? 5.6 : 4.4;
        const bulbGrad = ctx.createRadialGradient(
          tipX - bulbR * 0.32,
          tipY - bulbR * 0.32,
          bulbR * 0.1,
          tipX,
          tipY,
          bulbR
        );
        bulbGrad.addColorStop(0, "#FFFFFF");
        bulbGrad.addColorStop(0.38, n.isPurified ? "#34D399" : color);
        bulbGrad.addColorStop(1, "#090D1C");
        ctx.fillStyle = bulbGrad;
        ctx.beginPath();
        ctx.arc(tipX, tipY, bulbR, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Corps cellulaire (Soma) organique bombé en 3D
      ctx.beginPath();
      if (n.isPurified) {
        ctx.arc(0, 0, somaR, 0, Math.PI * 2);
      } else {
        // Membrane légèrement ondulante quand le neurone est corrompu
        const segs = 24;
        for (let s = 0; s <= segs; s++) {
          const a = (s / segs) * Math.PI * 2;
          const wobble = 1 + 0.065 * Math.sin(a * 3 + t * 2.8) + 0.035 * Math.cos(a * 5 - t * 2.1);
          const px = Math.cos(a) * somaR * wobble;
          const py = Math.sin(a) * somaR * wobble;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      }

      const somaGrad = ctx.createRadialGradient(-somaR * 0.32, -somaR * 0.32, somaR * 0.08, 0, 0, somaR * 1.08);
      if (n.isPurified) {
        somaGrad.addColorStop(0, "#ECFDF5");
        somaGrad.addColorStop(0.28, "#10B981");
        somaGrad.addColorStop(0.74, "#064E3B");
        somaGrad.addColorStop(1, "#022C22");
      } else {
        somaGrad.addColorStop(0, "#334155");
        somaGrad.addColorStop(0.36, "#1E1B4B");
        somaGrad.addColorStop(0.78, "#0B1024");
        somaGrad.addColorStop(1, color);
      }
      ctx.fillStyle = somaGrad;
      ctx.fill();

      ctx.lineWidth = 2.0;
      ctx.strokeStyle = n.isPurified ? "rgba(167, 243, 208, 0.85)" : `${color}CC`;
      ctx.stroke();

      // 4. Noyau cellulaire sculpté en 3D (remplace les émojis 🦠 et 🌟)
      if (n.isPurified) {
        // Corolle cristalline émeraude-or rayonnante
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let p = 0; p < 6; p++) {
          ctx.save();
          ctx.rotate((p * Math.PI) / 3);
          const petGrad = ctx.createLinearGradient(0, 0, somaR * 0.72, 0);
          petGrad.addColorStop(0, "rgba(255, 255, 255, 0.92)");
          petGrad.addColorStop(0.5, "rgba(110, 231, 183, 0.72)");
          petGrad.addColorStop(1, "rgba(253, 224, 71, 0)");
          ctx.fillStyle = petGrad;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(somaR * 0.36, -somaR * 0.16, somaR * 0.70, 0);
          ctx.quadraticCurveTo(somaR * 0.36, somaR * 0.16, 0, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        const coreGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, somaR * 0.38);
        coreGlow.addColorStop(0, "#FFFFFF");
        coreGlow.addColorStop(0.55, "rgba(254, 240, 138, 0.85)");
        coreGlow.addColorStop(1, "rgba(16, 185, 129, 0)");
        ctx.fillStyle = coreGlow;
        ctx.beginPath();
        ctx.arc(0, 0, somaR * 0.38, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        // Noyau infecté : poche sombre + 3 nodules parasitaires bombés qui palpitent
        const pocketR = somaR * 0.56;
        const pocketGrad = ctx.createRadialGradient(0, 0, pocketR * 0.1, 0, 0, pocketR);
        pocketGrad.addColorStop(0, "#020617");
        pocketGrad.addColorStop(0.75, "rgba(15, 23, 42, 0.75)");
        pocketGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = pocketGrad;
        ctx.beginPath();
        ctx.arc(0, 0, pocketR, 0, Math.PI * 2);
        ctx.fill();

        const noduleScale = progPct >= 50 ? 0.76 : 1.0;
        for (let k = 0; k < 3; k++) {
          const na = t * 0.9 + (k * Math.PI * 2) / 3;
          const distN = somaR * 0.24 * noduleScale;
          const nx = Math.cos(na) * distN;
          const ny = Math.sin(na) * distN;
          const nrN = somaR * (0.24 + 0.04 * Math.sin(t * 4.2 + k * 2.1)) * noduleScale;

          const nodGrad = ctx.createRadialGradient(nx - nrN * 0.3, ny - nrN * 0.3, nrN * 0.1, nx, ny, nrN);
          nodGrad.addColorStop(0, progPct >= 50 ? "#E0F2FE" : "#FDE68A");
          nodGrad.addColorStop(0.38, color);
          nodGrad.addColorStop(1, "#090D1C");
          ctx.fillStyle = nodGrad;
          ctx.beginPath();
          ctx.arc(nx, ny, nrN, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 5. Reflet spéculaire humide sur la membrane du soma
      ctx.fillStyle = n.isPurified ? "rgba(255, 255, 255, 0.52)" : "rgba(255, 255, 255, 0.24)";
      ctx.beginPath();
      ctx.ellipse(-somaR * 0.32, -somaR * 0.34, somaR * 0.34, somaR * 0.15, -0.58, 0, Math.PI * 2);
      ctx.fill();

      // 6. Anneau de progression lumineux (50% / 100%)
      if (!n.isPurified && n.purificationProgress > 0) {
        const endAng = -Math.PI / 2 + Math.PI * 2 * Math.min(1, n.purificationProgress);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(0, 0, nr * 1.24, -Math.PI / 2, endAng);
        ctx.strokeStyle = "rgba(16, 185, 129, 0.38)";
        ctx.lineWidth = 7.5;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, nr * 1.24, -Math.PI / 2, endAng);
        ctx.strokeStyle = "#10B981";
        ctx.lineWidth = 3.2;
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();

      // Symptom label below (toujours horizontal et lisible)
      ctx.save();
      ctx.font = "bold 11px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      const statusPrefix = !n.isPurified && progPct > 0 ? `${progPct}% • ` : "";
      ctx.fillText(n.isPurified ? "Neurone Purifié" : `${statusPrefix}${corr.symptomLabel}`, sx, sy + nr + 16);
      ctx.restore();
    });

    // 9. Obstacles (8 Archetypes + 29 Variants with Distinct Movement Visuals)
    state.obstacles.forEach(o => {
      const sx = toScreenX(o.x);
      const sy = toScreenY(o.y);
      const or = o.radius * minDim;
      if (sx < -120 || sx > w + 120 || sy < -120 || sy > h + 120) return;

      const arch = C.ObstacleTypes[o.type] || C.ObstacleTypes.ASTEROID;
      const fillHex = o.variant ? o.variant.colorHex : arch.colorHex;
      const strokeHex = o.variant ? o.variant.accentHex : arch.strokeHex;

      if (isVirtueInListForObstacle(o, renderAvailableVirtueIds) && state.purificationEnergy >= 10) {
        const distPlayer = Math.hypot(o.x - state.playerX, o.y - state.playerY);
        if (distPlayer <= 0.50) {
          drawProximityInteractionLink(sx, sy, or, "#10B981", "⚖️ CIBLE VERTU");
        }
      }

      ctx.save();
      ctx.translate(sx, sy);

      if (o.type === "MENTAL_MIRE") {
        // MARÉCAGE MENTAL : vortex visqueux profond + filaments spirales + bulles
        const t = nowSec + (o.phase || 0);

        const mireGrad = ctx.createRadialGradient(0, 0, or * 0.08, 0, 0, or * 1.06);
        mireGrad.addColorStop(0, "rgba(10, 26, 8, 0.88)");
        mireGrad.addColorStop(0.42, "rgba(54, 83, 20, 0.56)");
        mireGrad.addColorStop(0.80, "rgba(101, 163, 13, 0.30)");
        mireGrad.addColorStop(1, "rgba(163, 230, 53, 0)");
        ctx.fillStyle = mireGrad;
        ctx.beginPath();
        ctx.arc(0, 0, or * 1.06, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.rotate((o.rotation * Math.PI) / 180);
        for (let arm = 0; arm < 3; arm++) {
          ctx.save();
          ctx.rotate((arm * Math.PI * 2) / 3);
          ctx.beginPath();
          for (let s = 0; s <= 18; s++) {
            const p = s / 18;
            const ang = p * Math.PI * 1.45;
            const rad = or * (0.14 + p * 0.80);
            const vx = Math.cos(ang) * rad;
            const vy = Math.sin(ang) * rad;
            if (s === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.strokeStyle = "rgba(163, 230, 53, 0.24)";
          ctx.lineWidth = 6.5;
          ctx.lineCap = "round";
          ctx.stroke();

          ctx.strokeStyle = "rgba(217, 249, 157, 0.52)";
          ctx.lineWidth = 1.8;
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();

        for (let b = 0; b < 5; b++) {
          const life = (t * 0.42 + b * 0.21) % 1;
          const bAng = b * 1.35 + t * 0.25;
          const bDist = or * (0.28 + (b % 3) * 0.22);
          const bx = Math.cos(bAng) * bDist;
          const by = Math.sin(bAng) * bDist;
          const br = (3.5 + (b % 3) * 2.2) * Math.sin(life * Math.PI);
          if (br > 0.8) {
            const bGrad = ctx.createRadialGradient(bx - br * 0.3, by - br * 0.3, br * 0.1, bx, by, br);
            bGrad.addColorStop(0, "rgba(236, 252, 203, 0.85)");
            bGrad.addColorStop(0.55, "rgba(132, 204, 22, 0.55)");
            bGrad.addColorStop(1, "rgba(26, 46, 5, 0.7)");
            ctx.fillStyle = bGrad;
            ctx.beginPath();
            ctx.arc(bx, by, br, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        ctx.strokeStyle = "rgba(163, 230, 53, 0.48)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, or, 0, Math.PI * 2);
        ctx.stroke();

        ctx.font = "bold 11px 'Plus Jakarta Sans', sans-serif";
        ctx.fillStyle = "#ECFCCB";
        ctx.textAlign = "center";
        ctx.fillText("🕸️ Marécage Mental", 0, 4);
      } else if (o.type === "OBSCURANTISM_VEIL") {
        // VOILE D'OBSCURANTISME : masse nuageuse volumétrique + cœur d'éclipse
        const t = nowSec + (o.phase || 0);

        const mistGrad = ctx.createRadialGradient(0, 0, or * 0.2, 0, 0, or * 1.25);
        mistGrad.addColorStop(0, "rgba(15, 23, 42, 0.85)");
        mistGrad.addColorStop(0.65, "rgba(51, 65, 85, 0.45)");
        mistGrad.addColorStop(1, "rgba(15, 23, 42, 0)");
        ctx.fillStyle = mistGrad;
        ctx.beginPath();
        ctx.arc(0, 0, or * 1.25, 0, Math.PI * 2);
        ctx.fill();

        for (let c = 0; c < 4; c++) {
          const ang = t * (c % 2 === 0 ? 0.55 : -0.45) + (c * Math.PI) / 2;
          const cx = Math.cos(ang) * or * 0.30;
          const cy = Math.sin(ang) * or * 0.30;
          const cr = or * (0.64 + 0.08 * Math.sin(t * 1.6 + c));
          const lobeGrad = ctx.createRadialGradient(cx - cr * 0.25, cy - cr * 0.25, cr * 0.08, cx, cy, cr);
          lobeGrad.addColorStop(0, "rgba(148, 163, 184, 0.46)");
          lobeGrad.addColorStop(0.55, "rgba(30, 41, 59, 0.68)");
          lobeGrad.addColorStop(1, "rgba(2, 6, 23, 0)");
          ctx.fillStyle = lobeGrad;
          ctx.beginPath();
          ctx.arc(cx, cy, cr, 0, Math.PI * 2);
          ctx.fill();
        }

        const coreR = or * 0.52;
        const eclipseGrad = ctx.createRadialGradient(-coreR * 0.2, -coreR * 0.2, coreR * 0.1, 0, 0, coreR);
        eclipseGrad.addColorStop(0, "#1E293B");
        eclipseGrad.addColorStop(0.75, "#090D1C");
        eclipseGrad.addColorStop(1, "#020617");
        ctx.fillStyle = eclipseGrad;
        ctx.beginPath();
        ctx.arc(0, 0, coreR, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "rgba(203, 213, 225, 0.52)";
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.font = "bold 11px 'Plus Jakarta Sans', sans-serif";
        ctx.fillStyle = "#E2E8F0";
        ctx.textAlign = "center";
        ctx.fillText("🌑 Voile d'Obscurantisme", 0, 4);
      } else {

        if (o.type === "ASTEROID" || o.type === "LASER_DRONE" || o.type === "PULSAR_MINE") {
          drawCoreArchetypeObstacle(ctx, o, or, strokeHex, nowSec);
        } else if (o.type === "CONFORMISM_SWARM") {
          // NUÉE DE CONFORMISME : volume sphérique 3D + banc synchronisé de 5 entités pleines
          const t = nowSec + (o.phase || 0);
          const dirRad = ((o.rotation || 0) * Math.PI) / 180;

          ctx.save();
          // 1. Nuage de pression sociale
          const auraR = or * 1.62;
          const aura = ctx.createRadialGradient(0, 0, or * 0.15, 0, 0, auraR);
          aura.addColorStop(0, "rgba(148, 163, 184, 0.34)");
          aura.addColorStop(0.55, "rgba(71, 85, 105, 0.18)");
          aura.addColorStop(1, "rgba(15, 23, 42, 0)");
          ctx.fillStyle = aura;
          ctx.beginPath();
          ctx.arc(0, 0, auraR, 0, Math.PI * 2);
          ctx.fill();

          ctx.rotate(dirRad);

          // 2. Noyau central sphérique ombré en 3D
          const coreR = or * 0.56;
          const coreGrad = ctx.createRadialGradient(-coreR * 0.32, -coreR * 0.32, coreR * 0.08, 0, 0, coreR);
          coreGrad.addColorStop(0, "#F1F5F9");
          coreGrad.addColorStop(0.32, "#94A3B8");
          coreGrad.addColorStop(0.75, "#334155");
          coreGrad.addColorStop(1, "#0F172A");
          ctx.fillStyle = coreGrad;
          ctx.beginPath();
          ctx.arc(0, 0, coreR, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(226, 232, 240, 0.45)";
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // 3. Banc synchronisé de 5 entités pleines en formation
          const flockOffsets = [
            { x: 0.72, y: 0.0, s: 0.34, delay: 0.0 },
            { x: 0.22, y: -0.78, s: 0.29, delay: 0.6 },
            { x: 0.22, y: 0.78, s: 0.29, delay: 0.6 },
            { x: -0.58, y: -0.56, s: 0.26, delay: 1.2 },
            { x: -0.58, y: 0.56, s: 0.26, delay: 1.2 }
          ];

          for (let i = 0; i < flockOffsets.length; i++) {
            const f = flockOffsets[i];
            const waveY = Math.sin(t * 4.4 - f.delay) * or * 0.10;
            const waveX = Math.cos(t * 3.2 - f.delay) * or * 0.06;
            const fx = f.x * or + waveX;
            const fy = f.y * or + waveY;
            const pr = or * f.s;

            // Sillage lumineux
            ctx.save();
            ctx.globalCompositeOperation = "lighter";
            const wakeGrad = ctx.createLinearGradient(fx, fy, fx - pr * 2.4, fy);
            wakeGrad.addColorStop(0, "rgba(251, 191, 36, 0.35)");
            wakeGrad.addColorStop(1, "rgba(148, 163, 184, 0)");
            ctx.strokeStyle = wakeGrad;
            ctx.lineWidth = Math.max(1.5, pr * 0.55);
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(fx - pr * 0.2, fy);
            ctx.lineTo(fx - pr * 2.3, fy);
            ctx.stroke();
            ctx.restore();

            // Corps profilé plein en volume
            ctx.save();
            ctx.translate(fx, fy);
            const podGrad = ctx.createRadialGradient(-pr * 0.25, -pr * 0.3, pr * 0.08, 0, 0, pr * 1.2);
            podGrad.addColorStop(0, "#FEF3C7");
            podGrad.addColorStop(0.38, strokeHex || "#CBD5E1");
            podGrad.addColorStop(0.85, "#334155");
            podGrad.addColorStop(1, "#0F172A");

            ctx.fillStyle = podGrad;
            ctx.beginPath();
            ctx.moveTo(pr * 1.25, 0);
            ctx.quadraticCurveTo(pr * 0.25, -pr * 0.72, -pr * 0.95, 0);
            ctx.quadraticCurveTo(pr * 0.25, pr * 0.72, pr * 1.25, 0);
            ctx.closePath();
            ctx.fill();

            // Reflet spéculaire
            ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
            ctx.beginPath();
            ctx.ellipse(pr * 0.18, -pr * 0.16, pr * 0.36, pr * 0.13, -0.15, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          ctx.restore();
        } else if (o.type === "DOGMATIC_PRISM") {
          // PRISME DOGMATIQUE : monolithe 3D à 3 facettes éclairées + cœur binaire
          const dirRad = ((o.rotation || 0) * Math.PI) / 180;

          ctx.save();
          // 1. Halo prismatique magenta-violet
          const haloR = or * 1.48;
          const halo = ctx.createRadialGradient(0, 0, or * 0.15, 0, 0, haloR);
          halo.addColorStop(0, "rgba(236, 72, 153, 0.30)");
          halo.addColorStop(0.55, "rgba(131, 24, 67, 0.14)");
          halo.addColorStop(1, "rgba(15, 23, 42, 0)");
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(0, 0, haloR, 0, Math.PI * 2);
          ctx.fill();

          // 2. Repères orthogonaux courts (0° / 90°)
          ctx.save();
          ctx.strokeStyle = "rgba(244, 114, 182, 0.28)";
          ctx.lineWidth = 1.4;
          const tickIn = or * 1.06;
          const tickOut = or * 1.38;
          ctx.beginPath();
          ctx.moveTo(-tickOut, 0); ctx.lineTo(-tickIn, 0);
          ctx.moveTo(tickIn, 0); ctx.lineTo(tickOut, 0);
          ctx.moveTo(0, -tickOut); ctx.lineTo(0, -tickIn);
          ctx.moveTo(0, tickIn); ctx.lineTo(0, tickOut);
          ctx.stroke();
          ctx.restore();

          // 3. Monolithe prismatique 3D à 3 facettes
          ctx.rotate(dirRad);
          const R = or * 1.08;
          const verts = [];
          for (let s = 0; s < 3; s++) {
            const a = (Math.PI * 2 * s) / 3;
            verts.push({ x: Math.cos(a) * R, y: Math.sin(a) * R });
          }
          const apexX = -or * 0.10;
          const apexY = -or * 0.08;

          // Facette 1 : éclairée
          const g1 = ctx.createLinearGradient(apexX, apexY, verts[0].x, verts[1].y);
          g1.addColorStop(0, "#FCE7F3");
          g1.addColorStop(0.35, "#F472B6");
          g1.addColorStop(1, "#BE185D");
          ctx.fillStyle = g1;
          ctx.beginPath();
          ctx.moveTo(apexX, apexY);
          ctx.lineTo(verts[0].x, verts[0].y);
          ctx.lineTo(verts[1].x, verts[1].y);
          ctx.closePath();
          ctx.fill();

          // Facette 2 : mi-ombre
          const g2 = ctx.createLinearGradient(apexX, apexY, verts[2].x, verts[1].y);
          g2.addColorStop(0, "#DB2777");
          g2.addColorStop(0.55, "#831843");
          g2.addColorStop(1, "#3B0764");
          ctx.fillStyle = g2;
          ctx.beginPath();
          ctx.moveTo(apexX, apexY);
          ctx.lineTo(verts[1].x, verts[1].y);
          ctx.lineTo(verts[2].x, verts[2].y);
          ctx.closePath();
          ctx.fill();

          // Facette 3 : ombre dense
          const g3 = ctx.createLinearGradient(apexX, apexY, verts[0].x, verts[2].y);
          g3.addColorStop(0, "#500724");
          g3.addColorStop(0.6, "#1E1B4B");
          g3.addColorStop(1, "#090D1C");
          ctx.fillStyle = g3;
          ctx.beginPath();
          ctx.moveTo(apexX, apexY);
          ctx.lineTo(verts[2].x, verts[2].y);
          ctx.lineTo(verts[0].x, verts[0].y);
          ctx.closePath();
          ctx.fill();

          // 4. Arêtes taillées lumineuses
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.strokeStyle = "rgba(255, 228, 240, 0.72)";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          for (let s = 0; s < 3; s++) {
            ctx.moveTo(apexX, apexY);
            ctx.lineTo(verts[s].x, verts[s].y);
          }
          ctx.stroke();

          ctx.strokeStyle = strokeHex || "#F472B6";
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(verts[0].x, verts[0].y);
          ctx.lineTo(verts[1].x, verts[1].y);
          ctx.lineTo(verts[2].x, verts[2].y);
          ctx.closePath();
          ctx.stroke();
          ctx.restore();

          // 5. Cœur binaire (bascule nette 0 / 1)
          const binState = Math.floor(nowSec * 2.6 + (o.id || 0)) % 2;
          const coreS = or * 0.24;
          ctx.fillStyle = binState === 0 ? "#FFFFFF" : "#090D1C";
          ctx.strokeStyle = binState === 0 ? "#F472B6" : "#FDE047";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(apexX + coreS, apexY);
          ctx.lineTo(apexX, apexY + coreS);
          ctx.lineTo(apexX - coreS, apexY);
          ctx.lineTo(apexX, apexY - coreS);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        } else {
          // MIROIR DE NARCISSE : octogone en verre/chrome biseauté 3D + reflet glissant
          const rotRad = ((o.rotation || 0) * Math.PI) / 180;
          const R = or * 1.05;
          const innerR = or * 0.78;

          ctx.save();
          // 1. Halo doré-argenté illusoire
          const halo = ctx.createRadialGradient(0, 0, or * 0.2, 0, 0, or * 1.55);
          halo.addColorStop(0, "rgba(253, 224, 71, 0.30)");
          halo.addColorStop(0.55, "rgba(226, 232, 240, 0.14)");
          halo.addColorStop(1, "rgba(15, 23, 42, 0)");
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(0, 0, or * 1.55, 0, Math.PI * 2);
          ctx.fill();

          ctx.rotate(rotRad);

          // 2. Cadre octogonal métallique biseauté (or/chrome)
          const drawOctagon = (rad) => {
            ctx.beginPath();
            for (let s = 0; s < 8; s++) {
              const a = (Math.PI * 2 * s) / 8 + Math.PI / 8;
              const px = Math.cos(a) * rad;
              const py = Math.sin(a) * rad;
              if (s === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
          };

          const frameGrad = ctx.createLinearGradient(-R, -R, R, R);
          frameGrad.addColorStop(0, "#FEF9C3");
          frameGrad.addColorStop(0.32, "#FACC15");
          frameGrad.addColorStop(0.68, "#94A3B8");
          frameGrad.addColorStop(1, "#334155");
          drawOctagon(R);
          ctx.fillStyle = frameGrad;
          ctx.fill();
          ctx.strokeStyle = "#FEF08A";
          ctx.lineWidth = 1.6;
          ctx.stroke();

          // 3. Surface miroir interne (chrome sombre + reflet oblique qui balaye)
          ctx.save();
          drawOctagon(innerR);
          const mirrorGrad = ctx.createLinearGradient(-innerR, -innerR, innerR, innerR);
          mirrorGrad.addColorStop(0, "#E2E8F0");
          mirrorGrad.addColorStop(0.28, "#475569");
          mirrorGrad.addColorStop(0.62, "#0F172A");
          mirrorGrad.addColorStop(1, "#64748B");
          ctx.fillStyle = mirrorGrad;
          ctx.fill();
          ctx.clip();

          // Bande de reflet lumineux glissant sur le miroir
          const sweep = (((nowSec * 0.9 + (o.id || 0) * 0.4) % 2) - 1) * innerR * 2.2;
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.rotate(-0.6);
          ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
          ctx.fillRect(sweep - innerR * 0.24, -innerR * 1.4, innerR * 0.34, innerR * 2.8);
          ctx.fillStyle = "rgba(254, 240, 138, 0.35)";
          ctx.fillRect(sweep + innerR * 0.18, -innerR * 1.4, innerR * 0.14, innerR * 2.8);
          ctx.restore();
          ctx.restore();

          // 4. Biseau intérieur net + point d'illusion central
          drawOctagon(innerR);
          ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.fillStyle = "rgba(254, 240, 138, 0.85)";
          ctx.beginPath();
          ctx.arc(0, 0, or * 0.16, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Si figé dans le cristal de Maîtrise de Soi (stasisTimer > 0)
        if ((o.stasisTimer || 0) > 0) {
          ctx.beginPath();
          for (let s = 0; s < 6; s++) {
            const a = (Math.PI * 2 * s) / 6;
            const hx = Math.cos(a) * or * 1.32;
            const hy = Math.sin(a) * or * 1.32;
            if (s === 0) ctx.moveTo(hx, hy);
            else ctx.lineTo(hx, hy);
          }
          ctx.closePath();
          ctx.fillStyle = "rgba(168, 85, 247, 0.28)";
          ctx.fill();
          ctx.strokeStyle = "#E9D5FF";
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        if (o.variant) {
          ctx.font = `${Math.max(12, Math.round(or * 0.85))}px sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(o.variant.symbolEmoji, 0, 0);

          ctx.font = "bold 10px 'Plus Jakarta Sans', sans-serif";
          ctx.fillStyle = strokeHex;
          ctx.fillText(o.variant.shortLabel, 0, or + 12);
        }
      }
      ctx.restore();
    });

    // 9.5 Special Visual Effects (11 Virtues & Bonus Shockwaves — haute visibilité)
    state.specialEffects.forEach(fx => {
      const fxKind = fx.kind || fx.type;
      const fxAge = fx.age !== undefined ? fx.age : (fx.elapsed || 0);
      const sx = toScreenX(fx.x);
      const sy = toScreenY(fx.y);
      const prog = Math.min(1, Math.max(0, fxAge / (fx.duration || 0.95)));
      const alpha = Math.pow(1 - prog, 0.62); // Reste bien vif plus longtemps avant de s'effacer
      const maxR = (fx.maxRadius || 0.36) * minDim * 1.12;
      const curR = maxR * Math.pow(prog, 0.82);
      const mainCol = fx.colorHex || "#00E5FF";
      const secCol = fx.secondaryHex || "#FFFFFF";

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Flash radial d'impact lumineux à l'origine
      if (prog < 0.7) {
        const flashA = (1 - prog / 0.7) * 0.55;
        const flashR = Math.max(22, maxR * (0.28 + prog * 0.45));
        const flashGrad = ctx.createRadialGradient(sx, sy, 0, sx, sy, flashR);
        flashGrad.addColorStop(0, secCol);
        flashGrad.addColorStop(0.35, mainCol);
        flashGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.globalAlpha = flashA;
        ctx.fillStyle = flashGrad;
        ctx.beginPath();
        ctx.arc(sx, sy, flashR, 0, Math.PI * 2);
        ctx.fill();
      }

      const strokeNeon = (outerW, midW, innerW, colA = mainCol, colB = secCol) => {
        ctx.globalAlpha = alpha * 0.36;
        ctx.strokeStyle = colA;
        ctx.lineWidth = outerW;
        ctx.stroke();

        ctx.globalAlpha = alpha * 0.95;
        ctx.strokeStyle = colA;
        ctx.lineWidth = midW;
        ctx.stroke();

        if (innerW > 0) {
          ctx.globalAlpha = alpha * 0.88;
          ctx.strokeStyle = colB;
          ctx.lineWidth = innerW;
          ctx.stroke();
        }
      };

      if (fxKind === "PEACE_RIPPLE" || fxKind === "EMP_WAVE") {
        // Disque énergétique translucide
        const ringGrad = ctx.createRadialGradient(sx, sy, curR * 0.45, sx, sy, Math.max(1, curR));
        ringGrad.addColorStop(0, "rgba(0, 0, 0, 0)");
        ringGrad.addColorStop(0.82, `${mainCol}44`);
        ringGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.globalAlpha = alpha * 0.85;
        ctx.fillStyle = ringGrad;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(1, curR), 0, Math.PI * 2);
        ctx.fill();

        for (let r = 0; r < 3; r++) {
          const rp = Math.max(0, prog - r * 0.13);
          if (rp <= 0) continue;
          ctx.beginPath();
          ctx.arc(sx, sy, maxR * rp, 0, Math.PI * 2);
          strokeNeon(12 - r * 2.5, 4.8 - r * 0.9, 1.8 - r * 0.4);
        }
      } else if (fxKind === "SOLAR_FLARE") {
        ctx.translate(sx, sy);
        ctx.rotate(prog * Math.PI * 0.8);
        ctx.beginPath();
        for (let ray = 0; ray < 12; ray++) {
          const a = (ray * Math.PI * 2) / 12;
          ctx.moveTo(Math.cos(a) * curR * 0.16, Math.sin(a) * curR * 0.16);
          ctx.lineTo(Math.cos(a) * curR, Math.sin(a) * curR);
        }
        strokeNeon(11, 4.5, 1.8);

        ctx.beginPath();
        ctx.arc(0, 0, curR * 0.72, 0, Math.PI * 2);
        strokeNeon(8, 3.0, 1.2);
      } else if (fxKind === "STASIS_HEX") {
        ctx.translate(sx, sy);
        ctx.rotate(-prog * 0.55);
        ctx.beginPath();
        for (let s = 0; s < 6; s++) {
          const a = (s * Math.PI * 2) / 6;
          const hx = Math.cos(a) * curR;
          const hy = Math.sin(a) * curR;
          if (s === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.globalAlpha = alpha * 0.24;
        ctx.fillStyle = mainCol;
        ctx.fill();
        strokeNeon(12, 4.6, 1.8);
      } else if (fxKind === "HEART_WAVE") {
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(1, curR), 0, Math.PI * 2);
        ctx.globalAlpha = alpha * 0.28;
        ctx.fillStyle = mainCol;
        ctx.fill();
        strokeNeon(13, 5.0, 2.0);

        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(1, curR * 0.68), 0, Math.PI * 2);
        strokeNeon(8, 3.2, 1.2);
      } else if (fxKind === "TRUTH_BEAM") {
        ctx.translate(sx, sy);
        ctx.rotate(prog * Math.PI * 1.4);
        ctx.beginPath();
        for (let b = 0; b < 4; b++) {
          const a = (b * Math.PI) / 2;
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * maxR, Math.sin(a) * maxR);
        }
        strokeNeon(14, 5.5, 2.2);

        ctx.beginPath();
        ctx.arc(0, 0, Math.max(1, curR * 0.55), 0, Math.PI * 2);
        strokeNeon(9, 3.5, 1.4);
      } else if (fxKind === "WIND_SPIRAL") {
        ctx.translate(sx, sy);
        ctx.rotate(prog * Math.PI * 3);
        ctx.beginPath();
        for (let arm = 0; arm < 3; arm++) {
          for (let t = 0; t <= 20; t++) {
            const p = t / 20;
            const ang = (arm * Math.PI * 2) / 3 + p * Math.PI * 1.6;
            const rad = curR * p;
            const wx = Math.cos(ang) * rad;
            const wy = Math.sin(ang) * rad;
            if (t === 0) ctx.moveTo(wx, wy);
            else ctx.lineTo(wx, wy);
          }
        }
        strokeNeon(11, 4.4, 1.6);
      } else if (fxKind === "FIRE_NOVA") {
        const novaGrad = ctx.createRadialGradient(sx, sy, curR * 0.15, sx, sy, Math.max(1, curR));
        novaGrad.addColorStop(0, "rgba(254, 240, 138, 0.55)");
        novaGrad.addColorStop(0.55, "rgba(249, 115, 22, 0.42)");
        novaGrad.addColorStop(1, "rgba(234, 88, 12, 0)");
        ctx.globalAlpha = alpha;
        ctx.fillStyle = novaGrad;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(1, curR), 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(1, curR), 0, Math.PI * 2);
        strokeNeon(15, 5.8, 2.2, "#F97316", "#FEF08A");
      } else if (fxKind === "PLASTICITY_HELIX") {
        ctx.translate(sx, sy);
        ctx.rotate(prog * Math.PI * 2);
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(1, curR), 0, Math.PI * 2);
        strokeNeon(8, 3.0, 1.2);

        for (let d = 0; d < 8; d++) {
          const a = (d * Math.PI * 2) / 8;
          const ox = Math.cos(a) * curR;
          const oy = Math.sin(a) * curR;
          const orbCol = d % 2 === 0 ? "#EC4899" : "#34D399";
          ctx.globalAlpha = alpha * 0.45;
          ctx.fillStyle = orbCol;
          ctx.beginPath();
          ctx.arc(ox, oy, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = "#FFFFFF";
          ctx.beginPath();
          ctx.arc(ox, oy, 5.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (fxKind === "LOTUS_MANDALA") {
        ctx.translate(sx, sy);
        ctx.rotate(prog * Math.PI);
        for (let petal = 0; petal < 8; petal++) {
          ctx.save();
          ctx.rotate((petal * Math.PI * 2) / 8);
          ctx.beginPath();
          ctx.ellipse(curR * 0.5, 0, curR * 0.46, curR * 0.20, 0, 0, Math.PI * 2);
          ctx.globalAlpha = alpha * 0.22;
          ctx.fillStyle = mainCol;
          ctx.fill();
          strokeNeon(8, 3.4, 1.2);
          ctx.restore();
        }
      } else if (fxKind === "LIGHTNING_ARC") {
        const tx = toScreenX(fx.x2 !== undefined ? fx.x2 : (fx.targetX !== undefined ? fx.targetX : fx.x));
        const ty = toScreenY(fx.y2 !== undefined ? fx.y2 : (fx.targetY !== undefined ? fx.targetY : fx.y));
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        const steps = 7;
        for (let s = 1; s < steps; s++) {
          const f = s / steps;
          const jx = sx + (tx - sx) * f + (Math.random() - 0.5) * 30;
          const jy = sy + (ty - sy) * f + (Math.random() - 0.5) * 30;
          ctx.lineTo(jx, jy);
        }
        ctx.lineTo(tx, ty);
        strokeNeon(13, 5.2, 2.2);
      } else if (fxKind === "GAMMA_WAVE") {
        const gGrad = ctx.createRadialGradient(sx, sy, curR * 0.3, sx, sy, Math.max(1, curR));
        gGrad.addColorStop(0, "rgba(253, 224, 71, 0.25)");
        gGrad.addColorStop(0.7, "rgba(232, 121, 249, 0.35)");
        gGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.globalAlpha = alpha;
        ctx.fillStyle = gGrad;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(1, curR), 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(1, curR), 0, Math.PI * 2);
        strokeNeon(14, 5.4, 2.0, "#E879F9", "#FEF08A");

        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(1, curR * 0.70), 0, Math.PI * 2);
        strokeNeon(10, 4.0, 1.5, "#F59E0B", "#FFFFFF");
      }
      ctx.restore();
    });

    // 10. Virtue Word Projectiles (Comètes d'énergie lumineuses et très lisibles)
    state.virtueProjectiles.forEach(vp => {
      const sx = toScreenX(vp.x);
      const sy = toScreenY(vp.y);
      const vColor = vp.colorHex || "#00E5FF";

      ctx.save();
      ctx.translate(sx, sy);

      // Halo lumineux élargi
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const halo = ctx.createRadialGradient(0, 0, 3, 0, 0, 34);
      halo.addColorStop(0, "#FFFFFF");
      halo.addColorStop(0.38, `${vColor}DD`);
      halo.addColorStop(0.72, `${vColor}55`);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Orbe 3D de la vertu
      const orbGrad = ctx.createRadialGradient(-4, -4, 2, 0, 0, 15);
      orbGrad.addColorStop(0, "#FFFFFF");
      orbGrad.addColorStop(0.40, vColor);
      orbGrad.addColorStop(1, "#0F172A");
      ctx.fillStyle = orbGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2.0;
      ctx.stroke();

      // Reflet spéculaire
      ctx.fillStyle = "rgba(255, 255, 255, 0.90)";
      ctx.beginPath();
      ctx.ellipse(-4.5, -5, 4.5, 2.2, -0.6, 0, Math.PI * 2);
      ctx.fill();

      // Nom de la vertu avec contour sombre pour un contraste net
      ctx.font = "800 13px 'Orbitron', sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = "rgba(9, 13, 28, 0.9)";
      ctx.strokeText(`✨ ${vp.word}`, 0, -23);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(`✨ ${vp.word}`, 0, -23);
      ctx.restore();
    });

    // 11. Player Trail & "Étincelle de l'Esprit" Sphere + 13 Active PowerUp Visuals
    drawEnergyRibbonTrail(ctx, toScreenX, toScreenY, minDim, sphereColor, nowSec);

    const px = toScreenX(state.playerX);
    const py = toScreenY(state.playerY);
    const pr = state.playerRadius * minDim;

    // Active defense & bonus visual auras around the Player Sphere
    if (state.peaceAuraTimer > 0) {
      ctx.beginPath();
      ctx.arc(px, py, 0.22 * minDim, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(16, 185, 129, 0.55)";
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    // Bouclier énergétique holographique multicouche (indique aussi les charges restantes)
    drawHolographicShield(ctx, px, py, pr, nowSec);
    if (state.magnetTimer > 0) {
      const magPulse = 1 - ((nowSec * 0.9) % 1);
      ctx.beginPath();
      ctx.arc(px, py, pr * (1.5 + magPulse * 3.5), 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(244, 114, 182, ${0.45 * (1 - magPulse)})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    if (state.antiAsteroidTimer > 0 || state.antiDroneTimer > 0 || state.antiMineTimer > 0) {
      ctx.save();
      ctx.translate(px, py);
      const bladeColors = [];
      if (state.antiAsteroidTimer > 0) bladeColors.push("#FB923C");
      if (state.antiDroneTimer > 0) bladeColors.push("#22D3EE");
      if (state.antiMineTimer > 0) bladeColors.push("#E879F9");
      bladeColors.forEach((bCol, bIdx) => {
        for (let k = 0; k < 3; k++) {
          const ang = nowSec * 3.2 + (k * Math.PI * 2) / 3 + bIdx * 0.6;
          const bx = Math.cos(ang) * pr * 2.25;
          const by = Math.sin(ang) * pr * 2.25;
          ctx.beginPath();
          ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = bCol;
          ctx.fill();
        }
      });
      ctx.restore();
    }
    if (state.metacognitionTimer > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(px, py, pr * 2.6, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
      ctx.setLineDash([6, 4]);
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();
    }
    if (state.humilityTimer > 0) {
      ctx.beginPath();
      ctx.arc(px, py, pr * 1.45, 0, Math.PI * 2);
      ctx.strokeStyle = "#A7F3D0";
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    if (state.plenitudeTimer > 0 || state.freeWillTimer > 0 || state.phaseShiftTimer > 0) {
      ctx.beginPath();
      ctx.arc(px, py, pr * 1.75, 0, Math.PI * 2);
      ctx.strokeStyle = state.plenitudeTimer > 0 ? "#FBBF24" : state.phaseShiftTimer > 0 ? "#C084FC" : "#F472B6";
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Corps en volume 3D de l'Étincelle de l'Esprit (Votre Sphère)
    ctx.save();
    ctx.translate(px, py);

    const spherePrimary = sphereColor.primaryHex || "#00E5FF";
    const sphereGlow = sphereColor.glowHex || spherePrimary;
    const corePulse = 1 + 0.06 * Math.sin(nowSec * 3.8);
    const bodyR = pr * corePulse;

    // 1. Aura lumineuse ambiante
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const outerHaloR = bodyR * 1.85;
    const outerGrad = ctx.createRadialGradient(0, 0, bodyR * 0.25, 0, 0, outerHaloR);
    outerGrad.addColorStop(0, sphereGlow);
    outerGrad.addColorStop(0.45, `${spherePrimary}44`);
    outerGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = outerGrad;
    ctx.beginPath();
    ctx.arc(0, 0, outerHaloR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2. Sphère pleine ombrée en 3D (lumière décentrée + bord profond)
    const bodyGrad = ctx.createRadialGradient(
      -bodyR * 0.34,
      -bodyR * 0.34,
      bodyR * 0.08,
      0,
      0,
      bodyR
    );
    bodyGrad.addColorStop(0, "#FFFFFF");
    bodyGrad.addColorStop(0.28, spherePrimary);
    bodyGrad.addColorStop(0.76, "#1E293B");
    bodyGrad.addColorStop(1, "#090D1C");

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.arc(0, 0, bodyR, 0, Math.PI * 2);
    ctx.fill();

    // 3. Flux interne vivant (2 filaments courbes tournant à l'intérieur de la sphère)
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, bodyR * 0.94, 0, Math.PI * 2);
    ctx.clip();
    ctx.globalCompositeOperation = "lighter";

    ctx.rotate(nowSec * 1.25);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.42)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, bodyR * 0.88, bodyR * 0.36, 0.35, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(-nowSec * 2.1);
    ctx.strokeStyle = `${spherePrimary}99`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, bodyR * 0.82, bodyR * 0.32, -0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 4. Rim light (liseré lumineux sur le contour)
    ctx.strokeStyle = "rgba(224, 247, 255, 0.78)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, bodyR, 0, Math.PI * 2);
    ctx.stroke();

    // 5. Cœur incandescent (étincelle centrale)
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const sparkR = bodyR * (0.52 + 0.08 * Math.sin(nowSec * 5.2));
    const sparkGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, sparkR);
    sparkGrad.addColorStop(0, "rgba(255, 255, 255, 0.96)");
    sparkGrad.addColorStop(0.45, "rgba(224, 247, 255, 0.45)");
    sparkGrad.addColorStop(1, "rgba(0, 229, 255, 0)");
    ctx.fillStyle = sparkGrad;
    ctx.beginPath();
    ctx.arc(0, 0, sparkR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 6. Reflet spéculaire cristallin (effet verre/perle de lumière)
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.beginPath();
    ctx.ellipse(-bodyR * 0.32, -bodyR * 0.32, bodyR * 0.28, bodyR * 0.14, -0.68, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Flèche indicatrice orange autour de la sphère vers chaque Flamme de feu active
    if (Array.isArray(state.meditationFlames) && state.meditationFlames.length > 0) {
      state.meditationFlames.forEach(fl => {
        const fx = toScreenX(fl.x);
        const fy = toScreenY(fl.y);
        const distPlayer = Math.hypot(fl.x - state.playerX, fl.y - state.playerY);
        if (distPlayer <= 0.10) return;

        const ang = Math.atan2(fy - py, fx - px);
        const pulse = 1 + 0.14 * Math.sin(nowSec * 6.5 + fl.phase);
        const guideDist = pr * 2.75 + Math.sin(nowSec * 6.5 + fl.phase) * 4;
        const gx = px + Math.cos(ang) * guideDist;
        const gy = py + Math.sin(ang) * guideDist;

        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(ang);
        ctx.scale(pulse, pulse);

        // Halo orangé lumineux
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(249, 115, 22, 0.34)";
        ctx.fill();

        // Flèche brillante orange & or
        ctx.beginPath();
        ctx.moveTo(14, 0);
        ctx.lineTo(-8, -9);
        ctx.lineTo(-3, 0);
        ctx.lineTo(-8, 9);
        ctx.closePath();
        ctx.fillStyle = "#F97316";
        ctx.fill();
        ctx.strokeStyle = "#FEF08A";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      });
    }

    // Flèche indicatrice émeraude autour de la sphère vers chaque Parole Bouclier active
    if (Array.isArray(state.meditationShields) && state.meditationShields.length > 0) {
      state.meditationShields.forEach(sh => {
        const sx2 = toScreenX(sh.x);
        const sy2 = toScreenY(sh.y);
        const distPlayer = Math.hypot(sh.x - state.playerX, sh.y - state.playerY);
        if (distPlayer <= 0.10) return;

        const ang = Math.atan2(sy2 - py, sx2 - px);
        const pulse = 1 + 0.14 * Math.sin(nowSec * 6.0 + sh.phase);
        const guideDist = pr * 2.85 + Math.sin(nowSec * 6.0 + sh.phase) * 4;
        const gx = px + Math.cos(ang) * guideDist;
        const gy = py + Math.sin(ang) * guideDist;

        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(ang);
        ctx.scale(pulse, pulse);

        // Halo émeraude lumineux
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(16, 185, 129, 0.36)";
        ctx.fill();

        // Flèche brillante émeraude & cyan clair
        ctx.beginPath();
        ctx.moveTo(14, 0);
        ctx.lineTo(-8, -9);
        ctx.lineTo(-3, 0);
        ctx.lineTo(-8, 9);
        ctx.closePath();
        ctx.fillStyle = "#10B981";
        ctx.fill();
        ctx.strokeStyle = "#A7F3D0";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      });
    }

    // Prompt if nearby infected neuron & enough energy
    if (state.nearbyTargetNeuronId !== null && state.purificationEnergy >= 10) {
      ctx.save();
      ctx.font = "bold 12px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = "#10B981";
      ctx.textAlign = "center";
      ctx.fillText("✨ Cliquez / Espace : Projeter un Remède", px, py - pr - 16);
      ctx.restore();
    }

    // 12. Particles & Floating Callouts
    state.particles.forEach(pt => {
      const sx = toScreenX(pt.x);
      const sy = toScreenY(pt.y);
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.alpha);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(sx, sy, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    state.floatingTexts.forEach(ft => {
      const sx = toScreenX(ft.x);
      const sy = toScreenY(ft.y);
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.alpha);
      if (ft.isKillLabelGrow) {
        const sc = ft.scale || 1.0;
        ctx.translate(sx, sy);
        ctx.scale(sc, sc);
        ctx.font = "800 11.5px 'Orbitron', 'Plus Jakarta Sans', sans-serif";
        ctx.fillStyle = ft.color;
        ctx.shadowColor = ft.color;
        ctx.shadowBlur = 10;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(ft.text, 0, 0);
      } else {
        ctx.font = "bold 13px 'Plus Jakarta Sans', sans-serif";
        ctx.fillStyle = ft.color;
        ctx.textAlign = "center";
        ctx.fillText(ft.text, sx, sy);
      }
      ctx.restore();
    });

    // Fin du tremblement de caméra (monde)
    ctx.restore();

    // 13. Off-Screen Radar Edge Beacons for uncollected Relics & Flames
    if (!state.isObscurantismActive) {
      state.relics.forEach(r => {
        if (r.isCollected) return;
        const sx = toScreenX(r.x);
        const sy = toScreenY(r.y);
        if (sx < 0 || sx > w || sy < 0 || sy > h) {
          const angle = Math.atan2(sy - h / 2, sx - w / 2);
          const bx = Math.max(24, Math.min(w - 24, w / 2 + Math.cos(angle) * (w / 2 - 26)));
          const by = Math.max(84, Math.min(h - 24, h / 2 + Math.sin(angle) * (h / 2 - 26)));
          ctx.save();
          ctx.beginPath();
          ctx.arc(bx, by, 10, 0, Math.PI * 2);
          ctx.fillStyle = r.isBrainBonus ? "#F43F5E" : "#F59E0B";
          ctx.fill();
          ctx.restore();
        }
      });

      state.meditationFlames.forEach(fl => {
        const sx = toScreenX(fl.x);
        const sy = toScreenY(fl.y);
        if (sx < 0 || sx > w || sy < 0 || sy > h) {
          const angle = Math.atan2(sy - h / 2, sx - w / 2);
          const bx = Math.max(24, Math.min(w - 24, w / 2 + Math.cos(angle) * (w / 2 - 26)));
          const by = Math.max(84, Math.min(h - 24, h / 2 + Math.sin(angle) * (h / 2 - 26)));
          const pulse = 1 + 0.14 * Math.sin(nowSec * 6);
          ctx.save();
          ctx.beginPath();
          ctx.arc(bx, by, 12 * pulse, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(249, 115, 22, 0.35)";
          ctx.fill();
          ctx.beginPath();
          ctx.arc(bx, by, 9, 0, Math.PI * 2);
          ctx.fillStyle = "#F97316";
          ctx.fill();
          ctx.font = "11px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("🔥", bx, by);
          ctx.restore();
        }
      });

      state.meditationShields.forEach(sh => {
        const sx = toScreenX(sh.x);
        const sy = toScreenY(sh.y);
        if (sx < 0 || sx > w || sy < 0 || sy > h) {
          const angle = Math.atan2(sy - h / 2, sx - w / 2);
          const bx = Math.max(24, Math.min(w - 24, w / 2 + Math.cos(angle) * (w / 2 - 26)));
          const by = Math.max(84, Math.min(h - 24, h / 2 + Math.sin(angle) * (h / 2 - 26)));
          const pulse = 1 + 0.14 * Math.sin(nowSec * 5.8);
          ctx.save();
          ctx.beginPath();
          ctx.arc(bx, by, 12 * pulse, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(16, 185, 129, 0.36)";
          ctx.fill();
          ctx.beginPath();
          ctx.arc(bx, by, 9.5, 0, Math.PI * 2);
          ctx.fillStyle = "#10B981";
          ctx.fill();
          ctx.font = "11px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("🛡️", bx, by);
          ctx.restore();
        }
      });
    }

    // 14. Top-Right 4x Mini-Map Radar
    if (settings.showMiniMapEnabled !== false) {
      const mapSize = Math.min(116, Math.round(minDim * 0.24));
      const mapX = w - mapSize - 16;
      const mapY = 92;

      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.86)";
      ctx.strokeStyle = "rgba(0, 229, 255, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(mapX, mapY, mapSize, mapSize, 10);
      ctx.fill();
      ctx.stroke();

      if (state.isObscurantismActive) {
        ctx.fillStyle = "#94A3B8";
        ctx.font = "bold 10px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("🌑 VOILE", mapX + mapSize / 2, mapY + mapSize / 2 - 4);
        ctx.fillText("BROUILLÉ", mapX + mapSize / 2, mapY + mapSize / 2 + 10);
      } else {
        // Viewport box
        const vx = mapX + (state.cameraX / WORLD_SIZE) * mapSize;
        const vy = mapY + (state.cameraY / WORLD_SIZE) * mapSize;
        const vw = (VIEW_SIZE / WORLD_SIZE) * mapSize;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
        ctx.lineWidth = 1;
        ctx.strokeRect(vx, vy, vw, vw);

        // Relics on mini-map
        state.relics.forEach(r => {
          if (r.isCollected) return;
          ctx.fillStyle = r.isBrainBonus ? "#F43F5E" : "#F59E0B";
          ctx.beginPath();
          ctx.arc(mapX + (r.x / WORLD_SIZE) * mapSize, mapY + (r.y / WORLD_SIZE) * mapSize, 3.2, 0, Math.PI * 2);
          ctx.fill();
        });

        // Flammes de feu sur la mini-carte (Le Décodage)
        state.meditationFlames.forEach(fl => {
          const fx = mapX + (fl.x / WORLD_SIZE) * mapSize;
          const fy = mapY + (fl.y / WORLD_SIZE) * mapSize;
          ctx.fillStyle = "#F97316";
          ctx.beginPath();
          ctx.arc(fx, fy, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#FEF08A";
          ctx.beginPath();
          ctx.arc(fx, fy, 2.1, 0, Math.PI * 2);
          ctx.fill();
        });

        // Boucliers cristallins sur la mini-carte (Parole Bouclier)
        state.meditationShields.forEach(sh => {
          const sxm = mapX + (sh.x / WORLD_SIZE) * mapSize;
          const sym = mapY + (sh.y / WORLD_SIZE) * mapSize;
          ctx.fillStyle = "#10B981";
          ctx.beginPath();
          ctx.arc(sxm, sym, 4.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ECFDF5";
          ctx.beginPath();
          ctx.arc(sxm, sym, 2.1, 0, Math.PI * 2);
          ctx.fill();
        });

        // Unsaved targets on mini-map
        state.rescueTargets.forEach(t => {
          if (t.isSaved || t.isDestroyed) return;
          ctx.fillStyle = "#38BDF8";
          ctx.beginPath();
          ctx.arc(mapX + (t.x / WORLD_SIZE) * mapSize, mapY + (t.y / WORLD_SIZE) * mapSize, 2.2, 0, Math.PI * 2);
          ctx.fill();
        });

        // Infected neurons on mini-map
        state.infectedNeurons.forEach(n => {
          if (n.isPurified) return;
          ctx.fillStyle = "#A855F7";
          ctx.beginPath();
          ctx.arc(mapX + (n.x / WORLD_SIZE) * mapSize, mapY + (n.y / WORLD_SIZE) * mapSize, 2.8, 0, Math.PI * 2);
          ctx.fill();
        });

        // Player dot on mini-map
        ctx.fillStyle = sphereColor.primaryHex;
        ctx.beginPath();
        ctx.arc(
          mapX + (state.playerX / WORLD_SIZE) * mapSize,
          mapY + (state.playerY / WORLD_SIZE) * mapSize,
          3.8,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      ctx.restore();
    }

    // 15. Round Directional Joystick (Bottom-Right)
    if (settings.joystickEnabled !== false) {
      const joyR = 54;
      const joyCx = w - joyR - 26;
      const joyCy = h - joyR - 26;

      ctx.save();
      ctx.beginPath();
      ctx.arc(joyCx, joyCy, joyR, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = joystickTouchId !== null ? sphereColor.primaryHex : "rgba(148, 163, 184, 0.38)";
      ctx.stroke();

      // Cardinal dots
      [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].forEach(ang => {
        ctx.beginPath();
        ctx.arc(joyCx + Math.cos(ang) * (joyR - 10), joyCy + Math.sin(ang) * (joyR - 10), 2.5, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(148, 163, 184, 0.45)";
        ctx.fill();
      });

      const knobX = joyCx + joystickVec.x * (joyR * 0.62);
      const knobY = joyCy + joystickVec.y * (joyR * 0.62);

      ctx.beginPath();
      ctx.moveTo(joyCx, joyCy);
      ctx.lineTo(knobX, knobY);
      ctx.strokeStyle = `${sphereColor.primaryHex}88`;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(knobX, knobY, 18, 0, Math.PI * 2);
      ctx.fillStyle = sphereColor.primaryHex;
      ctx.fill();
      ctx.restore();
    }
  }

  let canvasEventsBound = false;
  let hangarAnimFrameId = null;

  function bindCanvasEvents(canvasEl, appCallbacks) {
    canvas = canvasEl;
    if (!canvas) return;
    ctx = canvas.getContext("2d");
    if (canvasEventsBound) return;
    canvasEventsBound = true;

    function resize() {
      if (!canvas || canvas.offsetParent === null) return;
      const rect = canvas.getBoundingClientRect();
      const targetW = Math.max(300, Math.floor(rect.width));
      const targetH = Math.max(300, Math.floor(rect.height));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    }
    window.addEventListener("resize", resize);
    resize();

    function getJoystickGeom() {
      const joyR = 54;
      return {
        cx: canvas.width - joyR - 26,
        cy: canvas.height - joyR - 26,
        r: joyR
      };
    }

    canvas.addEventListener("pointerdown", (e) => {
      A.ensureContext();
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // 1. Check if user clicked on Player Sphere or on a nearby Infected Neuron to open Virtue Remedy chooser (only if its virtue is in the list)
      const minCanvasDim = Math.min(canvas.width, canvas.height);
      const px = (state.playerX - state.cameraX) * canvas.width;
      const py = (state.playerY - state.cameraY) * canvas.height;
      const pr = state.playerRadius * minCanvasDim * 1.8;

      let clickedNearbyNeuron = false;
      const availIds = getAvailableVirtueIdsSet();
      for (let i = 0; i < state.infectedNeurons.length; i++) {
        const n = state.infectedNeurons[i];
        if (!n.isPurified && isVirtueInListForNeuron(n, availIds)) {
          const nsx = (n.x - state.cameraX) * canvas.width;
          const nsy = (n.y - state.cameraY) * canvas.height;
          const nr = n.radius * minCanvasDim * 1.6;
          const distPlayer = Math.hypot(n.x - state.playerX, n.y - state.playerY);
          if (Math.hypot(x - nsx, y - nsy) <= nr && distPlayer <= 0.55) {
            state.nearbyTargetNeuronId = n.id;
            clickedNearbyNeuron = true;
            break;
          }
        }
      }

      if (clickedNearbyNeuron || Math.hypot(x - px, y - py) <= pr) {
        if (tryOpenVirtueMenu()) {
          return;
        }
      }

      // 2. Check if user touched inside Round Directional Joystick
      const settings = appCallbacks ? appCallbacks.getSettings() : {};
      if (settings.joystickEnabled !== false) {
        const j = getJoystickGeom();
        const dj = Math.hypot(x - j.cx, y - j.cy);
        if (dj <= j.r * 1.25) {
          joystickTouchId = e.pointerId;
          try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
          const clamped = Math.min(j.r, dj);
          const ang = Math.atan2(y - j.cy, x - j.cx);
          joystickVec.x = (Math.cos(ang) * clamped) / j.r;
          joystickVec.y = (Math.sin(ang) * clamped) / j.r;
          return;
        }
      }

      // 3. Otherwise direct canvas navigation toward pointer
      canvasPointerDown = true;
      canvasPointerWorld = {
        x: state.cameraX + x / canvas.width,
        y: state.cameraY + y / canvas.height
      };
    });

    canvas.addEventListener("pointermove", (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (joystickTouchId === e.pointerId) {
        const j = getJoystickGeom();
        const dj = Math.hypot(x - j.cx, y - j.cy);
        const clamped = Math.min(j.r, dj);
        const ang = Math.atan2(y - j.cy, x - j.cx);
        joystickVec.x = (Math.cos(ang) * clamped) / j.r;
        joystickVec.y = (Math.sin(ang) * clamped) / j.r;
      } else if (canvasPointerDown) {
        canvasPointerWorld = {
          x: state.cameraX + x / canvas.width,
          y: state.cameraY + y / canvas.height
        };
      }
    });

    function clearPointer(e) {
      if (joystickTouchId === e.pointerId) {
        joystickTouchId = null;
        joystickVec.x = 0;
        joystickVec.y = 0;
      }
      canvasPointerDown = false;
      canvasPointerWorld = null;
    }

    canvas.addEventListener("pointerup", clearPointer);
    canvas.addEventListener("pointercancel", clearPointer);

    window.addEventListener("keydown", (e) => {
      if (e.code === "Space") {
        if (state.isVirtueMenuOpen) {
          closeVirtueMenu();
        } else {
          tryOpenVirtueMenu();
        }
      }
      keysDown.add(e.code);
    });
    window.addEventListener("keyup", (e) => {
      keysDown.delete(e.code);
    });
  }

  function startLoop(appCallbacks) {
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
    lastTime = performance.now();
    function loop(now) {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.max(0.001, Math.min(0.05, rawDt));

      if (!document.hidden && canvas && canvas.offsetParent !== null) {
        const cw = Math.max(300, canvas.clientWidth);
        const ch = Math.max(300, canvas.clientHeight);
        if (canvas.width !== cw || canvas.height !== ch) {
          canvas.width = cw;
          canvas.height = ch;
        }
        update(dt, appCallbacks);
        render(appCallbacks);
      } else if (typeof A.silenceProximity === "function") {
        A.silenceProximity();
      }
      animFrameId = requestAnimationFrame(loop);
    }
    animFrameId = requestAnimationFrame(loop);
  }

  function notifyUI() {
    if (typeof onStateChange === "function") {
      onStateChange(state);
    }
  }

  // Hangar animated sphere preview (même volume 3D cristallin qu'en jeu)
  function startHangarSphereAnimation(hangarCanvas, getSphereColorFn) {
    if (!hangarCanvas) return;
    if (hangarAnimFrameId) {
      cancelAnimationFrame(hangarAnimFrameId);
      hangarAnimFrameId = null;
    }
    const hCtx = hangarCanvas.getContext("2d");
    function drawHangarSphere(now) {
      if (!document.hidden && hangarCanvas.offsetParent !== null) {
        const t = now / 1000;
        const w = hangarCanvas.width;
        const h = hangarCanvas.height;
        const cx = w / 2;
        const cy = h / 2;
        const color = getSphereColorFn();
        const primary = color.primaryHex || "#00E5FF";
        const glow = color.glowHex || primary;

        hCtx.clearRect(0, 0, w, h);
        const pulse = 1 + 0.05 * Math.sin(t * 2.8);
        const r = 34 * pulse;

        hCtx.save();
        hCtx.translate(cx, cy);

        // 1. Aura externe douce
        hCtx.save();
        hCtx.globalCompositeOperation = "lighter";
        const aura = hCtx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.95);
        aura.addColorStop(0, glow);
        aura.addColorStop(0.45, `${primary}44`);
        aura.addColorStop(1, "rgba(0,0,0,0)");
        hCtx.fillStyle = aura;
        hCtx.beginPath();
        hCtx.arc(0, 0, r * 1.95, 0, Math.PI * 2);
        hCtx.fill();
        hCtx.restore();

        // 2. Sphère pleine ombrée en 3D
        const bodyGrad = hCtx.createRadialGradient(-r * 0.34, -r * 0.34, r * 0.08, 0, 0, r);
        bodyGrad.addColorStop(0, "#FFFFFF");
        bodyGrad.addColorStop(0.30, primary);
        bodyGrad.addColorStop(0.76, "#1E293B");
        bodyGrad.addColorStop(1, "#090D1C");
        hCtx.fillStyle = bodyGrad;
        hCtx.beginPath();
        hCtx.arc(0, 0, r, 0, Math.PI * 2);
        hCtx.fill();

        // 3. Flux internes vivants
        hCtx.save();
        hCtx.beginPath();
        hCtx.arc(0, 0, r * 0.94, 0, Math.PI * 2);
        hCtx.clip();
        hCtx.globalCompositeOperation = "lighter";
        hCtx.rotate(t * 1.15);
        hCtx.strokeStyle = "rgba(255, 255, 255, 0.44)";
        hCtx.lineWidth = 2.0;
        hCtx.beginPath();
        hCtx.ellipse(0, 0, r * 0.88, r * 0.36, 0.35, 0, Math.PI * 2);
        hCtx.stroke();

        hCtx.rotate(-t * 1.95);
        hCtx.strokeStyle = `${primary}99`;
        hCtx.lineWidth = 1.8;
        hCtx.beginPath();
        hCtx.ellipse(0, 0, r * 0.82, r * 0.32, -0.5, 0, Math.PI * 2);
        hCtx.stroke();
        hCtx.restore();

        // 4. Contour lumineux + reflet spéculaire
        hCtx.strokeStyle = "rgba(224, 247, 255, 0.80)";
        hCtx.lineWidth = 1.8;
        hCtx.beginPath();
        hCtx.arc(0, 0, r, 0, Math.PI * 2);
        hCtx.stroke();

        hCtx.fillStyle = "rgba(255, 255, 255, 0.84)";
        hCtx.beginPath();
        hCtx.ellipse(-r * 0.32, -r * 0.32, r * 0.28, r * 0.14, -0.68, 0, Math.PI * 2);
        hCtx.fill();

        // 5. 3 perles orbitales lumineuses
        hCtx.globalCompositeOperation = "lighter";
        for (let i = 0; i < 3; i++) {
          const ang = t * 1.6 + (i * Math.PI * 2) / 3;
          const ox = Math.cos(ang) * 48;
          const oy = Math.sin(ang) * 48;
          const spGrad = hCtx.createRadialGradient(ox, oy, 0.5, ox, oy, 6);
          spGrad.addColorStop(0, "#FFFFFF");
          spGrad.addColorStop(0.5, primary);
          spGrad.addColorStop(1, "rgba(0,0,0,0)");
          hCtx.fillStyle = spGrad;
          hCtx.beginPath();
          hCtx.arc(ox, oy, 6, 0, Math.PI * 2);
          hCtx.fill();
        }
        hCtx.restore();
      }

      hangarAnimFrameId = requestAnimationFrame(drawHangarSphere);
    }
    hangarAnimFrameId = requestAnimationFrame(drawHangarSphere);
  }

  return {
    state,
    initLevel,
    spawnMeditationFlame,
    spawnShieldWord,
    bindCanvasEvents,
    startLoop,
    getAvailableVirtues,
    getVirtueCooldownRemaining,
    getVirtueCooldownDuration,
    canOpenVirtueMenu,
    tryOpenVirtueMenu,
    closeVirtueMenu,
    fireVirtueRemedy,
    checkLevelCompletion,
    startHangarSphereAnimation,
    setOnStateChange: (fn) => { onStateChange = fn; },
    activatePeaceAura: () => {
      state.peaceAuraTimer = 8.0;
      notifyUI();
    }
  };
})();