import { Check, Pencil, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { DAY_FULL, DAY_SHORT, WEEK_ORDER } from '../../data/constants';
import type { ScheduleItem, ScheduleStatusEntry } from '../../types/kaizen';

interface WeeklyViewProps {
  schedule: ScheduleItem[];
  scheduleStatus: Record<string, ScheduleStatusEntry>;
  onAdd: (title: string, time: string, days: number[], xp: number, note: string) => boolean;
  onEdit: (
    id: string,
    patch: { title: string; time: string; days: number[]; xp: number; note?: string },
  ) => boolean;
  onDelete: (id: string) => void;
  onToggleToday: (id: string) => void;
}

type DayFilter = 'all' | 'today' | number;

export function WeeklyView({
  schedule,
  scheduleStatus,
  onAdd,
  onEdit,
  onDelete,
  onToggleToday,
}: WeeklyViewProps) {
  const todayIdx = new Date().getDay();
  const [filter, setFilter] = useState<DayFilter>('all');

  // Add form state
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('Morning');
  const [xp, setXp] = useState(15);
  const [note, setNote] = useState('');
  const [selectedDays, setSelectedDays] = useState<number[]>([1]);

  // Edit routine state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editTime, setEditTime] = useState('');
  const [editXp, setEditXp] = useState(15);
  const [editNote, setEditNote] = useState('');
  const [editDays, setEditDays] = useState<number[]>([]);

  const toggleDayInList = (day: number, list: number[], setter: (v: number[]) => void) => {
    setter(list.includes(day) ? list.filter((d) => d !== day) : [...list, day]);
  };

  const startEditing = (item: ScheduleItem) => {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditTime(item.time);
    setEditXp(item.xp ?? 15);
    setEditNote(item.note ?? '');
    setEditDays([...item.days]);
  };

  const visibleDays: number[] =
    filter === 'all'
      ? [...WEEK_ORDER]
      : filter === 'today'
        ? [todayIdx]
        : [filter];

  return (
    <div>
      {/* Add Routine Card */}
      <div className="kg-card">
        <div className="kg-card-header">
          <div>
            <h2 className="font-serif-display m-0 text-[1.08rem] font-bold">
              Weekly Schedule Builder
            </h2>
            <p className="m-0 mt-0.5 text-[0.78rem]" style={{ color: 'var(--text-muted)' }}>
              Create recurring routines with custom times, XP rewards, and day patterns
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              className="kg-btn kg-btn-sm"
              onClick={() => setSelectedDays([1, 2, 3, 4, 5])}
            >
              Weekdays
            </button>
            <button
              type="button"
              className="kg-btn kg-btn-sm"
              onClick={() => setSelectedDays([6, 0])}
            >
              Weekends
            </button>
            <button
              type="button"
              className="kg-btn kg-btn-sm"
              onClick={() => setSelectedDays([1, 2, 3, 4, 5, 6, 0])}
            >
              Every Day
            </button>
          </div>
        </div>

        <form
          className="grid gap-2.5"
          onSubmit={(e) => {
            e.preventDefault();
            if (onAdd(title, time, selectedDays, xp, note)) {
              setTitle('');
              setNote('');
            }
          }}
        >
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[2fr_1fr_100px]">
            <input
              className="kg-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Routine title (e.g., Grocery Run, Guitar Practice)"
              required
            />
            <input
              className="kg-input"
              type="text"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              placeholder="Time (Morning / 7:30 PM)"
            />
            <input
              className="kg-input"
              type="number"
              min={5}
              max={150}
              value={xp}
              onChange={(e) => setXp(Number(e.target.value) || 15)}
              title="XP Reward"
              aria-label="XP Reward"
            />
          </div>

          <input
            className="kg-input"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional note or intention (e.g., bring reusable bags)"
          />

          <div className="flex flex-wrap items-center gap-2.5 text-[0.82rem]">
            {WEEK_ORDER.map((day) => (
              <label key={day} className="flex cursor-pointer items-center gap-1">
                <input
                  type="checkbox"
                  checked={selectedDays.includes(day)}
                  onChange={() => toggleDayInList(day, selectedDays, setSelectedDays)}
                />
                {DAY_SHORT[day]}
              </label>
            ))}
            <button className="kg-btn kg-btn-primary kg-btn-sm ml-auto" type="submit">
              ＋ Add Routine
            </button>
          </div>
        </form>
      </div>

      {/* Inline Editor Card when editing a routine */}
      {editingId && (
        <div
          className="kg-card"
          style={{ borderColor: 'var(--primary)', background: 'var(--primary-soft)' }}
        >
          <div className="kg-card-header">
            <h3 className="font-serif-display m-0 text-[1rem] font-bold">✏️ Edit Routine</h3>
            <button
              type="button"
              className="kg-btn kg-btn-sm"
              onClick={() => setEditingId(null)}
            >
              <X size={14} /> Cancel
            </button>
          </div>
          <form
            className="grid gap-2.5"
            onSubmit={(e) => {
              e.preventDefault();
              if (
                onEdit(editingId, {
                  title: editTitle,
                  time: editTime,
                  days: editDays,
                  xp: editXp,
                  note: editNote,
                })
              ) {
                setEditingId(null);
              }
            }}
          >
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-[2fr_1fr_100px]">
              <input
                className="kg-input"
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                required
              />
              <input
                className="kg-input"
                type="text"
                value={editTime}
                onChange={(e) => setEditTime(e.target.value)}
                placeholder="Time"
              />
              <input
                className="kg-input"
                type="number"
                min={5}
                max={150}
                value={editXp}
                onChange={(e) => setEditXp(Number(e.target.value) || 15)}
              />
            </div>
            <input
              className="kg-input"
              type="text"
              value={editNote}
              onChange={(e) => setEditNote(e.target.value)}
              placeholder="Optional note"
            />
            <div className="flex flex-wrap items-center gap-2.5 text-[0.82rem]">
              {WEEK_ORDER.map((day) => (
                <label key={day} className="flex cursor-pointer items-center gap-1">
                  <input
                    type="checkbox"
                    checked={editDays.includes(day)}
                    onChange={() => toggleDayInList(day, editDays, setEditDays)}
                  />
                  {DAY_SHORT[day]}
                </label>
              ))}
              <button className="kg-btn kg-btn-primary kg-btn-sm ml-auto" type="submit">
                <Check size={14} /> Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Day Filter Pills + Weekly Grid */}
      <div className="kg-card">
        <div className="mb-3.5 flex flex-wrap gap-1.5">
          <button
            type="button"
            className={`kg-btn kg-btn-sm rounded-full ${filter === 'all' ? 'kg-btn-primary' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Week ({schedule.length})
          </button>
          <button
            type="button"
            className={`kg-btn kg-btn-sm rounded-full ${filter === 'today' ? 'kg-btn-primary' : ''}`}
            onClick={() => setFilter('today')}
          >
            Today ({DAY_SHORT[todayIdx]})
          </button>
          {WEEK_ORDER.map((day) => (
            <button
              key={day}
              type="button"
              className={`kg-btn kg-btn-sm rounded-full ${filter === day ? 'kg-btn-primary' : ''}`}
              onClick={() => setFilter(day)}
            >
              {DAY_SHORT[day]}
            </button>
          ))}
        </div>

        <div
          className={`grid gap-3 ${
            visibleDays.length === 1
              ? 'grid-cols-1'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
          }`}
        >
          {visibleDays.map((day) => {
            const items = schedule.filter((s) => Array.isArray(s.days) && s.days.includes(day));
            const isToday = day === todayIdx;
            return (
              <div
                key={day}
                className="rounded-xl border p-3"
                style={{
                  background: 'var(--bg)',
                  borderColor: isToday ? 'var(--primary)' : 'var(--border)',
                }}
              >
                <div className="mb-2 flex items-center justify-between">
                  <strong className="font-serif-display">{DAY_FULL[day]}</strong>
                  <div className="flex items-center gap-1">
                    {isToday && <span className="kg-tag kg-tag-xp">Today</span>}
                    <span className="kg-tag">{items.length}</span>
                  </div>
                </div>
                {items.length > 0 ? (
                  items.map((it) => {
                    const todayDone = isToday && Boolean(scheduleStatus[it.id]?.done);
                    return (
                      <div
                        key={it.id}
                        className={`mb-1.5 flex items-start justify-between gap-2 rounded-lg border px-2.5 py-2 text-[0.8rem] ${
                          todayDone ? 'opacity-65' : ''
                        }`}
                        style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
                      >
                        <div className="min-w-0 flex-1">
                          <div className={todayDone ? 'line-through font-semibold' : 'font-semibold'}>
                            {it.title}
                          </div>
                          <div className="mt-0.5 flex flex-wrap gap-1">
                            {it.time && <span className="kg-tag">{it.time}</span>}
                            <span className="kg-tag kg-tag-xp">+{it.xp ?? 15} XP</span>
                          </div>
                          {it.note && (
                            <div
                              className="mt-1 text-[0.72rem]"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              {it.note}
                            </div>
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          {isToday && (
                            <button
                              type="button"
                              className={`kg-btn kg-btn-sm px-1.5 py-0.5 ${todayDone ? 'kg-btn-secondary' : ''}`}
                              title={todayDone ? 'Mark undone' : 'Complete today'}
                              onClick={() => onToggleToday(it.id)}
                            >
                              <Check size={12} />
                            </button>
                          )}
                          <button
                            type="button"
                            className="kg-btn kg-btn-sm px-1.5 py-0.5"
                            title="Edit routine"
                            onClick={() => startEditing(it)}
                          >
                            <Pencil size={12} />
                          </button>
                          <button
                            type="button"
                            className="kg-btn kg-btn-sm px-1.5 py-0.5"
                            title="Delete routine"
                            onClick={() => onDelete(it.id)}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-[0.78rem]" style={{ color: 'var(--text-muted)' }}>
                    Open day
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
