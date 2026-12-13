import { checkTicket, clearTicket, makeTicket, readTicket, resumeView, saveTicket, type FetchLike, type ResumeView, type ResumeStatus, type StorageLike, type Ticket } from '../../../shared/resume-kit.js';
import { pageHref } from '../../../shared/app-shell.js';
import './resume-card.css';

export const MAFIA_GAME = 'mafia' as const;
export const MAFIA_LABEL = '마피아 하우스' as const;

export interface SeatMemo { code: string; seat: number; name: string }

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function mafiaPhaseUrl(databaseURL: string | null, code: string): string | null {
  if (!databaseURL || !code.match(/^\d{4}$/)) return null;
  try {
    const u = new URL(databaseURL);
    let p = u.pathname.replace(/\/$/, '');
    return `${u.origin}${p}/mafiaRooms/${code}/public/phase.json${u.search}`;
  } catch {
    return null;
  }
}

/** 내 자리로 돌아가는 주소. 스토어 앱 안에서는 폴더 주소가 열리지 않아 index.html 을 붙인다. */
export function playUrl(pathname: string, code: string, app?: boolean): string {
  const base = pathname.replace(/[^\/]*$/, '');
  return pageHref(`${base}?room=${code}#play`, app);
}

export function mafiaTicket(memo: SeatMemo, databaseURL: string | null, pathname: string, now = Date.now()): Ticket | null {
  return makeTicket({
    game: MAFIA_GAME,
    label: MAFIA_LABEL,
    room: memo.code,
    seat: memo.seat,
    name: memo.name,
    url: playUrl(pathname, memo.code),
    phaseUrl: mafiaPhaseUrl(databaseURL, memo.code) ?? null,
    endedPhases: ['ended'],
    now,
  });
}

export function rememberMafiaTicket(memo: SeatMemo, databaseURL: string | null, pathname: string, storage: StorageLike | null, now = Date.now()): boolean {
  const ticket = mafiaTicket(memo, databaseURL, pathname, now);
  if (!ticket) return false;
  saveTicket(storage, ticket);
  return true;
}

export function forgetMafiaTicket(storage: StorageLike | null): void {
  clearTicket(storage, MAFIA_GAME);
}

export interface ResumeDeps {
  storage: StorageLike | null;
  fetchImpl: FetchLike | null;
  databaseURL: string | null;
  memo: SeatMemo | null;
  pathname: string;
  forget: () => void;
  now?: number;
}

export function resumeCardHtml(view: ResumeView, code: string, checking: boolean): string {
  const esc = escapeHtml;
  if (checking) return `<section class="resume-card is-checking" data-resume-card aria-live="polite"><p class="rc-title">하던 게임을 찾는 중…</p></section>`;

  if (view.tone === 'gone') {
    return `<section class="resume-card tone-gone" data-resume-card role="status"><p class="rc-title">${esc(view.title)}</p><p class="rc-detail">${esc(view.detail)}</p><p class="rc-hint">${esc(view.hint)}</p><button type="button" class="rc-close" data-act="resume-dismiss">알겠어요</button></section>`;
  }

  if (!view.show) return '';

  const toneClass = `tone-${view.tone}`;
  return `<section class="resume-card ${toneClass}" data-resume-card aria-live="polite"><p class="rc-title">${esc(view.title)}</p><button type="button" class="primary rc-go" data-act="resume-go" data-code="${code}">${esc(view.button)}</button><p class="rc-detail">${esc(view.detail)}</p><p class="rc-hint">${esc(view.hint)}</p></section>`;
}

export async function mountResumeCard(slot: { innerHTML: string; isConnected?: boolean } | null, deps: ResumeDeps): Promise<ResumeStatus | 'none'> {
  if (!slot) return 'none';

  if (!deps.memo) {
    forgetMafiaTicket(deps.storage);
    slot.innerHTML = '';
    return 'none';
  }

  const now = deps.now ?? Date.now();
  let ticket: Ticket | null;
  const saved = readTicket(deps.storage, MAFIA_GAME, now);
  
  if (saved && saved.room === deps.memo.code) {
    ticket = saved;
  } else {
    ticket = mafiaTicket(deps.memo, deps.databaseURL, deps.pathname, now);
  }

  if (!ticket) {
    slot.innerHTML = '';
    return 'none';
  }

  let status: ResumeStatus | 'unknown' = 'live';
  
  if (ticket.phaseUrl) {
    slot.innerHTML = resumeCardHtml(resumeView(ticket, 'live'), ticket.room, true);
    status = await checkTicket(ticket, deps.fetchImpl);
  }

  if (status === 'gone') {
    deps.forget();
  }

  if (slot.isConnected === false) return status;

  slot.innerHTML = resumeCardHtml(resumeView(ticket, status), ticket.room, false);
  return status;
}
