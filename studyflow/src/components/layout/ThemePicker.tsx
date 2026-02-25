import { useState } from 'react';
import { Palette } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function ThemePicker() {
  const { themeColors, themeColor, setThemeColorId } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
        aria-label="테마 컬러 선택"
        aria-expanded={open}
      >
        <Palette size={18} />
      </button>

      {open && (
        <>
          {/* 배경 클릭 시 닫기 */}
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />

          <div className="absolute right-0 top-10 z-20 p-3 bg-white dark:bg-[#2a2a2a] rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 min-w-[160px]">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">테마 컬러</p>
            <div className="flex flex-col gap-1.5">
              {themeColors.map((color) => (
                <button
                  key={color.id}
                  onClick={() => { setThemeColorId(color.id); setOpen(false); }}
                  className={`flex items-center gap-2.5 px-2 py-1.5 rounded-lg transition ${
                    themeColor.id === color.id
                      ? 'bg-gray-100 dark:bg-gray-700'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full flex-shrink-0"
                    style={{
                      backgroundColor: color.hex,
                      outline: themeColor.id === color.id ? `2px solid ${color.hex}` : 'none',
                      outlineOffset: '2px',
                    }}
                  />
                  <span className="text-xs text-gray-700 dark:text-gray-300 font-medium">{color.name}</span>
                  {themeColor.id === color.id && (
                    <span className="ml-auto text-[10px] font-bold" style={{ color: color.hex }}>✓</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
