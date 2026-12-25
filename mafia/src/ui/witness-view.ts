import type { PrivateState,PublicState } from '../game/types';
import { activeAxes,answerChoice,askChoice,asked,asset,axisOf,bit,candidates,canSpeak,detail,features,incidents,
  latest,moment,opposeChoice,pending,premiseFor,questioned,
  account,checkChoice,damageChoice,links,linkValue,mayCheck,mayDamage,nextQuestion,observed,pair,path,reconstruct,reference,sceneRule,source,storyFor,sayChoice,statements,viewpoint,type Incident,type Testimony } from '../game/witness';
import { seatIcon } from './icons';
import { esc } from './text';
import { clueArt } from './clue-art';
import './clue-art.css';
import './witness.css';

export type WitnessTab='memory'|'debate'|'scene'|'book';
export const hasBook=(p:PublicState)=>!!p.incident&&['day','ended'].includes(p.phase)&&!p.blackout&&!p.revenge;
const label={tell:'증언',oppose:'반박',ask:'질문',answer:'답변'};
const name=(p:PublicState,i:number)=>esc(p.seats[i].name);
const face=(p:PublicState,i:number)=>'<img alt="" src="'+seatIcon(p.seats[i],i)+'">';
const art=(c:Incident,a:number,v:number)=>clueArt(features[a].trail,asset(c,a,v));
const go=(t:WitnessTab,title:string)=>'<button data-act="w-tab" data-page="'+t+'">'+title+'</button>';
const action=(n:number,title:string,style='')=>'<button class="'+style+'" data-act="w-send" data-choice="'+n+'">'+title+'</button>';
const clue=(c:Incident,a:number,v:number)=>art(c,a,v)+'<b>'+detail(c,a,v)+'</b>';
// The first frame is the common view. Frames 1–15 are the 15 observation points.
// Slightly inset the crop to exclude the seams between adjacent frames.
function frame(i:number,title:string,body='') {
  const x=100*(384*(i%4)+3)/(1536-378),y=100*(256*Math.floor(i/4)+3)/(1024-250);
  return '<div class="wi-angle" role="'+(body?'group':'img')+'" aria-label="'+title+'" style="background-position:'+x+'% '+y+'%">'+body+'</div>';
}
function route(c:Incident,values:number[]) {
  return '원본 → '+path.map(a=>values[a]>=0?detail(c,a,values[a]):features[a].label+' ?').join(' → ');
}
function progress(c:Incident){
  const {steps,count}=reconstruct(c);
  const issue=steps.find(t=>t.damaged)??steps.find(t=>t.conflict&&!t.locked);
  return '현장 복원 '+count+'/3'+(issue?' · '+links[issue.axis]+' '+issue.status:'');
}
function outcome(p:PublicState,c:Incident) {
  const end=c.reveal;
  if(!end||p.phase!=='ended')return '';
  const solution=c.scene?'<p>'+route(c,[0,1,2].map(a=>bit(end.truth,a)))+'</p>':
    '<p>'+activeAxes(c).map(a=>detail(c,a,bit(end.truth,a))).join(' · ')+'</p>';
  return '<div class="wi-end"><small>사건의 전말</small><h3>의뢰인은 '+name(p,end.sender)+' 님</h3>'+solution+
    (c.scene?'<small>마지막 증언으로 이어 본 길</small><p>'+route(c,reconstruct(c).values)+'</p>':'')+
    (end.saboteur!=null&&c.scene?.damage!=null?'<p>'+name(p,end.saboteur)+' 님이 ‘'+links[c.scene.damage]+'’ 기록을 훼손했어요.</p>':'')+'</div>';
}
export function incidentPublic(p:PublicState) {
  const c=p.incident;
  if(!c) return '';
  if(p.phase==='ended') return outcome(p,c);
  if(p.phase!=='day') return '';
  const last=c.log?.at(-1);
  return '<div class="wi-wall"><b>'+storyFor(c)[0]+'　·　증언 '+new Set(statements(c).map(x=>x.seat)).size+'명</b>'+
    (c.scene?'<div class="wi-overview">'+frame(0,'두 사람이 봉투를 집는 무도회장')+'<div><b>'+progress(c)+'</b><p>'+route(c,reconstruct(c).values)+'</p></div></div>':'')+
    (c.scene?'<p class="wi-next">'+nextQuestion(c)+'</p>':'')+
    '<p>'+(last?name(p,last.seat)+' 님의 '+label[last.kind]+'　'+esc(last.text):'각자 휴대폰에서 본 일을 확인하고 서로 물어보세요.')+'</p></div>';
}
function memory(p:PublicState,me:PrivateState,c:Incident) {
  const card=me.memory;
  if(!card||card.token!==c.token)return '<p>내 기억을 불러오고 있어요.</p>';
  const seat=me.seat,a=axisOf(card.view),v=card.value;
  const [place,saw,why]=viewpoint(card.view,c);
  const mine=latest(c,seat),q=pending(c,seat,p.day);
  const text=storyFor(c),item=observed(c,card.view,v);
  const title='<small>'+moment(c,card.view)+'</small><h3>'+text[0]+'</h3>';
  const cover=c.scene?frame(card.view+1,place+'에서 바라본 두 심부름꾼','<div class="wi-cover">'+title+'</div>'):
    '<div class="wi-cover">'+title+'</div>';
  const prompt=c.scene?source(c,card.view)+(a===2?' 봉투의 봉인은?':a===1?' 봉투를 잡은 손목의 리본은?':'을 맨 사람의 가면은?'):'어떻게 말할까요?';
  const tale='<p>'+text[1]+' '+(c.scene?'':text[2]+' ')+premiseFor(c)+'</p>';
  // 처음 보는 사람은 '내가 본 것 하나'와 '말할지 고르기'만 보면 된다. 긴 이야기는 접어 둔다.
  return cover+(c.scene?'<p class="wi-lead">원본 봉투를 가져간 사람을 보낸 게 바로 <b>마피아</b>예요. 내가 본 조각을 말해 이어 봐요.</p>':tale)+
    '<article class="wi-secret" data-axis="'+a+'"><small>나만 보는 기억　·　'+place+'</small>'+
    '<p>'+saw+'</p><div>'+(c.scene&&a<2?art(c,a+1,reference(card.view))+'<span>→</span>':'')+art(c,a,item)+
    '<p><b>'+account(c,card.view,v)+'</b></p></div>'+
    (c.scene?'<small class="wi-time">'+(a===2?text[2]:sceneRule)+'</small>':'<p>'+why+'</p>')+
    (card.sender!=null?'<p class="wi-gold">'+(seat===card.sender?'내가 심부름꾼을 보냈어요.':'의뢰인은 같은 편 '+name(p,card.sender)+' 님이에요.')+
    (c.scene&&c.scene.damage==null?' ③ 이어 보기에서 한 곳을 몰래 훼손할 수 있어요.':' 본 대로 말해도 돼요.')+'</p>':'')+'</article>'+
    (mine?'<p>내가 한 증언　<b>'+pair(c,card.view,mine.value)+'</b></p>':'')+
    (!canSpeak(p,seat)?'<p>지금은 기록만 볼 수 있어요.</p>':
      mine?go('debate',q?'내게 온 질문에 답하기':'다른 사람의 증언 보기'):
      '<p>'+prompt+'</p><div class="wi-choices">'+action(sayChoice(v),'<small>본 대로 증언</small>'+clue(c,a,item),'wi-truth')+
      action(sayChoice(1-v),'<small>다르게 증언</small>'+clue(c,a,1-item))+'</div><small>누르면 바로 공개돼요. 나중에 말해도 돼요. 질문을 받으면 정정할 수 있어요.</small>')+
    (c.scene?go('scene',progress(c)+' ›')+'<details class="wi-tale" data-keep-open><summary>사건 이야기 읽기</summary>'+tale+'</details>':'');
}
function exchange(p:PublicState,c:Incident,r:Testimony) {
  const value=axisOf(r.view);
  const checked=p.phase==='ended'&&c.reveal&&r.kind!=='ask'
    ?((c.scene?linkValue:bit)(c.reveal.truth,value)===r.value?' · 사실과 일치':' · 실제와 다름'):'';
  return '<article class="wi-line"><header>'+face(p,r.seat)+'<b>'+name(p,r.seat)+'</b><small>'+r.day+'일차　'+label[r.kind]+checked+'</small></header><p>'+esc(r.text)+'</p></article>';
}
function debate(p:PublicState,me:PrivateState,c:Incident) {
  const seat=me.seat,card=me.memory;
  const latestClaim=latest(c,seat),q=pending(c,seat,p.day);
  const active=canSpeak(p,seat)&&card?.token===c.token;
  const list=statements(c).reverse().filter(r=>latest(c,r.seat)===r);
  const reply=q&&active&&latestClaim&&card?'<article class="wi-question"><b>'+name(p,q.seat)+' 님이 내게 물었어요</b><p>'+esc(q.text)+'</p>'+
    '<p>'+viewpoint(card.view,c)[2]+'</p><div class="wi-choices">'+[latestClaim.value,1-latestClaim.value].map((v,i)=>action(answerChoice(v),
    '<small>'+(i?'정정하기':'그대로 답하기')+'</small>'+pair(c,card.view,v),i?'':'wi-truth')).join('')+'</div></article>':'';
  const rows=list.map(r=>{
    const a=axisOf(r.view),from=r.seat;
    const canAsk=active&&seat!==from&&p.seats[from].alive&&!asked(c,seat,p.day)&&!questioned(c,from,p.day);
    const refute=canAsk&&card&&axisOf(card.view)===a&&r.value!==(latestClaim?.value??card.value);
    const opposed=list.some(o=>axisOf(o.view)===a&&o.value!==r.value);
    const waiting=pending(c,from,p.day);
    return '<article class="wi-line"><header>'+face(p,from)+'<b>'+name(p,from)+'</b><small>'+viewpoint(r.view,c)[0]+'</small></header>'+
      '<div class="wi-fact">'+art(c,a,observed(c,r.view,r.value))+'<b>'+pair(c,r.view,r.value)+'</b>'+(opposed?'<small>증언 엇갈림</small>':'')+'</div>'+
      '<p>'+esc(r.text)+'</p>'+
      (waiting?'<small>'+name(p,waiting.seat)+' 님이 '+(waiting.kind==='ask'?'근거를 물었어요':'반박했어요')+'</small>':'')+
      (canAsk?'<div class="wi-buttons">'+action(askChoice(from),'근거 묻기')+
        (refute?action(opposeChoice(from),'내 기억으로 반박','wi-counter'):'')+'</div>':'')+'</article>';
  }).join('');
  return reply+(c.scene?go('scene',progress(c)+' ›')+'<p class="wi-next">'+nextQuestion(c)+'</p>':'')+'<p>'+(active?(asked(c,seat,p.day)?'오늘 질문을 썼어요. 나에게 온 질문에는 답할 수 있어요.':'하루 한 사람에게 근거를 묻거나 같은 단서로 반박해요. 반박하면 내 증언도 공개돼요.'):'공개된 기록을 살펴보세요.')+'</p>'+
    (rows||'<p>아직 증언이 없어요. 먼저 본 일을 말해 볼까요?</p>')+
    (rows?go('book','의뢰 장부에서 비교하기'):go('memory','내 기억 확인하기'))+history(p,c);
}
function history(p:PublicState,c:Incident) {
  return c.log?.length?'<h3>처음부터 다시 보기</h3>'+c.log.map(r=>exchange(p,c,r)).join(''):'';
}
function scene(p:PublicState,me:PrivateState,c:Incident) {
  if(!c.scene)return '';
  const {steps,values,count}=reconstruct(c);
  const list=candidates(c,values);
  const active=canSpeak(p,me.seat)&&me.memory?.token===c.token;
  const mafia=active&&me.memory?.sender!=null;
  const signed=c.scene.signatures?.filter(t=>t.day===p.day&&p.seats[t.seat]?.alive&&p.seats[t.seat]?.joined)??[];
  const used=c.scene.verified?.some(t=>t.day===p.day);
  const mine=latest(c,me.seat);
  const cards=steps.map(step=>{
    const {axis:a,claims,status,locked,damaged,conflict}=step;
    const names=signed.filter(t=>t.axis===a);
    const help=mayCheck(c,step,p.day);
    const block=damaged||(!locked&&conflict);
    const start=a===2?0:values[a+1];
    const result=values[a]!==-1?'<div class="wi-fact">'+art(c,a,values[a])+'<b>'+(a===2?'원본':detail(c,a+1,start))+' → '+detail(c,a,values[a])+'</b></div>':
      step.link!==-1?'<p>'+[0,1].map(v=>detail(c,a+1,v)+' → '+detail(c,a,v^step.link)).join('<br>')+'</p><small>어느 쪽이 원본인지 앞 단서가 필요해요.</small>':
      '<p>'+(damaged?'누군가 기록을 훼손했어요. 증언은 그대로 남아 있어요.':conflict?'두 말이 함께 맞을 수 없어요.':'이 부분을 본 사람이 아직 말하지 않았어요.')+'</p>';
    return '<article class="wi-step '+(block?'wi-question':locked?'wi-verified':'')+'" data-link="'+a+'">'+
      '<header><b>'+(3-a)+'. '+links[a]+'</b><small>'+status+'</small></header>'+result+
      claims.map(r=>'<div class="wi-sight">'+frame(r.view+1,viewpoint(r.view,c)[0])+'<div><small>'+name(p,r.seat)+' · '+viewpoint(r.view,c)[0]+'</small><p>'+pair(c,r.view,r.value)+'</p>'+(locked&&r.value!==step.link?'<b>확인한 사실과 달라요</b>':'')+'</div></div>').join('')+
      (block?go('debate','증언 대조하기'):'')+
      (names.length&&!used?'<small>다시 확인 요청　'+names.map(t=>name(p,t.seat)).join(' · ')+'　1/2</small>':'')+
      (help&&active?(!mine?go('memory','먼저 내 증언 남기기'):
        names.some(t=>t.seat===me.seat)?'<small>한 명이 더 요청하면 함께 확인해요.</small>':
        action(checkChoice(a),names.length?'함께 확인하기':'다시 확인 요청','wi-check')):'')+
      (mafia&&mayDamage(c,step)?action(damageChoice(a),'몰래 이 기록 훼손하기','wi-spoil'):'')+'</article>';
  }).join('');
  return '<div class="wi-overview">'+frame(0,'사건 현장 전경')+'<div><h3>'+progress(c)+'</h3><small>'+incidents[c.story][2]+'</small></div></div>'+
    '<div class="wi-result"><small>증언으로 세운 가설 · 거짓말에 따라 달라져요</small><b>'+route(c,values)+'</b>'+
    (count===3?'<p>'+incidents[c.story][5]+' 원본을 가져간 사람은 '+detail(c,0,values[0])+'을 썼을 거예요.</p><p>가능한 의뢰인 '+list.length+'명　'+list.map(g=>name(p,g.seat)).join(' · ')+'</p>':
      '<p>'+nextQuestion(c)+'</p><small>'+sceneRule+'</small>')+
    (count>0?'<button data-act="w-use">이 단서로 장부 비교하기</button>':'')+'</div>'+
    (mafia&&c.scene.damage==null?'<p class="wi-gold">마피아 팀은 한 판에 딱 한 번 기록 한 곳을 훼손해 추리를 끊을 수 있어요. 이름은 끝날 때 공개돼요.</p>':'')+
    '<small>'+(used?'오늘의 확인을 마쳤어요. 내일 다시 확인할 수 있어요.':'증언한 두 명이 같은 곳을 고르면 하루에 한 곳만 사실을 확인해요. 말이 엇갈리거나 훼손된 곳, 둘째 날부터는 빈 곳도 가능해요.')+'</small>'+
    cards+go('debate','증언과 반박 보기');
}

function register(p:PublicState,c:Incident,filters:number[]) {
  const axes=activeAxes(c).reverse(),list=candidates(c,filters);
  const choices=axes.map(a=>{
    return '<div class="wi-choices">'+[0,1].map(v=>{
      return '<button data-act="w-filter" data-axis="'+a+'" data-value="'+v+'" aria-pressed="'+(filters[a]===v)+'">'+
        clue(c,a,v)+'</button>';
    }).join('')+'</div>';
  }).join('');
  const lines=c.guests.map(g=>'<tr class="'+(list.includes(g)?'':'wi-out')+'"><th>'+name(p,g.seat)+'</th>'+
    axes.map(a=>'<td>'+(bit(g.known,a)?features[a].items[asset(c,a,bit(g.bits,a))]:'?')+'</td>').join('')+'</tr>').join('');
  return '<p>원본을 가져간 사람의 특징을 골라 손님들의 주문과 비교해 보세요. 한 번 더 누르면 해제돼요.</p>'+
    (c.scene?'<button data-act="w-use">현재 복원한 단서로 바꾸기</button>':'')+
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
    (end?'':'<nav aria-label="수첩 쪽">'+go('memory','① 내가 본 것')+go('debate',need?'내게 온 질문':'② 증언 '+n)+(c.scene?go('scene','③ 이어 보기'):'')+go('book',(c.scene?'④':'③')+' 범인 좁히기')+'</nav>')+
    '<div class="wi-body" data-tab="'+tab+'">'+(msg?'<b role="status">'+esc(msg)+'</b>':'')+
    (need&&tab!=='debate'?'<button class="wi-alert" data-act="w-tab" data-page="debate">'+name(p,need.seat)+' 님의 질문에 답하기 ›</button>':'')+
    (end?(c.scene?frame(0,'무도회장 전경'):'')+outcome(p,c)+history(p,c):tab==='memory'?memory(p,me,c):tab==='debate'?debate(p,me,c):tab==='scene'?scene(p,me,c):register(p,c,filters))+'</div></section></div>';
}
