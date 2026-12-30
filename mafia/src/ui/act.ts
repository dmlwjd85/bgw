import { ABSTAIN_TARGET } from '../game/engine';
import { nightActKind, NIGHT_CONFIRM_TARGET, nightPromptOf } from '../game/night';
import type { PrivateState, PublicState } from '../game/types';

/**
 * 학생 화면의 행동 종류.
 * 개인 문서가 늦거나 빠져도, 공개 단계가 투표면 투표 단추를 보여 준다.
 * 밤에는 살아 있는 모두가 같은 고르기·확인을 한다.
 */
export function effectiveActKind(pub: PublicState | null, self: PrivateState | null): PrivateState['actKind'] {
  if (!pub || !self?.alive || self.spectate) return 'none';
  // 최후의 변론: 불빛 아래 선 사람은 자기 표가 없다.
  if (pub.phase === 'vote') return pub.trial?.seat === self.seat ? 'none' : 'vote';
  if (pub.phase === 'night') {
    if (self.actKind === 'kill' || self.actKind === 'protect' || self.actKind === 'investigate' || self.actKind === 'ack') {
      return self.actKind;
    }
    return nightActKind(self.role);
  }
  return self.actKind ?? 'none';
}

export function canVoteNow(pub: PublicState | null, self: PrivateState | null): boolean {
  return effectiveActKind(pub, self) === 'vote';
}

export function nightTitleOf(pub: PublicState | null, self: PrivateState | null): string {
  if (!pub || pub.phase !== 'night') return '';
  return nightPromptOf(self?.role ?? null);
}

/** 호스트가 비밀 표에 반영한 뒤에만 문구를 만든다. 낙관적 표시가 아니다. */
export function voteConfirmLabel(pub: PublicState | null, self: PrivateState | null): string | null {
  if (!pub || !self || pub.phase !== 'vote' || self.vote == null) return null;
  if (self.vote === ABSTAIN_TARGET) return '투표 완료: 기권';
  const name = pub.seats[self.vote]?.name;
  if (!name) return null;
  return `투표 완료: ${name}`;
}

/** 밤 고르기·확인 메아리. 직업과 관계없이 같은 문구다. */
export function nightConfirmLabel(pub: PublicState | null, self: PrivateState | null): string | null {
  if (!pub || !self || pub.phase !== 'night') return null;
  if (self.ack != null) return '확인했습니다';
  if (self.pick != null) return '골랐어요';
  return null;
}

export { ABSTAIN_TARGET, NIGHT_CONFIRM_TARGET };
