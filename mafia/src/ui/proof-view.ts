import { trails } from '../game/casebook';
import { valueOf } from '../game/case-talk';
import type { GameState } from '../game/types';
import { clueArt } from './clue-art';
import { esc } from './text';
import { seatIcon } from './icons';

/** 보통 난이도의 대조판. 왼쪽 칸(한 말)과 오른쪽 칸(기록)을 차례로 채우고 같은지 다른지만 고른다. */
export function proofView(s:GameState,selected:number) {
  const m=s.secret.mystery!, tr=trails[m.trail];
  const name=(i:number)=>esc(s.public.seats[i].name);
  const img=(i:number)=>'<img src="'+seatIcon(s.public.seats[i],i)+'" alt="">';
  const gold=(key:string,label:string)=>'<button type="button" class="case-gold" data-file="'+key+'">'+label+'</button>';
  const i=m.suspects.includes(selected)?selected:m.suspects[0], keeper=m.witness[i];
  const said=m.notes.find(n=>n.kind==='where'&&n.subject===i&&n.value!=null);
  const copy=m.notes.find(n=>n.kind==='record'&&n.subject===i&&n.value!=null);
  const checked=m.compared.includes(i), left=m.suspects.filter(j=>!m.compared.includes(j));
  const step=checked?0:!said&&!copy?1:!said||!copy?2:3;
  const card=(note:typeof said,from:string)=>'<span class="proof-card">'+clueArt(m.trail,note!.value!)+'<small>'+from+'</small><b>'+valueOf(m,note!.value!)+'</b></span>';
  const slot=(key:string,who:number,small:string,label:string)=>'<button type="button" class="proof-slot" data-file="'+key+'">'+img(who)+'<small>'+small+'</small><b>'+label+'</b></button>';
  return '<section class="proof" data-step="'+step+'">'+
    '<div class="proof-people">'+m.suspects.map(j=>'<button type="button" data-file="seat-'+j+'" class="'+(j===i?'chosen':'')+'" aria-pressed="'+(j===i)+'">'+img(j)+'<span>'+name(j)+'</span><small>'+
      (m.compared.includes(j)?'✓ 같았어요':j===i?'확인 중':'아직')+'</small></button>').join('')+'</div>'+
    '<h3>'+(checked?name(i)+' 님은 말과 기록이 같아요':step===3?'두 장이 같은가요?':'빈칸을 눌러 두 장을 모아요')+'</h3>'+
    '<div class="proof-pair">'+
      (said?card(said,name(i)+' 님이 한 말'):slot('collect-'+i,i,name(i)+' 님에게','물어보기'))+
      '<i aria-hidden="true">'+(checked?'＝':'?')+'</i>'+
      (copy?card(copy,tr[3]+' · '+name(keeper)+' 보관'):slot('paper-'+keeper,keeper,name(keeper)+' 님이 맡은','기록 받기'))+
    '</div>'+
    (said?'<p class="proof-quote">“'+esc(said.text)+'”</p>':'')+
    (checked?(left.length?gold('seat-'+left[0],'다음은 '+name(left[0])+' 님 →'):''):
      step===3?'<div class="case-choices proof-judge">'+gold('same-'+i,'같아요')+gold('different-'+i,'달라요')+'</div>':'')+
  '</section>';
}
