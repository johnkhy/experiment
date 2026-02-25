import { ClipboardList } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import TodoItem from './TodoItem';

export default function TodoList() {
  const { dailyData } = useApp();
  const { todos, completedCount } = dailyData;
  const total = todos.length;
  const progress = total > 0 ? (completedCount / total) * 100 : 0;

  if (todos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-400 dark:text-gray-500">
        <ClipboardList size={40} className="mb-2 opacity-40" />
        <p className="text-sm">아직 학습 계획이 없어요.</p>
        <p className="text-xs mt-1">위에서 할 일을 추가해보세요!</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-3">
        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
          <span>진행률</span>
          <span>{completedCount} / {total} 완료</span>
        </div>
        <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${progress}%`, backgroundColor: 'var(--primary)' }}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {todos
          .slice()
          .sort((a, b) => {
            const pMap = { high: 0, medium: 1, low: 2 };
            if (pMap[a.priority] !== pMap[b.priority]) return pMap[a.priority] - pMap[b.priority];
            return Number(a.completed) - Number(b.completed);
          })
          .map((todo) => (
            <TodoItem key={todo.id} todo={todo} />
          ))}
      </div>
    </div>
  );
}
