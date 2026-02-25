/** 초(seconds)를 HH:MM:SS 문자열로 변환 */
export function formatSeconds(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

/** 초를 "X시간 Y분" 형태로 변환 */
export function formatSecondsHuman(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}시간 ${m}분`;
  return `${m}분`;
}

/** 분을 "X시간 Y분" 형태로 변환 */
export function formatMinutesHuman(minutes: number): string {
  return formatSecondsHuman(minutes * 60);
}

/** 현재 시각을 YYYY-MM-DD 형태로 반환 (로컬 타임존) */
export function getTodayString(): string {
  return toDateString(new Date());
}

/** Date 객체를 YYYY-MM-DD 문자열로 변환 */
export function toDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** YYYY-MM-DD 문자열을 Date 객체로 변환 */
export function fromDateString(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** 두 날짜가 같은 날인지 확인 */
export function isSameDay(a: Date, b: Date): boolean {
  return toDateString(a) === toDateString(b);
}

/** 오늘 날짜 기준 최근 7일 YYYY-MM-DD 배열 반환 (오래된 날→오늘 순) */
export function getRecentDays(n = 7): string[] {
  const result: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    result.push(toDateString(d));
  }
  return result;
}

/** 날짜를 MM/DD 형식으로 표시 */
export function formatDateShort(dateStr: string): string {
  const [, m, d] = dateStr.split('-');
  return `${m}/${d}`;
}
