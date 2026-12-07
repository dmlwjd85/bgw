import { card } from '../game/cards';
import { canLine, court, dhsNeed, eventIs, needText, provinceOf, rumor, RUMOR_INFO, taxLimit } from '../game/daehaengsu';
import { payment } from '../game/engine';
import { GOLD, type Color, type GameState } from '../game/types';
import { gemName } from '../theme';
import type { CoachFocus, CoachView } from './tutorial';
import { josa } from './why';

/** 조선 대행수 배우며 한 판: 거상 튜토리얼과 같은 틀, 대행수 규칙 순서로 */

const eul = (w: string) => josa(w, '을', '를');
const ME = 0;

export const DHS_TUTORIAL_SEED = 20261207;
export const DHS_TUTORIAL_DONE_KEY = 'dhs-tutorial-done';

type StepId = 'intro' | 'fair' | 'take' | 'others' | 'buy' | 'court' | 'sell' | 'contract' | 'tax' | 'end';
const STEPS: StepId[] = ['intro', 'fair', 'take', 'others', 'buy', 'court', 'sell', 'contract', 'tax', 'end'];

/** 이 가게까지 모자란 물산 (시세·지방 할인까지) */
function lack(state: GameState, id: string): number[] {
  const p = state.players[ME];
  return dhsNeed(state, p, id, null).map((n, c) => Math.max(0, n - p.tokens[c]));
}

/** 목표 가게: 장터에서 제일 가까운 것 */
export function dhsGoal(state: GameState): string | null {
  const row = state.market[0].filter((id): id is string => !!id);
  if (!row.length) return null;
  const gold = state.players[ME].tokens[GOLD];
  return row
    .map((id) => ({ id, miss: Math.max(0, lack(state, id).reduce((a, b) => a + b, 0) - gold), pts: card(id).points }))
    .sort((a, b) => a.miss - b.miss || b.pts - a.pts)[0].id;
}

/** 받을 물산 추천: 2개 모자란 색이 4개 이상 남았으면 같은 것 2개, 아니면 서로 다른 2개 */
export function dhsSuggest(state: GameState, goal: string | null): Color[] {
  const miss = goal ? lack(state, goal) : [0, 0, 0, 0, 0];
  const sunk = eventIs(state, 'sink');
  const open = ([0, 1, 2, 3, 4] as Color[]).filter((c) => state.bank[c] > 0 && c !== sunk);
  const two = open.find((c) => miss[c] >= 2 && state.bank[c] >= 4);
  if (two !== undefined) return [two, two];
  return open.sort((a, b) => miss[b] - miss[a] || state.bank[b] - state.bank[a]).slice(0, 2);
}

export class DhsCoach {
  private i = 0;
  private takes = 0;
  private sells = 0;
  private logSeen = 0;
  private goal: string | null = null;
  done = false;

  private target(state: GameState): string | null {
    if (!this.goal || !state.market[0].includes(this.goal)) this.goal = dhsGoal(state);
    return this.goal;
  }

  get stepId(): StepId {
    return STEPS[this.i];
  }

  seen(state: GameState) {
    for (const e of state.log.slice(this.logSeen)) {
      if (e.seat !== ME) continue;
      if (e.kind === 'take') this.takes += 1;
      if (e.kind === 'sell') this.sells += 1;
    }
    this.logSeen = state.log.length;
    const p = state.players[ME];
    const myTurn = state.turn === ME && state.phase === 'play';
    const id = this.stepId;
    if (id === 'take' && (this.takes >= 1 || p.cards.length)) this.go('others');
    else if (id === 'others' && myTurn) this.go(p.cards.length ? 'court' : 'buy');
    else if (id === 'buy' && p.cards.length) this.go('court');
    else if (id === 'court' && (p.lines?.length ?? 0) > 0) this.go('sell');
    else if (id === 'sell' && this.sells > 0) this.go('contract');
    else if (id === 'contract' && p.reserved.length) this.go('tax');
    if (state.phase === 'over' && !this.done) this.go('end');
  }

  private go(id: StepId) {
    this.i = Math.max(this.i, STEPS.indexOf(id));
  }

  next() {
    if (this.stepId === 'end') {
      this.done = true;
      return;
    }
    this.i = Math.min(STEPS.length - 1, this.i + 1);
  }

  view(state: GameState): CoachView | null {
    if (this.done) return null;
    const p = state.players[ME];
    const myTurn = state.turn === ME && state.phase === 'play';
    const other = state.players[1]?.name ?? '상대';
    const base = { step: this.i + 1, total: STEPS.length };
    const wait = (title: string, text: string, focus: CoachFocus = { players: true }): CoachView => ({ ...base, title, text, focus, waiting: true });
    switch (this.stepId) {
      case 'intro':
        return {
          ...base,
          title: '대행수가 되어 볼까요?',
          text: '가게를 들이고 왕의 측근에게 줄을 대 명성을 모아요. 내 차례엔 하나만: 물산 받기 · 가게 들이기 · 계약 · 팔기 · 줄대기.',
          next: '시작',
          focus: {},
        };
      case 'fair': {
        const ev = state.event ? rumor(state.event) : null;
        const now = ev ? `오늘은 '${RUMOR_INFO[ev.kind].name}' 장날이에요. ` : '';
        const prov = p.prov !== undefined ? ` 나는 ${provinceOf(p.prov).name} 상인이라 ${eul(gemName(p.prov))} 늘 1개 덜 내요(이름표 꼬리표).` : '';
        return {
          ...base,
          title: '장날과 시세',
          text: `${now}바퀴마다 장날 소문이 터져 물산 값(▲▼)이 오르내리고, 다음 소문은 미리 보여요.${prov}`,
          next: '다음',
          focus: { fair: true },
        };
      }
      case 'take': {
        if (!myTurn) return wait(`${other} 차례예요`, '잠깐 기다리면 내 차례가 와요.');
        const s = dhsSuggest(state, this.target(state));
        const same = s.length === 2 && s[0] === s[1];
        return {
          ...base,
          title: '물산 받기',
          text: same
            ? `한 번에 2개씩 받아요. 같은 것 2개는 4개 이상 남았을 때만. 반짝이는 ${eul(gemName(s[0]))} 두 번 눌러 '가져오기'.`
            : `한 번에 2개씩 받아요(서로 다른 것 2개, 또는 4개 이상 남은 것 2개). 반짝이는 ${eul(s.map(gemName).join('·'))} 골라 '가져오기'.`,
          focus: { piles: [...new Set(s)] },
        };
      }
      case 'others':
        return wait(`${other}도 한 수 둬요`, '위쪽 이름표를 누르면 상대의 물산·계약·줄댄 측근을 볼 수 있어요.');
      case 'buy': {
        if (!myTurn) return wait(`${other} 차례예요`, '내 차례가 오면 가게를 들여 봐요.');
        const goal = this.target(state);
        if (goal && payment(p, goal, state)) {
          return {
            ...base,
            title: '가게 들이기',
            text: '금빛 테두리 가게는 지금 들일 수 있어요. 반짝이는 가게를 눌러 \'들이기\'. 가게 위 숫자는 시세까지 붙은 값이에요.',
            focus: { cards: [goal] },
          };
        }
        const s = dhsSuggest(state, goal);
        return {
          ...base,
          title: '조금만 더 모아요',
          text: `반짝이는 장터 가게를 들이려면 물산이 더 필요해요. ${eul([...new Set(s)].map(gemName).join('·'))} 받아 보세요.`,
          focus: { piles: [...new Set(s)], cards: goal ? [goal] : [] },
        };
      }
      case 'court': {
        const ready = (state.courts ?? []).find((r) => !canLine(state, ME, r.id));
        if (ready && myTurn) {
          return {
            ...base,
            title: '측근에게 줄대기',
            text: `${court(ready.id).title}에게 줄을 댈 수 있어요! 반짝이는 초상을 눌러 '줄대기'. 먼저 온 순서로 명성 3·2·1.`,
            skip: '나중에',
            focus: { courts: [ready.id] },
          };
        }
        const first = state.courts?.[0]?.id;
        return {
          ...base,
          title: '측근에게 줄대기',
          text: `초상이 왕의 측근이에요. 조건(가게)을 채우고 적힌 물산을 바치면 줄을 대요. 예: ${first ? `${court(first).title}는 ${needText(court(first).need, gemName)}` : ''}. 먼저 온 순서로 명성 3·2·1, 줄댈 수 있으면 금빛으로 빛나요.`,
          next: '다음',
          focus: { courts: (state.courts ?? []).map((r) => r.id) },
        };
      }
      case 'sell':
        return {
          ...base,
          title: '물산 팔기 → 엽전',
          text: '내 칸의 \'팔기\'로 아무 물산 2개를 엽전 1개로 바꿔요. 엽전은 가게를 들이거나 줄을 댈 때 아무 물산 대신 내요. 1개 모자랄 때 쓰면 좋아요.',
          skip: '알겠어요',
          focus: { sell: true },
        };
      case 'contract':
        return {
          ...base,
          title: '계약하기',
          text: '탐나는 가게를 눌러 \'계약\'하면 남이 못 들이고, 내가 들일 때 1개 깎아 줘요. 계약증은 2장까지. 엽전은 안 줘요.',
          skip: '건너뛰기',
          focus: { tiers: [2, 3] },
        };
      case 'tax':
        return {
          ...base,
          title: '관아 세금 조심',
          text: `차례가 끝날 때 물산이 ${taxLimit(state)}개를 넘으면 넘친 만큼에 1개를 더 걷어 가요. 암행어사 장날엔 6개가 기준! 내 칸의 '물산 N/8'을 보세요.`,
          next: '다음',
          focus: { me: true },
        };
      case 'end':
        return {
          ...base,
          title: state.phase === 'over' ? '첫 판 끝!' : '이제 혼자 해 봐요',
          text: `육의전 추천을 받으면 그 바퀴까지 하고 끝: 명성 ${state.goal}, 또는 육의전 가게 + 명성 ${state.goal - 3}, 또는 측근 3명 + 명성 ${state.goal - 5}. 막히는 버튼을 누르면 왜 안 되는지 알려 줘요.`,
          next: state.phase === 'over' ? '닫기' : '혼자 해 보기',
          focus: {},
        };
    }
  }
}
