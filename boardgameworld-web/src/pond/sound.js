let ctx,
  output,
  stream,
  last = -1;
export function waterSound(on) {
  if (!on) {
    ctx?.suspend();
    return;
  }
  if (!ctx) {
    ctx = new AudioContext();
    output = ctx.createGain();
    output.gain.value = 0.27;
    output.connect(ctx.destination);
    const b = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate);
    const v = b.getChannelData(0);
    for (let i = 0; i < v.length; i++)
      v[i] = (Math.random() * 2 - 1) * (0.38 + 0.05 * Math.sin((2 * Math.PI * i) / v.length));
    stream = ctx.createBufferSource();
    stream.buffer = b;
    stream.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 480;
    stream.connect(lp).connect(output);
    stream.start();
  }
  return ctx.resume();
}
export function dropSound(gain) {
  if (!ctx || ctx.state !== 'running' || ctx.currentTime - last < 0.09) return;
  last = ctx.currentTime;
  const start = last;
  for (let i = 0; i < 3; i++) {
    const source = ctx.createOscillator(),
      amplitude = ctx.createGain();
    const hz = 310 + Math.random() * 380,
      t = start + 0.049 * i;
    source.frequency.setValueAtTime(hz, t);
    source.frequency.exponentialRampToValueAtTime(hz * 1.76, t + 0.068);
    amplitude.gain.setValueAtTime(0.001, t);
    amplitude.gain.exponentialRampToValueAtTime((0.19 * gain) / (i + 1), t + 0.008);
    amplitude.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    source.connect(amplitude).connect(output);
    source.start(t);
    source.stop(t + 0.2);
  }
}
