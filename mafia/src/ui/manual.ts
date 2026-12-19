import type { RoomConfig } from '../game/types';
import { homeButton } from './home';
import { rolesGuideButtonHtml } from './roles-guide';
import { recommendRoles } from '../game/roles';
import { MIN_PLAYERS, SEAT_COUNT } from '../game/engine';
import { esc } from './text';

const recFull = recommendRoles(SEAT_COUNT);
const rec13 = recommendRoles(13);
const rec14 = recommendRoles(14);
const rec15 = recommendRoles(15);

/** 같은 클릭이 배경 닫기로 이어지지 않게, 연 직후 배경 탭은 무시한다. */
const BACKDROP_GRACE_MS = 450;

export class ManualSession {
  open = false;
  private ignoreBackdropUntil = 0;

  requestOpen(now = Date.now()) {
    this.open = true;
    this.ignoreBackdropUntil = now + BACKDROP_GRACE_MS;
  }

  requestClose() {
    this.open = false;
  }

  backdrop(now = Date.now()) {
    if (!this.open) return;
    if (now < this.ignoreBackdropUntil) return;
    this.open = false;
  }

  escape() {
    this.open = false;
  }
}

type GuideConfig = Pick<RoomConfig, 'classic' | 'caseFile'>;

export function manualButtonHtml(config?: GuideConfig): string {
  return `<button type="button" class="manual-open" data-act="manual" aria-label="사용 설명서">설명서</button>${config?.caseFile ? '' : rolesGuideButtonHtml(config?.classic)}`;
}

export function manualDialogHtml(config?: GuideConfig): string {
  return `<dialog class="manual-dialog" data-manual closedby="none">
    <div class="manual-sheet">
      <header class="manual-head">
        ${homeButton}<h2>마피아 하우스 사용 설명서</h2>
        <button type="button" class="tiny" data-act="manual-close" aria-label="설명서 닫기">×</button>
      </header>
      <div class="manual-body">
        ${(config?.classic ? classicGuide() : config?.caseFile ? [diamondGuide()] : sections()).join('')}
      </div>
      <button type="button" class="primary" data-act="manual-close">닫기</button>
    </div>
  </dialog>`;
}

function classicGuide() {
  return [
    block('원조 마피아 · 4~15명', `<p>방장은 TV로 보여 주거나 직접 참가할 수 있어요. 친구들은 QR 또는 네 자리 방 번호로 들어와 이름을 정하고 <strong>준비</strong>를 눌러요. 모두 준비하면 방장이 시작해요.</p>`),
    block('낮에는 토론과 투표', `<p>내 직업을 확인한 뒤 누가 수상한지 이야기해요. 의심되는 한 명에게 투표하거나 기권해요. 추방된 사람은 남은 경기를 지켜봐요.</p>`),
    block('밤에는 각자 행동', `<p>마피아는 동료와 한 명을 고르고, 경찰은 한 명을 조사해요. 의사는 자신을 포함해 한 명을 지켜요. 같은 사람은 이틀 연속 지킬 수 없어요. 시민은 마피아를 추측해 추리왕에 도전해요.</p>`),
    block('누가 이기나요?', `<p>마피아를 모두 찾으면 시민 팀이 이겨요. 마피아가 시민 팀과 수가 같아지거나 더 많아지면 마피아 팀이 이겨요.</p>`),
  ];
}

function diamondGuide() {
  return block('대도 마피아 · 사라진 다이아', `<p>친구와는 <strong>대도 마피아</strong>, 혼자서는 <strong>사라진 다이아</strong>를 골라요. 4~10명은 대도와 망잡이, 11명부터는 운반책도 있어요. <strong>4턴 안에 모두 잡아야 시민이 이겨요. 공범 한 명만 탈출해도 대도 팀 승리예요.</strong></p>
      <ol>
        <li><strong>내 카드</strong>를 열어요. 연회장에서 내가 한 행동과 그 이유, 내 말을 뒷받침할 물건을 살펴보세요. 도둑에게도 연회장 직업과 진짜 기억이 있어요.</li>
        <li><strong>증언</strong>에서 다른 사람이 한 행동이나 주변에서 본 단서를 한 턴에 하나씩 말해요. 자정에 본 장면도 공개해 보세요. 차림이나 통로에 대한 말이 엇갈리면 반박할 수 있어요.</li>
        <li><strong>단서판 → 사건 순서</strong>에서 같은 장면을 본 두 사람의 이야기를 맞춰요. 빠진 부분은 <strong>조사</strong>에서 원본을 찾아 채워요. 매 턴 조사 한 번과 직업 능력 한 번을 쓸 수 있어요.</li>
        <li>자정 목격담 두 개와 전시 장면 두 개를 모으면 2턴부터 경찰이 봉인을 대조해요. 네 장면을 다 모으면 3턴부터 통로도 확인해요. <strong>일당 추리</strong>에서 물증과 증언에 맞는 사람을 비교하세요.</li>
        <li>도둑은 한 명이 신호를 보내고 다른 한 명이 가짜 사본을 끼워 넣을 수 있어요. 그 장면을 복원할 때까지 사진 대조가 멈춰요. 비밀 임무에 성공하면 소동도 일으킬 수 있어요.</li>
        <li>가장 많이 지목된 한 명에게 질문하고 마지막 변론을 들어요. 본인을 뺀 사람 중 절반이 넘는 사람이 찬성하면 체포해요. 지목이나 체포 투표가 동점이면 공개 물증에 홀로 맞는 사람이 있을 때만 경찰이 그 사람의 심문이나 체포를 결정해요. 연행된 시민은 익명 보고서를 한 번 보낼 수 있어요.</li>
      </ol>`);
}

function sections(): string[] {
  return [
    block('방 만들기', `<p>첫 화면에서 <strong>원조 마피아</strong> 또는 <strong>대도 마피아</strong>를 누르고 <strong>TV로 보여 주기</strong>를 고르세요. 네 자리 방 번호와 QR이 나옵니다. 이 화면을 켜 둔 채 수업을 진행하세요.</p>`),
    block('입장', `<p>자기 휴대폰에서 <strong>방 들어가기</strong>를 눌러 방 번호를 넣거나 TV의 QR 코드를 찍으세요. 들어가면 자리가 정해져요.</p>`),
    block('방장 모드', `<p>방을 만들 때 방장이 어떻게 함께할지 고릅니다.</p>
    <ul>
      <li><strong>TV로 보여 주기</strong> — 교실 TV에 공개 화면을 띄우고 진행을 돕습니다. 지금까지의 방식입니다.</li>
      <li><strong>나도 같이 하기</strong> — 방장도 학생과 똑같이 한 자리에 앉아 참가합니다. 방장 기기에도 원탁과 내 화면이 뜨고, 방 번호·시작·넘어가기는 오른쪽 아래 <strong>방장 메뉴</strong> 안에 있습니다. 방장도 자리에 앉아 준비를 눌러야 시작할 수 있습니다.</li>
      <li><strong>모든 직업 보기</strong> — 누가 어떤 직업인지, 밤에 누구를 골랐는지, 누구에게 투표했는지 보는 참관 화면입니다. 왼쪽 위 <strong>마스터 보기</strong>는 방장 기기에서만 보세요. 학생이 보는 TV에 띄우지 마세요.</li>
    </ul>`),
    block('다음 단계로', `<p>낮 토론에는 기본 시간이 있지만, 살아 있는 사람의 80% 이상이 폰에서 <strong>다음 단계로</strong>를 누르면 시간이 남아도 바로 투표로 넘어갑니다. AI 참가자는 사람이 한 명이라도 누르면 곧바로 따라 동의합니다. 다시 누르면 취소됩니다. 원탁 가운데와 TV에 지금 몇 명이 동의했는지 보입니다.</p>
    <p>단계가 바뀌면 폰에서 번개가 번쩍이고 천둥소리와 진동이 울립니다. 천둥소리는 폰을 한 번 누른 뒤부터 나고, 오른쪽 위 <strong>소리 켜짐/꺼짐</strong>으로 끌 수 있습니다. 아이폰은 진동을 지원하지 않습니다.</p>
    <p><strong>연출</strong> — 밤 동안 문이 끼익 열리고 구둣발이 걷는 소리가 되풀이됩니다(방 문을 하나씩 여는 느낌). 마피아·경찰·의사가 모두 고르면 발소리가 멎고, 3초 뒤 문이 쾅 열리며 철컥 탕! 총성이 울립니다. 이때 문이 열림 → 장전 → 탕! → 쓰러진 자리 그림이 차례로 넘어가고, 투표로 누군가 떠나면 비명과 함께 끌려 나가는 그림 → 저택 문이 닫히는 그림이 나옵니다. 투표로는 살아 있는 사람의 절반 이상 표를 받아야 끌려 나갑니다. 마피아를 잡으면 "마피아 색출에 성공했습니다! 남은 마피아는 N명입니다"라고 알리고, 마피아가 아니면 "마피아는 아니었습니다"라고만 알립니다. 밤 희생자의 직업도 숨기고(게임이 끝나면 탁자 카드에 진짜 직업이 공개). 장면은 누르면 바로 닫힙니다. 낮 토론 중에는 가끔, 불규칙하게 바람이 불거나(샹들리에가 흔들림) 유령이 스쳐 가거나 창문이 덜컹이거나 접시가 깨집니다. 효과음과 장면 그림은 모두 Gemini로 만들었습니다.</p>`),
    block('자리 고르기', `<p>빈 자리를 누르면 앉습니다. 이미 앉은 자리는 고를 수 없습니다. 자리마다 아이콘이 있습니다. 대기실에서만 아이콘을 바꿀 수 있습니다.</p>`),
    block('이름 정하기', `<p>기본 이름은 1번, 2번처럼 자리 번호입니다. 대기실에서 이름 칸에 쓴 뒤 <strong>정하기</strong>를 누르세요. 입력하는 동안에는 저장하지 않습니다. Enter 키도 정하기와 같습니다. 누르면 <strong>저장 중…</strong>이 보이다가, 정해지면 <strong>정해졌어요</strong>가 나옵니다. 이름은 3글자까지이고, 다른 친구가 먼저 쓴 이름은 쓸 수 없습니다. 선생님도 TV 대기실에서 같은 단추로 고칠 수 있습니다. 게임이 시작되면 이름은 바뀌지 않습니다.</p>`),
    block('준비', `<p>자리에 앉은 학생은 <strong>준비</strong>를 눌러야 게임이 시작됩니다. 다시 누르면 <strong>준비 취소</strong>입니다. 교실 TV에는 자리마다 <strong>준비완료</strong>가 보이고, <strong>X/Y 준비</strong>로 몇 명이 준비했는지 셉니다. 앉아 있는 학생이 모두 준비하고, 최소 인원도 채워야 선생님이 <strong>시작</strong>을 누를 수 있습니다.</p>`),
    block('나가기', `<p>왼쪽 위 <strong>홈</strong>을 누르면 마피아 하우스 첫 화면으로 돌아갑니다. 방에 들어간 뒤에는 한 번 더 물어봅니다. 방장이 확인하면 방이 닫힙니다. 참가자가 확인하면 자기 자리만 비우고, 진행 중인 게임은 남은 사람끼리 계속합니다.</p>`),
    block('직업', `<ul>
      <li><strong>마피아</strong> — 밤에 “제거할 사람”을 고릅니다. 같은 편은 서로의 지목을 폰에서 바로 봅니다. 가장 많이 지목된 사람이 대상이고, 동점이면 무작위로 정합니다.</li>
      <li><strong>의사</strong> — 밤에 “지킬 사람”을 고릅니다. 바로 다음 밤에는 같은 사람을 지켜도 소용이 없습니다.</li>
      <li><strong>경찰</strong> — 밤에 “조사할 사람”을 고릅니다. 확인을 누르면 바로 “N번 · 마피아” 또는 “시민”이 같은 모양의 카드로 나옵니다.</li>
      <li><strong>변호사(선택)</strong> — 시민 편입니다. 낮 투표로 누군가 추방되려 하면 10초 동안 <strong>최후의 변론</strong>으로 그 사람을 살릴 수 있습니다. 한 판에 한 번뿐이니 마피아 같으면 그냥 두세요. 내가 추방될 때는 자기 변론도 할 수 있어요. 밤에는 시민처럼 “의심가는 사람”을 고릅니다.</li>
      <li><strong>탐정(선택)</strong> — 시민 편입니다. 밤에 두 사람을 차례로 누르고 확인하면, 둘이 <strong>같은 편인지 다른 편인지</strong>만 알려 줍니다. 누가 마피아인지는 모릅니다. 대부도 탐정은 속이지 못합니다.</li>
      <li><strong>복수의 화신(선택)</strong> — 시민 편입니다. 마을에서 사라질 때 <strong>3초</strong> 안에 한 명을 골라 함께 데려갈 수 있습니다. 데려간 사람이 마피아면 바로 알려 줍니다.</li>
      <li><strong>대부</strong> — 마피아가 3명 이상이면 그중 한 명이 저절로 대부가 됩니다. 경찰이 조사하면 <strong>시민</strong>으로 나옵니다. 같은 편 마피아는 누가 대부인지 압니다.</li>
      <li><strong>연인(선택)</strong> — 아무나 두 사람이 몰래 연인이 됩니다. 마피아와 시민이 사랑에 빠질 수도 있어요(편은 그대로). 직업 카드에서 서로를 보고, 한 명이 떠나면 다른 한 명도 슬픔에 함께 떠납니다.</li>
      <li><strong>시민</strong> — 밤에 “의심가는 사람”을 고릅니다. 맞았는지는 게임이 끝난 뒤에만 봅니다. 시민이 이기면 가장 많이 맞힌 시민이 <strong>추리왕</strong>입니다.</li>
    </ul>
    <p>게임이 시작되면 폰에 <strong>뒤집힌 직업 카드</strong>가 팝업으로 뜹니다(“아무도 모르게 확인하세요…”). 카드를 눌러 뒤집고, <strong>확인했어요</strong>를 누르면 카드가 덮입니다. 첫 낮은 이 시간을 위해 20초 더 깁니다. 그 뒤에도 아래쪽 <strong>내 직업·지령 보기</strong>로 언제든 다시 볼 수 있습니다. 옆 사람에게 보이지 않게 가리세요. <strong>화면 가리기</strong>는 아래 내 화면만 덮고, 위 원탁은 그대로 보입니다.</p>`),
    block('직업 밝히기 · 거짓말 잡기', `<ul>
      <li>낮 토론의 <strong>🎭 직업 밝히기 · 거짓말 잡기</strong>를 누르면 이번 판에 있는 직업 가운데 하나를 골라 "저 ○○예요"라고 말할 수 있습니다. <strong>거짓말이어도 됩니다.</strong> 경찰이라고 밝힐 때는 조사 결과(마피아였다·시민이었다)도 지어내 말할 수 있어요.</li>
      <li><strong>신뢰도</strong>는 50에서 시작합니다. 결정적인 모순을 짚거나 경찰 조사 결과를 공개하면 6점, 근거를 들어 의심하면 3점, 방금 해명한 사람에게 캐물으면 1점이 오릅니다. 신뢰도가 높을수록 시민 AI가 내 말을 더 믿습니다.</li>
      <li>직업을 밝힌 사람은 <strong>거짓말 잡기</strong>로 몰아붙일 수 있습니다. 이번 판에 없는 직업을 댔거나, 한 명뿐인 직업을 두 사람이 주장하거나, 말을 바꿨으면 결정적인 지적이 되어 신뢰도가 크게 오릅니다.</li>
      <li>AI도 몰리면 직업을 밝히고, 마피아 AI는 그럴듯한 직업으로 둘러대다 들키기도 합니다. 거짓말은 게임이 끝난 뒤 되감기에 "실제로는 ○○였습니다"로 나옵니다.</li>
      <li>마피아는 한 판에 한 번, 낮에 직업 카드의 <strong>🕵️ 뒷조사</strong>로 한 사람(떠난 사람도)의 진짜 직업을 몰래 알아낼 수 있어요.</li>
      <li>직업별 설명은 어느 화면에서든 <strong>직업 소개</strong>로 볼 수 있어요.</li>
    </ul>`),
    block('결선 투표·마지막 밤·저택 이벤트', `<ul>
      <li><strong>결선 투표</strong> — 1등이 3표 이상으로 동률이면, 그 사람들만 두고 다시 투표합니다. 결선에서는 가장 많이 받은 한 명이 떠나고, 또 동률이면 아무도 안 떠납니다.</li>
      <li><strong>마지막 밤 카운트다운</strong> — 시민이 한 명만 더 줄면 마피아가 이길 수 있는 낮이 되면 화면 가장자리가 붉게 뛰고 심장 소리가 빨라집니다. 투표 시간은 절반입니다.</li>
      <li><strong>저택 이벤트</strong> — 둘째 날부터 낮마다 하나가 일어날 수 있습니다. <strong>정전</strong>(가장 자주 와요): 그날은 화면이 가끔 깜빡이다가, 토론 중 갑자기 3~10초 동안 깜깜해집니다. 마피아가 2명 이상이면 어둠 속에서 모두 같은 사람을 고르는 순간 총성이 울려요. 시민은 몸짓(가만히·탁자 밑·고개 숙이기·의자 뒤)을 골라 두면 25% 확률로 피합니다. 불이 들어오고 2초 안에 움직인 마피아는 초상화에 총이 떠요. <strong>폭풍</strong>: 토론 시간이 짧아짐. <strong>만찬</strong>: 모두 한 번은 말해야 하고, 한마디도 안 하면 신뢰도가 10 깎임. 아무 일도 없는 고요한 낮도 있습니다.</li>
    </ul>`),
    block('폰 화면 보는 법', `<p>게임 중 폰은 한 화면에 둘로 나뉩니다. 위(가로로 쓰는 기기는 왼쪽)는 <strong>원탁</strong>입니다. 내 자리는 늘 맨 아래이고, 친구들이 둘러앉아 있으며, 가운데에 지금 단계와 남은 시간이 보입니다. 아래(가로면 오른쪽)는 <strong>내 화면</strong>입니다. 맨 위 <strong>지금</strong> 줄에 해야 할 일이 한 줄로 나옵니다.</p>
    <ul>
      <li>밤: 원탁에서 친구 카드를 누르면 고른 카드에 금색 테두리가 생기고, 아래 <strong>확인</strong>을 누르면 정해집니다.</li>
      <li>낮: 의심 가는 친구 카드를 누르면 <strong>내 의심</strong> 표시가 붙고, 그 친구 카드 위에 의심한 사람 수만큼 ?가 뜹니다.</li>
      <li>투표: 떠나보낼 친구 카드를 누르면 <strong>내 표</strong> 표시가 붙고 아래에 “내 표 → 이름”이 크게 보입니다. 모두 투표하면 3초 뒤 저절로 표를 엽니다.</li>
    </ul>`),
    block('인원과 직업 수', `<p>최소 ${MIN_PLAYERS}명, 최대 ${SEAT_COUNT}명입니다. 선생님이 직업 수를 직접 고칠 수 있습니다. 고치지 않으면 아래처럼 권합니다.</p>
    <ul>
      <li>12명: 마피아 3, 경찰 1, 의사 1, 시민 7</li>
      <li>13명: 마피아 ${rec13.mafia}, 경찰 ${rec13.police}, 의사 ${rec13.doctor}, 시민 ${rec13.citizen}</li>
      <li>14명: 마피아 ${rec14.mafia}, 경찰 ${rec14.police}, 의사 ${rec14.doctor}, 시민 ${rec14.citizen}</li>
      <li>15명: 마피아 ${rec15.mafia}, 경찰 ${rec15.police}, 의사 ${rec15.doctor}, 시민 ${rec15.citizen}</li>
    </ul>
    <p>마피아는 나머지보다 적어야 시작할 수 있습니다.</p>`),
    block('게임 순서', `<ol>
      <li><strong>직업 나누기</strong> — 시작하면 폰에 뒤집힌 직업 카드가 뜹니다. 눌러서 뒤집으세요. 마피아는 같은 편과 <strong>마피아 두목이 보낸 지령</strong>도 함께 봅니다.</li>
      <li><strong>낮 토론</strong> — 게임은 낮부터 시작합니다. 서로 이야기하며 테이블 위에서 의심가는 사람을 찍어 ? 마크를 붙입니다. 내 아이콘에 ?가 3개 이상이면 <strong>위험합니다! 의심을 털어 내세요.</strong> 경고가 뜹니다.</li>
      <li><strong>투표</strong> — 떠나보낼 사람을 고릅니다. 끝나면 결과가 팝업으로 뜹니다(사람별 표 수, 누가 찍었는지는 비밀).</li>
      <li><strong>밤(기본 30초)</strong> — 모든 폰이 <strong>마피아가 희생자를 물색하고 있습니다…</strong> 화면으로 덮입니다. 시민도 <strong>의심가는 사람을 고르세요</strong>가 똑같이 떠서 모두 고개를 숙이고 고르므로, 누가 마피아·경찰·의사인지 눈치챌 수 없습니다. 마피아는 없앨 사람, 경찰은 조사할 사람, 의사는 지킬 사람을 고릅니다. 의사는 마피아가 쏠 것 같은 사람을 지키고, 맞히면 그 사람이 살아납니다(자기 자신도 지킬 수 있음). 어젯밤 지킨 사람은 <strong>어제 지킴</strong>으로 막혀 이틀 연속 지킬 수 없습니다.</li>
      <li>밤이 끝나면 아침 확인 없이 바로 낮 토론입니다. <strong>밤사이 일어난 일</strong>이 팝업으로 뜨고, 확인을 눌러야 닫힙니다. 그다음 되풀이합니다.</li>
    </ol>
    <p><strong>마피아 지령</strong> — 마피아에게는 날마다 <strong>마피아 두목이 보낸 메시지</strong>로 지령이 내려옵니다(“너희 중에 배신자가 있다..”). 지령마다 <strong>이렇게 하면 성공</strong>(쉬운 조건 설명)과 <strong>힌트</strong>가 붙습니다. 투표 몰아주기·표 나누기·기권 한 명·마감 직전/시작 직후 투표·물음표 붙이기·밤 지목 맞추기 등 15가지가 섞여 나와, 여러 판을 해도 패턴을 읽기 어렵습니다. 어기면 실패 한 번, 실패가 두 번 쌓이면 <strong>러시안 룰렛</strong>이 돕니다. 모든 화면에 살아 있는 마피아 수만큼 그림자가 탁자에 앉고, 가운데에서 총이 돌다가 발사되어 마피아 한 명이 사라집니다.</p>`),
    diamondGuide(),
    block('밤과 낮', `<p>하루는 이 순서입니다.</p>
    <ol>
      <li>밤 — 눈을 감지 않습니다. TV는 “밤: 모두 각자 폰에서 고르세요”, 초시계, <strong>X/Y 완료</strong>만 보여 줍니다. 살아 있는 학생은 직업과 관계없이 같은 자리 격자에서 한 명을 고른 뒤 <strong>확인</strong>을 누릅니다. 확인이 호스트에 반영되면 같은 크기의 <strong>밤 보고</strong> 카드가 바로 뜹니다. 마피아는 “지목 완료”, 의사는 “보호 완료”, 시민은 “의심 기록 완료”, 경찰만 “N번 · 마피아” 또는 “시민”입니다. 모두 확인하거나 시간이 끝나면 아침입니다. 선생님도 <strong>넘어가기</strong>로 끝낼 수 있습니다. 밤 길이는 직업과 관계없이 같습니다.</li>
      <li>아침 — TV는 누가 사라졌는지, 또는 아무도 사라지지 않았는지만 말합니다. 마피아가 쐈는데 의사가 지켰으면 총소리와 함께 <strong>의사의 손길로 아무도 사라지지 않았습니다!</strong>가 나옵니다(누가 노려졌는지는 의사만 압니다). 누군가 사라졌으면 총소리가 나고, 그 사람의 폰은 회색이 되며 <strong>유령</strong> 안내가 뜹니다. 유령은 말할 수 없습니다. 학생 폰에는 같은 모양의 <strong>아침 보고</strong> 카드가 뜨고, 직업과 관계없이 “특이 사항 없음”입니다. 경찰 결과는 밤에 이미 봤습니다.</li>
      <li><strong>현장 증언</strong> — 두 사람이 봉투를 하나씩 집었어요. 원본을 가져간 쪽을 마피아가 보냈어요. 마피아도 같은 장면을 봤어요. 내 자리에서 본 일을 그대로 말해도, 다르게 말해도 돼요.</li>
      <li><strong>증언과 반박</strong> — 공개된 증언에 하루 한 번 근거를 묻거나 같은 특징에 대한 다른 증언으로 반박해요. 질문을 받으면 처음 말을 지키거나 정정해요. 두 말 모두 기록에 남아요.</li>
      <li><strong>복원</strong> — 원본에서 봉인, 손목 리본, 가면까지 증언을 이어 봐요. 두 사람의 차림과 봉인 무늬는 모두 달라요. 4~5명이면 원본의 봉인을 먼저 알려 줘요.</li>
      <li><strong>훼손과 확인</strong> — 마피아 팀은 한 판에 한 번 기록 한 곳을 몰래 훼손해요. 증언한 두 명이 같은 곳을 다시 확인하자고 하면 하루 한 곳의 진실이 밝혀져요.</li>
      <li><strong>장부</strong> — 믿는 특징을 눌러 의뢰인 후보를 비교해요. ?는 물에 번진 칸이라 어느 쪽도 가능해요. 내 추리는 나만 봐요. 토론 시간은 계속 흘러요.</li>
      <li>낮 — 서로 이야기합니다. 시간이 줄수록 화면이 어두워집니다. 살아 있는 학생은 다른 자리를 눌러 <strong>의심 표시</strong>(?)를 켤 수 있습니다. 한 사람당 대상은 하나이고, 같은 자리를 다시 누르면 해제되며, 다른 자리를 누르면 옮겨 갑니다. TV와 폰에는 그 사람을 의심하는 사람 수만큼 ?가 보입니다. 누가 찍었는지는 나오지 않습니다. 마을을 떠난 학생은 표시할 수 없습니다. 다음 낮이 시작되면 표시는 모두 지워집니다.</li>
      <li>투표 — 살아 있는 사람이 자기 폰에서 한 명을 고르거나 기권합니다. 누가 누구에게 표를 줬는지는 공개되지 않습니다. TV에는 <strong>X/Y 투표 완료</strong>만 보입니다. 낮의 의심 표시는 투표 중에도 그대로 보입니다. 살아 있는 모두가 표를 내면 3초 뒤 저절로 표 공개로 넘어갑니다.</li>
      <li>표 공개 — TV가 표 숫자만 하나씩 보여 줍니다.</li>
    </ol>`),
    block('투표', `<p>투표가 시작되면 원탁에서 떠나보낼 친구 카드를 누릅니다. 떠난 친구는 고를 수 없습니다. 호스트가 표를 받으면 그 카드에 <strong>내 표</strong> 금색 표시가 붙고, 아래에 <strong>내 표 → OOO</strong>(또는 기권)이 크게 보입니다. 다른 카드를 누르면 표가 바뀝니다. 모두 투표하면 3초 뒤 저절로 넘어가고, 표를 안 던진 사람이 있어도 시간이 끝나면 넘어갑니다. 화면이 멈추면 선생님이 <strong>넘어가기</strong>를 누르면 됩니다.</p>`),
    block('승리', `<ul>
      <li>마피아가 모두 사라지면 시민의 승리입니다.</li>
      <li>살아 있는 마피아 수가 나머지와 같거나 더 많으면 마피아의 승리입니다. 다만 그날 마피아 지령이 실패면 그 승리는 무효이고 시민의 승리입니다.</li>
    </ul>
    <p>마피아만 보는 지령이 있습니다. 실패가 2, 4, 6번처럼 짝수로 쌓이면 룰렛이 열려 마피아 한 명이 마을을 떠납니다.</p>`),
    block('직업 나누기', `<p>다시 하기를 해도 기기마다 지금까지 맡은 직업 수를 기억해, <strong>마피아를 적게 해 본 사람부터</strong> 마피아를 맡깁니다. 경찰·의사도 같은 방식입니다. 지난 판의 직업·같은 편·지령·의심 기록은 다시 하기 때 모두 지워집니다.</p>`),
    block('추리왕', `<p>승부가 나면 어느 쪽이 이겼든 <strong>MVP 추리왕</strong>을 뽑습니다. 밤마다 마피아를 가장 많이 맞힌 시민입니다.</p><p>시민이 밤에 고른 “의심가는 사람”이 실제 마피아면 그 밤은 맞힌 것입니다. 경찰·의사의 조사·보호는 세지 않습니다. 맞았는지는 게임이 끝나기 전에는 보여 주지 않습니다. 보여 주면 누가 마피아인지 새어 나가기 때문입니다.</p>
    <p>게임이 끝나면 TV와 모든 학생 폰에 시민마다 밤별 ✓/✗와 합계가 나옵니다. 어느 쪽이 이겼든, 맞힌 횟수가 가장 많은 시민이 <strong>MVP 추리왕</strong>입니다. 동점이면 그 학생들을 모두 추리왕으로 올립니다. 한 번도 맞히지 못한 학생은 추리왕이 될 수 없습니다. 마을을 떠난 시민도, 살아 있을 때 고른 밤만 세어 자격이 있습니다.</p>`),
    block('선생님 조작', `<ul>
      <li><strong>시작</strong> — 앉아 있는 학생이 모두 준비하고 최소 인원이 되면 게임을 엽니다. 막혀 있으면 이유가 버튼 아래에 보입니다.</li>
      <li><strong>넘어가기</strong> — 지금 밤, 아침, 낮, 투표, 표 공개, 룰렛을 그 순간에 끝냅니다. 투표 화면이 안 넘어가거나 교실이 멈추면 이 단추로 강제 진행하세요.</li>
      <li><strong>다시 하기</strong> — 결과 화면에서 방장이 누르면 같은 방에 설정, 이름, 초상화와 AI가 그대로 남습니다. 참가 중인 방장과 AI는 자동으로 준비됩니다. 나머지 참가자는 준비를 다시 눌러 주세요.</li>
      <li><strong>AI 참가자</strong> — 대기실의 <strong>컴퓨터 추가</strong>로 빈 자리에 AI를 앉힙니다. AI는 바로 준비하고, 밤에는 알아서 고르고, 낮에는 대화창과 말풍선으로 토론한 뒤 투표합니다. AI는 누가 누구를 의심했고 감쌌는지, 누구를 찍었다고 했는지 기억했다가, 그 기록과 말 바뀜·표 거짓말을 단서로 서로 따집니다. 마피아 AI는 시민인 척하지만 동료를 의심하지 않고, 캐물으면 가끔 말이 어긋납니다. 기록 창을 잘 읽으면 누가 마피아인지 추리할 수 있어, 혼자서도 AI와 겨룰 수 있습니다.</li><li><strong>AI 대사 속도</strong> — 방장 메뉴(TV 화면은 오른쪽 단추 묶음)에서 0.5·0.8·1·1.2·1.5배 가운데 고릅니다. 게임 중에도 바꿀 수 있고, 빠를수록 AI가 자주·빨리 말합니다.</li><li><strong>신뢰도</strong> — 말하기에서 대화 흐름에 딱 맞는 말을 고를수록 신뢰도 막대가 오르고(결정적 지적이면 크게), 엉뚱한 말이면 내려갑니다. 신뢰도가 높을수록 AI가 내 지목을 믿고 따라옵니다. 세 대사 중 하나는 흐름과 어긋나는 말이라 고르면 깎이고, 낮에 25초 넘게 말이 없어도 조금씩 깎입니다.</li><li><strong>마피아 난이도</strong> — 대기실에서 쉬움·보통·어려움을 고릅니다. 어려울수록 마피아 AI가 말실수를 덜 하고 잘 당황하지 않습니다.</li><li><strong>되감기</strong> — 게임이 끝나면 결과 화면에 날짜별 결정적 순간과 거짓말의 진실이 진짜 직업과 함께 나옵니다.</li><li><strong>나를 찍은 사람</strong> — 투표가 끝나면 투표 결과 팝업과 기록 창에 나를 찍은 사람의 이름이 나에게만 보입니다.</li><li><strong>말하기(낮 토론 채팅)</strong> — 낮에는 내 화면 아래 <strong>말하기</strong>에 대사 세 가지가 뜹니다. 하나를 누르면 그 말이 대화에 올라가고 AI가 대답합니다. 한 번 말하면 5초 뒤에 다시 말할 수 있습니다. 대사는 상황에 따라 바뀝니다(의심·맞장구·반대·해명·질문·캐묻기). 경찰은 조사 결과를 밝히는 대사가 함께 나옵니다.</li><li><strong>방 닫기</strong> — 방장이 방을 닫으면 모두 나가게 됩니다. 한 번 더 물은 뒤 방을 통째로 지우고 처음 화면으로 돌아갑니다. 학생 폰에는 <strong>방이 닫혔어요</strong>가 보입니다. 방장 화면에서 뒤로 가기를 눌러 떠나도 똑같이 방이 없어집니다. 새로고침이나 화면 잠금은 방을 그대로 둡니다.</li><li><strong>자동으로 방 닫기</strong> — 학생과 방장 모두 <strong>20분 동안 아무것도 누르지 않으면</strong> 방이 저절로 닫힙니다(AI의 말과 자동 진행은 세지 않음). 방장 기기가 꺼져 있어도, 다른 방장이 방을 열거나 <strong>진행 중인 방</strong> 화면을 열면 20분 넘게 반응이 없는 방을 대신 지웁니다.</li><li><strong>진행 중인 방</strong> — 첫 화면의 <strong>방 관리 · 비밀번호</strong>에서 지금 열린 방의 코드·단계·사람 수·마지막 반응 시각과 정리까지 남은 시간을 실시간으로 봅니다. <strong>입장</strong>을 누르면 그 방으로 들어갑니다.</li><li><strong>나가기(학생)</strong> — 내 화면 단추 묶음의 <strong>나가기</strong>를 누르면 처음 화면으로 돌아갑니다. 게임 중이면 나는 방에서 완전히 빠지고(자리·표·물음표가 모두 지워짐) 게임은 남은 사람끼리 계속됩니다. 대기실에서는 자리가 비워집니다. 방장 기기가 응답하지 않아도 바로 처음 화면으로 나옵니다.</li>
      <li>대기실에서 학생을 <strong>빼기</strong>할 수 있고, 직업 수와 시간을 바꿀 수 있습니다.</li>
    </ul>`),
    block('알아 두면 좋은 것', `<ul>
      <li>선생님 화면(TV)을 끄거나 새로고침하지 마세요. 켜 둔 채 두면 시간이 저절로 흘러갑니다.</li>
      <li>실수로 새로고침해도 같은 브라우저면 방이 복원됩니다. 학생도 같은 기기로 다시 열면 자기 자리에 돌아갑니다.</li>
      <li>학생은 직업을 소리 내어 말하지 마세요. 마을을 떠난 친구의 관전 화면도 큰 소리로 읽지 마세요. 밤에는 눈을 감지 않고 모두가 같은 화면을 만지므로, 누가 폰을 만지는지만 보고 직업을 짐작하지 마세요.</li>
      <li>최대 ${esc(String(SEAT_COUNT))}명, 권장 ${SEAT_COUNT}명이면 마피아 ${recFull.mafia}, 경찰 ${recFull.police}, 의사 ${recFull.doctor}, 시민 ${recFull.citizen}입니다.</li>
    </ul>`),
  ];
}

function block(title: string, html: string): string {
  return `<section><h3>${esc(title)}</h3>${html}</section>`;
}

export function openManual(root: HTMLElement) {
  const dialog = root.querySelector<HTMLDialogElement>('[data-manual]');
  if (!dialog) return;
  if (typeof dialog.showModal === 'function') {
    if (!dialog.open) dialog.showModal();
  } else dialog.setAttribute('open', '');
}

export function closeManual(root: HTMLElement) {
  const dialog = root.querySelector<HTMLDialogElement>('[data-manual]');
  if (!dialog) return;
  if (typeof dialog.close === 'function') {
    if (dialog.open) dialog.close();
  } else dialog.removeAttribute('open');
}

/** 호스트가 innerHTML을 다시 그린 뒤에도, 열려 있던 설명서를 다시 연다. */
export function syncManualDialog(root: HTMLElement, session: ManualSession) {
  const dialog = root.querySelector<HTMLDialogElement>('[data-manual]');
  if (!dialog) return;
  if (session.open) openManual(root);
  else closeManual(root);
  if (dialog.dataset.manualBound === '1') return;
  dialog.dataset.manualBound = '1';
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    event.stopPropagation();
    session.backdrop();
    if (!session.open) closeManual(root);
  });
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    session.escape();
    closeManual(root);
  });
}
