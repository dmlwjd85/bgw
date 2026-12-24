import { afterEach, describe, expect, it, vi } from 'vitest';
import { buried, cleared, currentAlibi, roomHints, roomName } from './alibi';
import { addBot, runBots } from './bots';
import { makePlan, randomFor } from './casebook';
import { applyPlayerAction, buildPrivate, createRoom, joinSeat, setSeatReady, SOLO_DARK_MS, tick } from './engine';
import { sayOptions } from './chat';
import { proofSets } from './hearing';
import { investigate, startCase } from './investigate';
import { NIGHT_CONFIRM_TARGET } from './night';
import { levels, type SoloLevel } from './solo-level';
import { soloReview } from './solo-review';
import type { GameState } from './types';

const T = 1_770_000_000_000;
function deal(level: SoloLevel, seed: number, role?: 'mafia' | 'town'): GameState {
  for (let k = seed; k < seed + 60; k++) {
    let s = setSeatReady(joinSeat(createRoom('7359'), 0, 'me', '하늘').state, 0, true).state;
    for (let i = 0; i < levels[level].bots; i++) s = addBot(s).state;
    s = startCase(s, { ...makePlan('story', k % 6, '20261225', k * 7919), level }, T, 'case' + k).state;
    if (!role || (s.secret.roles[0] === 'mafia') === (role === 'mafia')) return s;
  }
  throw new Error('no deal');
}
function play(s: GameState, until: (s: GameState) => boolean, seed = 5) {
  const rng = randomFor(seed);
  vi.spyOn(Math, 'random').mockImplementation(rng);
  for (let t = T + 1000; t < T + 3_600_000 && !until(s) && s.public.phase !== 'ended'; t += 1000) {
    if (s.public.phase === 'day' && s.public.seats[0].alive && !s.public.nextReady?.[0]) s = setSeatReady(s, 0, true).state;
    // 쉬움은 사람이 고를 때까지 기다린다: 밤과 투표에는 맨 앞 사람을 고른다
    if (s.public.seats[0].alive && (s.public.phase === 'vote' ? !s.secret.votes[0] : s.public.phase === 'night' && s.secret.acks[0] == null)) {
      for (const [target, seat] of s.public.seats.entries()) {
        if (!target || !seat.alive) continue;
        const move = applyPlayerAction(s, { type: s.public.phase === 'vote' ? 'vote' : 'night', seat: 0, target }, t);
        if (move.error) continue;
        s = s.public.phase === 'vote' ? move.state : applyPlayerAction(move.state, { type: 'night', seat: 0, target: NIGHT_CONFIRM_TARGET }, t).state;
        break;
      }
    }
    s = runBots(tick(s, t, rng), t, rng);
  }
  return s;
}
afterEach(() => vi.restoreAllMocks());

describe('혼자 하기 공정함', () => {
  it('보통은 일곱 명 가운데 마피아가 둘이고, 쉬움은 다섯 명 가운데 하나다', () => {
    for (const [level, size, mafia] of [['easy', 5, 1], ['normal', 7, 2]] as const) {
      const s = deal(level, 3);
      expect(s.public.joined).toBe(size);
      expect(s.secret.roles.filter((r) => r === 'mafia')).toHaveLength(mafia);
    }
  });
  it('쉬움과 보통에서는 첫날 밤에 내가 떠나지 않는다', () => {
    for (let k = 0; k < 12; k++) {
      const s = play(deal(k % 2 ? 'easy' : 'normal', 40 + k * 3, 'town'), (x) => x.public.phase === 'day' && x.public.day === 2, k + 1);
      expect((s.public.replay ?? s.secret.highlights ?? []).some((h) => h.kind === 'death' && h.seat === 0 && h.day <= 2)).toBe(false);
    }
  });
  it('내가 마피아면 수첩의 거짓말쟁이는 시민이고, 시민이면 후보 안에 마피아가 있다', () => {
    for (let k = 0; k < 20; k++) {
      const evil = deal('normal', 200 + k, 'mafia');
      expect(evil.secret.roles[evil.secret.mystery!.changed]).not.toBe('mafia');
      const good = deal('normal', 400 + k, 'town');
      expect(good.secret.mystery!.suspects.some((i) => good.secret.roles[i] === 'mafia')).toBe(true);
    }
  });
  it('정전 때는 구두 소리가 나는 곳을 알려 주고, 조용한 곳에 숨으면 산다', () => {
    const night = (level: SoloLevel, pick: 'quiet' | 'noisy' | 'none') => {
      let s = deal(level, 600, 'town');
      s.secret.blackout = { at: T + 1000, darkMs: 3000 };
      s = tick(s, T + 1000, Math.random);
      const view = buildPrivate(s, 0).blackout!;
      expect(view.noise).toHaveLength(levels[level].noise);
      expect(new Set(view.noise).size).toBe(levels[level].noise);
      const spot = [0, 1, 2, 3].find((i) => view.noise!.includes(i) === (pick === 'noisy'))!;
      if (pick !== 'none') s = applyPlayerAction(s, { type: 'night', seat: 0, target: spot }, T + 2000).state;
      s.secret.blackout!.shot = { target: 0, hit: pick === 'quiet' };
      return tick(s, T + 1000 + SOLO_DARK_MS, Math.random).public.seats[0].alive;
    };
    for (const level of ['normal', 'humanoid'] as const) {
      expect(night(level, 'quiet')).toBe(true);
      expect(night(level, 'noisy')).toBe(false);
      expect(night(level, 'none')).toBe(false);
    }
  });
});

describe('두 장 비교', () => {
  const both = (s: GameState, i: number) => investigate(investigate(s, { kind: 'where', seat: i }, T + 10), { kind: 'record', seat: s.secret.mystery!.witness[i] }, T + 20);
  const pair = (s: GameState, i: number) => ({
    left: s.secret.mystery!.notes.findIndex((n) => n.kind === 'where' && n.subject === i),
    right: s.secret.mystery!.notes.findIndex((n) => n.kind === 'record' && n.subject === i),
  });
  it('같은 두 장을 같다고 하면 믿음을 잃지 않고, 다르다고 몰면 잃는다', () => {
    const s = deal('normal', 9);
    const honest = s.secret.mystery!.suspects.find((i) => i !== s.secret.mystery!.changed)!;
    const ready = both(s, honest), trust = ready.public.trust![0];
    const same = investigate(ready, { kind: 'compare', ...pair(ready, honest), same: true }, T + 30);
    expect(same.public.trust![0]).toBe(trust);
    expect(same.secret.mystery!.compared).toContain(honest);
    expect(same.secret.mystery!.mistakes).toBe(0);
    const blame = investigate(ready, { kind: 'compare', ...pair(ready, honest), same: false }, T + 30);
    expect(blame.public.trust![0]).toBe(trust - 3);
    expect(blame.secret.mystery!.solved).toBe(false);
  });
  it('다른 두 장을 같다고 하면 답을 알려 주지 않고 다시 고르게 한다', () => {
    const s = deal('normal', 9), liar = s.secret.mystery!.changed;
    const ready = both(s, liar), trust = ready.public.trust![0];
    const miss = investigate(ready, { kind: 'compare', ...pair(ready, liar), same: true }, T + 30);
    expect(miss.secret.mystery!.solved).toBe(false);
    expect(miss.secret.mystery!.compared).not.toContain(liar);
    expect(miss.public.trust![0]).toBe(trust - 3);
    expect(investigate(miss, { kind: 'compare', ...pair(miss, liar), same: false }, T + 40).secret.mystery!.solved).toBe(true);
  });
});

describe('돌아보기', () => {
  it('끝난 뒤에만 나오고, 세 줄과 다음에 해 볼 것 하나를 알려 준다', () => {
    const s = deal('normal', 21, 'town');
    expect(soloReview(s)).toBeNull();
    const done = play(s, () => false, 3);
    expect(done.public.phase).toBe('ended');
    const review = soloReview(done)!;
    expect(review.rows.map((r) => r.title)).toEqual(['거짓말 찾기', '투표', '살아남기']);
    expect(review.rows[0].ok).toBe(false);
    expect(review.tip).toContain('사건 수첩');
  });
});

describe('아침 쪽지', () => {
  const dawn = (level: SoloLevel, seed: number, role: 'mafia' | 'town') => {
    for (let k = 0; k < 40; k++) {
      const s = play(deal(level, seed + k * 7, role), (x) => x.public.phase === 'day' && x.public.day === 2, k + 2);
      if (s.public.phase === 'day' && currentAlibi(s)) return s;
    }
    throw new Error('no dawn');
  };
  it('첫날과 휴머노이드에는 오지 않고, 둘째 날부터 온다', () => {
    expect(currentAlibi(deal('normal', 31))).toBeUndefined();
    expect(currentAlibi(dawn('normal', 31, 'town'))!.seats).toHaveLength(levels.normal.letters);
    const human = play(deal('humanoid', 31, 'town'), (x) => x.public.phase === 'day' && x.public.day === 2);
    expect(human.secret.mystery!.alibis).toBeUndefined();
  });
  it('쪽지와 맞는 사람은 딱 한 명이고 늘 마피아가 아니다', () => {
    for (let k = 0; k < 14; k++) {
      const s = dawn((['easy', 'normal', 'hard'] as const)[k % 3], 900 + k * 41, k % 2 ? 'mafia' : 'town');
      const a = currentAlibi(s)!;
      expect(a.said.filter((room) => room === a.room)).toHaveLength(1);
      expect(a.seats[a.said.indexOf(a.room)]).toBe(a.clear);
      expect(s.secret.roles[a.clear]).not.toBe('mafia');
      expect(new Set(a.said).size).toBe(a.said.length);
      expect(a.seats.every((i) => i !== 0 && s.public.seats[i].alive)).toBe(true);
      expect(roomHints[a.room][a.hint]).toBeTruthy();
      expect(roomHints[a.room][a.hint]).not.toContain(roomName(a.room));
    }
  });
  it('풀면 모두에게 알려지고 내 물음표가 떨어진다. 틀리면 답을 알려 주지 않는다', () => {
    let s = dawn('normal', 1300, 'town');
    const a = currentAlibi(s)!, trust = s.public.trust![0];
    const wrong = investigate(s, { kind: 'alibi', seat: a.clear, same: false }, T + 1);
    expect(wrong.public.trust![0]).toBe(trust - 3);
    expect(currentAlibi(wrong)!.checked).toEqual([]);
    expect(currentAlibi(wrong)!.result).toBeUndefined();
    const other = a.seats.find((i) => i !== a.clear)!;
    s = investigate(s, { kind: 'alibi', seat: other, same: false }, T + 1);
    expect(currentAlibi(s)!.checked).toEqual([other]);
    expect(s.public.trust![0]).toBe(trust);
    s.secret.suspects[0] = a.clear;
    s = investigate(s, { kind: 'alibi', seat: a.clear, same: true }, T + 2);
    expect(cleared(s.secret.mystery)).toEqual([a.clear]);
    expect(s.secret.suspects[0]).toBeNull();
    expect(s.public.botTalk!.some((l) => l.tag === 'cleared' && l.to === a.clear)).toBe(true);
    expect(investigate(s, { kind: 'alibi', seat: a.clear, same: true }, T + 3)).toBe(s);
    for (const salt of [1, 2, 3]) {
      s.public.botTalk = s.public.botTalk!.concat(Array.from({ length: salt }, () => ({ seat: a.clear, text: '…', at: T, key: 'day:2' })));
      expect(sayOptions(s.public, 0, { clear: cleared(s.secret.mystery) }).some((o) => o.kind === 'accuse' && o.to === a.clear)).toBe(false);
    }
  });
  it('내가 마피아면 쪽지를 숨기고, 아무에게도 알리지 않는다', () => {
    const s = dawn('normal', 1700, 'mafia'), a = currentAlibi(s)!, lines = s.public.botTalk?.length ?? 0;
    const done = investigate(s, { kind: 'alibi', seat: a.clear, same: true }, T + 2);
    expect(buried(done.secret.mystery)).toEqual([a.clear]);
    expect(cleared(done.secret.mystery)).toEqual([]);
    expect(done.public.botTalk?.length ?? 0).toBe(lines);
  });
});

describe('휴머노이드 첫날 길잡이', () => {
  it('꼭 필요한 영수증 한 장이 골라져 있고, 뗄 수 없다', () => {
    let s = deal('humanoid', 55);
    const h = s.secret.mystery!.hearings![0];
    expect(h.selected).toEqual([h.given]);
    expect(proofSets(h).some((set) => set.includes(h.given!))).toBe(true);
    for (const seat of h.witnesses) s = investigate(s, { kind: 'where', seat }, T + 1);
    expect(investigate(s, { kind: 'exhibit', index: h.given! }, T + 2)).toBe(s);
  });
});
