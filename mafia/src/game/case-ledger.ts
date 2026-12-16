import { randomFor,shuffled,type Mystery } from './casebook';

type Relation='before'|'after'|'adjacent'|'apart'|'gap'|'sameParity'|'between'|'nearer'|'earlier'|'later'|'row';
export interface Clue {kind:Relation; a:number; b:number; c?:number}
export interface Ledger {
  rows:number[];        // public contents of the anonymous register, in order
  clues:Clue[];         // one account per witness (a is the speaker)
  order:number[];       // sealed solution, never shown until solved or game over
  doubleLie:boolean;
  shift?:number; // offset of the false ordering statement from the false entry (cyclic)
  attempts:number;
  draft?:number[];
  accused?:number;
}
export function holds(clue:Clue,order:number[]) {
  const a=order.indexOf(clue.a), b=order.indexOf(clue.b), c=order.indexOf(clue.c??-1);
  switch(clue.kind) {
    case 'before':return a<b;
    case 'after':return a>b;
    case 'adjacent':return Math.abs(a-b)===1;
    case 'apart':return Math.abs(a-b)>1;
    case 'gap':return Math.abs(a-b)===2;
    case 'sameParity':return Math.abs(a-b)%2===0;
    case 'between':return (a-b)*(a-c)<0;
    case 'nearer':return Math.abs(a-b)<Math.abs(a-c);
    case 'earlier':return a<b && a<c;
    case 'later':return a>b && a>c;
    case 'row':return a===clue.b;
  }
}
export function clueText(clue:Clue,name:(seat:number)=>string) {
  const b=name(clue.b), c=clue.c!=null?name(clue.c):'';
  switch(clue.kind) {
    case 'before':return b+' 님보다 먼저 적었어요.';
    case 'after':return b+' 님보다 나중에 적었어요.';
    case 'adjacent':return '제 줄은 '+b+' 님 바로 위나 바로 아래예요.';
    case 'apart':return b+' 님과 제 줄은 붙어 있지 않아요.';
    case 'gap':return b+' 님과 제 사이엔 딱 한 명이 있어요.';
    case 'sameParity':return b+' 님과 저는 둘 다 홀수 줄이거나 둘 다 짝수 줄이에요.';
    case 'between':return '저는 '+b+' 님과 '+c+' 님 사이에 적었어요.';
    case 'nearer':return '제 줄에서 '+b+' 님 쪽이 '+c+' 님 쪽보다 더 가까워요.';
    case 'earlier':return b+' 님과 '+c+' 님 모두 저보다 뒤에 적었어요.';
    case 'later':return b+' 님과 '+c+' 님 모두 저보다 앞에 적었어요.';
    case 'row':return '제 기록은 '+(clue.b+1)+'번 줄이에요.';
  }
}

export function permutations(seats:number[]):number[][] {
  if(!seats.length) return [[]];
  return seats.flatMap((i,j)=>permutations(seats.filter((_,k)=>k!==j)).map(rest=>[i,...rest]));
}

// Public rules only. No roles, actual order, truth table or privileged answer are used to verify a theory.
export function discrepancy(rows:number[],claims:number[],order:number[]) {
  const wrong=order.filter((i,j)=>claims[i]!==rows[j]);
  return wrong.length===1?wrong[0]:-1;
}
export function falseSpeaker(order:number[],liar:number,shift=0) {
  return order[(order.indexOf(liar)+shift+order.length)%order.length];
}
export function ruleText(l:Ledger) {
  if(!l.doubleLie) return '한 명만 내용을 속였어요. 순서는 모두 사실이에요.';
  const offset=l.shift??0;
  if(!offset) return '같은 한 명이 내용과 순서를 모두 속였어요. 나머지는 사실이에요.';
  const who=offset===1?'바로 다음 줄':offset===-1?'바로 앞줄':'두 줄 뒤';
  return '내용을 속인 사람은 한 명. 장부에서 그 사람의 '+who+'에 있는 사람만 순서를 속였어요. 첫 줄과 끝 줄은 이어져요.';
}
export function fits(clues:Clue[],doubleLie:boolean,order:number[],liar:number,shift=0) {
  const falseSeat=doubleLie?falseSpeaker(order,liar,shift):-1;
  return liar!==-1 && clues.every(c=>holds(c,order)!==(c.a===falseSeat));
}
export function possibleOrders(rows:number[],claims:number[],seats:number[],clues:Clue[],doubleLie:boolean,shift=0) {
  return permutations(seats).filter(p=>fits(clues,doubleLie,p,discrepancy(rows,claims,p),shift));
}

export function buildLedger(m:Mystery,pass=0):Ledger {
  const rng=randomFor(m.plan.seed^0x52c69e1^Math.imul(pass,0x9e3779b9));
  const doubleLie=m.plan.level==='humanoid', seats=m.suspects;
  const order=shuffled(seats,rng);
  const shift=doubleLie&&seats.length>=5&&pass<4?[0,1,-1,2][Math.floor(rng()*4)]:0;
  const falseSeat=doubleLie?falseSpeaker(order,m.changed,shift):-1;
  const [common,rare,third]=shuffled([0,1,2,3,4,5],rng);
  // The changed value MUST occur elsewhere. Counting the register alone leaves multiple suspects.
  const others=shuffled(seats.filter(i=>i!==m.changed),rng);
  const pattern=doubleLie&&seats.length>=5?Math.floor(rng()*4):0;
  for(const [index,i] of others.entries()) {
    m.truth[i]=m.claims[i]=index===0||index===2&&pattern===1?rare:
      (index===1&&seats.length>=5&&pattern!==3)||(index===2&&pattern===2)?third:common;
  }
  m.truth[m.changed]=rare;
  m.claims[m.changed]=common;
  const rows=order.map(i=>m.truth[i]);
  const candidates=permutations(seats).map(p=>({p,liar:discrepancy(rows,m.claims,p)})).filter(h=>h.liar!==-1);
  const pool=seats.map(a=>{
    const list:Clue[]=[];
    for(const b of seats) if(a!==b) {
      for(const kind of ['before','after','adjacent','apart','gap'] as const) list.push({a,b,kind});
      if(doubleLie) {
        list.push({a,b,kind:'sameParity'});
        for(const c of seats) if(c!==a && c!==b)
          for(const kind of ['nearer','between','earlier','later'] as const) list.push({a,b,c,kind});
      }
    }
    return list.filter(clue=>holds(clue,order)!==(a===falseSeat));
  });
  // Discard any single clue that, with just the value counts, identifies the liar.
  // Larger boards also reward deals that require combining more than two clues.
  const viable=(draw:Clue[])=>{
    for(const h of candidates)
      if(h.liar!==m.changed && fits(draw,doubleLie,h.p,h.liar,shift)) return true;
    return false;
  };
  for(let i=0;i<pool.length;i++) {
    const keep=pool[i].filter(c=>viable([c]));
    if(keep.length) pool[i]=keep;
  }
  // Score only solvable deals. Prefer several indispensable clues, distinct relations
  // and no single testimony that alone gives away the liar.
  let best=-1, clues:Clue[]=[];
  for(let trial=0;trial<96;trial++) {
    const draw=pool.map(list=>list[Math.floor(rng()*list.length)]);
    let essential=0, unique=true;
    for(const {p,liar} of candidates) {
      const falseRow=doubleLie?falseSpeaker(p,liar,shift):-1;
      let fails=0;
      for(let i=0;i<draw.length;i++) {
        const c=draw[i];
        if(holds(c,p)===(c.a===falseRow)) {
          if(fails) {fails=-1;break;}
          fails=1<<i;
        }
      }
      if(fails===0 && p.some((v,j)=>v!==order[j])) { unique=false; break; }
      if(fails>0) essential|=fails;
    }
    if(!unique) continue;
    const kinds=new Set(draw.map(c=>c.kind)).size;
    const necessary=essential.toString(2).split('1').length-1;
    const shortcut=doubleLie && seats.length>=5 && draw.some((c,i)=>draw.slice(i+1).some(d=>!viable([c,d])));
    const score=necessary*4+kinds+Number(draw.some(c=>c.c!=null))+(shortcut?0:40);
    if(score>best) { best=score; clues=draw; }
    if(!shortcut && necessary>=seats.length-1 && kinds>=seats.length-1) break;
  }
  if(doubleLie && pass<4 && (!clues.length || (seats.length>=5 && best<40)))
    return buildLedger(m,pass+1);
  if(!clues.length) {
    // Constructive fallback. All honest entries fix their own row. The only false
    // row points to the other rare entry; exchanging those two cannot repair a value.
    clues=seats.map(a=>({kind:'row',a,b:order.indexOf(doubleLie && a===m.changed?others[0]:a)}));
  }
  return {rows,clues,order,doubleLie,shift,attempts:0};
}
