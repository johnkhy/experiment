import { useState, useRef, useEffect } from 'react';
import { Target, Pencil, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function GoalInput() {
  const { dailyData, setGoal, isToday } = useApp();
  const savedGoal = dailyData.goal ?? '';

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(savedGoal);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setDraft(dailyData.goal ?? '');
    setEditing(false);
  }, [dailyData.date, dailyData.goal]);

  const startEdit = () => {
    if (!isToday) return;
    setDraft(savedGoal);
    setEditing(true);
    setTimeout(() => textareaRef.current?.focus(), 0);
  };

  const save = () => {
    setGoal(draft.trim());
    setEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); save(); }
    if (e.key === 'Escape') { setDraft(savedGoal); setEditing(false); }
  };

  return (
    <div className="mb-4">
      <div className="flex items-center gap-1.5 mb-1.5">
        <Target size={14} style={{ color: 'var(--primary)' }} />
        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
          오늘의 목표
        </span>
      </div>

      {editing ? (
        <div className="relative">
          <textarea
            ref={textareaRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={save}
            rows={2}
            placeholder="오늘 이루고 싶은 목표를 적어보세요..."
            className="w-full px-3 py-2 text-sm rounded-xl border-2 bg-white dark:bg-[#2a2a2a] text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 resize-none focus:outline-none leading-relaxed"
            style={{ borderColor: 'var(--primary)' }}
          />
          <button
            onMouseDown={(e) => { e.preventDefault(); save(); }}
            className="absolute right-2 bottom-2 p-1 rounded-md text-white transition"
            style={{ backgroundColor: 'var(--primary)' }}
            aria-label="저장"
          >
            <Check size={13} />
          </button>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Enter로 저장 · Shift+Enter 줄바꿈 · Esc 취소</p>
        </div>
      ) : (
        <div
          onClick={startEdit}
          role={isToday ? 'button' : undefined}
          tabIndex={isToday ? 0 : undefined}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') startEdit(); }}
          className={`group relative min-h-[52px] px-3 py-2.5 rounded-xl border-2 transition ${
            savedGoal
              ? 'dark:bg-[var(--primary-light)] dark:border-[var(--primary-border)]'
              : 'bg-gray-50 dark:bg-[#2a2a2a] border-dashed border-gray-200 dark:border-gray-700'
          } ${isToday ? 'cursor-pointer' : ''}`}
          style={savedGoal ? {
            backgroundColor: 'var(--primary-light)',
            borderColor: 'var(--primary-border)',
          } : undefined}
        >
          {savedGoal ? (
            <>
              <p className="text-sm text-gray-800 dark:text-gray-100 leading-relaxed whitespace-pre-wrap pr-6">
                {savedGoal}
              </p>
              {isToday && (
                <Pencil
                  size={13}
                  className="absolute right-2.5 top-2.5 opacity-0 group-hover:opacity-100 transition"
                  style={{ color: 'var(--primary-light-text)' }}
                />
              )}
            </>
          ) : (
            <p className="text-sm text-gray-400 dark:text-gray-500">
              {isToday ? '+ 오늘의 목표를 입력하세요' : '기록된 목표가 없습니다'}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
