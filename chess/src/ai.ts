// AI 대전: 스톡피시(웹어셈블리)를 따로 도는 일꾼(Worker)에서 돌린다. AI와 둘 때만 불러온다(약 7MB).
// 엔진은 Stockfish.js 17.1 (GPLv3, https://github.com/nmrugg/stockfish.js) — public/engine/ 에 빌드할 때 복사한다.
import type { Color } from './engine';

export interface AiLevel {
  id: string;
  name: string;
  /** 고르는 단추 아래 한 줄 설명 */
  desc: string;
  /** 엔진에 보내는 설정 */
  options: Record<string, string | number>;
  /** 생각하는 방법 (UCI go 뒤에 붙는 말) */
  go: string;
  /** 아무 수나 두는 비율 (0~1): 처음 배우는 사람도 이길 수 있게 */
  blunder: number;
}

export const AI_LEVELS: AiLevel[] = [
  { id: 'pawn', name: '새내기 폰', desc: '이제 막 배웠어요. 실수도 자주 해요', options: { UCI_LimitStrength: 'false', 'Skill Level': 0 }, go: 'depth 1', blunder: 0.3 },
  { id: 'knight', name: '노련한 나이트', desc: '동아리에서 꽤 두는 실력이에요', options: { UCI_LimitStrength: 'true', UCI_Elo: 1500 }, go: 'movetime 400', blunder: 0 },
  { id: 'king', name: '무적의 킹', desc: '한 판에 한 번만 무를 수 있어요.', options: { UCI_LimitStrength: 'false', 'Skill Level': 20, Hash: 32 }, go: 'movetime 2000', blunder: 0 },
];
export const aiLevelById = (id: string): AiLevel | undefined => AI_LEVELS.find((l) => l.id === id);

/** 지금 두는 판의 AI 상대 (없으면 사람끼리) */
export interface AiSeat {
  level: string;
  color: Color;
}
export function sanitizeAiSeat(raw: unknown): AiSeat | null {
  const r = raw as Partial<AiSeat> | null;
  if (!r || typeof r !== 'object' || !aiLevelById(String(r.level))) return null;
  return { level: String(r.level), color: r.color === 'w' ? 'w' : 'b' };
}

/** 엔진 답에서 수를 꺼낸다: "bestmove e2e4 ponder e7e5" → "e2e4" */
export function parseBestMove(line: string): string | null {
  const m = /^bestmove\s+([a-h][1-8][a-h][1-8][qrbn]?)/.exec(line.trim());
  return m ? m[1] : null;
}

/** 이번 수를 아무 수로 둘지 (새내기만) */
export const shouldBlunder = (level: AiLevel, rand: number): boolean => rand < level.blunder;

type Waiter = { resolve: (uci: string | null) => void };

export class Engine {
  private worker: Worker | null = null;
  private ready: Promise<void> | null = null;
  private waiter: Waiter | null = null;
  private levelId = '';

  constructor(private url: string) {}

  private start(): Promise<void> {
    if (this.ready) return this.ready;
    this.ready = new Promise<void>((resolve, reject) => {
      let w: Worker;
      try {
        w = new Worker(this.url);
      } catch (e) {
        reject(e);
        return;
      }
      this.worker = w;
      w.onerror = (e) => {
        reject(e);
        this.fail();
      };
      w.onmessage = (ev: MessageEvent) => {
        const line = String(ev.data ?? '');
        if (line === 'readyok') resolve();
        else if (line.startsWith('bestmove')) {
          const wt = this.waiter;
          this.waiter = null;
          wt?.resolve(parseBestMove(line));
        }
      };
      w.postMessage('uci');
      w.postMessage('isready');
    });
    this.ready.catch(() => undefined);
    return this.ready;
  }

  private fail(): void {
    this.worker?.terminate();
    this.worker = null;
    this.ready = null;
    this.levelId = '';
    const wt = this.waiter;
    this.waiter = null;
    wt?.resolve(null);
  }

  /** 지금까지 둔 수(UCI)를 주면 다음 수를 돌려준다. 엔진을 못 쓰면 null */
  async bestMove(level: AiLevel, moves: string[]): Promise<string | null> {
    try {
      await this.start();
    } catch {
      this.fail();
      return null;
    }
    const w = this.worker;
    if (!w) return null;
    this.cancel();
    if (this.levelId !== level.id) {
      for (const [k, v] of Object.entries(level.options)) w.postMessage(`setoption name ${k} value ${v}`);
      w.postMessage('ucinewgame');
      this.levelId = level.id;
    }
    return new Promise<string | null>((resolve) => {
      this.waiter = { resolve };
      w.postMessage(`position startpos${moves.length ? ` moves ${moves.join(' ')}` : ''}`);
      w.postMessage(`go ${level.go}`);
    });
  }

  /** 생각을 멈춘다 (무르기·새 게임). 기다리던 쪽에는 null 이 간다 */
  cancel(): void {
    if (!this.waiter) return;
    const wt = this.waiter;
    this.waiter = null;
    this.worker?.postMessage('stop');
    wt.resolve(null);
  }
}
