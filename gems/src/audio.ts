/**
 * 효과음·안내 음성. Web Audio 하나로 튼다(아이폰도 첫 터치 뒤에는 막히지 않게).
 * 효과음: public/sfx/*.mp3 (CC0 실제 녹음), 음성: public/voice/*.mp3
 */
const BASE = import.meta.env.BASE_URL ?? '/';
const KEY = 'gems-sound';

export type Sfx = 'pick' | 'take' | 'buy' | 'pay' | 'reserve' | 'discard' | 'noble' | 'turn' | 'last' | 'win' | 'error' | 'shuffle';
export type Voice = 'start' | 'my_turn' | 'noble' | 'last' | 'last_16' | 'last_21' | 'heavy' | 'big_shop' | 'win' | 'lose' | 'tv_end' | `noble-${number}`;

export const VOICE_LINES: Record<Voice, string> = {
  start: '자, 장이 섰습니다. 팔도 제일의 거상이 되어 보시지요.',
  my_turn: '나리, 차례이옵니다.',
  noble: '귀한 손님께서 찾아오셨습니다!',
  last: '명성 열다섯에 이른 이가 나왔습니다. 이번 바퀴가 마지막이옵니다.',
  last_16: '명성 열여섯에 이른 이가 나왔습니다. 이번 바퀴가 마지막이옵니다.',
  last_21: '명성 스물하나에 이른 이가 나왔습니다. 이번 바퀴가 마지막이옵니다.',
  heavy: '봇짐이 무겁사옵니다. 물산을 열 개로 덜어 내시지요.',
  big_shop: '육의전에 가게를 내셨습니다. 장안이 떠들썩하겠군요!',
  win: '경하드립니다! 조선 제일의 거상이 되셨습니다.',
  lose: '아쉽사옵니다. 다음 장날을 기약하시지요.',
  tv_end: '장이 파했습니다. 오늘의 거상을 모시겠습니다.',
};

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
const buffers = new Map<string, Promise<AudioBuffer | null>>();
let voiceSource: AudioBufferSourceNode | null = null;
let duckUntil = 0;

export function soundOn(): boolean {
  try {
    return localStorage.getItem(KEY) !== '0';
  } catch {
    return true;
  }
}

export function setSoundOn(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? '1' : '0');
  } catch {
    /* 사생활 보호 모드 */
  }
  if (!on) {
    stopVoice();
    stopBgm(0.3);
  } else if (bgmName) {
    const name = bgmName;
    bgmName = '';
    void playBgm(name);
  }
}

function context(): AudioContext | null {
  if (ctx) return ctx;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.9;
  master.connect(ctx.destination);
  return ctx;
}

/** 첫 터치 때 불러 소리를 풀어 둔다(아이폰 정책) */
export function unlockAudio() {
  const c = context();
  if (!c) return;
  if (c.state === 'suspended') void c.resume();
  // 빈 소리 한 번
  const b = c.createBuffer(1, 1, 22050);
  const s = c.createBufferSource();
  s.buffer = b;
  s.connect(c.destination);
  s.start(0);
}

function load(url: string): Promise<AudioBuffer | null> {
  const c = context();
  if (!c) return Promise.resolve(null);
  let p = buffers.get(url);
  if (!p) {
    p = fetch(url)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((data) => c.decodeAudioData(data))
      .catch(() => {
        // 없는 파일은 다시 받지 않는다(배경 음악·음성이 아직 없을 때 화면마다 요청하지 않게)
        return null;
      });
    buffers.set(url, p);
  }
  return p;
}

// ---------- 배경 음악 (public/bgm/*.mp3, 없으면 조용히 넘어간다) ----------
let bgmSource: AudioBufferSourceNode | null = null;
let bgmGain: GainNode | null = null;
let bgmName = '';
const BGM_VOLUME = 0.32;

export async function playBgm(name: string) {
  if (bgmName === name && bgmSource) return;
  bgmName = name;
  stopBgm(0.8);
  if (!soundOn()) return;
  const c = context();
  if (!c || !master) return;
  const buf = await load(`${BASE}bgm/${name}.mp3`);
  if (!buf || bgmName !== name || !soundOn()) return;
  const src = c.createBufferSource();
  const g = c.createGain();
  src.buffer = buf;
  src.loop = name !== 'finale'; // 끝 음악은 한 번만
  g.gain.setValueAtTime(0, c.currentTime);
  g.gain.linearRampToValueAtTime(BGM_VOLUME, c.currentTime + 1.5);
  src.connect(g).connect(master);
  src.start();
  bgmSource = src;
  bgmGain = g;
}

export function stopBgm(fade = 0.6) {
  const c = ctx;
  const src = bgmSource;
  const g = bgmGain;
  bgmSource = null;
  bgmGain = null;
  if (!c || !src || !g) return;
  g.gain.cancelScheduledValues(c.currentTime);
  g.gain.setValueAtTime(g.gain.value, c.currentTime);
  g.gain.linearRampToValueAtTime(0, c.currentTime + fade);
  try {
    src.stop(c.currentTime + fade + 0.05);
  } catch {
    /* 이미 멈춤 */
  }
}

/** 음성이 나오는 동안 배경 음악을 낮춘다 */
function duckBgm(seconds: number) {
  const c = ctx;
  if (!c || !bgmGain) return;
  const g = bgmGain.gain;
  g.cancelScheduledValues(c.currentTime);
  g.setValueAtTime(g.value, c.currentTime);
  g.linearRampToValueAtTime(BGM_VOLUME * 0.35, c.currentTime + 0.25);
  g.setValueAtTime(BGM_VOLUME * 0.35, c.currentTime + seconds);
  g.linearRampToValueAtTime(BGM_VOLUME, c.currentTime + seconds + 0.8);
}

export function preloadSounds() {
  (['pick', 'take', 'buy', 'pay', 'reserve', 'turn', 'error'] as Sfx[]).forEach((n) => void load(`${BASE}sfx/${n}.mp3`));
}

/** 효과음. 음성이 나오는 동안은 조금 낮춘다 */
export async function sfx(name: Sfx, volume = 1, delay = 0) {
  if (!soundOn()) return;
  const c = context();
  if (!c || !master) return;
  if (c.state === 'suspended') void c.resume();
  const buf = await load(`${BASE}sfx/${name}.mp3`);
  if (!buf) return;
  const src = c.createBufferSource();
  const g = c.createGain();
  g.gain.value = volume * (performance.now() < duckUntil ? 0.45 : 1);
  src.buffer = buf;
  src.connect(g).connect(master);
  src.start(c.currentTime + delay);
}

export function stopVoice() {
  try {
    voiceSource?.stop();
  } catch {
    /* 이미 끝남 */
  }
  voiceSource = null;
}

/** 안내 음성(하나씩). 새 대사가 오면 앞 대사를 끊는다. 튼 길이(초)를 돌려준다(못 틀면 0) */
export async function voice(name: Voice, delay = 0.15): Promise<number> {
  if (!soundOn()) return 0;
  const c = context();
  if (!c || !master) return 0;
  if (c.state === 'suspended') void c.resume();
  const buf = await load(`${BASE}voice/${name}.mp3`);
  if (!buf) return 0;
  stopVoice();
  const src = c.createBufferSource();
  const g = c.createGain();
  g.gain.value = 1;
  src.buffer = buf;
  src.connect(g).connect(master);
  src.start(c.currentTime + delay);
  voiceSource = src;
  duckUntil = performance.now() + (buf.duration + delay) * 1000;
  duckBgm(buf.duration + delay);
  src.onended = () => {
    if (voiceSource === src) voiceSource = null;
  };
  return buf.duration;
}
