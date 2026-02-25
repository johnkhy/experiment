import { useState } from 'react';
import { Plus, Pencil, Trash2, Check, X, Tag } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const PRESET_COLORS = [
  '#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EF4444',
  '#EC4899', '#14B8A6', '#F97316', '#6366F1', '#6B7280',
];

export default function CategoryManager() {
  const { categories, addCategory, updateCategory, deleteCategory } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(PRESET_COLORS[0]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('');

  const handleAdd = () => {
    const name = newName.trim();
    if (!name) return;
    addCategory(name, newColor);
    setNewName('');
    setNewColor(PRESET_COLORS[0]);
  };

  const startEdit = (id: string, name: string, color: string) => {
    setEditingId(id); setEditName(name); setEditColor(color);
  };

  const saveEdit = () => {
    if (!editingId || !editName.trim()) return;
    updateCategory(editingId, { name: editName.trim(), color: editColor });
    setEditingId(null);
  };

  return (
    <div className="mt-4">
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition"
      >
        <Tag size={13} />
        카테고리 관리
        <span className="text-gray-300 dark:text-gray-600">{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div className="mt-3 p-3 rounded-lg bg-gray-50 dark:bg-[#2a2a2a] border border-gray-100 dark:border-gray-700">
          <div className="flex flex-col gap-1.5 mb-3">
            {categories.map((cat) => (
              <div key={cat.id} className="flex items-center gap-2">
                {editingId === cat.id ? (
                  <>
                    <input
                      autoFocus
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="flex-1 text-xs px-2 py-1 rounded border border-[var(--primary)] bg-white dark:bg-[#1e1e1e] text-gray-800 dark:text-gray-100 focus:outline-none"
                      onKeyDown={(e) => { if (e.key === 'Enter') saveEdit(); if (e.key === 'Escape') setEditingId(null); }}
                    />
                    <div className="flex gap-1">
                      {PRESET_COLORS.map((c) => (
                        <button
                          key={c}
                          onClick={() => setEditColor(c)}
                          className={`w-4 h-4 rounded-full border-2 transition ${editColor === c ? 'border-gray-700 dark:border-gray-200 scale-110' : 'border-transparent'}`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                    <button onClick={saveEdit} className="text-emerald-500" aria-label="저장"><Check size={14} /></button>
                    <button onClick={() => setEditingId(null)} className="text-gray-400" aria-label="취소"><X size={14} /></button>
                  </>
                ) : (
                  <>
                    <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }} />
                    <span className="flex-1 text-xs text-gray-700 dark:text-gray-300">{cat.name}</span>
                    <button onClick={() => startEdit(cat.id, cat.name, cat.color)}
                      className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-0.5" aria-label="수정">
                      <Pencil size={12} />
                    </button>
                    <button onClick={() => deleteCategory(cat.id)}
                      className="text-gray-400 hover:text-red-500 p-0.5" aria-label="삭제">
                      <Trash2 size={12} />
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>

          <div className="border-t border-gray-200 dark:border-gray-700 pt-3">
            <div className="flex gap-2 items-center">
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleAdd(); }}
                placeholder="카테고리 이름"
                className="flex-1 text-xs px-2 py-1 rounded border border-gray-200 dark:border-gray-600 bg-white dark:bg-[#1e1e1e] text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
              />
              <button
                onClick={handleAdd}
                disabled={!newName.trim()}
                className="flex items-center gap-1 text-xs px-2 py-1 rounded text-white disabled:opacity-40 transition"
                style={{ backgroundColor: 'var(--primary)' }}
              >
                <Plus size={12} />추가
              </button>
            </div>
            <div className="flex gap-1 mt-2 flex-wrap">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setNewColor(c)}
                  className={`w-5 h-5 rounded-full border-2 transition ${newColor === c ? 'border-gray-700 dark:border-gray-200 scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
