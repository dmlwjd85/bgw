import { shuffled, type Plan } from './casebook';
import { episodeIndex, alternateEpisode } from './reconstruction';
import type { RoleId } from './roles';
import type { GameState } from './types';

// Keep only the last completed cast per chapter. Never persist an open deal in the archive.
export interface StoryDeal {
  seed: number;
  variation: number;
  player: RoleId;
  mafia: number[];
  portraits: number[];
}

export function completedStory(s: GameState): StoryDeal | undefined {
  const plan=s.secret.mystery?.plan;
  const player=s.secret.roles[0];
  if(s.public.phase!=='ended'||plan?.mode!=='story'||!player) return;
  const mafia=s.secret.roles.flatMap((role,i)=>role==='mafia'?[i]:[]);
  return {seed:plan.seed,variation:episodeIndex(plan),player,mafia,
    portraits:mafia.filter(i=>i!==0).map(i=>s.public.seats[i].icon)};
}

export function nextChapterDeal(plan:Plan, last:StoryDeal):Plan {
  const seed=plan.seed===last.seed?(last.seed+0x9e3779b9)>>>0:plan.seed;
  return {...plan,seed,variation:alternateEpisode(plan.chapter,seed,last.variation)};
}

// Constrain only a story replay. Keep the exact role counts, and do this BEFORE
// history, secret team information and night powers are derived from the deal.
export function varyStoryRoles(roles:(RoleId|null)[], seats:number[], last:StoryDeal, rng:()=>number) {
  const swap=(a:number,b:number)=>{[roles[a],roles[b]]=[roles[b],roles[a]];};
  if(roles[0]===last.player) {
    const other=shuffled(seats.filter(i=>roles[i]!==last.player),rng)[0];
    if(other!=null) swap(0,other);
  }
  const mafia=seats.filter(i=>roles[i]==='mafia');
  if(mafia.length===last.mafia.length && mafia.every(i=>last.mafia.includes(i))) {
    const from=shuffled(mafia.filter(i=>i!==0),rng)[0];
    const to=shuffled(seats.filter(i=>i!==0&&roles[i]!=='mafia'),rng)[0];
    if(from!=null&&to!=null) swap(from,to);
  }
}
