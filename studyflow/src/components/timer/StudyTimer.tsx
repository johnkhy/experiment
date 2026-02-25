import TimerDisplay from './TimerDisplay';
import TimerControls from './TimerControls';
import ActiveTodoDisplay from './ActiveTodoDisplay';
import PomodoroSettings from './PomodoroSettings';

export default function StudyTimer() {
  return (
    <section className="flex flex-col gap-3">
      <TimerDisplay />
      <TimerControls />
      <p className="text-center text-xs text-gray-400 dark:text-gray-500">Space 키로 시작/정지</p>
      <ActiveTodoDisplay />
      <PomodoroSettings />
    </section>
  );
}
