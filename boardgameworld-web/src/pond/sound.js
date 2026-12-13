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
function envelope(source, t, peak, attack, length) {
  const level = ctx.createGain();
  level.gain.setValueAtTime(0.0001, t);
  level.gain.exponentialRampToValueAtTime(peak, t + attack);
  level.gain.exponentialRampToValueAtTime(0.0001, t + length);
  source.connect(level).connect(output);
}
export function dropSound(power, drag = false) {
  if (!ctx || ctx.currentTime - last < (drag ? 0.085 : 0.048)) return;
  last = ctx.currentTime;
  const t = last;
  const hiss = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter();
  hiss.buffer = noise;
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime((drag ? 880 : 1550) + 320 * Math.random(), t);
  filter.frequency.exponentialRampToValueAtTime(370, t + 0.26);
  filter.Q.value = 0.74;
  hiss.connect(filter);
  envelope(filter, t, power * (drag ? 0.34 : 0.43), drag ? 0.038 : 0.011, 0.36);
  hiss.start(t, Math.random() * 0.06);
  hiss.stop(t + 0.37);
  const count = drag ? 1 : 5;
  for (let i = 0; i < count; i++) {
    const bubble = ctx.createOscillator();
    const start = t + i * (0.022 + 0.017 * Math.random());
    const pitch = i === 0 && !drag ? 285 + 105 * Math.random() : 480 + 780 * Math.random();
    bubble.frequency.setValueAtTime(pitch, start);
    bubble.frequency.exponentialRampToValueAtTime(pitch * (1.37 + 0.6 * Math.random()), start + 0.076);
    envelope(bubble, start, (power * (drag ? 0.044 : 0.26)) / (1 + i), 0.004, 0.155);
    bubble.start(start);
    bubble.stop(start + 0.16);
  }
}
