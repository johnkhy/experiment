import { Link, X } from 'lucide-react';
import { useTimer } from '../../context/TimerContext';
import { useApp } from '../../context/AppContext';

export default function ActiveTodoDisplay() {
  const { timerState, setActiveTodo } = useTimer();
  const { dailyData, categories } = useApp();

  const activeTodo = dailyData.todos.find((t) => t.id === timerState.activeTodoId);

  if (!activeTodo) {
    return (
      <div className="text-center text-xs text-gray-400 dark:text-gray-500 py-2">
        자유 타이머 모드 — 할 일을 선택하면 학습 시간이 기록됩니다
      </div>
    );
  }

  const category = categories.find((c) => c.id === activeTodo.category);

  return (
    <div
      className="flex items-center gap-2 px-3 py-2 rounded-lg border"
      style={{ backgroundColor: 'var(--primary-light)', borderColor: 'var(--primary-border)' }}
    >
      <Link size={13} className="flex-shrink-0" style={{ color: 'var(--primary-light-text)' }} />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium truncate" style={{ color: 'var(--primary-light-text)' }}>
          {activeTodo.title}
        </p>
        {category && (
          <span className="text-xs px-1 py-0.5 rounded-full text-white font-medium"
            style={{ backgroundColor: category.color, fontSize: '10px' }}>
            {category.name}
          </span>
        )}
      </div>
      <button
        onClick={() => setActiveTodo(null)}
        className="flex-shrink-0 transition opacity-60 hover:opacity-100"
        style={{ color: 'var(--primary-light-text)' }}
        aria-label="연결 해제"
      >
        <X size={13} />
      </button>
    </div>
  );
}
