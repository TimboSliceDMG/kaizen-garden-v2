import type { ViewId } from '../../types/kaizen';

interface MobileNavProps {
  activeView: ViewId;
  onSwitchView: (view: ViewId) => void;
}

const MOBILE_ITEMS: { id: ViewId; label: string; icon: string }[] = [
  { id: 'today', label: 'Today', icon: '🌿' },
  { id: 'weekly', label: 'Weekly', icon: '📅' },
  { id: 'hobbies', label: 'Hobbies', icon: '🎨' },
  { id: 'insights', label: 'Insights', icon: '📊' },
  { id: 'settings', label: 'Backup', icon: '⚙️' },
];

export function MobileNav({ activeView, onSwitchView }: MobileNavProps) {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t px-1 pt-1.5 backdrop-blur-md md:hidden"
      style={{
        background: 'var(--header-bg)',
        borderColor: 'var(--border)',
        paddingBottom: 'calc(6px + env(safe-area-inset-bottom))',
      }}
      aria-label="Mobile Navigation"
    >
      {MOBILE_ITEMS.map((item) => {
        const active = activeView === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSwitchView(item.id)}
            className="flex cursor-pointer flex-col items-center gap-0.5 rounded-lg border-none px-0.5 py-1.5 text-[0.68rem] font-semibold transition"
            style={{
              background: active ? 'var(--primary-soft)' : 'transparent',
              color: active ? 'var(--primary)' : 'var(--text-muted)',
            }}
          >
            <span className="text-[1.15rem] leading-none">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
