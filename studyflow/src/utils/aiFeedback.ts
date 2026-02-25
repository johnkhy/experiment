// ─────────────────────────────────────────────────────────────────────────────
// AI Feedback Module
//
// 현재는 시뮬레이션 로직을 사용합니다.
// 추후 OpenAI API 연결 시 `getAIFeedback` 함수 내부만 교체하면 됩니다:
//
//   import OpenAI from 'openai';
//   const client = new OpenAI({ apiKey: import.meta.env.VITE_OPENAI_API_KEY, dangerouslyAllowBrowser: true });
//
//   export async function getAIFeedback(input: FeedbackInput): Promise<FeedbackResult> {
//     const prompt = buildPrompt(input);
//     const res = await client.chat.completions.create({
//       model: 'gpt-4o-mini',
//       messages: [{ role: 'user', content: prompt }],
//     });
//     return JSON.parse(res.choices[0].message.content ?? '{}');
//   }
// ─────────────────────────────────────────────────────────────────────────────

export interface FeedbackInput {
  completionRate: number;     // 0–100 (%)
  totalStudySeconds: number;  // 오늘 총 집중 시간 (초)
  completedCount: number;
  totalCount: number;
  topCategory: string | null; // 가장 많이 공부한 과목명
  streak: number;             // 연속 학습 일수
}

export type FeedbackType = 'excellent' | 'good' | 'encourage' | 'start';

export interface FeedbackResult {
  message: string;
  highlight: string;  // 굵게 표시할 짧은 요약
  type: FeedbackType;
}

// ─── 시뮬레이션 피드백 규칙 ────────────────────────────────────────────────────

const RULES: Array<{
  test: (i: FeedbackInput) => boolean;
  result: (i: FeedbackInput) => FeedbackResult;
}> = [
  // 아직 계획 없음
  {
    test: (i) => i.totalCount === 0,
    result: () => ({
      message: '오늘의 학습 계획을 세워볼까요? 작은 목표 하나가 큰 변화의 시작이에요! 📝',
      highlight: '지금 바로 시작해봐요',
      type: 'start',
    }),
  },
  // 완료율 80% 이상 + 2시간 이상
  {
    test: (i) => i.completionRate >= 80 && i.totalStudySeconds >= 7200,
    result: (i) => ({
      message: '오늘 정말 갓생 사셨네요! 집중력이 놀랍습니다. 이 페이스를 유지하면 반드시 목표를 이룰 거예요! 🏆',
      highlight: `완료율 ${Math.round(i.completionRate)}% · ${i.completedCount}개 완료`,
      type: 'excellent',
    }),
  },
  // 완료율 80% 이상
  {
    test: (i) => i.completionRate >= 80,
    result: (i) => ({
      message: '오늘 정말 갓생 사셨네요! 할 일을 거의 다 끝내셨군요. 대단해요! ✨',
      highlight: `완료율 ${Math.round(i.completionRate)}%`,
      type: 'excellent',
    }),
  },
  // 7일 이상 연속
  {
    test: (i) => i.streak >= 7,
    result: (i) => ({
      message: `무려 ${i.streak}일 연속 학습 중이세요! 꾸준함이 최고의 능력입니다. 오늘도 흔들리지 않는 당신, 멋져요! 🔥`,
      highlight: `${i.streak}일 연속 학습`,
      type: 'excellent',
    }),
  },
  // 집중 시간 1시간 미만 + 할 일이 남아있음
  {
    test: (i) => i.totalStudySeconds < 3600 && i.completionRate < 80,
    result: (i) => ({
      message: '조금 더 힘내볼까요? 뽀모도로 한 세션만 더 해봐요! 25분의 집중이 오늘 하루를 바꿀 수 있어요. 🍅',
      highlight: `${i.completedCount}/${i.totalCount}개 완료`,
      type: 'encourage',
    }),
  },
  // 완료율 50% 이상
  {
    test: (i) => i.completionRate >= 50,
    result: (i) => ({
      message: '절반 이상 해내셨어요! 남은 과제도 하나씩 해나가면 충분히 가능해요. 지금 이 페이스 좋아요 💪',
      highlight: `${i.completedCount}/${i.totalCount}개 완료`,
      type: 'good',
    }),
  },
];

const FALLBACK: FeedbackResult = {
  message: '아직 시작하는 단계지만 괜찮아요. 중요한 건 시작했다는 것! 지금부터 한 가지씩 해봐요. 🌱',
  highlight: '오늘도 한 걸음씩',
  type: 'encourage',
};

// ─── 외부에 노출하는 함수 (API 교체 지점) ──────────────────────────────────────

/**
 * AI 피드백을 생성합니다.
 * 현재는 로컬 시뮬레이션 로직을 사용합니다.
 * 추후 OpenAI API 등으로 교체 시 이 함수 내부만 수정하면 됩니다.
 */
export async function getAIFeedback(input: FeedbackInput): Promise<FeedbackResult> {
  // 시뮬레이션 딜레이 (실제 API 호출 느낌)
  await new Promise<void>((resolve) => setTimeout(resolve, 1100));

  const rule = RULES.find((r) => r.test(input));
  return rule ? rule.result(input) : FALLBACK;
}
