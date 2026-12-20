import { useCallback, useState } from 'react';
import { getLevelProgress, SAND_PATTERN_NAMES } from '../../data/constants';
import type {
  CameraPresetId,
  DinnerModeKey,
  KaizenState,
  RelicId,
  WalkMode,
} from '../../types/kaizen';
import { KaizenCourtyardCanvas } from '../scene/KaizenCourtyardCanvas';
import { RelicsStrip } from './RelicsStrip';
import { DinnerCard, WalkQuestCard } from './SmartCards';
import { StatusBar } from './StatusBar';
import { HabitsCard, OneOffTasksCard, TodayScheduleCard } from './TaskCards';

interface TodayViewProps {
  state: KaizenState;
  waterBurstTick: number;
  onToggleEnergy: () => void;
  onToggleRest: () => void;
  onWaterBonsai: () => void;
  onRakeSand: () => void;
  onBuyRelic: (id: RelicId) => void;
  onNotify: (msg: string) => void;
  onToggleHabit: (id: string) => void;
  onAddHabit: (title: string) => void;
  onToggleScheduleToday: (id: string) => void;
  onSkipScheduleToday: (id: string) => void;
  onAddOneOff: (title: string) => void;
  onToggleOneOff: (id: string) => void;
  onDeleteOneOff: (id: string) => void;
  onSetWalk: (mode: Exclude<WalkMode, null>) => void;
  onToggleWeather: () => void;
  onUpdateDinner: (patch: {
    mode?: DinnerModeKey;
    kitchenReset?: boolean;
    cookedTogether?: boolean;
  }) => void;
  onSaveDinnerNote: (note: string) => void;
}

export function TodayView(props: TodayViewProps) {
  const { state } = props;
  const prog = getLevelProgress(state.totalXp);
  const [activePreset, setActivePreset] = useState<CameraPresetId>('overview');
  const [transitionTick, setTransitionTick] = useState(0);

  const handleSelectPreset = useCallback((preset: CameraPresetId) => {
    setActivePreset(preset);
    setTransitionTick((t) => t + 1);
  }, []);

  const handleFocusRelic = useCallback(
    (preset: CameraPresetId, label: string) => {
      handleSelectPreset(preset);
      props.onNotify(`🔍 Viewing ${label}`);
    },
    [handleSelectPreset, props],
  );

  const sandName = SAND_PATTERN_NAMES[((state.sandPattern % 3) + 3) % 3];

  return (
    <div>
      <StatusBar
        state={state}
        onToggleEnergy={props.onToggleEnergy}
        onToggleRest={props.onToggleRest}
      />

      <div className="kg-card">
        <div className="kg-card-header">
          <div>
            <h2 className="font-serif-display m-0 text-[1.08rem] font-bold">
              3D Kyoto Zen Courtyard
            </h2>
            <p className="m-0 mt-0.5 text-[0.78rem]" style={{ color: 'var(--text-muted)' }}>
              Orbit the courtyard, tap your Bonsai to water it, or click the Zen sand to rake
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="kg-btn kg-btn-primary kg-btn-sm"
              onClick={() => {
                props.onWaterBonsai();
                handleSelectPreset('bonsai');
              }}
            >
              {state.wateredToday ? '💧 Watered Today ✓' : '💧 Water Bonsai (+10 XP)'}
            </button>
            <button type="button" className="kg-btn kg-btn-sm" onClick={props.onRakeSand}>
              〰️ Rake Sand ({sandName})
            </button>
          </div>
        </div>

        <KaizenCourtyardCanvas
          stageLevel={prog.bonsaiStage.stage}
          sandPattern={state.sandPattern}
          isDark={state.theme === 'dark'}
          unlockedRelics={state.unlockedRelics}
          waterBurstTick={props.waterBurstTick}
          activePreset={activePreset}
          transitionTick={transitionTick}
          onSelectPreset={handleSelectPreset}
          onWaterBonsai={props.onWaterBonsai}
          onRakeSand={props.onRakeSand}
          onFocusRelic={handleFocusRelic}
        />

        <RelicsStrip
          unlockedRelics={state.unlockedRelics}
          onBuyRelic={props.onBuyRelic}
          onFocusRelic={handleFocusRelic}
        />
      </div>

      <div className="grid grid-cols-1 items-start gap-[18px] lg:grid-cols-2">
        <div>
          <HabitsCard
            habits={state.habits}
            onToggleHabit={props.onToggleHabit}
            onAddHabit={props.onAddHabit}
          />
          <TodayScheduleCard
            schedule={state.schedule}
            scheduleStatus={state.scheduleStatus}
            onToggle={props.onToggleScheduleToday}
            onSkip={props.onSkipScheduleToday}
          />
          <OneOffTasksCard
            tasks={state.oneOffTasks}
            onAdd={props.onAddOneOff}
            onToggle={props.onToggleOneOff}
            onDelete={props.onDeleteOneOff}
          />
        </div>

        <div>
          <WalkQuestCard
            walkToday={state.walkToday}
            onSetWalk={props.onSetWalk}
            onToggleWeather={props.onToggleWeather}
          />
          <DinnerCard
            dinnerToday={state.dinnerToday}
            dinnerHistory={state.dinnerHistory}
            onUpdateDinner={props.onUpdateDinner}
            onSaveNote={props.onSaveDinnerNote}
          />
        </div>
      </div>
    </div>
  );
}
