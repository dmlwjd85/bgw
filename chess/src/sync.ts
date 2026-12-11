// 판 위 말(3D 물체)과 새 판 모양을 맞춰 보는 순수 계산.
// 어느 물체가 어느 칸으로 움직였는지 짝지어, 움직임·잡힘·새로 생김을 가려낸다.

export interface Existing {
  id: number;
  char: string;
  sq: number;
}
export interface Target {
  char: string;
  sq: number;
}
export interface Plan {
  /** 그대로 있는 물체 */
  keep: number[];
  /** 다른 칸으로 옮겨 갈 물체 */
  move: { id: number; to: number }[];
  /** 새로 놓일 말(승격·무르기 등) */
  add: Target[];
  /** 사라질 물체(잡힘 등) */
  remove: number[];
}

const dist = (a: number, b: number) => Math.hypot((a & 7) - (b & 7), (a >> 3) - (b >> 3));

export function planSync(existing: Existing[], targets: Target[]): Plan {
  const plan: Plan = { keep: [], move: [], add: [], remove: [] };
  const left = existing.slice();
  const open: Target[] = [];
  // 같은 칸에 같은 말이 있으면 그대로 둔다
  for (const t of targets) {
    const i = left.findIndex((e) => e.sq === t.sq && e.char === t.char);
    if (i >= 0) {
      plan.keep.push(left[i].id);
      left.splice(i, 1);
    } else open.push(t);
  }
  // 남은 새 자리에는 같은 종류의 가장 가까운 물체를 옮긴다
  const pairs: { ti: number; ei: number; d: number }[] = [];
  open.forEach((t, ti) => {
    left.forEach((e, ei) => {
      if (e.char === t.char) pairs.push({ ti, ei, d: dist(e.sq, t.sq) });
    });
  });
  pairs.sort((a, b) => a.d - b.d);
  const usedT = new Set<number>();
  const usedE = new Set<number>();
  for (const p of pairs) {
    if (usedT.has(p.ti) || usedE.has(p.ei)) continue;
    usedT.add(p.ti);
    usedE.add(p.ei);
    plan.move.push({ id: left[p.ei].id, to: open[p.ti].sq });
  }
  open.forEach((t, ti) => {
    if (!usedT.has(ti)) plan.add.push(t);
  });
  left.forEach((e, ei) => {
    if (!usedE.has(ei)) plan.remove.push(e.id);
  });
  return plan;
}
