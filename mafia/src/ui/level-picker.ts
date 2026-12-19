import { levels,levelKeys,type SoloLevel } from '../game/solo-level';

export function levelPicker(level:SoloLevel,compact=false,tip: string = levels[level].tip) {
  return '<section class="case-levels" role="group" aria-label="추리 난이도">'+levelKeys.map(k=>{
    const {name,age}=levels[k];
    return '<button type="button" data-file="'+(compact?'setting-':'level-')+k+'" aria-pressed="'+(level===k)+'"><b>'+name+'</b><small>'+age+'</small></button>';
  }).join('')+'<p aria-live="polite">'+(compact?'난이도를 바꾸면 추천 시간도 적용돼요.':tip)+'</p></section>';
}
