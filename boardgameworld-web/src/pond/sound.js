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
