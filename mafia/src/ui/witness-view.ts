import type { PrivateState,PublicState } from '../game/types';
import { activeAxes,answerChoice,askChoice,asked,asset,axisOf,bit,candidates,canSpeak,detail,features,incidents,
  latest,moment,opposeChoice,pending,premise,questioned,sayChoice,statements,viewpoint,type Incident,type Testimony } from '../game/witness';
import { seatIcon } from './icons';
import { esc } from './text';
import { clueArt } from './clue-art';
import './clue-art.css';
import './witness.css';

export type WitnessTab='memory'|'debate'|'book';
export const hasBook=(p:PublicState)=>!!p.incident&&['day','ended'].includes(p.phase)&&!p.blackout&&!p.revenge;
const label={tell:'증언',oppose:'반박',ask:'질문',answer:'답변'};
const name=(p:PublicState,i:number)=>esc(p.seats[i].name);
const face=(p:PublicState,i:number)=>'<img alt="" src="'+seatIcon(p.seats[i],i)+'">';
const art=(c:Incident,a:number,v:number)=>clueArt(features[a].trail,asset(c,a,v));
const go=(t:WitnessTab,title:string)=>'<button data-act="w-tab" data-page="'+t+'">'+title+'</button>';
const action=(n:number,title:string,style='')=>'<button class="'+style+'" data-act="w-send" data-choice="'+n+'">'+title+'</button>';
const clue=(c:Incident,a:number,v:number)=>art(c,a,v)+'<b>'+detail(c,a,v)+'</b>';
function outcome(p:PublicState,c:Incident) {
  const end=c.reveal;
  if(!end||p.phase!=='ended')return '';
  return '<div class="wi-end"><small>사건의 전말</small><h3>의뢰인은 '+name(p,end.sender)+' 님</h3><p>'+
    activeAxes(c).map(a=>detail(c,a,bit(end.truth,a))).join(' · ')+'</p></div>';
}
export function incidentPublic(p:PublicState) {
  const c=p.incident;
  if(!c) return '';
  if(p.phase==='ended') return outcome(p,c);
  if(p.phase!=='day') return '';
  const last=c.log?.at(-1);
  return '<div class="wi-wall"><b>'+incidents[c.story][0]+'　·　증언 '+new Set(statements(c).map(x=>x.seat)).size+'명</b><p>'+
    (last?name(p,last.seat)+' 님의 '+label[last.kind]+'　'+esc(last.text):'각자 휴대폰에서 본 일을 확인하고 서로 물어보세요.')+'</p></div>';
}
function memory(p:PublicState,me:PrivateState,c:Incident) {
  const card=me.memory;
  if(!card||card.token!==c.token)return '<p>내 기억을 불러오고 있어요.</p>';
  const seat=me.seat,a=axisOf(card.view),v=card.value;
  const [place,saw,why]=viewpoint(card.view);
  const mine=latest(c,seat),q=pending(c,seat,p.day);
  const text=incidents[c.story];
  return '<div class="wi-cover"><small>같은 밤, 서로 다른 기억</small><h3>'+text[0]+'</h3></div>'+
    '<p>'+text[1]+' '+text[2]+'</p><p class="wi-gold">'+premise+'</p>'+
    '<article class="wi-secret"><small>나만 보는 기억　·　'+place+'</small><small class="wi-time">'+moment(c,card.view)+'</small><div>'+art(c,a,v)+'<p>'+saw+' <b>분명 '+detail(c,a,v)+'이었어요.</b></p></div>'+
    '<p>'+why+'</p>'+
    (card.sender!=null?'<p class="wi-gold">'+(seat===card.sender?'당신이 심부름꾼을 보냈어요.':'의뢰인은 같은 편 '+name(p,card.sender)+' 님이에요.')+' 본 대로 말해도 돼요.</p>':'')+'</article>'+
    (mine?'<p>내가 한 증언　<b>'+detail(c,a,mine.value)+'</b></p>':'')+
    (!canSpeak(p,seat)?'<p>지금은 기록만 볼 수 있어요.</p>':
      mine?go('debate',q?'내게 온 질문에 답하기':'다른 사람의 증언 보기'):
      '<p>어떻게 말할까요? 한 가지만 공개할 수 있어요. 질문을 받으면 정정할 수 있어요.</p>'+
      '<div class="wi-choices">'+action(sayChoice(v),'<small>본 대로 증언</small>'+clue(c,a,v),'wi-truth')+
      action(sayChoice(1-v),'<small>다르게 증언</small>'+clue(c,a,1-v))+'</div><small>버튼을 누르면 바로 원탁에 전해져요. 나중에 말해도 돼요.</small>');
}
function exchange(p:PublicState,c:Incident,r:Testimony) {
  const value=axisOf(r.view);
  const checked=p.phase==='ended'&&c.reveal&&r.kind!=='ask'
    ?(bit(c.reveal.truth,value)===r.value?' · 사실과 일치':' · 실제와 다름'):'';
  return '<article class="wi-line"><header>'+face(p,r.seat)+'<b>'+name(p,r.seat)+'</b><small>'+r.day+'일차　'+label[r.kind]+checked+'</small></header><p>'+esc(r.text)+'</p></article>';
}
function debate(p:PublicState,me:PrivateState,c:Incident) {
  const seat=me.seat,card=me.memory;
  const latestClaim=latest(c,seat),q=pending(c,seat,p.day);
  const active=canSpeak(p,seat)&&card?.token===c.token;
  const list=statements(c).reverse().filter(r=>latest(c,r.seat)===r);
  const reply=q&&active&&latestClaim&&card?'<article class="wi-question"><b>'+name(p,q.seat)+' 님이 내게 물었어요</b><p>'+esc(q.text)+'</p>'+
    '<p>'+viewpoint(card.view)[2]+'</p><div class="wi-choices">'+[latestClaim.value,1-latestClaim.value].map((v,i)=>action(answerChoice(v),
    '<small>'+(i?'정정하기':'그대로 답하기')+'</small>'+detail(c,axisOf(card.view),v),i?'':'wi-truth')).join('')+'</div></article>':'';
  const rows=list.map(r=>{
    const a=axisOf(r.view),from=r.seat;
    const canAsk=active&&seat!==from&&p.seats[from].alive&&!asked(c,seat,p.day)&&!questioned(c,from,p.day);
    const refute=canAsk&&card&&axisOf(card.view)===a&&r.value!==(latestClaim?.value??card.value);
    const opposed=list.some(o=>axisOf(o.view)===a&&o.value!==r.value);
    const waiting=pending(c,from,p.day);
    return '<article class="wi-line"><header>'+face(p,from)+'<b>'+name(p,from)+'</b><small>'+viewpoint(r.view)[0]+'</small></header>'+
      '<div class="wi-fact">'+art(c,a,r.value)+'<b>'+detail(c,a,r.value)+'</b>'+(opposed?'<small>증언 엇갈림</small>':'')+'</div>'+
      '<p>'+esc(r.text)+'</p>'+
      (waiting?'<small>'+name(p,waiting.seat)+' 님이 '+(waiting.kind==='ask'?'근거를 물었어요':'반박했어요')+'</small>':'')+
      (canAsk?'<div class="wi-buttons">'+action(askChoice(from),'근거 묻기')+
        (refute?action(opposeChoice(from),detail(c,a,1-r.value)+'으로 반박','wi-counter'):'')+'</div>':'')+'</article>';
  }).join('');
  return reply+'<p>'+(active?(asked(c,seat,p.day)?'오늘 질문을 썼어요. 나에게 온 질문에는 답할 수 있어요.':'하루 한 사람에게 근거를 묻거나 같은 단서로 반박해요. 반박하면 내 증언도 공개돼요.'):'공개된 기록을 살펴보세요.')+'</p>'+
    (rows||'<p>아직 증언이 없어요. 먼저 본 일을 말해 볼까요?</p>')+
    (rows?go('book','의뢰 장부에서 비교하기'):go('memory','내 기억 확인하기'))+history(p,c);
}
function history(p:PublicState,c:Incident) {
  return c.log?.length?'<h3>처음부터 다시 보기</h3>'+c.log.map(r=>exchange(p,c,r)).join(''):'';
}
function register(p:PublicState,c:Incident,filters:number[]) {
  const axes=activeAxes(c),list=candidates(c,filters);
  const choices=axes.map(a=>{
    return '<div class="wi-choices">'+[0,1].map(v=>{
      const voices=statements(c).filter(r=>latest(c,r.seat)===r&&axisOf(r.view)===a&&r.value===v);
      return '<button data-act="w-filter" data-axis="'+a+'" data-value="'+v+'" aria-pressed="'+(filters[a]===v)+'">'+
        clue(c,a,v)+'<small>'+(voices.map(r=>name(p,r.seat)).join(' · ')||'증언 없음')+'</small></button>';
    }).join('')+'</div>';
  }).join('');
  const lines=c.guests.map(g=>'<tr class="'+(list.includes(g)?'':'wi-out')+'"><th>'+name(p,g.seat)+'</th>'+
    axes.map(a=>'<td>'+(bit(g.known,a)?features[a].items[asset(c,a,bit(g.bits,a))]:'?')+'</td>').join('')+'</tr>').join('');
  return '<p>손님마다 심부름꾼에게 주문한 차림과 봉투가 달라요. 믿을 만한 증언을 눌러 대조해 보세요. 한 번 더 누르면 해제돼요.</p>'+
    choices+'<div class="wi-result"><small>내 추리 · 나에게만 보임</small><h3>가능한 의뢰인 '+list.length+'명</h3><p>'+
    list.map(g=>name(p,g.seat)).join(' · ')+'</p></div><p>물에 번진 칸은 <b>?</b>로 남았어요. 어느 쪽도 가능해요. 의뢰인에서 빠져도 다른 마피아일 수 있어요.</p>'+
    '<table><thead><tr><th>손님</th>'+axes.map(a=>'<th>'+features[a].label+'</th>').join('')+'</tr></thead><tbody>'+lines+'</tbody></table>';
}
export function witnessSheet(p:PublicState,me:PrivateState,tab:WitnessTab,filters:number[],msg:string) {
  const c=p.incident;
  if(!c||!hasBook(p))return '';
  const n=new Set(statements(c).map(r=>r.seat)).size;
  const end=p.phase==='ended';
  const need=!end&&pending(c,me.seat,p.day);
  return '<div class="wi-veil" id="wi-veil"><section class="wi-sheet" role="dialog" aria-modal="true" aria-label="현장 수첩">'+
    '<header><h2>현장 수첩</h2>'+(end?'':'<small><span data-clock></span>초</small>')+'<button data-act="w-close">'+(end?'결과로':'원탁으로')+'</button></header>'+
    (end?'':'<nav aria-label="수첩 쪽">'+go('memory','내 기억')+go('debate',need?'답변 요청':'증언 '+n)+go('book','의뢰 장부')+'</nav>')+
    '<div class="wi-body" data-tab="'+tab+'">'+(msg?'<b role="status">'+esc(msg)+'</b>':'')+
    (need&&tab!=='debate'?'<button class="wi-alert" data-act="w-tab" data-page="debate">'+name(p,need.seat)+' 님의 질문에 답하기 ›</button>':'')+
    (end?outcome(p,c)+history(p,c):tab==='memory'?memory(p,me,c):tab==='debate'?debate(p,me,c):register(p,c,filters))+'</div></section></div>';
}
