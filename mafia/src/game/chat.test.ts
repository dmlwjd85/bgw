import { describe, expect, it } from 'vitest';
import { addBot, runBots } from './bots';
import { applyHumanSay, packSay, SAY_COOLDOWN_MS, sayOptions, sayText, unpackSay, type SayPick } from './chat';
import { createRoom, joinSeat, setSeatReady, startGame, tick } from './engine';
import type { BotLine, GameState } from './types';

function seeded(seed = 7) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** 사람 한 명(0번)과 AI 일곱이 낮 토론을 하는 방. */
function dayRoom(seed = 9) {
  const rng = seeded(seed);
  let state: GameState = createRoom('7777');
  state = joinSeat(state, 0, 'human-0', '나').state;
  state = setSeatReady(state, 0, true).state;
  for (let i = 0; i < 7; i++) state = addBot(state, rng).state;
  state.public.config = { ...state.public.config, mafia: 2, police: 1, doctor: 1, rolesCustom: true };
  state = startGame(state, rng, 1_000_000).state;
  let now = 1_000_000;
  while (state.public.phase !== 'day') {
    now += 250;
    state = runBots(tick(state, now, rng), now, rng);
  }
  return { state, now, rng };
}

describe('사람의 낮 토론 채팅', () => {
  it('낮에는 대사 세 가지가 주어지고, 밤에는 없다', () => {
    const { state } = dayRoom();
    const opts = sayOptions(state.public, 0);
    expect(opts).toHaveLength(3);
    for (const opt of opts) {
      expect(opt.text.length).toBeGreaterThan(3);
      expect(opt.label.length).toBeGreaterThan(0);
      expect(sayText(state.public, opt)).toBe(opt.text);
    }
    expect(new Set(opts.map((opt) => opt.text)).size).toBe(3);
    expect(sayOptions({ ...state.public, phase: 'night' }, 0)).toEqual([]);
  });

  it('고른 대사가 대화에 올라가고 물음표가 붙으며, 5초 안에는 다시 말할 수 없다', () => {
    const { state, now } = dayRoom();
    const pick: SayPick = { kind: 'accuse', to: 3, about: -1, n: 0 };
    const said = applyHumanSay(state, 0, pick, now);
    expect(said.error).toBeUndefined();
    const line = said.state.public.botTalk.at(-1) as BotLine;
    expect(line.seat).toBe(0);
    expect(line.to).toBe(3);
    expect(line.tag).toBe('accuse');
    expect(line.text).toContain(state.public.seats[3].name);
    expect(said.state.secret.suspects[0]).toBe(3);
    expect(said.state.secret.botMemo?.some((m) => m.s === 0 && m.k === 'acc' && m.t === 3)).toBe(true);
    expect(applyHumanSay(said.state, 0, pick, now + 2000).error).toBeTruthy();
    expect(applyHumanSay(said.state, 0, { kind: 'unsure', to: -1, about: -1, n: 1 }, now + SAY_COOLDOWN_MS).error).toBeUndefined();
  });

  it('AI는 사람이 건 말에 대답한다: 지목하면 해명하고, 물으면 의심하는 사람을 말한다', () => {
    for (const kind of ['accuse', 'ask'] as const) {
      const room = dayRoom(kind === 'accuse' ? 9 : 21);
      let { state, now } = room;
      const said = applyHumanSay(state, 0, { kind, to: 4, about: -1, n: 0 }, now);
      state = said.state;
      const at = now;
      let reply: BotLine | undefined;
      for (let i = 0; i < 80 && !reply; i++) {
        now += 250;
        state = runBots(tick(state, now, room.rng), now, room.rng);
        reply = state.public.botTalk.find((line) => line.seat === 4 && line.at > at);
      }
      expect(reply, `${kind}에 대한 대답`).toBeTruthy();
      if (kind === 'ask') expect(['accuse', 'unsure', 'police-mafia', 'police-claim']).toContain(reply?.tag);
    }
  });

  it('누가 나를 지목하면 해명·되받아치기 대사가 나온다', () => {
    const { state, now } = dayRoom();
    const pub = structuredClone(state.public);
    pub.botTalk.push({ seat: 2, to: 0, tag: 'accuse', text: '나 님이 수상해요.', at: now + 1, key: `day:${pub.day}` });
    const kinds = sayOptions(pub, 0).map((opt) => opt.kind);
    expect([...kinds].sort()).toEqual(['counter', 'defend', 'unsure']);
  });

  it('조사 결과는 진짜 경찰만, 실제 결과대로만 말할 수 있다', () => {
    const { state, now } = dayRoom();
    const next = structuredClone(state);
    const target = next.secret.roles.findIndex((role, seat) => seat !== 0 && role === 'mafia');
    next.secret.roles[0] = 'citizen';
    expect(applyHumanSay(next, 0, { kind: 'police-mafia', to: target, about: -1, n: 0 }, now).error).toBeTruthy();
    next.secret.roles[0] = 'police';
    next.secret.investigations.push({ seat: 0, target, mafia: true, day: next.public.day });
    expect(applyHumanSay(next, 0, { kind: 'police-clear', to: target, about: -1, n: 0 }, now).error).toBeTruthy();
    const ok = applyHumanSay(next, 0, { kind: 'police-mafia', to: target, about: -1, n: 0 }, now);
    expect(ok.error).toBeUndefined();
    expect(ok.state.public.botTalk.at(-1)?.tag).toBe('police-mafia');
    expect(sayOptions(next.public, 0, { inv: { target, mafia: true } })[0].kind).toBe('police-mafia');
  });

  it('의심 표시 칸의 숫자 두 개에 실었다가 그대로 꺼낸다', () => {
    const now = 1_796_200_000_123;
    for (const pick of [
      { kind: 'accuse', to: 3, about: -1, n: 5 },
      { kind: 'doubt', to: 14, about: 0, n: 7 },
      { kind: 'trust', to: -1, about: 14, n: 0 },
    ] as SayPick[]) {
      const packed = packSay(pick, now);
      expect(Number.isSafeInteger(packed.at)).toBe(true);
      expect(packed.target).toBeGreaterThanOrEqual(-1);
      expect(unpackSay(packed.target, packed.at)).toEqual({ pick, sentAt: now });
    }
    // 보통의 의심 표시(at = 시각)는 채팅이 아니다.
    expect(unpackSay(3, now)).toBeNull();
  });
});

describe('결정적 지적(몰래 섞인 정답 대사)', () => {
  it('단서가 있으면 세 대사 중 하나로 섞이고, 겉으로는 평범한 의심으로 보인다', () => {
    const { state } = dayRoom();
    const hint = { code: 'slip', to: 3, x: 4, y: 5 };
    const opts = sayOptions(state.public, 0, { hint });
    expect(opts).toHaveLength(3);
    const obj = opts.find((opt) => opt.kind === 'object');
    expect(obj).toBeTruthy();
    expect(obj?.label).toBe('의심');
    expect(obj?.text).toContain(state.public.seats[3].name);
  });

  it('기록과 맞지 않는 지적은 결정타가 되지 않고 평범한 의심으로 올라간다', () => {
    const { state, now } = dayRoom();
    const res = applyHumanSay(state, 0, { kind: 'object', to: 3, about: 4, n: 0 }, now);
    expect(res.error).toBeUndefined();
    const line = res.state.public.botTalk.at(-1) as BotLine;
    expect(line.tag).toBe('accuse');
    expect(line.obj).toBeUndefined();
  });

  it('기록과 맞는 지적은 "잠깐!"이 찍히고, 찔린 마피아 AI는 자주 당황한다', () => {
    let flustered = 0;
    let tries = 0;
    for (const seed of [9, 21, 33, 45, 57, 69]) {
      const room = dayRoom(seed);
      let { state, now } = room;
      if (state.secret.roles[0] === 'mafia') continue; // 사람이 마피아면 동료를 몰지 않는다.
      const mafia = state.secret.roles.findIndex((r, i) => i !== 0 && r === 'mafia');
      // 마피아가 어제 예고와 다른 사람을 찍었다고 말한 기록을 둔다.
      state = structuredClone(state);
      const d = state.public.day;
      const x = state.secret.roles.findIndex((r, i) => i !== 0 && i !== mafia && r !== 'mafia');
      const y = state.secret.roles.findIndex((r, i) => i !== 0 && i !== mafia && i !== x && r !== 'mafia');
      state.secret.botMemo = [...(state.secret.botMemo ?? []), { d, s: mafia, k: 'int', t: x }, { d, s: mafia, k: 'vote', t: y }];
      const code = 1; // intentBreak
      const res = applyHumanSay(state, 0, { kind: 'object', to: mafia, about: x, n: code }, now);
      const line = res.state.public.botTalk.at(-1) as BotLine;
      expect(line.obj).toBeTruthy();
      expect(line.why?.startsWith('intentBreak')).toBe(true);
      state = res.state;
      tries += 1;
      for (let i = 0; i < 80; i++) {
        now += 250;
        state = runBots(tick(state, now, room.rng), now, room.rng);
        const reply = state.public.botTalk.find((l) => l.seat === mafia && l.at > line.at);
        if (reply) {
          if (reply.tag === 'fluster') flustered += 1;
          break;
        }
      }
    }
    expect(flustered).toBeGreaterThanOrEqual(Math.ceil(tries / 3));
  });
});
