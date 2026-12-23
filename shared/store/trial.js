import { deviceStorage } from './billing.js';

const KEY = 'bgw.store.trial.v1';

/** 기기 시간 기준 오늘 날짜(YYYY-MM-DD). 하루 무료 횟수는 자정에 다시 찬다. */
export function dayKey(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** 무료 체험 횟수: 게임과 행동별로 오늘 몇 번 썼는지 기기에 적는다. */
export function createTrial({ storage = deviceStorage(), now = () => new Date() } = {}) {
  const blank = () => ({ day: dayKey(now()), used: {} });
  const load = () => {
    try {
      const saved = JSON.parse(storage?.getItem(KEY) || 'null');
      if (saved && saved.day === dayKey(now()) && saved.used && typeof saved.used === 'object') return saved;
    } catch {
      /* 깨진 값은 버린다 */
    }
    return null;
  };
  // 저장 공간을 못 쓰는 기기에서는 이번 실행 동안만 센다
  let memory = null;
  const state = () => load() || (memory && memory.day === dayKey(now()) ? memory : blank());
  return {
    used(gameId, action) {
      return state().used[`${gameId}.${action}`] || 0;
    },
    spend(gameId, action) {
      const next = state();
      const key = `${gameId}.${action}`;
      next.used[key] = (next.used[key] || 0) + 1;
      memory = next;
      try {
        storage?.setItem(KEY, JSON.stringify(next));
      } catch {
        /* 못 적으면 memory 로만 센다 */
      }
      return next.used[key];
    },
  };
}
