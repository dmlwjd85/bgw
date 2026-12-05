import { voiceFile } from './catalog';

const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';

/**
 * TV 안내 음성 대기열.
 * 같은 단계의 같은 줄은 한 번만, 겹치면 순서대로, 단계가 바뀌면 아직 안 튼 줄은 버린다.
 */
export class VoicePlayer {
  private audio: HTMLAudioElement | null = null;
  private queue: string[] = [];
  private played = new Set<string>();
  private epoch = '';
  private phase = '';
  private round = 0;
  private current = '';
  private enabled = true;
  private muted = false;
  private volume = 1;
  private blocked = false;
  private batch = 0;

  constructor(private readonly onDuck: (on: boolean) => void) {}

  setEnabled(on: boolean) {
    this.enabled = on;
    if (!on) this.clear();
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.audio?.pause();
      this.onDuck(false);
      return;
    }
    if (this.current) {
      this.onDuck(true);
      void this.audio?.play().catch(() => {});
    } else this.pump();
  }

  setVolume(volume: number) {
    this.volume = Math.min(1, Math.max(0, volume));
    if (this.audio) this.audio.volume = Math.min(1, this.volume * 1.1);
  }

  /** 시작 버튼처럼 사용자가 누른 순간에 재생 잠금을 푼다. mp3는 요청하지 않는다. */
  unlock() {
    this.blocked = false;
    const audio = this.element();
    if (this.current) {
      void audio.play().catch(() => {});
      return;
    }
    audio.src = SILENT;
    void audio
      .play()
      .then(() => {
        if (this.current) return;
        audio.pause();
        this.pump();
      })
      .catch(() => {});
  }

  /** 단계·날짜가 바뀌면 대기 줄을 비우고, 넘어온 줄만 이어 튼다. */
  sync(phase: string, day: number, lines: string[]) {
    if (this.phase && this.phase !== 'lobby' && phase === 'lobby') this.round += 1;
    const epoch = `${this.round}:${phase}:${day}`;
    if (epoch !== this.epoch) {
      this.epoch = epoch;
      this.queue = [];
      this.batch += 1;
    }
    this.phase = phase;
    this.enqueue(lines);
  }

  say(id: string) {
    if (!id) return;
    this.enqueue([id]);
  }

  stop() {
    this.clear();
    this.audio?.pause();
    if (this.audio) this.audio.src = '';
  }

  private clear() {
    this.queue = [];
    this.current = '';
    this.audio?.pause();
    this.onDuck(false);
  }

  private enqueue(lines: string[]) {
    if (!this.enabled) return;
    const seen = new Map<string, number>();
    for (const id of lines) {
      const n = (seen.get(id) ?? 0) + 1;
      seen.set(id, n);
      const key = `${this.epoch}:${this.batch}:${id}#${n}`;
      if (this.played.has(key)) continue;
      if (!voiceFile(id)) continue;
      this.played.add(key);
      this.queue.push(id);
    }
    this.pump();
  }

  private pump() {
    if (this.current || this.blocked || !this.enabled || this.muted || !this.queue.length) return;
    const id = this.queue.shift();
    if (!id) return;
    const file = voiceFile(id);
    if (!file) {
      this.pump();
      return;
    }
    const audio = this.element();
    this.current = id;
    audio.src = `${import.meta.env.BASE_URL}voice/${file}`;
    audio.volume = Math.min(1, this.volume * 1.1);
    audio.onended = () => this.finish();
    this.onDuck(true);
    void audio.play().catch((err: unknown) => {
      const name = err && typeof err === 'object' && 'name' in err ? String(err.name) : '';
      if (name === 'NotAllowedError') {
        this.queue.unshift(id);
        this.current = '';
        this.blocked = true;
        this.onDuck(false);
        return;
      }
      this.finish();
    });
  }

  private finish() {
    this.current = '';
    if (!this.queue.length || !this.enabled || this.muted) this.onDuck(false);
    this.pump();
  }

  private element(): HTMLAudioElement {
    if (!this.audio) this.audio = new Audio();
    return this.audio;
  }
}
