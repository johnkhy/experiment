import type { TimerSession } from '../types';
import { toDateString } from './timeUtils';
import { nanoid } from '../utils/nanoid';

/**
 * 자정을 넘는 타이머 세션을 두 날짜로 분리한다.
 * startTime과 endTime이 다른 날짜인 경우에만 분리.
 */
export function splitSessionAtMidnight(
  todoId: string | null,
  startTime: string,
  endTime: string,
): TimerSession[] {
  const start = new Date(startTime);
  const end = new Date(endTime);

  const startDateStr = toDateString(start);
  const endDateStr = toDateString(end);

  if (startDateStr === endDateStr) {
    const duration = Math.floor((end.getTime() - start.getTime()) / 1000);
    return [
      {
        id: nanoid(),
        todoId,
        startTime,
        endTime,
        duration,
        date: startDateStr,
      },
    ];
  }

  // 자정 경계 계산
  const midnight = new Date(end);
  midnight.setHours(0, 0, 0, 0);

  const firstDuration = Math.floor((midnight.getTime() - start.getTime()) / 1000);
  const secondDuration = Math.floor((end.getTime() - midnight.getTime()) / 1000);

  return [
    {
      id: nanoid(),
      todoId,
      startTime,
      endTime: midnight.toISOString(),
      duration: firstDuration,
      date: startDateStr,
    },
    {
      id: nanoid(),
      todoId,
      startTime: midnight.toISOString(),
      endTime,
      duration: secondDuration,
      date: endDateStr,
    },
  ];
}

/** 한국어 요일 이름 */
const KO_DAYS = ['일', '월', '화', '수', '목', '금', '토'];

/** YYYY-MM-DD를 "2월 24일 (월)" 형태로 반환 */
export function formatDateKo(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return `${m}월 ${d}일 (${KO_DAYS[date.getDay()]})`;
}

/** YYYY-MM-DD를 "2026년 2월 24일 (월)" 형태로 반환 */
export function formatDateKoFull(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return `${y}년 ${m}월 ${d}일 (${KO_DAYS[date.getDay()]})`;
}
