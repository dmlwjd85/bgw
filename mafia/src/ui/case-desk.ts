import { canRead,clearedStory,currentHearing,proven } from '../game/hearing';
import { hearingButton,hearingReport,hearingView } from './hearing-view';
import { ruleText } from '../game/case-ledger';
import { NAME_MAX } from '../game/engine';
import type { FolioSound } from '../audio/mansion';
import { cast, localDate, makePlan, mission, missionDone, stories, trails, traits, type Choice, type Entry, type Topic } from '../game/casebook';
import { levelPicker } from './level-picker';
import { juniorStories } from '../game/case-language';
import { juniorView } from './junior-view';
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
import { inspector, reveal, denouement, tools, firstLook, type Panel } from './inspector';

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
      <h1>사라진 다이아</h1>
    </header>
    <section class="case-start" aria-label="한 판 시작">
      <div class="case-setup"><h2 class="choose-level">난이도 선택</h2>
        ${act('profile','<b>'+esc(playerName)+'</b> · 이름 변경')}</div>
      ${levelPicker(level, false, level === 'easy' ? '시간을 두 배로 드려요. 천천히 조사해 보세요.' : '물건과 증언을 대조해 4턴 안에 대도와 공범을 찾아요.')}
      <button class="case-go" data-act="df-start">
        <i aria-hidden="true" class="diamond-cover"></i>
        <span><b>사건 시작</b><small>AI ${levels[level].bots}명 · 4턴</small></span>
        <span class="arrow" aria-hidden="true">›</span>
      </button>
    </section>
    <section class="case-paths" aria-label="다른 사건과 도전">
      <button class="df-solo" data-act="solo-start"><span>저택의 비밀<small>AI ${levels[level].bots}명과 새 사건 · 직업 뽑기</small></span></button>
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

// Only already discovered information belongs in the sidebar. Never render the
// hidden culprit, the ledger solution, or the outcome of an unannounced action.
export function caseStatus(s:GameState|null) {
  const m=s?.secret.mystery;
  if(!s || !m || s.public.phase!=='day') return '';
  const heard=new Set(m.notes.filter(n=>n.kind==='where').map(n=>n.seat));
  const found=m.suspects.filter(i=>heard.has(i)).length;
  const title=m.signature?.identified?'✓ 목격자 발견':m.reconstruction?.complete?'✓ 사건 해결':m.solved?'✓ 거짓말 발견':'들은 말 '+found+' / '+m.suspects.length;
  const goal=goalById(m.plan.goal);
  return `<aside class="case-status">
    <div><small>${levels[m.plan.level??'normal'].name} · ${title}</small><b>${stories[m.plan.chapter][0]}</b></div>
    <p><b>${goal?.name??'내 목표'}</b>${goal?.text??mission[s.secret.roles[0]!]}</p>
  </aside>`;
}

function soloGuide() {
  return `<section class="case-intro">
    <h3>사라진 다이아 · 혼자 하기</h3>
    <ol>
      <li><b>내 카드</b>　연회장에서 내가 한 일과 목격한 장면을 읽어요.</li>
      <li><b>조사와 증언</b>　물건을 조사하고 사람들의 말과 맞춰 봐요.</li>
      <li><b>지목과 투표</b>　의심되는 사람에게 묻고 변론을 들은 뒤 체포할지 정해요.</li>
    </ol>
    <p>시민은 4턴 안에 도둑을 모두 잡아요. 대도 팀은 한 명만 빠져나가도 이겨요.</p>
    ${act('learn','쉬움으로 사건 시작','case-gold')}
  </section>
  <section class="case-intro">
    <h3>다른 이야기 · 저택의 비밀</h3>
    <ol>
      <li><b>직업 확인</b>　카드를 눌러 내가 어느 편인지 봐요.</li>
      <li><b>사건 수첩</b>　사람들의 말과 기록을 비교해요. 수첩을 열면 시간이 멈춰요.</li>
      <li><b>토론과 투표</b>　거짓말한 사람도 시민일 수 있어요. 다른 말도 듣고 한 명을 골라요.</li>
      <li><b>밤</b>　의사는 한 명을 지키고 경찰은 한 명을 조사해요. 아침에는 밤에 일어난 일을 확인해요.</li>
    </ol>
    <p>시민 팀은 마피아를 모두 찾아 추방하면 이겨요. 마피아 팀은 정체를 숨기고 시민 팀과 수가 같아지도록 해요. 지령이 있으면 꼭 지켜요.</p>
  </section>
  <h3>어떤 걸 누를까요?</h3>
  <dl class="mode-guide">
    <dt>저택의 비밀</dt><dd>새 사건과 내 직업을 뽑아요.</dd>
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

type Page='hearing'|'profile'|'guide'|'missions'|'chapters'|'album'|'ask'|'book'|'end'|'ghost';
const tabs:Page[]=['ask','book'];
export function mountDesk(el:HTMLElement,host:LocalHost) {
  const dialog=document.createElement('dialog');
  dialog.className='case-desk';
  dialog.setAttribute('aria-label','사건 수첩');
  document.body.append(dialog);
  let query='';
  let tab:MissionTab='today', job:RoleId='doctor', group:Category='doctor', won=false;
  let lastDate=localDate(), lastReward='', awaitingEnd=false;
  const sound=(name:FolioSound)=>document.dispatchEvent(new CustomEvent('mafia-folio',{detail:name}));
  let page:Page='ask', selected=-1, pair:number[]=[], feedback='', activeId='';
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
        return '<button data-file="chapter-'+i+'" '+(locked?'disabled':'')+'><b>'+(i+1)+'장　'+title+'</b><small>'+(locked?'앞 장을 먼저 해결해요':a.chapters.includes(i)?'✓ 해결 · 직업 바꿔 다시 하기':host.getState()?.public.config.soloLevel==='easy'?juniorStories[i]:story)+'</small></button>';
      }).join('')}</div>`;
    const tier=['첫 방문자','사건 기록원','저택 탐정','명탐정'][a.solved>=20?3:a.solved>=7?2:a.solved>=1?1:0];
    return `<h3>${tier}</h3><p>완주 ${a.games}판　승리 ${a.wins}판　모순 발견 ${a.solved}회　개인 목표 ${a.missions}회</p>
      <p>${ROLES.map(r=>a.roles[r.id]?r.name+' '+a.roles[r.id][1]+'/'+a.roles[r.id][0]+'승':'').filter(Boolean).join('　')}</p>
      <h3>만난 사람　${a.portraits.length} / ${cast.length}</h3>
      <div class="case-collection">${cast.map(c=>a.portraits.includes(c.icon)?
        '<div><img src="'+iconImage(c.icon)+'" alt=""><b>'+c.name+'</b><small>'+traits[c.voice]+'</small></div>':'<div>?</div>').join('')}</div>`;
  }

  function ask(s:GameState) {
    const m=s.secret.mystery!, tr=trails[m.trail], i=selected;
    const rows=m.notes.filter(n=>n.seat===i && n.kind!=='pin');
    const record=m.witness.indexOf(i), keeper=m.witness[i];
    const live=s.public.seats[i].alive;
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
    const has=(kind:string)=>m.notes.some(n=>n.subject===i&&n.kind===kind);
    const pending=m.suspects.find(j=>!m.compared.includes(j));
    const next=m.suspects.find(k=>!m.notes.some(n=>n.kind==='where'&&n.subject===k));
    const guide=m.ledger?(m.solved?'':next===i?question('where',live?tr[1]:'남긴 진술 읽기'):
      m.suspects.includes(i)&&!has('where')?question('where',live?tr[1]:'남긴 진술 읽기'):
      next!=null?act('seat-'+next,name(s,next)+'에게 묻기 →','case-gold'):act('book','장부 맞추기 →','case-gold')):
      !has('where')?question('where',live?tr[1]:'남긴 진술 읽기'):
      m.solved?'':m.compared.includes(i)?(pending!=null?act('seat-'+pending,name(s,pending)+'에게 묻기 →','case-gold'):''):
      !has('record')?act('fetch-'+keeper,name(s,keeper)+'에게 사본 요청 →','case-gold'):act('book','두 장 대조하기 →','case-gold');
    const ready=!m.ledger&&latest?.kind==='record' && m.notes.some(r=>r.kind==='where'&&r.subject===record) && !m.compared.includes(record) && !m.solved;
    const castOrder=[...m.suspects,...m.actors.filter(x=>!m.suspects.includes(x))];
    const bond=m.bond[i];
    const links=ties(m,i).map(({edge,peer,event})=>{
      const told=rows.some(r=>r.kind==='link' && r.edge===edge);
      const heard=m.notes.some(r=>r.seat===peer && r.kind==='link' && r.edge===edge);
      if(told && !heard && s.public.seats[peer].alive) return act('peer-'+edge,name(s,peer)+'에게도 묻기 →','case-gold');
      if(told || !live) return '';
      return act('link-'+edge,heard?'「'+event[0]+'」 확인':name(s,peer)+' 님과 무슨 사이?');
    }).join('');
    return `<div class="case-faces">${castOrder.map(j=>act('seat-'+j,portrait(s,j)+'<span>'+name(s,j)+'</span><small>'+
      (m.suspects.includes(j)?m.compared.includes(j)?'확인함':m.ledger&&m.notes.some(n=>n.kind==='where'&&n.seat===j)?'들었음':'후보':'참고인')+'</small>',j===i?'chosen':'')).join('')}</div>
      <section class="case-interview">
      <div class="case-person">${portrait(s,i)}<div><b>${name(s,i)}</b>　${live?traits[m.voices[i]]+' 성격':'남겨 둔 기록'}<small>${bond>0?'내게 마음을 여는 중':bond<0?'나를 경계하는 중':m.ledger?'기록 순서와 내용을 확인하세요':'사본 보관자 · '+name(s,keeper)}</small></div></div>
      ${latest?'<p class="case-question">'+esc(latest.question)+'</p><div class="case-answer">'+picture+'<p>'+esc(latest.text)+'</p></div>':m.ledger?'<p>후보마다 어떤 내용을 몇 번째로 적었는지 물어보세요.</p>':'<p>먼저 본인의 말을 듣고, 다른 사람이 맡은 사본과 비교해요.</p>'}
      <div class="case-choices">
        ${ready?act('book',name(s,record)+'의 두 장 대조 →','case-gold'):guide}
        ${latest && live && latest.kind!=='why' && !rows.some(r=>r.source===m.notes.indexOf(latest))?act('why-'+m.notes.indexOf(latest),'왜 그렇게 말했어요?'):''}
        ${ready&&!has('where')?question('where',live?tr[1]:'남긴 진술 읽기'):''}
        ${m.ledger?'':question('record',name(s,record)+'의 사본 읽기')}
        ${has('where')&&live?question('where',tr[2]+' 확인'):''}
        ${live?question('suspect','누구를 의심해요?')+question('press','숨긴 게 있어요?')+question('support','당신을 믿어요')+(s.public.day>1?question('vote','지난 투표 묻기'):''):''}
      </div>
      ${links?'<small>두 사람의 기억</small><div class="case-choices">'+links+'</div>':''}
      </section>`;
  }

  function book(s:GameState) {
    const m=s.secret.mystery!;
    const item=(n:Entry,j:number)=>{
      if(n.subject==null || n.value==null) return '';
      const active=pair.includes(j);
      const desc=n.kind==='where'?'본인 진술':trails[m.trail][3]+' · '+name(s,n.seat)+' 보관';
      const label=clueArt(m.trail,n.value)+'<span><small>'+desc+'</small><b>'+name(s,n.subject)+' · '+valueOf(m,n.value)+'</b></span>';
      return m.solved?'<div>'+label+'</div>':act('pick-'+j,label,active?'chosen':'');
    };
    const evidence=m.notes.map((row,j)=>m.notes.some((n,k)=>k<j && n.kind===row.kind && n.subject===row.subject && n.value===row.value)?'':item(row,j)).join('');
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
    if(m.ledger) return ledgerView(s)+(votes.length?'<h3>공개 득표와 발언</h3><small>누가 실제로 누구에게 표를 줬는지는 비밀이에요.</small>'+votes.reverse().join(''):'')+'<h3>대화 기록</h3>'+log.reverse().join('');
    return `${m.solved?'<h3>확인한 증거</h3>':'<p>같은 사람에 대해 서로 다른 내용을 담은 <b>본인 진술</b>과 <b>사본</b>을 골라요.</p>'+
      '<div class="case-check">'+act('compare','모순 지적　'+pair.length+' / 2','case-gold')+act('clear','선택 풀기')+'</div>'}
      <div class="case-evidence">${evidence||'<p>아직 증거가 없어요. 먼저 후보에게 물어보세요.</p>'}</div>
      <h3>대화 기록</h3>${log.reverse().join('')}`;
  }

  function report(s:GameState) {
    const m=s.secret.mystery!;
    if(page==='ghost') return `<p>다른 사람의 직업은 결말까지 비밀이에요. 지켜보거나 바로 결말을 확인해요.</p>
      ${s.secret.roles[0]==='mafia'?'':m.final!=null?'<h3>마지막 추리 · '+name(s,m.final)+'</h3>':'<h3>마피아 한 명을 맞혀 보세요</h3><div class="case-choices">'+m.actors.map(i=>act('guess-'+i,name(s,i))).join('')+'</div>'}
      ${act('finish','결말 바로 보기','case-gold')}${act('close','계속 지켜보기')}`;
    const i=m.changed;
    const win=(s.secret.roles[0]==='mafia'?'mafia':'town')===s.public.winner;
    return `<h3>${win?'우리 팀 승리':'이번 판은 상대 팀 승리'} · ${m.solved?'모순 발견 성공':'놓친 단서'}</h3>
      ${m.hearings&&m.plan.mode==='story'?'<p>다음 장 조건　'+(m.solved?'✓':'✕')+' 장부 복원　'+(m.hearings.some(proven)?'✓':'✕')+' 반박 성공　'+(win?'✓':'✕')+' 팀 승리</p>':''}
      ${missionReceipt(s)}
      ${hearingReport(s)}
      <div class="case-person">${portrait(s,i)}<div><b>${name(s,i)} · ${roleName(s.secret.roles[i]!)}</b></div></div>
      <div class="clue-reveal">
        <div>${clueArt(m.trail,m.claims[i])}<span>한 말<b>${valueOf(m,m.claims[i])}</b></span></div>
        <div>${clueArt(m.trail,m.truth[i])}<span>실제 기록<b>${valueOf(m,m.truth[i])}</b></span></div>
      </div>
      ${m.ledger?ledgerView(s,true):''}
      <p>${stories[m.plan.chapter][4]} ${epilogue(s)}</p>
      ${denouement(s)}
      <p>${missionDone(s)?'✓ 개인 목표 달성':'개인 목표 미완료'}　·　잘못 지적한 횟수 ${m.mistakes}</p>
      ${m.final!=null?'<p>마지막 추리　'+name(s,m.final)+' · '+(s.secret.roles[m.final]==='mafia'?'정답!':'아쉬워요')+'</p>':''}
      ${m.plan.mode==='story' && clearedStory(s)?'<p>'+ (m.plan.chapter===stories.length-1?'저택의 비밀을 모두 풀었어요.':'다음 이야기가 열렸어요.')+'</p>':''}
      <div class="case-choices">${act('again','혼자 하기 메뉴로','case-gold')}${act('retry',m.plan.mode==='story'?'직업 바꿔 다시 하기':'같은 사건 다시 풀기')}</div>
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
      const story=stories[m.plan.chapter], tr=trails[m.trail];
      title=page==='end'?'사건의 결말':page==='ghost'?'마지막 추리':story[0];
      const studying=page==='ask'||page==='book';
      const evidenceCount=new Set(m.notes.filter(n=>n.value!=null).map(n=>[n.subject,n.kind,n.value].join('/'))).size;
      const easy=m.plan.level==='easy';
      const intro='<div class="case-intro"><b>'+ (m.plan.mode==='story'?(m.plan.chapter+1)+'장　':m.plan.mode==='daily'?'오늘의 사건　':'')+story[0]+'</b><p>'+(easy?juniorStories[m.plan.chapter]:story[1])+'</p>'+firstLook(m)+
        '<small>내 목표　·　'+mission[s.secret.roles[0]!]+'</small></div>';
      const clue=m.solved?'<div class="case-found">모순 발견　·　'+name(s,m.changed)+'의 진술이 바뀌었어요. 직업은 아직 비밀이에요.</div>':
        '<p class="case-lead"><b>'+m.suspects.map(i=>name(s,i)).join(' · ')+'</b> 중 한 명이 '+tr[0]+' 남긴 기록과 다르게 말했어요. '+tr[3]+'의 사본은 정확해요.</p>';
      const detail=m.ledger&&!m.solved?'<p class="case-lead">장부에서 이름이 지워졌어요. '+ruleText(m.ledger)+'</p>':clue;
      const summary=studying && m.notes.length?'<details class="case-summary"><summary>사건 소개와 내 목표</summary>'+intro+'</details>':intro;
      body=summary+(studying?detail+'<div class="case-tabs">'+tabs.map(t=>act(t,t==='ask'?'직접 묻기':m.ledger?'장부 맞추기 '+m.suspects.filter(i=>m.notes.some(n=>n.kind==='where'&&n.seat===i)).length+'/'+m.suspects.length:'증거 수첩 '+evidenceCount,page===t?'chosen':'')).join('')+'</div>'+
        (feedback?'<p role="status" class="case-feedback">'+esc(feedback)+'</p>':'')+
        (page==='ask'?ask(s):book(s)):report(s));
      if(studying && easy) {
        const info='<p>두 친구 중 한 명이 기록과 다르게 말했어요.</p>';
        const log=m.notes.map(n=>'<article><b>'+name(s,n.seat)+'</b>　'+esc(n.text)+'</article>').join('');
        body=info+(!m.notes.length?firstLook(m):'')+(feedback?'<p class="case-feedback" role="status">'+esc(feedback)+'</p>':'')+juniorView(s,selected)+
          '<details class="case-summary"><summary>이야기와 내 목표</summary>'+intro+'</details>'+
          (log?'<details class="case-summary"><summary>모아 둔 말</summary>'+log+'</details>':'');
      }
    } else return;
    if(m&&tabs.includes(page)&&atlas==null&&!panel) body=hearingButton(s)+clueOpener(m.trail)+tools(m)+goalHint(s)+body;
    dialog.dataset.page=atlas!=null?'atlas':page;
    const back=page==='hearing'?act('ask','수첩으로'):atlas!=null||panel?act('back','수첩으로'):act('close',tabs.includes(page)?m?.plan.level==='easy'?'돌아가기':'토론으로':'닫기');
    dialog.setAttribute('aria-label',title);
    dialog.innerHTML='<header><div><small>'+(tabs.includes(page)||page==='hearing'?levels[m?.plan.level??'normal'].name+' · 시간 멈춤':'마피아 하우스')+'</small><h2>'+esc(title)+'</h2></div>'+back+'</header><div class="case-content">'+body+'</div>';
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
      pair=[]; selected=m.suspects[0];
    }
    if(dest==='end'&&m?.rewards&&(m.rewards.earned.length||m.rewards.daily.length)&&lastReward!==m.id) {
      lastReward=m.id;
      sound(m.rewards.complete?'festival':'award');
    }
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
        host.setSoloLevel('easy');
        return host.startDiamond();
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
    if(key==='desk') return open(s.public.phase==='ended'?'end':s.public.seats[0].alive?'ask':'ghost');
    if(key==='again'||key==='retry') {
      close();
      if(key==='retry') void host.retryMystery();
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
    if(key==='ask'||key==='book') {sound('folio');return open(key);}
    let move:Choice|undefined;
    feedback='';
    if(key==='seat') {selected=i;sound('piece');}
    if(key==='collect'||key==='junior') {selected=i;move={kind:'where',seat:i};}
    if(key==='paper') move={kind:'record',seat:i};
    if(key==='same'||key==='different') {
      const left=m.notes.findIndex(e=>e.kind==='where'&&e.subject===i);
      const right=m.notes.findIndex(e=>e.kind==='record'&&e.subject===i);
      if(left<0||right<0) return;
      if((key==='same')===(m.notes[left].value===m.notes[right].value)) move={kind:'compare',left,right};
      else feedback='괜찮아요! 두 그림을 다시 볼까요?';
    }
    if(key==='slot'||key==='liar') move={kind:'draft',seat:i,slot:key==='liar'?0:Number(slot)};
    if(key==='restore' && m.ledger?.draft && m.ledger.accused!=null)
      move={kind:'restore',order:m.ledger.draft,liar:m.ledger.accused};
    if(key==='link'||key==='peer') {
      if(key==='peer') selected=ties(m,selected).find(t=>t.edge===i)!.peer;
      move={kind:'link',seat:selected,source:i};
    }
    if(key==='fetch') {selected=i; move={kind:'record',seat:i};}
    if(key==='why') {selected=m.notes[i].seat;page='ask';move={kind:'why',seat:selected,source:i};}
    if(key==='q') move={kind:n as Topic,seat:selected};
    if(key==='pick' && m.solved) return;
    if(key==='pick') pair=pair.includes(i)?pair.filter(v=>v!==i):[...pair.slice(-1),i];
    if(key==='clear') pair=[];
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
    if(key==='compare') {
      if(pair.length===2) move={kind:'compare',left:pair[0],right:pair[1]};
      else feedback='진술 한 장과 사본 한 장을 골라 주세요.';
    }
    if(move) {
      const ok=host.investigate(move);
      if(!ok) feedback='같은 사람의 진술과 사본을 한 장씩 골라요. 이미 확인한 쌍은 다시 지적할 수 없어요.';
      else if(key==='restore') {
        const state=host.getState()!;
        const current=state.secret.mystery!;
        feedback=current.solved?'장부 복원 성공　'+current.notes.at(-1)!.text:reviewDraft(state);
      }
      else if(key==='compare') {
        const current=host.getState()!.secret.mystery!;
        feedback=(current.solved?'신뢰도 +9　':'신뢰도 −3　')+current.notes.at(-1)!.text;
        selected=current.notes.at(-1)!.seat;
        pair=[];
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
    else if(key==='slot'||key==='liar'||key==='pick') sound('piece');
    else if(key==='link'||key==='peer') sound('link');
    else if(move) sound('write');
    const top=dialog.scrollTop;
    paint();
    dialog.scrollTop=top;
    if(key==='restore'||key==='same'||key==='different') {
      dialog.scrollTop=0;
      dialog.querySelector('.case-feedback')?.scrollIntoView({block:'nearest'});
    }
    if(['q','why','fetch','link','peer','compare'].includes(key)) dialog.querySelector(key==='compare'?'.case-feedback':'.case-answer')?.scrollIntoView({block:'nearest'});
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
