import { describe, expect, it } from 'vitest';
import {
  NAME_SAVED,
  NAME_SAVING,
  emptyNameUi,
  onNameCommitStart,
  onNameNotice,
  onNamePublic,
  onNameTyped,
  shownSeatName,
} from './name-commit';

describe('이름 정하기 화면', () => {
  it('성공 알림이 공개 보드보다 먼저 와도 자리 번호로 되돌리지 않는다', () => {
    let ui = emptyNameUi();
    ui = onNameTyped(ui, '하늘빛');
    ui = onNameCommitStart(ui, '하늘빛', 2);
    expect(ui.notice).toBe(NAME_SAVING);
    expect(shownSeatName(ui, '3번')).toBe('하늘빛');
    ui = onNameNotice(ui, NAME_SAVED, '3번');
    expect(shownSeatName(ui, '3번')).toBe('하늘빛');
    expect(ui.notice).toBe(NAME_SAVED);
    ui = onNamePublic(ui, '3번');
    expect(shownSeatName(ui, '3번')).toBe('하늘빛');
    ui = onNamePublic(ui, '하늘빛');
    expect(ui.draft).toBeNull();
    expect(shownSeatName(ui, '하늘빛')).toBe('하늘빛');
  });

  it('거절 메시지는 쓴 값을 남긴다', () => {
    let ui = emptyNameUi();
    ui = onNameCommitStart(ui, '가나다라마바사아자', 0);
    expect(ui.notice).toMatch(/8글자/);
    expect(shownSeatName(ui, '1번')).toBe('가나다라마바사아자');
    ui = onNameCommitStart(ui, '달빛', 0);
    ui = onNameNotice(ui, '다른 친구가 먼저 쓴 이름입니다.', '1번');
    expect(ui.notice).toMatch(/먼저/);
    expect(shownSeatName(ui, '1번')).toBe('달빛');
  });
});
