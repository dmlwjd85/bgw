import type { PublicState } from '../game/types';

/** 같은 밤 단계의 같은 자막은 한 키로 묶는다. flush마다 다시 읽히지 않게. */
export function narrationKey(pub: PublicState): string {
  return `${pub.day}|${pub.phase}|${pub.nightStep ?? ''}|${pub.caption}`;
}

export function shouldAnnounce(prev: string, pub: PublicState): boolean {
  const next = narrationKey(pub);
  return next !== prev && pub.caption.trim().length > 0;
}

/** 교실 TV가 자막을 한 번만 읽게 한다. 다시 그려져도 키가 같으면 말하지 않는다. */
export function speakNarration(text: string, muted: boolean) {
  if (muted || !text.trim()) return;
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
  if (!synth) return;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'ko-KR';
  utterance.rate = 1;
  synth.speak(utterance);
}

export function bindLiveRegion(): HTMLElement {
  const id = 'mafia-narration-live';
  let node = document.getElementById(id);
  if (!node) {
    node = document.createElement('div');
    node.id = id;
    node.className = 'sr-only';
    node.setAttribute('aria-live', 'polite');
    node.setAttribute('aria-atomic', 'true');
    document.body.appendChild(node);
  }
  return node;
}

export function announceOnce(prevKey: string, pub: PublicState, muted: boolean): string {
  const key = narrationKey(pub);
  if (key === prevKey) return prevKey;
  const live = bindLiveRegion();
  live.textContent = pub.caption;
  speakNarration(pub.caption, muted);
  return key;
}
