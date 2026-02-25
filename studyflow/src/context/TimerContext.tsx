import { createContext, useContext, useState, useCallback, useEffect, useRef, useMemo } from 'react';
import type { TimerState } from '../types';
import { loadTimerState, saveTimerState, clearTimerState } from '../utils/storageUtils';

interface TimerContextValue {
  timerState: TimerState;
  elapsed: number; // real-time elapsed seconds (for display)
  displaySeconds: number; // for pomodoro: counts down; for free: counts up

  start: (todoId?: string | null) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  reset: () => void;
  setActiveTodo: (todoId: string | null) => void;
  setMode: (mode: 'free' | 'pomodoro') => void;
  setPomodoroFocus: (min: number) => void;
  setPomodoroBreak: (min: number) => void;

  // 세션 완료 콜백 - App에서 등록
  onSessionComplete: (todoId: string | null, startTime: string, endTime: string) => void;
}

const DEFAULT_STATE: TimerState = {
  isRunning: false,
  isPaused: false,
  mode: 'free',
  startTimestamp: null,
  pausedElapsed: 0,
  activeTodoId: null,
  pomodoroPhase: 'focus',
  pomodoroFocusMin: 25,
  pomodoroBreakMin: 5,
};

const TimerContext = createContext<TimerContextValue | null>(null);

interface TimerProviderProps {
  children: React.ReactNode;
  onSessionComplete: (todoId: string | null, startTime: string, endTime: string) => void;
}

export function TimerProvider({ children, onSessionComplete }: TimerProviderProps) {
  const [timerState, setTimerState] = useState<TimerState>(() => {
    const saved = loadTimerState();
    // 복원 시 isRunning이었다면 startTimestamp 재조정 불필요 - 그대로 사용
    return saved ?? DEFAULT_STATE;
  });

  // 실시간 elapsed 계산 (display용)
  const [elapsed, setElapsed] = useState<number>(0);
  const intervalRef = useRef<number | null>(null);
  const startTimeRef = useRef<string | null>(null); // 세션 시작 ISO string

  const computeElapsed = useCallback((state: TimerState): number => {
    if (!state.isRunning || state.isPaused || state.startTimestamp === null) {
      return state.pausedElapsed;
    }
    return state.pausedElapsed + Math.floor((Date.now() - state.startTimestamp) / 1000);
  }, []);

  // interval로 elapsed 갱신 (100ms마다 → 정확도 향상)
  useEffect(() => {
    if (timerState.isRunning && !timerState.isPaused) {
      intervalRef.current = window.setInterval(() => {
        setElapsed(computeElapsed(timerState));
        // 1초마다 localStorage 자동 저장
        saveTimerState(timerState);
      }, 100);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setElapsed(computeElapsed(timerState));
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [timerState, computeElapsed]);

  // 포모도로 완료 감지
  useEffect(() => {
    if (timerState.mode !== 'pomodoro') return;
    const limitSec =
      timerState.pomodoroPhase === 'focus'
        ? timerState.pomodoroFocusMin * 60
        : timerState.pomodoroBreakMin * 60;

    if (timerState.isRunning && !timerState.isPaused && elapsed >= limitSec) {
      // 세션 완료
      const endTime = new Date().toISOString();
      if (startTimeRef.current) {
        onSessionComplete(timerState.activeTodoId, startTimeRef.current, endTime);
      }

      // 알림
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(
          timerState.pomodoroPhase === 'focus' ? '집중 시간 완료! 휴식하세요.' : '휴식 완료! 다시 집중하세요.',
        );
      }

      // 다음 페이즈로 전환
      const nextPhase = timerState.pomodoroPhase === 'focus' ? 'break' : 'focus';
      const nextState: TimerState = {
        ...timerState,
        pomodoroPhase: nextPhase,
        startTimestamp: Date.now(),
        pausedElapsed: 0,
        isRunning: true,
        isPaused: false,
      };
      startTimeRef.current = new Date().toISOString();
      setTimerState(nextState);
      saveTimerState(nextState);
    }
  }, [elapsed, timerState, onSessionComplete]);

  const start = useCallback((todoId?: string | null) => {
    const now = Date.now();
    startTimeRef.current = new Date().toISOString();
    setTimerState((prev) => {
      const next: TimerState = {
        ...prev,
        isRunning: true,
        isPaused: false,
        startTimestamp: now,
        pausedElapsed: 0,
        activeTodoId: todoId !== undefined ? todoId : prev.activeTodoId,
      };
      saveTimerState(next);
      return next;
    });
  }, []);

  const pause = useCallback(() => {
    setTimerState((prev) => {
      if (!prev.isRunning || prev.isPaused || prev.startTimestamp === null) return prev;
      const newElapsed = prev.pausedElapsed + Math.floor((Date.now() - prev.startTimestamp) / 1000);
      const next: TimerState = {
        ...prev,
        isPaused: true,
        pausedElapsed: newElapsed,
        startTimestamp: null,
      };
      saveTimerState(next);
      return next;
    });
  }, []);

  const resume = useCallback(() => {
    setTimerState((prev) => {
      if (!prev.isPaused) return prev;
      const next: TimerState = {
        ...prev,
        isPaused: false,
        startTimestamp: Date.now(),
      };
      saveTimerState(next);
      return next;
    });
  }, []);

  const stop = useCallback(() => {
    const endTime = new Date().toISOString();
    setTimerState((prev) => {
      if (startTimeRef.current && (prev.isRunning || prev.isPaused)) {
        onSessionComplete(prev.activeTodoId, startTimeRef.current, endTime);
      }
      startTimeRef.current = null;
      clearTimerState();
      return { ...DEFAULT_STATE };
    });
  }, [onSessionComplete]);

  const reset = useCallback(() => {
    startTimeRef.current = null;
    clearTimerState();
    setTimerState((prev) => ({
      ...DEFAULT_STATE,
      mode: prev.mode,
      activeTodoId: prev.activeTodoId,
      pomodoroFocusMin: prev.pomodoroFocusMin,
      pomodoroBreakMin: prev.pomodoroBreakMin,
    }));
  }, []);

  const setActiveTodo = useCallback((todoId: string | null) => {
    setTimerState((prev) => {
      const next = { ...prev, activeTodoId: todoId };
      saveTimerState(next);
      return next;
    });
  }, []);

  const setMode = useCallback((mode: 'free' | 'pomodoro') => {
    setTimerState((prev) => {
      const next = { ...prev, mode, isRunning: false, isPaused: false, startTimestamp: null, pausedElapsed: 0 };
      saveTimerState(next);
      return next;
    });
  }, []);

  const setPomodoroFocus = useCallback((min: number) => {
    setTimerState((prev) => {
      const next = { ...prev, pomodoroFocusMin: min };
      saveTimerState(next);
      return next;
    });
  }, []);

  const setPomodoroBreak = useCallback((min: number) => {
    setTimerState((prev) => {
      const next = { ...prev, pomodoroBreakMin: min };
      saveTimerState(next);
      return next;
    });
  }, []);

  // 포모도로 display: 남은 시간(countdown)
  const pomodoroLimit =
    timerState.mode === 'pomodoro'
      ? (timerState.pomodoroPhase === 'focus' ? timerState.pomodoroFocusMin : timerState.pomodoroBreakMin) * 60
      : 0;
  const displaySeconds =
    timerState.mode === 'pomodoro' ? Math.max(0, pomodoroLimit - elapsed) : elapsed;

  const value = useMemo<TimerContextValue>(
    () => ({
      timerState,
      elapsed,
      displaySeconds,
      start,
      pause,
      resume,
      stop,
      reset,
      setActiveTodo,
      setMode,
      setPomodoroFocus,
      setPomodoroBreak,
      onSessionComplete,
    }),
    [timerState, elapsed, displaySeconds, start, pause, resume, stop, reset, setActiveTodo, setMode, setPomodoroFocus, setPomodoroBreak, onSessionComplete],
  );

  return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>;
}

export function useTimer(): TimerContextValue {
  const ctx = useContext(TimerContext);
  if (!ctx) throw new Error('useTimer must be used within TimerProvider');
  return ctx;
}
