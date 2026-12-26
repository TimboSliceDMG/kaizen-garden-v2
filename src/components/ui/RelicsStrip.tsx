import { RELICS } from '../../data/constants';
import type { CameraPresetId, RelicId } from '../../types/kaizen';

interface RelicsStripProps {
  unlockedRelics: Partial<Record<RelicId, boolean>>;
  onBuyRelic: (id: RelicId) => void;
  onFocusRelic: (preset: CameraPresetId, name: string) => void;
}

export function RelicsStrip({ unlockedRelics, onBuyRelic, onFocusRelic }: RelicsStripProps) {
  return (
    <div className="mt-3">
      <div
        className="mb-1.5 text-[0.78rem] font-bold"
        style={{ color: 'var(--text-muted)' }}
      >
        Garden Relics (Unlock via Milestones or Zen Drops; tap unlocked relics to zoom in)
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
        {RELICS.map((rel) => {
          const unlocked = Boolean(unlockedRelics[rel.id]);
          return (
            <div
              key={rel.id}
              onClick={() => {
                if (unlocked && rel.focusPreset) onFocusRelic(rel.focusPreset, rel.name);
              }}
              className={`flex flex-col items-center gap-0.5 rounded-lg border p-2 text-center text-[0.72rem] transition ${
                unlocked ? 'cursor-pointer hover:opacity-90' : 'border-dashed'
              }`}
              style={{
                borderColor: unlocked ? 'var(--secondary)' : 'var(--border)',
                background: unlocked ? 'var(--secondary-soft)' : 'var(--bg)',
              }}
              title={rel.description}
            >
              <span className="text-[1.2rem]">{rel.icon}</span>
              <strong className="leading-tight">{rel.name}</strong>
              {unlocked ? (
                <span className="text-[0.66rem] font-semibold" style={{ color: 'var(--secondary)' }}>
                  Unlocked ✓
                </span>
              ) : (
                <>
                  <span className="text-[0.64rem]" style={{ color: 'var(--text-muted)' }}>
                    {rel.hint}
                  </span>
                  <button
                    type="button"
                    className="kg-btn kg-btn-sm mt-1 px-2 py-0.5 text-[0.66rem]"
                    onClick={(e) => {
                      e.stopPropagation();
                      onBuyRelic(rel.id);
                    }}
                  >
                    💎 {rel.cost}
                  </button>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
