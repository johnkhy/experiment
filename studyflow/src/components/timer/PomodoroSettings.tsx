import { useState } from 'react';
import { Settings } from 'lucide-react';
import { useTimer } from '../../context/TimerContext';

export default function PomodoroSettings() {
  const { timerState, setMode, setPomodoroFocus, setPomodoroBreak } = useTimer();
  const [isOpen, setIsOpen] = useState(false);
  const [focusInput, setFocusInput] = useState(String(timerState.pomodoroFocusMin));
  const [breakInput, setBreakInput] = useState(String(timerState.pomodoroBreakMin));

  const handleSave = () => {
    const focus = Math.max(1, Math.min(120, Number(focusInput) || 25));
    const brk = Math.max(1, Math.min(60, Number(breakInput) || 5));
    setPomodoroFocus(focus);
    setPomodoroBreak(brk);
    setFocusInput(String(focus));
    setBreakInput(String(brk));
    setIsOpen(false);
  };

  const modeBtn = (active: boolean) =>
    active
      ? 'text-white'
      : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600';

  return (
    <div className="mt-2">
      <div className="flex items-center justify-center gap-2 mb-2">
        {(['free', 'pomodoro'] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`text-xs px-3 py-1.5 rounded-full font-medium transition ${modeBtn(timerState.mode === m)}`}
            style={timerState.mode === m ? { backgroundColor: 'var(--primary)' } : undefined}
          >
            {m === 'free' ? '자유' : '포모도로'}
          </button>
        ))}
        {timerState.mode === 'pomodoro' && (
          <button
            onClick={() => setIsOpen((v) => !v)}
            className="p-1 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition"
            aria-label="포모도로 설정"
          >
            <Settings size={14} />
          </button>
        )}
      </div>

      {timerState.mode === 'pomodoro' && isOpen && (
        <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#2a2a2a] border border-gray-100 dark:border-gray-700 text-xs">
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="block text-gray-500 dark:text-gray-400 mb-1">집중 시간 (분)</label>
              <input
                type="number" min={1} max={120}
                value={focusInput}
                onChange={(e) => setFocusInput(e.target.value)}
                className="w-full px-2 py-1 rounded border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#1e1e1e] text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
              />
            </div>
            <div>
              <label className="block text-gray-500 dark:text-gray-400 mb-1">휴식 시간 (분)</label>
              <input
                type="number" min={1} max={60}
                value={breakInput}
                onChange={(e) => setBreakInput(e.target.value)}
                className="w-full px-2 py-1 rounded border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#1e1e1e] text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
              />
            </div>
          </div>
          <button
            onClick={handleSave}
            className="w-full py-1 rounded text-white font-medium transition"
            style={{ backgroundColor: 'var(--primary)' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--primary-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--primary)')}
          >
            저장
          </button>
        </div>
      )}

      {timerState.mode === 'pomodoro' && !isOpen && (
        <p className="text-center text-xs text-gray-400 dark:text-gray-500">
          {timerState.pomodoroFocusMin}분 집중 + {timerState.pomodoroBreakMin}분 휴식
        </p>
      )}
    </div>
  );
}
