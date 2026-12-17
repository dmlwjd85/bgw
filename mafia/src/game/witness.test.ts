import { describe,expect,it } from 'vitest';
import { applySlipPick,buildPrivate,createRoom,createWitnessRoom,joinSeat,leaveGame,publicSnapshot,returnToLobby,
  setConfig,setSeatReady,skipPhase,startGame } from './engine';
import { addBot,runBots } from './bots';
import { randomFor } from './casebook';
import { activeAxes,answerChoice,askChoice,axisOf,bit,linkValue,observed,reconstruct,reference,damageChoice,checkChoice,candidates,detail,incidentKey,incidents,latest,
  opposeChoice,pending,sayChoice,testify,witnessSuspicion,witnessTurn } from './witness';
import { toRtdb } from '../sync/rtdb-sim';
import { privateFromRtdb,publicFromRtdb,restoreHostState } from '../sync/restore';
import { incidentPublic,witnessSheet } from '../ui/witness-view';
import type { GameState } from './types';

const now=1797312000000;
function lobby(n=8,classic=false) {
  let s=(classic?createRoom:createWitnessRoom)('9876');
  for(let i=0;i<n;i++) s=setSeatReady(joinSeat(s,i,'user'+i,'손'+i).state,i,true).state;
  return s;
}
function deal(n=8,seed=388){
  return startGame(lobby(n),randomFor(seed),now).state;
}
const key=(s:GameState)=>incidentKey(s.public.incident!,s.public.day);
const card=(s:GameState,i:number)=>s.secret.backstage!.cards['s'+i];
const send=(s:GameState,i:number,choice:number)=>applySlipPick(s,i,{kind:'reveal',choice,id:key(s),at:now});
function two(s:GameState) {
  const a=s.secret.backstage!.sender;
  const b=s.public.incident!.guests.find(g=>g.seat!==a&&axisOf(card(s,a).view)===axisOf(card(s,g.seat).view))!.seat;
  return [a,b];
}
describe('함께하기 현장 증언',()=>{
  it('4~15인 모두 다른 시점으로 같은 장면을 본다. 어느 조합도 최초 의뢰인을 한 명으로 확정할 수 없다',()=>{
    const cases=new Set<number>();
    for(let n=4;n<=15;n++) for(let seed=1;seed<=15;seed++){
      const s=deal(n,seed*11233),c=s.public.incident!,{sender,truth,cards}=s.secret.backstage!;
      cases.add(c.story);
      expect(s.secret.roles[sender]).toBe('mafia');
      expect(new Set(Object.values(cards).map(m=>m.view)).size).toBe(n);
      expect(activeAxes(c)).toHaveLength(n<6?2:3);
      for(const a of activeAxes(c)) expect(Object.values(cards).filter(m=>axisOf(m.view)===a).length).toBeGreaterThanOrEqual(2);
      for(let code=0;code<8;code++) {
        const match=candidates(c,[0,1,2].map(a=>bit(code,a)));
        expect(match.length).toBeGreaterThanOrEqual(2);
        expect(match.length).toBeLessThan(n);
        if(code===truth)expect(match.map(g=>g.seat)).toContain(sender);
      }
      for(const m of Object.values(cards)) expect(m.value).toBe(linkValue(truth,axisOf(m.view)));
    }
    expect(cases.size).toBe(incidents.length);
  });
  it('마피아도 사실인 기억을 받는다. 내 단서와 의뢰인은 공개 데이터로 새지 않는다',()=>{
    const s=deal(),p=publicSnapshot(s);
    expect(JSON.stringify(p)).not.toMatch(/"sender"|"cards"|"truth"|"backstage"|"reveal"|"memory"/);
    expect(incidentPublic(p)).not.toContain('의뢰인은');
    for(let i=0;i<8;i++){
      const me=privateFromRtdb(toRtdb(buildPrivate(s,i)))!;
      expect(me.memory).toMatchObject(card(s,i));
      expect(me.memory?.sender).toBe(s.secret.roles[i]==='mafia'?s.secret.backstage!.sender:undefined);
      expect(witnessSheet(p,me,'memory',[],'')).toContain(detail(p.incident!,axisOf(me.memory!.view),observed(p.incident!,me.memory!.view,me.memory!.value)));
    }
  });
  it('마피아의 거짓 증언과 반박, 정정 내용은 방을 복구해도 모두 남는다',()=>{
    const s=deal(),[a,b]=two(s),v=card(s,a).value;
    const lie=send(s,a,sayChoice(1-v)).state;
    expect(s.public.incident?.log).toBeUndefined();
    expect(witnessSuspicion(lie,b,a)).toBeGreaterThan(witnessSuspicion(s,b,a));
    expect(send(lie,a,sayChoice(v)).error).toBeTruthy();
    const disputed=send(lie,b,opposeChoice(a)).state;
    expect(disputed.public.botTalk.at(-1)).toMatchObject({seat:b,to:a,tag:'witness-oppose'});
    const pub=toRtdb(publicSnapshot(disputed));
    const restored=restoreHostState(pub,toRtdb({...disputed.secret,seatTokens:s.seatTokens})).state;
    expect(publicFromRtdb(pub)?.incident).toEqual(disputed.public.incident);
    expect(pending(restored.public.incident!,a,1)?.seat).toBe(b);
    const fixed=send(restored,a,answerChoice(v)).state;
    expect(fixed.public.incident!.log!.map(l=>l.value)).toEqual([1-v,v,v]);
    expect(latest(fixed.public.incident!,a)?.text).toContain('정정');
    expect(send(fixed,a,answerChoice(1-v)).error).toBeTruthy();
    expect(send(fixed,b,askChoice(a)).error).toBeTruthy();
    expect(incidentPublic(fixed.public)).not.toContain('실제와 다름');
    expect(fixed.public.incident!.reveal).toBeUndefined();
  });
  it('다른 단서라면 질문만 가능하며 반박과 답변은 시간, 대상, 차례를 검사한다',()=>{
    let s=deal();
    const [a,b]=two(s),d=s.public.incident!.guests.find(g=>axisOf(card(s,g.seat).view)!==axisOf(card(s,a).view))!.seat;
    s=send(s,a,sayChoice(card(s,a).value)).state;
    for(const choice of [opposeChoice(a),answerChoice(1),askChoice(d),40,2.1])expect(send(s,d,choice).state).toBe(s);
    expect(testify(s,b,key(s)+1,0,now).error).toBeTruthy();
    const asked=send(s,d,askChoice(a)).state;
    expect(asked.public.incident?.log?.at(-1)?.kind).toBe('ask');
    expect(send(asked,b,askChoice(a)).error).toBeTruthy();
    const reply=witnessTurn(asked,a,now+3100,()=>.7);
    expect(latest(reply.public.incident!,a)?.kind).toBe('answer');
    const vote=skipPhase(reply,now+9000,()=>.3);
    expect(send(vote,b,sayChoice(0)).error).toBeTruthy();
    s.public.seats[b].alive=false;
    expect(send(s,b,sayChoice(0)).error).toBeTruthy();
  });
  it('결말에서만 답을 공개하고, 다음 판은 직전 사건과 기록을 반복하지 않는다',()=>{
    let s=deal(6);
    const [a,b]=two(s),story=s.public.incident!.story;
    s=send(s,b,sayChoice(1-card(s,b).value)).state;
    for(const [i,r] of s.secret.roles.entries()) if(r==='mafia') s=leaveGame(s,i,now+4000,()=>.3);
    expect(s.public.phase).toBe('ended');
    expect(s.public.incident!.reveal!.sender).toBe(a);
    expect(witnessSheet(s.public,buildPrivate(s,b),'memory',[],'')).toContain('실제와 다름');
    let room=returnToLobby(s);
    expect(room.public.incident).toBeUndefined();
    expect(room.secret.backstage).toBeUndefined();
    for(let i=0;i<6;i++){
      if(!room.public.seats[i].joined)room=joinSeat(room,i,'new'+i,'손'+i).state;
      room=setSeatReady(room,i,true).state;
    }
    const next=startGame(room,randomFor(388),now+9000).state;
    expect(next.public.incident!.story).not.toBe(story);
    expect(next.public.incident!.log).toBeUndefined();
  });
  it('기존 방과 쪽지 모드는 유지되고 위조한 쪽지의 진위와 원래 번호를 숨긴다',()=>{
    const room=lobby(6,true);
    expect(startGame(room,randomFor(3),now).state.public.incident).toBeUndefined();
    const clueRoom=setConfig(lobby(6),{slips:true}).state;
    expect(clueRoom.public.config.witness).toBe(false);
    const played=startGame(clueRoom,randomFor(6),now).state;
    expect(played.public.incident).toBeUndefined();
    const seat=played.secret.roles.indexOf('mafia');
    const game=applySlipPick(played,seat,{kind:'forge',choice:0,id:0,at:now}).state;
    const pub=publicSnapshot(game);
    expect(pub.slipPublic?.[0]).toMatchObject({forged:false,id:0});
    expect(restoreHostState(toRtdb(pub),toRtdb(game.secret)).state.public.slipPublic).toEqual(game.public.slipPublic);
    expect(setConfig(clueRoom,{witness:true}).state.public.config.slips).toBe(false);
  });
  it('원탁의 AI도 같은 경로로 증언을 남긴다',()=>{
    const rng=randomFor(851);
    let s=lobby(4);
    for(let j=0;j<4;j++)s=addBot(s,rng).state;
    s=startGame(s,rng,now).state;
    for(let t=now;t<now+90000;t+=350)s=runBots(s,t,rng);
    expect(s.public.incident?.log?.some(r=>r.seat>=4&&r.kind==='tell')).toBe(true);
  });
  it('봉투 양쪽을 본 증언은 서로를 뒷받침하며 시민만으로도 순서와 무관하게 사건을 복원한다',()=>{
    const truths=new Set<number>();
    for(let n=4;n<=15;n++)for(let seed=1;seed<=20;seed++){
      let s=deal(n,seed*3349);
      const c=s.public.incident!,truth=s.secret.backstage!.truth;
      truths.add(truth);
      expect(reconstruct(c).count).toBe(n<6?1:0);
      for(const a of activeAxes(c)){
        const witnesses=c.guests.filter(g=>axisOf(card(s,g.seat).view)===a);
        expect(new Set(witnesses.map(g=>reference(card(s,g.seat).view))).size).toBe(2);
        const i=witnesses.find(g=>s.secret.roles[g.seat]!=='mafia')!.seat;
        s=send(s,i,card(s,i).value).state;
        if(a===0)expect(reconstruct(s.public.incident!).values[0]).toBe(-1);
      }
      for(const {seat:i} of c.guests)if(!latest(s.public.incident!,i))s=send(s,i,card(s,i).value).state;
      const route=reconstruct(s.public.incident!);
      expect(route.values).toEqual([0,1,2].map(a=>bit(truth,a)));
      expect(route.steps.every(t=>!t.conflict)).toBe(true);
    }
    expect(truths.size).toBe(8);
  });
  it('가짜 연결은 추리를 잘못 이끌고, 증언이 엇갈리면 다음 연결을 보류하고, 정정하면 다시 잇는다',()=>{
    let s=deal(6);
    const truth=s.secret.backstage!.truth;
    const seats=(a:number)=>s.public.incident!.guests.map(g=>g.seat).filter(i=>axisOf(card(s,i).view)===a);
    const [x,y]=seats(1);
    for(const i of [seats(0)[0],seats(2)[0],x])s=send(s,i,card(s,i).value^Number(i===x)).state;
    expect(reconstruct(s.public.incident!).values).toEqual([bit(truth,0)^1,bit(truth,1)^1,bit(truth,2)]);
    s=send(s,y,opposeChoice(x)).state;
    expect(reconstruct(s.public.incident!).values).toEqual([-1,-1,bit(truth,2)]);
    s=send(s,x,answerChoice(card(s,x).value)).state;
    expect(reconstruct(s.public.incident!).values).toEqual([0,1,2].map(a=>bit(truth,a)));
    expect(reconstruct(s.public.incident!).steps[1].claims).toHaveLength(2);
  });
  it('한 팀에 한 번만 익명 훼손. 다른 두 사람의 요청으로 한 곳을 복구하고 결말에 범인을 밝힌다',()=>{
    let s=deal(8);
    const mafia=s.secret.backstage!.sender;
    const [x,y]=s.public.incident!.guests.map(g=>g.seat).filter(i=>s.secret.roles[i]!=='mafia');
    expect(send(s,mafia,damageChoice(1)).error).toBeTruthy();
    for(const {seat:i} of s.public.incident!.guests)s=send(s,i,card(s,i).value).state;
    const before=s.public.incident!,lines=s.public.botTalk;
    expect(send(s,x,damageChoice(1)).error).toBeTruthy();
    expect(send(s,x,checkChoice(1)).error).toBeTruthy();
    s=send(s,mafia,damageChoice(1)).state;
    expect(s.public.botTalk).toEqual(lines);
    expect(before.scene?.damage).toBeUndefined();
    expect(publicSnapshot(s).incident).toEqual({...before,scene:{...before.scene,damage:1}});
    expect(JSON.stringify(publicSnapshot(s))).not.toMatch(/"saboteur"|"sender"|"truth"/);
    expect(reconstruct(s.public.incident!).count).toBe(1);
    expect(send(s,mafia,damageChoice(0)).error).toBeTruthy();
    s=send(s,x,checkChoice(1)).state;
    expect(send(s,x,checkChoice(1)).error).toBeTruthy();
    expect(reconstruct(s.public.incident!).count).toBe(1);
    s=restoreHostState(toRtdb(publicSnapshot(s)),toRtdb({...s.secret,seatTokens:s.seatTokens})).state;
    s=send(s,y,checkChoice(1)).state;
    expect(reconstruct(s.public.incident!).count).toBe(3);
    expect(publicFromRtdb(toRtdb(publicSnapshot(s)))?.incident).toEqual(s.public.incident);
    expect(send(s,x,checkChoice(1)).error).toBeTruthy();
    for(const [i,r] of s.secret.roles.entries())if(r==='mafia')s=leaveGame(s,i,now+1000,()=>.3);
    expect(s.public.incident?.reveal?.saboteur).toBe(mafia);
  });
  it('서로 다른 두 곳이 엇갈려도 하루에 한 곳만 확인하며 다음 날에는 다시 요청한다',()=>{
    let s=deal(6);
    const i0=s.public.incident!.guests.map(g=>g.seat).filter(i=>axisOf(card(s,i).view)===0);
    const i1=s.public.incident!.guests.map(g=>g.seat).filter(i=>axisOf(card(s,i).view)===1);
    const [x,y]=i0,m=s.secret.backstage!.sender;
    for(const i of [x,y,...i1])s=send(s,i,card(s,i).value^Number(i===y||i===i1[1])).state;
    expect(send(s,x,checkChoice(2)).error).toBeTruthy();
    s=send(s,x,checkChoice(0)).state;
    s=send(s,x,checkChoice(1)).state;
    s=send(s,y,checkChoice(0)).state;
    expect(s.public.incident?.scene?.verified).toBeUndefined();
    s=send(s,x,checkChoice(0)).state;
    expect(s.public.incident?.scene?.verified).toEqual([{axis:0,day:1,value:card(s,x).value}]);
    expect(send(s,m,damageChoice(0)).error).toBeTruthy();
    expect(send(s,x,checkChoice(1)).error).toBeTruthy();
    s={...s,public:{...s.public,day:2}};
    s=send(s,x,checkChoice(1)).state;
    s=send(s,y,checkChoice(1)).state;
    expect(s.public.incident?.scene?.verified).toHaveLength(2);
    s={...s,public:{...s.public,day:3}};
    s=send(s,x,checkChoice(2)).state;
    s=send(s,y,checkChoice(2)).state;
    expect(reconstruct(s.public.incident!).values).toEqual([0,1,2].map(a=>bit(s.secret.backstage!.truth,a)));
    expect(witnessSheet(s.public,buildPrivate(s,x),'scene',[],'')).toContain('확인한 사실과 달라요');
  });
  it('이전 판 저장본은 예전의 독립된 목격 정보로 이어진다',()=>{
    let s=deal(8);
    const c=s.public.incident!,b=s.secret.backstage!;
    delete c.scene;
    for(const m of Object.values(b.cards))m.value=bit(b.truth,axisOf(m.view));
    const i=b.sender;
    s=send(s,i,card(s,i).value).state;
    expect(latest(s.public.incident!,i)?.text).toContain(detail(c,axisOf(card(s,i).view),card(s,i).value));
    expect(witnessSheet(s.public,buildPrivate(s,i),'memory',[],'')).not.toContain('data-page="scene"');
    expect(send(s,i,damageChoice(axisOf(card(s,i).view))).error).toBeTruthy();
  });
});
