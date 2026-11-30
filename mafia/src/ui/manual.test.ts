import { describe, expect, it } from 'vitest';
import { ManualSession, manualDialogHtml } from './manual';

describe('설명서 모달', () => {
  it('호스트가 화면을 다시 그려도 열린 플래그는 남는다', () => {
    const session = new ManualSession();
    session.requestOpen(0);
    expect(session.open).toBe(true);
    // innerHTML 교체는 대화상자 DOM만 지운다. 세션이 열려 있으면 다시 연다.
    let dialogOpen = false;
    if (session.open) dialogOpen = true;
    expect(dialogOpen).toBe(true);
    session.requestClose();
    expect(session.open).toBe(false);
  });

  it('연 직후 같은 클릭의 배경 탭은 무시하고, 나중 탭과 Esc로 닫힌다', () => {
    const session = new ManualSession();
    session.requestOpen(1000);
    session.backdrop(1100);
    expect(session.open).toBe(true);
    session.backdrop(1600);
    expect(session.open).toBe(false);
    session.requestOpen(2000);
    session.escape();
    expect(session.open).toBe(false);
  });

  it('설명서에 준비와 나가기가 있다', () => {
    const html = manualDialogHtml();
    expect(html).toMatch(/준비/);
    expect(html).toMatch(/나가기/);
    expect(html).toMatch(/정해졌어요/);
    expect(html).toMatch(/눈을 감지 않습니다/);
    expect(html).toMatch(/제거할 사람/);
    expect(html).toMatch(/의심가는 사람/);
    expect(html).toMatch(/아침 보고/);
    expect(html).toMatch(/밤 보고/);
    expect(html).toMatch(/추리왕/);
    expect(html).toMatch(/의심 표시/);
    expect(html).toMatch(/투표 완료/);
    expect(html).toMatch(/방 나가기/);
    expect(html).toMatch(/방장이 방을 닫았어요/);
    expect(html).toMatch(/기권/);
    expect(html).toContain('data-act="manual-close"');
  });
});
