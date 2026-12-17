import './studio.css';
import { type Move, type Position, type Color, colorOf, startPosition } from './engine';
import { Game } from './game';
import { facing, jName, formations, startJanggi, pass } from './janggi';
import { apply, check, side, square, label, legal, moveLabel, result, same } from './table';
import { chapters, chessLessons, jChapters, janggiLessons, puzzle, solution } from './lessons';
import { CLASSIC_SPRITE_SVG, pieceSvg, is3dId } from './pieces';
import { loadSettings, loadGame } from './store';
import { freshImport } from './stale';
import type { Scene3D, Theme3DId } from './scene3d';
import { Reader } from './reader';
import { advice, immediateTask, illegalReason, ruleFor, quickPick, type Tip } from './coach';
import { playSfx, unlockAudio } from './audio';
import { voiceNote, voiceBusy, readOut, toggleVoice, voiceOn, silence, readPref, preference } from './voice';

const j = location.hash === '#janggi';
const course = j ? janggiLessons : chessLessons;
const groups = j ? jChapters : chapters;
const root = document.querySelector<HTMLElement>('#app')!;
const settings = loadSettings();
const prefix = 'bgw-' + (j ? 'janggi' : 'chess') + '-school-v1-';
const reader = new Reader();
const art = import.meta.env.BASE_URL + 'janggi/';
const paths = ['배우기', '한 수씩 연습', '관전'];
const human = '둘이 두기';
const levels = [human, '쉬움', '보통', '어려움'];
type Mode = 'study' | 'practice' | 'watch' | 'setup' | 'match';
let mode: Mode = j ? 'setup' : 'study';
let scene: Scene3D | undefined;
let syllabus = false,
  showHint = false,
  done = false,
  thinking = false,
  playing = false,
  replay = false,
  compare = false;
let lesson = 0,
  progress: number[] = [],
  ply = 0,
  speed = 3400,
  level = 1,
  cho = 2,
  han = 2,
  mySide: Color = 'w';
let history: Position[] = [],
  moves: Move[] = [],
  tips: Tip[] = [];
let selected = -1,
  query: Move[] = [];
let tip: Tip | undefined, temporary: Tip | undefined, guide: Move | undefined;
let end = '',
  epoch = 0,
  timer = 0;
let hangul = readPref(prefix + 'labels', true),
  coaching = readPref('bgw-janggi-coach', true);
let saved: JSave | undefined;
let arranging = false;
let animated: Move | undefined;
let lastMode: Mode | undefined;
let lastLesson = -1;
interface JSave {
  cho: number;
  han: number;
  level: number;
  mySide: Color;
  moves: [number, number][];
}
function save(key: string, data: unknown) {
  try {
    localStorage.setItem(prefix + key, JSON.stringify(data));
  } catch {
    /* playable without storage */
  }
}
function load(key: string) {
  try {
    return JSON.parse(localStorage.getItem(prefix + key) ?? 'null');
  } catch {
    return null;
  }
}
const validId = (v: number) => Number.isInteger(v) && v >= 0 && v < course.length;
const validChoice = (v: number) => Number.isInteger(v) && v >= 0 && v < 4;
const prior = load('progress');
if (Array.isArray(prior?.done)) progress = Array.from(new Set<number>(prior.done.filter(validId)));
if (validId(prior?.lesson)) lesson = prior.lesson;
const stored = load('match');
if (
  j &&
  stored &&
  [stored.cho, stored.han, stored.level].every(validChoice) &&
  ['w', 'b'].includes(stored.mySide) &&
  Array.isArray(stored.moves) &&
  stored.moves.length <= 1500
)
  saved = stored;
let record: Move[] = [];
if (!j) {
  const list = (loadGame() as { moves?: string[] } | null)?.moves;
  if (
    Array.isArray(list) &&
    list.length <= 1500 &&
    list.every((m) => typeof m === 'string' && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(m))
  )
    record = Game.fromUci(list)?.moves ?? [];
}
const pos = () => history[ply];
const gameStart = () => (j ? startJanggi(cho, han) : startPosition());
const lessonSteps = () => {
  const [, , ...steps] = course[lesson];
  return steps;
};
const expected = () => (mode === 'study' && !done ? solution(pos(), lessonSteps()[ply]) : undefined);
const blackStep = () => mode === 'study' && !done && pos().turn === 'b';
const pausedPractice = () => mode === 'practice' && pos().turn === 'b' && !end;
const computer = () => mode === 'match' && level > 0 && pos().turn !== mySide && !end;
const interactive = () =>
  !syllabus &&
  !done &&
  !end &&
  !compare &&
  !query.length &&
  mode !== 'setup' &&
  mode !== 'watch' &&
  !blackStep() &&
  !pausedPractice() &&
  !computer();
const currentTip = () => temporary ?? tip;
const voiceText = () => {
  if (query.length) return '어떤 말로 바꿀까요? 퀸, 룩, 비숍, 나이트 중에서 골라요.';
  if (compare && tip?.alternative)
    return (
      '다른 길도 있어요. ' +
      moveLabel(history[ply - 1], tip.alternative) +
      '. ' +
      advice(history[ply - 1], tip.alternative).text
    );
  const t = currentTip();
  const prefix =
    mode === 'study' || !ply || temporary
      ? ''
      : side(history[ply - 1]) + ' 수. ' + moveLabel(history[ply - 1], moves[ply - 1]) + '. ';
  return t ? prefix + t.title + '. ' + t.text : '';
};
const announce = () => {
  if (voiceText()) readOut(voiceText());
};
function stop() {
  window.clearTimeout(timer);
  epoch++;
  reader.stop();
  thinking = false;
  silence();
}
function persistMatch() {
  if (mode !== 'match') return;
  saved = { cho, han, level, mySide, moves: moves.map((m) => [m.from, m.to]) };
  save('match', saved);
}
function savedMoves() {
  if (!saved) return [];
  let p = startJanggi(saved.cho, saved.han);
  const verified: Move[] = [];
  for (const pair of saved.moves) {
    if (!Array.isArray(pair)) return [];
    const [from, to] = pair;
    const m =
      from === -1 && to === -1 && !check(p) ? pass(p) : legal(p).find((a) => a.from === from && a.to === to);
    if (!m) return [];
    verified.push(m);
    p = apply(p, m);
  }
  return verified;
}
function resetBoard(initial: Position) {
  history = [initial];
  moves = [];
  tips = [];
  ply = 0;
  end = '';
  done = false;
  query = [];
  showHint = false;
  compare = false;
  tip = temporary = guide = undefined;
  selected = -1;
}
function start(to: Mode, resume = false) {
  stop();
  arranging = false;
  mode = to;
  syllabus = false;
  playing = false;
  replay = resume && mode === 'watch';
  if (j && resume && saved) ({ level, cho, han, mySide } = saved);
  resetBoard(mode === 'study' ? puzzle(j, course[lesson][1]) : gameStart());
  if (mode === 'study') {
    save('progress', { lesson, done: progress });
    tip = { title: course[lesson][0], text: lessonSteps()[0][1] };
  } else if (mode === 'setup') {
    tip = { title: '첫 차림을 골라요', text: '양쪽 마와 상의 자리를 정해요. 청록색 초가 먼저 둬요.' };
  } else {
    if (resume) {
      moves = j ? savedMoves() : record.slice();
      for (const m of moves) history.push(apply(history.at(-1)!, m));
      if (mode === 'match') {
        ply = moves.length;
        end = result(pos(), history, moves);
      }
    }
    if (mode === 'watch') {
      playing = true;
      tip = {
        title: replay ? '내 대국 다시 보기' : '컴퓨터끼리 한 판',
        text: '말이 움직일 때마다 이유를 살펴봐요. 언제든 멈추고 앞뒤로 돌려 볼 수 있어요.',
      };
    } else
      tip = end
        ? { title: '대국이 끝났어요', text: end }
        : { title: mode === 'practice' ? '천천히 한 수씩' : '대국 시작', text: immediateTask(pos()) };
  }
  render();
  if (mode !== 'watch') announce();
  if (playing) schedule(650);
  if (computer()) void autoMove();
}
function notice(title: string, text: string, tone: Tip['tone'] = 'info') {
  temporary = { title, text, tone };
  render();
  announce();
}
function hint() {
  if (!interactive()) return;
  const stamp = epoch,
    p = pos();
  const goal = expected();
  if (goal) {
    guide = goal;
    showHint = true;
    selected = goal.from;
    const step = lessonSteps()[ply];
    notice('여기를 봐요', (step[3] ?? ruleFor(p, goal.piece)) + ' ' + moveLabel(p, goal) + ' 순서로 눌러요.');
    return;
  }
  if (thinking) return;
  thinking = true;
  render();
  void reader.read(p).then((read) => {
    if (stamp !== epoch || p !== pos()) return;
    thinking = false;
    const m = read?.best ?? quickPick(p);
    if (!m || m.from < 0) {
      notice('한 수 쉬기', '움직일 말이 없으면 한 수 쉴 수 있어요.');
      return;
    }
    guide = m;
    selected = m.from;
    showHint = true;
    notice('이런 수는 어때요?', moveLabel(p, m) + ' · ' + advice(p, m).text);
  });
}
function append(m: Move) {
  const p = pos(),
    next = apply(p, m);
  animated = m;
  history.splice(ply + 1, history.length, next);
  moves.splice(ply, moves.length, m);
  tips.length = ply;
  ply++;
  selected = -1;
  guide = temporary = undefined;
  showHint = compare = false;
  query = [];
  if (mode !== 'study') end = result(next, history, moves);
  playSfx(
    end ? 'end' : check(next) ? 'check' : m.captured ? 'capture' : m.promo ? 'promote' : 'move',
    settings.sound,
  );
}
function teach(m: Move) {
  const goal = expected()!;
  const steps = lessonSteps(),
    step = steps[ply];
  if (!same(m, goal)) {
    const actual = advice(pos(), m);
    selected = m.from;
    query = [];
    notice('갈 수 있는 곳이에요', actual.text + ' 이번 미션은 달라요. ' + step[1], 'care');
    return;
  }
  append(m);
  done = ply >= steps.length;
  if (done) {
    if (!progress.includes(lesson)) progress.push(lesson);
    save('progress', { lesson: Math.min(course.length - 1, lesson + 1), done: progress });
  }
  tip = {
    title: done ? '해냈어요!' : step[1] ? '잘했어요!' : '상대가 이렇게 뒀어요',
    text: step[2] + (!done && !blackStep() ? ' ' + steps[ply][1] : ''),
    tone: step[1] ? 'nice' : 'info',
  };
  render();
  announce();
}
async function review(i: number, stamp: number, auto: boolean) {
  const p = history[i],
    m = moves[i],
    next = history[i + 1];
  if (!m) return;
  const needs = () => mode !== 'match' || coaching;
  if (needs() && !tips[i]) {
    const before = await reader.read(p);
    if (stamp !== epoch) return;
    const after = end ? null : await reader.read(next);
    if (stamp !== epoch || i + 1 !== ply) return;
    tips[i] = advice(p, m, before, after);
    if (!before) tips[i].title = tips[i].tone === 'care' ? tips[i].title : '판에서 보이는 점';
  }
  if (stamp !== epoch || i + 1 !== ply) return;
  const t = tips[i];
  if (mode === 'watch' && (end || (replay && ply === moves.length))) playing = false;
  tip = needs() && t ? { ...t } : undefined;
  if (tip && mode === 'practice' && next.turn === 'w' && tip.tone === 'nice') tip.title = '상대가 둔 수예요';
  if (tip && mode === 'match' && level > 0 && next.turn === mySide)
    tip.title = tip.tone === 'care' ? '상대가 기회를 줬어요' : '상대의 수를 살펴봐요';
  if (tip && mode === 'watch' && tip.tone === 'nice') tip.title = side(p) + '의 좋은 수';
  if (tip?.alternative && mode === 'match' && level > 0 && next.turn !== mySide)
    tip.text += ' 그때는 ' + moveLabel(p, tip.alternative) + ' 수도 있었어요.';
  if (mode === 'practice' && next.turn === 'w' && tip && !end) tip.text += ' ' + immediateTask(next);
  if (end) tip = { title: '대국이 끝났어요', text: end };
  if (!needs() && !end)
    tip = {
      title: side(pos()) + ' 차례',
      text: check(pos()) ? '장군을 먼저 풀어 주세요.' : '다음에 움직일 말을 골라 주세요.',
    };
  thinking = false;
  if (selected < 0 && !query.length) {
    render();
    if (needs()) announce();
  }
  if (auto && playing) schedule();
}
function play(m: Move) {
  if (mode === 'study') {
    teach(m);
    return;
  }
  const p = pos();
  const stamp = ++epoch;
  silence();
  append(m);
  persistMatch();
  tip = { title: moveLabel(p, m), text: end || advice(p, m).text };
  if (mode === 'match' && !coaching)
    tip = { title: side(pos()) + ' 차례', text: end || '다음에 움직일 말을 골라 주세요.' };
  thinking = mode !== 'match' || coaching;
  render();
  void review(ply - 1, stamp, false).then(() => {
    const reply = () => {
      if (epoch !== stamp || !computer()) return;
      if (document.hidden || (voiceOn() && voiceBusy())) {
        timer = window.setTimeout(reply, 450);
        return;
      }
      void autoMove();
    };
    if (epoch === stamp && computer()) timer = window.setTimeout(reply, coaching ? 1450 : 450);
  });
}
function schedule(delay = speed) {
  window.clearTimeout(timer);
  if (!playing || end) return;
  if (replay && ply === moves.length) {
    playing = false;
    render();
    return;
  }
  timer = window.setTimeout(() => {
    if (document.hidden || (voiceOn() && voiceBusy())) {
      schedule(500);
      return;
    }
    void watchStep(1);
  }, delay);
}
async function autoMove() {
  const p = pos(),
    stamp = epoch;
  if (end || thinking) return;
  thinking = true;
  render();
  const strength = mode === 'match' ? level : mode === 'practice' ? 1 : 3;
  const read = await reader.read(p, j ? strength + 1 : 3);
  if (epoch !== stamp || p !== pos()) return;
  const all = legal(p);
  let m = read?.best ?? quickPick(p, all);
  // Weaker sparring partners sometimes overlook a tactic. The instructor still analyses it.
  if (
    all.length &&
    ((strength === 1 && Math.random() < 0.52) ||
      (strength === 2 && Math.random() < 0.13) ||
      (mode === 'watch' && ply < 5 && Math.random() < 0.45))
  ) {
    const options = all.filter((a) => !a.promo || a.promo === 'q');
    m = options[Math.floor(Math.random() * options.length)];
  }
  if (!m && j && !check(p)) m = pass(p);
  thinking = false;
  if (!m) {
    end = result(p, history, moves);
    render();
    return;
  }
  if (mode === 'watch') {
    append(m);
    tip = { title: moveLabel(p, m), text: advice(p, m).text };
    render();
    await review(ply - 1, stamp, true);
  } else play(m);
}
function pauseWatch() {
  playing = false;
  stop();
}
async function watchStep(dir: number) {
  if (thinking) return;
  const stamp = epoch;
  if (dir > 0 && ply === moves.length) {
    if (replay || end) {
      pauseWatch();
      render();
      return;
    }
    await autoMove();
    return;
  }
  ply = Math.max(0, ply + dir);
  end = ply === moves.length ? result(pos(), history, moves) : '';
  temporary = undefined;
  if (!ply) {
    tip = { title: '처음 자리', text: '앞으로 한 수씩 다시 보세요.' };
    render();
    return;
  }
  playSfx('move', settings.sound);
  tip = tips[ply - 1] ?? {
    title: moveLabel(history[ply - 1], moves[ply - 1]),
    text: '한 수의 뜻을 살펴보고 있어요.',
  };
  thinking = true;
  render();
  animateToken(moves[dir < 0 ? ply : ply - 1], dir < 0);
  await review(ply - 1, stamp, true);
}
function undo() {
  if (!ply) return;
  stop();
  const count = mode === 'match' && level === 0 ? 1 : pos().turn === (mode === 'practice' ? 'w' : mySide) ? 2 : 1;
  ply = Math.max(0, ply - count);
  history.length = ply + 1;
  moves.length = ply;
  tips.length = ply;
  end = '';
  selected = -1;
  guide = undefined;
  showHint = compare = false;
  temporary = undefined;
  query = [];
  tip = { title: '다시 해 볼까요?', text: immediateTask(pos()) };
  persistMatch();
  render();
  announce();
  if (computer()) void autoMove();
}
function select(q: number, from = -1) {
  if (!interactive()) return;
  const p = pos(),
    token = p.board[q],
    own = token && colorOf(token) === p.turn;
  if (from >= 0) selected = from;
  if (selected >= 0 && selected !== q && (!own || from >= 0)) {
    const dest = legal(p).filter((m) => m.from === selected && m.to === q);
    if (!dest.length) {
      notice('이동할 수 없어요', illegalReason(p, selected, q), 'care');
      return;
    }
    if (dest.length > 1) {
      query = dest;
      render();
      announce();
      return;
    }
    play(dest[0]);
    return;
  }
  selected = own && (selected !== q || (showHint && guide?.from === q)) ? q : -1;
  temporary = undefined;
  if (selected >= 0) {
    playSfx('select', settings.sound);
    const can = legal(p).some((m) => m.from === selected);
    const expectedPiece = expected();
    if (!can) notice('지금은 갈 곳이 없어요', check(p) ? immediateTask(p) : ruleFor(p, token), 'care');
    else if (expectedPiece && q !== expectedPiece.from)
      notice(
        label(p, token) + '의 움직임',
        ruleFor(p, token) + ' 지금은 ' + label(p, expectedPiece.piece) + ' 차례예요.',
      );
    else if (mode === 'study')
      notice(
        course[lesson][0],
        lessonSteps()[ply][1] +
          ' ' +
          (p.board[expectedPiece!.to] ? '잡을 수 있는 말에 테두리가 보여요.' : '작은 점은 갈 수 있는 곳이에요.'),
      );
    else if (mode === 'practice') notice(label(p, token) + '의 움직임', ruleFor(p, token));
    else render();
  } else if (!own && token) notice('상대의 말이에요', side(p) + ' 말을 먼저 눌러 주세요.');
  else render();
}
const button = (action: string, text: string, cls = '', disabled = false) =>
  `<button type="button" data-go="${action}" class="${cls}" ${disabled ? 'disabled' : ''}>${text}</button>`;
const pair = (...buttons: string[]) => '<div class="duo">' + buttons.join('') + '</div>';
const highlight = (m?: Move) => (m ? '<strong>' + moveLabel(pos(), m) + '</strong>' : '');
function man(token: string) {
  if (!token) return '';
  const id = colorOf(token) + token.toLowerCase();
  if (!j) return scene ? '' : pieceSvg(token);
  const flip = mode === 'match' && !level && colorOf(token) === 'b';
  return `<span class="stone ${id} ${flip ? 'face' : ''}"><img alt="" draggable="false" src="${art}${id}.webp" />${hangul ? `<span>${jName[token]}</span>` : ''}</span>`;
}
function board() {
  const p = compare ? history[ply - 1] : pos();
  const size = j ? 9 : 8,
    rows = j ? 10 : 8;
  const last = compare ? undefined : moves[ply - 1];
  const checked = check(p) ? p.board.indexOf(p.turn === 'w' ? 'K' : 'k') : -1;
  const hintMove = compare ? tip?.alternative : showHint ? guide : undefined;
  const initial = mode === 'study' && !done && !blackStep() && lesson < 5 ? expected()?.from : -1;
  const dest = new Set(
    selected < 0
      ? []
      : legal(p)
          .filter((m) => m.from === selected)
          .map((m) => m.to),
  );
  const reverse = mode === 'match' && level > 0 && mySide === 'b';
  let body = '';
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < size; col++) {
      const q = reverse ? row * size + size - 1 - col : (rows - 1 - row) * size + col;
      const token = p.board[q];
      const name = square(p, q);
      const cls = ['cell', j ? 'intersection' : (row + col) % 2 ? 'dk' : 'lt'];
      if (last && (last.from === q || last.to === q)) cls.push('last');
      if (q === selected) cls.push('sel');
      if (q === checked) cls.push('check');
      if (dest.has(q)) cls.push(token ? 'cap-t' : 'mv-t');
      if (q === hintMove?.from || (initial === q && selected < 0)) cls.push('guide-from');
      if (q === hintMove?.to) cls.push('guide-to');
      const nameBadge =
        !j && hangul && token ? `<span class="piece-word ${colorOf(token)}">${label(p, token)}</span>` : '';
      const axes = j
        ? mode === 'study' || mode === 'practice' || mode === 'watch' || coaching
          ? '<i class="j-index">' + name + '</i>'
          : ''
        : (col ? '' : '<i class="co rk">' + (8 - row) + '</i>') +
          (row === 7 ? '<i class="co fl">' + name[0] + '</i>' : '');
      body += `<button type="button" data-at="${q}" aria-label="${name}${token ? ' ' + side(p, colorOf(token)) + ' ' + label(p, token) : ''}" class="${cls.join(' ')}" style="--hue:${180 + col * 9 + row * 8}">${axes}${man(token)}${nameBadge}</button>`;
    }
  return `<div class="table-space"><div class="${j ? 'j-board' : 'board'}"><div class="grid">${body}</div></div></div>`;
}
function mapHtml() {
  return `<section class="syllabus"><header><div><small>${j ? '장기' : '체스'} 배우기 · ${progress.length} / ${course.length} 완료</small><h1>어디부터 배울까요?</h1></div>${button('map', '닫기')}</header>
 <p>${j ? '상대 궁을 공격하면 장군이에요. 상대가 막거나 피할 수 없으면 외통으로 이겨요.' : '상대 킹을 공격하면 체크예요. 상대가 막거나 피할 수 없으면 체크메이트로 이겨요.'}</p>
 <div class="chapters">${groups
   .map(
     (group, id) =>
       `<article><h3>${id + 1}장　${group}</h3>${course
         .slice(id * 5, id * 5 + 5)
         .map(([title], n) => {
           const k = id * 5 + n;
           return button(
             'lesson-' + k,
             `<small>${String(k + 1).padStart(2, '0')}</small>${title}<b>${progress.includes(k) ? '✓' : ''}</b>`,
             k === lesson ? 'chosen' : '',
           );
         })
         .join('')}</article>`,
   )
   .join('')}</div>${button('practice', '한 수씩 연습으로 가기', 'go')}</section>`;
}
function setupHtml() {
  const pick = (tag: string, options: string[], active: number) =>
    `<div class="picks">${options.map((title, n) => button(tag + '-' + n, title, n === active ? 'chosen' : '')).join('')}</div>`;
  return `<div class="setup-controls">
 <h1>장기 한 판 둘까요?</h1>
 ${saved?.moves.length ? button('resume', '이어서 두기 · ' + saved.moves.length + '수', 'resume') : ''}
 <h3>상대 선택</h3>${pick(
   'level',
   levels.map((s, i) => (i ? 'AI ' + s : s)),
   level,
 )}
 ${level ? pick('side', ['초 · 먼저 둬요', '한 · 나중에 둬요'], mySide === 'w' ? 0 : 1) : ''}
 ${button('arrange', arranging ? '차림 접기' : '마와 상 차림 바꾸기', 'arrange')}
 <div class="arrange-panel ${arranging ? 'expanded' : ''}"><h3>초의 차림</h3>${pick('cho', formations, cho)}
 <h3>한의 차림</h3>${pick('han', formations, han)}
 <p>각자 앉은 쪽에서 왼쪽부터 읽어요.</p></div>
 ${pair(button('coach', '훈수 듣기 ' + (coaching ? '켬' : '끔'), coaching ? 'chosen' : ''), button('match', '대국 시작', 'go'))}
 </div>`;
}
function studyControls() {
  const next = lesson === course.length - 1 ? 'practice' : 'next';
  return `<div class="steps">${button('map', '수업 목록')}<span>${progress.length} / ${course.length} 완료</span></div>
 <progress value="${progress.length}" max="${course.length}"></progress>
 ${done ? button(next, next === 'practice' ? '한 수씩 연습하기' : '다음 수업　›', 'go') : blackStep() ? button('opponent', '상대 수 보기　›', 'go') : button('hint', showHint ? '힌트 다시 보기' : '힌트 보기', 'go')}
 ${pair(button('previous', '이전 수업', '', lesson === 0), button('reset', '다시 해 보기'))}`;
}
function watchControls() {
  const another = j ? !!saved?.moves.length : !!record.length;
  return `<div class="watch-controls">
 ${pair(button('ai-watch', 'AI 대 AI', replay ? '' : 'chosen'), button('replay', '내 판 다시 보기', replay ? 'chosen' : '', !another))}
 ${pair(button('back', '‹ 한 수', '', ply === 0), button('pause', playing ? '멈추기' : end || (replay && ply === moves.length) ? '처음부터' : '재생', 'go'), button('forward', '한 수 ›', '', !!end || (replay && ply === moves.length)))}
 ${pair(...[5800, 3400, 1450].map((v, i) => button('rate-' + v, ['천천히', '보통', '빠르게'][i], v === speed ? 'chosen' : '')))}
 <div class="line-log">${moves
   .slice(Math.max(0, ply - 3), ply)
   .map((m, k) => {
     const i = Math.max(0, ply - 3) + k;
     return '<span>' + side(history[i]) + '　' + moveLabel(history[i], m) + '</span>';
   })
   .join('')}</div>
 </div>`;
}
function freeControls() {
  if (compare) return button('compare', '지금 판으로 돌아가기', 'go');
  if (mode === 'watch') return watchControls();
  if (mode === 'study') return studyControls();
  const training = mode === 'practice';
  const wait = computer() || thinking;
  return `${tip?.alternative && training ? button('compare', '앞선 수와 비교하기') : ''}
 ${end ? button('reset', '새 판 시작', 'go') : pausedPractice() ? button('opponent', thinking ? '방금 둔 수를 보는 중…' : '상대 수 보기　›', 'go', thinking) : ''}
 ${j && !end && !computer() && !pausedPractice() ? button('pass', facing(pos().board) ? '빅장 받아들이기' : '한 수 쉬기', '', check(pos())) : ''}
 ${pair(button('undo', '다시 두기', '', !ply || (!training && level > 0 && mySide === 'b' && ply <= 1)), training ? button('hint', wait ? '생각 중…' : '추천 수 보기', '', !!end || !!wait || pausedPractice()) : button('coach', '훈수 듣기 ' + (coaching ? '켬' : '끔'), coaching ? 'chosen' : ''))}
 ${!training ? pair(button('setup', '새 대국 설정'), button('replay', '내 판 다시 보기', '', !ply)) : button('reset', '처음부터')}
 `;
}
function coachHtml() {
  if (mode === 'setup') return setupHtml();
  const t = currentTip();
  const caption =
    mode === 'study'
      ? groups[Math.floor(lesson / 5)] + '　/　' + (lesson + 1) + '강'
      : mode === 'watch'
        ? (replay ? '내 판 다시 보기' : 'AI 대 AI') + '　·　' + ply + '수'
        : mode === 'practice'
          ? '한 수씩 연습　·　' + ply + '수'
          : '대국　·　' + levels[level] + '　·　' + ply + '수';
  const prev = ply && mode !== 'study' && !compare ? moves[ply - 1] : null;
  const content =
    compare && tip?.alternative
      ? '<h2>이렇게 두었다면?</h2>' +
        highlight(tip.alternative) +
        '<p>' +
        advice(history[ply - 1], tip.alternative).text +
        '</p>'
      : `
 ${prev ? '<div class="notation">' + side(history[ply - 1]) + '　' + moveLabel(history[ply - 1], prev) + '</div>' : ''}
 <h2 class="${t?.tone || ''}">${t?.title ?? ''}</h2><p>${t?.text ?? ''}</p>
 ${mode === 'study' && !done && temporary && temporary.tone === 'care' ? '<p class="task">' + lessonSteps()[ply][1] + '</p>' : ''}`;
  return `<small>${caption}</small><div class="teaching" role="status" aria-live="polite">${content}</div><div class="coach-actions">${freeControls()}</div>`;
}
function animateToken(m: Move, reverse = false) {
  if (scene || m.from < 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const from = root.querySelector<HTMLElement>('[data-at="' + (reverse ? m.to : m.from) + '"]');
  const to = root.querySelector<HTMLElement>('[data-at="' + (reverse ? m.from : m.to) + '"]');
  const token = to?.querySelector<HTMLElement>('.stone,.pw');
  if (!token || !from || !to) return;
  const x = from.offsetLeft - to.offsetLeft,
    y = from.offsetTop - to.offsetTop;
  token.style.zIndex = '4';
  token.animate(
    [
      { translate: x + 'px ' + y + 'px', scale: 0.98 },
      { translate: x * 0.55 + 'px ' + (y * 0.55 - 8) + 'px', scale: 1.12, offset: 0.44 },
      { translate: '0 0', scale: 1 },
    ],
    { duration: 270, easing: 'cubic-bezier(.2,.75,.4,1)' },
  );
}
function render() {
  const shouldReset = lastMode !== mode || lastLesson !== lesson;
  lastMode = mode;
  lastLesson = lesson;
  const scroll = shouldReset ? 0 : (root.querySelector('.lesson-space')?.scrollTop ?? 0);
  const panelScroll = shouldReset ? 0 : (root.querySelector('.lesson-panel')?.scrollTop ?? 0);
  const turn = compare
    ? '바로 전 장면'
    : end
      ? '대국 종료'
      : mode === 'setup'
        ? '미리 보기'
        : done
          ? '수업 완료'
          : computer() && thinking
            ? '컴퓨터 생각 중'
            : side(pos()) + ' 차례';
  root.innerHTML = `<main class="school mode-${mode} ${j ? 'oriental' : ''}">
 <header class="school-top"><a href="${j ? '../' : '#'}">‹ ${j ? '게임 목록' : '체스'}</a><nav>${j ? button('setup', '대국', mode === 'setup' || mode === 'match' ? 'active' : '') : ''}${paths.map((l, i) => button(['study', 'practice', 'watch'][i], l, mode === ['study', 'practice', 'watch'][i] ? 'active' : '')).join('')}</nav></header>
 <section class="lesson-space">${board()}<section class="lesson-panel">
 <div class="upper"><strong>${turn}</strong>${button('letters', hangul ? '이름 켬' : '이름 끔')}${button('voice', voiceOn() ? '음성 켬' : '음성 끔', voiceOn() ? 'chosen' : '')}${mode !== 'setup' ? button('read', '다시 듣기') : ''}</div>
 ${voiceNote()}
 ${coachHtml()}</section></section>
 ${syllabus ? mapHtml() : ''}
 ${query.length ? `<div class="promotion"><h2>어떤 말로 바꿀까요?</h2>${pair(...query.map((m) => button('promote-' + m.promo, label(pos(), m.promo!))))}${button('cancel', '취소')}</div>` : ''}
 </main>`;
  root.querySelector('.lesson-space')!.scrollTop = scroll;
  root.querySelector('.lesson-panel')!.scrollTop = panelScroll;
  if (animated) {
    animateToken(animated);
    animated = undefined;
  }
  if (scene && !syllabus) {
    const grid = root.querySelector<HTMLElement>('.grid')!;
    grid.appendChild(scene.canvas);
    scene.resize(grid.clientWidth * 1.15);
    scene.sync((compare ? history[ply - 1] : pos()).board, scene.hasPieces() > 0);
    scene.setSelected(selected < 0 ? null : selected);
  }
}
function command(code: string) {
  const [act, param] = code.split('-'),
    i = Number(param);
  switch (act) {
    case 'arrange':
      arranging = !arranging;
      render();
      if (arranging) root.querySelector('[data-go=match]')?.scrollIntoView({ block: 'nearest' });
      break;
    case 'letters':
      hangul = !hangul;
      preference(prefix + 'labels', hangul);
      render();
      break;
    case 'voice':
      toggleVoice();
      render();
      if (voiceOn()) announce();
      break;
    case 'read':
      readOut(voiceText(), true);
      break;
    case 'coach':
      coaching = !coaching;
      preference('bgw-janggi-coach', coaching);
      silence();
      if (mode === 'match' && ply && !computer() && !thinking) void review(ply - 1, epoch, false);
      render();
      break;
    case 'level':
      level = i;
      render();
      break;
    case 'side':
      mySide = i ? 'b' : 'w';
      render();
      break;
    case 'cho':
    case 'han':
      if (act === 'cho') cho = i;
      else han = i;
      history[0] = gameStart();
      render();
      break;
    case 'resume':
      start('match', true);
      break;
    case 'replay':
      start('watch', true);
      break;
    case 'ai':
      start('watch');
      break;
    case 'study':
    case 'watch':
    case 'practice':
    case 'setup':
    case 'match':
      start(act);
      break;
    case 'previous':
    case 'next':
    case 'lesson':
      lesson = act === 'lesson' ? i : lesson + (act === 'next' ? 1 : -1);
      start('study');
      break;
    case 'reset':
      start(mode === 'match' ? 'setup' : mode);
      break;
    case 'map':
      syllabus = !syllabus;
      silence();
      render();
      if (!syllabus) announce();
      break;
    case 'pass':
      if (interactive() && !check(pos())) play(pass(pos()));
      break;
    case 'compare':
      compare = !compare;
      selected = -1;
      temporary = undefined;
      render();
      announce();
      break;
    case 'hint':
      void hint();
      break;
    case 'undo':
      undo();
      break;
    case 'opponent':
      if (blackStep()) teach(expected()!);
      else if (pausedPractice() && !thinking) void autoMove();
      break;
    case 'rate':
      speed = i;
      if (playing && !thinking) schedule();
      render();
      break;
    case 'pause':
      if (playing) {
        pauseWatch();
        render();
      } else if (end || (replay && ply === moves.length)) start('watch', replay);
      else {
        playing = true;
        render();
        schedule(200);
      }
      break;
    case 'back':
    case 'forward':
      pauseWatch();
      void watchStep(act === 'back' ? -1 : 1);
      break;
    case 'promote': {
      const m = query.find((a) => a.promo === param);
      if (m) {
        query = [];
        if (mode === 'study') teach(m);
        else play(m);
      }
      break;
    }
    case 'cancel':
      query = [];
      render();
      announce();
      break;
  }
}
root.addEventListener('click', (e) => {
  const button = (e.target as Element).closest<HTMLElement>('[data-go]');
  if (button) {
    unlockAudio();
    command(button.dataset.go!);
    return;
  }
  const cell = (e.target as Element).closest<HTMLElement>('[data-at]');
  if (cell && e.detail === 0) select(Number(cell.dataset.at));
});
let drag:
  { id: number; q: number; node: HTMLElement; ghost?: HTMLElement; startX: number; startY: number } | undefined;
root.addEventListener('pointerdown', (e) => {
  const node = (e.target as Element).closest<HTMLElement>('[data-at]');
  if (!node || drag || !interactive()) return;
  unlockAudio();
  drag = { id: e.pointerId, q: Number(node.dataset.at), node, startX: e.clientX, startY: e.clientY };
  root.setPointerCapture(e.pointerId);
});
root.addEventListener('pointermove', (e) => {
  const d = drag;
  if (!d || d.id !== e.pointerId) return;
  const t = pos().board[d.q];
  if (!t || colorOf(t) !== pos().turn) return;
  if (Math.hypot(d.startX - e.clientX, d.startY - e.clientY) < 9 && !d.ghost) return;
  if (!d.ghost) {
    const node = document.createElement('div');
    node.className = 'lesson-drag';
    node.innerHTML = scene ? `<img src="${scene.thumb(t)}" alt="">` : man(t);
    node.style.width = d.node.offsetWidth + 'px';
    document.body.appendChild(node);
    d.ghost = node;
  }
  d.ghost.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px) translate(-50%,-65%) scale(1.12)';
});
function release(e: PointerEvent) {
  const d = drag;
  if (!d || d.id !== e.pointerId) return;
  drag = undefined;
  d.ghost?.remove();
  const node = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-at]');
  if (e.type === 'pointerup' && node) select(Number(node.dataset.at), d.ghost ? d.q : -1);
}
root.addEventListener('pointerup', release);
root.addEventListener('pointercancel', release);
window.addEventListener('pagehide', stop);
window.addEventListener('resize', () => {
  if (scene) scene.resize((root.querySelector<HTMLElement>('.grid')?.clientWidth ?? 500) * 1.15);
});
document.title = (j ? '장기' : '체스 교실') + ' · 보드게임 월드';
document.querySelector('#sprite')!.innerHTML = CLASSIC_SPRITE_SVG;
document.body.dataset.pieces = 'classic';
start(j ? 'setup' : location.hash === '#practice' ? 'practice' : location.hash === '#watch' ? 'watch' : 'study');
if (!j && is3dId(settings.pieces)) {
  void freshImport(() => import('./scene3d'))
    .then((module) => {
      const view = module.Scene3D.create();
      if (!view) return;
      document.body.dataset.pieces = settings.pieces;
      scene = view;
      scene.setTheme(settings.pieces as Theme3DId);
      scene.setFlip(false);
      scene.setQuality(settings.shadows === 'on' ? 'high' : 'low');
      render();
    })
    .catch(() => {
      scene = undefined;
      document.body.dataset.pieces = 'classic';
      render();
    });
}
