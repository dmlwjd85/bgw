import { describe, expect, it } from 'vitest';
import { addBot, runBots } from '../game/bots';
import { buildPrivate, createRoom, joinSeat, setSeatReady, startGame, tick } from '../game/engine';
import type { GameState } from '../game/types';
import { restoreHostState } from './restore';
import { toRtdb } from './rtdb-sim';

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** 저장 → 새로고침 → 복원을 게임 곳곳에서 해 봐도 깨지지 않는다. */
describe('진행 중인 방 복원', () => {
  it('변호사·연인·신뢰도·되감기가 들어간 방을 아무 때나 복원해도 이어서 진행된다', () => {
    let restores = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const rng = seeded(seed);
      let state: GameState = createRoom('3141');
      state = joinSeat(state, 0, 'human-0', '나').state;
      state = setSeatReady(state, 0, true).state;
      for (let i = 0; i < 7; i++) state = addBot(state, rng).state;
      state.public.config = { ...state.public.config, mafia: 2, police: 1, doctor: 1, rolesCustom: true, lawyer: 1, lovers: true, difficulty: 'hard' };
      let now = 2_000_000;
      state = startGame(state, rng, now).state;
      for (let step = 0; step < 30000 && state.public.phase !== 'ended'; step++) {
        now += 250;
        state = runBots(tick(state, now, rng), now, rng);
        if (step % 97 === 0 || state.public.phase === 'ended') {
          const pub = toRtdb(JSON.parse(JSON.stringify(state.public)));
          const secret = toRtdb(JSON.parse(JSON.stringify({ ...state.secret, seatTokens: state.seatTokens, seatUids: Array(15).fill(null) })));
          const back = restoreHostState(pub, secret).state;
          for (let seat = 0; seat < 15; seat++) buildPrivate(back, seat);
          let probe = back;
          for (let k = 0; k < 8; k++) probe = runBots(tick(probe, now + k * 250, rng), now + k * 250, rng);
          restores += 1;
        }
      }
    }
    expect(restores).toBeGreaterThan(100);
  });
});
