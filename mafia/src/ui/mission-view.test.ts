import { describe, expect, it } from 'vitest';
import { blankProgress } from '../game/collection';
import { awardResults, findAwards, missionBoard } from './mission-view';
import { addBot } from '../game/bots';
import { makePlan } from '../game/casebook';
import { applyRecommendation,createRoom,joinSeat,setSeatReady } from '../game/engine';
import { investigate,startCase } from '../game/investigate';
import { caseBrief,soloLobby } from './case-desk';

describe('혼자 하기 화면', () => {
  it('난이도에 맞는 인원과 선택 상태를 표시한다', () => {
    const html=soloLobby('easy','');
    expect(html).toContain('data-file="level-easy" aria-pressed="true"');
    expect(html).toContain('AI 4명과 새 사건 · 직업 뽑기');
    expect(html).toContain('하루 한 사건');
    expect(html).toContain('오늘 목표 0 / 5');
    expect(html).toContain('직업 고르기');
    expect(html).toContain('인원과 시간 설정');
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
    for(const name of ['guide','chapters','daily','board-today','board-jobs','board-awards','album','custom'])
      expect(html).toContain('data-file="'+name+'"');
  });
  it('목표 카드에는 실제로 들은 사람 수만 표시하고 정답을 미리 알리지 않는다', () => {
    let lobby=setSeatReady(joinSeat(createRoom('123456'),0,'me','나').state,0,true).state;
    for(let i=0;i<7;i++) lobby=addBot(lobby).state;
    const plan={...makePlan('quick',0,'20261215',34),goal:'saveTwo'};
    const s=startCase(applyRecommendation(lobby).state,plan,1000,'id').state;
    const m=s.secret.mystery!;
    expect(caseBrief(s)!.goal).toContain('두 번째 기적');
    expect(caseBrief(s)!.line).toContain('들은 말 0/3');
    const seen=investigate(s,{kind:'where',seat:m.changed},1200);
    expect(caseBrief(seen)!.line).toContain('들은 말 1/3');
    expect(caseBrief(seen)!.line).not.toContain('거짓말을 찾았');
    expect(caseBrief(seen)!.line).not.toContain(s.public.seats[m.changed].name);
    seen.public.phase='night';
    expect(caseBrief(seen)).toBeNull();
  });
  it('경찰이 찾은 마피아는 다음 밤 결과에 덮이지 않고, 오늘 말할 때까지 알린다', () => {
    let lobby=setSeatReady(joinSeat(createRoom('123456'),0,'me','나').state,0,true).state;
    for(let i=0;i<6;i++) lobby=addBot(lobby).state;
    const s=startCase(applyRecommendation(lobby).state,makePlan('quick',0,'20261215',34),1000,'id').state;
    const roles=s.secret.roles, before=roles.indexOf('police');
    [roles[0],roles[before]]=['police',roles[0]!];
    const bad=roles.indexOf('mafia'), good=roles.indexOf('citizen');
    s.public.phase='day';s.public.day=3;
    s.secret.investigations=[{seat:0,target:bad,mafia:true,day:2},{seat:0,target:good,mafia:false,day:3}] as typeof s.secret.investigations;
    expect(caseBrief(s)!.report).toBe(bad);
    expect(caseBrief(s)!.found).toEqual([bad]);
    expect(caseBrief(s)!.clear).toContain(good);
    s.public.botTalk=[{seat:0,to:bad,tag:'police-mafia',key:'day:3',text:'',at:1}];
    expect(caseBrief(s)!.report).toBeNull();
    // 경찰이 아니면 조사 기록이 있어도 아무것도 알리지 않는다.
    roles[0]='citizen';
    expect(caseBrief(s)!.found).toEqual([]);
  });
  it('직업과 목표를 함께 찾고 해당 도전을 바로 시작한다', () => {
    const result=findAwards('  2명   의사 ');
    expect(result.map(g=>g.id)).toContain('saveTwo');
    expect(result.every(g=>g.role==='doctor')).toBe(true);
    const html=awardResults(blankProgress(),'police',false,'두 번째 기적');
    expect(html).toContain('playgoal-saveTwo');
    expect(html).toContain('검색 결과 1개');
  });
  it('검색을 비우면 선택한 분류와 칭호 설정으로 돌아간다', () => {
    const p=blankProgress();
    p.earned.saveTwo='20261210';
    expect(awardResults(p,'doctor',true,'경찰')).not.toContain('title-saveTwo');
    expect(awardResults(p,'doctor',true,'  ')).toContain('title-saveTwo');
    expect(awardResults(p,'police',false,'')).toContain('playgoal-findTwo');
    expect(awardResults(p,'police',false,'')).not.toContain('title-saveTwo');
  });
  it('사용자 입력을 마크업으로 넣지 않고 검색 결과가 없으면 알려 준다', () => {
    const html=missionBoard('awards','doctor','police',false,'normal','"><img src=x>');
    expect(html).toContain('검색 결과 0개');
    expect(html).not.toContain('<img src=x>');
  });
});
