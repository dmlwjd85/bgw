import { ABSTAIN_TARGET } from '../game/engine';
import type { PrivateState, PublicState } from '../game/types';

/**
 * 학생 화면의 행동 종류.
 * 개인 문서가 늦거나 빠져도, 공개 단계가 투표면 투표 단추를 보여 준다.
 * 밤에는 살아 있는 모두가 같은 확인을 한다. 직업이 아니면 ack(더미)다.
 */
export function effectiveActKind(pub: PublicState | null, self: PrivateState | null): PrivateState['actKind'] {
  if (!pub || !self?.alive || self.spectate) return 'none';
  if (pub.phase === 'vote') return 'vote';
  if (pub.phase === 'night') {
    if (self.role === 'mafia' && pub.nightStep === 'mafia') return 'kill';
    if (self.role === 'doctor' && pub.nightStep === 'doctor') return 'protect';
    if (self.role === 'police' && pub.nightStep === 'police') return 'investigate';
    if (self.actKind === 'kill' || self.actKind === 'protect' || self.actKind === 'investigate') return self.actKind;
    return 'ack';
  }
  return self.actKind ?? 'none';
}

export function canVoteNow(pub: PublicState | null, self: PrivateState | null): boolean {
  return effectiveActKind(pub, self) === 'vote';
}

/** 호스트가 비밀 표에 반영한 뒤에만 문구를 만든다. 낙관적 표시가 아니다. */
export function voteConfirmLabel(pub: PublicState | null, self: PrivateState | null): string | null {
  if (!pub || !self || pub.phase !== 'vote' || self.vote == null) return null;
  if (self.vote === ABSTAIN_TARGET) return '투표 완료: 기권';
  const name = pub.seats[self.vote]?.name;
  if (!name) return null;
  return `투표 완료: ${name}`;
}

export { ABSTAIN_TARGET };
