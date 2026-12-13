import { describe, expect, it } from 'vitest';
import { addBot, runBots, SILENCE_MS, SILENCE_STEP } from './bots';
import { applyHumanSay, sayOptions, TRUST_STEP } from './chat';
import { applyPlayerAction, buildPrivate, createRoom, joinSeat, setConfig, setSeatReady, startGame, tick, TRUST_START } from './engine';
import type { GameState, RoomConfig } from './types';

function seeded(seed = 7) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** 사람 한 명(0번, 원하면)과 AI로 이루어진 방을 시작한다. */
function room(seed: number, extra: Partial<RoomConfig>, human = true, bots = 7) {
  const rng = seeded(seed);
  let state: GameState = createRoom('5555');
  if (human) {
    state = joinSeat(state, 0, 'human-0', '나').state;
    state = setSeatReady(state, 0, true).state;
  }
  for (let i = 0; i < bots; i++) state = addBot(state, rng).state;
  state.public.config = { ...state.public.config, mafia: 2, police: 1, doctor: 1, rolesCustom: true, ...extra };
  state = startGame(state, rng, 1_000_000).state;
  return { state, now: 1_000_000, rng };
}

function step(g: { state: GameState; now: number; rng: () => number }, ms = 250) {
  g.now += ms;
  g.state = runBots(tick(g.state, g.now, g.rng), g.now, g.rng);
}

function runUntil(g: { state: GameState; now: number; rng: () => number }, done: (s: GameState) => boolean, limit = 40_000) {
  for (let i = 0; i < limit && !done(g.state); i++) step(g);
  return done(g.state);
}

describe('신뢰도 게이지', () => {
  it('가점은 1·3·6점으로 차등 지급하고 중립과 감점은 유지한다', () => {
    expect([0, 0.5, 1, 1.5, 2, 3].map(score => TRUST_STEP[score])).toEqual([-6, -3, 0, 1, 3, 6]);
  });

  it('근거 있는 의심을 하면 3점 오르고 100점을 넘지 않는다', () => {
    const g = room(9, {});
    runUntil(g, (s) => s.public.phase === 'day');
    const pub = g.state.public;
    const to = pub.seats.findIndex((p, i) => i !== 0 && p.joined && p.alive);
    pub.suspectCounts = pub.seats.map((_, i) => i === to ? 2 : 0);
    pub.botTalk = [];
    for (const start of [50, 99]) {
      pub.trust![0] = start;
      const result = applyHumanSay(g.state, 0, { kind: 'accuse', to, about: -1, n: 0 }, g.now + 6000);
      expect(result.error).toBeUndefined();
      expect(result.state.public.trust?.[0]).toBe(Math.min(100, start + 3));
    }
  });

  it('처음엔 50, 흐름에 안 맞는 말은 깎이고 0~100 안에 머문다', () => {
    const g = room(9, {});
    expect(g.state.public.trust?.[0]).toBe(TRUST_START);
    runUntil(g, (s) => s.public.phase === 'day');
    let state = g.state;
    let now = g.now;
    for (let i = 0; i < 30; i++) {
      now += 6000;
      const said = applyHumanSay(state, 0, { kind: 'unsure', to: -1, about: -1, n: i % 3 }, now);
      if (!said.error) state = said.state;
    }
    const trust = state.public.trust?.[0] ?? -1;
    expect(trust).toBeLessThan(TRUST_START);
    expect(trust).toBeGreaterThanOrEqual(0);
  });
});

describe('흐름에 어긋나는 대사와 침묵', () => {
  it('대사 셋 중 하나는 흐름에 어긋나 고르면 신뢰도가 깎인다', () => {
    const g = room(11, {});
    runUntil(g, (s) => s.public.phase === 'day');
    let state = g.state;
    let now = g.now;
    let checked = 0;
    for (let round = 0; round < 12; round++) {
      now += 6000;
      const opts = sayOptions(state.public, 0);
      if (opts.length < 3) continue;
      const before = state.public.trust?.[0] ?? TRUST_START;
      const deltas = opts.map((opt) => (applyHumanSay(state, 0, opt, now).state.public.trust?.[0] ?? TRUST_START) - before);
      expect(deltas.filter((d) => d < 0).length).toBeGreaterThanOrEqual(1);
      checked++;
      // 다음 판을 위해 손해 없는 말을 하나 골라 대화를 이어 간다.
      const good = opts[deltas.findIndex((d) => d >= 0)] ?? opts[0];
      state = applyHumanSay(state, 0, good, now).state;
      for (let k = 0; k < 8; k++) {
        now += 250;
        state = runBots(tick(state, now, g.rng), now, g.rng);
      }
    }
    expect(checked).toBeGreaterThan(5);
  });

  it('낮에 말없이 시간이 지나면 신뢰도가 조금씩 깎인다', () => {
    const g = room(13, {});
    runUntil(g, (s) => s.public.phase === 'day');
    g.state.public.trust![0] = 50;
    const start = g.now;
    runUntil(g, (s) => s.public.phase !== 'day' || g.now - start > SILENCE_MS * 3 + 22_000);
    const trust = g.state.public.trust?.[0] ?? 50;
    if (g.state.public.phase === 'day') expect(trust).toBeLessThanOrEqual(50 - SILENCE_STEP * 2);
    else expect(trust).toBeLessThan(50);
  });
});

describe('변호사의 최후 변론', () => {
  /** 0번이 변호사이고, 0번이 아닌 누군가가 추방되려는 순간까지 간다. */
  function defenseRoom() {
    for (let seed = 1; seed < 400; seed++) {
      const g = room(seed, { lawyer: 1 });
      if (g.state.secret.roles[0] !== 'lawyer') continue;
      const hit = runUntil(g, (s) => s.public.phase === 'ended' || (s.public.defense != null && s.public.defense.target !== 0));
      if (hit && g.state.public.defense) return g;
    }
    throw new Error('변론 장면을 찾지 못했습니다');
  }

  it('변호사가 살리면 추방을 면하고, 한 판에 한 번뿐이다', () => {
    const g = defenseRoom();
    const target = g.state.public.defense!.target;
    const mine = buildPrivate(g.state, 0);
    expect(mine.lawyer?.ask?.target).toBe(target);
    // 변호사가 아닌 사람은 변론할 수 없다.
    const other = g.state.public.seats.findIndex((seat, i) => i !== 0 && seat.alive && g.state.secret.roles[i] !== 'lawyer');
    expect(applyPlayerAction(g.state, { type: 'vote', seat: other, target }, g.now).error).toBeTruthy();
    g.state = applyPlayerAction(g.state, { type: 'vote', seat: 0, target }, g.now).state;
    step(g);
    expect(g.state.public.seats[target].alive).toBe(true);
    expect(g.state.secret.lawyerUsed).toBe(true);
    expect(g.state.public.defense).toBeNull();
    expect(g.state.secret.highlights?.some((row) => row.kind === 'defense' && row.seat === target)).toBe(true);
    // 다음 투표부터는 변론 없이 바로 추방된다.
    const again = runUntil(g, (s) => s.public.phase === 'ended' || s.public.defense != null);
    expect(again && g.state.public.defense == null).toBe(true);
  });

  it('시간 안에 고르지 않으면 그대로 추방된다', () => {
    const g = defenseRoom();
    const target = g.state.public.defense!.target;
    runUntil(g, (s) => s.public.defense == null);
    expect(g.state.public.seats[target].alive).toBe(false);
    expect(g.state.secret.lawyerUsed).toBeFalsy();
  });

  it('AI 변호사도 스스로 판단하고 게임은 끝까지 간다', () => {
    let defended = 0;
    for (let seed = 1; seed <= 25; seed++) {
      const g = room(seed, { lawyer: 1 }, false, 8);
      expect(runUntil(g, (s) => s.public.phase === 'ended', 80_000)).toBe(true);
      defended += g.state.public.replay?.filter((row) => row.kind === 'defense').length ?? 0;
    }
    expect(defended).toBeGreaterThan(0);
  });
});

describe('연인', () => {
  it('연인 한 명이 떠나면 다른 한 명도 같은 날 슬픔에 떠나고, 마피아와도 연인이 된다', () => {
    let griefs = 0;
    let mixed = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const g = room(seed, { lovers: true }, false, 8);
      const lovers = g.state.secret.lovers!;
      expect(lovers).toHaveLength(2);
      if (lovers.some((seat) => g.state.secret.roles[seat] === 'mafia')) mixed += 1;
      expect(buildPrivate(g.state, lovers[0]).lover?.seat).toBe(lovers[1]);
      runUntil(g, (s) => s.public.phase === 'ended', 80_000);
      const alive = lovers.map((seat) => g.state.public.seats[seat].alive);
      expect(alive[0]).toBe(alive[1]);
      griefs += g.state.public.replay?.filter((row) => row.kind === 'grief').length ?? 0;
    }
    expect(griefs).toBeGreaterThan(0);
    expect(mixed).toBeGreaterThan(0);
  });

  it('마피아 AI는 다른 사람이 있으면 자기 연인을 노리지 않는다', () => {
    let checked = 0;
    let killed = 0;
    for (let seed = 1; seed <= 120 && checked < 12; seed++) {
      const g = room(seed, { lovers: true, mafia: 1 }, false, 8);
      const lovers = g.state.secret.lovers!;
      const mafiaLover = lovers.find((seat) => g.state.secret.roles[seat] === 'mafia');
      if (mafiaLover == null) continue;
      const partner = lovers[0] === mafiaLover ? lovers[1] : lovers[0];
      checked += 1;
      runUntil(g, (s) => s.public.phase === 'ended', 80_000);
      if ((g.state.public.replay ?? []).some((row) => row.kind === 'death' && row.seat === partner)) killed += 1;
    }
    expect(checked).toBeGreaterThan(3);
    expect(killed).toBe(0);
  });
});

describe('결과 화면 되감기와 난이도', () => {
  it('끝나면 날짜별 장면이 직업과 함께 남는다', () => {
    const g = room(3, { lawyer: 1, lovers: true }, false, 8);
    runUntil(g, (s) => s.public.phase === 'ended', 80_000);
    const rows = g.state.public.replay ?? [];
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((row) => row.day >= 0 && row.text.length > 0)).toBe(true);
    expect(rows.some((row) => row.role)).toBe(true);
    for (const lie of rows.filter((row) => row.kind === 'lie')) expect(lie.note).toMatch(/실제로는/);
  });

  it('난이도는 로비에서만 바뀌고, 쉬움일수록 마피아가 말실수를 더 한다', () => {
    let state = createRoom('1234');
    state = setConfig(state, { difficulty: 'hard' }).state;
    expect(state.public.config.difficulty).toBe('hard');
    const slips = { easy: 0, hard: 0 };
    for (const diff of ['easy', 'hard'] as const) {
      for (let seed = 1; seed <= 14; seed++) {
        const g = room(seed, { difficulty: diff }, false, 8);
        runUntil(g, (s) => s.public.phase === 'ended', 80_000);
        slips[diff] += (g.state.public.replay ?? []).filter((row) => row.kind === 'lie' || row.kind === 'fluster' || row.kind === 'breakdown').length;
      }
    }
    expect(slips.easy).toBeGreaterThan(slips.hard);
  });
});

describe('대사량과 판의 다양성', () => {
  it('100판을 돌려도 같은 대화가 나오는 판은 없다', () => {
    const seen = new Set<string>();
    const opening = new Set<string>();
    for (let seed = 1; seed <= 100; seed++) {
      const g = room(seed * 7919, {}, false, 8);
      runUntil(g, (s) => s.public.phase === 'ended', 80_000);
      const talk = (g.state.public.botTalk ?? []).map((line) => line.text);
      seen.add(talk.join('\n'));
      opening.add(talk.slice(0, 6).join('\n'));
    }
    expect(seen.size).toBe(100);
    expect(opening.size).toBe(100);
  }, 120_000);

  it('같은 운(시드)으로 시작해도 판이 다르면 말버릇이 달라 대화가 갈린다', () => {
    const talkOf = (start: number) => {
      const rng = seeded(42);
      let state: GameState = createRoom('7777');
      for (let i = 0; i < 8; i++) state = addBot(state, rng).state;
      state.public.config = { ...state.public.config, mafia: 2, police: 1, doctor: 1, rolesCustom: true };
      state = startGame(state, rng, start).state;
      const g = { state, now: start, rng };
      runUntil(g, (s) => s.public.phase === 'ended', 80_000);
      return (g.state.public.botTalk ?? []).map((line) => line.text).join('\n');
    };
    expect(talkOf(1_000_000)).not.toBe(talkOf(2_000_003));
  });
});

describe('변호사의 자기 변론', () => {
  it('변호사 자신이 추방될 때도 한 번은 스스로를 살릴 수 있다', () => {
    for (let seed = 1; seed < 600; seed++) {
      const g = room(seed, { lawyer: 1 });
      if (g.state.secret.roles[0] !== 'lawyer') continue;
      const hit = runUntil(g, (s) => s.public.phase === 'ended' || s.public.defense?.target === 0);
      if (!hit || g.state.public.defense?.target !== 0) continue;
      expect(buildPrivate(g.state, 0).lawyer?.ask?.target).toBe(0);
      g.state = applyPlayerAction(g.state, { type: 'vote', seat: 0, target: 0 }, g.now).state;
      step(g);
      expect(g.state.public.seats[0].alive).toBe(true);
      expect(g.state.public.outcome ?? g.state.public.subcaption).toContain('자기 변론');
      expect(g.state.secret.lawyerUsed).toBe(true);
      return;
    }
    throw new Error('자기 변론 장면을 찾지 못했습니다');
  });
});
