import { makeMove, moveFromUci, toFen, type Position } from './engine';
import { parseBestMove } from './ai';
import { isJ, type Reading } from './table';

// One search at a time, isolated from the opponent's worker. A cancelled
// worker cannot finish someone else's request after a takeback or a replay.
export function parseInfo(line: string) {
  const score = line.match(/\bscore (cp|mate) (-?\d+)\b/);
  const pv = line.match(/\bpv ([a-h]\d[a-h]\d[qrbn]?)(?: ([a-h]\d[a-h]\d[qrbn]?))?/);
  if (!score || !pv || /upperbound|lowerbound/.test(line)) return;
  const n = Number(score[2]);
  return {
    score: score[1] === 'cp' ? n : Math.sign(n) * (30000 - Math.abs(n)),
    first: pv[1],
    second: pv[2],
    depth: Number(line.match(/depth (\d+)/)?.[1] ?? 0),
  };
}
export class Reader {
  private worker?: Worker;
  private abort?: () => void;
  private cache = new Map<string, Reading>();
  private generation = 0;
  private pending = Promise.resolve();
  stop() {
    this.generation++;
    this.worker?.terminate();
    this.worker = undefined;
    this.abort?.();
    this.pending = Promise.resolve();
  }
  read(position: Position, depth = 3): Promise<Reading | null> {
    const j = isJ(position);
    const key = j ? JSON.stringify([position.board, position.turn, depth]) : toFen(position);
    const gen = this.generation;
    const task = this.pending.then(async () => {
      if (gen !== this.generation) return null;
      if (this.cache.has(key)) return this.cache.get(key)!;
      const record = await this.run(position, depth);
      if (record && gen === this.generation) {
        if (this.cache.size > 120) this.cache.delete(this.cache.keys().next().value!);
        this.cache.set(key, record);
      }
      return record;
    });
    this.pending = task.then(() => {});
    return task;
  }
  private run(position: Position, depth: number): Promise<Reading | null> {
    return new Promise((resolve) => {
      const j = isJ(position);
      const timeout = setTimeout(() => finish(null), j ? 2300 : 5500);
      const finish = (r: Reading | null) => {
        clearTimeout(timeout);
        this.abort = undefined;
        if (!r) {
          this.worker?.terminate();
          this.worker = undefined;
        }
        resolve(r);
      };
      this.abort = () => finish(null);
      try {
        const fresh = !this.worker;
        const w = (this.worker ??= j
          ? new Worker(new URL('./janggi.worker.ts', import.meta.url), { type: 'module' })
          : new Worker(import.meta.env.BASE_URL + 'engine/sf.js'));
        w.onerror = () => finish(null);
        if (j) {
          w.onmessage = (e) => finish(e.data);
          w.postMessage({ position, depth, ms: depth === 4 ? 900 : depth === 3 ? 380 : 180 });
          return;
        }
        let info: ReturnType<typeof parseInfo>;
        const start = () => {
          w.postMessage('position fen ' + toFen(position));
          w.postMessage('go depth 11 nodes 35000');
        };
        w.onmessage = ({ data }) => {
          const line = String(data);
          if (line === 'readyok') start();
          if (line.startsWith('info ')) info = parseInfo(line) ?? info;
          if (line.startsWith('bestmove')) {
            const code = parseBestMove(line),
              best = code && moveFromUci(position, code);
            if (!best || !info || code !== info.first) {
              finish(null);
              return;
            }
            finish({
              best,
              score: info.score,
              depth: info.depth,
              reply: info.second ? moveFromUci(makeMove(position, best), info.second) : undefined,
            });
          }
        };
        if (fresh) {
          w.postMessage('uci');
          w.postMessage('setoption name Hash value 12');
          w.postMessage('isready');
        } else start();
      } catch {
        finish(null);
      }
    });
  }
}
