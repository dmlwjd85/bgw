import { describe, expect, it } from 'vitest';
import { packActionAt, unpackActionAt } from './firebase';

describe('행동 시각에 어둠 표시 싣기', () => {
  it('어둠 속에서 누른 손은 표시가 실리고 시각은 그대로 돌아온다', () => {
    const now = 1_765_000_000_000;
    expect(unpackActionAt(packActionAt(now, true))).toEqual({ at: now, dark: true });
    expect(unpackActionAt(packActionAt(now, false))).toEqual({ at: now, dark: false });
  });
  it('예전 폰이 보낸 시각은 어둠 표시 없이 그대로 읽는다', () => {
    expect(unpackActionAt(1_765_000_000_007)).toEqual({ at: 1_765_000_000_007, dark: false });
  });
});
