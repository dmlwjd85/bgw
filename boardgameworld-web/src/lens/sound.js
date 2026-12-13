// 배경음악 재생: 이음매 없이 반복(loop)하도록 Web Audio의 AudioBufferSourceNode를 쓴다.
// 곡 파일은 끝과 처음이 3초 크로스페이드로 이미 이어져 있다(앞뒤 무음·페이드 없음).
// 효과음(main.jsx의 tone)보다 작게 깔리도록 음량을 낮게 둔다.
export const MUSIC_LEVEL = 0.14;
// 멘트 목소리가 나오는 동안 배경음악을 이 비율로 낮춘다(목소리가 또렷이 들리게).
export const DUCK_LEVEL = 0.4;
export const VOICE_LEVEL = 0.85;
let ctx = null;
const decoded = new Map();
let token = 0,
  current = null,
  ducked = false,
  voiceToken = 0,
  voiceNow = null;
function context() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
}
function decode(url) {
  if (!decoded.has(url)) {
    decoded.set(
      url,
      fetch(url)
        .then((res) => {
          if (!res.ok) throw new Error('bgm ' + res.status);
          return res.arrayBuffer();
        })
        .then((data) => context().decodeAudioData(data))
        .catch((err) => {
          decoded.delete(url);
          throw err;
        })
    );
  }
  return decoded.get(url);
}
function release(fade) {
  const old = current;
  current = null;
  if (!old) return;
  const t = ctx.currentTime;
  old.level.gain.cancelScheduledValues(t);
  old.level.gain.setValueAtTime(old.level.gain.value, t);
  old.level.gain.linearRampToValueAtTime(0, t + fade);
  old.source.stop(t + fade + 0.05);
  old.source.onended = () => old.level.disconnect();
}
/** 사용자가 화면을 처음 만진 뒤에 불러야 한다(브라우저 자동 재생 규칙). 곡이 바뀌면 앞 곡은 서서히 줄어든다. */
export async function playMusic(url) {
  const c = context();
  if (!c) return false;
  const mine = ++token;
  if (c.state === 'suspended') await c.resume();
  const buffer = await decode(url);
  if (mine !== token) return false;
  release(0.6);
  const source = c.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.loopStart = 0;
  source.loopEnd = buffer.duration;
  const level = c.createGain();
  const t = c.currentTime;
  level.gain.setValueAtTime(0, t);
  level.gain.linearRampToValueAtTime(MUSIC_LEVEL * (ducked ? DUCK_LEVEL : 1), t + 1.4);
  source.connect(level).connect(c.destination);
  source.start(t);
  current = { source, level };
  return true;
}
export function stopMusic() {
  token++;
  if (ctx) release(0.5);
}
/** 화면이 가려지면 잠시 멈추고, 다시 보이면 이어서 재생한다. */
export function holdMusic(hold) {
  if (!ctx || !current) return;
  if (hold) void ctx.suspend();
  else void ctx.resume();
}

// 배경음악 음량을 목소리 동안만 살짝 낮췄다가 되돌린다.
function duck(on, fade) {
  ducked = on;
  if (!ctx || !current) return;
  const g = current.level.gain,
    t = ctx.currentTime;
  g.cancelScheduledValues(t);
  g.setValueAtTime(g.value, t);
  g.linearRampToValueAtTime(MUSIC_LEVEL * (on ? DUCK_LEVEL : 1), t + fade);
}
function endVoice(item, fade) {
  if (voiceNow !== item) return;
  voiceNow = null;
  try {
    item.source.onended = null;
    item.source.stop();
  } catch {}
  item.level.disconnect();
  duck(false, fade);
}
/** 지금 나오던 목소리를 바로 멈추고 배경음악 음량을 되돌린다. */
export function stopVoice() {
  voiceToken++;
  if (voiceNow) endVoice(voiceNow, 0.4);
}
/**
 * 멘트 목소리 한 줄을 재생한다. 새 멘트가 오면 앞 목소리는 바로 멈춘다.
 * 사용자가 화면을 처음 만진 뒤에 불러야 한다. 파일을 못 불러와도 게임은 그대로 이어진다.
 */
export async function playVoice(url) {
  const c = context();
  if (!c || !url) return false;
  stopVoice();
  const mine = voiceToken;
  try {
    if (c.state === 'suspended') await c.resume();
    const buffer = await decode(url);
    if (mine !== voiceToken) return false;
    const source = c.createBufferSource();
    source.buffer = buffer;
    const level = c.createGain();
    level.gain.value = VOICE_LEVEL;
    source.connect(level).connect(c.destination);
    const item = { source, level };
    voiceNow = item;
    source.onended = () => endVoice(item, 0.6);
    duck(true, 0.15);
    source.start();
    return true;
  } catch {
    return false;
  }
}
