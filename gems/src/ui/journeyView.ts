import { PROVINCES } from '../game/daehaengsu';
import { STAGES, stageOf, taskDone, type Stage } from '../game/journey';
import type { GameState, StageId } from '../game/types';
import { cleared, easedLevel, journeyDone, nextStage, readJourney, retryCoins, starCount, totalStars, travelGift, unlocked, type JourneySave, type StageMark, type StageResult } from '../journeyStore';
import { gemName, THEME } from '../theme';

/** 팔도 여정 화면: 도 고르기(지도 두루마리) · 도 안내 · 끝난 판의 별 */

const BASE = import.meta.env.BASE_URL ?? '/';
const esc = (s: string) => s.replace(/[&<>"']/g, (m) => `&#${m.charCodeAt(0)};`);

export const stageArt = (id: StageId) => `${BASE}art/jn-${id}.webp`;
export const rivalArt = (id: StageId) => `${BASE}art/rival-${id}.webp`;

const LEVELS = ['', '보부상', '객주', '거상', '대행수'];

function starRow(m?: StageMark): string {
  const on = [m?.win, m?.task, m?.fast];
  return `<span class="jstars" aria-label="별 ${starCount(m)}개">${on.map((x) => `<i class="${x ? 'on' : ''}">★</i>`).join('')}</span>`;
}

/** 별 세 개를 따는 법 */
function starList(s: Stage, m?: StageMark, live?: { have: number; need: number; round: number }): string {
  const rows: [boolean, string][] = [
    [!!m?.win, `${s.rivals[0].name}${s.rivals.length > 1 ? ' 일행' : ''}보다 앞서 육의전 추천 받기 (명성 ${s.goal})`],
    [!!m?.task, `${s.task}${live ? ` · 지금 ${Math.min(live.have, live.need)}/${live.need}` : ''}`],
    [!!m?.fast, `${s.fast}바퀴 안에 이기기${live ? ` · 지금 ${live.round}바퀴째` : ''}`],
  ];
  return `<ol class="jgoals">${rows.map(([on, t]) => `<li class="${on ? 'on' : ''}"><i>★</i><span>${esc(t)}</span></li>`).join('')}</ol>`;
}

function giftHtml(colors: number[]): string {
  return colors.map((c) => `<span class="jgift g${c}"><img src="${BASE}art/coin-${c}.webp" alt="" />${esc(gemName(c))}</span>`).join('');
}

/** 여정 두루마리: 다섯 도가 길로 이어지고, 이긴 도에는 인장이 찍힌다 */
export function journeyHtml(open: StageId | null): string {
  const j = readJourney();
  const now = STAGES.find((s) => unlocked(j, s.id) && !cleared(j, s.id))?.id;
  const stops = STAGES.map((s, i) => {
    const can = unlocked(j, s.id);
    const done = cleared(j, s.id);
    return `<li class="jstop${can ? '' : ' shut'}${done ? ' done' : ''}${s.id === now ? ' now' : ''}">
      <button data-stage="${s.id}"${can ? '' : ' aria-disabled="true"'} style="--art:url('${stageArt(s.id)}')">
        <span class="js-no">${i + 1}</span>
        <span class="js-txt"><small>${esc(s.season)}</small><b>${esc(s.name)} ${esc(s.town)}</b><em>${esc(can ? s.title : `${STAGES[i - 1].name}를 먼저 지나야 해요`)}</em></span>
        ${can ? starRow(j.marks[s.id]) : '<span class="js-lock" aria-hidden="true">鎖</span>'}
        ${done ? `<i class="js-seal" aria-hidden="true">${s.seal}</i>` : ''}
      </button>
    </li>`;
  }).join('');
  const end = journeyDone(j);
  return `<div class="lobby journey">
    <div class="lobby-card jcard">
      <button class="hub-link" data-act="journey-back">‹ 처음 화면</button>
      <h1>팔도 여정</h1>
      <p class="tag">한 해 동안 다섯 도를 돌아 한양까지</p>
      <p class="jsum">별 ${totalStars(j)} / ${STAGES.length * 3}${end ? ' · <b>육의전 대행수에 오름</b>' : ''}</p>
      <ol class="jroad">${stops}
        <li class="jstop goal${end ? ' done' : ' shut'}"><div style="--art:url('${BASE}art/hero-dhs.webp')"><span class="js-txt"><small>여정의 끝</small><b>한양 육의전</b><em>${end ? '봇짐 하나로 시작해 대행수가 되었다' : '다섯 도의 인장을 모으면 문이 열려요'}</em></span></div></li>
      </ol>
    </div>
    ${open ? stageSheet(open, j) : ''}
  </div>`;
}

/** 도 안내: 맞수 · 특별 규칙 · 별 · 노잣돈 */
function stageSheet(id: StageId, j: JourneySave): string {
  const s = stageOf(id);
  const gift = travelGift(j, id);
  const tries = j.tries[id] ?? 0;
  const coins = retryCoins(j, id);
  const level = easedLevel(j, id, s.rivals[0].level);
  const pv = PROVINCES.find((p) => p.color === s.color)!;
  return `<div class="veil" data-act="stage-close"></div><div class="sheet jsheet jn-${id}" role="dialog" aria-label="${esc(s.name)} ${esc(s.town)}">
    <div class="jhero" style="--art:url('${stageArt(id)}')"><img src="${rivalArt(id)}" alt="" /><div class="jh-txt"><small>${esc(s.season)} · ${esc(s.name)} ${esc(s.town)}</small><b>${esc(s.title)}</b></div></div>
    <p class="jrival"><b>${esc(s.rivals[0].name)}</b> ${esc(s.rival.title)} <small>${LEVELS[level]} 실력${level < s.rivals[0].level ? ' (여러 번 겨룬 사이라 한 수 봐줘요)' : ''}${s.rivals.length > 1 ? ` · 길동무 ${s.rivals.slice(1).map((r) => esc(r.name)).join(', ')}` : ''} · ${esc(gemName(pv.color))} 특산</small></p>
    <div class="jrule"><b>${esc(s.rule)}</b><span>${esc(s.ruleText)}</span></div>
    ${starList(s, j.marks[id])}
    ${gift.length ? `<p class="jgifts"><b>노잣돈</b> 시작할 때 쥐고 가요 ${giftHtml(gift)}</p>` : `<p class="jgifts dim">이기면 ${esc(gemName(s.color))} 1개가 노잣돈이 되어, 다음 도부터 쥐고 시작해요.</p>`}
    ${coins ? `<p class="jgifts"><b>다시 온 손님 대접</b> <span class="jgift"><img src="${BASE}art/coin-5.webp" alt="" />${esc(THEME.gold)} ${coins}개</span></p>` : ''}
    <div class="sheet-btns"><button class="btn go" data-act="stage-go" data-id="${id}">${cleared(j, id) ? '다시 겨루기' : tries ? '다시 도전' : '길 떠나기'}</button><button class="btn ghost" data-act="stage-close">닫기</button></div>
  </div>`;
}

/** 판 안의 목표 창에 붙는 별 과제 */
export function stageGoals(state: GameState): string {
  if (!state.stage) return '';
  const s = stageOf(state.stage);
  return `<div class="jrule"><b>${esc(s.rule)}</b><span>${esc(s.ruleText)}</span></div>${starList(s, undefined, { ...taskDone(state), round: state.round })}`;
}

/** 끝난 판: 이번에 딴 별과 다음 길 */
export function stageOver(state: GameState, r: StageResult): string {
  const s = stageOf(state.stage!);
  const n = Number(r.now.win) + Number(r.now.task) + Number(r.now.fast);
  const task = taskDone(state);
  const rows: [boolean, boolean, string][] = [
    [r.now.win, r.fresh.win, `${s.name} ${s.town}에서 이기기`],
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

export const journeyName = () => `${THEME.title} · 팔도 여정`;
