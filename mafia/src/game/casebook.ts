// Local-only case data. The host keeps the truth, the notebook gets only collected statements.
import { levels, type SoloLevel } from './solo-level';
import type { Ledger } from './case-ledger';
import type { GameState } from './types';
import type { Persona } from './bot-lines';
import type { RoleId } from './roles';

export const stories = [
  ['한밤의 초대장','빈 의자 위에 초대장이 한 장 더 놓였다. 봉투 안에는 내 이름이 두 번 적혀 있다.','손님을 부른 사람은 따로 있어요.','밀랍이 아직 따뜻하네요.','초대장을 한 장 더 찍은 이유를 숨겼어요.'],
  ['사라진 집사','집사가 식사 종을 울리고 자취를 감췄다. 식탁에는 반쯤 접힌 쪽지가 있다.','접힌 자리에 글씨가 비쳐요.','집사의 장갑 한 짝이 식탁 밑에 있어요.','집사에게 몰래 쪽지를 건넸어요.'],
  ['두 개의 배지','진열장에 똑같은 경찰 배지가 두 개 있다. 둘 중 하나는 어제까지만 해도 없었다.','배지 뒷면의 번호까지 같아요.','한쪽 핀에만 녹이 슬었어요.','진짜 배지를 빌려서 본을 떴어요.'],
  ['웃고 있는 초상화','저택 주인의 초상화가 바뀌었다. 어제와 달리 입꼬리가 올라가 있다.','어제와 달리 액자도 기울었어요.','액자 뒤에서 새 물감 냄새가 나요.','초상화 뒤의 금고를 열어 봤어요.'],
  ['둘만의 약속','오르골 안에서 반쪽씩 찢긴 약속장이 나왔다. 두 조각의 날짜가 서로 다르다.','날짜만 다른 잉크로 썼어요.','오르골을 감으면 종이 한 장이 더 보여요.','약속 날짜를 몰래 고쳤어요.'],
  ['검은 봉투','검은 봉투에서 저택의 평면도가 나왔다. 비밀 통로 하나만 빨간 실로 수놓았다.','실 끝에 바늘이 그대로 달려 있어요.','옛날 도면에는 저 통로가 없어요.','비밀 통로의 위치를 누군가에게 알려 줬어요.'],
  ['폭풍우 속 저택','모든 창문이 잠긴 저택 안에 젖은 발자국이 나타났다. 끝은 막힌 벽이다.','발자국 사이에 모래가 섞여 있어요.','벽을 두드렸더니 빈 소리가 났어요.','벽 뒤의 통로로 누군가를 들였어요.'],
  ['배신자의 만찬','저녁 식탁의 이름표가 전부 한 자리씩 밀렸다. 한 사람의 이름표만 뒤집혀 있다.','뒤집힌 카드에 글씨가 두 줄이에요.','의자는 그대로인데 이름만 바뀌었어요.','누가 창가에 앉을지 바꾸고 싶었어요.'],
  ['마지막 증인','축음기 속 목소리가 어느 이름 앞에서 끊긴다. 바늘 밑에 가느다란 흠집이 있다.','같은 소절만 세 번 반복돼요.','끊기기 직전에 문 여는 소리가 들려요.','이름이 들리지 않게 녹음을 끊었어요.'],
  ['저택의 주인','유언장의 마지막 장이 사라졌다. 저택을 물려받을 사람의 서명만 유리판에 남았다.','유리에 남은 글씨를 거꾸로 읽어 보세요.','서명 아래에 첫날 그 초대장의 무늬가 있어요.','유언장의 마지막 장을 먼저 읽었어요.'],
] as const;

// One stable value per guest, measured at one instant. Different chapters use different records.
export const trails = [
  ['입장할 때','어느 문으로 들어왔어요?', '입구', '문지기의 입장표', '정문|장미문|서쪽 문|온실 문|쪽문|대리석 문', '문으로 들어갈 때 표를 한 장씩 냈죠.'],
  ['식사 종이 울릴 때','어느 방에 있었어요?', '머문 곳', '복도 사진', '서재|온실|식당|음악실|응접실|화랑', '종이 울리자마자 사진기가 번쩍였거든요.'],
  ['기념 촬영 때','무슨 색 리본을 달았어요?', '리본', '단체 사진', '금빛|은빛|보라|빨강|초록|파랑', '사진 속 가슴에 리본이 선명하네요.'],
  ['작품을 맡길 때','어떤 그림을 맡겼어요?', '작품', '화랑 보관증', '흰 사슴|푸른 달|해바라기|눈 덮인 마을|바다|장미 정원', '같은 그림을 여러 장 찍었대요. 보관증의 이름을 보세요.'],
  ['무도회가 시작될 때','어떤 가면을 썼어요?', '가면', '무도회 사진', '여우|고양이|토끼|부엉이|백조|나비', '첫 곡 때는 가면을 바꿀 수 없었어요.'],
  ['우편물을 받을 때','봉인에 어떤 무늬가 있었어요?', '봉인', '우체부의 사본', '열쇠|초승달|깃털|장미|왕관|닻', '우체부가 봉인마다 본을 떴어요.'],
  ['빗길에서 돌아왔을 때','무슨 색 우산을 맡겼어요?', '우산', '우산 보관표', '검정|분홍|노랑|하늘색|자주색|하양', '물기를 닦기 전에 일단 색부터 적었대요.'],
  ['만찬 예약 때','처음 예약한 자리는 어디쯤이에요?', '예약석', '원본 예약장', '창가|벽난로 옆|상석|기둥 옆|계단 옆|출입문 옆', '식탁 위 카드 말고 원본을 보세요.'],
  ['신청곡을 적을 때','어떤 곡을 신청했어요?', '신청곡', '연주자의 악보', '봄비|새벽별|눈꽃|밤의 왈츠|달빛 정원|가을 편지', '악보마다 신청한 사람 이름이 있어요.'],
  ['열쇠를 받을 때','무슨 열쇠를 받았어요?', '열쇠', '금고 대여 장부', '황동 열쇠|상아 열쇠|유리 열쇠|은 열쇠|구리 열쇠|흑단 열쇠', '같은 모양의 열쇠도 있으니 빌린 사람의 서명을 봐요.'],
] as const;

export const personalities: Persona[] = ['timid','sleuth','chatty','cool','hothead','sunny'];
export const traits = ['조심스러운','꼼꼼한','수다스러운','과묵한','성미 급한','낙천적인'];
// Icons are the existing portrait IDs. Keep the retired portrait out of the roster.
const names = ['알프','벨','빅터','루나','리오','엘리','휴고','','테오','로라','잭','이브','레오','로즈','한스','미아','에드','조이','노아','아이린','루이','소피','헨리','릴리','아서','마야','제이','에바','톰','루시'];
export const cast = names.flatMap((name, i) => name ? [{ name, icon: i + 1, voice: (i * 5 + 3) % 6 }] : []);
export type Mode = 'quick' | 'daily' | 'story' | 'custom';
export type Plan = { variation?:number; goal?:string; level?:SoloLevel; mode: Mode; seed: number; chapter: number; date: string };
export type Topic = 'where' | 'record' | 'suspect' | 'press' | 'support' | 'vote' | 'why' | 'link';
export type Mark = 'suspect'|'trust'|'later';
export type Choice = import('./hearing').DefenseMove | {kind:'writer';seat:number} | {kind:'deduce';choice:number} | {kind:'mark';seat:number;mark:Mark} | {kind:'draft'; seat:number; slot:number} | {kind:'restore'; order:number[]; liar:number} | { kind: Topic; seat: number; source?:number } | { kind: 'compare'; left: number; right: number; /** 플레이어의 판단. 없으면 '다르다'고 지적한 것으로 본다. */ same?: boolean } |
  { kind: 'pin'; seat: number; text: string } | { kind: 'guess'; seat: number } | /** 아침 쪽지: 이 사람이 말한 방이 쪽지 속 방과 같은지 */ { kind: 'alibi'; seat: number; same: boolean };
export interface Entry {
  seat: number; text: string; day: number; question: string;
  kind: Topic | 'compare' | 'pin'; subject?: number; value?: number; target?:number; tag?:string; reason?:string; source?:number; edge?:number;
}
export interface Mystery {
  hearings?:import('./hearing').Hearing[];
  alibis?:import('./alibi').Alibi[];
  signature?:{rejected:number[];identified:boolean};
  history?:import('./case-memory').Memory[];
  reconstruction?:{wrong:number[];complete:boolean};
  marks?:Record<number,Mark>;
  myVotes?:{day:number;target:number;runoff:boolean}[];
  rewards?:{date:string;earned:string[];daily:string[];complete:boolean;streak:number};
  ledger?:Ledger;
  ballots?:{day:number;counts:number[];runoff:boolean}[];
  declarations?:{day:number;seat:number;target:number;kind:'intent'|'vote'|'answer';runoff?:boolean}[];
  plan: Plan; id: string; trail: number; suspects: number[]; actors: number[]; changed: number;
  truth: number[]; claims: number[]; witness: number[]; opinion: number[]; bond: number[];
  voices: number[]; notes: Entry[]; solved: boolean; mistakes: number; compared: number[];
  openingHistory?:GameState['secret']['roleHistory']; final?: number; recorded?: boolean; pausedAt?: number;
}
export function randomFor(seed: number) {
  let n = seed >>> 0;
  return () => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296);
}
export function shuffled<T>(list: readonly T[], rng: () => number) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
export function localDate(now = new Date()) {
  return [now.getFullYear(), String(now.getMonth()+1).padStart(2,'0'), String(now.getDate()).padStart(2,'0')].join('');
}
export function makePlan(mode: Mode, chapter = 0, date = localDate(), seed = Math.floor(Math.random()*4294967296)): Plan {
  if (mode === 'daily') seed = Math.imul(Number(date), 2654435761) >>> 0;
  return { mode, date, seed, chapter: mode === 'story' ? chapter : Math.floor(randomFor(seed)()*stories.length) };
}

export function makeCase(state: GameState, plan: Plan, id: string): Mystery {
  const rng = randomFor(plan.seed ^ 0x96d235);
  const actors = shuffled(state.public.seats.flatMap((s,i) => i && s.joined ? [i] : []), rng);
  const trail = plan.chapter;
  // Preserve the cast, culprit and ledger for previously dealt quick/daily seeds.
  if(plan.mode!=='story') rng();
  const { suspects: size, hit } = levels[plan.level??'normal'];
  const suspects = actors.slice(0, size);
  // 쉬운 난이도에서는 후보 가운데 마피아가 꼭 있다. 수첩을 푼 보람이 투표로 이어지게.
  if(plan.level!=='humanoid' && plan.level!=='hard' && !suspects.some(i => state.secret.roles[i] === 'mafia')) {
    const mafia = actors.findIndex(i => state.secret.roles[i] === 'mafia');
    if(mafia >= 0) {
      const slot = plan.seed % size;
      [actors[slot], actors[mafia]] = [actors[mafia], actors[slot]];
      suspects[slot] = actors[slot];
    }
  }
  // 내가 마피아면 거짓말한 사람은 시민이다. 수첩을 풀면 동료가 아니라 남에게 의심을 돌릴 수 있다.
  const mine = state.secret.roles[0] === 'mafia';
  const preferred = suspects.filter(i => (state.secret.roles[i] === 'mafia') !== mine);
  const changed = preferred.length && hit > 0 && (mine || rng() < hit) ? preferred[0] : suspects[Math.floor(rng()*suspects.length)];
  const truth: number[] = [], claims: number[] = [], witness: number[] = [], voices: number[] = [];
  const chain = shuffled(actors, rng);
  const values = shuffled([0,1,2,3,4,5],rng);
  for (const [index, i] of chain.entries()) {
    truth[i] = claims[i] = values[index % values.length];
    witness[i] = chain[(index + 1) % chain.length];
    voices[i] = cast.find(c => c.icon === state.public.seats[i].icon)?.voice ?? (index%6);
  }
  claims[changed] = (truth[changed]+1+Math.floor(rng()*5))%6;
  return { plan, id, actors, suspects, changed, trail, truth, claims, witness, voices,
    notes: [], compared: [], bond: Array(state.public.seats.length).fill(0), opinion: [], solved: false, mistakes: 0 };
}
export const mission: Record<RoleId,string> = {
  citizen: '밤에 마피아 한 명을 맞혀요', police: '조사로 마피아를 찾아요',
  doctor: '마피아가 노린 사람을 지켜요', mafia: '신뢰도 50 이상으로 살아남아 승리해요',
  detective: '서로 다른 편인 두 사람을 찾아요', lawyer: '최후의 변론을 사용해요', avenger: '마지막 선택으로 마피아를 지목해요',
};
export function missionDone(s: GameState) {
  const x = s.secret;
  switch (x.roles[0]) {
    case 'citizen': return x.guessLog.some(g => g.seat===0 && g.correct);
    case 'police': return x.investigations.some(g => g.seat===0 && g.mafia);
    case 'doctor': return !!x.logs.some(g=>g.actor===0 && g.action==='보호' && !g.note &&
      x.highlights?.some(h => h.kind==='saved' && h.day===g.day && h.seat===g.target));
    case 'mafia': return s.public.seats[0].alive && s.public.winner==='mafia' && (s.public.trust?.[0] ?? 50)>=50;
    case 'detective': return !!x.pairChecks?.some(p=>p.seat===0 && !p.same);
    case 'lawyer': return !!x.lawyerUsed;
    case 'avenger': return !!x.highlights?.some(h=>h.kind==='revenge' && x.roles[h.seat]==='mafia');
    default: return false;
  }
}
