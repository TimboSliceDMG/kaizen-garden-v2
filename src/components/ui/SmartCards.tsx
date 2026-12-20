import { useEffect, useState } from 'react';
import { DINNER_MODE_KEYS, DINNER_MODES } from '../../data/constants';
import type {
  DinnerHistoryEntry,
  DinnerModeKey,
  DinnerToday,
  WalkMode,
  WalkToday,
} from '../../types/kaizen';

interface WalkQuestCardProps {
  walkToday: WalkToday;
  onSetWalk: (mode: Exclude<WalkMode, null>) => void;
  onToggleWeather: () => void;
}

export function WalkQuestCard({ walkToday, onSetWalk, onToggleWeather }: WalkQuestCardProps) {
  return (
    <div className="kg-card">
      <div className="kg-card-header">
        <div>
          <h2 className="font-serif-display m-0 text-[1.08rem] font-bold">
            🚶 Daily Walk / Commute Quest
          </h2>
          <p className="m-0 mt-0.5 text-[0.78rem]" style={{ color: 'var(--text-muted)' }}>
            Track movement &amp; outdoor resilience
          </p>
        </div>
        <span className="kg-tag kg-tag-xp">
          {walkToday.mode ? `Logged (+${walkToday.earnedXp} XP)` : 'Not logged'}
        </span>
      </div>

      <div className="mb-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onSetWalk('standard')}
          className="cursor-pointer rounded-xl border px-3 py-2.5 text-left transition"
          style={{
            borderColor: walkToday.mode === 'standard' ? 'var(--primary)' : 'var(--border)',
            background: walkToday.mode === 'standard' ? 'var(--primary-soft)' : 'var(--bg)',
            color: 'var(--text)',
          }}
        >
          <div className="text-[0.86rem] font-bold">🚗 Standard / Drive</div>
          <div className="text-[0.74rem]" style={{ color: 'var(--text-muted)' }}>
            +5 XP • Logged
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSetWalk('walked')}
          className="cursor-pointer rounded-xl border px-3 py-2.5 text-left transition"
          style={{
            borderColor: walkToday.mode === 'walked' ? 'var(--primary)' : 'var(--border)',
            background: walkToday.mode === 'walked' ? 'var(--primary-soft)' : 'var(--bg)',
            color: 'var(--text)',
          }}
        >
          <div className="text-[0.86rem] font-bold">🌲 Walked Outdoors</div>
          <div className="text-[0.74rem]" style={{ color: 'var(--text-muted)' }}>
            +15 XP • +15 Wild Skill
          </div>
        </button>
      </div>

      <button
        type="button"
        disabled={walkToday.mode !== 'walked'}
        onClick={onToggleWeather}
        className="cursor-pointer rounded-full border px-3 py-1.5 text-[0.76rem] font-semibold transition disabled:cursor-not-allowed disabled:opacity-45"
        style={{
          borderColor: walkToday.weather ? 'var(--warm)' : 'var(--border)',
          background: walkToday.weather ? 'var(--warm-soft)' : 'var(--bg)',
          color: walkToday.weather ? 'var(--warm)' : 'var(--text)',
        }}
      >
        ❄️ Braved the Weather (+10 XP)
      </button>
    </div>
  );
}

interface DinnerCardProps {
  dinnerToday: DinnerToday;
  dinnerHistory: DinnerHistoryEntry[];
  onUpdateDinner: (patch: {
    mode?: DinnerModeKey;
    kitchenReset?: boolean;
    cookedTogether?: boolean;
  }) => void;
  onSaveNote: (note: string) => void;
}

export function DinnerCard({
  dinnerToday,
  dinnerHistory,
  onUpdateDinner,
  onSaveNote,
}: DinnerCardProps) {
  const [note, setNote] = useState(dinnerToday.note);

  useEffect(() => {
    setNote(dinnerToday.note);
  }, [dinnerToday.note]);

  const recent = dinnerHistory.slice(0, 5);
  const disabled = !dinnerToday.mode;

  return (
    <div className="kg-card">
      <div className="kg-card-header">
        <div>
          <h2 className="font-serif-display m-0 text-[1.08rem] font-bold">🍳 Cooking Dinner</h2>
          <p className="m-0 mt-0.5 text-[0.78rem]" style={{ color: 'var(--text-muted)' }}>
            Guilt-free effort tiers for nourishing meals
          </p>
        </div>
        <span className="kg-tag kg-tag-xp">
          {dinnerToday.mode ? `Logged (+${dinnerToday.earnedXp} XP)` : 'Not logged'}
        </span>
      </div>

      <div className="mb-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {DINNER_MODE_KEYS.map((key) => {
          const cfg = DINNER_MODES[key];
          const active = dinnerToday.mode === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onUpdateDinner({ mode: key })}
              className="cursor-pointer rounded-xl border px-3 py-2.5 text-left transition"
              style={{
                borderColor: active ? 'var(--primary)' : 'var(--border)',
                background: active ? 'var(--primary-soft)' : 'var(--bg)',
                color: 'var(--text)',
              }}
            >
              <div className="text-[0.84rem] font-bold">{cfg.label}</div>
              <div className="text-[0.72rem]" style={{ color: 'var(--text-muted)' }}>
                {cfg.meta}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onUpdateDinner({ kitchenReset: !dinnerToday.kitchenReset })}
          className="cursor-pointer rounded-full border px-3 py-1.5 text-[0.76rem] font-semibold transition disabled:cursor-not-allowed disabled:opacity-45"
          style={{
            borderColor: dinnerToday.kitchenReset ? 'var(--warm)' : 'var(--border)',
            background: dinnerToday.kitchenReset ? 'var(--warm-soft)' : 'var(--bg)',
            color: dinnerToday.kitchenReset ? 'var(--warm)' : 'var(--text)',
          }}
        >
          🧼 Kitchen Reset (+15 XP)
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onUpdateDinner({ cookedTogether: !dinnerToday.cookedTogether })}
          className="cursor-pointer rounded-full border px-3 py-1.5 text-[0.76rem] font-semibold transition disabled:cursor-not-allowed disabled:opacity-45"
          style={{
            borderColor: dinnerToday.cookedTogether ? 'var(--warm)' : 'var(--border)',
            background: dinnerToday.cookedTogether ? 'var(--warm-soft)' : 'var(--bg)',
            color: dinnerToday.cookedTogether ? 'var(--warm)' : 'var(--text)',
          }}
        >
          🤝 Cooked Together (+10 XP)
        </button>
      </div>

      <form
        className="mb-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          onSaveNote(note);
        }}
      >
        <input
          className="kg-input"
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="What's for dinner tonight?"
        />
        <button className="kg-btn kg-btn-sm shrink-0" type="submit">
          Save
        </button>
      </form>

      {recent.length > 0 ? (
        <div>
          <div
            className="mb-1.5 text-[0.75rem] font-bold"
            style={{ color: 'var(--text-muted)' }}
          >
            Recent Dinners
          </div>
          <div className="flex flex-col gap-1.5">
            {recent.map((entry, idx) => (
              <div
                key={`${entry.date}-${idx}`}
                className="flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-[0.78rem]"
                style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
              >
                <strong>{entry.note || 'Dinner'}</strong>
                <span style={{ color: 'var(--text-muted)' }}>
                  {DINNER_MODES[entry.mode]?.label ?? entry.mode} • {entry.date}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-[0.76rem]" style={{ color: 'var(--text-muted)' }}>
          Your last 5 logged dinners appear here.
        </div>
      )}
    </div>
  );
}
