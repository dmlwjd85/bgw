import type {
  ActionResult,
  GameState,
  PlayerAction,
  PrivateResult,
  PrivateState,
  PublicEvent,
  PublicState,
  SecretLogEntry,
  SeenRecord,
} from './types';

export const SEAT_COUNT = 6;
export const ICON_COUNT = 18;
export const NAME_MAX = 8;
export const TURN_MS = 45_000;
export const EXTEND_MS = 30_000;

export const COSTS = {
  public_investigate: 1,
  private_investigate: 2,
  rotate_1: 3,
  rotate_2: 4,
  tamperMin: 1,
  tamperMax: 3,
  tamperGoal: 6,
  startingCredits: 16,
  turnSeconds: 45,
} as const;

type Reveal = ['bullet' | 'empty', 'bullet' | 'empty'];

export function randomRoomCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function adjacentPairs(): [number, number][] {
  return [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
    [5, 0],
  ];
}

export function normalizePair(a: number, b: number): [number, number] | null {
  if (!Number.isInteger(a) || !Number.isInteger(b)) return null;
  if (a < 0 || a > 5 || b < 0 || b > 5 || a === b) return null;
  if ((a + 1) % 6 === b) return [a, b];
  if ((b + 1) % 6 === a) return [b, a];
  return null;
}

export function emptyPrivate(seat: number): PrivateState {
  return {
    seat,
    credits: COSTS.startingCredits,
    seen: [],
    lastResult: null,
    canAct: false,
    pendingSwap: false,
    broke: false,
    memo: '',
  };
}

export function createRoom(code: string): GameState {
  return {
    turnsThisRound: 0,
    seatTokens: Array(SEAT_COUNT).fill(null),
    eventSeq: 0,
    public: {
      phase: 'lobby',
      roomCode: code,
      seats: Array.from({ length: SEAT_COUNT }, (_, i) => ({
        name: `${i + 1}모둠`,
        joined: false,
        broke: false,
        icon: i + 1,
      })),
      muzzle: 0,
      firstPlayer: 0,
      round: 1,
      currentTurn: 0,
      turnIndex: 0,
      turnEndsAt: null,
      turnDurationMs: TURN_MS,
      pausedRemainingMs: null,
      publicChambers: Array(SEAT_COUNT).fill('unknown'),
      lastEvent: null,
      eventLog: [],
      firing: null,
      pendingSwapSeat: null,
      started: false,
      stars: Array(SEAT_COUNT).fill(0),
      config: {
        seats: 6,
        bullets: 2,
        startingCredits: 16,
        turnSeconds: 45,
        talkRule: 'neighbors',
        questionSetEnabled: false,
      },
    },
    secret: {
      chambers: Array(SEAT_COUNT).fill(false),
      credits: Array(SEAT_COUNT).fill(COSTS.startingCredits),
      tamperPool: 0,
      contributions: [],
      log: [],
    },
    privates: Array.from({ length: SEAT_COUNT }, (_, seat) => emptyPrivate(seat)),
  };
}

export function publicSnapshot(state: GameState): PublicState {
  return structuredClone(state.public);
}

export function privateSnapshot(state: GameState, seat: number): PrivateState {
  return structuredClone(state.privates[seat]);
}

export function defaultSeatName(seat: number): string {
  return `${seat + 1}모둠`;
}

const NAME_CONTROL = /[\u0000-\u001f\u007f\u0080-\u009f\u200b-\u200f\u2028\u2029\ufeff]/;

/** 앞뒤 공백을 정리한다. 제어문자나 8글자를 넘기면 거절하고, 비어 있으면 자리 기본 이름이다. */
export function validateSeatName(raw: string, seat: number): { name: string } | { error: string } {
  if (!Number.isInteger(seat) || seat < 0 || seat > 5) return { error: '자리를 다시 고르세요.' };
  if (NAME_CONTROL.test(raw)) return { error: '이름에 쓸 수 없는 문자가 있습니다.' };
  const trimmed = raw.normalize('NFC').replace(/[ \t\f\v\u3000]+/g, ' ').trim();
  if (!trimmed) return { name: defaultSeatName(seat) };
  if (Array.from(trimmed).length > NAME_MAX) return { error: '이름은 8글자까지입니다.' };
  return { name: trimmed };
}

export function cleanName(name: string): string {
  const checked = validateSeatName(name, 0);
  return 'name' in checked ? checked.name : '';
}

export function placeBullets(rng: () => number): boolean[] {
  const idx = [0, 1, 2, 3, 4, 5];
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = idx[i];
    idx[i] = idx[j];
    idx[j] = tmp;
  }
  const chambers = Array(SEAT_COUNT).fill(false) as boolean[];
  chambers[idx[0]] = true;
  chambers[idx[1]] = true;
  return chambers;
}

export function joinSeat(
  state: GameState,
  seat: number,
  token: string,
  name?: string,
): { state: GameState; seat: number; error?: string } {
  if (!token) return { state, seat, error: '입장 정보가 없습니다.' };
  const existing = state.seatTokens.findIndex((t) => t === token);
  if (existing >= 0) {
    const next = structuredClone(state);
    next.public.seats[existing].joined = true;
    if (name && next.public.phase === 'lobby') applyJoinName(next, existing, name);
    return { state: next, seat: existing };
  }
  if (state.public.phase !== 'lobby') {
    return { state, seat, error: '이미 시작된 방입니다. 처음 들어온 기기에서 새로고침 하세요.' };
  }
  if (!Number.isInteger(seat) || seat < 0 || seat > 5) return { state, seat, error: '자리를 다시 고르세요.' };
  if (state.public.seats[seat].joined) return { state, seat, error: '이미 찬 자리입니다.' };
  const next = structuredClone(state);
  next.public.seats[seat].joined = true;
  if (name) applyJoinName(next, seat, name);
  next.seatTokens[seat] = token;
  return { state: next, seat };
}

export function effectiveIcon(seat: { icon?: number }, index: number): number {
  const icon = seat.icon;
  if (Number.isInteger(icon) && (icon as number) >= 1 && (icon as number) <= ICON_COUNT) return icon as number;
  return index + 1;
}

/** 빠진 아이콘은 자리 기본값으로 채우고, 겹치면 비어 있는 번호로 나눈다. */
export function ensureSeatIcons(state: GameState): GameState {
  const seen = new Set<number>();
  let ok = true;
  for (let i = 0; i < SEAT_COUNT; i++) {
    const icon = state.public.seats[i].icon;
    if (!Number.isInteger(icon) || (icon as number) < 1 || (icon as number) > ICON_COUNT || seen.has(icon as number)) {
      ok = false;
      break;
    }
    seen.add(icon as number);
  }
  if (ok) return state;
  const next = structuredClone(state);
  const used = new Set<number>();
  for (let i = 0; i < SEAT_COUNT; i++) {
    let icon = next.public.seats[i].icon;
    if (!Number.isInteger(icon) || (icon as number) < 1 || (icon as number) > ICON_COUNT || used.has(icon as number)) {
      icon = i + 1;
    }
    if (used.has(icon as number)) {
      for (let n = 1; n <= ICON_COUNT; n++) {
        if (!used.has(n)) {
          icon = n;
          break;
        }
      }
    }
    next.public.seats[i].icon = icon;
    used.add(icon as number);
  }
  return next;
}

export function chooseSeatIcon(state: GameState, seat: number, icon: number): ActionResult {
  const ready = ensureSeatIcons(state);
  if (ready.public.phase !== 'lobby') return { state: ready, error: '대기실에서만 아이콘을 고를 수 있습니다.' };
  if (!Number.isInteger(seat) || seat < 0 || seat > 5) return { state: ready, error: '자리를 다시 고르세요.' };
  if (!Number.isInteger(icon) || icon < 1 || icon > ICON_COUNT) return { state: ready, error: '아이콘을 다시 고르세요.' };
  const owner = ready.public.seats.findIndex((item, index) => index !== seat && item.icon === icon);
  if (owner >= 0) return { state: ready, error: '다른 모둠이 먼저 고른 아이콘입니다.' };
  if (ready.public.seats[seat].icon === icon) return { state: ready };
  const next = structuredClone(ready);
  next.public.seats[seat].icon = icon;
  return { state: next };
}

export function releaseSeat(state: GameState, seat: number): GameState {
  if (state.public.phase !== 'lobby') return state;
  if (seat < 0 || seat > 5) return state;
  const next = structuredClone(ensureSeatIcons(state));
  next.public.seats[seat].joined = false;
  next.seatTokens[seat] = null;
  const used = new Set(next.public.seats.filter((_, index) => index !== seat).map((item) => item.icon));
  let icon = seat + 1;
  if (used.has(icon)) {
    for (let n = 1; n <= ICON_COUNT; n++) {
      if (!used.has(n)) {
        icon = n;
        break;
      }
    }
  }
  next.public.seats[seat].icon = icon;
  next.public.seats[seat].name = freeSeatName(next, seat);
  return next;
}

function applyJoinName(state: GameState, seat: number, name: string) {
  const checked = validateSeatName(name, seat);
  if ('error' in checked) return;
  const taken = state.public.seats.some((item, index) => index !== seat && item.name === checked.name);
  if (!taken) state.public.seats[seat].name = checked.name;
}

function freeSeatName(state: GameState, seat: number): string {
  const used = new Set(state.public.seats.filter((_, index) => index !== seat).map((item) => item.name));
  const preferred = defaultSeatName(seat);
  if (!used.has(preferred)) return preferred;
  for (let n = 1; n <= SEAT_COUNT; n++) {
    const candidate = `${n}모둠`;
    if (!used.has(candidate)) return candidate;
  }
  return `${seat + 1}번`;
}

export function renameSeat(state: GameState, seat: number, name: string): ActionResult {
  if (state.public.phase !== 'lobby') return { state, error: '대기실에서만 이름을 바꿀 수 있습니다.' };
  const checked = validateSeatName(name, seat);
  if ('error' in checked) return { state, error: checked.error };
  const owner = state.public.seats.findIndex((item, index) => index !== seat && item.name === checked.name);
  if (owner >= 0) return { state, error: '다른 모둠이 먼저 쓴 이름입니다.' };
  if (state.public.seats[seat].name === checked.name) return { state };
  const next = structuredClone(state);
  next.public.seats[seat].name = checked.name;
  return { state: next };
}

export function setMemo(state: GameState, seat: number, memo: string): GameState {
  if (seat < 0 || seat > 5) return state;
  const next = structuredClone(state);
  next.privates[seat].memo = memo.slice(0, 500);
  return next;
}

export function startGame(state: GameState, rng: () => number, now: number): ActionResult {
  if (state.public.phase !== 'lobby') return { state, error: '대기실에서만 시작할 수 있습니다.' };
  if (!state.public.seats.every((s) => s.joined)) return { state, error: '6자리가 모두 차야 시작할 수 있습니다.' };
  const next = structuredClone(state);
  next.secret.chambers = placeBullets(rng);
  next.secret.credits = Array(SEAT_COUNT).fill(COSTS.startingCredits);
  next.secret.tamperPool = 0;
  next.secret.contributions = [];
  next.secret.log = [];
  next.public.publicChambers = Array(SEAT_COUNT).fill('unknown');
  next.public.muzzle = Math.floor(rng() * SEAT_COUNT) % SEAT_COUNT;
  next.public.firstPlayer = 0;
  next.public.round = 1;
  next.public.eventLog = [];
  next.public.lastEvent = null;
  next.public.firing = null;
  next.public.pendingSwapSeat = null;
  next.public.started = true;
  next.turnsThisRound = 0;
  next.eventSeq = 0;
  next.public.seats.forEach((s) => {
    s.broke = false;
  });
  next.privates = next.privates.map((p, seat) => ({
    ...emptyPrivate(seat),
    memo: p.memo,
  }));
  openTurn(next, 0, now);
  return { state: next };
}

export function returnToLobby(state: GameState): GameState {
  const next = createRoom(state.public.roomCode);
  next.public.stars = [...state.public.stars];
  next.seatTokens = [...state.seatTokens];
  for (let i = 0; i < SEAT_COUNT; i++) {
    next.public.seats[i].name = state.public.seats[i].name;
    next.public.seats[i].joined = state.public.seats[i].joined;
    next.public.seats[i].icon = state.public.seats[i].icon ?? i + 1;
    next.privates[i].memo = state.privates[i].memo;
  }
  return ensureSeatIcons(next);
}

export function applyPlayerAction(state: GameState, action: PlayerAction, now: number): ActionResult {
  if (state.public.phase === 'paused') return { state, error: '일시정지 중입니다.' };
  if (state.public.phase !== 'playing') return { state, error: '지금은 행동할 수 없습니다.' };
  if (action.seat < 0 || action.seat > 5) return { state, error: '자리를 확인하세요.' };
  if (action.turnIndex !== state.public.turnIndex) return { state, error: '이번 차례가 지났습니다.' };
  if (action.seat !== state.public.currentTurn) return { state, error: '아직 우리 모둠 차례가 아닙니다.' };

  const next = structuredClone(state);
  if (next.public.pendingSwapSeat != null) {
    if (action.type !== 'tamper_swap' || action.seat !== next.public.pendingSwapSeat) {
      return { state, error: '약실 두 칸을 먼저 고르세요.' };
    }
    const pair = normalizePair(action.chambers[0], action.chambers[1]);
    if (!pair) return { state, error: '붙어 있는 두 칸만 고를 수 있습니다.' };
    resolveSwap(next, action.seat, pair, null);
    finishAction(next, now);
    return { state: next };
  }
  if (action.type === 'tamper_swap') return { state, error: '지금은 약실을 바꿀 수 없습니다.' };

  if (action.type === 'public_investigate' || action.type === 'private_investigate') {
    const pair = normalizePair(action.chambers[0], action.chambers[1]);
    if (!pair) return { state, error: '붙어 있는 두 칸만 고를 수 있습니다.' };
    const cost = action.type === 'public_investigate' ? COSTS.public_investigate : COSTS.private_investigate;
    const err = spend(next, action.seat, cost);
    if (err) return { state, error: err };
    const revealed = revealOf(next, pair);
    const label = revealText(pair, revealed);
    if (action.type === 'public_investigate') {
      next.public.publicChambers[pair[0]] = revealed[0];
      next.public.publicChambers[pair[1]] = revealed[1];
      pushPublic(next, {
        seat: action.seat,
        kind: 'public_investigate',
        chambers: pair,
        revealed,
        text: `${seatName(next, action.seat)} 공개 조사 · ${label}`,
      });
      addSeen(next, action.seat, {
        turnIndex: next.public.turnIndex,
        kind: 'public_investigate',
        chambers: pair,
        revealed,
      });
      setResult(next, action.seat, {
        turnIndex: next.public.turnIndex,
        kind: 'public_investigate',
        chambers: pair,
        revealed,
        message: `공개 조사 결과가 교실 화면에 나왔습니다. ${label}.`,
      });
      logSecret(next, {
        turnIndex: next.public.turnIndex,
        seat: action.seat,
        type: 'public_investigate',
        chambers: pair,
        revealed,
        creditsAfter: next.secret.credits[action.seat],
        tamperPoolAfter: next.secret.tamperPool,
        note: `공개 조사 ${label}. 크레딧 ${next.secret.credits[action.seat]}개.`,
      });
    } else {
      pushPublic(next, {
        seat: action.seat,
        kind: 'private_action',
        text: `${seatName(next, action.seat)} 비공개 행동 완료`,
      });
      addSeen(next, action.seat, {
        turnIndex: next.public.turnIndex,
        kind: 'private_investigate',
        chambers: pair,
        revealed,
      });
      setResult(next, action.seat, {
        turnIndex: next.public.turnIndex,
        kind: 'private_investigate',
        chambers: pair,
        revealed,
        message: `비공개 조사. ${label}. 우리 모둠만 아는 결과입니다.`,
      });
      logSecret(next, {
        turnIndex: next.public.turnIndex,
        seat: action.seat,
        type: 'private_investigate',
        chambers: pair,
        revealed,
        creditsAfter: next.secret.credits[action.seat],
        tamperPoolAfter: next.secret.tamperPool,
        note: `비공개 조사 ${label}. 크레딧 ${next.secret.credits[action.seat]}개.`,
      });
    }
    finishAction(next, now);
    return { state: next };
  }

  if (action.type === 'rotate_1' || action.type === 'rotate_2') {
    const steps: 1 | 2 = action.type === 'rotate_1' ? 1 : 2;
    const cost = steps === 1 ? COSTS.rotate_1 : COSTS.rotate_2;
    const err = spend(next, action.seat, cost);
    if (err) return { state, error: err };
    next.public.muzzle = (next.public.muzzle + steps) % SEAT_COUNT;
    pushPublic(next, {
      seat: action.seat,
      kind: 'rotate',
      steps,
      muzzle: next.public.muzzle,
      text: `${seatName(next, action.seat)} 총구 ${steps}칸 회전 · ${next.public.muzzle + 1}번을 가리킴`,
    });
    setResult(next, action.seat, {
      turnIndex: next.public.turnIndex,
      kind: 'rotate',
      message: `총구가 시계 방향으로 ${steps}칸 돌아 ${next.public.muzzle + 1}번을 가리킵니다.`,
    });
    logSecret(next, {
      turnIndex: next.public.turnIndex,
      seat: action.seat,
      type: action.type,
      creditsAfter: next.secret.credits[action.seat],
      tamperPoolAfter: next.secret.tamperPool,
      note: `${steps}칸 회전. 총구 ${next.public.muzzle + 1}번. 크레딧 ${next.secret.credits[action.seat]}개.`,
    });
    finishAction(next, now);
    return { state: next };
  }

  if (action.type === 'tamper') {
    const amount = action.amount;
    if (!Number.isInteger(amount) || amount < COSTS.tamperMin || amount > COSTS.tamperMax) {
      return { state, error: '조작은 1개에서 3개만 낼 수 있습니다.' };
    }
    const err = spend(next, action.seat, amount);
    if (err) return { state, error: err };
    next.secret.tamperPool += amount;
    const excess = Math.max(0, next.secret.tamperPool - COSTS.tamperGoal);
    const completed = next.secret.tamperPool >= COSTS.tamperGoal;
    if (completed) next.secret.tamperPool = 0;
    next.secret.contributions.push({
      turnIndex: next.public.turnIndex,
      seat: action.seat,
      amount,
      completed,
      excess,
    });
    pushPublic(next, {
      seat: action.seat,
      kind: 'private_action',
      text: `${seatName(next, action.seat)} 비공개 행동 완료`,
    });
    if (completed) {
      next.public.pendingSwapSeat = action.seat;
      next.public.turnEndsAt = now + TURN_MS;
      next.public.pausedRemainingMs = null;
      syncPrivateMeta(next, false);
      setResult(next, action.seat, {
        turnIndex: next.public.turnIndex,
        kind: 'tamper_contribute',
        amount,
        message:
          excess > 0
            ? `조작 크레딧 ${amount}개를 내 6이 모였습니다. 넘친 ${excess}개는 사라집니다. 바꿀 칸 두 개를 고르세요.`
            : `조작 크레딧 ${amount}개를 내 6이 모였습니다. 바꿀 칸 두 개를 고르세요.`,
      });
      logSecret(next, {
        turnIndex: next.public.turnIndex,
        seat: action.seat,
        type: 'tamper',
        amount,
        creditsAfter: next.secret.credits[action.seat],
        tamperPoolAfter: 0,
        note: `조작 ${amount}개로 6을 채움. 넘친 ${excess}개는 사라짐. 교환 대기. 크레딧 ${next.secret.credits[action.seat]}개.`,
      });
      return { state: next };
    }
    setResult(next, action.seat, {
      turnIndex: next.public.turnIndex,
      kind: 'tamper_contribute',
      amount,
      message: `조작 크레딧 ${amount}개를 냈습니다. 다른 모둠에는 비공개 행동으로 보입니다.`,
    });
    logSecret(next, {
      turnIndex: next.public.turnIndex,
      seat: action.seat,
      type: 'tamper',
      amount,
      creditsAfter: next.secret.credits[action.seat],
      tamperPoolAfter: next.secret.tamperPool,
      note: `조작 ${amount}개. 적립 ${next.secret.tamperPool}. 크레딧 ${next.secret.credits[action.seat]}개.`,
    });
    finishAction(next, now);
    return { state: next };
  }

  pushPublic(next, {
    seat: action.seat,
    kind: 'private_action',
    text: `${seatName(next, action.seat)} 비공개 행동 완료`,
  });
  setResult(next, action.seat, {
    turnIndex: next.public.turnIndex,
    kind: 'pass',
    message: '패스했습니다. 교실 화면에는 비공개 행동으로 보입니다.',
  });
  logSecret(next, {
    turnIndex: next.public.turnIndex,
    seat: action.seat,
    type: 'pass',
    creditsAfter: next.secret.credits[action.seat],
    tamperPoolAfter: next.secret.tamperPool,
    note: `패스. 크레딧 ${next.secret.credits[action.seat]}개.`,
  });
  finishAction(next, now);
  return { state: next };
}

export function applyTimeout(state: GameState, now: number): GameState {
  if (state.public.phase !== 'playing') return state;
  if (state.public.turnEndsAt == null || now < state.public.turnEndsAt) return state;
  const next = structuredClone(state);
  if (next.public.pendingSwapSeat != null) {
    const seat = next.public.pendingSwapSeat;
    const pair: [number, number] = [next.public.muzzle, (next.public.muzzle + 1) % SEAT_COUNT];
    resolveSwap(next, seat, pair, '시간이 지나 총구 앞의 두 칸으로 정했습니다.');
    finishAction(next, now);
    return next;
  }
  const seat = next.public.currentTurn;
  pushPublic(next, {
    seat,
    kind: 'timeout_pass',
    text: `${seatName(next, seat)} 시간 초과 패스`,
  });
  setResult(next, seat, {
    turnIndex: next.public.turnIndex,
    kind: 'timeout_pass',
    message: '시간이 지나 자동으로 패스했습니다. 크레딧은 쓰지 않았습니다.',
  });
  logSecret(next, {
    turnIndex: next.public.turnIndex,
    seat,
    type: 'timeout_pass',
    creditsAfter: next.secret.credits[seat],
    tamperPoolAfter: next.secret.tamperPool,
    note: `시간 초과 패스. 크레딧 ${next.secret.credits[seat]}개.`,
  });
  finishAction(next, now);
  return next;
}

export function forcePass(state: GameState, now: number): GameState {
  if (state.public.phase !== 'playing') return state;
  const next = structuredClone(state);
  if (next.public.pendingSwapSeat != null) {
    const seat = next.public.pendingSwapSeat;
    const pair: [number, number] = [next.public.muzzle, (next.public.muzzle + 1) % SEAT_COUNT];
    resolveSwap(next, seat, pair, '선생님이 총구 앞의 두 칸으로 정했습니다.');
    finishAction(next, now);
    return next;
  }
  const seat = next.public.currentTurn;
  pushPublic(next, {
    seat,
    kind: 'force_pass',
    text: `${seatName(next, seat)} 강제 패스`,
  });
  setResult(next, seat, {
    turnIndex: next.public.turnIndex,
    kind: 'force_pass',
    message: '선생님이 이번 차례를 패스했습니다. 크레딧은 쓰지 않았습니다.',
  });
  logSecret(next, {
    turnIndex: next.public.turnIndex,
    seat,
    type: 'force_pass',
    creditsAfter: next.secret.credits[seat],
    tamperPoolAfter: next.secret.tamperPool,
    note: `강제 패스. 크레딧 ${next.secret.credits[seat]}개.`,
  });
  finishAction(next, now);
  return next;
}

export function pauseGame(state: GameState, now: number): GameState {
  if (state.public.phase !== 'playing') return state;
  const next = structuredClone(state);
  const remain = next.public.turnEndsAt == null ? 0 : Math.max(0, next.public.turnEndsAt - now);
  next.public.phase = 'paused';
  next.public.pausedRemainingMs = remain;
  next.public.turnEndsAt = null;
  syncPrivateMeta(next, false);
  return next;
}

export function resumeGame(state: GameState, now: number): GameState {
  if (state.public.phase !== 'paused') return state;
  const next = structuredClone(state);
  const remain = next.public.pausedRemainingMs ?? TURN_MS;
  next.public.phase = 'playing';
  next.public.pausedRemainingMs = null;
  next.public.turnEndsAt = now + Math.max(0, remain);
  syncPrivateMeta(next, true);
  return next;
}

export function extendTurn(state: GameState, extraMs: number): GameState {
  if (!Number.isFinite(extraMs) || extraMs <= 0) return state;
  if (state.public.phase === 'paused') {
    const next = structuredClone(state);
    next.public.pausedRemainingMs = (next.public.pausedRemainingMs ?? 0) + extraMs;
    return next;
  }
  const endsAt = state.public.turnEndsAt;
  if (state.public.phase !== 'playing' || endsAt == null) return state;
  const next = structuredClone(state);
  next.public.turnEndsAt = endsAt + extraMs;
  return next;
}

export function advanceFiring(state: GameState): GameState {
  if (!state.public.firing) return state;
  if (state.public.phase !== 'firing' && state.public.phase !== 'ended') return state;
  const next = structuredClone(state);
  const firing = next.public.firing!;
  if (firing.step < SEAT_COUNT) {
    const seat = firing.order[firing.step];
    const bullet = next.secret.chambers[seat];
    next.public.publicChambers[seat] = bullet ? 'bullet' : 'empty';
    if (bullet) firing.eliminated.push(seat);
    else firing.survivors.push(seat);
    firing.step += 1;
  }
  if (firing.step >= SEAT_COUNT) {
    if (!firing.awarded) {
      for (const seat of firing.survivors) next.public.stars[seat] += 1;
      firing.awarded = true;
    }
    next.public.phase = 'ended';
  }
  return next;
}

function seatName(state: GameState, seat: number): string {
  return state.public.seats[seat]?.name ?? `${seat + 1}모둠`;
}

function spend(state: GameState, seat: number, amount: number): string | null {
  if (!Number.isInteger(amount) || amount < 0) return '낼 크레딧을 다시 확인하세요.';
  if (state.secret.credits[seat] < amount) return '크레딧이 부족합니다.';
  state.secret.credits[seat] -= amount;
  state.public.seats[seat].broke = state.secret.credits[seat] <= 0;
  state.privates[seat].credits = state.secret.credits[seat];
  state.privates[seat].broke = state.secret.credits[seat] <= 0;
  return null;
}

function revealOf(state: GameState, pair: [number, number]): Reveal {
  return [state.secret.chambers[pair[0]] ? 'bullet' : 'empty', state.secret.chambers[pair[1]] ? 'bullet' : 'empty'];
}

function word(flag: 'bullet' | 'empty'): string {
  return flag === 'bullet' ? '탄환' : '빈칸';
}

function revealText(pair: [number, number], revealed: Reveal): string {
  return `${pair[0] + 1}번 ${word(revealed[0])}, ${pair[1] + 1}번 ${word(revealed[1])}`;
}

function addSeen(state: GameState, seat: number, rec: SeenRecord) {
  state.privates[seat].seen = [...state.privates[seat].seen, rec].slice(-30);
}

function setResult(state: GameState, seat: number, result: PrivateResult) {
  state.privates[seat].lastResult = result;
}

function logSecret(state: GameState, entry: SecretLogEntry) {
  state.secret.log.push(entry);
  if (state.secret.log.length > 400) state.secret.log.splice(0, state.secret.log.length - 400);
}

function pushPublic(state: GameState, event: Omit<PublicEvent, 'id' | 'turnIndex' | 'seatName'>) {
  state.eventSeq += 1;
  const full: PublicEvent = {
    ...event,
    id: state.eventSeq,
    turnIndex: state.public.turnIndex,
    seatName: seatName(state, event.seat),
  };
  state.public.lastEvent = full;
  state.public.eventLog = [...state.public.eventLog, full].slice(-24);
}

function brokeCount(state: GameState): number {
  return state.secret.credits.filter((c) => c <= 0).length;
}

function advanceRoundPointer(state: GameState): number {
  state.turnsThisRound += 1;
  if (state.turnsThisRound >= SEAT_COUNT) {
    state.turnsThisRound = 0;
    state.public.firstPlayer = (state.public.firstPlayer + 1) % SEAT_COUNT;
    state.public.round += 1;
    return state.public.firstPlayer;
  }
  return (state.public.firstPlayer + state.turnsThisRound) % SEAT_COUNT;
}

function syncPrivateMeta(state: GameState, actorCanAct: boolean) {
  const swapSeat = state.public.pendingSwapSeat;
  for (let i = 0; i < SEAT_COUNT; i++) {
    const p = state.privates[i];
    p.credits = state.secret.credits[i];
    p.broke = state.secret.credits[i] <= 0;
    state.public.seats[i].broke = p.broke;
    p.pendingSwap = swapSeat === i && state.public.phase === 'playing';
    p.canAct =
      actorCanAct &&
      state.public.currentTurn === i &&
      swapSeat == null &&
      state.public.phase === 'playing';
  }
}

function beginFiring(state: GameState) {
  const start = state.public.muzzle;
  state.public.phase = 'firing';
  state.public.turnEndsAt = null;
  state.public.pausedRemainingMs = null;
  state.public.pendingSwapSeat = null;
  state.public.firing = {
    order: Array.from({ length: SEAT_COUNT }, (_, i) => (start + i) % SEAT_COUNT),
    step: 0,
    eliminated: [],
    survivors: [],
    awarded: false,
  };
  syncPrivateMeta(state, false);
}

function finishAction(state: GameState, now: number) {
  if (brokeCount(state) >= 3) {
    beginFiring(state);
    return;
  }
  const next = advanceRoundPointer(state);
  openTurn(state, next, now);
}

function openTurn(state: GameState, seat: number, now: number) {
  let current = seat;
  let guard = 0;
  while (state.secret.credits[current] <= 0 && guard < SEAT_COUNT) {
    state.public.phase = 'playing';
    state.public.pendingSwapSeat = null;
    state.public.currentTurn = current;
    state.public.turnIndex += 1;
    logSecret(state, {
      turnIndex: state.public.turnIndex,
      seat: current,
      type: 'zero_credit_pass',
      creditsAfter: 0,
      tamperPoolAfter: state.secret.tamperPool,
      note: '크레딧을 모두 써서 자동으로 패스했습니다.',
    });
    setResult(state, current, {
      turnIndex: state.public.turnIndex,
      kind: 'zero_credit_pass',
      message: '크레딧을 모두 썼습니다. 자동으로 패스하며, 교실 화면에는 비공개 행동으로만 보입니다.',
    });
    pushPublic(state, {
      seat: current,
      kind: 'private_action',
      text: `${seatName(state, current)} 비공개 행동 완료`,
    });
    current = advanceRoundPointer(state);
    guard += 1;
  }
  if (state.secret.credits[current] <= 0) {
    beginFiring(state);
    return;
  }
  state.public.phase = 'playing';
  state.public.pendingSwapSeat = null;
  state.public.currentTurn = current;
  state.public.turnIndex += 1;
  state.public.turnDurationMs = TURN_MS;
  state.public.pausedRemainingMs = null;
  state.public.turnEndsAt = now + TURN_MS;
  syncPrivateMeta(state, true);
}

function resolveSwap(state: GameState, seat: number, pair: [number, number], prefix: string | null) {
  const [a, b] = pair;
  const changed = state.secret.chambers[a] !== state.secret.chambers[b];
  if (changed) {
    const tmp = state.secret.chambers[a];
    state.secret.chambers[a] = state.secret.chambers[b];
    state.secret.chambers[b] = tmp;
  }
  const revealed = revealOf(state, pair);
  const label = revealText(pair, revealed);
  addSeen(state, seat, {
    turnIndex: state.public.turnIndex,
    kind: 'tamper_swap',
    chambers: pair,
    revealed,
    changed,
  });
  const changedText = changed ? '두 칸의 탄환이 바뀌었습니다.' : '두 칸이 같아서 그대로입니다.';
  setResult(state, seat, {
    turnIndex: state.public.turnIndex,
    kind: 'tamper_swap',
    chambers: pair,
    revealed,
    changed,
    message: `${prefix ? `${prefix} ` : ''}${label}. ${changedText} 이 결과는 우리 모둠만 봅니다.`,
  });
  state.public.pendingSwapSeat = null;
  logSecret(state, {
    turnIndex: state.public.turnIndex,
    seat,
    type: 'tamper_swap',
    chambers: pair,
    revealed,
    changed,
    creditsAfter: state.secret.credits[seat],
    tamperPoolAfter: state.secret.tamperPool,
    note: `교환 ${pair[0] + 1}·${pair[1] + 1}번. ${changed ? '바뀜' : '그대로'}. 지금 ${label}.`,
  });
}
