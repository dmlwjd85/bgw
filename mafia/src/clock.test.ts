import { afterEach, describe, expect, it } from 'vitest';
import { cueElapsed, hostNow, setHostSkew, skewFromOffsets, toLocal } from './clock';

afterEach(() => setHostSkew(0));

describe('공용 시계', () => {
  it('서버와의 차이로 방장 시계와의 차이를 구한다', () => {
    // 내 시계가 서버보다 3초 느리고(+3000), 방장 시계는 서버보다 1초 빠르면(-1000) 방장은 나보다 4초 앞선다
    expect(skewFromOffsets(3000, -1000)).toBe(4000);
    expect(skewFromOffsets(500, 500)).toBe(0);
  });
  it('방장 시계 기준 지금과, 방장 시각을 내 시각으로 바꾸기', () => {
    setHostSkew(4000);
    expect(Math.abs(hostNow() - (Date.now() + 4000))).toBeLessThan(50);
    expect(toLocal(10_000)).toBe(6000);
    setHostSkew(Number.NaN);
    expect(toLocal(10_000)).toBe(10_000);
  });
  it('연출이 얼마나 지났는지: 늦게 받으면 그만큼, 값이 이상하면 처음부터', () => {
    expect(cueElapsed(1000, 3500)).toBe(2500);
    expect(cueElapsed(1000, 900)).toBe(0); // 살짝 미래는 0
    expect(cueElapsed(1000, 1000 - 5000)).toBe(0); // 한참 미래 = 시계가 안 맞음
    expect(cueElapsed(1000, 60_000)).toBe(0); // 너무 오래됨
    expect(cueElapsed(null, 5000)).toBe(0);
    expect(cueElapsed(undefined, 5000)).toBe(0);
  });
});
