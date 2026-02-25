import { useTimer } from '../../context/TimerContext';
import { useTheme } from '../../context/ThemeContext';
import { formatSeconds } from '../../utils/timeUtils';

const RADIUS = 80;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function TimerDisplay() {
  const { timerState, displaySeconds, elapsed } = useTimer();
  const { isDark, themeColor } = useTheme();

  let progress = 0;
  if (timerState.mode === 'pomodoro') {
    const limit =
      timerState.pomodoroPhase === 'focus'
        ? timerState.pomodoroFocusMin * 60
        : timerState.pomodoroBreakMin * 60;
    progress = limit > 0 ? Math.min(elapsed / limit, 1) : 0;
  } else {
    progress = Math.min(elapsed / 3600, 1);
  }

  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);
  const isRunning = timerState.isRunning && !timerState.isPaused;
  const isPaused = timerState.isPaused;

  // 집중 = primary 컬러, 휴식 = emerald
  const ringColor =
    timerState.mode === 'pomodoro' && timerState.pomodoroPhase === 'break'
      ? '#10B981'
      : themeColor.primary;

  const trackColor = isDark ? '#374151' : '#E5E7EB';

  return (
    <div className="flex flex-col items-center py-6">
      <div className="relative">
        <svg width="200" height="200" className="-rotate-90">
          <circle cx="100" cy="100" r={RADIUS} fill="none" stroke={trackColor} strokeWidth="10" />
          <circle
            cx="100" cy="100" r={RADIUS}
            fill="none"
            stroke={ringColor}
            strokeWidth="10"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-300"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="timer-digits text-4xl font-bold text-gray-800 dark:text-gray-100">
            {formatSeconds(displaySeconds)}
          </span>
          {timerState.mode === 'pomodoro' && (
            <span className="text-xs mt-1 font-medium" style={{ color: ringColor }}>
              {timerState.pomodoroPhase === 'focus' ? '집중' : '휴식'}
            </span>
          )}
          {isRunning && (
            <span className="mt-1 w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: ringColor }} />
          )}
          {isPaused && (
            <span className="text-xs text-amber-500 mt-1 font-medium">일시정지</span>
          )}
        </div>
      </div>
    </div>
  );
}
