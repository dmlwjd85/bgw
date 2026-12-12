import { checkTicket, clearTicket, listTickets, resumeView } from '../../shared/resume-kit.js';
import { readResumeRecord, RESUME_MAX_AGE_MS } from './resumeGame.js';

export const CLASSIC_LABEL = '우노 · 침묵의 1to100';

/** @param {Storage} storage @returns {Array<{key, kind, ticket, href, savedAt}>} */
export function hubResumeItems(storage, now = Date.now()) {
  if (!storage) return [];
  try {
    const tickets = listTickets(storage, now).filter((t) => {
      if (t.game !== 'gostop' || now - t.savedAt < 20 * 60 * 1000) return true;
      clearTicket(storage, 'gostop');
      return false;
    });
    const items = tickets.map((t) => ({
      key: 'ticket:' + t.game,
      kind: 'ticket',
      ticket: t,
      href: t.url,
      savedAt: t.savedAt,
    }));

    const classic = readResumeRecord(storage);
    if (classic && now - classic.savedAt < RESUME_MAX_AGE_MS && classic.savedAt - now <= 60000) {
      items.push({
        key: 'classic',
        kind: 'classic',
        ticket: null,
        href: '#classic',
        savedAt: classic.savedAt,
        classic: { roomCode: classic.roomCode, name: classic.name },
      });
    }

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
      try { clearTicket(storage, item.ticket.game); } catch {}
    }
    return { ...resumeView(item.ticket, status), key: item.key, href: item.href };
  }

  if (item.kind === 'classic') {
    const c = item.classic;
    return {
      key: item.key,
      href: item.href,
      show: true,
      tone: 'check',
      title: '하던 게임이 있어요',
      detail: CLASSIC_LABEL + ' · 방 ' + c.roomCode + ' · ' + c.name,
      button: '▶ 이어하기',
      hint: '누르면 방이 아직 있는지 확인해요.',
    };
  }

  return { key: item.key, href: item.href, show: false };
}
