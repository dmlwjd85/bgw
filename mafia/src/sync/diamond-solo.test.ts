import { afterEach, describe, expect, it, vi } from 'vitest';
import { caseOf } from '../game/diamond/play';
import { levelKeys, levels } from '../game/solo-level';
import { readArchive } from './case-archive';
import { createSoloGame } from './local';

type Solo = Awaited<ReturnType<typeof createSoloGame>>;
const settle = (host: Solo['host']) => (host as unknown as { queue: Promise<void> }).queue;

function storage() {
  const data = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => data.set(k, v), removeItem: (k: string) => data.delete(k) });
  return data;
}
afterEach(() => vi.unstubAllGlobals());

describe('혼자 하는 자정의 다이아몬드', () => {
  it.each(levelKeys)('%s: 인원에 맞게 시작해 4턴 결말까지 가고, 한 판 더 하면 새 사건이 열린다', async (level) => {
    storage();
    const { host, player, token } = await createSoloGame();
    try {
      host.setSoloLevel(level);
      host.startDiamond();
      const first = host.getState()!;
      const n = levels[level].bots + 1;
      expect(first.public.phase).toBe('day');
      expect(first.public.joined).toBe(n);
      expect(first.public.file!.crew.length).toBe(n);
      expect(first.public.file!.count).toBe(2);
      const one = caseOf(first.secret.file!);
      for (let step = 0; step < 60 && host.getState()!.public.phase !== 'ended'; step++) host.skip();
      const ended = host.getState()!;
      expect(ended.public.phase).toBe('ended');
      // 아무도 붙잡지 못했으니 대도 팀이 이긴다. 가만히 있는 시민은 이기지 못한다.
      expect(ended.public.winner).toBe('mafia');
      expect(ended.public.file!.ending!.scenes.length).toBeGreaterThanOrEqual(5);
      await settle(host);

      await host.replayDiamond();
      const second = host.getState()!;
      expect(second.public.phase).toBe('day');
      expect(second.public.day).toBe(1);
      expect(second.public.file!.stage).toBe(0);
      expect(second.public.file!.lines.every((l) => l.day === 1)).toBe(true);
      expect(second.public.file!.arrests).toEqual([]);
      const two = caseOf(second.secret.file!);
      expect(two.method).not.toBe(one.method);
      expect(two.thieves.some((t) => one.thieves.includes(t))).toBe(false);

      // 사건 파일을 끝낸 뒤에는 원래 혼자 하기 모드로 돌아갈 수 있다.
      for (let step = 0; step < 60 && host.getState()!.public.phase !== 'ended'; step++) host.skip();
      host.rematch(token);
      expect(host.getState()!.public.phase).toBe('lobby');
      expect(host.getState()!.public.config.caseFile).toBe(false);
      expect(host.getState()!.public.file).toBeUndefined();
    } finally {
      await host.endGame();
      player.destroy();
      host.destroy();
    }
  });

  it('끝난 판은 기록실에 한 번만 적힌다', async () => {
    const data = storage();
    const { host, player } = await createSoloGame();
    try {
      host.setSoloLevel('normal');
      host.startDiamond();
      const thief = host.getState()!.secret.roles[0] === 'mafia';
      for (let step = 0; step < 60 && host.getState()!.public.phase !== 'ended'; step++) host.skip();
      await settle(host);
      const a = readArchive();
      expect(a.games).toBe(1);
      expect(a.wins).toBe(thief ? 1 : 0);
      const role = host.getState()!.secret.roles[0]!;
      expect(a.roles[role]).toEqual([1, thief ? 1 : 0]);
      expect(host.getState()!.secret.file!.recorded).toBe(true);
      // 같은 판을 다시 저장해도 늘지 않는다.
      host.skip();
      await settle(host);
      expect(readArchive().games).toBe(1);
      // 직전 사건을 기억해 두어 다음 판에 같은 범인과 수법을 피한다.
      expect(JSON.parse(data.get('mafia-diamond-previous')!).thieves.length).toBe(2);

      await host.replayDiamond();
      for (let step = 0; step < 60 && host.getState()!.public.phase !== 'ended'; step++) host.skip();
      await settle(host);
      expect(readArchive().games).toBe(2);
    } finally {
      await host.endGame();
      player.destroy();
      host.destroy();
    }
  });
});
