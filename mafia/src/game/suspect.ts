/** 낮 의심 표시를 지울 때 쓰는 값. 투표 기권과 같은 -1이다. */
export const SUSPECT_CLEAR_TARGET = -1;

/**
 * 낮 의심 표시는 생존자 한 명당 한 자리만 고른다.
 * 같은 자리를 다시 누르면 해제되고, 다른 자리를 누르면 옮겨 간다.
 * 여러 사람이 같은 자리를 고르면 숫자만 쌓인다. 누가 찍었는지는 공개하지 않는다.
 */
export function toggleSuspectTarget(current: number | null | undefined, target: number): number | null {
  if (target === SUSPECT_CLEAR_TARGET) return null;
  if (current === target) return null;
  return target;
}

/** 의심한 사람 수만큼 ?를 보여 준다. 누가 찍었는지는 보이지 않는다. */
export function suspectMarkLabel(count: number): string {
  if (!Number.isInteger(count) || count <= 0) return '';
  // 의심한 사람 수만큼 물음표를 그대로 보여 준다(최대 14명).
  return '?'.repeat(Math.min(count, 14));
}

/** 살아 있는 사람의 표시만 세어 자리 배열로 만든다. */
export function aggregateSuspectCounts(
  suspects: Array<number | null | undefined>,
  living: ReadonlySet<number>,
  length: number,
): number[] {
  const counts = Array.from({ length }, () => 0);
  for (const seat of living) {
    const target = suspects[seat];
    if (target == null || !living.has(target) || target === seat) continue;
    if (target < 0 || target >= length) continue;
    counts[target] += 1;
  }
  return counts;
}

export function canMarkSuspect(phase: string | null | undefined): boolean {
  return phase === 'day' || phase === 'vote';
}
