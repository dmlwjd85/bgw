import { describe,expect,it } from 'vitest';
import { addBot,appendLine,runBots } from './bots';
import { makePlan } from './casebook';
import { investigate,startCase } from './investigate';
import { createRoom,joinSeat,applyRecommendation,setSeatReady,publicSnapshot,applySuspectPick,skipPhase } from './engine';
import { auditReply } from './case-language';
import { allCards,canRead,challenges,challengeWeight,clearedStory,currentHearing,newHearing,possibleOwners,proofSets,triples } from './hearing';
import { episode } from './reconstruction';
import { signature } from './case-witness';
import { abandonAlly,pressure,strategyLine } from './strategy';
import { reversal } from './case-memory';
import { updateArchive,readArchive } from '../sync/case-archive';
import type { GameState } from './types';
import { hearingView, hearingReport } from '../ui/hearing-view';

const now=1760000000000;
function deal(seed=87,goal?:string) {
  let room=setSeatReady(joinSeat(createRoom('7359'),0,'me','별하늘').state,0,true).state;
  for(let j=0;j<7;j++) room=addBot(room).state;
  return startCase(applyRecommendation(room).state,{...makePlan(goal?'quick':'story',0,'20261216',seed),
    level:'humanoid',goal},now,'round').state;
}
function read(s:GameState) {
  for(const seat of s.secret.mystery!.suspects) s=investigate(s,{kind:'where',seat},now);
  return s;
}
function choose(s:GameState,valid=true) {
  const h=currentHearing(s)!;
  const [proof]=proofSets(h);
  const group=valid?proof:triples.find(t=>possibleOwners(h,t).length>1)!;
  for(const index of group) s=investigate(s,{kind:'exhibit',index},now);
  return investigate(s,{kind:'identify',seat:possibleOwners(h,allCards)[0]},now);
}
function solve(s:GameState) {
  const m=s.secret.mystery!;
  return investigate(s,{kind:'restore',order:m.ledger!.order,liar:m.changed},now);
}
describe('휴머노이드 공개 증거와 반박',()=>{
  it('모든 번호에서 영수증 두 장으로는 불충분하고 입증 가능한 세 장은 한 조합뿐이다',()=>{
    const m=deal().secret.mystery!;
    const slots=new Set<number>();
    for(let day=1;day<=200;day++){
      const h=newHearing(m,day,2);
      slots.add(h.slot);
      const groups=proofSets(h);
      expect(groups).toHaveLength(1);
      expect(possibleOwners(h,allCards)).toEqual(possibleOwners(h,groups[0]));
      expect(possibleOwners(h,allCards)).not.toContain(0);
      for(const i of allCards) for(const j of allCards.slice(i+1))
        expect(possibleOwners(h,[i,j]).length).toBeGreaterThan(1);
    }
    expect(slots.size).toBe(4);
  });
  it('직업과 무관하게 사건을 만들고 공개 화면에 해답을 미리 보내지 않는다',()=>{
    const a=deal(199,'mafiaWin'),b=deal(199,'doctorWin');
    expect(a.secret.roles[0]).not.toBe(b.secret.roles[0]);
    expect(a.secret.mystery!.changed).toEqual(b.secret.mystery!.changed);
    expect(currentHearing(a)).toEqual(currentHearing(b));
    expect(JSON.stringify(publicSnapshot(a))).not.toMatch(/"cards"|"hearings"|"ledger"|"order"/);
    expect(hearingReport(a)).toBe('');
    expect(hearingView(a)).not.toContain('data-file="exhibit-');
    expect(choose(a)).toBe(a);
    expect(investigate(a,{kind:'defend'},now)).toBe(a);
    expect(canRead(read(a).secret.mystery!,currentHearing(a)!)).toBe(true);
  });
  it('맞는 사람만 추측한 경우도 반박 실패, 하루 한 번만 제출한다',()=>{
    const game=read(deal()),before=pressure(game,2,0);
    for(const valid of [true,false]){
      const s=investigate(choose(game,valid),{kind:'defend'},now);
      expect(s.public.hearing).toBe(valid?'proved':'failed');
      if(valid) expect(pressure(s,2,0)).toBeLessThan(before);
      else expect(pressure(s,2,0)).toBeGreaterThan(before);
      expect(investigate(s,{kind:'defend'},now)).toBe(s);
      expect(investigate(s,{kind:'exhibit',index:0},now)).toBe(s);
      expect(investigate(s,{kind:'challenge',seat:0},now)).toBe(s);
      if(valid){
        const seat=challenges(s)[0].seat, counter=investigate(s,{kind:'challenge',seat},now);
        expect(currentHearing(counter)?.rebuttal).toBe(seat);
        expect(investigate(counter,{kind:'challenge',seat},now)).toBe(counter);
      } else expect(challenges(s)).toEqual([]);
    }
  });
  it('반대 심문은 공개 득표수와 맞지 않는 말에 대해 당사자의 답을 받아 수첩에 보존한다',()=>{
    const game=investigate(choose(read(deal())),{kind:'defend'},now);
    const m=game.secret.mystery!;
    const seat=currentHearing(game)!.accuser;
    const target=m.actors.find(i=>i!==seat)!;
    m.ballots=[{day:1,counts:m.actors.map(()=>0).concat(0),runoff:false}];
    m.declarations=[{day:1,seat,kind:'answer',target}];
    const s=investigate(game,{kind:'challenge',seat},now+1);
    const reply=auditReply('impossible',m.voices[seat])!;
    expect(s.public.botTalk.at(-2)?.text).toContain('0인데');
    expect(s.public.botTalk.at(-1)).toMatchObject({seat,text:reply,tag:'object'});
    expect(hearingView(s)).toContain(reply);
    expect(challenges(s)).toEqual([]);
    s.secret.mystery!.declarations=[];
    expect(challengeWeight(s,seat)).toBe(10);
    expect(hearingView(s)).toContain(reply);
  });
  it('장부 2회, 사건 풀이와 목격자 지목은 각각 1회로 제한한다',()=>{
    const s=read(deal()),m=s.secret.mystery!;
    const wrong=m.suspects.find(i=>i!==m.changed)!;
    let retry=s;
    for(let k=0;k<2;k++) retry=investigate(retry,{kind:'restore',liar:wrong,order:m.ledger!.order},now);
    expect(solve(retry)).toBe(retry);
    expect(retry.secret.mystery!.mistakes).toBe(2);
    const done=solve(s),r=episode(m);
    const fail=investigate(done,{kind:'deduce',choice:(r.correct+1)%3},now);
    expect(investigate(fail,{kind:'deduce',choice:r.correct},now)).toBe(fail);
    const success=investigate(done,{kind:'deduce',choice:r.correct},now);
    const note=signature(m)!;
    const miss=investigate(success,{kind:'writer',seat:note.seats.find(i=>i!==note.writer)!},now);
    expect(investigate(miss,{kind:'writer',seat:note.writer},now)).toBe(miss);
  });
  it('장부와 반박을 풀고 팀도 이겨야 다음 장이 열린다',()=>{
    const s=read(deal()),done=solve(s);
    const defended=investigate(choose(s),{kind:'defend'},now);
    for(const [game,win] of [[done,true],[defended,true],[solve(defended),false],[solve(defended),true]] as const){
      game.public.phase='ended';
      game.public.winner=(game.secret.roles[0]==='mafia')===win?'mafia':'town';
      const unlocked=game.secret.mystery!.solved&&win&&game.public.hearing==='proved';
      expect(clearedStory(game)).toBe(unlocked);
      expect(updateArchive(readArchive(),game).chapters).toEqual(unlocked?[0]:[]);
      expect(hearingReport(game)).toContain('영수증');
    }
  });
  it('앞서 감싼 사람을 공격하면 다른 AI가 기억하고 묻는다',()=>{
    let s=deal();
    s=appendLine(s,0,now,{tag:'vouch',to:3,text:'믿어요.'});
    s.public.day++;
    s=appendLine(s,0,now+1,{tag:'accuse',to:3,text:'의심해요.'});
    expect(reversal(s,0)).toEqual({prior:1,now:2,backed:true,seat:3});
    const reply=strategyLine(s,2,()=>0);
    expect(reply?.tag).toBe('recall');
    expect(reply?.text).toContain('별하늘');
  });
  it('마피아끼리 같은 상황을 뒷받침하고, 몰리면 동료까지 투표 대상으로 삼는다',()=>{
    let s=deal(11,'doctorWin');
    const [a,b]=s.secret.roles.flatMap((r,i)=>r==='mafia'?[i]:[]);
    s.public.day=2;
    if((s.secret.mystery!.plan.seed+a+s.public.day)%5===0) s.public.day++;
    const first=strategyLine(s,a,()=>0)!;
    expect(first).toMatchObject({tag:'alibi',to:b});
    s=appendLine(s,a,now,first);
    expect(strategyLine(s,b,()=>0)).toMatchObject({tag:'alibi',to:a});
    s.public.day++;
    const voters=[0,...s.secret.mystery!.actors].filter(i=>i!==a&&i!==b).slice(0,2);
    for(const seat of voters) s=applySuspectPick(s,seat,b).state;
    const move=strategyLine(s,a,()=>0)!;
    expect(move).toMatchObject({tag:'distance',to:b});
    s=appendLine(s,a,now+2,move);
    expect(abandonAlly(s,a,[b])).toBe(b);
    const vote=skipPhase(s,now+3000,()=>0);
    expect(vote.public.phase).toBe('vote');
    expect(runBots(vote,now+20000,()=>0).secret.votes[a]?.target).toBe(b);
  });
});
