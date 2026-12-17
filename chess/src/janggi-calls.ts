import { boardAudio } from './audio';
import type { Color } from './engine';
import type { BattleCry } from './janggi-stage';

type Clip = { side: Color; call: BattleCry };
const buffers = new Map<string, Promise<AudioBuffer | undefined>>();
function buffer(c: AudioContext, key: string) {
  if (!buffers.has(key)) {
    buffers.set(
      key,
      fetch(import.meta.env.BASE_URL + 'janggi/war/' + key + '.mp3')
        .then((r) => {
          if (!r.ok) throw Error();
          return r.arrayBuffer();
        })
        .then((bytes) => c.decodeAudioData(bytes))
        .catch(() => {
          buffers.delete(key);
          return undefined;
        }),
    );
  }
  return buffers.get(key)!;
}

export function prepareCalls() {
  const c = boardAudio();
  if (c) for (const key of ['w-check', 'b-check', 'w-escape', 'b-escape']) void buffer(c, key);
}

let serial = 0;
let active = false;
let src: AudioBufferSourceNode | undefined;
let timer = 0;
let pending: (() => void) | undefined;
let banner: HTMLElement | undefined;
export const calling = () => active;
export function afterCall(next: () => void) {
  if (active) pending = next;
  else next();
}
export function stopCalls() {
  serial++;
  src?.stop();
  src = undefined;
  clearTimeout(timer);
  banner?.remove();
  pending = undefined;
  active = false;
}

// Position outside the re-rendered panel. AI analysis can finish mid-shout.
function showBanner({ side, call }: Clip) {
  const target = document.querySelector<HTMLElement>('.camp.' + side);
  if (!target) return;
  const r = target.getBoundingClientRect();
  const el = document.createElement('strong');
  el.className = 'battle-call ' + side;
  el.textContent = call === 'check' ? '장군!' : '멍군!';
  el.setAttribute('role', 'status');
  el.style.left = r.left + r.width / 2 + 'px';
  el.style.top = r.top + r.height * 0.52 + 'px';
  document.body.appendChild(el);
  banner = el;
}

export function playCalls(clips: Clip[], audible: boolean) {
  stopCalls();
  if (!clips.length) return;
  const stamp = serial;
  const c = audible ? boardAudio() : null;
  active = audible;
  function advance(i: number) {
    if (stamp !== serial) return;
    current = clips[i];
    banner?.remove();
    if (i >= clips.length || document.hidden) {
      active = false;
      const then = pending;
      pending = undefined;
      if (!document.hidden) then?.();
      return;
    }
    const clip = clips[i];
    showBanner(clip);
    // A slow request, suspended context or missing file must never hold up play.
    timer = window.setTimeout(() => advance(i + 1), 1060);
    if (!c || c.state !== 'running') return;
    void buffer(c, clip.side + '-' + clip.call).then((data) => {
      if (serial !== stamp || !data || document.hidden || clips[i] !== current) return;
      const sound = c.createBufferSource();
      sound.buffer = data;
      sound.connect(c.destination);
      sound.start();
      src = sound;
      clearTimeout(timer);
      timer = window.setTimeout(() => advance(i + 1), data.duration * 1000);
    });
  }
  let current: Clip | undefined;
  advance(0);
}
