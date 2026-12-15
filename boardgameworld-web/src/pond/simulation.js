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
  {
    name: '네온테트라',
    extra: true,
    sheet: 1,
    left: 68,
    span: 894,
    y: 223,
    top: 50,
    bottom: 370,
    height: 0.34,
    tail: 0.74,
    size: 0.079,
    start: [0.5, 0.55, -0.35],
  },
  {
    name: '구피',
    extra: true,
    sheet: 1,
    left: 74,
    span: 880,
    y: 635,
    top: 380,
    bottom: 850,
    height: 0.58,
    tail: 0.56,
    size: 0.096,
    start: [0.445, 0.62, -0.5],
  },
  {
    name: '아기 거북',
    extra: true,
    sheet: 1,
    turtle: true,
    left: 63,
    span: 855,
    y: 1144,
    top: 865,
    bottom: 1440,
    height: 0.68,
    tail: 1,
    size: 0.122,
    start: [0.8, 0.76, -1.91],
  },
  // Each atlas is 1024 x 1536. Each row has its own centre line, fin span and tail hinge.
  { name: '흰동가리', sheet: 2, left: 68, span: 894, top: 26, bottom: 370, y: 200, height: 0.39,
    tail: 0.76, size: 0.163, pace: 1.45, start: [0.19, 0.28, 0.8] },
  { name: '단정금붕어', sheet: 2, left: 68, span: 900, top: 380, bottom: 765, y: 570, height: 0.44,
    tail: 0.53, size: 0.216, pace: 0.88, start: [0.44, 0.83, -1.24] },
  { name: '골든몰리', sheet: 2, left: 70, span: 911, top: 774, bottom: 1067, y: 929, height: 0.35,
    tail: 0.63, size: 0.133, pace: 1.75, start: [0.78, 0.18, 2.56] },
  { name: '하프문 베타', sheet: 2, left: 65, span: 916, top: 1070, bottom: 1525, y: 1297, height: 0.51,
    tail: 0.56, size: 0.20, pace: 1.04, start: [0.59, 0.45, -0.56] },
  { name: '레드 아로와나', sheet: 3, left: 14, span: 980, top: 64, bottom: 375, y: 220, height: 0.33,
    tail: 0.83, size: 0.31, pace: 0.86, start: [0.51, 0.24, 0.08] },
  { name: '제브라 플레코', sheet: 3, left: 83, span: 877, top: 383, bottom: 854, y: 620, height: 0.55,
    tail: 0.72, size: 0.17, pace: 0.78, start: [0.16, 0.71, -0.4] },
  { name: '플래티넘 가아', sheet: 3, left: 9, span: 1007, top: 880, bottom: 1155, y: 1020, height: 0.29,
    tail: 0.81, size: 0.32, pace: 0.86, start: [0.79, 0.62, -1.43] },
  { name: '갤럭시 다니오', sheet: 3, left: 68, span: 918, top: 1195, bottom: 1502, y: 1354, height: 0.34,
    tail: 0.79, size: 0.11, pace: 1.98, start: [0.54, 0.76, -2.04] },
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
    if (this.beacon) scale(this.beacon);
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
      bend: 0,
      escape: null,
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
    this.disturb(x, y, strength, strength < 1);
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
  // A gentle invitation. Unlike a tap it won't startle nearby fish.
  call(x, y) {
    const margin = Math.min(this.w, this.h) * 0.12;
    const target = { x: clamp(x, margin, this.w - margin), y: clamp(y, margin, this.h - margin) };
    this.invite(target);
    this.beacon = target;
    this.disturb(target.x, target.y, 0.5);
  }
  feed(x, y) {
    this.disturb(x, y, 0.47);
    // A few nearby mouths per feeding spot. Reassign if their owners are removed.
    const group = { x, y };
    this.invite(group);
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4,
        r = this.unit * 0.012 * Math.sqrt(i);
      this.food.push({
        group,
        x: clamp(x + r * Math.cos(a), 5, this.w - 5),
        y: clamp(y + r * Math.sin(a), 5, this.h - 5),
        age: 0,
        a,
      });
    }
    if (this.food.length > 56) this.food.splice(0, this.food.length - 56);
  }
  invite(group) {
    const travel = (f) => Math.hypot(f.x - group.x, f.y - group.y) / Math.sqrt(f.length);
    group.guests = this.fish
      .slice()
      .sort((a, b) => travel(a) - travel(b))
      .slice(0, 3);
  }
  step(dt) {
    this.time += dt;
    for (let i = this.food.length - 1; i >= 0; i--) {
      const p = this.food[i];
      if (this.fish.length && !p.group.guests.some((f) => this.fish.includes(f))) this.invite(p.group);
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
      kind = kinds[f.type],
      nose = L * (kind.turtle ? 0.445 : 0.31);
    const mx = f.x + ca * nose,
      my = f.y + sa * nose;
    f.age += dt;
    f.fear = Math.max(0, f.fear - dt);
    f.bite = Math.max(0, f.bite - dt);
    let food = -1,
      dist = Infinity;
    const target = this.beacon;
    const calling = target && target.guests.includes(f);
    if (calling) {
      dist = Math.hypot(target.x - mx, target.y - my);
      f.fear = 0;
    } else if (!f.fear)
      for (let i = 0; i < this.food.length; i++) {
        const p = this.food[i];
        if (!p.group.guests.includes(f)) continue;
        const d = Math.hypot(p.x - mx, p.y - my);
        if (d < dist) {
          dist = d;
          food = i;
        }
      }
    let goal = f.a + 0.38 * Math.sin(0.9 * t + f.seed) + 0.29 * Math.sin(0.38 * t + f.seed * 3);
    let speed = 0.132 + 0.06 * Math.sin(0.89 * t + f.seed),
      agility = 1.05;
    let depth = 0.32 + 0.2 * Math.cos(t * 0.75 + f.seed);
    speed *= kind.pace ?? (kind.turtle ? 1.15 : kind.extra ? 2.15 : 1);
    if (f.fear > 0) {
      goal = f.away;
      speed = 0.24 + 0.98 * f.fear;
      agility = 7.9;
      depth = 0.75;
    } else if (calling || food >= 0) {
      const p = calling ? target : this.food[food];
      goal = Math.atan2(p.y - f.y, p.x - f.x);
      const d = Math.hypot(p.x - f.x, p.y - f.y);

      speed = f.bite > 0 ? 0.05 : clamp((dist / L) * 1.2, 0.115, 0.84);
      if (calling) speed = Math.min(speed, 0.14 + this.unit * 0.17 / L);
      // 너무 가까운 먹이는 입을 맞출 공간을 만든 뒤 접근한다.
      if (d < nose * 0.91) {
        speed = -0.145;
        if (d < nose * 0.25) goal = f.a;
      } else if (Math.abs(wrap(goal - f.a)) > 0.8) speed = 0.035;
      depth = 0.035;
      agility = 3.8;
      if (calling && dist < Math.max(18, L * 0.11)) {
        this.beacon = null;
        this.disturb(mx, my, 0.45);
        this.onMeet?.(f);
      } else if (!calling && dist < Math.max(9, L * 0.074) && !f.bite) {
        this.food.splice(food, 1);
        this.disturb(mx, my, 0.25);
        f.bite = 0.38;
        this.onEat?.(f);
      }
    }
    let ax = 0,
      ay = 0,
      schoolX = 0,
      schoolY = 0;
    for (const o of this.fish) {
      if (f === o) continue;
      const dx = mx - o.x,
        dy = my - o.y,
        d = Math.hypot(dx, dy) || 1;
      if (kind.extra && !kind.turtle && o.type === f.type && d < 2.5 * L) {
        const pull = clamp(d / L - 0.6, 0, 1);
        schoolX += 0.22 * Math.cos(o.a) - ((0.27 * dx) / d) * pull;
        schoolY += 0.22 * Math.sin(o.a) - ((0.27 * dy) / d) * pull;
      }
      const force = Math.max(0, 1 - d / ((L + o.length) * 0.235));
      ax += (dx / d) * force;
      ay += (dy / d) * force;
    }
    // Start the turn before reaching a wall. Keep a single inward heading
    // until clear: neighbours and repeated taps can't reverse it mid-turn.
    const xGap = Math.min(f.x, this.w - f.x) / L,
      yGap = Math.min(f.y, this.h - f.y) / L;
    const sx = f.x < this.w / 2 ? 1 : -1,
      sy = f.y < this.h / 2 ? 1 : -1;
    const nearX = xGap < 0.48,
      nearY = yGap < 0.48;
    if (calling || food >= 0 || (xGap > 0.59 && yGap > 0.59)) f.escape = null;
    if (
      !calling && food < 0 &&
      !f.escape &&
      ((nearX && nearY) ||
        (nearX && (ca * sx < -0.08 || xGap < 0.28)) ||
        (nearY && (sa * sy < -0.08 || yGap < 0.28)))
    ) {
      const spread = 0.44 * Math.sin(f.seed + 1.7 * t);
      let heading;
      if ((nearX && yGap < 0.75) || (nearY && xGap < 0.75)) heading = Math.atan2(sy, sx) + spread;
      else if (nearX) heading = Math.atan2((sa < 0 ? -1 : 1) * 0.82, sx) + spread * 0.6;
      else heading = Math.atan2(sy, (ca < 0 ? -1 : 1) * 0.82) + spread * 0.6;
      f.escape = { heading, until: t + 3.6 };
    }
    if (f.escape) {
      goal = f.escape.heading;
      agility = kind.turtle ? 1.8 : 2.45;
      const alignment = Math.cos(goal - f.a);
      speed = alignment < 0 ? 0.055 : 0.16 + 0.29 * alignment;
      if (t >= f.escape.until) f.escape = null;
    } else if (!calling && food < 0) {
      const avoid = f.fear ? 0.32 : 1.35;
      const shoal = f.fear ? 0 : 1;
      goal = Math.atan2(
        Math.sin(goal) + sy * clamp(0.7 - yGap, 0, 0.7) * 1.8 + ay * avoid + schoolY * shoal,
        Math.cos(goal) + sx * clamp(0.7 - xGap, 0, 0.7) * 1.8 + ax * avoid + schoolX * shoal
      );
    }
    if (kind.turtle) {
      agility = Math.min(agility, 2.1);
      speed = Math.min(speed, 0.68) * (1 + 0.15 * Math.sin(2 * f.phase));
    } else if (kind.extra && (calling || food >= 0 || f.fear)) speed *= 1.6;
    let delta = wrap(goal - f.a);
    if (Math.abs(delta) > 2.84 && Math.abs(f.turn) > 0.18) delta = Math.sign(f.turn) * Math.abs(delta);
    const steer = clamp(delta * 3, -agility, agility);
    const ramp = f.fear && !f.escape ? 18 : 7;
    f.turn += (steer - f.turn) * (1 - Math.exp(-dt * ramp));
    f.bend += (clamp(f.turn * 0.52, -1.3, 1.3) - f.bend) * (1 - Math.exp(-dt * 9));
    f.a += f.turn * dt;
    f.speed += (speed - f.speed) * (1 - Math.exp(-dt * 4));
    f.depth += (depth - f.depth) * (1 - Math.exp(-dt * 3));
    f.phase +=
      dt * (kind.turtle ? 1.65 + 4 * Math.abs(f.speed) : (kind.extra ? 5 : 2.65) + 7.6 * Math.abs(f.speed));
    f.x = clamp(f.x + Math.cos(f.a) * f.speed * L * dt, L * 0.095, this.w - L * 0.095);
    f.y = clamp(f.y + Math.sin(f.a) * f.speed * L * dt, L * 0.095, this.h - L * 0.095);
  }
}
