import { getLevelProgress } from '../../data/constants';
import type { KaizenState } from '../../types/kaizen';

interface StatusBarProps {
  state: KaizenState;
  onToggleEnergy: () => void;
  onToggleRest: () => void;
}

export function StatusBar({ state, onToggleEnergy, onToggleRest }: StatusBarProps) {
  const prog = getLevelProgress(state.totalXp);
  const target =
    state.energyMode === 'low'
      ? state.preferences.lowEnergyTarget
      : state.preferences.fullPowerTarget;
  const pct = Math.min(100, Math.round((state.dailyXp / target) * 100));
  const circ = 169.65;
  const offset = circ - (circ * pct) / 100;

  return (
    <div className="kg-card flex flex-col gap-3 px-[18px] py-3.5">
      <div className="flex flex-wrap items-center justify-between gap-3.5">
        <div className="flex items-center gap-3.5">
          <div className="relative h-16 w-16 shrink-0" aria-label="Daily 1% Progress">
            <svg width="64" height="64" viewBox="0 0 64 64">
              <circle
                cx="32"
                cy="32"
                r="27"
                fill="none"
                stroke="var(--surface-subtle)"
                strokeWidth="6"
              />
              <circle
                cx="32"
                cy="32"
                r="27"
                fill="none"
                stroke="var(--primary)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={offset.toFixed(2)}
                transform="rotate(-90 32 32)"
                style={{ transition: 'stroke-dashoffset 0.35s ease' }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center text-[0.8rem] font-bold">
              {pct}%
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[0.98rem] font-bold">
                Lv {prog.level} / {prog.maxLevel} · {prog.rankTitle}
              </span>
              <span className="kg-tag kg-tag-xp">
                🌳 Stage {prog.bonsaiStage.stage}: {prog.bonsaiStage.name}
              </span>
            </div>
            <div className="mt-0.5 text-[0.76rem]" style={{ color: 'var(--text-muted)' }}>
              {state.dailyXp} / {target} XP today •{' '}
              {prog.nextLevelXp !== null
                ? `${prog.xpForNextLevel - prog.xpIntoLevel} XP to Lv ${prog.level + 1}`
                : 'Max Kaizen Mastery Achieved 🌸'}
              {prog.nextBonsaiStage &&
                ` • Next Bonsai Stage at Lv ${prog.nextBonsaiStage.minLevel}`}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="kg-pill kg-pill-primary">
            {Math.pow(1.01, state.daysCompleted).toFixed(2)}x
          </span>
          <span className="kg-pill kg-pill-warm">{state.streak}🔥 Streak</span>
          <span className="kg-pill kg-pill-secondary">💎 {state.zenDrops} Drops</span>
          <button
            type="button"
            className={`kg-btn kg-btn-sm ${state.energyMode === 'low' ? 'kg-btn-secondary' : ''}`}
            onClick={onToggleEnergy}
          >
            {state.energyMode === 'low'
              ? `🌿 Low-Energy (${state.preferences.lowEnergyTarget} XP)`
              : `⚡ Full-Power (${state.preferences.fullPowerTarget} XP)`}
          </button>
          <button
            type="button"
            className={`kg-btn kg-btn-sm ${state.restDayToday ? 'kg-btn-warm' : ''}`}
            onClick={onToggleRest}
          >
            {state.restDayToday ? '🛡️ Rest Shield: Active' : '🛡️ Rest Shield: Off'}
          </button>
        </div>
      </div>

      {/* 100-Level XP Progress Bar */}
      <div>
        <div
          className="mb-1 flex justify-between text-[0.7rem] font-semibold"
          style={{ color: 'var(--text-muted)' }}
        >
          <span>
            Level {prog.level} Progress ({prog.progressPct}%)
          </span>
          <span>
            {state.totalXp.toLocaleString()} Total XP
            {prog.nextLevelXp !== null ? ` / ${prog.nextLevelXp.toLocaleString()} XP` : ''}
          </span>
        </div>
        <div
          className="h-2 w-full overflow-hidden rounded-full"
          style={{ background: 'var(--surface-subtle)' }}
        >
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${prog.progressPct}%`,
              background: 'linear-gradient(90deg, var(--primary), var(--secondary))',
            }}
          />
        </div>
      </div>
    </div>
  );
}
