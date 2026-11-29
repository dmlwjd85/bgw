export type Phase = 'lobby' | 'playing' | 'paused' | 'firing' | 'ended';

export type PublicChamber = 'unknown' | 'bullet' | 'empty';

export type PublicEventKind =
  | 'public_investigate'
  | 'rotate'
  | 'private_action'
  | 'timeout_pass'
  | 'force_pass';

export interface PublicEvent {
  id: number;
  turnIndex: number;
  seat: number;
  seatName: string;
  kind: PublicEventKind;
  text: string;
  chambers?: [number, number];
  revealed?: ['bullet' | 'empty', 'bullet' | 'empty'];
  steps?: 1 | 2;
  muzzle?: number;
}

export interface SeatPublic {
  name: string;
  joined: boolean;
  broke: boolean;
  /** 1~18. 비어 있으면 자리 번호(1~6) 기본 아이콘. */
  icon?: number;
}

export interface FiringPublic {
  order: number[];
  step: number;
  eliminated: number[];
  survivors: number[];
  awarded: boolean;
}

export interface RoomConfig {
  seats: 6;
  bullets: 2;
  startingCredits: 16;
  turnSeconds: 45;
  talkRule: 'neighbors';
  /** 2차에서 수업 문제 세트를 켤 자리. 1차는 항상 꺼 둔다. */
  questionSetEnabled: false;
}

export interface PublicState {
  phase: Phase;
  roomCode: string;
  seats: SeatPublic[];
  muzzle: number;
  firstPlayer: number;
  round: number;
  currentTurn: number;
  turnIndex: number;
  turnEndsAt: number | null;
  turnDurationMs: number;
  pausedRemainingMs: number | null;
  publicChambers: PublicChamber[];
  lastEvent: PublicEvent | null;
  eventLog: PublicEvent[];
  firing: FiringPublic | null;
  pendingSwapSeat: number | null;
  started: boolean;
  stars: number[];
  config: RoomConfig;
}

export interface SeenRecord {
  turnIndex: number;
  kind: 'public_investigate' | 'private_investigate' | 'tamper_swap';
  chambers: [number, number];
  revealed: ['bullet' | 'empty', 'bullet' | 'empty'];
  changed?: boolean;
}

export interface PrivateResult {
  turnIndex: number;
  kind:
    | 'public_investigate'
    | 'private_investigate'
    | 'tamper_contribute'
    | 'tamper_swap'
    | 'zero_credit_pass'
    | 'pass'
    | 'rotate'
    | 'timeout_pass'
    | 'force_pass';
  message: string;
  chambers?: [number, number];
  revealed?: ['bullet' | 'empty', 'bullet' | 'empty'];
  changed?: boolean;
  amount?: number;
}

export interface PrivateState {
  seat: number;
  credits: number;
  seen: SeenRecord[];
  lastResult: PrivateResult | null;
  canAct: boolean;
  pendingSwap: boolean;
  broke: boolean;
  memo: string;
}

export interface TamperContribution {
  turnIndex: number;
  seat: number;
  amount: number;
  completed: boolean;
  excess: number;
}

export interface SecretLogEntry {
  turnIndex: number;
  seat: number;
  type: string;
  amount?: number;
  chambers?: [number, number];
  revealed?: ['bullet' | 'empty', 'bullet' | 'empty'];
  changed?: boolean;
  creditsAfter: number;
  tamperPoolAfter: number;
  note: string;
}

export interface SecretState {
  chambers: boolean[];
  credits: number[];
  tamperPool: number;
  contributions: TamperContribution[];
  log: SecretLogEntry[];
}

export interface GameState {
  turnsThisRound: number;
  /** 자리 재접속 토큰. 공개 상태에 넣지 않는다. */
  seatTokens: (string | null)[];
  eventSeq: number;
  public: PublicState;
  secret: SecretState;
  privates: PrivateState[];
}

export type PlayerAction =
  | {
      type: 'public_investigate' | 'private_investigate' | 'tamper_swap';
      seat: number;
      turnIndex: number;
      chambers: [number, number];
    }
  | {
      type: 'rotate_1' | 'rotate_2' | 'pass';
      seat: number;
      turnIndex: number;
    }
  | {
      type: 'tamper';
      seat: number;
      turnIndex: number;
      amount: number;
    };

export interface ActionResult {
  state: GameState;
  error?: string;
}
