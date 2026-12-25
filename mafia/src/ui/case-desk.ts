import { privateFindings } from '../game/case-memory';
import { caseCover, coverArt, coverY } from '../assets';
import { canRead,clearedStory,currentHearing,proven } from '../game/hearing';
import { hearingButton,hearingReport,hearingView } from './hearing-view';
import { NAME_MAX } from '../game/engine';
import type { FolioSound } from '../audio/mansion';
import { cast, localDate, makePlan, mission, missionDone, stories, trails, traits, type Choice, type Topic } from '../game/casebook';
import { levelPicker } from './level-picker';
import { juniorStories } from '../game/case-language';
import { juniorView } from './junior-view';
import { proofView } from './proof-view';
import { guideBook,guideDone } from './first-guide';
import { alibiView,nextWitness } from './alibi-view';
import { cleared,currentAlibi,roomName } from '../game/alibi';
import { soloReview } from '../game/solo-review';
import { ledgerView,reviewDraft } from './ledger-view';
import { levels,isLevel,type SoloLevel } from '../game/solo-level';
import { ties } from '../game/case-links';
import { epilogue } from '../game/case-scenes';
import { valueOf } from '../game/case-talk';
import { canStudy, transcript } from '../game/investigate';
import { roleName, ROLES } from '../game/roles';
import type { GameState } from '../game/types';
import { collection,equippedName } from '../game/collection';
import { goalById,occupations,type Category } from '../game/missions';
import type { RoleId } from '../game/roles';
import { awardResults, categories, goalHint,lobbyMissions,missionBoard,missionReceipt,type MissionTab } from './mission-view';
import { readArchive,wearTitle } from '../sync/case-archive';
import type { LocalHost } from '../sync/local';
import { iconImage, seatIcon } from './icons';
import { esc } from './text';
import { clueArt,clueBoard,clueDetail,clueOpener,clueTitle } from './clue-art';
import './case-desk.css';
import { inspector, reveal, denouement, tools, storyButton, contradiction, firstLook, type Panel } from './inspector';

const act=(key:string,text:string,style='')=>'<button type="button" class="'+style+'" data-file="'+key+'">'+text+'</button>';
export function soloLobby(level:SoloLevel,profile:string,playerName='하늘') {
  const a=readArchive();
  const progress=collection(a);
  const daily=makePlan('daily');
  const cleared=stories.filter((_,i)=>a.chapters.includes(i)).length;
  return `<div class="case-lobby">
    ${act('guide','게임 방법','solo-help')}
    <header class="house-title">
      <small class="job-title">${equippedName(progress)??'마피아 하우스'}　·　혼자 하기</small>
      <h1>저택의 비밀</h1>
    </header>
    <section class="case-start" aria-label="한 판 시작">
      <div class="case-setup"><h2 class="choose-level">난이도 선택</h2>
        ${act('profile','<b>'+esc(playerName)+'</b> · 이름 변경')}</div>
      ${levelPicker(level)}
      <button class="case-go" data-act="solo-start">
        <i aria-hidden="true" class="relic key"></i>
        <span><b>바로 시작</b><small>AI ${levels[level].bots}명과 새 사건 · 직업 뽑기</small></span>
        <span class="arrow" aria-hidden="true">›</span>
      </button>
    </section>
    <section class="case-paths" aria-label="다른 사건과 도전">
      <button class="df-solo" data-act="df-start"><span>사건 파일　01<small>자정의 다이아몬드 · ${levels[level].file+1}인 · 4턴</small></span></button>
      <div class="case-modes">
        ${act('chapters','<i aria-hidden="true" class="relic novel"></i><span><b>이야기 고르기</b><small>차례로 풀기 '+cleared+'/'+stories.length+'</small></span>')}
        ${act('daily','<i aria-hidden="true" class="relic watch"></i><span><b>오늘의 사건</b><small>'+(a.daily===daily.date?'✓ 내일 새 사건':'하루 한 사건')+'</small></span>')}
      </div>
      ${lobbyMissions(progress)}
    </section>
    <footer class="case-options">
      ${act('custom','규칙 정하기<small>인원과 시간 설정</small>')}${act('album','내 기록 보기<small>승리 횟수와 만난 사람</small>')}
    </footer>
    ${profile}
  </div>`;
}

// Only already discovered information belongs next to the table. Never render the
// hidden culprit, the ledger solution, or the outcome of an unannounced action.
export function caseBrief(s:GameState|null) {
  const m=s?.secret.mystery;
  if(!s || !m || s.public.phase!=='day') return null;
  const heard=new Set(m.notes.filter(n=>n.kind==='where').map(n=>n.seat));
  const found=m.suspects.filter(i=>heard.has(i)).length;
  const line=m.signature?.identified?'수첩: 목격자까지 찾았어요':m.reconstruction?.complete?'수첩: 사건을 풀었어요':
    m.solved?'수첩: 거짓말을 찾았어요. 사건을 마저 풀어요':'수첩: 들은 말 '+found+'/'+m.suspects.length+' · 거짓말을 찾아요';
  const goal=goalById(m.plan.goal), letter=currentAlibi(s), fresh=!!letter&&!letter.result;
  // 내가 경찰로 알아낸 것. 지난 밤 결과에 덮이지 않게, 아직 살아 있고 오늘 말하지 않은 마피아를 먼저 알린다.
  const mine=privateFindings(s,0);
  const told=(i:number)=>s.public.botTalk?.some(l=>l.seat===0&&l.to===i&&l.tag==='police-mafia'&&l.key==='day:'+s.public.day);
  const report=mine.found.find(i=>!told(i))??null;
  return {line:fresh?'아침 쪽지가 왔어요. 수첩에서 풀어 봐요':line,fresh,clear:[...new Set([...cleared(m),...mine.clear])],found:mine.found,report,done:!fresh&&(!!m.signature?.identified||!!m.reconstruction?.complete),goal:goal?goal.name+' · '+goal.text:'내 목표 · '+mission[s.secret.roles[0]!]};
}

function soloGuide() {
  return `<section class="case-intro">
    <h3>처음엔 쉬움으로 해 봐요</h3>
    <ol>
      <li><b>직업 확인</b>　카드를 눌러 내가 어느 편인지 봐요.</li>
      <li><b>사건 수첩</b>　사람들의 말과 기록을 비교해요. 수첩을 열면 시간이 멈춰요.</li>
      <li><b>아침 쪽지</b>　둘째 날부터 쪽지가 와요. 쪽지 속 방에 있던 사람은 마피아가 아니에요.</li>
      <li><b>정전</b>　불이 꺼지면 구두 소리를 들어요. 소리가 안 나는 곳에 숨으면 안전해요.</li>
      <li><b>토론과 투표</b>　거짓말한 사람도 시민일 수 있어요. 다른 말도 듣고 한 명을 골라요.</li>
      <li><b>밤</b>　의사는 한 명을 지키고 경찰은 한 명을 조사해요. 아침에는 밤에 일어난 일을 확인해요.</li>
    </ol>
    <p>시민 팀은 마피아를 모두 찾아 추방하면 이겨요. 마피아 팀은 정체를 숨기고 시민 팀과 수가 같아지도록 해요. 지령이 있으면 꼭 지켜요.</p>
    ${act('learn','쉬움으로 시작','case-gold')}
  </section>
  <h3>어떤 걸 누를까요?</h3>
  <dl class="mode-guide">
    <dt>바로 시작</dt><dd>새 사건과 내 직업을 뽑아요.</dd>
    <dt>휴머노이드</dt><dd>수첩에서 증언을 모으고, 내 이름이 도용된 기록을 영수증 세 장으로 반박하세요. 장부 복원은 두 번, 반박은 하루 한 번이에요.</dd>
    <dt>이야기 고르기</dt><dd>한 장씩 풀어요. 다시 하면 내 직업과 마피아가 바뀌어요.</dd>
    <dt>오늘의 사건</dt><dd>오늘은 같은 난이도에서 같은 문제를 여러 번 풀 수 있어요. 밤 12시에 새로 바뀌어요.</dd>
    <dt>일일 미션</dt><dd>오늘 할 목표 5개예요. 여러 판에 걸쳐 하나씩 해내도 돼요.</dd>
    <dt>직업 고르기</dt><dd>맡고 싶은 직업을 고른 뒤 목표를 누르면 시작해요.</dd>
    <dt>업적 보기</dt><dd>모은 업적에서 내 칭호를 골라요.</dd>
    <dt>규칙 정하기</dt><dd>몇 명이 얼마나 오래 토론할지 직접 정해요.</dd>
    <dt>내 기록 보기</dt><dd>직업별로 몇 판 이겼는지 보고 만난 사람을 다시 봐요.</dd>
  </dl>`;
}

type Page='hearing'|'profile'|'guide'|'missions'|'chapters'|'album'|'solve'|'ask'|'book'|'end'|'ghost';
// 푸는 곳 하나가 늘 먼저 나온다. 더 묻기와 모은 말은 옆 칸에 있고, 안 열어도 사건은 풀 수 있다.
const tabs:Page[]=['solve','ask','book'];
export function mountDesk(el:HTMLElement,host:LocalHost) {
  const dialog=document.createElement('dialog');
  dialog.className='case-desk';
  dialog.setAttribute('aria-label','사건 수첩');
  document.body.append(dialog);
  let query='';
  let tab:MissionTab='today', job:RoleId='doctor', group:Category='doctor', won=false;
  let lastDate=localDate(), lastReward='', awaitingEnd=false;
  const sound=(name:FolioSound)=>document.dispatchEvent(new CustomEvent('mafia-folio',{detail:name}));
  // 아침 쪽지가 오면 그것부터 보여 준다. 첫날 사건은 단추 하나로 오간다.
  let guest=-1, oldCase=false;
  let page:Page='solve', selected=-1, feedback='', activeId='';
  let panel:Panel|null=null, focus=-1;
  let atlas:number|null=null, priorTop=0, opener='atlas';
  const name=(s:GameState,i:number)=>esc(s.public.seats[i].name);
  const portrait=(s:GameState,i:number)=>'<img alt="" src="'+seatIcon(s.public.seats[i],i)+'">';
  const close=()=>{
    if(!dialog.open) return;
    dialog.close();
    host.study(false);
  };
  function archive() {
    const a=readArchive();
    if(page==='chapters') return `<p>${host.getState()?.public.config.soloLevel==='humanoid'?'휴머노이드에서는 장부 복원, 반박 한 번 이상 성공, 우리 팀 승리까지 모두 해내야 다음 장이 열려요.':'거짓말을 찾아내고 게임을 끝내면 다음 장이 열려요. 팀이 져도 괜찮아요.'} 같은 장을 다시 하면 내 직업과 마피아가 바뀌어요.</p>
      <div class="case-chapters">${stories.map(([title,story],i)=>{
        const locked=i>0&&!a.chapters.includes(i-1);
        return '<button data-file="chapter-'+i+'" style="--cover:url('+coverArt(i)+') right '+coverY[i]+'" '+(locked?'disabled':'')+'><b>'+(i+1)+'장　'+title+'</b><small>'+(locked?'앞 장을 먼저 해결해요':a.chapters.includes(i)?'✓ 해결 · 직업 바꿔 다시 하기':host.getState()?.public.config.soloLevel==='easy'?juniorStories[i]:story)+'</small></button>';
      }).join('')}</div>`;
    const tier=['첫 방문자','사건 기록원','저택 탐정','명탐정'][a.solved>=20?3:a.solved>=7?2:a.solved>=1?1:0];
    return `<h3>${tier}</h3><p>완주 ${a.games}판　승리 ${a.wins}판　모순 발견 ${a.solved}회　개인 목표 ${a.missions}회</p>
      <p>${ROLES.map(r=>a.roles[r.id]?r.name+' '+a.roles[r.id][1]+'/'+a.roles[r.id][0]+'승':'').filter(Boolean).join('　')}</p>
      <h3>만난 사람　${a.portraits.length} / ${cast.length}</h3>
      <div class="case-collection">${cast.map(c=>a.portraits.includes(c.icon)?
        '<div><img src="'+iconImage(c.icon)+'" alt=""><b>'+c.name+'</b><small>'+traits[c.voice]+'</small></div>':'<div>?</div>').join('')}</div>`;
  }

  /** 사건 표지 그림. 닫는 태그는 부르는 쪽에서 붙인다. */
  const cover=(chapter:number)=>'<div class="case-cover" style="'+caseCover(chapter)+'">';
  /** 직접 묻기: 한 사람을 골라 묻고 답을 듣는다. */
  function ask(s:GameState) {
    const m=s.secret.mystery!, tr=trails[m.trail], i=selected;
    const rows=m.notes.filter(n=>n.seat===i && n.kind!=='pin');
    const live=s.public.seats[i].alive, suspect=m.suspects.includes(i);
    const latest=rows.at(-1);
    const picture=latest?.value!=null && latest.subject!=null?
      act('atlas-'+latest.value,clueArt(m.trail,latest.value)+'<span><small>'+name(s,latest.subject)+'의 '+
        (latest.kind==='record'?'기록':'말')+'</small><b>'+valueOf(m,latest.value)+'</b></span>','clue-peek'):'';
    const asked=rows.filter(r=>r.day===s.public.day);
    const question=(topic:Topic,label:string)=>{
      const count=asked.filter(n=>n.kind===topic).length;
      const full=count>=(topic==='where'||topic==='suspect'?2:1);
      return '<button data-file="q-'+topic+'" '+(full?'disabled':'')+'>'+(full?'✓ ':count?'다시 묻기 · ':'')+label+'</button>';
    };
    const heard=m.notes.some(n=>n.subject===i&&n.kind==='where');
    const castOrder=[...m.suspects,...m.actors.filter(x=>!m.suspects.includes(x))];
    const bond=m.bond[i];
    const links=ties(m,i).map(({edge,peer,event})=>{
      const told=rows.some(r=>r.kind==='link' && r.edge===edge);
      const other=m.notes.some(r=>r.seat===peer && r.kind==='link' && r.edge===edge);
      if(told && !other && s.public.seats[peer].alive) return act('peer-'+edge,name(s,peer)+'에게도 묻기 →','case-gold');
      if(told || !live) return '';
      return act('link-'+edge,other?'「'+event[0]+'」 확인':name(s,peer)+' 님과 무슨 사이?');
    }).join('');
    return `<div class="case-faces">${castOrder.map(j=>act('seat-'+j,portrait(s,j)+'<span>'+name(s,j)+'</span><small>'+
      (!s.public.seats[j].alive?'떠남':cleared(m).includes(j)?'결백':m.suspects.includes(j)?'후보':'참고인')+'</small>',j===i?'chosen':'')).join('')}</div>
      <section class="case-interview">
      <div class="case-person">${portrait(s,i)}<div><b>${name(s,i)}</b>　${live?traits[m.voices[i]]+' 성격':'남겨 둔 기록'}<small>${bond>0?'내게 마음을 여는 중':bond<0?'나를 경계하는 중':live?'무엇을 물어볼까요?':'떠난 사람은 적어 둔 것만 볼 수 있어요'}</small></div></div>
      ${latest?'<p class="case-question">'+esc(latest.question)+'</p><div class="case-answer">'+picture+'<p>'+esc(latest.text)+'</p></div>':''}
      <div class="case-choices">
        ${latest && live && latest.kind!=='why' && !rows.some(r=>r.source===m.notes.indexOf(latest))?act('why-'+m.notes.indexOf(latest),'왜 그렇게 말했어요?','case-gold'):''}
        ${live?question('suspect','누구를 의심해요?')+question('press','숨긴 게 있어요?')+question('support','당신을 믿어요')+(s.public.day>1?question('vote','지난 투표 묻기'):''):''}
        ${suspect||!m.ledger?question('where',!heard?(live?tr[1]:'남긴 진술 읽기'):live?tr[2]+' 확인':'남긴 진술 읽기'):''}
        ${m.ledger?'':question('record',name(s,m.witness.indexOf(i))+'의 '+tr[3]+' 보기')}
      </div>
      ${links?'<small>두 사람의 기억</small><div class="case-choices">'+links+'</div>':''}
      </section>`;
  }

  /** 모은 말: 지금까지 들은 말과 표를 다시 본다. */
  function book(s:GameState) {
    const m=s.secret.mystery!;
    const log=m.notes.map((n,j)=>{
      const follow=n.kind!=='why' && s.public.seats[n.seat].alive && !m.notes.some(r=>r.source===j);
      return '<article><small>'+esc(transcript(s,n))+'　'+esc(n.question)+'</small>'+esc(n.text)+(follow?act('why-'+j,'이 말 다시 묻기','case-revisit'):'')+'</article>';
    });
    const votes=(m.ballots??[]).map(b=>{
      const tally=b.counts.map((v,i)=>v?name(s,i)+' '+v+'표':'').filter(Boolean).join(' · ');
      const said=(m.declarations??[]).filter(r=>r.day===b.day && (r.kind==='intent'?!b.runoff:r.kind==='answer'?b.runoff===m.ballots!.some(c=>c.day===b.day && c.runoff):!!r.runoff===b.runoff));
      return '<article><b>'+b.day+'일차 '+(b.runoff?'결선':'투표')+'</b><p>'+(tally||'득표 없음')+'</p>'+
        said.map(r=>'<small>'+name(s,r.seat)+' → '+name(s,r.target)+'　'+(r.kind==='intent'?'예고':r.kind==='vote'?'투표 중 한 말':'다음 날 답변')+'</small>').join('')+'</article>';
    });
    const letters=(m.alibis??[]).flatMap(a=>a.result==='cleared'?['<article><b>'+name(s,a.clear)+' 님은 결백</b>　'+a.day+'일차 쪽지, '+roomName(a.room)+'</article>']:[]);
    return tools()+clueOpener(m.trail)+(letters.length?'<h3>쪽지로 밝혀진 사람</h3>'+letters.join(''):'')+
      (votes.length?'<h3>공개 득표와 발언</h3><small>누가 실제로 누구에게 표를 줬는지는 비밀이에요.</small>'+votes.reverse().join(''):'')+
      '<h3>들은 말</h3>'+(log.reverse().join('')||'<p>아직 들은 말이 없어요.</p>');
  }

  /** 푸는 곳: 할 일 한 줄과 놀이판 하나만 둔다. */
  function letterBoard(s:GameState) {
    const a=currentAlibi(s)!, m=s.secret.mystery!;
    return note()+alibiView(s,guest)+(a.result?act('close','토론으로 가기','case-gold'):'')+
      act('oldcase',m.solved?'첫날 사건 다시 보기':'첫날 사건 마저 풀기','case-revisit');
  }
  function solve(s:GameState,intro:string) {
    if(currentAlibi(s)&&!oldCase) return letterBoard(s);
    return (currentAlibi(s)?act('letter','← 오늘의 쪽지','case-revisit'):'')+caseBoard(s,intro);
  }
  function caseBoard(s:GameState,intro:string) {
    const m=s.secret.mystery!, tr=trails[m.trail], first=!m.notes.length&&!m.solved;
    const lead=m.solved?'<div class="case-found"><b>'+name(s,m.changed)+' 님의 거짓말을 찾았어요!</b>　직업은 아직 비밀이에요. 토론에서 이유를 따져 봐요.</div>'+
        '<div class="case-choices">'+storyButton(m)+act('close','토론으로 가기','case-gold')+'</div>':
      '<p class="case-lead"><b>'+m.suspects.map(i=>name(s,i)).join(' · ')+'</b> 중 한 명이 '+
        (m.ledger?'거짓말했어요. 이름이 지워진 장부를 되살려 찾아요.':tr[0]+' 남긴 기록과 다르게 말했어요. 기록은 늘 정확해요.')+'</p>';
    const board=m.ledger?ledgerView(s):m.solved?contradiction(s):proofView(s,selected);
    return (first?intro:'')+lead+note()+board+(first?'':'<details class="case-summary"><summary>사건 소개와 내 목표</summary>'+intro+'</details>');
  }
  const note=()=>feedback?'<p role="status" class="case-feedback">'+esc(feedback)+'</p>':'';

  function report(s:GameState) {
    const m=s.secret.mystery!;
    if(page==='ghost') return `<p>다른 사람의 직업은 결말까지 비밀이에요. 지켜보거나 바로 결말을 확인해요.</p>
      ${s.secret.roles[0]==='mafia'?'':m.final!=null?'<h3>마지막 추리 · '+name(s,m.final)+'</h3>':'<h3>마피아 한 명을 맞혀 보세요</h3><div class="case-faces">'+m.actors.filter(i=>!s.public.seats[i].deadRole).map(i=>act('guess-'+i,portrait(s,i)+'<span>'+name(s,i)+'</span>')).join('')+'</div>'}
      ${act('finish','결말 바로 보기','case-gold')}${act('close','계속 지켜보기')}`;
    const i=m.changed;
    const win=(s.secret.roles[0]==='mafia'?'mafia':'town')===s.public.winner;
    const review=soloReview(s);
    const last=m.plan.chapter===stories.length-1, cleared=m.plan.mode==='story' && clearedStory(s);
    return `<section class="review ${win?'is-win':'is-lose'}"><h3>${win?'우리 팀이 이겼어요!':'아쉬워요, 상대 팀이 이겼어요'}</h3>
      <ul>${review?.rows.map(r=>'<li class="'+(r.ok?'is-ok':'')+'"><b><i aria-hidden="true">'+(r.ok?'✓':'✕')+'</i> '+r.title+'</b><span>'+esc(r.text)+'</span></li>').join('')??''}</ul>
      ${review?'<p class="review-tip"><b>다음 판에는</b>　'+esc(review.tip)+'</p>':''}
      ${act('next',cleared&&!last?'다음 이야기 시작':m.plan.mode==='story'&&!cleared?'이 이야기 다시 도전':'새 사건 시작','case-gold')}
      <div class="case-choices">${m.plan.mode==='story'&&!cleared?'':act('retry',m.plan.mode==='story'?'직업 바꿔 다시 하기':'같은 사건 다시 풀기')}${act('again','혼자 하기 메뉴로')}</div></section>
      ${m.hearings&&m.plan.mode==='story'?'<p>다음 장 조건　'+(m.solved?'✓':'✕')+' 장부 복원　'+(m.hearings.some(proven)?'✓':'✕')+' 반박 성공　'+(win?'✓':'✕')+' 팀 승리</p>':''}
      ${missionReceipt(s)}
      ${hearingReport(s)}
      <section class="confess">${cover(m.plan.chapter)}${portrait(s,i)}<div><b>${name(s,i)}</b><small>${roleName(s.secret.roles[i]!)}</small></div></div>
        <p>“${stories[m.plan.chapter][4]}”</p></section>
      <div class="clue-reveal">
        <div>${clueArt(m.trail,m.claims[i])}<span>한 말<b>${valueOf(m,m.claims[i])}</b></span></div>
        <div>${clueArt(m.trail,m.truth[i])}<span>실제 기록<b>${valueOf(m,m.truth[i])}</b></span></div>
      </div>
      ${m.ledger?ledgerView(s,true):''}
      <p>${epilogue(s)}</p>
      ${denouement(s)}
      <p>${missionDone(s)?'✓ 개인 목표 달성':'개인 목표 미완료'}　·　잘못 지적한 횟수 ${m.mistakes}</p>
      ${m.final!=null?'<p>마지막 추리　'+name(s,m.final)+' · '+(s.secret.roles[m.final]==='mafia'?'정답!':'아쉬워요')+'</p>':''}
      ${cleared?'<p>'+ (last?'저택의 비밀을 모두 풀었어요.':'다음 이야기가 열렸어요.')+'</p>':''}
      ${m.notes.length?'<h3>내가 남긴 말과 단서</h3>'+m.notes.map(n=>'<article><small>'+esc(transcript(s,n))+'　'+esc(n.question)+'</small>'+esc(n.text)+'</article>').join(''):''}`;
  }

  function paint() {
    const s=host.getState();
    if(!s) return;
    const m=s.secret.mystery;
    let title='',body='';
    if(page==='profile') {
      title='내 이름 바꾸기';
      body=`<form class="solo-name" autocomplete="off">
        ${portrait(s,0)}
        <label for="solo-name">게임에서 나를 부를 이름 · 최대 ${NAME_MAX}글자</label>
        <input id="solo-name" name="player" maxlength="${NAME_MAX}" value="${name(s,0)}" enterkeyhint="done" />
        <p role="alert"></p>
        <button type="submit" class="case-gold">이 이름으로 저장</button>
        <small>토론과 수첩, 투표에 사용하고 다음 판에도 기억해요.</small>
      </form>`;
    } else if(page==='guide') {
      title='혼자 하는 법';
      body=soloGuide();
    } else if(page==='missions') {
      title='미션과 업적';
      body=missionBoard(tab,job,group,won,s.public.config.soloLevel??'normal',query);
    } else if(page==='album'||page==='chapters') {
      title=page==='album'?'내 기록 보기':'이야기 고르기';
      body=archive();
    } else if(m && page==='hearing') {
      title='내 반박 · '+s.public.day+'일차';
      body=hearingView(s);
    } else if(m && panel && tabs.includes(page)) {
      title=panel==='inspect'?'인물별 발언':panel==='reveal'?'결정적 단서':panel==='witness'?'익명의 목격자':'사건 풀기';
      body=panel==='inspect'?inspector(s,focus):reveal(s,panel);
    } else if(m && atlas!=null) {
      title=clueTitle(m.trail);
      body=clueBoard(m,s.public.seats,atlas);
    } else if(m) {
      const story=stories[m.plan.chapter];
      title=page==='end'?'사건의 결말':page==='ghost'?'마지막 추리':page==='solve'&&currentAlibi(s)&&!oldCase?s.public.day+'일차 아침 쪽지':page==='solve'&&!m.notes.length&&!m.solved?'사건 수첩':story[0];
      const easy=m.plan.level==='easy';
      const intro='<div class="case-intro has-cover">'+cover(m.plan.chapter)+'<b>'+ (m.plan.mode==='story'?'<small>'+(m.plan.chapter+1)+'장</small>':m.plan.mode==='daily'?'<small>오늘의 사건</small>':'')+story[0]+'</b></div><p>'+(easy?juniorStories[m.plan.chapter]:story[1])+'</p>'+firstLook(m)+
        '<small>내 목표　·　'+mission[s.secret.roles[0]!]+'</small></div>'+goalHint(s);
      if(!tabs.includes(page)) body=report(s)+(page==='end'?'':intro);
      else if(easy && currentAlibi(s) && !oldCase) body=letterBoard(s);
      else if(easy) {
        const log=m.notes.map(n=>'<article><b>'+name(s,n.seat)+'</b>　'+esc(n.text)+'</article>').join('');
        body=(currentAlibi(s)?act('letter','← 오늘의 쪽지','case-revisit'):'')+(!m.notes.length&&!m.solved?'<div class="case-intro has-cover">'+cover(m.plan.chapter)+'<b>'+story[0]+'</b></div>'+firstLook(m)+'</div>':'')+'<p>두 친구 중 한 명이 기록과 다르게 말했어요.</p>'+note()+juniorView(s,selected)+
          (m.solved?'<div class="case-choices">'+storyButton(m)+'</div>':'')+
          '<details class="case-summary"><summary>이야기와 내 목표</summary>'+intro+'</details>'+
          (log?'<details class="case-summary"><summary>모아 둔 말</summary>'+log+'</details>':'')+tools()+clueOpener(m.trail);
      } else {
        const label:Partial<Record<Page,string>>={solve:currentAlibi(s)&&!oldCase?'오늘의 쪽지':m.ledger?'장부 맞추기':'두 장 비교',ask:'직접 묻기',book:'모은 말 '+m.notes.filter(n=>n.kind!=='compare').length};
        body=hearingButton(s)+'<div class="case-tabs">'+tabs.map(t=>act(t,label[t]!,page===t?'chosen':'')).join('')+'</div>'+
          (page==='solve'?solve(s,intro):page==='ask'?note()+ask(s):book(s));
      }
    } else return;
    dialog.dataset.page=atlas!=null?'atlas':page;
    const back=page==='hearing'?act('solve','수첩으로'):atlas!=null||panel?act('back','수첩으로'):act('close',tabs.includes(page)?m?.plan.level==='easy'?'돌아가기':'토론으로':'닫기');
    dialog.setAttribute('aria-label',title);
    dialog.innerHTML='<header><div><small>'+(tabs.includes(page)||page==='hearing'?levels[m?.plan.level??'normal'].name+' · 시간 멈춤':'마피아 하우스')+'</small><h2>'+esc(title)+'</h2></div>'+back+'</header><div class="case-content">'+body+'</div>';
    // 첫 화면(표지)일 때는 키 작은 폰에서 누를 카드가 밀려나지 않게 순서를 바꾼다.
    dialog.toggleAttribute('data-first',!!m&&page==='solve'&&!panel&&atlas==null&&!m.notes.length&&!m.solved&&!(currentAlibi(s)&&!oldCase));
    if(m&&page==='solve'&&!panel&&atlas==null) guideBook(dialog);
    if(!dialog.open) dialog.showModal();
  }
  function open(dest:Page) {
    const s=host.getState();
    if (!s) return;
    if(tabs.includes(dest)||dest==='hearing') {
      if(!canStudy(s) || !s.public.seats[0].alive) return;
      if (!dialog.open) host.study(true);
    }
    const m=s.secret.mystery;
    if(m && activeId!==m.id) {
      activeId=m.id;
      selected=m.suspects[0];
    }
    if(dest==='end'&&m?.rewards&&(m.rewards.earned.length||m.rewards.daily.length)&&lastReward!==m.id) {
      lastReward=m.id;
      sound(m.rewards.complete?'festival':'award');
    }
    if(!dialog.open) {oldCase=false; guest=-1;}
    atlas=null;
    panel=null; page=dest; feedback='';
    paint();
    dialog.scrollTop=0;
  }
  function returnToNotes() {
    atlas=null; panel=null;
    sound('folio');
    paint();
    dialog.scrollTop=priorTop;
    dialog.querySelector<HTMLElement>('[data-file="'+opener+'"]')?.focus({preventScroll:true});
  }
  function click(e:Event) {
    const button=(e.target as HTMLElement).closest<HTMLElement>('[data-file]');
    if(!button) return;
    const [key,n,slot]=button.dataset.file!.split('-');
    const i=Number(n);
    const s=host.getState();
    if(!s) return;
    if(key==='same'||key==='different'||key==='restore') guideDone('book');
    if(key==='close') return close();
    if(key==='wear' && page==='end' && s.secret.mystery?.rewards?.earned.includes(n)) {
      if(collection(readArchive()).title===n||wearTitle(n)) {
        sound('title'); button.textContent='✓ 사용 중';button.setAttribute('disabled','');
      }
      return;
    }
    if(key==='board' && (n==='today'||n==='jobs'||n==='awards')) {
      query=''; tab=n; sound('folio'); return open('missions');
    }
    if(s.public.phase==='lobby') {
      if(key==='job' && occupations.includes(n as RoleId)) {job=n as RoleId; sound('piece'); return open('missions');}
      if(key==='shelf' && (n==='won'||categories.includes(n as Category))) {
        won=n==='won';
        if(!won) group=n as Category;
        sound('piece'); return open('missions');
      }
      if(key==='title') {
        const top=dialog.scrollTop;
        if(wearTitle(n)) {
          sound('title');
          const label=el.querySelector('.job-title');
          if(label) label.textContent=(equippedName(collection(readArchive()))??'마피아 하우스')+'　·　혼자 하기';
          paint(); dialog.scrollTop=top;
        } else button.textContent='저장 공간 확인';
        return;
      }
      if(key==='playgoal') {
        const g=goalById(n);
        if(!g?.score) return;
        const a=readArchive();
        const next=Math.max(0,stories.findIndex((_,i)=>!a.chapters.includes(i)));
        const mode=n==='story'?'story':n==='daily'?'daily':'quick';
        sound('start'); close(); host.startMystery({...makePlan(mode,next),goal:n});return;
      }
      if((key==='level'||key==='setting')&&isLevel(n)) return host.setSoloLevel(n);
      if(key==='profile') {
        open('profile');
        const input=dialog.querySelector<HTMLInputElement>('#solo-name')!;
        input.focus();input.select();return;
      }
      if(key==='guide'||key==='album'||key==='chapters') return open(key);
      if(key==='learn') {
        sound('start'); close();
        return host.startMystery({...makePlan('quick'),level:'easy'});
      }
      if(key==='custom') return el.querySelector<HTMLButtonElement>('.host-fab')?.click();
      if(key==='daily'||key==='chapter') {
        close();
        host.startMystery(key==='daily'?makePlan('daily'):makePlan('story',i));
      }
      return;
    }
    const m=s.secret.mystery;
    if(!m) return;
    const hearing=currentHearing(s);
    if(key==='hearing'&&hearing) return open('hearing');
    if(page==='hearing'&&dialog.open&&hearing) {
      const action:Choice|undefined=key==='recover'?{kind:'where',seat:i}:key==='exhibit'?{kind:'exhibit',index:i}:
        key==='identify'||key==='challenge'?{kind:key,seat:i}:key==='defend'?{kind:'defend'}:undefined;
      if(action) {
        const top=dialog.scrollTop;
        if(!host.investigate(action)) return;
        const next=host.getState()!,updated=currentHearing(next)!;
        const submitted=key==='defend',complete=key==='recover'&&canRead(next.secret.mystery!,updated);
        sound(submitted?(updated.result==='proved'?'solved':'retry'):key==='challenge'?'link':'piece');
        paint();dialog.scrollTop=submitted||complete?0:top;
        if(key==='challenge') dialog.querySelector('.trial-answer')?.scrollIntoView({block:'nearest'});
        return;
      }
    }
    if(key==='desk') return open(s.public.phase==='ended'?'end':s.public.seats[0].alive?'solve':'ghost');
    if(key==='again'||key==='retry'||key==='next') {
      close();
      if(key==='next') {sound('start'); void host.nextMystery();}
      else if(key==='retry') void host.retryMystery();
      else host.rematch(s.seatTokens[0]!);
      return;
    }
    if(key==='finish') {
      close();
      host.finishMystery();
      awaitingEnd=host.getState()?.public.phase==='ended';
      return;
    }
    if(key==='back') return returnToNotes();
    if(tabs.includes(page)) {
      if(key==='inspect'||(key==='reveal'&&m.solved&&m.trail===m.plan.chapter)) {
        priorTop=dialog.scrollTop; opener=key;
        panel=key; focus=selected;
        sound('folio'); paint(); dialog.scrollTop=0;
        return;
      }
      if(panel==='inspect') {
        const top=dialog.scrollTop;
        if(key==='focus') focus=i;
        else if(key==='mark'&&(slot==='suspect'||slot==='trust'||slot==='later')) {
          if(!host.investigate({kind:'mark',seat:i,mark:slot})) return;
        } else if(key==='cross'||key==='meet') {
          selected=i;
          if(key==='cross') {
            if(!host.investigate({kind:'link',seat:i,source:Number(slot)})) return;
            sound('link');
          } else sound('folio');
          open('ask');
          dialog.querySelector(key==='cross'?'.case-answer':'.case-interview')?.scrollIntoView({block:'nearest'});
          return;
        } else return;
        sound(key==='mark'?'pin':'piece');
        paint(); dialog.scrollTop=top;
        dialog.querySelector<HTMLElement>('[data-file="'+button.dataset.file+'"]')?.focus({preventScroll:true});
        return;
      }
      if(key==='reason'&&panel==='reveal') {
        panel='reason'; sound('flip'); paint(); dialog.scrollTop=0;
        return;
      }
      if(key==='witness'&&panel==='reason'&&m.reconstruction?.complete) {
        panel='witness'; sound('folio'); paint(); dialog.scrollTop=0;
        return;
      }
      if(key==='writer'&&panel==='witness') {
        if(!host.investigate({kind:'writer',seat:i})) return;
        const done=host.getState()?.secret.mystery?.signature?.identified;
        sound(done?'solved':'retry'); paint();
        dialog.querySelector(done?'.deduction-finish':'.riddle')?.scrollIntoView({block:'nearest'});
        return;
      }
      if(key==='deduce'&&panel==='reason') {
        if(!host.investigate({kind:'deduce',choice:i})) return;
        const solved=host.getState()?.secret.mystery?.reconstruction?.complete;
        sound(solved?'award':'retry');
        paint();
        if(solved) dialog.scrollTop=0;
        else dialog.querySelector('.riddle')?.scrollIntoView({block:'nearest'});
        return;
      }
    }
    if(key==='atlas' && tabs.includes(page)) {
      priorTop=dialog.scrollTop;
      opener=button.dataset.file!;
      const latest=[...m.notes].reverse().find(note=>note.value!=null);
      atlas=n==null?(latest?.value??m.ledger?.rows[0]??0):i;
      sound('folio');
      paint();
      dialog.scrollTop=0;
      dialog.querySelector<HTMLElement>('[data-file="spot-'+atlas+'"]')?.focus({preventScroll:true});
      return;
    }
    if(key==='spot' && atlas!=null) {
      if(atlas===i) return;
      dialog.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
      button.setAttribute('aria-pressed','true');
      atlas=i;
      sound('piece');
      dialog.querySelector('#clue-detail')!.innerHTML=clueDetail(m,s.public.seats,i);
      return;
    }
    if(key==='oldcase'||key==='letter') {oldCase=key==='oldcase'; sound('folio'); return open('solve');}
    if(key==='guest') {guest=i; feedback=''; sound('piece'); return paint();}
    if(key==='room') {
      const before=s.public.trust?.[0]??50;
      if(!host.investigate({kind:'alibi',seat:i,same:slot==='yes'})) return;
      const now=host.getState()!, letter=currentAlibi(now)!;
      const wrong=!letter.result&&!letter.checked.includes(i);
      feedback=!wrong?'':(m.plan.level==='easy'?'':'신뢰도 '+((now.public.trust?.[0]??50)-before)+'　').replace('-','−')+'다시 볼까요? 쪽지를 한 번 더 읽어 봐요.';
      guest=wrong?i:letter.result?letter.clear:nextWitness(letter);
      sound(letter.result?'solved':wrong?'retry':'piece');
      paint(); dialog.scrollTop=0; return;
    }
    if(key==='solve'||key==='ask'||key==='book') {sound('folio');return open(key);}
    let move:Choice|undefined;
    feedback='';
    if(key==='seat') {selected=i;sound('piece');}
    if(key==='collect'||key==='junior') {selected=i;move={kind:'where',seat:i};}
    if(key==='hearall') {
      for(const seat of m.suspects) if(!m.notes.some(r=>r.kind==='where'&&r.seat===seat)) host.investigate({kind:'where',seat});
      sound('write');paint();return;
    }
    if(key==='paper') move={kind:'record',seat:i};
    if(key==='same'||key==='different') {
      const left=m.notes.findIndex(e=>e.kind==='where'&&e.subject===i);
      const right=m.notes.findIndex(e=>e.kind==='record'&&e.subject===i);
      if(left<0||right<0) return;
      const equal=m.notes[left].value===m.notes[right].value;
      if(m.plan.level==='easy' && (key==='same')!==equal) feedback='괜찮아요! 두 그림을 다시 볼까요?';
      else move={kind:'compare',left,right,same:key==='same'};
    }
    if(key==='slot'||key==='liar') move={kind:'draft',seat:i,slot:key==='liar'?0:Number(slot)};
    if(key==='restore' && m.ledger?.draft && m.ledger.accused!=null)
      move={kind:'restore',order:m.ledger.draft,liar:m.ledger.accused};
    if(key==='link'||key==='peer') {
      if(key==='peer') selected=ties(m,selected).find(t=>t.edge===i)!.peer;
      move={kind:'link',seat:selected,source:i};
    }
    if(key==='why') {selected=m.notes[i].seat;page='ask';move={kind:'why',seat:selected,source:i};}
    if(key==='q') move={kind:n as Topic,seat:selected};
    if(key==='guess') move={kind:'guess',seat:i};
    if(key==='pin') {
      const line=s.public.botTalk.find(l=>l.seat===i && l.at===Number(button.dataset.at));
      if(line && host.investigate({kind:'pin',seat:i,text:line.text})) {
        sound('pin');
        button.dataset.saved='true';
        button.textContent='✓';
      }
      return;
    }
    if(move) {
      const ok=host.investigate(move);
      if(!ok) feedback='지금은 할 수 없어요.';
      else if(key==='restore') {
        const state=host.getState()!;
        const current=state.secret.mystery!;
        feedback=current.solved?'장부 복원 성공　'+current.notes.at(-1)!.text:reviewDraft(state);
      }
      else if(key==='same'||key==='different') {
        const current=host.getState()!.secret.mystery!;
        if(!current.solved && current.mistakes>m.mistakes) feedback=key==='same'?
          '신뢰도 −3　두 장의 그림과 글자를 하나씩 다시 봐요.':'신뢰도 −3　두 장은 같았어요. 괜히 의심해서 '+s.public.seats[i].name+' 님이 서운해해요.';
      }
    }
    if(feedback && !host.getState()?.secret.mystery?.solved) sound('retry');
    else if(move && !m.solved && host.getState()?.secret.mystery?.solved) {
      sound('solved');
      if(m.trail===m.plan.chapter) {
        panel='reveal'; opener='reveal'; priorTop=0;
        paint(); dialog.scrollTop=0;
        return;
      }
    }
    else if(key==='slot'||key==='liar') sound('piece');
    else if(key==='link'||key==='peer') sound('link');
    else if(move) sound('write');
    const top=dialog.scrollTop;
    paint();
    dialog.scrollTop=top;
    if(key==='restore'||key==='same'||key==='different') {
      dialog.scrollTop=0;
      dialog.querySelector('.case-feedback')?.scrollIntoView({block:'nearest'});
    }
    if(['q','why','link','peer'].includes(key)) dialog.querySelector('.case-answer')?.scrollIntoView({block:'nearest'});
  }
  const cancel=(e:Event)=>{ e.preventDefault(); if(atlas!=null||panel) returnToNotes(); else close(); };
  // Keep the search control mounted while the Korean IME is composing.
  dialog.addEventListener('input',e=>{
    if(!(e.target instanceof HTMLInputElement) || !e.target.matches('.award-search')) return;
    query=e.target.value;
    const results=dialog.querySelector('.award-results');
    if(results) results.innerHTML=awardResults(collection(readArchive()),group,won,query);
  });
  dialog.addEventListener('submit',event=>{
    if(page!=='profile') return;
    event.preventDefault();
    const message=host.saveSoloName(dialog.querySelector<HTMLInputElement>('#solo-name')!.value);
    if(message) {dialog.querySelector('[role=alert]')!.textContent=message;return;}
    sound('piece'); close();
  });
  dialog.addEventListener('cancel',cancel);
  dialog.addEventListener('click',click);
  el.addEventListener('click',click);
  const off=host.onState(s=>{
    if(!s) {dialog.close();return;}
    if((awaitingEnd || (dialog.open && page==='ghost')) && s.public.phase==='ended') {
      awaitingEnd=false; open('end');
    }
    if(dialog.open && page==='end' && s.public.phase==='lobby') close();
  });
  const refreshDay=()=>{
    if(lastDate===localDate()) return;
    lastDate=localDate();
    if(host.getState()?.public.phase!=='lobby') return;
    host.study(false);
    if(dialog.open&&page==='missions'&&tab==='today') paint();
  };
  const dateTimer=window.setInterval(refreshDay,15000);
  document.addEventListener('visibilitychange',refreshDay);
  return ()=>{
    window.clearInterval(dateTimer);
    document.removeEventListener('visibilitychange',refreshDay);
    off();
    el.removeEventListener('click',click);
    dialog.remove();
  };
}
