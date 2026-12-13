// One short noise buffer, reused for a filtered splash and overlapping swishes.
let ctx,
  output,
  noise,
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
    noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.46), ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = 2 * Math.random() - 1;
  }
  if (ctx.state !== 'running') return ctx.resume();
}
export function dropSound(power, drag = false) {
  if (!ctx || ctx.currentTime - last < (drag ? 0.085 : 0.048)) return;
  const t = ctx.currentTime;
  last = t;
  const water = ctx.createBufferSource();
  water.buffer = noise;

  // 물결 한 겹만 재생한다. 연속으로 쓸어도 앞 물결의 잔향 위로 부드럽게 이어진다.
  const ripple = ctx.createBiquadFilter();
  ripple.type = 'bandpass';
  ripple.frequency.setValueAtTime((drag ? 620 : 850) + 180 * Math.random(), t);
  ripple.frequency.exponentialRampToValueAtTime(340, t + 0.28);
  ripple.Q.value = 1.3;

  const level = ctx.createGain();
  const peak = power * (drag ? 0.34 : 0.43);
  level.gain.setValueAtTime(0, t);
  level.gain.linearRampToValueAtTime(peak, t + (drag ? 0.065 : 0.036));
  level.gain.exponentialRampToValueAtTime(peak * 0.32, t + 0.14);
  level.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
  level.gain.linearRampToValueAtTime(0, t + 0.36);
  water.connect(ripple).connect(level).connect(output);
  water.start(t, Math.random() * 0.06);
  water.stop(t + 0.37);
}
