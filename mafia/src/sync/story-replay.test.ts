import { afterEach, describe, expect, it, vi } from 'vitest';
import { makePlan,stories } from '../game/casebook';
import { publicSnapshot } from '../game/engine';
import { episodeIndex } from '../game/reconstruction';
import { levelKeys,levels } from '../game/solo-level';
import { completedStory, type StoryDeal } from '../game/story-deal';
import type { GameState } from '../game/types';
import { readArchive,recordEnd } from './case-archive';
import { createSoloGame } from './local';

function finish(s:GameState) {
  s.public.phase='ended';
  s.public.winner='town';
}
function expectNewDeal(s:GameState,last:StoryDeal) {
  const m=s.secret.mystery!;
  expect(s.public.phase).toBe('day');
  expect(m.plan.seed).not.toBe(last.seed);
  expect(episodeIndex(m.plan)).not.toBe(last.variation);
  expect(m.notes).toEqual([]);
  expect(s.secret.roles[0]).not.toBe(last.player);
  const mafia=s.secret.roles.flatMap((r,i)=>r==='mafia'?[i]:[]);
  expect(mafia).toHaveLength(s.public.config.mafia);
  expect(mafia).not.toEqual(last.mafia);
  for(const i of mafia.filter(Boolean)) expect(last.portraits).not.toContain(s.public.seats[i].icon);
  expect(JSON.stringify(publicSnapshot(s))).not.toMatch(/"storyDeals"|"openingHistory"|"mystery"/);
}
afterEach(()=>vi.unstubAllGlobals());
describe('이야기 다시 하기',()=>{
  it.each(levelKeys)('%s에서 10개 장의 결말과 장 선택 메뉴가 모두 새 배역을 준다',async level=>{
    const {host,player,token}=await createSoloGame();
    try {
      for(const chapter of stories.keys()) {
        const plan={...makePlan('story',chapter,'20261216',chapter+9),level,goal:'story'};
        host.startMystery(plan);
        const first=host.getState()!;
        expect(completedStory(first)).toBeUndefined();
        finish(first);
        await host.retryMystery();
        const again=host.getState()!;
        expectNewDeal(again,completedStory(first)!);
        expect(again.secret.mystery!.plan).toMatchObject({chapter,level,goal:'story',mode:'story'});
        expect(again.secret.mystery!.suspects).toHaveLength(levels[level].suspects);
        expect(!!again.secret.mystery!.ledger).toBe(['hard','humanoid'].includes(level));
        finish(again);
        host.rematch(token);
        host.startMystery(plan);
        const selected=host.getState()!;
        expectNewDeal(selected,completedStory(again)!);
        finish(selected);
        host.rematch(token);
      }
    } finally { await host.endGame(); player.destroy(); host.destroy(); }
  });
  it('다른 장을 거쳐 앱을 다시 열어도 직전 배역을 기억하고 오늘의 사건과 직업 도전은 유지한다',async()=>{
    const data=new Map<string,string>();
    vi.stubGlobal('localStorage',{getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v)});
    const plan={...makePlan('story',0,'20261216',835),level:'humanoid' as const};
    const one=await createSoloGame();
    let last:StoryDeal;
    try {
      for(const chapter of [0,1]){
        one.host.startMystery({...plan,chapter});
        const s=one.host.getState()!;
        recordEnd(s);
        expect(readArchive().storyDeals?.[chapter]).toBeUndefined();
        finish(s);
        recordEnd(s);
        one.host.rematch(one.token);
      }
      last=readArchive().storyDeals![0];
      expect(readArchive().games).toBe(2);
    } finally {await one.host.endGame(); one.player.destroy(); one.host.destroy();}
    const {host,player,token}=await createSoloGame();
    try {
      host.startMystery(plan);
      expectNewDeal(host.getState()!,last);
      finish(host.getState()!);
      host.rematch(token);
      for(const fixed of [makePlan('daily',0,'20261216'),{...makePlan('quick'),goal:'doctorWin'}]) {
        host.startMystery(fixed);
        const first=host.getState()!;
        finish(first);
        await host.retryMystery();
        const replay=host.getState()!;
        expect(replay.secret.mystery!.plan).toEqual(first.secret.mystery!.plan);
        expect(replay.secret.roles).toEqual(first.secret.roles);
        if(fixed.goal) expect(replay.secret.roles[0]).toBe('doctor');
        finish(replay);
        host.rematch(token);
      }
    } finally {await host.endGame(); player.destroy(); host.destroy();}
  });
});
