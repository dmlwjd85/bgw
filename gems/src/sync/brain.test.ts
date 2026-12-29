import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { botAction } from '../game/bots';
import { createGame } from '../game/engine';
import type { GameState } from '../game/types';
import type { Answer, Ask } from './brain.worker';

/** 일꾼 흉내: 답을 바로 주지 않고 손으로 내보낸다 */
class FakeWorker {
  static all: FakeWorker[] = [];
  asks: Ask[] = [];
  onmessage: ((e: { data: Answer }) => void) | null = null;
  onerror: (() => void) | null = null;
  onmessageerror: (() => void) | null = null;
  dead = false;
  constructor() {
    FakeWorker.all.push(this);
  }
  postMessage(ask: Ask) {
    this.asks.push(structuredClone(ask));
  }
  terminate() {
    this.dead = true;
  }
  answer(ask = this.asks[this.asks.length - 1], action: Answer['action'] = botAction(ask.state, 1)) {
    this.onmessage?.({ data: { id: ask.id, action } });
  }
}

const seats = [0, 1].map((i) => ({ id: `b${i}`, name: `b${i}`, bot: true, level: 4 as const }));
const deal = (): GameState => ({ ...createGame(seats, 5, undefined, 0, 'daehaengsu', false), phase: 'play' });
const settle = () => vi.advanceTimersByTimeAsync(0);

describe('컴퓨터의 생각은 화면과 다른 줄에서', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
    FakeWorker.all = [];
    vi.stubGlobal('Worker', FakeWorker);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('차례가 오자마자 일꾼에게 묻고, 뜸 들인 뒤 그 답대로 둔다', async () => {
    const { Referee } = await import('./table');
    const ref = new Referee(deal(), () => {}, 1000);
    const w = FakeWorker.all[0];
    expect(w.asks).toHaveLength(1);
    w.answer();
    await vi.advanceTimersByTimeAsync(900);
    expect(ref.state.turn).toBe(0); // 답이 먼저 와도 뜸 들이는 시간은 지킨다
    await vi.advanceTimersByTimeAsync(200);
    expect(ref.state.turn).toBe(1);
    expect(w.asks).toHaveLength(2);
    ref.stop();
  });

  it('답이 늦으면 기다렸다가 오는 대로 둔다', async () => {
    const { Referee } = await import('./table');
    const ref = new Referee(deal(), () => {}, 1000);
    const w = FakeWorker.all[0];
    await vi.advanceTimersByTimeAsync(3000);
    expect(ref.state.turn).toBe(0);
    w.answer();
    await settle();
    expect(ref.state.turn).toBe(1);
    ref.stop();
  });

  it('나간 뒤에 온 답은 버린다', async () => {
    const { Referee } = await import('./table');
    const ref = new Referee(deal(), () => {}, 1000);
    const w = FakeWorker.all[0];
    await vi.advanceTimersByTimeAsync(1500);
    ref.stop();
    w.answer();
    await settle();
    expect(ref.state.turn).toBe(0);
  });

  it('일꾼이 망가지거나 답을 못 하면 그 자리에서 생각한다', async () => {
    const { Referee } = await import('./table');
    const ref = new Referee(deal(), () => {}, 1000);
    const w = FakeWorker.all[0];
    await vi.advanceTimersByTimeAsync(1500);
    w.onerror?.();
    await settle();
    expect(w.dead).toBe(true);
    expect(ref.state.turn).toBe(1);
    // 그 뒤로는 묻지 않고 하던 대로 둔다
    await vi.advanceTimersByTimeAsync(1100);
    expect(w.asks).toHaveLength(1);
    expect(ref.state.turn).toBe(0);
    ref.stop();
  }, 20000);

  it('쉬움과 보통은 금방 끝나서 일꾼을 부르지 않는다', async () => {
    const { Referee } = await import('./table');
    const s = deal();
    s.players.forEach((p) => (p.level = 2));
    const ref = new Referee(s, () => {}, 1000);
    await vi.advanceTimersByTimeAsync(1100);
    expect(FakeWorker.all).toHaveLength(0);
    expect(ref.state.turn).toBe(1);
    ref.stop();
  });
});

describe('컴퓨터 빠르기', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.doUnmock('../speed');
    vi.unstubAllGlobals();
    vi.useRealTimers();
    vi.resetModules();
  });

  it("'빠름'이면 1.3초 안에 두고, 판 도중에 바꿔도 다음 수부터 따른다", async () => {
    vi.resetModules();
    vi.useFakeTimers();
    let now = 'fast';
    vi.doMock('../speed', () => ({ speed: () => now }));
    // 뜸 들이는 시간은 제비뽑기라, 가장 짧게 나온 셈 치고 잰다 (빠름 0.6초, 보통 2초)
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const { Referee } = await import('./table');
    const s = deal();
    s.players.forEach((p) => (p.level = 1));
    const ref = new Referee(s, () => {});
    now = 'normal';
    await vi.advanceTimersByTimeAsync(700);
    expect(ref.state.turn).toBe(1);
    await vi.advanceTimersByTimeAsync(1800);
    expect(ref.state.turn).toBe(1); // 보통은 2초부터
    await vi.advanceTimersByTimeAsync(200);
    expect(ref.state.turn).toBe(0);
    ref.stop();
  });

  it('방장이 빠름으로 두면 손님 화면도 알 수 있게 판에 적힌다', async () => {
    vi.resetModules();
    let now = 'fast';
    vi.doMock('../speed', () => ({ speed: () => now }));
    const { publicView } = await import('./room');
    expect(publicView(deal()).fast).toBe(true);
    now = 'normal';
    expect(publicView(deal()).fast).toBeUndefined();
  });
});
