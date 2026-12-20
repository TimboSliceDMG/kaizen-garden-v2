import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createDefaultState,
  DINNER_MODES,
  getLevelProgress,
  getTodayStr,
  RELICS,
  STORAGE_KEY,
} from '../data/constants';
import {
  deepMergeState,
  loadInitialState,
  performRollover,
  persistState,
} from '../data/statePersistence';
import type {
  DinnerModeKey,
  KaizenState,
  RelicId,
  SkillKey,
  ToastMessage,
  UserPreferences,
  WalkMode,
} from '../types/kaizen';
import type { AudioEngine } from './useAudioEngine';

function applyRewardsToState(
  prev: KaizenState,
  xpDelta: number,
  dropsDelta: number,
  skillKey?: SkillKey,
  skillXpDelta?: number,
): {
  next: KaizenState;
  goalJustMet: boolean;
  leveledUpTo: number | null;
  evolvedBonsaiTo: string | null;
} {
  const prevProg = getLevelProgress(prev.totalXp);
  const totalXp = Math.max(0, prev.totalXp + xpDelta);
  const dailyXp = Math.max(0, prev.dailyXp + xpDelta);
  const zenDrops = Math.max(0, (prev.zenDrops || 0) + dropsDelta);
  const today = getTodayStr();
  const target =
    prev.energyMode === 'low'
      ? prev.preferences.lowEnergyTarget
      : prev.preferences.fullPowerTarget;

  const skills = { ...prev.skills };
  if (skillKey && skills[skillKey]) {
    const delta = skillXpDelta !== undefined ? skillXpDelta : xpDelta;
    skills[skillKey] = {
      ...skills[skillKey],
      xp: Math.max(0, skills[skillKey].xp + delta),
    };
  }

  let dailyGoalMet = prev.dailyGoalMet;
  let daysCompleted = prev.daysCompleted;
  let streak = prev.streak;
  let goalJustMet = false;

  if (!dailyGoalMet && dailyXp >= target) {
    dailyGoalMet = true;
    daysCompleted += 1;
    streak += 1;
    goalJustMet = true;
  }

  const nextProg = getLevelProgress(totalXp);
  const leveledUpTo = nextProg.level > prevProg.level ? nextProg.level : null;
  const evolvedBonsaiTo =
    nextProg.bonsaiStage.stage > prevProg.bonsaiStage.stage
      ? `Stage ${nextProg.bonsaiStage.stage}: ${nextProg.bonsaiStage.name}`
      : null;

  return {
    next: {
      ...prev,
      totalXp,
      dailyXp,
      zenDrops,
      skills,
      dailyGoalMet,
      daysCompleted,
      streak,
      dailyLog: {
        ...prev.dailyLog,
        [today]: { xp: dailyXp, rest: prev.restDayToday },
      },
    },
    goalJustMet,
    leveledUpTo,
    evolvedBonsaiTo,
  };
}

function upsertDinnerHistory(state: KaizenState): KaizenState {
  const d = state.dinnerToday;
  if (!d.mode) return state;
  const today = getTodayStr();
  const entry = { date: today, mode: d.mode, note: d.note.trim() || 'Dinner' };
  const idx = state.dinnerHistory.findIndex((x) => x.date === today);
  const history = [...state.dinnerHistory];
  if (idx >= 0) history[idx] = entry;
  else history.unshift(entry);
  return { ...state, dinnerHistory: history.slice(0, 12) };
}

export function useKaizenState(audio: AudioEngine) {
  const [state, setState] = useState<KaizenState>(loadInitialState);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [waterBurstTick, setWaterBurstTick] = useState<number>(0);
  const undoRef = useRef<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastIdRef = useRef<number>(1);

  useEffect(() => {
    document.documentElement.setAttribute(
      'data-theme',
      state.theme === 'dark' ? 'dark' : 'light',
    );
  }, [state.theme]);

  useEffect(() => {
    persistState(state);
  }, [state]);

  const showToast = useCallback((text: string, allowUndo = false) => {
    const id = toastIdRef.current++;
    setToast({ id, text, allowUndo });
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3600);
  }, []);

  const pushUndo = useCallback((snapshot: KaizenState) => {
    try {
      undoRef.current = JSON.stringify(snapshot);
    } catch {
      undoRef.current = null;
    }
  }, []);

  const notifyRewardFeedback = useCallback(
    (goalJustMet: boolean, leveledUpTo: number | null, evolvedBonsaiTo: string | null) => {
      if (evolvedBonsaiTo) {
        audio.playEvolve();
        showToast(`🌸 Bonsai evolved to ${evolvedBonsaiTo}!`);
      } else if (leveledUpTo !== null) {
        audio.playEvolve();
        showToast(`✨ Level Up! Reached Kaizen Lv ${leveledUpTo} / 100!`);
      } else if (goalJustMet) {
        audio.playEvolve();
        showToast('🌿 +1% Better Today Achieved! Streak +1');
      }
    },
    [audio, showToast],
  );

  const toggleTheme = useCallback(() => {
    audio.playClick();
    setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, [audio]);

  const dismissWelcome = useCallback(() => {
    audio.playChime();
    setState((prev) => ({ ...prev, onboarded: true }));
  }, [audio]);

  const undoLast = useCallback(() => {
    if (!undoRef.current) return;
    try {
      const restored = deepMergeState(JSON.parse(undoRef.current) as Partial<KaizenState>);
      undoRef.current = null;
      setState(restored);
      audio.playClick();
      showToast('↺ Action undone');
    } catch {
      undoRef.current = null;
    }
  }, [audio, showToast]);

  const startNewDay = useCallback(() => {
    setState((prev) => {
      pushUndo(prev);
      return performRollover(prev, getTodayStr(), true);
    });
    audio.playChime();
    showToast('🌅 Fresh Kaizen day started!', true);
  }, [audio, pushUndo, showToast]);

  const toggleEnergyMode = useCallback(() => {
    audio.playClick();
    setState((prev) => {
      const energyMode = prev.energyMode === 'low' ? 'full' : 'low';
      showToast(
        energyMode === 'low'
          ? `🌿 Low-Energy Mode (${prev.preferences.lowEnergyTarget} XP target)`
          : `⚡ Full-Power Mode (${prev.preferences.fullPowerTarget} XP target)`,
      );
      return { ...prev, energyMode };
    });
  }, [audio, showToast]);

  const toggleRestShield = useCallback(() => {
    audio.playClick();
    setState((prev) => {
      const restDayToday = !prev.restDayToday;
      const today = getTodayStr();
      showToast(
        restDayToday ? '🛡️ Rest Day Shield active — streak protected' : 'Rest Day Shield off',
      );
      return {
        ...prev,
        restDayToday,
        dailyLog: {
          ...prev.dailyLog,
          [today]: { xp: prev.dailyXp, rest: restDayToday },
        },
      };
    });
  }, [audio, showToast]);

  const updatePreferences = useCallback(
    (patch: Partial<UserPreferences>) => {
      audio.playClick();
      setState((prev) => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          ...patch,
          fullPowerTarget: Math.max(10, Math.min(500, patch.fullPowerTarget ?? prev.preferences.fullPowerTarget)),
          lowEnergyTarget: Math.max(5, Math.min(300, patch.lowEnergyTarget ?? prev.preferences.lowEnergyTarget)),
          sparkMinutes: Math.max(1, Math.min(60, patch.sparkMinutes ?? prev.preferences.sparkMinutes)),
        },
      }));
      showToast('✨ Garden preferences saved');
    },
    [audio, showToast],
  );

  const waterBonsai = useCallback(() => {
    setWaterBurstTick((t) => t + 1);
    audio.playDrop();
    setState((prev) => {
      if (prev.wateredToday) {
        showToast('💧 Gentle mist for your Bonsai');
        return prev;
      }
      const { next, goalJustMet, leveledUpTo, evolvedBonsaiTo } = applyRewardsToState(prev, 10, 5);
      showToast('💧 Bonsai watered! +10 XP, +5 💎');
      notifyRewardFeedback(goalJustMet, leveledUpTo, evolvedBonsaiTo);
      return { ...next, wateredToday: true };
    });
  }, [audio, notifyRewardFeedback, showToast]);

  const rakeSand = useCallback(() => {
    audio.playRake();
    setState((prev) => ({ ...prev, sandPattern: (prev.sandPattern + 1) % 3 }));
  }, [audio]);

  const buyRelic = useCallback(
    (id: RelicId) => {
      const rel = RELICS.find((r) => r.id === id);
      if (!rel) return;
      setState((prev) => {
        if (prev.unlockedRelics[id]) return prev;
        if (prev.zenDrops < rel.cost) {
          showToast(`Need ${rel.cost} 💎 Zen Drops`);
          return prev;
        }
        audio.playEvolve();
        showToast(`✨ Relic Unlocked: ${rel.name}!`);
        return {
          ...prev,
          zenDrops: prev.zenDrops - rel.cost,
          unlockedRelics: { ...prev.unlockedRelics, [id]: true },
        };
      });
    },
    [audio, showToast],
  );

  // === HABITS CRUD ===
  const toggleHabit = useCallback(
    (id: string) => {
      audio.playChime();
      setState((prev) => {
        const habit = prev.habits.find((h) => h.id === id);
        if (!habit) return prev;
        const done = !habit.done;
        const habits = prev.habits.map((h) => (h.id === id ? { ...h, done } : h));
        const { next, goalJustMet, leveledUpTo, evolvedBonsaiTo } = applyRewardsToState(
          { ...prev, habits },
          done ? habit.xp : -habit.xp,
          done ? (habit.drops ?? 0) : -(habit.drops ?? 0),
        );
        const counters = { ...next.counters };
        const unlockedRelics = { ...next.unlockedRelics };
        if (habit.isAnchor) {
          counters.waters = Math.max(0, counters.waters + (done ? 1 : -1));
          if (done && !unlockedRelics.basin) {
            unlockedRelics.basin = true;
            showToast('✨ Relic Unlocked: Tsukubai Water Basin!');
          }
        }
        notifyRewardFeedback(goalJustMet, leveledUpTo, evolvedBonsaiTo);
        return { ...next, counters, unlockedRelics };
      });
    },
    [audio, notifyRewardFeedback, showToast],
  );

  const addHabit = useCallback(
    (title: string, xp = 10, drops = 5) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      audio.playClick();
      setState((prev) => ({
        ...prev,
        habits: [
          ...prev.habits,
          {
            id: `h-${Date.now()}`,
            title: trimmed,
            xp: Math.max(1, Math.min(200, xp)),
            drops: Math.max(0, Math.min(100, drops)),
            done: false,
          },
        ],
      }));
      showToast('Habit added');
    },
    [audio, showToast],
  );

  const editHabit = useCallback(
    (id: string, patch: { title?: string; xp?: number; drops?: number; isAnchor?: boolean }) => {
      audio.playClick();
      setState((prev) => {
        const habits = prev.habits.map((h) => {
          if (patch.isAnchor) {
            if (h.id === id) {
              return {
                ...h,
                title: patch.title?.trim() || h.title,
                xp: patch.xp !== undefined ? Math.max(1, Math.min(200, patch.xp)) : h.xp,
                drops: patch.drops !== undefined ? Math.max(0, Math.min(100, patch.drops)) : h.drops,
                isAnchor: true,
              };
            }
            return { ...h, isAnchor: false };
          }
          if (h.id !== id) return h;
          return {
            ...h,
            title: patch.title?.trim() || h.title,
            xp: patch.xp !== undefined ? Math.max(1, Math.min(200, patch.xp)) : h.xp,
            drops: patch.drops !== undefined ? Math.max(0, Math.min(100, patch.drops)) : h.drops,
          };
        });
        return { ...prev, habits };
      });
      showToast('Habit updated');
    },
    [audio, showToast],
  );

  const deleteHabit = useCallback(
    (id: string) => {
      setState((prev) => {
        if (prev.habits.length <= 1) {
          showToast('Keep at least one daily habit');
          return prev;
        }
        pushUndo(prev);
        const remaining = prev.habits.filter((h) => h.id !== id);
        if (!remaining.some((h) => h.isAnchor) && remaining[0]) {
          remaining[0] = { ...remaining[0], isAnchor: true };
        }
        return { ...prev, habits: remaining };
      });
      audio.playClick();
      showToast('Habit deleted', true);
    },
    [audio, pushUndo, showToast],
  );

  // === WEEKLY SCHEDULE CRUD ===
  const toggleScheduleToday = useCallback(
    (id: string) => {
      audio.playChime();
      setState((prev) => {
        const item = prev.schedule.find((s) => s.id === id);
        const xp = item?.xp ?? 15;
        const cur = prev.scheduleStatus[id] ?? { done: false, skipped: false };
        const done = !cur.done;
        const scheduleStatus = {
          ...prev.scheduleStatus,
          [id]: { done, skipped: done ? false : cur.skipped },
        };
        const { next, goalJustMet, leveledUpTo, evolvedBonsaiTo } = applyRewardsToState(
          { ...prev, scheduleStatus },
          done ? xp : -xp,
          done ? 5 : -5,
        );
        notifyRewardFeedback(goalJustMet, leveledUpTo, evolvedBonsaiTo);
        return next;
      });
    },
    [audio, notifyRewardFeedback],
  );

  const skipScheduleToday = useCallback(
    (id: string) => {
      audio.playClick();
      setState((prev) => {
        const cur = prev.scheduleStatus[id] ?? { done: false, skipped: false };
        const skipped = !cur.skipped;
        return {
          ...prev,
          scheduleStatus: {
            ...prev.scheduleStatus,
            [id]: { done: skipped ? false : cur.done, skipped },
          },
        };
      });
    },
    [audio],
  );

  const addWeeklyItem = useCallback(
    (title: string, time: string, days: number[], xp = 15, note = '') => {
      const trimmed = title.trim();
      if (!trimmed || days.length === 0) {
        showToast('Add a title and pick at least one day');
        return false;
      }
      audio.playClick();
      setState((prev) => ({
        ...prev,
        schedule: [
          ...prev.schedule,
          {
            id: `s-${Date.now()}`,
            title: trimmed,
            time: time.trim(),
            days,
            xp: Math.max(5, Math.min(150, xp)),
            note: note.trim() || undefined,
          },
        ],
      }));
      showToast('Weekly routine added');
      return true;
    },
    [audio, showToast],
  );

  const editWeeklyItem = useCallback(
    (
      id: string,
      patch: { title: string; time: string; days: number[]; xp: number; note?: string },
    ) => {
      const trimmed = patch.title.trim();
      if (!trimmed || patch.days.length === 0) {
        showToast('Routine needs a title and at least one day');
        return false;
      }
      audio.playClick();
      setState((prev) => ({
        ...prev,
        schedule: prev.schedule.map((s) =>
          s.id === id
            ? {
                ...s,
                title: trimmed,
                time: patch.time.trim(),
                days: patch.days,
                xp: Math.max(5, Math.min(150, patch.xp)),
                note: patch.note?.trim() || undefined,
              }
            : s,
        ),
      }));
      showToast('Weekly routine updated');
      return true;
    },
    [audio, showToast],
  );

  const deleteWeeklyItem = useCallback(
    (id: string) => {
      setState((prev) => {
        pushUndo(prev);
        return { ...prev, schedule: prev.schedule.filter((s) => s.id !== id) };
      });
      audio.playClick();
      showToast('Routine removed', true);
    },
    [audio, pushUndo, showToast],
  );

  // === ONE-OFF TASKS ===
  const addOneOffTask = useCallback(
    (title: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      audio.playClick();
      setState((prev) => ({
        ...prev,
        oneOffTasks: [{ id: `t-${Date.now()}`, title: trimmed, done: false }, ...prev.oneOffTasks],
      }));
    },
    [audio],
  );

  const toggleOneOffTask = useCallback(
    (id: string) => {
      audio.playChime();
      setState((prev) => {
        const task = prev.oneOffTasks.find((t) => t.id === id);
        if (!task) return prev;
        const done = !task.done;
        const oneOffTasks = prev.oneOffTasks.map((t) => (t.id === id ? { ...t, done } : t));
        const { next, goalJustMet, leveledUpTo, evolvedBonsaiTo } = applyRewardsToState(
          { ...prev, oneOffTasks },
          done ? 10 : -10,
          done ? 5 : -5,
        );
        notifyRewardFeedback(goalJustMet, leveledUpTo, evolvedBonsaiTo);
        return next;
      });
    },
    [audio, notifyRewardFeedback],
  );

  const deleteOneOffTask = useCallback(
    (id: string) => {
      setState((prev) => {
        pushUndo(prev);
        return { ...prev, oneOffTasks: prev.oneOffTasks.filter((t) => t.id !== id) };
      });
      audio.playClick();
      showToast('Task deleted', true);
    },
    [audio, pushUndo, showToast],
  );

  // === WALK & DINNER SMART CARDS ===
  const setWalkMode = useCallback(
    (mode: Exclude<WalkMode, null>) => {
      audio.playChime();
      setState((prev) => {
        const w = prev.walkToday;
        if (w.mode === mode) return prev;
        const weather = mode === 'standard' ? false : w.weather;
        const newXp = mode === 'walked' ? 15 + (weather ? 10 : 0) : 5;
        const diff = newXp - w.earnedXp;
        const counters = { ...prev.counters };
        const unlockedRelics = { ...prev.unlockedRelics };
        let counted = w.counted;

        if (mode === 'walked' && !counted) {
          counters.walks += 1;
          counted = true;
          if (counters.walks >= 3 && !unlockedRelics.palette) {
            unlockedRelics.palette = true;
            showToast('✨ Relic Unlocked: Watercolor Stone!');
          }
        } else if (mode !== 'walked' && counted) {
          counters.walks = Math.max(0, counters.walks - 1);
          counted = false;
        }

        const { next, goalJustMet, leveledUpTo, evolvedBonsaiTo } = applyRewardsToState(
          {
            ...prev,
            counters,
            unlockedRelics,
            walkToday: { mode, weather, earnedXp: newXp, counted },
          },
          diff,
          0,
          prev.skills.wild ? 'wild' : undefined,
          diff,
        );
        notifyRewardFeedback(goalJustMet, leveledUpTo, evolvedBonsaiTo);
        return next;
      });
    },
    [audio, notifyRewardFeedback, showToast],
  );

  const toggleWeatherBonus = useCallback(() => {
    audio.playClick();
    setState((prev) => {
      if (prev.walkToday.mode !== 'walked') return prev;
      const weather = !prev.walkToday.weather;
      const diff = weather ? 10 : -10;
      const { next, goalJustMet, leveledUpTo, evolvedBonsaiTo } = applyRewardsToState(
        {
          ...prev,
          walkToday: { ...prev.walkToday, weather, earnedXp: prev.walkToday.earnedXp + diff },
        },
        diff,
        0,
        prev.skills.wild ? 'wild' : undefined,
        diff,
      );
      notifyRewardFeedback(goalJustMet, leveledUpTo, evolvedBonsaiTo);
      return next;
    });
  }, [audio, notifyRewardFeedback]);

  const updateDinner = useCallback(
    (patch: {
      mode?: DinnerModeKey;
      kitchenReset?: boolean;
      cookedTogether?: boolean;
    }) => {
      audio.playChime();
      setState((prev) => {
        const d = { ...prev.dinnerToday, ...patch };
        const cfg = d.mode ? DINNER_MODES[d.mode] : null;
        const newXp = cfg
          ? cfg.xp + (d.kitchenReset ? 15 : 0) + (d.cookedTogether ? 10 : 0)
          : 0;
        const newDrops = cfg ? cfg.drops : 0;
        const newSkill = cfg ? cfg.skillXp : 0;
        const isHome = Boolean(cfg?.isHome);

        const counters = { ...prev.counters };
        const unlockedRelics = { ...prev.unlockedRelics };
        let countedHome = d.countedHome;

        if (isHome && !countedHome) {
          counters.homeDinners += 1;
          countedHome = true;
          if (counters.homeDinners >= 3 && !unlockedRelics.kettle) {
            unlockedRelics.kettle = true;
            showToast('✨ Relic Unlocked: Cast Iron Hearth Kettle!');
          }
        } else if (!isHome && countedHome) {
          counters.homeDinners = Math.max(0, counters.homeDinners - 1);
          countedHome = false;
        }

        const dx = newXp - d.earnedXp;
        const dd = newDrops - d.earnedDrops;
        const ds = newSkill - d.earnedSkillXp;

        const updated: KaizenState = {
          ...prev,
          counters,
          unlockedRelics,
          dinnerToday: {
            ...d,
            earnedXp: newXp,
            earnedDrops: newDrops,
            earnedSkillXp: newSkill,
            countedHome,
          },
        };
        const { next, goalJustMet, leveledUpTo, evolvedBonsaiTo } = applyRewardsToState(
          updated,
          dx,
          dd,
          prev.skills.hearth ? 'hearth' : undefined,
          ds,
        );
        notifyRewardFeedback(goalJustMet, leveledUpTo, evolvedBonsaiTo);
        return upsertDinnerHistory(next);
      });
    },
    [audio, notifyRewardFeedback, showToast],
  );

  const saveDinnerNote = useCallback(
    (note: string) => {
      audio.playClick();
      setState((prev) => {
        const updated = {
          ...prev,
          dinnerToday: { ...prev.dinnerToday, note: note.trim() },
        };
        showToast('Dinner note saved');
        return updated.dinnerToday.mode ? upsertDinnerHistory(updated) : updated;
      });
    },
    [audio, showToast],
  );

  // === HOBBY TREES & QUESTS CRUD ===
  const rollSpark = useCallback(() => {
    audio.playClick();
    setState((prev) => {
      const keys = Object.keys(prev.skills);
      if (keys.length === 0) return prev;
      const domain = keys[Math.floor(Math.random() * keys.length)];
      const quests = prev.skills[domain].quests;
      const index = quests.length > 0 ? Math.floor(Math.random() * quests.length) : 0;
      return { ...prev, spark: { domain, index } };
    });
  }, [audio]);

  const completeSpark = useCallback(() => {
    audio.playEvolve();
    setState((prev) => {
      const counters = { ...prev.counters, sparks: prev.counters.sparks + 1 };
      const { next, goalJustMet, leveledUpTo, evolvedBonsaiTo } = applyRewardsToState(
        { ...prev, counters },
        30,
        15,
        prev.spark.domain,
        30,
      );
      showToast('✨ Spark Quest Complete! +30 XP, +15 💎');
      notifyRewardFeedback(goalJustMet, leveledUpTo, evolvedBonsaiTo);
      return next;
    });
  }, [audio, notifyRewardFeedback, showToast]);

  const logHobby = useCallback(
    (skill: SkillKey, questLabel?: string) => {
      audio.playChime();
      setState((prev) => {
        const tree = prev.skills[skill];
        if (!tree) return prev;
        const { next, goalJustMet, leveledUpTo, evolvedBonsaiTo } = applyRewardsToState(
          prev,
          20,
          5,
          skill,
          20,
        );
        showToast(
          questLabel ? `✓ "${questLabel}" (+20 XP in ${tree.name})` : `+20 XP in ${tree.name}!`,
        );
        notifyRewardFeedback(goalJustMet, leveledUpTo, evolvedBonsaiTo);
        return next;
      });
    },
    [audio, notifyRewardFeedback, showToast],
  );

  const addSkillTree = useCallback(
    (name: string, icon: string, firstQuest: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const key = `custom_${Date.now()}`;
      audio.playChime();
      setState((prev) => ({
        ...prev,
        skills: {
          ...prev.skills,
          [key]: {
            name: trimmed,
            icon: icon.trim() || '🌱',
            xp: 0,
            quests: [firstQuest.trim() || `Spend 10 mindful minutes on ${trimmed}`],
          },
        },
      }));
      showToast(`✨ Added Hobby Tree: ${trimmed}`);
    },
    [audio, showToast],
  );

  const editSkillTree = useCallback(
    (key: SkillKey, name: string, icon: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      audio.playClick();
      setState((prev) => {
        const existing = prev.skills[key];
        if (!existing) return prev;
        return {
          ...prev,
          skills: {
            ...prev.skills,
            [key]: { ...existing, name: trimmed, icon: icon.trim() || existing.icon },
          },
        };
      });
      showToast('Skill tree updated');
    },
    [audio, showToast],
  );

  const deleteSkillTree = useCallback(
    (key: SkillKey) => {
      setState((prev) => {
        const keys = Object.keys(prev.skills);
        if (keys.length <= 1) {
          showToast('Keep at least one hobby tree');
          return prev;
        }
        pushUndo(prev);
        const skills = { ...prev.skills };
        delete skills[key];
        const remainingKeys = Object.keys(skills);
        const spark =
          prev.spark.domain === key ? { domain: remainingKeys[0], index: 0 } : prev.spark;
        return { ...prev, skills, spark };
      });
      audio.playClick();
      showToast('Hobby tree removed', true);
    },
    [audio, pushUndo, showToast],
  );

  const addQuest = useCallback(
    (skill: SkillKey, questText: string) => {
      const trimmed = questText.trim();
      if (!trimmed) return;
      audio.playClick();
      setState((prev) => {
        const tree = prev.skills[skill];
        if (!tree) return prev;
        return {
          ...prev,
          skills: {
            ...prev.skills,
            [skill]: { ...tree, quests: [...tree.quests, trimmed] },
          },
        };
      });
      showToast('Quest added');
    },
    [audio, showToast],
  );

  const editQuest = useCallback(
    (skill: SkillKey, index: number, newText: string) => {
      const trimmed = newText.trim();
      if (!trimmed) return;
      audio.playClick();
      setState((prev) => {
        const tree = prev.skills[skill];
        if (!tree || index < 0 || index >= tree.quests.length) return prev;
        const quests = tree.quests.map((q, i) => (i === index ? trimmed : q));
        return {
          ...prev,
          skills: { ...prev.skills, [skill]: { ...tree, quests } },
        };
      });
      showToast('Quest updated');
    },
    [audio, showToast],
  );

  const deleteQuest = useCallback(
    (skill: SkillKey, index: number) => {
      setState((prev) => {
        const tree = prev.skills[skill];
        if (!tree) return prev;
        if (tree.quests.length <= 1) {
          showToast('Each hobby tree needs at least 1 quest');
          return prev;
        }
        pushUndo(prev);
        const quests = tree.quests.filter((_, i) => i !== index);
        return {
          ...prev,
          skills: { ...prev.skills, [skill]: { ...tree, quests } },
        };
      });
      audio.playClick();
      showToast('Quest removed', true);
    },
    [audio, pushUndo, showToast],
  );

  const restoreJson = useCallback(
    (raw: string) => {
      try {
        const parsed = JSON.parse(raw) as Partial<KaizenState>;
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.habits)) {
          showToast('Invalid backup JSON');
          return;
        }
        audio.playEvolve();
        setState(deepMergeState(parsed));
        showToast('🌸 Backup restored!');
      } catch {
        showToast('Could not parse JSON');
      }
    },
    [audio, showToast],
  );

  const resetAllData = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    const fresh = createDefaultState();
    fresh.onboarded = true;
    setState(fresh);
    audio.playClick();
    showToast('🌱 Garden reset to fresh defaults');
  }, [audio, showToast]);

  return {
    state,
    toast,
    waterBurstTick,
    showToast,
    toggleTheme,
    dismissWelcome,
    undoLast,
    startNewDay,
    toggleEnergyMode,
    toggleRestShield,
    updatePreferences,
    waterBonsai,
    rakeSand,
    buyRelic,
    toggleHabit,
    addHabit,
    editHabit,
    deleteHabit,
    toggleScheduleToday,
    skipScheduleToday,
    addWeeklyItem,
    editWeeklyItem,
    deleteWeeklyItem,
    addOneOffTask,
    toggleOneOffTask,
    deleteOneOffTask,
    setWalkMode,
    toggleWeatherBonus,
    updateDinner,
    saveDinnerNote,
    rollSpark,
    completeSpark,
    logHobby,
    addSkillTree,
    editSkillTree,
    deleteSkillTree,
    addQuest,
    editQuest,
    deleteQuest,
    restoreJson,
    resetAllData,
  };
}
