import { afterEach, describe, expect, it } from 'vitest';
import { newKeyB64 } from './crypto';
import { LocalHost, LocalPlayer } from './local';

async function waitUntil(check: () => boolean, timeout = 2000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (check()) return;
    await new Promise((resolve) => setTimeout(resolve, 15));
  }
  throw new Error('기다리다 시간이 지났습니다.');
}

describe('대기실 이름 바꾸기', () => {
  const hosts: LocalHost[] = [];
  const players: LocalPlayer[] = [];

  afterEach(() => {
    for (const item of players) item.destroy();
    for (const item of hosts) item.destroy();
    players.length = 0;
    hosts.length = 0;
  });

  it('학생이 고른 이름을 교실 화면이 적용한다', async () => {
    const host = new LocalHost();
    hosts.push(host);
    await host.createRoom();
    const code = host.getState()!.public.roomCode;
    const player = new LocalPlayer('tok-a', await newKeyB64());
    players.push(player);
    expect(await player.watch(code)).toBeNull();
    expect(await player.join(0, '')).toBeNull();
    await waitUntil(() => host.getState()?.public.seats[0].joined === true);
    player.chooseName('하늘빛');
    await waitUntil(() => host.getState()?.public.seats[0].name === '하늘빛');
  });

  it('같은 이름은 나중에 정한 쪽에 알린다', async () => {
    const host = new LocalHost();
    hosts.push(host);
    await host.createRoom();
    const code = host.getState()!.public.roomCode;
    const first = new LocalPlayer('tok-a', await newKeyB64());
    const second = new LocalPlayer('tok-b', await newKeyB64());
    players.push(first, second);
    expect(await first.watch(code)).toBeNull();
    expect(await second.watch(code)).toBeNull();
    expect(await first.join(0, '')).toBeNull();
    expect(await second.join(1, '')).toBeNull();
    first.chooseName('달빛');
    await waitUntil(() => host.getState()?.public.seats[0].name === '달빛');
    let notice = '';
    second.onNotice((message) => {
      notice = message;
    });
    second.chooseName('달빛');
    await waitUntil(() => notice.includes('먼저'));
    expect(host.getState()!.public.seats[1].name).toBe('2번');
  });

  it('선생님이 대기실에서 이름을 고친다', async () => {
    const host = new LocalHost();
    hosts.push(host);
    await host.createRoom();
    const code = host.getState()!.public.roomCode;
    const player = new LocalPlayer('tok-a', await newKeyB64());
    players.push(player);
    expect(await player.watch(code)).toBeNull();
    expect(await player.join(0, '학생1')).toBeNull();
    await waitUntil(() => host.getState()?.public.seats[0].joined === true);
    host.rename(0, '바다');
    await waitUntil(() => host.getState()?.public.seats[0].name === '바다');
  });
});
