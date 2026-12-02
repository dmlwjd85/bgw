/** 비, 심장, 드론, 삐걱, 천둥, 탄창, 총성을 합성한다. 총성은 파일이 있으면 그 소리를 쓴다. */
/** Gemini로 만든 실제 총소리(리볼버 한 발 + 방 울림). 받지 못하면 합성 총성을 쓴다. */
export const GUNSHOT_URL = `${import.meta.env.BASE_URL}sfx/gunshot.mp3`;

/** 총소리 파일을 낼 때 리미터 뒤에서 키우는 정도. */
const SAMPLE_BOOST = 1.75;

export class MansionAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private volume = 0.7;
  private muted = false;
  private heartTimer = 0;
  private thunderTimer = 0;
  private cylinderTimer = 0;
  private bpm = 0;
  private scene: 'idle' | 'lobby' | 'night' | 'day' | 'roulette' | 'ended' = 'idle';
  onFlash: (() => void) | null = null;

  setVolume(value: number) {
    this.volume = Math.min(1, Math.max(0, value));
    this.applyGain();
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    this.applyGain();
  }

  get mutedNow() {
    return this.muted;
  }

  unlock() {
    const ctx = this.ensure();
    if (ctx.state === 'suspended') void ctx.resume();
    this.loadShot(this.shotUrl);
    this.startBeds();
  }

  /** 폰: 빗소리 같은 배경음 없이 소리만 쓸 수 있게 깨운다(첫 탭에서 부른다). */
  wake() {
    const ctx = this.ensure();
    if (ctx.state === 'suspended') void ctx.resume();
    this.loadShot(this.shotUrl);
  }

  setScene(scene: 'idle' | 'lobby' | 'night' | 'day' | 'roulette' | 'ended') {
    this.scene = scene;
    this.ensure();
    this.startBeds();
    if (scene !== 'day') this.setHeart(0);
    if (scene === 'night' || scene === 'lobby') this.scheduleThunder();
    else this.stopThunder();
    if (scene !== 'roulette') this.stopCylinder();
  }

  setHeart(bpm: number) {
    this.bpm = bpm;
    if (!this.ctx || bpm <= 0) {
      this.stopHeart();
      return;
    }
    if (this.heartTimer) return;
    this.pulse();
  }

  creak() {
    const ctx = this.ensure();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.7);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(240, now + 0.7);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
    osc.connect(filter).connect(gain).connect(this.masterNode());
    osc.start(now);
    osc.stop(now + 0.9);
    this.noiseBurst(0.5, 700, 0.05);
  }

  thunder() {
    this.noiseBurst(1.6, 280, 0.45, true);
    const ctx = this.ensure();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(70, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 1.2);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
    osc.connect(gain).connect(this.masterNode());
    osc.start(now);
    osc.stop(now + 1.45);
    this.onFlash?.();
  }

  /** 녹음(또는 생성)한 총소리 파일. 불러오지 못하면 합성 총성을 쓴다. */
  private shotSample: AudioBuffer | null = null;
  private shotLoading = false;
  private shotUrl = GUNSHOT_URL;

  /** 실제 총소리 파일을 미리 받아 둔다. */
  loadShot(url: string) {
    this.shotUrl = url;
    if (!url || this.shotSample || this.shotLoading || !this.ctx || typeof fetch !== 'function') return;
    this.shotLoading = true;
    const ctx = this.ctx;
    void fetch(url)
      .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error(String(res.status)))))
      .then((data) => ctx.decodeAudioData(data))
      .then((buffer) => {
        this.shotSample = buffer;
      })
      .catch(() => {
        /* 합성 총성으로 대신한다 */
      })
      .finally(() => {
        this.shotLoading = false;
      });
  }

  /**
   * 총성. 크고 실감 나게: 날카로운 파열음 + 폭발음 + 낮은 울림 + 방 안 메아리를 겹치고,
   * 리미터를 거쳐 찢어지지 않게 크게 낸다. 총소리 파일이 있으면 그 소리를 쓴다.
   */
  gunshot() {
    const ctx = this.ensure();
    if (ctx.state === 'suspended') void ctx.resume();
    if (!this.shotSample && this.shotUrl) this.loadShot(this.shotUrl);
    const now = ctx.currentTime + 0.01;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.knee.value = 4;
    limiter.ratio.value = 16;
    limiter.attack.value = 0.001;
    limiter.release.value = 0.2;
    const boost = ctx.createGain();
    boost.gain.value = 2.2;
    limiter.connect(boost).connect(this.masterNode());

    if (this.shotSample) {
      // 파일 자체가 이미 크게 다듬어져 있어 키우는 폭을 줄이고, 끝에서 한 번 더 눌러 찢어지지 않게 한다.
      boost.gain.value = SAMPLE_BOOST;
      const src = ctx.createBufferSource();
      src.buffer = this.shotSample;
      src.connect(limiter);
      src.start(now);
      return;
    }

    // 방 안 메아리(짧은 잔향 + 되울림)
    const verb = ctx.createConvolver();
    const len = Math.floor(ctx.sampleRate * 1.3);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    verb.buffer = ir;
    const verbGain = ctx.createGain();
    verbGain.gain.value = 0.55;
    const verbTone = ctx.createBiquadFilter();
    verbTone.type = 'lowpass';
    verbTone.frequency.value = 2200;
    verb.connect(verbTone).connect(verbGain).connect(limiter);
    const echo = ctx.createDelay(1);
    echo.delayTime.value = 0.16;
    const echoBack = ctx.createGain();
    echoBack.gain.value = 0.32;
    const echoTone = ctx.createBiquadFilter();
    echoTone.type = 'lowpass';
    echoTone.frequency.value = 1200;
    echo.connect(echoTone).connect(echoBack).connect(echo);
    echoBack.connect(limiter);

    const noise = (seconds: number, curve: number) => {
      const n = Math.floor(ctx.sampleRate * seconds);
      const buf = ctx.createBuffer(1, n, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, curve);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      return src;
    };
    const send = (node: AudioNode, dry: number, wet: number) => {
      const d = ctx.createGain();
      d.gain.value = dry;
      node.connect(d).connect(limiter);
      const w = ctx.createGain();
      w.gain.value = wet;
      node.connect(w);
      w.connect(verb);
      w.connect(echo);
    };

    // 1) 파열음: 아주 짧고 날카로운 '딱'
    const crack = noise(0.03, 1.5);
    const crackHp = ctx.createBiquadFilter();
    crackHp.type = 'highpass';
    crackHp.frequency.value = 2500;
    const crackG = ctx.createGain();
    crackG.gain.setValueAtTime(1.8, now);
    crackG.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
    crack.connect(crackHp).connect(crackG);
    send(crackG, 1, 0.6);
    crack.start(now);

    // 2) 폭발음: 밝게 터졌다가 빠르게 어두워지는 '쾅'
    const blast = noise(0.45, 2.6);
    const blastLp = ctx.createBiquadFilter();
    blastLp.type = 'lowpass';
    blastLp.Q.value = 0.8;
    blastLp.frequency.setValueAtTime(6000, now);
    blastLp.frequency.exponentialRampToValueAtTime(260, now + 0.35);
    const blastG = ctx.createGain();
    blastG.gain.setValueAtTime(0.0001, now);
    blastG.gain.exponentialRampToValueAtTime(1.6, now + 0.004);
    blastG.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    blast.connect(blastLp).connect(blastG);
    send(blastG, 1, 0.8);
    blast.start(now);

    // 3) 가슴을 치는 낮은 울림 '둥'
    const boom = ctx.createOscillator();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(110, now);
    boom.frequency.exponentialRampToValueAtTime(38, now + 0.4);
    const boomG = ctx.createGain();
    boomG.gain.setValueAtTime(0.0001, now);
    boomG.gain.exponentialRampToValueAtTime(1.3, now + 0.006);
    boomG.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    boom.connect(boomG);
    send(boomG, 1, 0.25);
    boom.start(now);
    boom.stop(now + 0.55);

    // 4) 탄피가 바닥에 떨어지는 작은 '팅'(조금 뒤)
    const ting = ctx.createOscillator();
    ting.type = 'triangle';
    ting.frequency.setValueAtTime(3400, now + 0.55);
    const tingG = ctx.createGain();
    tingG.gain.setValueAtTime(0.0001, now + 0.55);
    tingG.gain.exponentialRampToValueAtTime(0.08, now + 0.56);
    tingG.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
    ting.connect(tingG).connect(limiter);
    ting.start(now + 0.55);
    ting.stop(now + 0.85);

    window.setTimeout(() => {
      limiter.disconnect();
      echo.disconnect();
      echoBack.disconnect();
    }, 3000);
  }

  startCylinder() {
    this.stopCylinder();
    let count = 0;
    const tick = () => {
      this.noiseBurst(0.04, 1400, 0.12);
      count += 1;
      const gap = Math.max(70, 180 - count * 12);
      this.cylinderTimer = window.setTimeout(tick, gap);
    };
    tick();
  }

  stopCylinder() {
    if (this.cylinderTimer) window.clearTimeout(this.cylinderTimer);
    this.cylinderTimer = 0;
  }

  stop() {
    this.stopHeart();
    this.stopThunder();
    this.stopCylinder();
    void this.ctx?.close();
    this.ctx = null;
    this.master = null;
  }

  private ensure(): AudioContext {
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      this.applyGain();
    }
    return this.ctx;
  }

  private masterNode(): GainNode {
    this.ensure();
    return this.master as GainNode;
  }

  private applyGain() {
    if (!this.master || !this.ctx) return;
    this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.05);
  }

  private startBeds() {
    const ctx = this.ensure();
    if (!this.rainGain) {
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1000;
      filter.Q.value = 0.35;
      this.rainGain = ctx.createGain();
      source.connect(filter).connect(this.rainGain).connect(this.masterNode());
      source.start();
      const low = ctx.createOscillator();
      const wide = ctx.createOscillator();
      this.droneGain = ctx.createGain();
      const cut = ctx.createBiquadFilter();
      cut.type = 'lowpass';
      cut.frequency.value = 180;
      low.type = 'sine';
      wide.type = 'sine';
      low.frequency.value = 55;
      wide.frequency.value = 82;
      low.connect(cut);
      wide.connect(cut);
      cut.connect(this.droneGain).connect(this.masterNode());
      low.start();
      wide.start();
    }
    const rain = this.scene === 'ended' || this.scene === 'roulette' ? 0.03 : this.scene === 'day' ? 0.08 : 0.16;
    const drone = this.scene === 'ended' ? 0.03 : 0.05;
    this.rainGain.gain.setTargetAtTime(rain, ctx.currentTime, 0.4);
    this.droneGain?.gain.setTargetAtTime(drone, ctx.currentTime, 0.4);
  }

  private pulse() {
    if (this.bpm <= 0 || !this.ctx) {
      this.heartTimer = 0;
      return;
    }
    this.thump(1);
    window.setTimeout(() => this.thump(0.55), 120);
    const gap = Math.max(280, (60 / this.bpm) * 1000);
    this.heartTimer = window.setTimeout(() => this.pulse(), gap);
  }

  private stopHeart() {
    if (this.heartTimer) window.clearTimeout(this.heartTimer);
    this.heartTimer = 0;
    this.bpm = 0;
  }

  private thump(scale: number) {
    const ctx = this.ensure();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(78, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.12);
    gain.gain.setValueAtTime(0.22 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(gain).connect(this.masterNode());
    osc.start(now);
    osc.stop(now + 0.18);
  }

  private scheduleThunder() {
    if (this.thunderTimer) return;
    const wait = 8000 + Math.random() * 14000;
    this.thunderTimer = window.setTimeout(() => {
      this.thunderTimer = 0;
      if (this.scene === 'night' || this.scene === 'lobby') {
        this.thunder();
        this.scheduleThunder();
      }
    }, wait);
  }

  private stopThunder() {
    if (this.thunderTimer) window.clearTimeout(this.thunderTimer);
    this.thunderTimer = 0;
  }

  private noiseBurst(seconds: number, freq: number, gainValue: number, low = false) {
    const ctx = this.ensure();
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      const env = Math.pow(1 - i / length, low ? 1.4 : 3);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = low ? 'lowpass' : 'highpass';
    filter.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.value = gainValue;
    source.connect(filter).connect(gain).connect(this.masterNode());
    source.start();
  }
}
