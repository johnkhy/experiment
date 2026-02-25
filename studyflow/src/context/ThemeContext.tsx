import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

export interface ThemeColor {
  id: string;
  name: string;
  hex: string;
  primary: string;
  primaryHover: string;
  // light mode
  lightBg: string;
  lightText: string;
  lightBorder: string;
  // dark mode
  darkLightBg: string;
  darkLightText: string;
  darkLightBorder: string;
}

export const THEME_COLORS: ThemeColor[] = [
  {
    id: 'blue', name: '블루', hex: '#3B82F6',
    primary: '#3B82F6', primaryHover: '#2563EB',
    lightBg: '#EFF6FF', lightText: '#1D4ED8', lightBorder: '#BFDBFE',
    darkLightBg: 'rgba(59,130,246,0.15)', darkLightText: '#93C5FD', darkLightBorder: 'rgba(59,130,246,0.3)',
  },
  {
    id: 'emerald', name: '그린', hex: '#10B981',
    primary: '#10B981', primaryHover: '#059669',
    lightBg: '#ECFDF5', lightText: '#065F46', lightBorder: '#A7F3D0',
    darkLightBg: 'rgba(16,185,129,0.15)', darkLightText: '#6EE7B7', darkLightBorder: 'rgba(16,185,129,0.3)',
  },
  {
    id: 'purple', name: '퍼플', hex: '#8B5CF6',
    primary: '#8B5CF6', primaryHover: '#7C3AED',
    lightBg: '#F5F3FF', lightText: '#5B21B6', lightBorder: '#DDD6FE',
    darkLightBg: 'rgba(139,92,246,0.15)', darkLightText: '#C4B5FD', darkLightBorder: 'rgba(139,92,246,0.3)',
  },
  {
    id: 'orange', name: '오렌지', hex: '#F97316',
    primary: '#F97316', primaryHover: '#EA580C',
    lightBg: '#FFF7ED', lightText: '#9A3412', lightBorder: '#FED7AA',
    darkLightBg: 'rgba(249,115,22,0.15)', darkLightText: '#FDBA74', darkLightBorder: 'rgba(249,115,22,0.3)',
  },
  {
    id: 'rose', name: '로즈', hex: '#F43F5E',
    primary: '#F43F5E', primaryHover: '#E11D48',
    lightBg: '#FFF1F2', lightText: '#9F1239', lightBorder: '#FECDD3',
    darkLightBg: 'rgba(244,63,94,0.15)', darkLightText: '#FDA4AF', darkLightBorder: 'rgba(244,63,94,0.3)',
  },
];

const STORAGE_DARK = 'studyflow:theme-dark';
const STORAGE_COLOR = 'studyflow:theme-color';

interface ThemeContextValue {
  isDark: boolean;
  toggleDark: () => void;
  themeColor: ThemeColor;
  setThemeColorId: (id: string) => void;
  themeColors: ThemeColor[];
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyTheme(isDark: boolean, color: ThemeColor) {
  const root = document.documentElement;

  // dark class
  root.classList.toggle('dark', isDark);

  // primary color vars
  root.style.setProperty('--primary', color.primary);
  root.style.setProperty('--primary-hover', color.primaryHover);

  if (isDark) {
    root.style.setProperty('--primary-light', color.darkLightBg);
    root.style.setProperty('--primary-light-text', color.darkLightText);
    root.style.setProperty('--primary-border', color.darkLightBorder);
  } else {
    root.style.setProperty('--primary-light', color.lightBg);
    root.style.setProperty('--primary-light-text', color.lightText);
    root.style.setProperty('--primary-border', color.lightBorder);
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_DARK);
    if (saved !== null) return saved === 'true';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [themeColorId, setThemeColorId] = useState<string>(() => {
    return localStorage.getItem(STORAGE_COLOR) ?? 'blue';
  });

  const themeColor = THEME_COLORS.find((c) => c.id === themeColorId) ?? THEME_COLORS[0];

  // Apply on mount + whenever isDark/themeColor changes
  useEffect(() => {
    applyTheme(isDark, themeColor);
  }, [isDark, themeColor]);

  // Listen for system preference changes
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => {
      if (localStorage.getItem(STORAGE_DARK) === null) {
        setIsDark(e.matches);
      }
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const toggleDark = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      localStorage.setItem(STORAGE_DARK, String(next));
      return next;
    });
  }, []);

  const setThemeColorIdCb = useCallback((id: string) => {
    localStorage.setItem(STORAGE_COLOR, id);
    setThemeColorId(id);
  }, []);

  const value = useMemo<ThemeContextValue>(() => ({
    isDark,
    toggleDark,
    themeColor,
    setThemeColorId: setThemeColorIdCb,
    themeColors: THEME_COLORS,
  }), [isDark, toggleDark, themeColor, setThemeColorIdCb]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
