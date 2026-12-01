// ============================================================================
// NOÔRBIS — MOTEUR DE JEU HTML5 CANVAS (MONDE TORIQUE 4x4, RADAR, JOYSTICK, ENTITÉS)
// ============================================================================

window.NoorbisGame = (function () {
  const C = window.NoorbisCatalog;
  const A = window.NoorbisAudio;

  const WORLD_SIZE = 4.0;
  const VIEW_SIZE = 1.0;

  // Starfield in 4.0 x 4.0 world
  const stars = [];
  for (let i = 0; i < 260; i++) {
    stars.push({
      x: Math.random() * WORLD_SIZE,
      y: Math.random() * WORLD_SIZE,
      size: 1 + Math.random() * 2.2,
      alpha: 0.25 + Math.random() * 0.75,
      phase: Math.random() * Math.PI * 2
    });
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
    collectedCount: 0,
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
        { emoji: "🕊️", title: "Reliques des Fruits & Sanctuaires", category: "Relique & Harmonie", desc: "Approchez une relique pour activer son Sanctuaire d'Harmonisation et recueillir sa méditation (+100 pts).", color: "#00E5FF" },
        { emoji: "🧠", title: "Relique Cerveau (72 Fragments)", category: "Droit & Esprit Critique", desc: "Chaque secteur abrite un fragment de pensée libre, de droit ou de neurobiologie (+150 pts).", color: "#F43F5E" },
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
    state.totalFruitRelicsCount = 3;
    state.isBrainBonusCollected = false;
    state.score = 0;
    state.isPaused = false;
    state.isVirtueMenuOpen = false;
    state.isEndTargetsScoreDialogOpen = false;
    state.isLevelComplete = false;
    state.isGameOver = false;
    state.lastCollectedMeditation = null;
    state.newlyCollectedThisLevel = [];
    state.virtueTouchCooldown = 0;
    energyRegenAccumulator = 0;
    myelinEnergyAccumulator = 0;

    // Relics: 3 Fruit relics (avec pré-attribution sans doublon) + 1 Brain Bonus relic
    state.relics = [];
    const quadrantOffsets = [
      { x: 0.85, y: 0.85 },
      { x: 3.15, y: 0.85 },
      { x: 0.85, y: 3.15 },
      { x: 3.15, y: 3.15 }
    ];
    for (let i = 0; i < 3; i++) {
      const q = quadrantOffsets[i];
      const fruitName = sector.fruits[i % sector.fruits.length];
      const preAssignedMed = C.getNextMeditationForFruit(
        fruitName,
        collectedIdsSet,
        clamped,
        assignedIdsInLevel
      );
      if (preAssignedMed && typeof preAssignedMed.id === "number") {
        assignedIdsInLevel.add(preAssignedMed.id);
      }
      state.relics.push({
        id: i,
        x: Math.max(0.25, Math.min(WORLD_SIZE - 0.25, q.x + (Math.random() - 0.5) * 0.7)),
        y: Math.max(0.25, Math.min(WORLD_SIZE - 0.25, q.y + (Math.random() - 0.5) * 0.7)),
        radius: 0.044,
        sanctuaryRadius: 0.20,
        harmonizationProgress: 0,
        fruitName: preAssignedMed ? preAssignedMed.fruit : fruitName,
        assignedMeditation: preAssignedMed || null,
        isCollected: false,
        isBrainBonus: false
      });
    }
    state.totalFruitRelicsCount = state.relics.length;

    const qb = quadrantOffsets[3];
    const uncollectedBrainFrag = typeof C.getUncollectedBrainBonusForLevel === "function"
      ? C.getUncollectedBrainBonusForLevel(clamped, collectedIdsSet, assignedIdsInLevel)
      : C.getBrainBonusForLevel(clamped);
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
      // Les 72 fragments Cerveau ont tous été collectés : aucun doublon proposé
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

    // Condition de victoire : toutes les reliques de Fruits collectées, tous les neurones purifiés, et toutes les pensées pures résolues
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
      remainingFruitRelics === 0 || state.collectedCount >= (state.totalFruitRelicsCount || 3);
    const allTargetsResolved =
      state.rescueTargets.length === 0 ||
      (state.targetsSavedCount + state.targetsDestroyedCount) >= state.totalTargetsCount;
    const allNeuronsPurified =
      remainingUnpurifiedNeurons === 0 ||
      state.neuronsPurifiedCount >= state.totalNeuronsCount;

    if (allFruitRelicsDone && allTargetsResolved && allNeuronsPurified) {
      const directEnabled = appCallbacks && appCallbacks.getSettings
        ? Boolean(appCallbacks.getSettings().directTextEnabled)
        : false;
      const readerModal = document.getElementById("modal-meditation-reader");
      const isReaderModalOpen = Boolean(readerModal && readerModal.classList.contains("open"));

      if (state.lastCollectedMeditation && directEnabled && isReaderModalOpen) {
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

  function fireVirtueRemedy(remedyId) {
    const availableIds = getAvailableVirtueIdsSet();
    if (!availableIds.has(remedyId)) return false;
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

  // Effets spéciaux propres à chacune des 11 Vertus lors de leur impact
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
        // 11. RESONANCE_GAMMA (🧠) : Onde Gamma multi-anneaux qui purifie les neurones proches, dissout les obstacles et active Plénitude (4.5s)
        spawnSpecialEffect("GAMMA_WAVE", originX, originY, "#E879F9", 0.80, 1.25, { secondaryHex: "#FDE047" });
        state.plenitudeTimer = Math.max(state.plenitudeTimer, 4.5);
        for (let k = state.infectedNeurons.length - 1; k >= 0; k--) {
          const other = state.infectedNeurons[k];
          if (!other.isPurified && Math.hypot(other.x - originX, other.y - originY) < 0.85) {
            spawnSpecialEffect("LIGHTNING_ARC", originX, originY, "#E879F9", 0.3, 0.85, { x2: other.x, y2: other.y, secondaryHex: "#FDE047" });
            purifyNeuronEntity(k, 80, "🧠 Synchronisation Gamma (+80 pts)", "#E879F9", appCallbacks);
          }
        }
        for (let j = state.obstacles.length - 1; j >= 0; j--) {
          const o = state.obstacles[j];
          if (Math.hypot(o.x - originX, o.y - originY) < 0.46) {
            spawnBurst(o.x, o.y, "#E879F9", 12);
            spawnKillLabelGrowFade(o.x, o.y, o.radius, getObstacleBottomLabel(o), "#E879F9");
            state.obstacles.splice(j, 1);
            state.score += 35;
          }
        }
        break;
      }
    }
  }

  function update(dt, appCallbacks) {
    const launchModal = document.getElementById("modal-launch-start");
    if (launchModal && launchModal.classList.contains("open")) {
      return;
    }

    const settingsModal = document.getElementById("modal-settings");
    if (settingsModal && settingsModal.classList.contains("open")) {
      state.isPaused = true;
      return;
    }

    const glossaryModal = document.getElementById("modal-glossary");
    if (glossaryModal && glossaryModal.classList.contains("open")) {
      state.isPaused = true;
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
      state.isVirtueMenuOpen ||
      state.isEndTargetsScoreDialogOpen ||
      state.isLevelComplete ||
      state.isGameOver ||
      (state.lastCollectedMeditation && isReaderModalOpen && appCallbacks.getSettings().directTextEnabled)
    ) {
      return;
    }

    // Vérifier immédiatement si toutes les conditions de fin de mission sont déjà remplies
    if (checkLevelCompletion(appCallbacks)) {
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
          if (!med || collectedSet.has(med.id) || alreadyInLevelIds.has(med.id)) {
            med = C.getNextMeditationForFruit(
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

    // Si toutes les reliques de Fruits et tous les neurones sont accomplis, attirer automatiquement les dernières pensées pures vers le joueur pour éviter d'errer dans le vide
    const allFruitDoneNow = state.collectedCount >= (state.totalFruitRelicsCount || 3);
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
            remId === "RESONANCE_GAMMA" ||
            (obsType === "DOGMATIC_PRISM" && (remId === "VERITE_DISCERNEMENT" || remId === "PLASTICITE_RECADRAGE")) ||
            (obsType === "OBSCURANTISM_VEIL" && remId === "VERITE_DISCERNEMENT") ||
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
    for (let i = state.obstacles.length - 1; i >= 0; i--) {
      const o = state.obstacles[i];
      o.stasisTimer = Math.max(0, (o.stasisTimer || 0) - dt);
      o.slowTimer = Math.max(0, (o.slowTimer || 0) - dt);
      o.phaseHarvestCooldown = Math.max(0, (o.phaseHarvestCooldown || 0) - dt);

      const baseSpd = (o.baseSpeed || 0.16) * (o.slowTimer > 0 ? 0.45 : 1.0);

      // Si l'obstacle n'est pas figé par Tempérance (MAITRISE_DE_SOI) ou Onde de Sérénité (EMP_BLAST)
      if (o.stasisTimer <= 0) {
        o.phase += dt * 3.0;

        switch (o.type) {
          case "ASTEROID": {
            // 1. Pensée Parasite (Rumination) : dérive sinusoïdale en boucle répétitive
            o.rotation += o.rotationSpeed * dt;
            o.heading = (o.heading || 0) + Math.sin(o.phase * 0.7) * 0.85 * dt;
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
            o.dashTimer = (o.dashTimer || 0) - dt;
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
            o.rotation += (isAimingPhase ? 260 : 95) * dt;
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
            o.rotation += (isLunging ? 220 : 45) * dt;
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
            o.dashTimer = (o.dashTimer || 0) - dt;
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
            o.rotation += 28 * dt;
            const dx = state.playerX - o.x;
            const dy = state.playerY - o.y;
            const d = Math.hypot(dx, dy) || 1;
            o.vx = (dx / d) * baseSpd * 0.28 + Math.cos(o.phase * 0.5) * 0.02;
            o.vy = (dy / d) * baseSpd * 0.28 + Math.sin(o.phase * 0.5) * 0.02;
            break;
          }
          case "NARCISSUS_MIRROR": {
            // 8. Miroir de Narcisse (Illusion de l'Ego) : imite en miroir inversé les mouvements de la sphère lorsqu'elle approche
            o.rotation += 40 * dt;
            const distP = Math.hypot(state.playerX - o.x, state.playerY - o.y);
            if (distP < 0.95 && (Math.abs(state.playerVelX) > 0.01 || Math.abs(state.playerVelY) > 0.01)) {
              o.vx = -state.playerVelX * 0.68 + Math.cos(o.phase) * 0.04;
              o.vy = state.playerVelY * 0.68 + Math.sin(o.phase) * 0.04;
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

  function render(appCallbacks) {
    if (!canvas || !ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const minDim = Math.min(w, h);
    const nowSec = performance.now() / 1000;
    const settings = appCallbacks ? appCallbacks.getSettings() : {};
    const sphereColor = appCallbacks ? appCallbacks.getSphereColor() : C.AvailableSphereColors[0];

    ctx.clearRect(0, 0, w, h);

    // 1. Deep space gradient background
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.4, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
    bgGrad.addColorStop(0, "#101935");
    bgGrad.addColorStop(0.6, "#090E22");
    bgGrad.addColorStop(1, "#050814");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    const toScreenX = (wx) => (wx - state.cameraX) * w;
    const toScreenY = (wy) => (wy - state.cameraY) * h;

    // 2. Optional Tactical Grid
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

    // 3. Twinkling Starfield
    stars.forEach(s => {
      const sx = toScreenX(s.x);
      const sy = toScreenY(s.y);
      if (sx >= -10 && sx <= w + 10 && sy >= -10 && sy <= h + 10) {
        const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(nowSec * 1.8 + s.phase));
        ctx.fillStyle = `rgba(248, 250, 252, ${s.alpha * twinkle})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // 4. Toroidal World Borders (0.0 to 4.0)
    const leftX = toScreenX(0.02);
    const rightX = toScreenX(WORLD_SIZE - 0.02);
    const topY = toScreenY(0.02);
    const bottomY = toScreenY(WORLD_SIZE - 0.02);

    ctx.save();
    ctx.strokeStyle = "rgba(0, 229, 255, 0.55)";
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

      // Sanctuary circle
      ctx.save();
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fillStyle = r.isBrainBonus ? "rgba(244, 63, 94, 0.06)" : "rgba(245, 158, 11, 0.06)";
      ctx.fill();
      ctx.strokeStyle = r.isBrainBonus ? "rgba(244, 63, 94, 0.28)" : "rgba(245, 158, 11, 0.28)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.stroke();
      ctx.restore();

      // Harmonization progress arc
      if (r.harmonizationProgress > 0.01) {
        ctx.beginPath();
        ctx.arc(sx, sy, sr, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * r.harmonizationProgress);
        ctx.strokeStyle = "#10B981";
        ctx.lineWidth = 4;
        ctx.stroke();
      }

      // Relic core
      const pulse = 1 + 0.1 * Math.sin(nowSec * 4 + r.id);
      const grad = ctx.createRadialGradient(sx, sy, 2, sx, sy, rr * 1.5 * pulse);
      grad.addColorStop(0, "#FFFFFF");
      grad.addColorStop(0.45, baseColor);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, rr * 1.5 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // Label
      ctx.fillStyle = "#F8FAFC";
      ctx.font = "bold 12px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(r.fruitName, sx, sy + rr + 16);
    });

    // 6. Power-Ups
    state.powerUps.forEach(p => {
      const sx = toScreenX(p.x);
      const sy = toScreenY(p.y);
      const pr = p.radius * minDim;
      if (sx < -50 || sx > w + 50 || sy < -50 || sy > h + 50) return;

      const info = C.PowerUpTypes[p.type] || C.PowerUpTypes.SHIELD;
      const distPlayer = Math.hypot(p.x - state.playerX, p.y - state.playerY);
      if (distPlayer <= 0.40) {
        drawProximityInteractionLink(sx, sy, pr, info.colorHex, null);
      }

      ctx.save();
      ctx.beginPath();
      ctx.arc(sx, sy, pr * (1 + 0.08 * Math.sin(p.phase)), 0, Math.PI * 2);
      ctx.fillStyle = "rgba(17, 24, 39, 0.85)";
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = info.colorHex;
      ctx.stroke();

      ctx.font = `${Math.round(pr * 1.1)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(info.iconLabel, sx, sy);
      ctx.restore();
    });

    // 7. Rescue Targets (Pensées Pures)
    state.rescueTargets.forEach(t => {
      if (t.isSaved || t.isDestroyed) return;
      const sx = toScreenX(t.x);
      const sy = toScreenY(t.y);
      const tr = t.radius * minDim;
      if (sx < -50 || sx > w + 50 || sy < -50 || sy > h + 50) return;

      const info = C.RescueTargetTypes[t.type];
      const distPlayer = Math.hypot(t.x - state.playerX, t.y - state.playerY);
      if (distPlayer <= 0.42) {
        drawProximityInteractionLink(sx, sy, tr, info.colorHex, null);
      }

      ctx.save();
      if ((t.protectedTimer || 0) > 0) {
        ctx.beginPath();
        ctx.arc(sx, sy, tr * 1.65, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(244, 63, 94, 0.18)";
        ctx.fill();
        ctx.strokeStyle = "#FB7185";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.beginPath();
      ctx.arc(sx, sy, tr * (1.1 + 0.12 * Math.sin(t.phase)), 0, Math.PI * 2);
      ctx.fillStyle = `${info.colorHex}28`;
      ctx.fill();
      ctx.strokeStyle = info.colorHex;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = `${Math.round(tr * 1.1)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(info.symbol, sx, sy);
      ctx.restore();
    });

    // 8. Infected & Purified Neurons (Purified Neurons spin continuously on themselves)
    const renderAvailableVirtueIds = getAvailableVirtueIdsSet();
    state.infectedNeurons.forEach(n => {
      const sx = toScreenX(n.x);
      const sy = toScreenY(n.y);
      const nr = n.radius * minDim;
      if (sx < -80 || sx > w + 80 || sy < -80 || sy > h + 80) return;

      const corr = C.NeuronCorruptionTypes[n.corruptionType];
      const progPct = Math.round((n.purificationProgress || 0) * 100);
      const color = n.isPurified ? "#10B981" : progPct >= 50 ? "#38BDF8" : corr.corruptedColorHex;
      const distPlayer = Math.hypot(n.x - state.playerX, n.y - state.playerY);
      if (!n.isPurified && distPlayer <= 0.55 && isVirtueInListForNeuron(n, renderAvailableVirtueIds)) {
        const linkColor = state.purificationEnergy >= 10 ? "#FBBF24" : "#00E5FF";
        const linkLabel = progPct > 0 ? `🎯 ${progPct}% PURIFIÉ` : "🎯 À PROXIMITÉ";
        drawProximityInteractionLink(sx, sy, nr, linkColor, linkLabel);
      }

      ctx.save();
      ctx.translate(sx, sy);

      // Si le neurone est purifié, il tourne continuellement sur lui-même !
      if (n.isPurified) {
        ctx.rotate(n.spinAngle || 0);
        // Halo lumineux émeraude autour du neurone purifié en rotation
        ctx.beginPath();
        ctx.arc(0, 0, nr * 1.65, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(16, 185, 129, 0.14)";
        ctx.fill();
      }

      // Synaptic dendrites + bourgeons terminaux
      ctx.strokeStyle = color;
      ctx.lineWidth = n.isPurified ? 2.5 : 2;
      for (let d = 0; d < 6; d++) {
        const ang = (Math.PI * 2 * d) / 6 + (n.isPurified ? 0 : Math.sin(n.phase * 0.5) * 0.2);
        const tipX = Math.cos(ang) * nr * 1.48;
        const tipY = Math.sin(ang) * nr * 1.48;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();

        // Bourgeon synaptique au bout de chaque dendrite
        ctx.beginPath();
        ctx.arc(tipX, tipY, n.isPurified ? 3.5 : 2.2, 0, Math.PI * 2);
        ctx.fillStyle = n.isPurified ? "#34D399" : color;
        ctx.fill();
      }

      // Soma body
      ctx.beginPath();
      ctx.arc(0, 0, nr * (1 + 0.07 * Math.sin(n.phase)), 0, Math.PI * 2);
      ctx.fillStyle = n.isPurified ? "#064E3B" : "#111827";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = color;
      ctx.stroke();

      // Anneau sacré interne si purifié
      if (n.isPurified) {
        ctx.beginPath();
        ctx.arc(0, 0, nr * 0.72, 0, Math.PI * 2);
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = "#A7F3D0";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Anneau de progression 50% / 100%
      if (!n.isPurified && n.purificationProgress > 0) {
        ctx.beginPath();
        ctx.arc(
          0,
          0,
          nr * 1.22,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * Math.min(1, n.purificationProgress)
        );
        ctx.strokeStyle = "#10B981";
        ctx.lineWidth = 3.5;
        ctx.stroke();
      }

      ctx.font = `${Math.round(nr * 0.9)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(n.isPurified ? "🌟" : "🦠", 0, 0);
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
        // Tourbillon aspirant en spirale
        ctx.save();
        ctx.rotate((o.rotation * Math.PI) / 180);
        for (let ring = 1; ring <= 2; ring++) {
          ctx.beginPath();
          ctx.arc(0, 0, or * (0.45 * ring), 0, Math.PI * 1.5);
          ctx.strokeStyle = "rgba(163, 230, 53, 0.35)";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        ctx.restore();
        ctx.beginPath();
        ctx.arc(0, 0, or, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(101, 163, 13, 0.22)";
        ctx.fill();
        ctx.strokeStyle = "rgba(163, 230, 53, 0.5)";
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = "bold 11px 'Plus Jakarta Sans', sans-serif";
        ctx.fillStyle = "#A3E635";
        ctx.textAlign = "center";
        ctx.fillText("🕸️ Marécage Mental", 0, 4);
      } else if (o.type === "OBSCURANTISM_VEIL") {
        // Nébuleuse respirante
        ctx.beginPath();
        ctx.arc(0, 0, or, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(71, 85, 105, 0.45)";
        ctx.fill();
        ctx.strokeStyle = "#94A3B8";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, or * 0.65, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
        ctx.setLineDash([6, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = "bold 11px 'Plus Jakarta Sans', sans-serif";
        ctx.fillStyle = "#CBD5E1";
        ctx.textAlign = "center";
        ctx.fillText("🌑 Voile d'Obscurantisme", 0, 4);
      } else {
        // Ornements propres à chaque archétype cinématique
        if (o.type === "DOGMATIC_PRISM") {
          // Rails orthogonaux rigides
          ctx.save();
          ctx.strokeStyle = "rgba(253, 230, 138, 0.3)";
          ctx.lineWidth = 1.2;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(-or * 1.5, 0);
          ctx.lineTo(or * 1.5, 0);
          ctx.moveTo(0, -or * 1.5);
          ctx.lineTo(0, or * 1.5);
          ctx.stroke();
          ctx.restore();
        } else if (o.type === "PULSAR_MINE") {
          // Onde de pulsation de saut
          const pulseWave = 1 + 0.35 * Math.abs(Math.sin(o.phase * 1.2));
          ctx.beginPath();
          ctx.arc(0, 0, or * pulseWave, 0, Math.PI * 2);
          ctx.strokeStyle = `${strokeHex}66`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        } else if (o.type === "CONFORMISM_SWARM") {
          // Mini-satellites grégaires autour de l'essaim
          for (let b = 0; b < 3; b++) {
            const ba = o.phase * 1.4 + (b * Math.PI * 2) / 3;
            const bx = Math.cos(ba) * or * 1.35;
            const by = Math.sin(ba) * or * 1.35;
            ctx.beginPath();
            ctx.arc(bx, by, 3, 0, Math.PI * 2);
            ctx.fillStyle = strokeHex;
            ctx.fill();
          }
        }

        ctx.rotate((o.rotation * Math.PI) / 180);
        ctx.beginPath();
        const sides = o.type === "DOGMATIC_PRISM" ? 3 : o.type === "LASER_DRONE" ? 4 : o.type === "NARCISSUS_MIRROR" ? 8 : 6;
        for (let s = 0; s < sides; s++) {
          const a = (Math.PI * 2 * s) / sides;
          const px = Math.cos(a) * or;
          const py = Math.sin(a) * or;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = fillHex;
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = strokeHex;
        ctx.stroke();
        ctx.rotate((-o.rotation * Math.PI) / 180);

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

    // 9.5 Special Visual Effects (11 Virtues & Bonus Shockwaves)
    state.specialEffects.forEach(fx => {
      const sx = toScreenX(fx.x);
      const sy = toScreenY(fx.y);
      const prog = Math.min(1, Math.max(0, fx.elapsed / fx.duration));
      const alpha = 1 - prog;
      const maxR = (fx.maxRadius || 0.35) * minDim;
      const curR = maxR * prog;

      ctx.save();
      ctx.globalAlpha = alpha;

      if (fx.type === "PEACE_RIPPLE" || fx.type === "EMP_WAVE") {
        for (let r = 0; r < 3; r++) {
          const rp = Math.max(0, prog - r * 0.14);
          if (rp <= 0) continue;
          ctx.beginPath();
          ctx.arc(sx, sy, maxR * rp, 0, Math.PI * 2);
          ctx.strokeStyle = fx.colorHex;
          ctx.lineWidth = 3 - r * 0.7;
          ctx.stroke();
        }
      } else if (fx.type === "SOLAR_FLARE") {
        ctx.translate(sx, sy);
        ctx.rotate(prog * Math.PI * 0.8);
        for (let ray = 0; ray < 12; ray++) {
          const a = (ray * Math.PI * 2) / 12;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * curR * 0.2, Math.sin(a) * curR * 0.2);
          ctx.lineTo(Math.cos(a) * curR, Math.sin(a) * curR);
          ctx.strokeStyle = fx.colorHex;
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }
      } else if (fx.type === "STASIS_HEX") {
        ctx.translate(sx, sy);
        ctx.rotate(-prog * 0.5);
        ctx.beginPath();
        for (let s = 0; s < 6; s++) {
          const a = (s * Math.PI * 2) / 6;
          const hx = Math.cos(a) * curR;
          const hy = Math.sin(a) * curR;
          if (s === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.strokeStyle = fx.colorHex;
        ctx.lineWidth = 3;
        ctx.stroke();
      } else if (fx.type === "HEART_WAVE") {
        ctx.beginPath();
        ctx.arc(sx, sy, curR, 0, Math.PI * 2);
        ctx.fillStyle = `${fx.colorHex}22`;
        ctx.fill();
        ctx.strokeStyle = fx.colorHex;
        ctx.lineWidth = 3;
        ctx.stroke();
      } else if (fx.type === "TRUTH_BEAM") {
        ctx.translate(sx, sy);
        ctx.rotate(prog * Math.PI * 1.5);
        for (let b = 0; b < 4; b++) {
          const a = (b * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * maxR, Math.sin(a) * maxR);
          ctx.strokeStyle = fx.colorHex;
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      } else if (fx.type === "WIND_SPIRAL") {
        ctx.translate(sx, sy);
        ctx.rotate(prog * Math.PI * 3);
        for (let arm = 0; arm < 3; arm++) {
          ctx.beginPath();
          for (let t = 0; t <= 20; t++) {
            const p = t / 20;
            const ang = (arm * Math.PI * 2) / 3 + p * Math.PI * 1.6;
            const rad = curR * p;
            const wx = Math.cos(ang) * rad;
            const wy = Math.sin(ang) * rad;
            if (t === 0) ctx.moveTo(wx, wy);
            else ctx.lineTo(wx, wy);
          }
          ctx.strokeStyle = fx.colorHex;
          ctx.lineWidth = 2.4;
          ctx.stroke();
        }
      } else if (fx.type === "FIRE_NOVA") {
        ctx.beginPath();
        ctx.arc(sx, sy, curR, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(249, 115, 22, 0.18)";
        ctx.fill();
        ctx.strokeStyle = fx.colorHex;
        ctx.lineWidth = 4;
        ctx.stroke();
      } else if (fx.type === "PLASTICITY_HELIX") {
        ctx.translate(sx, sy);
        ctx.rotate(prog * Math.PI * 2);
        for (let d = 0; d < 8; d++) {
          const a = (d * Math.PI * 2) / 8;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * curR, Math.sin(a) * curR, 6, 0, Math.PI * 2);
          ctx.fillStyle = d % 2 === 0 ? "#8B5CF6" : "#34D399";
          ctx.fill();
        }
      } else if (fx.type === "LOTUS_MANDALA") {
        ctx.translate(sx, sy);
        ctx.rotate(prog * Math.PI);
        for (let petal = 0; petal < 8; petal++) {
          ctx.save();
          ctx.rotate((petal * Math.PI * 2) / 8);
          ctx.beginPath();
          ctx.ellipse(curR * 0.5, 0, curR * 0.45, curR * 0.18, 0, 0, Math.PI * 2);
          ctx.strokeStyle = fx.colorHex;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.restore();
        }
      } else if (fx.type === "LIGHTNING_ARC") {
        const tx = toScreenX(fx.targetX !== undefined ? fx.targetX : fx.x);
        const ty = toScreenY(fx.targetY !== undefined ? fx.targetY : fx.y);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        const steps = 6;
        for (let s = 1; s < steps; s++) {
          const f = s / steps;
          const jx = sx + (tx - sx) * f + (Math.random() - 0.5) * 26;
          const jy = sy + (ty - sy) * f + (Math.random() - 0.5) * 26;
          ctx.lineTo(jx, jy);
        }
        ctx.lineTo(tx, ty);
        ctx.strokeStyle = fx.colorHex;
        ctx.lineWidth = 3;
        ctx.shadowColor = fx.colorHex;
        ctx.shadowBlur = 12;
        ctx.stroke();
      } else if (fx.type === "GAMMA_WAVE") {
        ctx.beginPath();
        ctx.arc(sx, sy, curR, 0, Math.PI * 2);
        ctx.strokeStyle = "#F43F5E";
        ctx.lineWidth = 3.5;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(sx, sy, curR * 0.72, 0, Math.PI * 2);
        ctx.strokeStyle = "#38BDF8";
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
      ctx.restore();
    });

    // 10. Virtue Word Projectiles
    state.virtueProjectiles.forEach(vp => {
      const sx = toScreenX(vp.x);
      const sy = toScreenY(vp.y);
      ctx.save();
      ctx.beginPath();
      ctx.arc(sx, sy, 14, 0, Math.PI * 2);
      ctx.fillStyle = vp.colorHex;
      ctx.fill();
      ctx.font = "bold 12px 'Orbitron', sans-serif";
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.fillText(`✨ ${vp.word}`, sx, sy - 18);
      ctx.restore();
    });

    // 11. Player Trail & "Étincelle de l'Esprit" Sphere + 13 Active PowerUp Visuals
    state.PlayerTrail.forEach((pt, idx) => {
      const tx = toScreenX(pt.x);
      const ty = toScreenY(pt.y);
      const r = state.playerRadius * minDim * (idx / state.PlayerTrail.length) * 0.85;
      ctx.beginPath();
      ctx.arc(tx, ty, r, 0, Math.PI * 2);
      ctx.fillStyle = state.speedBoostTimer > 0
        ? "rgba(251, 191, 36, 0.36)"
        : state.myelinTimer > 0
          ? "rgba(16, 185, 129, 0.34)"
          : `${sphereColor.primaryHex}33`;
      ctx.fill();
    });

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

    // Sphere glow & core
    const pGrad = ctx.createRadialGradient(px, py, 2, px, py, pr * 1.7);
    pGrad.addColorStop(0, "#FFFFFF");
    pGrad.addColorStop(0.45, sphereColor.primaryHex);
    pGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.arc(px, py, pr * 1.7, 0, Math.PI * 2);
    ctx.fill();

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

    // 13. Off-Screen Radar Edge Beacons for uncollected Relics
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

  // Hangar animated sphere preview (optimisé : en pause quand l'onglet Hangar n'est pas visible)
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

        hCtx.clearRect(0, 0, w, h);
        const pulse = 1 + 0.08 * Math.sin(t * 2.6);

        // Outer aura
        const grad = hCtx.createRadialGradient(cx, cy, 4, cx, cy, 56 * pulse);
        grad.addColorStop(0, "#FFFFFF");
        grad.addColorStop(0.38, color.primaryHex);
        grad.addColorStop(0.75, `${color.glowHex}66`);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        hCtx.fillStyle = grad;
        hCtx.beginPath();
        hCtx.arc(cx, cy, 56 * pulse, 0, Math.PI * 2);
        hCtx.fill();

        // Orbiting sparks
        hCtx.fillStyle = "#FFFFFF";
        for (let i = 0; i < 3; i++) {
          const ang = t * 1.8 + (i * Math.PI * 2) / 3;
          const ox = cx + Math.cos(ang) * 42;
          const oy = cy + Math.sin(ang) * 42;
          hCtx.beginPath();
          hCtx.arc(ox, oy, 3, 0, Math.PI * 2);
          hCtx.fill();
        }
      }

      hangarAnimFrameId = requestAnimationFrame(drawHangarSphere);
    }
    hangarAnimFrameId = requestAnimationFrame(drawHangarSphere);
  }

  return {
    state,
    initLevel,
    bindCanvasEvents,
    startLoop,
    getAvailableVirtues,
    canOpenVirtueMenu,
    tryOpenVirtueMenu,
    closeVirtueMenu,
    fireVirtueRemedy,
    checkLevelCompletion,
    startHangarSphereAnimation,
    setOnStateChange: (fn) => { onStateChange = fn; },
    activatePeaceAura: () => {
      state.peaceAuraTimer = 12.0;
      notifyUI();
    }
  };
})();
