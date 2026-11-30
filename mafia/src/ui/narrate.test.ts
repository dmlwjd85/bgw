import { describe, expect, it } from 'vitest';
import { createRoom } from '../game/engine';
import { narrationKey, shouldAnnounce } from './narrate';

describe('나레이션 키', () => {
  it('같은 단계의 같은 자막은 다시 알리지 않는다', () => {
    const pub = createRoom('1111').public;
    pub.phase = 'night';
    pub.nightStep = 'doctor';
    pub.day = 1;
    pub.caption = '의사가 눈을 뜹니다…';
    const key = narrationKey(pub);
    expect(shouldAnnounce(key, pub)).toBe(false);
    pub.caption = '의사가 눈을 뜹니다…';
    expect(shouldAnnounce(key, pub)).toBe(false);
    pub.nightStep = 'police';
    pub.caption = '경찰이 눈을 뜹니다…';
    expect(shouldAnnounce(key, pub)).toBe(true);
  });
});
