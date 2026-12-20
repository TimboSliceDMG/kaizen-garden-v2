import { Check, Pencil, Star, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getTodayStr } from '../../data/constants';
import type { KaizenState, SkillKey, UserPreferences } from '../../types/kaizen';

interface SettingsViewProps {
  state: KaizenState;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onAddHabit: (title: string, xp: number, drops: number) => void;
  onEditHabit: (
    id: string,
    patch: { title?: string; xp?: number; drops?: number; isAnchor?: boolean },
  ) => void;
  onDeleteHabit: (id: string) => void;
  onEditSkillTree: (key: SkillKey, name: string, icon: string) => void;
  onDeleteSkillTree: (key: SkillKey) => void;
  onRestoreJson: (raw: string) => void;
  onOpenResetModal: () => void;
  onNotify: (msg: string) => void;
}

export function SettingsView({
  state,
  onUpdatePreferences,
  onAddHabit,
  onEditHabit,
  onDeleteHabit,
  onEditSkillTree,
  onDeleteSkillTree,
  onRestoreJson,
  onOpenResetModal,
  onNotify,
}: SettingsViewProps) {
  // Garden Preferences
  const [gardenName, setGardenName] = useState(state.preferences.gardenName);
  const [motto, setMotto] = useState(state.preferences.motto);
  const [fullTarget, setFullTarget] = useState(state.preferences.fullPowerTarget);
  const [lowTarget, setLowTarget] = useState(state.preferences.lowEnergyTarget);
  const [sparkMin, setSparkMin] = useState(state.preferences.sparkMinutes);

  // Add Habit form
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newHabitXp, setNewHabitXp] = useState(10);
  const [newHabitDrops, setNewHabitDrops] = useState(5);

  // Edit Habit inline
  const [editHabitId, setEditHabitId] = useState<string | null>(null);
  const [editHabitTitle, setEditHabitTitle] = useState('');
  const [editHabitXp, setEditHabitXp] = useState(10);
  const [editHabitDrops, setEditHabitDrops] = useState(5);

  // Edit Skill Trees inline
  const [editSkillKey, setEditSkillKey] = useState<string | null>(null);
  const [editSkillName, setEditSkillName] = useState('');
  const [editSkillIcon, setEditSkillIcon] = useState('');

  const [backupText, setBackupText] = useState('');

  useEffect(() => {
    setGardenName(state.preferences.gardenName);
    setMotto(state.preferences.motto);
    setFullTarget(state.preferences.fullPowerTarget);
    setLowTarget(state.preferences.lowEnergyTarget);
    setSparkMin(state.preferences.sparkMinutes);
  }, [state.preferences]);

  useEffect(() => {
    setBackupText(JSON.stringify(state, null, 2));
  }, [state]);

  const handleDownload = () => {
    try {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kaizen-garden-backup-${getTodayStr()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      onNotify('💾 Backup downloaded!');
    } catch {
      onNotify('Use Copy JSON instead');
    }
  };

  const handleCopy = async () => {
    const json = JSON.stringify(state, null, 2);
    setBackupText(json);
    try {
      await navigator.clipboard.writeText(json);
      onNotify('📋 JSON copied to clipboard!');
    } catch {
      onNotify('Select text and copy manually');
    }
  };

  const handleImportFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        onRestoreJson(ev.target.result);
      }
    };
    reader.readAsText(file);
  };

  const skillKeys = Object.keys(state.skills);

  return (
    <div className="grid grid-cols-1 items-start gap-[18px] lg:grid-cols-2">
      <div>
        {/* Garden Preferences & Daily Targets */}
        <div className="kg-card">
          <div className="kg-card-header">
            <div>
              <h2 className="font-serif-display m-0 text-[1.08rem] font-bold">
                Garden Personalization &amp; Targets
              </h2>
              <p className="m-0 mt-0.5 text-[0.78rem]" style={{ color: 'var(--text-muted)' }}>
                Customize your sanctuary name, daily XP targets, and Spark timer
              </p>
            </div>
          </div>

          <form
            className="grid gap-2.5"
            onSubmit={(e) => {
              e.preventDefault();
              onUpdatePreferences({
                gardenName: gardenName.trim() || 'Kaizen Garden',
                motto: motto.trim() || '1% Better Every Day',
                fullPowerTarget: fullTarget,
                lowEnergyTarget: lowTarget,
                sparkMinutes: sparkMin,
              });
            }}
          >
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <label className="text-[0.75rem] font-semibold">
                Garden Name
                <input
                  className="kg-input mt-1"
                  type="text"
                  value={gardenName}
                  onChange={(e) => setGardenName(e.target.value)}
                />
              </label>
              <label className="text-[0.75rem] font-semibold">
                Personal Motto
                <input
                  className="kg-input mt-1"
                  type="text"
                  value={motto}
                  onChange={(e) => setMotto(e.target.value)}
                />
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <label className="text-[0.75rem] font-semibold">
                ⚡ Full XP
                <input
                  className="kg-input mt-1"
                  type="number"
                  min={10}
                  max={500}
                  value={fullTarget}
                  onChange={(e) => setFullTarget(Number(e.target.value) || 65)}
                />
              </label>
              <label className="text-[0.75rem] font-semibold">
                🌿 Low XP
                <input
                  className="kg-input mt-1"
                  type="number"
                  min={5}
                  max={300}
                  value={lowTarget}
                  onChange={(e) => setLowTarget(Number(e.target.value) || 35)}
                />
              </label>
              <label className="text-[0.75rem] font-semibold">
                ✨ Spark (min)
                <input
                  className="kg-input mt-1"
                  type="number"
                  min={1}
                  max={60}
                  value={sparkMin}
                  onChange={(e) => setSparkMin(Number(e.target.value) || 10)}
                />
              </label>
            </div>

            <button type="submit" className="kg-btn kg-btn-primary kg-btn-sm justify-self-start">
              Save Preferences
            </button>
          </form>
        </div>

        {/* Manage Daily Habits (Add / Edit / Anchor / Remove) */}
        <div className="kg-card">
          <div className="kg-card-header">
            <div>
              <h2 className="font-serif-display m-0 text-[1.08rem] font-bold">
                Manage Daily Habits
              </h2>
              <p className="m-0 mt-0.5 text-[0.78rem]" style={{ color: 'var(--text-muted)' }}>
                Add, edit XP/Drops, choose your #1 Kaizen Anchor, or remove habits
              </p>
            </div>
          </div>

          <form
            className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_74px_74px_auto]"
            onSubmit={(e) => {
              e.preventDefault();
              if (!newHabitTitle.trim()) return;
              onAddHabit(newHabitTitle, newHabitXp, newHabitDrops);
              setNewHabitTitle('');
              setNewHabitXp(10);
              setNewHabitDrops(5);
            }}
          >
            <input
              className="kg-input"
              type="text"
              value={newHabitTitle}
              onChange={(e) => setNewHabitTitle(e.target.value)}
              placeholder="New daily habit..."
              required
            />
            <input
              className="kg-input"
              type="number"
              min={1}
              max={200}
              value={newHabitXp}
              onChange={(e) => setNewHabitXp(Number(e.target.value) || 10)}
              title="XP reward"
              aria-label="Habit XP"
            />
            <input
              className="kg-input"
              type="number"
              min={0}
              max={100}
              value={newHabitDrops}
              onChange={(e) => setNewHabitDrops(Number(e.target.value) || 0)}
              title="Zen Drops reward"
              aria-label="Habit Drops"
            />
            <button type="submit" className="kg-btn kg-btn-secondary kg-btn-sm">
              ＋ Add
            </button>
          </form>

          <div className="flex flex-col gap-2">
            {state.habits.map((h) => {
              const isEditing = editHabitId === h.id;
              return (
                <div
                  key={h.id}
                  className="rounded-xl border px-3 py-2.5"
                  style={{
                    background: h.isAnchor ? 'var(--primary-soft)' : 'var(--bg)',
                    borderColor: h.isAnchor ? 'var(--primary)' : 'var(--border)',
                  }}
                >
                  {isEditing ? (
                    <div className="grid gap-2">
                      <input
                        className="kg-input"
                        value={editHabitTitle}
                        onChange={(e) => setEditHabitTitle(e.target.value)}
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="flex items-center gap-1 text-[0.74rem]">
                          XP:
                          <input
                            className="kg-input w-16 py-1"
                            type="number"
                            min={1}
                            max={200}
                            value={editHabitXp}
                            onChange={(e) => setEditHabitXp(Number(e.target.value) || 10)}
                          />
                        </label>
                        <label className="flex items-center gap-1 text-[0.74rem]">
                          💎:
                          <input
                            className="kg-input w-16 py-1"
                            type="number"
                            min={0}
                            max={100}
                            value={editHabitDrops}
                            onChange={(e) => setEditHabitDrops(Number(e.target.value) || 0)}
                          />
                        </label>
                        <div className="ml-auto flex gap-1">
                          <button
                            type="button"
                            className="kg-btn kg-btn-primary kg-btn-sm"
                            onClick={() => {
                              onEditHabit(h.id, {
                                title: editHabitTitle,
                                xp: editHabitXp,
                                drops: editHabitDrops,
                              });
                              setEditHabitId(null);
                            }}
                          >
                            <Check size={13} /> Save
                          </button>
                          <button
                            type="button"
                            className="kg-btn kg-btn-sm"
                            onClick={() => setEditHabitId(null)}
                          >
                            <X size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <strong className="text-[0.86rem]">{h.title}</strong>
                        <div className="mt-0.5 flex flex-wrap gap-1">
                          {h.isAnchor && <span className="kg-tag kg-tag-anchor">#1 Anchor</span>}
                          <span className="kg-tag kg-tag-xp">+{h.xp} XP</span>
                          {h.drops ? <span className="kg-tag">+{h.drops} 💎</span> : null}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {!h.isAnchor && (
                          <button
                            type="button"
                            className="kg-btn kg-btn-sm px-2"
                            title="Make #1 Kaizen Anchor"
                            onClick={() => onEditHabit(h.id, { isAnchor: true })}
                          >
                            <Star size={12} />
                          </button>
                        )}
                        <button
                          type="button"
                          className="kg-btn kg-btn-sm px-2"
                          title="Edit habit"
                          onClick={() => {
                            setEditHabitId(h.id);
                            setEditHabitTitle(h.title);
                            setEditHabitXp(h.xp);
                            setEditHabitDrops(h.drops ?? 0);
                          }}
                        >
                          <Pencil size={12} />
                        </button>
                        {state.habits.length > 1 && (
                          <button
                            type="button"
                            className="kg-btn kg-btn-danger kg-btn-sm px-2"
                            title="Delete habit"
                            onClick={() => onDeleteHabit(h.id)}
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div>
        {/* Manage Skill Trees Quick List */}
        <div className="kg-card">
          <div className="kg-card-header">
            <div>
              <h2 className="font-serif-display m-0 text-[1.08rem] font-bold">
                Hobby Skill Trees
              </h2>
              <p className="m-0 mt-0.5 text-[0.78rem]" style={{ color: 'var(--text-muted)' }}>
                Rename icons/titles here, or add trees &amp; quests in the Hobby Trees tab
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {skillKeys.map((key) => {
              const sk = state.skills[key];
              const isEditing = editSkillKey === key;
              return (
                <div
                  key={key}
                  className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2"
                  style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
                >
                  {isEditing ? (
                    <div className="flex w-full items-center gap-1.5">
                      <input
                        className="kg-input w-12 py-1 text-center"
                        value={editSkillIcon}
                        onChange={(e) => setEditSkillIcon(e.target.value)}
                      />
                      <input
                        className="kg-input flex-1 py-1"
                        value={editSkillName}
                        onChange={(e) => setEditSkillName(e.target.value)}
                      />
                      <button
                        type="button"
                        className="kg-btn kg-btn-primary kg-btn-sm px-2"
                        onClick={() => {
                          onEditSkillTree(key, editSkillName, editSkillIcon);
                          setEditSkillKey(null);
                        }}
                      >
                        <Check size={13} />
                      </button>
                      <button
                        type="button"
                        className="kg-btn kg-btn-sm px-2"
                        onClick={() => setEditSkillKey(null)}
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div>
                        <strong className="text-[0.86rem]">
                          {sk.icon} {sk.name}
                        </strong>
                        <span className="kg-tag ml-2">{sk.quests.length} quests</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          className="kg-btn kg-btn-sm px-2"
                          title="Edit tree"
                          onClick={() => {
                            setEditSkillKey(key);
                            setEditSkillName(sk.name);
                            setEditSkillIcon(sk.icon);
                          }}
                        >
                          <Pencil size={12} />
                        </button>
                        {skillKeys.length > 1 && (
                          <button
                            type="button"
                            className="kg-btn kg-btn-danger kg-btn-sm px-2"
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
              );
            })}
          </div>
        </div>

        {/* Portable JSON Backup & Restore */}
        <div className="kg-card">
          <div className="kg-card-header">
            <div>
              <h2 className="font-serif-display m-0 text-[1.08rem] font-bold">
                Portable JSON Backup &amp; Restore
              </h2>
              <p className="m-0 mt-0.5 text-[0.78rem]" style={{ color: 'var(--text-muted)' }}>
                Your data stays 100% local in your browser
              </p>
            </div>
          </div>

          <div className="mb-3 flex flex-wrap gap-2">
            <button type="button" className="kg-btn kg-btn-primary kg-btn-sm" onClick={handleDownload}>
              💾 Download Backup (.json)
            </button>
            <label className="kg-btn kg-btn-sm cursor-pointer">
              📂 Import Backup (.json)
              <input
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => {
                  handleImportFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </label>
            <button type="button" className="kg-btn kg-btn-sm" onClick={() => void handleCopy()}>
              📋 Copy JSON
            </button>
          </div>

          <textarea
            className="kg-input font-mono-timer text-[0.75rem]"
            rows={8}
            value={backupText}
            onChange={(e) => setBackupText(e.target.value)}
          />

          <div className="mt-2.5 flex flex-wrap justify-between gap-2">
            <button
              type="button"
              className="kg-btn kg-btn-secondary kg-btn-sm"
              onClick={() => onRestoreJson(backupText.trim())}
            >
              ⬆️ Restore from Text
            </button>
            <button
              type="button"
              className="kg-btn kg-btn-danger kg-btn-sm"
              onClick={onOpenResetModal}
            >
              🗑️ Reset All Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
