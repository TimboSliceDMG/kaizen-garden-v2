import { useState } from 'react';
import { DAY_FULL } from '../../data/constants';
import type { Habit, OneOffTask, ScheduleItem, ScheduleStatusEntry } from '../../types/kaizen';

interface HabitsCardProps {
  habits: Habit[];
  onToggleHabit: (id: string) => void;
  onAddHabit: (title: string) => void;
}

export function HabitsCard({ habits, onToggleHabit, onAddHabit }: HabitsCardProps) {
  const [text, setText] = useState('');

  return (
    <div className="kg-card">
      <div className="kg-card-header">
        <div>
          <h2 className="font-serif-display m-0 text-[1.08rem] font-bold">Kaizen Micro-Habits</h2>
          <p className="m-0 mt-0.5 text-[0.78rem]" style={{ color: 'var(--text-muted)' }}>
            Start with 1 glass of water — small daily wins compound
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {habits.map((h) => (
          <div
            key={h.id}
            className={`flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 transition ${
              h.done ? 'kg-task-done opacity-60' : ''
            }`}
            style={{
              borderColor: h.isAnchor ? 'var(--primary)' : 'var(--border)',
              background: h.isAnchor ? 'var(--primary-soft)' : 'var(--bg)',
            }}
          >
            <button
              type="button"
              className="flex flex-1 cursor-pointer items-start gap-2.5 border-none bg-transparent p-0 text-left"
              style={{ color: 'var(--text)' }}
              onClick={() => onToggleHabit(h.id)}
            >
              <span className="kg-check-box">{h.done ? '✓' : ''}</span>
              <span>
                <span className="kg-task-title block text-[0.88rem] font-semibold">{h.title}</span>
                <span className="mt-1 flex flex-wrap gap-1">
                  {h.isAnchor && <span className="kg-tag kg-tag-anchor">#1 Kaizen Anchor</span>}
                  <span className="kg-tag kg-tag-xp">+{h.xp} XP</span>
                  {h.drops ? <span className="kg-tag">+{h.drops} 💎</span> : null}
                </span>
              </span>
            </button>
          </div>
        ))}
      </div>

      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          onAddHabit(text);
          setText('');
        }}
      >
        <input
          className="kg-input"
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a tiny daily habit..."
          required
        />
        <button className="kg-btn kg-btn-secondary kg-btn-sm shrink-0" type="submit">
          ＋ Add
        </button>
      </form>
    </div>
  );
}

interface TodayScheduleCardProps {
  schedule: ScheduleItem[];
  scheduleStatus: Record<string, ScheduleStatusEntry>;
  onToggle: (id: string) => void;
  onSkip: (id: string) => void;
}

export function TodayScheduleCard({
  schedule,
  scheduleStatus,
  onToggle,
  onSkip,
}: TodayScheduleCardProps) {
  const todayIdx = new Date().getDay();
  const todaySched = schedule.filter((s) => Array.isArray(s.days) && s.days.includes(todayIdx));

  return (
    <div className="kg-card">
      <div className="kg-card-header">
        <div>
          <h2 className="font-serif-display m-0 text-[1.08rem] font-bold">
            Today&apos;s Scheduled Routines
          </h2>
          <p className="m-0 mt-0.5 text-[0.78rem]" style={{ color: 'var(--text-muted)' }}>
            Scheduled for {DAY_FULL[todayIdx]}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {todaySched.length > 0 ? (
          todaySched.map((s) => {
            const st = scheduleStatus[s.id] ?? { done: false, skipped: false };
            return (
              <div
                key={s.id}
                className={`flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 transition ${
                  st.done ? 'kg-task-done opacity-60' : ''
                } ${st.skipped ? 'border-dashed opacity-55' : ''}`}
                style={{
                  borderColor: 'var(--border)',
                  background: 'var(--bg)',
                }}
              >
                <button
                  type="button"
                  className="flex flex-1 cursor-pointer items-start gap-2.5 border-none bg-transparent p-0 text-left"
                  style={{ color: 'var(--text)' }}
                  onClick={() => onToggle(s.id)}
                >
                  <span className="kg-check-box">{st.done ? '✓' : ''}</span>
                  <span>
                    <span className="kg-task-title block text-[0.88rem] font-semibold">
                      {s.title}
                    </span>
                    <span className="mt-1 flex flex-wrap gap-1">
                      {s.time && <span className="kg-tag">{s.time}</span>}
                      <span className="kg-tag kg-tag-xp">+{s.xp ?? 15} XP</span>
                      {st.skipped && <span className="kg-tag kg-tag-warm">Skipped Today</span>}
                    </span>
                    {s.note && (
                      <span
                        className="mt-0.5 block text-[0.72rem]"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {s.note}
                      </span>
                    )}
                  </span>
                </button>
                <button type="button" className="kg-btn kg-btn-sm" onClick={() => onSkip(s.id)}>
                  {st.skipped ? 'Undo' : 'Skip'}
                </button>
              </div>
            );
          })
        ) : (
          <div className="text-[0.82rem]" style={{ color: 'var(--text-muted)' }}>
            No recurring routines scheduled for {DAY_FULL[todayIdx]}.
          </div>
        )}
      </div>
    </div>
  );
}

interface OneOffTasksCardProps {
  tasks: OneOffTask[];
  onAdd: (title: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function OneOffTasksCard({ tasks, onAdd, onToggle, onDelete }: OneOffTasksCardProps) {
  const [text, setText] = useState('');

  return (
    <div className="kg-card">
      <div className="kg-card-header">
        <h2 className="font-serif-display m-0 text-[1.08rem] font-bold">One-Off Tasks</h2>
      </div>

      <form
        className="mb-2.5 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          onAdd(text);
          setText('');
        }}
      >
        <input
          className="kg-input"
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a task for today..."
          required
        />
        <button className="kg-btn kg-btn-primary kg-btn-sm shrink-0" type="submit">
          ＋ Add
        </button>
      </form>

      <div className="flex flex-col gap-2">
        {tasks.length > 0 ? (
          tasks.map((t) => (
            <div
              key={t.id}
              className={`flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 transition ${
                t.done ? 'kg-task-done opacity-60' : ''
              }`}
              style={{ borderColor: 'var(--border)', background: 'var(--bg)' }}
            >
              <button
                type="button"
                className="flex flex-1 cursor-pointer items-start gap-2.5 border-none bg-transparent p-0 text-left"
                style={{ color: 'var(--text)' }}
                onClick={() => onToggle(t.id)}
              >
                <span className="kg-check-box">{t.done ? '✓' : ''}</span>
                <span>
                  <span className="kg-task-title block text-[0.88rem] font-semibold">
                    {t.title}
                  </span>
                  <span className="mt-1 flex flex-wrap gap-1">
                    <span className="kg-tag kg-tag-xp">+10 XP</span>
                  </span>
                </span>
              </button>
              <button
                type="button"
                className="kg-btn kg-btn-sm"
                aria-label="Delete task"
                onClick={() => onDelete(t.id)}
              >
                ✕
              </button>
            </div>
          ))
        ) : (
          <div className="text-[0.8rem]" style={{ color: 'var(--text-muted)' }}>
            No one-off tasks yet.
          </div>
        )}
      </div>
    </div>
  );
}
