import type { Action, BotLevel, GameState } from '../game/types';
import type { Answer, Ask } from './brain.worker';

/**
 * 컴퓨터의 생각. '어려움'부터는 몇 바퀴 앞을 굴려 보느라 휴대폰에서 한 수에 0.3~1.5초가 걸린다.
 * 화면과 같은 줄에서 돌리면 그동안 화면이 통째로 멈추므로 일꾼(Web Worker)에게 맡긴다.
 * 일꾼을 못 쓰는 곳이면 null을 돌려주고, 부른 쪽이 하던 대로 그 자리에서 생각한다.
 */
export const HEAVY_LEVEL: BotLevel = 3;
/** 이만큼 지나도 답이 없으면 기다리지 않는다 */
const GIVE_UP_MS = 9000;

let worker: Worker | null | undefined;
let seq = 0;
const waiting = new Map<number, (action: Action | null) => void>();

function settle(id: number, action: Action | null) {
  const done = waiting.get(id);
  waiting.delete(id);
  done?.(action);
}

/** 일꾼을 버린다: 기다리던 물음은 모두 '답 없음'으로 */
function lose() {
  worker?.terminate();
  worker = null;
  for (const id of [...waiting.keys()]) settle(id, null);
}

function hire(): Worker | null {
  if (worker !== undefined) return worker;
  try {
    worker = typeof Worker === 'undefined' ? null : new Worker(new URL('./brain.worker.ts', import.meta.url), { type: 'module' });
  } catch {
    worker = null;
  }
  if (worker) {
    worker.onmessage = (e: MessageEvent<Answer>) => settle(e.data.id, e.data.action);
    worker.onerror = lose; // 새 판이 배포돼 파일이 사라졌거나, 일꾼이 막힌 기기
    worker.onmessageerror = lose;
  }
  return worker;
}

/** 지금 차례인 컴퓨터의 수를 일꾼에게 묻는다. 일꾼을 못 쓰면 null */
export function ask(state: GameState): Promise<Action | null> | null {
  const w = hire();
  if (!w) return null;
  const id = ++seq;
  return new Promise((resolve) => {
    waiting.set(id, resolve);
    setTimeout(() => settle(id, null), GIVE_UP_MS);
    try {
      w.postMessage({ id, state } satisfies Ask);
    } catch {
      settle(id, null);
    }
  });
}
