import { describe, expect, it } from 'vitest';
import type { PrivateState, PublicState } from '../game/types';
import { notebookHtml } from './notebook';

const pub = { config: { slips: true, difficulty: 'normal' }, phase: 'day', seats: [] } as unknown as PublicState;
const puzzle = {
  star: 1,
  prompt: '쪽지 세 장 중 진짜는 한 장뿐이다.\n가: “나 쪽지는 가짜다.”\n진짜 쪽지는?',
  choices: ['가', '나', '다'],
};
const self = {
  mySlips: [{ id: 7, text: '숨은 글', half: false, locked: true, puzzle, hintsLeft: 1, status: 'held' }],
  hintCandles: 3,
} as unknown as PrivateState;

describe('추리 수첩과 쪽지 퍼즐 시트', () => {
  it('퍼즐을 열지 않으면 수첩만 그린다', () => {
    const html = notebookHtml(pub, self, null);
    expect(html).toContain('aria-label="추리 수첩"');
    expect(html).not.toContain('aria-label="쪽지 퍼즐"');
    expect(html).toContain('data-act="slip-puzzle" data-id="7"');
  });

  it('퍼즐 시트를 수첩 뒤에 그려 화면에서 수첩 위에 뜨게 한다', () => {
    const html = notebookHtml(pub, self, 7);
    const notebookAt = html.indexOf('aria-label="추리 수첩"');
    const puzzleAt = html.indexOf('aria-label="쪽지 퍼즐"');
    expect(notebookAt).toBeGreaterThanOrEqual(0);
    expect(puzzleAt).toBeGreaterThan(notebookAt);
    // 퍼즐 시트가 마지막 조각이어야 같은 층의 수첩에 가려지지 않는다.
    expect(html.indexOf('aria-label="추리 수첩"', puzzleAt)).toBe(-1);
    expect(html.slice(puzzleAt)).toContain('data-act="slip-solve" data-id="7" data-choice="2"');
  });

  it('문제 글의 줄바꿈을 화면에서도 줄바꿈으로 보여 준다', () => {
    const html = notebookHtml(pub, self, 7);
    expect(html).toContain('쪽지 세 장 중 진짜는 한 장뿐이다.<br>가: “나 쪽지는 가짜다.”<br>진짜 쪽지는?');
  });

  it('문제 글에 섞인 꺾쇠는 글자로만 보여 준다', () => {
    const risky = { mySlips: [{ id: 1, text: '', half: false, locked: true, puzzle: { ...puzzle, prompt: '<b>굵게</b>\n둘째 줄' }, hintsLeft: 0, status: 'held' }] } as unknown as PrivateState;
    const html = notebookHtml(pub, risky, 1);
    expect(html).toContain('&lt;b&gt;굵게&lt;/b&gt;<br>둘째 줄');
  });
});
