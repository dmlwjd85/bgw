/** 외부 파일 없이 심장, 탄창, 공이치기, 총성, 빈 격발을 합성한다. */
const STORAGE_KEY = 'rr-audio';

export class MansionAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private volume = 0.7;
  private muted = false;
  private heartTimer = 0;
  private bpm = 0;
  private nextBeat = 0;

  constructor() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '');
      if (typeof saved.volume === 'number') this.volume = clamp(saved.volume, 0, 1);
      if (typeof saved.muted === 'boolean') this.muted = saved.muted;
    } catch {
      /* 저장된 소리가 없거나 깨진 경우 기본값 */
    }
  }

  get volumeNow() {
    return this.volume;
  }

  get mutedNow() {
    return this.muted;
  }

  setVolume(value: number) {
    this.volume = clamp(value, 0, 1);
    this.persist();
    this.applyGain();
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    this.persist();
    this.applyGain();
  }

  unlock() {
    const ctx = this.ensure();
    if (ctx.state === 'suspended') void ctx.resume();
  }

  setHeart(bpm: number) {
    this.bpm = bpm;
    if (bpm <= 0) {
      this.stopHeart();
      return;
    }
    this.ensure();
    if (this.heartTimer) return;
    this.pulse();
  }

  silence() {
    this.setHeart(0);
  }

  cylinder() {
    this.noise(0.28, 900, 0.06);
    this.tick(1800, 0.04, 0.05);
    this.tick(900, 0.07, 0.18);
  }

  hammer() {
    this.tick(2400, 0.03, 0);
    this.tick(700, 0.08, 0.05);
  }

  gunshot() {
    const ctx = this.ensure();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.28);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.55, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
    osc.connect(gain).connect(this.masterNode());
    osc.start(now);
    osc.stop(now + 0.42);
    this.noise(0.35, 1800, 0.4);
  }

  dryFire() {
    this.tick(3200, 0.025, 0);
    this.noise(0.06, 2500, 0.04);
  }

  private pulse() {
    window.clearTimeout(this.heartTimer);
    if (this.bpm <= 0) {
      this.heartTimer = 0;
      return;
    }
    this.thump(46, 0.16);
    window.setTimeout(() => this.thump(62, 0.1), 140);
    const gap = 60000 / this.bpm;
    this.heartTimer = window.setTimeout(() => this.pulse(), gap);
  }

  private stopHeart() {
    window.clearTimeout(this.heartTimer);
    this.heartTimer = 0;
    this.bpm = 0;
  }

  private thump(freq: number, amount: number) {
    const ctx = this.ensure();
    const now = ctx.currentTime;
    if (now < this.nextBeat) return;
    this.nextBeat = now + 0.05;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.12);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(amount, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(gain).connect(this.masterNode());
    osc.start(now);
    osc.stop(now + 0.18);
  }

  private tick(freq: number, amount: number, delay: number) {
    const ctx = this.ensure();
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(amount, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
    osc.connect(gain).connect(this.masterNode());
    osc.start(now);
    osc.stop(now + 0.08);
  }

  private noise(seconds: number, freq: number, amount: number) {
    const ctx = this.ensure();
    const now = ctx.currentTime;
    const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    source.buffer = buffer;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(amount, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    source.connect(filter).connect(gain).connect(this.masterNode());
    source.start(now);
    source.stop(now + seconds + 0.02);
  }

  private ensure() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      this.applyGain();
    }
    return this.ctx;
  }

  private masterNode() {
    this.ensure();
    return this.master!;
  }

  private applyGain() {
    if (!this.master || !this.ctx) return;
    const value = this.muted ? 0 : this.volume;
    this.master.gain.setTargetAtTime(value, this.ctx.currentTime, 0.03);
  }

  private persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ volume: this.volume, muted: this.muted }));
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export const mansion = new MansionAudio();

export function audioBarHtml(): string {
  const muted = mansion.mutedNow;
  return `<div class="audio-bar">
    <button type="button" data-audio="mute" aria-pressed="${muted}">${muted ? '소리 켜기' : '음소거'}</button>
    <label>볼륨
      <input data-audio="volume" type="range" min="0" max="100" value="${Math.round(mansion.volumeNow * 100)}" aria-label="볼륨">
    </label>
  </div>`;
}

export function onAudioControl(event: Event): boolean {
  const target = event.target as HTMLElement | null;
  if (!target) return false;
  mansion.unlock();
  if (target.dataset.audio === 'mute') {
    mansion.setMuted(!mansion.mutedNow);
    target.setAttribute('aria-pressed', String(mansion.mutedNow));
    target.textContent = mansion.mutedNow ? '소리 켜기' : '음소거';
    return true;
  }
  if (target instanceof HTMLInputElement && target.dataset.audio === 'volume') {
    mansion.setVolume(Number(target.value) / 100);
    return true;
  }
  return false;
}
