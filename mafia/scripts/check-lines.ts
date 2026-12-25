// npm run check:lines -- 20 normal,easy : 한 학생이 이어서 여러 판 할 때 이미 들은 말의 비율.
import {signature} from '../src/game/case-witness';
import {episode} from '../src/game/reconstruction';
import {addBot,runBots} from '../src/game/bots';
import {applyRecommendation,setSeatReady,joinSeat,createRoom,tick,applyPlayerAction} from '../src/game/engine';
import {startCase,investigate} from '../src/game/investigate';
import {randomFor,makePlan} from '../src/game/casebook';
import {levelKeys,levels} from '../src/game/solo-level';
import {sayOptions,applyHumanSay} from '../src/game/chat';
import {NIGHT_CONFIRM_TARGET} from '../src/game/night';
import {privateFindings} from '../src/game/case-memory';
import {lineShape} from '../src/game/line-memory';
import type {GameState} from '../src/game/types';

const rounds=Number(process.argv[2]??10);
const picked=(process.argv[3]??'easy,normal,hard,humanoid').split(',');const students=Number(process.argv[4]??3);const quantum=1000;const perTag=process.env.TAGS;
const epoch=1770000000000;
const distinct=new Set<string>();
const output={finished:0,lines:0,interviews:0,ballots:0,episodes:0,writers:0};
/** 이름과 말버릇을 떼고 남은 말의 뼈대. */
const template=lineShape;
function solve(s:GameState,t:number) {
  const m=s.secret.mystery!,l=m.ledger;
  if(l){
    for(const seat of m.suspects) s=investigate(s,{kind:'where',seat},t);
    s=investigate(s,{kind:'restore',order:l.order,liar:m.changed},t);
  } else {
    s=investigate(s,{kind:'where',seat:m.changed},t);
    s=investigate(s,{kind:'record',seat:m.witness[m.changed]},t);
    s=investigate(s,{kind:'compare',left:0,right:1},t);
  }
  if(!s.secret.mystery?.solved) throw Error('Valid proof rejected');
  const right=episode(m).correct;
  s=investigate(s,{kind:'deduce',choice:right},t);
  if(!s.secret.mystery?.reconstruction?.complete) throw Error('Valid deduction rejected');
  output.episodes++;
  const note=signature(m);
  if(note) {
    s=investigate(s,{kind:'writer',seat:note.writer},t);
    if(!s.secret.mystery?.signature?.identified) throw Error('Valid writer rejected');
    output.writers++;
  }
  return s;
}
let memory:string[]=[];const heard=new Map<string,number>();let total=0,again=0,late=0,lateAgain=0,inGame=0;
const tags=new Map<string,[number,number]>(),repeated=new Map<string,number>();
for(const level of levelKeys.filter(l=>picked.includes(l))) for(let st=0;st<students;st++) {
  heard.clear();memory=[];if(!st){total=again=late=lateAgain=inGame=0;tags.clear();repeated.clear();}
  const start=Date.now();
  for(let k=0;k<rounds;k++) {
    const seed=(Math.imul(k+1+st*1000,2654435761)^0x3e802)>>>0;const now=new Set<string>();
    const rng=randomFor(seed^72);
    Math.random=rng;
    let s=setSeatReady(joinSeat(createRoom('7359'),0,'me',k%2?'별하늘':'하늘').state,0,true).state;
    for(let i=0;i<levels[level].bots;i++) s=addBot(s).state;
    s=startCase(applyRecommendation(s).state,{...makePlan('quick',0,'20261216',seed),level},epoch,'test').state;
    if(!process.env.NOMEM)s.secret.heard=memory;
    const m=s.secret.mystery!;
    let prev='',phaseAt=epoch,t=epoch,lastAction=0,dayAsked=0;
    const fail=(reason:string)=>{throw Error(JSON.stringify({level,k,seed,reason,phase:s.public.phase,day:s.public.day,tail:s.public.botTalk.slice(-3)}))};
    if(m.trail!==m.plan.chapter) fail('Disjoint scene');
    for(let step=0;step<3600000/quantum && s.public.phase!=='ended';step++) {
      t+=quantum;
      const p=s.public, key=p.phase+p.day+!!p.runoff;
      if(key!==prev){prev=key;phaseAt=t}
      const elapsed=t-phaseAt;
      if(p.seats[0].alive && elapsed>=1500){
        if(p.phase==='day'&&!p.blackout) {
          if(!s.secret.mystery!.solved&&k%2===0&&p.day===1&&elapsed>11500) s=solve(s,t);
          else if(elapsed>8000&&p.day!==dayAsked&&p.day>1) {
            dayAsked=p.day;
            for(const i of m.actors.filter(i=>p.seats[i].alive)) {
              if(k%3!==0&&level!=='easy')s=investigate(s,{kind:'vote',seat:i},t);
              if(s.secret.roles[i]!=='police'||level==='easy')continue;
              const {clear,found}=privateFindings(s,i);
              const answer=investigate(s,{kind:'suspect',seat:i},t).secret.mystery!.notes.at(-1);
              output.interviews++;
              if(answer?.target!=null && (clear.has(answer.target)||found.length&&!found.includes(answer.target))) fail('Interview contradicts investigation');
            }
          } else if(k%4!==0&&elapsed>17000&&t-lastAction>24000&&elapsed<61000) {
            const options=sayOptions(p,0,{mark:s.secret.suspects[0]});
            if(options.length)s=applyHumanSay(s,0,options[0],t).state;
            lastAction=t;
          }
          if(elapsed>65000&&!p.nextReady?.[0])s=setSeatReady(s,0,true).state;
        } else if(p.phase==='vote'&&!s.secret.votes[0]) {
          const target=m.actors.filter(i=>p.seats[i].alive&&(!p.runoff||p.runoff.cands.includes(i)))
            .sort((a,b)=>(p.suspectCounts?.[b]??0)-(p.suspectCounts?.[a]??0))[0]??p.runoff?.cands[0];
          if(target!=null)s=applyPlayerAction(s,{type:'vote',seat:0,target},t).state;
        } else if(p.phase==='night'&&s.secret.acks[0]==null&&!p.nightHush) {
          for(const target of [...m.actors,0]){
            const move=applyPlayerAction(s,{type:'night',seat:0,target},t);
            if(!move.error){s=applyPlayerAction(move.state,{type:'night',seat:0,target:NIGHT_CONFIRM_TARGET},t).state;break}
          }
        }
      }
      s=runBots(tick(s,t,rng),t,rng);
      const line=s.public.botTalk.at(-1);
      if(line?.at===t && line.seat!==0) {
        output.lines++;
        const t=template(line.text,s.public.seats.map(x=>x.name??''));
        const seen=heard.has(t),same=now.has(t);total++;if(seen||same)again++;if(same)inGame++;
        if(k>=9){late++;if(seen||same){lateAgain++;repeated.set((line.tag??'-')+' '+t,(repeated.get((line.tag??'-')+' '+t)??0)+1);}const g=tags.get(line.tag??'-')??[0,0];g[0]++;if(seen||same)g[1]++;tags.set(line.tag??'-',g);}
        now.add(t);
        if(!line.text||/undefined|실수는 한 번까지|(^|\s)나 님/.test(line.text))fail('Invalid dialogue');
        if(line.tag==='ask-result'&&s.public.day===1) fail('Premature question');
        if(line.tag==='vote'&&line.to!=null) {
          output.ballots++;
          if(s.secret.votes[line.seat]?.target!==line.to)fail('Vote mismatch');
        }
        if(line.to!=null && ['vote','intent','accuse','agree','police-mafia','band','catch'].includes(line.tag??'')
          && privateFindings(s,line.seat).clear.has(line.to))fail('Accusing known innocent');
      }
    }
    for(const t of now)heard.set(t,k);memory=s.secret.heard??[];
    if(!s.public.winner || s.public.phase!=='ended')fail('Game stalled');
    output.finished++;
  }
  if(st===students-1){
    console.log(level,`${rounds}판×${students}명`,`한 판 ${(total/rounds/students).toFixed(0)}줄`,`전체 반복 ${(100*again/total).toFixed(1)}%`,`열째 판부터 ${(100*lateAgain/late).toFixed(1)}%`,`같은 판 안 ${(100*inGame/total).toFixed(1)}%`);
    if(perTag){for(const [t,[n,r]] of [...tags].sort((a,b)=>b[1][1]-a[1][1]).slice(0,30))console.log('  ',t,n,`${(100*r/n).toFixed(0)}%`);
      for(const [t,n] of [...repeated].sort((a,b)=>b[1]-a[1]).slice(0,60))console.log('   ·',n,t);}
  }
}
