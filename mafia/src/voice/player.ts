import { VOICE_FILE, voiceFile } from './catalog';

/** 효과음 엔진(Web Audio)으로 트는 길. 첫 탭으로 깨어난 뒤에는 iOS에서도 막히지 않는다. */
export interface VoiceEngine {
  voiceReady(): boolean;
  /** at: 이 순간(내 시계, ms)에 맞춰 튼다. 조금 늦었으면 늦은 만큼 건너뛰어 다른 기기와 같은 곳을 읽는다. */
  playVoice(url: string, volume: number, at?: number): Promise<boolean>;
  stopVoice(): void;
  preloadVoice(urls: readonly string[]): void;
}

export function voiceUrl(file: string): string {
  return `${import.meta.env.BASE_URL}voice/${file}`;
}

const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';

/**
 * 안내 음성 대기열.
 * 같은 줄은 한 번만, 겹치면 순서대로 튼다.
 * 단계가 바뀌면 아직 안 튼 대기열만 버린다. 지금 나오는 대사는 파일 끝(메아리·끝음절)까지 끊지 않는다.
 * 길이는 파일 자체에 있고, 초 단위로 미리 끊지 않는다.
 */
export class VoicePlayer {
  private audio: HTMLAudioElement | null = null;
  /** 잠금 해제용. 재생 중인 대사 파일을 갈아끼우지 않는다. */
  private primer: HTMLAudioElement | null = null;
  private queue: string[] = [];
  /** 대기 줄 맨 앞 줄이 시작할 때. 방 안의 모든 기기가 같은 순간에 말하게 한다. */
  private startAt: number | undefined;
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

  private token = 0;

  constructor(
    private readonly onDuck: (on: boolean) => void,
    private readonly engine: VoiceEngine | null = null,
  ) {}

  setEnabled(on: boolean) {
    this.enabled = on;
    if (!on) this.clear();
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.audio?.pause();
      this.engine?.stopVoice();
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

  /** 첫 터치에서 재생 잠금을 푼다. 이미 나오는 대사의 주소는 바꾸지 않는다. */
  unlock() {
    this.blocked = false;
    // 오디오 엔진이 깨어 있으면 모든 대사를 미리 받아 둔다.
    if (this.engine?.voiceReady()) this.engine.preloadVoice(Object.values(VOICE_FILE).map(voiceUrl));
    if (!this.primer) this.primer = new Audio();
    this.primer.src = SILENT;
    void this.primer
      .play()
      .then(() => {
        this.primer?.pause();
        this.pump();
      })
      .catch(() => {});
    if (this.current) void this.element().play().catch(() => {});
    else {
      // 아이폰은 오디오 요소마다 따로 잠금을 푼다: 대사용 요소도 이 탭 안에서 한 번 소리 없이 틀어 둔다.
      const el = this.element();
      el.src = SILENT;
      void el
        .play()
        .then(() => {
          if (el.src === SILENT) el.pause();
        })
        .catch(() => {});
    }
  }

  /** 단계·날짜가 바뀌면 대기 줄만 비운다. 재생 중인 요소는 멈추거나 페이드하지 않는다. */
  sync(phase: string, day: number, lines: string[], at?: number) {
    if (this.phase && this.phase !== 'lobby' && phase === 'lobby') this.round += 1;
    const epoch = `${this.round}:${phase}:${day}`;
    if (epoch !== this.epoch) {
      this.epoch = epoch;
      this.queue = [];
      this.batch += 1;
    }
    this.phase = phase;
    if (lines.length && !this.current && !this.queue.length) this.startAt = at;
    this.enqueue(lines);
  }

  say(id: string, at?: number) {
    if (!id) return;
    if (at != null && !this.current && !this.queue.length) this.startAt = at;
    this.enqueue([id]);
  }

  stop() {
    this.clear();
    this.engine?.stopVoice();
    this.audio?.pause();
    if (this.audio) this.audio.src = '';
  }

  private clear() {
    this.queue = [];
    this.current = '';
    this.token += 1;
    this.engine?.stopVoice();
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
    this.current = id;
    const url = voiceUrl(file);
    if (this.engine?.voiceReady()) {
      // Web Audio로 튼다: 첫 탭에서 깨운 엔진을 같이 써서 폰(특히 아이폰)에서 막히지 않는다.
      const token = ++this.token;
      this.onDuck(true);
      const at = this.startAt;
      this.startAt = undefined;
      void this.engine.playVoice(url, Math.min(1, this.volume * 1.1), at).then((ok) => {
        if (token !== this.token) return;
        if (ok) this.finish();
        else this.playElement(id, url);
      });
      return;
    }
    this.playElement(id, url);
  }

  /** 예비 길: HTML 오디오 요소로 튼다. */
  private playElement(id: string, url: string) {
    const audio = this.element();
    this.current = id;
    audio.src = url;
    audio.volume = Math.min(1, this.volume * 1.1);
    // 파일 끝 신호로만 다음 줄로 넘긴다. 길이 초로 끊으면 메아리와 끝의 '요'가 잘린다.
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
