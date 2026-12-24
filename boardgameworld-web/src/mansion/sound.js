/** 저택의 소리. 장면 시간에 맞춰 울려서 소리도 단서가 된다. */
const LOOPS = { fire: 14.36, rain: 14.36, wind: 2.58, waltz: 8.3 }; // 되풀이되는 길이(초)
const PAD = 0.2; // 파일 앞뒤에 둔 여분

export function createSound(base) {
  let ctx = null,
    master = null,
    on = true,
    room = null,
    before = 0;
  const buffers = {},
    beds = {}; // 계속 흐르는 소리

  async function load(name) {
    if (!ctx || name in buffers) return;
    buffers[name] = null;
    try {
      buffers[name] = await ctx.decodeAudioData(await (await fetch(`${base}${name}.mp3`)).arrayBuffer());
    } catch {
      delete buffers[name]; // 소리가 없어도 게임은 이어진다
    }
  }
  function out(pan) {
    const gain = ctx.createGain();
    if (ctx.createStereoPanner && pan) {
      const side = ctx.createStereoPanner();
      side.pan.value = pan;
      gain.connect(side).connect(master);
    } else gain.connect(master);
    return gain;
  }
  function wants() {
    if (!room) return;
    for (const { clip } of [...room.loops, ...room.cues]) void load(clip);
  }
  function play(name, volume = 0.6, pan = 0, rate = 1) {
    if (!on || !ctx || !buffers[name]) return;
    const source = ctx.createBufferSource();
    source.buffer = buffers[name];
    source.playbackRate.value = rate;
    const gain = out(pan);
    gain.gain.value = volume;
    source.connect(gain);
    source.start();
  }
  /** 이상한 일이 진행된 만큼 소리도 서서히 사라지거나(not) 살아난다(only). */
  const share = (s, list) => {
    const k = (id) => list.find((o) => o.id === id)?.k ?? 0;
    return s.not ? 1 - k(s.not) : s.only ? k(s.only) : 1;
  };

  return {
    play,
    /** 첫 손길에 소리를 연다(브라우저 규칙). */
    unlock() {
      if (!ctx) {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) return;
        ctx = new Context();
        master = ctx.createGain();
        master.gain.value = on ? 1 : 0;
        master.connect(ctx.destination);
        for (const name of ['start', 'slam', 'solved', 'door']) void load(name);
        wants();
      }
      if (ctx.state !== 'running' && !document.hidden) void ctx.resume();
    },
    enter(next) {
      room = next;
      wants();
    },
    toggle(value) {
      on = value;
      if (ctx) master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.05);
    },
    hide(hidden) {
      if (ctx) void (hidden ? ctx.suspend() : ctx.resume());
    },
    /** 매 장면: time은 장면 시간, list는 지금 일어나는 이상한 점 { id, k }, level은 배경 소리 크기(0이면 조용히) */
    follow(time, list, level) {
      const from = before;
      before = time;
      if (!ctx || !room) return;
      const now = ctx.currentTime;
      for (const s of room.loops) {
        const key = `${room.id}/${s.clip}`;
        if (!beds[key] && buffers[s.clip]) {
          const source = ctx.createBufferSource();
          source.buffer = buffers[s.clip];
          source.loop = true;
          source.loopStart = PAD;
          source.loopEnd = PAD + LOOPS[s.clip];
          const gain = out(s.pan);
          gain.gain.value = 0;
          source.connect(gain);
          source.start(0, PAD);
          beds[key] = gain;
        }
      }
      for (const [key, gain] of Object.entries(beds)) {
        const s = room.loops.find((l) => key === `${room.id}/${l.clip}`);
        gain.gain.setTargetAtTime(s ? s.volume * level * share(s, list) : 0, now, 0.18);
      }
      // 장면이 이어서 흐를 때만 울린다. 멈췄거나 건너뛰었으면 조용하다.
      const step = time - from;
      const flows = (step > 0 && step < 0.3) || step < -9.6;
      if (!flows || level < 0.3) return;
      for (const s of room.cues)
        if (share(s, list) > 0.03)
          for (const at of s.at)
            if (step > 0 ? at > from && at <= time : at > from || at <= time)
              play(s.clip, s.volume * level * share(s, list), s.pan, s.clip === 'thunder' ? 0.82 + Math.random() * 0.3 : s.clip === 'creak' ? 0.94 + Math.random() * 0.12 : 1);
    },
  };
}
