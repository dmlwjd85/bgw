import { juniorQuestions } from '../game/case-language';
import type { GameState } from '../game/types';
import { valueOf } from '../game/case-talk';
import { clueArt } from './clue-art';
import { esc } from './text';
import { seatIcon } from './icons';

export function juniorView(s:GameState,selected:number) {
  const m=s.secret.mystery!;
  const name=(i:number)=>esc(s.public.seats[i].name);
  const img=(i:number)=>'<img src="'+seatIcon(s.public.seats[i],i)+'" alt="">';
  if(m.solved) return '<section class="junior"><h3>잘 찾았어요!</h3>'+img(m.changed)+'<p>'+name(m.changed)+' 님은 다르게 말했어요.</p><p>마피아가 아닐 수도 있어요. 다른 친구들 말도 들어 봐요.</p><button class="case-gold" data-file="close">친구들 말 듣기</button></section>';
  const i=m.suspects.includes(selected)?selected:m.suspects[0];
  const j=m.witness[i];
  const a=m.notes.find(n=>n.kind==='where'&&n.seat===i);
  const b=m.notes.find(n=>n.kind==='record'&&n.subject===i);
  const heard=(k:number)=>m.compared.includes(k);
  const other=m.suspects.find(k=>k!==i)!;
  const steps=!a?'1. 친구에게 물어봐요':!b?'2. 적어 둔 걸 봐요':'3. 둘이 같은지 볼까요?';
  const button=(key:string,label:string)=>'<button class="case-gold" data-file="'+key+'">'+label+'</button>';
  return '<section class="junior"><h3>'+steps+'</h3>'+
    '<div class="case-choices">'+m.suspects.map(k=>'<button class="'+(i===k?'chosen':'')+'" data-file="seat-'+k+'">'+img(k)+name(k)+(heard(k)?' ✓':'')+'</button>').join('')+'</div>'+
    (a?'<p>'+name(i)+' 님이 한 말</p><b>“'+esc(a.text)+'”</b>':button('junior-'+i,juniorQuestions[m.trail]))+
    (a&&b?'<div class="junior-pair"><p>친구의 말'+clueArt(m.trail,a.value!)+'<b>'+valueOf(m,a.value!)+'</b></p><p>기록'+clueArt(m.trail,b.value!)+'<b>'+valueOf(m,b.value!)+'</b></p></div>':
      a?clueArt(m.trail,a.value!)+button('paper-'+j,name(j)+' 님에게 기록 받기'):'')+
    (heard(i)?'<p>같아요! 다른 친구도 만나 봐요.</p>'+button('seat-'+other,name(other)+' 님에게 가기'):
      a&&b?'<div class="case-choices">'+button('same-'+i,'같아요')+button('different-'+i,'달라요')+'</div>':'')+'</section>';
}
