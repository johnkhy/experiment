import { useState, useCallback, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { TimerProvider } from './context/TimerContext';
import { ThemeProvider } from './context/ThemeContext';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import DailyPlanner from './components/planner/DailyPlanner';
import StudyTimer from './components/timer/StudyTimer';
import StatsDashboard from './components/stats/StatsDashboard';
import type { TabKey } from './types';
import { splitSessionAtMidnight } from './utils/dateUtils';
import { loadDailyData, saveDailyData } from './utils/storageUtils';
import { getTodayString } from './utils/timeUtils';

const PANEL_TITLE: Record<TabKey, string> = {
  planner: '플래너',
  timer:   '타이머',
  stats:   '통계',
};

function AppInner() {
  const [activeTab, setActiveTab] = useState<TabKey>('planner');
  const { addStudyTime } = useApp();

  const handleSessionComplete = useCallback(
    (todoId: string | null, startTime: string, endTime: string) => {
      const sessions = splitSessionAtMidnight(todoId, startTime, endTime);
      const today = getTodayString();
      sessions.forEach((session) => {
        const daily = loadDailyData(session.date);
        daily.sessions.push(session);
        daily.totalStudyTime += session.duration;
        if (todoId) {
          const todo = daily.todos.find((t) => t.id === todoId);
          if (todo) todo.studyTime += session.duration;
        }
        saveDailyData(daily);
        if (todoId && session.date === today) addStudyTime(todoId, session.duration);
      });
    },
    [addStudyTime],
  );

  return (
    <TimerProvider onSessionComplete={handleSessionComplete}>
      <AppSetup />

      {/* 루트: 사이드바 + 메인 영역 */}
      <div className="flex min-h-screen bg-gray-50 dark:bg-[#121212] transition-colors duration-200">

        {/* ── 왼쪽 사이드바 ── */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* ── 오른쪽: 헤더 + 콘텐츠 ── */}
        <div className="flex-1 min-w-0 flex flex-col">
          <Header />

          <main className="flex-1 p-4 sm:p-6 max-w-2xl w-full mx-auto">
            <div className="bg-white dark:bg-[#1e1e1e] rounded-2xl shadow-sm p-5 transition-colors duration-200">
              <h2 className="text-base font-semibold text-gray-700 dark:text-gray-200 mb-4">
                {PANEL_TITLE[activeTab]}
              </h2>

              {activeTab === 'planner' && <DailyPlanner />}
              {activeTab === 'timer'   && <StudyTimer />}
              {activeTab === 'stats'   && <StatsDashboard />}
            </div>
          </main>
        </div>
      </div>
    </TimerProvider>
  );
}

function AppSetup() {
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    if ('Notification' in window && Notification.permission === 'default') {
      void Notification.requestPermission();
    }
    return () => window.removeEventListener('beforeunload', handler);
  }, []);
  return null;
}

export default function App() {
  return (
    <ThemeProvider>
      <AppProvider>
        <AppInner />
      </AppProvider>
    </ThemeProvider>
  );
}
