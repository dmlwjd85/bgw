import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type AudioMod = typeof import('./mansion');

class FakeNode {
  connect(node: FakeNode) {
    return node;
  }
}

class FakeParam {
  setValueAtTime() {}
  exponentialRampToValueAtTime() {}
  setTargetAtTime() {}
}

class FakeGain extends FakeNode {
  gain = new FakeParam();
}

class FakeOscillator extends FakeNode {
  type = 'sine';
  frequency = new FakeParam();
  started = false;
  start() {
    this.started = true;
  }
  stop() {}
}

class FakeBufferSource extends FakeNode {
  buffer: AudioBuffer | null = null;
  started = false;
  start() {
    this.started = true;
  }
  stop() {}
}

class FakeFilter extends FakeNode {
  type = 'lowpass';
  frequency = new FakeParam();
  Q = { value: 0 };
}

const created: FakeAudioContext[] = [];
const sources: FakeBufferSource[] = [];
const oscillators: FakeOscillator[] = [];
const store = new Map<string, string>();
const listeners = new Map<string, Set<EventListenerOrEventListenerObject>>();

class FakeAudioContext {
  state: AudioContextState | 'interrupted' = 'suspended';
  currentTime = 0;
  sampleRate = 44100;
  destination = new FakeNode();
  resumeCalls = 0;

  constructor() {
    created.push(this);
  }

  resume() {
    this.resumeCalls += 1;
    this.state = 'running';
    return Promise.resolve();
  }

  createGain() {
    return new FakeGain();
  }

  createOscillator() {
    const osc = new FakeOscillator();
    oscillators.push(osc);
    return osc;
  }

  createBuffer(_channels: number, length: number) {
    const data = new Float32Array(length);
    return {
      getChannelData: () => data,
      length,
    } as unknown as AudioBuffer;
  }

  createBufferSource() {
    const source = new FakeBufferSource();
    sources.push(source);
    return source;
  }

  createBiquadFilter() {
    return new FakeFilter();
  }
}

function installDom() {
  created.length = 0;
  sources.length = 0;
  oscillators.length = 0;
  store.clear();
  listeners.clear();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  });
  vi.stubGlobal('document', {
    visibilityState: 'visible',
    addEventListener(type: string, fn: EventListenerOrEventListenerObject) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(fn);
    },
    removeEventListener(type: string, fn: EventListenerOrEventListenerObject) {
      listeners.get(type)?.delete(fn);
    },
  });
  const win = {
    AudioContext: FakeAudioContext,
    webkitAudioContext: FakeAudioContext,
    setTimeout,
    clearTimeout,
  };
  vi.stubGlobal('window', win);
  vi.stubGlobal('AudioContext', FakeAudioContext);
}

function dispatch(type: string) {
  for (const fn of listeners.get(type) ?? []) {
    if (typeof fn === 'function') fn(new Event(type));
  }
}

describe('교실 소리', () => {
  let mod: AudioMod;

  beforeEach(async () => {
    vi.resetModules();
    installDom();
    mod = await import('./mansion');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('기본은 소리가 켜져 있고 음소거 버튼이 보인다', () => {
    expect(mod.mansion.mutedNow).toBe(false);
    expect(mod.mansion.volumeNow).toBe(0.7);
    const html = mod.audioBarHtml();
    expect(html).toContain('data-audio="mute"');
    expect(html).toContain('음소거');
    expect(html).toContain('data-audio="volume"');
  });

  it('저장된 음소거를 읽고, 끄고 켜면 다시 저장한다', async () => {
    vi.resetModules();
    installDom();
    store.set('rr-audio', JSON.stringify({ volume: 0.4, muted: true }));
    const again = await import('./mansion');
    expect(again.mansion.mutedNow).toBe(true);
    expect(again.mansion.volumeNow).toBe(0.4);
    expect(again.audioBarHtml()).toContain('소리 켜기');
    again.mansion.setMuted(false);
    expect(JSON.parse(store.get('rr-audio') ?? '{}')).toEqual({ volume: 0.4, muted: false });
  });

  it('unlock은 멈춘 AudioContext를 재개하고 빈 버퍼를 재생한다', () => {
    mod.mansion.unlock();
    expect(created).toHaveLength(1);
    expect(created[0].state).toBe('running');
    expect(created[0].resumeCalls).toBe(1);
    expect(sources.some((source) => source.started)).toBe(true);
  });

  it('사파리 interrupted 상태도 재개한다', () => {
    mod.mansion.unlock();
    created[0].state = 'interrupted' as AudioContextState;
    created[0].resumeCalls = 0;
    mod.mansion.unlock();
    expect(created[0].state).toBe('running');
    expect(created[0].resumeCalls).toBe(1);
  });

  it('닫힌 컨텍스트는 새로 만든다', () => {
    mod.mansion.unlock();
    created[0].state = 'closed';
    mod.mansion.unlock();
    expect(created).toHaveLength(2);
    expect(created[1].state).toBe('running');
  });

  it('화면을 누르면 arm이 unlock을 호출한다', () => {
    mod.mansion.arm();
    expect(listeners.has('click')).toBe(true);
    expect(listeners.has('touchend')).toBe(true);
    expect(listeners.has('mousedown')).toBe(true);
    expect(listeners.has('keydown')).toBe(true);
    dispatch('click');
    expect(created[0]?.state).toBe('running');
    expect(sources.some((source) => source.started)).toBe(true);
  });

  it('음소거 버튼을 누르면 음소거 상태가 바뀌고 소리 잠금도 푼다', () => {
    const attrs: Record<string, string> = {};
    const button = {
      dataset: { audio: 'mute' },
      textContent: '음소거',
      setAttribute(name: string, value: string) {
        attrs[name] = value;
      },
    };
    const handled = mod.onAudioControl({ target: button } as unknown as Event);
    expect(handled).toBe(true);
    expect(mod.mansion.mutedNow).toBe(true);
    expect(button.textContent).toBe('소리 켜기');
    expect(attrs['aria-pressed']).toBe('true');
    expect(created[0].state).toBe('running');
  });

  it('총성은 unlock 뒤에 오실레이터를 시작한다', () => {
    mod.mansion.unlock();
    const before = oscillators.length;
    mod.mansion.gunshot();
    expect(oscillators.length).toBeGreaterThan(before);
    expect(oscillators.slice(before).some((osc) => osc.started)).toBe(true);
  });
});
