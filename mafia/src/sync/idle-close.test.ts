import { afterEach, describe, expect, it, vi } from 'vitest';
import { IDLE_CLOSE_MS, IDLE_CLOSED } from './end-game';
import { LocalHost } from './local';

describe('자동으로 방 닫기', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('10분 동안 아무도 누르지 않으면 방을 닫고, 누르면 다시 10분을 센다', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'Date'] });
    const host = new LocalHost();
    const notices: string[] = [];
    host.onNotice((m) => notices.push(m));
    await host.createRoom();
    expect(host.getState()).not.toBeNull();
    await vi.advanceTimersByTimeAsync(IDLE_CLOSE_MS - 60_000);
    host.addBot(); // 방장이 무언가 누름 → 다시 센다
    await vi.advanceTimersByTimeAsync(IDLE_CLOSE_MS - 60_000);
    expect(host.getState()).not.toBeNull();
    await vi.advanceTimersByTimeAsync(120_000);
    expect(host.getState()).toBeNull();
    expect(notices).toContain(IDLE_CLOSED);
    host.destroy();
  });
});
