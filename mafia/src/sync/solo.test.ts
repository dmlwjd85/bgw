import { describe, expect, it } from 'vitest';
import { botSeats } from '../game/bots';
import { makePlan } from '../game/casebook';
import { startBlockReason } from '../game/engine';
import { createSoloGame } from './local';
import type { SecretView } from './types';

describe('인터넷 없이 혼자 하기', () => {
  it('다른 방과 통신하지 않고 내 자리와 AI 다섯 명으로 시작한다', async () => {
    const { host, player, token } = await createSoloGame();
    try {
      const lobby = host.getState()!;
      expect(lobby.public.joined).toBe(6);
      expect(lobby.seatTokens[0]).toBe(token);
      host.release(0);
      expect(host.getState()!.seatTokens[0]).toBe(token);
      expect(botSeats(lobby)).toEqual([1, 2, 3, 4, 5]);
      expect(startBlockReason(lobby)).toBeNull();
      expect(await player.watch(lobby.public.roomCode)).toBeNull();
      expect(await player.join(0, '')).toBeNull();
      const role = new Promise<SecretView>(resolve => {
        player.onSecret(view => { if (view.self.role) resolve(view); });
      });
      host.start();
      const view = await role;
      expect(view.self.seat).toBe(0);
      expect(view.self.role).toBe(host.getState()!.secret.roles[0]);
      expect(host.getState()!.public.phase).toBe('day');
      expect(view.dossier).toBeNull();
    } finally {
      await host.endGame();
      player.destroy();
      host.destroy();
    }
  }, 8000);

  it('같은 기기에서 두 판을 열어도 AI와 설정이 서로 섞이지 않는다', async () => {
    const one = await createSoloGame();
    const two = await createSoloGame();
    try {
      one.host.addBot();
      expect(one.host.getState()!.public.joined).toBe(7);
      expect(two.host.getState()!.public.joined).toBe(6);
      expect(one.token).not.toBe(two.token);
    } finally {
      for (const { host, player } of [one, two]) {
        await host.endGame();
        player.destroy();
        host.destroy();
      }
    }
  });

  it('결말에서 바로 다음 판으로 간다: 새 사건은 새로, 못 푼 이야기는 같은 장', async () => {
    const { host, player } = await createSoloGame();
    try {
      await player.watch(host.getState()!.public.roomCode);
      for (const mode of ['quick', 'story'] as const) {
        host.startMystery({ ...makePlan(mode, 0), level: 'normal' });
        const first = host.getState()!;
        expect(first.public.joined).toBe(7);
        await host.nextMystery();
        expect(host.getState()!.secret.mystery!.id).toBe(first.secret.mystery!.id); // 끝나기 전에는 아무 일도 없다
        first.public.phase = 'ended';
        first.public.winner = 'mafia';
        await host.nextMystery();
        const next = host.getState()!;
        expect(next.public.phase).toBe('day');
        expect(next.secret.mystery!.id).not.toBe(first.secret.mystery!.id);
        expect(next.secret.mystery!.plan.mode).toBe(mode);
        if (mode === 'story') expect(next.secret.mystery!.plan.chapter).toBe(0);
        next.public.phase = 'ended';
        host.rematch(next.seatTokens[0]!);
      }
    } finally {
      await host.endGame();
      player.destroy();
      host.destroy();
    }
  }, 8000);
});
