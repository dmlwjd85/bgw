import { LOOP } from './rules.js';

/** 원화를 셰이더로 움직인다. 모든 움직임은 LOOP초에 딱 맞게 되풀이된다. 방마다 다른 부분은 rooms/*.js의 shader에 있다. */
const vertex = `attribute vec2 a; varying vec2 v; void main(){ v = a*.5+.5; gl_Position = vec4(a,0.,1.); }`;
const common = `precision highp float;
varying vec2 v;
uniform sampler2D room, alt, alt2, mask, cut, lamp, night, bugs; // lamp: 번개 빛, night: 깊은 밤 빛
uniform float t, sway, flash, dark;
uniform vec4 beatNow; // 화면 어디서나 같은 일렁임은 미리 셈해서 받는다(방마다 뜻이 다르다)
uniform vec2 k;       // 두 이상한 점이 지금 이상한 정도 0~1
uniform ivec2 odd;    // 두 이상한 점의 번호
uniform vec3 view;    // 보는 가운데(px), 배율
const vec2 size = vec2(1280., 720.);
const float TAU = 6.2831853;
float hash(float n){ return fract(sin(n*91.345)*47453.5453); }
bool on(int n){ return odd.x == n || odd.y == n; }
float is(int n){ return odd.x == n ? k.x : odd.y == n ? k.y : 0.; }
vec3 tex(sampler2D s, vec2 p){ return texture2D(s, p/size).rgb; }
// 가운데는 통째로, 가장자리로 갈수록 덜 움직이게
float soft(vec2 p, vec2 c, vec2 r){ return smoothstep(1.35, .85, length((p-c)/r)); }
float box(vec2 p, vec4 b){ vec2 q = smoothstep(b.xy-1.5, b.xy+1.5, p)*smoothstep(b.zw+1.5, b.zw-1.5, p); return q.x*q.y; }
bool within(vec2 p, vec4 b){ return p.x > b.x && p.y > b.y && p.x < b.z && p.y < b.w; }
vec2 turn(vec2 p, vec2 c, float a){ vec2 d = p-c; return c+vec2(d.x*cos(a)-d.y*sin(a), d.x*sin(a)+d.y*cos(a)); }
float beat(float n){ return t/${LOOP}.*TAU*n; }
float drift(float n){ return sin(beat(n)); }
float pulse(float c, float w){ return max(0., 1.-abs(t-c)/w); }
// 두 그림이 다른 만큼만 겹친다: 유령의 모양
float differ(vec3 a, vec3 b){ vec3 d = abs(a-b); return smoothstep(.02, .09, max(d.r, max(d.g, d.b))); }
vec4 bug(vec2 d, float cell){ return within(d, vec4(.01,.01,.99,.99)) ? texture2D(bugs, vec2((cell+d.x)/8., d.y)) : vec4(0.); }
// 어두운 밤과 번개. free: 스스로 빛나서 어두워지지 않는 정도, cap: 번개에 밝아지는 한도
vec3 relight(vec2 p, vec3 col, float free, float f, float cap){
  vec3 l = vec3(1.);
  if (dark > .004) { vec3 d = tex(night, p); l = mix(l, d*d*4., dark*(1.-free)); }
  if (f > .004) {
    vec3 b = tex(lamp, p); b *= b*4.;
    b = mix(vec3(dot(b, vec3(.2,.4,.4))), b, smoothstep(1.9, 4., cap)); // 가린 물건에는 뒤 창의 빛깔이 물들지 않게
    l = mix(l, min(b, vec3(cap)), f*(1.-free*.7));
  }
  return col*l;
}
// 창밖 빗줄기
vec3 rain(vec2 p, float near, float dir){
  vec3 c = vec3(0.);
  for (int i = 0; i < 3; i++) {
    float n = float(i), w = mix(5., 11., near)-n*1.6, span = mix(70., 150., near)-n*18.;
    float x = (p.x+p.y*.17+n*37.)/w, h = hash(floor(x)+n*17.);
    float line = smoothstep(.13, .05, abs(fract(x)-.5)), y = fract(p.y/span-dir*t/${LOOP}.*(26.-n*4.)+h);
    c += line*smoothstep(0.,.05,y)*smoothstep(.24,.12,y)*(.8-n*.2);
  }
  return c*vec3(.40,.50,.58);
}
// 빛 속을 떠다니는 먼지
float dust(vec2 p){
  vec2 c = floor(p/70.), m = p-(c+.5)*70.;
  if (dot(m, m) > 570.) return 0.; // 먼지가 다니는 자리 밖은 셈하지 않는다
  float h = hash(c.x*7.+c.y*131.);
  if (h < .2) return 0.;
  float g = hash(h*57.+c.x), d = distance(m, 22.*vec2(sin(beat(1.)+h*TAU), cos(beat(1.+floor(g*2.))+g*TAU)));
  return d > 1.9 ? 0. : smoothstep(1.9, .5, d)*(.5+.5*sin(beat(2.+floor(g*3.))+h*30.));
}
`;
const ending = `
void main(){
  vec2 p = view.xy + (vec2(v.x,1.-v.y)-.5)*size/view.z;
  vec3 col = scene(p);
  vec2 e = p/size-.5;
  col *= 1.-dark*.55*smoothstep(.16, .62, dot(e,e)*1.6);
  col += (hash(dot(gl_FragCoord.xy, vec2(.0129,.0782)))-.5)/255.;
  gl_FragColor = vec4(col, 1.);
}`;

/** 그림을 바꾸면 올린다. 기기에 남은 옛 그림과 섞이지 않는다. */
const artVersion = 3;
const textures = ['room', 'alt', 'alt2', 'mask', 'cut', 'lamp', 'night', 'bugs'];
const files = ['room.webp', 'alt.webp', 'alt2.webp', 'mask.png', 'cut.png', 'flash.webp', 'dark.webp', '../critters.png'];

const image = (src) =>
  new Promise((ok, no) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => no(Error('그림을 불러오지 못했어요. 인터넷을 확인하고 새로 고침해 주세요.'));
    img.src = src;
  });

const ease = (x) => x * x * (3 - 2 * x);
/** 일어나는 때가 있는 이상한 점은 서서히 나타났다 서서히 사라진다. */
export function amount(o, time) {
  if (!o) return 0;
  if (!o.at) return 1;
  const [from, to] = o.at;
  const edge = Math.min(0.5, (to - from) / 3);
  return ease(Math.max(0, Math.min(1, (time - from) / edge, (to - time) / edge)));
}
const wave = (time, n) => Math.sin((time / LOOP) * Math.PI * 2 * n);
const bump = (time, c, w) => Math.max(0, 1 - Math.abs(time - c) / w);
export const swayAt = (time) => wave(time, 3) * 0.7 + wave(time + 1.3, 7) * 0.3;
export const FLASH = 6.55;
export const flashAt = (time) => Math.min(1, bump(time, FLASH, 0.24) + 0.75 * bump(time, FLASH + 0.45, 0.4));

/** 장면을 그리는 무대. steady: 느린 기기에서도 화질을 낮추지 않는다(그림 검사용). */
export function createScene(canvas, base, { calm = false, steady = false } = {}) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: false });
  if (!gl) throw Error('이 기기에서는 움직이는 그림을 보여 줄 수 없어요.');
  // 메모리가 적은 기기에는 그림을 줄여서 올린다.
  const small = (navigator.deviceMemory || 8) <= 3 || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 4096;
  const cache = {};
  let room = null, // 지금 무대에 오른 방
    program = null,
    at = {},
    lost = false;

  const shrink = (img) => {
    if (!small || img.naturalWidth <= 1600) return img;
    const c = document.createElement('canvas');
    c.width = 1600;
    c.height = 900;
    c.getContext('2d').drawImage(img, 0, 0, 1600, 900);
    return c;
  };
  function setup() {
    if (program) gl.deleteProgram(program);
    program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, common + room.shader + ending],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.bindAttribLocation(program, 0, 'a');
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    cache[room.id].forEach((img, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.deleteTexture(gl.getParameter(gl.TEXTURE_BINDING_2D));
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      const format = textures[i] === 'bugs' ? gl.RGBA : gl.RGB;
      gl.texImage2D(gl.TEXTURE_2D, 0, format, format, gl.UNSIGNED_BYTE, shrink(img));
      for (const [key, value] of [
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      ])
        gl.texParameteri(gl.TEXTURE_2D, key, value);
      gl.uniform1i(gl.getUniformLocation(program, textures[i]), i);
    });
    at = Object.fromEntries(['t', 'sway', 'flash', 'dark', 'k', 'odd', 'view', 'beatNow'].map((n) => [n, gl.getUniformLocation(program, n)]));
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    lost = true;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    program = null;
    lost = false;
    if (room) setup();
  });

  // 버벅이면 그리는 크기를 조금씩 줄인다. 줄여도 빨라지지 않으면(절전 모드처럼) 되돌리고 그만둔다.
  let quality = 1,
    last = 0,
    count = 0,
    sum = 0,
    was = 0,
    done = steady;
  function pace() {
    const now = performance.now(),
      gap = now - last;
    last = now;
    if (done || gap > 200) return;
    sum += gap;
    if (++count < 50) return;
    const average = sum / count;
    count = sum = 0;
    if (was && average > was * 0.9) {
      quality /= 0.8;
      done = true;
      return;
    }
    was = 0;
    if (average > 25 && canvas.width > 900) {
      was = average;
      quality *= 0.8;
    }
  }

  return {
    /** 방의 그림을 내려받아 무대를 바꾼다. */
    async load(next) {
      cache[next.id] ??= await Promise.all(files.map((f) => image(new URL(`${next.id}/${f}?v=${artVersion}`, new URL(base, location.href)).href)));
      room = next;
      setup();
    },
    get room() {
      return room;
    },
    /** list: 지금 일어나는 이상한 점들(최대 둘), depth: 밤이 깊은 정도, look: [가운데x, 가운데y, 배율] */
    draw(time, list = [], depth = 0, look = [640, 360, 1]) {
      if (lost || !room) return;
      pace();
      // 화면에 보이는 크기만큼만 그린다. 큰 화면에서는 또렷하고 휴대폰에서는 가볍다.
      const width = Math.round(Math.min(2560, Math.max(960, canvas.clientWidth * Math.min(devicePixelRatio || 1, 2.5))) * quality);
      if (canvas.width !== width) {
        canvas.width = width;
        canvas.height = Math.round((width * 9) / 16);
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      const [a, b] = list;
      gl.uniform1f(at.t, time);
      gl.uniform1f(at.sway, swayAt(time));
      gl.uniform1f(at.flash, flashAt(time) * (calm ? 0.35 : 0.95));
      gl.uniform1f(at.dark, depth);
      gl.uniform4f(at.beatNow, ...room.beats((n, shift = 0) => Math.sin((time / LOOP) * Math.PI * 2 * n + shift)));
      gl.uniform2f(at.k, amount(a, time), amount(b, time));
      gl.uniform2i(at.odd, a?.slot ?? 0, b?.slot ?? 0);
      gl.uniform3f(at.view, ...look);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
