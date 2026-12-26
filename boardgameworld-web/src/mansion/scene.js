import { LOOP } from './rules.js';

/**
 * 도트 무대. 960×540칸짜리 작은 화면에 층층이 그린 뒤 빛을 입혀 크게 보여 준다.
 * 물건은 저마다 떼어 낸 그림 장이라, 움직여도 둘레 그림은 한 칸도 바뀌지 않는다.
 * 방마다 다른 움직임은 rooms/*.js의 flow에 있다. 좌표는 1280×720으로 적고 여기서 칸으로 바꾼다.
 */
const W = 960,
  H = 540,
  DOT = W / 1280;
const files = ['base.webp', 'life.webp', 'flash.webp', 'dark.webp', '../critters.webp'];
/** 벌레 그림을 바꾸면 올린다. 방 그림은 저마다 내용으로 정한 번호(art.v)를 쓴다. 기기에 남은 옛 그림과 섞이지 않는다. */
const critterVersion = 6;
/** 스며들며 바뀌는 자리의 너비. 클수록 부드럽다 */
const BAND = 0.5;

const plane = `attribute vec2 a; varying vec2 v; void main(){ v = a*.5+.5; gl_Position = vec4(a,0.,1.); }`;
const shaders = {
  // 바탕
  base: [plane, `precision mediump float; varying vec2 v; uniform sampler2D art; void main(){ gl_FragColor = vec4(texture2D(art, vec2(v.x,1.-v.y)).rgb, 1.); }`],
  // 떼어 낸 그림 장. 투명도 1은 보통, .63은 스스로 빛나는 칸, 0은 빈칸이다.
  // 차례 그림(uv.zw)이 있으면 차례가 cut보다 앞선 칸부터 스며들듯 나타나고, cut이 음수이면 그만큼 옅어진다.
  // 스며드는 것은 두 번 그린다. 0은 빛깔을 비치게, 1은 빛나는 칸인지를 적는다
  sheet: [
    `attribute vec4 a; attribute vec4 b; attribute vec4 c; varying vec4 uv; varying vec4 how; uniform vec2 full;
     void main(){ uv = vec4(a.zw, b.xy)/full.xyxy; how = vec4(b.z, c.xyz); gl_Position = vec4(a.x/${W / 2}.-1., 1.-a.y/${H / 2}., 0., 1.); }`,
    `precision mediump float; varying vec4 uv; varying vec4 how; uniform sampler2D art; uniform float pass;
     void main(){
       vec4 one = texture2D(art, uv.xy); float turn = texture2D(art, uv.zw).r, seen = clamp((abs(how.x)*${(1 + BAND).toFixed(3)}-turn)*${(1 / BAND).toFixed(3)}, 0., 1.);
       if (how.x < 0.) seen = 1.-seen;
       if (one.a < .3 || seen < (pass > .5 ? .5 : .004)) discard;
       gl_FragColor = vec4(one.rgb*how.yzw, pass < .5 && how.x < 1.9 ? seen : step(one.a, .8) > .5 ? 0. : 1.);
     }`,
  ],
  // 비, 불티, 먼지처럼 작은 칸들. soak이 1이면 유리창 안에서만 보인다
  speck: [
    `attribute vec4 a; attribute vec4 b; varying vec4 col; varying vec2 at; varying float soak;
     void main(){ col = vec4(a.z, a.w, b.x, 1.)*b.y; soak = b.z; at = vec2(a.x/${W}., a.y/${H}.); gl_Position = vec4(at.x*2.-1., 1.-at.y*2., 0., 1.); }`,
    `precision mediump float; varying vec4 col; varying vec2 at; varying float soak; uniform sampler2D art;
     void main(){ if (soak > .5 && texture2D(art, at).a > .8) discard; gl_FragColor = vec4(col.rgb, 0.); }`,
  ],
  // 빛: 깊은 밤, 번개, 불빛의 일렁임. 밝기를 몇 단계로 끊어 도트 느낌을 지킨다
  light: [
    plane,
    `precision highp float; varying vec2 v; uniform sampler2D art, lamp, night, base; uniform float flash, dark; uniform vec4 mute; uniform vec4 fire[4]; uniform vec4 warm[4];
     float dither(vec2 p){ p = mod(p, 4.); vec2 h = floor(p*.5), l = p-h*2.; return (mod(2.*l.x+3.*l.y, 4.)*4.+mod(2.*h.x+3.*h.y, 4.))/16.; }
     void main(){
       vec4 c = texture2D(art, v); vec2 uv = vec2(v.x, 1.-v.y), p = uv*vec2(1280.,720.); float free = 1.-c.a; vec3 l = vec3(1.);
       if (dark > .004) { vec3 d = texture2D(night, uv).rgb; l = mix(l, d*d*4., dark*(1.-free)); }
       float f = flash;
       if (mute.z > 0. && p.x > mute.x && p.y > mute.y && p.x < mute.x+mute.z && p.y < mute.y+mute.w && texture2D(base, uv).a < .8) f *= 1.-warm[0].w;
       if (f > .004) { vec3 b = texture2D(lamp, uv).rgb; l = mix(l, b*b*4., f*(1.-free*.7)); }
       for (int i = 0; i < 4; i++) l *= 1.+fire[i].w*warm[i].rgb*smoothstep(fire[i].z, 0., distance(p, fire[i].xy))*(1.-free*.5);
       vec2 e = uv-.5; l *= 1.-dark*.5*smoothstep(.16, .62, dot(e,e)*1.6);
       l = floor(sqrt(l)*32.+.5+(dither(gl_FragCoord.xy)-.47)*.7)/32.;
       gl_FragColor = vec4(c.rgb*l*l, 1.);
     }`,
  ],
  // 큰 화면으로: 칸은 네모반듯하게, 칸과 칸 사이만 살짝 부드럽게
  show: [
    plane,
    `precision highp float; varying vec2 v; uniform sampler2D art; uniform vec3 view; uniform float fat;
     void main(){
       vec2 p = view.xy+(vec2(v.x,1.-v.y)-.5)*vec2(${W}.,${H}.)/view.z, s = floor(p+.5); p = s+clamp((p-s)*fat, -.5, .5);
       gl_FragColor = vec4(texture2D(art, vec2(p.x/${W}., 1.-p.y/${H}.)).rgb, 1.);
     }`,
  ],
};

const image = (src) =>
  new Promise((ok, no) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => no(Error('그림을 불러오지 못했어요. 인터넷을 확인하고 새로 고침해 주세요.'));
    img.src = src;
  });
const hash = (n) => {
  const v = Math.sin(n * 91.345) * 47453.5453;
  return v - Math.floor(v);
};
const wave = (time, n, shift = 0) => Math.sin((time / LOOP) * Math.PI * 2 * n + shift);
const bump = (time, c, w) => Math.max(0, 1 - Math.abs(time - c) / w);
const REST = 0.08;
export const FLASH = 6.55;
export const flashAt = (time) => Math.min(1, bump(time, FLASH, 0.24) + 0.75 * bump(time, FLASH + 0.45, 0.4));

export function createScene(canvas, base, { calm = false } = {}) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false });
  if (!gl) throw Error('이 기기에서는 움직이는 그림을 보여 줄 수 없어요.');
  const pictures = {}; // 내려받은 그림
  let made = null, // 그림 카드에 올려 둔 것들
    room = null,
    lost = false;
  const url = (path, v) => new URL(`${path}?v=${v}`, new URL(base, location.href)).href;
  const get = (path, v = critterVersion) => (pictures[path] ??= image(url(path, v)).then((img) => (pictures[path] = img), (e) => { delete pictures[path]; throw e; }));

  function setup() {
    const program = ([vertex, fragment], names) => {
      const p = gl.createProgram();
      for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
        const s = gl.createShader(type);
        gl.shaderSource(s, source);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      }
      ['a', 'b', 'c'].forEach((n, i) => gl.bindAttribLocation(p, i, n));
      gl.linkProgram(p);
      return { p, at: Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)])) };
    };
    const target = (filter) => {
      const t = texture(null, filter),
        f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      return { t, f };
    };
    const full = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, full);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.disable(gl.DITHER);
    made = {
      base: program(shaders.base, ['art']),
      sheet: program(shaders.sheet, ['art', 'full', 'pass']),
      speck: program(shaders.speck, ['art']),
      light: program(shaders.light, ['art', 'lamp', 'night', 'base', 'flash', 'dark', 'mute', 'fire', 'warm']),
      show: program(shaders.show, ['art', 'view', 'fat']),
      full,
      quads: gl.createBuffer(),
      textures: {},
      stage: target(gl.NEAREST),
      lit: target(gl.LINEAR),
    };
  }
  function texture(img, filter) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    if (img) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
    return t;
  }
  /** 그림을 카드에 올려 쓴다. 아직 못 받았으면 null */
  function use(path, unit, soft) {
    const img = pictures[path];
    gl.activeTexture(gl.TEXTURE0 + unit);
    if (!img || img.then) return null;
    const t = (made.textures[path] ??= texture(img, soft ? gl.LINEAR : gl.NEAREST));
    gl.bindTexture(gl.TEXTURE_2D, t);
    return img;
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    lost = true;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    setup();
  });
  setup();

  function whole(program) {
    gl.useProgram(program.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, made.full);
    gl.enableVertexAttribArray(0);
    gl.disableVertexAttribArray(1);
    gl.disableVertexAttribArray(2);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }
  // ---- 모아서 한꺼번에 그리기
  let heap = [],
    now = null,
    fade = 1, // 1보다 작으면 밑그림이 비친다
    soak = false; // 칸마다 다르게 비친다(스며들며 바뀌는 것)
  function flush() {
    if (!heap.length) return;
    const speck = now === 'speck',
      img = use(speck ? `${room.id}/base.webp` : now, 0),
      size = speck ? 8 : 12;
    if (img) {
      const program = speck ? made.speck : made.sheet;
      gl.useProgram(program.p);
      gl.uniform1i(program.at.art, 0);
      if (!speck) gl.uniform2f(program.at.full, img.naturalWidth, img.naturalHeight);
      gl.bindBuffer(gl.ARRAY_BUFFER, made.quads);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(heap), gl.STREAM_DRAW);
      for (let i = 0; i < 3; i++) {
        if (i * 4 >= size) gl.disableVertexAttribArray(i);
        else {
          gl.enableVertexAttribArray(i);
          gl.vertexAttribPointer(i, 4, gl.FLOAT, false, size * 4, i * 16);
        }
      }
      if (speck) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
      } else if (fade < 1) {
        gl.enable(gl.BLEND);
        gl.blendColor(0, 0, 0, fade);
        gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
      }
      if (!speck) gl.uniform1f(program.at.pass, 0);
      if (soak && !speck) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.colorMask(true, true, true, false);
      }
      gl.drawArrays(gl.TRIANGLES, 0, heap.length / size);
      gl.disable(gl.BLEND);
      if (soak && !speck) {
        gl.colorMask(false, false, false, true);
        gl.uniform1f(program.at.pass, 1);
        gl.drawArrays(gl.TRIANGLES, 0, heap.length / size);
        gl.colorMask(true, true, true, true);
      }
    }
    heap = [];
  }
  const kind = (k, alpha = 1, melt = false) => {
    if (now !== k || fade !== alpha || soak !== melt) flush();
    now = k;
    fade = alpha;
    soak = melt;
  };
  const white = [1, 1, 1];
  /** 네모 하나. corners: 화면의 칸, at: 그림 장의 자리, map: 칸마다 넘어가는 차례를 적은 장, cut: 지금까지 넘어온 차례 */
  function quad(path, corners, at, w, h, { tint = white, alpha = 1, map = at, cut = 2 } = {}) {
    kind(path, alpha, cut < 1.9);
    const uv = [[0, 0], [w, 0], [w, h], [0, h]];
    for (const i of [0, 1, 2, 0, 2, 3]) heap.push(corners[i][0], corners[i][1], at[0] + uv[i][0], at[1] + uv[i][1], map[0] + uv[i][0], map[1] + uv[i][1], cut, 0, tint[0], tint[1], tint[2], 0);
  }
  /** 0~1을 차례 그림의 값으로. 0이면 하나도, 1이면 모두 넘어온다 */
  const cut = (k) => Math.max(0.002, k * 1.01);
  const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

  /** life.webp에서 name의 n째 장이 있는 자리 */
  const cell = (name, n) => {
    const [, , w, h, , X, Y, per] = room.art.life[name];
    return [X + (n % per) * (w + 1), Y + Math.floor(n / per) * (h + 1)];
  };
  // ---- 방이 쓰는 붓
  const runs = {};
  let list = [],
    step = 0;
  const brush = {
    t: 0,
    hash,
    /** 이상한 점이 진행된 정도 0~1. 일어나지 않으면 0 */
    k: (id) => list.find((o) => o.id === id)?.k ?? 0,
    wave: (n, shift) => wave(brush.t, n, shift),
    /** 이름마다 따로 흐르는 시계. 빠르기를 바꾸면 느려지거나 멈춘다 */
    run: (name, speed = 1) => (runs[name] = (runs[name] ?? 0) + step * speed),
    /** 따로 흐르던 시계를 처음으로 되돌린다 */
    still: (name) => {
      delete runs[name];
    },
    /** 늘 움직이는 그림의 n째 장 */
    put(name, n, tint) {
      const [x, y, w, h, count] = room.art.life[name];
      quad(`${room.id}/life.webp`, rect(x, y, w, h), cell(name, ((Math.round(n) % count) + count) % count), w, h, { tint });
    },
    /** 둘레까지 떼어 낸 물건. 칸 단위로 통째로 옮길 수 있다(dx, dy). flat: x를 가운데로 좁힌 너비(-1이면 뒤집힌 모습). alpha: 비치는 정도. 둘레 그림은 바뀌지 않는다 */
    part(name, { n = 0, dx = 0, dy = 0, flat = 1, x: mid = 0, map, cut, alpha } = {}) {
      const [x, y, w, h, count] = room.art.life[name],
        to = (v) => mid * DOT + (v - mid * DOT) * flat + Math.round(dx),
        top = y + Math.round(dy);
      n = Math.max(0, Math.min(count - 1, Math.round(n)));
      quad(`${room.id}/life.webp`, [[to(x), top], [to(x + w), top], [to(x + w), top + h], [to(x), top + h]], cell(name, n), w, h, { map, cut, alpha });
    },
    /** 둘레까지 떼어 낸 물건을 (x, y)를 가운데로 돌린다. angle은 시계 방향 */
    turn(name, angle, x, y, { n = 0 } = {}) {
      const [l, t, w, h] = room.art.life[name],
        c = Math.cos(angle),
        r = Math.sin(angle),
        [ox, oy] = [x * DOT, y * DOT];
      quad(`${room.id}/life.webp`, rect(l - ox, t - oy, w, h).map(([a, b]) => [ox + a * c - b * r, oy + a * r + b * c]), cell(name, n), w, h);
    },
    /** 떼어 낸 조각이 차례대로 k만큼 나타난다 */
    reveal: (name, k, at) => brush.part(name, { ...at, map: cell(name, room.art.life[name][4] - 1), cut: cut(k) }),
    /** 떼어 낸 물건이 k만큼 다른 모습으로 바뀐다. 한쪽부터 스며들듯 바뀌고, 움직이면서도 바뀔 수 있다 */
    morph(name, k, at) {
      const map = cell(name, 2);
      brush.part(name, { ...at, map, cut: -cut(k) });
      brush.part(name, { ...at, n: 1, map, cut: cut(k) });
    },
    /** 흔들리던 것이 이상해질 때는 먼저 천천히 멈춘 다음 바뀐다. 멈춘 정도만큼 1에서 0으로 */
    calm: (...ids) => Math.max(0, 1 - Math.max(0, ...ids.map(brush.k)) / REST),
    /**
     * 이상한 점의 그림.
     * 0 돌아보거나 움직이는 것: 진행된 만큼의 한 장(frame을 주면 그 장, 0은 평소 모습)
     * 1 다른 것으로 바뀌는 것: 한쪽부터 스며들듯   2 생기거나 사라지는 것, 물드는 것: 천천히 비치며
     */
    odd(id, k = brush.k(id), frame) {
      const [x, y, w, h, count, per, way] = room.art.odd[id],
        path = `${room.id}/${id}.webp`,
        n = way ? 0 : Math.round(frame ?? k * count) - 1;
      if (k <= 0 || n < 0) return;
      const i = Math.min(count - 1, n),
        at = (v) => [(v % per) * w, Math.floor(v / per) * h];
      quad(path, rect(x, y, w, h), at(i), w, h, way === 1 ? { map: at(1), cut: cut(k) } : way === 2 ? { alpha: Math.min(1, k) } : {});
    },
    /** 지금 일어나는 이상한 점들의 그림을 모두 얹는다 */
    odds() {
      for (const { id, k } of list) {
        if (!room.art.odd[id]) continue;
        const o = room.oddities.find((v) => v.id === id);
        brush.odd(id, o.rest ? (k - REST) / (1 - REST) : k, o.frame?.(brush, k, room.art.odd[id][4]));
      }
    },
    /** 벌레와 낙엽. 가운데가 (x, y) */
    bug(cell, x, y, turn = 0, size = 1, flat = 1) {
      const r = 22 * size,
        c = Math.cos(turn),
        s = Math.sin(turn),
        X = Math.round(x * DOT),
        Y = Math.round(y * DOT);
      quad('critters.webp', [[-r, -r], [r, -r], [r, r], [-r, r]].map(([a, b]) => [X + a * flat * c - b * s, Y + a * flat * s + b * c]), [cell * 44, 0], 44, 44);
    },
    /** 빛나는 작은 네모(칸 단위 크기) */
    speck(x, y, color, power, w = 1, h = 1, soak = 0) {
      if (power < 0.02) return;
      kind('speck');
      const c = rect(Math.round(x * DOT), Math.round(y * DOT), w, h);
      for (const i of [0, 1, 2, 0, 2, 3]) heap.push(c[i][0], c[i][1], color[0], color[1], color[2], power, soak, 0);
    },
    /** 유리창 안의 비. areas: [x, y, 너비, 높이, 굵기, 방향 1 아래로 ~ -1 위로] */
    rain(areas, dim = 1) {
      areas.forEach(([x, y, w, h, near, way = 1], a) => {
        const count = Math.round((w / (7 + 5 * near)) * (h / 120) * 2.2),
          clock = brush.run(`rain${a}`, way);
        for (let i = 0; i < count; i++) {
          const n = i + a * 131,
            speed = (0.9 + 0.7 * hash(n)) * (0.7 + 0.6 * near),
            life = clock * speed + hash(n + 7),
            lap = Math.floor(life),
            v = life - lap,
            long = Math.round((4 + 7 * near) * (0.7 + 0.6 * hash(n + 3))),
            px = x + hash(n * 3.1 + lap * 1.7) * (w + h * 0.16) - v * h * 0.16;
          for (let j = 0; j < 2; j++) brush.speck(px - j * 1.33, y - 14 + v * (h + 20) + (j * long) / 2 / DOT, [0.4, 0.5, 0.58], dim * (0.34 + 0.4 * hash(n + 5)), 1, Math.ceil(long / 2), 1);
        }
      });
    },
    /** 떠다니는 먼지 */
    dust(areas, count = 26) {
      for (let i = 0; i < count; i++) {
        const [x, y, w, h, color] = areas[i % areas.length],
          g = hash(i + 40);
        brush.speck(x + hash(i) * w + 24 * wave(brush.t, 1, g * 6), y + hash(i + 9) * h + 20 * wave(brush.t, 1 + (i % 2), g * 9), color, 0.35 + 0.35 * wave(brush.t, 2 + (i % 3), g * 30));
      }
    },
    mute: null,
    lights: [],
  };

  return {
    /** 방의 그림을 내려받아 무대를 바꾼다. */
    async load(next) {
      await Promise.all(files.filter((f) => next.storm !== false || f !== 'flash.webp').map((f) => f.startsWith('../') ? get(f.slice(3)) : get(`${next.id}/${f}`, next.art.v)));
      room = next;
    },
    /** 이번에 나올 이상한 점의 그림을 미리 받아 둔다. */
    ready: (where, ids) => Promise.all(ids.filter((id) => where.art.odd[id]).map((id) => get(`${where.id}/${id}.webp`, where.art.v))),
    get room() {
      return room;
    },
    /** odd: 지금 일어나는 이상한 점들 { id, k: 진행된 정도 }, depth: 밤이 깊은 정도, look: [가운데x, 가운데y, 배율] */
    draw(time, odd = [], depth = 0, look = [640, 360, 1]) {
      if (lost || !room) return;
      const width = Math.round(Math.min(1920, Math.max(960, canvas.clientWidth * Math.min(devicePixelRatio || 1, 2.5))));
      if (canvas.width !== width) {
        canvas.width = width;
        canvas.height = Math.round((width * 9) / 16);
      }
      const old = brush.t;
      brush.t = time;
      step = time - old;
      if (step < -5) step += LOOP;
      step = Math.max(0, Math.min(0.2, step));
      // 그림이 아직 오지 않은 이상한 점은 나타나지 않은 것으로 친다
      list = odd.filter((o) => !room.art.odd[o.id] || (pictures[`${room.id}/${o.id}.webp`] && !pictures[`${room.id}/${o.id}.webp`].then));
      brush.mute = null;

      gl.viewport(0, 0, W, H);
      gl.bindFramebuffer(gl.FRAMEBUFFER, made.stage.f);
      whole(made.base);
      use(`${room.id}/base.webp`, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      now = null;
      brush.lights = room.flow(brush) ?? [];
      flush();

      gl.bindFramebuffer(gl.FRAMEBUFFER, made.lit.f);
      whole(made.light);
      const { at } = made.light;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, made.stage.t);
      use(`${room.id}/flash.webp`, 1, true);
      use(`${room.id}/dark.webp`, 2, true);
      use(`${room.id}/base.webp`, 3);
      ['art', 'lamp', 'night', 'base'].forEach((n, i) => gl.uniform1i(at[n], i));
      gl.uniform1f(at.flash, (room.storm === false ? 0 : flashAt(time)) * (calm ? 0.35 : 0.95));
      gl.uniform1f(at.dark, depth);
      gl.uniform4f(at.mute, ...(brush.mute?.box ?? [0, 0, 0, 0]));
      const fire = new Float32Array(16),
        warm = new Float32Array(16);
      brush.lights.slice(0, 4).forEach(([x, y, r, power, color], i) => {
        fire.set([x, y, r, power * (1 + depth)], i * 4);
        warm.set(color, i * 4);
      });
      warm[3] = brush.mute?.k ?? 0;
      gl.uniform4fv(at.fire, fire);
      gl.uniform4fv(at.warm, warm);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      whole(made.show);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, made.lit.t);
      gl.uniform1i(made.show.at.art, 0);
      gl.uniform3f(made.show.at.view, look[0] * DOT, look[1] * DOT, look[2]);
      gl.uniform1f(made.show.at.fat, Math.max(1, (canvas.width / W) * look[2]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
