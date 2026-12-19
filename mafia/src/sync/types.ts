import type { ConfigPatch } from '../game/engine';
import type { Dossier, GameState, MafiaBoard, PlayerAction, PrivateState, PublicState } from '../game/types';
import type { SayPick } from '../game/chat';
import type { SlipPick } from '../game/engine';

export interface HostHandle {
  readonly mode: 'local' | 'firebase';
  getState(): GameState | null;
  createRoom(): Promise<void>;
  setConfig(patch: ConfigPatch): void;
  applyRecommendation(): void;
  start(): void;
  skip(): void;
  rename(seat: number, name: string): void;
  setIcon(seat: number, icon: number): void;
  release(seat: number): void;
  /** 시험용 AI 참가자를 빈 자리에 하나 앉힌다(대기실). */
  addBot(): void;
  /** 대기실의 AI를 모두 뺀다. */
  clearBots(): void;
  rematch(hostToken?: string): void;
  /** 방을 지우고 교실 화면을 처음으로 되돌린다. */
  endGame(): Promise<void>;
  onState(cb: (state: GameState | null) => void): () => void;
  onNotice(cb: (message: string) => void): () => void;
  destroy(): void;
}

export interface SecretView {
  self: PrivateState;
  dossier: Dossier | null;
  mafiaBoard: MafiaBoard | null;
}

export interface PlayerHandle {
  readonly mode: 'local' | 'firebase';
  watch(code: string): Promise<string | null>;
  join(seat: number, name: string): Promise<string | null>;
  chooseIcon(icon: number): void;
  chooseName(name: string): void;
  setReady(ready: boolean): void;
  /** 낮·투표에서 다른 자리를 찍어 의심 표시를 켜거나 끈다. */
  setSuspect(target: number): void;
  /** 낮 토론에서 고른 대사를 말한다. */
  say(pick: SayPick): void;
  solveSlip(id: number, choice: number): void;
  hintSlip(id: number): void;
  revealSlip(id: number, choice?:number): void;
  forgeSlip(choice: number): void;
  /** 사건 파일에서 고른 동작 하나를 방장에게 보낸다. */
  fileSlip(code: number): void;
  /** 나가기 요청을 보낸다. 보내기가 끝나면(또는 실패하면) 끝난다. */
  leave(): Promise<void>;
  submit(action: PlayerAction): void;
  onPublic(cb: (state: PublicState | null) => void): () => void;
  onSecret(cb: (view: SecretView) => void): () => void;
  onNotice(cb: (message: string) => void): () => void;
  /** 서버와 이어져 있는지(인터넷 끊김·복구). 지원하지 않는 방식이면 없다. */
  onConnection?(cb: (online: boolean) => void): () => void;
  destroy(): void;
}

export type LocalMessage =
  | { kind: 'snapshot'; code: string }
  | { kind: 'join'; code: string; seat: number; token: string; key: string; name: string }
  | { kind: 'action'; code: string; token: string; action: PlayerAction }
  | { kind: 'icon'; code: string; token: string; icon: number }
  | { kind: 'name'; code: string; token: string; name: string }
  | { kind: 'ready'; code: string; token: string; ready: boolean }
  | { kind: 'suspect'; code: string; token: string; target: number }
  | { kind: 'say'; code: string; token: string; pick: SayPick }
  | { kind: 'slip'; code: string; token: string; pick: SlipPick }
  | { kind: 'leave'; code: string; token: string }
  | { kind: 'public'; code: string; state: PublicState }
  | { kind: 'private'; code: string; token: string; payload: string }
  | { kind: 'notice'; code: string; token: string; message: string }
  | { kind: 'closed'; code: string };

export const LOCAL_CHANNEL = 'mafia-local-v1';
