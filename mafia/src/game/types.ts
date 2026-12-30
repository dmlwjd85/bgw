import type { RoleId } from './roles';
import type { Slip } from './clues';

export type { RoleId };

export type Phase = 'lobby' | 'night' | 'morning' | 'day' | 'vote' | 'reveal' | 'roulette' | 'ended';

/** 밤은 한 단계뿐이다. 옛 intro/mafia/doctor/police 값은 복원 때 all로 돌린다. */
export type NightStep = 'all';

export type DirectiveKind =
  | 'votes_on_citizen'
  | 'mafia_vote_named'
  | 'zero_votes_on_citizen'
  | 'night_target_list'
  | 'night_unanimous'
  | 'night_spare'
  | 'vote_last_10'
  | 'vote_first_15'
  | 'vote_unanimous'
  | 'vote_split'
  | 'abstain_exactly_one'
  | 'no_votes_on_mafia'
  | 'marks_on_citizen'
  | 'mark_fellow'
  | 'few_marks_on_mafia';

export type DirectiveStatus = 'pending' | 'success' | 'fail';

export type Winner = 'town' | 'mafia';

export interface SeatPublic {
  name: string;
  joined: boolean;
  alive: boolean;
  /** 1~18 */
  icon: number;
  /** 대기실에서 학생이 시작해도 된다고 표시했는지. 게임이 시작되면 보지 않는다. */
  ready: boolean;
  /** 죽은 뒤 공개된 정체. 살아 있으면 없다. */
  deadRole?: RoleId | null;
}

export interface RoomConfig {
  caseFile?: boolean;
  soloLevel?: import('./solo-level').SoloLevel;
  daySeconds: number;
  nightStepSeconds: number;
  voteSeconds: number;
  mafia: number;
  police: number;
  doctor: number;
  /** 선생님이 직업 수를 직접 고치면 자동 추천을 멈춘다. */
  rolesCustom: boolean;
  /** AI 대사 빠르기(0.5·0.8·1·1.2·1.5배). 게임 중에도 바꿀 수 있다. 없으면 1배. */
  talkSpeed?: number;
  /** 마피아 AI 난이도. 쉬움은 말실수가 잦고, 어려움은 거의 흘리지 않는다. 없으면 보통. */
  difficulty?: 'easy' | 'normal' | 'hard';
  /** 변호사 수(0 또는 1). */
  lawyer?: number;
  /** 연인 두 명을 넣을지. */
  lovers?: boolean;
  /** 탐정 수(0 또는 1). */
  detective?: number;
  /** 복수의 화신 수(0 또는 1). */
  avenger?: number;
  /** 최후의 변론과 살릴까 내보낼까 투표. 예전 방에는 없다(꺼짐). */
  trial?: boolean;
  /** 두목의 지령과 러시안 룰렛 / 정전·폭풍·만찬 / 마피아 뒷조사. 예전 방에는 없다(켜짐). */
  orders?: boolean;
  events?: boolean;
  dig?: boolean;
  /** 사건 현장: 같은 장면을 본 사람끼리 말을 맞춘다. 없으면 꺼짐. */
  sight?: boolean;
  /** 추리 쪽지 모드. 없으면 꺼짐. */
  slips?: boolean;
}

/** 저택 이벤트(둘째 날부터 낮마다 하나). */
export type MansionEventKind = 'calm' | 'blackout' | 'storm' | 'feast';

export interface MansionEvent {
  kind: MansionEventKind;
  name: string;
  text: string;
}

export interface VoteCount {
  seat: number;
  count: number;
}

export interface RevealedRole {
  seat: number;
  role: RoleId;
}

/** 비밀에만 남는 시민 의심 기록. 맞았는지는 게임이 끝나기 전에 공개하지 않는다. */
export interface GuessLogEntry {
  day: number;
  seat: number;
  target: number;
  correct: boolean;
}

export interface GuessRoundPublic {
  day: number;
  correct: boolean;
}

/** 결과 화면용. 누구를 골랐는지는 빼고 밤별 ✓/✗와 합계만 둔다. */
export interface GuessScorePublic {
  seat: number;
  rounds: GuessRoundPublic[];
  total: number;
}

export interface JudgedDirective {
  day: number;
  kind: DirectiveKind;
  text: string;
  success: boolean;
  /** 아침 승리로 낮 판정 전에 끝난 지령. 실패 누적에는 넣지 않는다. */
  unjudged?: boolean;
}

export interface RoulettePublic {
  step: 'spin' | 'shot' | 'dark' | 'done';
  /** 총이 멈춘 뒤에만 채운다. */
  victim: number | null;
  /** 탁자에 앉은 그림자 수(그때 살아 있던 마피아 수). */
  count?: number;
}

export interface PublicState {
  file?: import('./diamond').Diamond;
  sight?: import('./sight').Sight;
  phase: Phase;
  nightStep: NightStep | null;
  roomCode: string;
  seats: SeatPublic[];
  day: number;
  phaseEndsAt: number | null;
  phaseDurationMs: number;
  /** 지금 단계로 바뀐 때(방장 시계). 컷신 같은 연출을 모든 기기가 같은 순간에 맞춰 튼다 */
  phaseAt?: number;
  /** 방장 기기와 서버 시각의 차이(ms). 참가자가 방장 시계를 알아내는 데 쓴다 */
  hostClock?: number;
  caption: string;
  subcaption: string;
  morningText: string;
  /** 아침 결과나 낮 추방처럼, 다음 안내로 덮이기 전까지 남겨 두는 문장. */
  outcome: string;
  /** 드러난 표의 숫자만. 누가 던졌는지는 없다. */
  voteCounts: VoteCount[] | null;
  /** 살아 있는 사람 가운데 표를 던진 수. 누구에게 줬는지는 없다. */
  voteCast: number;
  /** 살아 있는 사람 가운데 밤 확인을 누른 수. 누구를 골랐는지는 없다. */
  nightCast: number;
  hearing?:'open'|'proved'|'failed';
  /** 사람 참가자의 신뢰도(0~100). 대화 흐름에 맞는 말을 고를수록 오르고, AI가 그 사람 말을 더 믿는다. */
  trust?: number[];
  /** 투표로 떠난 마피아 아닌 사람들(마피아가 아니라는 것만 공개). */
  exiledTown?: number[];
  /** 최후의 변론: 추방될 사람과 마감 시각. 누가 변호사인지는 밝히지 않는다. */
  defense?: { target: number; endsAt: number } | null;
  /** 결과 화면 되감기: 판의 결정적 장면들. */
  replay?: ReplayRow[] | null;
  /** 복수의 화신이 고르는 3초. 끝나면 victim에 결과가 남는다(-1: 아무도 못 데려감). */
  revenge?: { seat: number; endsAt: number; victim?: number | null } | null;
  /** 결선 투표 후보(3표 이상 동률일 때). */
  runoff?: { cands: number[]; votes: number } | null;
  /** 최후의 변론이 열려 있는 동안. */
  trial?: import('./trial').Trial | null;
  /** 마지막 밤 카운트다운: 마피아가 승리 한 발짝 앞. */
  lastStand?: boolean;
  /** 오늘의 저택 이벤트. */
  event?: MansionEvent | null;
  /** 정전 진행: dark(암전) → light(불 들어옴, 2초 뒤 창 닫힘). shotAt: 어둠 속 총성 시각. */
  blackout?: { state: 'dark' | 'light'; lightAt: number; closeAt: number; shotAt?: number | null } | null;
  /** 직업 밝히기 기록(참말인지는 모른다). 판이 끝날 때까지 남는다. */
  claims?: RoleClaim[];
  /** 오늘 정전이 이미 지나갔는지(예고 깜빡임을 멈춘다). */
  blackoutOver?: boolean;
  /** 불이 들어온 뒤 허둥대다 들킨 마피아(초상화에 총). 그날 밤까지 남는다. */
  guns?: number[];
  /** 밤: 마피아가 고르기를 마쳤다. 발소리가 멎고, 3초 뒤 밤이 끝난다. */
  nightHush?: boolean;
  revealShown: number;
  revealTotal: number;
  roulette: RoulettePublic | null;
  winner: Winner | null;
  winReason: string;
  revealedRoles: RevealedRole[] | null;
  revealedDirectives: JudgedDirective[] | null;
  /** 낮·투표에서 자리 위에 그릴 익명 의심 개수. 칸 수는 항상 15. */
  suspectCounts: number[];
  /** 아침·낮에 "다음 단계로"를 누른 자리. 살아 있는 사람의 80%가 누르면 바로 넘어간다. */
  nextReady: boolean[];
  /** AI 참가자가 아침·낮·투표에 한 말. 최근 것만 남긴다. */
/** 방금 게임 중에 나간 사람(안내용). */
  leftNote?: { name: string; at: number } | null;
    botTalk: BotLine[];
  /** 게임이 끝난 뒤에만 채운다. 진행 중에는 맞았는지를 숨긴다. */
  guessScores: GuessScorePublic[] | null;
  /** 시민 승리일 때 추리왕 자리. 동점이면 여러 명. 마피아 승리나 0점이면 빈 배열. */
  detectiveKings: number[] | null;
  /** 공개된 쪽지·유품. 쪽지 모드가 아니면 없다. */
  slipPublic?: { id: number; owner: number; text: string; half: boolean; day: number; forged: boolean }[];
  /** TV용. 내용은 비밀. */
  slipProgress?: { locked: number; opened: number };
  /** 결과 화면의 쪽지 점수. */
  slipScores?: { seat: number; score: number }[];
  config: RoomConfig;
  warning: string;
  joined: number;
  alive: number;
}

export interface ReplayRow {
  day: number;
  /** death · exile · saved · defense · lie · obj · fluster · breakdown · grief */
  kind: string;
  seat: number;
  text: string;
  /** 결과 화면에서 덧붙이는 설명(예: "실제로는 ○○을 찍었다"). */
  note?: string;
  /** 그 사람의 진짜 직업 이름(게임이 끝난 뒤에만 채운다). */
  role?: string;
}

/** 누가 무슨 직업이라고 밝혔는지. marks: 밝힐 때 받고 있던 물음표 수(몰리고 나서 밝혔는지). */
export interface RoleClaim {
  seat: number;
  role: 'police' | 'doctor' | 'lawyer' | 'detective' | 'avenger' | 'citizen';
  day: number;
  at: number;
  marks?: number;
}

export interface BotLine {
  seat: number;
  text: string;
  at: number;
  /** 'day:2'처럼 어느 단계에서 한 말인지. 단계마다 말 수를 세는 데 쓴다. */
  key: string;
  /** 누구에게 한 말인지(지목·대답). 없으면 모두에게. */
  to?: number;
  /** 말의 종류. 'accuse'·'defend'·'police-mafia'처럼 AI끼리 주고받는 맥락을 잇는 데 쓴다. */
  tag?: string;
  /** 이 말의 근거(단서 종류:대상:관련 자리). 받아치는 쪽이 그 근거에 맞춰 대답한다. */
  why?: string;
  /** 말 속에서 다룬 제3의 자리(누구를 감쌌는지 등). */
  about?: number;
  /** 결정적 지적(이의 제기). 화면에 "잠깐!" 같은 한마디가 찍힌다. */
  obj?: string;
}

/**
 * AI 대화에서 뽑은 사건 기록. 대화 줄은 오래되면 지워지지만 이 기록은 판이 끝날 때까지 남아,
 * "어제 누가 누구를 몰았는지"를 다음 날에도 짚을 수 있다.
 * k: acc(의심) · def(감쌈) · vote(공개한 표) · cast(실제 표, 본인만 안다) · ans(어제 누구 찍었냐는 물음의 대답)
 *    · out(투표로 떠남) · shot(밤에 사라짐) · gone(그 밖의 탈락)
 */
export interface BotMemo {
  d: number;
  s: number;
  k: string;
  t?: number;
}

export interface Directive {
  day: number;
  kind: DirectiveKind;
  text: string;
  /** 쉬운 말로 풀어 쓴 성공 조건. */
  howTo?: string;
  /** 들키지 않고 수행하는 요령. */
  hint?: string;
  /** 생존한 비마피아 자리. 마피아 자신은 넣지 않는다. */
  targetIds: number[];
  /** 문구용. 판정은 지목 대상만 본다. */
  suspectRole: RoleId | null;
  status: DirectiveStatus;
}

export interface NightLogEntry {
  day: number;
  actor: number;
  role: RoleId;
  action: '지목' | '보호' | '조사' | '의심' | '대조';
  target: number;
  note: string;
}

export interface VoteBallot {
  target: number;
  at: number;
}

export interface SecretBlackout {
  /** 불이 나가는 시각과 암전 길이(3~10초). */
  at: number;
  darkMs: number;
  started?: boolean;
  resolved?: boolean;
  /** 마피아가 2명 이상 살아 있어 암살할 수 있는지(불이 나가는 순간 정한다). */
  armed?: boolean;
  picks?: (number | null)[];
  hides?: (number | null)[];
  /** 혼자 하기: 발소리가 나는 자리들. 이곳에 숨으면 들킨다. */
  noise?: number[];
  shot?: { target: number; hit: boolean } | null;
}

export interface PairCheckView {
  a: number;
  b: number;
  aName: string;
  bName: string;
  same: boolean;
  day: number;
}

export interface PairCheck {
  seat: number;
  a: number;
  b: number;
  same: boolean;
  day: number;
}

export interface Investigation {
  seat: number;
  target: number;
  mafia: boolean;
  day: number;
}

export interface PendingWin {
  winner: Winner;
  reason: string;
}

export interface SecretState {
  file?: import('./diamond').Backroom;
  previousFile?: import('./diamond').PreviousDeal;
  trial?: import('./trial').TrialSecret | null;
  /** 유령의 마지막 한 표를 썼는지, 유령의 눈을 떴는지. */
  ghosts?: import('./trial').GhostSecret;
  sight?: import('./sight').SightSecret;
  /** 바로 앞 판에 나온 장소. 같은 곳이 이어 나오지 않게 한다. */
  lastSight?: number[];
  mystery?: import('./casebook').Mystery;
  roles: (RoleId | null)[];
  directive: Directive | null;
  history: JudgedDirective[];
  failCount: number;
  picks: (number | null)[];
  /** 밤에 확인을 누른 시각. 자리 번호가 아니라 시각이며, 판정에는 쓰지 않는다. */
  acks: (number | null)[];
  doctorLast: (number | null)[];
  votes: (VoteBallot | null)[];
  /** 투표 시작 때 정한 마감 시각. 넘어가기로 일찍 닫아도 바뀌지 않는다. */
  voteDeadline: number | null;
  ballots: number[];
  revealShown: number;
  revealHold: boolean;
  revealDone: boolean;
  logs: NightLogEntry[];
  investigations: Investigation[];
  /** 시민 의심의 밤별 채점. 진행 중에는 호스트만 본다. */
  guessLog: GuessLogEntry[];
  /** 낮 의심 표시. 자리마다 고른 대상 하나. 공개 보드에는 숫자만 올린다. */
  suspects: (number | null)[];
  /** AI 대화의 사건 기록(추리 근거). */
  botMemo?: BotMemo[];
  /** 사람 참가자마다 지금 짚을 수 있는 결정적 단서(낮 토론 대사 선택지에 몰래 섞는다). */
  sayHints?: Array<{ seat: number; code: string; to: number; x: number; y?: number }>;
  /** sayHints를 계산할 때의 대화 길이(다시 계산할지 정한다). */
  sayHintsAt?: number;
  /** 말없이 지난 시간을 어디까지 셌는지(자리별 시각). 침묵하면 신뢰도가 서서히 깎인다. */
  quiet?: number[];
  /** 혼자 하기에서 지난 판들까지 들은 AI 대사(짧은 값, 오래된 것부터). 없으면 쓰지 않는다. */
  heard?: string[];
  /** 판마다 바뀌는 값(AI 말버릇 고르기용). */
  flavor?: number;
  /** 연인 두 자리. */
  lovers?: number[] | null;
  /** 변호사가 최후의 변론을 이미 썼는지. */
  lawyerUsed?: boolean;
  /** 진행 중인 최후의 변론. saved: null 고민 중 · true 살림 · false 그냥 둠. */
  defense?: { target: number; saved: boolean | null } | null;
  /** 되감기용 장면 기록. */
  highlights?: ReplayRow[];
  /** 탐정이 두 번째로 고른 자리(첫 번째는 picks). */
  pick2?: (number | null)[];
  /** 탐정 조사 기록. */
  pairChecks?: PairCheck[];
  /** 대부 자리(마피아가 3명 이상일 때 한 명). 경찰 조사에 시민으로 나온다. */
  godfather?: number | null;
  /** 진행 중인 복수. from: 밤에 죽었는지, 낮 투표로 떠났는지. target: 고른 자리(아직이면 null). */
  revenge?: { seat: number; from: 'night' | 'day' | 'blackout'; target: number | null; wakeAt?: number } | null;
  /** 정전: 언제 불이 나가는지, 어둠 속 마피아 조준·시민 몸 숨기기, 총 한 발. */
  blackout?: SecretBlackout | null;
  /** 복수를 이미 썼는지. */
  revengeUsed?: boolean;
  /** 마피아 뒷조사(한 판에 한 번, 마피아 팀 공용): 누가 누구를 캐서 무슨 직업이었는지. */
  dig?: { by: number; target: number; role: RoleId; day: number } | null;
  /** 가장 최근 투표의 표. targets[자리] = 찍은 자리(-1 기권, -2 안 냄). 본인을 찍은 사람만 본인에게 알린다. */
  lastBallots?: { day: number; targets: number[] } | null;
  /** 그 밤 마피아가 합의한 지목. 의사가 살려도 지목 자체는 남는다. */
  resolvedTarget: number | null;
  /** 바로 앞 낮 투표로 떠난 자리. 표가 갈려 아무도 안 떠났으면 -1, 아직 투표가 없었으면 null. */
  lastExiled: number | null;
  /** 그 밤 의사가 살린 자리(마피아가 노렸던 사람). 의사 본인에게만 알린다. */
  doctorSaved: number | null;
  /** 기기(자리 토큰)별로 지금까지 맡은 직업 수. 다시 하기를 해도 남아 마피아를 골고루 나눈다. */
  roleHistory?: Record<string, { mafia: number; police: number; doctor: number; games: number }>;
  pendingWin: PendingWin | null;
  rouletteVictim: number | null;
  rouletteStep: 0 | 1 | 2 | 3;
  beatAt: number | null;
  /** 이번 실패로 룰렛을 이미 소모했는지. 같은 실패 횟수에서 두 번 열리지 않게. */
  rouletteArmed: boolean;
  /** 지령 실패가 짝수 번째가 되어 다음 낮이 끝날 때 룰렛을 돌려야 하는지. */
  rouletteDue?: boolean;
  /** 추리 쪽지 원본. 모드가 꺼지면 없다. */
  slips?: Slip[];
  /** AI 마피아가 공유하는 가짜 세계(마피아 자리). */
  fakeWorld?: number[];
  slipSolves?: { seat: number; slipId: number; at: number; hintUsed: boolean }[];
  /** 자리별 남은 힌트 양초. */
  slipCandles?: number[];
}

export interface FellowView {
  seat: number;
  name: string;
  icon: number;
  pick: number | null;
  /** 대부인지(같은 편 마피아에게만 보인다). */
  godfather?: boolean;
}

export interface InvestigationView {
  seat: number;
  name: string;
  mafia: boolean;
  day: number;
}

/** 아침이 될 때 살아 있는 모두가 같은 모양으로 받는 개인 카드. */
export interface MorningCard {
  title: string;
  kicker: string;
  detail: string;
}

export interface DossierNight {
  day: number;
  actorName: string;
  roleName: string;
  action: string;
  targetName: string;
  note: string;
}

export interface DossierRole {
  seat: number;
  name: string;
  icon: number;
  role: RoleId;
  alive: boolean;
}

export interface Dossier {
  roles: DossierRole[];
  nights: DossierNight[];
  directives: JudgedDirective[];
}

export interface PrivateState {
  file?: import('./diamond').FileHand;
  sight?: import('./sight').SightView;
  /** 떠난 사람에게만: 마지막 한 표와 유령의 눈. 재판이 없는 판에는 없다. */
  ghost?: import('./trial').GhostMine;
  seat: number;
  joined: boolean;
  role: RoleId | null;
  alive: boolean;
  spectate: boolean;
  canAct: boolean;
  actKind: 'none' | 'kill' | 'protect' | 'investigate' | 'vote' | 'ack';
  fellows: FellowView[];
  /** fails: 지금까지 어긴 지령 수. 두 번째마다 룰렛이 돈다. */
  directive: { text: string; howTo?: string; hint?: string; day?: number; status: DirectiveStatus; fails?: number } | null;
  pick: number | null;
  /** 밤 확인 시각. 없으면 아직 확인 전. */
  ack: number | null;
  blockedTarget: number | null;
  investigation: InvestigationView | null;
  morningCard: MorningCard | null;
  /** 밤에 확인을 누른 뒤 호스트 메아리로 오는 같은 모양의 카드. */
  nightCard: MorningCard | null;
  /** 내가 낮에 찍은 자리. 남에게는 안 보이고, 화면 강조에만 쓴다. */
  suspect: number | null;
  vote: number | null;
  /** 지금 짚을 수 있는 결정적 단서. 대사 선택지 하나로 몰래 섞인다. */
  sayHint?: { code: string; to: number; x: number; y?: number } | null;
  /** 연인(나와 운명을 같이하는 사람). */
  lover?: { seat: number; name: string } | null;
  /** 변호사: 최후의 변론을 아직 쓸 수 있는지, 지금 결정해야 하는지. */
  lawyer?: { used: boolean; ask: { target: number; name: string } | null } | null;
  /** 지난 투표에서 나를 찍은 사람들(나만 본다). */
  votedBy?: { day: number; names: string[] } | null;
  /** 탐정이 두 번째로 고른 자리. */
  pick2?: number | null;
  /** 탐정의 가장 최근 조사 결과(밤에는 숨긴다). */
  pairCheck?: PairCheckView | null;
  /** 탐정 수첩: 지금까지의 모든 조사 기록(오래된 순). */
  pairChecks?: PairCheckView[];
  /** 내가 대부인지. */
  godfather?: boolean;
  /** 복수의 화신: 지금 데려갈 사람을 골라야 하는지. */
  revengeAsk?: boolean;
  /** 마피아 뒷조사: 쓸 수 있는지, 쓴 결과(마피아끼리 함께 본다). */
  dig?: { ready: boolean; result: { target: number; name: string; role: RoleId; day: number; by: string } | null } | null;
  /** 정전 창: 마피아(2명 이상)는 조준, 나머지는 몸 숨기기. 겉모양은 같다. */
  blackout?: { mode: 'aim' | 'hide'; pick: number | null; hide: number | null; noise?: number[]; mates: { seat: number; name: string; pick: number | null }[] } | null;
  /** 내 쪽지. 답은 빠진다. */
  mySlips?: { id: number; text: string; half: boolean; locked: boolean; puzzle?: { star: number; prompt: string; choices: string[]; hint?: string }; hintsLeft: number; status: string }[];
  forge?: { options: { id: number; text: string; clashesPublic: boolean }[]; picked?: number };
  hintCandles?: number;
  /** 수첩용 남은 세계 수. */
  worldCount?: number;
  /** 쉬움에서만 사람별 범인 비율. */
  worldRates?: { seat: number; rate: number }[];
  /** 보통에서 절대 아닌 사람. */
  worldClear?: number[];
}

export interface MafiaBoard {
  day: number;
  directiveText: string;
  directiveHowTo?: string;
  directiveHint?: string;
  members: FellowView[];
  /** 같은 편 마피아가 낸 위조 쪽지. */
  forges?: { seat: number; name: string; text: string }[];
}

export interface GameState {
  seatTokens: (string | null)[];
  public: PublicState;
  secret: SecretState;
}

export type PlayerAction =
  | { type: 'night'; seat: number; target: number; /** 정전: 폰 화면이 아직 어두울 때 누른 손(늦게 닿아도 총을 띄우지 않는다). */ dark?: boolean }
  | { type: 'vote'; seat: number; target: number };

export interface ActionResult {
  state: GameState;
  error?: string;
}
