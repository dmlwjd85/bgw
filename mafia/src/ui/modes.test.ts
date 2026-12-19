import { describe, expect, it } from 'vitest';
import { createPartyRoom } from '../game/engine';
import { soloLobby } from './case-desk';
import { manualDialogHtml } from './manual';
import { settingsHtml } from './markup';
import { hostMode, modeCards, roomTitle } from './modes';

describe('마피아 첫 화면과 방별 안내', () => {
  it('게임 세 가지를 보여주고 방 참가와 혼자 하기는 방을 만들지 않는다', () => {
    const cards = modeCards();
    expect(cards.match(/<b>[^<]+<\/b>/g)).toEqual(['<b>원조 마피아</b>', '<b>대도 마피아</b>', '<b>사라진 다이아</b>']);
    expect(cards.match(/data-online/g)).toHaveLength(2);
    expect(hostMode('#host')).toBe('classic');
    expect(hostMode('#heist')).toBe('heist');
    expect(hostMode('#play')).toBeNull();
    expect(hostMode('#solo')).toBeNull();
  });

  it('원조 설정과 설명에는 기본 직업과 시간만 남긴다', () => {
    const classic = createPartyRoom('1234', 'classic').public;
    const ui = settingsHtml(classic) + manualDialogHtml(classic.config);
    expect(roomTitle(classic.config)).toBe('원조 마피아');
    expect(ui).toContain('cfg-police');
    expect(ui).not.toMatch(/정전|지령|대부|사건 파일|현장 증언|추리 쪽지|특별 직업|룰렛/);
    const heist = createPartyRoom('1234', 'heist').public;
    expect(roomTitle(heist.config)).toBe('대도 마피아');
    expect(settingsHtml(heist)).toContain('도난 사건 현장');
    expect(manualDialogHtml(heist.config)).toContain('4턴');
  });

  it('혼자 하기의 첫 단추는 다이아 사건이고 다른 이야기와 미션이 남아 있다', () => {
    const lobby = soloLobby('normal', '');
    expect(lobby).toContain('<h1>사라진 다이아</h1>');
    expect(lobby).toContain('class="case-go" data-act="df-start"');
    expect(lobby).toContain('data-act="solo-start"');
    expect(lobby).toContain('저택의 비밀');
    expect(lobby).toContain('data-file="board-today"');
    expect(roomTitle({ ...createPartyRoom('1234','heist').public.config, soloLevel: 'normal' })).toBe('사라진 다이아');
  });
});
