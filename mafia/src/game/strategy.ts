import { charge, currentHearing,challengeWeight } from './hearing';
import { leastHeard } from './line-memory';
import { conflictOf } from './claims';
import { privateFindings,reversal } from './case-memory';
import type { GameState } from './types';
import type { TalkOut } from './bots';

const cover=[
  ['종이 울릴 때 복도에서 라벨이 떨어진 봉투를 함께 주웠어요.','떨어진 봉투에 풀이 묻어 있었죠. 저도 그 자리에 있었어요.'],
  ['창가에서 깨진 잔을 같이 치웠어요. 손수건을 빌려줬죠.','그 손수건에 포도즙이 묻었어요. 같이 치운 게 맞아요.'],
  ['복도에서 같이 멈춘 시계를 봤어요. 분침이 6에 있었죠.','분침이 아래로 향해 있었죠. 그 시계를 저도 봤어요.'],
  ['계단에 쏟아진 단추를 세고 있었어요. 한 개가 모자랐죠.','마지막 단추는 난간 아래 굴러갔어요. 같이 찾던 중이었죠.'],
  ['현관에서 비에 젖은 외투를 함께 옮겼죠. 주머니가 무거웠어요.','그 외투에서 물이 떨어졌죠. 주머니 안에는 열쇠가 있었어요.'],
  ['서재에서 넘어진 책을 같이 꽂았어요. 한 권이 거꾸로였죠.','거꾸로 꽂힌 책은 빨간 표지였어요. 제가 바로잡았죠.'],
  ['부엌에서 넘친 우유를 함께 닦았어요. 고양이가 보고 있었죠.','그 고양이가 우유를 밟고 갔잖아요. 발자국까지 같이 닦았어요.'],
  ['피아노 뚜껑이 닫힐 때 둘 다 깜짝 놀랐어요. 온실 옆이었죠.','저도 그 소리에 놀라 화분을 놓칠 뻔했어요. 같이 있었던 게 맞아요.'],
  ['꺼진 촛불을 다시 켜고 있었어요. 성냥이 두 개비 남았죠.','성냥 하나는 부러졌어요. 마지막 한 개비로 켰잖아요.'],
  ['다락에서 떨어진 모자 상자를 같이 받았어요. 꽤 가벼웠죠.','상자가 비어 있어서 가벼웠던 거예요. 둘이 웃었잖아요.'],
  ['액자가 비뚤어져서 둘이 바로 걸었어요. 못이 헐거웠죠.','그 못을 제가 손으로 눌러 박았어요. 액자는 저도 봤어요.'],
  ['식당에서 접시를 세고 있었어요. 열두 장이었죠.','한 장은 이가 빠져 있었어요. 접시를 센 건 둘이 같이였어요.'],
  ['지도를 펼쳐 놓고 길을 찾았어요. 모서리가 찢어져 있었죠.','찢어진 모서리는 제가 주웠어요. 지도는 같이 봤고요.'],
  ['창문이 덜컹거려서 같이 걸쇠를 잠갔어요. 바람이 셌죠.','걸쇠가 뻑뻑해서 둘이 같이 당겼어요. 손이 시렸잖아요.'],
];

// This score can only use the public record, plus what the voter did or witnessed.
// A receipt refutes a specific accusation. It never erases a police finding.
export function pressure(s:GameState,voter:number,target:number) {
  const m=s.secret.mystery!,h=currentHearing(s);
  const trust=s.public.trust?.[target]??50;
  let w=0;
  if(target===0&&h) {
    const prior=m.hearings!.filter(r=>r.day<h.day).slice(-2);
    w+=prior.reduce((a,r)=>a+(r.result==='proved'?-1.2:r.result==='failed'?2:1),0);
    // An independently corroborated alibi counts more with the accuser than
    // with someone already disputing a separate role or vote claim.
    const separate=!!conflictOf(s.public,0)||m.history?.some(r=>r.day===h.day&&r.seat===voter&&r.to===0&&['police-mafia','catch','audit'].includes(r.tag??''));
    const hostile=s.secret.roles[voter]==='mafia';
    if(h.result==='proved') {
      // A mafia voter may still try to discredit a persuasive rival.
      if(!separate) w+=hostile?1.8:voter===h.accuser?-4:-0.9;
    } else {
      // 첫날은 익히는 날이다. 반박하지 못해도 바로 쫓겨날 만큼은 아니다.
      const first=h.day===1;
      w+=h.result==='failed'?(first?6:10):(first?2:5)+(voter===h.accuser?(first?1:3):0);
    }
    if(trust<50||(!separate&&!hostile)) w+=Math.max(-1.5,Math.min(5,(50-trust)/12));
    if(m.solved&&!separate&&!hostile) w-=2;
  }
  if(h?.rebuttal===target) w+=challengeWeight(s,target);
  const flip=reversal(s,target);
  if(flip&&s.public.seats[flip.seat].alive) w+=flip.now===s.public.day?2.5:1;
  const log=m.history??[];
  // Two people vouching only for each other are a single source, not two.
  const aid=log.filter(l=>l.day===s.public.day&&l.to===target&&l.tag==='alibi');
  for(const line of aid) {
    const mutual=log.some(r=>r.day===line.day&&r.seat===target&&r.to===line.seat&&r.tag==='alibi');
    w+=mutual?(m.voices[voter]%2===0?2:-.4):-1.2;
  }
  return w;
}

export function strategyLine(s:GameState,seat:number,rng:()=>number):TalkOut|undefined {
  const m=s.secret.mystery!, pub=s.public, h=currentHearing(s);
  const history=m.history??[], today=history.filter(r=>r.day===pub.day);
  const said=(tag:string,by=seat)=>today.some(r=>r.seat===by&&r.tag===tag);
  const name=(i:number)=>pub.seats[i].name+' 님';
  const fresh=(lines:string[])=>{const rest=leastHeard(lines,s.secret.heard,pub.seats.map(x=>x.name??''));return rest[Math.floor(rng()*rest.length)];};
  const doubted=(who:string)=>fresh([
    who+', 저도 의심을 거두지 않겠어요. 혼자 있던 시간은 누가 확인해 주죠?',
    who+'을 감싸 주고 싶었지만, 빈 시간이 너무 길어요.',
    who+', 아까 어디 있었는지 다시 말해 줄래요? 저는 못 봤거든요.',
    '친하다고 봐줄 수는 없어요. '+who+'도 설명해야 해요.',
    who+' 혼자 있던 시간이 마음에 걸려요. 본 사람 있어요?',
    '저는 '+who+'과 계속 같이 있지는 않았어요. 그건 말해 둘게요.',
    who+', 이번에는 저도 편들어 줄 수가 없네요.',
    who+'의 말만으로는 부족해요. 같이 있던 사람이 필요해요.',
  ]);
  const vouched=(who:string)=>fresh([
    who+' 말은 제가 확인해 줄게요. ',who+'은 혼자가 아니었어요. ','그때 '+who+'과 같이 있었어요. ',
    who+'을 의심하기 전에 들어 봐요. ',who+' 이야기라면 제가 알아요. ','증인이 필요하면 저예요. '+who+'과 있었거든요. ',
  ]);
  const findings=privateFindings(s,seat);
  if(h&&seat===h.accuser&&!said('inquiry')&&!h.result&&!findings.clear.has(0))
    return {tag:'inquiry',to:0,text:charge(s,h)};
  if(h?.result&&!today.some(l=>l.tag==='verdict')&&(seat===h.accuser||!pub.seats[h.accuser].alive||rng()<.32))
    return {tag:'verdict',to:0,text:h.result==='failed'
      ?name(0)+', 그 세 장으로는 지금 내놓은 답을 증명할 수 없어요. 이대로는 믿기 어렵군요.'
      :name(0)+', 기록의 이름은 잘못됐군요. 그 의심은 거두겠어요. 직업은 별개예요.'};
  const flipped=[0,...m.actors].find(i=>i!==seat&&pub.seats[i].alive&&!findings.clear.has(i)&&
    reversal(s,i)&&!today.some(r=>r.to===i&&r.tag==='recall'));
  if(flipped!=null&&rng()<.55) {
    const f=reversal(s,flipped)!;
    return {tag:'recall',to:flipped,about:f.seat,text:name(flipped)+', '+f.prior+'일차에 '+name(f.seat)+'을 '+
      (f.backed?'감쌌는데 '+f.now+'일차엔 의심했죠.':'의심했는데 '+f.now+'일차엔 감쌌죠.')+' 어떤 증거가 생겼어요?'};
  }
  if(said('alibi')||said('distance')||findings.found.length) return;
  const mafia=s.secret.roles[seat]==='mafia';
  const allies=m.actors.filter(i=>i!==seat&&pub.seats[i].alive&&!findings.found.includes(i));
  const pact=today.find(l=>l.tag==='alibi'&&l.to===seat&&pub.seats[l.seat].alive);
  // Mafia coordinate using only their own team. Civilians can vouch for a
  // contact too, so neither an alibi nor a challenge is a role announcement.
  const partner=mafia?allies.find(i=>s.secret.roles[i]==='mafia'):undefined;
  const motif=cover[(m.plan.seed%cover.length+pub.day)%cover.length];
  if(partner!=null) {
    const marks=pub.suspectCounts?.[partner]??0;
    const exposed=marks>=2||today.some(l=>l.to===partner&&l.tag==='police-mafia')||h?.rebuttal===partner;
    const prior=history.find(l=>l.seat===seat&&l.to===partner&&l.tag==='alibi'&&l.day!==pub.day);
    if(exposed||((m.plan.seed+seat+pub.day)%5===0&&!pact)) return {
      tag:'distance',to:partner,suspect:partner,text:(prior?prior.day+'일차엔 함께 있었다고 했지만 지금은 달라요. ':'')+
        doubted(name(partner))};
    if(said('distance',partner)||(!pact&&rng()>.6)) return;
    return {tag:'alibi',to:partner,text:vouched(name(partner))+motif[Number(pact?.seat===partner)]};
  }
  // A separate, real meeting can produce equally detailed testimony.
  // Voters cannot distinguish an invented pair simply by its writing style.
  if(!mafia) {
    const paired=allies.find(i=>i===m.actors[m.actors.indexOf(seat)^1]);
    if(paired!=null&&(pub.suspectCounts?.[paired]??0)>=2&&rng()<.22&&!findings.clear.has(paired))
      return {tag:'distance',to:paired,suspect:paired,text:doubted(name(paired))};
    if(paired!=null&&!said('distance',paired)&&(pact?.seat===paired||(!pact&&rng()<.15))) {
      const event=cover[(m.plan.seed+pub.day+1+Math.floor(m.actors.indexOf(seat)/2))%cover.length];
      const answer=pact?.seat===paired;
      if(!answer||pact?.text.endsWith(event[0]))
        return {tag:'alibi',to:paired,text:vouched(name(paired))+event[Number(answer)]};
    }
  }
  if(!mafia && rng()<.24) {
    const other=allies.find(i=>today.some(l=>l.seat===i&&l.tag==='alibi'&&l.to===seat))
      ??allies.find(i=>today.some(l=>l.seat===i&&l.tag==='intent'));
    if(other!=null) return {tag:'alibi',to:other,text:name(other)+'의 말은 일단 믿어 볼게요. 그래도 표를 정하기 전에 기록부터 볼게요.'};
  }
}

// Break ranks only if the player could already see a partner is under
// substantial pressure. A directive, if present, still takes precedence.
export function abandonAlly(s:GameState,seat:number,pool:number[]) {
  const m=s.secret.mystery!;
  return pool.find(i=>s.secret.roles[i]==='mafia'&&
    (s.public.suspectCounts?.[i]??0)>=2&&
    m.history?.some(r=>r.day===s.public.day&&r.seat===seat&&r.tag==='distance'&&r.to===i));
}
