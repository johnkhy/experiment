import { Clock, CheckCircle2, Flame, BookOpen } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useStreak } from '../../hooks/useDailyData';
import { formatSecondsHuman } from '../../utils/timeUtils';

export default function DailySummary() {
  const { dailyData } = useApp();
  const streak = useStreak();
  const { totalStudyTime, todos, completedCount } = dailyData;
  const total = todos.length;

  const cards = [
    {
      icon: <Clock size={20} style={{ color: 'var(--primary)' }} />,
      label: '총 공부시간',
      value: totalStudyTime > 0 ? formatSecondsHuman(totalStudyTime) : '0분',
      lightBg: 'bg-blue-50 dark:bg-[var(--primary-light)]',
    },
    {
      icon: <CheckCircle2 size={20} className="text-emerald-500" />,
      label: '완료한 과제',
      value: `${completedCount} / ${total}`,
      lightBg: 'bg-emerald-50 dark:bg-emerald-900/20',
    },
    {
      icon: <Flame size={20} className="text-orange-500" />,
      label: '연속 학습',
      value: `${streak}일`,
      lightBg: 'bg-orange-50 dark:bg-orange-900/20',
    },
    {
      icon: <BookOpen size={20} className="text-purple-500" />,
      label: '과목 수',
      value: `${new Set(todos.filter((t) => t.studyTime > 0).map((t) => t.category)).size}개`,
      lightBg: 'bg-purple-50 dark:bg-purple-900/20',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {cards.map((card) => (
        <div key={card.label} className={`${card.lightBg} rounded-xl p-3 transition-colors`}>
          <div className="flex items-center gap-2 mb-1">
            {card.icon}
            <span className="text-xs text-gray-500 dark:text-gray-400">{card.label}</span>
          </div>
          <p className="text-xl font-bold text-gray-800 dark:text-gray-100">{card.value}</p>
        </div>
      ))}
    </div>
  );
}
