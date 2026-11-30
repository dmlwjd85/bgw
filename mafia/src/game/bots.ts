/**
 * 시험용 AI 참가자. 기기 없이 호스트가 대신 움직인다.
 * 자리 토큰이 'ai:'로 시작하면 AI다. 저장·복원에도 그대로 남는다.
 * 사람처럼 보이게 한 번에 다 하지 않고, 틱마다 확률로 조금씩 행동한다.
 */
import {
  ABSTAIN_TARGET,
  applyPlayerAction,
  applySuspectPick,
  joinSeat,
  releaseSeat,
  SEAT_COUNT,
  setSeatReady,
} from './engine';
import { NIGHT_CONFIRM_TARGET } from './night';
import type { BotLine, GameState } from './types';

const BOT_PREFIX = 'ai:';

export function isBotSeat(state: GameState, seat: number): boolean {
  return (state.seatTokens[seat] ?? '').startsWith(BOT_PREFIX);
}

export function botSeats(state: GameState): number[] {
  return state.seatTokens.map((_, seat) => seat).filter((seat) => state.public.seats[seat]?.joined && isBotSeat(state, seat));
}

/** 빈 자리 하나에 AI를 앉히고 바로 준비시킨다. 빈 자리가 없거나 게임 중이면 그대로. */
export function addBot(state: GameState, rng: () => number = Math.random): { state: GameState; error?: string } {
  if (state.public.phase !== 'lobby') return { state, error: '대기실에서만 AI를 넣을 수 있습니다.' };
  const seat = state.public.seats.findIndex((item) => !item.joined);
  if (seat < 0 || seat >= SEAT_COUNT) return { state, error: '빈 자리가 없습니다.' };
  const taken = new Set(botSeats(state).map((s) => state.public.seats[s].name));
  let n = 1;
  while (taken.has(`AI ${n}`)) n++;
  const token = `${BOT_PREFIX}${seat}:${Math.floor(rng() * 1e9).toString(36)}`;
  const joined = joinSeat(state, seat, token, `AI ${n}`);
  if (joined.error) return { state, error: joined.error };
  return { state: setSeatReady(joined.state, joined.seat, true).state };
}

/** 대기실의 AI를 모두 뺀다. */
export function clearBots(state: GameState): GameState {
  if (state.public.phase !== 'lobby') return state;
  let next = state;
  for (const seat of botSeats(state)) next = releaseSeat(next, seat);
  return next;
}

function pickFrom<T>(list: T[], rng: () => number): T | undefined {
  return list.length ? list[Math.floor(rng() * list.length) % list.length] : undefined;
}

function alive(state: GameState): number[] {
  return state.public.seats.map((_, i) => i).filter((i) => state.public.seats[i].joined && state.public.seats[i].alive);
}

/** 이 AI가 밤에 고를 사람. 마피아는 마피아 아닌 사람, 의사는 아무나(자기 포함), 나머지는 남. */
function nightTarget(state: GameState, seat: number, rng: () => number): number | undefined {
  const role = state.secret.roles[seat];
  const living = alive(state);
  if (role === 'doctor') return pickFrom(living, rng);
  if (role === 'mafia') {
    const others = living.filter((i) => state.secret.roles[i] !== 'mafia');
    // 마피아끼리는 먼저 고른 동료를 따라가 표가 갈리지 않게 한다.
    const mate = living.find((i) => i !== seat && state.secret.roles[i] === 'mafia' && state.secret.picks[i] != null);
    const follow = mate != null ? state.secret.picks[mate] : null;
    if (follow != null && others.includes(follow)) return follow;
    return pickFrom(others, rng);
  }
  return pickFrom(living.filter((i) => i !== seat), rng);
}

function voteTarget(state: GameState, seat: number, rng: () => number): number {
  const living = alive(state).filter((i) => i !== seat);
  const mafia = state.secret.roles[seat] === 'mafia';
  const pool = mafia ? living.filter((i) => state.secret.roles[i] !== 'mafia') : living;
  if (rng() < 0.1) return ABSTAIN_TARGET;
  // 의심 표시가 많은 사람에게 조금 더 몰린다.
  const weighted = pool.flatMap((i) => Array(1 + (state.public.suspectCounts?.[i] ?? 0)).fill(i) as number[]);
  return pickFrom(weighted, rng) ?? ABSTAIN_TARGET;
}

const TALK_KEEP = 14;
const TALK_PER_PHASE = { morning: 1, day: 3, vote: 1, ended: 1 } as const;

function nameOf(state: GameState, seat: number): string {
  return state.public.seats[seat]?.name || `${seat + 1}번`;
}

/** 이 AI가 지금 할 말. 마피아는 시민인 척하고, 경찰은 조사 결과를 흘리기도 한다. */
function lineFor(state: GameState, seat: number, rng: () => number): string | null {
  const phase = state.public.phase;
  const role = state.secret.roles[seat];
  const others = alive(state).filter((i) => i !== seat);
  const safeOthers = role === 'mafia' ? others.filter((i) => state.secret.roles[i] !== 'mafia') : others;
  const t = pickFrom(safeOthers.length ? safeOthers : others, rng);
  const tn = t != null ? nameOf(state, t) : '';
  if (phase === 'morning') {
    return pickFrom(['밤새 무서웠어요…', '다들 무사한가요?', '오늘은 꼭 찾아내요.', '어젯밤 이상한 소리 못 들었어요?'], rng) ?? null;
  }
  if (phase === 'day') {
    const found = state.secret.investigations.filter((inv) => inv.seat === seat && state.public.seats[inv.target]?.alive);
    if (role === 'police' && found.length && rng() < 0.5) {
      const inv = found[found.length - 1];
      return inv.mafia ? `제가 경찰이에요. ${nameOf(state, inv.target)}, 마피아 맞죠?` : `${nameOf(state, inv.target)}은(는) 믿어도 될 것 같아요.`;
    }
    if (!tn) return null;
    const lines = [
      `${tn}, 좀 수상한데요?`,
      `${tn}, 어젯밤에 뭐 했어요?`,
      `저는 시민이에요. 믿어 주세요.`,
      `${tn}이(가) 말이 너무 없어요.`,
      `아직 잘 모르겠어요. 조금 더 들어 볼게요.`,
      `${tn} 쪽을 한번 봐야 할 것 같아요.`,
    ];
    if (role === 'mafia' && rng() < 0.15) lines.push(`사실 제가 경찰인데, ${tn}이(가) 마피아예요!`);
    return pickFrom(lines, rng) ?? null;
  }
  if (phase === 'vote') return tn ? `${tn}에게 표를 줄게요.` : null;
  if (phase === 'ended') {
    const won = (state.public.winner === 'mafia') === (role === 'mafia');
    return pickFrom(won ? ['이겼다!', '역시 제 감이 맞았어요.', '재밌었어요!'] : ['아쉽다…', '다음엔 꼭 이길 거예요.', '완전히 속았어요!'], rng) ?? null;
  }
  return null;
}

function talk(state: GameState, seat: number, now: number, rng: () => number): GameState {
  const phase = state.public.phase as keyof typeof TALK_PER_PHASE;
  const limit = TALK_PER_PHASE[phase];
  if (!limit) return state;
  const key = `${phase}:${state.public.day}`;
  const said = (state.public.botTalk ?? []).filter((line) => line.seat === seat && line.key === key).length;
  if (said >= limit) return state;
  const text = lineFor(state, seat, rng);
  if (!text) return state;
  const line: BotLine = { seat, text, at: now, key };
  return {
    ...state,
    public: { ...state.public, botTalk: [...(state.public.botTalk ?? []), line].slice(-TALK_KEEP) },
  };
}

/** 틱마다 부른다. 바뀐 것이 없으면 같은 객체를 돌려준다. */
export function runBots(state: GameState, now: number, rng: () => number = Math.random): GameState {
  const bots = botSeats(state);
  if (!bots.length) return state;
  let next = state;
  const phase = next.public.phase;
  for (const seat of bots) {
    const me = next.public.seats[seat];
    if (phase === 'lobby') {
      if (!me.ready) next = setSeatReady(next, seat, true).state;
      continue;
    }
    if (phase === 'ended') {
      if (rng() < 0.02) next = talk(next, seat, now, rng);
      continue;
    }
    if (!me.alive) continue;
    // 아침·낮·투표에는 가끔 한마디씩 한다. 낮 토론이 가장 길어 확률을 낮게 둔다.
    if ((phase === 'morning' && rng() < 0.03) || (phase === 'day' && rng() < 0.012) || (phase === 'vote' && rng() < 0.04)) {
      next = talk(next, seat, now, rng);
    }
    if (phase === 'night') {
      if (next.secret.acks[seat] != null) continue;
      if (next.secret.picks[seat] == null) {
        if (rng() > 0.18) continue;
        const target = nightTarget(next, seat, rng);
        if (target == null) continue;
        const res = applyPlayerAction(next, { type: 'night', seat, target }, now);
        if (!res.error) next = res.state;
      } else if (rng() < 0.2) {
        const res = applyPlayerAction(next, { type: 'night', seat, target: NIGHT_CONFIRM_TARGET }, now);
        if (!res.error) next = res.state;
      }
      continue;
    }
    if (phase === 'day' || phase === 'morning') {
      if (phase === 'day' && next.secret.suspects?.[seat] == null && rng() < 0.03) {
        const target = pickFrom(alive(next).filter((i) => i !== seat), rng);
        if (target != null) {
          const res = applySuspectPick(next, seat, target);
          if (!res.error) next = res.state;
        }
      }
      // 아침은 금방, 낮 토론은 조금 지켜본 뒤 '다음 단계'에 동의한다.
      const chance = phase === 'morning' ? 0.05 : 0.012;
      if (next.public.nextReady?.[seat] !== true && rng() < chance) next = setSeatReady(next, seat, true).state;
      continue;
    }
    if (phase === 'vote') {
      if (next.secret.votes[seat] != null || rng() > 0.12) continue;
      const res = applyPlayerAction(next, { type: 'vote', seat, target: voteTarget(next, seat, rng) }, now);
      if (!res.error) next = res.state;
    }
  }
  return next;
}
