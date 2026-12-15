import type { GameState } from './types';
import { missionDone } from './casebook';

// Only completed rounds reach the archive. Never send the derived facts to the
// table: a citizen's guess, another player's role and ballots are private.
export function roundFacts(s:GameState) {
  const x=s.secret, m=x.mystery!, role=x.roles[0]!, seats=s.public.seats;
  const alive=seats[0].alive, won=s.public.winner===(role==='mafia'?'mafia':'town');
  const log=x.highlights??[];
  const unique=(xs:number[])=>new Set(xs).size;
  const saved=x.logs.filter(l=>l.actor===0 && l.action==='보호' && !l.note &&
    log.some(h=>h.kind==='saved' && h.day===l.day && h.seat===l.target));
  const protectedPeople=x.logs.filter(l=>l.actor===0&&l.action==='보호'&&!l.note);
  // Solo begins with day 1. The engine stamps a night with the day that follows it.
  const firstNight=2;
  const checks=x.investigations.filter(r=>r.seat===0);
  const found=checks.filter(r=>r.mafia);
  const guesses=x.guessLog.filter(g=>g.seat===0&&g.correct);
  const pairs=(x.pairChecks??[]).filter(c=>c.seat===0);
  const defend=role==='lawyer'?log.find(h=>h.kind==='defense')?.seat:undefined;
  const revenge=role==='avenger'?log.find(h=>h.kind==='revenge')?.seat:undefined;
  const myVotes=m.myVotes??[];
  const hits=myVotes.filter(v=>v.target>=0&&x.roles[v.target]==='mafia');
  const catches=hits.filter(v=>log.some(h=>h.kind==='exile'&&h.seat===v.target&&h.day===v.day));
  const byKind=(kind:string)=>m.notes.filter(n=>n.kind===kind);
  const contacts=(kind:string)=>unique(byKind(kind).map(r=>r.seat));
  const evidence=byKind('where'), friends=byKind('link');
  const solved=m.solved, clean=solved && !m.mistakes;
  const voteFree=!!m.ballots?.length && m.ballots.every(b=>!b.counts[0]);
  const trust=s.public.trust?.[0]??50;
  const dayOne=solved&&byKind('compare').at(-1)?.day===1;
  const caught=role!=='mafia'&&catches.length>0;
  const unveiled=missionDone(s);
  return {
    role,alive,won,solved,clean,trust,voteFree,dayOne,unveiled,
    games:1,wins:+won,survived:+alive,solves:+solved,perfect:+clean,
    missionWins:+unveiled,
    days:s.public.day, notes:m.notes.length, statements:contacts('where'),
    records:contacts('record'), witnesses:m.suspects.every(i=>evidence.some(n=>n.seat===i)),
    questions:contacts('why'), support:contacts('support'), pressure:contacts('press'),
    suspicions:contacts('suspect'), voteQuestions:contacts('vote'), pins:byKind('pin').length,
    revisited:byKind('why').some(n=>n.source!=null&&m.notes[n.source]?.kind==='pin'),
    links:friends.length, twoSides:friends.some(n=>friends.some(o=>o.seat!==n.seat&&n.edge===o.edge)),
    differentDays:unique(m.notes.map(n=>n.day)),
    accurateFinal:m.final!=null&&x.roles[m.final]==='mafia',
    voteDays:unique(myVotes.filter(v=>v.target>=0).map(v=>v.day)),votes:myVotes.filter(v=>v.target>=0).length, caught, runoff:myVotes.some(v=>v.runoff&&v.target>=0),
    exposed:role==='mafia'?0:unique(catches.map(v=>v.target)),
    caughtFirst:role!=='mafia'&&catches.some(v=>v.day===1),
    carefulVote:role!=='mafia' && hits.length>=2 && hits.length===myVotes.filter(v=>v.target>=0).length,
    votedOut:log.some(h=>h.kind==='exile'&&h.seat===0),
    closeCall:alive&&!!m.ballots?.some(b=>b.counts[0]>=2),
    ledger:!!m.ledger&&solved, story:m.plan.mode==='story', daily:m.plan.mode==='daily',
    chapter:m.plan.chapter,level:m.plan.level??'normal',custom:m.plan.mode==='custom',
    saves:saved.length, rescued:unique(saved.map(g=>g.target)), others:unique(saved.filter(g=>g.target!==0).map(g=>g.target)),
    selfSave:saved.some(g=>g.target===0), savedOfficer:saved.some(g=>x.roles[g.target]==='police'),
    protected:unique(protectedPeople.map(g=>g.target)), firstSave:saved.some(g=>g.day===firstNight),
    backToBack:saved.some(g=>saved.some(h=>h.day===g.day+1)),
    checks:unique(checks.map(g=>g.target)), found:unique(found.map(g=>g.target)),
    firstHit:found.some(g=>g.day===firstNight), checkedBoth:found.length>0&&checks.some(g=>!g.mafia),
    confirmed:found.some(g=>catches.some(v=>v.day>=g.day&&v.target===g.target)),
    guesses:guesses.length,guessed:unique(guesses.map(g=>g.target)),king:s.public.detectiveKings?.includes(0),
    firstGuess:guesses.some(g=>g.day===firstNight), guessedOut:guesses.some(g=>catches.some(v=>v.day>=g.day&&v.target===g.target)),
    pairs: new Set(pairs.map(p=>[p.a,p.b].sort().join('/'))).size,
    same:pairs.some(p=>p.same), different:pairs.some(p=>!p.same),
    paired:unique(pairs.flatMap(p=>[p.a,p.b])), cross:pairs.some(p=>pairs.some(q=>
      p.same!==q.same&&[p.a,p.b].some(i=>q.a===i||q.b===i))),
    defended:defend!=null, defendedMe:defend===0, defendedAlly:defend!=null&&defend!==0&&x.roles[defend]!=='mafia',
    defendedSurvivor:defend!=null&&defend!==0&&x.roles[defend]!=='mafia'&&seats[defend].alive,
    avenged:revenge!=null,revengeHit:revenge!=null&&x.roles[revenge]==='mafia',
    targetLiar:revenge!=null&&revenge===m.changed,
    dig:x.dig?.by===0,partner:m.actors.some(i=>x.roles[i]==='mafia'&&seats[i].alive),
    partners:m.actors.some(i=>x.roles[i]==='mafia'),
  };
}
export type Facts=ReturnType<typeof roundFacts>;
