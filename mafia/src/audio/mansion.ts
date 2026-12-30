/** 비, 심장, 드론, 삐걱, 천둥, 탄창, 총성을 합성한다. 총성은 파일이 있으면 그 소리를 쓴다. */
/** Gemini로 만든 실제 총소리(리볼버 한 발 + 방 울림). 받지 못하면 합성 총성을 쓴다. */
export const GUNSHOT_URL = `${import.meta.env.BASE_URL}sfx/gunshot.mp3`;

/** 수첩과 미션용 종이, 나무, 공명음과 짧은 화음. 모두 앱 안의 sfx 폴더에 포함된다. */
export const FOLIO_SOUNDS = ['folio','flip','piece1','piece2','write1','write2','pin','link','retry','title','start','solved','award','festival','safe','depart','dusk','ballot'] as const;
export type FolioSound = (typeof FOLIO_SOUNDS)[number] | 'piece' | 'write';
export type SfxName = (typeof FOLIO_SOUNDS)[number] | 'door' | 'steps' | 'reload' | 'scream' | 'plate' | 'window' | 'wind' | 'slam' | 'giggle' | 'paper' | 'heart';
/** 장전 소리 파일에서 두 번째 딸깍까지의 길이. 그 직후에 총이 울린다. */
export const RELOAD_LEAD_MS = 1450;

export const SFX_NAMES: readonly SfxName[] = ['door', 'steps', 'reload', 'scream', 'plate', 'window', 'wind', 'slam', 'giggle', 'paper', 'heart', ...FOLIO_SOUNDS];

/** 밤에 문·구둣발 소리가 한 바퀴 도는 길이(ms). 밤 화면 뒤 장면도 이 박자로 넘어간다. */
export const PROWL_ROUND_MS = 10000;

/** 총소리 파일을 낼 때 리미터 뒤에서 키우는 정도. */
const SAMPLE_BOOST = 1.75;

export class MansionAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private out: DynamicsCompressorNode | null = null;
  private rainGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private volume = 0.7;
  private muted = false;
  /** 안내 음성이 나오는 동안 효과음·배경음만 낮춘다. 1이면 원래 크기. */
  private duck = 1;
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
    if(muted) {this.pendingCue=null; this.cancelCut();}
    this.muted = muted;
    this.applyGain();
  }

  /** 안내 음성이 재생되는 동안 효과음 볼륨을 잠시 낮춘다. */
  setDuck(on: boolean) {
    this.duck = on ? 0.28 : 1;
    this.applyGain();
  }

  get mutedNow() {
    return this.muted;
  }

  unlock() {
    const ctx = this.ensure();
    if (ctx.state === 'suspended') void ctx.resume();
    this.loadShot(this.shotUrl);
    this.loadSfx();
    this.startBeds();
  }

  /** 안내 음성 파일(받아 둔 것). */
  private voiceBank = new Map<string, Promise<AudioBuffer | null>>();
  private voiceSrc: AudioBufferSourceNode | null = null;

  /** 효과음과 같은 오디오 엔진이 깨어 있으면(첫 탭 뒤) 안내 음성도 이쪽으로 튼다. iOS에서도 막히지 않는다. */
  voiceReady(): boolean {
    return !!this.ctx && this.ctx.state === 'running';
  }

  private loadVoice(url: string): Promise<AudioBuffer | null> {
    let job = this.voiceBank.get(url);
    if (!job) {
      const ctx = this.ensure();
      job = fetch(url)
        .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error(String(res.status)))))
        .then((data) => ctx.decodeAudioData(data))
        .catch(() => {
          this.voiceBank.delete(url);
          return null;
        });
      this.voiceBank.set(url, job);
    }
    return job;
  }

  /** 미리 받아 둔다(첫 대사가 늦지 않게). */
  preloadVoice(urls: readonly string[]) {
    if (!this.ctx) return;
    for (const url of urls) void this.loadVoice(url);
  }

  /**
   * 안내 음성을 끝까지 튼다. 효과음 묶음(줄어드는 소리)과 따로 바로 스피커로 보낸다.
   * 끝나면 true, 틀 수 없으면 false.
   */
  playVoice(url: string, volume: number, at?: number): Promise<boolean> {
    if (!this.voiceReady()) return Promise.resolve(false);
    return this.loadVoice(url).then(
      (buffer) =>
        new Promise<boolean>((resolve) => {
          const ctx = this.ctx;
          if (!buffer || !ctx) return resolve(false);
          const src = ctx.createBufferSource();
          src.buffer = buffer;
          const gain = ctx.createGain();
          gain.gain.value = Math.min(1.2, Math.max(0, volume));
          src.connect(gain).connect(this.out ?? ctx.destination);
          src.onended = () => {
            if (this.voiceSrc === src) this.voiceSrc = null;
            resolve(true);
          };
          this.voiceSrc = src;
          // 여러 대가 한 방에서 같은 줄을 읽는다. 저마다 받은 때에 시작하면 메아리처럼 겹쳐 못 알아듣는다.
          const wait = at == null ? 0 : (at - Date.now()) / 1000 - this.lag();
          if (wait > 0 && wait < 5) src.start(ctx.currentTime + wait);
          else if (wait < 0 && wait > -1.2) src.start(0, -wait);
          else src.start();
        }),
    );
  }

  /** 소리가 스피커로 나오기까지 이 기기에서 걸리는 시간(초). 기기마다 달라 빼 주어야 함께 들린다. */
  private lag(): number {
    const ctx = this.ctx;
    const sec = ctx ? ctx.outputLatency || ctx.baseLatency || 0 : 0;
    return Number.isFinite(sec) ? Math.min(0.35, Math.max(0, sec)) : 0;
  }

  stopVoice() {
    try {
      this.voiceSrc?.stop();
    } catch {
      /* 이미 끝남 */
    }
    this.voiceSrc = null;
  }

  /** 폰: 빗소리 같은 배경음 없이 소리만 쓸 수 있게 깨운다(첫 탭에서 부른다). */
  wake() {
    const ctx = this.ensure();
    if (ctx.state === 'suspended') void ctx.resume();
    this.loadShot(this.shotUrl);
    this.loadSfx();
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

  /** 심장 박자를 맞추는 시계. 방장 시계를 넣으면 방 안의 모든 기기가 같은 순간에 뛴다. */
  beatClock: () => number = () => Date.now();
  /** 심장 소리 크기. 폰 여러 대가 함께 울릴 때는 작게. */
  heartGain = 1;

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

  // ───────── Gemini 효과음 ─────────
  private bank = new Map<SfxName, AudioBuffer>();
  private bankLoading = new Set<SfxName>();
  private sfxBus: GainNode | null = null;
  private loops = new Map<SfxName, { src: AudioBufferSourceNode; gain: GainNode }>();
  /** 파일이 아직 안 왔을 때 켜 달라고 한 반복 소리. 도착하면 바로 켠다. */
  private wantLoop = new Map<SfxName, number>();

  /** 효과음을 미리 받아 둔다(첫 탭 뒤에 부른다). */
  loadSfx(names: readonly SfxName[] = SFX_NAMES) {
    const ctx = this.ctx;
    if (!ctx || typeof fetch !== 'function') return;
    for (const name of names) {
      if (this.bank.has(name) || this.bankLoading.has(name)) continue;
      this.bankLoading.add(name);
      void fetch(`${import.meta.env.BASE_URL}sfx/${name}.mp3`)
        .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error(String(res.status)))))
        .then((data) => ctx.decodeAudioData(data))
        .then((buffer) => {
          if(this.ctx!==ctx) return;
          this.bank.set(name, buffer);
          const cue=this.pendingCue;
          if(cue?.name===name) {
            this.pendingCue=null;
            if(!this.muted && performance.now()<=cue.until) this.playSfx(name,{gain:cue.gain,rate:cue.rate});
          }
          const want = this.wantLoop.get(name);
          if (want != null) this.startLoop(name, want);
        })
        .catch(() => {
          /* 없으면 조용히 넘긴다 */
        })
        .finally(() => this.bankLoading.delete(name));
    }
  }

  private cutTimer=0;
  private cutLive: Array<{src: AudioBufferSourceNode;gain:GainNode}>=[];
  private variation={piece:0,write:0};
  private lastCue=-Infinity;
  // A restored session may open the reward sheet on the very first tap.
  // Retain just that tap briefly while decoding, never queue successive sounds.
  private pendingCue:{name:SfxName;gain:number;rate:number;until:number}|null=null;

  cue(which:FolioSound) {
    if(this.muted || !this.ctx) return;
    const now=this.ctx.currentTime;
    if(now-this.lastCue<.055 && (which==='write'||which==='piece')) return;
    this.lastCue=now;
    const name=which==='piece'||which==='write'?
      (which+(1+this.variation[which]++%2)) as SfxName:which;
    if(!(FOLIO_SOUNDS as readonly string[]).includes(name)) return;
    this.pendingCue=null;
    const cut=which==='safe'||which==='depart';
    const quiet=which==='piece'||which==='write'||which==='pin'||which==='flip';
    const gain=cut ? .72 : quiet ? .58 : .62;
    const rate=quiet ? .96+Math.random()*.08 : 1;
    const options={gain,rate,track:cut?this.cutLive:undefined};
    if(!this.playSfx(name,options)&&!cut) {
      const grace=which==='award'||which==='festival'?850:180;
      this.pendingCue={name,gain,rate,until:performance.now()+grace};
    }
  }

  cancelCut() {
    this.pendingCue=null;
    window.clearTimeout(this.cutTimer);
    for(const {src,gain} of this.cutLive.splice(0)) {
      const t=gain.context.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setTargetAtTime(0,t,.012);
      try {src.stop(t+.055);} catch { /* already stopped */ }
    }
  }

  private prowlTimer = 0;
  private prowling = false;
  private prowlLive: Array<{ src: AudioBufferSourceNode; gain: GainNode }> = [];

  /**
   * 밤 내내: 문이 끼익 열리고 → 구둣발이 천천히 걷고 → 잠깐 조용했다가 → 다음 방 문이 열린다.
   * 방마다 소리가 나는 쪽(좌우)과 빠르기가 조금씩 다르다. stopProwl을 부를 때까지 되풀이한다.
   */
  startProwl(at = Date.now(), seed = 0) {
    if (this.prowling) return;
    // 소리 파일을 아직 못 받았으면 지금 받는다(첫 바퀴는 합성음 대신 조용히 기다렸다 이어진다).
    if (this.ctx && (!this.bank.has('door') || !this.bank.has('steps'))) this.loadSfx(['door', 'steps', 'reload', 'slam']);
    this.prowling = true;
    // at(밤이 시작된 때)과 seed(날짜)가 같으면 방 안의 모든 기기가 같은 걸음을 같은 순간에 낸다.
    // 저마다 다르게 걸으면 폰 열 대에서 열 사람의 발소리가 난다.
    let room = Math.max(0, Math.floor((Date.now() - at) / PROWL_ROUND_MS));
    const dice = (k: number) => {
      const v = Math.sin((seed + 1) * 12.9898 + room * 78.233 + k * 37.719) * 43758.5453;
      return v - Math.floor(v);
    };
    const round = () => {
      if (!this.prowling) return;
      const base = at + room * PROWL_ROUND_MS;
      const pan = (room % 2 === 0 ? -1 : 1) * (0.25 + dice(1) * 0.45);
      const track = this.prowlLive;
      const put = (name: SfxName, ms: number, gain: number, rate: number, side: number) => {
        const delay = (base + ms - Date.now()) / 1000 - this.lag();
        // 이미 지나간 소리는 내지 않는다(늦게 들어온 기기가 혼자 뒤늦게 울리지 않게).
        return delay < -0.25 || this.playSfx(name, { gain, delay: Math.max(0, delay), rate, pan: side, track });
      };
      if (!put('door', 400, 0.9, 0.88 + dice(2) * 0.1, pan)) this.creak();
      put('steps', 3000, 0.85, 0.84 + dice(3) * 0.08, pan * 0.6);
      room += 1;
      this.prowlTimer = window.setTimeout(round, Math.max(200, base + PROWL_ROUND_MS - Date.now()));
    };
    round();
  }

  /** 발소리를 멈춘다. 나던 소리는 짧게 잦아든다(뚝 끊기지 않게). */
  stopProwl() {
    if (!this.prowling && !this.prowlLive.length) return;
    this.prowling = false;
    window.clearTimeout(this.prowlTimer);
    const ctx = this.ctx;
    for (const row of this.prowlLive.splice(0)) {
      try {
        if (ctx) {
          row.gain.gain.cancelScheduledValues(ctx.currentTime);
          row.gain.gain.setValueAtTime(row.gain.gain.value, ctx.currentTime);
          row.gain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
          row.src.stop(ctx.currentTime + 0.55);
        } else row.src.stop();
      } catch {
        /* 이미 끝난 소리 */
      }
    }
  }

  /** 문을 쾅 열어젖히는 소리. 파일이 없으면 창문 덜컹 소리로 대신한다. */
  slam(): boolean {
    return this.playSfx('slam', { gain: 1 }) || this.playSfx('window', { gain: 1, rate: 0.8 });
  }

  /**
   * 아침 총성: (lead ms 뒤) 공이를 젖히는 장전 소리 → 총성.
   * 장전 소리 파일이 없어도 총성은 같은 순간에 울려, 컷신의 섬광과 맞는다. 총성까지 걸린 시간(ms)을 돌려준다.
   */
  execute(lead = 0): number {
    this.playSfx('reload', { gain: 1, delay: lead / 1000,track:this.cutLive });
    const wait = lead + RELOAD_LEAD_MS;
    this.cutTimer=window.setTimeout(() => {if(!this.muted&&this.ctx) this.gunshot();}, wait);
    return wait;
  }

  /**
   * 마피아가 고르기를 마친 밤의 끝: 문이 끼익 열리고 → 철컥(장전) → 탕.
   * 총성까지 걸린 시간(ms)을 돌려준다(컷신 섬광을 맞추려고).
   */
  nightShot(lead = 0): number {
    if (this.ctx && !this.bank.has('door')) this.loadSfx(['door', 'reload']);
    this.playSfx('door', { gain: 1, track:this.cutLive, rate: 1.08, trim: Math.max(0.6, lead / 1000 + 0.15) }) || this.playSfx('slam', { gain: 0.9 });
    return this.execute(lead);
  }

  /** 장면 속 소리 하나를 뒤로 미뤄 튼다. 장면을 건너뛰면 함께 멎는다. */
  later(name: SfxName, delay: number, gain: number, rate = 1) {
    if (delay >= 0) this.playSfx(name, { gain, delay, rate, track: this.cutLive });
  }

  /** 불이 모두 꺼지고 한 줄기만 남는 소리. */
  hush() {
    this.playSfx('slam', { gain: 0.5, rate: 0.62 });
  }

  /** 유령의 표가 나타날 때 스치는 바람. */
  chill() {
    this.playSfx('wind', { gain: 0.8, rate: 1.25, trim: 2.2, fade: 0.8 });
  }

  /** 투표로 떠날 때의 비명. 파일이 없으면 조용히 넘어간다. */
  scream(): boolean {
    return this.playSfx('scream', { gain: .8,track:this.cutLive });
  }

  hasSfx(name: SfxName): boolean {
    return this.bank.has(name);
  }

  /** 효과음 한 번. 받은 파일이 없으면 false를 돌려준다(부르는 쪽이 대신할 소리를 정한다). */
  playSfx(name: SfxName, opts: { gain?: number; delay?: number; rate?: number; pan?: number; fade?: number; trim?: number; track?: Array<{ src: AudioBufferSourceNode; gain: GainNode }> } = {}): boolean {
    const buffer = this.bank.get(name);
    if (!buffer) {
      if (this.ctx) this.loadSfx([name]);
      return false;
    }
    const ctx = this.ensure();
    if (ctx.state === 'suspended') void ctx.resume();
    const at = ctx.currentTime + Math.max(0, opts.delay ?? 0);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = opts.rate ?? 1;
    const gain = ctx.createGain();
    const level = opts.gain ?? 1;
    if (opts.fade) {
      // 서서히 커졌다가 서서히 사라지는 소리(돌풍).
      const len = buffer.duration / (opts.rate ?? 1);
      const fade = Math.min(opts.fade, len / 2.2);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.linearRampToValueAtTime(level, at + fade);
      gain.gain.setValueAtTime(level, at + len - fade);
      gain.gain.linearRampToValueAtTime(0.0001, at + len);
    } else gain.gain.value = level;

    let tail: AudioNode = src.connect(gain);
    if (opts.pan && typeof ctx.createStereoPanner === 'function') {
      const pan = ctx.createStereoPanner();
      pan.pan.value = Math.max(-1, Math.min(1, opts.pan));
      tail = tail.connect(pan);
    }
    tail.connect(this.bus());
    src.start(at);
    if (opts.trim && opts.trim > 0) {
      // 앞부분만 쓰고 짧게 잦아들게 자른다(문 끼익 뒤에 장전 소리가 또렷하게 오도록).
      gain.gain.setValueAtTime(level, at + Math.max(0, opts.trim - 0.25));
      gain.gain.linearRampToValueAtTime(0.0001, at + opts.trim);
      src.stop(at + opts.trim + 0.02);
    }
    if (opts.track) {
      const row = { src, gain };
      opts.track.push(row);
      src.onended = () => {
        const index = opts.track!.indexOf(row);
        if (index >= 0) opts.track!.splice(index, 1);
      };
    }
    return true;
  }

  /** 계속 깔리는 소리(바람). 천천히 커지고 천천히 줄어든다. */
  startLoop(name: SfxName, gainValue: number) {
    const buffer = this.bank.get(name);
    this.wantLoop.set(name, gainValue);
    if (!buffer || this.loops.has(name)) {
      if (!buffer && this.ctx) this.loadSfx([name]);
      return;
    }
    const ctx = this.ensure();
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    // mp3 앞뒤에 붙는 짧은 빈 구간을 건너뛰어 이음매에서 뚝 끊기지 않게 한다.
    if (buffer.duration > 1) {
      src.loopStart = 0.06;
      src.loopEnd = buffer.duration - 0.06;
    }
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, gainValue), ctx.currentTime + 2.5);
    src.connect(gain).connect(this.bus());
    src.start();
    this.loops.set(name, { src, gain });
  }

  stopLoop(name: SfxName) {
    this.wantLoop.delete(name);
    const row = this.loops.get(name);
    if (!row || !this.ctx) return;
    this.loops.delete(name);
    const now = this.ctx.currentTime;
    row.gain.gain.cancelScheduledValues(now);
    row.gain.gain.setValueAtTime(Math.max(0.0002, row.gain.gain.value), now);
    row.gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
    row.src.stop(now + 1.6);
  }

  /** 효과음 공통 길: 리미터를 거쳐 크게, 찢어지지 않게. */
  private bus(): AudioNode {
    if (this.sfxBus) return this.sfxBus;
    const ctx = this.ensure();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -8;
    limiter.knee.value = 4;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.25;
    const bus = ctx.createGain();
    bus.gain.value = 1;
    bus.connect(limiter).connect(this.masterNode());
    this.sfxBus = bus;
    return bus;
  }

  /** 다른 화면이 소리를 맡을 때 이쪽은 재운다. 실어 둔 소리는 그대로 두고, unlock()이 다시 깨운다. */
  sleep() {
    this.cancelCut();
    this.stopProwl();
    for (const name of [...this.loops.keys()]) this.stopLoop(name);
    this.wantLoop.clear();
    this.stopHeart();
    this.stopThunder();
    this.stopCylinder();
    void this.ctx?.suspend();
  }

  stop() {
    this.cancelCut();
    this.stopProwl();
    for (const name of [...this.loops.keys()]) this.stopLoop(name);
    this.wantLoop.clear();
    this.sfxBus = null;
    this.stopHeart();
    this.stopThunder();
    this.stopCylinder();
    void this.ctx?.close();
    this.ctx = null;
    this.master = null;
    this.out = null;
  }

  private ensure(): AudioContext {
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctx();
      // 마지막 문: 총성·천둥·목소리가 겹쳐 한계를 넘으면 찢어진다. 효과음과 목소리가 모두 여기를 지난다.
      this.out = this.ctx.createDynamicsCompressor();
      this.out.threshold.value = -4;
      this.out.knee.value = 2;
      this.out.ratio.value = 20;
      this.out.attack.value = 0.001;
      this.out.release.value = 0.12;
      const trim = this.ctx.createGain();
      trim.gain.value = 0.84;
      this.out.connect(trim).connect(this.ctx.destination);
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : this.volume;
      this.master.connect(this.out);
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
    const level = this.muted ? 0 : this.volume * this.duck;
    this.master.gain.setTargetAtTime(level, this.ctx.currentTime, 0.08);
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
    this.thump(this.heartGain);
    window.setTimeout(() => this.thump(0.55 * this.heartGain), 120);
    const gap = Math.max(280, (60 / this.bpm) * 1000);
    // 다음 박은 공용 시계의 눈금에 맞춘다.
    const t = this.beatClock() + this.lag() * 1000;
    let wait = gap - (((t % gap) + gap) % gap);
    if (wait < gap * 0.45) wait += gap;
    this.heartTimer = window.setTimeout(() => this.pulse(), wait);
  }

  private stopHeart() {
    if (this.heartTimer) window.clearTimeout(this.heartTimer);
    this.heartTimer = 0;
    this.bpm = 0;
  }

  /** 둥. 폰 스피커는 300Hz 아래를 거의 내지 못해, 녹음한 울림에 살을 붙인 소리를 쓴다. 파일이 아직 없을 때만 낮은 사인파로 대신한다. */
  private thump(scale: number) {
    if (this.playSfx('heart', { gain: scale, rate: scale < this.heartGain ? 1.14 : 1 })) return;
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
