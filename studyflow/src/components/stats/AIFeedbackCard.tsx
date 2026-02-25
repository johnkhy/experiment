import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useStreak } from '../../hooks/useDailyData';
import { useTheme } from '../../context/ThemeContext';
import { getAIFeedback, type FeedbackResult, type FeedbackInput } from '../../utils/aiFeedback';

// ─── 피드백 타입별 스타일 ────────────────────────────────────────────────────

const TYPE_STYLE = {
  excellent: {
    gradient: 'from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20',
    border: 'border-amber-200 dark:border-amber-700/50',
    badge: 'bg-amber-100 dark:bg-amber-800/40 text-amber-700 dark:text-amber-300',
    icon: 'text-amber-500',
  },
  good: {
    gradient: 'from-[var(--primary-light)] to-[var(--primary-light)]',
    border: 'border-[var(--primary-border)]',
    badge: 'bg-[var(--primary-light)] text-[var(--primary-light-text)]',
    icon: 'text-[var(--primary)]',
  },
  encourage: {
    gradient: 'from-orange-50 to-rose-50 dark:from-orange-900/20 dark:to-rose-900/20',
    border: 'border-orange-200 dark:border-orange-700/50',
    badge: 'bg-orange-100 dark:bg-orange-800/40 text-orange-700 dark:text-orange-300',
    icon: 'text-orange-500',
  },
  start: {
    gradient: 'from-gray-50 to-slate-50 dark:from-gray-800/40 dark:to-slate-800/40',
    border: 'border-gray-200 dark:border-gray-700',
    badge: 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300',
    icon: 'text-gray-400 dark:text-gray-500',
  },
} as const;

// ─── 로딩 스켈레톤 ────────────────────────────────────────────────────────────

function LoadingSkeleton() {
  return (
    <motion.div
      key="skeleton"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-2"
    >
      <div className="h-3 w-24 rounded-full bg-gray-200 dark:bg-gray-700 animate-pulse" />
      <div className="h-4 w-full rounded-full bg-gray-200 dark:bg-gray-700 animate-pulse" />
      <div className="h-4 w-4/5 rounded-full bg-gray-200 dark:bg-gray-700 animate-pulse" />
    </motion.div>
  );
}

// ─── 반짝이는 아이콘 ──────────────────────────────────────────────────────────

function SparkleIcon({ className }: { className?: string }) {
  return (
    <motion.div
      animate={{
        scale: [1, 1.2, 1, 1.15, 1],
        rotate: [0, 8, -8, 4, 0],
      }}
      transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 1.5, ease: 'easeInOut' }}
    >
      <Sparkles size={18} className={className} />
    </motion.div>
  );
}

// ─── 메인 컴포넌트 ────────────────────────────────────────────────────────────

export default function AIFeedbackCard() {
  const { dailyData } = useApp();
  const streak = useStreak();
  const { isDark } = useTheme();

  const [feedback, setFeedback] = useState<FeedbackResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshCount, setRefreshCount] = useState(0);

  const buildInput = useCallback((): FeedbackInput => {
    const { todos, totalStudyTime, completedCount } = dailyData;
    const total = todos.length;
    const completionRate = total > 0 ? (completedCount / total) * 100 : 0;

    // 가장 많이 공부한 카테고리
    const categoryTime: Record<string, number> = {};
    todos.forEach((t) => {
      if (t.studyTime > 0) {
        categoryTime[t.category] = (categoryTime[t.category] ?? 0) + t.studyTime;
      }
    });
    const topCategory =
      Object.keys(categoryTime).sort((a, b) => categoryTime[b] - categoryTime[a])[0] ?? null;

    return { completionRate, totalStudySeconds: totalStudyTime, completedCount, totalCount: total, topCategory, streak };
  }, [dailyData, streak]);

  const generate = useCallback(async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const result = await getAIFeedback(buildInput());
      setFeedback(result);
    } finally {
      setLoading(false);
    }
  }, [buildInput]);

  // 날짜 변경 or 새로고침 트리거 시 재생성
  useEffect(() => {
    void generate();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dailyData.date, refreshCount]);

  const style = feedback ? TYPE_STYLE[feedback.type] : TYPE_STYLE.start;

  const tooltipStyle = isDark
    ? { backgroundColor: '#2a2a2a', color: '#f5f5f5' }
    : {};

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className={`relative rounded-2xl border p-4 bg-gradient-to-br transition-colors duration-300 ${style.gradient} ${style.border}`}
      style={tooltipStyle}
    >
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <SparkleIcon className={style.icon} />
          <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">
            AI의 오늘의 한마디
          </span>
        </div>

        {/* 새로고침 버튼 */}
        <button
          onClick={() => setRefreshCount((n) => n + 1)}
          disabled={loading}
          className="p-1.5 rounded-lg text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-white/60 dark:hover:bg-white/10 disabled:opacity-40 transition"
          aria-label="피드백 다시 생성"
        >
          <motion.div
            animate={loading ? { rotate: 360 } : { rotate: 0 }}
            transition={loading ? { duration: 1, repeat: Infinity, ease: 'linear' } : {}}
          >
            <RefreshCw size={14} />
          </motion.div>
        </button>
      </div>

      {/* 내용 */}
      <AnimatePresence mode="wait">
        {loading ? (
          <LoadingSkeleton />
        ) : feedback ? (
          <motion.div
            key={`feedback-${refreshCount}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          >
            {/* 하이라이트 뱃지 */}
            <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full mb-2 ${style.badge}`}>
              {feedback.highlight}
            </span>

            {/* 메시지 */}
            <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
              {feedback.message}
            </p>

            {/* 시뮬레이션 안내 */}
            <p className="text-[10px] text-gray-400 dark:text-gray-600 mt-2 text-right">
              AI 시뮬레이션 · OpenAI 연결 시 실제 분석으로 업그레이드됩니다
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}
