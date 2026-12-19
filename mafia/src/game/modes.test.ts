import { describe, expect, it } from 'vitest';
import { addBot } from './bots';
import { applyPlayerAction, buildPrivate, createPartyRoom, setConfig, skipPhase, startGame } from './engine';
import { prepareRematch } from './rematch';
import type { PartyMode } from './types';

function ready(mode: PartyMode, count: number) {
  let room = createPartyRoom('1234', mode);
  for (let i = 0; i < count; i++) room = addBot(room).state;
  return room;
}

describe('원조와 도난 사건의 규칙 분리', () => {
  it('원조는 기본 직업만 나누고 다음 날에도 지령, 정전, 사건이 없다', () => {
    const room = setConfig(ready('classic', 12), {
      witness: true, slips: true, caseFile: true, lawyer: 1, detective: 1, avenger: 1, lovers: true, daySeconds: 90,
    }).state;
    expect(room.public.config.daySeconds).toBe(90);
    let game = startGame(room, Math.random, 1000).state;
    const roles = game.secret.roles;
    expect(new Set(roles.filter(Boolean))).toEqual(new Set(['mafia', 'doctor', 'police', 'citizen']));
    const seat = roles.indexOf('mafia');
    const self = buildPrivate(game, seat);
    expect(self.fellows).toHaveLength(3);
    expect(self.dig).toBeNull();
    expect(self.directive).toBeNull();
    expect(game.secret.godfather).toBeNull();
    expect(game.secret.lovers).toBeNull();
    expect(applyPlayerAction(game, {type: 'vote', seat, target: roles.indexOf('citizen')}, 1200).error).toBeTruthy();
    const phases = new Set<string>();
    for (let i = 1; i <= 20; i++) {
      phases.add(game.public.phase);
      expect(game.public.file).toBeFalsy();
      expect(game.public.incident).toBeFalsy();
      expect(game.public.event).toBeFalsy();
      expect(game.secret.slips).toBeFalsy();
      expect(game.secret.directive).toBeFalsy();
      expect(game.secret.blackout).toBeFalsy();
      if (game.public.day >= 2 && game.public.phase === 'day') break;
      game = skipPhase(game, i * 10000, Math.random);
    }
    expect(game.public.day).toBe(2);
    expect(game.public.phase).toBe('day');
    expect(phases).toEqual(new Set(['day', 'vote', 'night']));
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
