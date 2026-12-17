import { describe, expect, it } from 'vitest';
import type { PrivateState, PublicState } from '../game/types';
import { notebookHtml, puzzleSlip } from './notebook';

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

  it('틀린 답 안내를 퍼즐 시트 안에서 보기 바로 아래에 띄운다', () => {
    const html = notebookHtml(pub, self, 7, '다시 고르세요. 쪽지는 아직 잠겨 있습니다.');
    const puzzleAt = html.indexOf('aria-label="쪽지 퍼즐"');
    const sheet = html.slice(puzzleAt);
    expect(sheet).toContain('<p class="warning" role="alert">다시 고르세요. 쪽지는 아직 잠겨 있습니다.</p>');
    expect(sheet.indexOf('role="alert"')).toBeGreaterThan(sheet.lastIndexOf('data-act="slip-solve"'));
    expect(sheet.indexOf('role="alert"')).toBeLessThan(sheet.indexOf('data-act="slip-hint"'));
    // 안내는 퍼즐 시트에만 있다. 그 아래에 깔린 수첩에는 넣지 않는다.
    expect(html.slice(0, puzzleAt)).not.toContain('role="alert"');
  });

  it('안내가 없거나 퍼즐을 열지 않았으면 안내 줄을 그리지 않는다', () => {
    expect(notebookHtml(pub, self, 7)).not.toContain('role="alert"');
    expect(notebookHtml(pub, self, null, '다시 고르세요.')).not.toContain('role="alert"');
  });

  it('안내 글에 섞인 꺾쇠는 글자로만 보여 준다', () => {
    const html = notebookHtml(pub, self, 7, '<i>기울임</i>');
    expect(html).toContain('<p class="warning" role="alert">&lt;i&gt;기울임&lt;/i&gt;</p>');
  });

  it('잠긴 쪽지의 퍼즐만 떠 있는 퍼즐로 본다', () => {
    expect(puzzleSlip(self, 7)?.id).toBe(7);
    expect(puzzleSlip(self, null)).toBeUndefined();
    expect(puzzleSlip(self, 8)).toBeUndefined();
    expect(puzzleSlip(null, 7)).toBeUndefined();
  });

  it('퍼즐을 풀어 쪽지가 열리면, 퍼즐 번호가 남아 있어도 떠 있는 퍼즐은 없다', () => {
    // 정답을 맞히면 내 쪽지에서 퍼즐이 빠진다. 이때 닫기 한 번으로 수첩이 닫혀야 한다.
    const solved = {
      mySlips: [{ id: 7, text: '열린 글', half: false, locked: false, hintsLeft: 1, status: 'full' }],
      hintCandles: 3,
    } as unknown as PrivateState;
    expect(puzzleSlip(solved, 7)).toBeUndefined();
    const html = notebookHtml(pub, solved, 7, '다시 고르세요.');
    expect(html).toContain('aria-label="추리 수첩"');
    expect(html).not.toContain('aria-label="쪽지 퍼즐"');
    expect(html).not.toContain('role="alert"');
  });
});
