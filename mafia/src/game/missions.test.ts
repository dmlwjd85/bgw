import { afterEach, describe,expect,it,vi } from 'vitest';
import { addBot } from './bots';
import { makePlan,localDate } from './casebook';
import { applyPlayerAction,createRoom,joinSeat,publicSnapshot,setSeatReady,skipPhase,tick,revealStalled } from './engine';
import { startCase } from './investigate';
import { roundFacts } from './mission-facts';
import { catalogue, dailyGoals,goals,occupations,goalById } from './missions';
import { readArchive,updateArchive,recordEnd,wearTitle } from '../sync/case-archive';
import { collection, equippedName } from './collection';
import { levelKeys, type SoloLevel } from './solo-level';
import { prepareRematch } from './rematch';
import type { GameState } from './types';

const now=1730000000000;
function match(goal='saveTwo',id='A',level:SoloLevel='easy') {
  let s=setSeatReady(joinSeat(createRoom('123456'),0,'me','나').state,0,true).state;
  for(let j=0;j<7;j++) s=addBot(s).state;
  const plan={...makePlan('quick',0,'20260101',30),goal,level};
  const res=startCase(s,plan,now,id);
  expect(res.error).toBeUndefined();
  return res.state;
}
const next=(s:GameState)=>skipPhase(s,now,()=>.98);
function night(s:GameState,me:number,mafia?:number) {
  for(let i=0;i<6&&s.public.phase!=='night';i++) s=next(s);
  expect(s.public.phase).toBe('night');
  for (const [seat,r] of s.secret.roles.entries()) {
    const target=seat===0?me:r==='mafia'?mafia:undefined;
    if(target==null) continue;
    const res=applyPlayerAction(s,{type:'night',seat,target},now);
    expect(res.error).toBeUndefined();
    s=res.state;
  }
  return next(s);
}
function ended(s:GameState) {
  s.public.phase='ended';
  s.public.winner='town';
  return s;
}
const date='20260301';
afterEach(()=>vi.unstubAllGlobals());
describe('혼자 하기 도전과 업적',()=>{
  it('매일 5개, 두 직업이 다르고 오프라인 날짜로 순환한다',()=>{
    expect(catalogue.size).toBe(goals.length);
    expect(goals.length).toBeGreaterThan(250);
    const all=new Set<string>(),boards=new Set<string>(),partners=new Set<string>();
    for(let i=0;i<366;i++){
      const d=localDate(new Date(2026,0,1+i));
      const today=dailyGoals(d);
      expect(today).toEqual(dailyGoals(d));
      expect(new Set(today).size).toBe(5);
      expect(new Set(today.map(g=>g.role).filter(Boolean)).size).toBe(2);
      expect(today.every(g=>g.score)).toBe(true);
      boards.add(today.map(g=>g.id).sort().join('/'));
      partners.add(today.flatMap(g=>g.role?[g.role]:[]).sort().join('/'));
      today.forEach(g=>all.add(g.id));
    }
    expect(all.size).toBeGreaterThan(80);
    expect(boards.size).toBe(366);
    expect(partners.size).toBe(21);
  });
  it.each(occupations)('%s 역할은 4단계와 재도전 모두 보장되고 카드는 공개되지 않는다',role=>{
    for(const level of levelKeys){
      const s=match(role+'Alive','id',level);
      expect(s.secret.roles[0]).toBe(role);
      expect(s.secret.roles.filter(r=>r==='mafia')).toHaveLength(2);
      expect(s.secret.roles.filter(Boolean)).toHaveLength(8);
      const m=s.secret.mystery!;
      expect(JSON.stringify(publicSnapshot(s))).not.toContain(m.plan.goal);
      const lobby=prepareRematch(ended(s),'me');
      lobby.secret.roleHistory=m.openingHistory;
      expect(startCase(lobby,m.plan,now,'retry').state.secret.roles).toEqual(s.secret.roles);
    }
  });
  it('의사로 마피아가 노린 두 사람을 구해야 한다. 연속 보호와 빗나간 보호는 세지 않는다',()=>{
    let s=match();
    const [a,b]=s.secret.roles.flatMap((r,i)=>r==='citizen'?[i]:[]);
    s=night(s,a,a);
    expect(roundFacts(s)).toMatchObject({saves:1,firstSave:true});
    s=night(s,b,b);
    expect(roundFacts(s)).toMatchObject({rescued:2,others:2,backToBack:true});
    s=night(s,a,a);
    expect(roundFacts(s)).toMatchObject({saves:3,rescued:2});
    const mistaken=night(match(),a,b);
    expect(roundFacts(mistaken).saves).toBe(0);
    const a1=updateArchive(readArchive(),ended(s),date);
    expect(a1.receipt?.earned).toEqual(expect.arrayContaining(['doctorAlive','saveTwo','saveOthers','saves_3']));
  });
  it('서로 다른 판의 구조는 누적으로만 인정하고 자신을 구하면 타인 구조와 구분한다',()=>{
    const a=updateArchive(readArchive(),ended(night(match(),0,0)),date);
    const b=updateArchive(a,ended(night(match('saveTwo','B'),0,0)),date);
    expect(b.progress?.totals.saves).toBe(2);
    expect(b.progress?.earned.doctorSelf).toBe(date);
    expect(b.progress?.earned.saveTwo).toBeUndefined();
    expect(b.progress?.best.saveTwo).toBe(1);
    expect(b.progress?.best.saveOthers).toBeUndefined();
  });
  it('경찰 조사는 중복과 가려진 결과를 제외하고 첫날 밤과 다음 낮 투표를 연결한다',()=>{
    let s=match('findTwo');
    const [a,b]=s.secret.roles.flatMap((r,i)=>r==='mafia'?[i]:[]);
    s=night(s,a);
    expect(roundFacts(s).firstHit).toBe(true);
    s=night(s,a);
    expect(roundFacts(s).found).toBe(1);
    s=night(s,b);
    expect(roundFacts(s).found).toBe(2);
    s=next(s);
    for(let seat=0;seat<8;seat++) if(seat!==b) {
      s=applyPlayerAction(s,{type:'vote',seat,target:b},now).state;
    }
    s=next(next(s));
    expect(roundFacts(s)).toMatchObject({confirmed:true,caught:true});
    expect(updateArchive(readArchive(),ended(s),date).progress?.earned.findTwo).toBe(date);
    s.secret.investigations.forEach(row=>row.mafia=false);
    expect(roundFacts(s).found).toBe(0);
  });
  it('중단, 중복 저장, 날짜 변경, 지난 날짜와 연속 기록을 구분한다',()=>{
    let a=readArchive();
    expect(updateArchive(a,match(),date)).toBe(a);
    const s=ended(match());
    const d='20260228';
    a=updateArchive(a,s,d);
    expect(updateArchive(a,s,date)).toBe(a);
    a=updateArchive(a,ended(match('saveTwo','2')),date);
    expect(a.progress?.streak).toBe(2);
    const count=a.progress?.totals.dailies;
    a=updateArchive(a,ended(match('saveTwo','3')),date);
    expect(a.progress?.totals.dailies).toBe(count);
    a=updateArchive(a,ended(match('saveTwo','4')),'20260305');
    expect(a.progress?.streak).toBe(1);
    expect(a.progress?.earned.streak_2).toBe(date);
    expect(a.progress?.date).toBe('20260305');
    expect(a.progress?.daily.every(id=>dailyGoals('20260305').some(g=>g.id===id))).toBe(true);
  });
  it('이전 버전의 판수와 직업 기록을 보존하고 모은 칭호만 다시 불러온다',()=>{
    let saved=JSON.stringify({...readArchive(),games:30,solved:5,chapters:[0],roles:{doctor:[10,5]}});
    vi.stubGlobal('localStorage',{getItem:()=>saved,setItem:(_:string,v:string)=>{saved=v;}});
    const p=collection(readArchive());
    expect(p.earned.games_30).toBe('legacy');
    expect(p.earned.doctorWins_3).toBe('legacy');
    expect(p.earned.chapter0).toBe('legacy');
    expect(wearTitle('findTwo')).toBe(false);
    expect(wearTitle('chapter0')).toBe(true);
    const s=ended(match());
    recordEnd(s);
    recordEnd(s);
    expect(s.secret.mystery!.recorded).toBe(true);
    expect(readArchive().games).toBe(31);
    expect(equippedName(collection(readArchive()))).toBe(goalById('chapter0')!.name);
    expect(s.secret.mystery!.rewards?.earned).not.toContain('chapter0');
  });
});

describe('미션 판정 경계',()=>{
  it('달성한 일일 미션은 한 번만 주고 모두 마친 보상은 하루 한 번만 준다',()=>{
    const day='20260915';
    const done=dailyGoals(day);
    let a=readArchive();
    a.progress=collection(a);
    a.progress.date=day;
    a.progress.daily=done.slice(1).map(g=>g.id);
    const s=ended(match());
    s.public.day=3;
    s.secret.mystery!.myVotes=[1,2].map(day=>({target:1,runoff:false,day}));
    s.secret.mystery!.notes=[1,2,3].map(seat=>({kind:'where',seat,question:'?',text:'!',day:1}));
    a=updateArchive(a,s,day);
    expect(a.receipt?.daily).toEqual([done[0].id]);
    expect(a.receipt?.complete).toBe(true);
    expect(a.progress!.daily).toHaveLength(5);
    expect(a.progress!.earned.fullDays_1).toBe(day);
    s.secret.mystery!.id='another';
    const next=updateArchive(a,s,day);
    expect(next.receipt?.daily).toEqual([]);
    expect(next.receipt?.complete).toBe(false);
    expect(next.progress!.totals.fullDays).toBe(1);
  });
  it('다른 사람의 변론이나 마지막 선택은 내 누적 업적에 들어가지 않는다',()=>{
    const s=ended(match());
    const seat=s.secret.roles.indexOf('mafia');
    s.secret.highlights=[{kind:'defense',day:1,seat:0,text:''},{kind:'revenge',day:2,seat,text:''}];
    const a=updateArchive(readArchive(),s,date);
    expect(a.progress?.totals.defended).toBe(0);
    expect(a.progress?.totals.revengeHit).toBe(0);
  });
});

it.each(['lawyer','avenger'])('쉬움은 %s 특수 선택도 아이가 직접 할 때까지 기다린다',role=>{
  let s=next(match(role+'Alive'));
  for(let seat=1;seat<8;seat++) s=applyPlayerAction(s,{type:'vote',seat,target:0},now).state;
  s=next(s);
  for(let i=0;i<25 && !s.public.revenge && !s.public.defense;i++) s=tick(s,now+1000*(i+1),()=>.8);
  expect(s.public.phase).toBe('reveal');
  expect(s.public.defense||s.public.revenge).toBeTruthy();
  const later=now+100000;
  s=tick(s,later,()=>.8);
  expect(revealStalled(s,later,now)).toBe(false);
  expect(s.public.phase).toBe('reveal');
  const option=role==='lawyer'?0:s.secret.roles.indexOf('mafia');
  const pick=applyPlayerAction(s,{type:'vote',seat:0,target:option},later);
  expect(pick.error).toBeUndefined();
  s=tick(pick.state,later+1000,()=>.8);
  expect(role==='lawyer'?roundFacts(s).defendedMe:roundFacts(s).revengeHit).toBe(true);
});
