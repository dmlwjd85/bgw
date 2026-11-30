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
  private armed = false;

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

  /**
   * 첫 탭·클릭 안에서 호출해야 한다.
   * iOS 사파리는 resume()만으로는 잠금이 풀리지 않고, 같은 제스처에서 실제 소스를 재생해야 한다.
   */
  unlock() {
    const ctx = this.ensure();
    this.resume(ctx, true);
    this.prime(ctx);
  }

  /** 교실 TV·모둠 폰 모두, 화면을 처음 누르는 순간 소리를 푼다. */
  arm() {
    if (this.armed || typeof document === 'undefined') return;
    this.armed = true;
    const onGesture = () => this.unlock();
    for (const type of ['touchend', 'mousedown', 'click', 'keydown'] as const) {
      document.addEventListener(type, onGesture, true);
    }
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.ctx) this.unlock();
    });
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
    this.resume(this.ensure());
    this.noise(0.28, 900, 0.06);
    this.tick(1800, 0.04, 0.05);
    this.tick(900, 0.07, 0.18);
  }

  hammer() {
    this.resume(this.ensure());
    this.tick(2400, 0.03, 0);
    this.tick(700, 0.08, 0.05);
  }

  gunshot() {
    const ctx = this.ensure();
    this.resume(ctx);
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
    this.resume(this.ensure());
    this.tick(3200, 0.025, 0);
    this.noise(0.06, 2500, 0.04);
  }

  private pulse() {
    window.clearTimeout(this.heartTimer);
    if (this.bpm <= 0) {
      this.heartTimer = 0;
      return;
    }
    if (this.ctx?.state === 'running') {
      this.thump(46, 0.16);
      window.setTimeout(() => {
        if (this.ctx?.state === 'running') this.thump(62, 0.1);
      }, 140);
    }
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
    if (this.ctx?.state === 'closed') {
      this.ctx = null;
      this.master = null;
    }
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      this.applyGain();
    }
    return this.ctx;
  }

  private resume(ctx: AudioContext, report = false) {
    const state = ctx.state as string;
    if (state === 'running' || state === 'closed') return;
    const done = ctx.resume();
    if (report) {
      void done.catch((err: unknown) => {
        console.warn('오디오를 켜지 못했습니다', err);
      });
    } else {
      void done.catch(() => {
        /* 제스처 전에는 브라우저가 거절한다 */
      });
    }
  }

  /** 같은 제스처에서 1샘플을 재생해야 iOS가 오디오 세션을 연다. */
  private prime(ctx: AudioContext) {
    try {
      const buffer = ctx.createBuffer(1, 1, ctx.sampleRate || 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
    } catch {
      /* 구형 사파리는 빈 버퍼를 거절할 수 있다 */
    }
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
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ volume: this.volume, muted: this.muted }));
    } catch {
      /* 사파리 사생활 모드 등은 저장을 거절한다 */
    }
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
