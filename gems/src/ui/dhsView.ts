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

/** 장날 띠: 오늘 장날 · 다음 소문 · 시세판 */
export function fairHtml(state: GameState, me: number | null, lit = false): string {
  const ev = state.event ?? null;
  const art = ev ? rumorArt(ev) : '';
  const now = ev
    ? `<div class="jd now"><span class="jd-art"${art ? ` style="--art:url('${art}')"` : ''}></span><span class="jd-txt"><small>오늘 장날</small><b>${esc(rumorName(ev))}</b><em>${esc(rumorText(ev))}</em></span></div>`
    : `<div class="jd now"><span class="jd-art"></span><span class="jd-txt"><small>오늘 장날</small><b>첫 장</b><em>장이 막 섰어요</em></span></div>`;
  const peek = me !== null && state.courts?.some((r) => r.id === 'sangseon' && r.slots.includes(me));
  const after = peek && state.rumorDeck?.[0] ? ` · 그다음 ${esc(rumorName(state.rumorDeck[0]))}` : '';
  const next = state.rumor
    ? `<div class="jd next"><small>다음 바퀴 소문</small><b>${esc(rumorName(state.rumor))}</b>${after ? `<em>${after.slice(3)}</em>` : ''}</div>`
    : '';
  const prices = ([0, 1, 2, 3, 4] as Color[])
    .map((c) => {
      const v = state.prices?.[c] ?? 0;
      const cls = v > 0 ? 'up' : v < 0 ? 'down' : '';
      const sign = v > 0 ? `▲${v}` : v < 0 ? `▼${-v}` : '보통';
      return `<span class="price g${c} ${cls}" aria-label="${gemName(c)} 시세 ${sign}"><i style="--coin:url('${BASE}art/coin-${c}.webp')"></i><b>${sign}</b></span>`;
    })
    .join('');
  return `<div class="fair${lit ? ' coach-lit' : ''}">${now}${next}<div class="prices" aria-label="오늘 시세: 가게 값이 이만큼 오르내려요">${prices}</div></div>`;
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
  return `${THEME.reserveWord} ${p.reserved.length} · 줄 ${p.lines?.length ?? 0} · 짐 ${goodsCount(p)}/${taxLimit(state)}`;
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
    <p class="sheet-sub">바칠 것 · ${esc(payText(c.pay, gemName))}${c.peek ? ' · 장날 소문을 한 장 더 미리 봐요' : ''}</p>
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
  const qing = state.event && rumor(state.event).kind === 'qing' ? rumor(state.event).color : null;
  const marked = (g: number) => picks.filter((x) => x === g).length;
  const piles = ([0, 1, 2, 3, 4] as Color[])
    .filter((g) => p.tokens[g] > 0)
    .map((g) => `<button class="pile g${g}${marked(g) ? ' sel1' : ''}" data-sell="${g}"><span class="stack g${g}" style="--coin:url('${BASE}art/coin-${g}.webp');--n:1"><i style="--i:0"></i><b class="stack-n">${p.tokens[g] - marked(g)}</b></span>${marked(g) ? `<em>-${marked(g)}</em>` : ''}</button>`)
    .join('');
  const rule = one ? '전당포가 있어서 1개만 팔아도 돼요.' : qing !== null ? `청나라 사신 행차: ${gemName(qing)}은 1개만 팔아도 돼요.` : '아무 물산 2개를 엽전 1개로 바꿔요.';
  const ok = (picks.length === 2 || (picks.length === 1 && (one || picks[0] === qing))) && state.bank[GOLD] > 0;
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
  const lim = taxLimit(state);
  const port = hasSpecial(p, 'port');
  return `<p class="sheet-title">관아에서 세금을 걷어요</p>
    <p class="sheet-sub">물산이 ${lim}개를 넘었어요(${goodsCount(p)}개). 넘친 만큼${port ? '' : ' + 1개'}, ${due}개를 바쳐 주세요.${port ? ' 포구 덕에 1개 면제!' : ''} 엽전은 안 걷어요.</p>`;
}

export function dhsHelp(goal: number): string {
  return `<p class="sheet-title">조선 대행수 · 어떻게 해요?</p>
    <ol class="help">
      <li>내 차례엔 하나: <b>물산 받기</b> · <b>가게 들이기</b> · <b>계약</b> · <b>팔기</b> · <b>줄대기</b></li>
      <li>물산은 서로 다른 것 2개, 또는 같은 것 2개(4개 이상 남았을 때). 객주 현판이 있으면 1개 더.</li>
      <li>내 지방 특산물은 늘 1개 할인. 장날마다 시세가 오르내려 가게 값이 바뀌어요(3바퀴마다 보통 쪽으로).</li>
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
