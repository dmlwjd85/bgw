import { randomFor, shuffled, type Mystery } from './casebook';
import type { GameState } from './types';

// A shared event has two valid perspectives. A grudge is a reason to doubt an accusation,
// so it changes voting weight but never serves as proof in the notebook.
const events = [
  ['멈춘 손목시계',1,'역에서 제 시계가 멎었을 때 그분이 기차를 세워 줬어요.', '역무원에게 조금만 기다려 달라고 했죠. 그 시계, 아직도 십 분 느리던가요?', '기차가 떠날 때까지 둘이 같이 있었다는 뜻이에요.'],
  ['찢어진 악보',-1,'제 악보가 찢어진 날 그분이 무대 뒤에서 나오는 걸 봤어요.', '악보를 밟은 건 맞아요. 어두운 무대에 종이가 있을 줄 누가 알았겠어요?', '그날 이후로 둘이 같이 연주한 적은 없어요.'],
  ['빗속의 강아지',1,'비가 쏟아지던 날 우리 둘이 다리 밑에서 강아지를 꺼냈어요.', '강아지가 떨고 있어서 제 외투로 감쌌어요. 집까지 같이 걸어갔죠.', '그 아이는 지금도 둘이 만나면 제일 먼저 달려와요.'],
  ['편지 한 통',-1,'부치라고 맡긴 편지가 석 달 만에 제게 돌아왔어요. 봉투는 열려 있었죠.', '주소가 틀려서 돌아온 걸 그대로 건넸어요. 열려 있던 건 저도 봤죠.', '봉투를 누가 열었는지 아직도 서로 의심하는 사이예요.'],
  ['약속한 빵 한 조각',1,'아침을 거르면 그분이 빵을 반으로 갈라 줬어요.', '빵을 하나 더 살 수도 있었죠. 전 둘이 나눠 먹는 시간이 좋았어요.', '그래서 지금도 빵을 보면 꼭 반씩 나눠 먹어요.'],
  ['사라진 상금',-1,'둘이 받은 상금을 그분이 혼자 찾아갔어요. 제 몫은 못 받았죠.', '둘이 빌린 연습실 값을 먼저 냈어요. 영수증도 보여 줬는데 아직 화가 났나 봐요.', '돈 얘기가 나오면 둘 다 목소리가 높아져요.'],
  ['비밀 정원',1,'담장 끝에 작은 정원을 만들었어요. 그분과 저만 아는 곳이죠.', '그 정원에 흰 장미를 심었어요. 번갈아 물을 주기로 약속했죠.', '서로가 남긴 물뿌리개를 보면 말없이도 다녀간 걸 알아요.'],
  ['낙찰된 그림',-1,'제게 양보하겠다고 했던 그림을 마지막 순간에 그분이 사 갔어요.', '경매장 뒤에서 손을 흔들었는데 그게 입찰이 돼 버렸어요.', '지금도 그때 든 손이 인사였는지 입찰이었는지 다퉈요.'],
  ['부엌의 작은 불',1,'냄비에서 연기가 났을 때 저부터 밖으로 데리고 나가 줬어요.', '둘 다 얼굴에 검댕이 묻어서 밖에 나와 한참 웃었어요.', '그날 이후로 서로 부엌에 혼자 두질 않아요.'],
  ['엉킨 연줄',-1,'연날리기 대회에서 제 연줄을 그분이 끊었어요. 결승 바로 전이었는데.', '맞아요. 두 줄이 얽혀서 아이들이 넘어질 뻔했거든요.', '누군가는 줄을 놓아야 했다는 게 서로 다른 생각의 시작이었죠.'],
  ['등대의 불빛',1,'안개 속에서 길을 잃었는데 그분이 등불을 세 번 흔들어 줬어요.', '세 번 흔드는 게 우리끼리 정한 신호였어요. 대답이 올 때까지 기다렸죠.', '멀리서도 서로를 알아보는 방법이 생긴 거죠.'],
  ['빌린 이름',-1,'제 이름으로 시를 발표하고 상까지 받았어요. 저한텐 한마디도 없이요.', '같이 쓴 시였어요. 이름 두 개를 썼는데 인쇄소가 한 줄을 빼먹었죠.', '둘이 같이 쓴 원고만 남아 있다면 금방 풀릴 일인데 말이에요.'],
] as const;
type Meeting={a:number;b:number;event:typeof events[number]};
const cache=new WeakMap<Mystery,Meeting[]>();
export function meetings(m:Mystery) {
  const existing=cache.get(m);
  if(existing) return existing;
  const rng=randomFor(m.plan.seed^0xd4071af);
  const order=shuffled(m.actors,rng), deck=shuffled(events,rng);
  const list=order.map((a,j)=>({a,b:order[(j+1)%order.length],event:deck[j%deck.length]}));
  cache.set(m,list);
  return list;
}
export function ties(m:Mystery,i:number) {
  return meetings(m).flatMap(({a,b,event},edge)=>i===a||i===b?[{edge,peer:i===a?b:a,event}]:[]);
}
export function lean(m:Mystery,i:number,j:number) {
  return ties(m,i).find(t=>t.peer===j)?.event[1]??0;
}
export function recollect(s:GameState,seat:number,edge:number) {
  const m=s.secret.mystery!, relation=ties(m,seat).find(t=>t.edge===edge);
  if(!relation) return;
  const {peer,event}=relation;
  const name=s.public.seats[peer].name+' 님';
  const related=m.notes.filter(n=>n.kind==='link' && n.edge===edge);
  if(related.some(n=>n.seat===seat)) return;
  const prior=related[0];
  const intro=prior?(event[1]>0?'그 이야기를 벌써 했군요. ':'잠깐만요. 제 쪽 얘기도 들어 봐요. '):'';
  const ending=m.solved && peer===m.changed?' 기록과 다른 말을 한 건 저도 마음에 걸려요.':
    event[1]>0?' 그분을 쉽게 의심하긴 어려워요.':' 그 뒤론 그분 말을 곧이곧대로 믿지 않아요.';
  return {question:prior?name+'이 말한 「'+event[0]+'」, 어떻게 기억해요?':name+'과는 어떤 사이예요?',
    text:intro+event[meetings(m)[edge].a===seat?2:3]+ending,target:peer,edge};
}
