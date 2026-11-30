/**
 * Firebase Realtime Database는 undefined를 거부하고, null인 배열 칸은 저장하지 않습니다.
 * 새 방의 seatTokens/seatUids는 전부 null이라 다시 읽을 때 필드 자체가 없습니다.
 * 듬성듬성한 값은 배열이 아니라 {"0": "tok"} 같은 객체로 돌아옵니다.
 */
export function padList<T>(value: unknown, length: number, fill: T | ((index: number) => T)): T[] {
  const fallback = typeof fill === 'function' ? (fill as (index: number) => T) : () => fill as T;
  const source: unknown[] = Array.isArray(value)
    ? value
    : value && typeof value === 'object'
      ? Object.assign([], value)
      : [];
  return Array.from({ length }, (_, index) => {
    const item = source[index];
    return item === undefined ? fallback(index) : (item as T);
  });
}

/** undefined 필드를 빼서 RTDB set()이 받을 수 있게 합니다. */
export function noUndef<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/** 값 안에 undefined가 있으면 true. Firebase set()이 거절하는 페이로드를 찾습니다. */
export function containsUndefined(value: unknown): boolean {
  if (value === undefined) return true;
  if (value === null || typeof value !== 'object') return false;
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      if (containsUndefined(value[i])) return true;
    }
    return false;
  }
  for (const item of Object.values(value as Record<string, unknown>)) {
    if (containsUndefined(item)) return true;
  }
  return false;
}
