import type { GameState, PlayerAction, PrivateState, PublicState } from '../game/types';

export interface HostHandle {
  readonly mode: 'local' | 'firebase';
  getState(): GameState | null;
  createRoom(): Promise<void>;
  start(): void;
  pause(): void;
  resume(): void;
  extend(): void;
  forcePass(): void;
  rename(seat: number, name: string): void;
  setIcon(seat: number, icon: number): void;
  release(seat: number): void;
  rematch(): void;
  onState(cb: (state: GameState) => void): () => void;
  onNotice(cb: (message: string) => void): () => void;
  destroy(): void;
}

export interface PlayerHandle {
  readonly mode: 'local' | 'firebase';
  watch(code: string): Promise<string | null>;
  join(seat: number, name: string): Promise<string | null>;
  chooseIcon(icon: number): void;
  chooseName(name: string): void;
  submit(action: PlayerAction): void;
  setMemo(memo: string): void;
  onPublic(cb: (state: PublicState) => void): () => void;
  onPrivate(cb: (state: PrivateState) => void): () => void;
  onNotice(cb: (message: string) => void): () => void;
  destroy(): void;
}

export type LocalMessage =
  | { kind: 'snapshot'; code: string }
  | { kind: 'join'; code: string; seat: number; token: string; key: string; name: string }
  | { kind: 'action'; code: string; token: string; action: PlayerAction }
  | { kind: 'memo'; code: string; token: string; memo: string }
  | { kind: 'icon'; code: string; token: string; icon: number }
  | { kind: 'name'; code: string; token: string; name: string }
  | { kind: 'public'; code: string; state: PublicState }
  | { kind: 'private'; code: string; token: string; payload: string }
  | { kind: 'notice'; code: string; token: string; message: string };

export const LOCAL_CHANNEL = 'rr-local-v1';
