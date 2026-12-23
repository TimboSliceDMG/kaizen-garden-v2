import { describe, expect, it } from 'vitest';
import {
  createDefaultState,
  getLevelProgress,
  getSkillLevelProgress,
  getXpForLevel,
  MAX_LEVEL,
} from './constants';
import { deepMergeState, performRollover } from './statePersistence';

describe('Kaizen Garden progression math', () => {
  it('computes monotonically increasing level XP thresholds', () => {
    expect(getXpForLevel(1)).toBe(0);
    expect(getXpForLevel(2)).toBeGreaterThan(0);
    expect(getXpForLevel(50)).toBeGreaterThan(getXpForLevel(10));
    expect(getXpForLevel(MAX_LEVEL)).toBeGreaterThan(getXpForLevel(50));
    expect(getXpForLevel(999)).toBe(getXpForLevel(MAX_LEVEL));
  });

  it('clamps negative XP and caps progress at MAX_LEVEL', () => {
    const neg = getLevelProgress(-50);
    expect(neg.level).toBe(1);
    expect(neg.xpIntoLevel).toBe(0);
    expect(neg.bonsaiStage.stage).toBe(1);

    const max = getLevelProgress(getXpForLevel(MAX_LEVEL) + 10_000);
    expect(max.level).toBe(MAX_LEVEL);
    expect(max.nextLevelXp).toBeNull();
    expect(max.progressPct).toBe(100);
    expect(max.bonsaiStage.stage).toBe(7);
  });

  it('tracks hobby skill tree progress accurately', () => {
    const start = getSkillLevelProgress(0);
    expect(start.level).toBe(1);
    expect(start.pct).toBe(0);

    const mid = getSkillLevelProgress(120);
    expect(mid.level).toBeGreaterThan(1);
    expect(mid.pct).toBeGreaterThanOrEqual(0);
    expect(mid.pct).toBeLessThanOrEqual(100);
  });
});

describe('Kaizen Garden state persistence & daily rollover', () => {
  it('upgrades schema v2 saves by preserving custom skills and adding sound/mind trees', () => {
    const merged = deepMergeState({
      schemaVersion: 2,
      totalXp: 250,
      skills: {
        craft: { name: 'Studio Craft', icon: '🎨', xp: 80, quests: ['Sketch 10 mins'] },
      },
      spark: { domain: 'nonexistent', index: 2 },
    });

    expect(merged.schemaVersion).toBe(3);
    expect(merged.skills.craft.name).toBe('Studio Craft');
    expect(merged.skills.craft.xp).toBe(80);
    expect(merged.skills.sound).toBeDefined();
    expect(merged.skills.mind).toBeDefined();
    expect(merged.spark.domain).toBe('craft');
  });

  it('resets daily flags on rollover while preserving streak when daily goal or anchor habit is met', () => {
    const prev = createDefaultState();
    prev.streak = 4;
    prev.daysCompleted = 10;
    prev.dailyXp = 45;
    prev.wateredToday = true;
    prev.habits[0].done = true; // anchor habit done
    prev.oneOffTasks = [
      { id: 't1', title: 'Done task', done: true },
      { id: 't2', title: 'Carry over', done: false },
    ];

    const rolled = performRollover(prev, '2026-12-24', true);
    expect(rolled.lastDate).toBe('2026-12-24');
    expect(rolled.streak).toBe(5);
    expect(rolled.daysCompleted).toBe(11);
    expect(rolled.dailyXp).toBe(0);
    expect(rolled.wateredToday).toBe(false);
    expect(rolled.habits.every((h) => !h.done)).toBe(true);
    expect(rolled.oneOffTasks).toHaveLength(1);
    expect(rolled.oneOffTasks[0].id).toBe('t2');
  });

  it('resets streak to 0 when neither goal, rest day, nor anchor habit was completed', () => {
    const prev = createDefaultState();
    prev.streak = 6;
    const rolled = performRollover(prev, '2026-12-24', false);
    expect(rolled.streak).toBe(0);
  });
});
