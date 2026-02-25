import { useState } from 'react';
import { Timer, Trash2, Pencil, Check, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useTimer } from '../../context/TimerContext';
import { formatSeconds } from '../../utils/timeUtils';
import type { TodoItem as TodoItemType } from '../../types';

const PRIORITY_STYLE: Record<TodoItemType['priority'], string> = {
  high: 'border-l-red-500',
  medium: 'border-l-amber-400',
  low: 'border-l-gray-300 dark:border-l-gray-600',
};

const PRIORITY_BADGE: Record<TodoItemType['priority'], { label: string; cls: string }> = {
  high: { label: '높음', cls: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' },
  medium: { label: '보통', cls: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400' },
  low: { label: '낮음', cls: 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400' },
};

interface Props {
  todo: TodoItemType;
}

export default function TodoItem({ todo }: Props) {
  const { toggleTodo, deleteTodo, updateTodo, categories, isToday } = useApp();
  const { timerState, setActiveTodo, start, stop } = useTimer();
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);

  const category = categories.find((c) => c.id === todo.category);
  const isActive = timerState.activeTodoId === todo.id && timerState.isRunning;

  const handleTimerClick = () => {
    if (!isToday) return;
    if (isActive) { stop(); } else { setActiveTodo(todo.id); start(todo.id); }
  };

  const handleEditSave = () => {
    const trimmed = editTitle.trim();
    if (trimmed) updateTodo(todo.id, { title: trimmed });
    setEditing(false);
  };

  const handleEditCancel = () => {
    setEditTitle(todo.title);
    setEditing(false);
  };

  return (
    <div
      className={`group flex items-start gap-3 p-3 rounded-lg bg-white dark:bg-[#2a2a2a] border-l-4 shadow-sm transition-all ${
        PRIORITY_STYLE[todo.priority]
      } ${todo.completed ? 'opacity-60' : ''} ${isActive ? 'ring-2 ring-[var(--primary-border)]' : ''}`}
    >
      {/* 체크박스 */}
      <button
        onClick={() => toggleTodo(todo.id)}
        className={`mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
          todo.completed
            ? 'bg-emerald-500 border-emerald-500 text-white'
            : 'border-gray-300 dark:border-gray-600 hover:border-[var(--primary)]'
        }`}
        aria-label={todo.completed ? '완료 취소' : '완료 표시'}
      >
        {todo.completed && <Check size={12} strokeWidth={3} />}
      </button>

      {/* 내용 */}
      <div className="flex-1 min-w-0">
        {editing ? (
          <div className="flex gap-1">
            <input
              autoFocus
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleEditSave();
                if (e.key === 'Escape') handleEditCancel();
              }}
              className="flex-1 text-sm px-2 py-0.5 rounded border border-[var(--primary)] bg-white dark:bg-[#1e1e1e] text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
            />
            <button onClick={handleEditSave} className="text-emerald-500" aria-label="저장"><Check size={15} /></button>
            <button onClick={handleEditCancel} className="text-gray-400" aria-label="취소"><X size={15} /></button>
          </div>
        ) : (
          <p className={`text-sm font-medium leading-snug ${
            todo.completed
              ? 'line-through text-gray-400 dark:text-gray-500'
              : 'text-gray-800 dark:text-gray-100'
          }`}>
            {todo.title}
          </p>
        )}

        <div className="flex items-center gap-2 mt-1 flex-wrap">
          {category && (
            <span className="text-xs px-1.5 py-0.5 rounded-full font-medium text-white"
              style={{ backgroundColor: category.color }}>
              {category.name}
            </span>
          )}
          <span className={`text-xs px-1.5 py-0.5 rounded-full ${PRIORITY_BADGE[todo.priority].cls}`}>
            {PRIORITY_BADGE[todo.priority].label}
          </span>
          {todo.studyTime > 0 && (
            <span className="text-xs text-gray-400 dark:text-gray-500 timer-digits">
              {formatSeconds(todo.studyTime)}
            </span>
          )}
          {isActive && (
            <span className="text-xs font-medium animate-pulse" style={{ color: 'var(--primary)' }}>
              진행 중
            </span>
          )}
        </div>
      </div>

      {/* 액션 버튼 */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
        {isToday && (
          <>
            <button
              onClick={handleTimerClick}
              className={`p-1.5 rounded-md transition ${
                isActive
                  ? 'bg-[var(--primary-light)] text-[var(--primary-light-text)]'
                  : 'text-gray-400 dark:text-gray-500 hover:text-[var(--primary)] hover:bg-[var(--primary-light)]'
              }`}
              aria-label={isActive ? '타이머 정지' : '타이머 시작'}
            >
              <Timer size={15} />
            </button>
            {!editing && (
              <button
                onClick={() => setEditing(true)}
                className="p-1.5 rounded-md text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                aria-label="수정"
              >
                <Pencil size={15} />
              </button>
            )}
            <button
              onClick={() => deleteTodo(todo.id)}
              className="p-1.5 rounded-md text-gray-400 dark:text-gray-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition"
              aria-label="삭제"
            >
              <Trash2 size={15} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
