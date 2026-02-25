/** 간단한 고유 ID 생성 (crypto.randomUUID 지원 환경) */
export function nanoid(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
