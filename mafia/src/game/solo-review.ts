import type { GameState } from './types';
import { roleDef } from './roles';
import { iraseo } from './bot-lines-claim';

/** 끝난 뒤에만 부른다. 이번 판에서 내가 한 일 세 가지와, 다음 판에 해 볼 것 한 가지. */
export type ReviewRow={ok:boolean;title:string;text:string};
export type Review={rows:ReviewRow[];tip:string};

export function soloReview(s:GameState):Review|null {
  const m=s.secret.mystery, role=s.secret.roles[0];
  if(!m || !role || s.public.phase!=='ended') return null;
  const name=(i:number)=>s.public.seats[i].name;
  const mafia=(i:number)=>s.secret.roles[i]==='mafia';
  const evil=role==='mafia';
  const won=(evil?'mafia':'town')===s.public.winner;
  const votes=(m.myVotes??[]).filter(v=>v.target>0);
  const hits=votes.filter(v=>mafia(v.target)!==evil);
  const alive=s.public.seats[0].alive;
  const out=(s.secret.highlights??[]).find(h=>h.seat===0 && ['death','blackout','exile','grief','revenge'].includes(h.kind));
  const how={death:'밤에',blackout:'정전 때',exile:'투표로',grief:'연인을 따라',revenge:'복수로'}[out?.kind as 'death']??'';
  const rows:ReviewRow[]=[
    {ok:m.solved,title:'거짓말 찾기',text:m.solved
      ? name(m.changed)+' 님의 거짓말을 밝혔어요. '+(mafia(m.changed)?'마피아였어요!':iraseo(roleDef(s.secret.roles[m.changed]!).name)+' 다른 비밀이 있었어요.')
      : '거짓말한 사람은 '+name(m.changed)+' 님이었어요.'+(mafia(m.changed)?' 마피아였어요.':'')},
    {ok:hits.length>0,title:evil?'의심 돌리기':'투표',text:!votes.length?'한 번도 투표하지 않았어요.':
      (evil?'시민에게':'마피아에게')+' 던진 표가 '+votes.length+'표 중 '+hits.length+'표예요.'},
    {ok:alive,title:'살아남기',text:alive?'끝까지 자리를 지켰어요.':(out?out.day+'일차 '+how+' 떠났어요.':'도중에 떠났어요.')},
  ];
  const caught=role==='police' && s.secret.investigations.some(r=>r.seat===0&&r.mafia);
  const reported=m.history?.some(h=>h.seat===0&&h.tag==='police-mafia');
  const orderLost=evil && !won && s.public.winReason.includes('지령');
  const tip=
    orderLost?'마피아는 수가 앞서도 두목의 지령을 어기면 져요. 화면 위에 뜨는 지령부터 지켜요.':
    !won && caught && !reported?'조사로 마피아를 찾았는데 아무도 몰랐어요. 낮에 ‘조사 결과’를 눌러 모두에게 알려 봐요.':
    !m.solved?(evil?'수첩을 풀면 시민 한 명의 거짓말이 드러나요. 의심을 그쪽으로 돌려 봐요.':'사건 수첩을 먼저 풀어 봐요. 거짓말을 밝히면 친구들이 내 말을 더 믿어 줘요.'):
    !won && m.alibis?.some(a=>!a.result)?(evil?'아침 쪽지를 먼저 숨기면 결백한 사람도 의심받게 할 수 있어요.':'아침마다 오는 쪽지를 풀어 봐요. 결백한 사람을 하나씩 빼면 마피아가 좁혀져요.'):
    out?.kind==='blackout'?'정전 때는 구두 소리가 나지 않는 곳에 숨어요.':
    out?.kind==='exile'?(evil?'동료와 너무 다르게 투표하면 들켜요. 말하기로 의심을 풀어 봐요.':'내 자리에 ?가 쌓이면 말하기로 왜 아닌지 설명해요.'):
    !votes.length?'투표 시간에는 의심 가는 사람을 꼭 한 명 골라요.':
    !evil && !hits.length && mafia(m.changed)?'이번에는 거짓말한 사람이 마피아였어요. 수첩에서 찾은 사람도 투표 때 떠올려 봐요.':
    !evil && !hits.length?'거짓말한 사람이 꼭 마피아는 아니에요. 투표 전에 두 사람에게 누구를 의심하는지 물어봐요.':
    out?.kind==='death'?'추리를 잘하면 마피아가 밤에 먼저 노려요. 의사에게 지켜 달라고 말해 봐요.':
    won?'이번엔 한 단계 어려운 난이도에 도전해 봐요.':
    evil?'경찰과 의사를 먼저 떠나보내면 훨씬 쉬워져요.':'마피아를 찾았으면 다른 친구들도 같은 사람에게 투표하도록 말해 봐요.';
  return {rows,tip};
}
