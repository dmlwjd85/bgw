import { describe, expect, it } from 'vitest';
import { addBot, runBots } from './bots';
import { applyHumanSay, packSay, unpackSay, sayOptions } from './chat';
import { catchFor, claimConflicts } from './claims';
import { CATCH_CODES, CLAIM_ROLES } from './bot-lines-claim';
import { createRoom, joinSeat, setConfig, setSeatReady, startGame, tick, TRUST_START } from './engine';
import type { GameState } from './types';

const NOW = 5_000_000;
function seeded(seed = 7) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** 사람 3명 + AI 5명, 낮부터. 의사·경찰 각 1, 탐정·복수의 화신은 없음. */
function begin(rng = seeded(3)): GameState {
  let s = createRoom('2468');
  for (let i = 0; i < 3; i++) s = joinSeat(s, i, `tok-${i}`, `사람${i + 1}`).state;
  for (let i = 0; i < 5; i++) s = addBot(s, rng).state;
  s = setConfig(s, { rolesCustom: true, mafia: 2, police: 1, doctor: 1 }).state;
  s.public.seats.forEach((seat, i) => {
    if (seat.joined) s = setSeatReady(s, i, true).state;
  });
  return startGame(s, rng, NOW, 'day').state;
}

const role = (r: (typeof CLAIM_ROLES)[number]) => CLAIM_ROLES.indexOf(r);
function say(s: GameState, seat: number, pick: { kind: 'claim' | 'catch'; to: number; about: number; n: number }, at: number) {
  const res = applyHumanSay(s, seat, pick, at);
  if (res.error) throw new Error(res.error);
  return res.state;
}

describe('직업 밝히기 · 거짓말 잡기', () => {
  it('없는 직업을 대면 공개 기록만으로 거짓말이 잡히고, 잡은 사람은 신뢰도가 크게 오른다', () => {
    let s = begin();
    s = say(s, 0, { kind: 'claim', to: -1, about: role('detective'), n: 1 }, NOW + 1000);
    expect(s.public.claims?.[0]).toMatchObject({ seat: 0, role: 'detective' });
    expect(s.public.trust?.[0]).toBeLessThan(TRUST_START); // 없는 직업을 대는 건 흐름에 안 맞는다
    expect(claimConflicts(s.public)[0]).toMatchObject({ seat: 0, code: 'absent' });
    // 다음 사람의 말 선택지에 '거짓말 잡기'가 뜬다.
    expect(sayOptions(s.public, 1).some((o) => o.kind === 'catch' && o.to === 0)).toBe(true);
    const why = catchFor(s.public, 1, 0)!;
    expect(why.code).toBe('absent');
    s = say(s, 1, { kind: 'catch', to: 0, about: CATCH_CODES.indexOf('generic'), n: 2 }, NOW + 7000);
    const line = s.public.botTalk!.at(-1)!;
    expect(line.tag).toBe('catch');
    expect(line.text).toMatch(/사람1 님/);
    expect(s.public.trust?.[1]).toBe(TRUST_START + 9);
  });

  it('같은 직업 둘, 말 바꾸기도 잡힌다. 진짜 직업이면 "진짜는 저예요"', () => {
    let s = begin();
    s = say(s, 0, { kind: 'claim', to: -1, about: role('police'), n: 0 }, NOW + 1000);
    s = say(s, 1, { kind: 'claim', to: -1, about: role('police'), n: 0 }, NOW + 2000);
    expect(catchFor(s.public, 2, 1)?.code).toBe('dup');
    expect(catchFor(s.public, 0, 1)?.code).toBe('real');
    s = say(s, 1, { kind: 'claim', to: -1, about: role('doctor'), n: 0 }, NOW + 9000);
    expect(catchFor(s.public, 2, 1)).toMatchObject({ code: 'flip', prev: 'police' });
  });

  it('경찰이라고 밝히며 결과를 지어낼 수 있고, 거짓말은 되감기에 남는다', () => {
    let s = begin();
    const liar = [0, 1, 2].find((i) => s.secret.roles[i] !== 'police')!;
    s = say(s, liar, { kind: 'claim', to: 4, about: role('police'), n: 4 | 1 }, NOW + 1000);
    const line = s.public.botTalk!.at(-1)!;
    expect(line.tag).toBe('police-mafia');
    expect(line.text).toMatch(/경찰/);
    expect(s.secret.highlights?.some((h) => h.kind === 'lie' && h.seat === liar)).toBe(true);
  });

  it('채팅 칸 하나에 실어 보내고 그대로 꺼낸다', () => {
    for (const pick of [
      { kind: 'claim' as const, to: -1, about: 4, n: 6 },
      { kind: 'claim' as const, to: 9, about: 0, n: 5 },
      { kind: 'catch' as const, to: 3, about: 2, n: 7 },
    ]) {
      const packed = packSay(pick, 1_800_000_000_000);
      expect(unpackSay(packed.target, packed.at)?.pick).toEqual(pick);
    }
  });

  it('AI도 없는 직업을 댄 사람을 잡아낸다', () => {
    const rng = seeded(11);
    let s = begin(rng);
    s = say(s, 0, { kind: 'claim', to: -1, about: role('avenger'), n: 3 }, NOW + 1000);
    let now = NOW + 1000;
    for (let i = 0; i < 400 && !s.public.botTalk?.some((l) => l.tag === 'catch' && l.to === 0); i++) {
      now += 250;
      s = runBots(tick(s, now, rng), now, rng);
    }
    expect(s.public.botTalk?.some((l) => l.tag === 'catch' && l.to === 0)).toBe(true);
  });
});
