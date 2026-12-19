/**
 * 직업 소개: 어느 화면에서든 '직업 소개'를 누르면 직업별 설명 창이 뜬다.
 * 화면을 다시 그려도 사라지지 않게 body에 따로 붙인다.
 */
import { esc } from './text';
import { withGun } from './gun-icon';

interface Card {
  icon: string;
  name: string;
  team: '마피아 편' | '시민 편' | '특별';
  what: string;
  night: string;
  tip: string;
}

const CARDS: Card[] = [
  { icon: '🔫', name: '마피아', team: '마피아 편', what: '같은 편 마피아가 누구인지 압니다. 시민 수만큼 살아남으면 이겨요.', night: '마피아끼리 한 명을 골라 데려갑니다. 의견이 갈리면 그중 하나가 무작위로 정해져요.', tip: '낮에는 시민인 척! 한 판에 한 번, 낮에 뒷조사로 한 사람의 진짜 직업을 몰래 알아낼 수 있어요.' },
  { icon: '🎩', name: '대부', team: '마피아 편', what: '마피아가 3명 이상이면 그중 한 명이 저절로 대부가 됩니다.', night: '다른 마피아와 똑같이 고릅니다.', tip: '경찰이 조사하면 시민으로 나와요. 하지만 탐정은 속일 수 없어요.' },
  { icon: '🔍', name: '경찰', team: '시민 편', what: '밤마다 한 명이 마피아인지 아닌지 알아냅니다.', night: '조사할 사람을 고르면 바로 결과가 나와요.', tip: '너무 일찍 밝히면 마피아가 노려요. 확실한 결과가 나왔을 때 밝히세요.' },
  { icon: '💉', name: '의사', team: '시민 편', what: '밤마다 한 명을 마피아에게서 지켜 줍니다.', night: '지킬 사람을 고릅니다. 같은 사람을 이틀 연속 지킬 수는 없어요.', tip: '자기 자신도 지킬 수 있어요. 경찰이라고 밝힌 사람을 지켜 주면 좋아요.' },
  { icon: '⚖️', name: '변호사', team: '시민 편', what: '투표로 쫓겨나려는 사람을 한 판에 한 번, 최후의 변론으로 살립니다.', night: '시민처럼 의심 가는 사람을 고릅니다.', tip: '자기 자신이 쫓겨날 때도 쓸 수 있어요. 아끼다가 놓치지 마세요.' },
  { icon: '🕵️', name: '탐정', team: '시민 편', what: '밤마다 두 사람을 골라 같은 편인지 다른 편인지만 알아냅니다.', night: '두 사람을 차례로 누르고 확인해요. 결과는 직업 카드의 탐정 수첩에 쌓여요.', tip: '"다른 편"이면 둘 중 한 명은 마피아예요. 대부도 탐정은 못 속여요.' },
  { icon: '🔥', name: '복수의 화신', team: '시민 편', what: '마을에서 사라질 때 3초 안에 한 명을 골라 함께 데려갈 수 있습니다.', night: '시민처럼 의심 가는 사람을 고릅니다.', tip: '정체를 밝히면 마피아가 함부로 못 건드려요. 3초는 짧으니 미리 정해 두세요.' },
  { icon: '🙂', name: '시민', team: '시민 편', what: '특별한 능력은 없지만, 투표로 마피아를 찾아내는 주인공입니다.', night: '의심 가는 사람을 고릅니다. 결과에는 쓰이지 않지만, 모두가 폰을 보게 해 누가 직업이 있는지 숨겨 줘요.', tip: '말과 표를 잘 기억하세요. 말 바꾸는 사람이 수상해요.' },
  { icon: '💕', name: '연인', team: '특별', what: '두 사람이 연인으로 이어집니다. 한 명이 떠나면 다른 한 명도 슬픔에 떠나요.', night: '원래 직업대로 행동합니다.', tip: '마피아와 시민이 연인이 될 수도 있어요. 서로를 지켜 주세요.' },
];

export function rolesGuideButtonHtml(classic = false): string {
  return `<button type="button" class="roles-guide-open" data-act="roles-guide" data-classic="${classic}" aria-label="직업 소개">직업 소개</button>`;
}

function guideHtml(classic: boolean): string {
  const roles = classic ? CARDS.filter(c => ['마피아', '경찰', '의사', '시민'].includes(c.name)) : CARDS;
  const cards = roles.map(
    (c) => `<article class="rg-card is-${c.team === '마피아 편' ? 'mafia' : c.team === '시민 편' ? 'town' : 'other'}">
      <header><span class="rg-icon" aria-hidden="true">${withGun(c.icon)}</span><h3>${esc(c.name)}</h3><em>${esc(c.team)}</em></header>
      <p>${esc(c.what)}</p>
      <dl><dt>밤에</dt><dd>${esc(c.night)}</dd><dt>요령</dt><dd>${esc(classic && c.name === '마피아' ? '낮에는 시민처럼 함께 추리하고 밤에는 동료와 의견을 맞춰요.' : c.tip)}</dd></dl>
    </article>`,
  ).join('');
  return `<div class="rg-sheet" role="document">
      <header class="rg-head"><h2>직업 소개</h2><button type="button" class="tiny" data-act="roles-guide-close" aria-label="직업 소개 닫기">×</button></header>
      <p class="rg-lead">낮 토론에서 <b>🎭 직업 밝히기</b>로 내 직업을 말할 수 있어요. 거짓말도 됩니다. 단, 이번 판에 없는 직업을 대거나 말을 바꾸면 <b>거짓말 잡기</b>에 걸려요.</p>
      <div class="rg-list">${cards}</div>
      <button type="button" class="primary" data-act="roles-guide-close">닫기</button>
    </div>`;
}

function open(classic: boolean) {
  close();
  const veil = document.createElement('div');
  veil.className = 'rg-veil';
  veil.dataset.rolesGuide = '';
  veil.setAttribute('role', 'dialog');
  veil.setAttribute('aria-modal', 'true');
  veil.setAttribute('aria-label', '직업 소개');
  veil.innerHTML = guideHtml(classic);
  document.body.appendChild(veil);
  veil.querySelector<HTMLButtonElement>('[data-act="roles-guide-close"]')?.focus();
}

function close() {
  document.querySelector('[data-roles-guide]')?.remove();
}

/** 한 번만 부른다. */
export function setupRolesGuide() {
  document.addEventListener('click', (event) => {
    const el = event.target as HTMLElement | null;
    const target = el?.closest<HTMLElement>('[data-act]');
    if (target?.dataset.act === 'roles-guide') {
      event.preventDefault();
      event.stopPropagation();
      open(target.dataset.classic === 'true');
      return;
    }
    if (target?.dataset.act === 'roles-guide-close' || el?.matches?.('[data-roles-guide]')) close();
  }, true);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && document.querySelector('[data-roles-guide]')) close();
  });
}
