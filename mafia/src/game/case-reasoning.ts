import { leastHeard } from './line-memory';
import type { AuditReason } from './case-language';
import type { Mystery } from './casebook';
import type { BotLine,PublicState } from './types';

type Statements=NonNullable<Mystery['declarations']>;
type Evidence=Pick<Mystery,'declarations'|'ballots'>;

// Measure what was *said*. Never read another seat's ballot or a hidden identity.
export function noteDeclaration(m:Mystery,pub:PublicState,line:BotLine):Statements|undefined {
  const answer=line.tag==='ans-vote';
  const kind=answer?'answer':line.tag==='intent'?'intent':line.tag==='vote'?'vote':null;
  const target=answer?line.about:line.to;
  if(!kind || target==null || target<0 || (!answer && kind==='vote' && pub.phase!=='vote')) return;
  const day=answer?pub.day-1:pub.day;
  const runoff=answer?!!m.ballots?.some(b=>b.day===day&&b.runoff):!!pub.runoff;
  const rest=(m.declarations??[]).filter(r=>r.day!==day||r.seat!==line.seat||r.kind!==kind||!!r.runoff!==runoff);
  rest.push({day,kind,seat:line.seat,target,runoff});
  return rest.slice(-144);
}

export function voteEvidence(e:Evidence,seat:number,name:(i:number)=>string) {
  const facts:{reason:AuditReason;weight:number;text:string}[]=[];
  if(!e.ballots?.length || !e.declarations?.length) return facts;
  for(const b of e.ballots.slice(-6)) {
    const say=e.declarations.filter(r=>r.day===b.day&&!!r.runoff===b.runoff);
    const said=say.filter(r=>r.seat===seat);
    const prior=said.find(r=>r.kind==='intent');
    const voting=said.find(r=>r.kind==='vote');
    const later=said.find(r=>r.kind==='answer');
    const vote=later??voting;
    if(!vote) continue;
    const t=vote.target, count=b.counts[t]??0;
    const prefix=b.day+'일차 '+(b.runoff?'결선':'투표')+'에서 ';
    // Repeated statements by the same person count only once. A plan is not a cast.
    const latest=new Map<number,number>();
    for(const r of say) if(r.kind==='vote') latest.set(r.seat,r.target);
    for(const r of say) if(r.kind==='answer') latest.set(r.seat,r.target);
    const same=[...latest].filter(([,v])=>v===t);
    if(count===0) facts.push({reason:later?'impossible':'early',weight:later?14:5,text:prefix+name(t)+' 득표는 0인데 그쪽에 표를 줬다고 했어요. '+(later?'두 말은 양립할 수 없어요.':'마감 전에 바꾼 걸까요?')});
    else if(same.length>count) facts.push({reason:'crowded',weight:3,text:prefix+name(t)+' 쪽은 '+count+'표인데 '+same.length+'명이 그쪽을 찍었다고 했어요. 누구 말이 틀린지는 더 봐야 해요.'});
    if(later && voting && voting.target!==t) facts.push({reason:'revised',weight:4,text:prefix+name(voting.target)+' 쪽이라고 했다가 다음 날엔 '+name(t)+' 쪽이라고 했어요. 표를 바꾼 이유부터 들어 보죠.'});
    else if(prior && prior.target!==t) facts.push({reason:'intent',weight:1,text:prefix+name(prior.target)+' 쪽을 예고했는데 나중에 말한 이름은 '+name(t)+' 쪽이에요. 생각이 바뀌었을 수도 있어요.'});
  }
  return facts.sort((a,b)=>b.weight-a.weight);
}

// If a Mafia bot bluffs about its own vote, prefer an account consistent with
// the published tally, earlier promises and the remaining unclaimed votes.
export function plausibleVote(e:Evidence,day:number,seat:number,real:number) {
  const b=e.ballots?.filter(r=>r.day===day).at(-1);
  if(!b) return real;
  const said=e.declarations?.filter(r=>r.day===day && !!r.runoff===b.runoff)??[];
  const own=said.find(r=>r.seat===seat&&r.kind==='vote')??said.find(r=>r.seat===seat&&r.kind==='intent');
  const used=new Map<number,number>();
  for(const r of said) if(r.seat!==seat && r.kind!=='intent') used.set(r.seat,r.target);
  const free=b.counts.map((v,i)=>v-[...used.values()].filter(t=>t===i).length);
  return free.map((n,i)=>({i,n})).filter(r=>r.n>0&&r.i!==seat&&r.i!==real)
    .sort((a,b)=>Number(b.i===own?.target)-Number(a.i===own?.target)||b.n-a.n)[0]?.i??real;
}

export function juniorLine(line:BotLine,pub:PublicState,heard?:readonly string[],turn=0) {
  // 짧고 쉬운 말은 그대로 두되, 같은 말만 되풀이하지 않게 몇 가지씩 둔다.
  const one=(...lines:string[])=>{const rest=leastHeard(lines,heard,pub.seats.map(x=>x.name??''));return rest[turn%rest.length];};
  const t=line.to!=null?pub.seats[line.to]?.name:'';
  const j=line.about!=null?pub.seats[line.about]?.name:'';
  if(t) switch(line.tag) {
    case 'accuse':case 'agree':case 'band':return one(
      t+' 님이 조금 수상해요.','저는 '+t+' 님이 걱정돼요.',t+' 님 말이 이상했어요.','혹시 '+t+' 님일까요?',
      t+' 님을 더 지켜봐요.',t+' 님이 자꾸 눈에 띄어요.','제 생각엔 '+t+' 님이에요.',t+' 님, 진짜 아니에요?',
      '왠지 '+t+' 님 같아요.',t+' 님이 뭔가 숨기는 것 같아요.',t+' 님 얘기를 더 듣고 싶어요.','저는 '+t+' 님을 의심해요.',
      t+' 님 표정이 달라졌어요!',t+' 님은 왜 조용해요?','저만 '+t+' 님이 이상해요?',t+' 님, 저는 못 믿겠어요.',
      t+' 님 쪽에 물음표를 붙일래요.','오늘은 '+t+' 님을 볼래요.',t+' 님이 제일 헷갈려요.','아까부터 '+t+' 님이 신경 쓰여요.',
      t+' 님, 다시 설명해 줘요!',t+' 님 말은 잘 모르겠어요.');
    case 'ask':return one(t+' 님은 누가 수상해요?',t+' 님 생각은 어때요?',t+' 님, 누구 같아요?',t+' 님도 한마디 해 줘요!',t+' 님은 누구를 믿어요?');
    case 'intent':return one(t+' 님을 고를래요.','저는 '+t+' 님으로 정했어요.','투표는 '+t+' 님에게 할래요.',t+' 님을 찍을 거예요.');
    case 'vote':return one(
      t+' 님에게 한 표 줬어요.','저는 '+t+' 님을 골랐어요.',t+' 님을 찍었어요!','제 표는 '+t+' 님이에요.',
      t+' 님, 미안해요. 찍었어요.','고민하다가 '+t+' 님이요.','저는 '+t+' 님이요!',t+' 님한테 투표했어요.',
      '제 생각은 '+t+' 님이에요.',t+' 님으로 정했어요.','이번엔 '+t+' 님이에요.',t+' 님 이름을 눌렀어요.',...(line.text.length<=24?[line.text]:[]));
    case 'police-mafia':return '제가 경찰이에요. '+t+' 님이 마피아예요!';
    case 'police-clear':return '제가 경찰이에요. '+t+' 님은 우리 편이에요.';
    case 'vouch':return one('저는 '+t+' 님을 믿어요.',t+' 님은 우리 편 같아요.',t+' 님은 아닌 것 같아요.',t+' 님은 착해 보여요.');
    case 'ask-vote':return one(t+' 님은 누구를 골랐어요?',t+' 님, 어제 누구 찍었어요?',t+' 님 표는 누구였어요?');
  }
  if(line.tag==='ans-vote'&&j) return '저는 '+j+' 님을 골랐어요.';
  return line.text;
}
