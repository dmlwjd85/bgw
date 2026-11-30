import { validateSeatName } from '../game/engine';
import { NAME_SAVED } from '../sync/name-pick';

export { NAME_SAVED };
export const NAME_SAVING = '저장 중…';
export const NAME_SAVED_LEGACY = '이름을 저장했습니다.';

export interface NameUi {
  /** 입력 칸에 보이는 초안. null이면 공개 보드 이름을 쓴다. */
  draft: string | null;
  /** 정하기로 호스트에 보낸 이름. 공개 보드가 따라올 때까지 초안을 지치지 않는다. */
  pending: string | null;
  notice: string;
}

export function emptyNameUi(): NameUi {
  return { draft: null, pending: null, notice: '' };
}

export function shownSeatName(ui: NameUi, publicName: string): string {
  return ui.draft ?? publicName;
}

export function onNameTyped(ui: NameUi, value: string): NameUi {
  return { ...ui, draft: value };
}

export function onNameCommitStart(ui: NameUi, raw: string, seat: number): NameUi {
  const checked = validateSeatName(raw, seat);
  if ('error' in checked) return { ...ui, draft: raw, pending: null, notice: checked.error };
  return { ...ui, draft: checked.name, pending: checked.name, notice: NAME_SAVING };
}

export function isNameSuccessNotice(message: string): boolean {
  return message === NAME_SAVED || message === NAME_SAVED_LEGACY;
}

/**
 * 호스트가 알림을 공개 보드보다 먼저 쓰면, 초안을 지우면 입력칸이 자리 번호로 돌아간다.
 * 성공 알림이 와도 공개 이름이 따라올 때까지 초안을 유지한다.
 */
export function onNameNotice(ui: NameUi, message: string, publicName: string): NameUi {
  const notice = isNameSuccessNotice(message) ? NAME_SAVED : message;
  if (isNameSuccessNotice(message) && ui.pending != null && publicName === ui.pending) {
    return { draft: null, pending: null, notice };
  }
  return { ...ui, notice };
}

export function onNamePublic(ui: NameUi, publicName: string): NameUi {
  if (ui.pending != null && publicName === ui.pending) {
    const notice = ui.notice === NAME_SAVING || isNameSuccessNotice(ui.notice) ? NAME_SAVED : ui.notice;
    return { draft: null, pending: null, notice };
  }
  return ui;
}
