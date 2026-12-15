import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MansionAudio } from '../audio/mansion';
import { DayAmbience, cutsceneHtml, seeded } from './cinema';

describe('죽음 컷신', () => {
  it('밤 총성은 구둣발 → 장전 → 탕! → 쓰러진 자리, 그림 세 장이 넘어간다', () => {
    const html = cutsceneHtml('night-kill', 2, '철수 님이 사라졌습니다');
    expect(html).toContain('cut-door');
    expect(html.indexOf('cut-door')).toBeLessThan(html.indexOf('cut-reload'));
    expect(html.indexOf('cut-reload')).toBeLessThan(html.indexOf('cut-night-death'));
    expect(html.match(/cut-frame/g)?.length).toBe(3);
    expect(html).toContain('탕!');
    expect(html).toContain('철수 님이 사라졌습니다');
    expect(html).toContain('data-act="cut-close"');
  });

  it('투표로 떠나면 비명 장면', () => {
    const html = cutsceneHtml('exile', 3, '영희 님이 떠났습니다');
    expect(html).toContain('cut-scream');
    expect(html.match(/cut-frame/g)?.length).toBe(2);
    expect(html).toContain('cut-exile-2');
    expect(html).not.toContain('탕!');
  });

  it.each(['night-saved','away','farewell'] as const)('%s 장면은 눈부신 효과나 놀라는 그림 없이 건너뛸 수 있다',kind=>{
    const html=cutsceneHtml(kind,3,'소피 님이 떠났습니다.');
    expect(html).not.toMatch(/cut-flash|cut-bang|cut-scream|cut-night-death|cut-exile|cut-reload/);
    expect(html).toContain('건너뛰기');
    expect(html).toContain(kind==='night-saved'?'morning-hall':'소피');
  });
  it('글자는 이스케이프한다', () => {
    expect(cutsceneHtml('exile', 1, '<b>x</b>')).not.toContain('<b>x</b>');
  });
});

describe('낮 분위기', () => {
  const g = globalThis as unknown as { window?: unknown };
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000_000);
    g.window = globalThis;
  });
  afterEach(() => {
    vi.useRealTimers();
    delete g.window;
  });

  function fakeAudio() {
    const played: string[] = [];
    const loops: string[] = [];
    const audio = {
      playSfx: (name: string) => {
        played.push(`${name}@${Date.now()}`);
        return true;
      },
      startLoop: (name: string) => loops.push(`+${name}`),
      stopLoop: (name: string) => loops.push(`-${name}`),
    } as unknown as MansionAudio;
    return { audio, played, loops };
  }

  it('같은 방·같은 날이면 모든 기기가 같은 순간에 같은 소리를 낸다', () => {
    const a = fakeAudio();
    const b = fakeAudio();
    const endsAt = Date.now() + 120_000;
    new DayAmbience(a.audio, () => null, () => false).sync(true, 'ABCD:2', endsAt);
    // 다른 기기는 20초 늦게 들어왔다.
    vi.advanceTimersByTime(20_000);
    new DayAmbience(b.audio, () => null, () => false).sync(true, 'ABCD:2', endsAt);
    vi.advanceTimersByTime(100_000);
    expect(a.played.length).toBeGreaterThan(1);
    expect(b.played.length).toBeGreaterThan(0);
    for (const hit of b.played) expect(a.played).toContain(hit);
    // 늦게 온 기기는 들어오기 전 사건만 빠지고, 그 뒤 사건은 모두 같이 낸다(겹치는 구간 6초 여유 제외).
    expect(a.played.filter((hit) => Number(hit.split('@')[1]) > 1_000_000 + 26_000)).toEqual(b.played);
    // 계속 깔리는 소리는 없다. 바람도 가끔 한 번씩만 분다.
    expect(a.loops).toEqual([]);
  });

  it('낮이 끝나면 남은 사건을 취소한다', () => {
    const a = fakeAudio();
    const amb = new DayAmbience(a.audio, () => null, () => false);
    amb.sync(true, 'ABCD:3', Date.now() + 120_000);
    amb.sync(false, '', null);
    vi.advanceTimersByTime(130_000);
    expect(a.played).toEqual([]);
    expect(a.loops).toEqual([]);
  });

  it('소리를 끈 기기는 소리 없이 흔들림만', () => {
    const a = fakeAudio();
    new DayAmbience(a.audio, () => null, () => true).sync(true, 'ABCD:4', Date.now() + 120_000);
    vi.advanceTimersByTime(130_000);
    expect(a.played).toEqual([]);
    expect(a.loops).toEqual([]);
  });

  it('seeded는 같은 글자에 같은 수열', () => {
    const x = seeded('room');
    const y = seeded('room');
    expect([x(), x(), x()]).toEqual([y(), y(), y()]);
  });
});
