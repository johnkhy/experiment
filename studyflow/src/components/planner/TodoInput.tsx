import { useState, useRef } from 'react';
import { Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { TodoItem } from '../../types';

const PRIORITY_OPTIONS: { value: TodoItem['priority']; label: string; color: string }[] = [
  { value: 'high', label: '높음', color: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800' },
  { value: 'medium', label: '보통', color: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800' },
  { value: 'low', label: '낮음', color: 'bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600' },
];

export default function TodoInput() {
  const { categories, addTodo, isToday } = useApp();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(categories[0]?.id ?? '');
  const [priority, setPriority] = useState<TodoItem['priority']>('medium');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || !isToday) return;
    addTodo(trimmed, category || categories[0]?.id, priority);
    setTitle('');
    inputRef.current?.focus();
  };

  if (!isToday) return null;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 mb-4">
      <div className="flex gap-2">
        <input
          ref={inputRef}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="학습 계획을 입력하세요..."
          className="flex-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#2a2a2a] text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] transition"
          aria-label="할 일 입력"
        />
        <button
          type="submit"
          disabled={!title.trim()}
          className="flex items-center gap-1 px-3 py-2 rounded-lg text-white text-sm font-medium disabled:opacity-40 transition"
          style={{ backgroundColor: 'var(--primary)' }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--primary-hover)')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--primary)')}
          aria-label="추가"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">추가</span>
        </button>
      </div>

      <div className="flex gap-2 flex-wrap">
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="text-xs px-2 py-1 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#2a2a2a] text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
          aria-label="카테고리 선택"
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <div className="flex gap-1" role="group" aria-label="우선순위 선택">
          {PRIORITY_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setPriority(opt.value)}
              className={`text-xs px-2 py-1 rounded-md border font-medium transition ${
                priority === opt.value
                  ? opt.color
                  : 'bg-white dark:bg-[#2a2a2a] border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-500'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}
