// 배경음악 재생: 이음매 없이 반복(loop)하도록 Web Audio의 AudioBufferSourceNode를 쓴다.
// 곡 파일은 끝과 처음이 3초 크로스페이드로 이미 이어져 있다(앞뒤 무음·페이드 없음).
// 효과음(main.jsx의 tone)보다 작게 깔리도록 음량을 낮게 둔다.
export const MUSIC_LEVEL = 0.14;
let ctx = null;
const decoded = new Map();
let token = 0,
  current = null;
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
  level.gain.linearRampToValueAtTime(MUSIC_LEVEL, t + 1.4);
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
