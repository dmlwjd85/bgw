import { describe,expect,it } from 'vitest';
import { applySlipPick,buildPrivate,createRoom,createWitnessRoom,joinSeat,leaveGame,publicSnapshot,returnToLobby,
  setConfig,setSeatReady,skipPhase,startGame } from './engine';
import { addBot,runBots } from './bots';
import { randomFor } from './casebook';
import { activeAxes,answerChoice,askChoice,axisOf,bit,candidates,detail,incidentKey,incidents,latest,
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
      for(const m of Object.values(cards)) expect(m.value).toBe(bit(truth,axisOf(m.view)));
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
      expect(witnessSheet(p,me,'memory',[],'')).toContain(detail(p.incident!,axisOf(me.memory!.view),me.memory!.value));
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
    for(const choice of [opposeChoice(a),answerChoice(1),askChoice(d),34,2.1])expect(send(s,d,choice).state).toBe(s);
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
});
