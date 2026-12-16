// npm run check:difficulty -- 500. Compare the same simple player policy at both levels.
// No notebook or speech. Vote for the most publicly marked living seat, breaking ties
// at random. Try night actions in random order without reading other players' roles.
import { addBot,runBots } from '../src/game/bots';
import { createRoom,joinSeat,applyRecommendation,setSeatReady,tick,applyPlayerAction } from '../src/game/engine';
import { makePlan,randomFor,shuffled,stories } from '../src/game/casebook';
import { startCase } from '../src/game/investigate';
import { levels } from '../src/game/solo-level';
import { NIGHT_CONFIRM_TARGET } from '../src/game/night';

const games=Number(process.argv[2]??500);
if(!Number.isSafeInteger(games)||games<1) throw Error('Expected a positive number of games');
const epoch=1770000000000;
for(const level of ['hard','humanoid'] as const) {
  const stats={games,townPlayers:0,townWins:0,mafiaWins:0,liarIsMafia:0,suspectMafia:0,
    witnesses:0,withAudit:0,days:0,mafiaCount:0,withNotebook:0};
  for(let k=0;k<games;k++) {
    const seed=(Math.imul(k+1,2654435761)^0x3e802)>>>0;
    const rng=randomFor(seed^72), player=randomFor(seed^0x672);
    Math.random=rng;
    let s=setSeatReady(joinSeat(createRoom('7359'),0,'me','하늘').state,0,true).state;
    for(let j=0;j<levels[level].bots;j++) s=addBot(s).state;
    const plan={...makePlan('story',k%stories.length,'20261216',seed),level};
    s=startCase(applyRecommendation(s).state,plan,epoch,'test').state;
    const m=s.secret.mystery!;
    const town=s.secret.roles[0]!=='mafia';
    stats.mafiaCount=s.public.config.mafia;
    stats.townPlayers+=Number(town);
    stats.liarIsMafia+=Number(s.secret.roles[m.changed]==='mafia');
    stats.suspectMafia+=m.suspects.filter(i=>s.secret.roles[i]==='mafia').length;
    stats.witnesses+=m.suspects.length;
    let audit=false;
    for(let t=epoch+1000;t<=epoch+3600000 && s.public.phase!=='ended';t+=1000){
      const p=s.public;
      if(p.seats[0].alive) {
        if(p.phase==='vote' && !s.secret.votes[0]){
          const eligible=p.seats.flatMap((r,i)=>i&&r.joined&&r.alive&&(!p.runoff||p.runoff.cands.includes(i))?[i]:[]);
          const target=shuffled(eligible,player).sort((a,b)=>(p.suspectCounts?.[b]??0)-(p.suspectCounts?.[a]??0))[0];
          if(target!=null)s=applyPlayerAction(s,{type:'vote',seat:0,target},t).state;
        } else if(p.phase==='night'&&s.secret.acks[0]==null&&!p.nightHush) {
          for(const target of shuffled(p.seats.flatMap((r,i)=>r.joined&&r.alive?[i]:[]),player)){
            const move=applyPlayerAction(s,{type:'night',seat:0,target},t);
            if(!move.error){s=applyPlayerAction(move.state,{type:'night',seat:0,target:NIGHT_CONFIRM_TARGET},t).state;break}
          }
        }
      }
      s=runBots(tick(s,t,rng),t,rng);
      audit ||= s.public.botTalk.some(l=>l.tag==='audit');
    }
    if(s.public.phase!=='ended'||!s.public.winner) throw Error('Game stalled '+seed);
    stats.withAudit+=Number(audit);
    stats.withNotebook+=Number(s.secret.mystery?.solved);
    stats.days+=s.public.day;
    stats.townWins+=Number(town&&s.public.winner==='town');
    stats.mafiaWins+=Number(!town&&s.public.winner==='mafia');
  }
  console.log(level,JSON.stringify(stats));
}
