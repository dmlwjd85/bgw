import { describe, expect, it } from 'vitest';
import { levelKeys, levels } from '../game/solo-level';
import { createSoloGame } from './local';

describe('혼자 하는 사건 파일', () => {
  it.each(levelKeys)('%s의 배정과 4턴 결말, 재시작 및 기존 모드 복귀', async (level) => {
    const { host, player, token } = await createSoloGame();
    try {
      host.setSoloLevel(level);
      host.startDiamond();
      const first = host.getState()!;
      expect(first.public.joined).toBe(levels[level].bots + 1);
      expect(first.public.phaseDurationMs).toBe(level === 'easy' ? 290000 : 145000);
      for (let step = 0; step < 12 && host.getState()!.public.phase !== 'ended'; step++) host.skip();
      expect(host.getState()!.public.winner).toBe('mafia');
      host.rematch(token);
      expect(host.getState()!.public.config.caseFile).toBe(false);
      host.startDiamond();
      const second = host.getState()!;
      expect(second.public.file!.id).not.toBe(first.public.file!.id);
      expect(second.public.file!.scenario).not.toBe(first.public.file!.scenario);
      expect(second.secret.file!.thieves.some((i) => first.secret.file!.thieves.includes(i))).toBe(false);
      for (let step = 0; step < 12 && host.getState()!.public.phase !== 'ended'; step++) host.skip();
      host.rematch(token);
      host.start();
      expect(host.getState()!.public.file).toBeUndefined();
      expect(host.getState()!.secret.mystery).toBeDefined();
    } finally {
      await host.endGame();
      player.destroy();
      host.destroy();
    }
  });
});
