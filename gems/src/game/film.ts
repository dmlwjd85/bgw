import type { StageId } from './types';
import type { WorldId } from './worlds/types';

/**
 * 여정을 한 편의 영화로: 제목 → 다섯 막 → 결말 → 뒷이야기(다음 편 예고).
 * 세 편을 꿰는 물건은 '빈 장부'. 도장 칸 열다섯 개가 비어 있고, 고장의 길로 이기면 도장과 함께 비법 한 줄이 떠오른다.
 */

/** 장면에 걸 그림. rival: 그 고장 맞수 · stage: 풍경만 · hero: 나(신분 그림) · 나머지는 film/ 그림 */
export type ShotArt = 'rival' | 'stage' | 'hero' | 'ledger' | 'elder' | 'three' | 'rice' | 'ship' | 'gate';

export interface Shot {
  art: ShotArt;
  herald: string;
  name: string;
  seal: string;
  title: string;
  line: string;
  story?: string;
}

/** 판을 두는 동안 맞수가 건네는 말 (화면 아래 자막) */
export interface Beats {
  /** 내가 길의 반을 왔을 때 */
  half: string;
  /** 맞수가 앞서 갈 때 */
  lead: string;
  /** 내가 한 걸음 남았을 때 */
  near: string;
  /** 맞수가 추천을 받아 내게 한 차례만 남았을 때 */
  last: string;
}

export interface Act {
  /** 막의 이름 */
  name: string;
  /** 도착하고 나서, 승부 앞의 이야기 */
  open: Shot;
  beats: Beats;
  /** 처음 이겼을 때, 도장을 받으며 밝혀지는 것 */
  close: Shot;
}

export interface Film {
  no: string;
  title: string;
  /** 포스터 한 줄 */
  tag: string;
  prologue: Shot[];
  ending: Shot[];
  /** 자막이 다 올라간 뒤 */
  after: Shot;
}

export const FILMS: Partial<Record<WorldId, Film>> = {
  joseon: {
    no: '첫째 편',
    title: '빈 장부',
    tag: '봇짐 하나, 빈 장부 한 권',
    prologue: [
      { art: 'elder', herald: '비 오는 주막', name: '떠돌이 노인', seal: '粥', title: '죽 한 그릇', line: '열이 펄펄 끓는 노인이 문간에 쓰러져 있었다. 나는 하나 남은 죽 그릇을 노인 앞으로 밀어 놓았다.' },
      { art: 'ledger', herald: '이튿날 아침', name: '빈 장부', seal: '簿', title: '두고 간 것', line: '노인은 떠나고 낡은 장부 한 권만 남았다. 첫 줄에 이렇게 적혀 있다. “빚, 죽 한 그릇. 반드시 갚겠소.”' },
      { art: 'ledger', herald: '첫째 편', name: '빈 장부', seal: '路', title: '도장 칸 열다섯 개', line: '나머지는 모두 빈칸이다. 도장 찍을 자리만 열다섯 개. 첫 칸 아래 희미한 두 글자, 강진.', story: '다섯 도의 도장을 모으러 떠나요' },
    ],
    ending: [
      { art: 'stage', herald: '여정의 끝', name: '한양', seal: '京', title: '숭례문을 지나 육의전으로', line: '다섯 도의 도장을 내보이자 문지기가 길을 비켰다. 멀리 운종가의 등불이 하나둘 켜진다.', story: '다섯 도를 모두 지났어요' },
      { art: 'hero', herald: '팔도 여정을 마치다', name: '대행수', seal: '行', title: '봇짐 하나로 시작한 사람', line: '봇짐장수가 육의전의 주인이 되었다. 그런데 장부에는 아직 열 칸이 비어 있다.' },
    ],
    after: { art: 'gate', herald: '그날 밤, 압록강 너머', name: '버드나무 문', seal: '門', title: '등불을 든 심부름꾼', line: '“빈 장부를 든 조선 사람이 온다고? 어서 열하로 말을 달려라. 하대인께서 삼십 년을 기다리셨다.”', story: '둘째 편으로 이어집니다' },
  },
  china: {
    no: '둘째 편',
    title: '삼십 년의 빚',
    tag: '압록강 너머, 사라진 은자 삼천 냥',
    prologue: [
      { art: 'three', herald: '삼십 년 전', name: '세 친구', seal: '友', title: '장부 한 권을 함께 쓰던 날', line: '조선의 송백, 양주의 하대인, 그리고 배를 몰던 한 사람. 셋은 세 나라를 잇는 장터를 열기로 했다.' },
      { art: 'ledger', herald: '둘째 편', name: '삼십 년의 빚', seal: '債', title: '송백은 왜 사라졌나', line: '송백은 셋이 모은 은자 삼천 냥과 함께 사라졌다. 그 까닭을 아는 사람을 찾아, 나는 사신단 짐수레 끝에 봇짐을 얹었다.', story: '책문에서 열하까지, 다섯 고장으로 떠나요' },
    ],
    ending: [
      { art: 'stage', herald: '여정의 끝', name: '열하', seal: '衡', title: '저울 위에 올린 것', line: '저울 한쪽에 은자 삼천 냥을, 다른 쪽에 이름 삼백 개가 적힌 종이를 올렸다. 저울은 종이 쪽으로 기울었다. 그날의 밥 한 그릇이, 비 오는 주막의 죽 한 그릇으로 돌아온 것이다.', story: '다섯 고장을 모두 지났어요' },
      { art: 'hero', herald: '연행길을 마치다', name: '천하거상', seal: '天', title: '봇짐 하나로 압록강을 건넌 사람', line: '하대인이 호수에 등불 세 개를 띄웠다. 송백, 하대인, 그리고 이름을 적지 않은 하나.' },
    ],
    after: { art: 'ship', herald: '그 무렵, 부산 앞바다', name: '검은 돛', seal: '海', title: '마지막 다섯 칸', line: '안개 속에서 등불 하나를 단 배가 다가온다. 뱃머리에 선 사람이 장부의 셋째 장을 들어 보인다.', story: '셋째 편으로 이어집니다' },
  },
};

export const ACTS: Record<StageId, Act> = {
  jeolla: {
    name: '첫 도장',
    open: { art: 'rival', herald: '가마 앞', name: '연화', seal: '具', title: '할아버지의 당부', line: '그 장부…! 할아버지가 그러셨어요. 빈 장부를 든 사람이 오거든 솜씨부터 보고 도장을 찍어 주라고.' },
    beats: { half: '어머, 벌써 반이나 갖췄어요? 눈썰미가 좋으시네요.', lead: '제 가마가 먼저 달아올랐어요. 서두르셔야겠는걸요?', near: '한 곳만 남았네요. 저도 이제 웃고만 있을 순 없어요!', last: '제가 먼저 추천을 받았어요. 손님께 남은 건 한 차례!' },
    close: { art: 'ledger', herald: '첫째 도장', name: '구색의 길', seal: '具', title: '종이에서 떠오른 글자', line: '도장을 찍자 빈 종이에 글자가 번져 나왔다. 연화가 속삭인다. “삼십 년 전, 이 장부를 든 젊은이가 셋이었대요.”' },
  },
  gangwon: {
    name: '고개의 약속',
    open: { art: 'rival', herald: '고갯마루 주막', name: '산돌', seal: '信', title: '비를 긋는 사이', line: '세 젊은이? 보고말고. 하나는 조선 사람, 둘은 말씨가 달랐소. 비가 이렇게 오던 날, 짐 하나를 셋이 나눠 지고 넘었지.' },
    beats: { half: '약속을 벌써 이만큼 지켰소? 발만 빠른 줄 알았더니.', lead: '나는 고개를 거의 넘었소. 뒤에서 땀 흘리는 소리가 들리는구먼.', near: '하나만 더 갖다주면 끝이라고? 거참, 빗길에 잘도 뛰는구려!', last: '나는 다 왔소. 자네는 딱 한 차례 남았네그려.' },
    close: { art: 'ledger', herald: '둘째 도장', name: '약속의 길', seal: '信', title: '장부의 주인', line: '산돌이 장부 귀퉁이를 문질렀다. “여기 이름이 있구먼. 송백. 셋 가운데 조선 사람 이름이 송백이었소.”' },
  },
  hwanghae: {
    name: '달밤의 귀띔',
    open: { art: 'rival', herald: '달빛 아래', name: '묵재', seal: '人', title: '먹 냄새', line: '이 글씨의 먹은 우리 집 것이오. 조심하시오. 개성 송대방이 이 장부를 찾는다고, 포구마다 사람을 풀었소.' },
    beats: { half: '문을 두 번이나 열었소? 사람 보는 눈이 있구려.', lead: '내 붓은 벌써 마지막 줄을 쓰고 있소.', near: '한 사람만 더 만나면 끝이라…. 달이 그대 편인가 보오.', last: '나는 마침표를 찍었소. 그대의 한 획이 남았소이다.' },
    close: { art: 'ledger', herald: '셋째 도장', name: '사람의 길', seal: '人', title: '지워진 줄', line: '달빛에 비추자 긁어낸 자국이 보였다. “은자 삼천 냥.” 묵재가 낮게 말했다. “누군가 이 줄을 숨기고 싶었던 게요.”' },
  },
  pyeongan: {
    name: '금으로 못 사는 것',
    open: { art: 'rival', herald: '대장간 불빛', name: '쇠돌', seal: '流', title: '송대방이 보낸 사람', line: '송대방 사람이 다녀갔네. 그 장부를 넘기면 봇짐을 금으로 채워 준다더군. 어쩔 텐가? …고개를 젓는구먼. 마음에 들었어!' },
    beats: { half: '물건이 자네 손에서 물처럼 흐르는구먼!', lead: '내 망치가 먼저 끝나겠는데? 더 두드려 보게!', near: '크하, 엽전 소리가 여기까지 들리네! 조금만 더 벌면 끝이야?', last: '나는 다 두드렸네! 자네 차례는 이제 한 번이야!' },
    close: { art: 'ledger', herald: '넷째 도장', name: '흐름의 길', seal: '流', title: '사라진 삼천 냥', line: '쇠돌이 불빛에 장부를 비췄다. “송백이 삼천 냥을 들고 사라졌다…. 그런데 빈 장부는 왜 자네한테 줬을까?”' },
  },
  gyeonggi: {
    name: '형의 장부',
    open: { art: 'rival', herald: '송상의 안채', name: '송대방', seal: '大', title: '삼십 년 묵은 이름', line: '송백은 내 형님일세. 형님이 삼천 냥과 사라진 뒤, 그 빚을 내가 평생 갚았네. 그 장부, 이기거든 가져가게.' },
    beats: { half: '…제법이군. 형님도 그 나이에 그런 눈을 하고 있었지.', lead: '내 장부는 빈칸이 없네. 자네 것과는 다르지.', near: '흔들리는 건 내 손인가, 촛불인가.', last: '추천장은 내게 왔네. 마지막 한 수, 두어 보게.' },
    close: { art: 'three', herald: '다섯째 도장', name: '대행수의 길', seal: '大', title: '등잔불에 비친 쪽지', line: '표지 안쪽에서 쪽지가 나왔다. “아우야, 미안하다. 열하의 하대인을 찾아가 다오.” 송대방은 오래 등을 돌리고 서 있었다.' },
  },
  chaekmun: {
    name: '버드나무 문',
    open: { art: 'rival', herald: '문턱에서', name: '진금수', seal: '專', title: '길잡이를 건 내기', line: '하대인을 찾아요? 천하의 옥 상인을? 하하! 좋아요, 저를 이기면 열하까지 길잡이가 되어 드리죠.' },
    beats: { half: '한 가지만 파시네요? 저는 심심해서 그렇게 못 해요.', lead: '제 비단이 먼저 펄럭이겠는데요?', near: '하나만 더요? 잠깐만요, 저 아직 웃는 중인데!', last: '추천은 제가 받았어요! 형씨는 한 번 남았고요.' },
    close: { art: 'ledger', herald: '여섯째 도장', name: '한 우물의 길', seal: '專', title: '떠들썩한 길동무', line: '“졌네, 졌어! 그럼 저도 짐을 싸야겠네요.” 진금수가 비단 한 필을 어깨에 메고 앞장섰다.' },
  },
  simyang: {
    name: '사라진 상단',
    open: { art: 'rival', herald: '눈 내리는 벌판', name: '왕수련', seal: '速', title: '그 이름을 꺼내지 마', line: '송백? 그 이름을 함부로 꺼내지 마. 삼십 년 전, 그 사람을 믿은 우리 아버지 상단이 이 벌판에서 흩어졌어.' },
    beats: { half: '빠른데? 눈보다 먼저 가겠어.', lead: '바퀴 소리 들려? 내 수레가 앞이야.', near: '설마 눈이 막기 전에 닿는 거야?', last: '눈이 길을 덮는다. 한 번이야, 딱 한 번!' },
    close: { art: 'ledger', herald: '일곱째 도장', name: '바람의 길', seal: '速', title: '밥값이 적힌 이름들', line: '왕수련이 장부를 한참 들여다보았다. “이상해. 도망치는 사람은 이름을 지워. 이 사람은 이름마다 밥값을 적어 놨어.”' },
  },
  sanhae: {
    name: '열리지 않은 창고',
    open: { art: 'rival', herald: '관문 창고', name: '오장문', seal: '關', title: '주인 없는 짐', line: '이 창고에 삼십 년 묵은 짐이 하나 있습니다. 보낸 이 송백, 받을 이 하대인. 문을 여는 값은 승부로 받지요.' },
    beats: { half: '큰 문 하나를 지나셨군요. 값을 올릴까 봅니다.', lead: '자물쇠는 아직 제 손에 있습니다.', near: '마지막 문 앞이라니. 열쇠가 다 떨리는군요.', last: '저는 문을 닫습니다. 들어오시려면 지금뿐입니다.' },
    close: { art: 'rice', herald: '여덟째 도장', name: '큰 문의 길', seal: '關', title: '은자 대신 볍씨', line: '상자에는 은자가 없었다. 볍씨 한 자루, 그리고 이름 삼백 개가 적힌 종이. 바람이 종이를 흔들었다.' },
  },
  yurichang: {
    name: '이름 없는 상인',
    open: { art: 'rival', herald: '책 만 권 사이', name: '서향', seal: '券', title: '어느 책에도 없는 줄', line: '이름 삼백 개요? 본 적이 있어요. 큰물이 났던 해의 기록이지요. 저를 이기시면 그 책을 찾아 드릴게요.' },
    beats: { half: '남보다 두 장은 앞서 읽고 계시네요.', lead: '저는 벌써 마지막 장을 펴 두었어요.', near: '한 장 남았군요. 저도 그 끝이 궁금해졌어요.', last: '제 책은 끝났어요. 손님께는 여백이 한 줄 남았고요.' },
    close: { art: 'rice', herald: '아홉째 도장', name: '문서의 길', seal: '券', title: '큰물이 났던 해', line: '서향이 낡은 책을 폈다. “이름을 밝히지 않은 조선 상인이 은자 삼천 냥어치 쌀을 풀어 세 고을을 먹였다.” 아무도 말을 하지 못했다.' },
  },
  yeolha: {
    name: '등불 아래의 저울',
    open: { art: 'rival', herald: '별궁의 등불 아래', name: '하대인', seal: '精', title: '삼십 년을 기다린 사람', line: '송백이 보냈느냐? 나는 그자를 삼십 년 동안 미워했다. 변명은 듣지 않겠다. 장사꾼이면 장사로 말하거라.' },
    beats: { half: '고르는 손이 닮았구나. …누구를 닮았는지는 묻지 마라.', lead: '욕심을 버리지 못하면 옥을 못 본다.', near: '그 하나를 보았느냐. 그래, 그 눈이다.', last: '내 저울은 멈췄다. 네 것을 올려 보아라.' },
    close: { art: 'rice', herald: '열째 도장', name: '알짜의 길', seal: '精', title: '미워한 게 아니라', line: '이름 삼백 개를 다 읽고 하대인이 웃었다. 울었는지도 모른다. “바보 같은 친구. 한마디면 될 것을. 나는 미워한 게 아니라 기다린 거였군.”' },
  },
};

export const filmOf = (world: WorldId): Film | null => FILMS[world] ?? null;
export const actOf = (id: StageId): Act => ACTS[id];
