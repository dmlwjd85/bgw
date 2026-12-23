// Coordinates follow the photographed 941 × 1672 playfield. Velocities are units/second.
export const W = 941,
  H = 1672,
  mid = H / 2,
  rail = 41,
  goal = 201,
  post = 8,
  mallet = 87,
  disk = 44,
  step = 1 / 300;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const limit = 2540;
const corner = rail + 112;
const inset = rail + disk;
const levels = [
  { speed: 720, reaction: 0.187, aim: 79, lead: 0.14, reach: 470 },
  { speed: 945, reaction: 0.142, aim: 60, lead: 0.2, reach: 635 },
  { speed: 2320, reaction: 0.023, aim: 5, lead: 1, reach: mid - mallet },
];
// Fold the shot onto the playable width after any number of side rebounds.
function bank(x) {
  const span = W - 2 * inset;
  const u = (((x - inset) % (2 * span)) + 2 * span) % (2 * span);
  return inset + Math.min(u, 2 * span - u);
}
const maxStrikeSpeed = 5100;
const paddle = (i) => ({ x: W / 2, y: i ? H - 260 : 260, tx: W / 2, ty: i ? H - 260 : 260, vx: 0, vy: 0 });

export class Rink {
  constructor(event = () => {}, target = 7) {
    this.event = event;
    this.target = target;
    this.level = 1;
    this.restart();
  }
  restart() {
    this.score = [0, 0];
    this.ready = [false, false];
    this.state = 'ready';
    this.timer = 0;
    this.serve = 0;
    this.reset();
  }
  /** 혼자 하기에서 진 뒤, 상대 점수 하나를 물리고 이어서 한다. */
  catchUp() {
    if (this.state !== 'won' || this.score[1] <= this.score[0]) return false;
    this.score[1] -= 1;
    this.ready = [false, false];
    this.state = 'ready';
    this.timer = 0;
    this.reset();
    return true;
  }
  reset() {
    this.bats = [paddle(0), paddle(1)];
    this.puck = { x: W / 2, y: mid, vx: 0, vy: 0, spin: 0, angle: 0 };
    this.stuck = 0;
    this.quiet = 0;
    this.last = -1;
    this.nextRead = 0;
    this.cornerTime = 0;
    this.escape = null;
  }
  arm(i) {
    if (this.state !== 'ready') return;
    this.ready[i] = true;
    if (this.ready.every(Boolean)) {
      this.state = 'count';
      this.timer = 2.4;
      this.event('tick', 3);
    }
  }
  aim(i, x, y) {
    const b = this.bats[i];
    b.tx = clamp(x, rail + mallet, W - rail - mallet);
    if (this.escape?.player === i) {
      const { side, bound } = this.escape;
      b.tx = side > 0 ? Math.max(b.tx, bound) : Math.min(b.tx, bound);
    }
    b.ty = clamp(y, i ? mid + mallet : rail + mallet, i ? H - rail - mallet : mid - mallet);
  }
  // Resolve the entire finger path on input. Limit the impulse, not how far
  // the hand can move in a display frame. Short segments catch fast swipes.
  drag(i, x, y, seconds) {
    if (this.state === 'won' || this.state === 'goal') return;
    this.aim(i, x, y);
    const b = this.bats[i];
    const dx = b.tx - b.x,
      dy = b.ty - b.y;
    const distance = Math.hypot(dx, dy);
    if (!distance) return;
    const slices = this.state === 'live' ? Math.ceil(distance / (disk * 0.3)) : 1;
    const duration = Math.max(seconds, distance / maxStrikeSpeed);
    b.vx = dx / duration;
    b.vy = dy / duration;
    for (let n = 0; n < slices; n++) {
      b.x += (b.vx * duration) / slices;
      b.y += (b.vy * duration) / slices;
      if (this.state === 'live') {
        this.contact(i, duration / slices);
        this.rails();
        if (this.state !== 'live') break;
      }
    }
    // The stationary mallet must not apply the same stroke again on tick.
    b.tx = b.x;
    b.ty = b.y;
    b.vx = b.vy = 0;
  }
  robot(t) {
    if (this.state !== 'live') return this.aim(0, W / 2, 230);
    const level = levels[this.level];
    const b = this.bats[0];
    if (t >= this.nextRead) {
      this.nextRead = t + level.reaction;
      const { x, y, vx, vy } = this.puck;
      const guard = this.level === 2 ? 165 : 218;
      const drift = level.aim * Math.sin(t * 5.1);
      const incoming = vy < -95;
      const time = incoming ? (y - guard - 98) / -vy : Infinity;
      const attack = y < mid + 25 && y > b.y - 24 && (Math.abs(vy) < 480 || time < 0.14);
      if (attack) {
        const lead = Math.min(level.reaction, 0.06);
        // Strike off-centre towards the less defended side of the far goal.
        const shot = this.bats[1].x < W / 2 ? W / 2 + 131 : W / 2 - 131;
        const offset = this.level === 2 ? clamp((x - shot) * 0.085 + vx * 0.015, -58, 58) : 0;
        this.ax = bank(x + vx * lead) + offset + drift;
        this.ay = Math.min(y + 67, level.reach);
      } else if (incoming && y > guard) {
        this.ax = bank(x + vx * Math.min(level.lead, Math.max(0, time))) + drift;
        this.ay = guard;
      } else if (y <= guard || y < b.y - 24) {
        // Get behind a slow puck, even if it's resting near a corner.
        this.ax = x + Math.sign(x - W / 2) * 42;
        this.ay = rail + mallet;
      } else {
        this.ax = W / 2 + (x - W / 2) * 0.28;
        this.ay = guard;
      }
    }
    const dx = this.ax - b.x,
      dy = this.ay - b.y;
    const k = Math.min(1, (step * level.speed) / (Math.hypot(dx, dy) || 1));
    this.aim(0, b.x + dx * k, b.y + dy * k);
  }
  point(i) {
    this.score[i]++;
    this.state = this.score[i] >= this.target ? 'won' : 'goal';
    this.timer = 1.34;
    this.serve = i ? 1 : -1;
    this.event(this.state, i);
  }
  launch() {
    const angle = (Math.random() - 0.5) * 0.94;
    const dir = this.serve || (Math.random() < 0.5 ? 1 : -1);
    this.state = 'live';
    this.puck.vx = 525 * Math.sin(angle);
    this.puck.vy = dir * 525 * Math.cos(angle);
    this.event('serve', dir);
  }
  // Resolve in the moving striker's frame. Only an approaching contact can add energy.
  bounce(x, y, r, vx = 0, vy = 0, id = -1) {
    const p = this.puck,
      dx = p.x - x,
      dy = p.y - y;
    const sum = r + disk,
      d2 = dx * dx + dy * dy;
    if (d2 >= sum * sum) return;
    const d = Math.sqrt(d2) || 0.0001,
      nx = dx / d,
      ny = d2 ? dy / d : 1;
    p.x = x + nx * sum;
    p.y = y + ny * sum;
    const approach = (vx - p.vx) * nx + (vy - p.vy) * ny;
    if (approach <= 0) return;
    const tangent = (vy - p.vy) * nx - (vx - p.vx) * ny;
    const change = approach * (id < 0 ? 1.94 : 1.91);
    p.vx += change * nx - tangent * 0.065 * ny;
    p.vy += change * ny + tangent * 0.065 * nx;
    p.spin = clamp(p.spin + tangent * 0.008, -19, 19);
    const factor = Math.min(1, limit / Math.hypot(p.vx, p.vy));
    p.vx *= factor;
    p.vy *= factor;
    if (id >= 0) this.last = id;
    this.impact(approach, id);
  }
  impact(speed, id = -1) {
    if (this.quiet > 0 || speed < 65) return;
    this.quiet = 0.038;
    this.event('hit', id, Math.min(1, speed / 1350));
  }
  tick() {
    if (this.state === 'won') return;
    if (this.state === 'goal') {
      if ((this.timer -= step) <= 0) {
        this.reset();
        this.state = 'count';
        this.timer = 0.8;
        this.event('tick', 1);
      }
      return;
    }
    for (const b of this.bats) {
      const dx = b.tx - b.x,
        dy = b.ty - b.y;
      const k = Math.min(1, (step * maxStrikeSpeed) / (Math.hypot(dx, dy) || 1));
      b.vx = (dx * k) / step;
      b.vy = (dy * k) / step;
      b.x += b.vx * step;
      b.y += b.vy * step;
    }
    if (this.state === 'count') {
      const n = Math.ceil(this.timer / 0.8);
      this.timer -= step;
      if (this.timer <= 0) this.launch();
      else if (n !== Math.ceil(this.timer / 0.8)) this.event('tick', n - 1);
      return;
    }
    if (this.state !== 'live') return;
    const p = this.puck;
    this.quiet -= step;
    p.x += p.vx * step;
    p.y += p.vy * step;
    p.vx *= 1 - 0.125 * step;
    p.vy *= 1 - 0.125 * step;
    p.angle += p.spin * step;
    p.spin *= 1 - 0.85 * step;
    this.contact(0, step);
    this.contact(1, step);
    this.rails();
    if (this.state !== 'live') return;
    const edgeX = Math.min(p.x, W - p.x),
      edgeY = Math.min(p.y, H - p.y);
    // Allow the disk to finish sliding past a held striker, even if new
    // touches keep pushing it into the corner during the release.
    if (this.escape && (edgeY > corner + 155 || edgeX > corner + 65)) this.escape = null;
    this.cornerTime =
      !this.escape && edgeX < corner + disk && edgeY < corner + disk ? this.cornerTime + step : 0;
    if (this.cornerTime >= 0.18) {
      const side = p.x < W / 2 ? 1 : -1,
        player = p.y < mid ? 0 : 1;
      const b = this.bats[player];
      if (Math.min(b.y, H - b.y) < corner + 155) {
        const bound = p.x + side * (mallet + disk + 2);
        this.escape = { player, side, bound };
        // Yield only the clearance needed to slide past the striker.
        this.aim(player, b.tx, b.ty);
        if ((b.x - bound) * side < 0) b.x = bound;
      }
      p.vx = 0;
      p.vy = player ? -820 : 820;
      this.cornerTime = 0;
    }
    // Break long side-to-side loops and stationary pinches without stopping a rally.
    this.stuck = Math.abs(p.vy) < 64 ? this.stuck + step : 0;
    if (this.stuck > 2.4) {
      this.stuck = 0;
      p.vy = p.y < mid ? 310 : -310;
      p.vx += p.x < W / 2 ? 190 : -190;
    }
  }
  contact(i, duration) {
    const p = this.puck,
      min = rail + disk;
    const b = this.bats[i];
    // A striker cannot drive the puck through a solid rail. Slide out along the tangent.
    const dx = p.x - b.x,
      dy = p.y - b.y;
    const close = mallet + disk;
    if (dx * dx + dy * dy < close * close) {
      const squeezeX = (p.x <= min + 1 && dx < 0 && b.vx < 0) || (p.x >= W - min - 1 && dx > 0 && b.vx > 0);
      const squeezeY =
        Math.abs(p.x - W / 2) > goal &&
        ((p.y <= min + 1 && dy < 0 && b.vy < 0) || (p.y >= H - min - 1 && dy > 0 && b.vy > 0));
      if (squeezeX) {
        b.x -= b.vx * duration;
        b.vx = 0;
        p.vy = (Math.sign(dy) || 1) * Math.max(Math.abs(p.vy), 360);
      }
      if (squeezeY) {
        b.y -= b.vy * duration;
        b.vy = 0;
        p.vx = (Math.sign(dx) || 1) * Math.max(Math.abs(p.vx), 360);
      }
    }
    this.bounce(b.x, b.y, mallet, b.vx, b.vy, i);
  }
  rails() {
    const p = this.puck,
      min = rail + disk;
    const dx = p.x - clamp(p.x, corner, W - corner);
    const dy = p.y - clamp(p.y, corner, H - corner);
    const radius = corner - min;
    if (dx && dy && dx * dx + dy * dy > radius * radius) {
      const d = Math.hypot(dx, dy),
        nx = dx / d,
        ny = dy / d;
      p.x -= (d - radius) * nx;
      p.y -= (d - radius) * ny;
      const speed = p.vx * nx + p.vy * ny;
      if (speed > 0) {
        p.vx -= 1.963 * speed * nx;
        p.vy -= 1.963 * speed * ny;
        this.impact(speed);
        p.spin *= -0.55;
      }
      return;
    }
    if (p.x < min || p.x > W - min) {
      const sign = p.x < min ? 1 : -1;
      p.x = clamp(p.x, min, W - min);
      if (p.vx * sign < 0) {
        this.impact(Math.abs(p.vx));
        p.vx *= -0.963;
        p.spin *= -0.55;
      }
    }
    const top = p.y < mid;
    if (p.y < min + 24 || p.y > H - min - 24) {
      const y = top ? rail : H - rail;
      for (const sign of [-1, 1]) this.bounce(W / 2 + goal * sign, y, post);
      if (Math.abs(p.x - W / 2) >= goal) {
        if (p.y < min || p.y > H - min) {
          p.y = clamp(p.y, min, H - min);
          if ((top && p.vy < 0) || (!top && p.vy > 0)) {
            this.impact(Math.abs(p.vy));
            p.vy *= -0.963;
            p.spin *= -0.55;
          }
        }
      } else if (p.y <= rail - 5 || p.y >= H - rail + 5) {
        this.point(top ? 1 : 0);
        return;
      }
    }
  }
}
