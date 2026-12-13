// 원화에서 주둥이부터 꼬리까지의 축과 펼친 지느러미 경계. 좌표 단위는 texel.
export const kinds = [
  { name: '홍백', y: 156, top: 2, bottom: 297, tail: 0.79, size: 0.34, start: [0.4, 0.32, -0.34] },
  { name: '황금', y: 413, top: 297, bottom: 540, tail: 0.78, size: 0.26, start: [0.225, 0.55, -2.89] },
  { name: '삼색', y: 666, top: 540, bottom: 801, tail: 0.79, size: 0.245, start: [0.617, 0.17, 0.51] },
  { name: '백금나비', y: 918, top: 801, bottom: 1052, tail: 0.635, size: 0.31, start: [0.627, 0.68, 0.49] },
  { name: '청람', y: 1160, top: 1052, bottom: 1277, tail: 0.785, size: 0.248, start: [0.757, 0.477, -2.59] },
  {
    name: '주홍나비',
    y: 1394,
    top: 1277,
    bottom: 1535,
    tail: 0.49,
    size: 0.255,
    start: [0.319, 0.79, -2.78],
  },
];
export const capacity = 18;
export const clamp = (n, lo, hi) => Math.max(lo, Math.min(n, hi));
const tau = 2 * Math.PI;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export class Pond {
  fish = [];
  food = [];
  time = 0;
  constructor(w, h, disturb = () => {}) {
    this.disturb = disturb;
    this.resize(w, h);
  }
  resize(w, h) {
    const scale = (a) => {
      a.x *= w / this.w;
      a.y *= h / this.h;
    };
    this.fish.forEach(scale);
    this.food.forEach(scale);
    this.w = w;
    this.h = h;
    this.unit = Math.min(Math.sqrt(w * h) * 1.31, Math.min(w, h) * 1.76);
    for (const f of this.fish) f.length = this.unit * kinds[f.type].size * f.scale;
  }
  add(type, original = false) {
    if (!kinds[type] || this.fish.length >= capacity) return;
    const { size, start } = kinds[type];
    let [x, y, a] = start;
    if (this.w < this.h) [x, y, a] = [1 - y, x, a + Math.PI / 2];
    if (!original) {
      let best = -1;
      for (let i = 0; i < 16; i++) {
        const px = 0.2 + Math.random() * 0.6,
          py = 0.2 + Math.random() * 0.6;
        const d = Math.min(1, ...this.fish.map((f) => Math.hypot(f.x / this.w - px, f.y / this.h - py)));
        if (d > best) {
          x = px;
          y = py;
          best = d;
        }
      }
      a = Math.atan2(0.5 - y, 0.5 - x);
    }
    const scale = original ? 1 : 0.68 + Math.random() * 0.36;
    const f = {
      type,
      scale,
      x: x * this.w,
      y: y * this.h,
      a,
      length: size * this.unit * scale,
      speed: 0.114,
      phase: original ? type * 2.96 + 1.6 : Math.random() * tau,
      turn: 0,
      fear: 0,
      away: 0,
      seed: Math.random() * tau,
      depth: 0.3,
      age: original ? 5 : 0,
      bite: 0,
    };
    this.fish.push(f);
    if (!original) this.disturb(f.x, f.y, 0.6);
    return f;
  }
  touch(x, y, strength = 1) {
    this.disturb(x, y, strength);
    for (const f of this.fish) {
      const dx = f.x - x,
        dy = f.y - y;
      const impact = 1 - Math.hypot(dx, dy) / (f.length * 0.63 + this.unit * 0.132);
      if (impact <= 0) continue;
      f.fear = Math.max(f.fear, 0.4 + impact * 0.75);
      f.away = Math.atan2(dy, dx);
      f.speed = Math.max(f.speed, 0.39 + impact * 0.5);
    }
  }
  feed(x, y) {
    this.disturb(x, y, 0.47);
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4,
        r = this.unit * 0.012 * Math.sqrt(i);
      this.food.push({
        x: clamp(x + r * Math.cos(a), 5, this.w - 5),
        y: clamp(y + r * Math.sin(a), 5, this.h - 5),
        age: 0,
        a,
      });
    }
    if (this.food.length > 56) this.food.splice(0, this.food.length - 56);
  }
  step(dt) {
    this.time += dt;
    for (let i = this.food.length - 1; i >= 0; i--) {
      const p = this.food[i];
      p.age += dt;
      if (p.age >= 23) this.food.splice(i, 1);
      else {
        p.x = clamp(p.x + Math.cos(p.a) * dt * 3, 4, this.w - 4);
        p.y = clamp(p.y + Math.sin(p.a + this.time * 0.7) * dt * 3, 4, this.h - 4);
      }
    }
    for (const f of this.fish) this.swim(f, dt);
  }
  swim(f, dt) {
    const t = this.time,
      L = f.length,
      ca = Math.cos(f.a),
      sa = Math.sin(f.a),
      nose = L * 0.31;
    const mx = f.x + ca * nose,
      my = f.y + sa * nose;
    f.age += dt;
    f.fear = Math.max(0, f.fear - dt);
    f.bite = Math.max(0, f.bite - dt);
    let food = -1,
      dist = Infinity;
    if (!f.fear)
      for (let i = 0; i < this.food.length; i++) {
        const p = this.food[i],
          d = Math.hypot(p.x - mx, p.y - my);
        if (d < dist) {
          dist = d;
          food = i;
        }
      }
    let goal = f.a + 0.38 * Math.sin(0.9 * t + f.seed) + 0.29 * Math.sin(0.38 * t + f.seed * 3);
    let speed = 0.132 + 0.06 * Math.sin(0.89 * t + f.seed),
      agility = 1.05;
    let depth = 0.32 + 0.2 * Math.cos(t * 0.75 + f.seed);
    if (f.fear > 0) {
      goal = f.away;
      speed = 0.24 + 0.98 * f.fear;
      agility = 7.9;
      depth = 0.75;
    } else if (food >= 0) {
      const p = this.food[food];
      goal = Math.atan2(p.y - f.y, p.x - f.x);
      const d = Math.hypot(p.x - f.x, p.y - f.y);

      speed = f.bite > 0 ? 0.05 : clamp((dist / L) * 1.2, 0.115, 0.84);
      // 너무 가까운 먹이는 입을 맞출 공간을 만든 뒤 접근한다.
      if (d < nose * 0.91) {
        speed = -0.145;
        if (d < nose * 0.25) goal = f.a;
      } else if (Math.abs(wrap(goal - f.a)) > 0.8) speed = 0.035;
      depth = 0.035;
      agility = 3.8;
      if (dist < Math.max(9, L * 0.074) && !f.bite) {
        this.food.splice(food, 1);
        this.disturb(mx, my, 0.25);
        f.bite = 0.38;
      }
    }
    let ax = 0,
      ay = 0;
    for (const o of this.fish) {
      if (f === o) continue;
      const dx = mx - o.x,
        dy = my - o.y,
        d = Math.hypot(dx, dy) || 1;
      const force = Math.max(0, 1 - d / ((L + o.length) * 0.235));
      ax += (dx / d) * force;
      ay += (dy / d) * force;
    }
    const margin = L * (food >= 0 ? 0.045 : 0.31);
    const edge = (x, limit) => clamp(1 - x / margin, 0, 1) - clamp(1 - (limit - x) / margin, 0, 1);
    const ex = edge(mx, this.w),
      ey = edge(my, this.h);
    const avoid = f.fear ? 0.45 : food >= 0 ? 0.52 : 2.3;
    const edgeWeight = food >= 0 ? 0.42 : 3.6;
    goal = Math.atan2(
      Math.sin(goal) + ey * edgeWeight + ay * avoid,
      Math.cos(goal) + ex * edgeWeight + ax * avoid
    );
    if (food < 0 && (ex || ey)) {
      agility = Math.max(agility, 2.55);
      if (Math.abs(wrap(goal - f.a)) > 1) speed *= 0.42;
    }
    const steer = clamp(wrap(goal - f.a) * 3, -agility, agility);
    f.turn += (steer - f.turn) * (1 - Math.exp(-dt * (f.fear ? 18 : 7)));
    f.a += f.turn * dt;
    f.speed += (speed - f.speed) * (1 - Math.exp(-dt * 4));
    f.depth += (depth - f.depth) * (1 - Math.exp(-dt * 3));
    f.phase += dt * (2.65 + 7.6 * Math.abs(f.speed));
    f.x = clamp(f.x + Math.cos(f.a) * f.speed * L * dt, L * 0.095, this.w - L * 0.095);
    f.y = clamp(f.y + Math.sin(f.a) * f.speed * L * dt, L * 0.095, this.h - L * 0.095);
  }
}
