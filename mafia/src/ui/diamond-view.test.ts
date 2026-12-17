import { describe, expect, it } from 'vitest';
import { runBots } from '../game/bots';
import { randomFor } from '../game/casebook';
import { fileAction } from '../game/diamond';
import { autoPlay } from '../game/diamond/bots';
import { buildPrivate, createWitnessRoom, joinSeat, setConfig, setSeatReady, startGame, tick } from '../game/engine';
import type { GameState } from '../game/types';
import { diamondHtml, fileClick, fileFrames, fileSync, fileUi, fileWall, FRAME_MS } from './diamond-view';

const T0 = 2_000_000;
const BAD = /undefined|NaN|\[object|null님|\$\{/;

function room(n: number, seed: number): GameState {
  let s = setConfig(createWitnessRoom('7324'), { caseFile: true }).state;
  const rng = randomFor(seed);
  for (let i = 0; i < n; i++) s = setSeatReady(joinSeat(s, i, 'user' + i, '친구' + (i + 1)).state, i, true).state;
  const res = startGame(s, rng, T0);
  expect(res.error).toBeUndefined();
  return res.state;
}

/** 한 사람의 화면을 탭과 도구를 바꿔 가며 그려, 화면에 나온 동작 단추를 모두 모은다. */
function screens(s: GameState, seat: number, now: number): { html: string[]; codes: Set<number> } {
  const p = s.public, self = buildPrivate(s, seat), hand = self.file!;
  const html: string[] = [], codes = new Set<number>();
  const others = p.file!.crew.map((g) => g.seat).filter((x) => x !== seat).slice(0, 3);
  const items = [...hand.bag.map((it) => it.id), ...p.file!.found.map((f) => f.id)].slice(0, 4);
  const draw = (set: Partial<ReturnType<typeof fileUi>>) => {
    const ui = fileUi();
    fileSync(ui, p, hand);
    Object.assign(ui, { intro: 3 }, set);
    const out = diamondHtml(p, self, ui, now, false);
    html.push(out);
    for (const m of out.matchAll(/data-act="df-do" data-v="(\d+)"/g)) codes.add(Number(m[1]));
  };
  for (const who of [-1, ...others]) for (let tool = 0; tool <= 12; tool++) draw({ tab: 0, who, tool });
  for (const cell of [-1, 0, 7, 13]) for (const mine of [true, false]) draw({ tab: 1, cell, mine });
  for (const item of [-1, ...items]) for (const tool of [0, 10]) draw({ tab: 2, item, tool });
  for (const who of [-1, ...others.slice(0, 2)]) for (const rel of [-1, 0]) draw({ tab: 3, who, rel, trait: rel });
  for (const who of [-1, others[0]]) for (let tool = 0; tool <= 12; tool++) draw({ tab: 4, who, tool });
  draw({ tab: 0, log: true });
  return { html, codes };
}

describe('자정의 다이아몬드 화면', () => {
  it('판 내내 모든 탭이 깨진 글자 없이 그려지고, 화면에 나온 단추는 모두 받아들여진다', () => {
    for (const [n, seed] of [[4, 2], [6, 3], [7, 12], [11, 8], [15, 4]]) {
      const rng = randomFor(seed * 31), each = Array.from({ length: n }, (_, i) => randomFor(seed * 7 + i));
      let s = room(n, seed), now = T0, seen = -1, shots = 0, pressed = 0;
      const refused: string[] = [];
      for (let step = 0; step < 60000 && s.public.phase !== 'ended'; step++) {
        now += 250;
        s = runBots(tick(s, now, rng), now, rng);
        if (step % 8 === 0) for (let seat = 0; seat < n; seat++) s = autoPlay(s, seat, now, each[seat], seat % 4);
        const mark = s.public.day * 10 + s.public.file!.stage + (s.public.phase === 'ended' ? 1000 : 0);
        // 단계가 바뀐 직후와 단계 중간(질문이 오간 뒤)에 한 번씩 살핀다.
        if (mark === seen && step % 97) continue;
        seen = mark;
        if (s.public.phase === 'ended') break;
        shots++;
        for (let seat = 0; seat < n; seat += n > 8 ? 3 : 1) {
          const view = screens(s, seat, now);
          for (const html of view.html) expect(html).not.toMatch(BAD);
          for (const code of view.codes) {
            pressed++;
            const res = fileAction(s, seat, code, now);
            if (res.error) refused.push(`${s.public.day}턴 ${s.public.file!.stage}단계 ${seat}번 ${code}: ${res.error}`);
          }
        }
        const wall = fileWall(s.public, now);
        expect(wall).not.toMatch(BAD);
        expect(wall).toContain('자정의 다이아몬드');
      }
      expect(s.public.phase).toBe('ended');
      expect(shots).toBeGreaterThan(12);
      expect(pressed).toBeGreaterThan(500);
      if (process.env.DF_COUNT) console.log(n, 'shots', shots, 'pressed', pressed, 'days', s.public.day, s.public.winner);
      expect(refused).toEqual([]);

      // 결말: 재현 장면을 하나씩 넘기고, 폰과 TV가 같은 장면 수를 쓴다.
      const frames = fileFrames(s.public);
      expect(frames).toBeGreaterThanOrEqual(7);
      for (let seat = 0; seat < n; seat += 2) {
        const self = buildPrivate(s, seat), ui = fileUi();
        fileSync(ui, s.public, self.file);
        for (let frame = 0; frame < frames; frame++) {
          fileClick(ui, s.public, 'frame', frame);
          const html = diamondHtml(s.public, self, ui, now, false);
          expect(html).not.toMatch(BAD);
          expect(html).toContain('진실 공개');
        }
      }
      for (let frame = 0; frame < frames; frame++) expect(fileWall(s.public, (s.public.phaseAt ?? now) + frame * FRAME_MS + 10)).not.toMatch(BAD);
    }
  }, 240000);

  it('첫 화면은 오프닝과 인물 카드로 시작하고, 자리가 없는 사람은 지켜보기 화면을 본다', () => {
    const s = room(6, 5);
    const self = buildPrivate(s, 0), ui = fileUi();
    fileSync(ui, s.public, self.file);
    expect(ui.intro).toBe(0);
    const pages: string[] = [];
    for (let page = 0; page < 3; page++) {
      fileClick(ui, s.public, 'intro', page);
      pages.push(diamondHtml(s.public, self, ui, T0 + 1000, false));
    }
    expect(pages[0]).toContain('1927');
    expect(pages.join('')).toContain('월광의 눈물');
    expect(pages.join('')).toContain(self.file!.card.title);
    expect(pages.join('')).not.toMatch(BAD);
    fileClick(ui, s.public, 'intro', 3);
    const table = diamondHtml(s.public, self, ui, T0 + 1000, false);
    for (const word of ['저택', '수첩', '증거', '인물', '현장 조사']) expect(table).toContain(word);
    expect(table.includes('작전')).toBe(!!self.file!.team);

    const watcher = buildPrivate(s, 9);
    expect(watcher.file).toBeUndefined();
    expect(diamondHtml(s.public, watcher, fileUi(), T0 + 1000, false)).toContain('지켜보는 중이에요');
  });

  it('어린이에게 맞지 않는 낱말이 화면과 사건 글에 없다', () => {
    const words = /와인|포도주|샴페인|맥주|위스키|칵테일|술집|술에|도박|카지노|연인|애인|불륜|살인|시체|피가|죽였|죽이/;
    for (let seed = 1; seed <= 12; seed++) {
      const s = room(4 + (seed % 6), 40 + seed);
      for (const g of s.public.file!.crew) {
        const hand = buildPrivate(s, g.seat).file!;
        expect(JSON.stringify(hand)).not.toMatch(words);
      }
      expect(JSON.stringify(s.public.file)).not.toMatch(words);
      expect(JSON.stringify(s.secret.file)).not.toMatch(words);
    }
  });
});
