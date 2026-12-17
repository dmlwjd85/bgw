import { stops, banquetHours, moments } from '../game/diamond-banquet';
import type { PrivateState, PublicState } from '../game/types';
import {
  account,
  completeStop,
  parts,
  paired,
  when,
  active,
  challenge,
  compareWitnesses,
  dark,
  describe,
  disagrees,
  guest,
  last,
  marksFor,
  possible,
  proofId,
  researchable,
  testimony,
  visible,
  type Diamond,
  type FileHand,
} from '../game/diamond';
import {
  position,
  angles,
  badges,
  duties,
  events,
  hours,
  jobs,
  labels,
  rooms,
  seasons,
  skills,
  stages,
  stories,
  thiefCount,
  trait,
  traits,
} from '../game/diamond-story';
import { seatIcon } from './icons';
import { esc } from './text';
import { clueArt } from './clue-art';
import './diamond.css';

export const fileUi = () => ({
  id: -1,
  open: false,
  tab: 0,
  stage: -1,
  tool: -1,
  frame: 0,
  panel: 0,
  manual: false,
  msg: '',
  stamp: 0,
  previous: -1,
  focus: -1,
});
export type FileUi = ReturnType<typeof fileUi>;
const tabNames = ['내 카드', '조사', '증언', '단서판', '지목'];
const guides = [
  '한 번 조사하고, 내가 본 것을 말해요. 다른 사람의 증언과 단서를 비교하세요.',
  '가장 의심스러운 한 명을 지목해요. 동점자 중 물증에 딱 맞는 사람이 한 명이면 경찰이 그 사람을 심문해요.',
  '행동을 추궁하고 다른 목격자들의 말과 대조해요.',
  '지목된 사람이 물증을 내거나 증인에게 도움을 청할 수 있어요.',
  '본인을 제외한 과반이 찬성하면 체포해요. 정확히 반이면 물증에 유일하게 맞을 때만 체포해요.',
  '이번 턴의 결정을 확인하세요.',
];
const hero = (i: number) =>
  '<div class="df-still" role="img" aria-label="' +
  [
    '자정의 다이아몬드',
    '전시함에서 사라진 보석',
    '사건 기록을 살피는 탐정',
    '불이 꺼진 연회장',
    '대도 검거',
    '마지막 기차로 탈출',
  ][i] +
  '" style="background-position:' +
  (i % 2 ? 99.5 : 0.5) +
  '% ' +
  (0.7 + Math.floor(i / 2) * 49.3) +
  '%"></div>';
const name = (p: PublicState, i: number) => esc(p.seats[i]?.name ?? '손님');
const face = (p: PublicState, i: number) => '<img alt="" src="' + seatIcon(p.seats[i], i) + '">';
const btn = (action: string, value: number, label: string, cls = '') =>
  '<button type="button" data-act="df-' +
  action +
  '" data-v="' +
  value +
  '" class="' +
  cls +
  '">' +
  label +
  '</button>';
const op = (v: number, label: string, cls = '') => btn('do', v, label, cls);
const tab = (v: number, label: string, cls = '') => btn('tab', v, label, cls);
const anchor = (text: string) => '<small class="df-eyebrow">' + text + '</small>';
const pair = (a: string, b: string) => '<div class="df-pair">' + a + b + '</div>';
const hint = (s: string) => '<p class="df-hint">' + s + '</p>';
const signature = (look: number) => [0, 1, 2, 3].map((a) => trait(look, a)).join(' · ');
const canTalk = (c: Diamond) => [0, 2, 3].includes(c.stage);
const actorList = (p: PublicState, h: FileHand, base: number, include = false, all = false) => {
  return (
    '<div class="df-grid">' +
    p
      .file!.crew.filter(
        (g) =>
          (all || active(p, g.seat)) &&
          (include || g.seat !== h.seat) &&
          !(base === 160 && h.team?.includes(g.seat)),
      )
      .map((g) =>
        op(
          base + g.seat,
          face(p, g.seat) + '<span>' + name(p, g.seat) + '<small>' + jobs[g.job][0] + '</small></span>',
          'df-person',
        ),
      )
      .join('') +
    '</div>'
  );
};
export function filePicker(p: PublicState) {
  const on = p.config.caseFile === true;
  return (
    '<section class="df-picker"><b>게임 선택</b><div class="cfg-row">' +
    [false, true]
      .map(
        (x) =>
          '<button type="button" data-act="cfg-file" data-v="' +
          Number(x) +
          '" aria-pressed="' +
          (on === x) +
          '" class="' +
          (on === x ? 'is-on' : '') +
          '">' +
          (x ? '사건 파일' : '클래식') +
          '</button>',
      )
      .join('') +
    '</div>' +
    (on
      ? hero(0) +
        '<strong>01 · 자정의 다이아몬드</strong><p>4턴 안에 도둑 일당 ' +
        thiefCount(p.joined) +
        '명을 모두 잡아요. 직업과 동선은 다시 할 때 바뀌어요.</p><small>4~15명 · 최대 약 18분 · AI 참가 가능</small>'
      : '<small>사건 파일을 선택하면 다 함께 한 사건을 추리해요.</small>') +
    '</section>'
  );
}
function intro(p: PublicState) {
  const c = p.file!;
  return (
    '<div class="df-intro">' +
    hero(0) +
    anchor('사건 파일　01　·　' + c.crew.length + '인') +
    '<h1>자정의 다이아몬드</h1>' +
    (c.banquet
      ? '<p>오늘 밤 저택에 다이아가 둘 있었어요. 귀족이 빌려준 진품 하나, 주방에서 만든 설탕 장식 하나. 두 수레가 엇갈린 뒤 전시함에 놓인 건 어느 쪽이었을까요?</p>'
      : '') +
    '<p>' +
    stories[c.scenario][0] +
    ' 유리 덮개가 열렸어요. 다이아몬드가 사라졌습니다.</p>' +
    '<p>경찰이 저택을 봉쇄했어요. <b>4턴 안에 도둑 ' +
    c.count +
    '명</b>을 모두 붙잡으세요.' +
    (c.count > 1 ? ' 대도를 잡아도 공범 한 명이 탈출하면 대도 팀이 이겨요.' : '') +
    '</p>' +
    btn('open', 0, '내 직업과 행동 카드 보기', 'df-primary') +
    hint('다른 사람에게 보이지 않게 열어 주세요. 시간은 이미 흐르고 있어요.') +
    '</div>'
  );
}
function evidenceArt(part: number, value: number) {
  return part === 3
    ? hero(1)
    : clueArt(
        [2, 4, 5][part],
        [
          [0, 2],
          [0, 5],
          [3, 4],
        ][part][value],
      );
}
function secret(p: PublicState, h: FileHand) {
  const c = p.file!,
    g = guest(c, h.seat),
    job = jobs[h.incident ?? g.job],
    ally = h.thief >= 0;
  const label = ally ? ['대도', '망잡이', '운반책'][h.thief] : '시민 팀';
  const biography =
    '<div class="df-bio">' +
    face(p, h.seat) +
    '<div>' +
    anchor(label + '　·　' + (ally ? '위장 직업 ' : '능력 ') + badges[h.badge]) +
    '<h2>' +
    name(p, h.seat) +
    ' · ' +
    job[0] +
    '</h2>' +
    hint(signature(g.look)) +
    '</div></div>';
  const aim =
    ally && !h.caught
      ? '<article class="df-danger">' +
        anchor('도둑 일당 · 남몰래 완수할 임무') +
        '<h3>' +
        h.objective +
        '</h3><p>일당　' +
        h.team!.map((i, t) => ['대도', '망잡이', '운반책'][t] + ' ' + name(p, i)).join(' · ') +
        '</p>' +
        (h.ring
          ? '<p>' +
            h.ring.task +
            ' ' +
            h.ring.handoff +
            '</p>' +
            hint('현재 보석 소지자　' + name(p, h.ring.holder) + ' · 한 명만 탈출해도 일당이 이겨요.')
          : hint('4턴까지 한 명이라도 남아야 해요.')) +
        tab(
          1,
          h.power
            ? '성공 · 소동 일으키기'
            : h.canRemove
              ? '인파 속으로 유인하기'
              : h.ring && !h.ring.forged && h.team!.filter((t) => active(p, t)).length > 1
                ? '공범과 신호 주고받기'
                : '비밀 행동 보기',
        ) +
        '</article>'
      : '';
  const myCard =
    '<article>' +
    anchor(when(g) + ' · ' + job[4] + (c.banquet ? ' ' + position(g.job).view : '') + ' · 행동 카드') +
    '<h3>' +
    job[1] +
    '</h3>' +
    (c.banquet
      ? hint('이때 다른 손님이 내 행동의 일부를 봤어요. 이유는 나만 알아요.')
      : hint('정직하게 말해도 오해받을 수 있는 행동이에요.')) +
    '<p><b>내 사정</b>　' +
    job[2] +
    '</p><p><b>해명할 물건</b>　' +
    job[3] +
    '</p>' +
    hint(h.confessed ? '이 사정을 모두에게 공개했어요.' : '비밀을 지키고 팀이 승리하면 보너스 별을 받아요.') +
    '</article>';
  const memory =
    '<article class="df-memory">' +
    (c.banquet
      ? anchor(ally ? '일당이 함께 아는 장면' : '자정의 기억') +
        '<p>' +
        esc(h.glimpse!) +
        '</p>' +
        anchor('그전에 스쳐 간 두 사람')
      : '') +
    (c.banquet ? '' : anchor('나만 본 장면 · ' + angles[h.angle])) +
    '<p>' +
    esc(h.saw) +
    (h.otherView ? '</p><p>' + esc(h.otherView) : '') +
    '</p><div class="df-sight">' +
    evidenceArt(h.sign.part, h.sign.value) +
    '<p><b>' +
    account(h.sign) +
    '</b></p></div>' +
    hint('같은 내용을 본 두 사람의 증언이 일치하면 단서판에서 후보를 더 좁힐 수 있어요.') +
    tab(2, '증언하러 가기', 'df-primary') +
    '</article>';
  return (
    biography +
    (h.caught ? '<article>현장을 떠났어요. ' + tab(1, '경찰서 기록 보기') + '</article>' : '') +
    aim +
    myCard +
    memory +
    '<article>' +
    anchor('내 동선과 알리바이') +
    timeline(h.route) +
    hint('함께 있었던 시간만 증명돼요. 자정에 무엇을 했는지는 따로 확인해야 해요.') +
    '</article>' +
    tab(1, '내 능력과 현장 조사')
  );
}
const timeline = (route: string[]) =>
  '<ol class="df-timeline">' +
  route
    .map((r, i) => {
      const timed = route.length === 7 && i === 5 && /^\d{2}:\d{2} · /.test(r);
      return (
        '<li><b>' +
        (timed ? r.slice(0, 5) : (route.length === 7 ? banquetHours : hours)[i]) +
        '</b><span>' +
        esc(timed ? r.slice(8) : r) +
        '</span></li>'
      );
    })
    .join('') +
  '</ol>';
function powers(p: PublicState, h: FileHand, now: number) {
  const c = p.file!;
  if (h.thief < 0 || h.caught) return '';
  const can = c.stage === 0;
  const actions =
    h.power && can
      ? '<div class="df-grid">' +
        events
          .map((e, i) =>
            i === 5 && p.day === 4
              ? ''
              : op(152 + i, e[0] + (i === 2 ? ' · ' + rooms[h.missionRoom] : '') + '<small>' + e[1] + '</small>'),
          )
          .join('') +
        '</div>'
      : '';
  return (
    '<article class="df-danger">' +
    anchor('도둑 전용 · ' + (h.power ? '임무 성공' : h.won ? '소동 준비 완료' : '비밀 임무')) +
    '<b>' +
    h.objective +
    '</b>' +
    hint(
      '조사 중 팀이 한 턴에 한 번 소동을 일으켜요. 현장에 내 차림의 흔적이 남아요. 현장에 5명 이상이면 소동 중 시민 한 명을 유인할 수 있어요.',
    ) +
    actions +
    (can && h.canRemove && c.effect?.until && c.effect.until > now
      ? '<b>소동 중 한 사람을 인파 속으로 유인</b>' +
        actorList(p, h, 160) +
        hint('한 판에 한 번 · 보호 또는 시민 오인 체포 시 실종을 막아요.')
      : '') +
    '</article>'
  );
}
function inquiry(p: PublicState, h: FileHand, ui: FileUi, now: number) {
  const c = p.file!,
    free = h.action == null;
  const notebook =
    '<article>' +
    anchor('비공개 조사 기록') +
    (h.notes.length
      ? h.notes
          .slice()
          .reverse()
          .map((t) => '<p>' + esc(t) + '</p>')
          .join('')
      : hint('확인한 내용이 여기에 쌓여요.')) +
    (h.found && !h.caught && canTalk(c) ? op(7, '물증 공개 · ' + describe(h.found), 'df-primary') : '') +
    '</article>';
  if (h.caught)
    return (
      '<article>' +
      anchor('경찰서 기록실') +
      '<h2>사건을 다시 검토해요</h2>' +
      hint('토론과 투표는 끝났어요. 단서판에서 사람별 동선과 모순을 대조할 수 있어요.') +
      (h.thief >= 0
        ? '체포된 도둑은 결과를 기다려 주세요.'
        : h.report
          ? '익명 보고서를 전달했어요.'
          : canTalk(c)
            ? '<p>한 사람의 출입 기록과 물건을 익명으로 보낼 수 있어요. 한 판에 한 번이에요.</p>' +
              actorList(p, h, 175)
            : hint('조사와 심문 중에 익명 보고서를 보낼 수 있어요.')) +
      tab(3, '단서판에서 비교') +
      '</article>' +
      notebook
    );
  const menu = [
    ['동선 확인', 20],
    ['알리바이 확인', 35],
    ['집중 추궁', 50],
    ['한 사람 보호', 65],
    ['소지품 열람', 80],
  ] as const;
  const tools = menu.map(([title, v]) => btn('tool', v, title, ui.tool === v ? 'df-chosen' : '')).join('');
  const skill = btn('tool', 190, badges[h.badge] + ' 능력 쓰기', ui.tool === 190 ? 'df-chosen' : '');
  const roomCards =
    '<div class="df-rooms">' +
    rooms
      .map((title, i) => {
        const ruined = c.proofs.some((q) => q.room === i && c.effect?.smudge === proofId(q));
        const locked = c.effect?.kind === 2 && c.effect.room === i;
        const hot = Array.from({ length: c.count }, (_, t) => t).some((t) =>
          [0, 1, 2, 3].some(
            (a) =>
              researchable(p.day, a) &&
              c.rooms[(a + t * 2) % 6] === i &&
              !c.proofs.some((q) => q.trail === t && q.part === a),
          ),
        );
        const text =
          clueArt(1, i) +
          '<b>' +
          title +
          '</b><small>' +
          (locked ? '폐쇄' : ruined ? '기록 복구' : hot ? '현장 단서' : '방문 기록') +
          '</small>';
        return locked ? '<div>' + text + '</div>' : op(10 + i, text);
      })
      .join('') +
    '</div>';
  const focus =
    h.badge === 3
      ? Array.from({ length: c.count }, (_, i) => op(190 + i, duties[i] + ' 단서 분석')).join('')
      : actorList(p, h, 190, true);
  const selected = ui.tool >= 0 && (ui.tool === 190 ? h.skill == null : free);
  return (
    coordination(p, h) +
    powers(p, h, now) +
    (h.found || h.action != null || h.skill != null ? notebook : '') +
    (c.stage !== 0
      ? hint('조사는 매 턴 첫 단계에서 할 수 있어요.')
      : dark(c, now)
        ? hero(3) + hint('정전이 끝나면 다시 조사할 수 있어요.')
        : '<article>' +
          anchor('직업 능력 · 조사와 별도로 매 턴 1회') +
          hint(skills[h.badge]) +
          (h.skill == null ? skill : '<b>이번 턴 능력 사용 완료</b>') +
          (selected && ui.tool === 190 ? focus : '') +
          '</article>' +
          '<article>' +
          anchor('현장 조사 · 매 턴 한 가지') +
          (free
            ? '<p>방을 누르면 바로 조사해요. 아래에서 다른 행동을 고를 수도 있어요.</p>' +
              (c.banquet && stops.some((_, k) => !completeStop(c, k))
                ? '<h3>전시 기록 원본 대조</h3>' +
                  hint('한 장면의 빠진 증언 한 조각을 찾아 모두에게 알려요. 조사 한 번을 써요.') +
                  '<div class="df-grid">' +
                  stops
                    .map(([at, , label], k) => (completeStop(c, k) ? '' : op(232 + k, at + ' ' + label + ' 기록')))
                    .join('') +
                  '</div><h3>방과 사람 조사</h3>'
                : '') +
              roomCards +
              '<div class="df-grid">' +
              tools +
              '</div>' +
              (selected && ui.tool !== 190 ? actorList(p, h, ui.tool, ui.tool === 65) : '')
            : '<b>이번 턴 조사를 마쳤어요.</b>') +
          '</article>') +
    (!h.found && h.action == null && h.skill == null ? notebook : '')
  );
}
function discussion(p: PublicState, h: FileHand) {
  const c = p.file!,
    mine = h.seat,
    day = p.day,
    q = h.sign;
  const rows = c.crew.filter((g) => g.seat !== mine && active(p, g.seat));
  const prompt =
    h.asked === day && h.answer !== day && !h.confessed
      ? '<article class="df-danger"><b>내 행동을 추궁받았어요</b><p>' +
        jobs[h.incident ?? guest(c, mine).job][1] +
        '</p>' +
        op(4, '행동만 인정하기') +
        op(5, '다른 곳에 있었다고 말하기') +
        op(3, '비밀까지 털어놓기') +
        '</article>'
      : '';
  const speech =
    h.spoken !== day
      ? '<article>' +
        anchor('내 목격담 · 공개할 문장을 골라요') +
        op(0, '본 대로 말하기<small>' + account(q) + '</small>', 'df-primary') +
        op(1, '다르게 말하기<small>' + account({ ...q, value: 1 - q.value }) + '</small>') +
        '</article>'
      : h.rebut !== day
        ? op(6, '증언 정정 · ' + account({ ...q, value: 1 - (last(c, mine)?.value ?? q.value) }))
        : '';
  const more =
    h.claimedDay !== day
      ? (!h.sharedSight ? op(2, '행동 목격담 공개<small>' + esc(h.saw) + '</small>') : '') +
        (h.otherView && !h.sharedContext ? op(226, '주변 단서 공개<small>' + esc(h.otherView) + '</small>') : '')
      : '';
  const accounts = c.banquet
    ? '<article>' +
      anchor(h.ring ? '일당이 함께 아는 장면' : '나의 시점 · 자정 전후') +
      (!h.sharedMidnight
        ? op(236, '자정에 본 장면 말하기<small>' + esc(h.glimpse!) + '</small>', 'df-primary')
        : hint('자정에 본 장면을 공유했어요.')) +
      (more
        ? anchor('전시 과정 · 턴마다 하나씩') + more
        : hint(
            h.sharedContext && h.sharedSight
              ? '두 목격담을 모두 공유했어요.'
              : '나머지 목격담은 다음 턴에 공유할 수 있어요.',
          )) +
      tab(3, '단서판에서 장면 맞추기') +
      '</article>'
    : '';
  const clashes = rows.filter((g) => challenge(c, mine, g.seat));
  const counter =
    h.challenged !== day && clashes.length
      ? '<article class="df-danger">' +
        anchor('엇갈리는 증언 · 한 번 반박할 수 있어요') +
        clashes
          .map((g) => {
            const mismatch = challenge(c, mine, g.seat)!;
            return op(
              211 + g.seat,
              name(p, g.seat) +
                ' 님에게 반박하기<small>' +
                describe(mismatch.other) +
                ' ↔ ' +
                mismatch.source +
                ' · ' +
                traits[mismatch.basis.part][mismatch.basis.value] +
                '</small>',
            );
          })
          .join('') +
        '</article>'
      : '';
  const choices = rows
    .map((g) => {
      const i = g.seat,
        can = (h.markCount ?? 0) < 2 && c.marks['s' + mine] !== i;
      const support =
        h.support !== day &&
        c.lines.some((l) => l.actor === i && ['tell', 'saw', 'defend', 'answer', 'admit'].includes(l.kind));
      return (
        '<div class="df-social">' +
        face(p, i) +
        '<b>' +
        name(p, i) +
        '</b><small>의심 ' +
        marksFor(c, i) +
        '</small>' +
        (can ? op(100 + i, '의심') : '') +
        (support ? op(115 + i, '지지') : '') +
        '</div>'
      );
    })
    .join('');
  return (
    (!h.caught && canTalk(c)
      ? prompt +
        accounts +
        speech +
        counter +
        (c.banquet ? '' : more) +
        '<article>' +
        anchor('의심은 두 번 · 지지는 한 번') +
        choices +
        '</article>'
      : '') +
    '<h3>원탁에서 오간 말</h3>' +
    feed(p)
  );
}
function feed(p: PublicState, limit = 250) {
  return p
    .file!.lines.slice(-limit)
    .reverse()
    .map(
      (l) =>
        '<div class="df-talk df-' +
        l.kind +
        '">' +
        (l.actor != null ? face(p, l.actor) : '') +
        '<div>' +
        anchor(
          l.day + '턴 · ' + (l.actor != null ? name(p, l.actor) : l.kind === 'rumor' ? '확인 전' : '사건 기록'),
        ) +
        '<p>' +
        esc(l.text) +
        '</p></div></div>',
    )
    .join('');
}
function coordination(p: PublicState, h: FileHand) {
  const c = p.file!,
    ring = h.ring;
  if (!ring || h.caught || c.stage !== 0 || h.team!.filter((t) => active(p, t)).length < 2) return '';
  const lead = ring.lead === h.seat;
  if (ring.forged)
    return hint(
      c.tampered != null
        ? '사본이 퍼졌어요. 시민들이 원본을 찾기 전까지 다른 사람에게 의심을 돌리세요.'
        : '시민들이 위조한 기록을 찾아냈어요.',
    );
  const choices = stops.map((row, k) => (completeStop(c, k) ? '' : op(227 + k, row[0] + ' ' + row[2]))).join('');
  if (!choices) return '';
  return (
    '<article class="df-danger">' +
    anchor('일당끼리만 보는 신호 · 한 판에 한 번') +
    (ring.plan == null
      ? lead
        ? '<p>어느 기록을 바꿔 놓을까요? 장면을 고르면 공범에게 신호가 가요.</p><div class="df-grid">' +
          choices +
          '</div>'
        : hint(name(p, ring.lead) + ' 님이 장면을 고르면 가짜 사본을 끼워 넣을 수 있어요.')
      : '<b>' +
        name(p, ring.lead) +
        ' 님의 신호 · ' +
        stops[ring.plan][2] +
        '</b><p>바꿀 내용　' +
        ring.copy +
        '</p>' +
        (lead ? hint('다른 일당이 사본을 끼워 넣기를 기다려요.') : op(231, '이 사본을 몰래 끼워 넣기'))) +
    hint('원본 두 조각이 맞춰지면 들통나요. 그 전까지 경찰의 사진 대조가 멈춰요.') +
    '</article>'
  );
}

function reconstruction(p: PublicState, ui: FileUi) {
  const c = p.file!;
  const count = stops.filter((_, i) => completeStop(c, i)).length;
  const seen = c.lines.filter((l) => l.kind === 'midnight');
  const header = pair(
    btn('panel', 0, '사건 순서', ui.panel === 0 ? 'df-chosen' : ''),
    btn('panel', 1, '일당 추리', ui.panel === 1 ? 'df-chosen' : ''),
  );
  if (ui.panel === 1) return header;
  const stages = stops
    .map(([at, place, stage, outline], k) => {
      const link = c.lines.find((l) => l.kind === 'linked' && l.stop === k);
      const rumor = c.lines.find((l) => l.kind === 'rumor' && l.stop === k);
      const lines = c.lines.filter((l) => l.stop === k && ['saw', 'context', 'archive'].includes(l.kind));
      const [first, second] = parts(c, k);
      return (
        '<article class="df-path">' +
        anchor(at + '　·　' + place + '　·　' + stage) +
        '<h3>' +
        outline +
        '</h3>' +
        (rumor
          ? '<p class="df-pink">' + (c.tampered === k ? '확인 전　' : '위조 확인　') + esc(rumor.text) + '</p>'
          : '') +
        lines
          .map(
            (l) =>
              '<p><b>' +
              name(p, l.actor!) +
              '　' +
              (l.kind === 'archive' ? '원본 대조' : l.kind === 'saw' ? '행동 목격' : '주변 단서') +
              '</b><br>' +
              esc(l.text) +
              '</p>',
          )
          .join('') +
        (link
          ? '<p class="df-result">' + esc(link.text) + '</p>'
          : hint(
              !first && !second
                ? '아직 증언이 없어요.'
                : !first
                  ? '행동을 본 사람의 증언이 필요해요.'
                  : '다른 사람의 주변 단서를 기다려요.',
            )) +
        '</article>'
      );
    })
    .join('');
  const midnight = moments
    .map(([at, label], i) => {
      const group = seen.filter((l) => l.beat === i);
      return (
        '<article>' +
        anchor(at + ' · ' + label) +
        (group.length
          ? group.map((l) => '<p><b>' + name(p, l.actor!) + '</b>　' + esc(l.text) + '</p>').join('')
          : hint('이때 무엇을 봤나요?')) +
        '</article>'
      );
    })
    .join('');
  return (
    header +
    '<h3>다이아는 언제 사라졌을까?</h3>' +
    hint('같은 장면을 본 두 사람이 행동과 주변 단서를 나눠요. 빠진 부분은 조사에서 원본으로 확인해요.') +
    '<div class="df-path-index">' +
    stops
      .map(
        ([, , label], k) =>
          '<span class="' +
          (completeStop(c, k) ? 'df-ready' : '') +
          '">' +
          label +
          ' ' +
          (completeStop(c, k) ? '✓' : parts(c, k).filter(Boolean).length + '/2') +
          '</span>',
      )
      .join('') +
    '</div>' +
    (c.tampered != null
      ? hint(
          '출처 불명의 사본 때문에 사진 대조가 멈췄어요. ' +
            stops[c.tampered][2] +
            ' 장면에서 두 증언을 맞추거나 조사에서 원본을 찾아보세요.',
        )
      : '') +
    hint(
      '복원 ' +
        count +
        '/4 · 자정 목격 ' +
        seen.length +
        '명. 두 장면과 자정 목격담 둘을 맞추면 2턴부터 봉인을, 네 장면을 전부 맞추면 3턴부터 통로도 확인해요.',
    ) +
    '<h3>자정 전후 3분</h3>' +
    midnight +
    '<h3>보석이 연회장에 오기까지</h3>' +
    stages +
    btn('panel', 1, '일당 후보와 증언 비교하기', 'df-primary')
  );
}

function deductions(p: PublicState, ui: FileUi) {
  const header = p.file!.banquet ? reconstruction(p, ui) : '';
  if (p.file!.banquet && ui.panel === 0) return header;
  const c = p.file!,
    checked = visible(c);
  const leads = Array.from({ length: c.count }, (_, t) => {
    const evidence = checked.filter((q) => q.trail === t);
    const pool = possible(c, t),
      record = testimony(c, t),
      comparison = compareWitnesses(c, t);
    const line = [0, 1, 2, 3]
      .map((a) => {
        const clue = evidence.find((q) => q.part === a);
        return (
          '<span class="' +
          (clue ? 'df-known' : '') +
          '">' +
          (clue ? traits[a][clue.value] : labels[a] + ' ?') +
          '</span>'
        );
      })
      .join('');
    return (
      '<article>' +
      anchor(duties[t] + '　·　물증 ' + evidence.length + '/4') +
      '<div class="df-tags">' +
      line +
      '</div>' +
      '<p>물증과 맞는 사람　<b>' +
      pool.map((g) => name(p, g.seat)).join(' · ') +
      '</b></p>' +
      (comparison.consensus.length
        ? '<p class="df-known">일치한 증언까지 믿으면　' +
          (comparison.pool.map((g) => name(p, g.seat)).join(' · ') || '해당 없음') +
          '</p>'
        : '') +
      record
        .map((x) => {
          const clash = checked.some((y) => disagrees(x, y));
          const other = record.some((y) => y.actor !== x.actor && disagrees(x, y));
          return (
            '<p class="' +
            (clash || other ? 'df-pink' : '') +
            '">' +
            name(p, x.actor) +
            '　' +
            traits[x.part][x.value] +
            ' · ' +
            (clash
              ? '물증과 다름'
              : other
                ? '증언 엇갈림'
                : evidence.some((q) => q.part === x.part)
                  ? '물증과 일치'
                  : '미확인') +
            '</p>'
          );
        })
        .join('') +
      '</article>'
    );
  }).join('');
  const person = ui.focus >= 0 && c.crew.find((g) => g.seat === ui.focus);
  const records = person
    ? '<article><h3>' +
      name(p, person.seat) +
      ' · ' +
      jobs[person.job][0] +
      '</h3>' +
      hint(signature(person.look)) +
      (paired(c, person.seat)
        ? hint('이 사람의 행동과 주변 단서가 모두 나왔어요. 자정의 행적은 따로 확인하세요.')
        : '') +
      c.lines
        .filter((l) => l.actor === person.seat || l.to === person.seat)
        .map((l) => '<p>' + l.day + '턴　' + esc(l.text) + '</p>')
        .join('') +
      '</article>'
    : '';
  return (
    header +
    '<h3>누가 보석을 가져갔을까?</h3>' +
    hint(
      '현장 물증으로 먼저 좁혀요. 두 명 이상 같은 증언을 하면 따로 비교해요. 거짓으로 입을 맞췄을 수도 있어요.',
    ) +
    leads +
    '<h3>초대 명단 · 이름을 눌러 기록 보기</h3>' +
    records +
    c.crew
      .map((g) =>
        btn(
          'focus',
          g.seat,
          face(p, g.seat) +
            '<span><b>' +
            name(p, g.seat) +
            ' · ' +
            jobs[g.job][0] +
            (!active(p, g.seat) ? ' · 이탈' : '') +
            '</b><small>' +
            signature(g.look) +
            '</small></span>',
          'df-person',
        ),
      )
      .join('')
  );
}
function trial(p: PublicState, h: FileHand) {
  const c = p.file!,
    n = c.stage,
    t = c.suspect;
  const me = h.seat;
  const current = c.lines.filter((l) => l.day === p.day);
  const suspect =
    t != null
      ? '<article><div class="df-bio">' +
        face(p, t) +
        '<div>' +
        anchor('지목된 용의자') +
        '<h2>' +
        name(p, t) +
        ' · ' +
        jobs[guest(c, t).job][0] +
        '</h2></div></div>' +
        '<p>' +
        esc(c.accusation ?? '23:57　' + jobs[guest(c, t).job][1]) +
        '</p>' +
        (c.banquet
          ? c.lines
              .filter((l) => l.to === t && ['saw', 'context', 'denial'].includes(l.kind))
              .map((l) => hint(name(p, l.actor!) + ' · ' + esc(l.text)))
              .join('')
          : '') +
        current
          .filter((l) => (l.actor === t || l.to === t) && !['saw', 'context', 'nominate'].includes(l.kind))
          .slice(-4)
          .map((l) => hint(esc(l.text)))
          .join('') +
        '</article>'
      : '';
  const already =
    h.ballot != null
      ? '<article>선택 완료　<b>' +
        (n === 1 ? (h.ballot === 15 ? '보류' : name(p, h.ballot)) : h.ballot === 150 ? '체포 찬성' : '체포 반대') +
        '</b></article>'
      : '';
  let content = '';
  if (h.caught) content = tab(1, '경찰서 기록실 열기');
  else if (n === 0) content = tab(3, '단서판부터 확인하기');
  else if (n === 1) content = already || actorList(p, h, 130) + op(145, '이번에는 보류할게요');
  else if (n === 2 && t != null) {
    const questions = current.filter((l) => l.kind === 'question' && l.to === t);
    const replies =
      questions.length && h.reply !== p.day
        ? '<article>' +
          anchor('질문에 한 번 답할 수 있어요') +
          op(208, '보관함에 맡긴 물건 밝히기') +
          op(209, '나간 통로와 그 뒤의 동선 밝히기') +
          op(210, '내가 본 사람 이야기하기') +
          '</article>'
        : '';
    const ask =
      h.question === p.day
        ? hint('질문을 보냈어요.')
        : op(205, '그 행동을 설명할 물건은요?') +
          op(206, '자정이 지났을 때 어디로 갔나요?') +
          op(207, '근처에 있던 다른 사람은요?');
    content =
      me === t
        ? replies + tab(2, '내 행동을 해명하거나 증언하기', 'df-primary')
        : ask + pair(tab(3, '동선 비교'), tab(2, '증언과 지지'));
  } else if (n === 3 && t != null)
    content =
      me === t
        ? h.defense === p.day
          ? hint('변론을 마쳤어요.')
          : '<article>' +
            anchor('마지막으로 한 번만 말할 수 있어요') +
            op(146, '물증 제시 · ' + jobs[h.incident ?? guest(c, t).job][3]) +
            (active(p, h.partner) ? op(147, name(p, h.partner) + ' 님에게 증인 요청') : '') +
            (c.statements.some(
              (x) => x.actor !== t && last(c, x.actor) === x && visible(c).some((q) => disagrees(x, q)),
            )
              ? op(148, '다른 증언의 모순 지적')
              : '') +
            (!h.confessed ? op(149, '비밀 고백 · ' + jobs[h.incident ?? guest(c, t).job][2]) : '') +
            '</article>'
        : tab(2, '증언하거나 지지하기');
  else if (n === 4)
    content =
      me === t
        ? hint('본인 체포 투표에는 참여할 수 없어요.')
        : already || pair(op(150, '체포 찬성', 'df-danger'), op(151, '체포 반대', 'df-primary'));
  return (
    '<h2>' +
    stages[n] +
    '</h2>' +
    hint(guides[n]) +
    (n === 1 || n === 4 ? anchor('투표 ' + c.cast + ' / ' + (p.alive - Number(n === 4))) : '') +
    suspect +
    content +
    feed(p, 6)
  );
}
function finale(p: PublicState, ui: FileUi) {
  const c = p.file!,
    rows = c.reveal ?? [];
  const frames = [0, 1, 2, p.winner === 'town' ? 4 : 5],
    index = ui.frame;
  const captions = [
    stories[c.scenario][0] + ' 보석이 사라졌어요.',
    rows
      .filter((r) => r.thief >= 0)
      .sort((a, b) => a.thief - b.thief)
      .map((r) => name(p, r.seat) + '　' + esc(r.route.at(-2)!))
      .join(' '),
    '각자 남긴 증언과 실제 동선을 대조해 보세요.',
    esc(p.winReason),
  ];
  return (
    '<div class="df-movie" id="diamond-shot-' +
    index +
    '" data-scene-index="' +
    index +
    '">' +
    hero(frames[index]) +
    '</div>' +
    anchor('사건의 전말 · ' + (index + 1) + ' / 4') +
    '<h2>' +
    esc(p.caption) +
    '</h2><p>' +
    captions[index] +
    '</p>' +
    pair(
      btn('frame', Math.max(0, index - 1), '이전 장면'),
      btn('frame', (index + 1) % 4, index === 3 ? '처음부터' : '다음 장면', 'df-primary'),
    ) +
    (c.resolution
      ? '<article><h3>그날 밤 하나의 사건</h3>' +
        c.resolution.map((line) => '<p>' + esc(line) + '</p>').join('') +
        '</article>'
      : '') +
    '<article><h3>결정적인 순간</h3>' +
    c.finale?.map((t) => '<p>' + esc(t) + '</p>').join('') +
    '</article>' +
    '<h3>사람별 실제 행동 · 비밀 보너스 ★</h3>' +
    rows
      .map(
        (r) =>
          '<article><div class="df-bio">' +
          face(p, r.seat) +
          '<div>' +
          anchor(r.title + (r.bonus ? '　★' : '')) +
          '<h3>' +
          name(p, r.seat) +
          ' · ' +
          (r.thief >= 0 ? duties[r.thief] : badges[r.badge]) +
          '</h3></div></div>' +
          timeline(r.route) +
          hint('숨긴 사정　' + jobs[r.job][2]) +
          '<p>' +
          esc(r.saw) +
          '</p></article>',
      )
      .join('') +
    '<h3>전체 사건 기록</h3>' +
    feed(p)
  );
}
export function fileWall(p: PublicState) {
  const c = p.file!;
  if (p.phase === 'ended')
    return (
      '<div class="df tv-file">' +
      hero(p.winner === 'town' ? 4 : 5) +
      '<h2>' +
      esc(p.caption) +
      '</h2><p>' +
      esc(p.winReason) +
      '</p>' +
      (c.resolution ?? []).map((t) => hint(esc(t))).join('') +
      (c.finale ?? []).map((t) => hint(esc(t))).join('') +
      '</div>'
    );
  return (
    '<div class="df tv-file">' +
    hero(c.effect?.until ? 3 : c.stage === 0 ? 1 : 2) +
    anchor('사건 파일 01 · 자정의 다이아몬드') +
    '<h2>' +
    p.day +
    ' / 4턴　' +
    stages[c.stage] +
    '　<span data-clock></span>초</h2><p>' +
    guides[c.stage] +
    '</p>' +
    (c.suspect != null ? '<h3>용의자　' + name(p, c.suspect) + '</h3>' : '') +
    (c.stage === 1 || c.stage === 4 ? '<b>' + c.cast + '명 투표</b>' : '') +
    (c.effect?.until ? '<h3>' + events[c.effect.kind][0] + '</h3>' : '') +
    feed(p, 5) +
    '</div>'
  );
}
export function diamondHtml(p: PublicState, self: PrivateState, ui: FileUi, now: number, host: boolean) {
  const c = p.file!,
    h = self.file,
    ended = p.phase === 'ended';
  if (!h || h.id !== c.id) return '<div class="df df-shell">내 카드 확인 중…</div>';
  if (ui.id !== c.id) Object.assign(ui, fileUi(), { id: c.id });
  if (ui.stage !== c.stage) {
    ui.stage = c.stage;
    ui.tool = -1;
    ui.msg = '';
    ui.tab = c.stage === 0 ? 0 : 4;
  }
  const n = c.stage;
  const show = ended || ui.open;
  const pages = tabNames
    .map((t, i) =>
      tab(
        i,
        i === 4 ? ['진행', '지목', '심문', '변론', '투표', '결과'][n] : i === 1 && h.caught ? '기록실' : t,
        ui.tab === i ? 'df-chosen' : '',
      ),
    )
    .join('');
  const challenged = c.lines.some((l) => l.day === p.day && l.kind === 'challenge' && l.to === h.seat);
  const tip =
    !h.caught && challenged && h.rebut !== p.day && canTalk(c) && ui.tab !== 2
      ? tab(2, '내 증언에 반박이 들어왔어요 · 확인', 'df-danger')
      : !h.caught && h.asked === p.day && h.answer !== p.day && !h.confessed && canTalk(c) && ui.tab !== 2
        ? tab(2, '내 행동을 추궁받았어요 · 답하기', 'df-danger')
        : '';
  const event =
    show && c.effect?.until && c.effect.until > now
      ? '<div class="df-alert">' + anchor(events[c.effect.kind][0]) + ' ' + events[c.effect.kind][1] + '</div>'
      : '';
  const recent = c.lines
    .slice()
    .reverse()
    .find((l) => l.day === p.day && l.actor !== h.seat);
  const update =
    show && !ended && ui.tab !== 4 && ui.tab !== 2 && recent
      ? tab(2, (recent.actor == null ? '사건 기록' : name(p, recent.actor)) + '　' + esc(recent.text), 'df-news')
      : '';
  const text = ended
    ? finale(p, ui)
    : !show
      ? intro(p)
      : ui.tab === 0
        ? secret(p, h)
        : ui.tab === 1
          ? inquiry(p, h, ui, now)
          : ui.tab === 2
            ? discussion(p, h)
            : ui.tab === 3
              ? deductions(p, ui)
              : trial(p, h);
  const next =
    !h.caught && n !== 1 && n !== 4
      ? '<button data-act="agree-next">' +
        (p.nextReady?.[h.seat] ? '동의 취소' : p.config.soloLevel ? '다음으로' : '다음 동의') +
        ' ' +
        (p.nextReady ?? []).filter(Boolean).length +
        '/' +
        p.alive +
        '</button>'
      : '';
  return (
    '<div class="df df-shell' +
    (dark(c, now) ? ' df-dark' : '') +
    '"><section class="df-book">' +
    '<header>' +
    anchor('사건 파일　01') +
    '<strong>자정의 다이아몬드</strong>' +
    (ended ? '' : '<b><span data-clock></span>초</b>') +
    '</header>' +
    (ended
      ? ''
      : show
        ? '<div class="df-stage"><b>' +
          p.day +
          ' / 4턴　' +
          stages[n] +
          '</b><span>' +
          seasons[p.day - 1] +
          '</span>' +
          next +
          '</div><nav>' +
          pages +
          '</nav>'
        : '') +
    '<div class="df-scroll" data-tab="' +
    ui.tab +
    '">' +
    (ui.msg ? hint(esc(ui.msg)) : '') +
    (show && !ended
      ? event +
        tip +
        (h.caught
          ? hint('현장을 떠나 관전 중이에요.')
          : h.ring?.plan != null && !h.ring.forged && h.ring.lead !== h.seat && ui.tab !== 1 && n === 0
            ? tab(1, '공범의 신호 · ' + stops[h.ring.plan][2] + ' 기록 바꾸기', 'df-danger')
            : h.power && ui.tab !== 1 && n === 0
              ? tab(1, '임무 성공 · 비밀 행동 열기', 'df-danger')
              : '')
      : '') +
    update +
    text +
    '<footer>' +
    (!host ? '<button data-act="leave-game">방 나가기</button>' : '') +
    (show && !ended ? btn('close', 0, '화면 가리기') : '') +
    '</footer></div></section></div>'
  );
}
