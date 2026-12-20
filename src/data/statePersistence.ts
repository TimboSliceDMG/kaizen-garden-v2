import {
  createDefaultState,
  DEFAULT_PREFERENCES,
  DEFAULT_SKILLS,
  getTodayStr,
  STORAGE_KEY,
} from '../data/constants';
import type { KaizenState, SkillTree } from '../types/kaizen';

export function deepMergeState(parsed: Partial<KaizenState>): KaizenState {
  const def = createDefaultState();

  // Preserve all user-defined skills (and add new default trees like sound/mind if missing on v2 migration)
  const mergedSkills: Record<string, SkillTree> = {};
  if (parsed.skills && typeof parsed.skills === 'object' && Object.keys(parsed.skills).length > 0) {
    for (const [key, incoming] of Object.entries(parsed.skills)) {
      if (!incoming || typeof incoming !== 'object') continue;
      const fallback = DEFAULT_SKILLS[key];
      mergedSkills[key] = {
        name: incoming.name || fallback?.name || key,
        icon: incoming.icon || fallback?.icon || '✨',
        xp: typeof incoming.xp === 'number' ? incoming.xp : 0,
        quests:
          Array.isArray(incoming.quests) && incoming.quests.length > 0
            ? incoming.quests
            : fallback?.quests ?? ['Spend 10 mindful minutes practicing'],
      };
    }
    // On schema v2 -> v3 upgrade, gently add the 2 new expanded trees if absent
    if ((parsed.schemaVersion ?? 2) < 3) {
      for (const newKey of ['sound', 'mind']) {
        if (!mergedSkills[newKey] && DEFAULT_SKILLS[newKey]) {
          mergedSkills[newKey] = structuredClone(DEFAULT_SKILLS[newKey]);
        }
      }
    }
  } else {
    Object.assign(mergedSkills, structuredClone(DEFAULT_SKILLS));
  }

  const skillKeys = Object.keys(mergedSkills);
  const sparkDomain =
    parsed.spark?.domain && mergedSkills[parsed.spark.domain]
      ? parsed.spark.domain
      : skillKeys[0] ?? 'craft';

  return {
    ...def,
    ...parsed,
    schemaVersion: 3,
    preferences: {
      ...DEFAULT_PREFERENCES,
      ...(parsed.preferences ?? {}),
    },
    unlockedRelics: { ...def.unlockedRelics, ...(parsed.unlockedRelics ?? {}) },
    counters: { ...def.counters, ...(parsed.counters ?? {}) },
    dailyLog:
      parsed.dailyLog && typeof parsed.dailyLog === 'object' ? parsed.dailyLog : {},
    walkToday: { ...def.walkToday, ...(parsed.walkToday ?? {}) },
    dinnerToday: { ...def.dinnerToday, ...(parsed.dinnerToday ?? {}) },
    dinnerHistory: Array.isArray(parsed.dinnerHistory) ? parsed.dinnerHistory : [],
    habits:
      Array.isArray(parsed.habits) && parsed.habits.length > 0 ? parsed.habits : def.habits,
    schedule: Array.isArray(parsed.schedule) ? parsed.schedule : def.schedule,
    scheduleStatus:
      parsed.scheduleStatus && typeof parsed.scheduleStatus === 'object'
        ? parsed.scheduleStatus
        : {},
    oneOffTasks: Array.isArray(parsed.oneOffTasks) ? parsed.oneOffTasks : [],
    skills: mergedSkills,
    spark: {
      domain: sparkDomain,
      index: typeof parsed.spark?.index === 'number' ? parsed.spark.index : 0,
    },
  };
}

export function performRollover(prev: KaizenState, newDate: string, manual: boolean): KaizenState {
  const anchor = prev.habits.find((h) => h.isAnchor);
  const keptStreak = prev.dailyGoalMet || prev.restDayToday || Boolean(anchor?.done);
  let daysCompleted = prev.daysCompleted;
  let streak = prev.streak;

  if (manual && keptStreak && !prev.dailyGoalMet && !prev.restDayToday) {
    daysCompleted += 1;
    streak += 1;
  } else if (!keptStreak) {
    streak = 0;
  }

  const def = createDefaultState();
  return {
    ...prev,
    lastDate: newDate,
    daysCompleted,
    streak,
    dailyXp: 0,
    dailyGoalMet: false,
    restDayToday: false,
    wateredToday: false,
    walkToday: def.walkToday,
    dinnerToday: def.dinnerToday,
    habits: prev.habits.map((h) => ({ ...h, done: false })),
    scheduleStatus: {},
    oneOffTasks: prev.oneOffTasks.filter((t) => !t.done),
  };
}

export function loadInitialState(): KaizenState {
  let state = createDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<KaizenState>;
      if (parsed && typeof parsed === 'object') {
        state = deepMergeState(parsed);
      }
    }
  } catch {
    state = createDefaultState();
  }
  const today = getTodayStr();
  if (state.lastDate !== today) {
    state = performRollover(state, today, false);
  }
  return state;
}

export function persistState(state: KaizenState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
