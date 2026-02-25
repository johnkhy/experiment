import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useWeeklyBarData } from '../../hooks/useDailyData';
import { useTheme } from '../../context/ThemeContext';
import { getTodayString } from '../../utils/timeUtils';

export default function WeeklyChart() {
  const data = useWeeklyBarData();
  const todayStr = getTodayString();
  const { isDark, themeColor } = useTheme();

  const gridColor = isDark ? '#2a2a2a' : '#F3F4F6';
  const tickColor = isDark ? '#6B7280' : '#9CA3AF';
  const tooltipStyle = isDark
    ? { fontSize: 12, borderRadius: 8, backgroundColor: '#2a2a2a', border: '1px solid #444', color: '#f5f5f5' }
    : { fontSize: 12, borderRadius: 8 };

  // 오늘 = primary 컬러, 나머지 = primary 20% opacity
  const todayColor = themeColor.primary;
  const otherColor = isDark ? 'rgba(255,255,255,0.1)' : themeColor.lightBorder;

  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-2">최근 7일 학습 현황</h3>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: tickColor }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: tickColor }} axisLine={false} tickLine={false} unit="분" />
          <Tooltip
            formatter={(value) => [`${Number(value ?? 0)}분`, '공부시간']}
            contentStyle={tooltipStyle}
          />
          <Bar dataKey="minutes" radius={[4, 4, 0, 0]}>
            {data.map((entry) => (
              <Cell key={entry.fullDate} fill={entry.fullDate === todayStr ? todayColor : otherColor} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
