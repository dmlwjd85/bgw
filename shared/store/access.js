import { freeTier as defaultTier } from './catalog.js';

function itemIsFree(rule, item) {
  if (!rule) return false;
  if (rule.rule === 'ids') return rule.ids.includes(item.id);
  if (rule.rule === 'first') return Number.isInteger(item.index) && item.index < rule.count;
  if (rule.rule === 'firstPerGroup') return item.indexInGroup === 0;
  return false;
}

/**
 * 게임이 "이걸 해도 되나?"를 묻는 한 곳.
 * 답은 { ok, why, left } 이다.
 *   why: 'open'(제한 없음) · 'owned'(구매함) · 'free'(무료 범위) · 'trial'(오늘 무료 횟수 남음)
 *        · 'guest'(방에 들어온 사람) · 'limit'(무료 범위를 넘음, 구매 필요)
 *   left: 오늘 남은 무료 횟수(trial, limit 일 때만)
 */
export function createAccess({ entitlements, trial, tier = defaultTier }) {
  const open = { ok: true, why: 'open' };
  const full = (gameId) => {
    if (!entitlements.enforced) return open;
    if (entitlements.ownsGame(gameId)) return { ok: true, why: 'owned' };
    if (!tier[gameId] || tier[gameId].open) return open;
    return null;
  };

  return {
    /** 행동(방 만들기 host, 한 판 play, 연습 practice …)을 해도 되는지. 횟수는 줄이지 않는다. */
    can(gameId, action) {
      const all = full(gameId);
      if (all) return all;
      const rules = tier[gameId];
      if (rules.always?.includes(action)) return { ok: true, why: 'free' };
      const limit = rules.daily?.[action];
      if (limit === undefined) return { ok: false, why: 'limit', left: 0 };
      const left = Math.max(0, limit - trial.used(gameId, action));
      return left > 0 ? { ok: true, why: 'trial', left } : { ok: false, why: 'limit', left: 0 };
    },
    /** 행동을 실제로 시작할 때 부른다. 무료 횟수를 쓰는 경우에만 하나 줄인다. */
    begin(gameId, action) {
      const answer = this.can(gameId, action);
      if (answer.ok && answer.why === 'trial') {
        trial.spend(gameId, action);
        return { ...answer, left: answer.left - 1 };
      }
      return answer;
    },
    /** 콘텐츠(그림, 물고기, AI 단계 …)가 열려 있는지. item: { id, index, indexInGroup } */
    canUseItem(gameId, kind, item) {
      const all = full(gameId);
      if (all) return all;
      return itemIsFree(tier[gameId].items?.[kind], item)
        ? { ok: true, why: 'free' }
        : { ok: false, why: 'limit' };
    },
    /** QR 이나 방 번호로 들어오는 사람은 언제나 무료다. */
    canJoin() {
      return { ok: true, why: 'guest' };
    },
    /**
     * 방장이 방 정보에 함께 적을 값. 방장이 구매했으면(또는 제한이 없으면) true.
     * 손님 쪽은 방에 적힌 이 값으로 roomUnlocked() 를 부른다.
     */
    hostPass(gameId) {
      return !entitlements.enforced || entitlements.ownsGame(gameId);
    },
    /** 이 방에서 전체 기능을 쓰는가: 방장이 구매한 방이면 손님도 모두 쓴다. 내가 구매했어도 쓴다. */
    roomUnlocked(gameId, roomHostPass) {
      return roomHostPass === true || !entitlements.enforced || entitlements.ownsGame(gameId);
    },
    /** 허브 목록의 단추 글자. 제한이 없으면 null(지금처럼 '열기'). */
    hubLabel(gameId) {
      if (!entitlements.enforced || entitlements.ownsGame(gameId)) return null;
      return !tier[gameId] || tier[gameId].open ? '바로 하기' : '무료 체험';
    },
  };
}
