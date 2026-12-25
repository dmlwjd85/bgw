import { leastHeard } from './line-memory';
import { episode } from './reconstruction';
import { privateFindings } from './case-memory';
import { juniorStatement,explainOrder } from './case-language';
import { voteEvidence } from './case-reasoning';
import { clueText,ruleText,falseSpeaker } from './case-ledger';
import { ties, meetings } from './case-links';
import { detail, trace } from './case-scenes';
import { stories, trails, randomFor, type Mystery } from './casebook';
import type { GameState } from './types';

const accents = [
  ['저…','잠깐만요, 숨 좀 고르고요.','이런 말 해도 될까요?','괜히 제가 떨리네요.'],
  ['시간부터 맞춰 보죠.','순서대로 짚어 볼게요.','확실한 것만 말하죠.','기록해 두세요.'],
  ['아, 그 얘기요!','제가 그때 말이죠…','마침 잘 물어봤어요.','있잖아요, 이건 꼭 들어 봐요.'],
  ['짧게 말할게요.','한마디만 하죠.','간단해요.','딱 하나만요.'],
  ['답답하네, 잘 들어요!','돌려 말할 것 없죠.','자, 똑똑히 들어요.','한 번만 말할게요.'],
  ['좋아요, 같이 맞춰 봐요.','기억났어요!','아, 그거라면 자신 있어요.','조금씩 풀려 가네요.'],
];
const alibi = [
  ['그때 {v} 쪽으로 들어갔어요.','저는 {v} 쪽에서 들어왔죠.','{v} 앞에 잠깐 줄을 섰어요.'],
  ['그 순간 저는 {v} 안에 있었어요.','{v} 문턱을 막 넘은 참이었죠.','그땐 {v} 한가운데 서 있었어요.'],
  ['제가 단 건 {v} 리본이에요.','사진 찍을 때 {v} 리본을 달고 있었죠.','{v} 리본을 두 번 묶었어요. 자꾸 풀려서요.'],
  ['제가 맡긴 그림의 제목은 「{v}」예요.','제 그림은 「{v}」 하나뿐이에요.','「{v}」 뒷면에 제 이름을 썼어요.'],
  ['무도회가 시작될 때 {v} 가면을 쓰고 있었어요.','{v} 가면 끈이 꽤 따가웠죠.','제 건 {v} 가면이었어요. 끈이 좀 짧았죠.'],
  ['제 봉투에는 {v} 무늬가 있었어요.','밀랍 위에 {v} 모양이 찍혀 있었죠.','손끝으로 {v} 무늬를 짚어 봤어요.'],
  ['저는 {v} 우산을 썼어요.','{v} 우산 끝에서 물이 뚝뚝 떨어졌죠.','손잡이가 나무로 된 {v} 우산을 맡겼어요.'],
  ['제 예약은 {v} 쪽이었어요.','저는 처음부터 {v} 쪽을 부탁했어요.','{v} 쪽으로 예약해 달라고 편지까지 썼죠.'],
  ['저는 「{v}」 한 곡을 부탁했어요.','신청서에 「{v}」라고 적었어요.','「{v}」 첫 소절을 흥얼거리면서 적었죠.'],
  ['제가 받은 건 {v} 하나예요.','{v} 하나를 받아서 주머니에 넣었죠.','제 손에 {v} 하나를 쥐여 줬어요.'],
];
const ownWords = [
  '저한테 또 물으시네요. 잘 기억나요.', '아까 적었죠? 다시 읽어 드릴게요.',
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
export const who = (s: GameState, i: number) => s.public.seats[i].name + ' 님';
export const valueOf = (m: Mystery, n: number) => trails[m.trail][4].split('|')[n];

export function statement(m: Mystery, seat: number, count: number) {
  const corrected = m.solved && seat === m.changed;
  const value = corrected ? m.truth[seat] : m.claims[seat];
  if(m.plan.level==='easy') return juniorStatement(m,seat,valueOf(m,value));
  // Rephrasing can change the location or action implied by the sentence.
  const pick = (m.plan.seed + seat * 7) % 3;
  const line=alibi[m.trail][pick].replace('{v}',valueOf(m,value));
  return count && m.ledger ? line+' '+detail(m,seat) : line;
}
export function confession(m: Mystery) {
  const i=m.changed;
  if(m.plan.level==='easy') return '맞아요. 다르게 말했어요. '+statement(m,i,0);
  if(m.ledger?.doubleLie) {
    const motive=['초대장을 부탁한 사람까지 의심받는 게 싫었어요.','쪽지에 적은 제 사정은 비밀로 하고 싶었어요.',
      '배지를 빌려준 사람이 곤란해질까 봐요.','남의 금고에 손댄 걸 들키기 싫었어요.',
      '약속을 어긴 사람이 저라는 걸 감추려 했죠.','통로를 알려 준 사람을 탓할까 봐요.',
      '그 손님에게 들키지 않겠다고 약속했어요.','자리까지 바꿔 달라고 한 게 창피했어요.',
      '이름이 공개되면 그 사람은 떠나기로 했어요.','제 몫이 궁금했던 걸 들키고 싶지 않았어요.'];
    return admit[m.voices[i]]+' '+stories[m.plan.chapter][4]+' '+motive[m.plan.chapter]+' '+statement(m,i,0);
  }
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
  const name=(j:number)=>s.public.seats[j].name+' 님';
  if(m.plan.level==='easy') {
    if(kind==='where') return (n?'다시 말해 줄게요. ':'')+statement(m,i,0);
    if(kind==='record') {
      const j=m.witness.indexOf(i);
      return name(j)+'의 기록에는 ‘'+valueOf(m,m.truth[j])+'’ 이렇게 적혀 있어요.';
    }
    if(kind==='support') return '고마워요. 같이 찾아봐요!';
    if(kind==='press') return last?.kind==='support'?'저를 믿는다고 했잖아요.':'제 말과 기록을 같이 봐요.';
  }
  if(kind==='where') {
    if(m.ledger) {
      const clue=m.ledger.clues.find(c=>c.a===i)!;
      const place=m.solved?'제 기록은 '+(m.ledger.order.indexOf(i)+1)+'번 줄이에요.':clueText(clue,j=>s.public.seats[j].name);
      return (n?ownWords[v]:pre)+' '+statement(m,i,n)+' '+place;
    }
    const source=m.witness[i];
    const prefix=m.solved && m.changed===i ? '정정한 대로예요.' :
      n ? ownWords[v] : last?.kind==='support' ? '절 믿어 줬으니 말씀드릴게요.' :
      last?.kind==='press' ? '좋아요. 차근차근 말할게요.' : pre;
    const hint= n ? detail(m,i) : last?.kind==='press' ? '사본은 '+name(source)+'에게 있어요.' : '';
    return [prefix,statement(m,i,n),hint].filter(Boolean).join(' ');
  }
  if(kind==='record') {
    const subject=m.witness.indexOf(i);
    const val=valueOf(m,m.truth[subject]);
    const text=pick([
      name(subject)+' 칸을 보세요. ‘'+val+'’. 분명히 보이죠?',
      '‘'+val+'’. 이게 '+name(subject)+' 이름 옆에 남은 기록이에요.',
      name(subject)+' 기록을 읽어 볼게요. ‘'+val+'’. 여기까지예요.',
    ]);
    return (n ? '같은 사본이에요. ' : last?.kind==='where'?'제 얘기는 했으니 다음은 이거죠. ':tr[5]+' ')+text;
  }
  if(kind==='support') {
    if(last?.kind==='link' && last.target!=null) return name(last.target)+' 이야기를 끝까지 들어 주셨네요. '+comfort[v];
    if(m.solved && i===m.changed) return '사실을 털어놓고 나니까 속이 좀 편해요. 그래도 제 편이라니, 고마워요.';
    return (last?.kind==='press'?'방금은 그렇게 몰아세우더니… ':'') + comfort[v];
  }
  if(kind==='press') {
    if(m.solved && i===m.changed) return '이미 인정했어요. '+stories[m.plan.chapter][4]+' 그 일과 제 직업은 구분해 주세요.';
    if(m.solved && m.ledger?.shift && falseSpeaker(m.ledger.order,m.changed,m.ledger.shift)===i)
      return '순서를 다르게 말한 건 저예요. 제 기록은 '+(m.ledger.order.indexOf(i)+1)+'번 줄이 맞아요.';
    if(last?.kind==='support') return '절 믿겠다더니, 왜 벌써 마음이 바뀌었어요? '+pressure[v];
    if(last?.kind==='link' && last.target!=null) return name(last.target)+' 얘기까지 했는데 아직도 절 못 믿겠어요? '+pressure[v];
    const prior = rows.find(r=>r.kind==='where');
    if(m.ledger && m.solved) return '복원한 장부의 '+(m.ledger.order.indexOf(i)+1)+'번 줄을 보세요. 제 말과 일치해요.';
    if(m.ledger && prior) return pressure[v]+' 장부에 이름은 사라졌어도 적은 순서는 기억해요. '+clueText(m.ledger.clues.find(c=>c.a===i)!,j=>s.public.seats[j].name);
    if(m.ledger) return pressure[v]+' 제 말을 어디까지 들으셨죠?';
    if(prior) return pressure[v]+' 아까도 ‘'+valueOf(m,m.claims[i])+'’ 쪽이라고 했어요. '+(m.compared.includes(i)?'기록도 맞았잖아요.':'사본하고 대조해 봐요.');
    return pressure[v]+' 아직 제 '+tr[2]+' 얘기도 안 물어보셨잖아요.';
  }
  const pub=s.public;
  const {clear,found}=privateFindings(s,i);
  const previous=m.opinion[i];
  if(found.length) {
    const target=found.at(-1)!;
    m.opinion[i]=target;
    const announced=m.history?.some(h=>h.seat===i && h.tag==='police-mafia' && h.to===target);
    const lead=previous!=null && previous!==target?name(previous)+' 쪽을 보던 제 판단을 바꿨어요. ':'';
    return lead+(announced?name(target)+'은 제가 직접 조사했어요. 마피아가 맞아요.':
      name(target)+'을 먼저 살펴봐요. 이유를 밝히면 제 정체까지 드러날 수 있어요.');
  }
  const candidates=[0,...m.actors].filter(j=>j!==i && pub.seats[j].alive && !clear.has(j) &&
    !(s.secret.roles[i]==='mafia' && s.secret.roles[j]==='mafia'));
  const marked=s.secret.suspects[i];
  const rival=ties(m,i).find(t=>t.event[1]<0 && candidates.includes(t.peer));
  const list=(pub.botTalk??[]).slice().reverse();
  const attacker=list.find(l=>l.to===i && candidates.includes(l.seat) && ['accuse','intent','catch'].includes(l.tag??''));
  const evidence=m.ledger?candidates.flatMap(j=>voteEvidence(m,j,name).map(f=>({...f,j}))).sort((a,b)=>b.weight-a.weight)[0]:undefined;
  const t = evidence && evidence.weight>=3?evidence.j:m.solved && candidates.includes(m.changed) ? m.changed :
    attacker?.seat ?? (marked!=null && candidates.includes(marked) ? marked :
    candidates.includes(previous) ? previous : rival?.peer ?? candidates.sort((a,b)=>(pub.suspectCounts?.[b]??0)-(pub.suspectCounts?.[a]??0)||Number(a===0)-Number(b===0))[0]);
  if(t==null) { delete m.opinion[i]; return '지금은 지목할 사람이 없어요. 앞서 나온 말부터 짚어 봐요.'; }
  const opening=previous==null?pre:previous===t?'아직 생각이 같아요.':name(previous)+' 쪽을 보다가 마음이 바뀌었어요.';
  m.opinion[i]=t;
  let reason='확신은 없어요. 한 번 더 물어보고 싶어요.';
  if(evidence?.j===t) reason=evidence.text;
  else if(m.solved && t===m.changed) reason='기록을 내미니까 말을 고쳤잖아요.';
  else if(attacker?.seat===t) reason='아까 저를 몰아세웠거든요. “'+attacker.text+'” 기억나요?';
  else if(rival?.peer===t) reason='「'+rival.event[0]+'」 일로 마음이 상했어요. 제 감정이 섞였을 수도 있죠.';
  else if(pub.suspectCounts?.[t]) reason='의심 표시가 '+pub.suspectCounts[t]+'개예요. 누가 왜 표시했는지 물어보죠.'
  else if(m.suspects.includes(t)) reason='그날 명단에 이름이 있었죠. 그것만으로 단정할 순 없지만요.';
  return opening+' '+name(t)+' 쪽이 신경 쓰여요. '+reason;
}

// Thread the first exchange and resume unresolved interviews between ordinary role and vote dialogue.
export function caseLine(s: GameState, seat: number, rng: ()=>number) {
  const m=s.secret.mystery;
  if (!m || s.public.phase!=='day') return;
  const tr=trails[m.trail];
  const today=(s.public.botTalk??[]).filter(l=>l.key==='day:'+s.public.day);
  const last=today.at(-1);
  if(last?.tag==='deduction' && m.reconstruction?.complete) {
    if(m.plan.level==='easy') return '맞아요! 이제 누가 우리 편인지 생각해 봐요.';
    if(seat===m.changed) return '그 흔적까지 찾다니… 제가 왜 숨겼는지는 아직 말할 수 없어요.';
    const target=who(s,m.changed);
    const reactions=[
      target+'에게도… 말 못 할 사정이 있었을지도 몰라요.',
      '이제 '+target+'이 숨긴 행동은 알아냈어요. 누구 편인지는 투표 기록도 봐야 해요.',
      '아, 그래서 그랬구나! 그럼 '+target+'은 누굴 위해서 그랬을까요?',
      '방법은 알았어요. 동기는 아직이죠.',
      '잠깐! '+target+'이 한 일을 알아낸 것과 마피아를 찾아낸 건 다른 얘기예요.',
      '이제야 두 단서가 딱 맞네요. 처음부터 다시 생각해 봐야겠어요.',
    ];
    return reactions[m.voices[seat]];
  }
  if(m.reconstruction?.complete && last?.tag==='scene' && today.at(-2)?.tag==='deduction' &&
    m.plan.level!=='easy' && seat!==m.changed && last.seat!==m.changed) {
    const subject=who(s,m.changed);
    const reasons=[
      '한 자리를 더 마련한 건 누구를 위해서였을까요?',
      '집사를 도운 걸까요, 아니면 자리를 비우게 한 걸까요?',
      '똑같은 배지 두 개를 나란히 둔 이유가 궁금해요.',
      '금고를 열었다면, 뭔가 가져갔을까요? 반대로 넣어 뒀을 수도 있잖아요.',
      '두 사람이 만나면 누가 곤란해질까요?',
      '불이 꺼진 뒤에도 길을 찾아야 했던 사람은 누구죠?',
      '누가 벽 뒤에서 기다리고 있었을까요?',
      '창가에서만 볼 수 있는 게 있었을 거예요.',
      '그 이름을 지워서 지키려던 사람이 따로 있을지도 몰라요.',
      '맨 끝장에만 적힌 내용이 뭐였을까요?',
    ];
    return subject+'의 기록을 다시 봤어요. '+reasons[m.plan.chapter];
  }
  const lines=today.filter(l=>l.tag==='scene').length;
  const named=(i:number)=>who(s,i);
  const row=m.notes.filter(n=>n.kind!=='pin').at(-1);
  if(m.plan.level==='easy') {
    if(last?.tag==='interview' && row?.kind==='compare' && row.seat!==seat)
      return m.solved?'다르게 말해도 우리 편일 수 있어요.':'다른 친구에게도 물어봐요.';
    const soft=(...lines:string[])=>{const rest=leastHeard(lines,s.secret.heard,s.public.seats.map(x=>x.name??''));return rest[Math.floor(rng()*rest.length)];};
    if(s.public.day===1 && !today.length) return soft('두 친구의 말을 들어 봐요.','먼저 두 친구에게 물어볼까요?','수첩에 있는 두 친구부터 봐요!','한 명이 틀리게 말했대요. 누굴까요?','두 친구 말을 비교해 봐요!','누가 헷갈리게 말했는지 찾아요!','기록부터 받으면 쉬워요.','저도 궁금해요. 같이 풀어요!','수첩을 열면 답이 보여요.','둘 다 솔직할까요?','먼저 물어보고, 기록을 봐요.');
    if(lines>=3 || rng()>.3) return;
    if(m.solved) return seat===m.changed?soft('제가 잘못 말했어요.','미안해요. 제 말이 틀렸어요.','솔직하게 말할걸 그랬어요.','들켰네요. 부끄러워요.','다음엔 꼭 솔직할게요.','비밀이라서 그랬어요.','제가 헷갈리게 했죠? 미안해요.'):
      soft(named(m.changed)+'의 말이 달랐어요.','와, 수첩을 풀었네요!',named(m.changed)+'은 왜 다르게 말했을까요?','이제 누가 마피아인지 찾아봐요.',named(m.changed)+'에게 더 물어볼까요?','틀리게 말해도 마피아는 아닐 수 있어요.','탐정 같아요! 멋져요.',named(m.changed)+'이 숨기는 게 뭘까요?','이제 다른 친구 말도 들어 봐요.','하나 풀었어요! 다음은 마피아예요.','조금씩 알 것 같아요.','다음엔 누구를 살펴볼까요?');
    return m.suspects.includes(seat)?statement(m,seat,0):soft('기록이랑 같은지 볼까요?','두 장을 나란히 놓아 봐요!','기록은 거짓말을 안 해요.','그림이 같은지 봐요.','어느 쪽이 다를까요?','천천히 비교해 봐요.','같은 그림이면 솔직한 거예요.','다른 그림이면 이상한 거죠?','한 장만 보면 몰라요.','저도 눈 크게 뜨고 볼게요.','힌트는 기록에 있어요.','거의 다 왔어요!');
  }
  if (last?.tag==='interview' && row && row.seat===last.seat && row.text===last.text && row.seat!==seat) {
    if(row.kind==='link' && row.edge!=null && row.target!=null) {
      const event=meetings(m)[row.edge].event;
      const both=m.notes.some(n=>n.kind==='link' && n.edge===row.edge && n.seat===row.target);
      if(both) {
        if(row.target===seat) return (event[1]>0?'맞아요. ':'그래도 제 입장은 달라요. ')+event[4];
        const pair=named(row.seat)+'과 '+named(row.target);
        if(m.solved && (m.changed===row.seat || m.changed===row.target))
          return pair+'의 사연은 알겠어요. 하지만 '+named(m.changed)+'이 처음에 다르게 말한 이유도 생각해 봐요.';
        return pair+'의 「'+event[0]+'」 얘기를 둘 다 들었어요. '+(event[1]>0?
          '서로 감싸는 데엔 이유가 있었네요.':'같은 일을 두고도 생각은 꽤 다르네요.');
      }
      if(row.target===seat) return '제 입장도 들어 보세요. '+event[4];
      return event[1]>0?'두 사람이 가까운 사이라는 건 알겠어요. 그래도 증언은 따로 듣죠.':
        '예전 일로 사이가 틀어졌군요. '+named(row.seat)+'의 지목에는 감정이 섞일 수도 있겠어요.';
    }
    if(row.kind==='suspect' && row.target!=null) {
      if(row.target===seat) return named(row.seat)+'이 저를 의심한다고요? 제가 한 말 중 어디가 걸렸죠?';
      return named(row.seat)+'의 얘기도 들었으니 이번엔 '+named(row.target)+'의 생각을 들어 봐요.';
    }
    if(row.kind==='why') return named(row.seat)+'의 설명은 들었어요. '+(m.solved?'이제 투표 때 한 말도 지키는지 보죠.':trace(m,seat%2===0?0:1));
    if(row.kind==='compare') return m.solved ?
      named(row.seat)+'의 말이 바뀐 건 맞아요. 그래도 직업까지 밝혀진 건 아니죠.' :
      '그 두 장은 같은 얘기잖아요. 엉뚱한 사람 잡을 뻔했어요.';
    if(m.ledger && row.kind==='where') {
      const other=m.ledger.clues.find(c=>c.a===seat);
      if(other && !m.solved && (other.b===row.seat||other.c===row.seat))
        return '제 기억도 들어 보세요. '+clueText(other,i=>s.public.seats[i].name);
      return named(row.seat)+'의 말에서 기록한 순서와 실제 내용을 나눠 보죠.';
    }
    if(row.kind==='where' && m.witness[row.seat]===seat) {
      const seen=m.notes.some(n=>n.kind==='record'&&n.subject===row.seat);
      return seen?'제가 보여 드린 사본과 방금 들은 말을 비교해 보세요.':'그 부분은 제가 사본을 갖고 있어요. 직접 확인해 보시죠.';
    }
    if(row.kind==='press') return '잠깐, '+named(row.seat)+'에게도 설명할 시간은 줘요.';
    if(row.kind==='support') return '그럼 '+named(row.seat)+'의 말은 일단 믿어 보자는 거죠?';
    if(row.kind==='record' && row.subject!=null) {
      if(row.subject===seat) return '제 기록이네요. '+statement(m,seat,0);
      return '그 기록과 '+named(row.subject)+'의 설명을 나란히 놓고 보죠.';
    }
  }
  if(s.public.day===1 && !today.length) return episode(m).first;
  if(s.public.day===1 && last?.tag==='scene' && last.text===episode(m).first && !m.solved) return tr[5]+' '+named(m.suspects.find(j=>j!==seat)!)+'부터 확인해 볼까요?';
  if(lines>=4 || rng()>.24) return;
  const prior=m.notes.find(n=>n.kind==='where' && n.seat===seat);
  if(m.ledger && !m.solved) {
    const clue=m.ledger.clues.find(c=>c.a===seat);
    if(clue) return statement(m,seat,0)+' '+clueText(clue,i=>s.public.seats[i].name);
    return ruleText(m.ledger);
  }
  if(prior && !m.solved) return statement(m,seat,1)+' 사본은 '+named(m.witness[seat])+'에게 맡겼어요.';
  if(m.solved) {
    if(m.changed===seat) return trace(m,2);
    const target=named(m.changed);
    const announced=m.history?.slice().reverse().find(h=>h.seat===seat && h.to===m.changed && ['police-clear','police-mafia'].includes(h.tag??''));
    if(announced) return announced.tag==='police-clear'?target+'의 기록이 달랐어도 제 조사 결과는 그대로예요. 우리 편이에요.':
      target+'을 지목한 건 제가 직접 조사한 결과 때문이에요.';
    const fresh=leastHeard([
      target+'의 말을 한 번 더 짚어 보죠. 거짓말만으로는 직업을 알 수 없어요.',
      '거짓말한 이유가 따로 있을 수도 있어요. '+target+'에게 물어보면 어때요?',
      target+'이 왜 숨겼는지가 더 궁금해요.',
      '기록이 달랐던 건 '+target+'뿐이에요. 그래도 마피아라고 정해진 건 아니에요.',
      target+'만 보다가 진짜 마피아를 놓칠 수도 있어요.',
      '수첩 덕분에 하나는 풀렸네요. 이제 '+target+'의 반응을 봐요.',
      target+', 이제 솔직하게 말해 줄 수 있어요?',
      '거짓말은 들켰고, 직업은 아직 몰라요. '+target+'의 표를 지켜봐요.',
      target+'을 감싸는 사람이 있는지도 같이 봐야 해요.',
      '저라면 '+target+'한테 어젯밤 이야기부터 물어볼래요.',
      target+'의 거짓말이 들킨 순간, 누가 제일 놀랐는지 봤어요?',
      '한 번 거짓말했다고 전부 거짓은 아니에요. '+target+'의 다른 말도 들어 봐요.',
      '들킨 뒤에 '+target+'의 말투가 달라졌는지 잘 들어 봐요.',
      target+'에게 변명할 기회는 줘야죠.',
      '사건 기록은 정리됐어요. 남은 건 '+target+'이 누구 편인지예요.',
      target+'의 비밀이 마피아와 상관있을까요?',
    ].filter(t=>s.public.day>1||!t.includes('어젯밤')),s.secret.heard,s.public.seats.map(x=>x.name??''));
    return fresh[Math.floor(rng()*fresh.length)];
  }
  if(rng()<.5) return trace(m,rng()<.5?0:1);
  if(m.suspects.includes(seat)) return statement(m,seat,0)+' 저도 명단에 있었어요.';
  const kept=named(m.witness.indexOf(seat));
  const kindly=[
    kept+'의 기록은 제가 보관 중이에요.',
    kept+'의 기록이 궁금하면 저한테 물어보세요.',
    '제 주머니에 '+kept+'의 기록이 있어요.',
    kept+'의 말이 맞는지는 제가 가진 종이를 보면 알아요.',
    '저는 '+kept+'의 기록을 맡았어요. 언제든 보여 드릴게요.',
    kept+'의 말을 먼저 듣고, 제 기록과 비교해 봐요.',
    '제가 맡은 건 '+kept+'의 기록 한 장이에요. 고친 적 없어요.',
    '누가 '+kept+'의 기록 필요하세요? 여기 있어요.',
    kept+'의 기록은 접힌 데 없이 그대로예요.',
    '빈칸이 남았으면 '+kept+'의 기록부터 받아 가세요.',
    '잃어버릴까 봐 '+kept+'의 기록을 꼭 쥐고 있어요.',
    kept+'의 기록, 저는 벌써 읽어 봤어요. 직접 보실래요?',
  ];
  const fresh=leastHeard(kindly,s.secret.heard,s.public.seats.map(x=>x.name??''));
  return fresh[Math.floor(rng()*fresh.length)];
}

// Revisit the actual statement, even if the table's rolling log no longer contains it.
export function followUp(s:GameState, i:number, index:number) {
  const m=s.secret.mystery!, old=m.notes[index];
  const name=(j:number)=>s.public.seats[j].name+' 님';
  const lead=old.day===s.public.day?'아까':'지난 '+old.day+'일차에';
  const question=lead+' “'+old.text+'” 이렇게 말한 이유는요?';
  const bond=m.bond[i];
  const opening=bond>0?'제 말을 믿어 주셨으니 얘기할게요. ':bond<0?'아직도 제가 의심스러운가 봐요. ':'';
  const explain=()=>{
    if(old.kind==='link' && old.edge!=null) {
      const event=meetings(m)[old.edge].event;
      return event[4]+(event[1]>0?' 그래서 그 사람을 감싸게 돼요.':' 그래서 그 사람에게는 더 엄격하게 굴게 돼요.');
    }
    if(old.kind==='record') return '제가 본 건 '+name(old.subject!)+'의 기록이에요. '+trails[m.trail][5];
    if(old.kind==='where' && m.solved && m.changed===i && old.value!==m.truth[i])
      return '그때는 사실을 숨겼어요. '+trace(m,2)+' '+statement(m,i,2)+(m.ledger?.doubleLie&&!m.ledger.shift?' 순서도 속였어요. 제 자리는 '+(m.ledger.order.indexOf(i)+1)+'번이었어요.':'');
    if(old.tag==='audit'||old.tag==='audit-response') {
      switch(old.reason) {
        case 'impossible':return '표가 한 장도 없으면 누구도 그쪽에 최종 표를 줬을 수 없어요. 이름을 잘못 댄 건지 일부러 숨긴 건지는 별개죠.';
        case 'early':return '투표가 끝나기 전에 나온 말이에요. 마지막에 바꿨다면 0표가 나와도 이상하지 않아요.';
        case 'crowded':return '같은 표를 두 사람이 자기 거라고 할 수는 없어요. 그중 누가 틀렸는지 알아내려면 다른 단서가 필요해요.';
        case 'revised':return '투표 중에 말한 이름과 나중에 말한 이름이 달랐어요. 두 말 사이에 표를 바꿀 시간이 있었는지 따져 봐요.';
        case 'intent':return '투표할 생각이 있었다는 말과 진짜 그 사람을 찍었다는 말은 달라요. 마음이 바뀐 까닭이 중요하죠.';
      }
      return '투표 전에 한 말과 공개된 표 수를 다시 보자는 뜻이에요.';
    }
    if(m.solved && i===m.changed && old.kind!=='vote' && old.tag!=='ans-vote') return trace(m,2)+' '+stories[m.plan.chapter][4];
    if(old.kind==='where' && m.ledger && !m.solved) return explainOrder(m,i,name);
    if(old.kind==='where') return detail(m,i)+' 그래서 아직도 기억해요.';
    if(old.kind==='vote'||old.tag==='ans-vote') {
      const b=m.ballots?.filter(r=>r.day===old.day-1).at(-1);
      if(b&&old.target!=null) {
        const n=b.counts[old.target]??0;
        const prior=m.declarations?.find(r=>r.day===b.day&&r.seat===i&&r.kind==='intent');
        if(!n) return '잠깐만요. '+name(old.target)+' 쪽이 0표였다고요? 누르려고 했던 이름과 헷갈렸나 봐요.';
        if(!b.runoff && prior && prior.target!==old.target)
          return name(prior.target)+' 쪽을 예고한 건 맞아요. 투표할 땐 '+name(old.target)+' 쪽이 더 신경 쓰였어요. 총 '+n+'표였죠.';
        return name(old.target)+' 쪽이 '+n+'표였죠. 그중 한 표가 제 거라는 말이에요. 누가 더 골랐는지는 알 수 없어요.';
      }
      return old.target!=null?
      '그건 지난 투표 얘기예요. '+name(old.target)+' 쪽에 표를 줬다고 했죠. 지금도 그 생각인지는 따로 물어봐요.':
      '그때 한 투표 얘기였어요. 이번에는 다들 무슨 근거로 표를 주는지 듣고 정하려고요.';
    }
    if(old.kind==='support') return '의심받을 때 한 사람이라도 제 편을 들어 주면 말할 용기가 나요. '+trace(m,0);
    if(old.kind==='press') return '다그치니까 괜히 변명하는 것처럼 보일까 봐요. '+detail(m,i);
    if(old.kind==='compare') return '둘 다 같은 얘기였잖아요. 제 기록을 한 번 더 확인해 보세요.';
    const j=old.target;
    if(j!=null && old.kind==='suspect' && privateFindings(s,i).clear.has(j)) return '그 뒤로 마음이 바뀌었어요. '+name(j)+'은 이제 믿어도 된다고 생각해요.';
    if(j!=null && j!==i && s.public.seats[j]) {
      if(old.kind==='suspect' && m.opinion[i]!==j && m.opinion[i]!=null)
        return '그때는 '+name(j)+' 쪽을 의심했지만 지금은 '+name(m.opinion[i])+' 쪽이 더 걸려요.';
      if(m.solved && j===m.changed) return name(j)+'의 진술이 바뀐 건 다들 들었죠. 그게 얼마나 중요한지 다시 생각하고 있어요.';
      const claim=m.notes.find(r=>r.seat===j && r.kind==='where');
      if(claim) return name(j)+'의 말을 확인하고 싶었어요. “'+claim.text+'” 이 부분 말이에요.';
      return name(j)+'의 반응을 보고 싶었어요. '+(s.public.seats[j].alive?'지금 직접 물어볼까요?':'이제는 남은 기록을 봐야겠네요.');
    }
    return '그 말이 마음에 걸렸군요. 제가 직접 확인한 건 여기까지예요. '+trace(m,i%2?0:1);
  };
  return {question,text:opening+explain()};
}
