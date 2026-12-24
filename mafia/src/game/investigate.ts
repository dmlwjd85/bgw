import { beginHearing,currentHearing,canRead,possibleOwners,challenges,registers } from './hearing';
import type { GameState } from './types';
import { appendLine, runBots, voteAnswer } from './bots';
import { answer, confession, followUp, valueOf, who } from './case-talk';
import { cast, makeCase, randomFor, shuffled, stories, trails, type Plan, type Choice, type Entry } from './casebook';
import { juniorQuestions } from './case-language';
import { nextChapterDeal, type StoryDeal } from './story-deal';
import { signature } from './case-witness';
import { episode } from './reconstruction';
import { currentAlibi, roomName } from './alibi';
import { goalById } from './missions';
import { levels, preset } from './solo-level';
import { buildLedger,discrepancy,fits } from './case-ledger';
import { recollect } from './case-links';
import { refreshSuspectCounts, setConfig, startGame, tick } from './engine';

export function startCase(lobby: GameState, plan: Plan, now: number, id: string, previous?: StoryDeal) {
  const last=plan.mode==='story'?previous:undefined;
  if(last) plan=nextChapterDeal(plan,last);
  let state = structuredClone(lobby);
  const level=plan.level??state.public.config.soloLevel??(plan.mode==='custom'?state.public.config.difficulty:undefined)??'normal';
  plan={...plan,level};
  state.public.config.soloLevel=level;
  const rng = randomFor(plan.seed);
  const role=plan.mode==='quick'?goalById(plan.goal)?.role:undefined;
  if (plan.mode !== 'custom') {
    state = setConfig(state, { ...preset(level),
      rolesCustom:true, mafia:levels[level].mafia, police:1, doctor:1, slips:false, lovers:false, lawyer:0, detective:0, avenger:0 }).state;
    if(role) {
      state=setConfig(state,{rolesCustom:true,mafia:2,police:1,doctor:1,
        lawyer:Number(role==='lawyer'),detective:Number(role==='detective'),avenger:Number(role==='avenger')}).state;
    }
    const lineup=shuffled(cast.filter(c => c.icon!==state.public.seats[0].icon && !last?.portraits.includes(c.icon)),rng)
      .filter(c=>c.name!==state.public.seats[0].name);
    for (const [seat,row] of state.public.seats.entries()) if(seat && row.joined) {
      const actor=lineup.pop()!;
      row.name=actor.name; row.icon=actor.icon;
    }
    // Daily deals are reproducible. Stories use chapter-specific history instead.
    if (plan.mode==='daily' || plan.mode==='story') delete state.secret.roleHistory;
  }
  const result=startGame(state,rng,now,'day',role,last);
  if (!result.error) {
    const m=makeCase(result.state,plan,id);
    if(level==='hard'||level==='humanoid') m.ledger=buildLedger(m);
    m.openingHistory=state.secret.roleHistory;
    result.state.secret.mystery=m;
    result.state.public.caption='「'+stories[plan.chapter][0]+'」  '+(level==='easy'?'친구 둘의 말을 들어 봐요.':'사건 수첩을 열어 증언을 확인하세요.');
    beginHearing(result.state);
  }
  return result;
}

// 말투는 traits 순서(조심·꼼꼼·수다·과묵·급함·낙천)를 따른다.
const relief=['믿어 줘서 고마워요… 정말 조마조마했어요.','확인해 줘서 고마워요. 이제 남은 사람만 살펴보죠.','거봐요! 제가 거기 있었다고 했잖아요. 이제 같이 찾아요!',
  '고마워요. 이제 진짜를 찾죠.','그럼 그렇지! 이제 진짜 마피아를 잡읍시다!','와, 다행이다! 이제 우리 힘을 합쳐요!'];
export function canStudy(s: GameState) {
  return !!s.secret.mystery && s.public.phase==='day' && !s.public.blackout && !s.public.revenge;
}
export function pauseCase(s: GameState, open: boolean, now: number) {
  const m=s.secret.mystery;
  if(!m) return;
  if(open) {
    if(canStudy(s)) m.pausedAt ??= now;
  } else if(m.pausedAt!=null) {
    const delay=Math.max(0, now-m.pausedAt);
    if(s.public.phaseEndsAt!=null) s.public.phaseEndsAt+=delay;
    if(s.secret.blackout) s.secret.blackout.at+=delay;
    delete m.pausedAt;
  }
}

export function investigate(state: GameState, move: Choice, now: number) {
  const s=structuredClone(state);
  const m=s.secret.mystery;
  const pub=s.public, day=pub.day;
  if(!m || pub.phase==='ended' || pub.phase==='lobby') return state;
  if(move.kind==='guess') {
    if(pub.seats[0].alive || s.secret.roles[0]==='mafia' || !m.actors.includes(move.seat) || m.final!=null) return state;
    m.final=move.seat;
    return s;
  }
  if(!canStudy(s) || !pub.seats[0].alive) return state;
  const trust = (delta:number) => {
    if (pub.trust) pub.trust[0]=Math.max(0, Math.min(100,pub.trust[0]+delta));
  };
  if(move.kind==='defend'||move.kind==='exhibit'||move.kind==='identify'||move.kind==='challenge') {
    const h=currentHearing(s);
    if(!h||!canRead(m,h)) return state;
    if(move.kind==='challenge') {
      const fact=challenges(s).find(c=>c.seat===move.seat);
      if(!fact||h.rebuttal!=null) return state;
      // Keep the question, response and strength as they were at the time of the challenge.
      h.rebuttal=fact.seat;
      h.exchange=fact;
      const asked=appendLine(s,0,now-1,{tag:'counter',to:fact.seat,suspect:fact.seat,
        text:who(s,fact.seat)+', '+fact.text,obj:'반대 심문'});
      return appendLine(asked,fact.seat,now,{tag:'object',to:0,text:fact.reply});
    }
    if(h.result) return state;
    if(move.kind==='exhibit') {
      const i=move.index;
      if(!Number.isInteger(i)||!h.cards[i]||i===h.given) return state;
      if(h.selected.includes(i)) h.selected=h.selected.filter(j=>j!==i);
      else if(h.selected.length<3) h.selected.push(i);
      else return state;
      return s;
    }
    if(move.kind==='identify') {
      if(move.seat===0||!h.seats.includes(move.seat)) return state;
      h.target=move.seat;
      return s;
    }
    if(h.target==null||new Set(h.selected).size!==3) return state;
    const possible=possibleOwners(h,h.selected);
    const correct=possible.length===1&&possible[0]===h.target;
    h.result=pub.hearing=correct?'proved':'failed';
    trust(correct?13:-14);
    const title=registers[h.register]+' '+(h.slot+1)+'번';
    const list=h.selected.map(i=>i+1).sort().join('·');
    const text='영수증 '+list+'번을 대조했어요. '+title+'은 제가 아니라 '+who(s,h.target)+' 차례였어요.';
    return appendLine(s,0,now,{tag:'defense',text,obj:correct?'기록으로 반박':'입증 실패'});
  }
  if(move.kind==='alibi') {
    const a=currentAlibi(s);
    if(!a||a.result||!a.seats.includes(move.seat)||a.checked.includes(move.seat)) return state;
    const match=move.seat===a.clear;
    if(move.same!==match) { // 맞는 답은 알려 주지 않고 다시 보게 한다
      if(m.plan.level!=='easy') trust(-3);
      return s;
    }
    if(!match) {
      a.checked.push(move.seat);
      return s;
    }
    trust(4);
    // 내가 마피아면 아무에게도 알리지 않는다. 그 사람은 결백을 밝힐 길을 잃는다.
    if(s.secret.roles[0]==='mafia') {
      a.result='hidden';
      return s;
    }
    a.result='cleared';
    // 내가 붙여 둔 물음표는 떼어 준다. 결백이 밝혀졌으니까.
    if(s.secret.suspects[0]===a.clear) {
      s.secret.suspects[0]=null;
      refreshSuspectCounts(s);
    }
    const text=(a.from?who(s,a.from)+'이 남긴 쪽지를':'집사의 순찰 기록을')+' 풀었어요. '+who(s,a.clear)+'은 그때 '+roomName(a.room)+'에 있었어요. 마피아가 아니에요!';
    const told=appendLine(s,0,now-1,{tag:'cleared',to:a.clear,text,obj:'결백 확인!'});
    return appendLine(told,a.clear,now,{tag:'relief',to:0,text:relief[m.voices[a.clear]]});
  }
  if(move.kind==='writer') {
    if(!m.reconstruction?.complete || m.signature?.identified) return state;
    const puzzle=signature(m);
    if(!puzzle?.seats.includes(move.seat)) return state;
    const progress=m.signature??={rejected:[],identified:false};
    if((m.ledger?.doubleLie && progress.rejected.length>=1)||progress.rejected.includes(move.seat)) return state;
    if(move.seat!==puzzle.writer) progress.rejected.push(move.seat);
    else {
      progress.identified=true;
      trust(2);
    }
    return s;
  }
  if(move.kind==='mark') {
    if(!m.actors.includes(move.seat) || !['trust','suspect','later'].includes(move.mark)) return state;
    const marks=m.marks??={};
    if(marks[move.seat]===move.mark) delete marks[move.seat];
    else marks[move.seat]=move.mark;
    return s;
  }
  if(move.kind==='deduce') {
    if(!m.solved || m.reconstruction?.complete || m.trail!==m.plan.chapter) return state;
    const r=episode(m), progress=m.reconstruction??={wrong:[],complete:false};
    if(m.ledger?.doubleLie && progress.wrong.length>=1) return state;
    if(!Number.isInteger(move.choice) || !r.options[move.choice] || progress.wrong.includes(move.choice)) return state;
    if(move.choice!==r.correct) {
      progress.wrong.push(move.choice);
      return s;
    }
    progress.complete=true;
    trust(3);
    return appendLine(s,0,now,{tag:'deduction',text:r.solution,obj:'알아냈어요!'});
  }
  const prompt=(seat:number,question:string)=>appendLine(s,0,now-1,{tag:m.ledger?.doubleLie&&move.kind==='support'?'vouch':'interviewer',text:who(s,seat)+', '+question,to:seat});
  const write=(row:Entry, obj?:string) => {
    m.notes.push(row);
    if(!pub.seats[row.seat].alive) return s; // a departed guest's written statement isn't live chat
    return appendLine(prompt(row.seat,row.question),row.seat,now,{tag:'interview',text:row.text, obj});
  };
  const ledger=m.ledger;
  if(move.kind==='draft') {
    if(!ledger||m.solved || !m.suspects.includes(move.seat) || !Number.isInteger(move.slot) ||
       move.slot<0 || move.slot>m.suspects.length) return state;
    if(move.slot===0) ledger.accused=move.seat;
    else {
      const board=ledger.draft??=Array(m.suspects.length).fill(0);
      const old=board.indexOf(move.seat);
      if(old>=0) board[old]=board[move.slot-1];
      board[move.slot-1]=old===move.slot-1?0:move.seat;
    }
    return s;
  }
  if(move.kind==='restore') {
    const {order,liar}=move;
    if(!ledger || m.solved || (ledger.doubleLie && ledger.attempts>=2) || !m.suspects.includes(liar) || order.length!==m.suspects.length ||
      !m.suspects.every(i=>order.includes(i)&&m.notes.some(n=>n.seat===i && n.kind==='where'))) return state;
    const match=discrepancy(ledger.rows,m.claims,order);
    ledger.attempts++;
    if(match!==liar || !fits(ledger.clues,ledger.doubleLie,order,liar,ledger.shift)) {
      m.mistakes++;
      trust(ledger.doubleLie?-12:-3);
      return s;
    }
    m.solved=true;
    trust(9);
    return write({seat:liar,kind:'compare',question:'장부에서 이름과 순서를 복원했어요.',day,
      text:confession(m)},'모순 발견!');
  }
  if(move.kind==='compare') {
    if(ledger) return state;
    const a=m.notes[move.left], b=m.notes[move.right];
    if(!a || !b || m.solved || a.subject==null || a.subject!==b.subject ||
      a.kind===b.kind || a.value==null || b.value==null || m.compared.includes(a.subject)) return state;
    const seat=a.subject, equal=a.value===b.value, claimed=move.same===true;
    if(claimed && !equal) { // 다른데 같다고 했다: 답은 알려 주지 않고 다시 보게 한다
      m.mistakes++;
      trust(-3);
      return s;
    }
    m.compared.push(seat);
    m.solved=!equal;
    const question=m.plan.level==='easy'?'친구의 말과 기록을 봤어요.':'증언과 사본을 대조했어요.';
    if (m.solved) {
      trust(9);
      return write({ seat, kind:'compare', question, day, text:confession(m) },m.plan.level==='easy'?'찾았어요!':'모순 발견!');
    }
    if(m.plan.level==='easy') return write({seat,kind:'compare',question,day,text:'둘 다 같아요. 다른 친구의 말을 들어 봐요.'});
    // 같은 걸 같다고 본 것은 바른 확인이다. 다르다고 몰아세웠을 때만 믿음을 잃는다.
    if(claimed) return write({ seat, kind:'compare', question, day, text:'봐요, 제 말과 기록이 같죠? 다른 사람도 확인해 보세요.' });
    m.mistakes++;
    trust(-3);
    m.bond[seat]--;
    return write({ seat, kind:'compare', question, day, text:'제 말과 기록이 같아요. 둘 다 ‘'+valueOf(m,a.value)+'’이잖아요.' });
  }
  const seat=move.seat;
  if(!m.actors.includes(seat)) return state;
  const history=m.notes.filter(n=>n.seat===seat && n.kind===move.kind);
  if(move.kind==='pin') {
    const line=pub.botTalk?.find(l=>l.seat===seat && l.text===move.text);
    if (!line || history.some(n=>n.text===move.text) || history.length>=10) return state;
    m.notes.push({seat,day:Number(line.key.split(':')[1])||day,kind:'pin',question:'표시한 말',text:line.text,tag:line.tag,reason:line.why,target:line.about??line.to});
    return s;
  }
  const {kind}=move;
  const live=pub.seats[seat].alive;
  if(ledger && (kind==='record'||(kind==='where'&&!m.suspects.includes(seat)))) return state;
  if (!live && kind!=='record' && kind!=='where') return state;
  if(kind==='link') {
    const memory=recollect(s,seat,move.source??-1);
    return memory?write({seat,kind,day,...memory}):state;
  }
  if(kind==='why') {
    const source=move.source ?? -1, old=m.notes[source];
    if(old?.seat!==seat || old.kind==='why' || history.some(n=>n.source===source)) return state;
    return write({seat,kind,day,source,...followUp(s,seat,source)});
  }
  if (history.filter(n=>n.day===day).length >= (kind==='where'||kind==='suspect'?2:1)) return state;
  const tr=trails[m.trail];
  if (kind==='vote') {
    if (day<2) return state;
    const out=voteAnswer(s,seat,now);
    const question='지난 투표에서 누구를 골랐어요?';
    m.notes.push({seat,day,kind,question,text:out.text,target:out.about});
    return appendLine(prompt(seat,question),seat,now,out);
  }
  if (kind==='support') m.bond[seat]=Math.min(2,m.bond[seat]+1);
  if (kind==='press') m.bond[seat]=Math.max(-2,m.bond[seat]-1);
  const question={where:tr[0]+' '+tr[1],record:'맡아 둔 사본을 보여 주세요.',suspect:'누구를 의심해요? 이유는요?',
    press:'정말 숨긴 게 없어요?',support:'저는 당신 말을 믿어요.'}[kind];
  const row:Entry = {seat,kind,day,question,text:answer(s,seat,kind)};
  if(m.plan.level==='easy') {
    if(kind==='record') row.question='기록을 보여 줘요.';
    if(kind==='where') row.question=juniorQuestions[m.trail];
  } else if(ledger && kind==='where') row.question=tr[1]+' 장부엔 언제 적었죠?';
  if (kind==='where') {
    row.subject=seat;
    row.value=m.solved ? m.truth[seat] : m.claims[seat];
  }
  if (kind==='record') {
    row.subject=m.witness.indexOf(seat);
    row.value=m.truth[row.subject];
  }
  if (kind==='suspect' && m.opinion[seat]!=null) {
    const target=m.opinion[seat];
    if (pub.seats[target]?.alive) row.target=target;
  }
  return write(row);
}

// The player has already left the table. Run the same decisions and deadlines in virtual time.
export function fastEnding(state: GameState, now:number) {
  if(!state.secret.mystery || state.public.seats[0].alive || state.public.phase==='lobby' || state.public.revenge) return state;
  let s=structuredClone(state);
  pauseCase(s,false,now);
  for(let step=0;step<3600 && s.public.phase!=='ended';step++) {
    now+=1000;
    s=runBots(tick(s,now,Math.random),now);
  }
  return s.public.phase==='ended' ? s : state;
}

export function transcript(s: GameState, n: Entry) {
  return who(s,n.seat)+' · '+n.day+'일차';
}
