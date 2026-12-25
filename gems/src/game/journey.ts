import { card } from './cards';
import type { BotLevel, Color, GameState, StageId } from './types';
import type { PathRule } from './paths';
import type { WorldId } from './worlds/types';

/**
 * 여정 (혼자 하기): 편마다 다섯 고장을 차례로 돌며 그 고장의 이름난 상인과 겨룬다.
 * 본편은 팔도 여정(조선), 확장편은 연행길 여정(중국). 고장마다 계절과 특별 규칙이 하나씩.
 * 규칙 자체는 engine.ts·daehaengsu.ts가 state.stage를 보고 적용한다.
 */
export interface Stage {
  id: StageId;
  /** 어느 편인지 */
  world: WorldId;
  /** 특산물 색 = 이 고장 */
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
  /** 첫 자리가 맞수(그 고장 상인), 나머지는 길동무 */
  rivals: { name: string; level: BotLevel }[];
  rival: { title: string; hello: string; lose: string; win: string };
  /** 장면 글 */
  arrive: string;
  leave: string;
  /** 별 과제 */
  task: string;
  fast: number;
  /** 이 고장의 승리 길 */
  path: {
    rule: PathRule;
    /** 길 이름 · 도장 글자 */
    name: string;
    seal: string;
    /** 어떻게 이기나 */
    text: string;
    /** 짧은 이름표 (진행 막대) */
    unit: string;
    /** 익힌 비법 한 줄 (달인의 장부) */
    lesson: string;
  };
  /** 실제 역사 한 줄 (고장 안내 창) */
  history?: string;
}

/** 본편: 팔도 여정 */
export const STAGES: Stage[] = [
  {
    id: 'jeolla',
    world: 'joseon',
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
    path: { rule: { id: 'five', need: 10 }, name: '구색의 길', seal: '具', text: '다섯 색 가게를 두 곳씩, 모두 {n}곳을 갖추면 이겨요. 같은 색 셋째 가게부터는 세지 않아요.', unit: '다섯 색 가게', lesson: '고루 갖추면 무엇이든 싸게 들일 수 있다.' },
    task: '청자 가게 3곳 들이기',
    fast: 24,
  },
  {
    id: 'gangwon',
    world: 'joseon',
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
    path: { rule: { id: 'orders', need: 9, foe: 9 }, name: '약속의 길', seal: '信', text: '산돌보다 먼저 납품 의뢰를 {n}번 채우면 이겨요.', unit: '납품', lesson: '작은 약속을 지키면 손님이 먼저 찾아온다.' },
    task: '가게도 4곳 들이기',
    fast: 19,
  },
  {
    id: 'hwanghae',
    world: 'joseon',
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
    path: { rule: { id: 'lines', need: 4 }, name: '사람의 길', seal: '人', text: '측근 {n}명에게 줄을 대면 이겨요.', unit: '줄대기', lesson: '때를 맞춰 찾아가면 굳은 문도 열린다.' },
    task: '밀물 때 같은 물산 2개 받기 3번',
    fast: 19,
  },
  {
    id: 'pyeongan',
    world: 'joseon',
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
    path: { rule: { id: 'coins', need: 19 }, name: '흐름의 길', seal: '流', text: '물산을 팔아 엽전을 모두 {n}개 벌면 이겨요. 쓴 엽전도 세어 줘요.', unit: '번 엽전', lesson: '쌓아 두면 짐, 흘려보내면 돈이다.' },
    task: '육의전 가게 1곳 들이기',
    fast: 25,
  },
  {
    id: 'gyeonggi',
    world: 'joseon',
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
    path: { rule: { id: 'crown', need: 15 }, name: '대행수의 길', seal: '大', text: '육의전 가게 1곳과 측근 2명을 갖추고, 맞수보다 앞서 명성 15점으로 추천을 받으면 이겨요.', unit: '명성', lesson: '네 가지 길을 함께 걷는 사람이 대행수다.' },
    task: '육의전 가게 2곳 들이기',
    fast: 32,
  },
];

/** 확장편: 연행길 여정 (중국, 1780년 무렵) */
export const CHINA_STAGES: Stage[] = [
  {
    id: 'chaekmun',
    world: 'china',
    color: 1,
    name: '요동',
    town: '책문',
    season: '늦가을',
    seal: '門',
    title: '국경 장이 서는 날',
    rule: '팔포 채우기',
    ruleText: '차례를 마칠 때 물산이 꼭 8개면 은자 1개를 받아요. 8개를 넘으면 평소처럼 세금을 내요.',
    goal: 12,
    rivals: [{ name: '진금수', level: 2 }],
    rival: {
      title: '말보다 손이 빠른 비단 장수',
      hello: '어서 오세요, 조선 손님! 눈으로 보지 말고 손끝으로 보세요. 비단은 손끝을 못 속이거든요.',
      lose: '아이고, 내 비단이 제 주인을 만났네! 이 한 필, 먼 길에 보태세요.',
      win: '짐을 어설프게 싸셨네요. 책문 장은 또 서니까, 다시 묶어서 오세요!',
    },
    arrive: '압록강을 건너 사흘. 나무 울타리가 벌판 끝까지 이어지고, 커다란 문 하나가 열려 있다.',
    leave: '울타리 문이 등 뒤로 멀어진다. 앞은 하늘과 땅이 맞붙은 요동 벌판이다.',
    path: { rule: { id: 'mono', need: 6 }, name: '한 우물의 길', seal: '專', text: '같은 물산 가게를 {n}곳 들이면 이겨요. 어떤 물산이든 좋아요.', unit: '같은 물산 가게', lesson: '하나를 끝까지 파면 남이 따라오지 못한다.' },
    task: '팔포 채우기 3번',
    fast: 28,
    history: '책문은 조선 사신과 상인이 청나라로 들어가던 문이에요. 사람들은 인삼을 여덟 꾸러미, 곧 팔포로 싸 와서 장사 밑천으로 삼았어요.',
  },
  {
    id: 'simyang',
    world: 'china',
    color: 2,
    name: '요동',
    town: '심양',
    season: '초겨울',
    seal: '車',
    title: '수레 천 대의 벌판',
    rule: '수레와 눈보라',
    ruleText: '수레가 있어, 4개 이상 남은 물산은 같은 것 3개까지 받아요. 대신 세 바퀴마다 눈보라가 쳐서 1개만 받아요.',
    goal: 13,
    rivals: [{ name: '왕수련', level: 2 }],
    rival: {
      title: '수레 백 대를 모는 차 상단의 여주인',
      hello: '벌판에선 셋 중 하나야. 빨리 가든가, 많이 싣든가, 눈에 묻히든가. 당신은 어느 쪽이지?',
      lose: '바퀴 자국을 보니 알겠어. 당신, 길을 읽을 줄 아는군. 이 차 한 덩이 가져가.',
      win: '눈보라 앞에서 욕심을 부렸지? 몸 녹이고 다시 와. 차는 따뜻하게 데워 둘게.',
    },
    arrive: '흙바람 끝에 첫눈이 섞인다. 차를 가득 실은 수레가 지평선까지 줄지어 섰다.',
    leave: '수레 소리가 멀어지고 바다 냄새가 난다. 산과 바다가 만나는 곳에 큰 문이 있다고 한다.',
    path: { rule: { id: 'swift', need: 14, limit: 22 }, name: '바람의 길', seal: '速', text: '22바퀴 안에 명성 {n}점을 쌓으면 이겨요. 눈이 길을 막으면 끝이에요.', unit: '명성', lesson: '빠르다는 것은 서두르는 게 아니라 버리는 것이다.' },
    task: '같은 물산 3개 받기 3번',
    fast: 20,
    history: '박지원은 《열하일기》에서 청나라 사람들이 수레를 널리 쓰는 것을 눈여겨보고, 조선도 그래야 한다고 적었어요.',
  },
  {
    id: 'sanhae',
    world: 'china',
    color: 0,
    name: '직례',
    town: '산해관',
    season: '겨울',
    seal: '關',
    title: '산과 바다 사이의 문',
    rule: '관문 통행세',
    ruleText: '점주부터 노포 가게를 들일 수 있어요. 회관과 노포를 들일 때는 통행세로 은자 1개를 더 내고, 물산은 2개 덜 내요.',
    goal: 14,
    rivals: [{ name: '오장문', level: 3 }],
    rival: {
      title: '관문 창고 열쇠를 쥔 도자기 상인',
      hello: '이 문은 힘으로 안 열립니다. 은자로 열리지요. 손님 주머니 소리부터 들어 봅시다.',
      lose: '허, 통행세를 내고도 남는 장사라니. 깨지지 않게 싸 뒀으니 이 도자기를 받으시오.',
      win: '문 앞에서 은자가 떨어졌구려. 창고 구석이라도 내줄 테니 다음 장을 보시오.',
    },
    arrive: '성벽이 바다로 걸어 들어간다. 파도가 얼어붙은 돌을 때릴 때마다 창고 문이 울린다.',
    leave: '관문을 지나자 길이 넓어졌다. 봄기운이 도는 쪽, 그쪽이 북경이다.',
    path: { rule: { id: 'tops', need: 6 }, name: '큰 문의 길', seal: '關', text: '회관이나 노포 가게를 모두 {n}곳 들이면 이겨요. 장터 가게는 세지 않아요.', unit: '회관·노포', lesson: '높은 문은 준비한 사람에게만 무겁지 않다.' },
    task: '귀인 2명에게 줄대기',
    fast: 24,
    history: '산해관은 만리장성 동쪽 끝의 관문이에요. 산과 바다 사이가 좁아서, 오가는 사람과 짐이 모두 이 문을 지났어요.',
  },
  {
    id: 'yurichang',
    world: 'china',
    color: 4,
    name: '북경',
    town: '유리창',
    season: '봄',
    seal: '書',
    title: '책 향기 나는 거리',
    rule: '미리 펼친 책장',
    ruleText: '세 더미의 맨 위 가게가 늘 펼쳐져 있어요. 그 가게도 바로 들이거나 계약할 수 있어요.',
    goal: 15,
    rivals: [
      { name: '서향', level: 3 },
      { name: '만복', level: 2 },
    ],
    rival: {
      title: '책 만 권을 외우는 책방 여주인',
      hello: '다음 장에 무엇이 적혔는지 아는 사람이 이기는 법이지요. 손님은 몇 장 앞까지 읽으시나요?',
      lose: '제가 못 읽은 장이 있었네요. 이 책은 선물입니다. 여백에 손님 이야기를 적어 주세요.',
      win: '책장을 서둘러 넘기셨어요. 차 한 잔 드시고, 처음부터 다시 읽어 보세요.',
    },
    arrive: '버들솜이 눈처럼 날린다. 책방과 골동 가게가 거리 끝까지 문을 열었다.',
    leave: '북쪽에서 말 탄 심부름꾼이 왔다. 열하 별궁에서 여름 잔치가 열린다고 한다.',
    path: { rule: { id: 'deeds', need: 10 }, name: '문서의 길', seal: '券', text: '계약해 둔 가게를 들여 명성 {n}점을 쌓으면 이겨요. 바로 들인 가게는 세지 않아요.', unit: '계약 명성', lesson: '먼저 읽고, 먼저 적어 두는 사람이 이긴다.' },
    task: '더미 맨 위 가게 2곳 계약하기',
    fast: 25,
    history: '유리창은 책방과 골동품 가게가 모인 북경의 거리예요. 조선에서 온 사신 일행도 이곳에서 책을 사고 글벗을 사귀었어요.',
  },
  {
    id: 'yeolha',
    world: 'china',
    color: 3,
    name: '승덕',
    town: '열하',
    season: '여름밤',
    seal: '燈',
    title: '별궁의 등불 잔치',
    rule: '등불 잔치',
    ruleText: '네 바퀴마다 잔칫날이에요. 모든 귀인이 문을 열고, 그날 줄을 대면 명성이 1점 더예요. 하대인은 옥 1개와 은자 1개를 쥐고 시작해요.',
    goal: 15,
    rivals: [{ name: '하대인', level: 4 }],
    rival: {
      title: '양주에서 온 천하의 옥 상인',
      hello: '천 리를 걸어왔다고? 발은 장하구나. 이제 눈을 보자. 이 옥 열 개 중에 진짜는 하나뿐이다.',
      lose: '…그 하나를 단번에 집는군. 오늘부터 이 자리의 주인은 자네일세.',
      win: '옥은 천 번을 갈아야 빛이 나지. 자네는 아직 백 번쯤 갈렸구먼.',
    },
    arrive: '호수에 등불 천 개가 떴다. 온 천하의 상인이 별궁 앞마당에 모였다.',
    leave: '등불이 하나둘 꺼지고 새벽이 온다. 봇짐 속에서 다섯 고장의 인장이 달그락거린다.',
    path: { rule: { id: 'slim', need: 18, cap: 7 }, name: '알짜의 길', seal: '精', text: '가게는 7곳까지만 들일 수 있어요. 그 안에서 명성 {n}점을 쌓으면 이겨요.', unit: '명성', lesson: '많이 가진 사람보다, 고른 사람이 이긴다.' },
    task: '잔칫날에 줄대기 2번',
    fast: 31,
    history: '열하에는 청나라 황실이 여름을 나던 별궁이 있었어요. 1780년 박지원이 사신 일행을 따라 이곳까지 다녀와 《열하일기》를 썼어요.',
  },
];

const ALL: Stage[] = [...STAGES, ...CHINA_STAGES];
/** 그 편의 고장 다섯 */
export const stagesOf = (world: WorldId): Stage[] => (world === 'china' ? CHINA_STAGES : STAGES);

/** 이기는 법 글 (여러 번 진 고장은 채워야 할 수가 줄어든다) */
export const pathText = (s: Stage, need = s.path.rule.need): string => s.path.text.replace('{n}', String(need));

export function stageOf(id: StageId): Stage {
  const s = ALL.find((x) => x.id === id);
  if (!s) throw new Error(`unknown stage ${id}`);
  return s;
}

/** 황해: 이 바퀴가 밀물인가 */
export const highTide = (round: number) => round % 2 === 1;

/** 전라: 이 바퀴에 가마가 열리나 */
export const kilnOpens = (round: number) => round > 1 && round % 3 === 0;

/** 심양: 이 바퀴에 눈보라가 치나 */
export const snowRound = (round: number) => round % 3 === 0;

/** 열하: 이 바퀴가 잔칫날인가 */
export const feastDay = (round: number) => round % 4 === 0;

/** 별 과제를 채웠나 (0번 자리가 나) */
export function taskDone(state: GameState, seat = 0): { have: number; need: number } {
  const p = state.players[seat];
  switch (state.stage) {
    case 'jeolla':
      return { have: p.cards.filter((id) => card(id).color === 0).length, need: 3 };
    case 'gangwon':
      return { have: p.cards.length, need: 4 };
    case 'hwanghae': {
      // 밀물(홀수 바퀴)에 같은 물산 2개를 받은 횟수
      return { have: state.log.filter((e) => e.kind === 'take' && e.seat === seat && e.gems.length === 2 && e.gems[0] === e.gems[1] && highTide(e.round ?? 0)).length, need: 3 };
    }
    case 'pyeongan':
      return { have: p.cards.filter((id) => card(id).tier === 3).length, need: 1 };
    case 'gyeonggi':
      return { have: p.cards.filter((id) => card(id).tier === 3).length, need: 2 };
    case 'chaekmun':
      return { have: state.log.filter((e) => e.kind === 'stage' && e.stage === 'chaekmun' && e.seat === seat).length, need: 3 };
    case 'simyang':
      return { have: state.log.filter((e) => e.kind === 'take' && e.seat === seat && e.gems.length === 3 && new Set(e.gems).size === 1).length, need: 3 };
    case 'sanhae':
      return { have: p.lines?.length ?? 0, need: 2 };
    case 'yurichang':
      return { have: state.log.filter((e) => e.kind === 'reserve' && e.seat === seat && e.top).length, need: 2 };
    case 'yeolha':
      return { have: state.log.filter((e) => e.kind === 'line' && e.seat === seat && feastDay(e.round ?? 0)).length, need: 2 };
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
