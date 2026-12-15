import { trails, type Entry, type Mystery } from '../game/casebook';
import type { PublicState } from '../game/types';
import { seatIcon } from './icons';
import { esc } from './text';

// Every row follows trails[trail][4], even when a quick case mixes two chapters.
const sheets = {
  places:[3,4], rooms:[3,2], keepsakes:[6,4], belongings:[6,3],
} as const;
const layouts: readonly [keyof typeof sheets, number][] = [
  ['places',0], ['rooms',0], ['keepsakes',0], ['keepsakes',1], ['keepsakes',2],
  ['keepsakes',3], ['belongings',0], ['places',2], ['belongings',1], ['belongings',2],
];

export function clueArt(trail:number, value:number) {
  const [sheet,offset]=layouts[trail];
  const [cols,rows]=sheets[sheet];
  const x=(value%cols)*100/(cols-1), y=(offset+Math.floor(value/cols))*100/(rows-1);
  return `<i aria-hidden="true" class="clue-art ${sheet}" style="background-size:${cols*100}% ${rows*100}%;background-position:${x}% ${y}%"></i>`;
}

export function clueTitle(trail:number) {
  return trail===0?'저택 입구 지도':trail===1?'저택 내부 지도':trails[trail][2]+' 그림 수첩';
}

export function clueOpener(trail:number) {
  const art=trail<2?'<i class="map-preview map-'+trail+'" aria-hidden="true"></i>':
    '<span class="clue-fan">'+[0,1,2].map(v=>clueArt(trail,v)).join('')+'</span>';
  return `<button type="button" class="clue-open" data-file="atlas">${art}
    <span><b>${clueTitle(trail)}</b><small>말과 기록을 모아 봐요</small></span><span aria-hidden="true">›</span></button>`;
}

// Only collected entries and the anonymous ledger rows are available here.
// Repeated interviews don't count twice. A copy describes its subject, not its keeper.
type Evidence = Pick<Mystery,'notes'|'trail'> & {ledger?:{rows:number[]}};
function facts(m:Evidence,value:number) {
  const notes=new Map<string,Entry>();
  for(const n of m.notes) {
    if(n.value!==value || n.subject==null || (n.kind!=='where' && n.kind!=='record')) continue;
    notes.set(n.kind+'-'+n.subject,n);
  }
  const rows=m.ledger?.rows.flatMap((v,k)=>v===value?[k+1]:[])??[];
  return {notes:[...notes.values()],rows,count:notes.size+rows.length};
}

export function clueBoard(m:Evidence,seats:PublicState['seats'],selected:number) {
  const t=m.trail, labels=trails[t][4].split('|'), map=t<2;
  // Gate positions on the garden map in reading order, distinct from the log order.
  const order=t===0?[1,3,4,2,0,5]:labels.map((_,i)=>i);
  const items=order.map(v=>{
    const {count}=facts(m,v);
    const badge=count?`<em aria-label="단서 ${count}개">${count}</em>`:'';
    return `<button type="button" data-file="spot-${v}" aria-pressed="${selected===v}" aria-controls="clue-detail">
      ${map?'':clueArt(t,v)}<span>${labels[v]}${badge}</span></button>`;
  }).join('');
  return `<section class="clue-board">
    <div class="clue-index">
      <p>${map?'장소를':'그림을'} 눌러 봐요. 숫자는 단서 개수예요.</p>
      <div class="clue-grid ${map?'map map-'+t:''}">${items}</div>
    </div>
    <div id="clue-detail" aria-live="polite" aria-atomic="true">
      ${clueDetail(m,seats,selected)}
    </div>
  </section>`;
}

export function clueDetail(m:Evidence,seats:PublicState['seats'],selected:number) {
  const {notes,rows,count}=facts(m,selected);
  const label=trails[m.trail][4].split('|')[selected];
  const log=notes.map(n=>{
    const i=n.subject!, person=seats[i];
    const source=n.kind==='where'?'한 말':'기록<small>'+esc(seats[n.seat].name)+' 보관</small>';
    return `<li><img src="${seatIcon(person,i)}" alt=""><span><b>${esc(person.name)}</b>의 ${source}</span></li>`;
  }).join('');
  const anonymous=rows.length?'<li><b>장부</b> '+rows.map(k=>k+'번').join(' · ')+'</li>':'';
  return `${clueArt(m.trail,selected)}
    <div><h3>${label}</h3>
      ${count?'<ul>'+log+anonymous+'</ul>':'<p>아직 모은 단서가 없어요.</p>'}
    </div>`;
}
