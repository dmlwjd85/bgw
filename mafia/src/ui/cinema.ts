import { ART } from '../assets';
import type { MansionAudio } from '../audio/mansion';
import { esc } from './text';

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

/** 새 컷신 그림 위, 기존 장면 아래로 두 겹 배경. 새 그림이 없으면 기존 장면이 보인다. */
function bg(img: string, fallback: string): string {
  return `background-image:url('${img}'),url('${fallback}')`;
}

export type CutKind = 'night-kill' | 'night-saved' | 'exile';

/** 밤 컷신: 구둣발 장면이 이만큼 보인 뒤 장전 장면으로 넘어간다(장전 소리도 이때 시작). */
export const CUT_RELOAD_AT_MS = 1200;
/** 컷신마다 화면에 머무는 시간. */
export const CUT_MS: Record<CutKind, number> = { 'night-kill': 7200, 'night-saved': 7200, exile: 6400 };

/**
 * 화면 전체 컷신. 같은 톤의 그림 몇 장이 차례로 넘어간다. 시간이 지나면 저절로 사라지고, 누르면 바로 닫힌다.
 * - 밤 총성: 구둣발 → 장전 → 섬광·탕! → 쓰러진 자리(의사가 살렸으면 문을 나서는 그림자)
 * - 투표로 떠남: 끌려 나감(비명) → 저택 문이 닫힘
 */
export function cutsceneHtml(kind: CutKind, pick: number, line: string): string {
  if (kind === 'exile') {
    // 끌려 나감 → 문이 닫힘, 순서는 늘 같다.
    return `<div id="pop-cut-${kind}-${pick}" class="cutscene cut-exile" data-cutscene="${kind}" data-act="cut-close" role="alert">
      <i class="cut-frame cut-1" style="${bg(ART.cut.exile[0], ART.cutFallback.exile[0])}"></i>
      <i class="cut-frame cut-2" style="${bg(ART.cut.exile[1], ART.cutFallback.exile[1])}"></i>
      <p class="cut-scream">으아아아악—!</p>
      <p class="cut-line">${esc(line)}</p>
    </div>`;
  }
  const n = pick % ART.cut.nightDeath.length;
  const end = kind === 'night-saved' ? bg(ART.cut.door, ART.cutFallback.door) : bg(ART.cut.nightDeath[n], ART.cutFallback.nightDeath[n]);
  return `<div id="pop-cut-${kind}-${pick}" class="cutscene cut-night ${kind === 'night-saved' ? 'is-saved' : ''}" data-cutscene="${kind}" data-act="cut-close" role="alert">
    <i class="cut-frame cut-1" style="${bg(ART.cut.steps, ART.cutFallback.steps)}"></i>
    <i class="cut-frame cut-2" style="${bg(ART.cut.reload, ART.cutFallback.reload)}"></i>
    <i class="cut-flash"></i>
    <i class="cut-frame cut-3" style="${end}"></i>
    <p class="cut-bang">탕!</p>
    <p class="cut-line">${esc(line)}</p>
  </div>`;
}

/** 밤 화면 뒤에 깔리는 장면: 문이 열리고 → 복도를 걷는 구둣발. */
export function nightReelHtml(): string {
  return `<div class="night-reel" aria-hidden="true">
    <i class="reel-a" style="${bg(ART.cut.door, ART.cutFallback.door)}"></i>
    <i class="reel-b" style="${bg(ART.cut.steps, ART.cutFallback.steps)}"></i>
  </div>`;
}

/** 낮 토론 중 탁자 위 분위기 층(샹들리에·유령). 그림은 검은 바탕이라 밝게 겹친다. */
export function ambienceHtml(): string {
  return `<div class="ambience" aria-hidden="true">
    <img class="amb-chandelier" src="${ART.chandelier}" alt="" onerror="this.remove()">
    <img class="amb-ghost" src="${ART.ghostSprite}" alt="" onerror="this.remove()">
    <img class="amb-ghost amb-ghost-2" src="${ART.ghostSprite}" alt="" onerror="this.remove()">
  </div>`;
}

/**
 * 낮 토론 동안 가끔 일어나는 일. 방·날짜로 시각을 정해 모든 기기가 같이 흔들린다.
 * root에 'is-rattle'(창문 흔들림) 또는 'is-crash'(접시 깨짐) 표시를 잠깐 붙인다.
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
   * 사건 시각은 낮이 끝나는 시각(endsAt)에서 거꾸로 정해, 늦게 들어온 기기도 같은 순간에 흔들린다.
   */
  sync(active: boolean, key: string, endsAt: number | null) {
    if (!active) {
      this.stop();
      return;
    }
    if (key === this.key) return;
    this.stop();
    this.key = key;
    if (!this.muted()) this.audio.startLoop('wind', 0.22);
    const rnd = seeded(key);
    const now = Date.now();
    const times: number[] = [];
    if (endsAt != null) {
      let at = endsAt - 5_000 - rnd() * 6_000;
      while (at > now + 6_000) {
        times.push(at);
        at -= 16_000 + rnd() * 16_000;
      }
    } else {
      // 시간 제한이 없는 낮: 이 기기 기준으로 3분까지만.
      let at = now + 9_000 + rnd() * 6_000;
      while (at < now + 180_000) {
        times.push(at);
        at += 16_000 + rnd() * 16_000;
      }
    }
    for (const at of times) {
      const kind = seeded(`${key}:${Math.round(at / 1000)}`)() < 0.45 ? 'plate' : 'window';
      this.timers.push(window.setTimeout(() => this.fire(kind), at - now));
    }
  }

  private fire(kind: 'plate' | 'window') {
    const root = this.root();
    const cls = kind === 'plate' ? 'is-crash' : 'is-rattle';
    root?.classList.add(cls);
    window.setTimeout(() => root?.classList.remove(cls), kind === 'plate' ? 900 : 1600);
    if (!this.muted()) this.audio.playSfx(kind, { gain: kind === 'plate' ? 0.9 : 0.8, pan: Math.random() * 1.2 - 0.6 });
  }

  stop() {
    for (const t of this.timers) window.clearTimeout(t);
    this.timers = [];
    if (this.key) this.audio.stopLoop('wind');
    this.key = '';
  }
}
