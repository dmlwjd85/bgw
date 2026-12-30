import { hostNow } from '../clock';
import { ART } from '../assets';
import type { MansionAudio } from '../audio/mansion';
import { esc } from './text';
import { isLite } from '../gfx';
import { DAWN_CUT_MS, DAWN_LAND_MS, JUDGED_AT_MS, JUDGED_CUT_MS, sweepSteps, sweepTimes } from '../game/trial';

/**
 * 죽음·밤 습격 컷신과 토론 중 분위기 연출.
 * - 밤: 문이 끼익 열림 → 구둣발 소리 → (밤이 끝나며) 장전 → 총성 → 쓰러진 장면
 * - 투표로 떠남: 비명과 함께 끌려 나가는 장면
 * - 낮 토론: 어른거리는 유령, 흔들리는 샹들리에·창문, 가끔 접시 깨지는 소리, 바람
 * 소리는 모두 Gemini로 만든 파일(sfx/*.mp3)을 쓴다. 파일이 없으면 소리 없이 그림만 보인다.
 */

/** 방·날짜로 정해지는 수(모든 폰이 같은 순간에 같은 연출을 하도록). */
export function seeded(text: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

const CUT_FOCUS: Record<string, number> = {
  [ART.cut.door]: 30,
  [ART.cut.reload]: 40,
  [ART.cut.nightDeath[0]]: 42,
  [ART.cut.nightDeath[1]]: 58,
  [ART.cut.exile[0]]: 44,
  [ART.cut.exile[1]]: 63,
};

/** 새 컷신 그림 위, 기존 장면 아래로 두 겹 배경. 새 그림이 없으면 기존 장면이 보인다. */
function bg(img: string, fallback?: string): string {
  // 가로로 눕힌 폰·태블릿에서 세로 그림을 꽉 채울 때, 그림마다 보여 줄 높이(사람·총·문틈이 가운데 오게).
  return `background-image:url('${img}')`+(fallback?`,url('${fallback}')`:'')+`;--cut-y:${CUT_FOCUS[img]??50}%`;
}

/** 컷신 속 액자에 걸리는, 방금 떠난 사람. */
export interface CutFace {
  src: string;
  name: string;
}

/** 아침 장면에서 불빛이 훑고 지나가는 얼굴들. gone = 밤사이 사라진 사람. */
export interface CutCrowd extends CutFace {
  gone: boolean;
}
/** 추방 장면 끝에 드러나는 정체. */
export interface CutIdentity extends CutFace {
  mafia: boolean;
}
export interface CutExtra {
  crowd?: CutCrowd[];
  identity?: CutIdentity | null;
}

export type CutKind = 'night-kill' | 'night-saved' | 'exile' | 'away' | 'farewell' | 'dawn-kill' | 'dawn-saved' | 'judged';

/** 밤 컷신: 문이 쾅 열리는 장면이 이만큼 보인 뒤 장전 장면으로 넘어간다(장전 소리도 이때 시작). */
export const CUT_RELOAD_AT_MS = 700;
/** 컷신마다 화면에 머무는 시간. */
export const CUT_MS: Record<CutKind, number> = { 'night-kill': 6800, 'night-saved': 4400, exile: 6400, away:4300, farewell:4300, 'dawn-kill': DAWN_CUT_MS, 'dawn-saved': DAWN_CUT_MS - 1000, judged: JUDGED_CUT_MS };

/**
 * 화면 전체 컷신. 같은 톤의 그림 몇 장이 차례로 넘어간다. 시간이 지나면 저절로 사라지고, 누르면 바로 닫힌다.
 * - 구조 성공과 어린이 모드는 저택 장면 사이를 부드럽게 전환한다.
 * - 투표로 떠남: 끌려 나감(비명) → 저택 문이 닫힘
 */
/** 불빛이 마지막에 멈추는 얼굴. 의사가 살린 밤에는 노린 사람이 아니라 아무 얼굴에서나 멈춘다(누가 노려졌는지는 비밀). */
export const dawnTarget = (crowd: CutCrowd[], saved: boolean, pick: number): number =>
  Math.max(0, saved ? Math.abs(pick * 7 + crowd.length) % Math.max(1, crowd.length) : crowd.findIndex((row) => row.gone));

/** 아침 장면의 소리: 불빛이 옮겨 갈 때마다 나무 소리가 점점 느려지고, 멈춘 뒤 한 번 울린다. late = 늦게 합류한 시간(ms). */
export function dawnSound(audio: MansionAudio, crowd: CutCrowd[], saved: boolean, pick: number, late = 0) {
  for (const t of sweepTimes(sweepSteps(crowd.length, dawnTarget(crowd, saved, pick)))) audio.later('piece1', (t - late) / 1000, 0.42, 0.82);
  if (saved) audio.later('safe', (DAWN_LAND_MS + 450 - late) / 1000, 0.72);
  else audio.later('slam', (DAWN_LAND_MS + 820 - late) / 1000, 0.55, 0.62);
}

/** 추방 장면 끝의 소리: 문이 닫힌 뒤의 어둠, 그리고 정체가 드러나는 순간. */
export function judgedSound(audio: MansionAudio, mafia: boolean, late = 0) {
  audio.later('slam', (JUDGED_AT_MS - late) / 1000, mafia ? 0.95 : 0.42, mafia ? 0.9 : 0.6);
}

/** 불빛이 얼굴을 하나씩 훑다가 멈춘다. 의사가 살린 밤도 똑같이 시작하고, 끝에서만 갈린다. */
function dawnFaces(crowd: CutCrowd[], saved: boolean, pick: number): string {
  const target = dawnTarget(crowd, saved, pick);
  const times = sweepTimes(sweepSteps(crowd.length, target));
  const first = (target - (times.length - 1)) % crowd.length;
  const land = DAWN_LAND_MS / 1000;
  return `<div class="who ${crowd.length > 9 ? 'is-many' : ''}" data-count="${crowd.length}">${crowd.map((row, i) => {
    const hits = times.flatMap((t, k) => (((first + k) % crowd.length) + crowd.length) % crowd.length === i && k < times.length - 1 ? [`who-lit ${Math.max(150, (times[k + 1] - t) * 0.92).toFixed(0)}ms steps(3, end) ${t}ms`] : []);
    const end = saved ? `who-safe 0.5s steps(4, end) ${land + 0.45}s forwards` : row.gone ? `who-gone 2.4s steps(12, end) ${land}s forwards` : `who-live 0.6s steps(4, end) ${land + 1.1}s forwards`;
    const pause = saved && i === target ? [`who-lit 460ms steps(2, end) ${land}s`] : [];
    return `<figure class="${row.gone ? 'is-gone' : ''}" style="animation:${[...hits, ...pause, end].join(',')}"><img src="${row.src}" alt=""><figcaption>${esc(row.name)}</figcaption></figure>`;
  }).join('')}</div>`;
}

export function cutsceneHtml(kind: CutKind, pick: number, line: string, gone: CutFace[] = [], extra: CutExtra = {}): string {
  const faces = gone.length
    ? `<div class="cut-faces" data-count="${Math.min(2, gone.length)}">${gone.slice(0, 2).map((row) => `<figure class="cut-face"><img src="${row.src}" alt=""><figcaption>${esc(row.name)}</figcaption></figure>`).join('')}</div>`
    : '';
  const skip='<button type="button" data-act="cut-close" class="cut-skip">건너뛰기 〉</button>';
  if(kind==='night-saved'||kind==='away'||kind==='farewell') {
    const saved=kind==='night-saved', night=kind!=='farewell';
    const first=night?ART.scenes.night:ART.scenes.day;
    const last=saved?ART.scenes.morning:ART.scenes.lobby;
    const headline=saved?'의사가 지켰어요!':night?'아침이 밝았어요':'다음에 또 만나요';
    return `<div id="pop-cut-${kind}-${pick}" class="cutscene cut-soft ${saved?'is-saved':''}" data-cutscene="${kind}" data-act="cut-close" role="alert">
      <i class="cut-frame cut-1" style="${bg(first,ART.scenes.lobby)}"></i>
      <i class="cut-frame cut-2" style="${bg(last,first)}"></i>
      <p class="cut-head">${headline}</p>
      <p class="cut-line">${saved?'모두 무사히 아침을 맞았어요.':esc(line)}</p>${skip}
    </div>`;
  }
  if (kind === 'exile' || (kind === 'judged' && !extra.identity)) {
    // 끌려 나감 → 문이 닫힘, 순서는 늘 같다.
    return `<div id="pop-cut-${kind}-${pick}" class="cutscene cut-exile" data-cutscene="${kind}" data-act="cut-close" role="alert">
      <i class="cut-frame cut-1" style="${bg(ART.cut.exile[0], ART.cutFallback)}"></i>
      <i class="cut-frame cut-2" style="${bg(ART.cut.exile[1], ART.cutFallback)}"></i>
      ${faces}
      <p class="cut-scream">으아아아악—!</p>
      <p class="cut-line">${esc(line)}</p>${skip}
    </div>`;
  }
  if (kind === 'dawn-kill' || kind === 'dawn-saved') {
    const saved = kind === 'dawn-saved';
    return `<div id="pop-cut-${kind}-${pick}" class="cutscene cut-night cut-dawn ${saved ? 'is-saved' : ''}" data-cutscene="${kind}" data-act="cut-close" role="alert">
      <i class="cut-frame cut-1" style="${bg(ART.cut.door, ART.cutFallback)}"></i>
      <p class="cut-slam">쾅!</p>
      <i class="cut-frame cut-2" style="${bg(ART.cut.reload, ART.cutFallback)}"></i>
      <i class="cut-flash"></i>
      <i class="cut-dark" style="background-image:url('${ART.tableRoom.night}')"></i>
      <p class="cut-bang">탕!</p>
      <p class="who-ask">누가 사라졌을까…</p>
      ${dawnFaces(extra.crowd ?? [], saved, pick)}
      <p class="cut-line">${saved ? '의사가 지켰어요. 아무도 사라지지 않았습니다.' : esc(line)}</p>${skip}
    </div>`;
  }
  if (kind === 'judged' && extra.identity) {
    const who = extra.identity;
    return `<div id="pop-cut-${kind}-${pick}" class="cutscene cut-exile cut-judged ${who.mafia ? 'is-mafia' : 'is-town'}" data-cutscene="${kind}" data-act="cut-close" role="alert">
      <i class="cut-frame cut-1" style="${bg(ART.cut.exile[0], ART.cutFallback)}"></i>
      <i class="cut-frame cut-2" style="${bg(ART.cut.exile[1], ART.cutFallback)}"></i>
      ${faces}
      <p class="cut-scream">으아아아악—!</p>
      <div class="judged"><p class="judged-ask">${esc(who.name)} 님은…</p>
        <div class="judged-card" style="--at:${JUDGED_AT_MS}ms"><img class="judged-face" src="${who.src}" alt="">${who.mafia ? `<img class="judged-role" src="${ART.roles.mafia}" alt="">` : ''}</div>
        <p class="judged-answer">${who.mafia ? '마피아였습니다!' : '마피아가 아니었습니다…'}</p></div>
      ${skip}
    </div>`;
  }
  const n = Math.abs(pick) % ART.cut.nightDeath.length;
  const end = bg(ART.cut.nightDeath[n], ART.cutFallback);
  return `<div id="pop-cut-${kind}-${pick}" class="cutscene cut-night" data-cutscene="${kind}" data-act="cut-close" role="alert">
    <i class="cut-frame cut-1" style="${bg(ART.cut.door, ART.cutFallback)}"></i>
    <p class="cut-slam">쾅!</p>
    <i class="cut-frame cut-2" style="${bg(ART.cut.reload, ART.cutFallback)}"></i>
    <i class="cut-flash"></i>
    <i class="cut-frame cut-3" style="${end}"></i>
    ${faces}
    <p class="cut-bang">탕!</p>
    <p class="cut-line">${esc(line)}</p>${skip}
  </div>`;
}

/** 밤 화면 뒤에 깔리는 장면: 문이 열리고 → 복도를 걷는 마피아. 소리와 같은 박자(10초)로 되풀이한다. */
export function nightReelHtml(): string {
  return `<div class="night-reel" aria-hidden="true">
    <i class="reel-a" style="${bg(ART.cut.door, ART.cutFallback)}"></i>
    <i class="reel-b" style="${bg(ART.cut.steps, ART.cutFallback)}"></i>
  </div>`;
}

/**
 * 낮 토론 중 탁자 위 분위기 층(샹들리에·유령). 평소에는 보이지 않다가, 일이 일어날 때만 잠깐 나타난다.
 * 그림은 바탕이 투명하다.
 */
export function ambienceHtml(withChandelier = true): string {
  return `<div class="ambience" aria-hidden="true">
    ${withChandelier ? chandelierHtml() : ''}
    <img class="amb-ghost" src="${ART.ghostSprite}" alt="" onerror="this.remove()">
  </div>`;
}

/** 샹들리에. 폰 화면에서는 탁자 바로 위에 매단다(창가가 아니라). */
export function chandelierHtml(extra = ''): string {
  return `<img class="amb-chandelier ${extra}" src="${ART.chandelier}" alt="" aria-hidden="true" onerror="this.remove()">`;
}

export type AmbKind = 'gust' | 'window' | 'plate' | 'ghost';

/** 유령이 떠돌다 사라지기까지(ms). */
const GHOST_MS = 7600;

/** 일의 종류를 고른다(바람이 가장 흔하고, 접시는 드물다). */
export function ambKindOf(roll: number): AmbKind {
  return roll < 0.4 ? 'gust' : roll < 0.62 ? 'ghost' : roll < 0.86 ? 'window' : 'plate';
}

/**
 * 낮 토론 동안 가끔, 불규칙하게 일어나는 일. 방·날짜로 시각을 정해 모든 기기가 같은 순간에 겪는다.
 * - gust: 바람이 한 번 불고 지나간다(샹들리에가 잠깐 보이며 흔들린다)
 * - ghost: 유령이 한 번 스쳐 지나간다
 * - window: 창문이 덜컹인다(화면이 떨린다)
 * - plate: 접시가 깨진다
 * 계속 깔리는 소리는 없다. 일과 일 사이는 조용하다.
 */
export class DayAmbience {
  private timers: number[] = [];
  private key = '';
  constructor(
    private audio: MansionAudio,
    private root: () => HTMLElement | null,
    private muted: () => boolean,
  ) {}

  /**
   * 낮이면 시작, 낮이 아니면 멈춘다. key = 방코드:날짜.
   * 사건 시각은 낮이 끝나는 시각(endsAt)에서 거꾸로 정해, 늦게 들어온 기기도 같은 순간에 겪는다.
   */
  sync(active: boolean, key: string, endsAt: number | null) {
    if (!active) {
      this.stop();
      return;
    }
    if (key === this.key) return;
    this.stop();
    this.key = key;
    const rnd = seeded(key);
    const now = hostNow(); // endsAt 은 방장 시계로 찍혀 있다: 같은 시계로 견주어야 모든 기기가 같은 순간에 겪는다
    const times: number[] = [];
    // 간격은 6~24초로 들쭉날쭉하게.
    const gap = () => 6_000 + rnd() * rnd() * 30_000;
    if (endsAt != null) {
      let at = endsAt - 4_000 - rnd() * 6_000;
      while (at > now + 4_000) {
        times.push(at);
        at -= gap();
      }
    } else {
      // 시간 제한이 없는 낮: 이 기기 기준으로 3분까지만.
      let at = now + 6_000 + rnd() * 6_000;
      while (at < now + 180_000) {
        times.push(at);
        at += gap();
      }
    }
    for (const at of times) {
      const kind = ambKindOf(seeded(`${key}:${Math.round(at / 1000)}`)());
      this.timers.push(window.setTimeout(() => this.fire(kind, at), at - now));
    }
  }

  private fire(kind: AmbKind, at: number) {
    const root = this.root();
    const rnd = seeded(`${this.key}:fx:${Math.round(at / 1000)}`);
    const cls = `is-${kind === 'plate' ? 'crash' : kind === 'window' ? 'rattle' : kind}`;
    const ms = { gust: 5200, ghost: GHOST_MS, window: 2600, plate: 900 }[kind];
    root?.classList.add(cls);
    this.timers.push(window.setTimeout(() => root?.classList.remove(cls), ms));
    if (kind === 'ghost') {
      this.haunt(rnd);
      return;
    }
    if (this.muted()) return;
    const pan = rnd() * 1.4 - 0.7;
    if (kind === 'gust') this.audio.playSfx('wind', { gain: 0.3 + rnd() * 0.35, rate: 0.8 + rnd() * 0.35, pan, fade: 1.3 });
    else if (kind === 'window') {
      // 창문은 바람과 함께 덜컹인다.
      this.audio.playSfx('wind', { gain: 0.25, rate: 0.9 + rnd() * 0.2, pan, fade: 1.0 });
      this.audio.playSfx('window', { gain: 0.8, pan, delay: 0.5 });
    } else if (kind === 'plate') this.audio.playSfx('plate', { gain: 0.9, pan });
  }

  /**
   * 유령 한 번: 이리저리 떠돌다가 → 화면 앞으로 다가와 커지며 작게 웃고 → 흐려지며 사라진다.
   * 길은 방·날짜·시각으로 정해 모든 기기에서 같다.
   */
  private haunt(rnd: () => number) {
    const ghost = typeof document === 'undefined' ? null : document.querySelector<HTMLElement>('.amb-ghost');
    const fromLeft = rnd() < 0.5;
    const pt = () => ({ x: 12 + rnd() * 76, y: 14 + rnd() * 50 });
    const a = pt();
    const b = pt();
    const c = pt();
    const at = (x: number, y: number, s: number, o: number, blur = 0) => ({
      left: `${x}%`,
      top: `${y}%`,
      opacity: o,
      transform: `translate(-50%, -50%) scale(${s}) scaleX(${fromLeft ? 1 : -1})`,
      filter: `blur(${blur}px)`,
    });
    // 화면 가볍게: 번지며 커지는 유령 그림은 건너뛴다(웃음소리는 그대로).
    if (ghost && typeof ghost.animate === 'function' && !isLite()) {
      ghost.animate(
        [
          { ...at(fromLeft ? -15 : 115, a.y, 0.8, 0), offset: 0 },
          { ...at(a.x, a.y, 0.85, 0.34), offset: 0.16 },
          { ...at(b.x, b.y, 0.8, 0.14), offset: 0.33 },
          { ...at(c.x, c.y, 0.9, 0.32), offset: 0.5 },
          { ...at(50, 42, 1.0, 0.3), offset: 0.62 },
          // 앞으로 확 다가온다(클로즈업).
          { ...at(50, 46, 3.2, 0.72), offset: 0.74 },
          { ...at(50, 46, 3.5, 0.6, 1), offset: 0.86 },
          // 흐려지며 사라진다.
          { ...at(50, 46, 4.2, 0, 8), offset: 1 },
        ],
        { duration: GHOST_MS, easing: 'ease-in-out' },
      );
    }
    // 다가온 순간 작게 웃는다. 웃음소리 파일이 없으면 조용히 넘어간다.
    if (!this.muted()) this.audio.playSfx('giggle', { gain: 0.55, delay: (GHOST_MS * 0.72) / 1000 });
  }

  stop() {
    for (const t of this.timers) window.clearTimeout(t);
    this.timers = [];
    const root = this.key ? this.root() : null;
    root?.classList.remove('is-gust', 'is-ghost', 'is-rattle', 'is-crash');
    this.key = '';
  }
}
