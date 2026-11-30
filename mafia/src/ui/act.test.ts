import { describe, expect, it } from 'vitest';
import { createRoom } from '../game/engine';
import type { PrivateState } from '../game/types';
import { canVoteNow, effectiveActKind } from './act';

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
});
