import { describe, expect, it } from 'vitest';
import { createRoom,joinSeat,setSeatReady,applyRecommendation,publicSnapshot } from './engine';
import { addBot,appendLine } from './bots';
import { makePlan,stories,randomFor,type Plan } from './casebook';
import { episode } from './reconstruction';
import { caseLine,statement,valueOf } from './case-talk';
import { meetings, ties, lean } from './case-links';
import { epilogue } from './case-scenes';
import { startCase,pauseCase,investigate,fastEnding } from './investigate';
import { readArchive,updateArchive } from '../sync/case-archive';
import { prepareRematch } from './rematch';

const now=1700000000000;
function lobby() {
  let state=setSeatReady(joinSeat(createRoom('123456'),0,'test','나').state,0,true).state;
  for(let i=0;i<5;i++) state=addBot(state).state;
  return applyRecommendation(state).state;
}
const room=lobby();
const game=(p:Plan=makePlan('story',0,'20261203',54))=>startCase(room,p,now,'one').state;
describe('저택의 비밀',()=>{
  it('같은 날에는 같은 배역과 증거, 새로운 판에는 다른 이름과 단서가 나온다',()=>{
    const today=makePlan('daily',0,'20261203');
    const first=game(today);
    const next=game(makePlan('daily',0,'20261203'));
    expect(first.secret.mystery).toEqual(next.secret.mystery);
    expect(first.secret.roles).toEqual(next.secret.roles);
    expect(makePlan('daily',0,'20261204').seed).not.toBe(today.seed);
    const seen=new Set<string>(), lines=new Set<string>(), combinations=new Set<string>();
    const rng=randomFor(42);
    for(let j=0;j<250;j++) {
      const s=game(makePlan('quick',0,'20261203',Math.floor(rng()*2**32)));
      const m=s.secret.mystery!;
      seen.add(m.actors.map(i=>s.public.seats[i].name).join('/'));
      expect(m.trail).toBe(m.plan.chapter);
      combinations.add(episode(m).title+'/'+m.truth[m.changed]);
      for(const seat of m.actors) {
        const a=investigate(s,{kind:'where',seat},now);
        lines.add(a.secret.mystery!.notes[0].text);
      }
    }
    expect(seen.size).toBe(250);
    expect(lines.size).toBeGreaterThan(800);
    expect(combinations.size).toBeGreaterThan(75);
  });
  it.each(stories.map((_,i)=>i))('사건 %i에 모순이 하나뿐이고 확인 전에는 비공개다',chapter=>{
    let s=game(makePlan('story',chapter,'20261203',chapter+4));
    const m=s.secret.mystery!, seat=m.changed;
    expect(m.suspects).toContain(seat);
    expect(m.actors.filter(i=>m.claims[i]!==m.truth[i])).toEqual([seat]);
    expect(new Set(m.witness.filter(Boolean)).size).toBe(5);
    expect(publicSnapshot(s)).not.toHaveProperty('mystery');
    expect(JSON.stringify(publicSnapshot(s))).not.toContain('"truth"');
    expect(m.witness[seat]).not.toBe(seat);
    const other=m.actors.find(j=>j!==seat)!;
    s=investigate(s,{kind:'where',seat},now);
    s=investigate(s,{kind:'record',seat:m.witness[other]},now+1);
    expect(investigate(s,{kind:'compare',left:0,right:1},now+2)).toBe(s);
    s=investigate(s,{kind:'where',seat:other},now+3);
    s=investigate(s,{kind:'compare',left:2,right:1},now+4);
    expect(s.secret.mystery!.mistakes).toBe(1);
    expect(investigate(s,{kind:'compare',left:1,right:2},now+4)).toBe(s);
    s=investigate(s,{kind:'record',seat:m.witness[seat]},now+5);
    s=investigate(s,{kind:'compare',left:0,right:4},now+6);
    expect(s.secret.mystery!.solved).toBe(true);
    expect(s.secret.mystery!.notes.at(-1)?.text).toContain(valueOf(m,m.truth[seat]));
    expect(statement(s.secret.mystery!,seat,2)).toContain(valueOf(m,m.truth[seat]));
    s=investigate(s,{kind:'why',seat,source:0},now+7);
    expect(s.secret.mystery!.notes.at(-1)?.text).toContain('숨겼어요');
    expect(s.secret.mystery!.notes.at(-1)?.question).toContain(s.secret.mystery!.notes[0].text);
    expect(s.public.botTalk.at(-2)?.seat).toBe(0);
    expect(s.public.botTalk.at(-1)?.seat).toBe(seat);
    expect(epilogue(s).length).toBeGreaterThan(15);
  });
  it('말을 바꾼 상대와 핀으로 저장한 토론의 대상을 기억한다',()=>{
    let s=game();
    const [seat,j,k]=s.secret.mystery!.actors;
    s=investigate(s,{kind:'support',seat},now);
    s=investigate(s,{kind:'press',seat},now+10);
    expect(s.public.botTalk.at(-1)?.text).toContain('믿겠다더니');
    expect(caseLine(s,j,()=>0)).toContain(s.public.seats[seat].name);
    expect(investigate(s,{kind:'pin',seat,text:'지어낸 이야기'},now)).toBe(s);
    s=appendLine(s,seat,now+20,{text:'그쪽 설명을 더 들어 보죠.',tag:'accuse',to:j});
    s=investigate(s,{kind:'pin',seat,text:s.public.botTalk.at(-1)!.text},now+30);
    s.public.botTalk=[];
    expect(investigate(s,{kind:'why',seat:k,source:2},now)).toBe(s);
    s=investigate(s,{kind:'why',seat,source:2},now+40);
    expect(s.public.botTalk.at(-1)?.text).toContain(s.public.seats[j].name);
    expect(investigate(s,{kind:'why',seat,source:2},now+50)).toBe(s);
  });
  it('둘의 기억을 어느 쪽부터 물어도 같은 사건을 서로 다른 시점으로 증언한다',()=>{
    const tested=new Set<string>();
    for(let seed=0;seed<20;seed++) {
      const s=game(makePlan('quick',0,'20261203',seed));
      const m=s.secret.mystery!;
      for(const i of m.actors) expect(ties(m,i)).toHaveLength(2);
      for(const [source,{a,b,event}] of meetings(m).entries()) {
        tested.add(event[0]);
        expect(lean(m,a,b)).toBe(lean(m,b,a));
        for(const [first,other] of [[a,b],[b,a]]) {
          const x=investigate(s,{kind:'link',seat:first,source},now);
          const y=investigate(x,{kind:'link',seat:other,source},now+1);
          const [left,right]=y.secret.mystery!.notes;
          expect(left.text).toContain(event[first===a?2:3]);
          expect(right.question).toContain(event[0]);
          expect(right.text).toContain(event[first===a?3:2]);
          const bystander=m.actors.find(k=>k!==a && k!==b)!;
          expect(caseLine(y,bystander,()=>0)).toContain(event[0]);
          expect(caseLine(y,first,()=>0)).toContain(event[4]);
          expect(investigate(y,{kind:'link',seat:first,source},now+2)).toBe(y);
          expect(investigate(y,{kind:'why',seat:first,source:0},now+3).public.botTalk.at(-1)?.text).toContain(event[4]);
        }
      }
    }
    expect(tested.size).toBe(12);
  });
  it('읽는 시간을 돌려주며 두 번 탭해도 한 번만 연장한다',()=>{
    const s=game();
    const end=s.public.phaseEndsAt!;
    pauseCase(s,true,now);pauseCase(s,true,now+120);
    pauseCase(s,false,now+95000);pauseCase(s,false,now+185000);
    expect(s.public.phaseEndsAt).toBe(end+95000);
  });
  it('추방 뒤 마지막 추리는 한 번, 게임을 끝내야 다음 장이 열린다',()=>{
    let s=game();
    const m=s.secret.mystery!;
    s=investigate(s,{kind:'where',seat:m.changed},now);
    s=investigate(s,{kind:'record',seat:m.witness[m.changed]},now+1);
    s=investigate(s,{kind:'compare',left:0,right:1},now+2);
    expect(fastEnding(s,now)).toBe(s);
    s.public.seats[0].alive=false;s.public.alive--;
    s=investigate(s,{kind:'guess',seat:m.changed},now+4);
    expect(investigate(s,{kind:'guess',seat:m.actors[0]},now+5)).toBe(s);
    expect(updateArchive(readArchive(),s).chapters).toEqual([]);
    s=fastEnding(s,now+6);
    expect(s.public.phase).toBe('ended');
    const archive=updateArchive(readArchive(),s);
    expect(archive.games).toBe(1);
    expect(archive.chapters).toEqual([0]);
    expect(updateArchive(archive,s)).toBe(archive);
    const restart=prepareRematch(s,'test');
    const again=startCase(restart,m.plan,now+7,'next',archive.storyDeals?.[0]).state;
    expect(again.secret.roles[0]).not.toBe(s.secret.roles[0]);
    expect(again.secret.mystery!.plan.chapter).toBe(m.plan.chapter);
    expect(episode(again.secret.mystery!).title).not.toBe(episode(m).title);
    expect(again.secret.mystery!.notes).toEqual([]);
  });
});
