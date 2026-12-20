import { useCallback, useEffect, useState } from 'react';

export function useSparkTimer(durationMinutes: number, onComplete: () => void) {
  const totalSeconds = Math.max(1, Math.round(durationMinutes)) * 60;
  const [secondsLeft, setSecondsLeft] = useState<number>(totalSeconds);
  const [running, setRunning] = useState<boolean>(false);

  // Sync timer duration when user customizes sparkMinutes while paused
  useEffect(() => {
    if (!running) {
      setSecondsLeft(totalSeconds);
    }
  }, [totalSeconds, running]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          onComplete();
          return totalSeconds;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, onComplete, totalSeconds]);

  const toggle = useCallback(() => setRunning((r) => !r), []);
  const reset = useCallback(() => {
    setRunning(false);
    setSecondsLeft(totalSeconds);
  }, [totalSeconds]);

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');

  return {
    formatted: `${minutes}:${seconds}`,
    running,
    toggle,
    reset,
  };
}
