import { describe,expect,it } from 'vitest';
import { createRoom, joinSeat } from '../game/engine';
import { faceHtml } from './icons';
import { currentSpeech, nextToSeat, speechHtml, tableSpace } from './table-speech';

function debate() {
  const host = joinSeat(createRoom('123456'),0,'one','첫째').state;
  const pub = joinSeat(host,1,'two','둘째').state.public;
  pub.phase = 'day';
  pub.day = 2;
  pub.botTalk = [
    {seat:1, at:500, text:'누구를 의심하나요?', key:'day:2'},
    {seat:0, at:1000, text:'저도 아직 모르겠어요.', key:'day:2'},
  ];
  return pub;
}

describe('원탁의 토론 말풍선',()=>{
  it('내 말도 AI와 같은 기록에서 가져오고 지금 말하는 얼굴만 움직인다',()=>{
    const pub=debate();
    expect(currentSpeech(pub,1200)?.line).toEqual(pub.botTalk[1]);
    expect(faceHtml(pub,pub.seats[0],0,1200)).toContain('is-talking');
    expect(faceHtml(pub,pub.seats[1],1,1200)).not.toContain('is-talking');
    pub.botTalk.push({seat:1,at:1300,text:'<답변> & 한마디',key:'day:2',obj:'잠깐!'});
    const {line}=currentSpeech(pub,1500)!;
    const html=speechHtml(line,'',true);
    expect(line.seat).toBe(1);
    expect(html).toContain('discussion');
    expect(html).toContain('is-obj');
    expect(html).toContain('&lt;답변&gt; &amp; 한마디');
  });
  it('짧은 답이 사라져도 이전의 긴 대사가 다시 올라오지 않는다',()=>{
    const pub=debate();
    pub.botTalk[0].text='긴 이야기'.repeat(30);
    const active=currentSpeech(pub,1400)!;
    expect(currentSpeech(pub,active.until-1)).toBeDefined();
    expect(currentSpeech(pub,active.until)).toBeUndefined();
  });
  it('지난 낮의 대사는 다음 날이나 투표 때 남지 않는다',()=>{
    const pub=debate();
    pub.phase='vote';
    expect(currentSpeech(pub,1100)).toBeUndefined();
    pub.phase='day';pub.day++;
    expect(currentSpeech(pub,1100)).toBeUndefined();
  });
  it('인접한 자리와 타이머를 피하고 여백이 모자라면 원탁 안쪽을 쓴다',()=>{
    const table={left:0,top:0,right:380,bottom:300};
    const seat={left:5,top:116,right:60,bottom:184};
    const above={left:0,top:30,right:120,bottom:110};
    const below={left:0,top:190,right:120,bottom:270};
    const timer={left:168,top:136,right:212,bottom:153};
    const cards=[seat,above,below];
    expect(nextToSeat(table,seat,[...cards,timer],85,40)?.tail).toBe('left');
    expect(nextToSeat(table,seat,[...cards,timer],220,60)).toBeUndefined();
    const zone=tableSpace(table,cards,timer,17,14);
    expect(190-zone.width/2).toBeGreaterThan(seat.right);
    expect(zone.top).toBeGreaterThanOrEqual(timer.bottom-timer.top);
    expect(zone.bottom-zone.top).toBeGreaterThan(45);
  });
});
