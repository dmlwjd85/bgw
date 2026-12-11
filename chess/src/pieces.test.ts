import { describe, expect, it } from 'vitest';
import { PIECE_THEMES, DEFAULT_PIECE_THEME, is3dId, themeById } from './pieces';
import { THEMES_3D, is3dTheme } from './scene3d';
import { DEFAULT_SETTINGS, sanitizeSettings } from './store';

describe('말 디자인 목록', () => {
  it('메뉴의 3D 디자인과 3D 장면의 디자인이 같다', () => {
    const menu = PIECE_THEMES.filter((t) => t.kind === '3d').map((t) => t.id).sort();
    expect(menu).toEqual(THEMES_3D.map((t) => t.id).sort());
    for (const t of PIECE_THEMES) expect(is3dTheme(t.id)).toBe(t.kind === '3d');
  });
  it('기본값은 흑요석과 상아, 2D는 가벼운 대체', () => {
    expect(DEFAULT_PIECE_THEME).toBe('obsidian');
    expect(DEFAULT_SETTINGS.pieces).toBe('obsidian');
    expect(is3dId('classic')).toBe(false);
    expect(themeById('없는이름').id).toBe('obsidian');
  });
  it('세 가지 디자인이 모두 있다', () => {
    expect(PIECE_THEMES.map((t) => t.id)).toEqual(['obsidian', 'neon', 'armor', 'classic']);
  });
  it('저장된 말 디자인과 그림자 설정을 읽는다', () => {
    expect(sanitizeSettings({ pieces: 'neon', shadows: 'off' })).toMatchObject({ pieces: 'neon', shadows: 'off' });
    expect(sanitizeSettings({ shadows: 'zzz' }).shadows).toBe('auto');
  });
});
