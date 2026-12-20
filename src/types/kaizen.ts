export type ThemeMode = 'light' | 'dark';
export type EnergyMode = 'full' | 'low';
export type ViewId = 'today' | 'weekly' | 'hobbies' | 'insights' | 'settings';
export type SkillKey = string;
export type DinnerModeKey = 'easy' | 'home' | 'scratch';
export type WalkMode = 'standard' | 'walked' | null;
export type RelicId =
  | 'basin'
  | 'lantern'
  | 'koiPond'
  | 'palette'
  | 'shrine'
  | 'kettle'
  | 'teaTray'
  | 'blossoms';

export type CameraPresetId = 'overview' | 'bonsai' | 'pond' | 'lantern' | 'hearth';

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface BonsaiStage {
  stage: number;
  name: string;
  minLevel: number;
}

export interface LevelProgress {
  level: number;
  maxLevel: number;
  rankTitle: string;
  currentLevelXp: number;
  nextLevelXp: number | null;
  xpIntoLevel: number;
  xpForNextLevel: number;
  progressPct: number;
  bonsaiStage: BonsaiStage;
  nextBonsaiStage: BonsaiStage | null;
}

export interface UserPreferences {
  gardenName: string;
  motto: string;
  fullPowerTarget: number;
  lowEnergyTarget: number;
  sparkMinutes: number;
}

export interface RelicConfig {
  id: RelicId;
  icon: string;
  name: string;
  cost: number;
  hint: string;
  description: string;
  focusPreset?: CameraPresetId;
}

export interface DinnerModeConfig {
  label: string;
  xp: number;
  drops: number;
  skillXp: number;
  isHome: boolean;
  meta: string;
}

export interface Counters {
  waters: number;
  walks: number;
  homeDinners: number;
  sparks: number;
}

export interface DailyLogEntry {
  xp: number;
  rest: boolean;
}

export interface WalkToday {
  mode: WalkMode;
  weather: boolean;
  earnedXp: number;
  counted: boolean;
}

export interface DinnerToday {
  mode: DinnerModeKey | null;
  kitchenReset: boolean;
  cookedTogether: boolean;
  note: string;
  earnedXp: number;
  earnedDrops: number;
  earnedSkillXp: number;
  countedHome: boolean;
}

export interface DinnerHistoryEntry {
  date: string;
  mode: DinnerModeKey;
  note: string;
}

export interface Habit {
  id: string;
  title: string;
  xp: number;
  drops?: number;
  done: boolean;
  isAnchor?: boolean;
}

export interface ScheduleItem {
  id: string;
  title: string;
  time: string;
  days: number[];
  xp?: number;
  note?: string;
}

export interface ScheduleStatusEntry {
  done: boolean;
  skipped: boolean;
}

export interface OneOffTask {
  id: string;
  title: string;
  done: boolean;
}

export interface SkillTree {
  name: string;
  icon: string;
  xp: number;
  quests: string[];
}

export interface SparkState {
  domain: SkillKey;
  index: number;
}

export interface KaizenState {
  schemaVersion: number;
  onboarded: boolean;
  theme: ThemeMode;
  lastDate: string;
  energyMode: EnergyMode;
  restDayToday: boolean;
  preferences: UserPreferences;
  totalXp: number;
  dailyXp: number;
  zenDrops: number;
  daysCompleted: number;
  dailyGoalMet: boolean;
  streak: number;
  wateredToday: boolean;
  sandPattern: number;
  unlockedRelics: Partial<Record<RelicId, boolean>>;
  counters: Counters;
  dailyLog: Record<string, DailyLogEntry>;
  walkToday: WalkToday;
  dinnerToday: DinnerToday;
  dinnerHistory: DinnerHistoryEntry[];
  habits: Habit[];
  schedule: ScheduleItem[];
  scheduleStatus: Record<string, ScheduleStatusEntry>;
  oneOffTasks: OneOffTask[];
  skills: Record<SkillKey, SkillTree>;
  spark: SparkState;
}

export interface ToastMessage {
  id: number;
  text: string;
  allowUndo: boolean;
}
