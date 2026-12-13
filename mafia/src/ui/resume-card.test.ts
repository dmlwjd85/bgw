import { describe, expect, it, vi } from 'vitest';
import { MAFIA_GAME, forgetMafiaTicket, mafiaPhaseUrl, mountResumeCard, playUrl, rememberMafiaTicket, resumeCardHtml } from './resume-card';
import { readTicket, type ResumeView, type StorageLike } from '../../../shared/resume-kit.js';

function fake(): StorageLike & { m: Map<string, string> } {
  const m = new Map<string, string>();
  return { m, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
}
const DB = 'https://x.firebaseio.com/';
const memo = { code: '1234', seat: 2, name: '하늘' };
const NOW = 1_000_000;
const reply = (v: unknown) => async () => ({ ok: true, json: async () => v });
const view = (tone: ResumeView['tone'], show = true): ResumeView => ({ show, tone, title: '제목', detail: '<b>하늘</b>', button: '버튼', hint: '힌트' });

describe('이어하기 카드', () => {
  it('방 상태 주소를 만든다', () => {
    expect(mafiaPhaseUrl(DB, '1234')).toBe('https://x.firebaseio.com/mafiaRooms/1234/public/phase.json');
    expect(mafiaPhaseUrl('http://127.0.0.1:9300/?ns=demo-bgw', '1234')).toBe('http://127.0.0.1:9300/mafiaRooms/1234/public/phase.json?ns=demo-bgw');
    expect(mafiaPhaseUrl(null, '1234')).toBeNull();
    expect(mafiaPhaseUrl('not a url', '1234')).toBeNull();
    expect(mafiaPhaseUrl(DB, '12a4')).toBeNull();
  });
  it('학생 입장 주소를 만든다', () => {
    expect(playUrl('/bgw/mafia/', '1234')).toBe('/bgw/mafia/?room=1234#play');
    expect(playUrl('/bgw/mafia/index.html', '1234')).toBe('/bgw/mafia/?room=1234#play');
    // 스토어 앱 안에서는 폴더 주소가 열리지 않는다
    expect(playUrl('/mafia/index.html', '1234', true)).toBe('/mafia/index.html?room=1234#play');
    expect(playUrl('/mafia/', '1234', true)).toBe('/mafia/index.html?room=1234#play');
  });
  it('표를 남기고 지운다', () => {
    const s = fake();
    expect(rememberMafiaTicket(memo, DB, '/bgw/mafia/', s, NOW)).toBe(true);
    const t = readTicket(s, MAFIA_GAME, NOW);
    expect(t).toMatchObject({ room: '1234', seat: 2, url: '/bgw/mafia/?room=1234#play', endedPhases: ['ended'] });
    forgetMafiaTicket(s);
    expect(readTicket(s, MAFIA_GAME, NOW)).toBeNull();
  });
  it('카드 모양: 찾는 중·이어하기·닫힘, 글자는 안전하게 바꾼다', () => {
    expect(resumeCardHtml(view('go'), '1234', true)).toContain('하던 게임을 찾는 중');
    const go = resumeCardHtml(view('go'), '1234', false);
    expect(go).toContain('data-act="resume-go"');
    expect(go).toContain('data-code="1234"');
    expect(go).toContain('&lt;b&gt;');
    const gone = resumeCardHtml(view('gone', false), '1234', false);
    expect(gone).toContain('resume-dismiss');
    expect(gone).not.toContain('resume-go');
  });
  it('자리 기록이 없으면 표도 지우고 아무것도 안 보인다', async () => {
    const s = fake();
    rememberMafiaTicket(memo, DB, '/bgw/mafia/', s, NOW);
    const slot = { innerHTML: 'x', isConnected: true };
    expect(await mountResumeCard(slot, { storage: s, fetchImpl: null, databaseURL: DB, memo: null, pathname: '/bgw/mafia/', forget: vi.fn(), now: NOW })).toBe('none');
    expect(slot.innerHTML).toBe('');
    expect(readTicket(s, MAFIA_GAME, NOW)).toBeNull();
  });
  const run = (fetchImpl: ((u: string, i?: { cache?: string }) => Promise<{ ok: boolean; json(): Promise<unknown> }>) | null, databaseURL: string | null = DB, slot: { innerHTML: string; isConnected?: boolean } = { innerHTML: '', isConnected: true }) => {
    const forget = vi.fn();
    return mountResumeCard(slot, { storage: fake(), fetchImpl, databaseURL, memo, pathname: '/bgw/mafia/', forget, now: NOW }).then((status) => ({ status, slot, forget }));
  };
  it('살아 있는 방은 이어하기', async () => {
    const r = await run(reply('night'));
    expect(r.status).toBe('live');
    expect(r.slot.innerHTML).toContain('▶ 이어하기');
    expect(r.slot.innerHTML).toContain('방 1234');
  });
  it('끝난 방은 결과 보기', async () => {
    const r = await run(reply('ended'));
    expect(r.status).toBe('ended');
    expect(r.slot.innerHTML).toContain('🏆 결과 보기');
  });
  it('없어진 방은 안내만 하고 기록을 지운다', async () => {
    const r = await run(reply(null));
    expect(r.status).toBe('gone');
    expect(r.forget).toHaveBeenCalledTimes(1);
    expect(r.slot.innerHTML).toContain('지난 방은 닫혔어요');
    expect(r.slot.innerHTML).not.toContain('resume-go');
  });
  it('인터넷이 안 되면 그래도 이어하기를 보여 준다', async () => {
    const r = await run(async () => { throw new Error('끊김'); });
    expect(r.status).toBe('unknown');
    expect(r.slot.innerHTML).toContain('▶ 이어하기');
    expect(r.slot.innerHTML).toContain('인터넷이 느리면');
  });
  it('서버를 안 쓰는 로컬 모드는 묻지 않고 이어하기', async () => {
    const f = vi.fn();
    const r = await run(f, null);
    expect(r.status).toBe('live');
    expect(f).not.toHaveBeenCalled();
  });
  it('그사이 화면이 바뀌었으면 결과를 쓰지 않는다', async () => {
    const slot = { innerHTML: '', isConnected: true };
    const r = await run(async () => { slot.isConnected = false; return { ok: true, json: async () => 'night' }; }, DB, slot);
    expect(r.status).toBe('live');
    expect(slot.innerHTML).toContain('찾는 중');
  });
});
