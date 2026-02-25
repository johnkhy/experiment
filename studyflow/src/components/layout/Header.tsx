import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDateKoFull } from '../../utils/dateUtils';
import { getTodayString, toDateString, formatSecondsHuman } from '../../utils/timeUtils';

export default function Header() {
  const { selectedDate, setSelectedDate, dailyData, isToday } = useApp();

  const prevDay = () => {
    const d = new Date(selectedDate + 'T00:00:00');
    d.setDate(d.getDate() - 1);
    setSelectedDate(toDateString(d));
  };

  const nextDay = () => {
    const d = new Date(selectedDate + 'T00:00:00');
    d.setDate(d.getDate() + 1);
    const today = getTodayString();
    const next = toDateString(d);
    if (next <= today) setSelectedDate(next);
  };

  return (
    <header className="
      sticky top-0 z-10
      bg-white dark:bg-[#1e1e1e]
      border-b border-gray-100 dark:border-gray-800
      shadow-sm transition-colors duration-200
    ">
      <div className="px-5 py-3 flex items-center justify-between">
        {/* 날짜 네비게이션 */}
        <div className="flex items-center gap-2">
          <button
            onClick={prevDay}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition text-gray-500 dark:text-gray-400"
            aria-label="이전 날"
          >
            <ChevronLeft size={18} />
          </button>

          <div className="text-center min-w-[130px]">
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">
              {formatDateKoFull(selectedDate)}
            </p>
            {isToday && (
              <p className="text-[11px] font-medium leading-none mt-0.5" style={{ color: 'var(--primary)' }}>
                오늘
              </p>
            )}
          </div>

          <button
            onClick={nextDay}
            disabled={isToday}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition text-gray-500 dark:text-gray-400 disabled:opacity-30"
            aria-label="다음 날"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {/* 총 공부시간 */}
        <div className="text-right">
          <p className="text-[11px] text-gray-400 dark:text-gray-500">총 공부시간</p>
          <p className="text-sm font-bold text-gray-700 dark:text-gray-200">
            {dailyData.totalStudyTime > 0 ? formatSecondsHuman(dailyData.totalStudyTime) : '—'}
          </p>
        </div>
      </div>
    </header>
  );
}
