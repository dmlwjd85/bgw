import type { BotLevel, Color, GameState, StageId } from './types';
import { card } from './cards';

/**
 * 팔도 여정 (혼자 하기): 한 해 동안 다섯 도를 돌며 그 도의 이름난 상인과 겨루고 한양으로 간다.
 * 도마다 계절과 특별 규칙이 하나씩. 규칙 자체는 engine.ts가 state.stage를 보고 적용한다.
 */
export interface Stage {
  id: StageId;
  /** 특산물 색 = 이 도 */
  color: Color;
  name: string;
  town: string;
  season: string;
  seal: string;
  title: string;
  /** 특별 규칙 이름과 설명 */
  rule: string;
  ruleText: string;
  goal: number;
  /** 첫 자리가 맞수(그 도 상인), 나머지는 길동무 */
  rivals: { name: string; level: BotLevel }[];
  rival: { title: string; hello: string; lose: string; win: string };
  /** 장면 글 */
  arrive: string;
  leave: string;
  /** 별 과제 */
  task: string;
  fast: number;
}

export const STAGES: Stage[] = [
  {
    id: 'jeolla',
    color: 0,
    name: '전라',
    town: '강진',
    season: '봄',
    seal: '春',
    title: '가마 여는 날',
    rule: '가마 여는 날',
    ruleText: '세 바퀴마다 가마가 열려, 모두가 청자 1개를 거저 받아요.',
    goal: 10,
    rivals: [{ name: '연화', level: 1 }],
    rival: {
      title: '강진 가마의 젊은 주인',
      hello: '가마 불은 거짓말을 안 해요. 손님 솜씨도 곧 드러나겠지요?',
      lose: '비췻빛보다 고운 장사 솜씨였어요. 이 찻잔, 노잣돈에 보태세요.',
      win: '불을 더 지피고 오세요. 가마는 다음 장날에도 열린답니다.',
    },
    arrive: '매화가 지는 바닷가 마을. 언덕 위 가마에서 청자 굽는 연기가 오른다.',
    leave: '봇짐에 비췻빛 한 점이 늘었다. 산 너머 원주로 가는 길이 열린다.',
    task: '청자 가게 3곳 들이기',
    fast: 26,
  },
  {
    id: 'gangwon',
    color: 3,
    name: '강원',
    town: '원주',
    season: '여름',
    seal: '夏',
    title: '장마 든 산길',
    rule: '장마 든 산길',
    ruleText: '길이 험해 물산을 6개까지만 지닐 수 있어요. 대신 납품 의뢰는 명성이 1점 더예요.',
    goal: 12,
    rivals: [{ name: '산돌', level: 2 }],
    rival: {
      title: '산을 제집처럼 넘는 한지 장수',
      hello: '비 오는 산길은 처음이오? 짐부터 줄이시게. 욕심내면 못 넘소.',
      lose: '허허, 발이 나보다 빠르구먼! 이 한지로 짐을 싸매고 가시게.',
      win: '산은 서두르는 사람을 안 보내 주오. 비 그치거든 다시 오시게.',
    },
    arrive: '장대비가 며칠째다. 안개 낀 고개마다 한지 말리는 집들이 숨어 있다.',
    leave: '비가 그치자 고개 너머로 바다가 열렸다. 해주 포구가 멀지 않다.',
    task: '납품 의뢰 3번 하기',
    fast: 28,
  },
  {
    id: 'hwanghae',
    color: 4,
    name: '황해',
    town: '해주',
    season: '가을',
    seal: '秋',
    title: '달밤의 물때',
    rule: '밀물과 썰물',
    ruleText: '홀수 바퀴는 밀물: 2개만 남아도 같은 물산 2개를 받아요. 짝수 바퀴는 썰물: 같은 물산 2개를 못 받아요.',
    goal: 13,
    rivals: [
      { name: '묵재', level: 3 },
      { name: '토리', level: 2 },
    ],
    rival: {
      title: '달빛에 먹을 가는 선비 상인',
      hello: '장사도 글씨와 같소. 들어올 때와 나갈 때, 그 때를 아는 자가 이기오.',
      lose: '한 획도 헛되지 않은 장사였소. 이 먹으로 그대의 이름을 적으시오.',
      win: '물때를 놓쳤구려. 달이 다시 차거든 또 오시오.',
    },
    arrive: '보름달 아래 포구가 먹빛으로 잠겼다. 물결 소리에 먹 가는 소리가 섞인다.',
    leave: '첫서리가 내렸다. 북쪽 국경에서 큰 장이 선다는 소문이 들린다.',
    task: '측근 3명에게 줄대기',
    fast: 28,
  },
  {
    id: 'pyeongan',
    color: 2,
    name: '평안',
    town: '납청',
    season: '겨울',
    seal: '冬',
    title: '국경의 눈길',
    rule: '눈 덮인 국경 장',
    ruleText: '눈에 길이 막혀 창고 물산이 색마다 1개씩 적어요. 대신 국경 장이라 물산을 팔면 엽전을 1개 더 받아요.',
    goal: 15,
    rivals: [
      { name: '쇠돌', level: 3 },
      { name: '모모', level: 2 },
    ],
    rival: {
      title: '망치 하나로 일어선 놋쇠 대장',
      hello: '놋쇠는 두드릴수록 단단해지지. 자네는 몇 번이나 두드려 맞았나?',
      lose: '크하하! 단단하구먼, 아주 단단해! 이 놋그릇은 자네 걸세.',
      win: '아직 무르구먼. 한 번 더 두드려 맞고 오게!',
    },
    arrive: '온 세상이 하얗다. 대장간 불빛과 망치 소리만이 국경의 밤을 데운다.',
    leave: '압록강 얼음이 풀린다. 이제 남은 곳은 하나, 송상의 고장 개성.',
    task: '물산 팔기 3번 하기',
    fast: 32,
  },
  {
    id: 'gyeonggi',
    color: 1,
    name: '경기',
    town: '개성',
    season: '설날',
    seal: '元',
    title: '송상과의 한판',
    rule: '송상의 텃세',
    ruleText: '송대방은 홍삼 2개와 엽전 2개를 이미 쥐고 시작해요. 그동안 모은 노잣돈으로 일대일로 맞서세요.',
    goal: 15,
    rivals: [{ name: '송대방', level: 4 }],
    rival: {
      title: '팔도 돈줄을 쥔 송상의 우두머리',
      hello: '봇짐장수가 예까지 왔다고? 송상의 장부에는 빈틈이 없네. 어디, 한번 벌어 보게.',
      lose: '…내 장부에 처음으로 붉은 줄이 그어졌군. 어서 올라가게나. 한양이 자네를 기다리네.',
      win: '장사는 하루아침에 되는 게 아니라네. 장부부터 다시 쓰게.',
    },
    arrive: '새해 첫 장날, 청사초롱이 걸린 개성 거리. 송상의 큰 대문이 천천히 열린다.',
    leave: '다섯 도의 인장이 봇짐에서 달그락거린다. 숭례문이 눈앞이다.',
    task: '육의전 가게 2곳 들이기',
    fast: 32,
  },
];

export function stageOf(id: StageId): Stage {
  const s = STAGES.find((x) => x.id === id);
  if (!s) throw new Error(`unknown stage ${id}`);
  return s;
}

/** 황해: 이 바퀴가 밀물인가 */
export const highTide = (round: number) => round % 2 === 1;

/** 전라: 이 바퀴에 가마가 열리나 */
export const kilnOpens = (round: number) => round > 1 && round % 3 === 0;

/** 별 과제를 채웠나 (0번 자리가 나) */
export function taskDone(state: GameState, seat = 0): { have: number; need: number } {
  const p = state.players[seat];
  const count = (kind: 'order' | 'sell') => state.log.filter((e) => e.kind === kind && e.seat === seat).length;
  switch (state.stage) {
    case 'jeolla':
      return { have: p.cards.filter((id) => card(id).color === 0).length, need: 3 };
    case 'gangwon':
      return { have: count('order'), need: 3 };
    case 'hwanghae':
      return { have: p.lines?.length ?? 0, need: 3 };
    case 'pyeongan':
      return { have: count('sell'), need: 3 };
    case 'gyeonggi':
      return { have: p.cards.filter((id) => card(id).tier === 3).length, need: 2 };
    default:
      return { have: 0, need: 1 };
  }
}

/** 끝난 판의 별: 이기면 1, 과제 +1, 정한 바퀴 안에 이기면 +1. 지면 0 */
export function starsOf(state: GameState, seat = 0): { win: boolean; task: boolean; fast: boolean; count: number } {
  const win = state.phase === 'over' && state.winners.includes(seat);
  const t = taskDone(state, seat);
  const task = win && t.have >= t.need;
  const fast = win && !!state.stage && state.round <= stageOf(state.stage).fast;
  return { win, task, fast, count: Number(win) + Number(task) + Number(fast) };
}
