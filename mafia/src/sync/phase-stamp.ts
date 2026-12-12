import type { GameState } from '../game/types';

/**
 * 단계(또는 날짜)가 바뀐 순간을 공개 상태에 찍는다(방장 시계).
 * 참가자 기기는 이 시각을 기준으로 컷신을 맞춰 틀어, 늦게 받아도 같은 장면에서 합류한다.
 */
export function stampPhase(state: GameState, memo: { key: string }, now: number): void {
  const key = `${state.public.roomCode}:${state.public.phase}:${state.public.day}`;
  if (key === memo.key && typeof state.public.phaseAt === 'number') return;
  // 방을 되살렸을 때(memo 가 비어 있음)는 저장돼 있던 시각을 그대로 둔다: 지난 컷신을 다시 틀지 않는다
  if (memo.key !== '' || typeof state.public.phaseAt !== 'number') state.public.phaseAt = now;
  memo.key = key;
}
