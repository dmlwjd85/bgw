import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { lines, quickLines, lastLines, quipKind, createPicker, QUICK_MS, REMEMBER, SHOW_MS } from './quips.js';

test('판타지 멘트가 80줄 이상이고 서로 겹치지 않으며 한눈에 읽힐 만큼 짧다', () => {
  assert.ok(lines.length >= 80, '일반 멘트 ' + lines.length);
  assert.ok(quickLines.length >= 10 && lastLines.length >= 10);
  const all = [...lines, ...quickLines, ...lastLines];
  assert.equal(new Set(all).size, all.length);
  for (const line of all) {
    assert.ok(line.length >= 6 && line.length <= 40, line);
    assert.equal(line, line.trim());
    assert.ok(!/[{}<>]|undefined|null/.test(line), line);
  }
});

test('멘트에 비하하는 말이나 유행어가 없다', () => {
  const banned = /바보|멍청|못하|못 하|꼴찌|ㅋㅋ|ㅎㅎ|ㅠㅠ|킹받|갓생|레전드|존맛|ㄹㅇ|개[좋웃멋]/;
  for (const line of [...lines, ...quickLines, ...lastLines]) assert.ok(!banned.test(line), line);
});

test('마지막 하나를 찾으면 마지막 멘트, 앞 정답과 가까우면 빠른 멘트, 아니면 일반 멘트', () => {
  assert.equal(quipKind({ found: 4, total: 4, gap: 100 }), 'last');
  assert.equal(quipKind({ found: 1, total: 4, gap: null }), 'normal');
  assert.equal(quipKind({ found: 2, total: 4, gap: QUICK_MS }), 'quick');
  assert.equal(quipKind({ found: 2, total: 4, gap: QUICK_MS + 1 }), 'normal');
  assert.equal(quipKind({ found: 3, total: 6, gap: 0 }), 'quick');
});

test('최근에 나온 멘트는 다시 나오지 않고, 어떤 난수에도 멘트가 비지 않는다', () => {
  for (const kind of ['normal', 'quick', 'last']) {
    const pool = { normal: lines, quick: quickLines, last: lastLines }[kind];
    const keep = Math.min(REMEMBER, Math.floor(pool.length / 2));
    for (const rand of [() => 0, () => 0.999999, Math.random]) {
      const pick = createPicker(rand);
      const history = [];
      for (let i = 0; i < 400; i++) {
        const line = pick(kind);
        assert.ok(pool.includes(line));
        assert.ok(!history.slice(-keep).includes(line), kind + ' ' + i + ' ' + line);
        history.push(line);
      }
    }
  }
});

test('일반 멘트는 많이 뽑으면 거의 전부 한 번씩은 나온다', () => {
  const pick = createPicker();
  const seen = new Set();
  for (let i = 0; i < 1500; i++) seen.add(pick('normal'));
  assert.ok(seen.size >= lines.length * 0.95, String(seen.size));
});

test('멘트는 1.5초 남짓 보이고 터치를 막지 않는다', () => {
  assert.ok(SHOW_MS >= 1500 && SHOW_MS <= 2000);
  const css = readFileSync(new URL('./style.css', import.meta.url), 'utf8');
  const block = css.match(/\n\.quip \{[^}]*\}/)[0];
  assert.match(block, /pointer-events:\s*none/);
  assert.match(block, /animation:\s*quip-pop 1\.7s/);
});

test('숨은 인물 찾기 조선 말투 멘트도 80줄 이상이고 빠른 멘트·마지막 멘트가 따로 있다', async () => {
  const seek = await import('./seekQuips.js');
  assert.ok(seek.lines.length >= 80, '일반 멘트 ' + seek.lines.length);
  assert.ok(seek.quickLines.length >= 10 && seek.lastLines.length >= 10);
  const all = [...seek.lines, ...seek.quickLines, ...seek.lastLines];
  assert.equal(new Set(all).size, all.length);
  for (const line of all) assert.ok(line.length >= 6 && line.length <= 40 && !/[{}<>]/.test(line), line);
  const pick = seek.createPicker(() => 0.5, seek.pools);
  const history = [];
  for (let i = 0; i < 300; i++) {
    const line = pick('normal');
    assert.ok(seek.lines.includes(line));
    assert.ok(!history.slice(-12).includes(line));
    history.push(line);
  }
});

test('숨은 인물 멘트마다 겹치지 않는 고정 번호가 있다', async () => {
  const seek = await import('./seekQuips.js');
  const all = [...seek.lineIds.normal, ...seek.lineIds.quick, ...seek.lineIds.last];
  assert.equal(all.length, seek.lines.length + seek.quickLines.length + seek.lastLines.length);
  assert.equal(new Set(all).size, all.length);
  for (const id of all) assert.match(id, /^hidden-[nql]-\d{3}$/);
  assert.equal(seek.lineId('normal', seek.lines[0]), 'hidden-n-001');
  assert.equal(seek.lineId('last', seek.lastLines[0]), 'hidden-l-001');
});
