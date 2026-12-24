import { type Mystery, type Mark, trails } from '../game/casebook';
import { meetings } from '../game/case-links';
import { matches,signature,witnessPage } from '../game/case-witness';
import { episode, origin } from '../game/reconstruction';
import { valueOf } from '../game/case-talk';
import { voteEvidence } from '../game/case-reasoning';
import { roleName } from '../game/roles';
import type { GameState } from '../game/types';
import { clueArt } from './clue-art';
import { seatIcon } from './icons';
import { esc } from './text';
import './inspector.css';

export type Panel='inspect'|'reveal'|'reason'|'witness';
const labels: Record<Mark,string>={suspect:'수상해',trust:'믿어요',later:'더 볼래'};
const name=(s:GameState,i:number)=>esc(s.public.seats[i].name);
const face=(s:GameState,i:number)=>'<img alt="" src="'+seatIcon(s.public.seats[i],i)+'">';
const field=(m:Mystery)=>m.plan.chapter===m.trail;
export function firstLook(m:Mystery) {
  const r=episode(m);
  return field(m)?'<p class="first-lead"><b>'+r.title+'</b>　'+r.first+'</p>':'';
}
export function tools() {
  return '<div class="study-tools"><button data-file="inspect">사람마다 생각 표시하기</button></div>';
}
export function storyButton(m:Mystery) {
  return m.solved&&field(m)?'<button data-file="reveal" class="case-gold">'+(m.reconstruction?.complete?'내 풀이 보기':'사건 마저 풀기')+'</button>':'';
}
export function contradiction(s:GameState) {
  const m=s.secret.mystery!, i=m.changed;
  return '<div class="clue-reveal contrast-pair"><div>'+clueArt(m.trail,m.claims[i])+'<span>'+name(s,i)+' 님이 한 말<b>'+valueOf(m,m.claims[i])+'</b></span></div>'+
    '<div>'+clueArt(m.trail,m.truth[i])+'<span>실제 기록<b>'+valueOf(m,m.truth[i])+'</b></span></div></div>';
}
function tag(s:GameState,i:number) {
  return '<span class="file-id">'+face(s,i)+name(s,i)+'</span>';
}
export function inspector(s:GameState,focus:number) {
  const m=s.secret.mystery!;
  const i=m.actors.includes(focus)?focus:m.suspects[0];
  const easy=m.plan.level==='easy';
  const pins=m.notes.filter(r=>r.kind==='pin');
  const people=m.actors.map(j=>{
    const mark=m.marks?.[j];
    return '<button data-file="focus-'+j+'" aria-pressed="'+(i===j)+'">'+face(s,j)+'<span>'+name(s,j)+'</span><small>'+
      (mark?labels[mark]:s.public.seats[j].alive?'·':'떠남')+'</small></button>';
  });
  const marks=(Object.keys(labels) as Mark[]).map(mark=>'<button data-file="mark-'+i+'-'+mark+'" aria-pressed="'+(m.marks?.[i]===mark)+'">'+labels[mark]+'</button>');
  const links=meetings(m).flatMap(({a,b,event},edge)=>{
    const pair=m.notes.filter(n=>n.kind==='link' && n.edge===edge);
    if(!pair.length) return [];
    const peer=pair[0].seat===a?b:a;
    return ['<article><div class="case-pair">'+tag(s,a)+'<b>'+event[0]+'</b>'+tag(s,b)+'</div>'+
      pair.map(n=>'<p><b>'+name(s,n.seat)+'</b>　'+esc(n.text)+'</p>').join('')+
      (pair.length>1?'<small>'+event[4]+'</small>':s.public.seats[peer].alive?'<button data-file="cross-'+peer+'-'+edge+'">'+name(s,peer)+'에게도 묻기</button>':'')+'</article>'];
  });
  const facts=voteEvidence(m,i,j=>s.public.seats[j].name).map(f=>'<p class="case-found">'+esc(f.text)+'</p>');
  const notes=m.notes.filter(n=>n.seat===i && (n.kind==='where'||n.kind==='suspect'||n.kind==='compare')).slice(-3);
  const days=Array.from({length:s.public.day},(_,k)=>s.public.day-k).map(day=>{
    const stated=(m.history??[]).filter(line=>line.day===day);
    const votes=(m.ballots??[]).filter(b=>b.day===day);
    if(!stated.length&&!votes.length) return '';
    return '<details class="case-summary" '+(day===s.public.day?'open':'')+'><summary>'+day+'일차 · 발언 '+stated.length+'개</summary>'+
      votes.map(b=>'<p><b>'+(b.runoff?'결선':'투표')+'</b>　'+(b.counts.flatMap((n,j)=>n?[name(s,j)+' '+n+'표']:[]).join(' · ')||'표 없음')+'</p>').join('')+
      stated.map(r=>'<article'+(r.seat===i?' class="focus-quote"':'')+'><b>'+name(s,r.seat)+'</b>　'+esc(r.text)+'</article>').join('')+'</details>';
  }).join('');
  return `<section class="detective-notes"><small>얼굴을 누르고 내 생각을 표시해요. 나만 볼 수 있어요.</small>
    <div class="case-faces">${people.join('')}</div>
    <b>${name(s,i)} · 내 생각</b><div class="mark-group">${marks.join('')}</div>
    ${facts.join('')}${notes.map(n=>'<p>'+n.day+'일차　'+esc(n.text)+'</p>').join('')}
    ${!easy?'<button data-file="meet-'+i+'">'+name(s,i)+(s.public.seats[i].alive?'에게 묻기':'의 기록 보기')+'</button>':''}
    ${!easy?'<h3>둘 사이의 이야기</h3>'+(links.join('')||'<small>직접 묻기에서 두 사람이 무슨 사이인지 물어보세요.</small>'):''}
    ${pins.length?'<h3>표시해 둔 말</h3>'+pins.map(n=>'<p>'+n.day+'일차 · '+name(s,n.seat)+'　'+esc(n.text)+'</p>').join(''):''}
    <h3>날짜별 기록</h3><small>누가 한 말인지 살펴봐요. 투표는 총 득표만 공개돼요.</small>
    ${days||'<p>토론이 시작되면 이곳에 말과 표가 모여요.</p>'}</section>`;
}
function anonymousNote(s:GameState,report=false) {
  const m=s.secret.mystery!;
  const puzzle=signature(m);
  if(!puzzle) return '';
  const {seats,writer,rows,required}=puzzle;
  const identified=m.signature?.identified;
  const rejected=m.signature?.rejected??[];
  const limited=m.plan.level==='humanoid';
  const explain=(i:number)=>rows.flatMap((r,j)=>matches(r,i)?[j+1]:[]);
  const test=explain(writer).join(' · ');
  const previous=rejected.at(-1);
  const miss=previous!=null?explain(previous):[];
  const attempt=previous==null?'':'<p class="riddle-help" role="status">'+name(s,previous)+' 님이라면 '+
    (miss.length?miss.join(' · ')+'번이 참이라서 총 '+miss.length+'개예요.':'참인 문장이 하나도 없어요.')+' 조건과 달라요.</p>';
  const lines=rows.map((row,j)=>{
    const [a,b]=row.names.map(i=>name(s,i)+' 님');
    const text=b?row.exclude?a+'도 '+b+'도 아니다.':a+' 또는 '+b+'이다.':a+(row.exclude?'이 아니다.':'이다.');
    return '<li><b>'+(j+1)+'</b> '+text+(identified||report?matches(row,writer)?'　<b>참</b>':'　거짓':'')+'</li>';
  });
  return `<section class="deduction witness-puzzle">
    <p>‘${episode(m).title}’의 두 번째 단서 뒤에 암호가 남아 있어요. 목격자가 자기 이름을 숨겼어요.</p>
    <p><b>글쓴이를 가리키는 문장 중 딱 ${required}개만 참이에요.</b> 직업과는 관계없는 암호예요.</p>
    <ol>${lines.join('')}</ol>
    ${identified||report?`<div class="deduction-finish" role="status">
      <div class="case-person">${face(s,writer)}<h3>목격자 · ${name(s,writer)}</h3></div>
      <p>${test}번만 참이 되는 사람은 이 한 명이에요.</p>
      <p>“${witnessPage(m)}”</p></div>${report?'':'<button class="case-gold" data-file="close">원탁으로 돌아가기</button>'}`:
      `<div class="riddle"><b>누가 글을 남겼을까요?</b>${attempt}${limited?'<small>'+(rejected.length?'기회를 다 썼어요. 결말에서 풀이를 확인해요.':'지목은 한 번뿐이에요.')+'</small>':''}
      <div class="case-faces">${seats.map(i=>'<button data-file="writer-'+i+'" '+(rejected.includes(i)||(limited&&rejected.length>0)?'disabled':'')+'>'+face(s,i)+'<span>'+name(s,i)+'</span></button>').join('')}</div></div>`}
  </section>`;
}

export function reveal(s:GameState,stage:Exclude<Panel,'inspect'>) {
  const m=s.secret.mystery!;
  if(!m.solved||!field(m)) return '';
  if(stage==='witness'&&m.reconstruction?.complete) return anonymousNote(s);
  const i=m.changed,r=episode(m),done=m.reconstruction?.complete;
  const wrong=m.reconstruction?.wrong??[];
  const actual=m.truth[i];
  const evidence=valueOf(m,actual), easy=m.plan.level==='easy';
  const statement=m.notes.find(n=>n.kind==='compare'&&n.seat===i);
  const heading=stage==='reveal'?(easy?'찾았어요!':'모순 발견'):done?'사건 해결':r.title;
  const hero=`<div class="drama-frame"><div><small>${name(s,i)} · ${trails[m.trail][2]}</small><h3>${heading}</h3></div>${face(s,i)}</div>`;
  const pair=contradiction(s);
  if(stage==='reveal') return `<section class="deduction first-act">${hero}${pair}
    <p class="confession">“${esc(statement?.text??'제가 숨긴 게 있어요.')}”</p>
    ${firstLook(m)}<button data-file="reason" class="case-gold">${done?'내 풀이 보기':easy?'다음 단서 보기':'두 번째 단서 열기'}</button>
    <small>거짓말만으로 누구 편인지 정할 수는 없어요.</small></section>`;
  const limited=m.plan.level==='humanoid';
  const answers=r.options.map((option,j)=>'<button data-file="deduce-'+j+'" '+(wrong.includes(j)||(limited&&wrong.length>0)?'disabled':'')+'><b>'+
    (wrong.includes(j)?'×':j+1)+'</b><span>'+option+'</span></button>');
  return `<section class="deduction ${done?'final-act':wrong.length?'retry-act':'second-act'}">
    ${hero}<p><small>첫 단서</small>${r.first}</p>
    <div class="last-clue">${clueArt(m.trail,actual)}<p><small>${origin(m,evidence)}</small>${r.second}</p></div>
    ${done?`<div class="deduction-finish" role="status"><h3>${r.options[r.correct]}</h3><p>${r.solution}</p></div>
      <p>${easy?'왜 그랬는지 친구들 말도 들어 봐요.':name(s,i)+' 님이 숨긴 일은 밝혀졌어요. 이제 토론에서 그 이유를 따져 보세요.'}</p>
      ${signature(m)?'<button data-file="witness">'+(m.signature?.identified?'목격자의 쪽지 보기':'추가 추리 · 익명의 목격자')+'</button>':''}
      <button data-file="close" class="case-gold">${easy?'친구들 말 듣기':'원탁으로 돌아가기'}</button>`:
      `<div class="riddle"><b>${r.question}</b>
      ${limited?'<p class="riddle-help">'+(wrong.length?'기회를 다 썼어요. 결말에서 정답을 확인해요.':'정답 제출은 한 번뿐이에요.')+'</p>':wrong.length||easy?'<p class="riddle-help" role="status">'+(wrong.length?'다시 볼까요? ':'도움말　')+r.clue+'</p>':''}
      ${answers.join('')}</div>`}
    </section>`;
}

// Only called from the final report. The in-play inspector never reads a role.
export function denouement(s:GameState) {
  const m=s.secret.mystery!;
  if(s.public.phase!=='ended'||!field(m)) return '';
  const r=episode(m);
  const marks=m.actors.flatMap(i=>{
    const mark=m.marks?.[i];
    return mark?['<article>'+name(s,i)+'　'+labels[mark]+' → <b>'+roleName(s.secret.roles[i]!)+'</b></article>']:[];
  });
  return '<div class="deduction-finish"><h3>'+r.title+' · '+(m.reconstruction?.complete?'내가 푼 사건':'사건 풀이')+'</h3>'+
    '<p>'+r.first+' '+r.second+'</p><p><b>'+r.question+'</b></p><p>'+r.solution+'</p></div>'+
    (signature(m)?'<details class="case-summary"><summary>익명의 목격자 · '+(m.signature?.identified?'정답':'풀이')+'</summary>'+anonymousNote(s,true)+'</details>':'')+
    (marks.length?'<details class="case-summary"><summary>내가 표시한 사람의 정체</summary>'+marks.join('')+'</details>':'');
}
