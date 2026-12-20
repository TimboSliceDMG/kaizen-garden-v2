import { Moon, Sunrise, Sun, Volume2, VolumeX } from 'lucide-react';
import type { ThemeMode, ViewId } from '../../types/kaizen';

interface HeaderProps {
  activeView: ViewId;
  theme: ThemeMode;
  muted: boolean;
  gardenName: string;
  motto: string;
  onSwitchView: (view: ViewId) => void;
  onToggleTheme: () => void;
  onToggleMute: () => void;
  onNewDay: () => void;
}

const NAV_ITEMS: { id: ViewId; label: string; icon: string }[] = [
  { id: 'today', label: 'Today & Garden', icon: '🌿' },
  { id: 'weekly', label: 'Weekly Schedule', icon: '📅' },
  { id: 'hobbies', label: 'Hobby Trees', icon: '🎨' },
  { id: 'insights', label: 'Insights', icon: '📊' },
  { id: 'settings', label: 'Edit & Backup', icon: '⚙️' },
];

export function Header({
  activeView,
  theme,
  muted,
  gardenName,
  motto,
  onSwitchView,
  onToggleTheme,
  onToggleMute,
  onNewDay,
}: HeaderProps) {
  const formattedDate = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const isDark = theme === 'dark';

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md"
      style={{
        background: 'var(--header-bg)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="mx-auto max-w-[1180px] px-4 pb-2.5 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl text-lg shadow-md"
              style={{
                background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                color: isDark ? '#0d1520' : '#ffffff',
              }}
              aria-hidden="true"
            >
              🌿
            </div>
            <div>
              <h1 className="font-serif-display m-0 text-[1.2rem] font-bold leading-tight">
                {gardenName}
              </h1>
              <div className="text-[0.75rem]" style={{ color: 'var(--text-muted)' }}>
                {motto} • {formattedDate}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="kg-btn kg-btn-sm"
              onClick={onToggleMute}
              title={muted ? 'Unmute Zen Sounds' : 'Mute Zen Sounds'}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            >
              {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              <span className="hidden sm:inline">{muted ? 'Muted' : 'Sound'}</span>
            </button>
            <button
              type="button"
              className="kg-btn kg-btn-sm"
              onClick={onToggleTheme}
              title="Toggle Day / Night Theme"
            >
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
              <span>{isDark ? 'Day' : 'Night'}</span>
            </button>
            <button
              type="button"
              className="kg-btn kg-btn-sm"
              onClick={onNewDay}
              title="Start Fresh Day"
            >
              <Sunrise size={14} />
              <span>New Day</span>
            </button>
          </div>
        </div>

        <nav className="mt-3 hidden gap-2 md:flex" aria-label="Main Navigation">
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSwitchView(item.id)}
                className="cursor-pointer whitespace-nowrap rounded-xl border px-3.5 py-2 text-[0.84rem] font-semibold transition"
                style={{
                  background: active ? 'var(--primary)' : 'var(--surface)',
                  color: active ? (isDark ? '#0d1520' : '#ffffff') : 'var(--text-muted)',
                  borderColor: active ? 'var(--primary)' : 'var(--border)',
                }}
              >
                {item.icon} {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
