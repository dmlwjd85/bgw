import { CHINA } from './worlds/china';
import { JAPAN } from './worlds/japan';
import { JOSEON } from './worlds/joseon';
import type { World, WorldId } from './worlds/types';

export type { RumorKind, SpecialKind, World, WorldId } from './worlds/types';
export { euro, eulReul, eunNeun, iGa, josa } from './worlds/josa';

/** 판의 세계: 본편과 확장편. 규칙은 같고 옷만 갈아입는다 */
export const WORLDS: Record<WorldId, World> = { joseon: JOSEON, china: CHINA, japan: JAPAN };

let now: World = JOSEON;

/** 지금 화면에 그리는 판의 세계 */
export const W = (): World => now;

/** 판을 그리거나 두기 전에 부른다. 바뀌었으면 true */
export function setWorld(id: WorldId | undefined): boolean {
  const next = WORLDS[id ?? 'joseon'] ?? JOSEON;
  const changed = next !== now;
  now = next;
  return changed;
}

/** 줄대는 상대의 이름 */
export const courtTitle = (id: string): string => now.courts[id]?.title ?? id;
