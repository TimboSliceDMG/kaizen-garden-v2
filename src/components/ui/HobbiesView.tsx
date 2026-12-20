import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { getSkillLevelProgress } from '../../data/constants';
import type { KaizenState, SkillKey } from '../../types/kaizen';

interface HobbiesViewProps {
  state: KaizenState;
  timerFormatted: string;
  timerRunning: boolean;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onRollSpark: () => void;
  onCompleteSpark: () => void;
  onLogHobby: (skill: SkillKey, questLabel?: string) => void;
  onAddSkillTree: (name: string, icon: string, firstQuest: string) => void;
  onEditSkillTree: (key: SkillKey, name: string, icon: string) => void;
  onDeleteSkillTree: (key: SkillKey) => void;
  onAddQuest: (skill: SkillKey, questText: string) => void;
  onEditQuest: (skill: SkillKey, index: number, newText: string) => void;
  onDeleteQuest: (skill: SkillKey, index: number) => void;
}

export function HobbiesView({
  state,
  timerFormatted,
  timerRunning,
  onToggleTimer,
  onResetTimer,
  onRollSpark,
  onCompleteSpark,
  onLogHobby,
  onAddSkillTree,
  onEditSkillTree,
  onDeleteSkillTree,
  onAddQuest,
  onEditQuest,
  onDeleteQuest,
}: HobbiesViewProps) {
  const skillKeys = Object.keys(state.skills);
  const domKey: SkillKey = state.skills[state.spark.domain]
    ? state.spark.domain
    : skillKeys[0] ?? 'craft';
  const dom = state.skills[domKey];
  const questText = dom?.quests[state.spark.index % Math.max(1, dom.quests.length)] ?? 'Take 10 mindful minutes';

  // Add new Hobby Tree form
  const [showAddTree, setShowAddTree] = useState(false);
  const [newTreeName, setNewTreeName] = useState('');
  const [newTreeIcon, setNewTreeIcon] = useState('🌱');
  const [newTreeQuest, setNewTreeQuest] = useState('');

  // Inline edit Hobby Tree header
  const [editingTreeKey, setEditingTreeKey] = useState<string | null>(null);
  const [editTreeName, setEditTreeName] = useState('');
  const [editTreeIcon, setEditTreeIcon] = useState('');

  // Inline add/edit Quests per tree
  const [newQuestDrafts, setNewQuestDrafts] = useState<Record<string, string>>({});
  const [editingQuest, setEditingQuest] = useState<{ skill: string; index: number } | null>(null);
  const [editQuestText, setEditQuestText] = useState('');

  return (
    <div>
      {/* Spark Quest Focus Timer */}
      <div className="kg-card">
        <div className="kg-card-header">
          <div>
            <h2 className="font-serif-display m-0 text-[1.08rem] font-bold">
              ✨ {state.preferences.sparkMinutes}-Min Spark Quest
            </h2>
            <p className="m-0 mt-0.5 text-[0.78rem]" style={{ color: 'var(--text-muted)' }}>
              Beat inertia with a tiny, joyful creative sprint (customize timer length in Edit &amp; Backup)
            </p>
          </div>
          {dom && (
            <span className="kg-pill kg-pill-primary">
              {dom.icon} {dom.name}
            </span>
          )}
        </div>

        <div className="mb-1 text-[1.05rem] font-bold">{questText}</div>
        <div
          className="font-mono-timer my-2 text-[2rem] font-bold tracking-wider"
          style={{ color: 'var(--primary)' }}
        >
          {timerFormatted}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="kg-btn kg-btn-primary kg-btn-sm" onClick={onToggleTimer}>
            {timerRunning ? '⏸ Pause Timer' : '▶ Start Timer'}
          </button>
          <button type="button" className="kg-btn kg-btn-sm" onClick={onResetTimer}>
            ↺ Reset
          </button>
          <button type="button" className="kg-btn kg-btn-sm" onClick={onRollSpark}>
            🎲 Roll New Spark
          </button>
          <button type="button" className="kg-btn kg-btn-warm kg-btn-sm" onClick={onCompleteSpark}>
            ✓ Complete Spark (+30 XP)
          </button>
        </div>
      </div>

      {/* Hobby Trees Header & Add New Tree */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-serif-display m-0 text-[1.15rem] font-bold">
            Hobby Skill Trees ({skillKeys.length})
          </h2>
          <p className="m-0 text-[0.78rem]" style={{ color: 'var(--text-muted)' }}>
            Add, rename, or remove trees and customize your own quests (each tree levels 1 → 100)
          </p>
        </div>
        <button
          type="button"
          className="kg-btn kg-btn-secondary kg-btn-sm"
          onClick={() => setShowAddTree((v) => !v)}
        >
          <Plus size={14} />
          <span>{showAddTree ? 'Close Form' : 'New Hobby Tree'}</span>
        </button>
      </div>

      {showAddTree && (
        <form
          className="kg-card grid gap-2.5 sm:grid-cols-[80px_1fr_1.4fr_auto]"
          onSubmit={(e) => {
            e.preventDefault();
            if (!newTreeName.trim()) return;
            onAddSkillTree(newTreeName, newTreeIcon, newTreeQuest);
            setNewTreeName('');
            setNewTreeIcon('🌱');
            setNewTreeQuest('');
            setShowAddTree(false);
          }}
        >
          <input
            className="kg-input text-center"
            type="text"
            value={newTreeIcon}
            onChange={(e) => setNewTreeIcon(e.target.value)}
            placeholder="Icon"
            aria-label="Tree emoji icon"
          />
          <input
            className="kg-input"
            type="text"
            value={newTreeName}
            onChange={(e) => setNewTreeName(e.target.value)}
            placeholder="Hobby Tree Name (e.g., Photography)"
            required
          />
          <input
            className="kg-input"
            type="text"
            value={newTreeQuest}
            onChange={(e) => setNewTreeQuest(e.target.value)}
            placeholder="First 10-min quest (optional)"
          />
          <button type="submit" className="kg-btn kg-btn-primary kg-btn-sm">
            Create Tree
          </button>
        </form>
      )}

      {/* Skill Trees Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {skillKeys.map((key) => {
          const sk = state.skills[key];
          const prog = getSkillLevelProgress(sk.xp);
          const isEditingHeader = editingTreeKey === key;

          return (
            <div key={key} className="kg-card mb-0 flex flex-col">
              <div className="kg-card-header">
                {isEditingHeader ? (
                  <div className="flex w-full items-center gap-1.5">
                    <input
                      className="kg-input w-12 px-2 py-1 text-center"
                      value={editTreeIcon}
                      onChange={(e) => setEditTreeIcon(e.target.value)}
                    />
                    <input
                      className="kg-input flex-1 py-1"
                      value={editTreeName}
                      onChange={(e) => setEditTreeName(e.target.value)}
                    />
                    <button
                      type="button"
                      className="kg-btn kg-btn-primary kg-btn-sm px-2"
                      onClick={() => {
                        onEditSkillTree(key, editTreeName, editTreeIcon);
                        setEditingTreeKey(null);
                      }}
                      aria-label="Save tree"
                    >
                      <Check size={14} />
                    </button>
                    <button
                      type="button"
                      className="kg-btn kg-btn-sm px-2"
                      onClick={() => setEditingTreeKey(null)}
                      aria-label="Cancel"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <>
                    <h3 className="font-serif-display m-0 text-[1rem] font-bold">
                      {sk.icon} {sk.name}
                    </h3>
                    <div className="flex items-center gap-1">
                      <span className="kg-tag kg-tag-xp">Lv {prog.level}</span>
                      <button
                        type="button"
                        className="kg-btn kg-btn-sm px-1.5 py-1"
                        title="Rename tree"
                        onClick={() => {
                          setEditingTreeKey(key);
                          setEditTreeName(sk.name);
                          setEditTreeIcon(sk.icon);
                        }}
                      >
                        <Pencil size={12} />
                      </button>
                      {skillKeys.length > 1 && (
                        <button
                          type="button"
                          className="kg-btn kg-btn-sm px-1.5 py-1"
                          title="Delete tree"
                          onClick={() => onDeleteSkillTree(key)}
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>

              <div
                className="flex justify-between text-[0.75rem]"
                style={{ color: 'var(--text-muted)' }}
              >
                <span>{sk.xp.toLocaleString()} XP total</span>
                <span>
                  {prog.level >= 100
                    ? 'Max Lv 100 🌸'
                    : `${prog.xpNeeded - prog.xpIntoLevel} XP to Lv ${prog.level + 1}`}
                </span>
              </div>
              <div
                className="my-2 mb-3 h-2 overflow-hidden rounded-full"
                style={{ background: 'var(--surface-subtle)' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${prog.pct}%`,
                    background: 'linear-gradient(90deg, var(--primary), var(--secondary))',
                  }}
                />
              </div>

              {/* Quests List (Complete, Edit, Delete) */}
              <div className="mb-3 flex flex-1 flex-col gap-1.5">
                {sk.quests.map((q, idx) => {
                  const isEditingThis =
                    editingQuest?.skill === key && editingQuest.index === idx;
                  return (
                    <div
                      key={`${key}-q-${idx}`}
                      className="flex items-center justify-between gap-1.5 rounded-lg border px-2.5 py-1.5 text-[0.78rem]"
                      style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
                    >
                      {isEditingThis ? (
                        <div className="flex w-full items-center gap-1">
                          <input
                            className="kg-input py-1 text-[0.78rem]"
                            value={editQuestText}
                            onChange={(e) => setEditQuestText(e.target.value)}
                          />
                          <button
                            type="button"
                            className="kg-btn kg-btn-primary kg-btn-sm px-1.5"
                            onClick={() => {
                              onEditQuest(key, idx, editQuestText);
                              setEditingQuest(null);
                            }}
                          >
                            <Check size={12} />
                          </button>
                          <button
                            type="button"
                            className="kg-btn kg-btn-sm px-1.5"
                            onClick={() => setEditingQuest(null)}
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ) : (
                        <>
                          <span className="flex-1 leading-snug">{q}</span>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              className="kg-btn kg-btn-secondary kg-btn-sm px-2 py-0.5 text-[0.68rem]"
                              title="Complete this quest (+20 XP)"
                              onClick={() => onLogHobby(key, q)}
                            >
                              +20
                            </button>
                            <button
                              type="button"
                              className="kg-btn kg-btn-sm px-1.5 py-0.5"
                              title="Edit quest"
                              onClick={() => {
                                setEditingQuest({ skill: key, index: idx });
                                setEditQuestText(q);
                              }}
                            >
                              <Pencil size={11} />
                            </button>
                            {sk.quests.length > 1 && (
                              <button
                                type="button"
                                className="kg-btn kg-btn-sm px-1.5 py-0.5"
                                title="Delete quest"
                                onClick={() => onDeleteQuest(key, idx)}
                              >
                                <Trash2 size={11} />
                              </button>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Add Quest Inline */}
              <form
                className="mb-2.5 flex gap-1.5"
                onSubmit={(e) => {
                  e.preventDefault();
                  const draft = (newQuestDrafts[key] ?? '').trim();
                  if (!draft) return;
                  onAddQuest(key, draft);
                  setNewQuestDrafts((prev) => ({ ...prev, [key]: '' }));
                }}
              >
                <input
                  className="kg-input py-1.5 text-[0.78rem]"
                  type="text"
                  value={newQuestDrafts[key] ?? ''}
                  onChange={(e) =>
                    setNewQuestDrafts((prev) => ({ ...prev, [key]: e.target.value }))
                  }
                  placeholder="Add custom quest..."
                />
                <button type="submit" className="kg-btn kg-btn-sm shrink-0 px-2.5">
                  ＋
                </button>
              </form>

              <button
                type="button"
                className="kg-btn kg-btn-primary kg-btn-sm w-full"
                onClick={() => onLogHobby(key)}
              >
                ＋ Quick Log {sk.name} (+20 XP)
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
