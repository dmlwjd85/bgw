import { recommendRoles } from '../game/roles';
import { MIN_PLAYERS, SEAT_COUNT } from '../game/engine';
import { esc } from './text';

const recFull = recommendRoles(SEAT_COUNT);
const rec13 = recommendRoles(13);
const rec14 = recommendRoles(14);
const rec15 = recommendRoles(15);

export function manualButtonHtml(): string {
  return `<button type="button" class="manual-open" data-act="manual" aria-label="사용 설명서">설명서</button>`;
}

export function manualDialogHtml(): string {
  return `<dialog class="manual-dialog" data-manual>
    <form method="dialog" class="manual-sheet">
      <header class="manual-head">
        <h2>우리 반 마피아 사용 설명서</h2>
        <button type="submit" class="tiny" value="close" aria-label="설명서 닫기">닫기</button>
      </header>
      <div class="manual-body">
        ${sections().join('')}
      </div>
      <button type="submit" class="primary" value="close">닫기</button>
    </form>
  </dialog>`;
}

function sections(): string[] {
  return [
    block('방 만들기', `<p>선생님이 교실 TV에서 <strong>교실 화면</strong>을 연 다음 <strong>방 만들기</strong>를 누릅니다. 네 자리 방 코드와 QR이 나옵니다. 이 화면을 켜 둔 채 수업을 진행하세요.</p>`),
    block('입장', `<p>학생은 자기 폰에서 <strong>학생 입장</strong>을 누르고 방 코드를 입력하거나, TV의 QR을 찍습니다. 같은 방에 들어오면 자리를 고를 수 있습니다.</p>`),
    block('자리 고르기', `<p>빈 자리를 누르면 앉습니다. 이미 앉은 자리는 고를 수 없습니다. 자리마다 아이콘이 있습니다. 대기실에서만 아이콘을 바꿀 수 있습니다.</p>`),
    block('이름 정하기', `<p>기본 이름은 1번, 2번처럼 자리 번호입니다. 대기실에서 이름 칸에 쓴 뒤 <strong>정하기</strong>를 누르세요. 입력하는 동안에는 저장하지 않습니다. Enter 키도 정하기와 같습니다. 이름은 8글자까지이고, 다른 친구가 먼저 쓴 이름은 쓸 수 없습니다. 선생님도 TV 대기실에서 같은 단추로 고칠 수 있습니다. 게임이 시작되면 이름은 바뀌지 않습니다.</p>`),
    block('직업', `<ul>
      <li><strong>마피아</strong> — 밤에 한 명을 지목합니다. 같은 편은 서로의 지목을 봅니다.</li>
      <li><strong>의사</strong> — 밤에 한 명을 지킵니다. 바로 다음 밤에는 같은 사람을 지키지 못합니다.</li>
      <li><strong>경찰</strong> — 밤에 한 명을 조사해 마피아인지 아닌지만 자기 화면에서 압니다.</li>
      <li><strong>주민</strong> — 밤 능력은 없습니다. 낮의 이야기와 투표로 마을을 지킵니다.</li>
    </ul>
    <p>직업 카드는 자기 기기에서 길게 눌러야 보입니다. 옆 사람에게 보이지 않게 가리세요. <strong>화면 가리기</strong>로 화면을 검게 덮을 수 있습니다.</p>`),
    block('인원과 직업 수', `<p>최소 ${MIN_PLAYERS}명, 최대 ${SEAT_COUNT}명입니다. 선생님이 직업 수를 직접 고칠 수 있습니다. 고치지 않으면 아래처럼 권합니다.</p>
    <ul>
      <li>12명: 마피아 3, 경찰 1, 의사 1, 주민 7</li>
      <li>13명: 마피아 ${rec13.mafia}, 경찰 ${rec13.police}, 의사 ${rec13.doctor}, 주민 ${rec13.citizen}</li>
      <li>14명: 마피아 ${rec14.mafia}, 경찰 ${rec14.police}, 의사 ${rec14.doctor}, 주민 ${rec14.citizen}</li>
      <li>15명: 마피아 ${rec15.mafia}, 경찰 ${rec15.police}, 의사 ${rec15.doctor}, 주민 ${rec15.citizen}</li>
    </ul>
    <p>마피아는 나머지보다 적어야 시작할 수 있습니다.</p>`),
    block('밤과 낮', `<p>하루는 이 순서입니다.</p>
    <ol>
      <li>밤 — TV가 “모두 눈을 감으세요”, “마피아가 눈을 뜹니다”, “의사가 눈을 뜹니다”, “경찰이 눈을 뜹니다”를 차례로 보여 줍니다. 그 직업이 없어도 같은 시간만큼 기다립니다.</li>
      <li>아침 — 누가 사라졌는지, 또는 아무도 사라지지 않았는지를 말합니다.</li>
      <li>낮 — 서로 이야기합니다. 시간이 줄수록 화면이 어두워집니다.</li>
      <li>투표 — 살아 있는 사람이 자기 폰에서 한 명을 고릅니다. 누가 누구에게 표를 줬는지는 공개되지 않습니다.</li>
      <li>표 공개 — TV가 표 숫자만 하나씩 보여 줍니다.</li>
    </ol>`),
    block('투표', `<p>투표가 시작되면 학생 폰에 “누구를 지목할까요”와 살아 있는 친구 단추가 뜹니다. 죽은 친구와 빈 자리는 고를 수 없습니다. 표를 안 던진 사람이 있어도 시간이 끝나면 넘어갑니다. 화면이 멈추면 선생님이 <strong>넘어가기</strong>를 누르면 됩니다.</p>`),
    block('승리', `<ul>
      <li>마피아가 모두 사라지면 시민의 승리입니다.</li>
      <li>살아 있는 마피아 수가 나머지와 같거나 더 많으면 마피아의 승리입니다. 다만 그날 마피아 지령이 실패면 그 승리는 무효이고 시민의 승리입니다.</li>
    </ul>
    <p>마피아만 보는 지령이 있습니다. 실패가 2, 4, 6번처럼 짝수로 쌓이면 룰렛이 열려 마피아 한 명이 마을을 떠납니다.</p>`),
    block('선생님 조작', `<ul>
      <li><strong>시작</strong> — 앉아 있는 학생으로 게임을 엽니다.</li>
      <li><strong>넘어가기</strong> — 지금 밤 자막, 아침, 낮, 투표, 표 공개, 룰렛을 그 순간에 끝냅니다. 투표 화면이 안 넘어가거나 교실이 멈추면 이 단추로 강제 진행하세요.</li>
      <li><strong>다시 하기</strong> — 게임이 끝나면 이름과 아이콘을 유지한 채 대기실로 돌아갑니다.</li>
      <li>대기실에서 학생을 <strong>빼기</strong>할 수 있고, 직업 수와 시간을 바꿀 수 있습니다.</li>
    </ul>`),
    block('알아 두면 좋은 것', `<ul>
      <li>선생님 화면(TV)을 끄거나 새로고침하지 마세요. 켜 둔 채 두면 시간이 저절로 흘러갑니다.</li>
      <li>실수로 새로고침해도 같은 브라우저면 방이 복원됩니다. 학생도 같은 기기로 다시 열면 자기 자리에 돌아갑니다.</li>
      <li>학생은 직업을 소리 내어 말하지 마세요. 마을을 떠난 친구의 관전 화면도 큰 소리로 읽지 마세요.</li>
      <li>최대 ${esc(String(SEAT_COUNT))}명, 권장 ${SEAT_COUNT}명이면 마피아 ${recFull.mafia}, 경찰 ${recFull.police}, 의사 ${recFull.doctor}, 주민 ${recFull.citizen}입니다.</li>
    </ul>`),
  ];
}

function block(title: string, html: string): string {
  return `<section><h3>${esc(title)}</h3>${html}</section>`;
}

export function openManual(root: HTMLElement) {
  const dialog = root.querySelector<HTMLDialogElement>('[data-manual]');
  if (!dialog) return;
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
}

export function closeManual(root: HTMLElement) {
  const dialog = root.querySelector<HTMLDialogElement>('[data-manual]');
  if (!dialog) return;
  if (typeof dialog.close === 'function') dialog.close();
  else dialog.removeAttribute('open');
}
