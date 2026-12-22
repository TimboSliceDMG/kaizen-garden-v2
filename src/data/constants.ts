import type {
  BonsaiStage,
  CameraPreset,
  DinnerModeConfig,
  DinnerModeKey,
  KaizenState,
  LevelProgress,
  RelicConfig,
  SkillTree,
  UserPreferences,
} from '../types/kaizen';

export const STORAGE_KEY = 'kaizen_garden_prod_v2';
export const AUDIO_MUTE_KEY = 'kaizen_garden_muted_v1';

export const MAX_LEVEL = 100;

export const DAY_FULL = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

export const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;
export const SAND_PATTERN_NAMES = ['Ripples', 'Waves', 'Spiral'] as const;

export const DINNER_MODE_KEYS: DinnerModeKey[] = ['easy', 'home', 'scratch'];

export const DEFAULT_PREFERENCES: UserPreferences = {
  gardenName: 'Kaizen Garden',
  motto: '1% Better Every Day',
  fullPowerTarget: 65,
  lowEnergyTarget: 35,
  sparkMinutes: 10,
};

/**
 * 100-Level Kaizen Curve:
 * - Early levels feel welcoming (Lv 2 = 60 XP ≈ Day 1, Lv 10 ≈ 10 days)
 * - Mid levels reward consistency (Lv 50 ≈ 5 months)
 * - Level 100 = 44,649 XP (approx. 14-16 months of steady 1% daily practice)
 */
export function getXpForLevel(level: number): number {
  const clamped = Math.max(1, Math.min(MAX_LEVEL, Math.floor(level)));
  if (clamped <= 1) return 0;
  const n = clamped - 1;
  return Math.round(55 * n + 4 * n * n);
}

const RANK_TITLES: { minLevel: number; title: string }[] = [
  { minLevel: 1, title: 'Seedling' },
  { minLevel: 5, title: 'Morning Sprout' },
  { minLevel: 12, title: 'Garden Apprentice' },
  { minLevel: 20, title: 'Moss Keeper' },
  { minLevel: 30, title: 'Bonsai Sculptor' },
  { minLevel: 42, title: 'Courtyard Artisan' },
  { minLevel: 55, title: 'Seasoned Cultivator' },
  { minLevel: 70, title: 'Blossom Master' },
  { minLevel: 85, title: 'Zen Sage' },
  { minLevel: 96, title: 'Grandmaster of 1%' },
];

export const BONSAI_STAGES: BonsaiStage[] = [
  { stage: 1, name: 'Seed', minLevel: 1 },
  { stage: 2, name: 'Sprout', minLevel: 3 },
  { stage: 3, name: 'Young Sapling', minLevel: 8 },
  { stage: 4, name: 'Sculpted Bonsai', minLevel: 18 },
  { stage: 5, name: 'Lush Canopy', minLevel: 33 },
  { stage: 6, name: 'Flowering Master Bonsai', minLevel: 55 },
  { stage: 7, name: 'Celestial Blossom Bonsai', minLevel: 80 },
];

export function getLevelProgress(totalXp: number): LevelProgress {
  const safeXp = Math.max(0, totalXp);
  let level = 1;
  for (let lv = 2; lv <= MAX_LEVEL; lv++) {
    if (safeXp >= getXpForLevel(lv)) {
      level = lv;
    } else {
      break;
    }
  }

  const currentLevelXp = getXpForLevel(level);
  const nextLevelXp = level < MAX_LEVEL ? getXpForLevel(level + 1) : null;
  const xpIntoLevel = safeXp - currentLevelXp;
  const xpForNextLevel = nextLevelXp !== null ? nextLevelXp - currentLevelXp : 0;
  const progressPct =
    nextLevelXp !== null && xpForNextLevel > 0
      ? Math.min(100, Math.round((xpIntoLevel / xpForNextLevel) * 100))
      : 100;

  let rankTitle = RANK_TITLES[0].title;
  for (const r of RANK_TITLES) {
    if (level >= r.minLevel) rankTitle = r.title;
  }

  let bonsaiStage = BONSAI_STAGES[0];
  for (const s of BONSAI_STAGES) {
    if (level >= s.minLevel) bonsaiStage = s;
  }
  const nextBonsaiStage = BONSAI_STAGES.find((s) => s.stage === bonsaiStage.stage + 1) ?? null;

  return {
    level,
    maxLevel: MAX_LEVEL,
    rankTitle,
    currentLevelXp,
    nextLevelXp,
    xpIntoLevel,
    xpForNextLevel,
    progressPct,
    bonsaiStage,
    nextBonsaiStage,
  };
}

/**
 * Hobby Tree Leveling (1-100):
 * Gentle progression per hobby tree: 50 + 2*(lv-1)^2
 */
export function getSkillLevelProgress(xp: number): {
  level: number;
  xpIntoLevel: number;
  xpNeeded: number;
  pct: number;
} {
  const safeXp = Math.max(0, xp);
  const xpForSkillLv = (lv: number) => (lv <= 1 ? 0 : Math.round(50 * (lv - 1) + 2 * (lv - 1) * (lv - 1)));
  let level = 1;
  for (let lv = 2; lv <= MAX_LEVEL; lv++) {
    if (safeXp >= xpForSkillLv(lv)) level = lv;
    else break;
  }
  const cur = xpForSkillLv(level);
  const next = level < MAX_LEVEL ? xpForSkillLv(level + 1) : cur;
  const xpIntoLevel = safeXp - cur;
  const xpNeeded = Math.max(0, next - cur);
  const pct = level >= MAX_LEVEL ? 100 : xpNeeded > 0 ? Math.min(100, Math.round((xpIntoLevel / xpNeeded) * 100)) : 100;
  return { level, xpIntoLevel, xpNeeded, pct };
}

export const RELICS: RelicConfig[] = [
  {
    id: 'basin',
    icon: '🎋',
    name: 'Tsukubai Basin',
    cost: 20,
    hint: '1st Water or 20 💎',
    description: 'Bamboo spring basin celebrating your first daily glass of water.',
    focusPreset: 'pond',
  },
  {
    id: 'lantern',
    icon: '🏮',
    name: 'Yukimi Lantern',
    cost: 40,
    hint: '40 💎',
    description: 'Carved stone lantern that glows warmly under the twilight sky.',
    focusPreset: 'lantern',
  },
  {
    id: 'koiPond',
    icon: '🐟',
    name: 'Mini Koi Pond',
    cost: 65,
    hint: '65 💎',
    description: 'Tranquil pool with swimming orange and calico koi.',
    focusPreset: 'pond',
  },
  {
    id: 'palette',
    icon: '🎨',
    name: 'Watercolor Stone',
    cost: 45,
    hint: '3 Walks or 45 💎',
    description: 'Pigment stone & brush earned through outdoor curiosity.',
    focusPreset: 'pond',
  },
  {
    id: 'shrine',
    icon: '📓',
    name: 'Notebook Shrine',
    cost: 50,
    hint: '50 💎',
    description: 'Vermilion mini torii guarding your pocket reflection journal.',
    focusPreset: 'lantern',
  },
  {
    id: 'kettle',
    icon: '🫖',
    name: 'Hearth Kettle',
    cost: 60,
    hint: '3 Dinners or 60 💎',
    description: 'Steaming cast-iron tetsubin earned from home-cooked meals.',
    focusPreset: 'hearth',
  },
  {
    id: 'teaTray',
    icon: '🍵',
    name: 'Matcha Tea Tray',
    cost: 55,
    hint: '55 💎',
    description: 'Restful cedar tray with whisked matcha and warm biscuit.',
    focusPreset: 'hearth',
  },
  {
    id: 'blossoms',
    icon: '🌸',
    name: 'Cherry Blossoms',
    cost: 110,
    hint: '110 💎',
    description: 'Drifting sakura petals sweeping gently across the courtyard.',
    focusPreset: 'overview',
  },
];

export const DINNER_MODES: Record<DinnerModeKey, DinnerModeConfig> = {
  easy: {
    label: '🥣 Easy / Leftovers',
    xp: 10,
    drops: 0,
    skillXp: 5,
    isHome: false,
    meta: '+10 XP',
  },
  home: {
    label: '🍳 Home-Cooked',
    xp: 25,
    drops: 15,
    skillXp: 15,
    isHome: true,
    meta: '+25 XP • +15 💎',
  },
  scratch: {
    label: '👨‍🍳 From Scratch / New',
    xp: 40,
    drops: 25,
    skillXp: 25,
    isHome: true,
    meta: '+40 XP • +25 💎',
  },
};

export const CAMERA_PRESETS: CameraPreset[] = [
  { id: 'overview', label: 'Courtyard', position: [0.4, 3.8, 7.6], target: [0, 0.9, 0] },
  { id: 'bonsai', label: 'Bonsai', position: [0.9, 2.2, 3.6], target: [0, 1.25, 0] },
  { id: 'pond', label: 'Pond & Basin', position: [-3.9, 2.3, 4.4], target: [-2.1, 0.2, 0.5] },
  { id: 'lantern', label: 'Lantern', position: [4.2, 2.1, 4.2], target: [2.5, 0.65, -0.3] },
  { id: 'hearth', label: 'Hearth', position: [2.5, 2.0, 4.6], target: [1.5, 0.35, 0.8] },
];

export const DEFAULT_SKILLS: Record<string, SkillTree> = {
  craft: {
    name: 'Craft & Studio',
    icon: '🎨',
    xp: 0,
    quests: [
      'Sketch a quick object for 10 minutes',
      'Test a new color palette or texture',
      'Write 1 page in a pocket notebook',
    ],
  },
  code: {
    name: 'Code & Tinker',
    icon: '💻',
    xp: 0,
    quests: [
      'Refactor or build a tiny utility',
      'Organize digital notes or bookmarks',
      'Learn one new keyboard shortcut',
    ],
  },
  wild: {
    name: 'Wild & Outdoors',
    icon: '🌲',
    xp: 0,
    quests: [
      'Take a 10-minute fresh-air walk',
      'Observe local trees, birds, or sky',
      'Stretch outside in natural light',
    ],
  },
  hearth: {
    name: 'Hearth & Kitchen',
    icon: '🍳',
    xp: 0,
    quests: [
      'Brew a mindful cup of tea',
      'Prep one ingredient for tomorrow',
      'Try a new spice or simple recipe',
    ],
  },
  sound: {
    name: 'Sound & Rhythm',
    icon: '🎵',
    xp: 0,
    quests: [
      'Practice a chord progression or scale for 10 mins',
      'Listen mindfully to one full album track',
      'Sketch a tiny melody or rhythm loop',
    ],
  },
  mind: {
    name: 'Read & Reflect',
    icon: '📚',
    xp: 0,
    quests: [
      'Read 5 pages of a non-fiction or craft book',
      'Jot down 3 small wins from today',
      'Review one saved note or highlight',
    ],
  },
};

export function getTodayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
}

export function createDefaultState(): KaizenState {
  return {
    schemaVersion: 3,
    onboarded: false,
    theme: 'light',
    lastDate: getTodayStr(),
    energyMode: 'full',
    restDayToday: false,
    preferences: { ...DEFAULT_PREFERENCES },
    totalXp: 0,
    dailyXp: 0,
    zenDrops: 25,
    daysCompleted: 0,
    dailyGoalMet: false,
    streak: 0,
    wateredToday: false,
    sandPattern: 0,
    unlockedRelics: {},
    counters: { waters: 0, walks: 0, homeDinners: 0, sparks: 0 },
    dailyLog: {},
    walkToday: { mode: null, weather: false, earnedXp: 0, counted: false },
    dinnerToday: {
      mode: null,
      kitchenReset: false,
      cookedTogether: false,
      note: '',
      earnedXp: 0,
      earnedDrops: 0,
      earnedSkillXp: 0,
      countedHome: false,
    },
    dinnerHistory: [],
    habits: [
      {
        id: 'h-water',
        title: '💧 1 Glass of Water in the Morning',
        xp: 15,
        drops: 10,
        done: false,
        isAnchor: true,
      },
      { id: 'h-hydro', title: '🚰 Afternoon Hydration Check', xp: 10, drops: 5, done: false },
      { id: 'h-move', title: '🤸 5-Minute Stretch or Mobility', xp: 15, drops: 5, done: false },
      { id: 'h-mind', title: '🧘 3-Minute Mindfulness / Breathing', xp: 10, drops: 5, done: false },
      { id: 'h-tidy', title: '🧹 5-Minute Surface Tidy', xp: 10, drops: 5, done: false },
      { id: 'h-sleep', title: '🌙 Evening Wind-Down Routine', xp: 15, drops: 5, done: false },
    ],
    schedule: [
      { id: 's-1', title: '🛒 Weekly Grocery Run', time: 'Morning', days: [6], xp: 15 },
      { id: 's-2', title: '📋 Weekly Planning & Reset', time: 'Evening', days: [0], xp: 20 },
      { id: 's-3', title: '🌲 Midweek Nature Walk', time: 'Afternoon', days: [3], xp: 15 },
    ],
    scheduleStatus: {},
    oneOffTasks: [],
    skills: structuredClone(DEFAULT_SKILLS),
    spark: { domain: 'craft', index: 0 },
  };
}
