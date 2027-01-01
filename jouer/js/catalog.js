// ============================================================================
// NOÔRBIS — CATALOGUES, MODÈLES DE JEU, 135 NIVEAUX, 135 PIÈGES & 135 BONUS CERVEAU
// ============================================================================

window.NoorbisCatalog = (function () {
  const AvailableSphereColors = [
    { id: "cyan", name: "Cyan Stellaire", primaryHex: "#00E5FF", glowHex: "#0284C7" },
    { id: "rose", name: "Rose Plasma", primaryHex: "#F43F5E", glowHex: "#BE123C" },
    { id: "gold", name: "Or Solaire", primaryHex: "#F59E0B", glowHex: "#B45309" },
    { id: "emerald", name: "Émeraude Nova", primaryHex: "#10B981", glowHex: "#047857" },
    { id: "violet", name: "Pulsar Violet", primaryHex: "#A855F7", glowHex: "#6B21A8" },
    { id: "coral", name: "Corail Hyper", primaryHex: "#FF6B4A", glowHex: "#C2410C" }
  ];

  const FRUITS = [
    "L'amour",
    "La joie",
    "La paix",
    "La patience",
    "La bonté",
    "La bienveillance",
    "La foi",
    "La douceur",
    "La maîtrise de soi"
  ];

  const SITUATIONS = [
    "L'épreuve et la souffrance",
    "Le doute et l'incertitude",
    "Le conflit et l'offense",
    "L'attente et le silence de Dieu",
    "La fatigue et le découragement",
    "La peur de l'avenir",
    "La tentation et la faiblesse",
    "La solitude et l'incompréhension",
    "L'abondance et la gratitude",
    "Le service et le don de soi",
    "La prise de décision et le discernement",
    "L'échec et la culpabilité",
    "L'injustice et la persécution",
    "Le deuil et la séparation",
    "Le renouveau et l'espérance"
  ];

  const ObstacleTypes = {
    ASTEROID: {
      id: "ASTEROID",
      displayName: "Pensée Parasite (Rumination)",
      description: "Fragment de rumination dérivant en boucles sinusoïdales répétitives.",
      minLevel: 1,
      colorHex: "#64748B",
      strokeHex: "#94A3B8"
    },
    LASER_DRONE: {
      id: "LASER_DRONE",
      displayName: "Foyer d'Angoisse (Tension)",
      description: "Émetteur de stress se déplaçant par pointages brusques et accélérations en zig-zag.",
      minLevel: 1,
      colorHex: "#EF4444",
      strokeHex: "#FCA5A5"
    },
    PULSAR_MINE: {
      id: "PULSAR_MINE",
      displayName: "Crise de Panique (Impulsion)",
      description: "Nœud explosif alternant contraction lente et bonds impulsifs soudains.",
      minLevel: 1,
      colorHex: "#A855F7",
      strokeHex: "#F43F5E"
    },
    CONFORMISM_SWARM: {
      id: "CONFORMISM_SWARM",
      displayName: "Nuée de Conformisme (Pression Sociale)",
      description: "Essaim grégaire alignant sa trajectoire en banc synchronisé pour happer la sphère.",
      minLevel: 20,
      colorHex: "#94A3B8",
      strokeHex: "#CBD5E1"
    },
    DOGMATIC_PRISM: {
      id: "DOGMATIC_PRISM",
      displayName: "Prisme Dogmatique (Pensée Binaire)",
      description: "Structure rigide se déplaçant exclusivement à angle droit (horizontal ou vertical strict).",
      minLevel: 40,
      colorHex: "#EC4899",
      strokeHex: "#F472B6"
    },
    OBSCURANTISM_VEIL: {
      id: "OBSCURANTISM_VEIL",
      displayName: "Voile d'Obscurantisme (Brouillard Cognitif)",
      description: "Nébuleuse ondulant en courbes de Lissajous tout en dilatant son rayon pour brouiller le radar.",
      minLevel: 60,
      colorHex: "#475569",
      strokeHex: "#64748B"
    },
    MENTAL_MIRE: {
      id: "MENTAL_MIRE",
      displayName: "Marécage Mental (Procrastination)",
      description: "Tourbillon visqueux rampant lentement vers la sphère pour engourdir son élan.",
      minLevel: 80,
      colorHex: "#65A30D",
      strokeHex: "#A3E635"
    },
    NARCISSUS_MIRROR: {
      id: "NARCISSUS_MIRROR",
      displayName: "Miroir de Narcisse (Illusion de l'Ego)",
      description: "Leurre doré imitant en miroir les déplacements de votre sphère pour la repousser.",
      minLevel: 100,
      colorHex: "#FDE047",
      strokeHex: "#FEF08A"
    }
  };

  const SimpleObstacleCategories = {
    BASE_NEURO: {
      id: "BASE_NEURO",
      displayName: "Obstacles de Base (Stress & Ruminations)",
      colorHex: "#94A3B8"
    },
    DROIT_VICES_CONSENTEMENT: {
      id: "DROIT_VICES_CONSENTEMENT",
      displayName: "Vices du Consentement & Droit (Niv. 10–40)",
      colorHex: "#38BDF8"
    },
    RHETORIQUE_MANIPULATION: {
      id: "RHETORIQUE_MANIPULATION",
      displayName: "Sophismes & Manipulation Rhétorique (Niv. 45–80)",
      colorHex: "#F59E0B"
    },
    PSYCHOLOGIE_EMPRISE: {
      id: "PSYCHOLOGIE_EMPRISE",
      displayName: "Emprise Psychologique & Biais (Niv. 85–110)",
      colorHex: "#EC4899"
    },
    ATTEINTES_LIBERTES_AUTORITARISME: {
      id: "ATTEINTES_LIBERTES_AUTORITARISME",
      displayName: "Dérives Autoritaires & Libertés (Niv. 115–135)",
      colorHex: "#EF4444"
    }
  };

  const SimpleObstacleVariants = [
    // BASE_NEURO (Level 1)
    {
      id: "PENSEE_PARASITE",
      displayName: "Pensée Parasite (Rumination)",
      shortLabel: "Rumination",
      category: "BASE_NEURO",
      baseArchetype: "ASTEROID",
      minLevel: 1,
      definition: "Idée intrusive répétitive qui tourne en boucle et détourne l'attention de la paix intérieure.",
      colorHex: "#64748B",
      accentHex: "#94A3B8",
      symbolEmoji: "🪨",
      counterPowerUps: ["ANTI_ASTEROID", "EMP_BLAST"]
    },
    {
      id: "FOYER_ANGOISSE",
      displayName: "Foyer d'Angoisse (Tension)",
      shortLabel: "Angoisse",
      category: "BASE_NEURO",
      baseArchetype: "LASER_DRONE",
      minLevel: 1,
      definition: "Source d'inquiétude aiguë projetant des faisceaux d'alerte disproportionnés dans le champ mental.",
      colorHex: "#EF4444",
      accentHex: "#FCA5A5",
      symbolEmoji: "⚡",
      counterPowerUps: ["ANTI_DRONE", "EMP_BLAST"]
    },
    {
      id: "CRISE_PANIQUE",
      displayName: "Crise de Panique (Impulsion)",
      shortLabel: "Panique",
      category: "BASE_NEURO",
      baseArchetype: "PULSAR_MINE",
      minLevel: 1,
      definition: "Nœud de réactivité émotionnelle explosive qui se déclenche brutalement sous l'effet de la peur.",
      colorHex: "#A855F7",
      accentHex: "#F43F5E",
      symbolEmoji: "💥",
      counterPowerUps: ["ANTI_MINE", "EMP_BLAST"]
    },
    // I. DROIT & VICES DU CONSENTEMENT (Niv. 10 à 40)
    {
      id: "ERREUR_SUBSTANCE",
      displayName: "Erreur sur la Substance (Art. 1132 C. civ.)",
      shortLabel: "Erreur (1132)",
      category: "DROIT_VICES_CONSENTEMENT",
      baseArchetype: "ASTEROID",
      minLevel: 10,
      definition: "Fausse représentation des qualités essentielles d'un engagement qui altère la lucidité du choix.",
      colorHex: "#0284C7",
      accentHex: "#7DD3FC",
      symbolEmoji: "🌫️",
      counterPowerUps: ["ANTI_ASTEROID", "METACOGNITION_BEACON", "EMP_BLAST"]
    },
    {
      id: "DOL_MANOEUVRE",
      displayName: "Dol & Manœuvre Frauduleuse (Art. 1137 C. civ.)",
      shortLabel: "Dol (1137)",
      category: "DROIT_VICES_CONSENTEMENT",
      baseArchetype: "LASER_DRONE",
      minLevel: 15,
      definition: "Ruse, mensonge ou dissimulation intentionnelle visant à tromper une personne pour la pousser à consentir.",
      colorHex: "#0EA5E9",
      accentHex: "#FDE047",
      symbolEmoji: "🎭",
      counterPowerUps: ["ANTI_DRONE", "METACOGNITION_BEACON", "EMP_BLAST"]
    },
    {
      id: "VIOLENCE_CONTRAINTE",
      displayName: "Violence & Contrainte Morale (Art. 1140 C. civ.)",
      shortLabel: "Contrainte (1140)",
      category: "DROIT_VICES_CONSENTEMENT",
      baseArchetype: "PULSAR_MINE",
      minLevel: 20,
      definition: "Pression ou crainte d'un mal considérable exercée sur l'esprit pour extorquer un acte sans liberté.",
      colorHex: "#1D4ED8",
      accentHex: "#F87171",
      symbolEmoji: "⛓️",
      counterPowerUps: ["ANTI_MINE", "FREE_WILL_AEGIS", "EMP_BLAST"]
    },
    {
      id: "ABUS_FAIBLESSE",
      displayName: "Abus de Faiblesse (Art. 223-15-2 C. pén.)",
      shortLabel: "Abus Faiblesse",
      category: "DROIT_VICES_CONSENTEMENT",
      baseArchetype: "LASER_DRONE",
      minLevel: 25,
      definition: "Exploitation de la vulnérabilité ou de la fatigue psychique d'autrui pour le conduire à un acte préjudiciable.",
      colorHex: "#2563EB",
      accentHex: "#FB7185",
      symbolEmoji: "🕸️",
      counterPowerUps: ["ANTI_DRONE", "FREE_WILL_AEGIS", "EMP_BLAST"]
    },
    {
      id: "CLAUSE_ABUSIVE",
      displayName: "Clause Abusive (Déséquilibre Significatif)",
      shortLabel: "Clause Abusive",
      category: "DROIT_VICES_CONSENTEMENT",
      baseArchetype: "ASTEROID",
      minLevel: 30,
      definition: "Imposition unilatérale créant un déséquilibre asymétrique entre les droits et la dignité de la personne.",
      colorHex: "#0369A1",
      accentHex: "#38BDF8",
      symbolEmoji: "⚖️",
      counterPowerUps: ["ANTI_ASTEROID", "FREE_WILL_AEGIS", "EMP_BLAST"]
    },
    {
      id: "RETICENCE_DOLOSIVE",
      displayName: "Réticence Dolosive (Silence Trompeur)",
      shortLabel: "Silence Dolosif",
      category: "DROIT_VICES_CONSENTEMENT",
      baseArchetype: "PULSAR_MINE",
      minLevel: 35,
      definition: "Omission volontaire d'une information déterminante que la loyauté commandait pourtant de révéler.",
      colorHex: "#1E40AF",
      accentHex: "#60A5FA",
      symbolEmoji: "🤫",
      counterPowerUps: ["ANTI_MINE", "METACOGNITION_BEACON", "EMP_BLAST"]
    },
    {
      id: "CAPTATION_VOLONTE",
      displayName: "Captation de Volonté (Aliénation)",
      shortLabel: "Captation",
      category: "DROIT_VICES_CONSENTEMENT",
      baseArchetype: "LASER_DRONE",
      minLevel: 40,
      definition: "Détournement progressif du libre arbitre par encerclement affectif ou intellectuel.",
      colorHex: "#3B82F6",
      accentHex: "#C084FC",
      symbolEmoji: "🧲",
      counterPowerUps: ["ANTI_DRONE", "FREE_WILL_AEGIS", "EMP_BLAST"]
    },
    // II. RHÉTORIQUE & MANIPULATION (Niv. 45 à 80)
    {
      id: "SOPHISME_AD_HOMINEM",
      displayName: "Attaque Ad Hominem (Disqualification)",
      shortLabel: "Ad Hominem",
      category: "RHETORIQUE_MANIPULATION",
      baseArchetype: "LASER_DRONE",
      minLevel: 45,
      definition: "Artifice consistant à attaquer la personne plutôt que d'examiner la vérité de son propos.",
      colorHex: "#D97706",
      accentHex: "#FDE047",
      symbolEmoji: "🗡️",
      counterPowerUps: ["ANTI_DRONE", "HUMILITY_ANCHOR", "EMP_BLAST"]
    },
    {
      id: "FAUX_DILEMME",
      displayName: "Faux Dilemme (Chantage Binaire)",
      shortLabel: "Faux Dilemme",
      category: "RHETORIQUE_MANIPULATION",
      baseArchetype: "ASTEROID",
      minLevel: 50,
      definition: "Réduction artificielle d'une situation complexe à deux extrêmes pour interdire toute nuance.",
      colorHex: "#B45309",
      accentHex: "#FBBF24",
      symbolEmoji: "➗",
      counterPowerUps: ["ANTI_ASTEROID", "FREE_WILL_AEGIS", "EMP_BLAST"]
    },
    {
      id: "HOMME_DE_PAILLE",
      displayName: "Homme de Paille (Caricature)",
      shortLabel: "Homme de Paille",
      category: "RHETORIQUE_MANIPULATION",
      baseArchetype: "ASTEROID",
      minLevel: 55,
      definition: "Déformation grossière de la pensée d'autrui afin de la réfuter plus facilement en apparence.",
      colorHex: "#EA580C",
      accentHex: "#FDBA74",
      symbolEmoji: "🌾",
      counterPowerUps: ["ANTI_ASTEROID", "METACOGNITION_BEACON", "EMP_BLAST"]
    },
    {
      id: "APPEL_A_LA_PEUR",
      displayName: "Argumentum ad Metum (Appel à la Peur)",
      shortLabel: "Appel à la Peur",
      category: "RHETORIQUE_MANIPULATION",
      baseArchetype: "PULSAR_MINE",
      minLevel: 60,
      definition: "Sidération de l'esprit critique par l'agitation de menaces imminentes pour obtenir l'obéissance.",
      colorHex: "#C2410C",
      accentHex: "#FCA5A5",
      symbolEmoji: "🚨",
      counterPowerUps: ["ANTI_MINE", "SHIELD", "EMP_BLAST"]
    },
    {
      id: "ARGUMENT_AUTORITE",
      displayName: "Argument d'Autorité Abusif",
      shortLabel: "Fausse Autorité",
      category: "RHETORIQUE_MANIPULATION",
      baseArchetype: "LASER_DRONE",
      minLevel: 65,
      definition: "Utilisation du prestige ou d'un titre pour imposer une opinion sans démonstration ni examen critique.",
      colorHex: "#CA8A04",
      accentHex: "#FEF08A",
      symbolEmoji: "👑",
      counterPowerUps: ["ANTI_DRONE", "FREE_WILL_AEGIS", "EMP_BLAST"]
    },
    {
      id: "PENTE_SAVONNEUSE",
      displayName: "Pente Savonneuse (Catastrophisme)",
      shortLabel: "Catastrophisme",
      category: "RHETORIQUE_MANIPULATION",
      baseArchetype: "ASTEROID",
      minLevel: 70,
      definition: "Enchaînement spéculatif exagéré affirmant qu'un premier pas mènera fatalement au chaos.",
      colorHex: "#9A3412",
      accentHex: "#FB923C",
      symbolEmoji: "📉",
      counterPowerUps: ["ANTI_ASTEROID", "METACOGNITION_BEACON", "EMP_BLAST"]
    },
    {
      id: "INVERSION_CULPABILITE",
      displayName: "Inversion Accusatoire (DARVO)",
      shortLabel: "Inversion (DARVO)",
      category: "RHETORIQUE_MANIPULATION",
      baseArchetype: "PULSAR_MINE",
      minLevel: 75,
      definition: "Stratagème manipulateur où l'auteur d'un tort se pose en victime pour culpabiliser celui qui se défend.",
      colorHex: "#E11D48",
      accentHex: "#FDA4AF",
      symbolEmoji: "🔄",
      counterPowerUps: ["ANTI_MINE", "HUMILITY_ANCHOR", "EMP_BLAST"]
    },
    {
      id: " NOYADE_INFORMATIONNELLE",
      displayName: "Mille-Feuille Argumentatif (Submersion)",
      shortLabel: "Submersion",
      category: "RHETORIQUE_MANIPULATION",
      baseArchetype: "ASTEROID",
      minLevel: 80,
      definition: "Accumulation rapide d'affirmations confuses pour épuiser la capacité d'analyse de l'interlocuteur.",
      colorHex: "#D97706",
      accentHex: "#FDE68A",
      symbolEmoji: "🌪️",
      counterPowerUps: ["ANTI_ASTEROID", "MYELIN_SHEATH", "EMP_BLAST"]
    },
    // III. PSYCHOLOGIE & EMPRISE (Niv. 85 à 110)
    {
      id: "GASLIGHTING_DETOURNEMENT",
      displayName: "Gaslighting (Déni de Réalité)",
      shortLabel: "Gaslighting",
      category: "PSYCHOLOGIE_EMPRISE",
      baseArchetype: "PULSAR_MINE",
      minLevel: 85,
      definition: "Manipulation visant à faire douter une personne de sa propre mémoire, de sa perception ou de sa raison.",
      colorHex: "#DB2777",
      accentHex: "#F9A8D4",
      symbolEmoji: "🕯️",
      counterPowerUps: ["ANTI_MINE", "METACOGNITION_BEACON", "EMP_BLAST"]
    },
    {
      id: "DOUBLE_CONTRAINTE",
      displayName: "Double Contrainte (Injonction Paradoxale)",
      shortLabel: "Double Lien",
      category: "PSYCHOLOGIE_EMPRISE",
      baseArchetype: "LASER_DRONE",
      minLevel: 90,
      definition: "Deux ordres contradictoires émis simultanément de sorte qu'obéir à l'un revient à enfreindre l'autre.",
      colorHex: "#BE185D",
      accentHex: "#F472B6",
      symbolEmoji: "🔀",
      counterPowerUps: ["ANTI_DRONE", "FREE_WILL_AEGIS", "EMP_BLAST"]
    },
    {
      id: "DISSONANCE_COGNITIVE",
      displayName: "Tension de Dissonance Cognitive",
      shortLabel: "Dissonance",
      category: "PSYCHOLOGIE_EMPRISE",
      baseArchetype: "PULSAR_MINE",
      minLevel: 95,
      definition: "Trouble intérieur aigu provoqué par la contradiction entre ses valeurs profondes et un acte imposé.",
      colorHex: "#9D174D",
      accentHex: "#FB7185",
      symbolEmoji: "⚡",
      counterPowerUps: ["ANTI_MINE", "HUMILITY_ANCHOR", "EMP_BLAST"]
    },
    {
      id: "CHANTAGE_AFFECTIF",
      displayName: "Chantage Affectif (Instrumentalisation)",
      shortLabel: "Chantage Affectif",
      category: "PSYCHOLOGIE_EMPRISE",
      baseArchetype: "LASER_DRONE",
      minLevel: 100,
      definition: "Menace de retrait d'affection ou d'estime utilisée comme levier pour soumettre la volonté d'autrui.",
      colorHex: "#EC4899",
      accentHex: "#FBCFE8",
      symbolEmoji: "💔",
      counterPowerUps: ["ANTI_DRONE", "HUMILITY_ANCHOR", "EMP_BLAST"]
    },
    {
      id: "BIAIS_CONFIRMATION",
      displayName: "Tunnel de Confirmation (Aveuglement)",
      shortLabel: "Biais Cognitif",
      category: "PSYCHOLOGIE_EMPRISE",
      baseArchetype: "ASTEROID",
      minLevel: 105,
      definition: "Tendance à ne retenir que ce qui conforte un préjugé en rejetant les faits contradictoires.",
      colorHex: "#831843",
      accentHex: "#F472B6",
      symbolEmoji: "🕳️",
      counterPowerUps: ["ANTI_ASTEROID", "METACOGNITION_BEACON", "EMP_BLAST"]
    },
    {
      id: "IMPUISSANCE_APPRISE",
      displayName: "Impuissance Apprise (Résignation)",
      shortLabel: "Résignation",
      category: "PSYCHOLOGIE_EMPRISE",
      baseArchetype: "ASTEROID",
      minLevel: 110,
      definition: "Conditionnement par lequel l'esprit finit par croire qu'aucune action ne peut améliorer son sort.",
      colorHex: "#701A75",
      accentHex: "#E879F9",
      symbolEmoji: "🥀",
      counterPowerUps: ["ANTI_ASTEROID", "MYELIN_SHEATH", "EMP_BLAST"]
    },
    // IV. ATTEINTES AUX LIBERTÉS & AUTORITARISME (Niv. 115 à 135)
    {
      id: "CENSURE_PREALABLE",
      displayName: "Censure & Bâillonnement de la Pensée",
      shortLabel: "Censure",
      category: "ATTEINTES_LIBERTES_AUTORITARISME",
      baseArchetype: "LASER_DRONE",
      minLevel: 115,
      definition: "Entrave arbitraire à la libre communication des pensées et des opinions garantie par l'article 11 DDHC.",
      colorHex: "#DC2626",
      accentHex: "#FCA5A5",
      symbolEmoji: "🔇",
      counterPowerUps: ["ANTI_DRONE", "CONTEMPLATIVE_PHASE_SHIFT", "EMP_BLAST"]
    },
    {
      id: "SURVEILLANCE_PANOPTIQUE",
      displayName: "Œil Panoptique (Intrusion Vie Privée)",
      shortLabel: "Panoptique",
      category: "ATTEINTES_LIBERTES_AUTORITARISME",
      baseArchetype: "LASER_DRONE",
      minLevel: 120,
      definition: "Dispositif d'observation permanente visant à susciter l'autocensure et la perte d'intimité psychique.",
      colorHex: "#B91C1C",
      accentHex: "#F87171",
      symbolEmoji: "👁️",
      counterPowerUps: ["ANTI_DRONE", "CONTEMPLATIVE_PHASE_SHIFT", "EMP_BLAST"]
    },
    {
      id: "ARBITRAIRE_NORMATIF",
      displayName: "Arbitraire & Diktat Sans Loi",
      shortLabel: "Arbitraire",
      category: "ATTEINTES_LIBERTES_AUTORITARISME",
      baseArchetype: "PULSAR_MINE",
      minLevel: 125,
      definition: "Commandement dépourvu de fondement légal ou légitime, contraire à l'État de droit (Art. 4 & 5 DDHC).",
      colorHex: "#991B1B",
      accentHex: "#EF4444",
      symbolEmoji: "🔨",
      counterPowerUps: ["ANTI_MINE", "FREE_WILL_AEGIS", "EMP_BLAST"]
    },
    {
      id: "NOVLANGUE_IDEOLOGIQUE",
      displayName: "Novlangue & Appauvrissement du Sens",
      shortLabel: "Novlangue",
      category: "ATTEINTES_LIBERTES_AUTORITARISME",
      baseArchetype: "ASTEROID",
      minLevel: 130,
      definition: "Mutilation du langage destinée à rendre impossible la formulation même d'une pensée libre et critique.",
      colorHex: "#7F1D1D",
      accentHex: "#FCA5A5",
      symbolEmoji: "🧱",
      counterPowerUps: ["ANTI_ASTEROID", "PLENITUDE_ARK", "EMP_BLAST"]
    },
    {
      id: "ASSUJETTISSEMENT_TOTAL",
      displayName: "Assujettissement & Négation de Dignité",
      shortLabel: "Assujettissement",
      category: "ATTEINTES_LIBERTES_AUTORITARISME",
      baseArchetype: "PULSAR_MINE",
      minLevel: 135,
      definition: "Tentative ultime de réduire la personne humaine à un simple instrument privé de conscience souveraine.",
      colorHex: "#450A0A",
      accentHex: "#F43F5E",
      symbolEmoji: "🌑",
      counterPowerUps: ["ANTI_MINE", "PLENITUDE_ARK", "EMP_BLAST"]
    }
  ];

  const PowerUpTypes = {
    SHIELD: {
      id: "SHIELD",
      displayName: "Bouclier d'Éther",
      description: "+1 Cœur & déploie un dôme hexagonal réflecteur pendant 4s",
      minLevel: 1,
      colorHex: "#10B981",
      iconLabel: "🛡️"
    },
    SPEED_BOOST: {
      id: "SPEED_BOOST",
      displayName: "Hyper-Impulsion",
      description: "Propulsion plasma ×1.55 & souffle arrière repoussant les obstacles (10s)",
      minLevel: 1,
      colorHex: "#00E5FF",
      iconLabel: "⚡"
    },
    MAGNET: {
      id: "MAGNET",
      displayName: "Attracteur d'Esprit",
      description: "Vortex magnétique attirant reliques, pensées pures et bonus proches (12s)",
      minLevel: 1,
      colorHex: "#F59E0B",
      iconLabel: "🧲"
    },
    ANTI_ASTEROID: {
      id: "ANTI_ASTEROID",
      displayName: "Calme Mental (Anti-Rumination)",
      description: "3 lames cristallines orbitales qui pulvérisent les Pensées Parasites (12s)",
      minLevel: 1,
      colorHex: "#38BDF8",
      iconLabel: "☄️"
    },
    ANTI_DRONE: {
      id: "ANTI_DRONE",
      displayName: "Souffle de Paix (Anti-Angoisse)",
      description: "Réticule d'interception qui ralentit et neutralise les Foyers d'Angoisse (12s)",
      minLevel: 1,
      colorHex: "#F43F5E",
      iconLabel: "🎯"
    },
    ANTI_MINE: {
      id: "ANTI_MINE",
      displayName: "Ancrage Serein (Anti-Panique)",
      description: "4 runes orbitales qui inhibent et désamorcent les Crises de Panique (12s)",
      minLevel: 1,
      colorHex: "#A855F7",
      iconLabel: "🔮"
    },
    EMP_BLAST: {
      id: "EMP_BLAST",
      displayName: "Onde de Sérénité (Purification)",
      description: "Onde de choc géante qui dissout les menaces proches et fige le reste pendant 3.5s",
      minLevel: 1,
      colorHex: "#EC4899",
      iconLabel: "💥"
    },
    FREE_WILL_AEGIS: {
      id: "FREE_WILL_AEGIS",
      displayName: "Égide du Libre Arbitre",
      description: "Ailes souveraines qui repoussent et brisent Conformisme et Prismes Dogmatiques (14s)",
      minLevel: 40,
      colorHex: "#F472B6",
      iconLabel: "⚖️"
    },
    METACOGNITION_BEACON: {
      id: "METACOGNITION_BEACON",
      displayName: "Phare de Métacognition",
      description: "Balayage sonar 360° dissipant le Voile et traçant des faisceaux vers les reliques (15s)",
      minLevel: 60,
      colorHex: "#FDE047",
      iconLabel: "👁️"
    },
    HUMILITY_ANCHOR: {
      id: "HUMILITY_ANCHOR",
      displayName: "Ancre d'Humilité",
      description: "Croix gravitationnelle qui dissout les Marécages Mentaux et brise les Miroirs (14s)",
      minLevel: 100,
      colorHex: "#A3E635",
      iconLabel: "⚓"
    },
    MYELIN_SHEATH: {
      id: "MYELIN_SHEATH",
      displayName: "Gaine de Myéline (Conduction Rapide)",
      description: "Double hélice bioélectrique : vitesse ×1.75 et régénération d'Énergie en mouvement (12s)",
      minLevel: 110,
      colorHex: "#22D3EE",
      iconLabel: "🧬"
    },
    CONTEMPLATIVE_PHASE_SHIFT: {
      id: "CONTEMPLATIVE_PHASE_SHIFT",
      displayName: "Déphasage Contemplatif (Transcendance)",
      description: "Intangibilité spectrale : traverse les obstacles en récoltant +15 pts & +5 Énergie (10s)",
      minLevel: 120,
      colorHex: "#C084FC",
      iconLabel: "🌌"
    },
    PLENITUDE_ARK: {
      id: "PLENITUDE_ARK",
      displayName: "Arche de Plénitude (Harmonie Totale)",
      description: "Couronne solaire : attire les pensées, dissout les menaces et harmonise 2× plus vite (12s)",
      minLevel: 130,
      colorHex: "#FBBF24",
      iconLabel: "👑"
    }
  };

  const RescueTargetTypes = {
    LUCIDITY_SPARK: {
      id: "LUCIDITY_SPARK",
      displayName: "Étincelle de Lucidité",
      description: "Pensée claire menacée par le doute (+10 pts sauvée / -20 pts perdue)",
      colorHex: "#38BDF8",
      symbol: "✨"
    },
    KNOWLEDGE_FRAGMENT: {
      id: "KNOWLEDGE_FRAGMENT",
      displayName: "Fragment de Savoir",
      description: "Idée précieuse menacée par l'oubli (+10 pts sauvée / -20 pts perdue)",
      colorHex: "#FBBF24",
      symbol: "🔶"
    },
    FRAGILE_MEMORY: {
      id: "FRAGILE_MEMORY",
      displayName: "Souvenir Fragile",
      description: "Mémoire vivante menacée par les tensions (+10 pts sauvée / -20 pts perdue)",
      colorHex: "#34D399",
      symbol: "🫧"
    }
  };

  const VirtueRemedyTypes = {
    PAIX: {
      id: "PAIX",
      word: "PAIX",
      displayName: "Paix & Patience",
      description: "Apaise Colère/Peur + Onde de Colombe qui repousse et ralentit les obstacles (3.5s d'Aura)",
      colorHex: "#00E5FF",
      emoji: "🕊️",
      minLevel: 1
    },
    JOIE: {
      id: "JOIE",
      word: "JOIE",
      displayName: "Joie & Espérance",
      description: "Dissipe la Tristesse + Éruption Solaire qui attire les pensées pures et donne +15 Énergie",
      colorHex: "#FBBF24",
      emoji: "☀️",
      minLevel: 1
    },
    MAITRISE_DE_SOI: {
      id: "MAITRISE_DE_SOI",
      word: "TEMPÉRANCE",
      displayName: "Maîtrise de soi & Douceur",
      description: "Calme l'Agitation + Champ Hexagonal qui fige sur place les obstacles proches (4.5s)",
      colorHex: "#A855F7",
      emoji: "🌿",
      minLevel: 1
    },
    AMOUR: {
      id: "AMOUR",
      word: "AMOUR",
      displayName: "Amour & Bonté",
      description: "Guérit la Rancœur + Onde Cardiaque qui restaure +1 Cœur et protège les pensées pures (7s)",
      colorHex: "#F43F5E",
      emoji: "💖",
      minLevel: 1
    },
    VERITE_DISCERNEMENT: {
      id: "VERITE_DISCERNEMENT",
      word: "VÉRITÉ",
      displayName: "Vérité & Discernement",
      description: "Faisceau de Vérité qui dissout Prismes/Voiles/Miroirs et active le Phare Sonar (6s)",
      colorHex: "#10B981",
      emoji: "⚖️",
      minLevel: 1
    },
    REGULATION_SOUFFLE: {
      id: "REGULATION_SOUFFLE",
      word: "SOUFFLE",
      displayName: "Régulation & Souffle",
      description: "Apaise la Surtension + Vortex Éolien qui balaye les obstacles et booste la vitesse (4.5s)",
      colorHex: "#38BDF8",
      emoji: "🌬️",
      minLevel: 30
    },
    ELAN_ACTION: {
      id: "ELAN_ACTION",
      word: "ÉLAN",
      displayName: "Élan Vital & Volonté",
      description: "Réveille l'Apathie + Nova Ignée qui vaporise les Marécages Mentaux et propulse la sphère",
      colorHex: "#F97316",
      emoji: "🔥",
      minLevel: 50
    },
    PLASTICITE_RECADRAGE: {
      id: "PLASTICITE_RECADRAGE",
      word: "SOUPLESSE",
      displayName: "Plasticité & Recadrage",
      description: "Libère la Rigidité + Hélice de Recadrage qui transmute un obstacle proche en Pensée Pure !",
      colorHex: "#EC4899",
      emoji: "🔄",
      minLevel: 60
    },
    HOMEOSTASIE_PRESENCE: {
      id: "HOMEOSTASIE_PRESENCE",
      word: "PRÉSENCE",
      displayName: "Homéostasie & Présence",
      description: "Régénère l'Épuisement + Mandala de Lotus qui harmonise les reliques (+30%) et protège (4s)",
      colorHex: "#14B8A6",
      emoji: "🧘",
      minLevel: 80
    },
    INFLUX_BIOELECTRIQUE: {
      id: "INFLUX_BIOELECTRIQUE",
      word: "INFLUX",
      displayName: "Influx Bioélectrique (Arc Synaptique)",
      description: "Éclairs bioélectriques qui purifient en chaîne les neurones proches et activent la Myéline",
      colorHex: "#22D3EE",
      emoji: "⚡",
      minLevel: 100
    },
    RESONANCE_GAMMA: {
      id: "RESONANCE_GAMMA",
      word: "GAMMA",
      displayName: "Résonance Gamma (Synchronisation)",
      description: "Onde cérébrale Gamma qui synchronise les neurones, dissout les obstacles et active la Plénitude",
      colorHex: "#E879F9",
      emoji: "🧠",
      minLevel: 120
    }
  };

  const NeuronCorruptionTypes = {
    COLERE_PEUR: {
      id: "COLERE_PEUR",
      displayName: "Neurone de Colère & Peur",
      symptomLabel: "Tension & Hostilité",
      corruptedColorHex: "#EF4444",
      idealRemedy: "PAIX",
      partialRemedies: ["MAITRISE_DE_SOI", "AMOUR", "REGULATION_SOUFFLE"],
      minLevel: 1
    },
    TRISTESSE: {
      id: "TRISTESSE",
      displayName: "Neurone de Tristesse",
      symptomLabel: "Accablement & Ombre",
      corruptedColorHex: "#3B82F6",
      idealRemedy: "JOIE",
      partialRemedies: ["AMOUR", "PAIX", "ELAN_ACTION"],
      minLevel: 1
    },
    AGITATION: {
      id: "AGITATION",
      displayName: "Neurone d'Agitation",
      symptomLabel: "Dispersion & Chaos",
      corruptedColorHex: "#F59E0B",
      idealRemedy: "MAITRISE_DE_SOI",
      partialRemedies: ["PAIX", "VERITE_DISCERNEMENT", "REGULATION_SOUFFLE"],
      minLevel: 1
    },
    RANCOEUR: {
      id: "RANCOEUR",
      displayName: "Neurone de Rancœur",
      symptomLabel: "Amertume & Froideur",
      corruptedColorHex: "#A855F7",
      idealRemedy: "AMOUR",
      partialRemedies: ["JOIE", "PAIX", "PLASTICITE_RECADRAGE"],
      minLevel: 1
    },
    SURTENSION: {
      id: "SURTENSION",
      displayName: "Neurone en Surtension",
      symptomLabel: "Surcharge & Hypervigilance",
      corruptedColorHex: "#FB7185",
      idealRemedy: "REGULATION_SOUFFLE",
      partialRemedies: ["PAIX", "MAITRISE_DE_SOI", "HOMEOSTASIE_PRESENCE"],
      minLevel: 30
    },
    APATHIE: {
      id: "APATHIE",
      displayName: "Neurone d'Apathie",
      symptomLabel: "Inertie & Découragement",
      corruptedColorHex: "#84CC16",
      idealRemedy: "ELAN_ACTION",
      partialRemedies: ["JOIE", "AMOUR", "HOMEOSTASIE_PRESENCE"],
      minLevel: 50
    },
    RIGIDITE_OBSESSION: {
      id: "RIGIDITE_OBSESSION",
      displayName: "Neurone de Rigidité",
      symptomLabel: "Fixation & Dogmatisme",
      corruptedColorHex: "#EC4899",
      idealRemedy: "PLASTICITE_RECADRAGE",
      partialRemedies: ["VERITE_DISCERNEMENT", "AMOUR", "MAITRISE_DE_SOI"],
      minLevel: 60
    },
    BURNOUT_DISSOCIATION: {
      id: "BURNOUT_DISSOCIATION",
      displayName: "Neurone d'Épuisement",
      symptomLabel: "Burn-out & Dissociation",
      corruptedColorHex: "#64748B",
      idealRemedy: "HOMEOSTASIE_PRESENCE",
      partialRemedies: ["REGULATION_SOUFFLE", "PAIX", "AMOUR"],
      minLevel: 80
    }
  };

  function getRemedyAffinity(corruptionId, remedyId) {
    if (remedyId === "INFLUX_BIOELECTRIQUE" || remedyId === "RESONANCE_GAMMA") return 1.0;
    const c = NeuronCorruptionTypes[corruptionId];
    if (!c) return 0.5;
    if (remedyId === c.idealRemedy) return 1.0;
    if (c.partialRemedies.includes(remedyId)) return 0.5;
    return 0.0;
  }

  // 135 Space Sectors
  const sectorNames = [
    "Nébuleuse de l'Aube",
    "Ceinture d'Orion",
    "Sanctuaire des Pléiades",
    "Vallée du Silence Stellaire",
    "Arche de Lumière",
    "Couronne de Sagesse",
    "Horizon d'Espérance",
    "Jardin d'Andromède",
    "Zénith de Plénitude"
  ];

  const fruitTriplets = [
    ["L'amour", "La joie", "La paix"],
    ["La patience", "La bonté", "La bienveillance"],
    ["La foi", "La douceur", "La maîtrise de soi"],
    ["L'amour", "La patience", "La foi"],
    ["La joie", "La bonté", "La douceur"],
    ["La paix", "La bienveillance", "La maîtrise de soi"],
    ["L'amour", "La bienveillance", "La douceur"],
    ["La joie", "La patience", "La maîtrise de soi"],
    ["La paix", "La bonté", "La foi"]
  ];

  function getSector(levelNumber) {
    const clamped = Math.max(1, Math.min(135, levelNumber));
    const idx = clamped - 1;
    const baseName = sectorNames[idx % sectorNames.length];
    const fallbackSituation = SITUATIONS[Math.floor(idx / 9) % SITUATIONS.length];
    const trap = getTrapForLevel(clamped);
    const mainFruit = trap && trap.fruit ? trap.fruit : fruitTriplets[idx % fruitTriplets.length][0];
    const obstacleCount = Math.min(36, 16 + Math.floor(idx * 20 / 134));
    const obstacleSpeed = 1.15 + (idx / 134) * 1.20;
    return {
      levelNumber: clamped,
      name: `Secteur ${clamped} : ${baseName}`,
      subtitle: trap ? trap.situation : fallbackSituation,
      trapId: trap ? trap.id : clamped,
      trapTitle: trap ? trap.situation : fallbackSituation,
      fruits: [mainFruit],
      obstacleCount: obstacleCount,
      obstacleSpeed: obstacleSpeed
    };
  }

  function getAllSectors() {
    const list = [];
    for (let i = 1; i <= 135; i++) list.push(getSector(i));
    return list;
  }

  // 135 Brain Bonus Fragments (Pensée libre, Droit, Neurobiologie & Limites)
  const BrainBonusFragments = [
    // I. LA PENSÉE LIBRE ET CRITIQUE (1–12)
    { id: 1001, title: "L'Aube de la Raison Critique", category: "Pensée libre & critique", reference: "Sapere Aude — Philosophie des Lumières", content: "Aie le courage de te servir de ton propre entendement. La liberté de l'esprit commence lorsque la conscience examine ses propres certitudes sans crainte, refusant la paresse du préjugé pour accueillir la clarté du discernement." },
    { id: 1002, title: "Le Doute Méthodique comme Boussole", category: "Pensée libre & critique", reference: "Épistémologie & Discernement", content: "Douter n'est pas détruire la vérité, mais balayer les illusions qui l'obscurcissent. Un esprit libre suspend son jugement face à la rumeur afin de ne bâtir ses convictions que sur ce qui résiste à l'épreuve de la raison et de la conscience." },
    { id: 1003, title: "La Souveraineté du For Intérieur", category: "Pensée libre & critique", reference: "Droit naturel & Philosophie de l'Esprit", content: "Nulle contrainte extérieure ne peut forcer l'adhésion intime de la conscience. Le sanctuaire de la pensée demeure inviolable : même au cœur de la tempête, l'être humain conserve le pouvoir souverain de dire oui au vrai et non à l'arbitraire." },
    { id: 1004, title: "L'Émancipation face aux Sophismes", category: "Pensée libre & critique", reference: "Logique & Rhétorique Critique", content: "La parole manipulatrice séduit par l'émotion brusque ou la peur ; la parole juste éclaire par la cohérence. Reconnaître un sophisme, c'est désamorcer un piège mental avant qu'il ne capture notre volonté." },
    { id: 1005, title: "La Pluralité des Perspectives", category: "Pensée libre & critique", reference: "Herméneutique & Dialogue", content: "Écouter une pensée différente de la sienne sans perdre son axe intérieur est la marque d'un esprit mûr. La confrontation pacifique des idées polit l'intelligence comme le diamant polit le diamant." },
    { id: 1006, title: "L'Humilité Épistémique", category: "Pensée libre & critique", reference: "Sagesse & Philosophie des Sciences", content: "Savoir que l'on ne sait pas tout protège du fanatisme. L'esprit véritablement éclairé garde toujours une fenêtre ouverte sur l'apprentissage, la nuance et la rectification bienveillante." },
    { id: 1007, title: "La Liberté d'Opinion et de Conscience", category: "Pensée libre & critique", reference: "Déclaration Universelle des Droits de l'Homme, Art. 18", content: "Toute personne a droit à la liberté de pensée, de conscience et de conviction. Ce droit fondamental implique la faculté de chercher la vérité par soi-même, sans subir d'intimidation morale ou sociale." },
    { id: 1008, title: "La Libre Communication des Pensées", category: "Pensée libre & critique", reference: "Déclaration des Droits de l'Homme et du Citoyen, Art. 11", content: "La libre communication des pensées et des opinions est un des droits les plus précieux de l'être humain. Elle n'a de limite que le respect de la dignité d'autrui et la responsabilité envers la vérité." },
    { id: 1009, title: "L'Indépendance face au Conformisme", category: "Pensée libre & critique", reference: "Psychologie Sociale & Éthique", content: "Le nombre ne fait pas la justesse. Lorsque le troupeau s'élance vers l'erreur par mimétisme, la conscience éveillée choisit la fidélité calme à ses principes plutôt que le confort d'une approbation aveugle." },
    { id: 1010, title: "La Vigilance face aux Biais Cognitifs", category: "Pensée libre & critique", reference: "Sciences Cognitives & Esprit Critique", content: "Notre cerveau cherche spontanément ce qui confirme ses attentes. Cultiver l'esprit critique, c'est oser interroger nos propres angles morts avec honnêteté et sérénité." },
    { id: 1011, title: "L'Éducation qui Libère", category: "Pensée libre & critique", reference: "Pédagogie Humaniste", content: "Instruire un esprit ne consiste pas à remplir un vase de dogmes figés, mais à allumer un foyer capable de penser, de créer et de juger par lui-même tout au long de sa vie." },
    { id: 1012, title: "La Vérité comme Horizon", category: "Pensée libre & critique", reference: "Philosophie Morale", content: "Nul ne possède la vérité comme une propriété privée ; nous en sommes les chercheurs et les gardiens. Cette quête exige à la fois la rigueur de l'intelligence et la droiture du cœur." },

    // II. LE DROIT ET LA PROTECTION CONTRE LES ABUS (13–24)
    { id: 1013, title: "L'Intégrité du Consentement Libre", category: "Droit & protection contre les abus", reference: "Code civil, Art. 1130 — Vices du consentement", content: "Il n'y a point de consentement valable s'il a été donné par erreur, surpris par le dol ou extorqué par la violence. Le droit protège la liberté réelle de la volonté contre toute forme de tromperie ou de contrainte." },
    { id: 1014, title: "La Protection contre le Dol et la Ruse", category: "Droit & protection contre les abus", reference: "Code civil, Art. 1137 — Le Dol", content: "Les manœuvres, mensonges ou dissimulations intentionnelles visant à induire une personne en erreur vicient l'engagement. La loyauté exige la transparence : nul ne doit bâtir son avantage sur l'aveuglement provoqué d'autrui." },
    { id: 1015, title: "Le Refus de la Contrainte et de la Violence", category: "Droit & protection contre les abus", reference: "Code civil, Art. 1140 — La Violence", content: "Lorsqu'une pression inspire la crainte d'exposer sa personne, sa réputation ou ses proches à un mal considérable, l'acte perd sa légitimité. La vraie justice restaure celui dont la main a été forcée." },
    { id: 1016, title: "La Défense face à l'Abus de Faiblesse", category: "Droit & protection contre les abus", reference: "Code pénal, Art. 223-15-2 — Abus de vulnérabilité", content: "La loi sanctionne sévèrement quiconque exploite l'état de vulnérabilité, de fatigue ou de sujétion psychologique d'une personne pour la conduire à un acte qui lui est gravement préjudiciable." },
    { id: 1017, title: "Le Principe de Bonne Foi", category: "Droit & protection contre les abus", reference: "Code civil, Art. 1104 — Ordre public", content: "Les engagements doivent être négociés, formés et exécutés de bonne foi. La droiture contractuelle et relationnelle est le socle invisible qui permet aux humains de coopérer dans la confiance." },
    { id: 1018, title: "L'Interdiction de l'Abus de Droit", category: "Droit & protection contre les abus", reference: "Jurisprudence & Théorie de l'Abus de Droit", content: "Un droit cesse d'être juste lorsqu'il est détourné de sa finalité pour nuire délibérément à autrui. La lettre de la règle ne doit jamais servir d'arme à la malveillance." },
    { id: 1019, title: "La Dignité Inaliénable de la Personne", category: "Droit & protection contre les abus", reference: "Code civil, Art. 16 — Primauté de la personne", content: "La loi assure la primauté de la personne, interdit toute atteinte à la dignité de celle-ci et garantit le respect de l'être humain. La dignité n'a pas de prix : elle ne peut être ni vendue, ni confisquée." },
    { id: 1020, title: "La Proportionnalité et la Juste Mesure", category: "Droit & protection contre les abus", reference: "Principes Généraux du Droit", content: "Toute mesure ou exigence doit demeurer proportionnée à son but légitime. Là où commence la démesure commence l'arbitraire ; l'équilibre est la signature même de la justice." },
    { id: 1021, title: "Le Droit au Recours et à l'Écoute", category: "Droit & protection contre les abus", reference: "Convention Européenne des Droits de l'Homme, Art. 6 & 13", content: "Toute personne a droit à ce que sa cause soit entendue équitablement. Pouvoir nommer un abus devant un tiers impartial brise l'isolement et rétablit l'équilibre rompu." },
    { id: 1022, title: "La Présomption d'Innocence et l'Équité", category: "Droit & protection contre les abus", reference: "Déclaration des Droits de l'Homme, Art. 9", content: "Condamner sans preuves ni contradictoire relève de la rumeur, non de la justice. L'esprit équitable examine les faits avec rigueur avant de porter un jugement sur autrui." },
    { id: 1023, title: "La Nullité des Engagements Asservissants", category: "Droit & protection contre les abus", reference: "Théorie des Libertés Fondamentales", content: "Nul ne peut aliéner définitivement sa liberté par contrat. Un engagement qui détruit l'autonomie morale ou physique de la personne est nul par essence." },
    { id: 1024, title: "La Loi qui Protège le Faible", category: "Droit & protection contre les abus", reference: "Lacordaire — Philosophie du Droit", content: "Entre le fort et le faible, entre le maître et le sujet, c'est parfois la liberté sans règle qui opprime, et la règle juste qui affranchit en posant une limite infranchissable à la prédation." },

    // III. NEUROBIOLOGIE DE LA CONSCIENCE ET DE LA PAIX (25–36)
    { id: 1025, title: "Le Cortex Préfrontal, Chef d'Orchestre", category: "Neurobiologie de la conscience", reference: "Neurosciences Cognitives — Fonctions Exécutives", content: "Siège de l'anticipation, de la nuance et de la maîtrise de soi, le cortex préfrontal nous permet de prendre du recul face à l'impulsion immédiate pour choisir une réponse réfléchie plutôt qu'une réaction automatique." },
    { id: 1026, title: "L'Apaisement de l'Amygdale Cérébrale", category: "Neurobiologie de la conscience", reference: "Neurobiologie des Émotions", content: "Sentinelle d'alerte face au danger, l'amygdale s'emballe sous l'effet de la peur ou de la colère. Nommer calmement son émotion et respirer profondément réactive les voies régulatrices qui ramènent la sérénité." },
    { id: 1027, title: "La Neuroplasticité de l'Espérance", category: "Neurobiologie de la conscience", reference: "Plasticité Synaptique — Hebb & Neurosciences", content: "Le cerveau se remodèle tout au long de la vie selon les pensées et les actes que nous cultivons. Chaque choix de paix, de bonté et de lucidité renforce des sillons neuronaux durables de résilience." },
    { id: 1028, title: "Le Nerf Vague et le Souffle de Paix", category: "Neurobiologie de la conscience", reference: "Système Nerveux Parasympathique", content: "Une expiration lente et consciente stimule le nerf vague, ralentit le rythme cardiaque et libère l'esprit de l'état de survie, rouvrant l'accès à l'intelligence relationnelle et créative." },
    { id: 1029, title: "Les Neurones Miroirs et l'Empathie Juste", category: "Neurobiologie de la conscience", reference: "Neurosciences Sociales — Rizzolatti", content: "Notre cerveau résonne naturellement avec la joie ou la souffrance d'autrui. Cultiver la bienveillance transforme cette résonance spontanée en compassion active, sans se laisser submerger par la détresse." },
    { id: 1030, title: "Le Réseau du Mode par Défaut et le Silence", category: "Neurobiologie de la conscience", reference: "Imagerie Cérébrale & Contemplation", content: "Lorsque le tumulte des sollicitations cesse, le cerveau intègre l'expérience vécue, consolide la mémoire autobiographique et donne sens à notre trajectoire intérieure." },
    { id: 1031, title: "La Dopamine du Sens vs l'Addiction", category: "Neurobiologie de la conscience", reference: "Circuits de la Récompense & Motivation", content: "Les stimulations artificielles épuisent l'attention par des pics éphémères, tandis que l'effort accompli avec sens procure un élan vital stable, constructif et profondément satisfaisant." },
    { id: 1032, title: "La Sérotonine et la Gratitude", category: "Neurobiologie de la conscience", reference: "Neurochimie de l'Équilibre Émotionnel", content: "Reconnaître ce qui est bon et juste dans l'instant présent stabilise l'humeur, apaise l'anxiété de manque et renforce la clarté mentale face aux défis." },
    { id: 1033, title: "L'Ocytocine et le Lien de Confiance", category: "Neurobiologie de la conscience", reference: "Neurobiologie de l'Attachement", content: "La parole loyale, le respect mutuel et la douceur libèrent les médiateurs biologiques de la confiance, dissipant la méfiance défensive qui isole les consciences." },
    { id: 1034, title: "La Mémoire de Travail Libérée", category: "Neurobiologie de la conscience", reference: "Psychologie Cognitive — Charge Mentale", content: "La rumination et le mensonge saturent la mémoire de travail. Vivre dans la vérité et le pardon libère une immense bande passante cognitive pour comprendre, aimer et bâtir." },
    { id: 1035, title: "L'Intéroception : Écouter les Signaux du Corps", category: "Neurobiologie de la conscience", reference: "Insula & Conscience Corporelle — Damasio", content: "Avant même que le raisonnement ne s'achève, le corps perçoit souvent le malaise d'une situation injuste ou manipulatrice. Écouter cette boussole intérieure affine la prudence." },
    { id: 1036, title: "L'Harmonie Hémisphérique", category: "Neurobiologie de la conscience", reference: "Neurosciences Intégratives", content: "La sagesse naît de l'alliance entre l'analyse précise des détails et la vision globale du sens. Unir la rigueur logique à l'intuition éthique rend l'esprit pleinement vivant." },

    // IV. RÉSOLUTION PACIFIQUE ET HYGIÈNE RELATIONNELLE (37–48)
    { id: 1037, title: "Distinguer les Faits des Interprétations", category: "Hygiène relationnelle & paix", reference: "Communication Consciente & Médiation", content: "Observer un fait sans y mêler immédiatement un procès d'intention désamorce la plupart des querelles. La clarté descriptive ouvre la porte au dialogue là où l'accusation la referme." },
    { id: 1038, title: "Poser une Limite avec Douceur et Fermeté", category: "Hygiène relationnelle & paix", reference: "Assertivité & Respect de Soi", content: "Dire « non » à un abus n'est pas un acte d'agression, mais un acte de respect envers soi-même et envers la vérité de la relation. La vraie douceur possède une colonne vertébrale." },
    { id: 1039, title: "Refuser le Triangle Dramatique", category: "Hygiène relationnelle & paix", reference: "Analyse Transactionnelle — Karpman", content: "Sortir des rôles piégés de persécuteur, de sauveur intrusif ou de victime résignée permet de retrouver une relation d'adulte à adulte, fondée sur la responsabilité et l'autonomie." },
    { id: 1040, title: "Déjouer la Culpabilisation Injuste", category: "Hygiène relationnelle & paix", reference: "Psychologie de la Manipulation", content: "La culpabilité saine signale une erreur réelle à réparer ; la culpabilité toxique est un levier utilisé par autrui pour soumettre notre liberté. Discerner l'une de l'autre affranchit le cœur." },
    { id: 1041, title: "La Force du Silence Réfléchi", category: "Hygiène relationnelle & paix", reference: "Maîtrise de Soi & Sagesse Antique", content: "Ne pas répondre instantanément à la provocation brise la chaîne de l'escalade. Ce court espace de silence entre le stimulus et la réponse est le lieu même de notre liberté." },
    { id: 1042, title: "La Réparation plutôt que la Vengeance", category: "Hygiène relationnelle & paix", reference: "Justice Restaurative", content: "La vengeance perpétue la blessure en l'inversant ; la justice restaurative cherche à rétablir le droit, à reconnaître le tort et à libérer l'avenir du poids de la rancœur." },
    { id: 1043, title: "Le Pardon qui Libère la Mémoire", category: "Hygiène relationnelle & paix", reference: "Philosophie & Psychologie du Pardon", content: "Pardonner ne consiste ni à oublier la vérité ni à excuser l'injustice, mais à refuser que l'offense passée continue d'empoisonner notre paix présente." },
    { id: 1044, title: "Reconnaître le Gaslighting (Déni de Réalité)", category: "Hygiène relationnelle & paix", reference: "Clinique de l'Emprise Psychologique", content: "Lorsqu'un discours cherche systématiquement à vous faire douter de votre perception, de votre mémoire ou de votre bon sens, s'appuyer sur les faits objectifs et des témoins fiables restaure l'ancrage." },
    { id: 1045, title: "Sortir de la Double Contrainte", category: "Hygiène relationnelle & paix", reference: "École de Palo Alto — Bateson", content: "Face à deux injonctions contradictoires où chaque choix est critiqué, la liberté consiste à nommer calmement le paradoxe et à refuser les termes d'un jeu truqué." },
    { id: 1046, title: "La Parole qui Édifie", category: "Hygiène relationnelle & paix", reference: "Éthique du Langage", content: "Les mots peuvent blesser comme des lames ou soigner comme un baume. Choisir une parole vraie, mesurée et constructive assainit durablement l'écosystème humain." },
    { id: 1047, title: "La Patience Active dans l'Épreuve", category: "Hygiène relationnelle & paix", reference: "Résilience & Persévérance", content: "La patience n'est pas la passivité résignée : c'est la force tranquille qui continue d'œuvrer pour le bien sans se laisser corrompre par l'amertume ou la précipitation." },
    { id: 1048, title: "L'Alliance de la Vérité et de la Bienveillance", category: "Hygiène relationnelle & paix", reference: "Éthique Relationnelle", content: "La vérité sans bienveillance devient brutalité ; la bienveillance sans vérité devient complaisance. Leur union engendre une parole juste qui éclaire sans humilier." },

    // V. ÉTHIQUE, RESPONSABILITÉ ET CITOYENNETÉ ÉCLAIRÉE (49–60)
    { id: 1049, title: "L'Impératif de Dignité Humaine", category: "Éthique & responsabilité", reference: "Philosophie Morale — Kant", content: "Agis toujours de telle sorte que tu traites l'humanité, aussi bien dans ta personne que dans la personne de tout autre, toujours en même temps comme une fin, et jamais simplement comme un moyen." },
    { id: 1050, title: "La Responsabilité Individuelle face au Groupe", category: "Éthique & responsabilité", reference: "Éthique de la Conscience", content: "L'obéissance passive à un ordre injuste n'efface jamais la responsabilité morale de la conscience. Garder son discernement éveillé au sein du collectif protège l'humanité des dérives aveugles." },
    { id: 1051, title: "L'Équité au-delà du Formalisme", category: "Éthique & responsabilité", reference: "Aristote — Éthique à Nicomaque", content: "L'équité est la sagesse qui corrige la rigidité mécanique de la règle en tenant compte de la réalité singulière des personnes, afin d'accomplir l'esprit véritable de la justice." },
    { id: 1052, title: "Le Respect de la Vie Privée et de l'Intimité", category: "Éthique & responsabilité", reference: "Code civil, Art. 9 — Droit à la vie privée", content: "Chacun a droit au respect de sa vie privée et de son jardin secret. Préserver un espace d'intimité loin des regards intrusifs est indispensable à l'équilibre psychique et à la liberté." },
    { id: 1053, title: "L'Intégrité Intellectuelle", category: "Éthique & responsabilité", reference: "Déontologie & Recherche du Vrai", content: "Reconnaître un fait vrai même lorsqu'il contrarie notre intérêt immédiat est le sommet de la probité intellectuelle. C'est sur cette honnêteté que repose toute confiance durable." },
    { id: 1054, title: "La Vigilance Numérique et l'Attention", category: "Éthique & responsabilité", reference: "Économie de l'Attention & Liberté Cognitive", content: "Notre attention est notre ressource mentale la plus précieuse. Ne pas la livrer sans filtre aux algorithmes de colère ou de distraction préserve notre souveraineté intérieure." },
    { id: 1055, title: "Le Devoir de Secours et de Solidarité", category: "Éthique & responsabilité", reference: "Principe de Fraternité & Assistance", content: "La liberté véritable n'est pas l'indifférence solitaire : elle s'accomplit dans le souci de celui qui vacille et dans le courage de tendre la main à qui subit l'injustice." },
    { id: 1056, title: "La Promesse et la Parole Donnée", category: "Éthique & responsabilité", reference: "Philosophie du Droit — Hannah Arendt", content: "Face à l'incertitude de l'avenir, la capacité de tenir une promesse juste crée des îlots de stabilité et d'alliance où les êtres humains peuvent bâtir ensemble." },
    { id: 1057, title: "La Mesure dans l'Exercice de l'Autorité", category: "Éthique & responsabilité", reference: "Montesquieu — De l'Esprit des Lois", content: "Toute autorité légitime est un service ordonné au bien commun, jamais une domination arbitraire. Le pouvoir juste se reconnaît à ce qu'il élève et autonomise ceux qui lui sont confiés." },
    { id: 1058, title: "La Transmission d'un Héritage de Sens", category: "Éthique & responsabilité", reference: "Éthique du Futur", content: "Chaque génération est dépositaire de la liberté de conscience conquise au fil des siècles. La cultiver en soi et la transmettre intacte est un acte de gratitude envers l'avenir." },
    { id: 1059, title: "L'Alliance du Droit et de la Conscience", category: "Éthique & responsabilité", reference: "Philosophie Juridique", content: "Le droit trace les digues extérieures contre la violence, tandis que la conscience morale irrigue le cœur de justice et de bonté. Tous deux sont nécessaires à la paix." },
    { id: 1060, title: "La Paix Intérieure comme Acte Civique", category: "Éthique & responsabilité", reference: "Sagesse & Vie Commune", content: "Un esprit pacifié, lucide et maître de ses passions ne se laisse ni acheter par la flatterie ni gouverner par la terreur : il devient un pilier vivant de paix pour tous ceux qui l'entourent." },

    // VI. MÉTACOGNITION, RÉSILIENCE ET TRANSCENDANCE (61–72)
    { id: 1061, title: "L'Observateur Intérieur (Métacognition)", category: "Métacognition & résilience", reference: "Psychologie Cognitive — Métacognition", content: "Vous n'êtes pas vos pensées parasites : vous êtes la conscience qui les observe passer. Prendre ce recul dissout instantanément l'identification anxieuse au tumulte mental." },
    { id: 1062, title: "Le Recadrage Cognitif Créateur", category: "Métacognition & résilience", reference: "Thérapie Cognitive & Stoïcisme", content: "Ce ne sont pas les événements seuls qui troublent l'humain, mais le jugement figé qu'il porte sur eux. Transformer le regard porté sur l'obstacle révèle souvent un chemin d'apprentissage inattendu." },
    { id: 1063, title: "L'Antifragilité de l'Esprit", category: "Métacognition & résilience", reference: "Psychologie de la Croissance Post-Épreuve", content: "Là où ce qui est rigide se brise sous le choc, la conscience souple et enracinée dans le sens traverse l'épreuve en gagnant en profondeur, en compassion et en lucidité." },
    { id: 1064, title: "La Cohérence entre Pensée, Parole et Acte", category: "Métacognition & résilience", reference: "Éthique de l'Unité Intérieure", content: "La paix profonde naît lorsque ce que l'on pense en secret, ce que l'on exprime au grand jour et ce que l'on accomplit dans ses actes forment une seule et même mélodie sans dissonance." },
    { id: 1065, title: "La Déprise face à l'Illusion du Contrôle Total", category: "Métacognition & résilience", reference: "Sagesse & Sérénité", content: "Discerner clairement ce qui dépend de notre libre volonté et ce qui n'en dépend pas libère l'esprit d'une angoisse stérile pour concentrer toute notre énergie sur l'action juste." },
    { id: 1066, title: "La Mémoire Vivante contre l'Amnésie Morale", category: "Métacognition & résilience", reference: "Philosophie de l'Histoire & Conscience", content: "Se souvenir des leçons de l'histoire et des mécanismes de l'arbitraire vaccinent la conscience contre le retour des mêmes illusions déguisées sous des habits nouveaux." },
    { id: 1067, title: "L'Attention Pure comme Forme de Générosité", category: "Métacognition & résilience", reference: "Philosophie de l'Attention — Simone Weil", content: "Accorder à un être ou à une question son attention pleine, calme et sans préjugé est l'acte le plus rare et le plus pur de l'intelligence aimante." },
    { id: 1068, title: "Le Courage d'Être Vrai", category: "Métacognition & résilience", reference: "Authenticité & Dignité", content: "Porter un masque pour plaire épuise l'âme. Oser habiter sa vérité avec humilité et bienveillance attire les alliances sincères et dissipe les faux-semblants." },
    { id: 1069, title: "La Beauté qui Éveille l'Esprit", category: "Métacognition & résilience", reference: "Esthétique & Élévation Intérieure", content: "Contempler l'harmonie du cosmos, d'une œuvre ou d'un geste noble élargit l'horizon mental au-delà des mesquineries et rappelle à l'esprit sa vocation à la grandeur." },
    { id: 1070, title: "La Joie Lucide", category: "Métacognition & résilience", reference: "Philosophie de la Joie — Spinoza & Bergson", content: "La joie véritable n'est pas l'insouciance aveugle, mais le signe vivant que notre esprit passe à une plus grande perfection, en accord avec la vérité et la création." },
    { id: 1071, title: "L'Unité de l'Intelligence et du Cœur", category: "Métacognition & résilience", reference: "Anthropologie Intégrale", content: "Une science sans conscience s'égare ; une émotion sans raison s'aveugle. L'être humain accompli marche sur ses deux jambes : la clarté de l'esprit critique et la chaleur de l'amour." },
    { id: 1072, title: "Plénitude de la Conscience Libre", category: "Métacognition & résilience", reference: "Synthèse Noôrbis — Palier des 72 Fragments", content: "Affranchi de la peur, éclairé par le droit, enraciné dans la paix et guidé par les fruits de l'Esprit, le navigateur intérieur rayonne d'une liberté que nulle ombre ne peut éteindre." },
  
  // VII. MANIPULATION POLITIQUE ET CONTRÔLE DES MASSES (73–87)
    { id: 1073, title: "La Servitude Volontaire", category: "Manipulation & esprit critique", reference: "Étienne de La Boétie — Discours de la servitude volontaire", content: "Un peuple ou un individu peut en venir à accepter, voire à désirer sa propre soumission par habitude, par peur ou par petits intérêts partagés. Clé neuro-juridique : toute domination tient surtout au consentement passif qu'on lui accorde ; retirer son adhésion intérieure est le premier acte de liberté." },
    { id: 1074, title: "La Prison Sans Murs", category: "Manipulation & esprit critique", reference: "Aldous Huxley — Le Meilleur des mondes", content: "Une dictature parfaite aurait les apparences de la démocratie, une prison sans murs dont les prisonniers ne songeraient pas à s'évader : un système où, grâce à la consommation et au divertissement, les esclaves auraient l'amour de leur servitude. Clé neuro-juridique : le confort distrait peut endormir la vigilance bien plus sûrement que la force brute." },
    { id: 1075, title: "Le Langage qui Travestit le Vrai", category: "Manipulation & esprit critique", reference: "George Orwell — La Politique et la langue anglaise (1946)", content: "Le langage politique est conçu pour rendre le mensonge vraisemblable et le meurtre respectable, et pour donner l'apparence de la solidité à ce qui n'est que du vent. Clé neuro-juridique : exiger des mots précis, concrets et vérifiables protège la pensée contre les illusions verbales." },
    { id: 1076, title: "La Novlangue et les Euphémismes", category: "Manipulation & esprit critique", reference: "George Orwell — 1984", content: "Réduire le vocabulaire et maquiller les faits sous des formules neutres (comme parler de « dommages collatéraux » ou de « plan de sauvegarde ») anesthésie l'émotion et l'esprit critique. Clé neuro-juridique : renommer les choses par leur vrai nom redonne immédiatement à la conscience sa capacité de juger." },
    { id: 1077, title: "La Psychologie des Foules", category: "Manipulation & esprit critique", reference: "Gustave Le Bon — Psychologie des foules (1895)", content: "Le peuple n'a jamais de véritable désir de liberté, mais seulement le désir de changer de maître. Clé neuro-juridique : la vraie émancipation ne consiste pas à remplacer une tutelle par une autre, mais à devenir responsable et lucide au sein du collectif." },
    { id: 1078, title: "Gouverner par la Peur", category: "Manipulation & esprit critique", reference: "Nicolas Machiavel — Le Prince (1532)", content: "On ne gouverne pas contre la peur, on gouverne par la peur. Clé neuro-juridique : lorsqu'un discours cherche d'abord à vous effrayer pour obtenir votre adhésion, mettez votre jugement sur pause et laissez votre cortex préfrontal reprendre la main sur l'amygdale." },
    { id: 1079, title: "La Fabrication du Consentement", category: "Manipulation & esprit critique", reference: "Walter Lippmann, Noam Chomsky & Edward Herman", content: "Lorsque la force permanente est impossible, l'opinion peut être orientée en sélectionnant les sujets, en cadrant les débats et en marginalisant les voix dissonantes. Clé neuro-juridique : croiser des sources indépendantes restaure un consentement réellement libre et éclairé." },
    { id: 1080, title: "La Fenêtre d'Overton", category: "Manipulation & esprit critique", reference: "Joseph Overton — Sociologie Politique", content: "À force de répétition et de banalisation, une idée d'abord jugée extrême ou inacceptable peut être déplacée peu à peu au centre du débat comme si elle devenait normale. Clé neuro-juridique : évaluer une proposition à l'aune de la dignité humaine et du droit, jamais à sa seule fréquence médiatique." },
    { id: 1081, title: "La Stratégie du Choc", category: "Manipulation & esprit critique", reference: "Naomi Klein — La Stratégie du choc (2007)", content: "Une crise majeure plonge l'esprit collectif dans la sidération et la panique, moment parfois exploité pour imposer rapidement des mesures qui auraient été rejetées en temps calme. Clé neuro-juridique : plus la situation semble choquante, plus le recul et la délibération sereine sont indispensables." },
    { id: 1082, title: "L'Architecture du Choix et le Nudge", category: "Manipulation & esprit critique", reference: "Richard Thaler & Cass Sunstein — Économie Comportementale", content: "On peut orienter nos décisions sans jamais nous contraindre ni rien nous interdire, simplement en réglant les options par défaut et la présentation des choix. Clé neuro-juridique : vérifier ce qui est pré-coché ou présenté comme « par défaut » redonne la maîtrise de sa volonté." },
    { id: 1083, title: "Du Pain et des Jeux", category: "Manipulation & esprit critique", reference: "Juvénal — Panem et circenses (Ier siècle)", content: "Détourner l'attention par des besoins satisfaits à minima et un flot continu de spectacles absorbe le temps et l'énergie qui serviraient à penser par soi-même. Clé neuro-juridique : préserver chaque jour des plages de silence et de lecture protège la souveraineté de l'esprit." },
    { id: 1084, title: "Le Panoptique et l'Autocensure", category: "Manipulation & esprit critique", reference: "Jeremy Bentham & Michel Foucault — Surveiller et punir (1975)", content: "Dans un dispositif où l'on ne sait jamais à quel instant l'on est observé, l'individu finit par intérioriser la surveillance et devenir son propre gardien. Clé neuro-juridique : protéger son jardin secret et sa vie privée préserve l'authenticité de la pensée libre." },
    { id: 1085, title: "L'Hégémonie Culturelle", category: "Manipulation & esprit critique", reference: "Antonio Gramsci — Philosophie Politique", content: "Un pouvoir durable ne s'appuie pas seulement sur la contrainte, mais impose sa propre vision du monde, ses valeurs et ses normes comme un « bon sens » naturel et indiscutable. Clé neuro-juridique : interroger ce qui « va de soi » ouvre l'espace de la lucidité." },
    { id: 1086, title: "La Spirale du Silence", category: "Manipulation & esprit critique", reference: "Elisabeth Noelle-Neumann — Sciences Politiques (1974)", content: "Par crainte de l'isolement social, chacun observe l'opinion perçue comme majoritaire et tend à se taire s'il se croit minoritaire, renforçant encore l'illusion d'un consensus écrasant. Clé neuro-juridique : exprimer une nuance avec calme et respect brise le conformisme sans violence." },
    { id: 1087, title: "Le Contrôle par la Dette", category: "Manipulation & esprit critique", reference: "Gilles Deleuze (1990) & David Graeber (2011)", content: "L'homme n'est plus seulement l'homme enfermé, mais l'homme endetté : la dépendance financière continue et la précarité peuvent neutraliser la capacité de dire non. Clé neuro-juridique : la sobriété choisie et l'indépendance matérielle sont de puissants remparts pour la liberté de conscience." },

    // VIII. CHAOS INFORMATIONNEL ET BIAIS COGNITIFS (88–99)
    { id: 1088, title: "L'Ingénierie du Chaos et l'Infobésité", category: "Biais cognitifs & lucidité", reference: "Giuliano da Empoli — Les Ingénieurs du chaos (2019)", content: "Plutôt que de cacher l'information, le contrôle moderne noie parfois les esprits sous un déluge de scandales et de récits contradictoires jusqu'à provoquer l'apathie ou le cynisme. Clé neuro-juridique : filtrer ses sources et choisir la profondeur plutôt que le flux continu protège la clarté mentale." },
    { id: 1089, title: "Le Mécanisme du Bouc Émissaire", category: "Biais cognitifs & lucidité", reference: "René Girard — La Violence et le Sacré (1972)", content: "En période de crise, un groupe sous tension canalise souvent sa colère vers un coupable désigné pour se ressouder artificiellement tout en évitant d'examiner les vraies causes. Clé neuro-juridique : refuser la désignation simpliste d'un ennemi unique est un acte de justice et de maturité." },
    { id: 1090, title: "L'Effet de Vérité Illusoire", category: "Biais cognitifs & lucidité", reference: "Psychologie Cognitive — Biais de répétition", content: "Notre cerveau confond spontanément la familiarité d'une affirmation avec sa véracité : plus un slogan est martelé en boucle, plus il finit par paraître évident, même lorsqu'il est faux. Clé neuro-juridique : une idée répétée mille fois n'est pas une preuve ; seuls les faits vérifiés font foi." },
    { id: 1091, title: "Les Bulles du Biais de Confirmation", category: "Biais cognitifs & lucidité", reference: "Sciences Cognitives & Algorithmes", content: "Nous cherchons et retenons spontanément ce qui conforte nos croyances préexistantes, tendance amplifiée par les algorithmes qui nous enferment dans des bulles flatteuses. Clé neuro-juridique : chercher volontairement le meilleur argument adverse muscle durablement l'esprit critique." },
    { id: 1092, title: "Le Biais d'Ancrage", category: "Biais cognitifs & lucidité", reference: "Psychologie Cognitive — Cadrage initial", content: "Nous accordons un poids disproportionné à la toute première information reçue sur un événement : celui qui impose le premier récit oblige tous les autres à se situer dans son cadre. Clé neuro-juridique : réévaluer les faits à zéro lorsque de nouvelles preuves arrivent libère de la première impression." },
    { id: 1093, title: "L'Illusion de Consensus (Effet Mouton)", category: "Biais cognitifs & lucidité", reference: "Psychologie Sociale — Conformité & Astroturfing", content: "Par peur de l'exclusion, nous tendons à suivre ce qui semble majoritaire, même lorsque ce consensus est mis en scène par des sondages orientés ou des foules artificielles. Clé neuro-juridique : la valeur d'une vérité se mesure à sa justesse, jamais au volume des applaudissements." },
    { id: 1094, title: "L'Heuristique de Disponibilité", category: "Biais cognitifs & lucidité", reference: "Sciences Cognitives — Perception du risque", content: "Nous jugeons la gravité d'un danger selon la facilité avec laquelle des images choquantes ou récentes nous reviennent en mémoire, plutôt que selon les données réelles. Clé neuro-juridique : comparer l'émotion d'un fait divers aux ordres de grandeur objectifs ramène la juste mesure." },
    { id: 1095, title: "Le Biais d'Autorité", category: "Biais cognitifs & lucidité", reference: "Stanley Milgram — Psychologie Sociale", content: "Un uniforme, un titre officiel ou le statut d'expert nous incite parfois à suspendre notre esprit critique et à confondre prestige apparent et vérité démontrée. Clé neuro-juridique : respecter la compétence véritable, c'est examiner les arguments et les méthodes, pas seulement l'étiquette." },
    { id: 1096, title: "L'Effet de Cadrage (Framing)", category: "Biais cognitifs & lucidité", reference: "Économie Comportementale — Présentation des choix", content: "Deux manières de présenter exactement les mêmes faits — angle positif ou angle menaçant — peuvent inverser totalement notre décision. Clé neuro-juridique : reformuler une proposition sous deux angles opposés avant de décider neutralise l'influence de l'emballage." },
    { id: 1097, title: "Le Renforcement Intermittent", category: "Biais cognitifs & lucidité", reference: "B.F. Skinner — Conditionnement opérant", content: "L'alternance imprévisible entre gratification chaleureuse et rejet froid crée une dépendance psychologique bien plus tenace qu'une récompense stable. Clé neuro-juridique : une relation saine repose sur la constance et la fiabilité, jamais sur l'incertitude entretenue." },
    { id: 1098, title: "Le Piège de la Dissonance Cognitive", category: "Biais cognitifs & lucidité", reference: "Leon Festinger — Psychologie Sociale", content: "Lorsque nos actes contredisent nos valeurs profondes, une tension intérieure apparaît ; pour l'apaiser sans agir, l'esprit peut finir par justifier sa propre soumission. Clé neuro-juridique : écouter cet inconfort comme un signal précieux aide à réaligner ses actes sur ses convictions." },
    { id: 1099, title: "Sortir de l'Impuissance Apprise", category: "Biais cognitifs & lucidité", reference: "Psychologie Cognitive — Résilience active", content: "Après des échecs répétés ou des contraintes prolongées, un individu peut cesser d'essayer d'échapper à une situation douloureuse alors même qu'une issue existe. Clé neuro-juridique : poser une première action concrète, même modeste, réactive le sentiment d'autonomie et d'espérance." },

    // IX. MANIPULATION ÉMOTIONNELLE ET COURT-CIRCUIT DE LA RAISON (100–105)
    { id: 1100, title: "La Gestion par l'Angoisse", category: "Émotions & discernement", reference: "Neurosciences & Manipulation Émotionnelle", content: "Sous le coup d'une peur intense, le cerveau privilégie la survie immédiate au détriment de l'analyse et devient prêt à renoncer à ses libertés contre une promesse d'ordre. Clé neuro-juridique : respirer et différer son choix quand on agite le spectre du chaos protège la raison." },
    { id: 1101, title: "La Culpabilisation Détournée", category: "Émotions & discernement", reference: "Psychologie Sociale — Injonction morale", content: "La culpabilité est un levier puissant utilisé pour détourner le regard des responsabilités structurelles et les faire peser sur l'individu afin qu'il n'ose plus défendre ses droits. Clé neuro-juridique : assumer sa juste part de responsabilité, sans jamais porter les fautes qui ne sont pas les siennes." },
    { id: 1102, title: "L'Indignation Morale et le « Nous contre Eux »", category: "Émotions & discernement", reference: "Psychologie des Groupes — Polarisation", content: "L'indignation permanente procure un sentiment immédiat de supériorité morale qui soude un camp tout en déshumanisant l'autre, épuisant l'attention loin des enjeux réels. Clé neuro-juridique : préférer la lucidité calme et la nuance à la colère réflexe préserve l'humanité du débat." },
    { id: 1103, title: "L'Infantilisation et le Paternalisme", category: "Émotions & discernement", reference: "Psychologie Politique — Appel à la pitié", content: "S'adresser aux personnes comme à des enfants vulnérables avec des formules rassurantes du type « faites-nous confiance, c'est pour votre bien » active une dépendance aveugle qui contourne le débat de fond. Clé neuro-juridique : rester un adulte lucide qui demande des raisons claires avant d'adhérer." },
    { id: 1104, title: "La Nostalgie Mythifiée", category: "Émotions & discernement", reference: "Sociologie — L'appel à l'âge d'or", content: "Face à un présent anxiogène, idéaliser un passé pur et harmonieux qui n'a jamais existé tel quel rend la conscience malléable devant ceux qui promettent de le restaurer par la force. Clé neuro-juridique : honorer la mémoire avec vérité, tout en bâtissant l'avenir avec lucidité et espérance." },
    { id: 1105, title: "L'Urgence Artificielle", category: "Émotions & discernement", reference: "Psychologie de la Décision — Pression temporelle", content: "Fabriquer un compte à rebours permanent ou présenter chaque choix comme la dernière chance avant la catastrophe empêche de prendre du recul et force la précipitation. Clé neuro-juridique : refuser de signer, promettre ou trancher sous une urgence fabriquée protège le consentement libre." },

    // X. RECONNAÎTRE LE DÉTOURNEMENT COGNITIF / GASLIGHTING (106–115)
    { id: 1106, title: "Les Menteurs Convaincus", category: "Reconnaître le détournement cognitif", reference: "Constantin Stanislavski", content: "Les menteurs les plus dangereux sont ceux qui pensent dire la vérité. Clé neuro-juridique : la force de conviction d'un interlocuteur ne prouve jamais l'exactitude de ses propos ; seuls les faits observables et cohérents méritent confiance." },
    { id: 1107, title: "Déformer la Perception pour Changer la Mémoire", category: "Reconnaître le détournement cognitif", reference: "Hannah Gadsby", content: "Le détournement cognitif (gaslighting), c'est lorsqu'on déforme votre perception pour changer votre mémoire. Clé neuro-juridique : noter par écrit les faits précis, les dates et les paroles échangées ancre la réalité hors d'atteinte de toute réécriture." },
    { id: 1108, title: "Ne Pas Donner Pouvoir au Doute", category: "Reconnaître le détournement cognitif", reference: "Honoré de Balzac", content: "Lorsque vous doutez de votre pouvoir, vous donnez du pouvoir à votre doute. Clé neuro-juridique : distinguer le doute méthodique qui éclaire du doute toxique instillé par autrui pour affaiblir votre jugement." },
    { id: 1109, title: "Préserver ce qu'il y a de Meilleur en Soi", category: "Reconnaître le détournement cognitif", reference: "Dr. Ramani Durvasula", content: "Être manipulé, c'est comme si quelqu'un vous volait ce qu'il y a de meilleur en vous. Clé neuro-juridique : identifier rapidement l'emprise permet de protéger sa bienveillance et sa confiance sans devenir cynique." },
    { id: 1110, title: "Démasquer l'Inversion de la Faute", category: "Reconnaître le détournement cognitif", reference: "Lina Emmanuel", content: "Les manipulateurs s'épanouissent en rejetant la faute sur les autres tout en vous convainquant que tout est de votre faute. Clé neuro-juridique : face à un renversement systématique des responsabilités, revenir calmement au fait initial sans entrer dans la justification sans fin." },
    { id: 1111, title: "Protéger la Réalité Confirmée par l'Instinct", category: "Reconnaître le détournement cognitif", reference: "Shahida Arabi", content: "La manipulation vous fait douter de la réalité que vous aviez l'habitude de faire confirmer par votre instinct. Clé neuro-juridique : lorsqu'une relation vous rend chroniquement confus et anxieux, ce malaise est un signal d'alerte à prendre au sérieux." },
    { id: 1112, title: "Faire Douter de la Vérité", category: "Reconnaître le détournement cognitif", reference: "Jeanette Winterson", content: "Le gaslighting n'est pas seulement le fait d'une personne qui vous ment, c'est le fait de vous faire douter de la vérité elle-même. Clé neuro-juridique : préserver des repères extérieurs fiables (proches de confiance, écrits, faits) empêche l'isolement cognitif." },
    { id: 1113, title: "L'Évidence de vos Sens", category: "Reconnaître le détournement cognitif", reference: "Dr. Robin Stern", content: "Ceux qui pratiquent le détournement cognitif veulent que vous croyiez en leur version plutôt qu'en l'évidence de vos sens. Clé neuro-juridique : vos yeux, vos oreilles et votre mémoire calme sont des témoins légitimes qu'aucune pression morale n'a le droit d'invalider." },
    { id: 1114, title: "Garder Confiance en son Propre Jugement", category: "Reconnaître le détournement cognitif", reference: "Susan Forward", content: "Le détournement cognitif vous amène peu à peu à leur faire davantage confiance et à vous faire moins confiance. Clé neuro-juridique : une aide ou une critique loyale renforce votre autonomie ; celle qui vous rend dépendant de son approbation est suspecte." },
    { id: 1115, title: "L'Abus Déguisé en Inquiétude", category: "Reconnaître le détournement cognitif", reference: "Stephanie Sarkis — Psychologie de l'Emprise", content: "Ceux qui pratiquent le gaslighting tentent de réorganiser la réalité pour qu'elle serve leur propre agenda, souvent sous le masque d'une fausse inquiétude. Clé neuro-juridique : juger une attitude à ses fruits concrets — vous apporte-t-elle paix et clarté, ou confusion et contrôle ?" },

    // XI. SURMONTER L'EMPRISE ET POSER DES LIMITES SAINES (116–135)
    { id: 1116, title: "Le Consentement à sa Propre Valeur", category: "Souveraineté & limites saines", reference: "Eleanor Roosevelt", content: "Personne ne peut vous faire sentir inférieur sans votre consentement. Clé neuro-juridique : la dignité humaine est intrinsèque et inaliénable ; elle ne dépend jamais du jugement malveillant d'autrui." },
    { id: 1117, title: "Refuser une Réalité Imposée", category: "Souveraineté & limites saines", reference: "Oprah Winfrey", content: "Vous n'êtes pas obligé d'accepter la réalité que quelqu'un d'autre crée pour vous. Clé neuro-juridique : la liberté de conscience inclut le droit de se retirer d'un récit faussé pour habiter la vérité." },
    { id: 1118, title: "L'Intuition comme Boussole Protectrice", category: "Souveraineté & limites saines", reference: "Gavin de Becker", content: "Votre intuition est votre super-pouvoir — ne laissez personne vous en dissuader. Clé neuro-juridique : l'intuition synthétise silencieusement des dizaines de micro-signaux perçus par le cerveau ; l'écouter puis la vérifier par la raison est une alliance sûre." },
    { id: 1119, title: "La Persistance de la Vérité", category: "Souveraineté & limites saines", reference: "Dalaï Lama", content: "La vérité finit toujours par remonter à la surface, quelle que soit la façon dont on la déguise. Clé neuro-juridique : la patience et la droiture finissent par dissoudre les artifices, car le mensonge exige une énergie sans fin pour se maintenir." },
    { id: 1120, title: "Se Réapproprier son Histoire", category: "Souveraineté & limites saines", reference: "Dr. Edith Eger", content: "Réapproprie-toi ton histoire : vous n'êtes pas ce qu'ils disent que vous êtes. Clé neuro-juridique : reprendre la narration de sa vie à la première personne brise l'étiquette injuste et ouvre le chemin de la guérison." },
    { id: 1121, title: "La Force Révélée par la Résilience", category: "Souveraineté & limites saines", reference: "Shannon L. Alder", content: "Lorsque vous avez survécu à la manipulation, vous avez prouvé votre force. Clé neuro-juridique : traverser la confusion et en sortir lucide forge une vigilance calme qui protège durablement l'avenir." },
    { id: 1122, title: "Plus Fort que la Voix qui Fait Taire", category: "Souveraineté & limites saines", reference: "Rupi Kaur", content: "Vous êtes plus fort que la voix qui cherche à vous faire taire. Clé neuro-juridique : retrouver la liberté d'exprimer calmement ce que l'on vit brise le silence qui nourrit tous les abus." },
    { id: 1123, title: "Le Moment où l'on se Choisit", category: "Souveraineté & limites saines", reference: "Mel Robbins", content: "La guérison commence au moment où vous décidez de vous choisir. Clé neuro-juridique : cesser d'attendre la validation de celui qui vous blesse est le basculement décisif vers la paix intérieure." },
    { id: 1124, title: "Nul ne Définit votre Réalité", category: "Souveraineté & limites saines", reference: "Brené Brown", content: "Personne ne devrait avoir le pouvoir de définir votre réalité. Clé neuro-juridique : dans toute relation équilibrée, la parole et le vécu de chacun sont reconnus avec le même respect." },
    { id: 1125, title: "La Voix Intérieure Fiable", category: "Souveraineté & limites saines", reference: "Nicole LePera", content: "La voix la plus forte à laquelle vous devriez faire confiance est la vôtre. Clé neuro-juridique : apaiser le bruit extérieur permet d'entendre de nouveau le discernement paisible de sa propre conscience." },
    { id: 1126, title: "Le Courage de Décevoir pour se Respecter", category: "Souveraineté & limites saines", reference: "Brené Brown — Psychologie des Limites", content: "Oser poser des limites, c'est avoir le courage de s'aimer soi-même, même si l'on risque de décevoir les autres. Clé neuro-juridique : une déception passagère vaut toujours mieux qu'un ressentiment silencieux qui détruit le lien." },
    { id: 1127, title: "Le « Oui » qui ne se Trahit Pas", category: "Souveraineté & limites saines", reference: "Paulo Coelho", content: "Lorsque vous dites « oui » aux autres, assurez-vous que vous ne dites pas « non » à vous-même. Clé neuro-juridique : un engagement n'est authentique et joyeux que lorsqu'il respecte vos valeurs et vos forces réelles." },
    { id: 1128, title: "Définir ses Propres Frontières", category: "Souveraineté & limites saines", reference: "Harvey Mackay", content: "Les personnes fortes définissent leurs limites ; les personnes faibles laissent les autres les définir. Clé neuro-juridique : nommer clairement son cadre évite les malentendus et décourage les intrusions abusives." },
    { id: 1129, title: "Les Limites Protègent votre Paix", category: "Souveraineté & limites saines", reference: "Nedra Glover Tawwab", content: "Les limites protègent les choses importantes, y compris votre paix. Clé neuro-juridique : une frontière saine n'est pas un mur d'hostilité, mais une porte équipée d'une serrure dont vous gardez la clé." },
    { id: 1130, title: "La Noblesse d'un « Non » Convaincu", category: "Souveraineté & limites saines", reference: "Mahatma Gandhi", content: "Un « non » prononcé avec la plus profonde conviction vaut mieux qu'un « oui » simplement pour faire plaisir. Clé neuro-juridique : la sincérité d'un refus respectueux honore davantage l'autre qu'une complaisance contrainte." },
    { id: 1131, title: "Prendre Soin de Soi sans Culpabilité", category: "Souveraineté & limites saines", reference: "Christine Morgan", content: "Fixer des limites est une façon de prendre soin de soi ; cela ne fait pas de vous quelqu'un de méchant ou d'égoïste. Clé neuro-juridique : préserver son énergie mentale permet d'offrir aux autres une présence réellement bienveillante." },
    { id: 1132, title: "La Vigilance des Donneurs", category: "Souveraineté & limites saines", reference: "Irma Kurtz", content: "Les donneurs doivent fixer des limites, car les preneurs le font rarement. Clé neuro-juridique : la générosité éclairée s'accompagne toujours de discernement pour ne pas se laisser épuiser par des relations à sens unique." },
    { id: 1133, title: "Ce que l'on Permet Continue", category: "Souveraineté & limites saines", reference: "Hygiène Relationnelle & Assertivité", content: "Ce que vous permettez est ce qui continuera : les autres apprennent comment vous traiter à travers les limites que vous respectez vous-même. Clé neuro-juridique : intervenir tôt, calmement et fermement évite que l'irrespect ne s'installe comme une norme." },
    { id: 1134, title: "Fixer une Limite sans se Justifier", category: "Souveraineté & limites saines", reference: "Assertivité & Respect de Soi", content: "Vous avez le droit de fixer des limites claires sans vous justifier indéfiniment et sans devoir prouver votre réalité à qui refuse de l'entendre. Clé neuro-juridique : un refus bref, poli et stable ferme la porte aux négociations manipulatrices." },
    { id: 1135, title: "La Juste Distance de l'Amour", category: "Souveraineté & limites saines", reference: "Synthèse Noôrbis — Couronne des 135 Fragments", content: "Les limites sont la distance à laquelle je peux t'aimer et m'aimer en même temps. Clé neuro-juridique : unir la clarté de l'esprit critique, la protection du droit et la douceur des fruits de l'Esprit accomplit la véritable liberté intérieure." }
  ];

  // Registre des fragments déjà collectés et listes actives sans doublons
  const collectedIdsRegistry = new Set();
  let availableBrainFragments = [...BrainBonusFragments];
  let allMeditations = [];
  let availableMeditations = [];
  let isMatrixLoaded = false;

  function rebuildAvailablePools() {
    availableBrainFragments = BrainBonusFragments.filter(b => !collectedIdsRegistry.has(b.id));
    availableMeditations = allMeditations.filter(m => !collectedIdsRegistry.has(m.id));
  }

  function syncCollectedFragments(idsIterable) {
    collectedIdsRegistry.clear();
    if (idsIterable) {
      for (const id of idsIterable) {
        if (typeof id === "number") collectedIdsRegistry.add(id);
      }
    }
    rebuildAvailablePools();
  }

  function markFragmentCollected(id) {
    if (typeof id !== "number") return;
    collectedIdsRegistry.add(id);
    const bIdx = availableBrainFragments.findIndex(b => b.id === id);
    if (bIdx !== -1) availableBrainFragments.splice(bIdx, 1);
    const mIdx = availableMeditations.findIndex(m => m.id === id);
    if (mIdx !== -1) availableMeditations.splice(mIdx, 1);
  }

  function isFragmentCollected(id, extraSet) {
    return collectedIdsRegistry.has(id) || Boolean(extraSet && extraSet.has(id));
  }

  function getBrainBonusForLevel(levelNumber, collectedIdsSet = null, excludeIdsSet = null) {
    const preferredIdx = Math.max(0, levelNumber - 1) % BrainBonusFragments.length;
    const preferred = BrainBonusFragments[preferredIdx];

    if (
      preferred &&
      !isFragmentCollected(preferred.id, collectedIdsSet) &&
      !(excludeIdsSet && excludeIdsSet.has(preferred.id))
    ) {
      return preferred;
    }

    // Cherche dans la liste des fragments Cerveau restants non collectés
    const nextUncollected = availableBrainFragments.find(
      b => !isFragmentCollected(b.id, collectedIdsSet) && !(excludeIdsSet && excludeIdsSet.has(b.id))
    );
    if (nextUncollected) return nextUncollected;

    return preferred;
  }

  function getUncollectedBrainBonusForLevel(levelNumber, collectedIdsSet = null, excludeIdsSet = null) {
    const preferredIdx = Math.max(0, levelNumber - 1) % BrainBonusFragments.length;
    const preferred = BrainBonusFragments[preferredIdx];

    if (
      preferred &&
      !isFragmentCollected(preferred.id, collectedIdsSet) &&
      !(excludeIdsSet && excludeIdsSet.has(preferred.id))
    ) {
      return preferred;
    }

    return (
      availableBrainFragments.find(
        b => !isFragmentCollected(b.id, collectedIdsSet) && !(excludeIdsSet && excludeIdsSet.has(b.id))
      ) || null
    );
  }

  function formatBrainMeditation(frag) {
    if (!frag) return null;
    return {
      id: frag.id,
      fruit: `🧠 Cerveau : ${frag.category}`,
      situation: frag.title,
      reference: frag.reference,
      content: frag.content
    };
  }

  function getBrainBonusMeditationText(levelNumber, collectedIdsSet = null, excludeIdsSet = null) {
    const frag =
      getUncollectedBrainBonusForLevel(levelNumber, collectedIdsSet, excludeIdsSet) ||
      getBrainBonusForLevel(levelNumber, collectedIdsSet, excludeIdsSet);
    return formatBrainMeditation(frag);
  }

  const FRUIT_ID_TO_LABEL = {
    amour: "L'amour",
    joie: "La joie",
    paix: "La paix",
    patience: "La patience",
    bonte: "La bonté",
    bienveillance: "La bienveillance",
    fidelite: "La foi",
    douceur: "La douceur",
    maitrise: "La maîtrise de soi"
  };

  function normalizeFruitKey(str) {
    const n = (str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/^l['’\s]+|^la\s+|^le\s+/i, "")
      .trim();
    if (n.includes("amour")) return "amour";
    if (n.includes("joie")) return "joie";
    if (n.includes("paix")) return "paix";
    if (n.includes("patience")) return "patience";
    if (n.includes("bonte")) return "bonte";
    if (n.includes("bienveillance")) return "bienveillance";
    if (n.includes("fidelite") || n.includes("foi")) return "fidelite";
    if (n.includes("douceur")) return "douceur";
    if (n.includes("maitrise")) return "maitrise";
    return n;
  }

  // Matrice intégrée des 135 Situations-Pièges (Relique -> Flamme Décodage -> Parole Bouclier)
  const DEFAULT_TRAPS_MATRIX = [
    {
      "id": 1,
      "level": 1,
      "fruitId": "paix",
      "fruit": "La paix",
      "fruitName": "La paix",
      "fruitEmoji": "🕊️",
      "situation": "La Rumination en boucle",
      "reference": "Piège #1 • Secteur 1",
      "keyword": "boucle",
      "verse": "Si je repasse cette scène en boucle dans ma tête, je finirai bien par trouver ce que j'aurais dû répondre hier.",
      "content": "Si je repasse cette scène en boucle dans ma tête, je finirai bien par trouver ce que j'aurais dû répondre hier.",
      "explain": "Le cerveau confond ressasser et résoudre. Rejouer le passé entretient le stress sans produire aucune solution nouvelle.",
      "shield": "Cette scène est terminée. Je note ce que j'en apprends, et je reviens à ce que je peux faire aujourd'hui.",
      "prayer": "Cette scène est terminée. Je note ce que j'en apprends, et je reviens à ce que je peux faire aujourd'hui.",
      "keep": ""
    },
    {
      "id": 2,
      "level": 2,
      "fruitId": "maitrise",
      "fruit": "La maîtrise de soi",
      "fruitName": "La maîtrise de soi",
      "fruitEmoji": "⚖️",
      "situation": "Le Catastrophisme",
      "reference": "Piège #2 • Secteur 2",
      "keyword": "effondrer",
      "verse": "Si ce détail tourne mal, tout va s'effondrer derrière et je ne m'en relèverai jamais.",
      "content": "Si ce détail tourne mal, tout va s'effondrer derrière et je ne m'en relèverai jamais.",
      "explain": "Sous l'effet de l'angoisse, l'imagination saute directement au scénario du pire comme s'il était déjà certain.",
      "shield": "Quel est le fait précis en ce moment ? Je traite uniquement le problème réel devant moi, pas dix suppositions.",
      "prayer": "Quel est le fait précis en ce moment ? Je traite uniquement le problème réel devant moi, pas dix suppositions.",
      "keep": ""
    },
    {
      "id": 3,
      "level": 3,
      "fruitId": "patience",
      "fruit": "La patience",
      "fruitName": "La patience",
      "fruitEmoji": "⏳",
      "situation": "L'Urgence artificielle",
      "reference": "Piège #3 • Secteur 3",
      "keyword": "accord",
      "verse": "Il faut que tu me donnes ton accord maintenant, sinon l'offre disparaît et tu vas le regretter.",
      "content": "Il faut que tu me donnes ton accord maintenant, sinon l'offre disparaît et tu vas le regretter.",
      "explain": "Fabriquer un compte à rebours court-circuite la réflexion pour vous faire décider par peur de rater, plutôt que par choix libre.",
      "shield": "Je ne décide jamais sous pression. Si cela ne peut pas attendre demain, ma réponse est non.",
      "prayer": "Je ne décide jamais sous pression. Si cela ne peut pas attendre demain, ma réponse est non.",
      "keep": ""
    },
    {
      "id": 4,
      "level": 4,
      "fruitId": "douceur",
      "fruit": "La douceur",
      "fruitName": "La douceur",
      "fruitEmoji": "🌸",
      "situation": "Le Faux dilemme",
      "reference": "Piège #4 • Secteur 4",
      "keyword": "confiance",
      "verse": "Soit tu acceptes mes conditions tout de suite, soit ça prouve que tu ne me fais pas confiance.",
      "content": "Soit tu acceptes mes conditions tout de suite, soit ça prouve que tu ne me fais pas confiance.",
      "explain": "Enfermer une situation complexe dans deux extrêmes interdit toute nuance et transforme une discussion en chantage.",
      "shield": "Je peux te respecter tout en posant une limite. Il existe une troisième voie, et c'est celle que je choisis.",
      "prayer": "Je peux te respecter tout en posant une limite. Il existe une troisième voie, et c'est celle que je choisis.",
      "keep": ""
    },
    {
      "id": 5,
      "level": 5,
      "fruitId": "amour",
      "fruit": "L'amour",
      "fruitName": "L'amour",
      "fruitEmoji": "💖",
      "situation": "La Culpabilisation déguisée",
      "reference": "Piège #5 • Secteur 5",
      "keyword": "discuter",
      "verse": "Après tout ce que j'ai fait pour toi, tu pourrais au moins dire oui sans discuter.",
      "content": "Après tout ce que j'ai fait pour toi, tu pourrais au moins dire oui sans discuter.",
      "explain": "Un vrai service donné par affection ne crée pas une dette éternelle. Rappeler le passé sert ici à vous retirer le droit de refuser.",
      "shield": "J'apprécie ce que tu as fait pour moi, mais mon aide reste un choix libre, pas une obligation.",
      "prayer": "J'apprécie ce que tu as fait pour moi, mais mon aide reste un choix libre, pas une obligation.",
      "keep": ""
    },
    {
      "id": 6,
      "level": 6,
      "fruitId": "fidelite",
      "fruit": "La foi",
      "fruitName": "La foi",
      "fruitEmoji": "✨",
      "situation": "L'Inversion de la faute",
      "reference": "Piège #6 • Secteur 6",
      "keyword": "susceptible",
      "verse": "C'est toi qui fais toute une histoire pour rien, tu es beaucoup trop susceptible dès qu'on te dit quelque chose.",
      "content": "C'est toi qui fais toute une histoire pour rien, tu es beaucoup trop susceptible dès qu'on te dit quelque chose.",
      "explain": "Plutôt que de répondre sur le fait reproché, l'interlocuteur attaque votre réaction pour vous pousser sur la défensive.",
      "shield": "Mon ressenti n'est pas le sujet. Revenons calmement au fait précis qui vient de se passer.",
      "prayer": "Mon ressenti n'est pas le sujet. Revenons calmement au fait précis qui vient de se passer.",
      "keep": ""
    },
    {
      "id": 7,
      "level": 7,
      "fruitId": "joie",
      "fruit": "La joie",
      "fruitName": "La joie",
      "fruitEmoji": "☀️",
      "situation": "La Comparaison toxique",
      "reference": "Piège #7 • Secteur 7",
      "keyword": "solides",
      "verse": "Regarde autour de toi : les autres avancent plus vite, sont plus solides et ne doutent jamais autant que toi.",
      "content": "Regarde autour de toi : les autres avancent plus vite, sont plus solides et ne doutent jamais autant que toi.",
      "explain": "Ce piège compare votre coulisse intime (vos doutes) à la vitrine publique des autres, ce qui éteint la gratitude et l'élan.",
      "shield": "Je ne connais pas le chemin secret des autres. Je mesure mes progrès à partir d'où j'étais hier.",
      "prayer": "Je ne connais pas le chemin secret des autres. Je mesure mes progrès à partir d'où j'étais hier.",
      "keep": ""
    },
    {
      "id": 8,
      "level": 8,
      "fruitId": "maitrise",
      "fruit": "La maîtrise de soi",
      "fruitName": "La maîtrise de soi",
      "fruitEmoji": "⚖️",
      "situation": "La Pression du groupe",
      "reference": "Piège #8 • Secteur 8",
      "keyword": "complique",
      "verse": "Tout le monde fait comme ça aujourd'hui, ne fais pas celui qui complique tout pour un détail.",
      "content": "Tout le monde fait comme ça aujourd'hui, ne fais pas celui qui complique tout pour un détail.",
      "explain": "La peur de se démarquer pousse à valider ce qui nous dérange intérieurement, alors que le nombre ne fait jamais la justesse.",
      "shield": "Chacun est libre de sa façon de faire ; de mon côté, je préfère rester fidèle à mes repères.",
      "prayer": "Chacun est libre de sa façon de faire ; de mon côté, je préfère rester fidèle à mes repères.",
      "keep": ""
    },
    {
      "id": 9,
      "level": 9,
      "fruitId": "bienveillance",
      "fruit": "La bienveillance",
      "fruitName": "La bienveillance",
      "fruitEmoji": "🤝",
      "situation": "Le Flou volontaire",
      "reference": "Piège #9 • Secteur 9",
      "keyword": "détails",
      "verse": "Ne t'embête pas avec les détails écrits, fais-moi confiance, on arrangera ça plus tard entre nous.",
      "content": "Ne t'embête pas avec les détails écrits, fais-moi confiance, on arrangera ça plus tard entre nous.",
      "explain": "Laisser un engagement dans le brouillard profite toujours à celui qui fixe les règles. La vraie loyauté n'a jamais peur de la clarté.",
      "shield": "Justement parce que je tiens à une relation saine, j'ai besoin que les choses soient claires dès le départ.",
      "prayer": "Justement parce que je tiens à une relation saine, j'ai besoin que les choses soient claires dès le départ.",
      "keep": ""
    },
    {
      "id": 10,
      "level": 10,
      "fruitId": "bonte",
      "fruit": "La bonté",
      "fruitName": "La bonté",
      "fruitEmoji": "🌿",
      "situation": "L'Abus de fatigue",
      "reference": "Piège #10 • Secteur 10",
      "keyword": "tranquille",
      "verse": "Tu es épuisé ce soir, signe simplement pour qu'on n'en parle plus et tu seras tranquille.",
      "content": "Tu es épuisé ce soir, signe simplement pour qu'on n'en parle plus et tu seras tranquille.",
      "explain": "Quand l'énergie mentale est au plus bas, le cerveau accepte n'importe quel compromis juste pour acheter la paix immédiate.",
      "shield": "Je suis trop fatigué pour juger lucidement ce soir. Je relirai ça à tête reposée demain.",
      "prayer": "Je suis trop fatigué pour juger lucidement ce soir. Je relirai ça à tête reposée demain.",
      "keep": ""
    },
    {
      "id": 11,
      "level": 11,
      "fruitId": "patience",
      "fruit": "La patience",
      "fruitName": "La patience",
      "fruitEmoji": "⏳",
      "situation": "La Fausse formalité",
      "reference": "Piège #11 • Secteur 11",
      "keyword": "formalité",
      "verse": "Ne perds pas ton temps à tout relire, c'est une simple formalité standard que tout le monde signe sans regarder.",
      "content": "Ne perds pas ton temps à tout relire, c'est une simple formalité standard que tout le monde signe sans regarder.",
      "explain": "Minimiser un engagement pour vous décourager de lire est la porte ouverte à l'erreur sur l'essentiel. Ce qui engage votre avenir mérite toujours quelques minutes de lecture.",
      "shield": "Même pour une formalité, je prends toujours le temps de lire tranquillement avant de m'engager.",
      "prayer": "Même pour une formalité, je prends toujours le temps de lire tranquillement avant de m'engager.",
      "keep": ""
    },
    {
      "id": 12,
      "level": 12,
      "fruitId": "maitrise",
      "fruit": "La maîtrise de soi",
      "fruitName": "La maîtrise de soi",
      "fruitEmoji": "⚖️",
      "situation": "La Flatterie intéressée",
      "reference": "Piège #12 • Secteur 12",
      "keyword": "brillante",
      "verse": "Tu es vraiment la seule personne assez brillante et fiable ici, donc je sais que tu ne me refuseras pas ce service.",
      "content": "Tu es vraiment la seule personne assez brillante et fiable ici, donc je sais que tu ne me refuseras pas ce service.",
      "explain": "Un compliment excessif placé juste avant une demande sert à endormir votre vigilance pour vous empêcher de dire non sans perdre l'image flatteuse qu'on vous tend.",
      "shield": "Merci pour le compliment. Pour la demande en elle-même, je dois vérifier si cela me convient vraiment.",
      "prayer": "Merci pour le compliment. Pour la demande en elle-même, je dois vérifier si cela me convient vraiment.",
      "keep": ""
    },
    {
      "id": 13,
      "level": 13,
      "fruitId": "fidelite",
      "fruit": "La foi",
      "fruitName": "La foi",
      "fruitEmoji": "✨",
      "situation": "Le Silence trompeur",
      "reference": "Piège #13 • Secteur 13",
      "keyword": "inquiéter",
      "verse": "Je ne t'ai pas parlé de ce problème caché parce que je ne voulais pas t'inquiéter inutilement avant que tu acceptes.",
      "content": "Je ne t'ai pas parlé de ce problème caché parce que je ne voulais pas t'inquiéter inutilement avant que tu acceptes.",
      "explain": "Cacher une information décisive sous prétexte de vous protéger vicie votre libre choix. La vraie loyauté donne tous les éléments, y compris ceux qui dérangent.",
      "shield": "Je préfère connaître toute la réalité, même inconfortable, pour décider en toute connaissance de cause.",
      "prayer": "Je préfère connaître toute la réalité, même inconfortable, pour décider en toute connaissance de cause.",
      "keep": ""
    },
    {
      "id": 14,
      "level": 14,
      "fruitId": "paix",
      "fruit": "La paix",
      "fruitName": "La paix",
      "fruitEmoji": "🕊️",
      "situation": "Le Chantage au silence",
      "reference": "Piège #14 • Secteur 14",
      "keyword": "décision",
      "verse": "Je ne te parle plus tant que tu n'auras pas reconnu que j'ai raison et changé ta décision.",
      "content": "Je ne te parle plus tant que tu n'auras pas reconnu que j'ai raison et changé ta décision.",
      "explain": "Couper brusquement tout contact pour punir un désaccord utilise la peur du rejet afin d'obtenir votre capitulation sans jamais débattre sur le fond.",
      "shield": "Je suis ouvert à une discussion calme quand tu seras prêt, mais je ne cède pas au silence punitif.",
      "prayer": "Je suis ouvert à une discussion calme quand tu seras prêt, mais je ne cède pas au silence punitif.",
      "keep": ""
    },
    {
      "id": 15,
      "level": 15,
      "fruitId": "bonte",
      "fruit": "La bonté",
      "fruitName": "La bonté",
      "fruitEmoji": "🌿",
      "situation": "La Ruse bien emballée (Le Dol)",
      "reference": "Piège #15 • Secteur 15",
      "keyword": "garanti",
      "verse": "Fais-moi confiance, c'est garanti sans aucun risque et tout a déjà été validé, tu n'as plus qu'à dire oui.",
      "content": "Fais-moi confiance, c'est garanti sans aucun risque et tout a déjà été validé, tu n'as plus qu'à dire oui.",
      "explain": "Promettre le « zéro risque » pour précipiter votre accord est une manœuvre classique de tromperie. Toute proposition sérieuse accepte d'être vérifiée par des preuves concrètes.",
      "shield": "Si tout est déjà validé et transparent, montre-moi les preuves écrites avant que je donne mon accord.",
      "prayer": "Si tout est déjà validé et transparent, montre-moi les preuves écrites avant que je donne mon accord.",
      "keep": ""
    },
    {
      "id": 16,
      "level": 16,
      "fruitId": "bienveillance",
      "fruit": "La bienveillance",
      "fruitName": "La bienveillance",
      "fruitEmoji": "🤝",
      "situation": "Le Cadeau piégé",
      "reference": "Piège #16 • Secteur 16",
      "keyword": "compterai",
      "verse": "Accepte ce cadeau, ça me fait plaisir… par contre, la prochaine fois que j'aurai besoin, je compterai sur toi.",
      "content": "Accepte ce cadeau, ça me fait plaisir… par contre, la prochaine fois que j'aurai besoin, je compterai sur toi.",
      "explain": "Un présent accompagné d'une attente tacite n'est pas de la générosité, mais une dette déguisée destinée à acheter votre futur consentement.",
      "shield": "Si c'est un cadeau libre, merci beaucoup ; si c'est un échange de services, disons-le clairement dès maintenant.",
      "prayer": "Si c'est un cadeau libre, merci beaucoup ; si c'est un échange de services, disons-le clairement dès maintenant.",
      "keep": ""
    },
    {
      "id": 17,
      "level": 17,
      "fruitId": "amour",
      "fruit": "L'amour",
      "fruitName": "L'amour",
      "fruitEmoji": "💖",
      "situation": "L'Isolement subtil",
      "reference": "Piège #17 • Secteur 17",
      "keyword": "comprennent",
      "verse": "Tes proches ne te comprennent pas vraiment et te freinent ; moi seul sais ce qui est vraiment bon pour toi.",
      "content": "Tes proches ne te comprennent pas vraiment et te freinent ; moi seul sais ce qui est vraiment bon pour toi.",
      "explain": "Disqualifier doucement votre entourage coupe vos repères extérieurs pour vous rendre dépendant d'une seule voix. Une relation saine ne vous isole jamais.",
      "shield": "J'écoute ton point de vue, mais je garde toujours mes propres repères et mes liens avec mes proches.",
      "prayer": "J'écoute ton point de vue, mais je garde toujours mes propres repères et mes liens avec mes proches.",
      "keep": ""
    },
    {
      "id": 18,
      "level": 18,
      "fruitId": "douceur",
      "fruit": "La douceur",
      "fruitName": "La douceur",
      "fruitEmoji": "🌸",
      "situation": "La Minimisation de vos limites",
      "reference": "Piège #18 • Secteur 18",
      "keyword": "sérieux",
      "verse": "Oh ça va, détends-toi, c'était juste une petite blague, tu prends toujours tout beaucoup trop au sérieux.",
      "content": "Oh ça va, détends-toi, c'était juste une petite blague, tu prends toujours tout beaucoup trop au sérieux.",
      "explain": "Transformer une pique ou un dépassement de limite en « simple blague » sert à vous faire douter de votre ressenti pour éviter de s'excuser.",
      "shield": "Même si c'était dit sur le ton de l'humour, cette remarque dépasse ma limite et je te demande d'arrêter.",
      "prayer": "Même si c'était dit sur le ton de l'humour, cette remarque dépasse ma limite et je te demande d'arrêter.",
      "keep": ""
    },
    {
      "id": 19,
      "level": 19,
      "fruitId": "joie",
      "fruit": "La joie",
      "fruitName": "La joie",
      "fruitEmoji": "☀️",
      "situation": "Le Perfectionnisme paralysant",
      "reference": "Piège #19 • Secteur 19",
      "keyword": "parfait",
      "verse": "Si je ne suis pas certain que ce sera absolument parfait du premier coup, autant ne même pas commencer.",
      "content": "Si je ne suis pas certain que ce sera absolument parfait du premier coup, autant ne même pas commencer.",
      "explain": "Exiger la perfection immédiate est une peur de l'échec déguisée en exigence. Elle bloque l'élan vital alors que la clarté vient toujours en avançant.",
      "shield": "Un premier pas imparfait vaut mille fois mieux qu'une perfection immobile. J'avance et j'ajusterai en route.",
      "prayer": "Un premier pas imparfait vaut mille fois mieux qu'une perfection immobile. J'avance et j'ajusterai en route.",
      "keep": ""
    },
    {
      "id": 20,
      "level": 20,
      "fruitId": "maitrise",
      "fruit": "La maîtrise de soi",
      "fruitName": "La maîtrise de soi",
      "fruitEmoji": "⚖️",
      "situation": "La Contrainte morale",
      "reference": "Piège #20 • Secteur 20",
      "keyword": "conséquences",
      "verse": "Si tu refuses de suivre le mouvement avec nous, tu vas te mettre tout le monde à dos et en payer les conséquences.",
      "content": "Si tu refuses de suivre le mouvement avec nous, tu vas te mettre tout le monde à dos et en payer les conséquences.",
      "explain": "Agiter la peur de la sanction ou de l'exclusion pour extorquer votre accord est une contrainte morale qui supprime la liberté réelle de votre choix.",
      "shield": "Je refuse de céder sous la menace. Je reste libre de mes choix, même si cela ne plaît pas au groupe.",
      "prayer": "Je refuse de céder sous la menace. Je reste libre de mes choix, même si cela ne plaît pas au groupe.",
      "keep": ""
    },
    {
      "id": 21,
      "level": 21,
      "fruitId": "paix",
      "fruit": "La paix",
      "fruitName": "La paix",
      "fruitEmoji": "🕊️",
      "situation": "Le Mimétisme social",
      "reference": "Piège #21 • Secteur 21",
      "keyword": "courant",
      "verse": "Ne pose pas trop de questions, suis simplement le courant comme tout le monde pour éviter de te faire remarquer.",
      "content": "Ne pose pas trop de questions, suis simplement le courant comme tout le monde pour éviter de te faire remarquer.",
      "explain": "La pression grégaire pousse à éteindre son esprit critique par peur de sortir du rang. Le confort d'être d'accord avec la foule ne remplace jamais la justesse.",
      "shield": "Je préfère comprendre ce que je fais plutôt que de suivre par automatisme, même si je suis le seul à poser la question.",
      "prayer": "Je préfère comprendre ce que je fais plutôt que de suivre par automatisme, même si je suis le seul à poser la question.",
      "keep": ""
    },
    {
      "id": 22,
      "level": 22,
      "fruitId": "patience",
      "fruit": "La patience",
      "fruitName": "La patience",
      "fruitEmoji": "⏳",
      "situation": "La Promesse vague",
      "reference": "Piège #22 • Secteur 22",
      "keyword": "promesse",
      "verse": "Engage-toi aujourd'hui, et je te fais la promesse qu'on reverra les conditions plus tard quand la situation ira mieux.",
      "content": "Engage-toi aujourd'hui, et je te fais la promesse qu'on reverra les conditions plus tard quand la situation ira mieux.",
      "explain": "Une promesse orale floue sert à obtenir un engagement ferme immédiat contre une contrepartie incertaine qui n'arrive jamais.",
      "shield": "Je m'engage uniquement sur ce qui est clair et posé dès aujourd'hui, pas sur des hypothèses futures.",
      "prayer": "Je m'engage uniquement sur ce qui est clair et posé dès aujourd'hui, pas sur des hypothèses futures.",
      "keep": ""
    },
    {
      "id": 23,
      "level": 23,
      "fruitId": "douceur",
      "fruit": "La douceur",
      "fruitName": "La douceur",
      "fruitEmoji": "🌸",
      "situation": "La Sur-responsabilisation",
      "reference": "Piège #23 • Secteur 23",
      "keyword": "humeur",
      "verse": "Si je suis de mauvaise humeur et que ma journée est gâchée, c'est uniquement à cause de ta réponse.",
      "content": "Si je suis de mauvaise humeur et que ma journée est gâchée, c'est uniquement à cause de ta réponse.",
      "explain": "Vous rendre responsable des émotions d'autrui est un levier classique pour vous obliger à marcher sur des œufs et à céder pour calmer le jeu.",
      "shield": "Je suis responsable de mes paroles et de mon respect, mais chacun reste responsable de sa propre réaction.",
      "prayer": "Je suis responsable de mes paroles et de mon respect, mais chacun reste responsable de sa propre réaction.",
      "keep": ""
    },
    {
      "id": 24,
      "level": 24,
      "fruitId": "amour",
      "fruit": "L'amour",
      "fruitName": "L'amour",
      "fruitEmoji": "💖",
      "situation": "La Peur de décevoir",
      "reference": "Piège #24 • Secteur 24",
      "keyword": "décevoir",
      "verse": "Si je dis non cette fois-ci, je vais forcément les décevoir et ils vont penser que je suis égoïste.",
      "content": "Si je dis non cette fois-ci, je vais forcément les décevoir et ils vont penser que je suis égoïste.",
      "explain": "Dire oui à contre-cœur pour éviter une déception passagère installe un ressentiment silencieux qui abîme la relation bien plus sûrement qu'un refus honnête.",
      "shield": "Un non sincère et respectueux protège mieux notre relation qu'un oui donné à contrecœur.",
      "prayer": "Un non sincère et respectueux protège mieux notre relation qu'un oui donné à contrecœur.",
      "keep": ""
    },
    {
      "id": 25,
      "level": 25,
      "fruitId": "bienveillance",
      "fruit": "La bienveillance",
      "fruitName": "La bienveillance",
      "fruitEmoji": "🤝",
      "situation": "L'Abus de vulnérabilité (Abus de faiblesse)",
      "reference": "Piège #25 • Secteur 25",
      "keyword": "fragile",
      "verse": "Je vois bien que tu es fragile en ce moment ; laisse-moi décider à ta place et signe ici, je m'occupe de tout.",
      "content": "Je vois bien que tu es fragile en ce moment ; laisse-moi décider à ta place et signe ici, je m'occupe de tout.",
      "explain": "Profiter d'un deuil, d'un choc ou d'une grande fatigue pour pousser quelqu'un à s'engager est un abus de faiblesse. Une vraie aide laisse toujours le temps de reprendre ses esprits.",
      "shield": "Je traverse un moment délicat : je ne prends aucune décision importante tant que je n'ai pas retrouvé toute ma clarté.",
      "prayer": "Je traverse un moment délicat : je ne prends aucune décision importante tant que je n'ai pas retrouvé toute ma clarté.",
      "keep": ""
    },
    {
      "id": 26,
      "level": 26,
      "fruitId": "fidelite",
      "fruit": "La foi",
      "fruitName": "La foi",
      "fruitEmoji": "✨",
      "situation": "Le Changement de règles",
      "reference": "Piège #26 • Secteur 26",
      "keyword": "règles",
      "verse": "Ce que tu as fait ne suffit plus : j'ai changé les règles entre-temps, tu dois recommencer autrement.",
      "content": "Ce que tu as fait ne suffit plus : j'ai changé les règles entre-temps, tu dois recommencer autrement.",
      "explain": "Déplacer sans cesse la ligne d'arrivée maintient l'autre dans un sentiment permanent d'insuffisance et de dépendance à votre validation.",
      "shield": "J'ai rempli ce qui avait été convenu. Si le cadre change, nous le redéfinissons clairement ensemble avant toute nouvelle étape.",
      "prayer": "J'ai rempli ce qui avait été convenu. Si le cadre change, nous le redéfinissons clairement ensemble avant toute nouvelle étape.",
      "keep": ""
    },
    {
      "id": 27,
      "level": 27,
      "fruitId": "maitrise",
      "fruit": "La maîtrise de soi",
      "fruitName": "La maîtrise de soi",
      "fruitEmoji": "⚖️",
      "situation": "L'Urgence transférée",
      "reference": "Piège #27 • Secteur 27",
      "keyword": "rattraper",
      "verse": "Je m'y suis pris au dernier moment, tu dois tout lâcher maintenant pour m'aider à rattraper mon retard.",
      "content": "Je m'y suis pris au dernier moment, tu dois tout lâcher maintenant pour m'aider à rattraper mon retard.",
      "explain": "L'impréparation d'autrui ne crée pas une obligation d'urgence chez vous. Tout abandonner en panique nourrit la surcharge mentale et installe de mauvaises habitudes.",
      "shield": "Je comprends ton urgence, mais j'ai déjà mes propres engagements. Voici ce que je peux faire, et à quel moment.",
      "prayer": "Je comprends ton urgence, mais j'ai déjà mes propres engagements. Voici ce que je peux faire, et à quel moment.",
      "keep": ""
    },
    {
      "id": 28,
      "level": 28,
      "fruitId": "bonte",
      "fruit": "La bonté",
      "fruitName": "La bonté",
      "fruitEmoji": "🌿",
      "situation": "La Pression en public",
      "reference": "Piège #28 • Secteur 28",
      "keyword": "refuser",
      "verse": "Je te demande ça devant tout le monde, comme ça je sais bien que tu n'oseras pas refuser.",
      "content": "Je te demande ça devant tout le monde, comme ça je sais bien que tu n'oseras pas refuser.",
      "explain": "Mettre quelqu'un sur la sellette devant témoins utilise la gêne sociale pour extorquer un accord qu'il n'aurait jamais donné en privé.",
      "shield": "Je ne réponds pas à chaud sur ce sujet. On en reparle tranquillement en privé tout à l'heure.",
      "prayer": "Je ne réponds pas à chaud sur ce sujet. On en reparle tranquillement en privé tout à l'heure.",
      "keep": ""
    },
    {
      "id": 29,
      "level": 29,
      "fruitId": "joie",
      "fruit": "La joie",
      "fruitName": "La joie",
      "fruitEmoji": "☀️",
      "situation": "L'Exigence à sens unique",
      "reference": "Piège #29 • Secteur 29",
      "keyword": "disponible",
      "verse": "Quand j'ai besoin, tu dois toujours être disponible, mais ne compte pas sur moi quand c'est toi qui traverses un coup dur.",
      "content": "Quand j'ai besoin, tu dois toujours être disponible, mais ne compte pas sur moi quand c'est toi qui traverses un coup dur.",
      "explain": "Une générosité sans limites finit par attirer ceux qui prennent sans jamais rendre. La réciprocité et le respect mutuel sont l'oxygène de tout lien durable.",
      "shield": "Je donne volontiers quand le respect va dans les deux sens ; j'ajuste désormais ma disponibilité à l'équilibre réel de notre relation.",
      "prayer": "Je donne volontiers quand le respect va dans les deux sens ; j'ajuste désormais ma disponibilité à l'équilibre réel de notre relation.",
      "keep": ""
    },
    {
      "id": 30,
      "level": 30,
      "fruitId": "paix",
      "fruit": "La paix",
      "fruitName": "La paix",
      "fruitEmoji": "🕊️",
      "situation": "La Clause déséquilibrée (Clause abusive)",
      "reference": "Piège #30 • Secteur 30",
      "keyword": "risques",
      "verse": "C'est très simple : tu assumes tous les risques et toutes les obligations, pendant que je garde le droit de tout annuler sans préavis.",
      "content": "C'est très simple : tu assumes tous les risques et toutes les obligations, pendant que je garde le droit de tout annuler sans préavis.",
      "explain": "Un accord où une seule partie porte le poids pendant que l'autre garde tous les privilèges crée un déséquilibre abusif qui prive l'engagement de toute équité.",
      "shield": "Un accord juste protège les deux parties de la même manière. Sans équilibre clair, je ne signe pas.",
      "prayer": "Un accord juste protège les deux parties de la même manière. Sans équilibre clair, je ne signe pas.",
      "keep": ""
    },
    {
      "id": 31,
      "level": 31,
      "fruitId": "maitrise",
      "fruit": "La maîtrise de soi",
      "fruitName": "La maîtrise de soi",
      "fruitEmoji": "⚖️",
      "situation": "L'Hypervigilance épuisante",
      "reference": "Piège #31 • Secteur 31",
      "keyword": "permanence",
      "verse": "Je dois rester tendu et surveiller chaque détail en permanence, sinon un imprévu va forcément me tomber dessus.",
      "content": "Je dois rester tendu et surveiller chaque détail en permanence, sinon un imprévu va forcément me tomber dessus.",
      "explain": "Garder le système d'alerte allumé sans pause épuise votre lucidité au lieu de vous protéger. Le calme et le souffle rendent l'esprit bien plus vif que la tension.",
      "shield": "Je relâche la pression maintenant. Je peux rester attentif sans vivre en état d'alerte permanent.",
      "prayer": "Je relâche la pression maintenant. Je peux rester attentif sans vivre en état d'alerte permanent.",
      "keep": ""
    },
    {
      "id": 32,
      "level": 32,
      "fruitId": "fidelite",
      "fruit": "La foi",
      "fruitName": "La foi",
      "fruitEmoji": "✨",
      "situation": "La Fausse neutralité",
      "reference": "Piège #32 • Secteur 32",
      "keyword": "innocente",
      "verse": "Je ne prends pas parti, je pose juste une question innocente : tu ne trouves pas qu'il exagère un peu ?",
      "content": "Je ne prends pas parti, je pose juste une question innocente : tu ne trouves pas qu'il exagère un peu ?",
      "explain": "Glisser un jugement orienté sous les traits d'une question anodine sème le doute tout en permettant à l'auteur de nier toute mauvaise intention.",
      "shield": "Ta question oriente déjà la réponse. Si tu as un reproche précis à formuler, dis-le directement.",
      "prayer": "Ta question oriente déjà la réponse. Si tu as un reproche précis à formuler, dis-le directement.",
      "keep": ""
    },
    {
      "id": 33,
      "level": 33,
      "fruitId": "patience",
      "fruit": "La patience",
      "fruitName": "La patience",
      "fruitEmoji": "⏳",
      "situation": "Le Piège de l'accord passé",
      "reference": "Piège #33 • Secteur 33",
      "keyword": "contredire",
      "verse": "Tu avais dit oui la dernière fois, donc tu ne peux plus changer d'avis aujourd'hui sans te contredire.",
      "content": "Tu avais dit oui la dernière fois, donc tu ne peux plus changer d'avis aujourd'hui sans te contredire.",
      "explain": "Utiliser une décision passée pour vous enfermer aujourd'hui nie votre droit d'évoluer ou de réévaluer une situation face à de nouveaux éléments.",
      "shield": "Ce que j'ai accepté hier ne m'oblige pas à dire oui pour toujours. Aujourd'hui, ma limite est différente.",
      "prayer": "Ce que j'ai accepté hier ne m'oblige pas à dire oui pour toujours. Aujourd'hui, ma limite est différente.",
      "keep": ""
    },
    {
      "id": 34,
      "level": 34,
      "fruitId": "douceur",
      "fruit": "La douceur",
      "fruitName": "La douceur",
      "fruitEmoji": "🌸",
      "situation": "La Surcharge de justifications",
      "reference": "Piège #34 • Secteur 34",
      "keyword": "valable",
      "verse": "Tant que tu ne m'auras pas donné une raison valable à mes yeux, je refuse d'accepter ton non.",
      "content": "Tant que tu ne m'auras pas donné une raison valable à mes yeux, je refuse d'accepter ton non.",
      "explain": "Vous obliger à vous justifier indéfiniment transforme votre limite personnelle en un procès où l'autre s'octroie le rôle de juge.",
      "shield": "Je t'ai donné ma réponse avec respect. Je n'ai pas besoin de ton accord pour que mon non soit valable.",
      "prayer": "Je t'ai donné ma réponse avec respect. Je n'ai pas besoin de ton accord pour que mon non soit valable.",
      "keep": ""
    },
    {
      "id": 35,
      "level": 35,
      "fruitId": "bienveillance",
      "fruit": "La bienveillance",
      "fruitName": "La bienveillance",
      "fruitEmoji": "🤝",
      "situation": "L'Omission calculée (Réticence dolosive)",
      "reference": "Piège #35 • Secteur 35",
      "keyword": "signaler",
      "verse": "Tu ne m'as jamais posé la question précise sur ce défaut caché, donc je n'avais aucune raison de te le signaler.",
      "content": "Tu ne m'as jamais posé la question précise sur ce défaut caché, donc je n'avais aucune raison de te le signaler.",
      "explain": "Se réfugier derrière le silence parce que l'autre n'a pas deviné la bonne question est une réticence dolosive : la loyauté oblige à révéler tout élément déterminant.",
      "shield": "Un engagement honnête repose sur la transparence, pas sur un jeu de devinettes. Sans information complète, je suspends mon accord.",
      "prayer": "Un engagement honnête repose sur la transparence, pas sur un jeu de devinettes. Sans information complète, je suspends mon accord.",
      "keep": ""
    },
    {
      "id": 36,
      "level": 36,
      "fruitId": "joie",
      "fruit": "La joie",
      "fruitName": "La joie",
      "fruitEmoji": "☀️",
      "situation": "La Dépendance à l'approbation",
      "reference": "Piège #36 • Secteur 36",
      "keyword": "enthousiasme",
      "verse": "Si tout le monde ne valide pas mon choix avec enthousiasme, c'est forcément que je fais fausse route.",
      "content": "Si tout le monde ne valide pas mon choix avec enthousiasme, c'est forcément que je fais fausse route.",
      "explain": "Chercher l'unanimité extérieure vous livre aux humeurs des autres et finit par étouffer votre propre boussole intérieure.",
      "shield": "J'écoute les avis sincères avec plaisir, mais la justesse de mon choix ne dépend pas des applaudissements.",
      "prayer": "J'écoute les avis sincères avec plaisir, mais la justesse de mon choix ne dépend pas des applaudissements.",
      "keep": ""
    },
    {
      "id": 37,
      "level": 37,
      "fruitId": "bonte",
      "fruit": "La bonté",
      "fruitName": "La bonté",
      "fruitEmoji": "🌿",
      "situation": "Le Faux secours",
      "reference": "Piège #37 • Secteur 37",
      "keyword": "commandes",
      "verse": "Sans moi tu vas droit dans le mur ; laisse-moi prendre les commandes, je fais ça uniquement pour ton bien.",
      "content": "Sans moi tu vas droit dans le mur ; laisse-moi prendre les commandes, je fais ça uniquement pour ton bien.",
      "explain": "Une aide qui vous infantilise et vous retire votre autonomie n'est pas de la bonté, mais une prise de contrôle déguisée en sollicitude.",
      "shield": "Merci de ton souci, mais j'ai besoin d'un soutien respectueux, pas qu'on prenne les commandes à ma place.",
      "prayer": "Merci de ton souci, mais j'ai besoin d'un soutien respectueux, pas qu'on prenne les commandes à ma place.",
      "keep": ""
    },
    {
      "id": 38,
      "level": 38,
      "fruitId": "paix",
      "fruit": "La paix",
      "fruitName": "La paix",
      "fruitEmoji": "🕊️",
      "situation": "La Rumeur déguisée en confidence",
      "reference": "Piège #38 • Secteur 38",
      "keyword": "sincérité",
      "verse": "Je te dis ça entre nous, ne le répète surtout pas, mais tout le monde commence à douter de ta sincérité.",
      "content": "Je te dis ça entre nous, ne le répète surtout pas, mais tout le monde commence à douter de ta sincérité.",
      "explain": "Injecter une inquiétude floue attribuée à un « tout le monde » anonyme installe la méfiance et fragilise votre assurance sans jamais fournir de faits vérifiables.",
      "shield": "Je ne tiens pas compte des rumeurs anonymes. Si quelqu'un a un sujet avec moi, qu'il vienne m'en parler directement.",
      "prayer": "Je ne tiens pas compte des rumeurs anonymes. Si quelqu'un a un sujet avec moi, qu'il vienne m'en parler directement.",
      "keep": ""
    },
    {
      "id": 39,
      "level": 39,
      "fruitId": "amour",
      "fruit": "L'amour",
      "fruitName": "L'amour",
      "fruitEmoji": "💖",
      "situation": "L'Encerclement affectif (Captation de volonté)",
      "reference": "Piège #39 • Secteur 39",
      "keyword": "différent",
      "verse": "Si tu m'aimais vraiment, nous penserions toujours pareil et tu n'aurais pas besoin d'un avis différent du mien.",
      "content": "Si tu m'aimais vraiment, nous penserions toujours pareil et tu n'aurais pas besoin d'un avis différent du mien.",
      "explain": "Confondre affection et fusion totale sert à absorber progressivement votre libre arbitre. Un lien sain respecte toujours l'indépendance d'esprit de l'autre.",
      "shield": "Aimer quelqu'un ne signifie pas effacer ma pensée. Je tiens à toi et je garde ma propre voix.",
      "prayer": "Aimer quelqu'un ne signifie pas effacer ma pensée. Je tiens à toi et je garde ma propre voix.",
      "keep": ""
    },
    {
      "id": 40,
      "level": 40,
      "fruitId": "maitrise",
      "fruit": "La maîtrise de soi",
      "fruitName": "La maîtrise de soi",
      "fruitEmoji": "⚖️",
      "situation": "La Pensée binaire (Prisme dogmatique)",
      "reference": "Piège #40 • Secteur 40",
      "keyword": "nuance",
      "verse": "Dans cette affaire, il n'y a aucune nuance possible : si tu n'es pas totalement avec nous, c'est que tu es contre nous.",
      "content": "Dans cette affaire, il n'y a aucune nuance possible : si tu n'es pas totalement avec nous, c'est que tu es contre nous.",
      "explain": "Réduire le réel à deux camps rigides capture votre liberté de jugement en interdisant toute réflexion personnelle. La vérité supporte toujours l'examen et la nuance.",
      "shield": "Je refuse cette logique tout noir ou tout blanc. Je garde mon libre arbitre et mon droit de penser avec nuance.",
      "prayer": "Je refuse cette logique tout noir ou tout blanc. Je garde mon libre arbitre et mon droit de penser avec nuance.",
      "keep": ""
    },
    {
      "id": 41,
      "level": 41,
      "fruitId": "paix",
      "fruit": "La paix",
      "fruitName": "La paix",
      "fruitEmoji": "🕊️",
      "situation": "Le Procès d'intention",
      "reference": "Piège #41 • Secteur 41",
      "keyword": "nuire",
      "verse": "Ne dis pas le contraire, je sais très bien que tu as fait exprès de dire cela juste pour me nuire.",
      "content": "Ne dis pas le contraire, je sais très bien que tu as fait exprès de dire cela juste pour me nuire.",
      "explain": "Prêter une mauvaise intention cachée à quelqu'un permet de le condamner sans preuve et de l'enfermer dans un rôle de coupable.",
      "shield": "Tu interprètes mes intentions à ma place. Restons sur mes paroles exactes et sur les faits.",
      "prayer": "Tu interprètes mes intentions à ma place. Restons sur mes paroles exactes et sur les faits.",
      "keep": ""
    },
    {
      "id": 42,
      "level": 42,
      "fruitId": "maitrise",
      "fruit": "La maîtrise de soi",
      "fruitName": "La maîtrise de soi",
      "fruitEmoji": "⚖️",
      "situation": "L'Écran de fumée",
      "reference": "Piège #42 • Secteur 42",
      "keyword": "erreur",
      "verse": "Avant de me reprocher mon retard d'aujourd'hui, parle-moi plutôt de l'erreur que tu as faite il y a six mois.",
      "content": "Avant de me reprocher mon retard d'aujourd'hui, parle-moi plutôt de l'erreur que tu as faite il y a six mois.",
      "explain": "Changer brusquement de sujet pour ressortir un vieux dossier sert à détourner l'attention et à éviter d'assumer sa responsabilité présente.",
      "shield": "Nous pourrons reparler de ce sujet après si tu veux, mais terminons d'abord la question d'aujourd'hui.",
      "prayer": "Nous pourrons reparler de ce sujet après si tu veux, mais terminons d'abord la question d'aujourd'hui.",
      "keep": ""
    },
    {
      "id": 43,
      "level": 43,
      "fruitId": "patience",
      "fruit": "La patience",
      "fruitName": "La patience",
      "fruitEmoji": "⏳",
      "situation": "La Généralisation abusive",
      "reference": "Piège #43 • Secteur 43",
      "keyword": "toujours",
      "verse": "De toute façon, tu ne m'écoutes jamais et tu finis toujours par tout gâcher au dernier moment.",
      "content": "De toute façon, tu ne m'écoutes jamais et tu finis toujours par tout gâcher au dernier moment.",
      "explain": "Les mots absolus comme « jamais » ou « toujours » transforment un désaccord ponctuel en condamnation globale qui bloque tout dialogue constructif.",
      "shield": "Le mot « toujours » ne nous aide pas à avancer. De quel moment précis veux-tu qu'on parle ?",
      "prayer": "Le mot « toujours » ne nous aide pas à avancer. De quel moment précis veux-tu qu'on parle ?",
      "keep": ""
    },
    {
      "id": 44,
      "level": 44,
      "fruitId": "douceur",
      "fruit": "La douceur",
      "fruitName": "La douceur",
      "fruitEmoji": "🌸",
      "situation": "Le Sarcasme défensif",
      "reference": "Piège #44 • Secteur 44",
      "keyword": "leçons",
      "verse": "Oh, bravo le grand sage, merci de nous éclairer encore une fois avec tes leçons de morale !",
      "content": "Oh, bravo le grand sage, merci de nous éclairer encore une fois avec tes leçons de morale !",
      "explain": "Tourner un propos sérieux en dérision permet d'éviter de répondre sur le fond tout en essayant de vous faire perdre votre calme ou votre assurance.",
      "shield": "Je ne suis pas là pour faire la morale, mais pour exprimer un point important. On en reparle quand le ton sera posé.",
      "prayer": "Je ne suis pas là pour faire la morale, mais pour exprimer un point important. On en reparle quand le ton sera posé.",
      "keep": ""
    },
    {
      "id": 45,
      "level": 45,
      "fruitId": "bienveillance",
      "fruit": "La bienveillance",
      "fruitName": "La bienveillance",
      "fruitEmoji": "🤝",
      "situation": "L'Attaque personnelle (Ad Hominem)",
      "reference": "Piège #45 • Secteur 45",
      "keyword": "crédible",
      "verse": "Vu ton manque d'expérience et ton parcours, tu n'es vraiment pas crédible pour donner ton avis ici.",
      "content": "Vu ton manque d'expérience et ton parcours, tu n'es vraiment pas crédible pour donner ton avis ici.",
      "explain": "Attaquer la personne plutôt que son argument sert à la disqualifier d'office pour ne pas avoir à examiner la justesse réelle de son propos.",
      "shield": "Mon parcours n'est pas le débat. Qu'est-ce qui te pose concrètement problème dans l'argument que je viens d'avancer ?",
      "prayer": "Mon parcours n'est pas le débat. Qu'est-ce qui te pose concrètement problème dans l'argument que je viens d'avancer ?",
      "keep": ""
    },
    {
      "id": 46,
      "level": 46,
      "fruitId": "fidelite",
      "fruit": "La foi",
      "fruitName": "La foi",
      "fruitEmoji": "✨",
      "situation": "L'Argument de la vieille habitude",
      "reference": "Piège #46 • Secteur 46",
      "keyword": "habitude",
      "verse": "On a toujours fonctionné comme ça par habitude, il n'y a donc aucune raison de remettre cette méthode en question.",
      "content": "On a toujours fonctionné comme ça par habitude, il n'y a donc aucune raison de remettre cette méthode en question.",
      "explain": "Confondre ancienneté et justesse enferme l'esprit dans la routine. Une erreur répétée pendant dix ans reste une erreur.",
      "shield": "Je respecte ce qui a été fait jusqu'ici, mais vérifier si une méthode reste juste aujourd'hui est sain pour tout le monde.",
      "prayer": "Je respecte ce qui a été fait jusqu'ici, mais vérifier si une méthode reste juste aujourd'hui est sain pour tout le monde.",
      "keep": ""
    },
    {
      "id": 47,
      "level": 47,
      "fruitId": "amour",
      "fruit": "L'amour",
      "fruitName": "L'amour",
      "fruitEmoji": "💖",
      "situation": "Le Chantage à la réputation",
      "reference": "Piège #47 • Secteur 47",
      "keyword": "réputation",
      "verse": "Si tu ne cèdes pas rapidement, les gens autour vont se faire une très mauvaise réputation de toi.",
      "content": "Si tu ne cèdes pas rapidement, les gens autour vont se faire une très mauvaise réputation de toi.",
      "explain": "Agiter la peur du regard des autres vise à vous faire acheter la tranquillité sociale au prix de votre propre intégrité.",
      "shield": "Je préfère être en paix avec ma conscience plutôt que d'accepter quelque chose d'injuste pour préserver mon image.",
      "prayer": "Je préfère être en paix avec ma conscience plutôt que d'accepter quelque chose d'injuste pour préserver mon image.",
      "keep": ""
    },
    {
      "id": 48,
      "level": 48,
      "fruitId": "bonte",
      "fruit": "La bonté",
      "fruitName": "La bonté",
      "fruitEmoji": "🌿",
      "situation": "La Fausse équivalence",
      "reference": "Piège #48 • Secteur 48",
      "keyword": "pareils",
      "verse": "Tu as haussé le ton une fois quand je t'ai menti : finalement, nos deux torts sont exactement pareils.",
      "content": "Tu as haussé le ton une fois quand je t'ai menti : finalement, nos deux torts sont exactement pareils.",
      "explain": "Mettre sur le même plan une faute grave et une réaction humaine imparfaite dilue les responsabilités pour empêcher toute vraie réparation.",
      "shield": "Je reconnais ma part sur la forme, mais cela n'efface pas le fond du problème initial. Ne mélangeons pas les deux.",
      "prayer": "Je reconnais ma part sur la forme, mais cela n'efface pas le fond du problème initial. Ne mélangeons pas les deux.",
      "keep": ""
    },
    {
      "id": 49,
      "level": 49,
      "fruitId": "joie",
      "fruit": "La joie",
      "fruitName": "La joie",
      "fruitEmoji": "☀️",
      "situation": "L'Usure par la lassitude (L'Apathie)",
      "reference": "Piège #49 • Secteur 49",
      "keyword": "renoncer",
      "verse": "À quoi bon essayer d'expliquer encore ? Rien ne changera jamais, autant renoncer et laisser faire.",
      "content": "À quoi bon essayer d'expliquer encore ? Rien ne changera jamais, autant renoncer et laisser faire.",
      "explain": "La fatigue des débats stériles éteint l'élan vital et pousse à la résignation, alors même qu'un petit pas concret suffit souvent à rouvrir une issue.",
      "shield": "Je n'ai pas besoin de tout résoudre aujourd'hui. Je choisis une seule action claire qui dépend de moi, et j'avance.",
      "prayer": "Je n'ai pas besoin de tout résoudre aujourd'hui. Je choisis une seule action claire qui dépend de moi, et j'avance.",
      "keep": ""
    },
    {
      "id": 50,
      "level": 50,
      "fruitId": "maitrise",
      "fruit": "La maîtrise de soi",
      "fruitName": "La maîtrise de soi",
      "fruitEmoji": "⚖️",
      "situation": "L'Ultimatum sans sortie",
      "reference": "Piège #50 • Secteur 50",
      "keyword": "ultimatum",
      "verse": "Je te pose un ultimatum clair : tu valides ma décision avant ce soir, ou tout s'arrête définitivement entre nous.",
      "content": "Je te pose un ultimatum clair : tu valides ma décision avant ce soir, ou tout s'arrête définitivement entre nous.",
      "explain": "Un ultimatum brutal remplace la coopération par un rapport de force binaire où l'un impose sa volonté par la peur de la rupture.",
      "shield": "Je ne construis rien sous la menace d'un ultimatum. Si tu veux discuter d'une solution juste, je suis disponible.",
      "prayer": "Je ne construis rien sous la menace d'un ultimatum. Si tu veux discuter d'une solution juste, je suis disponible.",
      "keep": ""
    },
    {
      "id": 51,
      "level": 51,
      "fruitId": "fidelite",
      "fruit": "La foi",
      "fruitName": "La foi",
      "fruitEmoji": "✨",
      "situation": "L'Appel à l'ignorance",
      "reference": "Piège #51 • Secteur 51",
      "keyword": "affirmation",
      "verse": "Puisque tu ne peux pas prouver que j'ai tort sur-le-champ, c'est bien la preuve que mon affirmation est vraie.",
      "content": "Puisque tu ne peux pas prouver que j'ai tort sur-le-champ, c'est bien la preuve que mon affirmation est vraie.",
      "explain": "Renverser la charge de la preuve permet d'imposer une idée sans la démontrer. L'absence de réfutation immédiate ne rend jamais un propos exact.",
      "shield": "Ce n'est pas à moi de prouver le contraire. Si tu affirmes quelque chose, montre-moi les faits qui l'appuient.",
      "prayer": "Ce n'est pas à moi de prouver le contraire. Si tu affirmes quelque chose, montre-moi les faits qui l'appuient.",
      "keep": ""
    },
    {
      "id": 52,
      "level": 52,
      "fruitId": "bienveillance",
      "fruit": "La bienveillance",
      "fruitName": "La bienveillance",
      "fruitEmoji": "🤝",
      "situation": "La Culpabilité par association",
      "reference": "Piège #52 • Secteur 52",
      "keyword": "cautionnes",
      "verse": "Tu es d'accord avec un seul de ses points, donc tu cautionnes forcément toutes ses erreurs passées.",
      "content": "Tu es d'accord avec un seul de ses points, donc tu cautionnes forcément toutes ses erreurs passées.",
      "explain": "Amalgamer une idée précise avec l'ensemble d'une personne ou d'un camp sert à vous discréditer sans jamais répondre à votre argument.",
      "shield": "Approuver une idée précise ne veut pas dire valider tout le reste. Je juge chaque propos sur sa justesse, pas sur son étiquette.",
      "prayer": "Approuver une idée précise ne veut pas dire valider tout le reste. Je juge chaque propos sur sa justesse, pas sur son étiquette.",
      "keep": ""
    },
    {
      "id": 53,
      "level": 53,
      "fruitId": "joie",
      "fruit": "La joie",
      "fruitName": "La joie",
      "fruitEmoji": "☀️",
      "situation": "Le Piège de l'effort déjà investi",
      "reference": "Piège #53 • Secteur 53",
      "keyword": "investi",
      "verse": "J'ai déjà investi trop de temps et d'énergie dans ce projet qui m'épuise, je ne peux plus faire demi-tour maintenant.",
      "content": "J'ai déjà investi trop de temps et d'énergie dans ce projet qui m'épuise, je ne peux plus faire demi-tour maintenant.",
      "explain": "Le cerveau déteste admettre une perte passée et préfère parfois s'entêter dans une impasse plutôt que de libérer son avenir.",
      "shield": "Le temps déjà passé ne reviendra pas, mais le temps qui vient m'appartient. S'arrêter à temps est une preuve de lucidité, pas un échec.",
      "prayer": "Le temps déjà passé ne reviendra pas, mais le temps qui vient m'appartient. S'arrêter à temps est une preuve de lucidité, pas un échec.",
      "keep": ""
    },
    {
      "id": 54,
      "level": 54,
      "fruitId": "douceur",
      "fruit": "La douceur",
      "fruitName": "La douceur",
      "fruitEmoji": "🌸",
      "situation": "La Comparaison qui fait taire",
      "reference": "Piège #54 • Secteur 54",
      "keyword": "plaindre",
      "verse": "Tu n'as pas le droit de te plaindre : il y a des gens qui vivent bien pire que toi en ce moment.",
      "content": "Tu n'as pas le droit de te plaindre : il y a des gens qui vivent bien pire que toi en ce moment.",
      "explain": "Opposer votre difficulté à la souffrance d'autrui sert à vous culpabiliser pour vous faire taire, alors qu'une douleur n'en efface jamais une autre.",
      "shield": "Je n'oublie pas que d'autres souffrent, mais ma difficulté reste réelle et mérite aussi d'être écoutée.",
      "prayer": "Je n'oublie pas que d'autres souffrent, mais ma difficulté reste réelle et mérite aussi d'être écoutée.",
      "keep": ""
    },
    {
      "id": 55,
      "level": 55,
      "fruitId": "patience",
      "fruit": "La patience",
      "fruitName": "La patience",
      "fruitEmoji": "⏳",
      "situation": "La Caricature (L'Homme de paille)",
      "reference": "Piège #55 • Secteur 55",
      "keyword": "réussite",
      "verse": "En gros, si tu refuses mon plan ce soir, ça veut dire que tu te moques complètement de notre réussite commune.",
      "content": "En gros, si tu refuses mon plan ce soir, ça veut dire que tu te moques complètement de notre réussite commune.",
      "explain": "Déformer votre propos en une version absurde ou extrême permet de vous attaquer facilement au lieu de répondre à ce que vous avez vraiment dit.",
      "shield": "Ce n'est pas ce que j'ai dit. Je ne refuse pas notre réussite, je propose simplement une autre manière de l'atteindre.",
      "prayer": "Ce n'est pas ce que j'ai dit. Je ne refuse pas notre réussite, je propose simplement une autre manière de l'atteindre.",
      "keep": ""
    },
    {
      "id": 56,
      "level": 56,
      "fruitId": "paix",
      "fruit": "La paix",
      "fruitName": "La paix",
      "fruitEmoji": "🕊️",
      "situation": "L'Argument du vacarme collectif",
      "reference": "Piège #56 • Secteur 56",
      "keyword": "nombreux",
      "verse": "Regarde tous les avis qui répètent la même chose : s'ils sont si nombreux, c'est impossible qu'ils se trompent.",
      "content": "Regarde tous les avis qui répètent la même chose : s'ils sont si nombreux, c'est impossible qu'ils se trompent.",
      "explain": "Le volume et la répétition créent une illusion de vérité, mais une foule agitée peut très bien partager la même erreur en chœur.",
      "shield": "Le bruit d'une foule ne remplace pas une preuve. Je vérifie les faits avant de suivre l'émotion collective.",
      "prayer": "Le bruit d'une foule ne remplace pas une preuve. Je vérifie les faits avant de suivre l'émotion collective.",
      "keep": ""
    },
    {
      "id": 57,
      "level": 57,
      "fruitId": "bonte",
      "fruit": "La bonté",
      "fruitName": "La bonté",
      "fruitEmoji": "🌿",
      "situation": "L'Illusion du charisme (Effet de halo)",
      "reference": "Piège #57 • Secteur 57",
      "keyword": "charisme",
      "verse": "Cette personne a tellement de charisme et de succès que tout ce qu'elle conseille doit forcément être juste.",
      "content": "Cette personne a tellement de charisme et de succès que tout ce qu'elle conseille doit forcément être juste.",
      "explain": "Une qualité brillante dans un domaine pousse notre cerveau à accorder une confiance aveugle dans tous les autres, en éteignant l'esprit critique.",
      "shield": "J'apprécie sa réussite, mais le charisme ne prouve rien. J'examine ses conseils avec la même lucidité que ceux de n'importe qui.",
      "prayer": "J'apprécie sa réussite, mais le charisme ne prouve rien. J'examine ses conseils avec la même lucidité que ceux de n'importe qui.",
      "keep": ""
    },
    {
      "id": 58,
      "level": 58,
      "fruitId": "amour",
      "fruit": "L'amour",
      "fruitName": "L'amour",
      "fruitEmoji": "💖",
      "situation": "Le Faux juste milieu",
      "reference": "Piège #58 • Secteur 58",
      "keyword": "raisonnable",
      "verse": "Moi je veux tout changer et toi rien du tout : coupons la poire en deux à mi-chemin, c'est forcément la solution la plus raisonnable.",
      "content": "Moi je veux tout changer et toi rien du tout : coupons la poire en deux à mi-chemin, c'est forcément la solution la plus raisonnable.",
      "explain": "Il suffit de réclamer l'extrême au départ pour que le « milieu » devienne un avantage déguisé. La justesse ne se trouve pas toujours à mi-chemin entre le vrai et le faux.",
      "shield": "Un compromis n'est juste que si le point de départ est équitable. Cherchons la solution la plus sensée, pas simplement le milieu.",
      "prayer": "Un compromis n'est juste que si le point de départ est équitable. Cherchons la solution la plus sensée, pas simplement le milieu.",
      "keep": ""
    },
    {
      "id": 59,
      "level": 59,
      "fruitId": "maitrise",
      "fruit": "La maîtrise de soi",
      "fruitName": "La maîtrise de soi",
      "fruitEmoji": "⚖️",
      "situation": "Le Brouillard de jargon (Voile d'Obscurantisme)",
      "reference": "Piège #59 • Secteur 59",
      "keyword": "rouages",
      "verse": "C'est un mécanisme bien trop technique pour toi ; ne cherche pas à comprendre les rouages, fais simplement ce qui est prévu.",
      "content": "C'est un mécanisme bien trop technique pour toi ; ne cherche pas à comprendre les rouages, fais simplement ce qui est prévu.",
      "explain": "Multiplier les termes opaques ou prétendre que le sujet vous dépasse sert à brouiller votre discernement et à vous décourager de poser des questions simples.",
      "shield": "Ce qui est bien compris s'explique clairement. Tant que je ne comprends pas l'essentiel, je ne valide pas.",
      "prayer": "Ce qui est bien compris s'explique clairement. Tant que je ne comprends pas l'essentiel, je ne valide pas.",
      "keep": ""
    },
    {
      "id": 60,
      "level": 60,
      "fruitId": "paix",
      "fruit": "La paix",
      "fruitName": "La paix",
      "fruitEmoji": "🕊️",
      "situation": "La Sidération par la menace (Appel à la peur)",
      "reference": "Piège #60 • Secteur 60",
      "keyword": "catastrophe",
      "verse": "Si nous n'agissons pas immédiatement selon mes consignes, une catastrophe irréversible va nous frapper très bientôt.",
      "content": "Si nous n'agissons pas immédiatement selon mes consignes, une catastrophe irréversible va nous frapper très bientôt.",
      "explain": "Agiter une menace imminente court-circuite la réflexion calme et pousse l'esprit sidéré à obéir sans vérifier la réalité du danger.",
      "shield": "Plus on essaie de m'effrayer pour me presser, plus je prends du recul. Je respire, je vérifie les faits et je décide calmement.",
      "prayer": "Plus on essaie de m'effrayer pour me presser, plus je prends du recul. Je respire, je vérifie les faits et je décide calmement.",
      "keep": ""
    },
    {
      "id": 61,
      "level": 61,
      "fruitId": "douceur",
      "fruit": "La douceur",
      "fruitName": "La douceur",
      "fruitEmoji": "🌸",
      "situation": "La Rigidité mentale",
      "reference": "Piège #61 • Secteur 61",
      "keyword": "méthode",
      "verse": "Il n'existe qu'une seule méthode valable ici ; s'écarter du plan prévu, c'est forcément aller vers l'échec.",
      "content": "Il n'existe qu'une seule méthode valable ici ; s'écarter du plan prévu, c'est forcément aller vers l'échec.",
      "explain": "S'accrocher à une seule manière de faire ferme l'esprit aux solutions neuves. La souplesse mentale permet de s'adapter au réel sans perdre son cap.",
      "shield": "Je garde l'objectif clair, mais je reste ouvert à changer de méthode si une autre voie fonctionne mieux.",
      "prayer": "Je garde l'objectif clair, mais je reste ouvert à changer de méthode si une autre voie fonctionne mieux.",
      "keep": ""
    },
    {
      "id": 62,
      "level": 62,
      "fruitId": "bienveillance",
      "fruit": "La bienveillance",
      "fruitName": "La bienveillance",
      "fruitEmoji": "🤝",
      "situation": "Le Biais de certitude",
      "reference": "Piège #62 • Secteur 62",
      "keyword": "compris",
      "verse": "Inutile de m'expliquer ton point de vue plus longtemps, j'ai déjà tout compris dès ta première phrase.",
      "content": "Inutile de m'expliquer ton point de vue plus longtemps, j'ai déjà tout compris dès ta première phrase.",
      "explain": "Croire avoir tout saisi immédiatement empêche d'écouter la réalité de l'autre et transforme le dialogue en monologue sourd.",
      "shield": "Tu n'as entendu que le début. Laisse-moi terminer ma pensée avant de conclure à ma place.",
      "prayer": "Tu n'as entendu que le début. Laisse-moi terminer ma pensée avant de conclure à ma place.",
      "keep": ""
    },
    {
      "id": 63,
      "level": 63,
      "fruitId": "fidelite",
      "fruit": "La foi",
      "fruitName": "La foi",
      "fruitEmoji": "✨",
      "situation": "Le Chiffre qui impressionne",
      "reference": "Piège #63 • Secteur 63",
      "keyword": "vérifier",
      "verse": "Les chiffres sont formels et les études le confirment, donc inutile de perdre du temps à vérifier la source.",
      "content": "Les chiffres sont formels et les études le confirment, donc inutile de perdre du temps à vérifier la source.",
      "explain": "Brandir des statistiques vagues ou sans origine sert à couper court aux questions en donnant une apparence scientifique à une simple opinion.",
      "shield": "Un chiffre n'a de valeur que si l'on sait d'où il vient. Montre-moi la source précise pour que je puisse juger.",
      "prayer": "Un chiffre n'a de valeur que si l'on sait d'où il vient. Montre-moi la source précise pour que je puisse juger.",
      "keep": ""
    },
    {
      "id": 64,
      "level": 64,
      "fruitId": "paix",
      "fruit": "La paix",
      "fruitName": "La paix",
      "fruitEmoji": "🕊️",
      "situation": "Le Consensus fabriqué",
      "reference": "Piège #64 • Secteur 64",
      "keyword": "débattre",
      "verse": "Tous les gens censés partagent déjà mon avis, il n'y a vraiment plus rien à débattre entre nous.",
      "content": "Tous les gens censés partagent déjà mon avis, il n'y a vraiment plus rien à débattre entre nous.",
      "explain": "Déclarer le débat clos au nom d'une majorité imaginaire vise à vous faire passer pour déraisonnable dès que vous exprimez un doute.",
      "shield": "Dire que le débat est clos ne répond pas à ma question. J'ai le droit d'examiner le sujet avant d'adhérer.",
      "prayer": "Dire que le débat est clos ne répond pas à ma question. J'ai le droit d'examiner le sujet avant d'adhérer.",
      "keep": ""
    },
    {
      "id": 65,
      "level": 65,
      "fruitId": "maitrise",
      "fruit": "La maîtrise de soi",
      "fruitName": "La maîtrise de soi",
      "fruitEmoji": "⚖️",
      "situation": "La Fausse autorité (Autorité abusive)",
      "reference": "Piège #65 • Secteur 65",
      "keyword": "position",
      "verse": "Vu mon titre et ma position, tu n'as pas à questionner ma décision : tu dois simplement l'appliquer.",
      "content": "Vu mon titre et ma position, tu n'as pas à questionner ma décision : tu dois simplement l'appliquer.",
      "explain": "Utiliser un statut ou un prestige pour imposer une idée sans la justifier remplace la raison par la soumission. Une compétence vraie n'a jamais peur d'expliquer.",
      "shield": "Je respecte ta fonction, mais le respect n'empêche pas de comprendre. Explique-moi les raisons concrètes de cette décision.",
      "prayer": "Je respecte ta fonction, mais le respect n'empêche pas de comprendre. Explique-moi les raisons concrètes de cette décision.",
      "keep": ""
    },
    {
      "id": 66,
      "level": 66,
      "fruitId": "patience",
      "fruit": "La patience",
      "fruitName": "La patience",
      "fruitEmoji": "⏳",
      "situation": "Le Chantage à l'expertise",
      "reference": "Piège #66 • Secteur 66",
      "keyword": "spécialiste",
      "verse": "Je suis le spécialiste du sujet ; si tu demandes des explications simples, c'est que tu contestes ma compétence.",
      "content": "Je suis le spécialiste du sujet ; si tu demandes des explications simples, c'est que tu contestes ma compétence.",
      "explain": "Transformer une question légitime en attaque personnelle contre son ego permet à l'interlocuteur de garder le monopole de la vérité sans rien prouver.",
      "shield": "Poser une question ne remet pas en cause ta compétence : cela me permet simplement de m'engager en comprenant ce que je fais.",
      "prayer": "Poser une question ne remet pas en cause ta compétence : cela me permet simplement de m'engager en comprenant ce que je fais.",
      "keep": ""
    },
    {
      "id": 67,
      "level": 67,
      "fruitId": "bonte",
      "fruit": "La bonté",
      "fruitName": "La bonté",
      "fruitEmoji": "🌿",
      "situation": "La Première impression figée (Biais d'ancrage)",
      "reference": "Piège #67 • Secteur 67",
      "keyword": "première",
      "verse": "Ma première impression est toujours la bonne, inutile de me montrer de nouveaux éléments pour me faire changer d'avis.",
      "content": "Ma première impression est toujours la bonne, inutile de me montrer de nouveaux éléments pour me faire changer d'avis.",
      "explain": "Notre cerveau reste souvent prisonnier de la toute première information reçue. Réviser son jugement devant des faits nouveaux est une force, pas une faiblesse.",
      "shield": "Les faits ont évolué depuis le début. J'accepte de reconsidérer la situation à partir de ce que nous savons aujourd'hui.",
      "prayer": "Les faits ont évolué depuis le début. J'accepte de reconsidérer la situation à partir de ce que nous savons aujourd'hui.",
      "keep": ""
    },
    {
      "id": 68,
      "level": 68,
      "fruitId": "joie",
      "fruit": "La joie",
      "fruitName": "La joie",
      "fruitEmoji": "☀️",
      "situation": "L'Emballage trompeur (Effet de cadrage)",
      "reference": "Piège #68 • Secteur 68",
      "keyword": "contraintes",
      "verse": "Tu as tellement à perdre si tu refuses aujourd'hui ; oublie les contraintes et concentre-toi uniquement sur ce que tu vas rater.",
      "content": "Tu as tellement à perdre si tu refuses aujourd'hui ; oublie les contraintes et concentre-toi uniquement sur ce que tu vas rater.",
      "explain": "Présenter uniquement la peur de perdre tout en cachant le prix réel d'un choix fausse complètement votre balance intérieure.",
      "shield": "Avant de décider, je regarde les deux faces de la pièce : ce que j'y gagne, mais aussi le coût réel et les contraintes.",
      "prayer": "Avant de décider, je regarde les deux faces de la pièce : ce que j'y gagne, mais aussi le coût réel et les contraintes.",
      "keep": ""
    },
    {
      "id": 69,
      "level": 69,
      "fruitId": "amour",
      "fruit": "L'amour",
      "fruitName": "L'amour",
      "fruitEmoji": "💖",
      "situation": "La Micro-concession répétée",
      "reference": "Piège #69 • Secteur 69",
      "keyword": "exception",
      "verse": "Ce n'est qu'une toute petite exception sans importance aujourd'hui, tu peux bien laisser passer cette fois.",
      "content": "Ce n'est qu'une toute petite exception sans importance aujourd'hui, tu peux bien laisser passer cette fois.",
      "explain": "Faire céder sur un détail en apparence anodin prépare souvent des demandes de plus en plus grandes, jusqu'à grignoter toutes vos limites.",
      "shield": "Même sur un petit point, je préfère respecter le cadre que nous avons fixé dès le début.",
      "prayer": "Même sur un petit point, je préfère respecter le cadre que nous avons fixé dès le début.",
      "keep": ""
    },
    {
      "id": 70,
      "level": 70,
      "fruitId": "paix",
      "fruit": "La paix",
      "fruitName": "La paix",
      "fruitEmoji": "🕊️",
      "situation": "L'Engrenage imaginaire (Pente savonneuse)",
      "reference": "Piège #70 • Secteur 70",
      "keyword": "chaos",
      "verse": "Si on accepte cette simple souplesse aujourd'hui, demain plus aucune règle ne tiendra et ce sera le chaos total.",
      "content": "Si on accepte cette simple souplesse aujourd'hui, demain plus aucune règle ne tiendra et ce sera le chaos total.",
      "explain": "Prédire qu'un premier pas raisonnable déclenchera fatalement un désastre sert à bloquer toute évolution par la peur d'un scénario non prouvé.",
      "shield": "Un ajustement précis aujourd'hui ne mène pas automatiquement au chaos. Regardons l'effet réel de cette étape, sans inventer la suite.",
      "prayer": "Un ajustement précis aujourd'hui ne mène pas automatiquement au chaos. Regardons l'effet réel de cette étape, sans inventer la suite.",
      "keep": ""
    },
    {
      "id": 71,
      "level": 71,
      "fruitId": "bienveillance",
      "fruit": "La bienveillance",
      "fruitName": "La bienveillance",
      "fruitEmoji": "🤝",
      "situation": "Le Rappel d'une vieille faveur",
      "reference": "Piège #71 • Secteur 71",
      "keyword": "redevable",
      "verse": "N'oublie pas que je t'ai dépanné il y a deux ans ; au fond, tu me seras toujours redevable quand j'aurai besoin de toi.",
      "content": "N'oublie pas que je t'ai dépanné il y a deux ans ; au fond, tu me seras toujours redevable quand j'aurai besoin de toi.",
      "explain": "Transformer un coup de main passé en créance illimitée permet d'exiger votre accord sans limite de temps. Un service libre ne crée jamais une dette à vie.",
      "shield": "Je reste reconnaissant pour ton aide d'autrefois, mais cela ne signifie pas que je dois dire oui à toutes tes demandes aujourd'hui.",
      "prayer": "Je reste reconnaissant pour ton aide d'autrefois, mais cela ne signifie pas que je dois dire oui à toutes tes demandes aujourd'hui.",
      "keep": ""
    },
    {
      "id": 72,
      "level": 72,
      "fruitId": "douceur",
      "fruit": "La douceur",
      "fruitName": "La douceur",
      "fruitEmoji": "🌸",
      "situation": "L'Explosion de colère dissuasive",
      "reference": "Piège #72 • Secteur 72",
      "keyword": "colère",
      "verse": "Dès que tu me poses une question qui me dérange, j'éclate de colère pour que tu finisses par t'excuser et lâcher le sujet.",
      "content": "Dès que tu me poses une question qui me dérange, j'éclate de colère pour que tu finisses par t'excuser et lâcher le sujet.",
      "explain": "Utiliser la fureur comme bouclier intimide l'interlocuteur et l'oblige à calmer l'orage au lieu d'obtenir une réponse claire sur le fond.",
      "shield": "Je ne discute pas sous les cris. Nous reprendrons ce point précis dès que chacun aura retrouvé son calme.",
      "prayer": "Je ne discute pas sous les cris. Nous reprendrons ce point précis dès que chacun aura retrouvé son calme.",
      "keep": ""
    },
    {
      "id": 73,
      "level": 73,
      "fruitId": "fidelite",
      "fruit": "La foi",
      "fruitName": "La foi",
      "fruitEmoji": "✨",
      "situation": "Le Choix téléguidé",
      "reference": "Piège #73 • Secteur 73",
      "keyword": "options",
      "verse": "Je te laisse décider librement entre ces deux options, même si dans les deux cas c'est exactement mon plan qui s'applique.",
      "content": "Je te laisse décider librement entre ces deux options, même si dans les deux cas c'est exactement mon plan qui s'applique.",
      "explain": "Proposer deux variantes d'une même décision donne l'illusion de la liberté tout en cachant la troisième possibilité : celle de refuser le cadre proposé.",
      "shield": "Aucune de ces deux options ne me convient. Voici la troisième solution que je propose, ou bien je préfère m'abstenir.",
      "prayer": "Aucune de ces deux options ne me convient. Voici la troisième solution que je propose, ou bien je préfère m'abstenir.",
      "keep": ""
    },
    {
      "id": 74,
      "level": 74,
      "fruitId": "patience",
      "fruit": "La patience",
      "fruitName": "La patience",
      "fruitEmoji": "⏳",
      "situation": "La Crise émotionnelle au moment clé",
      "reference": "Piège #74 • Secteur 74",
      "keyword": "crise",
      "verse": "Tu ne vas quand même pas me demander des comptes maintenant alors que je suis en pleine crise et au bord des larmes !",
      "content": "Tu ne vas quand même pas me demander des comptes maintenant alors que je suis en pleine crise et au bord des larmes !",
      "explain": "Déclencher un effondrement émotionnel juste au moment où une limite est posée sert à faire culpabiliser l'autre pour qu'il abandonne sa demande.",
      "shield": "Je vois que tu es bouleversé et je te laisse le temps de reprendre ton souffle. Nous reparlerons de ce point important demain.",
      "prayer": "Je vois que tu es bouleversé et je te laisse le temps de reprendre ton souffle. Nous reparlerons de ce point important demain.",
      "keep": ""
    },
    {
      "id": 75,
      "level": 75,
      "fruitId": "amour",
      "fruit": "L'amour",
      "fruitName": "L'amour",
      "fruitEmoji": "💖",
      "situation": "Le Renversement victime-coupable (DARVO)",
      "reference": "Piège #75 • Secteur 75",
      "keyword": "victime",
      "verse": "C'est moi la vraie victime dans cette histoire : en me reprochant mon mensonge, c'est toi qui me fais du mal !",
      "content": "C'est moi la vraie victime dans cette histoire : en me reprochant mon mensonge, c'est toi qui me fais du mal !",
      "explain": "L'auteur d'un tort se pose brusquement en personne blessée pour inverser les rôles et vous pousser à vous excuser d'avoir défendu vos droits.",
      "shield": "Je ne me laisserai pas faire passer pour le coupable. Le sujet de départ reste ton acte, et c'est uniquement de cela que nous parlons.",
      "prayer": "Je ne me laisserai pas faire passer pour le coupable. Le sujet de départ reste ton acte, et c'est uniquement de cela que nous parlons.",
      "keep": ""
    },
    {
      "id": 76,
      "level": 76,
      "fruitId": "joie",
      "fruit": "La joie",
      "fruitName": "La joie",
      "fruitEmoji": "☀️",
      "situation": "L'Attente des conditions parfaites (Marécage mental)",
      "reference": "Piège #76 • Secteur 76",
      "keyword": "conditions",
      "verse": "Tant que toutes les conditions idéales ne sont pas réunies autour de moi, il est beaucoup plus prudent de remettre l'action à plus tard.",
      "content": "Tant que toutes les conditions idéales ne sont pas réunies autour de moi, il est beaucoup plus prudent de remettre l'action à plus tard.",
      "explain": "La procrastination se déguise souvent en prudence raisonnable pour engourdir l'élan, alors que l'énergie et la clarté naissent uniquement du premier pas.",
      "shield": "Les conditions ne seront jamais parfaites à cent pour cent. Je fais un premier geste concret pendant cinq minutes dès maintenant.",
      "prayer": "Les conditions ne seront jamais parfaites à cent pour cent. Je fais un premier geste concret pendant cinq minutes dès maintenant.",
      "keep": ""
    },
    {
      "id": 77,
      "level": 77,
      "fruitId": "bonte",
      "fruit": "La bonté",
      "fruitName": "La bonté",
      "fruitEmoji": "🌿",
      "situation": "Le Piège du sauveur épuisé",
      "reference": "Piège #77 • Secteur 77",
      "keyword": "porter",
      "verse": "Si je ne m'occupe pas de tout pour eux, personne ne le fera : je dois porter tous leurs problèmes même si je m'épuise.",
      "content": "Si je ne m'occupe pas de tout pour eux, personne ne le fera : je dois porter tous leurs problèmes même si je m'épuise.",
      "explain": "Vouloir sauver tout le monde à ses propres dépens mène droit à l'épuisement et prive les autres de leur propre responsabilité.",
      "shield": "Soutenir quelqu'un n'est pas vivre à sa place. Je préserve mon énergie pour aider avec justesse, sans m'épuiser.",
      "prayer": "Soutenir quelqu'un n'est pas vivre à sa place. Je préserve mon énergie pour aider avec justesse, sans m'épuiser.",
      "keep": ""
    },
    {
      "id": 78,
      "level": 78,
      "fruitId": "maitrise",
      "fruit": "La maîtrise de soi",
      "fruitName": "La maîtrise de soi",
      "fruitEmoji": "⚖️",
      "situation": "La Question piégée",
      "reference": "Piège #78 • Secteur 78",
      "keyword": "question",
      "verse": "Réponds simplement par oui ou par non à ma question : as-tu enfin arrêté de compliquer inutilement les choses ?",
      "content": "Réponds simplement par oui ou par non à ma question : as-tu enfin arrêté de compliquer inutilement les choses ?",
      "explain": "Une question fermée qui contient déjà une accusation vous piège quelle que soit votre réponse : dire oui valide le reproche, dire non vous fait passer pour fermé.",
      "shield": "Ta question part d'un présupposé faux. Je ne réponds pas par oui ou non à une accusation déguisée.",
      "prayer": "Ta question part d'un présupposé faux. Je ne réponds pas par oui ou non à une accusation déguisée.",
      "keep": ""
    },
    {
      "id": 79,
      "level": 79,
      "fruitId": "paix",
      "fruit": "La paix",
      "fruitName": "La paix",
      "fruitEmoji": "🕊️",
      "situation": "L'Effacement rapide de la faute",
      "reference": "Piège #79 • Secteur 79",
      "keyword": "grave",
      "verse": "Ce qui est passé est passé, il n'y a vraiment rien de grave, tourne la page et arrête de revenir sur ce détail.",
      "content": "Ce qui est passé est passé, il n'y a vraiment rien de grave, tourne la page et arrête de revenir sur ce détail.",
      "explain": "Exiger que vous passiez l'éponge instantanément sans reconnaissance ni réparation du tort sert à protéger l'auteur de toute remise en question.",
      "shield": "Tourner la page demande d'abord de reconnaître ce qui s'est passé. Sans clarté sur le tort, la confiance ne peut pas se reconstruire.",
      "prayer": "Tourner la page demande d'abord de reconnaître ce qui s'est passé. Sans clarté sur le tort, la confiance ne peut pas se reconstruire.",
      "keep": ""
    },
    {
      "id": 80,
      "level": 80,
      "fruitId": "patience",
      "fruit": "La patience",
      "fruitName": "La patience",
      "fruitEmoji": "⏳",
      "situation": "L'Avalanche d'arguments (Submersion)",
      "reference": "Piège #80 • Secteur 80",
      "keyword": "submerger",
      "verse": "Je vais te submerger sous dix reproches et affirmations à la suite si vite que tu n'auras plus l'énergie d'en vérifier un seul.",
      "content": "Je vais te submerger sous dix reproches et affirmations à la suite si vite que tu n'auras plus l'énergie d'en vérifier un seul.",
      "explain": "Multiplier les affirmations confuses à grande vitesse sature votre mémoire de travail pour vous épuiser et vous faire abandonner la discussion.",
      "shield": "Stop, il y a trop de sujets mélangés d'un coup. On s'arrête sur le tout premier point, et on le vérifie avant de passer au suivant.",
      "prayer": "Stop, il y a trop de sujets mélangés d'un coup. On s'arrête sur le tout premier point, et on le vérifie avant de passer au suivant.",
      "keep": ""
    },
    {
      "id": 81,
      "level": 81,
      "fruitId": "paix",
      "fruit": "La paix",
      "fruitName": "La paix",
      "fruitEmoji": "🕊️",
      "situation": "Le Souffle chaud et froid",
      "reference": "Piège #81 • Secteur 81",
      "keyword": "estime",
      "verse": "Un jour je t'encense et le lendemain je te repousse froidement, pour que tu passes ton temps à chercher comment regagner mon estime.",
      "content": "Un jour je t'encense et le lendemain je te repousse froidement, pour que tu passes ton temps à chercher comment regagner mon estime.",
      "explain": "L'alternance imprévisible entre chaleur et froideur crée une dépendance affective bien plus forte qu'un lien stable. Une relation saine repose sur la constance.",
      "shield": "Je n'ai pas à courir après ton humeur. Je choisis des relations fiables où le respect reste constant.",
      "prayer": "Je n'ai pas à courir après ton humeur. Je choisis des relations fiables où le respect reste constant.",
      "keep": ""
    },
    {
      "id": 82,
      "level": 82,
      "fruitId": "fidelite",
      "fruit": "La foi",
      "fruitName": "La foi",
      "fruitEmoji": "✨",
      "situation": "Le Doute instillé sur sa mémoire",
      "reference": "Piège #82 • Secteur 82",
      "keyword": "confonds",
      "verse": "Je n'ai jamais dit une chose pareille, tu inventes encore et tu confonds tout comme d'habitude.",
      "content": "Je n'ai jamais dit une chose pareille, tu inventes encore et tu confonds tout comme d'habitude.",
      "explain": "Nier frontalement une parole pourtant bien prononcée vise à vous faire douter de votre propre mémoire pour imposer une autre version des faits.",
      "shield": "Je sais très bien ce que j'ai entendu. Pour éviter toute confusion à l'avenir, nous confirmerons nos échanges par écrit.",
      "prayer": "Je sais très bien ce que j'ai entendu. Pour éviter toute confusion à l'avenir, nous confirmerons nos échanges par écrit.",
      "keep": ""
    },
    {
      "id": 83,
      "level": 83,
      "fruitId": "bienveillance",
      "fruit": "La bienveillance",
      "fruitName": "La bienveillance",
      "fruitEmoji": "🤝",
      "situation": "La Fausse inquiétude",
      "reference": "Piège #83 • Secteur 83",
      "keyword": "équilibre",
      "verse": "Je te dis ça uniquement parce que je m'inquiète pour ton équilibre : tu sembles vraiment dépassé par la situation.",
      "content": "Je te dis ça uniquement parce que je m'inquiète pour ton équilibre : tu sembles vraiment dépassé par la situation.",
      "explain": "Déguiser une disqualification en sollicitude bienveillante permet de saper votre confiance tout en gardant le beau rôle de la personne attentionnée.",
      "shield": "Merci de t'inquiéter, mais je vais très bien et je reste parfaitement lucide sur ce qui se passe.",
      "prayer": "Merci de t'inquiéter, mais je vais très bien et je reste parfaitement lucide sur ce qui se passe.",
      "keep": ""
    },
    {
      "id": 84,
      "level": 84,
      "fruitId": "joie",
      "fruit": "La joie",
      "fruitName": "La joie",
      "fruitEmoji": "☀️",
      "situation": "Le Triangle de comparaison",
      "reference": "Piège #84 • Secteur 84",
      "keyword": "satisfaire",
      "verse": "Regarde comme telle autre personne comprend tout sans discuter ; toi, tu es toujours plus difficile à satisfaire.",
      "content": "Regarde comme telle autre personne comprend tout sans discuter ; toi, tu es toujours plus difficile à satisfaire.",
      "explain": "Faire entrer une tierce personne pour vous comparer installe une rivalité artificielle destinée à vous pousser à en faire toujours plus pour être validé.",
      "shield": "Je ne suis pas en compétition avec qui que ce soit. Parlons de notre relation, sans faire intervenir d'autres personnes.",
      "prayer": "Je ne suis pas en compétition avec qui que ce soit. Parlons de notre relation, sans faire intervenir d'autres personnes.",
      "keep": ""
    },
    {
      "id": 85,
      "level": 85,
      "fruitId": "maitrise",
      "fruit": "La maîtrise de soi",
      "fruitName": "La maîtrise de soi",
      "fruitEmoji": "⚖️",
      "situation": "Le Déni de réalité (Gaslighting)",
      "reference": "Piège #85 • Secteur 85",
      "keyword": "perceptions",
      "verse": "Tu interprètes mal ce que tu as vu de tes propres yeux : fais-moi davantage confiance qu'à tes propres perceptions.",
      "content": "Tu interprètes mal ce que tu as vu de tes propres yeux : fais-moi davantage confiance qu'à tes propres perceptions.",
      "explain": "Le gaslighting cherche à remplacer votre boussole intérieure par le récit d'autrui. Vos sens, vos notes écrites et vos repères extérieurs restent vos meilleurs ancrages.",
      "shield": "Je fais confiance à ce que j'ai constaté. Personne n'a le pouvoir de réécrire ma réalité à ma place.",
      "prayer": "Je fais confiance à ce que j'ai constaté. Personne n'a le pouvoir de réécrire ma réalité à ma place.",
      "keep": ""
    },
    {
      "id": 86,
      "level": 86,
      "fruitId": "amour",
      "fruit": "L'amour",
      "fruitName": "L'amour",
      "fruitEmoji": "💖",
      "situation": "L'Étiquette définitive",
      "reference": "Piège #86 • Secteur 86",
      "keyword": "personnalité",
      "verse": "Tu es quelqu'un de compliqué et d'instable par nature ; ce n'est pas le sujet qui pose problème, c'est ta personnalité.",
      "content": "Tu es quelqu'un de compliqué et d'instable par nature ; ce n'est pas le sujet qui pose problème, c'est ta personnalité.",
      "explain": "Coller une étiquette figée sur votre identité détourne l'attention d'un fait précis et tente de vous enfermer dans un rôle dont vous ne pourriez plus sortir.",
      "shield": "Je refuse cette étiquette. Tu peux discuter d'un acte précis, mais pas me réduire à un jugement global.",
      "prayer": "Je refuse cette étiquette. Tu peux discuter d'un acte précis, mais pas me réduire à un jugement global.",
      "keep": ""
    },
    {
      "id": 87,
      "level": 87,
      "fruitId": "bonte",
      "fruit": "La bonté",
      "fruitName": "La bonté",
      "fruitEmoji": "🌿",
      "situation": "Le Chantage à la fragilité",
      "reference": "Piège #87 • Secteur 87",
      "keyword": "conscience",
      "verse": "Si tu poses cette limite maintenant, je risque de m'effondrer complètement et ce sera entièrement sur ta conscience.",
      "content": "Si tu poses cette limite maintenant, je risque de m'effondrer complètement et ce sera entièrement sur ta conscience.",
      "explain": "Utiliser sa propre détresse comme arme pour vous empêcher de vous protéger transforme votre empathie en piège.",
      "shield": "Je suis désolé que ce soit difficile pour toi, mais je ne peux pas renoncer à mes limites pour te rassurer.",
      "prayer": "Je suis désolé que ce soit difficile pour toi, mais je ne peux pas renoncer à mes limites pour te rassurer.",
      "keep": ""
    },
    {
      "id": 88,
      "level": 88,
      "fruitId": "patience",
      "fruit": "La patience",
      "fruitName": "La patience",
      "fruitEmoji": "⏳",
      "situation": "La Promesse de changement sans actes",
      "reference": "Piège #88 • Secteur 88",
      "keyword": "concret",
      "verse": "Crois-moi, j'ai vraiment compris et tout va changer dès demain, même si je n'ai encore posé aucun geste concret.",
      "content": "Crois-moi, j'ai vraiment compris et tout va changer dès demain, même si je n'ai encore posé aucun geste concret.",
      "explain": "Des excuses chaleureuses répétées sans aucune transformation durable servent uniquement à calmer la crise pour reprendre ensuite les mêmes comportements.",
      "shield": "J'entends tes paroles, mais j'attends désormais de voir des actes constants dans la durée avant de redonner ma confiance.",
      "prayer": "J'entends tes paroles, mais j'attends désormais de voir des actes constants dans la durée avant de redonner ma confiance.",
      "keep": ""
    },
    {
      "id": 89,
      "level": 89,
      "fruitId": "douceur",
      "fruit": "La douceur",
      "fruitName": "La douceur",
      "fruitEmoji": "🌸",
      "situation": "Le Test de loyauté permanent",
      "reference": "Piège #89 • Secteur 89",
      "keyword": "loyal",
      "verse": "Si tu étais vraiment loyal envers moi, tu accepterais ce compromis sans jamais poser de questions gênantes.",
      "content": "Si tu étais vraiment loyal envers moi, tu accepterais ce compromis sans jamais poser de questions gênantes.",
      "explain": "Exiger une obéissance aveugle au nom de la loyauté confond fidélité et soumission. La vraie loyauté inclut le droit de dire la vérité.",
      "shield": "Être loyal ne veut pas dire tout valider les yeux fermés. Ma sincérité est justement une preuve de respect.",
      "prayer": "Être loyal ne veut pas dire tout valider les yeux fermés. Ma sincérité est justement une preuve de respect.",
      "keep": ""
    },
    {
      "id": 90,
      "level": 90,
      "fruitId": "maitrise",
      "fruit": "La maîtrise de soi",
      "fruitName": "La maîtrise de soi",
      "fruitEmoji": "⚖️",
      "situation": "L'Injonction paradoxale (Double contrainte)",
      "reference": "Piège #90 • Secteur 90",
      "keyword": "initiatives",
      "verse": "Prends enfin des initiatives par toi-même… mais attention, je te reprocherai immédiatement tout ce que tu fais sans mon accord !",
      "content": "Prends enfin des initiatives par toi-même… mais attention, je te reprocherai immédiatement tout ce que tu fais sans mon accord !",
      "explain": "Donner deux ordres contradictoires en même temps vous condamne à avoir tort quoi que vous fassiez, ce qui paralyse votre confiance. La seule issue est de nommer le paradoxe.",
      "shield": "Ces deux demandes se contredisent : je ne peux pas à la fois décider seul et attendre ton accord. Clarifions une seule règle.",
      "prayer": "Ces deux demandes se contredisent : je ne peux pas à la fois décider seul et attendre ton accord. Clarifions une seule règle.",
      "keep": ""
    },
    {
      "id": 91,
      "level": 91,
      "fruitId": "douceur",
      "fruit": "La douceur",
      "fruitName": "La douceur",
      "fruitEmoji": "🌸",
      "situation": "L'Humour qui rabaisse",
      "reference": "Piège #91 • Secteur 91",
      "keyword": "défauts",
      "verse": "Je plaisante simplement devant tout le monde sur tes défauts ; si tu ne ris pas avec nous, c'est que tu manques d'autodérision.",
      "content": "Je plaisante simplement devant tout le monde sur tes défauts ; si tu ne ris pas avec nous, c'est que tu manques d'autodérision.",
      "explain": "Se moquer de quelqu'un en public sous couvert d'humour sert à le diminuer tout en lui interdisant de protester sous peine de passer pour rabat-joie.",
      "shield": "Une blague est drôle quand les deux personnes rient. Ce qui me rabaisse n'est pas de l'humour, et je te demande d'arrêter.",
      "prayer": "Une blague est drôle quand les deux personnes rient. Ce qui me rabaisse n'est pas de l'humour, et je te demande d'arrêter.",
      "keep": ""
    },
    {
      "id": 92,
      "level": 92,
      "fruitId": "fidelite",
      "fruit": "La foi",
      "fruitName": "La foi",
      "fruitEmoji": "✨",
      "situation": "La Pression du secret",
      "reference": "Piège #92 • Secteur 92",
      "keyword": "personne",
      "verse": "Surtout, ne parle à personne de ce qui se passe entre nous : les autres ne comprendraient pas et déformeraient tout.",
      "content": "Surtout, ne parle à personne de ce qui se passe entre nous : les autres ne comprendraient pas et déformeraient tout.",
      "explain": "Imposer le silence absolu coupe vos repères extérieurs et protège les comportements abusifs de tout regard lucide. La lumière et le dialogue sain n'ont jamais peur des témoins.",
      "shield": "Je garde la liberté de parler de ce que je vis avec les personnes de confiance que je choisis.",
      "prayer": "Je garde la liberté de parler de ce que je vis avec les personnes de confiance que je choisis.",
      "keep": ""
    },
    {
      "id": 93,
      "level": 93,
      "fruitId": "patience",
      "fruit": "La patience",
      "fruitName": "La patience",
      "fruitEmoji": "⏳",
      "situation": "Le Pardon exigé sans regret",
      "reference": "Piège #93 • Secteur 93",
      "keyword": "pardonner",
      "verse": "Si tu as vraiment bon cœur, tu dois me pardonner tout de suite et faire comme si rien ne s'était passé.",
      "content": "Si tu as vraiment bon cœur, tu dois me pardonner tout de suite et faire comme si rien ne s'était passé.",
      "explain": "Instrumentaliser la générosité pour obtenir une absolution instantanée évite toute remise en question. Le vrai pardon libère le cœur, mais n'oblige jamais à subir de nouveau le même tort.",
      "shield": "Je peux avancer sans rancœur, mais retrouver ma confiance demande du temps et un vrai changement de comportement.",
      "prayer": "Je peux avancer sans rancœur, mais retrouver ma confiance demande du temps et un vrai changement de comportement.",
      "keep": ""
    },
    {
      "id": 94,
      "level": 94,
      "fruitId": "joie",
      "fruit": "La joie",
      "fruitName": "La joie",
      "fruitEmoji": "☀️",
      "situation": "La Dévalorisation progressive",
      "reference": "Piège #94 • Secteur 94",
      "keyword": "hasard",
      "verse": "Tu as réussi cette fois par pur hasard ; sans mon aide constante, tu n'y arriverais jamais par toi-même.",
      "content": "Tu as réussi cette fois par pur hasard ; sans mon aide constante, tu n'y arriverais jamais par toi-même.",
      "explain": "Minimiser systématiquement vos réussites érode votre confiance en vous pour vous convaincre que vous ne pouvez pas vous passer de l'autre.",
      "shield": "Je reconnais mes propres efforts et mes réussites. Je n'ai pas besoin qu'on diminue ma valeur pour avancer.",
      "prayer": "Je reconnais mes propres efforts et mes réussites. Je n'ai pas besoin qu'on diminue ma valeur pour avancer.",
      "keep": ""
    },
    {
      "id": 95,
      "level": 95,
      "fruitId": "paix",
      "fruit": "La paix",
      "fruitName": "La paix",
      "fruitEmoji": "🕊️",
      "situation": "Le Malaise étouffé (Dissonance cognitive)",
      "reference": "Piège #95 • Secteur 95",
      "keyword": "valeurs",
      "verse": "Cet acte va contre mes valeurs profondes, mais je vais me convaincre que ce n'est pas si grave pour éviter le conflit.",
      "content": "Cet acte va contre mes valeurs profondes, mais je vais me convaincre que ce n'est pas si grave pour éviter le conflit.",
      "explain": "Lorsque nos actes contredisent nos convictions, une tension intérieure apparaît. L'étouffer nous pousse à justifier notre propre soumission ; l'écouter nous aide à nous réaligner.",
      "shield": "Ce malaise est un signal précieux. Je préfère un désaccord honnête aujourd'hui plutôt que de trahir mes valeurs.",
      "prayer": "Ce malaise est un signal précieux. Je préfère un désaccord honnête aujourd'hui plutôt que de trahir mes valeurs.",
      "keep": ""
    },
    {
      "id": 96,
      "level": 96,
      "fruitId": "bonte",
      "fruit": "La bonté",
      "fruitName": "La bonté",
      "fruitEmoji": "🌿",
      "situation": "La Fausse générosité intéressée",
      "reference": "Piège #96 • Secteur 96",
      "keyword": "attentions",
      "verse": "Je t'offre toujours de grandes attentions en public, pour que personne ne puisse imaginer comment je te traite en privé.",
      "content": "Je t'offre toujours de grandes attentions en public, pour que personne ne puisse imaginer comment je te traite en privé.",
      "explain": "Soigner son image extérieure par des gestes spectaculaires crée un décalage qui rend la victime moins crédible lorsqu'elle tente de nommer un abus.",
      "shield": "Je juge une relation à la qualité réelle du respect au quotidien, pas aux apparences devant les autres.",
      "prayer": "Je juge une relation à la qualité réelle du respect au quotidien, pas aux apparences devant les autres.",
      "keep": ""
    },
    {
      "id": 97,
      "level": 97,
      "fruitId": "bienveillance",
      "fruit": "La bienveillance",
      "fruitName": "La bienveillance",
      "fruitEmoji": "🤝",
      "situation": "L'Usure par la confusion",
      "reference": "Piège #97 • Secteur 97",
      "keyword": "version",
      "verse": "Je change de version à chaque conversation pour que tu finisses tellement confus que tu abandonnes et me laisses décider.",
      "content": "Je change de version à chaque conversation pour que tu finisses tellement confus que tu abandonnes et me laisses décider.",
      "explain": "Entretenir volontairement le flou épuise votre énergie mentale jusqu'à vous faire lâcher prise. Revenir à des faits simples et écrits brise immédiatement le brouillard.",
      "shield": "Les versions changent sans cesse. Tant que ce n'est pas clair et écrit, je ne prends aucune décision.",
      "prayer": "Les versions changent sans cesse. Tant que ce n'est pas clair et écrit, je ne prends aucune décision.",
      "keep": ""
    },
    {
      "id": 98,
      "level": 98,
      "fruitId": "maitrise",
      "fruit": "La maîtrise de soi",
      "fruitName": "La maîtrise de soi",
      "fruitEmoji": "⚖️",
      "situation": "L'Attente de lecture de pensée",
      "reference": "Piège #98 • Secteur 98",
      "keyword": "deviner",
      "verse": "Si tu tenais vraiment à moi, tu devrais deviner ce que je ressens et ce que j'attends sans que j'aie besoin de le dire.",
      "content": "Si tu tenais vraiment à moi, tu devrais deviner ce que je ressens et ce que j'attends sans que j'aie besoin de le dire.",
      "explain": "Exiger que l'autre devine vos besoins non formulés crée une faute permanente et impossible à éviter. Une relation adulte repose sur une parole claire.",
      "shield": "Je ne peux pas lire dans tes pensées. Dis-moi clairement ce dont tu as besoin, et nous verrons ensemble ce qui est possible.",
      "prayer": "Je ne peux pas lire dans tes pensées. Dis-moi clairement ce dont tu as besoin, et nous verrons ensemble ce qui est possible.",
      "keep": ""
    },
    {
      "id": 99,
      "level": 99,
      "fruitId": "amour",
      "fruit": "L'amour",
      "fruitName": "L'amour",
      "fruitEmoji": "💖",
      "situation": "Le Retrait d'affection (Chantage affectif)",
      "reference": "Piège #99 • Secteur 99",
      "keyword": "affection",
      "verse": "Si tu ne fais pas exactement ce que je te demande, ne compte plus sur mon affection ni sur mon soutien.",
      "content": "Si tu ne fais pas exactement ce que je te demande, ne compte plus sur mon affection ni sur mon soutien.",
      "explain": "Transformer l'amour ou l'estime en récompense conditionnelle soumet votre volonté par la peur de l'abandon. L'amour véritable ne marchande jamais sa présence.",
      "shield": "Je tiens à notre lien, mais je n'achèterai jamais ton affection en renonçant à ma liberté.",
      "prayer": "Je tiens à notre lien, mais je n'achèterai jamais ton affection en renonçant à ma liberté.",
      "keep": ""
    },
    {
      "id": 100,
      "level": 100,
      "fruitId": "maitrise",
      "fruit": "La maîtrise de soi",
      "fruitName": "La maîtrise de soi",
      "fruitEmoji": "⚖️",
      "situation": "L'Illusion de l'Ego (Miroir de Narcisse)",
      "reference": "Piège #100 • Secteur 100",
      "keyword": "prestige",
      "verse": "Tout doit toujours tourner autour de mon image et de mon prestige ; si tu ne m'admires pas, c'est que tu es contre moi.",
      "content": "Tout doit toujours tourner autour de mon image et de mon prestige ; si tu ne m'admires pas, c'est que tu es contre moi.",
      "explain": "L'ego démesuré cherche un miroir qui le flatte plutôt qu'une relation vraie. L'humilité et la lucidité brisent cette illusion et ramènent chacun à sa juste place.",
      "shield": "Je te respecte comme un égal, pas comme un maître. Une relation saine laisse de la place à la dignité de chacun.",
      "prayer": "Je te respecte comme un égal, pas comme un maître. Une relation saine laisse de la place à la dignité de chacun.",
      "keep": ""
    },
    {
      "id": 101,
      "level": 101,
      "fruitId": "paix",
      "fruit": "La paix",
      "fruitName": "La paix",
      "fruitEmoji": "🕊️",
      "situation": "L'Illusion de contrôle sur autrui",
      "reference": "Piège #101 • Secteur 101",
      "keyword": "anticiper",
      "verse": "Si je réussis à anticiper chacune de ses réactions et à tout organiser à sa place, j'éviterai forcément les conflits.",
      "content": "Si je réussis à anticiper chacune de ses réactions et à tout organiser à sa place, j'éviterai forcément les conflits.",
      "explain": "Vouloir gérer l'humeur ou les choix d'un autre pour acheter la tranquillité épuise votre énergie sans jamais garantir le calme. Chacun reste maître de sa propre conduite.",
      "shield": "Je soigne ma propre attitude, mais je lâche le besoin de contrôler les réactions des autres.",
      "prayer": "Je soigne ma propre attitude, mais je lâche le besoin de contrôler les réactions des autres.",
      "keep": ""
    },
    {
      "id": 102,
      "level": 102,
      "fruitId": "fidelite",
      "fruit": "La foi",
      "fruitName": "La foi",
      "fruitEmoji": "✨",
      "situation": "La Répétition qui tient lieu de preuve",
      "reference": "Piège #102 • Secteur 102",
      "keyword": "répétée",
      "verse": "À force d'entendre cette affirmation répétée partout chaque matin, je finis par croire qu'elle est forcément exacte.",
      "content": "À force d'entendre cette affirmation répétée partout chaque matin, je finis par croire qu'elle est forcément exacte.",
      "explain": "Notre cerveau confond spontanément familiarité et vérité. Un slogan entendu cent fois reste une simple opinion tant qu'aucun fait vérifié ne l'appuie.",
      "shield": "Ce n'est pas parce qu'une idée tourne en boucle qu'elle est vraie. Je prends toujours le temps de vérifier les faits.",
      "prayer": "Ce n'est pas parce qu'une idée tourne en boucle qu'elle est vraie. Je prends toujours le temps de vérifier les faits.",
      "keep": ""
    },
    {
      "id": 103,
      "level": 103,
      "fruitId": "patience",
      "fruit": "La patience",
      "fruitName": "La patience",
      "fruitEmoji": "⏳",
      "situation": "La Peur du choc récent",
      "reference": "Piège #103 • Secteur 103",
      "keyword": "incident",
      "verse": "Cet incident marquant vient de se produire hier, donc le même danger va forcément me frapper à chaque instant désormais.",
      "content": "Cet incident marquant vient de se produire hier, donc le même danger va forcément me frapper à chaque instant désormais.",
      "explain": "Un événement récent ou choquant occupe toute la mémoire et fait croire que le risque est devenu permanent. Reprendre du recul remet le danger à sa juste échelle.",
      "shield": "Ce qui m'a marqué hier n'est pas la règle de tous les jours. Je distingue l'émotion vive de la probabilité réelle.",
      "prayer": "Ce qui m'a marqué hier n'est pas la règle de tous les jours. Je distingue l'émotion vive de la probabilité réelle.",
      "keep": ""
    },
    {
      "id": 104,
      "level": 104,
      "fruitId": "bienveillance",
      "fruit": "La bienveillance",
      "fruitName": "La bienveillance",
      "fruitEmoji": "🤝",
      "situation": "La Bulle qui ne contredit jamais",
      "reference": "Piège #104 • Secteur 104",
      "keyword": "sources",
      "verse": "Je n'écoute plus que les personnes et les sources qui me donnent toujours raison : les autres m'agacent inutilement.",
      "content": "Je n'écoute plus que les personnes et les sources qui me donnent toujours raison : les autres m'agacent inutilement.",
      "explain": "S'enfermer dans un écho flatteur rend l'esprit fragile et aveugle à ses propres angles morts. Écouter un point de vue différent sans paniquer muscle durablement le discernement.",
      "shield": "Je peux écouter un avis différent du mien sans me sentir menacé : cela m'aide à rester lucide.",
      "prayer": "Je peux écouter un avis différent du mien sans me sentir menacé : cela m'aide à rester lucide.",
      "keep": ""
    },
    {
      "id": 105,
      "level": 105,
      "fruitId": "maitrise",
      "fruit": "La maîtrise de soi",
      "fruitName": "La maîtrise de soi",
      "fruitEmoji": "⚖️",
      "situation": "Le Tunnel d'aveuglement (Biais de confirmation)",
      "reference": "Piège #105 • Secteur 105",
      "keyword": "indices",
      "verse": "Je ne retiens que les indices qui confirment mon soupçon de départ, et j'écarte d'avance tout fait qui pourrait le contredire.",
      "content": "Je ne retiens que les indices qui confirment mon soupçon de départ, et j'écarte d'avance tout fait qui pourrait le contredire.",
      "explain": "Le biais de confirmation trie automatiquement la réalité pour protéger nos préjugés. Chercher honnêtement ce qui pourrait nous donner tort est le meilleur rempart contre l'erreur.",
      "shield": "Avant de conclure, je regarde aussi les faits qui ne vont pas dans mon sens pour juger avec droiture.",
      "prayer": "Avant de conclure, je regarde aussi les faits qui ne vont pas dans mon sens pour juger avec droiture.",
      "keep": ""
    },
    {
      "id": 106,
      "level": 106,
      "fruitId": "bonte",
      "fruit": "La bonté",
      "fruitName": "La bonté",
      "fruitEmoji": "🌿",
      "situation": "Le Piège du bouc émissaire",
      "reference": "Piège #106 • Secteur 106",
      "keyword": "coupable",
      "verse": "Toute cette tension vient d'un seul coupable évident : si on le met à l'écart, tous nos problèmes disparaîtront aussitôt.",
      "content": "Toute cette tension vient d'un seul coupable évident : si on le met à l'écart, tous nos problèmes disparaîtront aussitôt.",
      "explain": "Désigner un ennemi unique soude artificiellement un groupe sous tension, mais empêche d'examiner les vraies causes du déséquilibre.",
      "shield": "Je refuse de tout rejeter sur une seule personne. Regardons les causes réelles du problème avec justice.",
      "prayer": "Je refuse de tout rejeter sur une seule personne. Regardons les causes réelles du problème avec justice.",
      "keep": ""
    },
    {
      "id": 107,
      "level": 107,
      "fruitId": "douceur",
      "fruit": "La douceur",
      "fruitName": "La douceur",
      "fruitEmoji": "🌸",
      "situation": "La Colère réflexe (Indignation permanente)",
      "reference": "Piège #107 • Secteur 107",
      "keyword": "scandale",
      "verse": "Dès qu'un sujet provoque un scandale, je dois réagir à chaud et choisir un camp tout de suite pour montrer ma droiture.",
      "content": "Dès qu'un sujet provoque un scandale, je dois réagir à chaud et choisir un camp tout de suite pour montrer ma droiture.",
      "explain": "L'indignation immédiate flatte l'ego tout en coupant la réflexion calme. Plus un récit cherche à vous mettre en colère vite, plus il mérite une pause.",
      "shield": "Je ne réagis pas sous le coup de la colère. Je prends le temps de comprendre avant de prendre position.",
      "prayer": "Je ne réagis pas sous le coup de la colère. Je prends le temps de comprendre avant de prendre position.",
      "keep": ""
    },
    {
      "id": 108,
      "level": 108,
      "fruitId": "joie",
      "fruit": "La joie",
      "fruitName": "La joie",
      "fruitEmoji": "☀️",
      "situation": "La Nostalgie qui paralyse",
      "reference": "Piège #108 • Secteur 108",
      "keyword": "bâtir",
      "verse": "Tout était tellement plus simple et plus pur avant : le présent n'offre plus rien de bon à bâtir aujourd'hui.",
      "content": "Tout était tellement plus simple et plus pur avant : le présent n'offre plus rien de bon à bâtir aujourd'hui.",
      "explain": "Idéaliser un passé réécrit par la mémoire nourrit le découragement et rend vulnérable à ceux qui promettent un retour magique en arrière.",
      "shield": "J'honore ce que le passé m'a appris, mais c'est dans le présent que je construis ce qui a du sens.",
      "prayer": "J'honore ce que le passé m'a appris, mais c'est dans le présent que je construis ce qui a du sens.",
      "keep": ""
    },
    {
      "id": 109,
      "level": 109,
      "fruitId": "amour",
      "fruit": "L'amour",
      "fruitName": "L'amour",
      "fruitEmoji": "💖",
      "situation": "La Fatigue de l'impuissance",
      "reference": "Piège #109 • Secteur 109",
      "keyword": "convaincu",
      "verse": "À force d'avoir essayé sans résultat par le passé, je suis convaincu que mes choix ne comptent plus et ne servent à rien.",
      "content": "À force d'avoir essayé sans résultat par le passé, je suis convaincu que mes choix ne comptent plus et ne servent à rien.",
      "explain": "Quand des échecs répétés usent la confiance, l'esprit finit par croire qu'aucune porte ne s'ouvrira plus, même lorsque la situation a changé.",
      "shield": "Mes essais passés ne condamnent pas mon avenir. Je reprends la main sur ce qui dépend de moi aujourd'hui.",
      "prayer": "Mes essais passés ne condamnent pas mon avenir. Je reprends la main sur ce qui dépend de moi aujourd'hui.",
      "keep": ""
    },
    {
      "id": 110,
      "level": 110,
      "fruitId": "maitrise",
      "fruit": "La maîtrise de soi",
      "fruitName": "La maîtrise de soi",
      "fruitEmoji": "⚖️",
      "situation": "Le Conditionnement à l'abandon (Impuissance apprise)",
      "reference": "Piège #110 • Secteur 110",
      "keyword": "immobile",
      "verse": "Même si une issue existe devant moi, je reste immobile parce qu'on m'a trop longtemps fait croire que je n'avais aucun pouvoir.",
      "content": "Même si une issue existe devant moi, je reste immobile parce qu'on m'a trop longtemps fait croire que je n'avais aucun pouvoir.",
      "explain": "L'impuissance apprise garde une cage ouverte fermée uniquement dans la tête. Poser un premier geste autonome, même modeste, réveille immédiatement l'élan et la liberté.",
      "shield": "Je ne suis plus condamné à subir. Je choisis aujourd'hui une première action libre qui m'appartient pleinement.",
      "prayer": "Je ne suis plus condamné à subir. Je choisis aujourd'hui une première action libre qui m'appartient pleinement.",
      "keep": ""
    },
    {
      "id": 111,
      "level": 111,
      "fruitId": "fidelite",
      "fruit": "La foi",
      "fruitName": "La foi",
      "fruitEmoji": "✨",
      "situation": "La Soumission par confort",
      "reference": "Piège #111 • Secteur 111",
      "keyword": "confort",
      "verse": "C'est tellement plus simple de laisser les autres décider pour moi : tant que je garde mon petit confort, je ne discute plus.",
      "content": "C'est tellement plus simple de laisser les autres décider pour moi : tant que je garde mon petit confort, je ne discute plus.",
      "explain": "Toute domination durable s'appuie moins sur la force brute que sur l'habitude et le confort passif. Retirer son adhésion intérieure est le premier acte de liberté.",
      "shield": "Je refuse de troquer ma liberté de penser contre une tranquillité passive. Je reste acteur de mes choix.",
      "prayer": "Je refuse de troquer ma liberté de penser contre une tranquillité passive. Je reste acteur de mes choix.",
      "keep": ""
    },
    {
      "id": 112,
      "level": 112,
      "fruitId": "douceur",
      "fruit": "La douceur",
      "fruitName": "La douceur",
      "fruitEmoji": "🌸",
      "situation": "La Spirale du silence",
      "reference": "Piège #112 • Secteur 112",
      "keyword": "isoler",
      "verse": "Personne autour de moi n'ose contredire cette décision injuste : je vais me taire aussi pour ne pas risquer de m'isoler.",
      "content": "Personne autour de moi n'ose contredire cette décision injuste : je vais me taire aussi pour ne pas risquer de m'isoler.",
      "explain": "Quand chacun se tait par crainte de paraître minoritaire, un consensus artificiel finit par étouffer toutes les voix lucides. Une seule parole calme suffit souvent à briser le silence.",
      "shield": "Même si je suis le seul à le formuler aujourd'hui, j'exprime mon désaccord avec calme et respect.",
      "prayer": "Même si je suis le seul à le formuler aujourd'hui, j'exprime mon désaccord avec calme et respect.",
      "keep": ""
    },
    {
      "id": 113,
      "level": 113,
      "fruitId": "patience",
      "fruit": "La patience",
      "fruitName": "La patience",
      "fruitEmoji": "⏳",
      "situation": "La Banalisation progressive",
      "reference": "Piège #113 • Secteur 113",
      "keyword": "acceptable",
      "verse": "Cette règle me choquait hier, mais à force d'en entendre parler chaque jour, elle finit presque par me paraître acceptable.",
      "content": "Cette règle me choquait hier, mais à force d'en entendre parler chaque jour, elle finit presque par me paraître acceptable.",
      "explain": "La répétition habitue l'esprit à l'inacceptable jusqu'à déplacer nos repères moraux sans même qu'on s'en rende compte. La fréquence d'une idée ne la rend jamais juste.",
      "shield": "Je n'évalue pas une règle à sa banalité, mais au respect réel qu'elle accorde à la dignité humaine.",
      "prayer": "Je n'évalue pas une règle à sa banalité, mais au respect réel qu'elle accorde à la dignité humaine.",
      "keep": ""
    },
    {
      "id": 114,
      "level": 114,
      "fruitId": "joie",
      "fruit": "La joie",
      "fruitName": "La joie",
      "fruitEmoji": "☀️",
      "situation": "La Captation de l'attention",
      "reference": "Piège #114 • Secteur 114",
      "keyword": "attention",
      "verse": "Tant que mon attention est absorbée sans pause par un flot continu de distractions et de bruits, je n'ai plus d'espace pour réfléchir.",
      "content": "Tant que mon attention est absorbée sans pause par un flot continu de distractions et de bruits, je n'ai plus d'espace pour réfléchir.",
      "explain": "Saturer l'esprit de sollicitations permanentes consomme le temps et l'énergie qui servent normalement à penser par soi-même. Le silence choisi protège la souveraineté mentale.",
      "shield": "Mon attention est précieuse : je choisis volontairement des moments de calme loin du bruit pour garder les idées claires.",
      "prayer": "Mon attention est précieuse : je choisis volontairement des moments de calme loin du bruit pour garder les idées claires.",
      "keep": ""
    },
    {
      "id": 115,
      "level": 115,
      "fruitId": "paix",
      "fruit": "La paix",
      "fruitName": "La paix",
      "fruitEmoji": "🕊️",
      "situation": "Le Bâillonnement de la pensée (Censure)",
      "reference": "Piège #115 • Secteur 115",
      "keyword": "exprimer",
      "verse": "Ce sujet est trop sensible pour être débattu librement : il vaut mieux t'interdire d'exprimer ton opinion avant qu'elle ne dérange.",
      "content": "Ce sujet est trop sensible pour être débattu librement : il vaut mieux t'interdire d'exprimer ton opinion avant qu'elle ne dérange.",
      "explain": "Empêcher une parole respectueuse au nom du confort ou de l'ordre supprime la libre communication des pensées. On répond à une idée par des arguments, jamais par un bâillon.",
      "shield": "Tant que ma parole respecte la dignité d'autrui, j'ai le droit légitime de penser et de m'exprimer librement.",
      "prayer": "Tant que ma parole respecte la dignité d'autrui, j'ai le droit légitime de penser et de m'exprimer librement.",
      "keep": ""
    },
    {
      "id": 116,
      "level": 116,
      "fruitId": "maitrise",
      "fruit": "La maîtrise de soi",
      "fruitName": "La maîtrise de soi",
      "fruitEmoji": "⚖️",
      "situation": "Le Choc qui suspend les règles",
      "reference": "Piège #116 • Secteur 116",
      "keyword": "suspendre",
      "verse": "La crise est bien trop grave pour prendre le temps de débattre : nous devons suspendre les garanties habituelles dès maintenant.",
      "content": "La crise est bien trop grave pour prendre le temps de débattre : nous devons suspendre les garanties habituelles dès maintenant.",
      "explain": "La sidération d'une crise est souvent utilisée pour faire passer en quelques heures des mesures qui auraient été rejetées en temps calme. Plus la tension monte, plus les garde-fous comptent.",
      "shield": "Une crise demande du sang-froid, pas l'abandon de nos droits fondamentaux. Je refuse les décisions prises sous le coup de la panique.",
      "prayer": "Une crise demande du sang-froid, pas l'abandon de nos droits fondamentaux. Je refuse les décisions prises sous le coup de la panique.",
      "keep": ""
    },
    {
      "id": 117,
      "level": 117,
      "fruitId": "bienveillance",
      "fruit": "La bienveillance",
      "fruitName": "La bienveillance",
      "fruitEmoji": "🤝",
      "situation": "Le Choix pré-coché",
      "reference": "Piège #117 • Secteur 117",
      "keyword": "défaut",
      "verse": "Ne touche à aucun réglage : l'option par défaut a déjà été choisie pour toi, il te suffit de valider rapidement.",
      "content": "Ne touche à aucun réglage : l'option par défaut a déjà été choisie pour toi, il te suffit de valider rapidement.",
      "explain": "Orienter un choix sans rien interdire, simplement en rendant une option plus facile ou pré-sélectionnée, capture la décision par paresse mentale.",
      "shield": "Je vérifie toujours ce qui est pré-coché avant de valider : c'est moi qui choisis mes propres réglages.",
      "prayer": "Je vérifie toujours ce qui est pré-coché avant de valider : c'est moi qui choisis mes propres réglages.",
      "keep": ""
    },
    {
      "id": 118,
      "level": 118,
      "fruitId": "bonte",
      "fruit": "La bonté",
      "fruitName": "La bonté",
      "fruitEmoji": "🌿",
      "situation": "La Sécurité contre la liberté",
      "reference": "Piège #118 • Secteur 118",
      "keyword": "sécurité",
      "verse": "Accepte de céder un peu plus de tes libertés aujourd'hui : c'est le seul prix à payer pour te garantir une sécurité totale.",
      "content": "Accepte de céder un peu plus de tes libertés aujourd'hui : c'est le seul prix à payer pour te garantir une sécurité totale.",
      "explain": "Promettre une protection absolue en échange d'un abandon de droits pousse à renoncer à sa souveraineté contre une promesse illusoire. Une vraie protection respecte toujours la liberté.",
      "shield": "Je veux bien des règles raisonnables et proportionnées, mais je ne sacrifie pas ma liberté à une promesse de contrôle total.",
      "prayer": "Je veux bien des règles raisonnables et proportionnées, mais je ne sacrifie pas ma liberté à une promesse de contrôle total.",
      "keep": ""
    },
    {
      "id": 119,
      "level": 119,
      "fruitId": "amour",
      "fruit": "L'amour",
      "fruitName": "L'amour",
      "fruitEmoji": "💖",
      "situation": "La Dépendance entretenue",
      "reference": "Piège #119 • Secteur 119",
      "keyword": "dépendance",
      "verse": "Tant que tu restes dans la dépendance matérielle ou morale vis-à-vis de ce système, tu ne pourras jamais vraiment dire non.",
      "content": "Tant que tu restes dans la dépendance matérielle ou morale vis-à-vis de ce système, tu ne pourras jamais vraiment dire non.",
      "explain": "Multiplier les attaches et les obligations superflues réduit la marge de manœuvre jusqu'à rendre tout refus trop coûteux. La sobriété choisie renforce l'indépendance de conscience.",
      "shield": "Je cultive mon autonomie au quotidien pour garder toujours la capacité réelle de dire non quand c'est nécessaire.",
      "prayer": "Je cultive mon autonomie au quotidien pour garder toujours la capacité réelle de dire non quand c'est nécessaire.",
      "keep": ""
    },
    {
      "id": 120,
      "level": 120,
      "fruitId": "maitrise",
      "fruit": "La maîtrise de soi",
      "fruitName": "La maîtrise de soi",
      "fruitEmoji": "⚖️",
      "situation": "L'Autocensure sous le regard (Œil Panoptique)",
      "reference": "Piège #120 • Secteur 120",
      "keyword": "observé",
      "verse": "Comme je ne sais jamais à quel moment je suis observé ou jugé, je finis par me censurer moi-même jusque dans mon jardin secret.",
      "content": "Comme je ne sais jamais à quel moment je suis observé ou jugé, je finis par me censurer moi-même jusque dans mon jardin secret.",
      "explain": "Le sentiment d'être surveillé en permanence pousse l'individu à devenir son propre gardien et détruit l'intimité psychique. Préserver sa vie privée est vital pour penser librement.",
      "shield": "J'ai droit à mon jardin secret et au respect de ma vie privée : je ne laisse aucun regard intrusif dicter ma conscience.",
      "prayer": "J'ai droit à mon jardin secret et au respect de ma vie privée : je ne laisse aucun regard intrusif dicter ma conscience.",
      "keep": ""
    },
    {
      "id": 121,
      "level": 121,
      "fruitId": "fidelite",
      "fruit": "La foi",
      "fruitName": "La foi",
      "fruitEmoji": "✨",
      "situation": "L'Obéissance aveugle",
      "reference": "Piège #121 • Secteur 121",
      "keyword": "responsabilité",
      "verse": "Je ne fais qu'exécuter les ordres qu'on m'a donnés : si la règle est injuste, ce n'est pas ma responsabilité.",
      "content": "Je ne fais qu'exécuter les ordres qu'on m'a donnés : si la règle est injuste, ce n'est pas ma responsabilité.",
      "explain": "Se réfugier derrière un ordre pour éteindre son jugement moral ouvre la porte aux pires dérives. La conscience individuelle ne disparaît jamais derrière une consigne.",
      "shield": "J'assume toujours ma responsabilité morale : je ne valide aucun acte qui porte atteinte à la dignité d'autrui.",
      "prayer": "J'assume toujours ma responsabilité morale : je ne valide aucun acte qui porte atteinte à la dignité d'autrui.",
      "keep": ""
    },
    {
      "id": 122,
      "level": 122,
      "fruitId": "patience",
      "fruit": "La patience",
      "fruitName": "La patience",
      "fruitEmoji": "⏳",
      "situation": "La Réécriture de la mémoire",
      "reference": "Piège #122 • Secteur 122",
      "keyword": "souviens",
      "verse": "Ne te fie pas à ce dont tu te souviens d'autrefois : nous avons toujours dit exactement ce que nous affirmons aujourd'hui.",
      "content": "Ne te fie pas à ce dont tu te souviens d'autrefois : nous avons toujours dit exactement ce que nous affirmons aujourd'hui.",
      "explain": "Effacer ou maquiller les faits passés empêche de tirer les leçons de l'histoire et prive l'esprit de tout repère stable. Garder une mémoire fidèle protège contre l'illusion.",
      "shield": "Je conserve la mémoire des faits réels et des traces écrites : on ne réécrit pas le passé à volonté.",
      "prayer": "Je conserve la mémoire des faits réels et des traces écrites : on ne réécrit pas le passé à volonté.",
      "keep": ""
    },
    {
      "id": 123,
      "level": 123,
      "fruitId": "paix",
      "fruit": "La paix",
      "fruitName": "La paix",
      "fruitEmoji": "🕊️",
      "situation": "La Justice expéditive",
      "reference": "Piège #123 • Secteur 123",
      "keyword": "défense",
      "verse": "Nous n'avons pas le temps d'écouter sa défense ni de vérifier les preuves : il faut trancher tout de suite pour faire un exemple.",
      "content": "Nous n'avons pas le temps d'écouter sa défense ni de vérifier les preuves : il faut trancher tout de suite pour faire un exemple.",
      "explain": "Condamner dans la précipitation sans débat contradictoire relève de la rumeur ou de la vengeance, jamais de la justice. L'équité exige toujours d'entendre les deux côtés.",
      "shield": "Je refuse de juger sans preuves ni écoute équitable. La vérité mérite qu'on prenne le temps de vérifier.",
      "prayer": "Je refuse de juger sans preuves ni écoute équitable. La vérité mérite qu'on prenne le temps de vérifier.",
      "keep": ""
    },
    {
      "id": 124,
      "level": 124,
      "fruitId": "douceur",
      "fruit": "La douceur",
      "fruitName": "La douceur",
      "fruitEmoji": "🌸",
      "situation": "L'Intimidation par l'exemple",
      "reference": "Piège #124 • Secteur 124",
      "keyword": "contester",
      "verse": "Regarde ce qui arrive à ceux qui osent contester : reste silencieux si tu ne veux pas subir le même sort.",
      "content": "Regarde ce qui arrive à ceux qui osent contester : reste silencieux si tu ne veux pas subir le même sort.",
      "explain": "Punir durement une voix dissidente sert à paralyser toutes les autres par la crainte. Tenir bon dans la sérénité et la solidarité désamorce l'intimidation.",
      "shield": "La peur ne dictera pas mon silence. Je garde le courage calme de nommer ce qui n'est pas juste.",
      "prayer": "La peur ne dictera pas mon silence. Je garde le courage calme de nommer ce qui n'est pas juste.",
      "keep": ""
    },
    {
      "id": 125,
      "level": 125,
      "fruitId": "maitrise",
      "fruit": "La maîtrise de soi",
      "fruitName": "La maîtrise de soi",
      "fruitEmoji": "⚖️",
      "situation": "Le Diktat sans loi (Arbitraire)",
      "reference": "Piège #125 • Secteur 125",
      "keyword": "volonté",
      "verse": "Ici, la seule règle qui compte, c'est ma volonté du jour : je n'ai aucune loi ni aucune raison à te donner.",
      "content": "Ici, la seule règle qui compte, c'est ma volonté du jour : je n'ai aucune loi ni aucune raison à te donner.",
      "explain": "Quand une autorité s'affranchit des règles communes pour décider selon son caprice, le droit cède la place à l'arbitraire. Une règle légitime est claire, égale et connue de tous.",
      "shield": "Une autorité juste respecte un cadre clair et équitable. Je n'accepte pas l'arbitraire comme une règle.",
      "prayer": "Une autorité juste respecte un cadre clair et équitable. Je n'accepte pas l'arbitraire comme une règle.",
      "keep": ""
    },
    {
      "id": 126,
      "level": 126,
      "fruitId": "bienveillance",
      "fruit": "La bienveillance",
      "fruitName": "La bienveillance",
      "fruitEmoji": "🤝",
      "situation": "L'Euphémisme anesthésiant",
      "reference": "Piège #126 • Secteur 126",
      "keyword": "ajustement",
      "verse": "Ce n'est pas une injustice ni un abus, c'est simplement un ajustement technique nécessaire pour le bon ordre.",
      "content": "Ce n'est pas une injustice ni un abus, c'est simplement un ajustement technique nécessaire pour le bon ordre.",
      "explain": "Maquiller une réalité dure sous des formules froides et administratives anesthésie l'empathie et l'esprit critique. Nommer les faits simplement réveille immédiatement la lucidité.",
      "shield": "Derrière les formules douces, je regarde la réalité concrète. J'appelle chaque fait par son vrai nom.",
      "prayer": "Derrière les formules douces, je regarde la réalité concrète. J'appelle chaque fait par son vrai nom.",
      "keep": ""
    },
    {
      "id": 127,
      "level": 127,
      "fruitId": "bonte",
      "fruit": "La bonté",
      "fruitName": "La bonté",
      "fruitEmoji": "🌿",
      "situation": "Le Détournement des mots nobles",
      "reference": "Piège #127 • Secteur 127",
      "keyword": "protection",
      "verse": "J'appelle protection ce qui t'enferme et solidarité ce qui te soumet, pour que tu te sentes coupable de refuser.",
      "content": "J'appelle protection ce qui t'enferme et solidarité ce qui te soumet, pour que tu te sentes coupable de refuser.",
      "explain": "Coller un beau mot sur une pratique abusive sert à piéger votre conscience morale. On reconnaît la vraie nature d'une action à ses effets réels, pas à son étiquette.",
      "shield": "Je ne juge pas un discours à la beauté de ses slogans, mais aux fruits concrets qu'il produit.",
      "prayer": "Je ne juge pas un discours à la beauté de ses slogans, mais aux fruits concrets qu'il produit.",
      "keep": ""
    },
    {
      "id": 128,
      "level": 128,
      "fruitId": "joie",
      "fruit": "La joie",
      "fruitName": "La joie",
      "fruitEmoji": "☀️",
      "situation": "Le Cynisme par épuisement",
      "reference": "Piège #128 • Secteur 128",
      "keyword": "distinguer",
      "verse": "À force d'entendre tout et son contraire chaque jour, je n'essaie même plus de distinguer le vrai du faux.",
      "content": "À force d'entendre tout et son contraire chaque jour, je n'essaie même plus de distinguer le vrai du faux.",
      "explain": "L'excès de confusion ne cherche pas à vous convaincre d'un mensonge précis, mais à vous faire croire que la vérité n'existe plus. Garder quelques sources fiables protège l'espérance.",
      "shield": "Le bruit ne m'empêchera pas de chercher le vrai. Je réduis le flux et je reviens aux faits vérifiables.",
      "prayer": "Le bruit ne m'empêchera pas de chercher le vrai. Je réduis le flux et je reviens aux faits vérifiables.",
      "keep": ""
    },
    {
      "id": 129,
      "level": 129,
      "fruitId": "amour",
      "fruit": "L'amour",
      "fruitName": "L'amour",
      "fruitEmoji": "💖",
      "situation": "Le Mythe du sauveur absolu",
      "reference": "Piège #129 • Secteur 129",
      "keyword": "absolu",
      "verse": "Seul un chef absolu peut encore nous sauver du désordre : remets-lui toute ta confiance sans jamais le contrôler.",
      "content": "Seul un chef absolu peut encore nous sauver du désordre : remets-lui toute ta confiance sans jamais le contrôler.",
      "explain": "Confier un pouvoir sans contre-pouvoir à une seule personne sous prétexte d'efficacité prépare toujours l'abus. Une autorité saine accepte la limite, le contrôle et le service du bien commun.",
      "shield": "Nul n'est au-dessus des règles. Je fais confiance aux institutions équilibrées et à la responsabilité partagée, pas aux sauveurs absolus.",
      "prayer": "Nul n'est au-dessus des règles. Je fais confiance aux institutions équilibrées et à la responsabilité partagée, pas aux sauveurs absolus.",
      "keep": ""
    },
    {
      "id": 130,
      "level": 130,
      "fruitId": "fidelite",
      "fruit": "La foi",
      "fruitName": "La foi",
      "fruitEmoji": "✨",
      "situation": "L'Appauvrissement du sens (Novlangue)",
      "reference": "Piège #130 • Secteur 130",
      "keyword": "formuler",
      "verse": "En supprimant les mots précis qui nomment la liberté et l'abus, on finit par rendre la pensée critique impossible à formuler.",
      "content": "En supprimant les mots précis qui nomment la liberté et l'abus, on finit par rendre la pensée critique impossible à formuler.",
      "explain": "Mutiler le langage réduit peu à peu l'horizon même de ce que l'esprit peut concevoir. Cultiver des mots justes, nuancés et riches est un acte direct de résistance intellectuelle.",
      "shield": "Je soigne la précision de mes mots : tant que je peux nommer la réalité clairement, ma pensée reste libre.",
      "prayer": "Je soigne la précision de mes mots : tant que je peux nommer la réalité clairement, ma pensée reste libre.",
      "keep": ""
    },
    {
      "id": 131,
      "level": 131,
      "fruitId": "bienveillance",
      "fruit": "La bienveillance",
      "fruitName": "La bienveillance",
      "fruitEmoji": "🤝",
      "situation": "La Déshumanisation par étiquette",
      "reference": "Piège #131 • Secteur 131",
      "keyword": "adversaires",
      "verse": "Ce ne sont plus des personnes dignes d'écoute, ce sont juste des adversaires gênants qui ralentissent le plan.",
      "content": "Ce ne sont plus des personnes dignes d'écoute, ce sont juste des adversaires gênants qui ralentissent le plan.",
      "explain": "Réduire des êtres humains à une catégorie hostile ou à de simples chiffres fait taire la compassion naturelle. Reconnaître un visage derrière chaque opinion préserve l'humanité.",
      "shield": "Je peux être en désaccord ferme avec une idée sans jamais nier l'humanité ni la dignité de la personne en face.",
      "prayer": "Je peux être en désaccord ferme avec une idée sans jamais nier l'humanité ni la dignité de la personne en face.",
      "keep": ""
    },
    {
      "id": 132,
      "level": 132,
      "fruitId": "douceur",
      "fruit": "La douceur",
      "fruitName": "La douceur",
      "fruitEmoji": "🌸",
      "situation": "Le Chantage à l'appartenance",
      "reference": "Piège #132 • Secteur 132",
      "keyword": "respect",
      "verse": "Si tu refuses de penser exactement comme le groupe, tu perds ta place parmi nous et tu ne mérites plus aucun respect.",
      "content": "Si tu refuses de penser exactement comme le groupe, tu perds ta place parmi nous et tu ne mérites plus aucun respect.",
      "explain": "Conditionner le respect fondamental à une conformité totale transforme un collectif en cage. Une communauté saine accueille le débat loyal sans exclure ni humilier.",
      "shield": "Je préfère rester fidèle à ma conscience plutôt que d'acheter ma place dans un groupe au prix de ma liberté.",
      "prayer": "Je préfère rester fidèle à ma conscience plutôt que d'acheter ma place dans un groupe au prix de ma liberté.",
      "keep": ""
    },
    {
      "id": 133,
      "level": 133,
      "fruitId": "patience",
      "fruit": "La patience",
      "fruitName": "La patience",
      "fruitEmoji": "⏳",
      "situation": "L'Éteignoir intérieur",
      "reference": "Piège #133 • Secteur 133",
      "keyword": "conscience",
      "verse": "Le système semble trop vaste et trop puissant : je ferais mieux d'éteindre ma conscience pour avoir la paix.",
      "content": "Le système semble trop vaste et trop puissant : je ferais mieux d'éteindre ma conscience pour avoir la paix.",
      "explain": "Renoncer intérieurement par lassitude offre à l'injustice la seule victoire qu'elle ne peut prendre par la force. Même au cœur d'une tempête, le for intérieur reste inviolable.",
      "shield": "Même quand je ne peux pas tout changer autour de moi, je garde ma conscience éveillée et droite.",
      "prayer": "Même quand je ne peux pas tout changer autour de moi, je garde ma conscience éveillée et droite.",
      "keep": ""
    },
    {
      "id": 134,
      "level": 134,
      "fruitId": "bonte",
      "fruit": "La bonté",
      "fruitName": "La bonté",
      "fruitEmoji": "🌿",
      "situation": "L'Instrumentalisation de la personne",
      "reference": "Piège #134 • Secteur 134",
      "keyword": "objectifs",
      "verse": "Tu n'existes ici que pour être utile à mes objectifs : tes besoins, tes limites et ta dignité ne comptent pas.",
      "content": "Tu n'existes ici que pour être utile à mes objectifs : tes besoins, tes limites et ta dignité ne comptent pas.",
      "explain": "Traiter un être humain comme un simple outil jetable nie sa valeur intrinsèque. La dignité d'une personne n'a pas de prix et ne dépend jamais de son utilité.",
      "shield": "Je ne suis un instrument pour personne. Toute collaboration juste respecte ma dignité autant que celle des autres.",
      "prayer": "Je ne suis un instrument pour personne. Toute collaboration juste respecte ma dignité autant que celle des autres.",
      "keep": ""
    },
    {
      "id": 135,
      "level": 135,
      "fruitId": "paix",
      "fruit": "La paix",
      "fruitName": "La paix",
      "fruitEmoji": "🕊️",
      "situation": "La Négation de la souveraineté (Assujettissement)",
      "reference": "Piège #135 • Secteur 135",
      "keyword": "souverain",
      "verse": "Abandonne enfin ton jugement souverain : laisse-moi penser, décider et définir qui tu es à ta place.",
      "content": "Abandonne enfin ton jugement souverain : laisse-moi penser, décider et définir qui tu es à ta place.",
      "explain": "Toute emprise ultime vise à vous faire céder les clés de votre propre esprit. En unissant esprit critique, connaissance du droit et paix intérieure, aucune ombre ne peut confisquer votre liberté.",
      "shield": "Ma conscience m'appartient. Libre, lucide et en paix, je reste le gardien souverain de mes pensées et de mes choix.",
      "prayer": "Ma conscience m'appartient. Libre, lucide et en paix, je reste le gardien souverain de mes pensées et de mes choix.",
      "keep": ""
    }
  ];

  function normalizeMatrixEntries(rawList) {
    if (!Array.isArray(rawList)) return [];
    return rawList.map((item, idx) => {
      const id = typeof item.id === "number" ? item.id : idx + 1;
      const level = typeof item.level === "number" ? item.level : id;
      const fruitKey = normalizeFruitKey(item.fruitId || item.fruitName || item.fruit || "");
      const canonicalFruit = FRUIT_ID_TO_LABEL[fruitKey] || item.fruit || item.fruitName || "La paix";
      const situation = item.sitTitle || item.situation || `Piège #${id}`;
      const reference = item.ref || item.reference || `Piège #${id} • Secteur ${level}`;
      const verse = item.verse || item.content || "";
      const explain =
        item.explain ||
        item.decode ||
        item.meditation ||
        `Ce piège joue sur les émotions automatiques pour court-circuiter votre lucidité dans « ${situation} ».`;
      const shield =
        item.shield ||
        item.prayer ||
        `Je garde mon calme et ma liberté de choix face à « ${situation} ».`;
      const keep = item.keep || "";

      return {
        id: id,
        level: level,
        fruitId: fruitKey,
        fruit: canonicalFruit,
        fruitName: item.fruitName || canonicalFruit,
        fruitEmoji: item.fruitEmoji || "🛡️",
        sitKey: item.sitKey || "",
        situation: situation,
        sitHint: item.sitHint || "",
        reference: reference,
        keyword: item.keyword || "",
        verse: verse,
        explain: explain,
        keep: keep,
        shield: shield,
        prayer: shield,
        content: verse
      };
    });
  }

  function buildFallbackMeditations() {
    return normalizeMatrixEntries(DEFAULT_TRAPS_MATRIX);
  }

  // Initialize immediately with the 135 situations-pièges so the game never waits or fails
  allMeditations = buildFallbackMeditations();
  rebuildAvailablePools();

  async function loadMeditationsMatrix() {
    if (isMatrixLoaded) return allMeditations;
    if (Array.isArray(window.NOORBIS_MEDITATIONS_MATRIX) && window.NOORBIS_MEDITATIONS_MATRIX.length > 0) {
      allMeditations = normalizeMatrixEntries(window.NOORBIS_MEDITATIONS_MATRIX);
      isMatrixLoaded = true;
      rebuildAvailablePools();
      return allMeditations;
    }
    const candidatePaths = [
      "meditations_matrix.json",
      "app/src/main/assets/meditations_matrix.json",
      "../meditations_matrix.json"
    ];
    for (const path of candidatePaths) {
      try {
        const resp = await fetch(path);
        if (resp.ok) {
          const data = await resp.json();
          if (Array.isArray(data) && data.length > 0) {
            allMeditations = normalizeMatrixEntries(data);
            window.NOORBIS_MEDITATIONS_MATRIX = allMeditations;
            isMatrixLoaded = true;
            rebuildAvailablePools();
            return allMeditations;
          }
        }
      } catch (_) {
        // Try next path
      }
    }
    isMatrixLoaded = true;
    return allMeditations;
  }

  function getTrapForLevel(levelNumber) {
    const clamped = Math.max(1, Math.min(135, Number(levelNumber) || 1));
    const pool = Array.isArray(allMeditations) && allMeditations.length > 0
      ? allMeditations
      : DEFAULT_TRAPS_MATRIX;
    const exact = pool.find(m => m.level === clamped || m.id === clamped);
    if (exact) return exact;
    return pool[(clamped - 1) % pool.length] || pool[0] || null;
  }

  function getNextMeditationForFruit(fruitName, collectedIdsSet = null, levelNumber = 1, excludeIdsSet = null) {
    const isExcluded = (id) =>
      isFragmentCollected(id, collectedIdsSet) || Boolean(excludeIdsSet && excludeIdsSet.has(id));

    // 1. Priorité absolue : la Situation-Piège dédiée à ce niveau (1 relique par niveau)
    const levelTrap = getTrapForLevel(levelNumber);
    if (levelTrap && !isExcluded(levelTrap.id)) {
      return levelTrap;
    }

    // 2. Si rejoué ou déjà collecté, chercher un piège non encore collecté du même fruit
    const targetFruitKey = normalizeFruitKey(fruitName);
    const activeFruitPool = availableMeditations.filter(
      m => normalizeFruitKey(m.fruitId || m.fruit) === targetFruitKey && !isExcluded(m.id)
    );
    if (activeFruitPool.length > 0) {
      return activeFruitPool[0];
    }

    // 3. Sinon retourner la Situation-Piège signature du niveau (cohérent en cas de replay)
    if (levelTrap) return levelTrap;

    // 4. Fallback ultime
    const anyUncollected = availableMeditations.find(m => !isExcluded(m.id));
    if (anyUncollected) return anyUncollected;
    return allMeditations[0] || null;
  }

  function getMeditationById(id) {
    if (id >= 1001 && id <= 1135) {
      const frag = BrainBonusFragments.find(b => b.id === id);
      if (frag) {
        return formatBrainMeditation(frag);
      }
    }
    return allMeditations.find(m => m.id === id) || null;
  }

  function enrichMeditation(med) {
    if (!med) return null;
    if (med.id >= 1001 && med.id <= 1135) {
      const sitLabel = med.situation || "Esprit critique & liberté";
      const refLabel = med.reference || "Droit & Conscience";
      const verseText = med.verse || med.content || "";
      return {
        ...med,
        verse: verseText,
        content: verseText,
        explain:
          med.explain ||
          `Repère sur « ${sitLabel} » (${refLabel}) : cultiver le discernement, la liberté de conscience et le respect de la dignité humaine protège l'esprit de toute emprise.`,
        keep: med.keep || "",
        shield:
          med.shield ||
          med.prayer ||
          `Je garde mon discernement éveillé et mes limites claires face à toute forme d'emprise.`,
        prayer:
          med.prayer ||
          med.shield ||
          `Je garde mon discernement éveillé et mes limites claires face à toute forme d'emprise.`
      };
    }
    const fromMatrix = allMeditations.find(m => m.id === med.id);
    if (fromMatrix && fromMatrix.verse && fromMatrix.explain && (fromMatrix.shield || fromMatrix.prayer)) {
      return {
        ...fromMatrix,
        shield: fromMatrix.shield || fromMatrix.prayer,
        prayer: fromMatrix.prayer || fromMatrix.shield
      };
    }
    const fruitLabel = med.fruit || "La paix";
    const sitLabel = med.situation || "Piège cognitif";
    const refLabel = med.reference || `Piège #${med.id || 1}`;
    const verseText = med.verse || med.content || "";
    const shieldText =
      med.shield ||
      med.prayer ||
      `Je garde mon calme et ma liberté de choix face à « ${sitLabel} ».`;
    return {
      ...med,
      fruit: fruitLabel,
      situation: sitLabel,
      reference: refLabel,
      verse: verseText,
      explain:
        med.explain ||
        `Ce piège joue sur vos réactions automatiques dans « ${sitLabel} ». Nommer le mécanisme rend immédiatement votre liberté de choix.`,
      keep: med.keep || "",
      shield: shieldText,
      prayer: shieldText,
      content: verseText
    };
  }

  // ContemplativeService: Keyword challenge & 6 feelings reflection
  const FeelingTypes = [
    { id: "PAIX", label: "M'apaise", emoji: "🕊️" },
    { id: "COURAGE", label: "Me donne du courage", emoji: "🦁" },
    { id: "CONFIANCE", label: "M'aide à lâcher prise", emoji: "🌿" },
    { id: "ESPERANCE", label: "Éclaire mon avenir", emoji: "✨" },
    { id: "PARDON", label: "M'invite à pardonner", emoji: "🤝" },
    { id: "GRATITUDE", label: "M'inspire la gratitude", emoji: "🙏" }
  ];

  const stopWords = new Set([
    "dans", "avec", "pour", "sans", "sous", "vers", "chez", "mais", "donc", "alors",
    "comme", "plus", "moins", "tout", "tous", "toute", "toutes", "cette", "celui",
    "celle", "ceux", "celles", "notre", "votre", "leur", "leurs", "meme", "aussi",
    "etre", "avoir", "faire", "dire", "voir", "savoir", "pouvoir", "vouloir",
    "quand", "comment", "pourquoi", "parce", "contre", "entre", "ainsi", "encore"
  ]);

  function normalizeText(str) {
    return (str || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }

  function createKeywordChallenge(meditation) {
    const enriched = enrichMeditation(meditation) || meditation;
    const text = enriched.verse || enriched.content || "";
    const words = text.split(/(\s+|[.,;!?«»"()—'’…-]+)/);
    const candidates = [];
    let preferredCandidate = null;
    const targetKeyword = enriched.keyword ? normalizeText(enriched.keyword) : "";

    for (let i = 0; i < words.length; i++) {
      const clean = words[i].replace(/[^a-zA-ZÀ-ÿ]/g, "");
      if (clean.length >= 4) {
        if (targetKeyword && !preferredCandidate && normalizeText(clean) === targetKeyword) {
          preferredCandidate = { index: i, word: clean };
        }
        if (clean.length >= 5 && !stopWords.has(normalizeText(clean))) {
          candidates.push({ index: i, word: clean });
        }
      }
    }

    const chosen = preferredCandidate || (candidates.length > 0 ? candidates[((enriched.id || 1) * 7) % candidates.length] : null);
    if (!chosen) return null;
    const CorrectWord = chosen.word;

    const distractorPool = [
      "pression", "silence", "habitude", "promesse", "conflit", "crainte",
      "excuse", "limite", "preuve", "mémoire", "prestige", "menace",
      "nuance", "accord", "doute", "règle"
    ].filter(w => normalizeText(w) !== normalizeText(CorrectWord));

    const seed = Number(enriched.id) || 1;
    const d1 = distractorPool[seed % distractorPool.length];
    const d2 = distractorPool[(seed + 5) % distractorPool.length];

    const options = [CorrectWord, d1, d2].sort((a, b) => normalizeText(a).localeCompare(normalizeText(b)));
    const maskedWords = [...words];
    maskedWords[chosen.index] = " [ ______ ] ";

    return {
      maskedContent: maskedWords.join(""),
      correctWord: CorrectWord,
      options: options
    };
  }

  function generateReflection(meditation, feeling) {
    return `En choisissant « ${feeling.emoji} ${feeling.label} » face à « ${meditation.situation} » (${meditation.reference}), vous renforcez votre lucidité et votre liberté de choix.`;
  }

  return {
    AvailableSphereColors,
    FRUITS,
    SITUATIONS,
    ObstacleTypes,
    SimpleObstacleCategories,
    SimpleObstacleVariants,
    PowerUpTypes,
    RescueTargetTypes,
    VirtueRemedyTypes,
    NeuronCorruptionTypes,
    BrainBonusFragments,
    FeelingTypes,
    getRemedyAffinity,
    getSector,
    getAllSectors,
    getTrapForLevel,
    syncCollectedFragments,
    markFragmentCollected,
    getBrainBonusForLevel,
    getUncollectedBrainBonusForLevel,
    formatBrainMeditation,
    getBrainBonusMeditationText,
    loadMeditationsMatrix,
    getNextMeditationForFruit,
    getMeditationById,
    enrichMeditation,
    createKeywordChallenge,
    generateReflection,
    normalizeText,
    getAllMeditations: () => allMeditations,
    getAvailableMeditations: () => availableMeditations,
    getAvailableBrainFragments: () => availableBrainFragments
  };
})();
