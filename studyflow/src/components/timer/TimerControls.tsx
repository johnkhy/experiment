import { useEffect } from 'react';
import { Play, Pause, Square, RotateCcw } from 'lucide-react';
import { useTimer } from '../../context/TimerContext';

export default function TimerControls() {
  const { timerState, start, pause, resume, stop, reset } = useTimer();
  const { isRunning, isPaused } = timerState;

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === ' ') {
        e.preventDefault();
        if (!isRunning) { start(); }
        else if (isPaused) { resume(); }
        else { pause(); }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isRunning, isPaused, start, pause, resume]);

  return (
    <div className="flex items-center justify-center gap-3">
      <button
        onClick={reset}
        className="p-2.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 transition"
        aria-label="리셋"
      >
        <RotateCcw size={18} />
      </button>

      {!isRunning ? (
        <button
          onClick={() => start()}
          className="flex items-center gap-2 px-6 py-3 rounded-full text-white font-medium transition shadow-md"
          style={{ backgroundColor: 'var(--primary)' }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--primary-hover)')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--primary)')}
          aria-label="타이머 시작"
        >
          <Play size={20} />시작
        </button>
      ) : isPaused ? (
        <button
          onClick={resume}
          className="flex items-center gap-2 px-6 py-3 rounded-full bg-amber-500 hover:bg-amber-600 text-white font-medium transition shadow-md shadow-amber-200 dark:shadow-none"
          aria-label="타이머 재개"
        >
          <Play size={20} />재개
        </button>
      ) : (
        <button
          onClick={pause}
          className="flex items-center gap-2 px-6 py-3 rounded-full bg-amber-500 hover:bg-amber-600 text-white font-medium transition shadow-md shadow-amber-200 dark:shadow-none"
          aria-label="타이머 일시정지"
        >
          <Pause size={20} />일시정지
        </button>
      )}

      <button
        onClick={stop}
        disabled={!isRunning && !isPaused}
        className="p-2.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500 disabled:opacity-30 transition"
        aria-label="타이머 종료"
      >
        <Square size={18} />
      </button>
    </div>
  );
}
