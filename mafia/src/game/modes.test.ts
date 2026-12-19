import { describe, expect, it } from 'vitest';
import { addBot } from './bots';
import { applyPlayerAction, buildPrivate, createPartyRoom, roleAllocation, setConfig, skipPhase, startGame, tick } from './engine';
import { prepareRematch } from './rematch';
import type { PartyMode } from './types';

function ready(mode: PartyMode, count: number) {
  let room = createPartyRoom('1234', mode);
  for (let i = 0; i < count; i++) room = addBot(room).state;
  return room;
}

describe('원조와 도난 사건의 규칙 분리', () => {
  const extras = { lawyer: 1, detective: 1, avenger: 1, lovers: true };
  const rng = () => 0.43;

  it('원조는 사건과 쪽지를 막고 특별 직업과 마피아의 뒷조사를 허용한다', () => {
    const room = setConfig(ready('classic', 12), {
      witness: true, slips: true, caseFile: true, ...extras, daySeconds: 90,
    }).state;
    expect(room.public.config).toMatchObject({ ...extras, daySeconds: 90 });
    const game = startGame(room, rng, 1000).state;
    expect(game.public.file).toBeFalsy();
    expect(game.public.incident).toBeFalsy();
    expect(game.secret.slips).toBeFalsy();
    const roles = game.secret.roles;
    expect(new Set(roles.filter(Boolean))).toEqual(new Set(['mafia', 'doctor', 'police', 'citizen', 'lawyer', 'detective', 'avenger']));
    expect(roles[game.secret.godfather!]).toBe('mafia');
    expect(game.secret.lovers).toHaveLength(2);
    const seat = roles.indexOf('mafia');
    const self = buildPrivate(game, seat);
    expect(self.fellows).toHaveLength(3);
    expect(self.dig?.ready).toBe(true);
    expect(self.directive).toBeNull();
    const action = {type: 'vote' as const, seat, target: roles.indexOf('detective')};
    const result = applyPlayerAction(game, action, 1200);
    expect(result.error).toBeUndefined();
    expect(buildPrivate(result.state, seat).dig?.result?.role).toBe('detective');
    expect(applyPlayerAction(result.state, action, 1300).error).toBeTruthy();
    game.public.phase = 'ended';
    expect(prepareRematch(game).public.config).toMatchObject({ classic: true, ...extras });
  });

  it('4~15인 대기실의 직업별 인원 안내가 실제 배정과 일치한다', () => {
    for (let n = 4; n <= 15; n++) {
      const room = setConfig(ready('classic', n), extras).state;
      const { citizens, special, waiting } = roleAllocation(n, room.public.config);
      const { secret } = startGame(room, rng, 1000).state;
      expect(secret.roles.filter(r => r === 'citizen')).toHaveLength(citizens);
      for (const role of special) expect(secret.roles).toContain(role);
      for (const role of waiting) expect(secret.roles).not.toContain(role);
      expect(!!secret.lovers).toBe(n >= 6);
    }
  });

  it('원조는 둘째 날 실제로 정전이 오고, 범행 조사나 지령은 시작하지 않는다', () => {
    let game = startGame(ready('classic', 8), rng, 1000).state;
    for (const phase of ['day', 'vote', 'night']) {
      expect(game.public.phase).toBe(phase);
      expect(game.secret.directive).toBeFalsy();
      game = skipPhase(game, 2000, rng);
    }
    expect(game.public.day).toBe(2);
    expect(game.public.phase).toBe('day');
    expect(game.public.event?.kind).toBe('blackout');
    const dark = tick(game, game.secret.blackout!.at, rng);
    expect(dark.public.blackout?.state).toBe('dark');
    expect(dark.public.file).toBeFalsy();
    expect(dark.public.incident).toBeFalsy();
    expect(dark.secret.directive).toBeFalsy();
  });

  it.each(['classic', 'heist'] as const)('%s 방은 다시 해도 처음 고른 게임을 시작한다', mode => {
    let room = ready(mode, 6);
    for (let i = 0; i < 2; i++) {
      const game = startGame(room, Math.random, 1000 + i).state;
      expect(game.public.phase).toBe('day');
      expect(Boolean(game.public.file)).toBe(mode === 'heist');
      expect(Boolean(game.public.config.classic)).toBe(mode === 'classic');
      expect(game.public.incident).toBeFalsy();
      if (mode === 'heist') {
        expect(game.public.file!.crew).toHaveLength(6);
        expect(buildPrivate(game, 0).file).toBeDefined();
      }
      game.public.phase = 'ended';
      room = prepareRematch(game);
    }
  });
});
