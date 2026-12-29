import { card } from './cards';
import type { BotLevel, Color, GameState, StageId } from './types';
import type { PathRule } from './paths';
import type { WorldId } from './worlds/types';

/**
 * 여정 (혼자 하기): 편마다 다섯 고장을 차례로 돌며 그 고장의 이름난 상인과 겨룬다.
 * 본편은 팔도 여정(조선), 확장편은 연행길 여정(중국)과 뱃길 여정(일본). 고장마다 계절과 특별 규칙이 하나씩.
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
    ruleText: '송대방은 홍삼 1개와 엽전 1개를 이미 쥐고 시작해요. 그동안 모은 노잣돈으로 일대일로 맞서세요.',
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
    path: { rule: { id: 'crown', need: 15 }, name: '대행수의 길', seal: '大', text: '거상이 되어 육의전 가게 1곳과 측근 2명을 갖추고, 맞수보다 앞서 명성 15점으로 추천을 받으면 이겨요.', unit: '명성', lesson: '네 가지 길을 함께 걷는 사람이 대행수다.' },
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

/** 확장편: 뱃길 여정 (일본, 에도 시대 중엽) */
export const JAPAN_STAGES: Stage[] = [
  {
    id: 'tsushima',
    world: 'japan',
    color: 0,
    name: '쓰시마',
    town: '이즈하라',
    season: '이른 봄',
    seal: '風',
    title: '바람을 기다리는 항구',
    rule: '순풍',
    ruleText: '세 바퀴마다 순풍이 불어요. 그 바퀴엔 모두가 차례를 두 번씩 이어서 두어요.',
    goal: 14,
    rivals: [{ name: '하루', level: 3 }],
    rival: {
      title: '검은 돛배를 모는 젊은 선장',
      hello: '이 배를 탈 사람은 바람보다 앞서야 해요. 먼저 갈 자신 있어요?',
      lose: '와, 진짜 앞질러 버렸네! 좋아요, 이 배의 가장 앞자리는 손님 거예요.',
      win: '바람을 놓쳤네요? 괜찮아요. 바람은 사흘에 한 번은 꼭 돌아와요.',
    },
    arrive: '동백꽃이 바다 위로 진다. 검은 돛배가 등불 하나를 달고 안개 속 부두에 닿는다.',
    leave: '돛이 부풀었다. 섬과 섬 사이로 잔잔한 안쪽 바다가 열린다.',
    path: { rule: { id: 'lead', need: 5 }, name: '앞바람의 길', seal: '先', text: '명성에서 하루를 {n}점 앞지르면 이겨요. 많이 쌓는 것보다 차이를 벌리는 게 중요해요.', unit: '앞선 명성', lesson: '한 걸음 앞선 사람에게는 바람도 편을 든다.' },
    task: '순풍 바퀴에 가게 3곳 들이기',
    fast: 24,
    history: '쓰시마는 조선과 일본 사이의 외교와 장사를 이어 주던 섬이에요. 오랫동안 끊겼던 사신의 길이 1607년에 다시 열린 뒤, 조선 통신사의 배도 이 섬에 먼저 들렀어요.',
  },
  {
    id: 'tomo',
    world: 'japan',
    color: 3,
    name: '빈고',
    town: '도모노우라',
    season: '초여름',
    seal: '宴',
    title: '물때를 기다리는 잔칫상',
    rule: '함께 먹는 상',
    ruleText: '차례에 서로 다른 물산 3개를 잔칫상에 올릴 수 있어요. 명성 1점을 얻고, 처음 고른 물산은 옆 사람이 받아요.',
    goal: 15,
    rivals: [{ name: '겐타', level: 3 }],
    rival: {
      title: '글씨를 모으는 술도가 주인',
      hello: '물때가 바뀔 때까지 배는 못 떠나오. 그동안 상이나 한번 차려 보시구려.',
      lose: '하하, 온 부두가 배부르게 먹었소! 이런 상은 삼십 년 만이구먼.',
      win: '상이 아직 헐렁하구려. 우리 집 솥은 크니, 다시 채워 보시오.',
    },
    arrive: '쪽빛 바다에 작은 섬들이 떠 있다. 언덕 위 누각에서 밥 짓는 냄새가 내려온다.',
    leave: '물때가 바뀌었다. 부두 사람들이 모두 나와 손을 흔든다. 배는 오사카로 간다.',
    path: { rule: { id: 'share', need: 10 }, name: '나눔의 길', seal: '分', text: '서로 다른 물산 3개를 잔칫상에 올려, 모두 {n}번 나누면 이겨요. 처음 고른 물산은 겐타가 받아요.', unit: '나눔', lesson: '나누어 준 것은 사라지지 않고 길이 된다.' },
    task: '납품 의뢰도 2번 채우기',
    fast: 22,
    history: '도모노우라는 물때를 기다리던 항구예요. 조선 통신사가 묵던 누각 대조루가 지금도 남아 있고, 1711년 이방언은 그 경치를 “일동 제일형승”이라고 적었어요.',
  },
  {
    id: 'osaka',
    world: 'japan',
    color: 1,
    name: '셋쓰',
    town: '오사카',
    season: '한여름 밤',
    seal: '市',
    title: '간판이 잠들지 않는 거리',
    rule: '시세판',
    ruleText: '바퀴마다 물산 하나는 오르고 하나는 내려요. 오른 물산은 1개만 팔아도 동전 1개, 내린 물산은 못 팔아요. 다음 바퀴 시세도 미리 보여요.',
    goal: 15,
    rivals: [
      { name: '나미', level: 3 },
      { name: '진금수', level: 2 },
    ],
    rival: {
      title: '주판보다 빠른 도매상의 딸',
      hello: '쌀 한 톨, 동전 한 닢까지 셈이 맞아야 잠이 와요. 손님 장부는 셈이 맞나요?',
      lose: '…한 알이 남네요. 처음이에요, 제 셈이 틀린 건. 기분이 나쁘지 않아서 더 이상해요.',
      win: '셈은 거짓말을 안 해요. 손님 간판이 두 개 모자랐어요. 다시 세어 볼까요?',
    },
    arrive: '운하마다 등불을 단 배가 지나간다. 다리 양쪽으로 간판이 하늘을 가리도록 걸렸다.',
    leave: '밤하늘에 불꽃이 피었다 진다. 강을 거슬러 오르면 옛 도읍 교토다.',
    path: { rule: { id: 'signs', need: 9 }, name: '간판의 길', seal: '額', text: '현판이 달린 가게를 {n}곳 들이면 이겨요. 카드에 붙은 여관·부두·전당포·축제 이름표가 현판이에요.', unit: '현판 가게', lesson: '이름을 거는 순간, 가게는 힘을 갖는다.' },
    task: '오른 물산 팔기 3번',
    fast: 24,
    history: '오사카에는 온 나라의 쌀이 모이는 큰 시장이 있었어요. 쌀값이 정해지면 산마루마다 깃발을 흔들어 먼 고을까지 알렸다고 해요.',
  },
  {
    id: 'kyoto',
    world: 'japan',
    color: 2,
    name: '야마시로',
    town: '교토',
    season: '가을',
    seal: '織',
    title: '베틀 소리 나는 골목',
    rule: '단골집',
    ruleText: '색마다 첫 가게는 물산이 1개 더 들고, 둘째 가게부터는 단골이라 1개씩 덜 들어요.',
    goal: 15,
    rivals: [{ name: '기쿠', level: 3 }],
    rival: {
      title: '삼대째 베를 짜는 골목의 어른',
      hello: '처음 온 손님에게는 문을 반만 열지. 섭섭해 말게. 두 번째 오면 활짝 열어 줄 테니.',
      lose: '빈손으로 왔는데 문이 다 열리는구나. 그게 단골이란다. 이제 여기도 네 집이야.',
      win: '실이 엉켰구나. 엉킨 실은 잡아당기지 말고, 처음부터 천천히 풀어 보렴.',
    },
    arrive: '단풍잎이 좁은 골목에 쌓인다. 창문마다 베틀 소리가 달각달각 박자를 맞춘다.',
    leave: '첫눈이 올 것 같은 하늘이다. 동쪽으로 난 큰길을 따라가면, 그 끝이 에도다.',
    path: { rule: { id: 'free', need: 10 }, name: '빈손의 길', seal: '空', text: '물산도 동전도 내지 않고 가게를 {n}곳 들이면 이겨요. 가게가 쌓이면 값이 깎여서 빈손으로도 들일 수 있어요.', unit: '빈손 가게', lesson: '잘 쌓아 온 사람은 빈손으로도 문을 연다.' },
    task: '같은 색 가게 4곳 들이기',
    fast: 28,
    history: '교토의 니시진은 비단을 짜는 집들이 모인 거리예요. 여러 집이 실 꼬기, 물들이기, 짜기를 나누어 맡아 한 필의 천을 함께 만들었어요.',
  },
  {
    id: 'edo',
    world: 'japan',
    color: 4,
    name: '무사시',
    town: '에도',
    season: '겨울 새벽',
    seal: '橋',
    title: '모든 길이 만나는 다리',
    rule: '붐비는 다리 앞',
    ruleText: '가게가 하나 팔릴 때마다 같은 줄 맨 왼쪽 가게도 팔려 나가고 새 가게가 깔려요. 물산 나누기도 할 수 있어요. 가네야는 무쇠솥 1개와 동전 1개를 쥐고 시작해요.',
    goal: 15,
    rivals: [{ name: '가네야', level: 4 }],
    rival: {
      title: '큰 다리 앞을 지키는 이름 없는 거상',
      hello: '여기까지 온 사람은 네가 처음이다. 열네 가지 길을 걸었다지? 어디, 내 앞에서 다시 걸어 보아라.',
      lose: '…됐다. 이제 이 장부는 다 찼다. 삼십 년 만에 다리가 가볍구나.',
      win: '하나의 길만 믿으면 다리에서 떨어진다. 다시 걸어오너라. 나는 여기 있을 테니.',
    },
    arrive: '새벽안개 너머로 커다란 나무다리가 떠오른다. 다섯 갈래 큰길이 모두 이 다리에서 시작된다.',
    leave: '해가 떠오르자 다리 위로 사람들이 쏟아져 나온다. 봇짐 속 장부가 처음으로 묵직하다.',
    path: { rule: { id: 'master', need: 9 }, name: '달인의 길', seal: '達', text: '지금까지 걸어온 열네 가지 길을 조금씩 다시 밟아요. 그 가운데 {n}가지를 채우면 이겨요.', unit: '다시 밟은 길', lesson: '모든 길을 걸어 본 사람에게는, 정해진 길이 없다.' },
    task: '세금을 한 번도 안 내기',
    fast: 28,
    history: '에도의 니혼바시는 온 나라로 뻗는 다섯 큰길이 시작되는 다리였어요. 그 앞에는 큰 가게와 어시장이 늘어섰어요. 에도는 오늘날의 도쿄예요.',
  },
];

const ALL: Stage[] = [...STAGES, ...CHINA_STAGES, ...JAPAN_STAGES];
/** 그 편의 고장 다섯 */
export const stagesOf = (world: WorldId): Stage[] => (world === 'china' ? CHINA_STAGES : world === 'japan' ? JAPAN_STAGES : STAGES);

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

/** 쓰시마: 이 바퀴에 순풍이 부나 */
export const windRound = (round: number) => round % 3 === 0;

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
    case 'tsushima':
      return { have: state.log.filter((e) => e.kind === 'buy' && e.seat === seat && windRound(e.round ?? 0)).length, need: 3 };
    case 'tomo':
      return { have: p.orders ?? 0, need: 2 };
    case 'osaka':
      return { have: state.log.filter((e) => e.kind === 'sell' && e.seat === seat && e.up).length, need: 3 };
    case 'kyoto':
      return { have: Math.max(...[0, 1, 2, 3, 4].map((c) => p.cards.filter((id) => card(id).color === c).length)), need: 4 };
    case 'edo':
      return { have: state.log.some((e) => e.kind === 'tax' && e.seat === seat) ? 0 : 1, need: 1 };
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
