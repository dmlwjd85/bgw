import { randomFor,shuffled,type Mystery } from './casebook';

// A witness signed an old note with a logic puzzle. The roster is chosen without
// consulting roles or the current living seats. Each row describes a set of writers.
type Row={names:number[];exclude:boolean};
export const matches=(row:Row,seat:number)=>row.names.includes(seat)!==row.exclude;

export function signature(m:Mystery) {
  if(!m.ledger||m.actors.length<5||m.plan.chapter!==m.trail) return;
  const rng=randomFor(m.plan.seed^0xac7229f1^Math.imul(m.plan.chapter,1501));
  const deep=m.ledger.doubleLie;
  const seats=shuffled(m.actors.filter(i=>i!==m.changed),rng).slice(0,deep?5:4);
  const claims:Row[]=[];
  for(const [j,a] of seats.entries()) {
    for(const exclude of [true,false]) {
      if(!deep) claims.push({names:[a],exclude});
      for(const b of seats.slice(j+1)) claims.push({names:[a,b],exclude});
    }
  }
  // Exclude repeated or equivalent statements and accidental ties. Count possible
  // authors directly so no hidden information is needed to verify the signature.
  for(let pass=0;pass<48;pass++) {
    const rows=shuffled(claims,rng).slice(0,deep?6:4);
    const masks=rows.map(r=>seats.map(i=>Number(matches(r,i))).join(''));
    if(new Set(masks).size!==rows.length) continue;
    const columns=seats.map(i=>rows.map(r=>Number(matches(r,i))).join(''));
    if(new Set(columns).size!==seats.length) continue;
    const counts=columns.map(bits=>bits.split('1').length-1);
    const writer=shuffled(seats,rng).find((i)=>{
      const count=counts[seats.indexOf(i)];
      return count>=(deep?2:1) && count<=rows.length-(deep?2:1) && counts.indexOf(count)===counts.lastIndexOf(count);
    });
    if(writer!=null) return {seats,rows,writer,required:counts[seats.indexOf(writer)]};
  }
  // Four matching counts 1/2/2/3. The fifth (if present) has zero.
  const [a,b,c,d]=shuffled(seats,rng);
  const rows=shuffled([[a,d],[b,c],[b,d],[c,d]],rng).map(names=>({names,exclude:false}));
  return {seats,rows,writer:a,required:1};
}

// This is a historical note, even if its writer has since left the table.
const pages = [
  '종이에 이름이 찍히는 소리가 났어요. 그 사람이 빈 의자에 봉투를 놓고 한참을 기다리더군요.',
  '집사가 쪽지를 읽고 왼손 장갑을 벗었어요. 그리고 누군가에게 고개를 끄덕였죠.',
  '진열장 앞의 사람이 두 배지의 번호를 번갈아 읽었어요. 하나를 주머니에 넣으려다 말았죠.',
  '초상화가 기우는 순간 안에서 쇠붙이가 달칵거렸어요. 금고 문이 열리는 소리였어요.',
  '오르골 노래가 끝났을 때, 한 사람은 약속장을 두 조각으로 나눠 다른 봉투에 넣었어요.',
  '봉투를 건넨 사람이 불을 꺼 봐도 되냐고 물었어요. 벽 너머에서 가볍게 두 번 답이 왔어요.',
  '바람이 하나도 없는데 젖은 발자국 앞의 벽지가 들렸어요. 안에서 누가 벽을 민 거예요.',
  '한 사람이 창밖을 한 번 보더니 식탁을 한 바퀴 돌았어요. 이름표 하나를 뒤집고서야 자리에 앉았죠.',
  '목소리가 끊긴 바로 그 순간, 누군가 유난히 큰 소리로 박수를 쳤어요. 흠집을 감추려던 걸까요?',
  '유언장을 읽던 사람이 마지막 장에서 멈췄어요. 한참을 망설이다가 그 장만 접어 옷 안에 넣었죠.',
] as const;
export const witnessPage=(m:Mystery)=>pages[m.plan.chapter];
