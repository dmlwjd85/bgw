import { pathText, stageOf, stagesOf, taskDone, type Stage } from '../game/journey';
import { MASTER, masterHave } from '../game/paths';
import type { GameState, StageId } from '../game/types';
import { cleared, easedLevel, easedNeed, journeyDone, nextStage, readJourney, retryCoins, starCount, totalStars, travelGift, unlocked, type JourneySave, type StageMark, type StageResult } from '../journeyStore';
import { W, WORLDS } from '../game/world';
import { coinArt } from '../art';
import { gemName, THEME } from '../theme';

/** 여정 화면: 고장 고르기(지도 두루마리) · 도 안내 · 끝난 판의 별 */

const BASE = import.meta.env.BASE_URL ?? '/';
const esc = (s: string) => s.replace(/[&<>"']/g, (m) => `&#${m.charCodeAt(0)};`);

const folder = (id: StageId) => `${BASE}art/${WORLDS[stageOf(id).world].art}`;
export const stageArt = (id: StageId) => `${folder(id)}jn-${id}.webp`;
export const rivalArt = (id: StageId) => `${folder(id)}rival-${id}.webp`;
/** 여정 끝 칸과 첫 화면 바탕 */
export const heroArt = (): string => (W().id === 'joseon' ? `${BASE}art/hero-dhs.webp` : stageArt(stagesOf(W().id)[0].id));

const LEVELS = () => ['', `${W().ranks[0]}`, `${W().ranks[1]}`, `${W().ranks[2]}`, `${W().hero}`];

function starRow(m?: StageMark): string {
  const on = [m?.win, m?.task, m?.fast];
  return `<span class="jstars" aria-label="별 ${starCount(m)}개">${on.map((x) => `<i class="${x ? 'on' : ''}">★</i>`).join('')}</span>`;
}

/** 이 고장의 이기는 길 */
function pathBox(s: Stage, need = s.path.rule.need): string {
  return `<div class="jpath"><i>${s.path.seal}</i><span><b>${esc(s.path.name)}</b><em>${esc(pathText(s, need))}</em>${need < s.path.rule.need ? '<small>여러 번 겨룬 사이라 조금 덜 채워도 돼요.</small>' : ''}${s.path.rule.id === 'crown' ? '' : s.path.rule.foe ? `<small>${esc(s.rivals[0].name)}도 같은 길로 겨뤄요. 맞수는 ${esc(s.path.unit)} ${s.path.rule.foe}번이면 이겨요.</small>` : `<small>맞수는 명성 ${s.goal}점과 자격을 갖춰 추천을 노려요.</small>`}</span></div>`;
}

/** 에도 달인의 길: 열네 칸 가운데 무엇을 채웠나 */
export function masterHtml(state: GameState | null): string {
  const done = new Set(state?.mastered ?? []);
  return `<ol class="mroad" aria-label="다시 밟은 길 ${done.size}가지">${MASTER.map((m) => {
    const have = state ? Math.min(m.need, masterHave(state, m.id)) : 0;
    return `<li class="${done.has(m.id) ? 'on' : ''}"><i>${m.seal}</i><span><b>${m.name}</b><em>${esc(m.text)}${!state || done.has(m.id) || m.need === 1 ? '' : ` · ${have}/${m.need}`}</em></span></li>`;
  }).join('')}</ol>`;
}
/** 별 세 개를 따는 법 */
function starList(s: Stage, m?: StageMark, live?: { have: number; need: number; round: number }): string {
  const rows: [boolean, string][] = [
    [!!m?.win, `${s.rivals[0].name}${s.rivals.length > 1 ? ' 일행' : ''}보다 앞서 ${s.path.name} 끝내기`],
    [!!m?.task, `${s.task}${live ? ` · 지금 ${Math.min(live.have, live.need)}/${live.need}` : ''}`],
    [!!m?.fast, `${s.fast}바퀴 안에 이기기${live ? ` · 지금 ${live.round}바퀴째` : ''}`],
  ];
  return `<ol class="jgoals">${rows.map(([on, t]) => `<li class="${on ? 'on' : ''}"><i>★</i><span>${esc(t)}</span></li>`).join('')}</ol>`;
}

function giftHtml(colors: number[]): string {
  return colors.map((c) => `<span class="jgift g${c}"><img src="${coinArt(c)}" alt="" />${esc(gemName(c))}</span>`).join('');
}

/** 여정 두루마리: 다섯 고장이 길로 이어지고, 이긴 곳에는 인장이 찍힌다 */
export function journeyHtml(open: StageId | null): string {
  const j = readJourney();
  const STAGES = stagesOf(W().id);
  const now = STAGES.find((s) => unlocked(j, s.id) && !cleared(j, s.id))?.id;
  const stops = STAGES.map((s, i) => {
    const can = unlocked(j, s.id);
    const done = cleared(j, s.id);
    return `<li class="jstop${can ? '' : ' shut'}${done ? ' done' : ''}${s.id === now ? ' now' : ''}">
      <button data-stage="${s.id}"${can ? '' : ' aria-disabled="true"'} style="--art:url('${stageArt(s.id)}')">
        <span class="js-no">${i + 1}</span>
        <span class="js-txt"><small>${esc(s.season)}</small><b>${esc(s.name)} ${esc(s.town)}</b><em>${esc(can ? s.title : i ? `${STAGES[i - 1].town}부터 이겨야 길이 열려요` : `${W().id === 'japan' ? '둘째' : '첫째'} 편을 끝내면 길이 열려요`)}</em></span>
        ${can ? starRow(j.marks[s.id]) : '<span class="js-lock" aria-hidden="true">鎖</span>'}
        ${done ? `<i class="js-seal" aria-hidden="true">${s.seal}</i>` : ''}
      </button>
    </li>`;
  }).join('');
  const end = journeyDone(j, W().id);
  return `<div class="lobby journey">
    <div class="lobby-card jcard">
      <button class="hub-link" data-act="journey-back">‹ 처음 화면</button>
      <h1>${W().w.road}</h1>
      <p class="tag">${W().w.roadTag}</p>
      <button class="lg-open" data-act="ledger">장부 펼치기</button>
      <p class="jsum">별 ${totalStars(j, W().id)} / ${STAGES.length * 3}${end ? ` · <b>${W().w.roadDone}</b>` : ''}</p>
      <ol class="jroad">${stops}
        <li class="jstop goal${end ? ' done' : ' shut'}"><div style="--art:url('${heroArt()}')"><span class="js-txt"><small>여정의 끝</small><b>${W().w.roadEnd}</b><em>${end ? W().w.roadEndOpen : W().w.roadEndShut}</em></span></div></li>
      </ol>
    </div>
    ${open ? stageSheet(open, j) : ''}
  </div>`;
}

/** 고장 안내: 맞수 · 특별 규칙 · 별 · 노잣돈 */
function stageSheet(id: StageId, j: JourneySave): string {
  const s = stageOf(id);
  const gift = travelGift(j, id);
  const tries = j.tries[id] ?? 0;
  const coins = retryCoins(j, id);
  const level = easedLevel(j, id, s.rivals[0].level);
  return `<div class="veil" data-act="stage-close"></div><div class="sheet jsheet jn-${id}" role="dialog" aria-label="${esc(s.name)} ${esc(s.town)}">
    <div class="jhero" style="--art:url('${stageArt(id)}')"><img src="${rivalArt(id)}" alt="" /><div class="jh-txt"><small>${esc(s.season)} · ${esc(s.name)} ${esc(s.town)}</small><b>${esc(s.title)}</b></div></div>
    <p class="jrival"><b>${esc(s.rivals[0].name)}</b> ${esc(s.rival.title)} <small>${LEVELS()[level]} 실력${level < s.rivals[0].level ? ' (여러 번 겨룬 사이라 한 수 봐줘요)' : ''}${s.rivals.length > 1 ? ` · 길동무 ${s.rivals.slice(1).map((r) => esc(r.name)).join(', ')}` : ''} · ${esc(gemName(s.color))} 특산</small></p>
    ${pathBox(s, easedNeed(j, id))}${s.id === 'edo' ? masterHtml(null) : ''}
    <div class="jrule"><b>${esc(s.rule)}</b><span>${esc(s.ruleText)}</span></div>
    ${starList(s, j.marks[id])}
    ${gift.length ? `<p class="jgifts"><b>노잣돈</b> 시작할 때 쥐고 가요 ${giftHtml(gift)}</p>` : `<p class="jgifts dim">이기면 ${esc(gemName(s.color))} 1개가 노잣돈이 되어, 다음 ${W().w.home}부터 쥐고 시작해요.</p>`}
    ${coins ? `<p class="jgifts"><b>다시 온 손님 대접</b> <span class="jgift"><img src="${coinArt(5)}" alt="" />${esc(THEME.gold)} ${coins}개</span></p>` : ''}
    ${s.history ? `<p class="jhist"><b>실제 역사</b> ${esc(s.history)}</p>` : ''}
    <div class="sheet-btns"><button class="btn go" data-act="stage-go" data-id="${id}">${cleared(j, id) ? '다시 겨루기' : tries ? '다시 도전' : '길 떠나기'}</button><button class="btn ghost" data-act="stage-close">닫기</button></div>
  </div>`;
}

/** 판 안의 목표 창에 붙는 별 과제 */
export function stageGoals(state: GameState): string {
  if (!state.stage) return '';
  const s = stageOf(state.stage);
  return `${pathBox(s, state.path?.need)}${s.id === 'edo' ? masterHtml(state) : ''}<div class="jrule"><b>${esc(s.rule)}</b><span>${esc(s.ruleText)}</span></div>${starList(s, undefined, { ...taskDone(state), round: state.round })}`;
}

/** 끝난 판: 이번에 딴 별과 다음 길 */
export function stageOver(state: GameState, r: StageResult): string {
  const s = stageOf(state.stage!);
  const n = Number(r.now.win) + Number(r.now.task) + Number(r.now.fast);
  const task = taskDone(state);
  const rows: [boolean, boolean, string][] = [
    [r.now.win, r.fresh.win, `${s.path.name} 끝내기`],
    [r.now.task, r.fresh.task, `${s.task} (${Math.min(task.have, task.need)}/${task.need})`],
    [r.now.fast, r.fresh.fast, `${s.fast}바퀴 안에 이기기 (${state.round}바퀴)`],
  ];
  return `<div class="jover">
    <p class="jo-stars" aria-label="별 ${n}개">${[0, 1, 2].map((i) => `<i class="${i < n ? 'on' : ''}" style="--k:${i}">★</i>`).join('')}</p>
    <ul>${rows.map(([on, fresh, t]) => `<li class="${on ? 'on' : ''}">${on ? '★' : '☆'} ${esc(t)}${fresh ? ' <b>새로 땄어요</b>' : ''}</li>`).join('')}</ul>
    ${r.firstClear && nextStage(s.id) ? `<p class="jo-gift">노잣돈으로 ${giftHtml([s.color])} 1개를 얻었어요</p>` : !r.now.win ? `<p class="jo-gift dim">${esc(s.ruleText)}</p>` : ''}
  </div>`;
}

/** 판 뒤 배경에 흩날리는 것 (계절마다 다르게). 자리는 늘 같아 다시 그려도 끊기지 않는다 */
const FX: Record<StageId, { cls: string; n: number }> = {
  jeolla: { cls: 'petal', n: 12 },
  gangwon: { cls: 'rain', n: 26 },
  hwanghae: { cls: 'glint', n: 16 },
  pyeongan: { cls: 'snow', n: 22 },
  gyeonggi: { cls: 'spark', n: 16 },
  chaekmun: { cls: 'leaf', n: 14 },
  simyang: { cls: 'snow', n: 24 },
  sanhae: { cls: 'rain', n: 14 },
  yurichang: { cls: 'fluff', n: 18 },
  yeolha: { cls: 'spark', n: 20 },
  tsushima: { cls: 'petal', n: 14 },
  tomo: { cls: 'glint', n: 18 },
  osaka: { cls: 'spark', n: 22 },
  kyoto: { cls: 'leaf', n: 18 },
  edo: { cls: 'snow', n: 14 },
};
export function stageFx(id: StageId): string {
  const { cls, n } = FX[id];
  const bits = Array.from({ length: n }, (_, i) => {
    const x = (i * 61 + 7) % 100;
    const y = (i * 37 + 11) % 100;
    const d = (((i * 29) % 50) / 10).toFixed(1);
    const s = (0.7 + ((i * 13) % 7) / 10).toFixed(1);
    return `<i style="--x:${x}%;--y:${y}%;--d:-${d}s;--s:${s}"></i>`;
  }).join('');
  return `<div class="jn-back" aria-hidden="true" style="--art:url('${stageArt(id)}')"><div class="jn-fx ${cls}">${bits}</div></div>`;
}

