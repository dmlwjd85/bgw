import assert from 'node:assert/strict';
import test from 'node:test';
import { hubResumeItems, judgeItem } from './hubResume.js';
import { makeTicket, saveTicket, TICKETS_KEY } from '../../shared/resume-kit.js';
import { RESUME_STORAGE_KEY } from './resumeGame.js';

const NOW = 1_700_000_000_000;
function store() {
  const m = new Map();
  return {
    m,
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
  };
}
const mafia = (now = NOW - 1000) =>
  makeTicket({
    game: 'mafia',
    label: '마피아 하우스',
    room: '1234',
    seat: 2,
    name: '하늘',
    url: './mafia/?room=1234#play',
    phaseUrl: 'https://x.test/p.json',
    endedPhases: ['ended'],
    now,
  });
const classic = (savedAt) => JSON.stringify({ v: 1, roomCode: 'AB12', uid: 'u1', name: '하늘', savedAt });
const reply = (v) => async () => ({ ok: true, json: async () => v });

test('기록이 없으면 빈 목록', () => {
  assert.deepEqual(hubResumeItems(store(), NOW), []);
  assert.deepEqual(hubResumeItems(null, NOW), []);
});
test('마피아 표 하나는 항목 하나', () => {
  const s = store();
  saveTicket(s, mafia());
  const items = hubResumeItems(s, NOW);
  assert.equal(items.length, 1);
  assert.equal(items[0].kind, 'ticket');
  assert.equal(items[0].href, './mafia/?room=1234#play');
});
test('숨긴 게임 기록은 이어하기에서 제외하고 원본은 유지한다', () => {
  const s = store();
  const raw = classic(NOW - 1000);
  s.setItem(RESUME_STORAGE_KEY, raw);
  for (const game of ['rr', 'uno', 'themind', 'classic']) {
    saveTicket(s, makeTicket({ game, label: game, room: '1234', seat: 0, url: './' + game + '/', now: NOW }));
  }
  const saved = s.getItem(TICKETS_KEY);
  assert.deepEqual(hubResumeItems(s, NOW), []);
  assert.equal(s.getItem(RESUME_STORAGE_KEY), raw);
  assert.equal(s.getItem(TICKETS_KEY), saved);
  saveTicket(s, mafia());
  assert.deepEqual(
    hubResumeItems(s, NOW).map((i) => i.key),
    ['ticket:mafia']
  );
});
test('방 확인 결과별 화면', async () => {
  const s = store();
  const t = mafia();
  saveTicket(s, t);
  const item = { key: 'ticket:mafia', kind: 'ticket', ticket: t, href: t.url, savedAt: t.savedAt };
  const live = await judgeItem(item, reply('night'), s);
  assert.equal(live.tone, 'go');
  assert.equal(live.show, true);
  assert.equal(live.href, t.url);
  assert.equal((await judgeItem(item, reply('ended'), s)).tone, 'result');
  const gone = await judgeItem(item, reply(null), s);
  assert.equal(gone.tone, 'gone');
  assert.equal(gone.show, false);
  assert.equal(s.getItem(TICKETS_KEY), null);
});
test('저장소가 망가져도 빈 목록', () => {
  const bad = {
    getItem() {
      throw new Error('x');
    },
    setItem() {},
    removeItem() {},
  };
  assert.deepEqual(hubResumeItems(bad, NOW), []);
});

test('고스톱 방은 20분이 지나면 허브 이어하기에서도 지운다', () => {
  const s = store();
  saveTicket(
    s,
    makeTicket({ game: 'gostop', label: '고스톱', room: '123456', seat: 0, url: './gostop/', now: NOW })
  );
  assert.equal(hubResumeItems(s, NOW + 1199999).length, 1);
  assert.equal(hubResumeItems(s, NOW + 1200000).length, 0);
  assert.equal(hubResumeItems(s, NOW).length, 0);
});
