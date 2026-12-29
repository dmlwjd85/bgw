import { stageOf, STAGES } from '../game/journey';
import type { StageId } from '../game/types';
import type { WorldId } from '../game/worlds/types';
import { noteJourney, readJourney } from '../journeyStore';
import { rivalArt, stageArt } from './journeyView';

/**
 * 업데이트 안내 ("새 소식").
 * 전에 해 본 사람에게는 첫 화면에서 한 번 저절로 열리고, 그 뒤로는 첫 화면 오른쪽 위 단추로 다시 본다.
 * 새로 알릴 것이 생기면 NEWS 맨 앞에 한 묶음을 더한다. id가 바뀌면 다시 한 번 열린다.
 */
export interface News {
  id: string;
  date: string;
  title: string;
  items: [string, string][];
  more: string[];
  /** 위쪽 그림에 세울 고장 다섯 곳 (없으면 팔도 여정) */
  faces?: StageId[];
  /** 아래 단추가 데려갈 편 (없으면 지금 고른 편의 여정) */
  go?: { world: WorldId; label: string };
}

export const NEWS: News[] = [
  {
    id: '2026-12-29-deed',
    date: '2026년 12월 29일',
    title: '객주도 육의전 가게를 열어요',
    faces: ['gangwon', 'hwanghae', 'gyeonggi', 'simyang', 'edo'],
    items: [
      ['계약해 둔 육의전', '맨 윗줄 육의전 가게를 미리 계약해 두면, 거상이 되기 전인 객주도 들일 수 있어요. 거상은 지금처럼 바로 들여요.'],
      ['일찍 시작되는 견제', '육의전 가게를 들이면 물산 하나를 막는 금난전권이 생겨요. 이제 판 가운데부터 쓸 수 있어요.'],
      ['할 수 있는 일', '줄대기, 계약한 가게 들이기, 육의전 계약처럼 지금 할 만한 일을 화면 아래 단추로 알려 줘요.'],
      ['살 수 있는 가게', '휴대폰에서는 아직 못 쓰는 측근과 육의전이 한 줄로 접혀요. 신분이 오르면 저절로 펼쳐지고, 눌러서 미리 볼 수도 있어요.'],
      ['컴퓨터 빠르기', "'빠름'을 고르면 컴퓨터가 바로바로 두고, 남의 줄대기는 짧게 지나가요."],
      ['진 까닭', '졌을 때 이긴 사람이 무엇을 먼저 채웠는지, 나는 어디까지 왔는지 알려 줘요.'],
    ],
    more: ['거상이 되는 조건과 이기는 조건은 그대로예요.', '컴퓨터 상대도 육의전 가게를 미리 계약해요.', '중국편의 노포와 일본편의 대상점도 같은 규칙이에요.', '여정 난이도는 전과 비슷하게 맞췄어요. 개성의 송대방은 홍삼과 엽전을 1개씩만 쥐고 시작해요.', "빠르기는 첫 화면의 '컴퓨터와 목표 바꾸기'나 판 안의 ♪ 단추에서 바꿔요.", "'어려움'과 '최고수'가 오래 생각해도 화면이 멈추지 않아요."],
  },
  {
    id: '2026-12-27-voice',
    date: '2026년 12월 27일',
    title: '이야기에 목소리가 생겼어요',
    faces: ['jeolla', 'gyeonggi', 'simyang', 'yeolha', 'edo'],
    items: [
      ['세 편의 이야기', '조선편, 중국편, 일본편의 이야기를 읽어 주는 이와 등장인물 열일곱 명이 목소리로 들려줘요.'],
      ['맞수의 한마디', '판을 두는 동안 건네는 말, 이기고 졌을 때의 인사, 다시 겨루기 인사도 목소리로 나와요.'],
      ['귀인과 명사', '중국편 귀인 열두 명과 일본편 명사 열두 명이 저마다 다른 목소리로 인사해요.'],
      ['중국편과 일본편 안내', '판을 여는 말, 신분이 오를 때, 추천과 승리를 그 편에 맞는 말로 알려 줘요.'],
      ['다시 듣기', "이미 지나온 이야기는 '달인의 장부'에서 도장을 누르면 다시 들을 수 있어요."],
    ],
    more: ['장면을 누르면 말을 끊고 바로 넘어가요.', "'소리 설정'에서 말소리만 끄거나 크기를 바꿀 수 있어요.", '이미 딴 별과 도장은 그대로예요.'],
  },
  {
    id: '2026-12-26-dlc',
    date: '2026년 12월 26일',
    title: '중국편과 일본편이 열렸어요',
    faces: ['chaekmun', 'sanhae', 'yeolha', 'tsushima', 'edo'],
    go: { world: 'china', label: '중국편 보러 가기' },
    items: [
      ['중국편', '《삼십 년의 빚》 책문에서 열하까지, 사라진 은자 삼천 냥을 쫓아 청나라 장터를 누벼요. 개성을 깨면 여정이 열려요.'],
      ['일본편', '《세 나라의 장부》 쓰시마에서 에도까지, 장부의 마지막 비밀을 찾아 바다를 건너요. 열하를 깨면 여정이 열려요.'],
      ['새 승리 길', '열 고장 모두 이기는 방법과 특별한 규칙이 달라요. 뒤로 갈수록 맞수도 강해져요.'],
      ['새 실력자들', '대신과 명인 스물네 명이 새로 나와요. 줄 대는 방식과 만나 주는 때가 저마다 달라요.'],
      ['대행수의 달인', '세 편의 도장 열다섯 개를 모두 모으면 마지막 장면이 기다려요.'],
    ],
    more: ['첫 화면에서 조선편, 중국편, 일본편을 골라요.', '기본 규칙은 조선편과 같아요. 물산과 그림, 음악은 그 나라 것으로 바뀌어요.', '중국편과 일본편은 혼자 하기 전용이에요.', '이미 딴 별과 도장은 그대로예요.', '맨 위 카드 더미의 글자가 액자 밖으로 잘리던 것을 고쳤어요.'],
  },
  {
    id: '2026-12-26',
    date: '2026년 12월 26일',
    title: '팔도 여정이 한 편의 영화가 됐어요',
    items: [
      ['빈 장부', '떠돌이 노인이 남긴 빈 장부. 도장을 모으며 삼십 년 전의 비밀을 따라가는 다섯 막짜리 이야기예요.'],
      ['고장마다 다른 승리 길', '이제 고장마다 이기는 방법이 달라요. 가게를 고루 갖추거나, 납품하거나, 줄을 대거나, 엽전을 벌어 맞수보다 먼저 닿으세요.'],
      ['달인의 장부', '그 고장의 길로 이기면 도장과 비법이 하나씩 남아요.'],
      ['측근 줄대기', '측근마다 줄 대는 방식과 만나 주는 때가 달라졌어요. 초상 아래 꼬리표를 보세요.'],
      ['맞수의 한마디', '판을 두는 동안 맞수가 말을 걸어요. 나와 맞수가 얼마나 왔는지 막대로 보여요.'],
    ],
    more: ['맞수가 먼저 닿아도 내게 마지막 한 차례가 남아요.', '같은 고장에서 세 번 지면 맞수가 약해지고, 채워야 할 수도 조금 줄어요.', '이미 딴 별과 도장은 그대로예요.', "끝난 판의 '객주이 됨' 같은 틀린 글자를 고쳤어요."],
  },
  {
    id: '2026-12-25',
    date: '2026년 12월 25일',
    title: '팔도 여정이 열렸어요',
    items: [
      ['팔도 여정', '강진에서 개성까지, 이름난 상인 다섯과 차례로 겨뤄요. 도마다 풍경과 규칙이 달라요.'],
      ['납품 의뢰', '의뢰서에 적힌 물산 3개를 갖다 주면 명성 1점과 엽전 1개를 받아요.'],
      ['보부상 발품', '보부상일 때는 서로 다른 물산을 3개까지 받아요.'],
      ['소문 퍼뜨리기', '명성이 가장 낮은 사람이 다음 장날을 두 장 중에서 골라요.'],
      ['금난전권', '육의전 가게를 들이면 물산 하나를 내 차례가 돌아올 때까지 남들이 못 받게 막아요.'],
      ['이어하기', '혼자 하던 판은 껐다 켜도 첫 화면에서 이어서 할 수 있어요.'],
    ],
    more: ["컴퓨터 '어려움'이 물산을 덜 낭비해서 전보다 세졌어요.", '휴대폰에서는 물산 창고와 할 일 단추가 늘 화면 아래에 있어요.', '현판 네 가지와 측근 값을 고르게 맞췄어요.', "새 규칙은 '배워 보기'에서 한 수씩 익힐 수 있어요."],
  },
];

const KEY = 'dhs-news-seen';

/** 아직 안 본 소식이 있는지 */
export function newsUnread(): boolean {
  try {
    return localStorage.getItem(KEY) !== NEWS[0].id && readJourney().news !== NEWS[0].id;
  } catch {
    return false; // 저장이 안 되는 곳에서는 켤 때마다 뜨지 않게
  }
}

export function markNewsSeen() {
  try {
    localStorage.setItem(KEY, NEWS[0].id);
  } catch {
    /* 저장이 안 되면 그냥 닫기만 */
  }
  noteJourney({ news: NEWS[0].id });
}

/** 첫 화면 오른쪽 위 단추 */
export function newsButton(): string {
  const fresh = newsUnread();
  return `<button class="news-link${fresh ? ' fresh' : ''}" data-act="news" aria-label="새 소식${fresh ? ' (안 본 소식 있음)' : ''}">새 소식</button>`;
}

export function newsSheet(): string {
  const n = NEWS[0];
  const faces = (n.faces ? n.faces.map(stageOf) : STAGES).map((s) => `<span style="--art:url('${stageArt(s.id)}')"><img src="${rivalArt(s.id)}" alt="" /><b>${s.town}</b></span>`).join('');
  return `<div class="veil" data-act="news-close"></div><div class="sheet news" role="dialog" aria-label="새 소식">
    <div class="news-art" aria-hidden="true">${faces}</div>
    <div><p class="news-date">${n.date} 업데이트</p><h2 class="sheet-title">${n.title}</h2></div>
    <dl class="news-list">${n.items.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>
    <ul class="news-more">${n.more.map((m) => `<li>${m}</li>`).join('')}</ul>
    <div class="sheet-btns"><button class="btn go" data-act="news-journey">${n.go?.label ?? '팔도 여정 보러 가기'}</button><button class="btn ghost" data-act="news-close">닫기</button></div>
  </div>`;
}
