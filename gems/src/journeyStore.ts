import { STAGES, starsOf, type Stage } from './game/journey';
import { GOLD, type BotLevel, type Color, type GameState, type Gem, type StageId } from './game/types';

/** 팔도 여정 진행 (이 기기에만 저장) */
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

export const starCount = (m?: StageMark) => (m ? Number(m.win) + Number(m.task) + Number(m.fast) : 0);
export const cleared = (j: JourneySave, id: StageId) => !!j.marks[id]?.win;
export const totalStars = (j: JourneySave) => STAGES.reduce((n, s) => n + starCount(j.marks[s.id]), 0);
export const journeyDone = (j: JourneySave) => STAGES.every((s) => cleared(j, s.id));

/** 앞 도를 이겨야 다음 도가 열린다 */
export function unlocked(j: JourneySave, id: StageId): boolean {
  const i = STAGES.findIndex((s) => s.id === id);
  return i <= 0 || cleared(j, STAGES[i - 1].id);
}

/** 노잣돈: 앞서 이긴 도의 특산물을 1개씩 (지금 가는 도 것은 빼고, 여정 순서 앞쪽 것만) */
export function travelGift(j: JourneySave, id: StageId): Color[] {
  const i = STAGES.findIndex((s) => s.id === id);
  return STAGES.slice(0, i).filter((s) => cleared(j, s.id)).map((s) => s.color);
}

/** 다시 온 손님 대접: 아직 못 이긴 도에 다시 가면 진 횟수만큼 엽전 (2개까지) */
export function retryCoins(j: JourneySave, id: StageId): number {
  return cleared(j, id) ? 0 : Math.min(2, j.tries[id] ?? 0);
}

/** 세 번 넘게 진 도에서는 맞수가 한 단계 봐준다 (이기고 나면 다시 제 실력) */
export function easedLevel(j: JourneySave, id: StageId, level: BotLevel): BotLevel {
  return !cleared(j, id) && (j.tries[id] ?? 0) >= 3 ? (Math.max(1, level - 1) as BotLevel) : level;
}

/** 시작할 때 쥐고 가는 것 전부 */
export function startGift(j: JourneySave, id: StageId): Gem[] {
  return [...travelGift(j, id), ...Array<Gem>(retryCoins(j, id)).fill(GOLD)];
}

export function nextStage(id: StageId): Stage | null {
  const i = STAGES.findIndex((s) => s.id === id);
  return STAGES[i + 1] ?? null;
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
  const wasDone = journeyDone(j);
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
  return { now, fresh, firstClear: fresh.win, finished: !wasDone && journeyDone(j) };
}
