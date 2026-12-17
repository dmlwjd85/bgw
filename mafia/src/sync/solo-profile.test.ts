import { afterEach, expect, it, vi } from 'vitest';
import { cast,makePlan } from '../game/casebook';
import { createSoloGame } from './local';

afterEach(()=>vi.unstubAllGlobals());

it('혼자 하기 이름은 중복 없이 저장하고 게임 중에는 고정한다',async()=>{
  const data=new Map<string,string>();
  vi.stubGlobal('localStorage',{getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v)});
  const plan={...makePlan('daily',0,'20261216',517),level:'humanoid' as const};
  const first=await createSoloGame();
  try {
    const host=first.host;
    expect(host.saveSoloName(' ')).toBeTruthy();
    expect(host.saveSoloName('가나다라')).toBeTruthy();
    const other=host.getState()!.public.seats[1].name;
    expect(host.saveSoloName(other)).toBe('');
    expect(host.getState()!.public.seats.filter(r=>r.name===other)).toHaveLength(1);
    expect(host.saveSoloName('  별하늘 ')).toBe('');
    host.startMystery(plan);
    const s=host.getState()!;
    expect(s.public.phase).toBe('day');
    expect(s.public.seats[0].name).toBe('별하늘');
    expect(host.saveSoloName('새이름')).toBeTruthy();
    expect(host.getState()!.public.seats[0].name).toBe('별하늘');
  } finally { await first.host.endGame(); first.player.destroy(); first.host.destroy(); }
  const next=await createSoloGame();
  try {
    expect(next.host.getState()!.public.seats[0].name).toBe('별하늘');
    expect(next.host.saveSoloName('나')).toBe('');
    next.host.startMystery(plan);
    const state=next.host.getState()!;
    expect(state.public.seats[0].name).toBe('나');
    const actor=state.public.seats[1].name;
    expect(cast.some(c=>c.name===actor)).toBe(true);
    state.public.phase='ended';
    state.public.winner='town';
    next.host.rematch(next.token);
    expect(next.host.saveSoloName(actor)).toBe('');
    next.host.startMystery(plan);
    const replay=next.host.getState()!;
    expect(replay.public.seats[0].name).toBe(actor);
    expect(replay.public.seats.filter(r=>r.name===actor)).toHaveLength(1);
    expect(replay.secret.roles).toEqual(state.secret.roles);
  } finally { await next.host.endGame(); next.player.destroy(); next.host.destroy(); }
});
