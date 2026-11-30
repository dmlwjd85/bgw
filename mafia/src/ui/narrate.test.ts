import { describe, expect, it } from 'vitest';
import { createRoom } from '../game/engine';
import { narrationKey, shouldAnnounce } from './narrate';

describe('나레이션 키', () => {
  it('같은 단계의 같은 자막은 다시 알리지 않는다', () => {
    const pub = createRoom('1111').public;
    pub.phase = 'night';
    pub.nightStep = 'all';
    pub.day = 1;
    pub.caption = '밤: 모두 각자 폰에서 고르세요';
    const key = narrationKey(pub);
    expect(shouldAnnounce(key, pub)).toBe(false);
    pub.caption = '밤: 모두 각자 폰에서 고르세요';
    expect(shouldAnnounce(key, pub)).toBe(false);
    pub.phase = 'morning';
    pub.nightStep = null;
    pub.caption = '아침이 밝았습니다.';
    expect(shouldAnnounce(key, pub)).toBe(true);
  });
});
