import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import type { CategoryPieData, WeeklyBarData } from '../types';
import { loadDailyData } from '../utils/storageUtils';
import { getRecentDays, formatDateShort } from '../utils/timeUtils';

/** 오늘 카테고리별 공부시간 집계 (파이 차트용) */
export function useCategoryPieData(): CategoryPieData[] {
  const { dailyData, categories } = useApp();

  return useMemo(() => {
    const map: Record<string, number> = {};
    dailyData.todos.forEach((t) => {
      if (t.studyTime > 0) {
        map[t.category] = (map[t.category] ?? 0) + t.studyTime;
      }
    });

    return categories
      .filter((c) => map[c.id] > 0)
      .map((c) => ({ name: c.name, value: map[c.id], color: c.color }));
  }, [dailyData.todos, categories]);
}

/** 최근 7일 공부시간 집계 (바 차트용) */
export function useWeeklyBarData(): WeeklyBarData[] {
  const { selectedDate } = useApp();

  return useMemo(() => {
    return getRecentDays(7).map((dateStr) => {
      const data = loadDailyData(dateStr);
      return {
        date: formatDateShort(dateStr),
        fullDate: dateStr,
        minutes: Math.floor(data.totalStudyTime / 60),
      };
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]); // selectedDate 변화 시 재계산
}

/** 연속 학습 일수 계산 */
export function useStreak(): number {
  return useMemo(() => {
    let streak = 0;
    let i = 0;
    while (true) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const dateStr = `${y}-${m}-${day}`;
      const data = loadDailyData(dateStr);
      if (data.totalStudyTime > 0) {
        streak++;
        i++;
      } else {
        break;
      }
    }
    return streak;
  }, []);
}
