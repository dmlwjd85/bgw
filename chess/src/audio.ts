// 판 위 효과음과 장기 구호가 같은 오디오 출력을 사용한다.
let ctx: AudioContext | null = null;

export function boardAudio(): AudioContext | null {
  try {
    if (!ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** 첫 터치에서 오디오를 깨운다(브라우저 정책) */
export function unlockAudio(): void {
  boardAudio();
}

function thump(c: AudioContext, at: number, freq: number, gain: number, dur: number) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(freq, at);
  o.frequency.exponentialRampToValueAtTime(freq * 0.45, at + dur);
  g.gain.setValueAtTime(gain, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(c.destination);
  o.start(at);
  o.stop(at + dur + 0.02);
}

function click(c: AudioContext, at: number, gain: number) {
  const len = Math.floor(c.sampleRate * 0.04);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = 1800;
  const g = c.createGain();
  g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination);
  src.start(at);
}

function tone(c: AudioContext, at: number, freq: number, dur: number, gain = 0.12) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'triangle';
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(gain, at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(c.destination);
  o.start(at);
  o.stop(at + dur + 0.02);
}

export type Sfx = 'move' | 'capture' | 'check' | 'castle' | 'promote' | 'end' | 'select' | 'warn';

export function playSfx(kind: Sfx, enabled: boolean): void {
  if (!enabled) return;
  const c = boardAudio();
  if (!c) return;
  const t = c.currentTime + 0.005;
  switch (kind) {
    case 'select': click(c, t, 0.12); break;
    case 'move': click(c, t, 0.5); thump(c, t, 190, 0.45, 0.12); break;
    case 'capture': click(c, t, 0.8); thump(c, t, 150, 0.6, 0.16); click(c, t + 0.07, 0.5); thump(c, t + 0.07, 120, 0.4, 0.14); break;
    case 'castle': click(c, t, 0.5); thump(c, t, 190, 0.4, 0.12); click(c, t + 0.12, 0.5); thump(c, t + 0.12, 210, 0.4, 0.12); break;
    case 'promote': click(c, t, 0.5); tone(c, t + 0.05, 660, 0.18); tone(c, t + 0.15, 990, 0.25); break;
    case 'check': click(c, t, 0.5); thump(c, t, 190, 0.4, 0.12); tone(c, t + 0.1, 880, 0.16, 0.1); tone(c, t + 0.22, 660, 0.22, 0.1); break;
    case 'end': [523, 659, 784, 1047].forEach((f, i) => tone(c, t + i * 0.14, f, 0.5, 0.14)); break;
    case 'warn': tone(c, t, 440, 0.12, 0.1); tone(c, t + 0.14, 440, 0.12, 0.1); break;
  }
}
