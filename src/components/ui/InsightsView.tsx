import { BONSAI_STAGES, getLevelProgress, getXpForLevel, RELICS } from '../../data/constants';
import type { KaizenState } from '../../types/kaizen';

interface InsightsViewProps {
  state: KaizenState;
}

export function InsightsView({ state }: InsightsViewProps) {
  const prog = getLevelProgress(state.totalXp);
  const mult = Math.pow(1.01, state.daysCompleted).toFixed(2);
  const relicsCount = Object.values(state.unlockedRelics).filter(Boolean).length;

  const stats = [
    { val: `Lv ${prog.level}`, label: prog.rankTitle },
    { val: String(state.daysCompleted), label: 'Days +1% Better' },
    { val: `${mult}x`, label: 'Compounding Factor' },
    { val: state.totalXp.toLocaleString(), label: 'Total XP Earned' },
    { val: String(state.counters.homeDinners), label: '🍳 Home Dinners' },
    { val: String(state.counters.walks), label: '🌲 Outdoor Walks' },
    { val: String(state.counters.sparks), label: '✨ Spark Quests' },
    { val: `${relicsCount}/${RELICS.length}`, label: '🏯 Relics Unlocked' },
  ];

  const now = new Date();
  const cells = Array.from({ length: 30 }, (_, idx) => {
    const offset = 29 - idx;
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate(),
    ).padStart(2, '0')}`;
    const entry = state.dailyLog[key];
    let cls = 'kg-heat-cell';
    let title = `${key}: 0 XP`;
    if (entry) {
      if (entry.rest) {
        cls += ' kg-heat-rest';
        title = `${key}: Rest Day Shield`;
      } else if (entry.xp >= 60) {
        cls += ' kg-heat-l3';
        title = `${key}: ${entry.xp} XP`;
      } else if (entry.xp >= 30) {
        cls += ' kg-heat-l2';
        title = `${key}: ${entry.xp} XP`;
      } else if (entry.xp > 0) {
        cls += ' kg-heat-l1';
        title = `${key}: ${entry.xp} XP`;
      }
    }
    return { key, day: d.getDate(), cls, title };
  });

  return (
    <div>
      <div className="kg-card">
        <div className="kg-card-header">
          <div>
            <h2 className="font-serif-display m-0 text-[1.08rem] font-bold">
              Lifetime Kaizen Stats
            </h2>
            <p className="m-0 mt-0.5 text-[0.78rem]" style={{ color: 'var(--text-muted)' }}>
              100-Level Kaizen Journey · Lv 100 requires {getXpForLevel(100).toLocaleString()} XP
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-xl border p-3.5 text-center"
              style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
            >
              <div
                className="font-serif-display text-[1.45rem] font-bold"
                style={{ color: 'var(--primary)' }}
              >
                {s.val}
              </div>
              <div className="mt-0.5 text-[0.76rem]" style={{ color: 'var(--text-muted)' }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 7-Stage Bonsai Evolution Milestones across 100 Levels */}
      <div className="kg-card">
        <div className="kg-card-header">
          <div>
            <h2 className="font-serif-display m-0 text-[1.08rem] font-bold">
              Bonsai Evolution Milestones (Lv 1 → Lv 100)
            </h2>
            <p className="m-0 mt-0.5 text-[0.78rem]" style={{ color: 'var(--text-muted)' }}>
              Your 3D Bonsai transforms across 7 botanical stages as your Kaizen level grows
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
          {BONSAI_STAGES.map((s) => {
            const reached = prog.level >= s.minLevel;
            const current = prog.bonsaiStage.stage === s.stage;
            return (
              <div
                key={s.stage}
                className="rounded-xl border p-2.5 text-center"
                style={{
                  borderColor: current
                    ? 'var(--primary)'
                    : reached
                      ? 'var(--secondary)'
                      : 'var(--border)',
                  background: current
                    ? 'var(--primary-soft)'
                    : reached
                      ? 'var(--secondary-soft)'
                      : 'var(--bg)',
                  opacity: reached ? 1 : 0.72,
                }}
              >
                <div className="text-[0.7rem] font-bold" style={{ color: 'var(--text-muted)' }}>
                  Stage {s.stage} · Lv {s.minLevel}
                </div>
                <div className="mt-0.5 text-[0.8rem] font-bold">{s.name}</div>
                <div className="mt-0.5 text-[0.68rem]" style={{ color: 'var(--text-muted)' }}>
                  {getXpForLevel(s.minLevel).toLocaleString()} XP
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="kg-card">
        <div className="kg-card-header">
          <div>
            <h2 className="font-serif-display m-0 text-[1.08rem] font-bold">
              30-Day Consistency Heatmap
            </h2>
            <p className="m-0 mt-0.5 text-[0.78rem]" style={{ color: 'var(--text-muted)' }}>
              Shaded by daily XP earned or Rest Day Shield
            </p>
          </div>
        </div>
        <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-10">
          {cells.map((cell) => (
            <div key={cell.key} className={cell.cls} title={cell.title}>
              {cell.day}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
