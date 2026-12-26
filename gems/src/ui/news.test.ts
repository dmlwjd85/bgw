import { beforeEach, describe, expect, it, vi } from 'vitest';
import { markNewsSeen, NEWS, newsButton, newsSheet, newsUnread } from './news';

const box = new Map<string, string>();
beforeEach(() => {
  box.clear();
  vi.stubGlobal('localStorage', { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v) });
});

describe('업데이트 안내', () => {
  it('한 번 보면 다시 뜨지 않고, 소식이 바뀌면 다시 뜬다', () => {
    expect(newsUnread()).toBe(true);
    expect(newsButton()).toContain('fresh');
    markNewsSeen();
    expect(newsUnread()).toBe(false);
    expect(newsButton()).not.toContain('fresh');
    box.set('dhs-news-seen', '옛 소식');
    box.set('dhs-journey', JSON.stringify({ marks: {}, tries: {}, news: '옛 소식' }));
    expect(newsUnread()).toBe(true);
  });
  it('저장이 막힌 곳에서는 켤 때마다 뜨지 않는다', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('막힘');
      },
    });
    expect(newsUnread()).toBe(false);
    expect(() => markNewsSeen()).not.toThrow();
  });
  it('소식 창에 새 것이 모두 적혀 있고 id는 겹치지 않는다', () => {
    const html = newsSheet();
    for (const [t] of NEWS[0].items) expect(html).toContain(t);
    expect(new Set(NEWS.map((n) => n.id)).size).toBe(NEWS.length);
  });
});
