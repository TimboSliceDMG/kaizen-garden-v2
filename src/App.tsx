import gsap from 'gsap';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/ui/Header';
import { HobbiesView } from './components/ui/HobbiesView';
import { InsightsView } from './components/ui/InsightsView';
import { MobileNav } from './components/ui/MobileNav';
import { ResetModal, Toast, WelcomeModal } from './components/ui/ModalsAndToast';
import { SettingsView } from './components/ui/SettingsView';
import { TodayView } from './components/ui/TodayView';
import { WeeklyView } from './components/ui/WeeklyView';
import { useAudioEngine } from './hooks/useAudioEngine';
import { useKaizenState } from './hooks/useKaizenState';
import { useSparkTimer } from './hooks/useSparkTimer';
import type { ViewId } from './types/kaizen';

export function App() {
  const audio = useAudioEngine();
  const kaizen = useKaizenState(audio);
  const sparkTimer = useSparkTimer(kaizen.state.preferences.sparkMinutes, kaizen.completeSpark);

  const [activeView, setActiveView] = useState<ViewId>('today');
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);

  const handleSwitchView = useCallback(
    (view: ViewId) => {
      audio.playClick();
      setActiveView(view);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [audio],
  );

  useEffect(() => {
    if (!mainRef.current) return;
    gsap.fromTo(
      mainRef.current,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out', clearProps: 'transform' },
    );
  }, [activeView]);

  return (
    <div className="min-h-screen">
      <Header
        activeView={activeView}
        theme={kaizen.state.theme}
        muted={audio.muted}
        gardenName={kaizen.state.preferences.gardenName}
        motto={kaizen.state.preferences.motto}
        onSwitchView={handleSwitchView}
        onToggleTheme={kaizen.toggleTheme}
        onToggleMute={audio.toggleMute}
        onNewDay={kaizen.startNewDay}
      />

      <main ref={mainRef} className="mx-auto max-w-[1180px] px-4 pb-24 pt-[18px] md:pb-14">
        {activeView === 'today' && (
          <TodayView
            state={kaizen.state}
            waterBurstTick={kaizen.waterBurstTick}
            onToggleEnergy={kaizen.toggleEnergyMode}
            onToggleRest={kaizen.toggleRestShield}
            onWaterBonsai={kaizen.waterBonsai}
            onRakeSand={kaizen.rakeSand}
            onBuyRelic={kaizen.buyRelic}
            onNotify={kaizen.showToast}
            onToggleHabit={kaizen.toggleHabit}
            onAddHabit={kaizen.addHabit}
            onToggleScheduleToday={kaizen.toggleScheduleToday}
            onSkipScheduleToday={kaizen.skipScheduleToday}
            onAddOneOff={kaizen.addOneOffTask}
            onToggleOneOff={kaizen.toggleOneOffTask}
            onDeleteOneOff={kaizen.deleteOneOffTask}
            onSetWalk={kaizen.setWalkMode}
            onToggleWeather={kaizen.toggleWeatherBonus}
            onUpdateDinner={kaizen.updateDinner}
            onSaveDinnerNote={kaizen.saveDinnerNote}
          />
        )}

        {activeView === 'weekly' && (
          <WeeklyView
            schedule={kaizen.state.schedule}
            scheduleStatus={kaizen.state.scheduleStatus}
            onAdd={kaizen.addWeeklyItem}
            onEdit={kaizen.editWeeklyItem}
            onDelete={kaizen.deleteWeeklyItem}
            onToggleToday={kaizen.toggleScheduleToday}
          />
        )}

        {activeView === 'hobbies' && (
          <HobbiesView
            state={kaizen.state}
            timerFormatted={sparkTimer.formatted}
            timerRunning={sparkTimer.running}
            onToggleTimer={sparkTimer.toggle}
            onResetTimer={sparkTimer.reset}
            onRollSpark={kaizen.rollSpark}
            onCompleteSpark={kaizen.completeSpark}
            onLogHobby={kaizen.logHobby}
            onAddSkillTree={kaizen.addSkillTree}
            onEditSkillTree={kaizen.editSkillTree}
            onDeleteSkillTree={kaizen.deleteSkillTree}
            onAddQuest={kaizen.addQuest}
            onEditQuest={kaizen.editQuest}
            onDeleteQuest={kaizen.deleteQuest}
          />
        )}

        {activeView === 'insights' && <InsightsView state={kaizen.state} />}

        {activeView === 'settings' && (
          <SettingsView
            state={kaizen.state}
            onUpdatePreferences={kaizen.updatePreferences}
            onAddHabit={kaizen.addHabit}
            onEditHabit={kaizen.editHabit}
            onDeleteHabit={kaizen.deleteHabit}
            onEditSkillTree={kaizen.editSkillTree}
            onDeleteSkillTree={kaizen.deleteSkillTree}
            onRestoreJson={kaizen.restoreJson}
            onOpenResetModal={() => setResetModalOpen(true)}
            onNotify={kaizen.showToast}
          />
        )}
      </main>

      <MobileNav activeView={activeView} onSwitchView={handleSwitchView} />

      <WelcomeModal open={!kaizen.state.onboarded} onDismiss={kaizen.dismissWelcome} />
      <ResetModal
        open={resetModalOpen}
        onCancel={() => setResetModalOpen(false)}
        onConfirm={() => {
          kaizen.resetAllData();
          setResetModalOpen(false);
        }}
      />
      <Toast toast={kaizen.toast} onUndo={kaizen.undoLast} />
    </div>
  );
}

export default App;
