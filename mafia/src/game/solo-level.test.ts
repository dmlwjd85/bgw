import { describe,expect,it } from 'vitest';
import { appendLine,addBot,runBots } from './bots';
import { applyPlayerAction,applyRecommendation,clockOf,createRoom,joinSeat,publicSnapshot,setSeatReady,skipPhase,tick } from './engine';
import { NIGHT_CONFIRM_TARGET } from './night';
import { investigate,startCase } from './investigate';
import { levels,levelKeys,type SoloLevel } from './solo-level';
import { makePlan,randomFor } from './casebook';
import { discrepancy,holds,possibleOrders,falseSpeaker } from './case-ledger';
import { auditReply } from './case-language';
import { plausibleVote,voteEvidence } from './case-reasoning';
import { completedStory } from './story-deal';
import { prepareRematch } from './rematch';

const now=1720000000000;
function lobby(n:number) {
  let state=setSeatReady(joinSeat(createRoom('123456'),0,'me','나').state,0,true).state;
  for(let j=0;j<n;j++) state=addBot(state).state;
  return applyRecommendation(state).state;
}
function game(level:SoloLevel,seed=831,n=levels[level].bots as number) {
  return startCase(lobby(n),{...makePlan('quick',0,'20261215',seed),level},now,'id').state;
}
describe('혼자 하기 난이도',()=>{
  it.each(levelKeys)('%s 선택이 오늘의 사건, 이야기, 빠른 한 판과 재도전에서 유지된다',level=>{
    const room=lobby(levels[level].bots);
    room.public.config.soloLevel=level;
    for(const mode of ['quick','story','daily'] as const) {
      const s=startCase(room,makePlan(mode,9,'20261215',840),now,'id').state;
      const m=s.secret.mystery!;
      expect(m.plan.level).toBe(level);
      expect(s.public.config.talkSpeed).toBe(levels[level].pace);
      expect(m.suspects).toHaveLength(levels[level].suspects);
      expect(s.public.config.daySeconds).toBe(levels[level].day);
      expect(JSON.stringify(publicSnapshot(s))).not.toContain('"ledger"');
      const ended=structuredClone(s);
      ended.public.phase='ended';
      const again=prepareRematch(ended,'me');
      again.secret.roleHistory=m.openingHistory;
      const replay=startCase(again,m.plan,now+5000,'two',completedStory(ended)).state;
      expect(replay.secret.mystery!.plan.level).toBe(level);
      if(mode==='story') {
        expect(replay.secret.roles[0]).not.toBe(s.secret.roles[0]);
        expect(replay.secret.mystery!.plan.seed).not.toBe(m.plan.seed);
      } else {
        expect(replay.secret.mystery!.ledger).toEqual(m.ledger);
        expect(replay.secret.roles).toEqual(s.secret.roles);
      }
    }
  });
  it('쉬움은 AI 모두가 동의해도 기다리고 투표나 밤 선택을 재촉하지 않는다',()=>{
    let s=game('easy');
    expect(s.secret.directive).toBeNull();
    for(let i=1;i<=4;i++) s=setSeatReady(s,i,true).state;
    const rng=randomFor(19);
    let t=now+480000;
    s=tick(s,t,rng);
    expect(s.public.phase).toBe('day');
    expect(clockOf(s.public,t)).toBeNull();
    s=tick(setSeatReady(s,0,true).state,t,rng);
    expect(s.public.phase).toBe('vote');
    t+=120000;
    s=tick(s,t,rng);
    expect(s.public.phase).toBe('vote');
    s=skipPhase(s,t,rng);
    expect(s.public.phase).toBe('night');
    for(let i=1;i<=4;i++) {
      s=applyPlayerAction(s,{type:'night',seat:i,target:1},t).state;
      s=applyPlayerAction(s,{type:'night',seat:i,target:NIGHT_CONFIRM_TARGET},t).state;
    }
    t+=120000;
    s=tick(s,t,rng);
    expect(s.public.phase).toBe('night');
    expect(s.public.nightHush).toBe(false);
    s=applyPlayerAction(s,{type:'night',seat:0,target:2},t).state;
    s=applyPlayerAction(s,{type:'night',seat:0,target:NIGHT_CONFIRM_TARGET},t).state;
    s=tick(s,t+50,rng);
    expect(s.public.phase).toBe('night');
    expect(s.public.nightHush).toBe(true);
    s=tick(s,t+10000,rng);
    expect(s.public.phase).not.toBe('night');
    expect(s.public.blackout).toBeNull();
  });
  it('쉬움은 같은 기록을 확인해도 신뢰도를 잃지 않는다',()=>{
    let s=game('easy');
    const m=s.secret.mystery!,i=m.suspects.find(j=>j!==m.changed)!;
    const before=s.public.trust![0];
    s=investigate(s,{kind:'where',seat:i},now);
    s=investigate(s,{kind:'record',seat:m.witness[i]},now+1);
    s=investigate(s,{kind:'compare',left:0,right:1},now+2);
    expect(s.public.trust![0]).toBe(before);
    expect(s.secret.mystery!.mistakes).toBe(0);
  });
  it.each(['hard','humanoid'] as const)('%s 모든 순열에서 정답은 하나이고, 사본이나 증언 하나로 풀 수 없다',level=>{
    const rng=randomFor(101);
    for(let k=0;k<100;k++) {
      const s=game(level,Math.floor(rng()*2**32)),m=s.secret.mystery!,l=m.ledger!;
      const answers=possibleOrders(l.rows,m.claims,m.suspects,l.clues,l.doubleLie,l.shift);
      expect(answers).toEqual([l.order]);
      const candidates=possibleOrders(l.rows,m.claims,m.suspects,[],l.doubleLie,l.shift);
      for(const c of l.clues) {
        const liars=candidates.flatMap(order=>{
          const who=discrepancy(l.rows,m.claims,order);
          return holds(c,order)!==(l.doubleLie && falseSpeaker(order,who,l.shift)===c.a)?[who]:[];
        });
        expect(new Set(liars).size).toBeGreaterThan(1);
      }
      expect(discrepancy(l.rows,m.claims,l.order)).toBe(m.changed);
      expect(investigate(s,{kind:'record',seat:m.witness[m.changed]},now)).toBe(s);
      expect(investigate(s,{kind:'restore',order:l.order,liar:m.changed},now)).toBe(s);
    }
  });
  it('장부 복원은 모든 증언을 모아 순서와 거짓말한 사람을 함께 맞혀야 한다',()=>{
    let s=game('humanoid');
    const m=s.secret.mystery!,l=m.ledger!;
    for(const seat of m.suspects) s=investigate(s,{kind:'where',seat},now);
    const swapped=[...l.order];[swapped[0],swapped[1]]=[swapped[1],swapped[0]];
    s=investigate(s,{kind:'restore',order:swapped,liar:m.changed},now);
    expect(s.secret.mystery!.solved).toBe(false);
    expect(s.secret.mystery!.mistakes).toBe(1);
    s=investigate(s,{kind:'restore',order:l.order,liar:m.changed},now);
    expect(s.secret.mystery!.solved).toBe(true);
    expect(s.public.botTalk.at(-1)?.seat).toBe(m.changed);
    expect(investigate(s,{kind:'restore',order:l.order,liar:m.changed},now)).toBe(s);
  });
  it('공개 득표수와 발언만 비교하며, 반복 대답과 결선은 중복 계산하지 않는다',()=>{
    let s=game('humanoid');
    s.public.phase='vote';
    s=appendLine(s,2,now,{tag:'vote',text:'1번',to:1});
    s.secret.mystery!.ballots=[{day:1,counts:[0,1,0,2],runoff:false}];
    s.public.phase='day';s.public.day=2;
    s=appendLine(s,2,now+1,{tag:'ans-vote',text:'1번',about:1});
    const name=(i:number)=>String(i);
    expect(voteEvidence(s.secret.mystery!,2,name)).toEqual([]);
    s=appendLine(s,3,now+2,{tag:'ans-vote',text:'1번',about:1});
    expect(voteEvidence(s.secret.mystery!,3,name)[0].text).toContain('2명이');
    const m=s.secret.mystery!;
    expect(plausibleVote(m,1,4,1)).toBe(3);
    m.ballots!.push({day:1,counts:[0,0,0,3],runoff:true});
    const newer=appendLine(s,4,now+3,{tag:'ans-vote',text:'2번',about:2});
    expect(voteEvidence(newer.secret.mystery!,4,name)[0].text).toContain('결선');
    expect(voteEvidence(newer.secret.mystery!,4,name)[0].weight).toBeGreaterThan(10);
  });
  it('다섯 가지 투표 지적에 여섯 성격이 각각 다른 답으로 대응한다',()=>{
    const statement=(seat:number,kind:'answer'|'intent'|'vote',target=1)=>({day:1,seat,kind,target,runoff:false});
    const cases=[
      [0,[statement(2,'answer')],'impossible'],
      [0,[statement(2,'vote')],'early'],
      [1,[statement(2,'answer'),statement(3,'answer')],'crowded'],
      [1,[statement(2,'vote',3),statement(2,'answer')],'revised'],
      [1,[statement(2,'intent',3),statement(2,'vote')],'intent'],
    ] as const;
    const lines=new Set<string>();
    for(const [n,say,reason] of cases) {
      const evidence=voteEvidence({ballots:[{day:1,runoff:false,counts:[0,n,0,1]}],declarations:[...say]},2,String);
      expect(evidence[0].reason).toBe(reason);
      for(let i=0;i<6;i++) {
        const line=auditReply(evidence[0].reason,i);
        expect(line).toBeTruthy();
        lines.add(line!);
      }
    }
    expect(lines.size).toBe(30);
  });
  it('휴머노이드는 모순을 기억하고 다음 토론에서 짚는다',()=>{
    const rng=randomFor(585);
    let s=game('humanoid');
    s.public.day=2;
    s.secret.mystery!.ballots=[{day:1,counts:[0,0,0,1],runoff:false}];
    s=appendLine(s,2,now,{tag:'ans-vote',text:'1번',about:1});
    for(let t=1;t<60;t++) s=runBots(s,now+t*1000,rng);
    const challenge=s.public.botTalk.find(l=>l.tag==='audit' && l.to===2 && l.text.includes('0'));
    expect(challenge?.why).toBe('impossible');
    const replies=s.public.botTalk.filter(l=>l.tag==='audit-response' && l.seat===2);
    expect(replies).toHaveLength(1);
    expect(replies[0].to).toBe(challenge!.seat);
    expect(replies[0].at).toBeGreaterThan(challenge!.at);
    s=investigate(s,{kind:'pin',seat:2,text:replies[0].text},now+61000);
    s=investigate(s,{kind:'why',seat:2,source:0},now+62000);
    expect(s.secret.mystery!.notes.at(-1)?.text).toContain('한 장도 없으면');
  });
});
