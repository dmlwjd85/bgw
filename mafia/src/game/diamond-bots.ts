import type { GameState } from './types';
import {
  active,
  paired,
  completeStop,
  parts,
  challenge,
  compareWitnesses,
  dark,
  disagrees,
  fileAction,
  handFor,
  last,
  marksFor,
  possible,
  visible,
  type Diamond,
  type FileHand,
} from './diamond';

// A bot can reason from the public record and its own envelope only.
function suspicion(c: Diamond, h: FileHand, i: number) {
  const statement = last(c, i);
  let value = marksFor(c, i) * 0.55;
  for (let t = 0; t < c.count; t++) {
    const pool = possible(c, t);
    if (pool.some((g) => g.seat === i)) {
      value += pool.length === 1 ? 12 : 3 / pool.length;
      const clues = compareWitnesses(c, t);
      if (clues.consensus.length && clues.pool.some((g) => g.seat === i)) value += 3 / clues.pool.length;
    }
  }
  if (statement) {
    if (visible(c).some((q) => disagrees(q, statement))) value += 2.5;
    if (disagrees(h.sign, statement)) value += 2;
  }
  if (c.lines.some((l) => l.kind === 'saw' && l.to === i)) {
    if (paired(c, i)) value -= 0.45;
    else value += 0.45;
    if (c.lines.some((l) => l.kind === 'denial' && l.actor === i)) value += 1;
  }
  if (c.lines.some((l) => l.kind === 'admit' && l.actor === i)) value -= 0.7;
  if (c.lines.some((l) => l.kind === 'agree' && l.to === i)) value -= 0.4;
  return value;
}
function choose(s: GameState, h: FileHand, now: number, rng: () => number) {
  const p = s.public,
    c = p.file!,
    n = c.stage,
    i = h.seat;
  const elapsed = now - (p.phaseAt ?? now);
  const ranked = c.crew
    .map((g) => g.seat)
    .filter((x) => x !== i && active(p, x) && !h.team?.includes(x))
    .map((x) => ({ x, v: suspicion(c, h, x) + rng() * (p.day === 1 ? 1.6 : 0.8) }))
    .sort((a, b) => b.v - a.v);
  const target = ranked[0]?.x;
  if (!active(p, i))
    return h.thief < 0 && !h.report && n === 0 && target != null && elapsed > 20000 ? 175 + target : null;
  if (n === 1) return h.ballot != null ? null : target == null ? 145 : 130 + target;
  if (n === 4) {
    if (c.suspect === i || h.ballot != null || c.suspect == null) return null;
    if (h.team) return h.team.includes(c.suspect) ? 151 : 150;
    const value = suspicion(c, h, c.suspect);
    return value >= 2 || p.day === 4 || rng() < 0.24 ? 150 : 151;
  }
  if (n === 5) return null;
  const ring = h.ring;
  if (n === 0 && ring && !ring.forged && h.team!.filter((x) => active(p, x)).length > 1) {
    if (ring.lead === i && ring.plan == null) {
      const step = [3, 2, 1, 0].find((t) => !completeStop(c, t));
      if (step != null) return 227 + step;
    }
    if (ring.lead !== i && ring.plan != null) return 231;
  }
  if (n === 2 && elapsed > 3000) {
    if (c.suspect !== i && h.question !== p.day && i % 3 === p.day % 3) return 205 + Math.floor(rng() * 3);
    if (c.suspect === i && h.reply !== p.day && c.lines.some((l) => l.kind === 'question' && l.day === p.day))
      return 208 + Math.floor(rng() * 3);
  }
  if (n === 3 && c.suspect === i && h.defense !== p.day)
    return h.thief < 0 && !h.confessed && rng() < 0.55 ? 149 : active(p, h.partner) && rng() < 0.5 ? 147 : 146;
  if (h.asked === p.day && h.answer !== p.day && !h.confessed) return h.thief < 0 && rng() < 0.68 ? 3 : 4;
  if (c.banquet && n === 0 && !h.sharedMidnight && (!ring || elapsed > 10000)) return 236;
  if (h.spoken !== p.day)
    return h.thief >= 0 && !visible(c).some((q) => q.trail === h.trail && q.part === h.sign.part) && rng() < 0.65
      ? 1
      : 0;
  if (
    h.rebut !== p.day &&
    c.lines.some((l) => l.day === p.day && l.kind === 'challenge' && l.to === i) &&
    last(c, i)?.value !== h.sign.value &&
    visible(c).some((v) => disagrees(v, last(c, i)!))
  )
    return 6;
  if (h.challenged !== p.day && target != null && challenge(c, i, target) && elapsed > 10000) return 211 + target;
  if (n === 0) {
    if (h.power && !c.effect && elapsed >= (p.nextReady.some(Boolean) ? 3000 : 13000))
      return 152 + Math.floor(rng() * (p.day === 4 ? 5 : 6));
    if (h.canRemove && c.effect && c.effect.until > now && target != null) return 160 + target;
    if (c.banquet && h.claimedDay !== p.day && elapsed > 9000) {
      const aid = h.context!;
      if (
        !h.sharedContext &&
        (h.team?.includes(aid) || (c.lines.some((l) => l.kind === 'saw' && l.to === aid) && !ring))
      )
        return 226;
      if (!h.sharedSight && !h.team?.includes(h.witness)) return 2;
      if (!h.sharedContext && !ring) return 226;
    }
    if (h.action == null && !dark(c, now) && target != null) {
      if (c.banquet && !ring && elapsed > 12000) {
        const step = [0, 1, 2, 3].find(
          (k) => !completeStop(c, k) && (c.tampered === k || (p.day >= 2 && parts(c, k).some(Boolean))),
        );
        if (step != null) return 232 + step;
      }
      if (rng() < 0.34) return 50 + target;
      const room = c.rooms[(p.day + i) % 6];
      return c.effect?.kind === 2 && c.effect.room === room ? 20 + target : 10 + room;
    }
    if (h.found && h.thief < 0) return 7;
    if (
      h.skill == null &&
      target != null &&
      !dark(c, now) &&
      (h.badge !== 3 ||
        (!h.found && c.proofs.filter((q) => q.trail === i % c.count).length < Math.min(p.day + 1, 4)))
    )
      return 190 + (h.badge === 2 ? i : h.badge === 3 ? i % c.count : target);
    if (!c.banquet && h.claimedDay !== p.day && elapsed > 18000 && i % 3 === p.day % 3) return 2;
    if (!h.markCount && target != null && elapsed > 22000) return 100 + target;
  }
  const ally = c.statements.find(
    (r) =>
      r.day === p.day &&
      r.actor !== i &&
      active(p, r.actor) &&
      !visible(c).some((q) => disagrees(r, q)) &&
      (h.team?.includes(r.actor) ||
        (r.trail === h.sign.trail && r.part === h.sign.part && r.value === h.sign.value)),
  );
  if (h.support !== p.day && ally && elapsed > 12000) return 115 + ally.actor;
  return null;
}
export function fileBots(state: GameState, bots: number[], now: number, rng: () => number) {
  const b = state.secret.file;
  if (!b || state.public.phase !== 'day' || now < (b.nextBot ?? 0)) return state;
  const p = state.public,
    n = p.file!.stage;
  const agreeing = p.nextReady.some((r, i) => r && !bots.includes(i)) && n !== 1 && n !== 4;
  const elapsed = now - (p.phaseAt ?? now);
  const start = Math.floor(rng() * bots.length);
  for (let k = 0; k < bots.length; k++) {
    const i = bots[(start + k) % bots.length],
      h = handFor(state, i);
    if (!h) continue;
    // Let a human end a discussion promptly once bots have spoken.
    if (agreeing && n === 0 && h.spoken === p.day && elapsed >= 9000 && !h.canRemove && !h.power) continue;
    const op = choose(state, h, now, rng);
    if (op == null) continue;
    const next = fileAction(state, i, op, now).state;
    if (next === state) continue;
    const pace = n === 1 || n === 4 ? 700 : n === 0 ? 1500 : 1000;
    const speed = Math.max(0.5, p.config.talkSpeed ?? 1);
    next.secret.file!.nextBot = now + Math.floor((pace + 600 * rng()) / (agreeing ? 2 : n === 0 ? speed : 1));
    return next;
  }
  if (agreeing && bots.some((i) => active(p, i) && !p.nextReady[i])) {
    const next = structuredClone(state);
    for (const i of bots) if (active(p, i)) next.public.nextReady[i] = true;
    return next;
  }
  return state;
}
