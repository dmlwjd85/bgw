import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, loadGame, loadNextMode, loadSettings, sanitizeSettings, saveGame, saveNextMode, saveSettings } from './store';

function fakeStore() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  };
}

describe('저장소', () => {
  it('설정을 저장하고 읽는다', () => {
    const s = fakeStore();
    expect(loadSettings(s)).toEqual(DEFAULT_SETTINGS);
    saveSettings({ ...DEFAULT_SETTINGS, seating: 'short-wl', flipBlack: false }, s);
    expect(loadSettings(s).seating).toBe('short-wl');
    expect(loadSettings(s).flipBlack).toBe(false);
  });
  it('이상한 값은 기본값으로 돌린다', () => {
    expect(sanitizeSettings({ seating: 'x', undoMode: 'y', sound: 0 })).toEqual({ ...DEFAULT_SETTINGS, sound: true });
    expect(sanitizeSettings(null)).toEqual(DEFAULT_SETTINGS);
  });
  it('판과 다음 시계 설정', () => {
    const s = fakeStore();
    expect(loadGame(s)).toBeNull();
    saveGame({ v: 1 }, s);
    expect(loadGame(s)).toEqual({ v: 1 });
    expect(loadNextMode(s)).toBe('none');
    saveNextMode('5m3s', s);
    expect(loadNextMode(s)).toBe('5m3s');
  });
  it('저장이 깨져 있어도 죽지 않는다', () => {
    const s = fakeStore();
    s.setItem('bgw-chess-game-v1', '{망가짐');
    expect(loadGame(s)).toBeNull();
  });
});
