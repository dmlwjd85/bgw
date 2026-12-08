import { card } from '../game/cards';
import {
  canLine,
  court,
  courtMet,
  courtPayment,
  goodsCount,
  hasSpecial,
  needText,
  nextFame,
  partnerColor,
  payText,
  provinceOf,
  rumor,
  eventFor,
  immuneProv,
  isImmune,
  IMMUNE_WHY,
  isBoon,
  RUMOR_INFO,
  SPECIAL_INFO,
  specialOf,
  taxDue,
  taxLimit,
  type SpecialKind,
} from '../game/daehaengsu';
import { payment, points } from '../game/engine';
import { GOLD, type Color, type GameState, type Gem, type Player } from '../game/types';
import { THEME, gemName } from '../theme';

/** 조선 대행수 화면 조각: 측근 줄 · 장날 · 시세 · 지방 · 팔기 · 세금 */

const BASE = import.meta.env.BASE_URL ?? '/';
const esc = (s: string) => s.replace(/[&<>"']/g, (m) => `&#${m.charCodeAt(0)};`);
const off = (blocked: boolean) => (blocked ? ' aria-disabled="true"' : '');

export const courtArt = (id: string) => `${BASE}art/noble-${court(id).portrait}.webp`;
export const courtFull = (id: string) => `${BASE}art/noble-full-${court(id).portrait}.webp`;
export const rumorArt = (id: string) => {
  const a = RUMOR_INFO[rumor(id).kind].art;
  return a < 0 ? '' : `${BASE}art/jangnal-${a}.webp`;
};

export function rumorName(id: string): string {
  const r = rumor(id);
  const info = RUMOR_INFO[r.kind];
  return ['har', 'dro', 'sink', 'qing'].includes(r.kind) ? `${info.name} · ${gemName(r.color)}` : info.name;
}

export function rumorText(id: string): string {
  const r = rumor(id);
  return RUMOR_INFO[r.kind].text(gemName(r.color));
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
      const full = row.slots.length >= 3;
      return `<button class="court${ready ? ' ready' : ''}${full ? ' full' : ''}${lit.includes(row.id) ? ' coach-lit' : ''}" data-court="${row.id}" aria-label="${esc(c.title)}: ${esc(needText(c.need, gemName))}, 바칠 것 ${esc(payText(c.pay, gemName))}">
        <span class="medal" style="--art:url('${courtArt(row.id)}')"></span>
        <b class="ct-title">${esc(c.title)}</b>
        <span class="ct-need${met ? ' met' : ''}">${esc(needText(c.need, gemName))}</span>
        <span class="ct-pay">${esc(payText(c.pay, gemName))}</span>
        <span class="ct-slots">${slotsHtml(state, row.id, me)}</span>
      </button>`;
    })
    .join('');
}

/** 장날 띠: 이번 바퀴 장날(예고 없음) · 면역인 도 · 남은 카드 수 */
export function fairHtml(state: GameState, me: number | null, lit = false): string {
  const ev = state.event ?? null;
  const art = ev ? rumorArt(ev) : '';
  const left = state.rumorDeck?.length ?? 0;
  let body: string;
  if (ev) {
    const r = rumor(ev);
    const prov = immuneProv(r.kind);
    const p = me !== null ? state.players[me] : null;
    const safe = p ? isImmune(state, p) : false;
    const shield = p && !(prov !== null && p.prov === prov) && safe ? ' (상선 덕)' : '';
    const boon = isBoon(r.kind);
    const who = boon ? '좋은 일 · 모두가 받아요' : prov !== null ? `${provinceOf(prov).name} 상인은 면역 · ${IMMUNE_WHY[r.kind]}` : '';
    body = `<div class="jd now ${boon ? 'boon' : 'hit'}"><span class="jd-art"${art ? ` style="--art:url('${art}')"` : ''}></span><span class="jd-txt"><small>이번 바퀴 장날</small><b>${esc(rumorName(ev))}</b><em>${esc(rumorText(ev))}</em><em class="immune">${esc(who)}</em></span></div>
      ${p && !boon ? `<div class="jd me ${safe ? 'safe' : 'hurt'}"><b>${safe ? `나는 면역!${shield}` : '나도 걸려요'}</b></div>` : ''}`;
  } else {
    body = `<div class="jd now"><span class="jd-art calm"></span><span class="jd-txt"><small>이번 바퀴 장날</small><b>평온한 장</b><em>장날 카드는 아무 때나 터져요 (예고 없음)</em></span></div>`;
  }
  return `<div class="fair${ev ? ' on' : ''}${lit ? ' coach-lit' : ''}">${body}<div class="jd-left" aria-label="남은 장날 카드 ${left}장">남은 장날 카드 ${left}장</div></div>`;
}

/** 지방 꼬리표 */
export function provBadge(p: Player): string {
  if (p.prov === undefined) return '';
  const pv = provinceOf(p.prov);
  return `<span class="prov g${p.prov}" title="${pv.name} ${pv.town} · ${gemName(p.prov)} 1개 늘 할인">${pv.name}</span>`;
}

/** 내가 가진 특수 가게 현판 */
export function mySpecials(p: Player): string {
  const kinds = [...new Set(p.cards.map(specialOf).filter((k): k is SpecialKind => !!k))];
  if (!kinds.length && p.prov === undefined) return '';
  const prov = p.prov !== undefined ? `<span class="sp prov-sp g${p.prov}">${provinceOf(p.prov).name} 특산 · ${gemName(p.prov)} −1</span>` : '';
  const sps = kinds.map((k) => `<span class="sp" title="${SPECIAL_INFO[k].text}"><b>${SPECIAL_INFO[k].name}</b> ${SPECIAL_INFO[k].text}</span>`).join('');
  return `<div class="me-sp">${prov}${sps}${p.partnerUsed === false ? '<span class="sp pt">동업패 1장</span>' : ''}</div>`;
}

export function specialTag(id: string): string {
  const k = specialOf(id);
  return k ? `<span class="cd-sp" title="${SPECIAL_INFO[k].text}">${SPECIAL_INFO[k].name}</span>` : '';
}

/** 시세까지 붙인 가게 값 (카드에 그대로 쓰는 값) */
export function priced(state: GameState, id: string): number[] {
  const cost = card(id).cost;
  return cost.map((n, c) => (n ? Math.max(0, n + (state.prices?.[c] ?? 0)) : 0));
}

export function chipMeta(state: GameState, p: Player): string {
  return `${THEME.reserveWord} ${p.reserved.length} · 줄 ${p.lines?.length ?? 0} · 짐 ${goodsCount(p)}/${taxLimit(state, p)}`;
}

/** 가게 창: 동업 들이기 단추 */
export function partnerBtn(state: GameState, me: number, id: string, myTurn: boolean): string {
  const p = state.players[me];
  if (p.partnerUsed) return '';
  const color = partnerColor(state, me, id);
  if (color === null) return '';
  const friend = state.players[(me + 1) % state.players.length];
  const plain = payment(p, id, state);
  const withP = payment(p, id, state, color);
  if (!withP) return '';
  const saves = plain ? '' : ' 지금 들일 수 있어요';
  return `<button class="btn" data-act="buy-partner" data-id="${id}"${off(!myTurn)}>동업으로 ${THEME.buyWord}<small>${esc(friend.name)}의 ${gemName(color)} 1개 빌림 · ${esc(friend.name)} 명성 +1 · 한 판 한 번${saves}</small></button>`;
}

/** 측근 창 */
export function courtSheet(state: GameState, me: number | null, id: string, seated: boolean, myTurn: boolean): string {
  const c = court(id);
  const row = state.courts?.find((r) => r.id === id);
  const who = (row?.slots ?? []).map((s, i) => `${esc(state.players[s].name)} +${c.fame[i]}`).join(' · ') || '아직 아무도 없어요';
  const why = me !== null ? canLine(state, me, id) : null;
  const p = me !== null ? state.players[me] : null;
  const pay = p ? courtPayment(p, id) : null;
  const payNow = pay ? pay.map((n, g) => (n ? `${gemName(g)} ${n}` : '')).filter(Boolean).join(', ') || '바칠 것 없음' : '';
  const fame = nextFame(state, id);
  return `<div class="court-hero"><img src="${courtFull(id)}" alt="" /></div>
    <p class="sheet-title">${esc(c.title)}</p>
    <p class="sheet-sub">조건 · ${esc(needText(c.need, gemName))}${p && courtMet(p, id) ? ' ✓' : ''}</p>
    <p class="sheet-sub">바칠 것 · ${esc(payText(c.pay, gemName))}${c.shield ? ' · 줄을 대면 그 뒤로 장날 카드에 면역' : ''}</p>
    <p class="sheet-sub">명성 ${c.fame.join(' / ')} (먼저 줄 댄 순서) · ${who}</p>
    ${pay && myTurn && !why ? `<p class="sheet-sub">낼 것: ${payNow}</p>` : ''}
    <div class="sheet-btns">
      ${seated ? `<button class="btn go" data-act="line" data-id="${id}"${off(!myTurn || !!why || !fame)}>줄대기${fame ? ` (명성 +${fame})` : ''}</button>` : ''}
      <button class="btn ghost" data-act="close">닫기</button>
    </div>`;
}

/** 팔기 창: 물산 2개 → 엽전 1개 (전당포·청나라 사신은 1개) */
export function sellSheet(state: GameState, me: number, picks: Color[]): string {
  const p = state.players[me];
  const one = hasSpecial(p, 'pawn');
  const glut = eventFor(state, p, 'har');
  const marked = (g: number) => picks.filter((x) => x === g).length;
  const piles = ([0, 1, 2, 3, 4] as Color[])
    .filter((g) => p.tokens[g] > 0)
    .map((g) => `<button class="pile g${g}${marked(g) ? ' sel1' : ''}" data-sell="${g}"><span class="stack g${g}" style="--coin:url('${BASE}art/coin-${g}.webp');--n:1"><i style="--i:0"></i><b class="stack-n">${p.tokens[g] - marked(g)}</b></span>${marked(g) ? `<em>-${marked(g)}</em>` : ''}</button>`)
    .join('');
  const trade = state.event && rumor(state.event).kind === 'trade' ? rumor(state.event).color : null;
  const rule = (one ? '전당포가 있어서 1개만 팔아도 돼요.' : trade !== null ? `청나라 교역: ${gemName(trade)}은 1개만 팔아도 돼요.` : '아무 물산 2개를 엽전 1개로 바꿔요.') + (glut !== null ? ` 풍년 값 폭락: ${gemName(glut)}은 이번 바퀴 못 팔아요.` : '');
  const ok = (picks.length === 2 || (picks.length === 1 && (one || picks[0] === trade))) && state.bank[GOLD] > 0;
  return `<p class="sheet-title">물산 팔기</p>
    <p class="sheet-sub">${rule} 엽전은 아무 물산 대신 쓸 수 있어요. (남은 엽전 ${state.bank[GOLD]})</p>
    <div class="bank">${piles || '<span class="empty">팔 물산이 없어요</span>'}</div>
    <div class="sheet-btns">
      <button class="btn ghost" data-act="sell-reset">다시</button>
      <button class="btn go" data-act="sell"${off(!ok)}>엽전 1개로 팔기</button>
      <button class="btn ghost" data-act="close">닫기</button>
    </div>`;
}

/** 세금 창 머리말 */
export function taxHead(state: GameState, me: number): string {
  const p = state.players[me];
  const due = taxDue(state, me);
  const lim = taxLimit(state, p);
  const port = hasSpecial(p, 'port');
  return `<p class="sheet-title">관아에서 세금을 걷어요</p>
    <p class="sheet-sub">물산이 ${lim}개를 넘었어요(${goodsCount(p)}개). 넘친 만큼${port ? '' : ' + 1개'}, ${due}개를 바쳐 주세요.${port ? ' 포구 덕에 1개 면제!' : ''} 엽전은 안 걷어요.</p>`;
}

export function dhsHelp(goal: number): string {
  return `<p class="sheet-title">조선 대행수 · 어떻게 해요?</p>
    <ol class="help">
      <li>내 차례엔 하나: <b>물산 받기</b> · <b>가게 들이기</b> · <b>계약</b> · <b>팔기</b> · <b>줄대기</b></li>
      <li>물산은 서로 다른 것 1~2개, 또는 같은 것 2개(4개 이상 남았을 때). 객주 현판이 있으면 1개 더.</li>
      <li>내 지방 특산물은 늘 1개 할인.</li>
      <li>장날 카드: 앉은 도마다 1장씩. 바퀴가 시작될 때 예고 없이 터지고, 한 판에 한 번씩, 그 바퀴 동안만. 도마다 면역 카드가 하나 있어요 — 경기 암행어사 · 전라 가뭄 · 평안 청 사신 접대 · 강원 조운선 · 황해 풍년 값 폭락. 상선에게 줄을 대면 모든 나쁜 장날 카드에 면역.</li>
      <li>좋은 일 카드 2장도 섞여 있어요: 대풍년(그 물산 가게 1개씩 싸짐) · 청나라 교역(그 물산 1개만 팔아도 엽전). 모두가 받아요.</li>
      <li>계약은 시장 가게만, 2장까지(역참 3장). 계약한 가게는 들일 때 1개 깎아 줘요. 엽전은 안 줘요.</li>
      <li>물산 2개를 팔면 엽전 1개. 엽전은 아무 물산 대신.</li>
      <li>측근 조건(가게)을 채우고 물산을 바치면 줄대기: 먼저 온 순서로 명성 3·2·1.</li>
      <li>차례가 끝날 때 물산이 8개(암행어사 땐 6개)를 넘으면 넘친 만큼 + 1개를 세금으로.</li>
      <li>동업패 한 장: 다음 차례 사람의 가게 할인 1개를 빌려 들이고, 그 사람은 명성 +1.</li>
      <li>육의전 추천: 명성 ${goal}, 또는 육의전 가게 + 명성 ${goal - 3}, 또는 측근 3명 + 명성 ${goal - 5}. 그 바퀴까지 하고 끝. 같으면 남은 물산이 많은 사람.</li>
    </ol>
    <div class="sheet-btns"><button class="btn ghost" data-act="close">닫기</button></div>`;
}

export function overSub(p: Player): string {
  return `가게 ${p.cards.length}곳 · 줄 ${p.lines?.length ?? 0} · 명성 ${points(p)}`;
}

export const sellableGems = (p: Player): Gem[] => ([0, 1, 2, 3, 4] as Gem[]).filter((g) => p.tokens[g] > 0);
