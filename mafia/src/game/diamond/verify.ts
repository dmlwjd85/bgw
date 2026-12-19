import { type Case, cellsOf, type Fact, traitsAt } from './case';
import { HALL, near } from './mansion';
import { type Entry, solve, suspects } from './notebook';

/** 진짜 물증만 모은 수첩 줄. 꾸며 낸 기록은 넣지 않는다. */
export function physical(c: Case, upTo = 4): Entry[] {
  return c.items.filter((it) => it.tier <= upTo && !it.fake).flatMap((it) => it.facts.map((f) => ({ f, item: it.id })));
}

/**
 * 기획안의 자동 검사. 통과하지 못한 이유를 돌려준다(빈 배열이면 통과).
 * 1 한 사람이 같은 시각 두 곳에 없다 · 1분에는 이어진 방까지만 간다
 * 2 벽이나 커튼 너머를 본 목격담이 없다
 * 3 물증만으로 범인을 찾을 수 있다(목격자가 체포돼도 추리할 수 있다)
 * 4 단서 하나만으로 범인이 정해지지 않는다
 * 5 시민은 범행 순간의 그 방에 없었다 · 물증은 모두 참이다
 * 6 지난 판의 도둑 직업이 또 도둑이 되지 않는다
 */
export function verify(c: Case): string[] {
  const bad: string[] = [];
  const traits = (seat: number) => traitsAt(c, seat);
  const n = c.seats.length;
  for (const seat of c.seats) {
    const path = c.path[seat];
    if (path.length !== 5 || path.some((r) => r < 0 || r > 7)) bad.push('동선이 비었어요');
    if (!near(path[2], path[3]) || !near(path[3], path[4])) bad.push('1분 안에 갈 수 없는 길');
    const cover = c.cover[seat];
    if (!near(cover[2], cover[3]) || !near(cover[3], cover[4])) bad.push('알리바이가 1분 길을 어김');
    const role = c.thieves.indexOf(seat);
    c.cells.forEach(([slot, room], index) => {
      const mine = role >= 0 && cellsOf(c, role).some(([t, r]) => t === slot && r === room);
      if ((path[slot] === room) !== mine) bad.push(`범행 순간 ${index}의 방에 엉뚱한 사람`);
      if (cover[slot] === room) bad.push('알리바이가 범행 장소를 가리킴');
    });
    if ((path[2] === HALL || path[3] === HALL) && role !== 0) bad.push('비워 둔 연회장에 사람이 있음');
  }
  for (const seat of c.seats) {
    const sight = c.sight[seat];
    if (!sight) continue;
    if (c.path[seat][sight.slot] !== sight.room) bad.push('목격자가 그 자리에 없었음');
    for (const f of sight.facts) {
      if (f.k === 'cell' && (!near(sight.room, f.room) || f.slot !== sight.slot)) bad.push('벽 너머를 본 목격담');
      if (f.k === 'trait' && traits(c.thieves[f.role]).includes(f.trait) !== f.has) bad.push('틀린 목격담');
      if (f.k === 'roll' && c.seats.some((s) => s !== seat && (c.path[s][f.slot] === f.room) !== f.seen.includes(s))) bad.push('틀린 인원 목격');
    }
  }
  const truth = (f: Fact): boolean =>
    f.k === 'at' ? c.path[f.who][f.slot] === f.room
      : f.k === 'trait' ? traits(c.thieves[f.role]).includes(f.trait) === f.has
        : f.k === 'cell' ? cellsOf(c, f.role).some(([t, r]) => t === f.slot && r === f.room)
          : true;
  for (const item of c.items)
    for (const f of item.facts) if (truth(f) === !!item.fake) bad.push(`물증 ${item.name}의 참거짓이 뒤집힘`);

  const all = physical(c);
  const cellFacts = all.filter((e) => e.f.k === 'cell' || e.f.k === 'void');
  const solved = solve(c.seats, traits, c.thieves.length, all);
  c.thieves.forEach((thief, role) => {
    const left = solved[role];
    if (left.length !== 1 || left[0] !== thief) bad.push(`${role}번 역할을 물증만으로 가릴 수 없음(${left.length}명)`);
    for (const item of c.items) {
      if (item.fake || !item.facts.some((f) => f.k === 'at' || f.k === 'trait')) continue;
      const alone = suspects(c.seats, traits, role, [...cellFacts, ...item.facts.map((f) => ({ f, item: item.id }))]);
      if (alone.length < 2) bad.push(`단서 하나(${item.name})로 범인이 정해짐`);
    }
  });
  // 1턴에 찾을 수 있는 물증만으로는 대도가 한 사람으로 좁혀지지 않는다(인원이 아주 적을 때는 예외).
  if (n >= 6 && suspects(c.seats, traits, 0, physical(c, 1)).length < 2) bad.push('1턴에 대도가 정해짐');
  // 3턴까지의 물증으로 대도와 망잡이를 가릴 수 있어야 4턴 안에 끝낼 수 있다.
  const byThree = solve(c.seats, traits, c.thieves.length, physical(c, 3));
  for (const role of [0, 1]) if (byThree[role].length !== 1) bad.push(`3턴까지 ${role}번 역할을 가릴 수 없음`);
  const lastIcons = new Set(Object.values(c.deal.prev?.cards ?? {}).map(Number));
  if (n - c.thieves.length >= c.thieves.length + lastIcons.size)
    for (const thief of c.thieves) if (lastIcons.has(c.deal.icons[thief])) bad.push('같은 직업이 또 도둑');
  return bad;
}
