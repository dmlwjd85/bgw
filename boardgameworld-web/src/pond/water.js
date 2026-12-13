// Leapfrog integration of a damped height field. Eight-bit slope map is shared by all layers.
export class Surface {
  constructor(w, h, maxCells = 340) {
    this.w = w;
    this.h = h;
    const scale = Math.min(0.32, maxCells / Math.max(w, h));
    this.cols = Math.max(8, Math.round(w * scale));
    this.rows = Math.max(8, Math.round(h * scale));
    const n = this.cols * this.rows;
    this.now = new Float32Array(n);
    this.past = new Float32Array(n);
    this.slope = new Uint8Array(n * 2).fill(128);
    this.rest = 0;
    this.life = 0;
  }
  drop(x, y, power) {
    this.life = 3.6;
    const u = (this.cols * x) / this.w,
      v = (this.rows * y) / this.h;
    for (let j = Math.max(1, Math.floor(v) - 5); j <= Math.min(this.rows - 2, v + 5); j++)
      for (let i = Math.max(1, Math.floor(u) - 5); i <= Math.min(this.cols - 2, u + 5); i++) {
        const d = (i - u) ** 2 + (j - v) ** 2;
        this.now[i + j * this.cols] += power * 1.6 * (1 - d * 0.24) * Math.exp(-d * 0.24);
      }
    this.gradients();
  }
  step(dt) {
    if (this.life <= 0) return;
    this.life -= dt;
    this.rest += dt;
    const w = this.cols;
    while (this.rest >= 1 / 100) {
      this.rest -= 1 / 100;
      const a = this.now,
        b = this.past;
      for (let j = 1; j < this.rows - 1; j++)
        for (let i = j * w + 1; i < (j + 1) * w - 1; i++) {
          const lap = a[i - 1] + a[i + 1] + a[i - w] + a[i + w] - 4 * a[i];
          b[i] = (2 * a[i] - b[i] + 0.41 * lap) * 0.981;
        }
      this.now = b;
      this.past = a;
    }
    this.gradients();
    if (this.life <= 0) {
      this.now.fill(0);
      this.past.fill(0);
      this.slope.fill(128);
    }
  }
  gradients() {
    const w = this.cols,
      a = this.now,
      s = this.slope;
    for (let i = w + 1; i < a.length - w - 1; i++) {
      s[2 * i] = Math.max(0, Math.min(255, 128 + 103 * (a[i + 1] - a[i - 1]) + 0.5));
      s[2 * i + 1] = Math.max(0, Math.min(255, 128 + 103 * (a[i + w] - a[i - w]) + 0.5));
    }
  }
}
