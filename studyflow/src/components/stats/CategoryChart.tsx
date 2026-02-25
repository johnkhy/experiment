import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useCategoryPieData } from '../../hooks/useDailyData';
import { useTheme } from '../../context/ThemeContext';
import { formatSecondsHuman } from '../../utils/timeUtils';

export default function CategoryChart() {
  const data = useCategoryPieData();
  const { isDark } = useTheme();

  const tooltipStyle = isDark
    ? { fontSize: 12, borderRadius: 8, backgroundColor: '#2a2a2a', border: '1px solid #444', color: '#f5f5f5' }
    : { fontSize: 12, borderRadius: 8 };

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-gray-400 dark:text-gray-500 text-sm">
        아직 학습 데이터가 없습니다
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-2">과목별 분포</h3>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => [formatSecondsHuman(Number(value ?? 0)), '공부시간']}
            contentStyle={tooltipStyle}
          />
          <Legend formatter={(value) => (
            <span style={{ fontSize: 12, color: isDark ? '#d1d5db' : undefined }}>{value}</span>
          )} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
