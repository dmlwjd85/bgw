import { describe,it,expect } from 'vitest';
import {signature} from './case-witness';
import { createRoom,joinSeat,setSeatReady,applyRecommendation,publicSnapshot } from './engine';
import { addBot,appendLine } from './bots';
import { makePlan,randomFor,stories } from './casebook';
import { privateFindings,pastSupport } from './case-memory';
import { dealEpisode,episode } from './reconstruction';
import { answer,caseLine } from './case-talk';
import { startCase,investigate } from './investigate';

const now=1770000000000;
function game(chapter=0,variation=0,level:'easy'|'normal'='normal') {
  let s=setSeatReady(joinSeat(createRoom('123456'),0,'test','나').state,0,true).state;
  for(let i=0;i<5;i++) s=addBot(s).state;
  const plan={...makePlan('story',chapter,'20261216',chapter*133+variation),variation,level};
  return startCase(applyRecommendation(s).state,plan,now,'case').state;
}

describe('두 단서로 사건 풀기',()=>{
  it('빠른 시작은 열 판마다 모든 장을 거치고 서른 판 안에 같은 문제가 다시 나오지 않는다',()=>{
    let deck:number[]=[];
    const rng=randomFor(40);
    let previous=-1;
    for(let lap=0;lap<10;lap++){
      const seen=new Set<string>();
      for(let round=0;round<3;round++){
        const chapters=new Set<number>();
        for(let j=0;j<stories.length;j++){
          const next=dealEpisode(makePlan('quick',0,'20261216',Math.floor(rng()*2**32)),deck);
          deck=next.history;
          const {chapter,variation}=next.plan;
          expect(chapter).not.toBe(previous);
          previous=chapter;
          chapters.add(chapter);
          seen.add(chapter+'/'+variation);
        }
        expect(chapters.size).toBe(stories.length);
      }
      expect(seen.size).toBe(30);
    }
  });
  it.each(stories.map((_,i)=>i))('%i장 세 문제의 재시도, 해금, 힌트와 단 한 번의 보상',chapter=>{
    const titles=new Set<string>();
    for(const level of ['easy','normal'] as const) for(let v=0;v<3;v++) {
      let s=game(chapter,v,level);
      const m=s.secret.mystery!, i=m.changed;
      const r=episode(m);
      titles.add(r.title);
      expect(episode(structuredClone(m))).toEqual(r);
      expect(new Set(r.options).size).toBe(level==='easy'?2:3);
      const move={kind:'deduce' as const,choice:r.correct};
      expect(investigate(s,move,now)).toBe(s);
      expect(JSON.stringify(publicSnapshot(s))).not.toContain(r.solution);
      s=investigate(s,{kind:'where',seat:i},now);
      s=investigate(s,{kind:'record',seat:m.witness[i]},now);
      s=investigate(s,{kind:'compare',left:0,right:1},now);
      expect(s.secret.mystery!.solved).toBe(true);
      const oldTrust=s.public.trust?.[0];
      const wrong={...move,choice:(r.correct+1)%r.options.length};
      expect(investigate(s,{...move,choice:-1},now)).toBe(s);
      s=investigate(s,wrong,now);
      expect(investigate(s,wrong,now)).toBe(s);
      expect(s.secret.mystery!.reconstruction).toEqual({complete:false,wrong:[wrong.choice]});
      expect(s.public.trust?.[0]).toBe(oldTrust);
      expect(r.clue).toBeTruthy();
      s=investigate(s,move,now);
      expect(s.secret.mystery!.reconstruction?.complete).toBe(true);
      expect(s.public.botTalk.at(-1)?.text).toBe(r.solution);
      expect(caseLine(s,i,()=>0)).toBeTruthy();
      expect(investigate(s,move,now)).toBe(s);
      if(oldTrust!=null) expect(s.public.trust?.[0]).toBe(Math.min(100,oldTrust+3));
    }
    expect(titles.size).toBe(3);
  });
  it('개인 표시는 공개되지 않고 다시 누르면 지워진다',()=>{
    const s=game(),seat=s.secret.mystery!.changed;
    const move={kind:'mark',mark:'trust',seat} as const;
    const next=investigate(s,move,now);
    expect(next.secret.mystery?.marks?.[seat]).toBe('trust');
    expect(publicSnapshot(next)).toEqual(publicSnapshot(s));
    expect(investigate(next,move,now).secret.mystery?.marks).toEqual({});
    expect(investigate(s,{...move,seat:0},now)).toBe(s);
  });
  it('원탁에서 나를 감싸던 사람이 지목으로 돌아선 일을 기억한다',()=>{
    let s=game();
    const to=s.secret.mystery!.actors[0];
    s=appendLine(s,0,now,{text:'믿어요.',tag:'vouch',to});
    s=appendLine(s,0,now+10,{text:'그런데 이건 이상해요.',tag:'accuse',to});
    expect(pastSupport(s,to)).toMatchObject({switched:true,backed:false});
  });
  it('경찰은 자신이 조사한 내용만 기억하고 잘못된 추측을 바로잡는다',()=>{
    const s=game();
    const m=s.secret.mystery!, [i,j,k]=m.actors;
    s.secret.roles[i]='police';
    s.public.day=2;
    s.secret.investigations=[{seat:i,target:j,mafia:false,day:1},
      {seat:k,target:0,mafia:false,day:1},{seat:i,target:0,mafia:true,day:2}];
    m.opinion[i]=j;
    expect([...privateFindings(s,i).clear]).toEqual([j]);
    expect(privateFindings(s,i).found).toEqual([0]);
    expect(answer(s,i,'suspect')).toContain(s.public.seats[0].name);
    expect(m.opinion[i]).toBe(0);
    const next=investigate(s,{kind:'suspect',seat:i},now);
    expect(next.secret.mystery!.notes.at(-1)?.target).toBe(0);
  });
});

describe('익명의 목격자',()=>{
  it('어려움과 휴머노이드의 2천 개 서명에서 딱 한 명만 문장 수가 맞는다',()=>{
    const base=game().secret.mystery!;
    for(const deep of [false,true]) for(let seed=0;seed<1000;seed++) {
      const m={...base,actors:[1,2,3,4,5,6,7],plan:{...base.plan,seed},ledger:{
        rows:[],order:[],clues:[],attempts:0,doubleLie:deep,
      }};
      const p=signature(m)!;
      const solution=p.seats.filter(i=>p.rows.reduce((n,r)=>n+Number(r.exclude?!r.names.includes(i):r.names.includes(i)),0)===p.required);
      expect(solution).toEqual([p.writer]);
      expect(p.seats).not.toContain(m.changed);
      expect(signature(structuredClone(m))).toEqual(p);
    }
  });
  it('단서 두 개를 풀고 나서 열리며 이미 떠난 사람의 쪽지를 읽어도 새 발언은 생기지 않는다',()=>{
    let s=game();
    const m=s.secret.mystery!;
    m.ledger={rows:[],order:[],clues:[],attempts:0,doubleLie:false};
    const p=signature(m)!;
    const move={kind:'writer' as const,seat:p.writer};
    expect(investigate(s,move,now)).toBe(s);
    m.solved=true;
    m.reconstruction={complete:true,wrong:[]};
    s.public.seats[p.writer].alive=false;
    const wrong={...move,seat:p.seats.find(i=>i!==p.writer)!};
    s=investigate(s,wrong,now);
    expect(investigate(s,wrong,now)).toBe(s);
    const before=s.public.botTalk;
    s=investigate(s,move,now);
    expect(s.public.botTalk).toEqual(before);
    expect(s.secret.mystery!.signature?.identified).toBe(true);
    expect(investigate(s,move,now)).toBe(s);
  });
});
