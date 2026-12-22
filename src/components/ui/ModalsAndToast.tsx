import type { ToastMessage } from '../../types/kaizen';

interface WelcomeModalProps {
  open: boolean;
  onDismiss: () => void;
}

export function WelcomeModal({ open, onDismiss }: WelcomeModalProps) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ background: 'rgba(13, 21, 32, 0.62)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-title"
    >
      <div
        className="w-full max-w-[460px] rounded-2xl border p-5"
        style={{
          background: 'var(--surface)',
          borderColor: 'var(--border)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <h2 id="welcome-title" className="font-serif-display m-0 mb-2 text-xl font-bold">
          🌿 Welcome to Kaizen Garden
        </h2>
        <p className="m-0 mb-3 text-[0.88rem]" style={{ color: 'var(--text-muted)' }}>
          <strong>Kaizen</strong> means continuous, gentle improvement: just{' '}
          <strong>1% better every day</strong>. Start with one frictionless anchor (your morning
          glass of water), grow your interactive <strong>3D Kyoto Bonsai</strong> across 7 stages,
          and protect your peace with Low-Energy Mode and the Rest Day Shield.
        </p>
        <p className="m-0 mb-4 text-[0.82rem]" style={{ color: 'var(--text-muted)' }}>
          Everything is saved privately in your browser with portable JSON backups anytime, now
          featuring ambient Web Audio chimes and interactive 3D relics.
        </p>
        <button
          type="button"
          className="kg-btn kg-btn-primary w-full"
          onClick={onDismiss}
        >
          🌱 Start My Garden
        </button>
      </div>
    </div>
  );
}

interface ResetModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ResetModal({ open, onCancel, onConfirm }: ResetModalProps) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ background: 'rgba(13, 21, 32, 0.62)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-title"
    >
      <div
        className="w-full max-w-[460px] rounded-2xl border p-5"
        style={{
          background: 'var(--surface)',
          borderColor: 'var(--border)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <h2 id="reset-title" className="font-serif-display m-0 mb-2 text-xl font-bold">
          Reset All Garden Data?
        </h2>
        <p className="m-0 mb-4 text-[0.86rem]" style={{ color: 'var(--text-muted)' }}>
          This will permanently clear your XP, streaks, relics, habits, and history. Consider
          downloading a JSON backup first.
        </p>
        <div className="flex justify-end gap-2">
          <button type="button" className="kg-btn kg-btn-sm" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="kg-btn kg-btn-danger kg-btn-sm" onClick={onConfirm}>
            Yes, Reset Everything
          </button>
        </div>
      </div>
    </div>
  );
}

interface ToastProps {
  toast: ToastMessage | null;
  onUndo: () => void;
}

export function Toast({ toast, onUndo }: ToastProps) {
  if (!toast) return null;
  return (
    <div
      className="fixed bottom-[78px] left-1/2 z-[100] flex -translate-x-1/2 items-center gap-2.5 rounded-full px-4 py-2.5 text-[0.83rem] font-semibold md:bottom-6"
      style={{
        background: 'var(--text)',
        color: 'var(--bg)',
        boxShadow: 'var(--shadow-lg)',
      }}
      role="status"
      aria-live="polite"
    >
      <span>{toast.text}</span>
      {toast.allowUndo && (
        <button
          type="button"
          onClick={onUndo}
          className="cursor-pointer rounded-full border-none px-2.5 py-0.5 text-[0.74rem] font-bold text-white"
          style={{ background: 'var(--warm)' }}
        >
          Undo
        </button>
      )}
    </div>
  );
}
