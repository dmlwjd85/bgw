import { dailyGoals, dayNumber, goals, goalById } from './missions';
import { roundFacts, type Facts } from './mission-facts';
import type { GameState } from './types';
import type { Archive } from '../sync/case-archive';

export type Progress={
  totals:Record<string,number>; best:Record<string,number>; earned:Record<string,string>;
  date:string; daily:string[]; streak:number; title?:string;
};

export function blankProgress():Progress {
  return {totals:{},best:{},earned:{},date:'',daily:[],streak:0};
}

const sumFields=['survived','perfect','notes','questions','pins','exposed','saves','found','guesses','pairs','defended','revengeHit','dig'] as const satisfies readonly (keyof Facts)[];

function legacy(a:Archive,p:Progress) {
  Object.assign(p.totals,{games:a.games,wins:a.wins,solves:a.solved,missionWins:a.missions,chapters:a.chapters.length,
    roles:Object.values(a.roles).filter(r=>r[0]).length,roleWins:Object.values(a.roles).filter(r=>r[1]).length});
  for(const [role,[played,won]] of Object.entries(a.roles)) {
    p.totals[role+'Plays']=played;
    p.totals[role+'Wins']=won;
    if(played) p.best[role+'Finish']=1;
    if(won) p.best[role+'Win']=1;
  }
  for(const i of a.chapters) p.best['chapter'+i]=1;
  if(a.games) p.best.finish=1;
  if(a.solved) p.best.solve=1;
  if(a.wins) p.best.win=1;
  if(a.missions) p.best.goal=1;
}

function unlock(p:Progress,date:string) {
  const added:string[]=[];
  for(const g of goals) {
    if(g.total) p.best[g.id]=Math.max(p.best[g.id]??0,Math.min(g.target,p.totals[g.total]??0));
    if(!p.earned[g.id] && (p.best[g.id]??0)>=g.target) {
      p.earned[g.id]=date;
      added.push(g.id);
    }
  }
  return added;
}

// Earlier versions saved totals and chapter numbers but not the individual actions.
export function collection(a:Archive):Progress {
  if(a.progress?.earned && a.progress.best && a.progress.totals && Array.isArray(a.progress.daily)) return a.progress;
  const p=blankProgress();
  if(a.games>0) {
    legacy(a,p);
    unlock(p,'legacy');
  }
  return p;
}

export function collect(a:Archive,s:GameState,date:string) {
  const p=a.progress!, t=p.totals;
  const f=roundFacts(s);
  legacy(a,p);
  for(const k of sumFields) t[k]=(t[k]??0)+Number(f[k]);
  if(date!==p.date) {
    p.streak=dayNumber(date)-dayNumber(p.date)===1?p.streak+1:1;
    p.date=date;
    p.daily=[];
  }
  t.streak=p.streak;
  const eligible=new Set<string>();
  for(const g of goals) {
    if(!g.score) continue;
    const score=g.score(f);
    if(score>0) p.best[g.id]=Math.min(g.target,Math.max(score,p.best[g.id]??0));
    if(score>=g.target) eligible.add(g.id);
  }
  const today=dailyGoals(date);
  const daily=today.filter(g=>eligible.has(g.id)&&!p.daily.includes(g.id)).map(g=>g.id);
  p.daily.push(...daily);
  const complete=daily.length>0 && today.every(g=>p.daily.includes(g.id));
  t.dailies=(t.dailies??0)+daily.length;
  t.fullDays=(t.fullDays??0)+Number(complete);
  const earned=unlock(p,date);
  return {date,daily,complete,earned,streak:p.streak};
}

export function equippedName(p:Progress) {
  return p.title&&p.earned[p.title]?goalById(p.title)?.name:undefined;
}
