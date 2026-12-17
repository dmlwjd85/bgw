import { clearedStory } from '../game/hearing';
import { completedStory, type StoryDeal } from '../game/story-deal';
import { localDate, missionDone, stories, type Mystery } from '../game/casebook';
import type { GameState } from '../game/types';

import { collect, collection, type Progress } from '../game/collection';
import { goalById } from '../game/missions';

export interface Archive {
  storyDeals?: Record<number,StoryDeal>;
  progress?:Progress;
  receipt?:Mystery['rewards'];

  games:number; wins:number; solved:number; missions:number; chapters:number[];
  portraits:number[]; daily:string; recent:string[]; roles:Record<string,[number,number]>;
}
const key='mafia-case-archive-v1';
export function readArchive(): Archive {
  try {
    const a=JSON.parse(localStorage.getItem(key) ?? 'null');
    if(a && ['games','wins','solved','missions'].every(k=>Number.isSafeInteger(a[k])) &&
      ['chapters','portraits','recent'].every(k=>Array.isArray(a[k])) && a.roles) {
      if(a.storyDeals!=null) {
        const valid:Record<number,StoryDeal>={};
        for(let i=0;i<stories.length;i++) {
          const deal=a.storyDeals[i];
          if(deal && Number.isInteger(deal.seed) && Number.isInteger(deal.variation) &&
            typeof deal.player==='string' && Array.isArray(deal.mafia) && deal.mafia.every(Number.isInteger) &&
            Array.isArray(deal.portraits) && deal.portraits.length<=2 && deal.portraits.every(Number.isInteger))
            valid[i]=deal;
        }
        a.storyDeals=valid;
      }
      return a;
    }
  } catch { /* storage unavailable */ }
  return {games:0,wins:0,solved:0,missions:0,chapters:[],portraits:[],daily:'',recent:[],roles:{}};
}
export function updateArchive(a:Archive,s:GameState,date=localDate()) {
  const m=s.secret.mystery;
  const role=s.secret.roles[0];
  if(!m || !role || s.public.phase!=='ended' || a.recent.includes(m.id)) return a;
  const next=structuredClone(a);
  next.progress=collection(next);
  const win=s.public.winner===(role==='mafia'?'mafia':'town');
  const deal=completedStory(s);
  if(deal) (next.storyDeals??={})[m.plan.chapter]=deal;
  next.games++;
  next.wins+=Number(win);
  next.missions+=Number(missionDone(s));
  next.solved+=Number(m.solved);
  next.recent=[m.id,...a.recent.slice(0,39)];
  const scores=next.roles[role]??=[0,0];
  scores[0]++;
  scores[1]+=Number(win);
  next.portraits=[...new Set([...a.portraits,...m.actors.map(i=>s.public.seats[i].icon)])];
  if(m.plan.mode==='daily' && m.solved && m.plan.date===date) next.daily=m.plan.date;
  if(m.plan.mode==='story' && clearedStory(s) && m.plan.chapter<stories.length && !next.chapters.includes(m.plan.chapter))
    next.chapters.push(m.plan.chapter);
  next.receipt=collect(next,s,date);
  return next;
}
export function recordEnd(s:GameState) {
  const m=s.secret.mystery;
  if(s.public.phase!=='ended'||!m||m.recorded) return;
  try {
    const archive=updateArchive(readArchive(),s);
    localStorage.setItem(key,JSON.stringify(archive));
    if(archive.recent[0]===m.id) m.rewards=archive.receipt;
    m.recorded=true;
  } catch { /* The game still works without persistent storage. */ }
}

export function wearTitle(id:string) {
  const a=readArchive();
  const p=collection(a);
  if(!p.earned[id] || !goalById(id)) return false;
  p.title=p.title===id?undefined:id;
  a.progress=p;
  try { localStorage.setItem(key,JSON.stringify(a));return true; } catch { return false; }
}

/** 혼자 하는 사건 파일(자정의 다이아몬드)도 끝나면 완주, 승리, 개인 목표를 기록실에 남긴다. */
export function recordFile(s:GameState) {
  const f=s.secret.file, role=s.secret.roles[0];
  if(s.public.phase!=='ended'||!f||!role||f.recorded) return;
  try {
    const a=readArchive();
    const win=s.public.winner===(role==='mafia'?'mafia':'town');
    a.games++;
    a.wins+=Number(win);
    a.missions+=Number(s.public.file?.ending?.goals.some(g=>g.seat===0&&g.done)??false);
    const scores=a.roles[role]??=[0,0];
    scores[0]++;
    scores[1]+=Number(win);
    localStorage.setItem(key,JSON.stringify(a));
    f.recorded=true;
  } catch { /* The game still works without persistent storage. */ }
}
