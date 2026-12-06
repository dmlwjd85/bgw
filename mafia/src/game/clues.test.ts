import { describe, expect, it } from 'vitest';
import { combinations, createSlipDeck, filterWorlds, holds, predsClash, publicText, slipText, type SlipSeat } from './clues';

function room(n: number, mafia: number, seed = 1): SlipSeat[] {
  return Array.from({ length: n }, (_, seat) => ({
    seat,
    icon: ((seat + seed) % 29) + 1 === 8 ? 9 : ((seat + seed) % 29) + 1,
    mafia: seat < mafia,
  }));
}

describe('추리 쪽지', () => {
  it('시민 쪽지는 실제 명단에서 참이고 한 장으로 좁혀지지 않는다', () => {
    const seats = room(8, 2, 3);
    const deck = createSlipDeck(seats, 'normal', mulberry32(4));
    expect(deck.error).toBeUndefined();
    const truth = [0, 1];
    const icons = new Map(seats.map((s) => [s.seat, s.icon]));
    const worlds = combinations(seats.map((s) => s.seat), 2);
    for (const slip of deck.deck!.slips) {
      expect(holds(slip.pred, truth, icons)).toBe(true);
      expect(filterWorlds(worlds, [slip.pred], icons).length).toBeGreaterThan(1);
      expect(slipText(slip.pred).length).toBeGreaterThan(4);
      if (!slip.halfPlain) {
        const full = filterWorlds(worlds, [slip.pred], icons);
        const half = filterWorlds(worlds, [slip.half], icons);
        expect(half.length).toBeGreaterThanOrEqual(full.length);
        expect(holds(slip.half, truth, icons)).toBe(true);
      }
    }
  });

  it('여러 인원에서 검수를 통과하는 쪽지를 만든다', () => {
    let made = 0;
    for (const n of [4, 6, 8, 12]) {
      for (let seed = 1; seed <= 8; seed++) {
        const mafia = Math.max(1, Math.floor((n - 1) / 3));
        const deck = createSlipDeck(room(n, mafia, seed), seed % 3 === 0 ? 'hard' : 'normal', mulberry32(seed * 10 + n));
        expect(deck.error, `${n}/${mafia}/${seed} ${deck.error}`).toBeUndefined();
        made += 1;
      }
    }
    expect(made).toBeGreaterThan(20);
  });

  it('경계 인원과 없는 특징에서도 검수를 통과한다', () => {
    for (const n of [4, 5, 15]) {
      const mafia = n === 15 ? 4 : n === 5 ? 1 : 1;
      for (let seed = 1; seed <= 4; seed++) {
        const deck = createSlipDeck(room(n, mafia, seed + 2), 'normal', mulberry32(seed * 17 + n));
        expect(deck.error, `${n} ${deck.error}`).toBeUndefined();
        const truth = deck.deck!.slips.length ? [...Array(mafia).keys()] : [];
        const icons = new Map(room(n, mafia, seed + 2).map((s) => [s.seat, s.icon]));
        const worlds = combinations(Array.from({ length: n }, (_, i) => i), mafia);
        for (const slip of deck.deck!.slips) {
          expect(filterWorlds(worlds, [slip.pred], icons).length).toBeGreaterThan(1);
          expect(holds(slip.pred, truth, icons)).toBe(true);
        }
      }
    }
    const plain = Array.from({ length: 6 }, (_, seat) => ({ seat, icon: 23, mafia: seat < 2 }));
    const deck = createSlipDeck(plain, 'normal', mulberry32(9));
    expect(deck.error, deck.error).toBeUndefined();
    for (const slip of deck.deck!.slips) {
      const text = JSON.stringify(slip.pred);
      expect(text).not.toContain('glasses');
      expect(text).not.toContain('hat');
      expect(text).not.toContain('necktie');
    }
  });

  it('함께 참인 두 쪽지를 모순으로 보지 않는다', () => {
    const seats = room(6, 2);
    const truth = [0, 1];
    const icons = new Map(seats.map((s) => [s.seat, s.icon]));
    const worlds = combinations([0, 1, 2, 3, 4, 5], 2);
    const a = { kind: 'notSeat' as const, seat: 5 };
    const b = { kind: 'notSeat' as const, seat: 4 };
    expect(holds(a, truth, icons) && holds(b, truth, icons)).toBe(true);
    expect(predsClash(a, b, worlds, icons)).toBe(false);
    expect(publicText({ pred: a, half: a, halfPlain: true, status: 'full' } as never)).toContain('마피아가 아니다');
  });
});

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
