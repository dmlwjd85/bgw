import { checkTicket, clearTicket, listTickets, resumeView } from '../../shared/resume-kit.js';
import { hiddenGames } from './games.js';

/** @param {Storage} storage @returns {Array<{key, kind, ticket, href, savedAt}>} */
export function hubResumeItems(storage, now = Date.now()) {
  if (!storage) return [];
  try {
    const tickets = listTickets(storage, now).filter((t) => {
      // 고스톱은 card 저장소(카드게임 사이트)로 옮겼다. 같은 주소라 이어하기 표를 함께 쓰므로 지우지 않고 여기서만 숨긴다
      return t.game !== 'gostop' && !hiddenGames.has(t.game);
    });
    const items = tickets.map((t) => ({
      key: 'ticket:' + t.game,
      kind: 'ticket',
      ticket: t,
      href: t.url,
      savedAt: t.savedAt,
    }));

    return items.sort((a, b) => b.savedAt - a.savedAt).slice(0, 3);
  } catch (e) {
    return [];
  }
}

/** @param {{key, kind, ticket, href, savedAt}} item @returns {Promise<{show, tone, title, detail, button, hint}>} */
export async function judgeItem(item, fetchImpl, storage) {
  if (item.kind === 'ticket') {
    const status = await checkTicket(item.ticket, fetchImpl);
    if (status === 'gone' && storage) {
      try {
        clearTicket(storage, item.ticket.game);
      } catch {}
    }
    return { ...resumeView(item.ticket, status), key: item.key, href: item.href };
  }

  return { key: item.key, href: item.href, show: false };
}
