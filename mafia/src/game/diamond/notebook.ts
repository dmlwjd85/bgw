import type { TraitId } from '../portrait-traits';
import type { Fact } from './case';
import { HALL, near, SLOT_COUNT } from './mansion';

/** 수첩의 한 줄. item이 있으면 물증, by가 있으면 누군가의 말이다. */
export interface Entry {
  f: Fact;
  item?: number;
  by?: number;
}

export const WHITE = 0, YELLOW = 1, GREEN = 2, RED = 3;

export interface Cell {
  state: number;
  /** 본인이 말한 방. 없으면 -1. */
  said: number;
  /** 물증으로 확인된 방. 없으면 -1. */
  proven: number;
  /** 물증과 어긋났는가(강한 충돌). 말끼리만 어긋나면 false. */
  hard: boolean;
  why: string[];
}

/** 가짜로 밝혀진 물건에서 나온 줄을 뺀다. */
export function live(entries: readonly Entry[]): Entry[] {
  const fakes = new Set<number>();
  for (const e of entries) if (e.f.k === 'void') fakes.add(e.f.item);
  return entries.filter((e) => e.item == null || !fakes.has(e.item));
}

export function voided(entries: readonly Entry[]): Set<number> {
  const fakes = new Set<number>();
  for (const e of entries) if (e.f.k === 'void') fakes.add(e.f.item);
  return fakes;
}

/** 그 역할의 범행 순간 가운데 지금까지 알려진 것. 자정의 연회장은 처음부터 안다. */
export function knownCells(role: number, entries: readonly Entry[], spoken = true): [number, number][] {
  const cells: [number, number][] = role === 0 ? [[3, HALL]] : [];
  for (const e of entries) {
    if (e.f.k !== 'cell' || e.f.role !== role || (!spoken && e.item == null)) continue;
    const { slot, room } = e.f;
    if (!cells.some(([t, r]) => t === slot && r === room)) cells.push([slot, room]);
  }
  return cells;
}

/**
 * 그 역할일 수 있는 사람들. 물증으로 그 순간 다른 곳에 있었거나 특징이 맞지 않으면 빠진다.
 * spoken이 true면 목격담의 특징도 함께 쓴다.
 */
export function suspects(
  seats: readonly number[], traits: (seat: number) => readonly TraitId[], role: number, entries: readonly Entry[], spoken = false,
): number[] {
  const rows = live(entries);
  const cells = knownCells(role, rows, spoken);
  return seats.filter((seat) => {
    for (const e of rows) {
      if (e.item == null && !spoken) continue;
      if (e.f.k === 'trait' && e.f.role === role && traits(seat).includes(e.f.trait) !== e.f.has) return false;
      if (e.f.k === 'at' && e.item != null && e.f.who === seat) {
        const { slot, room } = e.f;
        if (cells.some(([t, r]) => t === slot && r !== room)) return false;
      }
    }
    return true;
  });
}

/** 알리바이 수첩의 표. 사람마다 다섯 시각의 칸 상태를 계산한다. 범인을 대신 말해 주지는 않는다. */
export function table(
  seats: readonly number[], claims: Record<string, number[]>, entries: readonly Entry[], name: (seat: number) => string,
): Record<number, Cell[]> {
  const rows = live(entries);
  const fakes = voided(entries);
  const out: Record<number, Cell[]> = {};
  for (const seat of seats) {
    const said = claims['s' + seat] ?? [];
    out[seat] = Array.from({ length: SLOT_COUNT }, (_, slot) => {
      const cell: Cell = { state: WHITE, said: said[slot] ?? -1, proven: -1, hard: false, why: [] };
      let red = false;
      for (const e of rows) {
        const f = e.f;
        if (f.k === 'at' && f.who === seat && f.slot === slot) {
          if (e.item != null) {
            if (cell.proven >= 0 && cell.proven !== f.room) {
              red = cell.hard = true;
              cell.why.push('기록끼리 서로 달라요.');
            }
            cell.proven = f.room;
          } else if (e.by != null && e.by !== seat) {
            if (cell.said >= 0 && cell.said !== f.room) {
              red = true;
              cell.why.push(`${name(e.by)} 님의 말과 달라요.`);
            } else cell.why.push(`${name(e.by)} 님이 봤다고 해요.`);
          }
        } else if (f.k === 'lie' && f.who === seat && f.slot === slot) {
          red = cell.hard = true;
          cell.why.push('이 말은 거짓으로 확인됐어요.');
        } else if (f.k === 'roll' && f.slot === slot && e.by != null && e.by !== seat) {
          if (cell.said === f.room && !f.seen.includes(seat)) {
            red = true;
            cell.why.push(`${name(e.by)} 님은 그 방에서 못 봤다고 해요.`);
          } else if (f.seen.includes(seat)) {
            if (cell.said >= 0 && cell.said !== f.room) {
              red = true;
              cell.why.push(`${name(e.by)} 님의 말과 달라요.`);
            } else cell.why.push(`${name(e.by)} 님이 같이 있었다고 해요.`);
          }
        }
      }
      if (cell.proven >= 0 && cell.said >= 0 && cell.proven !== cell.said) {
        red = cell.hard = true;
        cell.why.push('증거와 말이 달라요.');
      }
      if (slot >= 3 && cell.said >= 0 && (said[slot - 1] ?? -1) >= 0 && !near(said[slot - 1], cell.said)) {
        red = true;
        cell.why.push('1분 만에 갈 수 없는 방이에요.');
      }
      for (const e of entries)
        if (e.item != null && fakes.has(e.item) && e.f.k === 'at' && e.f.who === seat && e.f.slot === slot) {
          red = cell.hard = true;
          cell.why.push('이 시각의 기록은 가짜로 밝혀졌어요.');
        }
      cell.state = red ? RED : cell.proven >= 0 ? GREEN : cell.said >= 0 ? YELLOW : WHITE;
      if (cell.state === GREEN) cell.why.unshift('증거로 확인됐어요.');
      else if (cell.state === YELLOW && !cell.why.length) cell.why.push('본인의 말뿐이에요.');
      return cell;
    });
  }
  return out;
}

/**
 * 역할마다 남은 사람들. 한 역할이 한 사람으로 좁혀지면 그 사람은 다른 역할에서 빠진다(한 사람은 한 역할만 맡는다).
 */
export function solve(
  seats: readonly number[], traits: (seat: number) => readonly TraitId[], count: number, entries: readonly Entry[], spoken = false,
): number[][] {
  const sets = Array.from({ length: count }, (_, role) => suspects(seats, traits, role, entries, spoken));
  for (let pass = 0; pass < count; pass++)
    sets.forEach((set, role) => {
      if (set.length !== 1) return;
      sets.forEach((other, r) => {
        if (r !== role && other.length > 1) sets[r] = other.filter((s) => s !== set[0]);
      });
    });
  return sets;
}
