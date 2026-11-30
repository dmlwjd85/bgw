import { describe, expect, it } from 'vitest';
import { ASSET } from './assets';

describe('그림 주소', () => {
  it('GitHub Pages 하위 경로 /bgw/rr/ 아래 assets를 가리킨다', () => {
    const prefix = '/bgw/rr/assets/';
    expect(ASSET.boardBg).toBe(`${prefix}board-bg.webp`);
    expect(ASSET.lobby).toBe(`${prefix}lobby-mansion.webp`);
    expect(ASSET.revolver).toBe(`${prefix}revolver.webp`);
    expect(ASSET.seats.every((src) => src.startsWith(prefix))).toBe(true);
    expect(ASSET.icons.every((src) => src.startsWith(prefix))).toBe(true);
  });
});
