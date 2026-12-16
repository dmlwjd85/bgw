import { localDate, mission } from '../game/casebook';
import { dailyGoals, dayNumber, goals, goalById, groupName, groups, MISSION_BOTS, occupations, type Category, type Goal } from '../game/missions';
import { collection, equippedName, type Progress } from '../game/collection';
import { roundFacts } from '../game/mission-facts';
import { roleName, type RoleId } from '../game/roles';
import { levels, type SoloLevel } from '../game/solo-level';
import type { GameState } from '../game/types';
import { readArchive } from '../sync/case-archive';
import { esc } from './text';
import { iconImage } from './icons';
import './mission-view.css';

export const jobArt:Record<RoleId,number>={doctor:9,police:15,citizen:6,detective:3,lawyer:19,avenger:18,mafia:17};
const face=(role:RoleId)=>'<img alt="" src="'+iconImage(jobArt[role])+'">';
const button=(key:string,text:string,active=false)=>'<button type="button" data-file="'+key+'"'+(active?' class="chosen" aria-pressed="true"':'')+'>'+text+'</button>';
const meter=(n:number,out:number)=>'<progress value="'+n+'" max="'+out+'" aria-label="'+out+'개 중 '+n+'개"></progress>';
const count=(p:Progress,list=goals)=>list.filter(g=>p.earned[g.id]).length;
const padDate=(s:string)=>s.slice(0,4)+'.'+s.slice(4,6)+'.'+s.slice(6);
const todayCount=(p:Progress,date:string)=>p.date===date?dailyGoals(date).filter(g=>p.daily.includes(g.id)).length:0;
export type MissionTab='today'|'jobs'|'awards';
export const categories:Category[]=[...occupations,...Object.keys(groups) as (keyof typeof groups)[]];
export function lobbyMissions(p:Progress) {
  const n=todayCount(p,localDate());
  return '<div class="mission-shortcuts">'+button('board-today','<i class="relic letter" aria-hidden="true"></i><b>일일 미션</b><small>오늘 목표 '+n+' / 5</small>')+
    button('board-jobs','<i class="relic hat" aria-hidden="true"></i><b>직업 고르기</b><small>의사·경찰 등 7개</small>')+
    button('board-awards','<i class="relic medal" aria-hidden="true"></i><b>업적 보기</b><small>모은 업적 '+count(p)+'/'+goals.length+'</small>')+'</div>';
}

function playCard(g:Goal,p:Progress,today:boolean,date:string) {
  const done=today?p.date===date&&p.daily.includes(g.id):!!p.earned[g.id];
  const short=g.role?roleName(g.role):g.id==='story'?'이야기':g.id==='daily'?'오늘의 사건':'빠른 한 판';
  const rank=g.target>1?' · 최고 '+(p.best[g.id]??0)+'/'+g.target:'';
  return '<button type="button" data-file="playgoal-'+g.id+'" class="job-card '+(done?'done':'')+'">'+
    (today?(g.role?face(g.role):'<i class="relic '+(g.id==='story'?'novel':g.id==='daily'?'watch':'key')+'" aria-hidden="true"></i>'):'')+'<span><b>'+(done?'✓ ':'')+g.name+'</b><small>'+g.text+'</small>'+
    (!today&&rank?'<small>'+rank.slice(3)+'</small>':'')+'</span><em>'+(today?short+'<br>':'')+(done?'다시':'시작')+' ›</em></button>';
}
function daily(p:Progress,date:string,level:SoloLevel) {
  const n=todayCount(p,date);
  const streak=p.date&&dayNumber(date)-dayNumber(p.date)<=1?p.streak:0;
  return '<div class="mission-cover"><i class="relic letter" aria-hidden="true"></i><small>'+padDate(date)+'　·　'+streak+'일 연속 참여</small><h3>'+
    (n===5?'오늘 미션을 다 해냈어요!':'오늘의 미션　'+n+' / 5')+'</h3>'+meter(n,5)+'</div>'+
    '<p>미션을 누르면 바로 시작해요. 한 판에서 여러 개를 깨도 되고, 여러 판에 나눠서 해도 돼요.</p>'+
    '<small>'+levels[level].name+'　·　기기 시간으로 밤 12시에 바뀌어요.</small>'+
    '<div class="job-list">'+dailyGoals(date).map(g=>playCard(g,p,true,date)).join('')+'</div>'+
    '<small>직업 미션은 나와 AI '+MISSION_BOTS+'명이 함께해요. 마피아는 2명이에요. 자정을 넘긴 판은 끝난 날에 집계해요.</small>';
}
function jobs(p:Progress,role:RoleId,level:SoloLevel) {
  const list=goals.filter(g=>g.role===role);
  const signatures=list.slice(5).concat(list.slice(0,5));
  const first=signatures.find(g=>!p.earned[g.id])??signatures[0];
  return '<div class="job-picker">'+occupations.map(r=>button('job-'+r,face(r)+roleName(r),r===role)).join('')+'</div>'+
    '<div class="mission-cover job-head">'+face(role)+'<div><h3>'+roleName(role)+'　'+count(p,list)+' / '+list.length+'</h3><small>'+
    levels[level].name+' · 나와 AI '+MISSION_BOTS+'명 · 마피아 2명</small>'+meter(count(p,list),list.length)+'</div></div>'+
    '<p>원하는 목표를 누르면 이 직업으로 시작해요. 다른 목표도 함께 기록돼요.</p>'+
    '<div class="job-list">'+[first,...signatures.filter(g=>g!==first)].map(g=>playCard(g,p,false,'')).join('')+'</div>';
}
export function findAwards(query:string) {
  const words=query.trim().toLowerCase().split(/\s+/);
  return goals.filter(g=>{
    const text=groupName(g.group)+' '+g.name+' '+g.text;
    return words.every(word=>text.toLowerCase().includes(word));
  });
}
function awards(p:Progress,group:Category,onlyEarned:boolean,query:string) {
  const banner=equippedName(p);
  return '<div class="mission-cover"><i class="relic medal" aria-hidden="true"></i><small>모은 업적　'+count(p)+' / '+goals.length+'</small><h3>'+
    (banner?'내 칭호　'+banner:'업적을 모아 칭호를 골라요')+'</h3>'+meter(count(p),goals.length)+'</div>'+
    '<input class="award-search" type="search" maxlength="60" aria-label="전체 업적 검색" placeholder="직업, 업적 이름, 목표로 찾기" value="'+esc(query)+'">'+
    '<div class="award-results">'+awardResults(p,group,onlyEarned,query)+'</div>';
}

export function awardResults(p:Progress,group:Category,onlyEarned:boolean,query:string) {
  const searching=!!query.trim();
  const list=goals.filter(g=>g.group===group);
  const visible=searching?findAwards(query):onlyEarned?goals.filter(g=>p.earned[g.id]).sort((a,b)=>p.earned[b.id].localeCompare(p.earned[a.id])):list;
  return (searching?'<small role="status">검색 결과 '+visible.length+'개</small>':
    '<div class="award-tabs">'+button('shelf-won','모은 업적',onlyEarned)+categories.map(k=>button('shelf-'+k,groupName(k),!onlyEarned&&group===k)).join('')+'</div>'+
    '<small>'+(onlyEarned?'최근에 얻은 순서':groupName(group)+'　'+count(p,list)+' / '+list.length)+'　·　모은 업적은 칭호로 쓸 수 있어요.</small>')+
    '<div class="job-list awards">'+(visible.length?visible.map(g=>{
      const date=p.earned[g.id],on=p.title===g.id;
      const progress=p.best[g.id]??0;
      const stamp=date==='legacy'?'이전 기록':date?padDate(date):'';
      return '<section class="award-card '+(date?'done':'')+'"><span><b>'+(date?'✓ ':'')+g.name+'</b><small>'+
        (onlyEarned||searching?groupName(g.group)+' · ':'')+g.text+'</small><small>'+(date?stamp:(g.total?'누적':'한 판 최고')+'　'+progress+' / '+g.target)+'</small>'+
        (date?'':meter(progress,g.target))+'</span>'+(date?button('title-'+g.id,on?'칭호 빼기':'칭호 쓰기',on):
        g.role?button('playgoal-'+g.id,'도전'):'')+'</section>';
    }).join(''):searching?'<p>다른 낱말로 찾아보세요.</p>':'<p>아직 모은 업적이 없어요. 원하는 직업으로 한 판 해 볼까요?</p>'+button('board-jobs','직업 고르기'))+'</div>';
}
export function missionBoard(tab:MissionTab,role:RoleId,group:Category,won:boolean,level:SoloLevel,query='') {
  const p=collection(readArchive());
  return '<div class="mission-tabs">'+button('board-today','일일 미션',tab==='today')+button('board-jobs','직업 고르기',tab==='jobs')+
    button('board-awards','업적 보기',tab==='awards')+'</div>'+
    (tab==='today'?daily(p,localDate(),level):tab==='jobs'?jobs(p,role,level):awards(p,group,won,query));
}

// Mid-game text contains no verdicts that would expose a hidden identity.
export function goalHint(s:GameState) {
  const m=s.secret.mystery!, g=goalById(m.plan.goal);
  if(!g) return '';
  let part='';
  if(g.target>1 && ['saveTwo','saveOthers','findTwo','checkTwo','checkThree','doctorRounds','pairFour'].includes(g.id))
    part='　'+Math.min(g.target,g.score!(roundFacts(s)))+' / '+g.target;
  return '<div class="job-hint"><b>'+roleName(s.secret.roles[0]!)+'　·　'+g.name+'</b><p>'+g.text+part+'</p></div>';
}
export function missionReceipt(s:GameState) {
  const m=s.secret.mystery!, r=m.rewards, goal=goalById(m.plan.goal);
  const f=roundFacts(s);
  const achieved=goal?goal.score!(f):0;
  const result=goal?'<b>'+(achieved>=goal.target?'✓ 도전 성공':'다시 도전해 봐요')+'　'+goal.name+'</b><p>'+goal.text+
    (goal.target>1?'　'+Math.min(achieved,goal.target)+' / '+goal.target:'')+'</p>':'';
  const names=(ids:string[])=>ids.map(i=>goalById(i)?.name).filter(Boolean).join(' · ');
  const ids=r?.earned??[];
  const featured=goal&&ids.includes(goal.id)?goal.id:ids.at(-1);
  const title=featured?goalById(featured):undefined;
  const prize=title?'<div class="job-prize"><i class="relic medal" aria-hidden="true"></i><span><small>새 업적 '+ids.length+'개</small><b>'+title.name+'</b></span>'+
    button('wear-'+title.id,'칭호 쓰기')+'</div>'+
    (ids.length>1?'<details class="case-summary"><summary>모두 보기</summary><p>'+names(ids)+'</p></details>':''):'';
  const recap=f.role==='doctor'?'이번 판에 살린 사람　'+f.rescued+'명 · 총 '+f.saves+'번':
    f.role==='police'?'조사한 사람　'+f.checks+'명 · 찾은 마피아 '+f.found+'명':mission[f.role]+(f.unveiled?' ✓':'');
  return '<section class="job-receipt">'+result+'<small>'+recap+'</small>'+
    (!r?'<small>이 기기에 기록을 저장하지 못했어요.</small>':
    '<p>일일 미션　'+(r.complete?'오늘 모두 완료!':r.daily.length?'+'+r.daily.length+'개':'새로 달성한 미션 없음')+' · '+r.streak+'일 연속</p>'+
    (r.daily.length?'<small>'+names(r.daily)+'</small>':'')+
    prize)+'</section>';
}
