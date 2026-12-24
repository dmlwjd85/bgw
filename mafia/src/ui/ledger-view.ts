import { clueText,holds,discrepancy,ruleText,falseSpeaker } from '../game/case-ledger';
import { trails } from '../game/casebook';
import { valueOf } from '../game/case-talk';
import type { GameState } from '../game/types';
import { clueArt } from './clue-art';
import { esc } from './text';
import { seatIcon } from './icons';

export function ledgerView(s:GameState, reveal=false) {
  const m=s.secret.mystery!, l=m.ledger!;
  const name=(i:number)=>esc(s.public.seats[i]?.name??'');
  const table=l.rows.map((v,k)=>'<div><small>'+(k+1)+'번</small>'+clueArt(m.trail,v)+valueOf(m,v)+'<small>'+(l.draft?.[k]?name(l.draft[k]):'—')+'</small></div>').join('');
  const text=(i:number)=>clueText(l.clues.find(c=>c.a===i)!,name);
  const done=m.solved||reveal;
  const read=(i:number)=>m.notes.some(n=>n.kind==='where' && n.seat===i);
  if(done) {
    const i=m.changed;
    const speaker=l.doubleLie?falseSpeaker(l.order,i,l.shift):i;
    return '<h3>복원한 장부</h3><div class="ledger-answer">'+l.order.map((j,k)=>
      '<div>'+clueArt(m.trail,l.rows[k])+'<b>'+(k+1)+'번　'+name(j)+'</b>　'+valueOf(m,l.rows[k])+(j===i?'　← '+valueOf(m,m.claims[i])+' 주장':'')+'</div>').join('')+
      '</div><p>'+name(i)+' 님이 내용을 다르게 말했어요.</p><p>'+name(speaker)+' 님이 말한 순서　“'+text(speaker)+'”</p><p>'+
      (l.doubleLie?'이 말도 거짓이에요.':'순서는 사실대로 말했어요.')+'</p>';
  }
  if(l.doubleLie && l.attempts>=2) return '<p class="case-feedback">장부 제출 기회를 모두 썼어요. 결말에서 정답을 확인하세요. 반박과 투표는 계속할 수 있어요.</p>';
  const draft=l.draft??l.rows.map(()=>0);
  const complete=draft.every(Boolean) && l.accused!=null && m.suspects.every(read);
  const slots=m.suspects.map(i=>{
    const head='<div class="ledger-person"><img src="'+seatIcon(s.public.seats[i],i)+'" alt=""><b>'+name(i)+'</b>';
    const value=m.notes.find(n=>n.kind==='where' && n.seat===i)?.value;
    if(value==null) return '<section>'+head+'<button data-file="collect-'+i+'">증언 듣기</button></div></section>';
    const selected=draft.indexOf(i);
    return '<section>'+head+'<span>'+clueArt(m.trail,value)+valueOf(m,value)+'</span>'+
      '<button data-file="liar-'+i+'" aria-pressed="'+(l.accused===i)+'">'+(l.accused===i?'지목함':'지목')+'</button></div>'+
      '<p>'+text(i)+'</p><div class="ledger-select">'+l.rows.map((_,k)=>
        '<button data-file="slot-'+i+'-'+(k+1)+'" aria-label="'+name(i)+' '+(k+1)+'번 줄" aria-pressed="'+(selected===k)+'">'+(k+1)+'</button>').join('')+'</div></section>';
  }).join('');
  const unread=m.suspects.filter(i=>!read(i)).length;
  return '<p>'+(unread?'먼저 모두의 말을 들어요. 그다음 장부의 빈 줄에 이름을 맞춰요.':'번호를 눌러 각자의 줄을 정하고(먼저 쓴 사람이 1번), 내용을 속인 사람을 <b>지목</b>해요.')+'</p>'+(unread?'<button type="button" class="case-gold" data-file="hearall">'+(unread===m.suspects.length?'모두의 증언 듣기':'남은 '+unread+'명 증언 듣기')+'</button>':'')+
    '<div class="ledger-sticky"><small>'+trails[m.trail][3]+'　·　'+ruleText(l)+'</small>'+
    '<div class="ledger-table">'+table+'</div></div><div class="ledger-grid">'+slots+'</div>'+
    '<button data-file="restore" class="case-gold" '+(complete?'':'disabled')+'>'+
    (complete?(l.doubleLie?'장부 제출 · 남은 기회 '+(2-l.attempts)+'회':'추리 제출하기'):!m.suspects.every(read)?'먼저 모두의 증언을 들어요':draft.includes(0)?'각자의 줄을 정해요':'내용을 속인 한 명을 지목해요')+'</button>'+
    '<small>이미 쓴 번호를 누르면 자리를 맞바꿔요. 같은 번호를 다시 누르면 비워져요. 틀리면 신뢰도가 '+(l.doubleLie?'12':'3')+' 내려가요.</small>';
}

// Only use the player's proposed order to explain why it cannot work.
export function reviewDraft(s:GameState) {
  const m=s.secret.mystery!,l=m.ledger!,order=l.draft!;
  if(l.doubleLie) return '신뢰도 −12　'+(l.attempts>=2?'장부 제출 종료':'마지막 한 번이 남았어요. '+ruleText(l));
  const wrong=discrepancy(l.rows,m.claims,order);
  const error=l.clues.find(c=>!holds(c,order));
  const prefix='다시 살펴봐요. 신뢰도 −3　';
  if(error) return prefix+s.public.seats[error.a].name+' 님의 순서 설명과 맞지 않아요.';
  return prefix+(wrong<0?'내용이 다른 사람은 딱 한 명이어야 해요.':'지목한 사람의 말과 그 줄의 기록을 비교하세요.');
}
