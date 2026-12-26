import { stageOf, stagesOf, starsOf, type Stage } from './game/journey';
import { GOLD, type BotLevel, type Color, type GameState, type Gem, type StageId } from './game/types';
import type { WorldId } from './game/worlds/types';

/** 여정 진행 (이 기기에만 저장). 편이 달라도 고장 이름표가 겹치지 않아 한곳에 적는다: 본편 기록은 그대로 남는다 */
const KEY = 'dhs-journey';

export interface StageMark {
  win: boolean;
  task: boolean;
  fast: boolean;
}
export interface JourneySave {
  /** 도마다 지금까지 딴 별 (한 번 딴 별은 남는다) */
  marks: Partial<Record<StageId, StageMark>>;
  tries: Partial<Record<StageId, number>>;
  /** 마지막으로 적은 판 (같은 판을 두 번 세지 않게) */
  last?: number;
  /** 고른 편과 마지막으로 본 새 소식: 비춤 놀이터는 여정 칸만 기억하므로 여기에도 함께 적는다 */
  edition?: WorldId;
  news?: string;
}

const empty = (): JourneySave => ({ marks: {}, tries: {} });

export function readJourney(): JourneySave {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...empty(), ...(JSON.parse(raw) as Partial<JourneySave>) } : empty();
  } catch {
    return empty();
  }
}

/** 고른 편이나 본 소식을 여정에 덧적는다 (별과 도장은 건드리지 않는다) */
export function noteJourney(note: Pick<JourneySave, 'edition' | 'news'>) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...readJourney(), ...note }));
  } catch {
    /* 저장이 안 되면 이번에만 기억한다 */
  }
}

export const starCount = (m?: StageMark) => (m ? Number(m.win) + Number(m.task) + Number(m.fast) : 0);
export const cleared = (j: JourneySave, id: StageId) => !!j.marks[id]?.win;
export const totalStars = (j: JourneySave, world: WorldId = 'joseon') => stagesOf(world).reduce((n, s) => n + starCount(j.marks[s.id]), 0);
export const journeyDone = (j: JourneySave, world: WorldId = 'joseon') => stagesOf(world).every((s) => cleared(j, s.id));

/** 이 고장이 든 편의 고장들과 그 안에서의 차례 */
function road(id: StageId): { list: Stage[]; i: number } {
  const list = stagesOf(stageOf(id).world);
  return { list, i: list.findIndex((s) => s.id === id) };
}

/** 다음 편의 문: 앞 편을 끝까지 본 사람에게 열린다 (개성에서 하대인의 이름을, 열하에서 검은 돛을 듣는다) */
export const worldOpen = (j: JourneySave, world: WorldId): boolean => world === 'joseon' || cleared(j, world === 'japan' ? 'yeolha' : 'gyeonggi');

/** 앞 고장을 이겨야 다음 고장이 열린다 */
export function unlocked(j: JourneySave, id: StageId): boolean {
  const { list, i } = road(id);
  return i <= 0 ? worldOpen(j, stageOf(id).world) : cleared(j, list[i - 1].id);
}

/** 노잣돈: 앞서 이긴 도의 특산물을 1개씩 (지금 가는 도 것은 빼고, 여정 순서 앞쪽 것만) */
export function travelGift(j: JourneySave, id: StageId): Color[] {
  const { list, i } = road(id);
  return list.slice(0, i).filter((s) => cleared(j, s.id)).map((s) => s.color);
}

/** 다시 온 손님 대접: 아직 못 이긴 도에 다시 가면 진 횟수만큼 엽전 (2개까지) */
export function retryCoins(j: JourneySave, id: StageId): number {
  return cleared(j, id) ? 0 : Math.min(2, j.tries[id] ?? 0);
}

/** 세 번 넘게 진 도에서는 맞수가 한 단계 봐준다 (이기고 나면 다시 제 실력) */
export function easedLevel(j: JourneySave, id: StageId, level: BotLevel): BotLevel {
  return !cleared(j, id) && (j.tries[id] ?? 0) >= 3 ? (Math.max(1, level - 1) as BotLevel) : level;
}

/** 세 번, 다섯 번 넘게 진 고장에서는 채워야 할 수도 조금씩 줄어든다 (정식 길은 맞수가 봐주는 것으로만) */
export function easedNeed(j: JourneySave, id: StageId): number {
  const { id: way, need } = stageOf(id).path.rule;
  const n = j.tries[id] ?? 0;
  if (cleared(j, id) || way === 'crown' || n < 3) return need;
  return need - (n >= 5 ? 2 : 1) * Math.max(1, Math.round(need * 0.08));
}

/** 시작할 때 쥐고 가는 것 전부 */
export function startGift(j: JourneySave, id: StageId): Gem[] {
  return [...travelGift(j, id), ...Array<Gem>(retryCoins(j, id)).fill(GOLD)];
}

export function nextStage(id: StageId): Stage | null {
  const { list, i } = road(id);
  return list[i + 1] ?? null;
}

export interface StageResult {
  now: StageMark;
  /** 이번에 처음 딴 별 */
  fresh: StageMark;
  firstClear: boolean;
  /** 이번 판으로 다섯 도를 모두 돌았나 */
  finished: boolean;
}

/** 끝난 판을 적는다 (같은 판을 다시 불러도 결과는 같다) */
export function recordStage(state: GameState): StageResult | null {
  if (!state.stage || state.phase !== 'over') return null;
  const j = readJourney();
  const s = starsOf(state);
  const now = { win: s.win, task: s.task, fast: s.fast };
  const old = j.marks[state.stage] ?? { win: false, task: false, fast: false };
  const fresh = { win: now.win && !old.win, task: now.task && !old.task, fast: now.fast && !old.fast };
  const world = stageOf(state.stage).world;
  const wasDone = journeyDone(j, world);
  if (j.last !== state.seed) {
    j.last = state.seed;
    j.tries[state.stage] = (j.tries[state.stage] ?? 0) + 1;
    if (now.win) j.marks[state.stage] = { win: true, task: old.task || now.task, fast: old.fast || now.fast };
    try {
      localStorage.setItem(KEY, JSON.stringify(j));
    } catch {
      /* 사생활 보호 모드 */
    }
  }
  return { now, fresh, firstClear: fresh.win, finished: !wasDone && journeyDone(j, world) };
}
