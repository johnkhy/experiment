export interface TodoItem {
  id: string;
  title: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
  studyTime: number; // seconds, accumulated
  createdAt: string; // ISO string
}

export interface TimerSession {
  id: string;
  todoId: string | null; // null = free timer
  startTime: string; // ISO string
  endTime?: string;
  duration: number; // seconds
  date: string; // YYYY-MM-DD
}

export interface DailyData {
  date: string; // YYYY-MM-DD
  todos: TodoItem[];
  sessions: TimerSession[];
  totalStudyTime: number; // seconds
  completedCount: number;
  goal?: string; // 오늘의 목표 텍스트
}

export interface Category {
  id: string;
  name: string;
  color: string; // hex color
}

export interface TimerState {
  isRunning: boolean;
  isPaused: boolean;
  mode: 'free' | 'pomodoro';
  startTimestamp: number | null; // Date.now()
  pausedElapsed: number; // seconds already elapsed before pause
  activeTodoId: string | null;
  pomodoroPhase: 'focus' | 'break';
  pomodoroFocusMin: number;
  pomodoroBreakMin: number;
}

export type TabKey = 'planner' | 'timer' | 'stats';

export interface WeeklyBarData {
  date: string; // MM/DD
  fullDate: string; // YYYY-MM-DD
  minutes: number;
}

export interface CategoryPieData {
  name: string;
  value: number; // seconds
  color: string;
}
