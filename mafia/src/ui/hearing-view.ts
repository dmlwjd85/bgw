import { allCards,canRead,challenges,currentHearing,possibleOwners,proofSets,receipt,registers,type Hearing } from '../game/hearing';
import type { GameState } from '../game/types';
import { seatIcon } from './icons';
import { esc } from './text';
import './hearing.css';

const name=(s:GameState,i:number)=>esc(s.public.seats[i].name);
const face=(s:GameState,i:number)=>'<img alt="" src="'+seatIcon(s.public.seats[i],i)+'">';
const ids=(list:number[])=>list.map(i=>i+1).sort().join(' · ');
const heading=(h:Hearing)=>registers[h.register]+' '+(h.slot+1)+'번';
const clue=(s:GameState,h:Hearing,i:number)=>receipt(h.cards[i],j=>name(s,j)+' 님');

export function hearingButton(s:GameState) {
  const h=currentHearing(s);
  if(!h) return '';
  const status=h.result==='proved'?'반박 성공':h.result==='failed'?'입증 실패':'내 이름이 도용됐어요';
  return '<button class="trial-open" data-file="hearing"><i class="relic letter"></i><span><b>'+status+'</b><small>'+
    heading(h)+'　·　'+(h.result?'결과 보기':'투표 전에 반박하기')+'</small></span><b>›</b></button>';
}
function solution(s:GameState,h:Hearing) {
  const group=proofSets(h)[0];
  const owner=possibleOwners(h,allCards)[0];
  const a=possibleOwners(h,group.slice(0,2)).map(i=>name(s,i)).join(' 또는 ');
  return '<p><b>영수증 '+ids(group)+'번</b></p><ol>'+group.map(i=>'<li value="'+(i+1)+'">'+clue(s,h,i)+'</li>').join('')+
    '</ol><p>앞의 두 장으로는 '+a+'까지 좁혀져요. 마지막 조건까지 맞는 '+(h.slot+1)+'번은 <b>'+name(s,owner)+' 님</b>뿐이에요.</p>';
}
function transcript(s:GameState,h:Hearing) {
  const exchange=h.exchange;
  if(!exchange) return '';
  return '<article class="trial-answer"><b>'+name(s,0)+' 님의 반대 심문</b><p>'+esc(exchange.text)+
    '</p><b>'+name(s,exchange.seat)+' 님의 답변</b><p>'+esc(exchange.reply)+'</p></article>';
}
export function hearingReport(s:GameState) {
  if(s.public.phase!=='ended') return '';
  return (s.secret.mystery?.hearings??[]).map(h=>'<details class="case-summary trial-proof"><summary>'+h.day+'일차　'+heading(h)+'　·　'+
    (h.result==='proved'?'반박 성공':h.result==='failed'?'입증 실패':'미제출')+'</summary>'+solution(s,h)+transcript(s,h)+'</details>').join('');
}

export function hearingView(s:GameState) {
  const h=currentHearing(s),m=s.secret.mystery!;
  if(!h) return '';
  const top='<div class="drama-frame"><div><small>'+h.day+'일차　·　'+name(s,h.accuser)+' 님의 의심</small><h3>'+heading(h)+'</h3></div>'+face(s,h.accuser)+'</div>';
  const facts=challenges(s);
  if(h.result) {
    const won=h.result==='proved';
    const chosen=possibleOwners(h,h.selected);
    const reason=chosen.length>1?'제출한 세 장만 보면 '+chosen.map(j=>name(s,j)).join(' 또는 ')+'도 가능해요.':'제출한 증거가 가리킨 사람과 답이 달라요.';
    return '<section class="trial-proof">'+top+'<div role="status"><h3>'+(won?'반박 성공　·　신뢰도 +13':'입증 실패　·　신뢰도 −14')+
      '</h3><p>'+(won?'기록에 대한 의심이 줄었어요. 직업에 대한 다른 증거는 여전히 유효해요.':reason+' 오늘은 더 제출할 수 없어요.')+'</p></div>'+
      (won&&h.rebuttal==null&&facts.length?'<h3>반대 심문 · 한 사람만</h3><p>근거가 뚜렷할수록 다른 사람의 표를 움직이기 쉬워요. 장부를 먼저 풀면 다른 증거가 생길 수도 있어요.</p>'+
        facts.map(c=>'<button class="cross-examine" data-file="challenge-'+c.seat+'">'+face(s,c.seat)+'<span><b>'+name(s,c.seat)+' 님에게 묻기</b><small>'+esc(c.text)+'</small></span></button>').join(''):'')+
      transcript(s,h)+
      '<button data-file="book" class="case-gold">'+(m.solved?'장부 다시 보기':'장부 맞추기')+'</button>'+
      '<details class="case-summary"><summary>반박 풀이 보기</summary>'+solution(s,h)+'</details></section>';
  }
  const read=(i:number)=>m.notes.some(n=>n.seat===i&&n.kind==='where');
  const ready=canRead(m,h);
  const roles=h.seats.map(j=>name(s,j)+(j===0?'(나)':'')).join(' · ');
  return `<section class="trial-proof">${top}
    <p><b>${h.slot+1}번</b>에 누가 내 이름을 덧썼어요. 투표 전에 진짜 주인을 찾아야 의심이 풀려요.</p>
    <div class="trial-roster">${roles}</div>
    ${!ready?`<h3>증언과 영수증 모으기</h3>
      <p>세 사람의 기록부터 받아요. 자리를 떠난 사람의 기록도 남아 있어요.</p>
      <button type="button" class="case-gold" data-file="hearall">기록 모두 받기</button>
      <div class="trial-people">${h.witnesses.map(i=>'<button data-file="recover-'+i+'" '+(read(i)?'disabled':'')+'>'+face(s,i)+'<b>'+name(s,i)+'</b><small>'+(read(i)?'✓ 확인':'기록 받기')+'</small></button>').join('')}</div>`:
      `<h3>영수증 세 장 고르기　${h.selected.length} / 3</h3>
       <p>영수증은 모두 사실이에요. 고른 세 장만으로 <b>${h.slot+1}번</b>이 한 사람으로 좁혀져야 해요.${h.given!=null?' <b>첫 장은 골라 뒀어요. 두 장만 더 찾아요.</b>':''}</p>
       ${h.cards.map((_,i)=>'<button class="receipt" data-file="exhibit-'+i+'" aria-pressed="'+h.selected.includes(i)+'" '+(i===h.given||!h.selected.includes(i)&&h.selected.length===3?'disabled':'')+'><b>'+(i+1)+'</b><span>'+(i===h.given?'<small class="trial-given">길잡이</small>':'')+clue(s,h,i)+'</span></button>').join('')}
       <h3>실제 ${h.slot+1}번은 누구였나요?</h3>
       <div class="trial-people">${h.seats.filter(i=>i!==0).map(i=>'<button data-file="identify-'+i+'" aria-pressed="'+(h.target===i)+'">'+face(s,i)+'<b>'+name(s,i)+'</b></button>').join('')}</div>
       <button class="case-gold" data-file="defend" ${h.target==null||h.selected.length!==3?'disabled':''}>반박 제출 · 오늘 한 번</button>
       <small>틀리면 신뢰도가 14 내려가요. 제출 전에는 선택을 바꿀 수 있어요.</small>`}
    <button data-file="book">장부 맞추기</button></section>`;
}
