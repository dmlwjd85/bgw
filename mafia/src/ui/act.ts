import type { PrivateState, PublicState } from '../game/types';

/**
 * 학생 화면의 행동 종류.
 * 개인 문서가 늦거나 빠져도, 공개 단계가 투표면 투표 단추를 보여 준다.
 */
export function effectiveActKind(pub: PublicState | null, self: PrivateState | null): PrivateState['actKind'] {
  if (!pub || !self?.alive || self.spectate) return 'none';
  if (pub.phase === 'vote') return 'vote';
  if (pub.phase === 'night') {
    if (self.role === 'mafia' && pub.nightStep === 'mafia') return 'kill';
    if (self.role === 'doctor' && pub.nightStep === 'doctor') return 'protect';
    if (self.role === 'police' && pub.nightStep === 'police') return 'investigate';
  }
  return self.actKind ?? 'none';
}

export function canVoteNow(pub: PublicState | null, self: PrivateState | null): boolean {
  return effectiveActKind(pub, self) === 'vote';
}
