import { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import type { TodoItem, DailyData, Category } from '../types';
import { loadDailyData, saveDailyData, loadCategories, saveCategories, cleanOldData } from '../utils/storageUtils';
import { getTodayString } from '../utils/timeUtils';
import { nanoid } from '../utils/nanoid';

interface AppContextValue {
  // 날짜
  selectedDate: string;
  setSelectedDate: (d: string) => void;
  isToday: boolean;

  // 오늘 데이터
  dailyData: DailyData;

  // 목표
  setGoal: (text: string) => void;

  // 할 일 CRUD
  addTodo: (title: string, category: string, priority: TodoItem['priority']) => void;
  updateTodo: (id: string, patch: Partial<TodoItem>) => void;
  deleteTodo: (id: string) => void;
  toggleTodo: (id: string) => void;
  addStudyTime: (todoId: string, seconds: number) => void;

  // 카테고리
  categories: Category[];
  addCategory: (name: string, color: string) => void;
  updateCategory: (id: string, patch: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [selectedDate, setSelectedDate] = useState<string>(getTodayString());
  const [dailyData, setDailyData] = useState<DailyData>(() => loadDailyData(getTodayString()));
  const [categories, setCategories] = useState<Category[]>(() => loadCategories());

  const isToday = selectedDate === getTodayString();

  // 날짜가 바뀌면 해당 날짜 데이터 로드
  useEffect(() => {
    setDailyData(loadDailyData(selectedDate));
  }, [selectedDate]);

  // 앱 시작 시 오래된 데이터 정리
  useEffect(() => {
    cleanOldData();
  }, []);

  const updateAndSave = useCallback((updater: (prev: DailyData) => DailyData) => {
    setDailyData((prev) => {
      const next = updater(prev);
      saveDailyData(next);
      return next;
    });
  }, []);

  const addTodo = useCallback((title: string, category: string, priority: TodoItem['priority']) => {
    const todo: TodoItem = {
      id: nanoid(),
      title,
      category,
      priority,
      completed: false,
      studyTime: 0,
      createdAt: new Date().toISOString(),
    };
    updateAndSave((prev) => ({
      ...prev,
      todos: [...prev.todos, todo],
    }));
  }, [updateAndSave]);

  const updateTodo = useCallback((id: string, patch: Partial<TodoItem>) => {
    updateAndSave((prev) => {
      const todos = prev.todos.map((t) => (t.id === id ? { ...t, ...patch } : t));
      const completedCount = todos.filter((t) => t.completed).length;
      return { ...prev, todos, completedCount };
    });
  }, [updateAndSave]);

  const deleteTodo = useCallback((id: string) => {
    updateAndSave((prev) => {
      const todos = prev.todos.filter((t) => t.id !== id);
      const completedCount = todos.filter((t) => t.completed).length;
      return { ...prev, todos, completedCount };
    });
  }, [updateAndSave]);

  const toggleTodo = useCallback((id: string) => {
    updateAndSave((prev) => {
      const todos = prev.todos.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t,
      );
      const completedCount = todos.filter((t) => t.completed).length;
      return { ...prev, todos, completedCount };
    });
  }, [updateAndSave]);

  const setGoal = useCallback((text: string) => {
    updateAndSave((prev) => ({ ...prev, goal: text }));
  }, [updateAndSave]);

  const addStudyTime = useCallback((todoId: string, seconds: number) => {
    updateAndSave((prev) => ({
      ...prev,
      todos: prev.todos.map((t) =>
        t.id === todoId ? { ...t, studyTime: t.studyTime + seconds } : t,
      ),
      totalStudyTime: prev.totalStudyTime + seconds,
    }));
  }, [updateAndSave]);

  const addCategory = useCallback((name: string, color: string) => {
    const cat: Category = { id: nanoid(), name, color };
    setCategories((prev) => {
      const next = [...prev, cat];
      saveCategories(next);
      return next;
    });
  }, []);

  const updateCategory = useCallback((id: string, patch: Partial<Category>) => {
    setCategories((prev) => {
      const next = prev.map((c) => (c.id === id ? { ...c, ...patch } : c));
      saveCategories(next);
      return next;
    });
  }, []);

  const deleteCategory = useCallback((id: string) => {
    setCategories((prev) => {
      const next = prev.filter((c) => c.id !== id);
      saveCategories(next);
      return next;
    });
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      selectedDate,
      setSelectedDate,
      isToday,
      dailyData,
      setGoal,
      addTodo,
      updateTodo,
      deleteTodo,
      toggleTodo,
      addStudyTime,
      categories,
      addCategory,
      updateCategory,
      deleteCategory,
    }),
    [selectedDate, isToday, dailyData, setGoal, addTodo, updateTodo, deleteTodo, toggleTodo, addStudyTime, categories, addCategory, updateCategory, deleteCategory],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
