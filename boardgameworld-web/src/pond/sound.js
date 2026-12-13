let ctx,
  output,
  last = -1;
export function waterSound(on, gesture = false) {
  if (!on) return ctx?.suspend();
  if (!ctx && !gesture) return;
  if (!ctx) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    ctx = new Audio({ latencyHint: 'interactive' });
    output = ctx.createGain();
    output.gain.value = 0.42;
    output.connect(ctx.destination);
  }
  if (ctx.state !== 'running') return ctx.resume();
}

// 처음 버전의 물방울 음만 남긴다. 터치마다 짧은 잡음을 섞으면 타격음이 난다.
export function dropSound(power, drag = false) {
  if (!ctx || ctx.currentTime - last < (drag ? 0.085 : 0.048)) return;
  const t = ctx.currentTime;
  last = t;
  const count = drag ? 1 : 5;
  for (let i = 0; i < count; i++) {
    const bubble = ctx.createOscillator();
    const start = t + i * (0.022 + 0.017 * Math.random());
    const pitch = i === 0 && !drag ? 285 + 105 * Math.random() : 480 + 780 * Math.random();
    bubble.frequency.setValueAtTime(pitch, start);
    bubble.frequency.exponentialRampToValueAtTime(pitch * (1.37 + 0.6 * Math.random()), start + 0.076);

    const level = ctx.createGain();
    const peak = (power * (drag ? 0.044 : 0.26)) / (1 + i);
    level.gain.setValueAtTime(0, start);
    level.gain.linearRampToValueAtTime(0.0001, start + 0.0002);
    level.gain.exponentialRampToValueAtTime(peak, start + 0.004);
    level.gain.exponentialRampToValueAtTime(0.0001, start + 0.155);
    level.gain.linearRampToValueAtTime(0, start + 0.16);
    bubble.connect(level).connect(output);
    bubble.start(start);
    bubble.stop(start + 0.16);
  }
}

// 배경음악: 터치 물소리와 같은 AudioContext를 쓰고, 이음매 없이 반복되도록 loop 재생한다.
// 곡 파일은 끝과 처음이 이미 서로 스며들게 이어져 있다(앞뒤 무음·페이드 없음).
const MUSIC_LEVEL = 0.4; // 터치 물소리보다 작게(배경)
const decoded = new Map();
let bgmToken = 0,
  bgm = null;
function decodeSong(url) {
  if (!decoded.has(url)) {
    decoded.set(
      url,
      fetch(url)
        .then((res) => {
          if (!res.ok) throw new Error('bgm ' + res.status);
          return res.arrayBuffer();
        })
        .then((data) => ctx.decodeAudioData(data))
        .catch((err) => {
          decoded.delete(url);
          throw err;
        })
    );
  }
  return decoded.get(url);
}
function releaseSong(fade) {
  const old = bgm;
  bgm = null;
  if (!old) return;
  const t = ctx.currentTime;
  old.level.gain.cancelScheduledValues(t);
  old.level.gain.setValueAtTime(old.level.gain.value, t);
  old.level.gain.linearRampToValueAtTime(0, t + fade);
  old.source.stop(t + fade + 0.05);
  old.source.onended = () => old.level.disconnect();
}
export async function playMusic(url) {
  if (!ctx) return false;
  const token = ++bgmToken;
  const buffer = await decodeSong(url);
  if (token !== bgmToken) return false;
  releaseSong(0.6);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.loopStart = 0;
  source.loopEnd = buffer.duration;
  const level = ctx.createGain();
  const t = ctx.currentTime;
  level.gain.setValueAtTime(0, t);
  level.gain.linearRampToValueAtTime(MUSIC_LEVEL, t + 1.4);
  source.connect(level).connect(ctx.destination);
  source.start(t);
  bgm = { source, level };
  return true;
}
export function stopMusic() {
  bgmToken++;
  if (ctx) releaseSong(0.5);
}
