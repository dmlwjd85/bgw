import { localDate, stories } from './casebook';
import { roleName, type RoleId } from './roles';
import { levelKeys, levels } from './solo-level';
import type { Facts } from './mission-facts';

export const occupations:RoleId[]=['doctor','police','citizen','detective','lawyer','avenger','mafia'];
export const groups={case:'사건 수첩',table:'한 판 도전',story:'이야기',level:'난이도',collection:'꾸준한 도전'};
export type Category=RoleId|keyof typeof groups;
export function groupName(key:Category) {
  return Object.hasOwn(groups,key)?groups[key as keyof typeof groups]:roleName(key as RoleId);
}
export interface Goal {
  id:string; name:string; text:string; group:Category; role?:RoleId;
  // Best single round vs lifetime total. A failed attempt cannot clear the best.
  total?:string; target:number; score?:(f:Facts)=>number;
}
export const goals:Goal[]=[];
const dailyPools:Goal[][]=[[],[],[]];
function add(group:Category,id:string,name:string,text:string,check:(f:Facts)=>unknown,target=1,pool?:number) {
  const role=occupations.find(r=>group===r);
  const g:Goal={group,id,name,text,target,role,score:f=>role&&role!==f.role?0:Number(check(f)??0)};
  goals.push(g);
  if(pool!=null) dailyPools[pool].push(g);
}
for(const r of occupations) {
  const name=roleName(r);
  add(r,r+'Finish',name+'의 첫날',name+' 역할로 한 판 마치기',()=>true);
  add(r,r+'Alive','끝까지 남은 '+name,'마지막까지 살아남기',f=>f.alive);
  add(r,r+'Win',name+'의 승리','우리 팀 승리하기',f=>f.won);
  add(r,r+'Case',name+'의 수첩','사건의 거짓말 찾아내기',f=>f.solved);
  add(r,r+'Complete','완벽한 '+name,'사건을 풀고 살아서 이기기',f=>f.solved&&f.alive&&f.won);
}
add('doctor','save','새벽의 손길','마피아가 노린 사람 1명 살리기',f=>f.saves);
add('doctor','saveTwo','두 번째 기적','서로 다른 2명 살리기 · 나도 포함',f=>f.rescued,2);
add('doctor','saveOthers','두 사람의 은인','나를 빼고 서로 다른 2명 살리기',f=>f.others,2);
add('doctor','doctorSelf','나도 소중해','나를 노린 밤에 스스로 살기',f=>f.selfSave);
add('doctor','doctorFirst','첫 당직','첫날 밤에 한 명 살리기',f=>f.firstSave);
add('doctor','doctorOfficer','공조 수사','경찰을 살리기',f=>f.savedOfficer);
add('doctor','doctorChain','잠들지 않는 밤','이틀 밤 연속으로 살리기',f=>f.backToBack);
add('doctor','doctorRounds','회진','서로 다른 3명에게 유효한 보호 사용하기',f=>f.protected,3);
add('doctor','doctorWinSave','하얀 가운','한 명 이상 살리고 함께 승리하기',f=>f.saves>0&&f.won);
add('police','find','첫 단서','밤 조사로 마피아 1명 찾기',f=>f.found);
add('police','findTwo','일망타진','밤 조사로 서로 다른 마피아 2명 찾기',f=>f.found,2);
add('police','findFirst','번뜩이는 눈','첫날 밤에 마피아 찾아내기',f=>f.firstHit);
add('police','checkTwo','두 장의 보고서','서로 다른 2명 조사하기',f=>f.checks,2);
add('police','checkThree','거리의 눈','서로 다른 3명 조사하기',f=>f.checks,3);
add('police','bothChecks','흑백의 기록','마피아와 시민 쪽 조사 결과를 모두 받기',f=>f.checkedBoth);
add('police','officerProof','증거가 말한다','조사로 찾은 마피아를 직접 투표해 추방하기',f=>f.confirmed);
add('police','officerWin','믿음직한 경찰','마피아를 찾아내고 승리하기',f=>f.found>0&&f.won);
add('citizen','guess','감이 왔어','밤에 마피아 1명 맞히기',f=>f.guessed);
add('citizen','guessTwo','숨은 조력자','밤에 서로 다른 마피아 2명 맞히기',f=>f.guessed,2);
add('citizen','guessFirst','첫인상','첫날 밤에 마피아 맞히기',f=>f.firstGuess);
add('citizen','guessTwice','예리한 눈','밤에 마피아 두 번 맞히기',f=>f.guesses,2);
add('citizen','guessOut','예상 적중','밤에 맞힌 마피아를 직접 투표해 추방하기',f=>f.guessedOut);
add('citizen','king','오늘의 추리왕','시민 추리왕 되기',f=>f.king);
add('detective','pair','둘만의 비밀','한 쌍의 편을 비교하기',f=>f.pairs);
add('detective','same','뜻밖의 동료','같은 편인 두 사람 찾기',f=>f.same);
add('detective','different','엇갈린 운명','다른 편인 두 사람 찾기',f=>f.different);
add('detective','bothPairs','두 갈래 길','같은 편과 다른 편을 모두 확인하기',f=>f.same&&f.different);
add('detective','cross','연결 고리','한 사람을 기준으로 같은 편과 다른 편 찾기',f=>f.cross);
add('detective','pairFour','네 사람의 관계','총 4명의 편을 대조하기',f=>f.paired,4);
add('lawyer','defense','기회를 한 번 더','최후의 변론으로 추방 막기',f=>f.defended);
add('lawyer','myDefense','직접 변론','나를 변호해 살아남기',f=>f.defendedMe);
add('lawyer','friendDefense','친구의 변호인','다른 시민 편의 추방 막기',f=>f.defendedAlly);
add('lawyer','liveDefense','약속을 지켜요','변호한 다른 시민 편이 끝까지 살아남기',f=>f.defendedSurvivor);
add('lawyer','winDefense','마지막 한마디','변론을 쓰고 승리하기',f=>f.won&&f.defended);
add('avenger','choice','마지막 선택','떠날 때 한 사람을 선택하기',f=>f.avenged);
add('avenger','avenged','마지막 반전','마지막 선택으로 마피아 맞히기',f=>f.revengeHit);
add('avenger','avengedWin','반전의 주인공','마지막 선택으로 마피아를 맞히고 승리하기',f=>f.revengeHit&&f.won);
add('avenger','liar','남긴 단서','사건을 풀고 마지막 선택으로 거짓말한 사람 고르기',f=>f.solved&&f.targetLiar);
add('avenger','avengedOut','투표 뒤의 반전','투표로 떠나면서 마피아 맞히기',f=>f.votedOut&&f.revengeHit);
add('mafia','dig','비밀 서랍','직접 뒷조사하기',f=>f.dig);
add('mafia','quiet','그림자','한 표도 받지 않고 살아서 이기기',f=>f.voteFree&&f.alive&&f.won);
add('mafia','trust','완벽한 연기','신뢰도 60 이상으로 살아서 이기기',f=>f.won&&f.alive&&f.trust>=60);
add('mafia','partners','환상의 짝꿍','다른 마피아와 함께 살아서 이기기',f=>f.won&&f.alive&&f.partner);
add('mafia','alone','최후의 한 사람','동료가 떠난 뒤 혼자 남아 이기기',f=>f.partners&&!f.partner&&f.alive&&f.won);
add('mafia','cover','태연한 얼굴','뒷조사 없이 사건을 풀고 이기기',f=>!f.dig&&f.solved&&f.won);

add('table','finish','저택의 손님','한 판 끝까지 해 보기',()=>true,1,0);
add('table','vote','한 표의 무게','투표에서 한 사람 고르기',f=>f.votes,1,0);
add('table','second','다시 뜬 해','둘째 날까지 진행하기',f=>f.days>=2,1,0);
add('table','rounds','또 다른 하루','한 판에서 서로 다른 날에 두 번 투표하기',f=>f.voteDays,2,0);
add('case','listen','귀 기울이기','서로 다른 2명의 진술 모으기',f=>f.statements,2,0);
add('case','notebook','꼼꼼한 기록','수첩에 기록 3개 남기기',f=>f.notes,3,0);
add('case','solve','첫 번째 모순','사건의 거짓말을 찾아내기',f=>f.solved,1,1);
add('case','dayOne','당일 해결','첫날에 사건 풀기',f=>f.dayOne,1,1);
add('case','clean','빈틈없는 추리','잘못 지적하지 않고 사건 해결하기',f=>f.clean,1,1);
add('case','all','전원 출석','모든 후보의 진술 모으기',f=>f.witnesses,1,1);
add('case','allSolve','끝까지 듣기','모든 후보의 진술을 모으고 사건 풀기',f=>f.witnesses&&f.solved,1,1);
add('case','pin','책갈피','토론에서 다른 사람의 말 저장하기',f=>f.pins,1,1);
add('table','win','승리의 아침','우리 팀이 이기기',f=>f.won,1,2);
add('table','alive','마지막 손님','끝까지 살아남기',f=>f.alive,1,2);
add('table','twice','두 번의 선택','한 판에서 두 번 투표하기',f=>f.votes,2,2);
add('table','daily','오늘의 해결사','오늘의 사건에서 거짓말 찾기',f=>f.daily&&f.solved,1,2);
add('table','goal','나의 임무','기본 직업 목표 이루기',f=>f.unveiled,1,2);
add('table','story','책 속으로','이야기 모드에서 사건 하나 풀기',f=>f.story&&f.solved,1,2);

add('case','why','다시 물을게요','세 사람에게 말한 이유 묻기',f=>f.questions,3);
add('case','interview','모두의 생각','세 사람에게 누가 의심되는지 묻기',f=>f.suspicions,3);
add('case','file','기록 보관소','사본 세 사람분 모으기',f=>f.records,3);
add('case','friends','따뜻한 말','두 사람에게 믿는다고 말하기',f=>f.support,2);
add('case','press','날카로운 질문','두 사람에게 숨긴 게 있는지 묻기',f=>f.pressure,2);
add('case','follow','기억의 열쇠','저장해 둔 말을 다시 묻기',f=>f.revisited);
add('case','storyBoth','양쪽 이야기','같은 사연을 두 사람에게 듣기',f=>f.twoSides);
add('case','web','인연의 그물','사람들의 관계를 네 번 묻기',f=>f.links,4);
add('case','yesterday','어제의 약속','두 사람에게 지난 투표 묻기',f=>f.voteQuestions,2);
add('case','days','이어지는 추리','서로 다른 날에 수첩 기록 남기기',f=>f.differentDays,2);
add('case','ledger','사라진 이름','장부 복원하기',f=>f.ledger);
add('case','ledgerClean','정확한 복원','장부를 한 번에 맞히기',f=>f.ledger&&f.clean);
add('table','hit','결정적인 한 표','시민 편으로 마피아에게 투표해 추방하기',f=>f.caught);
add('table','twoOut','연속 검거','시민 편으로 마피아 두 명에게 투표해 추방하기',f=>f.exposed,2);
add('table','first','첫날의 결단','시민 편으로 첫날 투표해 마피아 추방하기',f=>f.caughtFirst);
add('table','steady','흔들리지 않는 표','시민 편으로 두 번 이상 마피아에게만 투표하기',f=>f.carefulVote);
add('table','runoff','다시 한 표','결선 투표에서 한 사람 고르기',f=>f.runoff);
add('table','comeback','아슬아슬','한 번에 두 표 이상 받고도 끝까지 살아남기',f=>f.closeCall);
add('table','final','눈을 감아도','떠난 뒤 마지막 추리로 마피아 맞히기',f=>f.accurateFinal);
add('table','clear','만장일치의 신뢰','한 표도 받지 않고 살아남아 승리하기',f=>f.voteFree&&f.alive&&f.won);
add('table','custom','나만의 규칙','자유 설정에서 승리하기',f=>f.custom&&f.won);
add('table','double','두 가지 비밀','기본 직업 목표와 사건 해결을 한 판에 해내기',f=>f.unveiled&&f.solved);
add('table','triple','저택의 주인공','기본 직업 목표를 이루고 사건을 풀고 승리하기',f=>f.unveiled&&f.solved&&f.won);
for(const k of levelKeys) {
  const label=levels[k].name;
  add('level',k+'Solve',label+' 해결사',label+'에서 사건 풀기',f=>f.level===k&&f.solved);
  add('level',k+'Win',label+' 승자',label+'에서 승리하기',f=>f.level===k&&f.won);
  add('level',k+'Perfect',label+'의 달인',label+'에서 잘못 지적하지 않고 사건을 풀고 살아서 이기기',
    f=>f.level===k&&f.clean&&f.alive&&f.won);
}
stories.forEach(([name],i)=>{
  add('story','chapter'+i,name+'의 비밀','이야기 '+(i+1)+'장 해결하기',f=>f.story&&f.chapter===i&&f.solved);
  add('story','master'+i,name+'의 명수','이야기 '+(i+1)+'장에서 실수 없이 사건을 풀고 이기기',f=>f.story&&f.chapter===i&&f.clean&&f.won);
});

function series(key:string,label:string,text:string,targets:number[],group:Category='collection') {
  targets.forEach((target,i)=>goals.push({id:key+'_'+target,group,name:label+' '+['Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ','Ⅵ'][i],
    text:text.replace('#',String(target)),target,total:key}));
}
for (const r of occupations) {
  const name=roleName(r);
  series(r+'Plays',name+' 전문가',name+' 역할로 #판 마치기',[3,10,30],r);
  series(r+'Wins',name+' 대가',name+' 역할로 #판 승리하기',[3,10,25],r);
}
series('games','저택의 단골','#판 마치기',[5,15,30,60,100,250]);
series('wins','승부사','#승 모으기',[5,15,30,60,100]);
series('solves','사건 해결사','사건 #번 해결하기',[5,10,30,60,100]);
series('perfect','빈틈없는 기록','잘못 지적하지 않고 사건 #번 해결하기',[5,15,50]);
series('missionWins','임무 전문가','기본 직업 목표 #번 달성하기',[5,20,50]);
series('notes','저택의 기록관','수첩 기록 #개 모으기',[25,100,300,1000]);
series('questions','질문의 달인','말한 이유를 물은 사람 #명 쌓기',[5,20,50]);
series('pins','기억 수집가','대화 #번 저장하기',[5,20,50]);
series('exposed','시민의 힘','내 표로 마피아 #명 추방하기',[3,10,30]);
series('saves','밤을 지키는 손','의사로 사람 #번 살리기',[3,10,25,50],'doctor');
series('found','마피아 추적자','경찰 조사로 마피아 #명 찾기',[3,10,25,50],'police');
series('guesses','감 좋은 시민','밤에 마피아 #번 맞히기',[3,10,25],'citizen');
series('pairs','관계 분석가','탐정으로 #쌍 확인하기',[5,15,40],'detective');
series('defended','설득의 달인','변호사로 추방 #번 막기',[3,10,20],'lawyer');
series('revengeHit','끝까지 추리','마지막 선택으로 마피아 #번 맞히기',[3,10,20],'avenger');
series('dig','비밀 수집가','마피아로 뒷조사 #번 하기',[3,10,20],'mafia');
series('roles','여러 얼굴','#가지 직업으로 한 판씩 마치기',[3,5,7]);
series('roleWins','천의 얼굴','#가지 직업으로 승리하기',[3,5,7]);
series('streak','매일 만나요','#일 연속 한 판 이상 마치기',[2,3,7,14,30]);
series('dailies','오늘도 성공','일일 미션 #개 달성하기',[5,15,50,100,250]);
series('fullDays','하루의 완성','일일 미션을 모두 마친 날 #일 모으기',[1,3,7,15,30]);
series('chapters','저택의 탐험가','서로 다른 이야기 #장 해결하기',[3,5,10],'story');
export const catalogue=new Map(goals.map(g=>[g.id,g]));
export const goalById=(id?:string)=>id?catalogue.get(id):undefined;
export const MISSION_BOTS=7;
export const dayNumber=(date:string)=>Date.UTC(+date.slice(0,4),+date.slice(4,6)-1,+date.slice(6))/86400000;
// Rotate the two occupations independently of the puzzle seed. The job board
// only offers single-round tasks that work on all four difficulty settings.
export function dailyGoals(date=localDate()) {
  const d=dayNumber(date);
  const week=Math.floor(d/occupations.length);
  const jobs=[0,1+week%(occupations.length-1)].map((offset,i)=>{
    const r=occupations[(d+offset)%occupations.length];
    const choices=goals.filter(g=>g.role===r && !g.id.endsWith('Complete'));
    return choices[(week+i*3)%choices.length];
  });
  // Offset each rotation by the previous pool's cycle so the same tasks
  // do not always turn up together. The three groups have 216 combinations.
  let stride=1;
  const common=dailyPools.map((pool,i)=>{
    const item=pool[(d+(i?Math.floor(d/stride):0)+i*2)%pool.length];
    stride*=pool.length;
    return item;
  });
  return [...common,...jobs];
}
