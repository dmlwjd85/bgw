import { describe, expect, it } from 'vitest';
import { ABSTAIN_TARGET, createRoom } from '../game/engine';
import type { PrivateState } from '../game/types';
import { canVoteNow, effectiveActKind, voteConfirmLabel } from './act';

function self(over: Partial<PrivateState> = {}): PrivateState {
  return {
    seat: 0,
    joined: true,
    role: 'citizen',
    alive: true,
    spectate: false,
    canAct: false,
    actKind: 'none',
    fellows: [],
    directive: null,
    pick: null,
    ack: null,
    blockedTarget: null,
    investigation: null,
    vote: null,
    ...over,
  };
}

describe('학생 투표 화면', () => {
  it('개인 문서의 actKind가 비어도 공개 단계가 투표면 투표한다', () => {
    const pub = createRoom('2222').public;
    pub.phase = 'vote';
    expect(effectiveActKind(pub, self({ actKind: 'none', canAct: false }))).toBe('vote');
    expect(canVoteNow(pub, self({ actKind: 'none' }))).toBe(true);
    expect(canVoteNow(pub, self({ alive: false, spectate: true }))).toBe(false);
  });

  it('밤에는 직업과 관계없이 살아 있으면 확인한다', () => {
    const pub = createRoom('2223').public;
    pub.phase = 'night';
    pub.nightStep = 'mafia';
    expect(effectiveActKind(pub, self({ role: 'citizen', actKind: 'none' }))).toBe('ack');
    expect(effectiveActKind(pub, self({ role: 'mafia', actKind: 'none' }))).toBe('kill');
    expect(effectiveActKind(pub, self({ role: 'doctor', actKind: 'none' }))).toBe('ack');
  });

  it('투표 완료 문구는 메아리 표가 있을 때만 만든다', () => {
    const pub = createRoom('2224').public;
    pub.phase = 'vote';
    pub.seats[2] = { ...pub.seats[2], name: '하늘빛', joined: true, alive: true };
    expect(voteConfirmLabel(pub, self({ vote: null }))).toBeNull();
    expect(voteConfirmLabel(pub, self({ vote: 2 }))).toBe('투표 완료: 하늘빛');
    expect(voteConfirmLabel(pub, self({ vote: ABSTAIN_TARGET }))).toBe('투표 완료: 기권');
  });
});
