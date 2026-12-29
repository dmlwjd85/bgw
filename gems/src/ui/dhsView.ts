import { card } from '../game/cards';
import {
  BALANCE_LINES,
  balanced,
  topShops,
  ENDLESS_CAP,
  canLine,
  court,
  courtMet,
  courtOpen,
  wayName,
  whenText,
  courtPayment,
  courtProgress,
  goodsCount,
  hasSpecial,
  needText,
  shieldCourt,
  nextFame,
  payText,
  provinceOf,
  rumor,
  cardHits,
  rankOf,
  rankNext,
  RANK_LINES,
  RANK_SHOPS,
  RUMOR_PREP,
  rumorLesson,
  eventFor,
  feastNow,
  immuneProv,
  IMMUNE_TO,
  isImmune,
  isBoon,
  specialOf,
  sellCoins,
  boardAt,
  windNow,
  risen,
  fallen,
  SHARE_GOODS,
  taxDue,
  taxLimit,
  topRank,
  deedFirst,
  DEED_RANK,
  type SpecialKind,
} from '../game/daehaengsu';
import { PALPO, payment, points, reserveLimit, roundCap, shelf } from '../game/engine';
import { ORDER_COIN, orderFame, orderFrom, orderGoods, orderReady } from '../game/orders';
import { courtTitle, eulReul, euro, eunNeun, iGa, josa, W } from '../game/world';
import { artUrl, coinArt } from '../art';
import { highTide, kilnOpens, snowRound, stageOf } from '../game/journey';
import { onPath } from '../game/paths';
import { readRecords } from '../records';
import { GOLD, type Color, type GameState, type Gem, type Player } from '../game/types';
import { THEME, gemName } from '../theme';
import { stageGoals } from './journeyView';
import { tip } from './tips';

/** 조선 대행수 화면 조각: 측근 줄 · 장날 · 시세 · 지방 · 팔기 · 세금 */

const esc = (s: string) => s.replace(/[&<>"']/g, (m) => `&#${m.charCodeAt(0)};`);
const off = (blocked: boolean) => (blocked ? ' aria-disabled="true"' : '');

export const courtArt = (id: string) => artUrl(`noble-${court(id).portrait}.webp`);
export const courtFull = (id: string) => artUrl(`noble-full-${court(id).portrait}.webp`);
export const rumorArt = (id: string) => {
  const a = W().rumors[rumor(id).kind].art;
  return a < 0 ? '' : artUrl(`jangnal-${a}.webp`);
};

export function rumorName(id: string): string {
  const r = rumor(id);
  const info = W().rumors[r.kind];
  // 청나라 사신 접대·암행어사는 물산이 정해지지 않은 카드라 이름만
  return ['har', 'dro', 'sink', 'fest', 'trade'].includes(r.kind) ? `${info.name} · ${gemName(r.color)}` : info.name;
}

export function rumorText(id: string): string {
  const r = rumor(id);
  return W().rumors[r.kind].text(gemName(r.color));
}

/** 이름 첫 글자 (자리 표시) */
const initial = (s: string) => Array.from(s)[0] ?? '?';

function slotsHtml(state: GameState, id: string, me: number | null): string {
  const row = state.courts?.find((c) => c.id === id);
  const fame = court(id).fame;
  return fame
    .map((f, i) => {
      const seat = row?.slots[i];
      if (seat === undefined) return `<i class="slot open">+${f}</i>`;
      const p = state.players[seat];
      return `<i class="slot taken${seat === me ? ' me' : ''}" title="${esc(p.name)}">${esc(initial(p.name))}</i>`;
    })
    .join('');
}

/** 판 위 측근 줄 */
export function courtsHtml(state: GameState, me: number | null, lit: string[] = []): string {
  return (state.courts ?? [])
    .map((row) => {
      const c = court(row.id);
      const p = me !== null ? state.players[me] : null;
      const met = p ? courtMet(p, row.id) : false;
      const ready = me !== null && !canLine(state, me, row.id);
      const shut = !!p && rankOf(state, p) < (c.from ?? 1) && !row.slots.includes(me!);
      const full = row.slots.length >= 3;
      const mine = me !== null && row.slots.includes(me);
      // 조건(가게)과 바칠 것을 따로 ✓/✗로: 무엇이 모자란지 한눈에
      const prog = p ? courtProgress(p, row.id) : null;
      const canPay = p ? !!courtPayment(p, row.id, eventFor(state, p, 'qing') !== null, row.slots.length) : false;
      const pays = payText(c.pay, gemName, row.slots.length);
      const open = courtOpen(state, me ?? 0, row.id);
      const when = c.when ? `<span class="ct-when${open ? ' on' : ''}">${esc(whenText(row.id).tag)}</span>` : '';
      const needCls = p && !mine ? (met ? ' met' : ' unmet') : '';
      const payCls = p && !mine && c.pay ? (canPay ? ' met' : ' unmet') : '';
      // 몇 개 가운데 몇 개인지는 아직 덜 채웠을 때만 (다 채웠거나 하나만 있으면 되는 조건은 ✓/✗로 충분하다)
      const count = prog && !mine && !met && prog.need > 1 ? ` <b class="ct-count">${Math.min(prog.have, prog.need)}/${prog.need}</b>` : '';
      return `<button class="court${ready ? ' ready' : ''}${full ? ' full' : ''}${mine ? ' lined' : ''}${shut ? ' shut' : ''}${lit.includes(row.id) ? ' coach-lit' : ''}" data-court="${row.id}" aria-label="${esc(courtTitle(c.id))}: ${esc(needText(c.need, gemName))}, 바칠 것 ${esc(pays)}${c.when ? `, ${esc(whenText(row.id).long)}` : ''}">
        <span class="medal" style="--art:url('${courtArt(row.id)}')"></span>
        <b class="ct-title">${esc(courtTitle(c.id))}</b>
        <span class="ct-need${needCls}">${esc(needText(c.need, gemName))}${count}</span>
        <span class="ct-pay${payCls}">${esc(pays)}</span>
        <span class="ct-slots">${slotsHtml(state, row.id, me)}</span>
        ${shut ? `<span class="ct-shut">${W().ranks[1]}부터</span>` : when}
      </button>`;
    })
    .join('');
}

// ---------------- 휴대폰: 아직 못 쓰는 줄은 한 줄로 접어 둔다 ----------------
/** 접어 둔 줄의 띠 (좁은 세로 화면에서만 보인다). 누르면 펼치고, 신분이 올라 쓸 수 있게 되면 저절로 펼쳐진다 */
function foldBand(id: 'courts' | 'tops', name: string, body: string, from: string, open: boolean, long: string): string {
  return `<button class="foldband${open ? ' open' : ''}" data-act="fold" data-id="${id}" aria-expanded="${open}" aria-label="${esc(long)}"><b>${esc(name)}</b><span class="fb-body" aria-hidden="true">${body}</span><em>${open ? '접기' : `${esc(from)}부터`}<i aria-hidden="true">${open ? '▴' : '▾'}</i></em></button>`;
}

/** 측근 줄: 객주가 되기 전에는 줄을 댈 수 없다. 지금 만날 수 있는 사람이 하나라도 있으면 접지 않는다 */
export function courtsBand(state: GameState, me: number, open: boolean): string {
  const rows = state.courts ?? [];
  const p = state.players[me];
  if (!rows.length || rankOf(state, p) >= 1 || rows.some((r) => r.slots.includes(me) || !canLine(state, me, r.id))) return '';
  const faces = rows.map((r) => `<i class="fb-face" style="--art:url('${courtArt(r.id)}')"></i>`).join('');
  return foldBand('courts', `${W().w.court} ${rows.length}명`, faces, W().ranks[1], open, `${W().w.court} ${rows.map((r) => courtTitle(r.id)).join(', ')}. ${W().ranks[1]}부터 줄을 댈 수 있어요. 눌러서 ${open ? '접기' : '펼치기'}`);
}

/** 잠긴 맨 위 줄에 붙는 말: 거상부터 바로 들이고, 객주는 계약부터 */
export const topsFrom = (state: GameState, p: Player): string => (deedFirst(state, p) ? '계약' : W().ranks[topRank(state)]);
const topsRule = (state: GameState, p: Player): string => {
  const [, low, high] = W().ranks;
  return deedFirst(state, p) ? `${eunNeun(high)} 바로, ${eunNeun(low)} 미리 계약해 둔 것만 들일 수 있어요` : `${W().ranks[topRank(state)]}부터 들일 수 있어요`;
};

/** 맨 위 줄 가게: 거상이 되기 전에는 바로 들일 수 없다 (계약은 할 수 있어서 눌러서 펼칠 수 있게) */
export function topsBand(state: GameState, me: number, open: boolean): string {
  const p = state.players[me];
  const list = state.market[2].filter((id): id is string => !!id).map(card);
  const body = list.map((c) => `<span class="fb-shop"><i class="fb-dot g${c.color}"></i>${c.points}점</span>`).join('');
  return foldBand('tops', W().w.top, body, topsFrom(state, p), open, `${W().w.top} 가게 ${list.map((c) => `${gemName(c.color)} ${c.points}점`).join(', ')}. ${topsRule(state, p)}. 눌러서 ${open ? '접기' : '펼치기'}`);
}

/** 육의전 가게를 계약해 두기 좋은 때: 객주가 됐는데 육의전 가게도 계약도 아직 없을 때 (고장의 길로 겨룰 때는 빼고) */
export function canPlanTop(state: GameState, me: number): boolean {
  const p = state.players[me];
  return (
    rankOf(state, p) >= DEED_RANK &&
    deedFirst(state, p) &&
    !onPath(state, me) &&
    !topShops(p) &&
    p.reserved.length < reserveLimit(state, p) &&
    !p.reserved.some((id) => card(id).tier === 3) &&
    state.market[2].some((id) => !!id)
  );
}

/** 내 차례에 지금 할 수 있는 일: 화면 밖에 있기 쉬운 것(줄대기 · 계약한 가게 · 아래로 밀린 가게)을 손잡이 칸에서 알려 준다 */
export function canDoHtml(state: GameState, me: number): string {
  const p = state.players[me];
  const out: string[] = [];
  for (const r of state.courts ?? [])
    if (!canLine(state, me, r.id)) out.push(`<button class="cando" data-court="${r.id}">${esc(courtTitle(r.id))} 줄대기 <b>+${nextFame(state, r.id)}</b></button>`);
  for (const id of p.reserved)
    if (payment(p, id, state)) out.push(`<button class="cando" data-card="${id}">${THEME.reserveWord}한 가게 <b>들이기</b></button>`);
  const shops = shelf(state).filter((id) => payment(p, id, state)).length;
  if (shops) out.push(`<button class="cando shops" data-act="show-shops">들일 가게 <b>${shops}곳</b></button>`);
  const slip = (state.orders ?? []).find((id) => orderReady(p.tokens, id));
  if (slip) out.push(`<button class="cando" data-order="${slip}">납품 <b>+${orderFame(state)}</b></button>`);
  // 물산만 받을 차례에: 객주는 육의전 가게를 계약해 두면 거상이 되기 전에도 들일 수 있다
  if (!out.length && canPlanTop(state, me)) out.push(`<button class="cando plan" data-act="show-tops">${W().w.top} <b>계약하기</b></button>`);
  return out.length ? `<span class="candos" role="group" aria-label="지금 할 수 있는 일">${out.join('')}</span>` : '';
}

/** 장날 띠: 이번 바퀴 장날 · 면역인 도 · 다음 바퀴 소문 · 남은 카드 수 */
export function fairHtml(state: GameState, me: number | null, lit = false): string {
  const ev = state.event ?? null;
  const art = ev ? rumorArt(ev) : '';
  const left = state.rumorDeck?.length ?? 0;
  const quiet = !ev && !state.rumor;
  let body: string;
  if (ev) {
    const r = rumor(ev);
    const prov = immuneProv(r.kind);
    const p = me !== null ? state.players[me] : null;
    const safe = p ? isImmune(state, p) : false;
    const shield = p && !(prov !== null && p.prov === prov) && safe ? ` (${courtTitle(shieldCourt(W().id))} 덕)` : '';
    const boon = isBoon(r.kind);
    const who = boon ? '좋은 일 · 모두가 받아요' : prov !== null ? `${provinceOf(prov).name} 상인은 면역 · ${W().immuneWhy[r.kind]}` : '';
    body = `<div class="jd now ${boon ? 'boon' : 'hit'}"><span class="jd-art"${art ? ` style="--art:url('${art}')"` : ''}></span><span class="jd-txt"><small>이번 바퀴 장날</small><b>${esc(rumorName(ev))}</b><em>${esc(rumorText(ev))}</em><em class="immune">${esc(who)}</em></span></div>
      ${p && !boon ? `<div class="jd me ${safe ? 'safe' : 'hurt'}"><b>${safe ? `나는 면역!${shield}` : '나도 걸려요'}</b></div>` : ''}
      ${p && !boon && !safe ? `<div class="jd lesson">${esc(rumorLesson(r.kind))}</div>` : ''}`;
  } else {
    body = `<div class="jd now"><span class="jd-art calm"></span><span class="jd-txt"><small>이번 바퀴 장날</small><b>평온한 장</b><em>오늘은 장이 평온해요</em></span></div>`;
  }
  // 소문: 다음 바퀴에 터질 장날 카드를 한 바퀴 먼저 알려 준다 (미리 팔아 두거나 세금에 대비하게)
  const rm = state.rumor ?? null;
  if (rm) {
    const r = rumor(rm);
    const boon = isBoon(r.kind);
    const p = me !== null ? state.players[me] : null;
    const hit = p ? cardHits(state, p, rm) : null;
    const mine = p && hit !== null ? `<i class="${boon ? 'good' : hit ? 'hurt' : 'safe'}">${boon ? '모두 받아요' : hit ? '나도 걸려요' : '나는 면역'}</i>` : '';
    body += `<div class="jd soon ${boon ? 'boon' : 'hit'}"><small>소문<u> · 다음 바퀴 장날</u></small><b>${esc(rumorName(rm))}</b><em>${esc(rumorText(rm).replace(/^이번 바퀴/, '다음 바퀴'))}</em>${mine}${hit !== false ? `<em class="prep">${esc(RUMOR_PREP[r.kind](gemName(r.color)))}</em>` : ''}</div>`;
  } else if (left > 0) {
    // 장날이 서는 바퀴는 미리 정해져 있어 다음 장날까지 몇 바퀴 남았는지 알려 준다 (카드 이름은 한 바퀴 전 소문으로)
    const nextAt = state.eventRounds?.find((r) => r > state.round + 1);
    const when = nextAt ? `다음 장날은 ${nextAt}바퀴째` : '';
    body += `<div class="jd soon calm"><small>소문 · 다음 바퀴</small><b>조용할 듯해요</b>${when ? `<em>${when}</em>` : ''}</div>`;
  }
  const why = ev
    ? (() => {
        const r = rumor(ev);
        const prov = immuneProv(r.kind);
        const who = isBoon(r.kind) ? '좋은 일이라 모두가 받아요.' : prov !== null ? `${provinceOf(prov).name} 상인과 ${courtTitle(shieldCourt(W().id))}에게 줄을 댄 사람은 면역이라 안 걸려요.` : '';
        return `${rumorName(ev)}\n${rumorText(ev)}.\n${who}\n이 바퀴가 끝나면 사라지고, 같은 카드는 다시 안 나와요.`;
      })()
    : `장날은 판 내내 고르게, 몇 바퀴마다 한 번씩 서요(셋째 바퀴부터 스물넷째 바퀴까지, 막판 결판 무렵엔 다 끝나요).\n한 바퀴 전에 소문이 돌아서, 다음 바퀴에 무엇이 터질지 미리 알 수 있어요. 팔아 두거나 세금에 대비하세요.\n한 장은 한 판에 한 번만, 그 바퀴 동안만 적용돼요.\n내 ${josa(W().w.home, '과', '와')} 짝인 나쁜 카드에는 면역이에요.`;
  if (quiet) {
    const nextAt = state.eventRounds?.find((r) => r > state.round + 1);
    const when = state.phase === 'prov' ? `모두 ${eulReul(W().w.home)} 고르면 시작해요` : left > 0 ? `${nextAt ? `다음 장날 ${nextAt}바퀴째 · ` : ''}남은 카드 ${left}장` : '이 판의 장날은 다 끝났어요';
    return `<div class="fair quiet${lit ? ' coach-lit' : ''}"${tip(why)}><b>평온한 장</b><em>${when}</em></div>`;
  }
  return `<div class="fair${ev ? ' on' : ''}${lit ? ' coach-lit' : ''}"${tip(why)}>${body}<div class="jd-left" aria-label="남은 장날 카드 ${left}장">남은 장날 카드 ${left}장</div></div>`;
}

// ---------------- 납품 의뢰 ----------------
const goodsDots = (id: string, tokens?: readonly number[]) =>
  orderGoods(id)
    .map((n, g) => (n ? `<i class="od-dot g${g}${tokens ? (tokens[g] >= n ? ' on' : ' off') : ''}">${n}</i>` : ''))
    .join('');

/** 판 위 의뢰서 줄: 무엇을 몇 개, 무엇을 받는지 */
export function ordersHtml(state: GameState, me: number | null, lit = false): string {
  const list = state.orders ?? [];
  if (!list.length) return '';
  const p = me !== null ? state.players[me] : null;
  const slips = list
    .map((id) => {
      const ready = !!p && orderReady(p.tokens, id);
      const fame = orderFame(state);
      const words = orderGoods(id).map((n, g) => (n ? `${gemName(g)} ${n}` : '')).filter(Boolean).join(', ');
      return `<button class="order${ready ? ' ready' : ''}" data-order="${id}" aria-label="${esc(orderFrom(id))} 의뢰: ${esc(words)}, 명성 ${fame}, ${THEME.gold} ${ORDER_COIN}개">
        <b>${esc(orderFrom(id))}</b><span class="od-goods">${goodsDots(id, p?.tokens)}</span><em>+${fame}</em>
      </button>`;
    })
    .join('');
  return `<div class="orders${lit ? ' coach-lit' : ''}"><span class="od-tag"${tip(`납품 의뢰\n적힌 물산을 갖다 주면 명성 ${orderFame(state)}점과 ${W().coin} ${ORDER_COIN}개를 받아요. 한 차례를 써요.\n${W().ranks[0]}도 할 수 있어요. ${euro(W().coin)} 대신할 수는 없어요.`)}>의뢰</span>${slips}</div>`;
}

/** 의뢰서 창 */
export function orderSheet(state: GameState, me: number | null, id: string, seated: boolean, myTurn: boolean): string {
  const need = orderGoods(id);
  const p = me !== null ? state.players[me] : null;
  const ready = !!p && orderReady(p.tokens, id);
  const lack = p ? need.map((n, g) => (n > p.tokens[g] ? `${gemName(g)} ${n - p.tokens[g]}` : '')).filter(Boolean).join(', ') : '';
  const there = !!state.orders?.includes(id);
  return `<p class="sheet-title">${esc(orderFrom(id))}의 의뢰</p>
    <div class="order-big">${need.map((n, g) => (n ? `<span class="ob g${g}"><img src="${coinArt(g)}" alt="" /><b>${esc(gemName(g))} ${n}</b></span>` : '')).join('')}</div>
    <p class="sheet-sub">갖다 주면 <b>명성 +${orderFame(state)}</b>, ${THEME.gold} ${ORDER_COIN}개를 받아요. 한 차례를 써요.${state.stage === 'gangwon' ? ' (산골 의뢰라 명성 1점 더)' : ''}</p>
    ${p && !ready ? `<p class="sheet-sub lack-line">모자란 것: ${esc(lack)} · ${W().coin}으로는 대신할 수 없어요</p>` : ''}
    <div class="sheet-btns">
      ${seated ? `<button class="btn go" data-act="order" data-id="${id}"${off(!myTurn || !ready || !there)}>납품하기</button>` : ''}
      <button class="btn ghost" data-act="close">닫기</button>
    </div>`;
}

// ---------------- 소문 퍼뜨리기 ----------------
/** 명성이 가장 낮은 사람이 다음 장날을 고르는 창. 남에게는 기다리는 띠만 */
export function rumorPickHtml(state: GameState, me: number | null): string {
  const pick = state.rumorPick;
  if (!pick) return '';
  const who = state.players[state.turn];
  if (me === null || state.turn !== me) return `<div class="wait-band"><b>${esc(who.name)}</b>${josa(who.name, '이', '가').slice(who.name.length)} 소문을 퍼뜨리는 중…</div>`;
  const cards = pick
    .map((id) => {
      const r = rumor(id);
      const boon = isBoon(r.kind);
      const mine = cardHits(state, who, id);
      const hit = state.players.filter((p, i) => i !== me && cardHits(state, p, id)).map((p) => p.name);
      const line = boon ? '모두가 받아요' : `${mine ? '나도 걸려요' : '나는 면역'} · ${hit.length ? `${hit.join(', ')} 걸림` : '아무도 안 걸림'}`;
      return `<button class="rumor-card ${boon ? 'boon' : 'hit'}" data-act="rumor" data-id="${id}">
        <span class="rc-art" style="--art:url('${rumorArt(id)}')"></span>
        <b>${esc(rumorName(id))}</b><em>${esc(rumorText(id).replace(/^이번 바퀴/, '다음 바퀴'))}</em><small class="${boon ? 'good' : mine ? 'hurt' : 'safe'}">${esc(line)}</small>
      </button>`;
    })
    .join('');
  return `<div class="veil"></div><div class="sheet rumor-pick" role="dialog">
    <p class="sheet-title">어떤 소문을 퍼뜨릴까요?</p>
    <p class="sheet-sub">명성이 가장 낮은 사람이 다음 장날을 골라요. 안 고른 소문은 나중으로 미뤄져요.</p>
    <div class="rumor-cards">${cards}</div>
  </div>`;
}

// ---------------- 금난전권 ----------------
export function banPickHtml(state: GameState, me: number | null): string {
  const who = state.players[state.turn];
  if (me === null || state.turn !== me) return `<div class="wait-band"><b>${esc(who.name)}</b>${josa(who.name, '이', '가').slice(who.name.length)} ${eulReul(W().w.ban)} 쓰는 중…</div>`;
  const piles = ([0, 1, 2, 3, 4] as Color[])
    .map((g) => `<button class="ban-pick g${g}" data-act="ban" data-color="${g}"><img src="${coinArt(g)}" alt="" /><b>${esc(gemName(g))}</b><small>남은 ${state.bank[g]}</small></button>`)
    .join('');
  return `<div class="veil"></div><div class="sheet ban-sheet" role="dialog">
    <p class="sheet-title">${W().w.ban} <small class="hanja">${W().w.banHanja}</small></p>
    <p class="sheet-sub">${W().w.top} 상인만의 특권이에요. 물산 하나를 고르면, <b>내 차례가 돌아올 때까지 남들은 그 물산을 못 받아요.</b></p>
    <div class="ban-picks">${piles}</div>
    <div class="sheet-btns"><button class="btn ghost" data-act="ban" data-color="none">이번엔 안 쓸래요</button></div>
  </div>`;
}

// ---------------- 여정: 판 위의 고장 규칙 띠 ----------------
export function stageBand(state: GameState, me: number | null = null): string {
  if (!state.stage) return '';
  const s = stageOf(state.stage);
  let now = '';
  if (s.id === 'hwanghae') now = highTide(state.round) ? '지금 밀물 · 2개만 남아도 같은 물산 2개' : '지금 썰물 · 같은 물산 2개 못 받음';
  else if (s.id === 'jeolla') now = kilnOpens(state.round) ? '가마가 열렸어요!' : `가마는 ${state.round + (3 - (state.round % 3))}바퀴째에 열려요`;
  else if (s.id === 'gangwon') now = '짐 2개 적게 · 의뢰 명성 +1';
  else if (s.id === 'pyeongan') now = `물산 귀함 · 팔면 ${W().coin} +1`;
  else if (s.id === 'gyeonggi') now = `송대방은 ${W().goods[1].name} 1·${W().coin} 1로 시작`;
  else if (s.id === 'chaekmun') {
    const p = me !== null ? state.players[me] : null;
    now = p ? `짐 ${goodsCount(p)}개 · 꼭 ${PALPO}개면 은자 +1` : `짐이 꼭 ${PALPO}개면 은자 +1`;
  } else if (s.id === 'simyang') now = snowRound(state.round) ? '눈보라! 이번 바퀴엔 물산 1개만' : `같은 물산 3개까지 · 눈보라 ${state.round + (3 - (state.round % 3))}바퀴째`;
  else if (s.id === 'sanhae') now = '회관·노포: 은자 1 더, 물산 2 덜';
  else if (s.id === 'yurichang') now = '더미 맨 위 가게도 들이거나 계약';
  else if (s.id === 'tsushima') now = windNow(state) ? (state.again ? '순풍! 한 번 더 둘 차례예요' : '순풍! 이번 바퀴엔 두 번씩') : `순풍은 ${state.round + (3 - (state.round % 3))}바퀴째`;
  else if (s.id === 'tomo') now = '물산 3가지 나누면 명성 1';
  else if (s.id === 'osaka') {
    const a = boardAt(state, state.round)!;
    const b = boardAt(state, state.round + 1)!;
    const n = (c: Color) => W().goods[c].name;
    now = `▲${n(a.up)} ▼${n(a.down)} · 다음 ▲${n(b.up)} ▼${n(b.down)}`;
  } else if (s.id === 'kyoto') now = '색마다 첫 가게 +1개 · 둘째부터 −1개';
  else if (s.id === 'edo') now = '팔리면 맨 왼쪽 가게도 바뀜';
  else now = feastNow(state) ? '잔칫날! 모든 귀인이 문을 열고 명성 +1' : `잔칫날은 ${state.round + (4 - (state.round % 4))}바퀴째`;
  return `<div class="stage-band"${tip(`${s.name} ${s.town} · ${s.rule}\n${s.ruleText}`)}><i class="sb-seal">${s.seal}</i><b>${esc(s.rule)}</b><em>${esc(now)}</em></div>`;
}

/** 시작: 출신 도 고르기 (선 차례부터 한 명씩, 남이 고른 도는 못 고른다) */
export function provPickHtml(state: GameState, me: number | null): string {
  const mine = me !== null && state.turn === me;
  const who = state.players[state.turn];
  const rows = W().provinces.map((pv) => {
    const owner = state.players.find((x) => x.prov === pv.color);
    const imm = W().rumors[IMMUNE_TO[pv.color]].name;
    const body = `<span class="pv-dot g${pv.color}"></span><span class="pv-txt"><b>${pv.name} <small>${pv.town}</small></b><em>${esc(gemName(pv.color))} 1개 늘 덜 내요</em><em>'${esc(imm)}' 면역 · ${esc(W().immuneWhy[IMMUNE_TO[pv.color]])}</em></span>${owner ? `<i class="pv-owner">${esc(owner.name)}</i>` : ''}`;
    return mine && !owner
      ? `<button class="pv-row" data-act="prov" data-color="${pv.color}">${body}</button>`
      : `<div class="pv-row${owner ? ' taken' : ''}">${body}</div>`;
  }).join('');
  const order = state.players
    .map((_, k) => state.players[((state.first ?? 0) + k) % state.players.length])
    .map((x) => `<span class="${x === who ? 'now' : x.prov !== undefined ? 'done' : ''}">${esc(x.name)}</span>`)
    .join(' → ');
  return `<div class="veil"></div><div class="sheet prov-pick" role="dialog">
    <p class="sheet-title">${mine ? `출신 ${eulReul(W().w.home)} 골라 주세요` : `${esc(who.name)}${who.bot ? '(AI)' : ''}가 ${eulReul(W().w.home)} 고르는 중…`}</p>
    <p class="sheet-sub">선 차례부터 한 명씩 골라요 · ${order}</p>
    <div class="pv-list">${rows}</div>
  </div>`;
}

/** 지방 꼬리표 */
export function provBadge(p: Player): string {
  if (p.prov === undefined) return '';
  const pv = provinceOf(p.prov);
  const imm = W().rumors[IMMUNE_TO[p.prov]].name;
  return `<span class="prov g${p.prov}"${tip(`${pv.name} 상인 (${pv.town})\n· 가게 값에서 ${gemName(p.prov)} 1개가 늘 깎여요.\n· 장날 카드 '${imm}'에 면역이에요.`)}>${pv.name}</span>`;
}

/** 내가 가진 특수 가게 현판 */
export function mySpecials(p: Player): string {
  const kinds = [...new Set(p.cards.map(specialOf).filter((k): k is SpecialKind => !!k))];
  if (!kinds.length && p.prov === undefined) return '';
  const prov = p.prov !== undefined ? `<span class="sp prov-sp g${p.prov}"${tip(`${provinceOf(p.prov).name} 특산물은 ${gemName(p.prov)}이에요.\n어느 가게를 들이든 ${gemName(p.prov)} 값이 1개 깎여요.`)}>${provinceOf(p.prov).name} 특산 · ${gemName(p.prov)} −1</span>` : '';
  const sps = kinds.map((k) => `<span class="sp"${tip(specialTip(k))}><b>${W().specials[k].name}</b> ${W().specials[k].text}</span>`).join('');
  return `<div class="me-sp">${prov}${sps}</div>`;
}

/** 현판 설명 (풍선용, 자세히) */
const SPECIAL_HOW: Record<SpecialKind, string> = {
  inn: '더미에 2개만 남아도 같은 물산 2개를 받을 수 있어요. (원래는 4개 이상 남아야 해요)',
  port: '세금 없이 물산을 2개 더 지닐 수 있어요. (8개 → 10개)',
  pawn: `판 물산마다 ${W().coin} 1개를 받아요. 1개를 팔면 1개, 2개를 팔면 2개. (원래는 2개에 1개)`,
  fair: `가게를 계약할 때마다 ${W().coin} 1개를 받아요.`,
  post: '계약증을 3장까지 가질 수 있어요. (원래는 2장)',
  academy: '줄대기 조건의 가게 수가 1곳 줄어요.',
};
export const specialTip = (k: SpecialKind): string => `${W().specials[k].name} 현판\n이 가게를 들이면, ${SPECIAL_HOW[k].replaceAll(`${W().coin}`, W().coin)}`;

export function specialTag(id: string): string {
  const k = specialOf(id);
  return k ? `<span class="cd-sp"${tip(specialTip(k))}>${W().specials[k].name}</span>` : '';
}

/** 장날까지 붙인 가게 값 (카드에 그대로 쓰는 값). 보는 사람이 가뭄에 면역이면 오르지 않은 값 */
export function priced(state: GameState, id: string, p?: Player): number[] {
  const cost = card(id).cost;
  return cost.map((n, c) => {
    if (!n) return 0;
    let price = state.prices?.[c] ?? 0;
    if (price > 0 && p && eventFor(state, p, 'dro') === null) price = 0;
    return Math.max(0, n + price);
  });
}

export function chipMeta(state: GameState, p: Player): string {
  const lim = taxLimit(state, p);
  return `<span${tip(`계약 ${p.reserved.length}: 계약증으로 잡아 둔 가게 수\n줄 ${p.lines?.length ?? 0}: 줄을 댄 ${W().w.court} 수\n짐 ${goodsCount(p)}/${lim}: 가진 물산 / 세금 한도\n차례가 끝날 때 물산이 ${lim}개를 넘으면 넘친 만큼 + 1개를 세금으로 내요. ${eunNeun(W().coin)} 세지 않아요.`)}>${THEME.reserveWord} ${p.reserved.length} · 줄 ${p.lines?.length ?? 0} · 짐 ${goodsCount(p)}/${lim}</span>${balanceHtml(state, p)}`;
}

/** 좁은 세로 화면의 이름표 끝 줄: 0이 아닌 것만 짧게 (자세한 것은 이름표를 누르면) */
export function chipMini(state: GameState, p: Player): string {
  const deeds = p.reserved.length ? [`${THEME.reserveWord} ${p.reserved.length}`] : [];
  if (state.goal && balanced(state, p)) return `<span class="pc-mini ok">${['✓ 자격', ...deeds].join(' · ')}</span>`;
  const lines = p.lines?.length ?? 0;
  const tops = topShops(p);
  const bits = [...(lines ? [`줄 ${lines}`] : []), ...(tops ? [`${W().w.top} ${tops}`] : []), ...deeds];
  return bits.length ? `<span class="pc-mini">${bits.join(' · ')}</span>` : '';
}

/** 추천 자격(두 길): 측근 줄 n/2 · 가게 명성 n/5 */
export function balanceHtml(state: GameState, p: Player): string {
  if (!state.goal) return ''; // 끝까지 가기 판엔 추천이 없어 두 길 조건도 없음
  const lines = p.lines?.length ?? 0;
  const top = topShops(p);
  const ok = balanced(state, p);
  // 육의전과 줄은 다 갖췄는데 거상이 아직이면 가게 수를 알려 준다
  const left = top >= 1 && lines >= BALANCE_LINES ? `가게 ${p.cards.length}/${RANK_SHOPS[2]}` : `${W().w.top} ${Math.min(top, 1)}/1 · 줄 ${Math.min(lines, BALANCE_LINES)}/${BALANCE_LINES}`;
  return `<span class="balance${ok ? ' ok' : ''}"${tip(`${W().hero} 자격: ${iGa(W().ranks[2])} 되고, ${W().w.top}(맨 위 줄) 가게 1곳과 ${W().w.court} ${BALANCE_LINES}명이 있어야 ${W().w.guild} 추천을 받을 수 있어요.\n한 길만 파서는 못 이겨요.`)}>${ok ? `✓ ${W().hero} 자격` : left}</span>`;
}

/** 가게 창: 동업 들이기 단추 */
export function partnerBtn(_state: GameState, _me: number, _id: string, _myTurn: boolean): string {
  return ''; // 동업패는 뺐다
}

/** 측근 창 */
export function courtSheet(state: GameState, me: number | null, id: string, seated: boolean, myTurn: boolean): string {
  const c = court(id);
  const row = state.courts?.find((r) => r.id === id);
  const who = (row?.slots ?? []).map((s, i) => `${esc(state.players[s].name)} +${c.fame[i]}`).join(' · ') || '아직 아무도 없어요';
  const why = me !== null ? canLine(state, me, id) : null;
  const p = me !== null ? state.players[me] : null;
  const taken = row?.slots.length ?? 0;
  const pay = p ? courtPayment(p, id, false, taken) : null;
  const payNow = pay ? pay.map((n, g) => (n ? `${gemName(g)} ${n}` : '')).filter(Boolean).join(', ') || '바칠 것 없음' : '';
  const fame = nextFame(state, id);
  return `<div class="court-hero"><img src="${courtFull(id)}" alt="" /></div>
    <p class="sheet-title">${esc(courtTitle(c.id))}</p>
    <p class="sheet-sub ct-way"><b>${wayName(id)}</b> ${esc(whenText(id).long)}${c.when ? (courtOpen(state, me ?? 0, id) ? ' <i class="on">지금 열림</i>' : ' <i>지금 닫힘</i>') : ''}</p>
    ${p && !(row?.slots ?? []).includes(me!) ? `<p class="sheet-sub door r${rankOf(state, p)}">${esc(W().doors[rankOf(state, p)])}${rankOf(state, p) >= (c.from ?? 1) ? '' : ` <b>가게 ${RANK_SHOPS[1]}곳을 들여 ${iGa(W().ranks[1])} 되면 줄을 댈 수 있어요.</b>`}</p>` : ''}
    <p class="sheet-sub"${tip('조건: 이만큼 가게(점포)를 갖고 있어야 줄을 댈 수 있어요.\n가게는 내지 않아요. 보여 주기만 하면 돼요.')}>조건 · ${esc(needText(c.need, gemName))}${p && courtMet(p, id) ? ' ✓' : ''}</p>
    <p class="sheet-sub"${tip(`바칠 것: 줄을 대면 이 물산을 내요.\n모자라면 ${euro(W().coin)} 대신할 수 있어요(${W().rumors.qing.name} 장날만 빼고).${c.shield ? `\n${courtTitle(shieldCourt(W().id))}에게 줄을 대면 그 뒤로 나쁜 장날 카드에 모두 면역이에요.` : ''}`)}>바칠 것 · ${esc(payText(c.pay, gemName, taken))}${c.shield ? ' · 줄을 대면 그 뒤로 장날 카드에 면역' : ''}</p>
    <p class="sheet-sub"${tip(`명성: 먼저 줄 댄 사람이 ${c.fame[0]}, 다음이 ${c.fame[1]}, 마지막이 ${c.fame[2]}.\n세 자리가 다 차면 더는 못 대요.\n${iGa(W().ranks[3])} 되려면 ${W().w.court} ${BALANCE_LINES}명에게 줄을 대야 해요.`)}>명성 ${c.fame.join(' / ')} (먼저 줄 댄 순서) · ${who}</p>
    ${pay && myTurn && !why ? `<p class="sheet-sub">낼 것: ${payNow}</p>` : ''}
    <div class="sheet-btns">
      ${seated ? `<button class="btn go" data-act="line" data-id="${id}"${off(!myTurn || !!why || !fame)}>줄대기${fame ? ` (명성 +${fame})` : ''}</button>` : ''}
      <button class="btn ghost" data-act="close">닫기</button>
    </div>`;
}

/** 나누기 창: 서로 다른 물산 3개를 내어 주고 명성 1점 (첫 물산은 옆 사람에게) */
export function shareSheet(state: GameState, me: number, picks: Color[]): string {
  const p = state.players[me];
  const friend = state.players[(me + 1) % state.players.length];
  const piles = ([0, 1, 2, 3, 4] as Color[])
    .filter((g) => p.tokens[g] > 0)
    .map((g) => {
      const at = picks.indexOf(g);
      return `<button class="pile g${g}${at >= 0 ? ' sel1' : ''}" data-sell="${g}"><span class="stack g${g}" style="--coin:url('${coinArt(g)}');--n:1"><i style="--i:0"></i><b class="stack-n">${p.tokens[g] - (at >= 0 ? 1 : 0)}</b></span>${at === 0 ? `<em>${esc(friend.name)}에게</em>` : at > 0 ? '<em>잔칫상</em>' : ''}</button>`;
    })
    .join('');
  return `<p class="sheet-title">물산 나누기</p>
    <p class="sheet-sub">서로 다른 물산 ${SHARE_GOODS}개를 내어 주면 <b>명성 1점</b>. 처음 고른 물산은 ${esc(friend.name)}${josa(friend.name, '이', '가').slice(friend.name.length)} 받아요. 지금까지 ${p.shares ?? 0}번 나눴어요.</p>
    <div class="bank">${piles || '<span class="empty">나눌 물산이 없어요</span>'}</div>
    <div class="sheet-btns">
      <button class="btn ghost" data-act="sell-reset">다시</button>
      <button class="btn go" data-act="share"${off(picks.length !== SHARE_GOODS)}>나누기 · 명성 1</button>
      <button class="btn ghost" data-act="close">닫기</button>
    </div>`;
}

/** 팔기 창: 물산 2개 → 엽전 1개 (전당포는 판 물산마다 1개, 청나라 교역 물산은 1개만 팔아도) */
export function sellSheet(state: GameState, me: number, picks: Color[]): string {
  const p = state.players[me];
  const one = hasSpecial(p, 'pawn');
  const glut = eventFor(state, p, 'har');
  const marked = (g: number) => picks.filter((x) => x === g).length;
  const piles = ([0, 1, 2, 3, 4] as Color[])
    .filter((g) => p.tokens[g] > 0)
    .map((g) => `<button class="pile g${g}${marked(g) ? ' sel1' : ''}" data-sell="${g}"><span class="stack g${g}" style="--coin:url('${coinArt(g)}');--n:1"><i style="--i:0"></i><b class="stack-n">${p.tokens[g] - marked(g)}</b></span>${marked(g) ? `<em>-${marked(g)}</em>` : ''}</button>`)
    .join('');
  const trade = state.event && rumor(state.event).kind === 'trade' ? rumor(state.event).color : null;
  const up = risen(state);
  const low = fallen(state);
  const coins = Math.max(sellCoins(p, Math.max(1, picks.length)), picks.filter((g) => g === up).length);
  const rule = (up !== null && low !== null ? `시세판: 오른 ${eunNeun(gemName(up))} 1개에 ${W().coin} 1개, 내린 ${eunNeun(gemName(low))} 못 팔아요. ` : '') + (one ? `${iGa(W().specials.pawn.name)} 있어서 판 물산마다 ${W().coin} 1개를 받아요(1~2개).` : trade !== null ? `${W().rumors.trade.name}: ${eunNeun(gemName(trade))} 1개만 팔아도 돼요.` : `아무 물산 2개를 ${W().coin} 1개로 바꿔요.`) + (glut !== null ? ` ${W().rumors.har.name}: ${eunNeun(gemName(glut))} 이번 바퀴 못 팔아요.` : '');
  const ok = (picks.length === 2 || (picks.length === 1 && (one || picks[0] === trade || picks[0] === up))) && !(low !== null && picks.includes(low)) && state.bank[GOLD] >= coins;
  return `<p class="sheet-title">물산 팔기</p>
    <p class="sheet-sub">${rule} ${eunNeun(W().coin)} 아무 물산 대신 쓸 수 있어요. (남은 ${W().coin} ${state.bank[GOLD]})</p>
    <div class="bank">${piles || '<span class="empty">팔 물산이 없어요</span>'}</div>
    <div class="sheet-btns">
      <button class="btn ghost" data-act="sell-reset">다시</button>
      <button class="btn go" data-act="sell"${off(!ok)}>${W().coin} ${coins}개로 팔기</button>
      <button class="btn ghost" data-act="close">닫기</button>
    </div>`;
}

/** 세금 창 머리말 */
export function taxHead(state: GameState, me: number): string {
  const p = state.players[me];
  const due = taxDue(state, me);
  const lim = taxLimit(state, p);
  return `<p class="sheet-title">${W().w.office}에서 세금을 걷어요</p>
    <p class="sheet-sub">물산이 ${lim}개를 넘었어요(${goodsCount(p)}개). 넘친 만큼 + 1개, ${due}개를 바쳐 주세요. ${eunNeun(W().coin)} 안 걷어요.</p>
    <p class="sheet-sub lesson">다음엔 물산이 ${lim}개를 넘기 전에 가게를 들이거나, 남는 물산 2개를 팔아 ${euro(W().coin)} 바꿔 두면 세금을 안 내요.</p>`;
}

export function dhsHelp(goal: number): string {
  const end = goal
    ? `<li>${W().hero} 자격: ${iGa(W().ranks[2])} 되고, <b>${W().w.top} 가게 1곳</b>과 <b>${W().w.court} ${BALANCE_LINES}명</b>이 꼭 있어야 해요. 한 길만 파서는 못 이겨요.</li>
      <li>${W().w.guild} 추천: 자격을 갖추고 명성 ${goal}점. 그 바퀴까지 하고 끝(추천받은 사람이 계약을 들고 있으면 처리할 때까지 더). 자격을 갖춘 사람 중 명성이 높은 사람이 이기고, 같으면 남은 물산이 많은 사람.</li>`
    : `<li>끝까지 가기: ${W().w.guild} 추천 없이, ${ENDLESS_CAP}바퀴째가 되거나 ${W().w.court} 자리가 모두 차거나(2명이면 ${W().w.court}마다 2자리) 한 단계 가게가 바닥나면 그 바퀴까지 하고 끝. 명성이 가장 높은 사람이 ${W().hero}, 같으면 남은 물산이 많은 사람.</li>`;
  return `<p class="sheet-title">${W().id === 'joseon' ? W().title : W().name} · 어떻게 해요?</p>
    <ol class="help">
      <li><b>${W().ranks[0]} → ${W().ranks[1]} → ${W().ranks[2]} → ${W().ranks[3]} → ${W().hero}.</b> 봇짐 하나로 시작해요. 가게 3곳을 들이면 ${W().ranks[1]}(${W().w.court} 줄대기와 계약한 ${W().w.top} 가게가 열림), 6곳 + ${W().w.court} 1명이면 ${W().ranks[2]}(${W().w.top} 가게를 바로 들임), 거기에 ${W().w.top} 가게 1곳 + ${W().w.court} 2명이면 ${W().ranks[3]}.</li>
      <li>내 차례엔 하나: <b>물산 받기</b> · <b>가게 들이기</b> · <b>납품</b> · <b>계약</b> · <b>팔기</b> · <b>줄대기</b></li>
      <li>물산은 서로 다른 것 1~2개, 또는 같은 것 2개(4개 이상 남았을 때). <b>${W().ranks[0]}일 때는 발품을 팔아 서로 다른 것 3개까지</b> 받아요.</li>
      <li><b>납품 의뢰</b>: 펼친 의뢰서 3장 중 하나에 적힌 물산 3개를 갖다 주면 명성 1점과 ${W().coin} 1개. ${W().ranks[0]}도 할 수 있어요.</li>
      <li><b>${W().w.ban}</b>: ${W().w.top} 가게를 들일 때마다 물산 하나를 골라, 내 차례가 돌아올 때까지 남들이 못 받게 해요.</li>
      <li>가게 그림의 검은 패는 현판이에요. ${(['inn', 'port', 'pawn', 'fair'] as SpecialKind[]).map((k) => `<b>${W().specials[k].name}</b> ${W().specials[k].text}`).join(' · ')}.</li>
      <li>내 ${W().w.home} 특산물은 늘 1개 할인.</li>
      <li>장날 카드: 앉은 ${W().w.home}마다 1장 + 좋은 일 2장. 판 내내 고르게 서고(셋째~스물넷째 바퀴), 한 바퀴 전에 소문으로 미리 알려 줘요. <b>어떤 소문이 돌지는 명성이 가장 낮은 사람이 두 장 중에서 골라요.</b> 바퀴가 시작될 때 터지며, 한 판에 한 번씩, 그 바퀴 동안만. ${W().w.home}마다 면역 카드가 하나 있어요 — ${W().provinces.map((pv) => `${pv.name} ${W().rumors[IMMUNE_TO[pv.color]].name}`).join(' · ')}. ${courtTitle(shieldCourt(W().id))}에게 줄을 대면 모든 나쁜 장날 카드에 면역.</li>
      <li>좋은 일 카드 2장도 섞여 있어요: ${W().rumors.fest.name}(그 물산 가게 1개씩 싸짐) · ${W().rumors.trade.name}(그 물산 1개만 팔아도 ${W().coin}). 모두가 받아요.</li>
      <li>계약은 시장 가게만, 2장까지. 계약한 가게는 들일 때 1개 깎아 줘요. <b>${W().w.top} 가게는 미리 계약해 두면 ${W().ranks[1]}도 들일 수 있어요.</b> ${eunNeun(W().coin)} ${W().specials.fair.name} 현판이 있을 때만 줘요.</li>
      <li>물산 2개를 팔면 ${W().coin} 1개. ${eunNeun(W().coin)} 아무 물산 대신.</li>
      <li><b>${W().w.court} 줄대기는 사람마다 방식과 때가 달라요.</b> 선물 · 골라 바치기 · 값 올리기(앞사람보다 1개 더) · 고루 갖추기 · 가게 자랑 · 납품 실적 · 소개받기 · 몽땅 싣기${W().id === 'joseon' ? ' · 문서 보이기' : W().id === 'japan' ? ' · 문서 보이기 · 빈손으로 찾기 · 한 가지로 채우기' : ''}. 초상 아래 꼬리표가 문 여는 때예요. 초록이면 지금 만날 수 있어요. 명성은 먼저 온 순서로 더 많이.</li>
      <li>차례가 끝날 때 물산이 8개(${W().rumors.insp.name} 땐 6개, ${W().specials.port.name} 현판이 있으면 2개 더)를 넘으면 넘친 만큼 + 1개를 세금으로.</li>
      <li>시작할 때 선 차례부터 한 명씩 출신 ${eulReul(W().w.home)} 골라요.</li>
${end}
    </ol>
    <div class="sheet-btns"><button class="btn ghost" data-act="close">닫기</button></div>`;
}

export function overSub(p: Player): string {
  return `가게 ${p.cards.length}곳 · 줄 ${p.lines?.length ?? 0} · 명성 ${points(p)}`;
}

export const sellableGems = (p: Player): Gem[] => ([0, 1, 2, 3, 4] as Gem[]).filter((g) => p.tokens[g] > 0);

/** 신분 꼬리표 (이름 옆) */
export function rankBadge(state: GameState, p: Player): string {
  const r = rankOf(state, p);
  return `<i class="rk rk${r}"${tip(`신분: ${W().ranks[r]}\n${W().ranks[0]} → ${W().ranks[1]}(가게 ${RANK_SHOPS[1]}곳) → ${W().ranks[2]}(가게 ${RANK_SHOPS[2]}곳 + ${W().w.court} ${RANK_LINES}명) → ${W().ranks[3]}(${W().w.top} 가게 + ${W().w.court} 2명)\n${rankNext(state, p)}`)}>${W().ranks[r]}</i>`;
}

export const rankArt = (r: number) => artUrl(`dhs-rank-${r}.webp`);

/** 목표 창: 이 판에서 무엇을 하면 이기는지, 신분 사다리와 내 진행 */
export function goalSheet(state: GameState, me: number | null): string {
  const p = me !== null ? state.players[me] : null;
  const r = p ? rankOf(state, p) : -1;
  const shops = p?.cards.length ?? 0;
  const lines = p?.lines?.length ?? 0;
  const tops = p ? topShops(p) : 0;
  const endless = !state.goal;
  const cap = roundCap(state);
  const mark = (i: number) => (r < 0 ? '' : r >= i ? '<b class="gs-ok">✓</b>' : r === i - 1 ? '<b class="gs-next">다음 목표</b>' : '');
  const prog = (t: string) => (p ? `<small>${t}</small>` : '');
  const steps = [
    { name: W().ranks[1], need: `가게 ${RANK_SHOPS[1]}곳`, opens: `${W().w.court} 줄대기와, 계약해 둔 ${W().w.top} 가게가 열려요`, now: `가게 ${Math.min(shops, RANK_SHOPS[1])}/${RANK_SHOPS[1]}` },
    { name: W().ranks[2], need: `가게 ${RANK_SHOPS[2]}곳 + ${W().w.court} ${RANK_LINES}명`, opens: `${W().w.top}(맨 윗줄) 가게를 계약 없이 바로 들여요`, now: `가게 ${Math.min(shops, RANK_SHOPS[2])}/${RANK_SHOPS[2]} · ${W().w.court} ${Math.min(lines, RANK_LINES)}/${RANK_LINES}` },
    { name: W().ranks[3], need: `${W().w.top} 가게 1곳 + ${W().w.court} ${BALANCE_LINES}명`, opens: endless ? '마지막까지 명성을 쌓아요' : `명성을 채우면 ${W().w.guild} 추천을 받을 수 있어요`, now: `${W().w.top} ${Math.min(tops, 1)}/1 · ${W().w.court} ${Math.min(lines, BALANCE_LINES)}/${BALANCE_LINES}` },
  ];
  const ladder = steps
    .map((s, k) => `<li class="${r >= k + 1 ? 'done' : r === k ? 'next' : ''}"><span class="gs-name">${s.name}${mark(k + 1)}</span><span class="gs-need">${s.need} → ${s.opens}</span>${r >= k + 1 ? '' : prog(s.now)}</li>`)
    .join('');
  const fame = p ? points(p) : 0;
  const last = endless
    ? `<li class="${state.phase === 'over' && me !== null && state.winners.includes(me) ? 'done' : 'next'}"><span class="gs-name">${W().hero}</span><span class="gs-need">장이 파할 때 명성이 가장 높은 사람</span>${prog(`내 명성 ${fame}점`)}</li>`
    : `<li class="${r >= 3 ? 'next' : ''}"><span class="gs-name">${W().hero}</span><span class="gs-need">${iGa(W().ranks[3])} 명성 ${state.goal}점을 채우면 ${W().w.guild} 추천 → 그 바퀴까지 하고, 명성이 가장 높은 후보가 ${W().hero}</span>${prog(`내 명성 ${Math.min(fame, state.goal)}/${state.goal}점`)}</li>`;
  const path = state.stage && state.path && state.path.id !== 'crown';
  if (path) return `<p class="sheet-title">이 판의 목표 · ${esc(stageOf(state.stage!).path.name)}</p>${stageGoals(state)}<p class="sheet-sub gs-end">맞수가 먼저 추천을 받으면 내게 한 차례만 남아요. 지금 ${state.round}바퀴째.</p><div class="sheet-btns"><button class="btn ghost" data-act="close">닫기</button></div>`;
  const ends = endless
    ? `${W().w.court} 자리가 모두 차거나, 가게 한 단계가 바닥나거나, ${cap}바퀴째가 되면 그 바퀴까지 하고 끝나요.`
    : `누가 ${W().w.guild} 추천을 받거나, 아무도 못 받고 ${cap}바퀴째가 되면 그 바퀴까지 하고 끝나요.`;
  return `<p class="sheet-title">이 판의 목표 · ${W().w.heroFull}</p>
    <p class="sheet-sub">봇짐 하나 멘 ${W().ranks[0]}에서 시작해 신분을 올리고, 명성(점수)을 쌓아 ${iGa(W().w.heroFull)} 되면 이겨요. 명성은 가게 카드 점수와 ${W().w.court} 줄대기로 얻어요.</p>
    ${stageGoals(state)}
    <ol class="goal-ladder"><li class="${r >= 0 ? 'done' : ''}"><span class="gs-name">${W().ranks[0]}${r === 0 ? '<b class="gs-now">지금 여기</b>' : r > 0 ? '<b class="gs-ok">✓</b>' : ''}</span><span class="gs-need">봇짐 하나로 시작</span></li>${ladder}${last}</ol>
    <p class="sheet-sub gs-end"><b>판 길이 · ${endless ? '끝까지' : `${state.goal}점`}</b> ${ends} 지금 ${state.round}바퀴째.</p>
    <div class="sheet-btns"><button class="btn ghost" data-act="close">닫기</button></div>`;
}

/** 내 칸 맨 위: 지금 신분 그림 · 이름 · 다음 신분까지 */
export function rankPanel(state: GameState, p: Player): string {
  const r = rankOf(state, p);
  const steps = W().ranks.map((n, i) => `<i class="${i < r ? 'done' : i === r ? 'now' : ''}">${n}</i>`).join('<s>›</s>');
  return `<div class="me-rank rk${r}"><span class="mr-art" style="--art:url('${rankArt(r)}')"></span><span class="mr-txt"><b>${W().ranks[r]}</b><span class="mr-steps">${steps}<s>›</s><i>${W().hero}</i></span><em>${esc(rankNext(state, p))}</em><button class="mr-goal" data-act="goal">🎯 목표 보기</button></span></div>`;
}

/** 판이 끝난 뒤: 내가 걸어온 길 (바퀴 순서대로) */
export function chronicle(state: GameState, me: number): string[] {
  const p = state.players[me];
  const out: string[] = [];
  const at = (r?: number) => (r ? `${r}바퀴` : '');
  if (p.prov !== undefined) out.push(`1바퀴 · ${provinceOf(p.prov).name} ${provinceOf(p.prov).town}에서 봇짐 하나로 시작`);
  let top = false;
  let taxN = 0;
  let taxG = 0;
  for (const e of state.log) {
    if (e.kind === 'rank' && e.seat === me) out.push(`${at(e.round)} · ${iGa(W().ranks[e.rank])} 됨`);
    else if (e.kind === 'event' && e.hit?.includes(me)) out.push(`${at(e.round)} · ${rumorName(e.card)}에 걸림`);
    else if (e.kind === 'event' && e.hit && !isBoon(rumor(e.card).kind)) out.push(`${at(e.round)} · ${josa(rumorName(e.card), '을', '를')} 면역으로 넘김`);
    else if (e.kind === 'buy' && e.seat === me && !top && card(e.card).tier === 3) {
      top = true;
      out.push(`${at(e.round)} · ${W().w.top}에 첫 가게를 냄`);
    } else if (e.kind === 'line' && e.seat === me) out.push(`${at(e.round)} · ${courtTitle(e.court)}에게 줄을 댐 (명성 +${e.fame})`);
    else if (e.kind === 'tax' && e.seat === me) {
      taxN += 1;
      taxG += e.gems.length;
    } else if (e.kind === 'last' && e.seat === me) out.push(`${at(e.round)} · ${W().w.guild} 추천을 받음`);
  }
  if (taxN) out.push(`${W().w.office} 세금 ${taxN}번, 물산 ${taxG}개를 바침`);
  if (state.stage && state.path && state.path.id !== 'crown') out.push(`${state.round}바퀴 · ${state.winners.includes(me) ? `${josa(stageOf(state.stage).path.name, '을', '를')} 끝냄` : `${stageOf(state.stage).path.name}에서 한 걸음 모자람`}`);
  else out.push(state.winners.includes(me) ? `${state.round}바퀴 · 마침내 ${W().w.heroFull}에 오름` : `${state.round}바퀴 · ${W().ranks[rankOf(state, p)]}에서 여정을 마침`);
  return out;
}

/** 판을 여는 첫 장면 글 */
export function startLine(p: Player): string {
  return p.prov !== undefined ? W().startLore[p.prov] : '';
}

const TOP_NAMES = () => [...W().ranks, W().hero];
/** 내 기록 한 줄 (첫 화면·끝난 판) */
export function recordsHtml(): string {
  const r = readRecords(W().id);
  if (!r.plays) return '<p class="recs none">아직 기록이 없어요. 봇짐 하나로 첫 판을 시작해 보세요.</p>';
  const provs = W().provinces.filter((pv) => r.byProv[pv.color]).map((pv) => `${pv.name} ${r.byProv[pv.color]}`).join(' · ');
  return `<p class="recs"><b>내 기록</b> ${r.plays}판 · ${W().hero} ${r.wins}번${provs ? ` (${provs})` : ''}${r.best ? ` · 가장 빨리 ${r.best}바퀴` : ''} · 가장 높이 오른 신분 <b>${TOP_NAMES()[r.top]}</b></p>`;
}
