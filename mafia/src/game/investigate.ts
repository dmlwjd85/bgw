import type { GameState } from './types';
import { appendLine, runBots, voteAnswer } from './bots';
import { answer, confession, valueOf, who } from './case-talk';
import { cast, makeCase, randomFor, shuffled, stories, trails, type Plan, type Choice, type Entry } from './casebook';
import { setConfig, startGame, tick } from './engine';

export function startCase(lobby: GameState, plan: Plan, now: number, id: string) {
  let state = structuredClone(lobby);
  const rng = randomFor(plan.seed);
  if (plan.mode !== 'custom') {
    state = setConfig(state, { daySeconds: plan.mode==='quick'?45:75, nightStepSeconds: 20, voteSeconds: 20,
      difficulty: plan.mode==='story' ? (plan.chapter<3?'easy':plan.chapter>6?'hard':'normal') : 'normal',
      rolesCustom:false, slips:false, lovers:false, lawyer:0, detective:0, avenger:0, talkSpeed:1 }).state;
    const lineup=shuffled(cast.filter(c => c.icon!==state.public.seats[0].icon && c.name!==state.public.seats[0].name),rng);
    for (const [seat,row] of state.public.seats.entries()) if(seat && row.joined) {
      const actor=lineup.pop()!;
      row.name=actor.name; row.icon=actor.icon;
    }
    // A replay or today's case starts from the same deal, independent of earlier roles.
    if (plan.mode==='daily' || plan.mode==='story') delete state.secret.roleHistory;
  }
  const result=startGame(state,rng,now);
  if (!result.error) {
    const m=makeCase(result.state,plan,id);
    result.state.secret.mystery=m;
    result.state.public.caption='「'+stories[plan.chapter][0]+'」  사건 수첩을 열어 증언을 확인하세요.';
  }
  return result;
}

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
  const write=(row:Entry, obj?:string) => {
    m.notes.push(row);
    if(!pub.seats[row.seat].alive) return s; // a departed guest's written statement isn't live chat
    return appendLine(s,row.seat,now,{tag:'interview',text:row.text, obj});
  };
  if(move.kind==='compare') {
    const a=m.notes[move.left], b=m.notes[move.right];
    if(!a || !b || m.solved || a.subject==null || a.subject!==b.subject ||
      a.kind===b.kind || a.value==null || b.value==null || m.compared.includes(a.subject)) return state;
    const seat=a.subject;
    m.compared.push(seat);
    m.solved=a.value!==b.value;
    const question='증언과 사본을 대조했어요.';
    if (m.solved) {
      trust(9);
      return write({ seat, kind:'compare', question, day, text:confession(m) },'모순 발견!');
    }
    m.mistakes++;
    trust(-3);
    m.bond[seat]--;
    return write({ seat, kind:'compare', question, day, text:'제 말과 기록이 같아요. 둘 다 ‘'+valueOf(m,a.value)+'’이잖아요.' });
  }
  const seat=move.seat;
  if(!m.actors.includes(seat)) return state;
  const history=m.notes.filter(n=>n.seat===seat && n.kind===move.kind);
  if(move.kind==='pin') {
    if (!pub.botTalk?.some(l=>l.seat===seat && l.text===move.text) || history.some(n=>n.text===move.text) || history.length>=10) return state;
    m.notes.push({seat,day,kind:'pin',question:'표시한 말',text:move.text});
    return s;
  }
  const {kind}=move;
  const live=pub.seats[seat].alive;
  if (!live && kind!=='record' && kind!=='where') return state;
  if (history.filter(n=>n.day===day).length >= (kind==='where'||kind==='suspect'?2:1)) return state;
  const tr=trails[m.trail];
  if (kind==='vote') {
    if (day<2) return state;
    const out=voteAnswer(s,seat,now);
    m.notes.push({seat,day,kind,question:'지난 투표에서 누구를 골랐어요?',text:out.text});
    return appendLine(s,seat,now,out);
  }
  if (kind==='support') m.bond[seat]=Math.min(2,m.bond[seat]+1);
  if (kind==='press') m.bond[seat]=Math.max(-2,m.bond[seat]-1);
  const question={where:tr[0]+' '+tr[1],record:'맡아 둔 사본을 보여 주세요.',suspect:'누구를 의심해요? 이유는요?',
    press:'정말 숨긴 게 없어요?',support:'저는 당신 말을 믿어요.'}[kind];
  const row:Entry = {seat,kind,day,question,text:answer(s,seat,kind)};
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
    if (!pub.seats[target]?.alive) m.opinion[seat]=-1;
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
