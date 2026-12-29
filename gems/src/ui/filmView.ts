import { BASE_ART } from '../art';
import { preloadVoices, type Voice } from '../audio';
import { FILMS, filmOf, actOf, type Shot, type ShotArt } from '../game/film';
import { pathText, stageOf, stagesOf } from '../game/journey';
import { MASTER, onPath, pathHave } from '../game/paths';
import { balanced, rankOf } from '../game/daehaengsu';
import { points } from '../game/engine';
import type { GameState, StageId } from '../game/types';
import { W, WORLDS } from '../game/world';
import type { WorldId } from '../game/worlds/types';
import { cleared, easedNeed, readJourney, type JourneySave } from '../journeyStore';
import { filmScene, storyScene } from './cutscene';
import { heroArt, rivalArt, stageArt } from './journeyView';
import { rankArt } from './dhsView';

/** 여정을 영화처럼 이어 주는 화면들: 포스터 · 막 · 이야기 장면 · 판 중간 자막 · 끝 자막 · 달인의 장부 */

const esc = (s: string) => s.replace(/[&<>"']/g, (m) => `&#${m.charCodeAt(0)};`);
const filmArt = (a: ShotArt) => `${BASE_ART}film/${a}.webp`;
/** 세로 화면 카메라: 어디서 어디로 */
const PAN: Partial<Record<ShotArt, [number, number]>> = { elder: [0.06, 0.86], ledger: [0.95, 0.55], three: [0, 0.8], rice: [0.85, 0.32], ship: [0.75, 0.36], reunion: [0.22, 0.72], child: [0.9, 0.3] };
const NO = ['첫째', '둘째', '셋째', '넷째', '다섯째'];
/** 판 중간 한마디의 차례 */
const BEATS = ['half', 'lead', 'near', 'last'] as const;

function shoot(s: Shot, id: StageId, voice: Voice, rank = 0) {
  const wide = s.art !== 'rival' && s.art !== 'stage' && s.art !== 'hero';
  storyScene({
    img: s.art === 'rival' ? rivalArt(id) : s.art === 'hero' ? rankArt(rank) : '',
    bg: s.art === 'gate' ? stageArt('chaekmun') : wide ? filmArt(s.art) : s.art === 'hero' ? heroArt() : stageArt(id),
    herald: s.herald, name: s.name, seal: s.seal, title: s.title, line: s.line, story: s.story ?? ' ', pan: PAN[s.art], voice,
  });
}

/** 편의 포스터와 머리 이야기 */
function prologue(world: WorldId) {
  const film = filmOf(world);
  if (!film) return;
  const id = stagesOf(world)[0].id;
  filmScene({ kind: 'poster', no: film.no, title: film.title, tag: film.tag, bg: filmArt(world === 'joseon' ? 'elder' : world === 'japan' ? 'ship' : 'three'), pan: world === 'joseon' ? 0.95 : world === 'japan' ? 0.7 : 0.12 });
  film.prologue.forEach((x, i) => shoot(x, id, `f-${world}-p${i}`));
}

/** 막 제목 → 도착 → 맞수의 이야기 */
function arrive(id: StageId) {
  const s = stageOf(id);
  const act = actOf(id);
  const n = stagesOf(s.world).findIndex((x) => x.id === id);
  filmScene({ kind: 'act', no: `${NO[n]} 막`, title: act.name, tag: `${s.season}, ${s.name} ${s.town}`, bg: stageArt(id) });
  storyScene({ img: '', bg: stageArt(id), herald: `${s.season} · ${s.name}`, name: s.town, seal: s.seal, title: s.title, line: s.arrive, story: `이곳의 규칙 · ${s.rule}`, voice: `a-${id}` });
  shoot(act.open, id, `o-${id}`);
}

/** 판을 두는 동안 나올 말: 바로 이어 말할 수 있게 먼저 받아 둔다 */
const ahead = (id: StageId): Voice[] => [...BEATS.map((k): Voice => `b-${id}-${k}`), 'dh-pick', `w-${id}`, `l-${id}`, `c-${id}`];

/** 여는 장면: (편의 첫 판이면 포스터와 머리 이야기) → 막 제목 → 도착 → 맞수의 이야기 → 이기는 길 */
export function openScenes(id: StageId, first: boolean) {
  const s = stageOf(id);
  if (first) prologue(s.world);
  arrive(id);
  preloadVoices(ahead(id));
  storyScene({ img: rivalArt(id), bg: stageArt(id), herald: '이기는 길', name: s.path.name, seal: s.path.seal, title: `${s.rivals[0].name}${s.path.rule.foe ? '도 같은 길로 겨룬다' : `, ${s.rival.title}`}`, line: pathText(s, easedNeed(readJourney(), id)), story: s.path.rule.id === 'crown' ? `명성 ${s.goal}점 · 먼저 추천받으면 이겨요` : `${s.rivals[0].name}보다 먼저 닿아야 해요` });
}

/** 바로 다시 겨룰 때 */
export function rematchScene(id: StageId) {
  const s = stageOf(id);
  storyScene({ img: rivalArt(id), bg: stageArt(id), herald: '다시 겨루기', name: s.rivals[0].name, seal: s.path.seal, title: s.rival.title, line: s.rival.hello, story: `${s.path.name} · ${pathText(s, easedNeed(readJourney(), id))}`, voice: `h-${id}` });
  preloadVoices(ahead(id));
}

/** 처음 이겼을 때: 도장과 함께 비법이 떠오른다 */
export function closeScene(id: StageId) {
  const s = stageOf(id);
  shoot({ ...actOf(id).close, story: `비법 · ${s.path.lesson}` }, id, `c-${id}`);
}

/** 편을 끝냈을 때: 결말 → 끝 자막 → 뒷이야기 */
export function endFilm(world: WorldId, lastStage: StageId) {
  const film = filmOf(world);
  if (!film) return;
  const j = readJourney();
  film.ending.forEach((x, i) => shoot(x, lastStage, `f-${world}-e${i}`, 3));
  filmScene({
    kind: 'credits', no: film.no, title: film.title, bg: heroArt(),
    cast: stagesOf(world).map((s) => ({ img: rivalArt(s.id), name: s.rivals[0].name, role: s.rival.title })),
    roads: stagesOf(world).map((s) => ({ seal: s.path.seal, name: s.path.name, note: `${s.name} ${s.town}${j.tries[s.id] ? ` · ${(j.tries[s.id] ?? 0) + 1}번 만에` : ' · 한 번에'}` })),
    end: masteryCount(j) >= 15 ? '대행수의 달인' : `도장 ${masteryCount(j)}개, 빈칸 ${15 - masteryCount(j)}개`,
  });
  shoot(film.after, lastStage, `f-${world}-after`);
}

/** 달인의 장부에서 지나온 이야기를 다시 본다: 머리 · 고장(도착~도장) · 끝 */
export function replay(world: WorldId, part: string) {
  const list = stagesOf(world);
  if (part === 'open') prologue(world);
  else if (part === 'end') endFilm(world, list[list.length - 1].id);
  else {
    const s = list.find((x) => x.id === part);
    if (!s) return;
    arrive(s.id);
    closeScene(s.id);
  }
}

// ---------- 승부의 저울: 나의 길과 맞수의 길 ----------
/** 맞수가 추천까지 얼마나 왔나 (0~1): 명성과 자격을 함께 본다 */
export function rivalWay(state: GameState): { seat: number; at: number; fame: number } {
  // 맞수도 같은 길로 겨루는 고장
  const same = state.path ? onPath(state, 1) : null;
  if (same) {
    const have = pathHave(state, same, 1);
    return { seat: 1, at: Math.min(1, have / same.need), fame: have };
  }
  let best = { seat: 1, at: 0, fame: 0 };
  state.players.forEach((p, i) => {
    if (i === 0) return;
    const fame = points(p);
    const ready = balanced(state, p) ? 1 : rankOf(state, p) / 3;
    const at = Math.min(1, (Math.min(1, fame / Math.max(1, state.goal)) * 2 + ready) / 3);
    if (at > best.at) best = { seat: i, at, fame };
  });
  return best;
}

export function myWay(state: GameState): { have: number; need: number; at: number; unit: string } | null {
  if (!state.stage || !state.path) return null;
  const s = stageOf(state.stage);
  if (!onPath(state, 0)) return { have: points(state.players[0]), need: state.goal, at: Math.min(1, points(state.players[0]) / state.goal), unit: s.path.unit };
  const have = pathHave(state, state.path);
  return { have, need: state.path.need, at: Math.min(1, have / state.path.need), unit: s.path.unit };
}

/** 낮은 휴대폰 화면에서 두 줄 저울 대신: 나와 앞선 맞수의 이름표 안에 얼마나 왔는지 (글은 점수 옆, 막대는 아래 테두리) */
export function raceChip(state: GameState, seat: number): string {
  const me = myWay(state);
  if (!me) return '';
  const r = rivalWay(state);
  if (seat !== 0 && seat !== r.seat) return '';
  const rule = state.path!;
  const at = seat === 0 ? me.at : r.at;
  // 남은 바퀴는 위의 '○바퀴 / 22'에 있으니 가게 수 한도만 덧붙인다
  const text = seat === 0 ? `${me.unit} ${Math.min(me.have, me.need)}/${me.need}${rule.cap !== undefined ? ` · 가게 ${state.players[0].cards.length}/${rule.cap}` : ''}` : rule.foe ? `${me.unit} ${r.fame}/${rule.foe}` : `명성 ${r.fame}/${state.goal}`;
  const foe = seat === 0 ? '' : ' foe';
  return `<span class="pc-race${foe}">${esc(text)}</span><i class="pc-bar${foe}" style="--p:${Math.round(at * 100)}%" aria-hidden="true"></i>`;
}

/** 판 위의 두 줄 저울 */
export function raceHtml(state: GameState): string {
  const me = myWay(state);
  if (!me) return '';
  const r = rivalWay(state);
  const rule = state.path!;
  const left = rule.limit !== undefined ? ` · 남은 바퀴 ${Math.max(0, rule.limit - state.round + 1)}` : rule.cap !== undefined ? ` · 가게 ${state.players[0].cards.length}/${rule.cap}` : '';
  const foe = rule.foe ? `${esc(me.unit)} ${r.fame}/${rule.foe}` : `명성 ${r.fame}/${state.goal}`;
  return `<div class="race${rule.id === 'master' ? ' stamps' : ''}" aria-label="나 ${me.unit} ${me.have}/${me.need}, ${esc(state.players[r.seat].name)} ${foe}">
    <span class="rc me${me.at >= 0.75 ? ' hot' : ''}"><b>나</b><i style="--p:${Math.round(me.at * 100)}%"></i><em>${esc(me.unit)} ${Math.min(me.have, me.need)}/${me.need}${left}</em></span>
    <span class="rc foe${r.at >= 0.8 ? ' hot' : ''}"><b>${esc(state.players[r.seat].name)}</b><i style="--p:${Math.round(r.at * 100)}%"></i><em>${foe}</em></span>
    ${masterStrip(state)}
  </div>`;
}

/** 판 위: 도장 열네 개가 하나씩 켜진다 */
export function masterStrip(state: GameState): string {
  if (state.path?.id !== 'master') return '';
  const done = new Set(state.mastered ?? []);
  return `<div class="mstrip" aria-hidden="true">${MASTER.map((m) => `<i class="${done.has(m.id) ? 'on' : ''}">${m.seal}</i>`).join('')}</div>`;
}

// ---------- 판 중간 자막 ----------
let said = { seed: -1, keys: new Set<string>() };
/** 지금 맞수가 할 말이 있으면 돌려준다 (한 판에 한 번씩) */
export function nextBeat(state: GameState): { img: string; name: string; line: string; voice: Voice } | null {
  if (!state.stage || !state.path || state.phase === 'over') return null;
  if (said.seed !== state.seed) said = { seed: state.seed, keys: new Set() };
  const me = myWay(state)!;
  const foe = rivalWay(state);
  const b = actOf(state.stage).beats;
  const step = 1 / me.need;
  const key = state.lastRound && state.closer !== undefined && state.closer !== 0 ? 'last'
    : me.at >= 1 - step * 1.01 && me.need > 1 && me.at < 1 ? 'near'
      : foe.at >= 0.72 && foe.at > me.at ? 'lead'
        : me.at >= 0.5 ? 'half' : '';
  if (!key || said.keys.has(key)) return null;
  // 뒤의 말을 이미 했으면 앞의 말은 접는다
  if (key !== 'lead' && BEATS.slice(BEATS.indexOf(key) + 1).some((k) => k !== 'lead' && said.keys.has(k))) return null;
  said.keys.add(key);
  return { img: rivalArt(state.stage), name: stageOf(state.stage).rivals[0].name, line: b[key], voice: `b-${state.stage}-${key}` };
}

/** 승부가 끝에 다다랐나 (화면을 어둡게 조인다) */
export const climax = (state: GameState): boolean => {
  if (!state.stage || !state.path || state.phase === 'over') return false;
  const me = myWay(state)!;
  return state.lastRound || me.at >= 0.8 || rivalWay(state).at >= 0.88;
};

// ---------- 달인의 장부 ----------
const BOOK: WorldId[] = ['joseon', 'china', 'japan'];
export function masteryCount(j: JourneySave = readJourney()): number {
  return BOOK.reduce((n, w) => n + stagesOf(w).filter((s) => cleared(j, s.id)).length, 0);
}
/** 도장 수에 맞는 이름 */
export function masteryTitle(n: number): string {
  return n >= 15 ? '대행수의 달인' : n >= 10 ? '천하거상' : n >= 5 ? '조선의 대행수' : n >= 1 ? '도장을 모으는 봇짐장수' : '빈 장부의 주인';
}

/** 지나온 머리 이야기와 끝 이야기를 다시 듣는 단추 (아직 못 본 이야기는 내놓지 않는다) */
function replayRow(w: WorldId, j: JourneySave): string {
  const list = stagesOf(w);
  const begun = cleared(j, list[0].id) || !!j.tries[list[0].id];
  const done = list.every((s) => cleared(j, s.id));
  if (!begun) return '';
  const btn = (part: string, label: string) => `<button class="lg-play" data-act="lg-play" data-world="${w}" data-part="${part}">${label}</button>`;
  return `<div class="lg-plays">${btn('open', '첫 이야기 다시 듣기')}${done ? btn('end', '끝 이야기 다시 듣기') : ''}</div>`;
}

export function ledgerHtml(open: WorldId[]): string {
  const j = readJourney();
  const n = masteryCount(j);
  const pages = BOOK.filter((w) => open.includes(w)).map((w) => `<section class="lg-page"><h3>${esc(FILMS[w]!.no)} 《${esc(FILMS[w]!.title)}》</h3>${replayRow(w, j)}<ol>${stagesOf(w).map((s) => {
    const on = cleared(j, s.id);
    const row = `<i class="lg-seal">${on ? s.path.seal : ''}</i><span><b>${on ? esc(s.path.name) : esc(s.town)}</b><em>${on ? esc(s.path.lesson) : '아직 빈칸이에요'}</em></span>`;
    return on ? `<li class="on"><button class="lg-row" data-act="lg-play" data-world="${w}" data-part="${s.id}" aria-label="${esc(s.name)} ${esc(s.town)} 이야기 다시 듣기">${row}<u aria-hidden="true">다시 듣기</u></button></li>` : `<li>${row}</li>`;
  }).join('')}</ol></section>`).join('');
  const rest = 15 - BOOK.filter((w) => open.includes(w)).length * 5;
  return `<div class="veil" data-act="ledger-close"></div><div class="sheet ledger" role="dialog" aria-label="달인의 장부">
    <p class="sheet-title">달인의 장부</p>
    <p class="sheet-sub">고장마다 이기는 길이 달라요. 그 길로 이기면 도장과 비법이 하나씩 남아요.</p>
    <p class="lg-sum"><b>${esc(masteryTitle(n))}</b> 도장 ${n} / 15</p>
    ${pages}
    ${rest ? `<p class="lg-rest">남은 ${rest}칸은 ${rest > 5 ? '다음 편 이야기에서' : '바다 건너 이야기에서'} 채워져요.${open.length < BOOK.length ? ' 지금 만들고 있어요.' : ''}</p>` : ''}
    <div class="sheet-btns"><button class="btn ghost" data-act="ledger-close">닫기</button></div>
  </div>`;
}

export const worldName = (w: WorldId) => WORLDS[w].name;
export const nowWorld = () => W().id;
