import { ClipboardList, Timer, BarChart2, BookOpen } from 'lucide-react';
import type { TabKey } from '../../types';
import ThemeToggle from './ThemeToggle';
import ThemePicker from './ThemePicker';

const NAV_ITEMS: { key: TabKey; label: string; Icon: typeof ClipboardList }[] = [
  { key: 'planner', label: '플래너', Icon: ClipboardList },
  { key: 'timer',   label: '타이머', Icon: Timer },
  { key: 'stats',   label: '통계',   Icon: BarChart2 },
];

interface Props {
  activeTab: TabKey;
  setActiveTab: (t: TabKey) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: Props) {
  return (
    <aside className="
      flex-shrink-0 flex flex-col
      w-14 sm:w-52
      min-h-screen sticky top-0 self-start
      bg-white dark:bg-[#1e1e1e]
      border-r border-gray-100 dark:border-gray-800
      transition-colors duration-200 z-20
    ">
      {/* 로고 */}
      <div className="flex items-center gap-2.5 px-3 sm:px-4 py-5 border-b border-gray-100 dark:border-gray-800">
        <BookOpen size={20} className="flex-shrink-0" style={{ color: 'var(--primary)' }} />
        <span className="hidden sm:block font-bold text-gray-800 dark:text-gray-100 text-base leading-none">
          StudyFlow
        </span>
      </div>

      {/* 네비게이션 */}
      <nav className="flex flex-col gap-1 p-2 flex-1" aria-label="메인 메뉴">
        {NAV_ITEMS.map(({ key, label, Icon }) => {
          const active = activeTab === key;
          return (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              aria-current={active ? 'page' : undefined}
              className={`
                flex items-center gap-3 px-3 py-2.5 rounded-xl
                text-sm font-medium transition-all
                ${active
                  ? 'text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-800 dark:hover:text-gray-200'
                }
              `}
              style={active ? { backgroundColor: 'var(--primary)' } : undefined}
            >
              <Icon size={18} className="flex-shrink-0" />
              <span className="hidden sm:block">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* 하단: 테마 컨트롤 */}
      <div className="p-2 border-t border-gray-100 dark:border-gray-800 flex flex-col items-center sm:flex-row sm:justify-center gap-1">
        <ThemePicker />
        <ThemeToggle />
      </div>
    </aside>
  );
}
