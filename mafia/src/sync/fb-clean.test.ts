import { describe, expect, it } from 'vitest';
import { SEAT_COUNT } from '../game/engine';
import { containsUndefined, noUndef, padList } from './fb-clean';

describe('padList', () => {
  it('fills a missing list with nulls', () => {
    expect(padList(undefined, SEAT_COUNT, null)).toEqual(Array(SEAT_COUNT).fill(null));
  });

  it('fills holes left after Firebase drops nulls', () => {
    const padded = padList({ 0: 'tok-a', 2: 'tok-c' }, SEAT_COUNT, null);
    expect(padded).toHaveLength(SEAT_COUNT);
    expect(padded[0]).toBe('tok-a');
    expect(padded[1]).toBeNull();
    expect(padded[2]).toBe('tok-c');
    expect(padded.slice(3).every((item) => item === null)).toBe(true);
  });

  it('keeps a complete list', () => {
    const list = Array.from({ length: SEAT_COUNT }, (_, i) => `tok-${i}`);
    expect(padList(list, SEAT_COUNT, null)).toEqual(list);
  });
});

describe('noUndef', () => {
  it('drops undefined fields so Firebase set() can accept the payload', () => {
    const clean = noUndef({
      seatTokens: padList(undefined, SEAT_COUNT, null),
      extra: undefined as unknown as string,
    });
    expect(clean.seatTokens).toEqual(Array(SEAT_COUNT).fill(null));
    expect(Object.prototype.hasOwnProperty.call(clean, 'extra')).toBe(false);
  });
});

describe('이름 페이로드', () => {
  it('바꾼 자리 이름이 들어 있어도 set 페이로드에 undefined가 없다', () => {
    const seats = padList(undefined, SEAT_COUNT, (index) => ({
      name: `${index + 1}번`,
      joined: false,
      alive: false,
      icon: index + 1,
      ready: false,
    }));
    seats[0] = { name: '하늘빛', joined: true, alive: false, icon: 1, ready: false };
    const payload = noUndef({
      seats,
      seatTokens: padList({ 0: 'tok-a' }, SEAT_COUNT, null),
      extra: undefined as unknown as string,
    });
    expect(payload.seats[0].name).toBe('하늘빛');
    expect(payload.seatTokens[0]).toBe('tok-a');
    expect(payload.seatTokens[1]).toBeNull();
    expect(Object.prototype.hasOwnProperty.call(payload, 'extra')).toBe(false);
    expect(containsUndefined(payload)).toBe(false);
  });
});

describe('방 복원', () => {
  it('자리 배열이 없어도 set 페이로드에 undefined가 없다', () => {
    // 호스트가 방을 만든 뒤 새로고침하면, RTDB는 전부-null seatTokens/seatUids를 버린다.
    const secretFromDb: {
      failCount: number;
      seatTokens?: unknown;
      seatUids?: unknown;
    } = {
      failCount: 0,
    };
    const payload = noUndef({
      ...secretFromDb,
      seatTokens: padList(secretFromDb.seatTokens, SEAT_COUNT, null),
      seatUids: padList(secretFromDb.seatUids, SEAT_COUNT, null),
    });
    expect(payload.seatTokens).toEqual(Array(SEAT_COUNT).fill(null));
    expect(payload.seatUids).toEqual(Array(SEAT_COUNT).fill(null));
    expect(payload.seatTokens).toHaveLength(SEAT_COUNT);
    expect(containsUndefined(payload)).toBe(false);
  });
});
