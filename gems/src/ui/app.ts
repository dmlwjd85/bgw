import morphdom from 'morphdom';
import type { Color, GameState, Gem, Tier } from '../game/types';
import { SoloTable, type Table } from '../sync/table';
import { THEME } from '../theme';
import { emptyUi, gameHtml, helpHtml, type Ui } from './view';

export const NAME_MAX = 3;
const NAME_KEY = 'gems-name';
const BOTS_KEY = 'gems-bots';
const BOT_NAMES = ['토리', '모모', '루루'];

function load(key: string, fallback: string): string {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* 사생활 보호 모드 */
  }
}

export function boot(root: HTMLElement) {
  let table: Table | null = null;
  let ui: Ui = emptyUi();
  let lobbyHelp = false;
  let prevMarket: string[] = [];
  let errorTimer: ReturnType<typeof setTimeout> | null = null;

  const paint = (html: string) => {
    const next = document.createElement('div');
    next.id = root.id;
    next.innerHTML = html;
    morphdom(root, next, { childrenOnly: true });
  };

  function lobbyHtml(): string {
    const name = load(NAME_KEY, '');
    const bots = Number(load(BOTS_KEY, '2'));
    const botBtns = [1, 2, 3]
      .map((n) => `<button class="seg${n === bots ? ' on' : ''}" data-bots="${n}">${n}명</button>`)
      .join('');
    return `<div class="lobby">
      <div class="lobby-card">
        <h1>${THEME.title}</h1>
        <p class="tag">${THEME.tagline}</p>
        <label class="field"><span>내 이름</span><input id="name" maxlength="${NAME_MAX}" value="${name.replace(/"/g, '')}" placeholder="${NAME_MAX}글자까지" autocomplete="off" /></label>
        <div class="field"><span>AI 상대</span><div class="segs">${botBtns}</div></div>
        <button class="btn go big" data-act="solo">AI와 시작</button>
        <div class="soon">
          <button class="btn" disabled>방 만들기 (곧)</button>
          <button class="btn" disabled>TV 공개판 (곧)</button>
        </div>
        <button class="btn ghost" data-act="lobby-help">규칙 보기</button>
      </div>
      ${lobbyHelp ? `<div class="veil" data-act="close"></div><div class="sheet">${helpHtml()}</div>` : ''}
    </div>`;
  }

  function render() {
    if (!table) {
      paint(lobbyHtml());
      return;
    }
    const state = table.state();
    paint(gameHtml(state, table.me, ui, { canRestart: !!table.restart }));
  }

  function showError(msg: string) {
    ui.error = msg;
    if (errorTimer) clearTimeout(errorTimer);
    errorTimer = setTimeout(() => {
      ui.error = '';
      render();
    }, 2200);
    render();
  }

  function onState(state: GameState) {
    const now = state.market.flat().filter((id): id is string => !!id);
    ui.flash = prevMarket.length ? now.filter((id) => !prevMarket.includes(id)) : [];
    prevMarket = now;
    // 차례가 바뀌면 고르던 것은 비운다
    if (table && state.turn !== table.me) ui.picks = [];
    if (state.phase !== 'discard') ui.discard = [];
    render();
  }

  function startSolo() {
    const input = root.querySelector<HTMLInputElement>('#name');
    const name = (input?.value.trim() || '나').slice(0, NAME_MAX);
    save(NAME_KEY, name);
    const bots = Math.min(3, Math.max(1, Number(load(BOTS_KEY, '2'))));
    const seats = [{ id: 'me', name, bot: false }, ...BOT_NAMES.slice(0, bots).map((n, i) => ({ id: `bot${i}`, name: n, bot: true }))];
    table = new SoloTable(seats);
    ui = emptyUi();
    prevMarket = table.state().market.flat().filter((id): id is string => !!id);
    table.subscribe(onState);
    render();
  }

  function send(action: Parameters<Table['send']>[0]) {
    if (!table) return;
    const res = table.send(action);
    if (!res.ok) {
      showError(res.error ?? '할 수 없어요.');
      return;
    }
    ui.picks = [];
    ui.sheet = null;
    ui.discard = [];
  }

  root.addEventListener('click', (ev) => {
    const el = (ev.target as HTMLElement).closest<HTMLElement>('[data-act],[data-gem],[data-card],[data-deck],[data-player],[data-bots],[data-discard],[data-noble]');
    if (!el) return;
    const d = el.dataset;
    if (d.bots) {
      save(BOTS_KEY, d.bots);
      render();
      return;
    }
    if (!table) {
      if (d.act === 'solo') startSolo();
      else if (d.act === 'lobby-help') {
        lobbyHelp = true;
        render();
      } else if (d.act === 'close') {
        lobbyHelp = false;
        render();
      }
      return;
    }
    const state = table.state();
    if (d.gem !== undefined) {
      const g = Number(d.gem) as Color;
      const picks = ui.picks;
      const same = picks.filter((x) => x === g).length;
      if (same) {
        // 한 번 더 누르면 같은 색 2개 시도, 이미 2개면 빼기
        if (picks.length === 1 && same === 1) ui.picks = [g, g];
        else ui.picks = picks.filter((x, i) => !(x === g && i === picks.lastIndexOf(g)));
      } else if (picks.length >= 2 && picks[0] === picks[1]) {
        ui.picks = [g];
      } else if (picks.length < 3) {
        ui.picks = [...picks, g];
      }
      render();
      return;
    }
    if (d.discard !== undefined) {
      const g = Number(d.discard) as Gem;
      const p = state.players[table.me ?? 0];
      const marked = ui.discard.filter((x) => x === g).length;
      const need = p.tokens.reduce((a, b) => a + b, 0) - 10;
      if (marked < p.tokens[g] && ui.discard.length < need) ui.discard = [...ui.discard, g];
      render();
      return;
    }
    if (d.noble) {
      send({ type: 'noble', noble: d.noble });
      return;
    }
    if (d.card) {
      ui.sheet = { kind: 'card', id: d.card };
      render();
      return;
    }
    if (d.deck) {
      ui.sheet = { kind: 'deck', tier: Number(d.deck) as Tier };
      render();
      return;
    }
    if (d.player) {
      ui.sheet = { kind: 'player', seat: Number(d.player) };
      render();
      return;
    }
    switch (d.act) {
      case 'take':
        send({ type: 'take', gems: ui.picks });
        break;
      case 'clear-picks':
        ui.picks = [];
        render();
        break;
      case 'buy':
        if (d.id) send({ type: 'buy', card: d.id });
        break;
      case 'reserve':
        if (d.id) send({ type: 'reserve', card: d.id });
        break;
      case 'reserve-deck':
        send({ type: 'reserve', tier: Number(d.tier) as Tier });
        break;
      case 'discard':
        send({ type: 'discard', gems: ui.discard });
        break;
      case 'discard-reset':
        ui.discard = [];
        render();
        break;
      case 'help':
        ui.sheet = { kind: 'help' };
        render();
        break;
      case 'close':
        ui.sheet = null;
        render();
        break;
      case 'restart':
        ui = emptyUi();
        table.restart?.();
        break;
      case 'leave':
        if (state.phase !== 'over' && !confirm('이 판을 그만두고 나갈까요?')) return;
        table.leave();
        table = null;
        ui = emptyUi();
        render();
        break;
    }
  });

  render();
}
