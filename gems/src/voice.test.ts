import { existsSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { MARKET_ABROAD_MINE, MARKET_ABROAD_OTHER, PACK_VOICES, voiceFile } from './audio';
import { actOf, filmOf } from './game/film';
import { stagesOf } from './game/journey';
import { WORLDS } from './game/world';
import { nextStage } from './journeyStore';
import type { WorldId } from './game/worlds/types';

/** 녹음한 글 (파일 이름 → 글) */
const recorded = new Map(
  readFileSync('public/voice/SOURCES.txt', 'utf8').split('\n').flatMap((l) => {
    const m = l.match(/^([a-z0-9-]+)\.mp3 \[[^\]]+\]: (.+)$/);
    return m ? [[m[1], m[2]] as const] : [];
  }),
);
const ids = Object.keys(WORLDS) as WorldId[];
/** 따옴표와 줄바꿈은 소리와 상관없다 */
const flat = (s: string) => s.replace(/[“”‘’"']/g, '').replace(/\s+/g, ' ').trim();

/** 화면에 나오는 이야기 글 모두 */
function onScreen(): [string, string][] {
  const out: [string, string][] = [];
  for (const w of ids) {
    const f = filmOf(w)!;
    f.prologue.forEach((x, i) => out.push([`f-${w}-p${i}`, x.line]));
    f.ending.forEach((x, i) => out.push([`f-${w}-e${i}`, x.line]));
    out.push([`f-${w}-after`, f.after.line]);
  }
  for (const s of ids.flatMap(stagesOf)) {
    const a = actOf(s.id);
    out.push([`a-${s.id}`, s.arrive], [`o-${s.id}`, a.open.line], [`c-${s.id}`, a.close.line]);
    for (const k of ['half', 'lead', 'near', 'last'] as const) out.push([`b-${s.id}-${k}`, a.beats[k]]);
    out.push([`h-${s.id}`, s.rival.hello], [`w-${s.id}`, s.rival.win], [`l-${s.id}`, s.rival.lose]);
    if (nextStage(s.id)) out.push([`g-${s.id}`, s.leave]);
  }
  for (const w of ids) {
    if (w === 'joseon') continue;
    for (const c of Object.values(WORLDS[w].courts)) out.push([c.voice ?? `${c.title} 녹음 없음`, c.line]);
    for (const r of [1, 2, 3] as const) out.push([`n-${w}-dh-rank-${r}`, WORLDS[w].rankLore[r].line]);
  }
  return out;
}

it('이야기 대사는 모두 녹음이 있고, 녹음한 글이 화면 글과 같다', () => {
  const all = onScreen();
  expect(all.length).toBeGreaterThan(205);
  for (const [name, line] of all) {
    expect(existsSync(`public/voice/${name}.mp3`), name).toBe(true);
    expect(flat(recorded.get(name) ?? ''), name).toBe(flat(line));
  }
});

it('확장편은 자기 안내만 틀고, 조선에만 맞는 말은 틀지 않는다', () => {
  for (const w of ['china', 'japan'] as const) {
    for (const n of PACK_VOICES) expect(existsSync(`public/voice/${voiceFile(n, w)}.mp3`), `${w} ${n}`).toBe(true);
    for (const n of [...MARKET_ABROAD_MINE, ...MARKET_ABROAD_OTHER, 'dh-line', 'dh-full', 'lose'] as const) expect(existsSync(`public/voice/${voiceFile(n, w)}.mp3`), n).toBe(true);
    for (const n of ['big_shop', 'dh-tax', 'dh-from-0', 'jd-1', 'tk-0', 'bb-3', 'mk-21', 'dh-tv-end', 'win'] as const) expect(voiceFile(n, w), n).toBeNull();
  }
  expect(voiceFile('dh-start', 'joseon')).toBe('dh-start');
});
