import type { ActionResult, BotLine, GameState, PublicState } from './types';

// Everyone, including the person who placed the order, can have seen the same courier.
export const incidents = [
  ['한밤의 초대장','자정 종이 울리자 무도회가 멈췄어요. 심부름꾼이 손님 명단에서 마지막 한 장을 뜯어 갔어요.','찢어진 자리에 붉은 실 한 올이 남았어요.'],
  ['바뀐 경매품','경매 망치가 세 번 울렸어요. 심부름꾼이 진짜 목걸이를 유리 구슬로 바꿔 놓고 사라졌어요.','빈 상자에서 장미 향이 났어요.'],
  ['꺼진 촛불','저택의 촛불이 꺼지기 직전, 심부름꾼이 은촛대 아래 숨겨 둔 편지를 가져갔어요.','불이 돌아오자 식탁에는 밀랍 자국만 남았어요.'],
  ['마지막 왈츠','연주자가 마지막 음을 길게 끌던 순간, 심부름꾼이 악보 안쪽에 끼워 둔 지도를 빼 갔어요.','구겨진 악보 한 귀퉁이가 바닥에 떨어졌어요.'],
  ['빈 액자의 비밀','초상화 공개를 앞두고 심부름꾼이 그림을 말아 들고 나갔어요. 손님들은 빈 액자 앞에 모였어요.','액자 뒤에서 누군가의 서명이 지워졌어요.'],
  ['멈춘 회중시계','기념 촬영이 끝나자 심부름꾼이 탁자에 놓인 회중시계를 가져갔어요. 안에는 작은 열쇠가 들어 있었죠.','카메라에는 시곗줄만 찍혔어요.'],
  ['사라진 유언장','집사가 서류를 읽으려는 순간 심부름꾼이 원본을 집어 들고 나갔어요. 남은 건 백지 한 장뿐이에요.','탁자 위 잉크는 아직 마르지 않았어요.'],
  ['오르골의 암호','뚜껑을 열어도 노래가 나오지 않아요. 심부름꾼이 오르골 속 암호가 새겨진 원통을 가져갔어요.','바닥에 작은 톱니바퀴가 굴러다녔어요.'],
] as const;
// The clues share one timeline. A second question can establish WHEN the witness saw the courier.
const moments=[
 ['자정 종이 울리기 직전','첫 번째 종소리가 울릴 때','마지막 종소리가 잦아든 뒤'],
 ['경매가 끝나기 전','망치가 세 번 울릴 때','목걸이가 바뀐 걸 알아챈 뒤'],
 ['촛불이 아직 밝을 때','촛불이 흔들리기 시작할 때','다시 불이 켜진 뒤'],
 ['마지막 곡이 시작되기 전','마지막 음이 길게 울릴 때','박수가 끝난 뒤'],
 ['초상화가 공개되기 전','그림을 가린 천이 내려갈 때','사람들이 빈 액자에 몰린 뒤'],
 ['기념사진을 찍으러 모일 때','사진기에서 섬광이 터질 때','사진 촬영이 끝난 뒤'],
 ['집사가 탁자를 정리할 때','집사가 서류를 펼치던 순간','집사가 백지를 들어 보인 뒤'],
 ['오르골을 꺼내기 직전','오르골의 뚜껑이 열릴 때','누군가 톱니바퀴를 주운 뒤'],
] as const;
const stages=[0,0,1,1,2,0,1,1,2,2,0,1,0,2,2];
export const moment=(c:Incident,view:number)=>moments[c.story][stages[view]];
export const premise='마피아 한 명이 시킨 일이에요. 그 심부름꾼을 누가 보냈을까요?';
export const features=[
  {label:'가면',trail:4,items:['여우','고양이','토끼','부엉이','백조','나비']},
  {label:'리본',trail:2,items:['금빛','은빛','보라','빨강','초록','파랑']},
  {label:'봉인',trail:5,items:['열쇠','초승달','깃털','장미','왕관','닻']},
];
// Parallel accounts of one journey. No fixed line or vantage point belongs to a particular role.
const perspectives=[
  ['현관 거울','외투를 맡기다 거울 속 심부름꾼과 눈이 마주쳤어요.','거울에 얼굴이 다 비쳤어요.'],
  ['계단 난간','계단에서 부채를 떨어뜨렸어요. 그 사람이 고개를 들었죠.','난간 바로 아래라 눈 주위 장식까지 봤어요.'],
  ['복도 창가','창문을 닫다가 심부름꾼이 가면을 고쳐 쓰는 걸 봤어요.','창에 비친 옆모습을 한참 봤어요.'],
  ['연회장 입구','휘장이 얼굴에 걸렸는지 그 사람이 잠깐 멈췄어요.','제가 휘장을 걷어 줬어요. 바로 눈앞이었죠.'],
  ['마차 앞','돌아가는 마차에서 그 사람이 마지막으로 얼굴을 내밀었어요.','마차 등이 얼굴을 환하게 비췄어요.'],
  ['옷걸이 옆','심부름꾼의 소매가 옷걸이에 걸렸어요. 제가 풀어 줬죠.','매듭을 손으로 직접 만졌어요.'],
  ['피아노 옆','악보를 넘기다 건반 위로 심부름꾼의 소매가 스쳤어요.','흰 건반 위여서 색이 또렷했어요.'],
  ['찻상 앞','심부름꾼이 찻잔을 넘어뜨려 제가 손수건을 건넸어요.','젖은 소매 끝에 묶인 걸 봤어요.'],
  ['화랑 모퉁이','사람들을 비켜 가며 그 사람이 한쪽 팔을 들었어요.','그림을 비추던 조명 바로 밑을 지나갔어요.'],
  ['정원 출구','바람에 문이 닫히려는데 심부름꾼이 팔로 막았어요.','문틈에 낀 리본 끝이 한참 나부꼈어요.'],
  ['안내 데스크','심부름꾼이 입장하려고 의뢰 봉투를 들어 보였어요.','봉투 뒷면의 밀랍 자국을 정면으로 봤어요.'],
  ['벽난로 앞','그 사람이 봉투를 떨어뜨렸다 급히 주웠어요.','불빛에 밀랍 무늬가 볼록하게 솟아 보였어요.'],
  ['꽃병 뒤','꽃을 다듬다가 꽃병 옆에 세워 둔 의뢰 봉투를 봤어요.','꽃병을 옮기면서 봉투가 제 쪽으로 넘어졌어요.'],
  ['집사의 책상','집사가 심부름꾼의 의뢰 봉투에 종이를 대고 탁본을 떴어요.','종이 위로 무늬가 떠오르는 걸 봤어요.'],
  ['뒷문 경비석','나가는 심부름꾼이 경비에게 의뢰 봉투를 내밀었어요.','경비가 돋보기로 무늬를 확인할 때 옆에 있었어요.'],
] as const;
export const viewpoint=(view:number)=>perspectives[view];
export const axisOf=(view:number)=>Math.floor(view/5);
export type MemoryCard={view:number; value:number};
export type Testimony={kind:'tell'|'ask'|'oppose'|'answer';seat:number;day:number;to?:number;view:number;value:number;text:string};
type Guest={seat:number;known:number;bits:number};
export type Incident={
  story:number; token:number; assets:number[]; guests:Guest[]; log?:Testimony[];
  reveal?:{sender:number;truth:number};
};
export type Backstage={sender:number;truth:number;cards:Record<string,MemoryCard>};
type Rng=()=>number;
function shuffle<T>(rows:T[],rng:Rng) {
  const copy=rows.slice();
  for(let i=copy.length-1;i>0;i--) {
    const j=Math.floor(rng()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}
const bits=[0,1,2,3,4,5,6,7];
const axes=[0,1,2];
export const bit=(code:number,axis:number)=>(code>>axis)&1;
export const compatible=(guest:Guest,code:number)=>((guest.bits^code)&guest.known)===0;
export const asset=(c:Incident,axis:number,value:number)=>c.assets[axis*2+value];
export const detail=(c:Incident,axis:number,value:number)=>features[axis].items[asset(c,axis,value)]+' '+features[axis].label;
export function candidates(c:Incident,values:number[]) {
  return c.guests.filter(g=>axes.every(a=>values[a]==null||values[a]<0||!bit(g.known,a)||bit(g.bits,a)===values[a]));
}

// Construct the public book BEFORE choosing a sender. Even if everybody tells
// the truth, every possible combination must fit at least two guest orders.
function register(seats:number[],order:number[],rng:Rng) {
  const guests=shuffle(seats,rng).map((seat,i)=>{
    const axis=order[Math.floor(i/2)%order.length];
    return {seat,known:1<<axis,bits:(i%2)<<axis};
  });
  for(const g of shuffle(guests,rng)) for(const a of shuffle(order,rng)){
    if(bit(g.known,a)) continue;
    const before={...g};
    g.known|=1<<a;
    g.bits|=Number(rng()<.5)<<a;
    if(bits.some(code=>guests.filter(r=>compatible(r,code)).length<2)) Object.assign(g,before);
  }
  return guests.sort((a,b)=>a.seat-b.seat);
}
export function startIncident(s:GameState,seats:number[],rng:Rng,last?:number) {
  if(s.public.config.soloLevel||s.public.config.slips||!s.public.config.witness||seats.length<4) return;
  const order=shuffle(axes,rng).slice(0,seats.length<6?2:3);
  const guests=register(seats,order,rng);
  const story=shuffle(incidents.map((_,i)=>i).filter(i=>i!==last),rng)[0];
  const assets=features.flatMap(f=>shuffle(f.items.map((_,i)=>i),rng).slice(0,2));
  s.public.incident={story,guests,assets,token:Math.floor(rng()*100)};
  const sender=shuffle(seats.filter(i=>s.secret.roles[i]==='mafia'),rng)[0];
  const truth=shuffle(bits.filter(code=>compatible(guests.find(g=>g.seat===sender)!,code)),rng)[0];
  const pools=axes.map(a=>shuffle([0,1,2,3,4].map(n=>a*5+n),rng));
  const cards:Backstage['cards']={};
  shuffle(seats,rng).forEach((seat,i)=>{
    const axis=order[i%order.length];
    cards['s'+seat]={view:pools[axis].pop()!,value:bit(truth,axis)};
  });
  s.secret.backstage={sender,truth,cards};
}
export function restoreIncident(c:Incident|undefined) {
  if(!c) return;
  c.guests=Object.values(c.guests);
  c.assets=Object.values(c.assets);
  if(c.log) c.log=Object.values(c.log);
}
export const activeAxes=(c:Incident)=>axes.filter(a=>c.guests.some(g=>bit(g.known,a)));
export const statements=(c:Incident)=>(c.log??[]).filter(l=>l.kind==='tell'||l.kind==='oppose'||l.kind==='answer');
export const latest=(c:Incident,seat:number)=>statements(c).reverse().find(l=>l.seat===seat);
export const questioned=(c:Incident,seat:number,day:number)=>c.log?.find(l=>l.day===day&&l.to===seat&&(l.kind==='ask'||l.kind==='oppose'));
export const asked=(c:Incident,seat:number,day:number)=>c.log?.some(l=>l.day===day&&l.seat===seat&&(l.kind==='ask'||l.kind==='oppose'));
export function pending(c:Incident,seat:number,day:number){
  if(c.log?.some(l=>l.day===day&&l.seat===seat&&l.kind==='answer')) return;
  return questioned(c,seat,day);
}
export const canSpeak=(p:PublicState,seat:number)=>p.phase==='day'&&p.seats[seat]?.joined&&p.seats[seat]?.alive&&!p.blackout&&!p.revenge;
// The existing reveal channel carries a round/day key and a small bounded choice.
// The host supplies the actual perspective, attribution, message text and time.
export const incidentKey=(c:Incident,day:number)=>(c.token+day)%100;
export const sayChoice=(v:number)=>v;
export const answerChoice=(v:number)=>2+v;
export const askChoice=(to:number)=>4+to;
export const opposeChoice=(to:number)=>19+to;
export function testify(s:GameState,seat:number,id:number,choice:number,now:number):ActionResult {
  const p=s.public,c=p.incident,card=s.secret.backstage?.cards['s'+seat];
  const reject=(error:string)=>({state:s,error});
  if(!c||!card||!canSpeak(p,seat)||id!==incidentKey(c,p.day)) return reject('이번 낮 토론에만 증언할 수 있어요.');
  if(!Number.isInteger(choice)||choice<0||choice>33) return reject('증언을 다시 골라 주세요.');
  const {view}=card,axis=axisOf(view),[place,experience,reason]=viewpoint(view);
  const mine=latest(c,seat);
  const name=(i:number)=>p.seats[i].name+' 님';
  const day=p.day;
  let line:Testimony;
  if(choice<2){
    if(mine) return reject('이미 증언했어요. 질문을 받으면 정정할 수 있어요.');
    line={seat,view,day,kind:'tell',value:choice,text:place+'에서 봤어요. '+experience+' '+detail(c,axis,choice)+'이었어요.'};
  } else if(choice<4) {
    const q=pending(c,seat,day);
    if(!mine||!q||q.to!==seat) return reject('답을 기다리는 질문이 없어요.');
    const value=choice-2;
    line={seat,view,day,to:q.seat,kind:'answer',value,text:name(q.seat)+', '+moment(c,view)+'에 봤어요. '+reason+' '+
      (mine.value===value?'제가 말한 ':'다시 생각해 보니 ')+detail(c,axis,value)+(mine.value===value?'이 맞아요.':'으로 정정할게요.')};
  } else {
    const counter=choice>=19;
    const to=choice-(counter?19:4);
    const other=latest(c,to);
    if(!other||seat===to||!p.seats[to]?.alive) return reject('증언한 다른 사람을 골라 주세요.');
    if(asked(c,seat,day)||questioned(c,to,day)) return reject('질문은 한 사람당 하루에 한 번씩 주고받아요.');
    if(counter) {
      if(axisOf(other.view)!==axis || mine?.value===other.value) return reject('같은 단서에 대해 서로 다른 기억이 있어야 해요.');
      const value=1-other.value;
      line={seat,view,to,day,kind:'oppose',value,text:name(to)+', '+detail(c,axis,other.value)+'이라고요? '+(mine?reason:experience)+' 제가 본 건 '+detail(c,axis,value)+'이었어요.'};
    } else {
      const a=axisOf(other.view),label=detail(c,a,other.value);
      const previous=statements(c).find(l=>l.seat===to&&l.value!==other.value);
      const conflict=statements(c).find(l=>l.seat!==to&&axisOf(l.view)===a&&l.value!==other.value&&latest(c,l.seat)===l);
      const question=previous?'아까는 '+detail(c,a,previous.value)+'이라고 했는데 지금은 '+label+'이라고요? 정확히 언제 봤죠?':
        conflict?name(conflict.seat)+'은 '+detail(c,a,conflict.value)+'이라고 했어요. '+label+'을 어떻게 확인했어요?':
        viewpoint(other.view)[0]+'에서 '+label+'을 어떻게 확인했어요?';
      line={seat,view:other.view,to,day,kind:'ask',value:other.value,text:name(to)+', '+question};
    }
  }
  const bot:BotLine={seat,at:now,key:'day:'+day,tag:'witness-'+line.kind,text:line.text,...(line.to!=null?{to:line.to}:{})};
  return {state:{...s,public:{...p,incident:{...c,log:[...(c.log??[]),line]},botTalk:[...(p.botTalk??[]),bot].slice(-80)}}};
}

// AI participants hear only the public statements plus their own private memory.
// A bluff is the same action for a human or a bot. Backing down keeps the first claim on record.
export function witnessTurn(s:GameState,seat:number,now:number,rng:Rng):GameState {
  const p=s.public,c=p.incident,card=s.secret.backstage?.cards['s'+seat];
  if(!c||!card||!canSpeak(p,seat)) return s;
  const mine=latest(c,seat),mafia=s.secret.roles[seat]==='mafia';
  const submit=(choice:number)=>testify(s,seat,incidentKey(c,p.day),choice,now).state;
  if(mine&&pending(c,seat,p.day))
    return submit(answerChoice(mine.value!==card.value&&rng()<.52?card.value:mine.value));
  const clash=statements(c).reverse().find(l=>l.seat!==seat&&p.seats[l.seat]?.alive&&
    axisOf(l.view)===axisOf(card.view)&&l.value!==(mine?.value??card.value)&&
    latest(c,l.seat)===l&&!questioned(c,l.seat,p.day));
  if(clash&&!asked(c,seat,p.day)&&rng()<.65) return submit(opposeChoice(clash.seat));
  if(!mine){
    const other=statements(c).find(l=>axisOf(l.view)===axisOf(card.view));
    // Bluff less when someone else already corroborates the observation.
    return submit(sayChoice(mafia&&rng()<(other?.value===card.value ? .13 : .38)?1-card.value:card.value));
  }
  if(!asked(c,seat,p.day)&&rng()<.14) {
    const guest=statements(c).reverse().find(l=>l.seat!==seat&&p.seats[l.seat].alive&&!questioned(c,l.seat,p.day));
    if(guest) return submit(askChoice(guest.seat));
  }
  return s;
}
export function witnessSuspicion(s:GameState,seat:number,target:number) {
  const c=s.public.incident,card=s.secret.backstage?.cards['s'+seat];
  if(!c||!card) return 0;
  const claim=latest(c,target);
  let weight=0;
  if(claim) {
    if(axisOf(claim.view)===axisOf(card.view)&&card.value!==claim.value) weight+=3;
    if(statements(c).some(l=>l.seat===target&&l.value!==claim.value)) weight+=1.5;
  }
  const me=axisOf(card.view);
  const guest=c.guests.find(g=>g.seat===target);
  if(guest&&bit(guest.known,me)&&bit(guest.bits,me)===card.value) weight+=.8;
  return weight;
}
