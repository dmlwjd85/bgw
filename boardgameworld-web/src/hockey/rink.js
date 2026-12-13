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
const maxStrikeSpeed = 5100;
const paddle = (i) => ({ x: W / 2, y: i ? H - 260 : 260, tx: W / 2, ty: i ? H - 260 : 260, vx: 0, vy: 0 });

export class Rink {
  constructor(event = () => {}, target = 7) {
    this.event = event;
    this.target = target;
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
  reset() {
    this.bats = [paddle(0), paddle(1)];
    this.puck = { x: W / 2, y: mid, vx: 0, vy: 0, spin: 0, angle: 0 };
    this.stuck = 0;
    this.quiet = 0;
    this.last = -1;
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
    const { x, y, vy, vx } = this.puck;
    const b = this.bats[0];
    if (this.state !== 'live') return this.aim(0, W / 2, 230);
    // Predict at most one short glide. Keep a reaction lag and imperfect aim.
    const guard = H * 0.145;
    const lead = vy < 0 ? clamp((y - guard) / -vy, 0, 0.23) : 0;
    const intercept = x + vx * lead + Math.sin(t * 5.1) * 35;
    const advance = y < mid && y > 150 && vy > -800;
    const ty = advance ? y + 58 : guard;
    const tx = y > mid && vy >= 0 ? W / 2 + (x - W / 2) * 0.35 : intercept;
    const dist = Math.hypot(tx - b.x, ty - b.y) || 1;
    const k = Math.min(1, (step * 1030) / dist);
    this.aim(0, b.x + (tx - b.x) * k, b.y + (ty - b.y) * k);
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
