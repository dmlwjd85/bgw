import { stories, trails, randomFor, type Mystery } from './casebook';
import type { GameState } from './types';

const accents = [
  ['저…','잠깐만요, 숨 좀 고르고요.','이런 말 해도 될까요?','괜히 제가 떨리네요.'],
  ['시간부터 맞춰 보죠.','순서대로 짚어 볼게요.','확실한 것만 말하죠.','기록해 두세요.'],
  ['아, 그 얘기요!','제가 그때 말이죠,','마침 잘 물어봤어요.','있잖아요, 이건 꼭 들어 봐요.'],
  ['짧게 말할게요.','한마디만 하죠.','간단해요.','딱 하나만요.'],
  ['답답하네, 잘 들어요!','돌려 말할 것 없죠.','자, 똑똑히 들어요.','한 번만 말할게요.'],
  ['좋아요, 같이 맞춰 봐요.','기억났어요!','아, 그거라면 자신 있어요.','조금씩 풀려 가네요.'],
];
const alibi = [
  ['그때 제 입구는 {v}였어요.','저는 {v} 쪽에서 들어왔죠.','{v} 앞에 잠깐 줄을 섰어요.'],
  ['그 순간 저는 {v} 안에 있었어요.','{v} 문턱을 막 넘은 참이었죠.','그땐 {v} 한가운데 서 있었어요.'],
  ['제 리본은 {v}이었어요.','사진 찍을 때 {v} 리본을 달고 있었죠.','{v} 리본을 두 번 묶었어요. 자꾸 풀려서요.'],
  ['제가 맡긴 그림의 제목은 「{v}」예요.','제 그림은 「{v}」 하나뿐이에요.','「{v}」 뒷면에 제 이름을 썼어요.'],
  ['그때는 {v} 가면을 쓰고 있었어요.','{v} 가면 끈이 꽤 따가웠죠.','제 건 {v} 가면이었어요. 코가 좀 짧았죠.'],
  ['제 봉투에는 {v} 무늬가 있었어요.','밀랍 위에 {v} 모양이 찍혀 있었죠.','손끝으로 {v} 무늬를 짚어 봤어요.'],
  ['제 우산은 {v}이었어요.','{v} 우산 끝에서 물이 뚝뚝 떨어졌죠.','손잡이가 나무로 된 {v} 우산을 맡겼어요.'],
  ['제 예약은 {v} 쪽이었어요.','저는 처음부터 {v} 쪽을 부탁했어요.','{v} 쪽으로 예약해 달라고 편지까지 썼죠.'],
  ['저는 「{v}」 한 곡을 부탁했어요.','신청서에 「{v}」라고 적었어요.','「{v}」 첫 소절을 흥얼거리면서 적었죠.'],
  ['제가 받은 건 {v} 하나예요.','{v} 하나를 받아서 주머니에 넣었죠.','제 손에 쥐여 준 건 {v}였어요.'],
];
const ownWords = [
  '저한테 또 물으시네요. 제 대답은 같아요.', '아까 적었죠? 다시 읽어 드릴게요.',
  '혹시 제 말을 떠보는 거예요?','답은 그대로예요.','몇 번을 물어도 같아요!','같이 한 번 더 확인해 봐요.',
];
const admit = [
  '들켰네요… 다 털어놓을게요.', '그 두 기록이 남아 있을 줄은 몰랐군요.', '아, 잠깐! 그래요, 제가 말을 바꿨어요.',
  '인정하죠.','그래요! 그 부분은 거짓말했어요.','이젠 웃어넘기기 어렵겠네요.',
];
const comfort = [
  '고마워요. 제가 겁먹었다고 다들 몰아세우거든요.', '편들어 준 건 기억하죠. 판단은 따로 할게요.',
  '이 많은 사람 중에 제 편도 있네요!', '빚졌네요.', '좋아요. 다음엔 제가 나설게요.', '덕분에 마음이 좀 놓여요.',
];
const pressure = [
  '그렇게 다그치면 더 헷갈려요.', '의심만으로는 부족해요. 자료를 가져오세요.',
  '왜 자꾸 저예요? 제 얘기 좀 끝까지 들어 봐요.', '근거부터요.', '저한테만 이러는 이유가 뭐죠?', '진정하고 함께 살펴볼까요?',
];
export const who = (s: GameState, i: number) => i === 0 ? '당신' : s.public.seats[i].name + ' 님';
export const valueOf = (m: Mystery, n: number) => trails[m.trail][4].split('|')[n];

export function statement(m: Mystery, seat: number, count: number) {
  const corrected = m.solved && seat === m.changed;
  const value = corrected ? m.truth[seat] : m.claims[seat];
  const pick = (m.plan.seed + seat * 7 + count) % 3;
  return alibi[m.trail][pick].replace('{v}',valueOf(m,value));
}
export function confession(m: Mystery) {
  const i=m.changed;
  return admit[m.voices[i]] + ' ' + stories[m.plan.chapter][4] + ' ' + statement(m,i,0);
}
export function answer(s: GameState, i: number, kind: 'where'|'record'|'support'|'press'|'suspect') {
  const m=s.secret.mystery!;
  const v=m.voices[i], rows=m.notes.filter(n=>n.seat===i);
  const n=rows.filter(n=>n.kind===kind).length;
  const last=rows.filter(r=>r.kind!=='pin').at(-1);
  const rng=randomFor(m.plan.seed ^ (i*9277 + m.notes.length * 101391));
  const pick=(arr:string[])=>arr[Math.floor(rng()*arr.length)];
  const pre=pick(accents[v]);
  const tr=trails[m.trail];
  const name=(j:number)=>who(s,j);
  if(kind==='where') {
    const source=m.witness[i];
    const prefix=m.solved && m.changed===i ? '정정한 대로예요.' :
      n ? ownWords[v] : last?.kind==='support' ? '절 믿어 줬으니 말씀드릴게요.' :
      last?.kind==='press' ? '좋아요. 차근차근 말할게요.' : pre;
    const hint= n ? '제 얘기는 '+name(source)+'에게 맡긴 사본과 비교해 보세요.' : '';
    return [prefix,statement(m,i,n),hint].filter(Boolean).join(' ');
  }
  if(kind==='record') {
    const subject=m.witness.indexOf(i);
    const val=valueOf(m,m.truth[subject]);
    const text=pick([
      name(subject)+' 칸에는 ‘'+val+'’이라고 적혀 있어요.',
      '‘'+val+'’. 이게 '+name(subject)+' 이름 옆에 남은 기록이에요.',
      name(subject)+' 기록을 읽어 볼게요. ‘'+val+'’. 여기까지예요.',
    ]);
    return (n ? '같은 사본이에요. ' : last?.kind==='where'?'제 얘기는 했으니 다음은 이거죠. ':tr[5]+' ')+text;
  }
  if(kind==='support') {
    if(m.solved && i===m.changed) return '사실을 털어놓고 나니까 속이 좀 편해요. 그래도 제 편이라니, 고마워요.';
    return (last?.kind==='press'?'방금은 그렇게 몰아세우더니… ':'') + comfort[v];
  }
  if(kind==='press') {
    if(m.solved && i===m.changed) return '이미 인정했어요. '+stories[m.plan.chapter][4]+' 그 일과 제 직업은 구분해 주세요.';
    if(last?.kind==='support') return '절 믿겠다더니, 왜 벌써 마음이 바뀌었어요? '+pressure[v];
    const prior = rows.find(r=>r.kind==='where');
    if(prior) return pressure[v]+' 제가 말한 건 ‘'+valueOf(m,m.claims[i])+'’예요. 사본하고 대조해 봐요.';
    return pressure[v]+' 아직 제 '+tr[2]+' 얘기도 안 물어보셨잖아요.';
  }
  const pub=s.public;
  const candidates=m.actors.filter(j=>j!==i && pub.seats[j].alive &&
    !(s.secret.roles[i]==='mafia' && s.secret.roles[j]==='mafia'));
  const marked=s.secret.suspects[i];
  const previous=m.opinion[i];
  const list=(pub.botTalk??[]).slice().reverse();
  const attacker=list.find(l=>l.to===i && candidates.includes(l.seat) && ['accuse','intent','catch'].includes(l.tag??''));
  const t = m.solved && candidates.includes(m.changed) ? m.changed :
    attacker?.seat ?? (marked!=null && candidates.includes(marked) ? marked :
    candidates.includes(previous) ? previous : candidates.sort((a,b)=>(pub.suspectCounts?.[b]??0)-(pub.suspectCounts?.[a]??0))[0]);
  if(t==null) return '남은 사람 중에 누굴 찍어야 할지 모르겠어요. 당신은요?';
  const opening=previous==null?pre:previous===t?'아직 생각이 같아요.':name(previous)+' 쪽을 보다가 마음이 바뀌었어요.';
  m.opinion[i]=t;
  let reason='확신은 없어요. 한 번 더 물어보고 싶어요.';
  if(m.solved && t===m.changed) reason='사본을 내미니까 말을 고쳤잖아요.';
  else if(attacker?.seat===t) reason='아까 저를 몰아세웠거든요. “'+attacker.text+'” 기억나요?';
  else if(pub.suspectCounts?.[t]) reason='의심 표시가 '+pub.suspectCounts[t]+'개나 모였어요. 이유를 들어 봐야죠.';
  else if(m.suspects.includes(t)) reason='그날 명단에 이름이 있었죠. 그것만으로 단정할 순 없지만요.';
  return opening+' '+name(t)+' 쪽이 신경 쓰여요. '+reason;
}

// Thread the first exchange and resume unresolved interviews between ordinary role and vote dialogue.
export function caseLine(s: GameState, seat: number, rng: ()=>number) {
  const m=s.secret.mystery;
  if (!m || s.public.phase!=='day') return;
  const story=stories[m.plan.chapter], tr=trails[m.trail];
  const today=(s.public.botTalk??[]).filter(l=>l.key==='day:'+s.public.day);
  const last=today.at(-1);
  const lines=today.filter(l=>l.tag==='scene').length;
  const named=(i:number)=>who(s,i);
  const row=m.notes.at(-1);
  if (last?.tag==='interview' && row && row.seat!==seat) {
    if(row.kind==='compare') return m.solved ?
      named(row.seat)+'의 말이 바뀐 건 맞아요. 그래도 직업까지 밝혀진 건 아니죠.' :
      '그 두 장은 같은 얘기잖아요. 엉뚱한 사람 잡을 뻔했어요.';
    if(row.kind==='where' && m.witness[row.seat]===seat) return '그 부분은 제가 사본을 갖고 있어요. 직접 확인해 보시죠.';
    if(row.kind==='press') return '잠깐, '+named(row.seat)+'에게도 설명할 시간은 줘요.';
    if(row.kind==='support') return '그럼 '+named(row.seat)+'의 말은 일단 믿어 보자는 거죠?';
    if(row.kind==='record') return '그 기록과 '+named(row.subject!)+'의 설명을 나란히 놓고 보죠.';
  }
  if(s.public.day===1 && !today.length) return story[2]+' '+story[3];
  if(s.public.day===1 && last?.tag==='scene' && lines===1) return tr[0]+' 남긴 기록이 있어요. '+tr[5];
  if(lines>=4 || rng()>.24) return;
  const prior=m.notes.find(n=>n.kind==='where' && n.seat===seat);
  if(prior && !m.solved) return statement(m,seat,1)+' 사본은 '+named(m.witness[seat])+'에게 맡겼어요.';
  if(m.solved) return m.changed===seat?'제가 숨긴 건 이미 말했잖아요.':named(m.changed)+'의 사정은 들었어요. 마피아인지는 더 지켜보죠.';
  if(m.suspects.includes(seat)) return statement(m,seat,0)+' 저도 명단에 있었어요.';
  return named(m.witness.indexOf(seat))+'의 기록은 제가 보관 중이에요.';
}
