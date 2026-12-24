import { reversal } from './case-memory';
import { conflictOf } from './claims';
import { roleName } from './roles';
import { randomFor,shuffled,type Mystery } from './casebook';
import { auditReply } from './case-language';
import { holds,permutations,falseSpeaker,type Clue } from './case-ledger';
import { voteEvidence } from './case-reasoning';
import type { GameState } from './types';

// Separate from the damaged ledger. These stamped receipts are reliable.
// Clues are physical constraints, never private votes or other players' roles.
export const registers=['서재 열쇠 반납','밀봉 편지 접수','마차 도착','초대장 검사','금고 열람','가면 대여','비밀 통로 출입','종탑 방문'];
interface Challenge {seat:number;text:string;reply:string;weight:number}
export interface Hearing {
  day:number; register:number; slot:number; seats:number[]; cards:Clue[]; witnesses:number[];
  accuser:number; selected:number[]; /** 첫날 길잡이: 꼭 필요한 영수증 한 장을 미리 골라 준다. */ given?:number; target?:number; result?:'proved'|'failed'; rebuttal?:number; exchange?:Challenge;
}
export type DefenseMove={kind:'exhibit';index:number}|{kind:'identify'|'challenge';seat:number}|{kind:'defend'};
export function receipt(c:Clue,name:(i:number)=>string) {
  const a=name(c.a),b=name(c.b),d=c.c==null?'':name(c.c);
  switch(c.kind) {
    case 'before':return a+' → '+b+' 순서. 사이에 다른 사람이 있을 수 있음.';
    case 'adjacent':return a+'과 '+b+'의 번호 차이는 1.';
    case 'apart':return a+'과 '+b+'의 번호 차이는 2 이상.';
    case 'gap':return a+'과 '+b+' 사이에 정확히 한 명.';
    case 'between':return a+'의 차례는 '+b+'과 '+d+' 사이.';
    case 'nearer':return a+'의 번호는 '+d+'보다 '+b+'의 번호에 더 가까움.';
    default:throw new Error('Unsupported receipt');
  }
}
export function possibleOwners(h:Hearing,indexes:number[]) {
  const orders=permutations(h.seats).filter(order=>indexes.every(i=>holds(h.cards[i],order)));
  return [...new Set(orders.map(row=>row[h.slot]))];
}
export const allCards=[0,1,2,3,4];
export const triples=allCards.flatMap(i=>allCards.flatMap(j=>allCards.flatMap(k=>i<j&&j<k?[[i,j,k]]:[])));
export function proofSets(h:Hearing) {
  return triples.filter(group=>possibleOwners(h,group).length===1);
}

// Precompute on anonymous positions. Discard redundant pairs, any set where
// two cards suffice, and distractors that make more than one triple decisive.
function templates(slot:number) {
  const order=[0,1,2,3],orders=permutations(order);
  const pool:Clue[]=[];
  for(const a of order) for(const b of order) if(a!==b) {
    pool.push({kind:'before',a,b});
    if(a<b) for(const kind of ['adjacent','apart','gap'] as const) pool.push({kind,a,b});
    for(const c of order) if(c!==a&&c!==b) {
      if(b<c) pool.push({kind:'between',a,b,c});
      pool.push({kind:'nearer',a,b,c});
    }
  }
  const unique=new Map<number,Clue>();
  for(const clue of pool.filter(c=>holds(c,order))) {
    const mask=orders.reduce((bits,p,i)=>holds(clue,p)?bits|(1<<i):bits,0);
    unique.set(mask,clue);
  }
  const other=orders.reduce((bits,p,i)=>p[slot]===slot?bits:bits|(1<<i),0);
  const rng=randomFor(0x6dd08b^slot), patterns:Clue[][]=[];
  const masks=[...unique.keys()];
  for(let n=0;n<3000 && patterns.length<32;n++) {
    const row=shuffled(masks,rng).slice(0,5);
    if(row.some((a,i)=>row.slice(i+1).some(b=>(a&b&other)===0 || (a&b)===a || (a&b)===b))) continue;
    if(triples.filter(([a,b,c])=>!(row[a]&row[b]&row[c]&other)).length===1)
      patterns.push(row.map(mask=>unique.get(mask)!));
  }
  if(!patterns.length) throw new Error('No three-card proof');
  return patterns;
}
const library=new Map<number,Clue[][]>();
export function newHearing(m:Mystery,day:number,accuser:number):Hearing {
  const rng=randomFor(m.plan.seed^Math.imul(day,0x85ebca6b));
  const slot=Math.floor(rng()*4);
  const patterns=library.get(slot)??templates(slot);
  library.set(slot,patterns);
  const witnesses=shuffled(m.suspects,rng).slice(0,3);
  const seats=shuffled([0,...witnesses],rng);
  // The forged entry names the player. The receipts always admit a real defense.
  const order=shuffled(witnesses,rng);
  const mine=shuffled([0,1,2,3].filter(i=>i!==slot),rng)[0];
  order.splice(mine,0,0);
  const shape=patterns[Math.floor(rng()*patterns.length)];
  const cards=shuffled(shape,rng).map(c=>({...c,a:order[c.a],b:order[c.b],...(c.c==null?{}:{c:order[c.c]})}));
  const h:Hearing={day,slot,seats,cards,witnesses,accuser,selected:[],register:(m.plan.seed%registers.length+day-1)%registers.length};
  if(day===1) h.selected=[h.given=proofSets(h)[0][0]];
  return h;
}
export function currentHearing(s:GameState) {
  const last=s.secret.mystery?.hearings?.at(-1);
  return last?.day===s.public.day?last:undefined;
}
export function beginHearing(s:GameState) {
  const m=s.secret.mystery;
  if(!m||m.plan.level!=='humanoid'||!s.public.seats[0].alive||currentHearing(s)||m.suspects.length<3) return;
  const live=m.actors.filter(i=>s.public.seats[i].alive);
  if(!live.length) return;
  const last=m.hearings?.at(-1)?.accuser;
  const accuser=live.find(i=>i!==last&&!s.secret.investigations.some(r=>r.seat===i&&r.target===0&&!r.mafia))??live[0];
  const h=newHearing(m,s.public.day,accuser);
  (m.hearings??=[]).push(h);
  s.public.hearing='open';
  s.public.caption=charge(s,h);
}
export function charge(s:GameState,h:Hearing) {
  const name=s.public.seats[0].name;
  const entry=registers[h.register]+' '+(h.slot+1)+'번';
  if(h.day===1) return entry+' 기록이 바뀌었어요. 덧쓴 이름은 '+name+' 님. 영수증을 보여 주세요.';
  const previous=s.secret.mystery?.hearings?.at(-2)?.result;
  if(previous==='proved') return '어제 건 풀렸지만 '+entry+'에도 '+name+' 님 이름이 있어요. 같은 필체일까요?';
  if(previous==='failed') return '어제 증거로는 부족했죠. '+name+' 님, 이번엔 '+entry+'부터 설명해 주세요.';
  return name+' 님, 어제는 해명을 못 들었어요. '+entry+'에 왜 이름이 있는 거죠?';
}
export function canRead(m:Mystery,h:Hearing) {
  return h.witnesses.every(i=>m.notes.some(n=>n.kind==='where' && n.seat===i));
}
export function proven(h:Hearing) {
  return h.result==='proved';
}
export function clearedStory(s:GameState) {
  const m=s.secret.mystery;
  if(!m?.solved) return false;
  if(m.plan.level!=='humanoid'||!m.hearings) return true;
  return !!m.hearings.some(proven) && s.public.winner===(s.secret.roles[0]==='mafia'?'mafia':'town');
}

// Only public contradictions are actionable. A changed plan is not a confession.
export function challenges(s:GameState):Challenge[] {
  const m=s.secret.mystery!,h=currentHearing(s);
  const name=(i:number)=>s.public.seats[i].name+' 님';
  if(!h||!proven(h)||h.rebuttal!=null) return [];
  const targets=m.actors.filter(i=>s.public.seats[i].alive);
  return targets.flatMap(i=>{
    const evidence=voteEvidence(m,i,name).find(r=>r.weight>=3);
    if(evidence) return [{seat:i,text:evidence.text,weight:Math.min(evidence.weight,10),
      reply:auditReply(evidence.reason,m.voices[i])!}];
    const claim=conflictOf(s.public,i);
    if(claim?.code==='absent') return [{seat:i,text:'이번 판에는 '+roleName(claim.role)+' 직업이 없는데 왜 그 직업이라고 했어요?',weight:10,
      reply:'없는 직업을 댄 건 맞아요. 누가 그 말을 덥석 믿는지 보고 싶었어요.'}];
    if(claim?.code==='flip'&&claim.prev) return [{seat:i,text:'처음에는 '+roleName(claim.prev)+', 지금은 '+roleName(claim.role)+'이라고 했어요. 어느 쪽이죠?',weight:7,
      reply:'처음에는 떠본 거예요. 지금 말한 '+roleName(claim.role)+' 쪽으로 적어 주세요.'}];
    const flip=reversal(s,i);
    if(flip) return [{seat:i,text:flip.prior+'일차에 '+name(flip.seat)+'을 '+(flip.backed?'감쌌다가 '+flip.now+'일차에 의심했죠.':'의심했다가 '+flip.now+'일차에 감쌌죠.')+' 생각을 바꾼 근거가 뭐예요?',weight:5,
      reply:flip.backed?'그때 제가 확인해 준 건 그 순간뿐이에요. '+name(flip.seat)+'이 그 뒤에 뭘 했는지까지는 몰라요.':
        '처음엔 '+name(flip.seat)+'을 의심했지만, 직접 본 일과 추측을 구분해서 말하려고요.'}];
    if(m.solved&&m.changed===i) return [{seat:i,text:'장부의 내용을 다르게 말했어요. 숨긴 이유와 직업은 따로 따져 봐야 해요.',weight:4,
      reply:'내용을 바꾼 건 인정해요. 제가 숨긴 사정은 아까 설명했어요. 제 표에도 모순이 있나요?'}];
    if(m.solved&&m.ledger?.shift&&falseSpeaker(m.ledger.order,m.changed,m.ledger.shift)===i)
      return [{seat:i,text:'장부에 쓴 내용은 맞지만 순서를 속였어요. 누구를 감싸고 있었죠?',weight:4,
        reply:'제 차례가 '+(m.ledger.order.indexOf(i)+1)+'번인 걸 숨겨야 앞뒤에 있던 사람도 드러나지 않을 줄 알았어요.'}];
    const line=m.notes.find(n=>n.kind==='pin'&&n.seat===i&&n.target===0&&['accuse','agree','intent','police-mafia'].includes(n.tag??''));
    if(line) return [{seat:i,text:line.day+'일차에 “'+line.text+'”라고 했죠. 방금 확인한 기록 외에 저를 의심하는 근거가 있나요?',weight:3,
      reply:line.tag==='police-mafia'?'영수증은 그날의 차례만 증명해 줘요. 제가 밝힌 조사 결과는 그대로예요.':
        '그 기록에 대한 의심은 거둘게요. 오늘 누구 편을 들고 어디에 표를 주는지 지켜보겠어요.'}];
    if(i===h.accuser) return [{seat:i,text:'고쳐 쓴 이름만 보고 저를 의심했어요. 누가 그 기록을 건넸는지 밝혀 주세요.',weight:2,
      reply:['서재 문틈에 끼워져 있었어요. 열쇠는 이미 반납된 뒤였죠.','우편함에 봉인도 안 된 채 들어 있었어요.','마부석 밑에서 주웠어요. 마부는 이미 떠났고요.',
        '현관에 남은 초대장 사이에 끼어 있었어요.','금고 옆 탁자에 펼쳐져 있었어요.','반납한 가면 밑에 깔려 있었어요.',
        '통로에서 밀려 나온 종이예요. 건넨 사람의 얼굴은 못 봤어요.','종탑 계단에 떨어져 있었어요. 발소리만 들었죠.'][h.register]}];
    return [];
  });
}
export function challengeWeight(s:GameState,seat:number) {
  const h=currentHearing(s);
  if(!h||!proven(h)||h.rebuttal!==seat) return 0;
  return h.exchange?.weight??2;
}
