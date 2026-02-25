import type { DailyData, Category, TimerState } from '../types';
import { toDateString } from './timeUtils';

const PREFIX = 'studyflow';
const DAILY_KEY = (date: string) => `${PREFIX}:daily:${date}`;
const CATEGORIES_KEY = `${PREFIX}:categories`;
const TIMER_STATE_KEY = `${PREFIX}:timer-state`;

// ─── DailyData ────────────────────────────────────────────────────────────────

export function loadDailyData(date: string): DailyData {
  try {
    const raw = localStorage.getItem(DAILY_KEY(date));
    if (raw) return JSON.parse(raw) as DailyData;
  } catch {
    // ignore parse errors
  }
  return { date, todos: [], sessions: [], totalStudyTime: 0, completedCount: 0 };
}

export function saveDailyData(data: DailyData): void {
  try {
    localStorage.setItem(DAILY_KEY(data.date), JSON.stringify(data));
  } catch (e) {
    console.warn('localStorage save failed', e);
  }
}

// ─── Categories ──────────────────────────────────────────────────────────────

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'math', name: '수학', color: '#3B82F6' },
  { id: 'english', name: '영어', color: '#10B981' },
  { id: 'science', name: '과학', color: '#8B5CF6' },
  { id: 'korean', name: '국어', color: '#F59E0B' },
  { id: 'other', name: '기타', color: '#6B7280' },
];

export function loadCategories(): Category[] {
  try {
    const raw = localStorage.getItem(CATEGORIES_KEY);
    if (raw) return JSON.parse(raw) as Category[];
  } catch {
    // ignore
  }
  return DEFAULT_CATEGORIES;
}

export function saveCategories(categories: Category[]): void {
  try {
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
  } catch (e) {
    console.warn('localStorage save failed', e);
  }
}

// ─── TimerState ──────────────────────────────────────────────────────────────

export function loadTimerState(): TimerState | null {
  try {
    const raw = localStorage.getItem(TIMER_STATE_KEY);
    if (raw) return JSON.parse(raw) as TimerState;
  } catch {
    // ignore
  }
  return null;
}

export function saveTimerState(state: TimerState): void {
  try {
    localStorage.setItem(TIMER_STATE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('localStorage save failed', e);
  }
}

export function clearTimerState(): void {
  localStorage.removeItem(TIMER_STATE_KEY);
}

// ─── 90일 자동 정리 ───────────────────────────────────────────────────────────

export function cleanOldData(): void {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 90);
  const cutoffStr = toDateString(cutoff);

  const keysToRemove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key) continue;
    if (key.startsWith(`${PREFIX}:daily:`)) {
      const dateStr = key.replace(`${PREFIX}:daily:`, '');
      if (dateStr < cutoffStr) keysToRemove.push(key);
    }
  }
  keysToRemove.forEach((k) => localStorage.removeItem(k));
}
