import {Tutor} from './tutor';
import {setSpeechSpeed} from './voice';
import {guideSvg} from './chess-guide';
import {freshImport} from './stale';
import { colorOf, inCheck, kingSquare, moveFromUci, moveToUci, sqName, typeOf, type Color, type Move, type PromoType } from './engine';
import { AI_LEVELS, Engine, aiLevelById, sanitizeAiSeat, shouldBlunder } from './ai';
import { layoutFor, type Seating } from './layout';
import { CLOCK_MODES, Match, modeById, resultText } from './match';
import { CLASSIC_SPRITE_SVG, PIECE_NAME, PIECE_THEMES, is3dId, pieceSvg } from './pieces';
import type { Scene3D, Theme3DId } from './scene3d';
import { playSfx, unlockAudio, type Sfx } from './audio';
import {
  loadAiSeat, loadGame, loadNextMode, loadSettings, saveAiSeat, saveGame, saveNextMode, saveSettings, type Settings,
} from './store';

const tutor=new Tutor();
const classes='<a class="btn edu-link" href="#learn">배우기</a><a class="btn" href="#watch">관전</a>';
let paintedPosition: ReturnType<typeof displayedPosition> | undefined;
function reviewLast(auto=true){
 if(match.ai)tutor.review(match.game,match.ai.color==='w'?'b':'w',()=>{
   // A late engine response must not replace a position under a player's finger.
   if(sel!==null || drag || overlay) tutor.dismiss();
   // Moving a highlight must not re-create the board, WebGL canvas or a drag.
   if (!drag && !overlay && (paintedPosition !== displayedPosition() || !tutor.cue)) {
     render();
     return;
   }
   const el=app.querySelector('[data-teacher]');
   if(el)el.innerHTML=tutor.html();
   const grid=app.querySelector('.grid');
   grid?.querySelector('.chess-cues')?.remove();
   if(tutor.cue && grid){
     grid.querySelectorAll('.last').forEach(node=>node.classList.remove('last'));
     grid.insertAdjacentHTML('beforeend', guideSvg(tutor.cue,match.ai?.color==='w'));
   }
 },auto);
}
const displayedPosition=()=>tutor.cue?.board ?? match.game.pos;

type Seat = Color;
type Overlay =
  | { kind: 'menu'; seat: Seat }
  | { kind: 'resign'; seat: Seat }
  | { kind: 'newgame'; seat: Seat }
  | { kind: 'promo'; seat: Seat; from: number; to: number };

const app = document.getElementById('app') as HTMLElement;
const spriteHost = document.getElementById('sprite') as HTMLElement;

let settings: Settings = loadSettings();
const savedAi = sanitizeAiSeat(loadAiSeat());
let match = Match.restore(loadGame(), Date.now(), savedAi) ?? new Match(modeById(loadNextMode()), savedAi);
let nextMode = loadNextMode();
let sel: number | null = null;
let overlay: Overlay | null = null;
let resultSeen = false; // 결과 창을 닫고 판을 보는 중
let lastMove: Move | null = match.game.moves[match.game.moves.length - 1] ?? null;
let announced = !!match.result; // 끝난 판을 복원했을 때 효과음을 다시 내지 않는다

// ───────── AI 대전 ─────────
/** 새 게임 창에서 고른 상대('human' 또는 난이도)와 내 색 */
let nextOpp: string = match.ai?.level ?? 'human';
let nextSide: Color = match.ai?.color === 'w' ? 'b' : 'w';
let aiGen = 0; // 무르기·새 게임으로 판이 바뀌면 늘어난다: 그 전에 시킨 생각은 버린다
let aiThinking = false;
let aiBroken = false; // 엔진을 못 불러온 기기
let engine: Engine | null = null;
const aiTurn = (): boolean => !match.result && match.turn === match.ai?.color;
const isAiSeat = (c: Color): boolean => match.ai?.color === c;

const seatName = (c: Color) => (c === 'w' ? '백' : '흑');
const seatLabel = (c: Color) => (isAiSeat(c) ? `${seatName(c)} · ${aiLevelById(match.ai!.level)?.name ?? 'AI'}` : seatName(c));

// ───────── 3D 말(Three.js)은 필요할 때만 불러온다. 못 쓰는 기기에서는 2D 말로 대신한다. ─────────
let scene: Scene3D | null = null;
let sceneState: 'idle' | 'loading' | 'ready' | 'failed' = 'idle';

const use3d = (): boolean => is3dId(settings.pieces) && sceneState === 'ready' && scene !== null;
/** 판 재질(CSS)을 정하는 이름. 3D를 못 쓰면 기본 나무판 */
const boardLook = (): string => (is3dId(settings.pieces) && sceneState !== 'failed' ? settings.pieces : 'classic');

function shadowsOn(): boolean {
  if (settings.shadows === 'on') return true;
  if (settings.shadows === 'off') return false;
  return false; // 기본은 가볍게: 그림자는 메뉴에서 켠 기기에서만 (말 아래 둥근 그늘은 늘 있다)
}

function configureScene(): void {
  if (!scene) return;
  if (is3dId(settings.pieces)) scene.setTheme(settings.pieces as Theme3DId);
  scene.setFlip(settings.flipBlack);
  scene.setQuality(shadowsOn() ? 'high' : 'low');
}

async function ensureScene(): Promise<void> {
  if (!is3dId(settings.pieces) || sceneState !== 'idle') return;
  sceneState = 'loading';
  try {
    const mod = await freshImport(() => import('./scene3d'));
    const created = mod.Scene3D.create();
    if (!created) throw new Error('webgl');
    scene = created;
    sceneState = 'ready';
    configureScene();
  } catch {
    sceneState = 'failed';
  }
  applyTheme();
  render();
}

/** 3D면 작은 입체 그림, 아니면 2D SVG */
function pieceHtml(piece: string, cls = ''): string {
  if (use3d() && scene) {
    const color = piece === piece.toUpperCase() ? 'w' : 'b';
    return `<span class="pw ${color} ${cls}"><img class="pimg" alt="" src="${scene.thumb(piece)}" /></span>`;
  }
  return pieceSvg(piece, cls);
}

function applyTheme(): void {
  spriteHost.innerHTML = CLASSIC_SPRITE_SVG;
  document.body.dataset.pieces = boardLook();
}

// ───────── 화면 ─────────

function fmtClock(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function pileHtml(seat: Seat): string {
  const caps = match.game.capturedBy(seat);
  const order = ['p', 'n', 'b', 'r', 'q'];
  let n = 0;
  const groups = order
    .map((t) => {
      const list = caps.filter((p) => typeOf(p) === t);
      if (!list.length) return '';
      const items = list
        .map((p) => {
          const i = n++;
          const rz = ((i * 37) % 11) - 5;
          const dy = ((i * 53) % 7) - 3;
          return `<span class="cap" style="--rz:${rz * 1.6}deg;--dy:${dy * 0.9}cqmin;z-index:${i}">${pieceHtml(p)}</span>`;
        })
        .join('');
      return `<div class="grp">${items}</div>`;
    })
    .join('');
  return groups || `<p class="pile-empty">${seatName(seat)}이 잡은 말이<br />여기에 쌓여요</p>`;
}

function statusHtml(seat: Seat): string {
  if (match.result) {
    const r = resultText(match.result);
    const mine = match.result.winner === seat;
    return `<b class="st ${match.result.winner ? (mine ? 'win' : 'lose') : 'draw'}">${r.title}</b><span class="sub">${r.detail}</span>`;
  }
  const turn = match.turn === seat;
  if (isAiSeat(seat)) return turn ? `<b class="st go">${aiBroken ? '컴퓨터 연결 실패' : '컴퓨터 생각 중…'}</b>` : '<b class="st wait">컴퓨터 차례 전</b>';
  const chk = inCheck(match.game.pos) && turn ? '<em class="chk">체크!</em>' : '';
  if (turn) return `<b class="st go">내 차례</b>${chk}`;
  return `<b class="st wait">상대 차례</b>`;
}

function clockHtml(seat: Seat): string {
  if (!match.timed) return `<div class="clock none"><span class="mv">${Math.floor(match.game.moves.length / 2) + 1}수째</span></div>`;
  const ms = match.remaining[seat];
  const running = match.clockRunning() && match.turn === seat;
  const low = ms < 20_000 ? ' low' : '';
  return `<div class="clock${running ? ' run' : ''}${low}" data-clock="${seat}"><span class="t">${fmtClock(ms)}</span></div>`;
}

function offerHtml(seat: Seat): string {
  const o = match.offer;
  if (!o) return '';
  const what = o.kind === 'draw' ? '비기자고 해요' : '되돌리자고 해요';
  if (o.by === seat) {
    return `<div class="offer mine"><p>${what}<br /><small>상대가 고르는 중…</small></p><button class="btn" data-act="cancel-offer">취소</button></div>`;
  }
  return `<div class="offer theirs"><p>${seatName(o.by)}이 ${what}</p><div class="two"><button class="btn ok" data-act="accept" data-seat="${seat}">받기</button><button class="btn" data-act="decline" data-seat="${seat}">거절</button></div></div>`;
}

function buttonsHtml(seat: Seat): string {
  const busy = !!match.offer;
  if (isAiSeat(seat)) return `<div class="btns">${classes}</div>`;
  const undoLabel = match.undosLeft === null ? '되돌리기' : `무르기 ${match.undosLeft}회`;
  const undoButton = `<button class="btn" data-act="undo" data-seat="${seat}"${match.canUndo() ? '' : ' disabled'}>${undoLabel}</button>`;
  if (!busy && !match.result && !match.game.moves.length) {
    return `<div class="btns">
      <button class="btn ok" data-act="newgame" data-seat="${seat}">상대 고르기</button>
      ${match.undosLeft !== null ? undoButton : ''}
      ${match.ai?'':classes}
      <button class="btn" data-act="menu" data-seat="${seat}">메뉴</button></div>`;
  }
  if (match.ai && !match.result) {
    return `<div class="btns">
    <button class="btn warn" data-act="resign" data-seat="${seat}">포기</button>
    ${undoButton}
    <button class="btn" data-act="menu" data-seat="${seat}">메뉴</button></div>`;
  }
  if (match.result) {
    const undo = match.canUndo()
      ? `<button class="btn" data-act="undo" data-seat="${seat}"${busy ? ' disabled' : ''}>${match.ai ? undoLabel : '한 수 되돌리기'}</button>` : '';
    return `<div class="btns">${undo}<button class="btn ok" data-act="newgame" data-seat="${seat}">새 게임</button><button class="btn" data-act="menu" data-seat="${seat}">메뉴</button></div>`;
  }
  const canUndo = match.canUndo() && !busy;
  return `<div class="btns">
    <button class="btn" data-act="draw" data-seat="${seat}"${busy ? ' disabled' : ''}>비기자고 하기</button>
    <button class="btn warn" data-act="resign" data-seat="${seat}">포기</button>
    <button class="btn" data-act="undo" data-seat="${seat}"${canUndo ? '' : ' disabled'}>되돌리기</button>
    <button class="btn" data-act="menu" data-seat="${seat}">메뉴</button></div>`;
}

function panelHtml(seat: Seat, side: 'left' | 'right', rot: number): string {
  const lead = match.game.lead(seat);
  if(isAiSeat(seat))rot=layoutFor(settings.seating).panels[seat==='w'?'b':'w'].rot;
  const swap = rot === 90 || rot === 270 ? ' sw' : '';
  const turn = !match.result && match.turn === seat ? ' turn' : '';
  const hint = match.timed && match.game.moves.length === 0 && seat === 'w'
    ? '<p class="hint">첫 수를 두면 시계가 시작돼요</p>' : '';
  return `<aside class="panel ${side}${turn}" data-panel="${seat}" style="grid-column:${side === 'left' ? 1 : 3}">
    <div class="frame r${rot}${swap}"><div class="fbody">
      <div class="f-head"><i class="chip ${seat}"></i><div class="who"><span class="nm">${seatLabel(seat)}</span><div class="status">${statusHtml(seat)}</div></div></div>
      <div class="f-pile${isAiSeat(seat)?' ai-pile':''}">${isAiSeat(seat)?`<div data-teacher>${tutor.html()}</div>`:''}<div class="tray">${pileHtml(seat)}</div>${lead > 0 ? `<span class="lead">+${lead}</span>` : ''}</div>
      <div class="f-clock">${clockHtml(seat)}${hint}</div>
      <div class="f-offer">${offerHtml(seat)}</div>
      <div class="f-btns">${buttonsHtml(seat)}</div>
    </div></div></aside>`;
}

function boardHtml(): string {
  const pos = displayedPosition();
  const legal = sel !== null && settings.hints ? match.game.legal().filter((m) => m.from === sel) : [];
  const targets = new Map<number, Move>();
  for (const m of legal) targets.set(m.to, m);
  const checkSq = inCheck(pos) ? kingSquare(pos.board, pos.turn) : -1;
  let html = '';
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const sq = (7 - row) * 8 + col;
      const p = pos.board[sq];
      const dark = (row + col) % 2 === 1;
      const cls = ['cell', dark ? 'dk' : 'lt'];
      if (!tutor.cue && lastMove && (lastMove.from === sq || lastMove.to === sq)) cls.push('last');
      if (sel === sq) cls.push('sel');
      if (targets.has(sq)) cls.push(p || targets.get(sq)?.ep ? 'cap-t' : 'mv-t');
      if (checkSq === sq) cls.push('check');
      if (!tutor.cue && p && colorOf(p) === pos.turn && !match.result && !aiTurn()) cls.push('mine');
      const flip = p && colorOf(p) === 'b' && settings.flipBlack ? ' flip' : '';
      const rank = col === 0 ? `<i class="co rk">${8 - row}</i>` : '';
      const file = row === 7 ? `<i class="co fl">${'abcdefgh'[col]}</i>` : '';
      const hue = Math.round(185 + ((col + (7 - row)) / 14) * 125);
      const piece = p && !use3d() ? pieceSvg(p, `onb${flip}`) : '';
      html += `<div class="${cls.join(' ')}" data-sq="${sq}" style="--hue:${hue}" aria-label="${sqName(sq)}">${rank}${file}${piece}</div>`;
    }
  }
  return html;
}

function cardFrame(seat: Seat, inner: string, pos: 'center' | 'end' = 'center'): string {
  const rot = layoutFor(settings.seating).panels[seat].rot;
  return `<div class="ov-frame r${rot} ${pos}">${inner}</div>`;
}

function optBtn(act: string, val: string, label: string, on: boolean): string {
  return `<button class="opt${on ? ' on' : ''}" aria-pressed="${on}" data-act="${act}" data-val="${val}">${label}</button>`;
}

function toggleBtn(key: string, label: string, on: boolean): string {
  return `<button class="opt tog${on ? ' on' : ''}" aria-pressed="${on}" data-act="toggle" data-val="${key}"><span>${label}</span><b>${on ? '켬' : '끔'}</b></button>`;
}

function menuCard(seat: Seat): string {
  const seating: [Seating, string][] = [['long', '위아래로 앉기'], ['short-wl', '양옆 · 흰색 왼쪽'], ['short-wr', '양옆 · 흰색 오른쪽']];
  return `<div class="card big">
    <h2>메뉴</h2>
    <div class="row">${classes}<a class="btn" href="#janggi">장기</a></div>
    <h3>앉는 방법</h3>
    <div class="opts">${seating.map(([v, l]) => optBtn('seating', v, l, settings.seating === v)).join('')}</div>
    <h3>말 디자인</h3>
    <div class="opts">${PIECE_THEMES.map((t) => optBtn('pieces', t.id, t.name, settings.pieces === t.id)).join('')}</div>
    <h3>설정</h3>
    <div class="opts">
      ${toggleBtn('flipBlack', '검은 말 돌려 놓기', settings.flipBlack)}
      ${toggleBtn('hints', '갈 수 있는 칸 보이기', settings.hints)}
      ${toggleBtn('shadows', '말 그림자', shadowsOn())}
      ${toggleBtn('sound', '효과음', settings.sound)}
      ${toggleBtn('undoDirect', '묻지 않고 되돌리기', settings.undoMode === 'direct')}
    </div>
    <div class="row">
      <button class="btn" data-act="fullscreen">전체 화면</button>
      <a class="btn" href="../">‹ 게임 목록</a>
    </div>
    <div class="row">
      <button class="btn ok" data-act="newgame" data-seat="${seat}">새 게임</button>
      <button class="btn primary" data-act="close">닫기</button>
    </div>
  </div>`;
}

function newGameCard(): string {
  const inProgress = match.game.moves.length > 0 && !match.result;
  return `<div class="card big">
    <h2>새 게임</h2>
    <div class="row">${classes}<a class="btn" href="#practice">한 수씩 연습</a></div>
    <h3>상대</h3>
    <div class="opts">${optBtn('pickopp', 'human', '친구랑 둘이', nextOpp === 'human')}${AI_LEVELS.map((l) => optBtn('pickopp', l.id, `컴퓨터 · ${l.id === 'pawn' ? '쉬움' : l.id === 'knight' ? '보통' : '어려움'}`, nextOpp === l.id)).join('')}</div>
    ${nextOpp !== 'human' ? `<p class="hint">${aiLevelById(nextOpp)?.desc ?? ''}</p>
    <div class="opts"><button class="opt tog${tutor.on?' on':''}" data-act="tutor" aria-pressed="${tutor.on}">훈수 듣기 · ${tutor.on?'켬':'끔'}</button></div>
    <h3>내 말</h3>
    <div class="opts">${optBtn('pickside', 'w', '흰색 · 먼저 둬요', nextSide === 'w')}${optBtn('pickside', 'b', '검은색', nextSide === 'b')}</div>` : ''}
    <h3>생각할 시간</h3>
    <div class="opts">${CLOCK_MODES.map((m) => optBtn('pickmode', m.id, m.label, nextMode === m.id)).join('')}</div>
    ${inProgress ? '<p class="warn-t">지금 두던 판은 사라져요.</p>' : ''}
    <div class="row"><button class="btn ok" data-act="startgame">${inProgress ? '그래도 새로 시작' : '시작'}</button><button class="btn" data-act="close">취소</button></div>
  </div>`;
}

function overlayHtml(): string {
  if (match.result && !resultSeen && !overlay) {
    const r = resultText(match.result);
    const card = (seat: Seat) => {
      const mine = match.result?.winner === seat;
      const tone = match.result?.winner ? (mine ? 'win' : 'lose') : 'draw';
      return cardFrame(seat, `<div class="card result ${tone}">
        <div class="trophy">${tone === 'win' ? '🏆' : tone === 'draw' ? '🤝' : '♟'}</div>
        <h2>${tone === 'win' ? '이겼어요!' : tone === 'lose' ? '아쉽게 졌어요' : r.title}</h2>
        <p class="big">${r.title}</p><p>${r.detail}</p>
        <div class="row"><button class="btn ok" data-act="newgame" data-seat="${seat}">새 게임</button><button class="btn" data-act="viewboard">판 보기</button></div>
      </div>`, 'end');
    };
    return `<div class="ovl">${isAiSeat('w') ? '' : card('w')}${isAiSeat('b') ? '' : card('b')}</div>`;
  }
  if (!overlay) return '';
  const o = overlay;
  let inner = '';
  if (o.kind === 'menu') inner = menuCard(o.seat);
  else if (o.kind === 'newgame') inner = newGameCard();
  else if (o.kind === 'resign') {
    inner = `<div class="card"><h2>${seatName(o.seat)}이 포기할까요?</h2><p>포기하면 상대가 이겨요.</p>
      <div class="row"><button class="btn warn" data-act="resign-do" data-seat="${o.seat}">포기</button><button class="btn primary" data-act="close">계속 두기</button></div></div>`;
  } else {
    const mover = o.seat;
    const opts: PromoType[] = ['q', 'r', 'b', 'n'];
    inner = `<div class="card"><h2>어떤 말로 바꿀까요?</h2><div class="promo">${opts
      .map((t) => `<button class="pbtn" data-act="promo" data-val="${t}">${pieceHtml(mover === 'w' ? t.toUpperCase() : t)}<span>${PIECE_NAME[t]}</span></button>`)
      .join('')}</div></div>`;
  }
  return `<div class="ovl" data-backdrop="1">${cardFrame(o.seat, inner)}</div>`;
}

function render(): void {
  paintedPosition=displayedPosition();
  const lay = layoutFor(settings.seating);
  app.innerHTML = `<div class="stage" data-seating="${settings.seating}">
    ${panelHtml('b', lay.panels.b.side, lay.panels.b.rot)}
    ${panelHtml('w', lay.panels.w.side, lay.panels.w.rot)}
    <main class="board-wrap"><div class="board" style="transform:rotate(${lay.board}deg)"><div class="grid">${boardHtml()}${guideSvg(tutor.cue,match.ai?.color==='w')}</div></div></main>
    ${overlayHtml()}
  </div>
  <div class="portrait-note"><div><b>♞</b><p>둘이 두려면 <strong>가로로</strong> 돌려 주세요</p><section class="portrait-edu">${classes}<a href="#practice">한 수씩 연습</a><a href="#janggi">장기</a></section><a href="../">‹ 게임 목록</a></div></div>`;
  if (use3d() && scene) {
    const grid = app.querySelector<HTMLElement>('.grid');
    if (grid) {
      grid.appendChild(scene.canvas);
      scene.resize(grid.clientWidth * 1.15);
      const first = scene.hasPieces() === 0;
      scene.sync(displayedPosition().board, !first);
      scene.setSelected(sel);
    }
  }
}

// ───────── 상태 바꾸기 ─────────

function persist(): void {
  saveGame(match.serialize());
}

function sfxFor(m: Move): Sfx {
  if (match.result?.kind === 'checkmate') return 'end';
  if (inCheck(match.game.pos)) return 'check';
  if (m.promo) return 'promote';
  if (m.castle) return 'castle';
  if (m.captured) return 'capture';
  return 'move';
}

function afterChange(sound?: Sfx): void {
  persist();
  if (match.result && !announced) {
    tutor.dismiss();
    announced = true;
    resultSeen = false;
    overlay = null;
    playSfx('end', settings.sound);
  } else if (sound) playSfx(sound, settings.sound);
  render();
  queueAi();
}

/** AI 차례면 엔진에 다음 수를 시킨다 */
function queueAi(): void {
  const ai = match.ai;
  if (!aiTurn() || aiThinking || !ai) return;
  const level = aiLevelById(ai.level);
  if (!level) return;
  const gen = ++aiGen;
  aiThinking = true;
  const t0 = Date.now();
  const legal = match.game.legal();
  const pick = async (): Promise<Move | undefined> => {
    if (shouldBlunder(level, Math.random())) return legal[Math.floor(Math.random() * legal.length)];
    engine ??= new Engine(`${import.meta.env.BASE_URL}engine/sf.js`);
    const uci = await engine.bestMove(level, match.game.moves.map(moveToUci));
    if (gen !== aiGen) return undefined;
    if (!uci) {
      aiBroken = true;
      return undefined;
    }
    aiBroken = false;
    return moveFromUci(match.game.pos, uci);
  };
  void pick().then(async (m) => {
    const wait = 650 - (Date.now() - t0); // 너무 빨리 두면 정신없다
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    // Search in parallel. Show the answer only after the pictured position
    // has finished being explained. Skipping or undoing releases this wait.
    while(gen===aiGen && aiTurn() && tutor.holding) {
      if (match.timed) match.pause();
      await new Promise(r=>setTimeout(r,70));
    }
    aiThinking = false;
    if (gen !== aiGen) {
      queueAi();
      return;
    }
    if (!m || !aiTurn()) {
      render();
      return;
    }
    doMove(m.from, m.to, m.promo);
  });
}

/** 판이 바뀌었다(무르기·새 게임): 시켜 둔 생각을 버린다 */
function dropAiThought(): void {
  aiGen++;
  engine?.cancel();
}

function doMove(from: number, to: number, promo?: PromoType): void {
  const m = match.move(from, to, promo, Date.now());
  sel = null;
  overlay = null;
  if (!m) {
    afterChange();
    return;
  }
  lastMove = m;
  if(match.ai&&match.ai.color!==colorOf(m.piece))reviewLast();
  const sound = sfxFor(m);
  if (match.result) announced = false;
  afterChange(match.result ? undefined : sound);
  if (match.result?.kind === 'checkmate') playSfx('check', false);
}

function tryMove(from: number, to: number): void {
  const moves = match.game.legal().filter((m) => m.from === from && m.to === to);
  if (!moves.length) return;
  if (moves[0].promo) {
    overlay = { kind: 'promo', seat: match.turn, from, to };
    sel = null;
    render();
    return;
  }
  doMove(from, to);
}

function startNewGame(): void {
  tutor.reset();
  saveNextMode(nextMode);
  dropAiThought();
  match = new Match(modeById(nextMode), nextOpp === 'human' ? null : { level: nextOpp, color: nextSide === 'w' ? 'b' : 'w' });
  aiBroken = false;
  saveAiSeat(match.ai);
  sel = null;
  overlay = null;
  lastMove = null;
  resultSeen = false;
  announced = false;
  persist();
  render();
  queueAi();
}

function setSetting(update: Partial<Settings>): void {
  settings = { ...settings, ...update };
  saveSettings(settings);
  if (sceneState === 'ready') configureScene();
  else void ensureScene();
  applyTheme();
  render();
}

async function goFullscreen(): Promise<void> {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else {
      await document.documentElement.requestFullscreen();
      await (screen.orientation as unknown as { lock?: (o: string) => Promise<void> }).lock?.('landscape');
    }
  } catch {
    /* 지원하지 않는 브라우저에서는 홈 화면에 설치한 앱으로 열면 주소 줄이 없다 */
  }
}

app.addEventListener('click', (ev) => {
  const el = (ev.target as HTMLElement).closest<HTMLElement>('[data-act]');
  if (!el) {
    const bd = (ev.target as HTMLElement).closest<HTMLElement>('[data-backdrop]');
    if (bd && ev.target === bd && overlay && overlay.kind !== 'promo') {
      overlay = null;
      render();
    }
    return;
  }
  unlockAudio();
  const act = el.dataset.act as string;
  const seat = (el.dataset.seat as Seat | undefined) ?? match.turn;
  const val = el.dataset.val ?? '';
  if (!act.startsWith('tutor') && tutor.holding) tutor.dismiss();
  switch (act) {
    case 'tutor': sel=null;tutor.toggle(); if(overlay?.kind!=='newgame')reviewLast();render();break;
    case 'tutor-read': sel=null;tutor.replay();break;
    case 'tutor-skip': tutor.dismiss();render();break;
    case 'tutor-voice': sel=null;tutor.toggleSound();render();break;
    case 'menu': overlay = { kind: 'menu', seat }; render(); break;
    case 'close': overlay = null; render(); break;
    case 'newgame':
      nextMode = match.mode.id;
      nextOpp = match.ai?.level ?? 'human';
      nextSide = match.ai?.color === 'w' ? 'b' : 'w';
      overlay = { kind: 'newgame', seat };
      resultSeen = true;
      render();
      break;
    case 'pickmode': nextMode = val; render(); break;
    case 'pickopp': nextOpp = val; render(); break;
    case 'pickside': nextSide = val === 'b' ? 'b' : 'w'; render(); break;
    case 'startgame': startNewGame(); break;
    case 'viewboard': resultSeen = true; render(); break;
    case 'resign': overlay = { kind: 'resign', seat }; render(); break;
    case 'resign-do': match.resign(seat); announced = false; overlay = null; afterChange(); break;
    case 'draw': if (match.offerDraw(seat)) afterChange('warn'); break;
    case 'undo':
      if (match.ai || settings.undoMode === 'direct') {
        if (match.undo(Date.now())) {
          if (match.ai) {dropAiThought();tutor.reset();reviewLast(false);}
          lastMove = match.game.moves[match.game.moves.length - 1] ?? null;
          sel = null;
          announced = false;
          afterChange('select');
        }
      } else if (match.requestUndo(seat)) afterChange('warn');
      break;
    case 'accept': {
      const wasUndo = match.offer?.kind === 'undo';
      if (match.acceptOffer(Date.now())) {
        if (wasUndo) {
          lastMove = match.game.moves[match.game.moves.length - 1] ?? null;
          sel = null;
          announced = false;
          afterChange('select');
        } else {
          announced = false;
          afterChange();
        }
      }
      break;
    }
    case 'decline':
    case 'cancel-offer': match.declineOffer(); afterChange('select'); break;
    case 'promo': {
      if (overlay?.kind === 'promo') doMove(overlay.from, overlay.to, val as PromoType);
      break;
    }
    case 'seating': setSetting({ seating: val as Seating }); break;
    case 'pieces': setSetting({ pieces: val }); break;
    case 'toggle':
      if (val === 'undoDirect') setSetting({ undoMode: settings.undoMode === 'direct' ? 'ask' : 'direct' });
      else if (val === 'shadows') setSetting({ shadows: shadowsOn() ? 'off' : 'on' });
      else setSetting({ [val]: !settings[val as 'flipBlack' | 'hints' | 'sound'] } as Partial<Settings>);
      break;
    case 'fullscreen': void goFullscreen(); break;
  }
});

// ───────── 판 터치: 탭으로 고르고 탭으로 옮기기, 끌어서 옮기기 ─────────

interface Drag {
  id: number;
  sq: number;
  x: number;
  y: number;
  wasSel: boolean;
  moved: boolean;
  ghost: HTMLElement | null;
  three?: boolean;
}
let drag: Drag | null = null;

function cellAt(x: number, y: number): number | null {
  const el = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-sq]');
  return el ? Number(el.dataset.sq) : null;
}

/** 앉은 사람의 '앞쪽'(화면에서 그 사람 기준 위) 방향 */
function rotVec(rot: number): { x: number; y: number } {
  const a = (rot * Math.PI) / 180;
  return { x: Math.sin(a), y: -Math.cos(a) };
}

function boardDeg(): number {
  return layoutFor(settings.seating).board;
}

app.addEventListener('change', (event) => {
  const select=event.target;
  if(select instanceof HTMLSelectElement && select.hasAttribute('data-speech-speed')){
    setSpeechSpeed(Number(select.value));
    tutor.changeSpeed();
  }
});
app.addEventListener('pointerdown', (ev) => {
  const cell = (ev.target as HTMLElement).closest<HTMLElement>('[data-sq]');
  if (!cell || overlay || (match.result && !resultSeen)) return;
  if (tutor.holding) {
    const historical=displayedPosition()!==match.game.pos;
    tutor.dismiss();
    render();
    if (historical || aiTurn()) return;
  }
  unlockAudio();
  if (drag) return;
  const sq = Number(cell.dataset.sq);
  const p = match.game.pos.board[sq];
  const mine = !!p && colorOf(p) === match.turn && !match.result && !aiTurn();
  drag = { id: ev.pointerId, sq, x: ev.clientX, y: ev.clientY, wasSel: sel === sq, moved: false, ghost: null };
  if (mine && sel !== sq) {
    sel = sq;
    playSfx('select', settings.sound);
    render();
  }
  try {
    app.setPointerCapture(ev.pointerId);
  } catch {
    /* 터치가 아닌 경우 등 */
  }
});

app.addEventListener('pointermove', (ev) => {
  const d = drag;
  if (!d || ev.pointerId !== d.id) return;
  const p = match.game.pos.board[d.sq];
  const mine = !!p && colorOf(p) === match.turn && !match.result && !aiTurn();
  if (!d.moved && mine && Math.hypot(ev.clientX - d.x, ev.clientY - d.y) > 14) {
    d.moved = true;
    const cell = app.querySelector<HTMLElement>(`[data-sq="${d.sq}"]`);
    const pw = cell?.querySelector<HTMLElement>('.pw');
    if (use3d() && scene) {
      d.three = true;
      scene.beginDrag(d.sq);
    } else if (cell && pw) {
      const size = cell.getBoundingClientRect().width;
      const ghost = pw.cloneNode(true) as HTMLElement;
      ghost.classList.add('ghost');
      ghost.style.width = `${size}px`;
      ghost.style.height = `${size}px`;
      document.body.appendChild(ghost);
      d.ghost = ghost;
      pw.classList.add('dragging');
    }
  }
  if (d.three && scene) {
    const grid = app.querySelector<HTMLElement>('.grid');
    if (grid) {
      const r = grid.getBoundingClientRect();
      const size = grid.offsetWidth;
      const cellPx = size / 8;
      // 끄는 말은 손가락에 가리지 않게, 앉은 사람 쪽 반대(앞쪽)로 반 칸 띄운다
      const up = rotVec(layoutFor(settings.seating).panels[match.turn].rot);
      const dx = ev.clientX + up.x * cellPx * 0.55 - (r.left + r.width / 2);
      const dy = ev.clientY + up.y * cellPx * 0.55 - (r.top + r.height / 2);
      const th = (boardDeg() * Math.PI) / 180;
      const bx = dx * Math.cos(th) + dy * Math.sin(th);
      const by = -dx * Math.sin(th) + dy * Math.cos(th);
      scene.dragTo(0.5 + bx / size, 0.5 + by / size);
    }
  }
  if (d.ghost) {
    const p2 = match.game.pos.board[d.sq];
    const flip = p2 && colorOf(p2) === 'b' && settings.flipBlack ? 180 : 0;
    const size = parseFloat(d.ghost.style.width);
    d.ghost.style.transform = `translate(${ev.clientX - size / 2}px, ${ev.clientY - size / 2 - size * 0.35}px) rotate(${boardDeg() + flip}deg) scale(1.18)`;
  }
});

function endDrag(ev: PointerEvent, cancelled: boolean): void {
  const d = drag;
  if (!d || ev.pointerId !== d.id) return;
  drag = null;
  d.ghost?.remove();
  if (d.three && scene) scene.endDrag();
  try {
    app.releasePointerCapture(ev.pointerId);
  } catch {
    /* 이미 풀림 */
  }
  if (cancelled) {
    render();
    return;
  }
  const target = d.moved ? cellAt(ev.clientX, ev.clientY) : d.sq;
  if (d.moved) {
    if (sel !== null && target !== null && target !== sel && match.game.legal().some((m) => m.from === sel && m.to === target)) tryMove(sel, target);
    else render();
    return;
  }
  // 탭
  if (sel !== null && target !== null && target !== sel && match.game.legal().some((m) => m.from === sel && m.to === target)) {
    tryMove(sel, target);
    return;
  }
  const p = match.game.pos.board[d.sq];
  const mine = !!p && colorOf(p) === match.turn && !match.result && !aiTurn();
  if (mine) {
    if (d.wasSel) sel = null;
  } else sel = null;
  render();
}
app.addEventListener('pointerup', (ev) => endDrag(ev, false));
app.addEventListener('pointercancel', (ev) => endDrag(ev, true));
app.addEventListener('contextmenu', (ev) => ev.preventDefault());

// ───────── 시계 ─────────

function updateClocks(): void {
  if (match.timed && aiTurn() && tutor.holding) {match.pause(); return;}
  const wasResult = !!match.result;
  match.tick(Date.now());
  if (!wasResult && match.result) {
    announced = false;
    overlay = null;
    afterChange();
    return;
  }
  if (!match.timed) return;
  for (const seat of ['w', 'b'] as Seat[]) {
    const el = app.querySelector<HTMLElement>(`[data-clock="${seat}"]`);
    if (!el) continue;
    const t = el.querySelector('.t');
    if (t) t.textContent = fmtClock(match.remaining[seat]);
    el.classList.toggle('low', match.remaining[seat] < 20_000);
  }
}
let lastSave = 0;
setInterval(() => {
  updateClocks();
  if (match.clockRunning() && Date.now() - lastSave > 4000) {
    lastSave = Date.now();
    persist();
  }
}, 200);

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if(tutor.holding){tutor.dismiss();render();}
    match.tick(Date.now());
    match.pause();
    persist();
  } else {
    match.resume(Date.now());
    void keepAwake();
  }
});
window.addEventListener('pagehide', persist);

async function keepAwake(): Promise<void> {
  try {
    await (navigator as unknown as { wakeLock?: { request: (t: string) => Promise<unknown> } }).wakeLock?.request('screen');
  } catch {
    /* 지원하지 않으면 넘어간다 */
  }
}

applyTheme();
reviewLast(false);
render();
void ensureScene();
queueAi();
void keepAwake();
