import { describe, expect, it } from 'vitest';
import { containsUndefined, noUndef, padList } from './fb-clean';

describe('padList', () => {
  it('fills a missing list with nulls', () => {
    expect(padList(undefined, 6, null)).toEqual([null, null, null, null, null, null]);
  });

  it('fills holes left after Firebase drops nulls', () => {
    expect(padList({ 0: 'tok-a', 2: 'tok-c' }, 6, null)).toEqual(['tok-a', null, 'tok-c', null, null, null]);
  });

  it('keeps a complete list', () => {
    const list = ['a', 'b', 'c', 'd', 'e', 'f'];
    expect(padList(list, 6, null)).toEqual(list);
  });
});

describe('noUndef', () => {
  it('drops undefined fields so Firebase set() can accept the payload', () => {
    const clean = noUndef({
      seatTokens: padList(undefined, 6, null),
      extra: undefined as unknown as string,
    });
    expect(clean.seatTokens).toEqual([null, null, null, null, null, null]);
    expect(Object.prototype.hasOwnProperty.call(clean, 'extra')).toBe(false);
  });
});

describe('방 복원', () => {
  it('자리 배열이 없어도 set 페이로드에 undefined가 없다', () => {
    // 호스트가 방을 만든 뒤 새로고침하면, RTDB는 전부-null seatTokens/seatUids를 버린다.
    const secretFromDb: {
      chambers: boolean[];
      credits: number[];
      tamperPool: number;
      seatTokens?: unknown;
      seatUids?: unknown;
    } = {
      chambers: Array(6).fill(false),
      credits: Array(6).fill(16),
      tamperPool: 0,
    };
    const payload = noUndef({
      ...secretFromDb,
      seatTokens: padList(secretFromDb.seatTokens, 6, null),
      seatUids: padList(secretFromDb.seatUids, 6, null),
      turnsThisRound: 0,
      eventSeq: 0,
    });
    expect(payload.seatTokens).toEqual([null, null, null, null, null, null]);
    expect(payload.seatUids).toEqual([null, null, null, null, null, null]);
    expect(containsUndefined(payload)).toBe(false);
  });
});
