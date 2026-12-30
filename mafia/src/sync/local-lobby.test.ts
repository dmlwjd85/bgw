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

describe('대기실 준비와 나가기', () => {
  const hosts: LocalHost[] = [];
  const players: LocalPlayer[] = [];

  afterEach(() => {
    for (const item of players) item.destroy();
    for (const item of hosts) item.destroy();
    players.length = 0;
    hosts.length = 0;
  });

  it('학생이 준비하면 교실 화면에 보이고, 모두 준비해야 시작한다', async () => {
    const host = new LocalHost();
    hosts.push(host);
    await host.createRoom();
    const code = host.getState()!.public.roomCode;
    const seated: LocalPlayer[] = [];
    for (let i = 0; i < 4; i++) {
      const player = new LocalPlayer(`tok-${i}`, await newKeyB64());
      players.push(player);
      seated.push(player);
      expect(await player.watch(code)).toBeNull();
      expect(await player.join(i, '')).toBeNull();
    }
    await waitUntil(() => host.getState()?.public.joined === 4);
    expect(host.getState()!.public.seats[0].ready).toBe(false);
    seated[0].setReady(true);
    await waitUntil(() => host.getState()?.public.seats[0].ready === true);
    host.start();
    expect(host.getState()!.public.phase).toBe('lobby');
    for (const player of seated) player.setReady(true);
    await waitUntil(() => host.getState()!.public.seats.every((seat, index) => index >= 4 || seat.ready));
    host.start();
    await waitUntil(() => host.getState()?.public.phase === 'day');
    // 사건 현장은 방장이 켤 때만 나온다.
    expect(host.getState()!.public.sight).toBeUndefined();
  });

  it('방장이 사건 현장을 켜면 폰에서 한 번 눌러 내가 본 장면을 말한다', async () => {
    const host = new LocalHost();
    hosts.push(host);
    await host.createRoom();
    host.setConfig({ sight: true });
    const code = host.getState()!.public.roomCode;
    const seated: LocalPlayer[] = [];
    for (let i = 0; i < 4; i++) {
      const player = new LocalPlayer(`tok-${i}`, await newKeyB64());
      players.push(player);
      seated.push(player);
      expect(await player.watch(code)).toBeNull();
      expect(await player.join(i, '')).toBeNull();
    }
    await waitUntil(() => host.getState()?.public.joined === 4);
    for (const player of seated) player.setReady(true);
    await waitUntil(() => host.getState()!.public.seats.every((seat, index) => index >= 4 || seat.ready));
    host.start();
    await waitUntil(() => host.getState()?.public.phase === 'day');
    const sight = host.getState()!.public.sight!;
    const town = host.getState()!.secret.roles.findIndex((role) => role && role !== 'mafia');
    seated[town].revealSlip((sight.token + 1) % 100, 0);
    await waitUntil(() => host.getState()?.public.sight?.log?.length === 1);
    expect(host.getState()!.public.sight!.log![0]).toMatchObject({ seat: town, faces: host.getState()!.secret.sight!.cards['s' + town].faces });
  });

  it('나가면 자리가 비고 다른 학생이 앉는다', async () => {
    const host = new LocalHost();
    hosts.push(host);
    await host.createRoom();
    const code = host.getState()!.public.roomCode;
    const first = new LocalPlayer('tok-a', await newKeyB64());
    const second = new LocalPlayer('tok-b', await newKeyB64());
    players.push(first, second);
    expect(await first.watch(code)).toBeNull();
    expect(await first.join(0, '하늘빛')).toBeNull();
    await waitUntil(() => host.getState()?.public.seats[0].joined === true);
    first.setReady(true);
    await waitUntil(() => host.getState()?.public.seats[0].ready === true);
    let left = false;
    first.onSecret((view) => {
      if (!view.self.joined) left = true;
    });
    first.leave();
    await waitUntil(() => host.getState()?.public.seats[0].joined === false);
    await waitUntil(() => left);
    expect(host.getState()!.public.seats[0].name).toBe('1번');
    expect(host.getState()!.public.seats[0].ready).toBe(false);
    expect(await second.watch(code)).toBeNull();
    expect(await second.join(0, '민수')).toBeNull();
    await waitUntil(() => host.getState()?.public.seats[0].name === '민수');
    expect(host.getState()!.public.seats[0].joined).toBe(true);
  });

  it('게임 끝내기를 하면 교실은 처음 화면이고 학생은 방이 없어진다', async () => {
    const host = new LocalHost();
    hosts.push(host);
    await host.createRoom();
    const code = host.getState()!.public.roomCode;
    const player = new LocalPlayer('tok-end', await newKeyB64());
    players.push(player);
    expect(await player.watch(code)).toBeNull();
    expect(await player.join(0, '하늘빛')).toBeNull();
    await waitUntil(() => host.getState()?.public.seats[0].joined === true);
    let gone = false;
    let ended = '';
    player.onPublic((pub) => {
      if (pub == null) gone = true;
    });
    player.onNotice((message) => {
      ended = message;
    });
    await host.endGame();
    await waitUntil(() => gone);
    expect(host.getState()).toBeNull();
    expect(ended).toBe('방이 닫혔어요');
  });
});
