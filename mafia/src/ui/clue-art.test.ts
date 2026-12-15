import { describe, expect, it } from 'vitest';
import { createRoom,joinSeat,setSeatReady } from '../game/engine';
import { addBot } from '../game/bots';
import { startCase,investigate } from '../game/investigate';
import { makePlan,trails } from '../game/casebook';
import { clueArt,clueBoard,clueDetail } from './clue-art';
import { juniorView } from './junior-view';
import { ledgerView } from './ledger-view';

function start(level:'normal'|'easy'|'humanoid') {
  let lobby=setSeatReady(joinSeat(createRoom('123456'),0,'me','나').state,0,true).state;
  for(let i=0;i<7;i++) lobby=addBot(lobby).state;
  return startCase(lobby,{...makePlan('story',0,'20261215',85),level},1000,'id').state;
}

describe('사건 수첩의 지도와 그림',()=>{
  it('10종의 단서마다 여섯 그림과 버튼을 순서대로 연결한다',()=>{
    const art=new Set<string>();
    trails.forEach((tr,trail)=>{
      const html=clueBoard({trail,notes:[]},[],0);
      const names=tr[4].split('|');
      expect(names).toHaveLength(6);
      names.forEach((label,i)=>{
        art.add(clueArt(trail,i));
        expect(html).toContain('data-file="spot-'+i+'"');
        expect(html).toContain('<span>'+label+'</span>');
      });
      const buttons=[...html.matchAll(/data-file="spot-(\d)"/g)].map(m=>Number(m[1]));
      expect(buttons).toEqual(trail===0?[1,3,4,2,0,5]:[0,1,2,3,4,5]);
    });
    expect(art.size).toBe(60);
  });
  it('사본은 주인과 보관자를 구분하고 반복해서 물어본 진술을 한 번만 센다',()=>{
    let s=start('normal');
    const m=s.secret.mystery!, i=m.changed, j=m.witness[i], seats=s.public.seats;
    seats[i].name='주인';seats[j].name='보관자';
    const record=(v:number)=>clueDetail(s.secret.mystery!,seats,v);
    s=investigate(s,{kind:'where',seat:i},1100);
    s=investigate(s,{kind:'where',seat:i},1200);
    expect(record(m.claims[i]).match(/<li>/g)).toHaveLength(1);
    expect(record(m.truth[i])).not.toContain('주인');
    s=investigate(s,{kind:'record',seat:j},1300);
    expect(record(m.truth[i])).toContain('주인</b>의 기록');
    expect(record(m.truth[i])).toContain('보관자 보관');
  });
  it('쉬움에서는 사본을 모은 다음에만 그림을 나란히 놓는다',()=>{
    let s=start('easy');
    const m=s.secret.mystery!, i=m.changed;
    s=investigate(s,{kind:'where',seat:i},1100);
    expect(juniorView(s,i)).toContain(clueArt(m.trail,m.claims[i]));
    expect(juniorView(s,i)).not.toContain(clueArt(m.trail,m.truth[i]));
    s=investigate(s,{kind:'record',seat:m.witness[i]},1200);
    expect(juniorView(s,i)).toContain(clueArt(m.trail,m.truth[i]));
  });
  it('익명 장부에서는 중복 줄을 모두 보여 주고 배정 순서와 미수집 진술은 숨긴다',()=>{
    const s=start('humanoid'), m=s.secret.mystery!, seats=s.public.seats;
    m.ledger!.rows=[0,0,1,2,3,4];
    const board=()=>clueBoard(m,seats,0);
    const before=board(), ledger=ledgerView(s);
    expect(before).toContain('1번 · 2번');
    expect(before).toContain('단서 2개');
    for(const i of m.suspects) expect(before).not.toContain(seats[i].name);
    m.ledger!.order.reverse();
    m.changed=m.suspects.find(i=>i!==m.changed)!;
    m.claims.fill(5);m.truth.fill(5);
    expect(board()).toBe(before);
    expect(ledgerView(s)).toBe(ledger);
  });
});
