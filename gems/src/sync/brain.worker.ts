import { botAction } from '../game/bots';
import type { Action, GameState } from '../game/types';
import { setWorld } from '../game/world';

/** 컴퓨터의 수읽기를 화면과 다른 줄에서 돌리는 일꾼 (brain.ts가 부른다) */
export interface Ask {
  id: number;
  state: GameState;
}
export interface Answer {
  id: number;
  action: Action | null;
}

self.onmessage = (e: MessageEvent<Ask>) => {
  const { id, state } = e.data;
  let action: Action | null = null;
  try {
    setWorld(state.world);
    action = botAction(state);
  } catch {
    /* 못 정하면 화면 쪽에서 다시 생각한다 */
  }
  self.postMessage({ id, action } satisfies Answer);
};
