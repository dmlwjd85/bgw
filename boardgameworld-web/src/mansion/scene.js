import { LOOP } from './rules.js';

/** 원화 한 장을 셰이더로 움직인다. 모든 움직임은 LOOP초에 딱 맞게 되풀이된다. */
const vertex = `attribute vec2 a; varying vec2 v; void main(){ v = a*.5+.5; gl_Position = vec4(a,0.,1.); }`;
const fragment = `precision highp float;
varying vec2 v;
uniform sampler2D room, alt, mask, cut;
uniform float t, sway, flash, k; // k: 지금 이상한 정도 0~1
uniform int odd;
uniform vec3 view;               // 보는 가운데(px), 배율
const vec2 size = vec2(1280., 720.);
const float TAU = 6.2831853;
float hash(float n){ return fract(sin(n*91.345)*47453.5453); }
// 가운데는 통째로, 가장자리로 갈수록 덜 움직이게
float soft(vec2 p, vec2 c, vec2 r){ return smoothstep(1.35, .85, length((p-c)/r)); }
float box(vec2 p, vec4 b){ vec2 q = smoothstep(b.xy-1.5, b.xy+1.5, p)*smoothstep(b.zw+1.5, b.zw-1.5, p); return q.x*q.y; }
vec2 turn(vec2 p, vec2 c, float a){ vec2 d = p-c; return c+vec2(d.x*cos(a)-d.y*sin(a), d.x*sin(a)+d.y*cos(a)); }
float beat(float n){ return t/${LOOP}.*TAU*n; }
void main(){
  vec2 p = view.xy + (vec2(v.x,1.-v.y)-.5)*size/view.z;
  // 샹들리에는 달린 불꽃까지 함께 흔들려야 해서 맨 먼저 기울인다
  if (odd == 5) p = turn(p, vec2(640.,-60.), .055*sin(beat(4.))*soft(p, vec2(640.,120.), vec2(112.,100.)));
  vec3 m = texture2D(mask, p/size).rgb;
  vec2 q = p;
  // 촛불: 모두 같은 바람에 눕는다
  float s = sway;
  if (odd == 12 && distance(p, vec2(668.,460.)) < 17.) s = -1.25*sway;
  q.x -= m.r*6.*s;
  q.y += m.r*2.*sin(beat(13.)+p.x*.05);
  // 벽난로 불
  float lit = 1.;
  if (odd != 2) {
    q += m.g*vec2(sin(p.y*.17+beat(11.))*1.7+sin(p.y*.33+beat(19.))*.9, sin(p.x*.22+p.y*.12+beat(17.))*4.2+sin(p.x*.42+beat(9.))*1.8);
    lit += (sin(beat(13.))*.5+sin(beat(21.)+1.)*.5)*(m.g*.14+.055*smoothstep(260.,40.,distance(p,vec2(236.,560.))));
  }
  vec2 uv = q/size;
  vec3 col = texture2D(room, uv).rgb;
  // 시계추: 무게추 뒤에서 흔들린다
  if (abs(p.x-107.) < 16. && abs(p.y-468.) < 82.) {
    vec2 g = turn(p, vec2(102.7,386.), odd == 13 ? 0. : .034+.034*sin(beat(5.)))/size;
    float a = texture2D(cut, g).g*(1.-texture2D(cut, p/size).b);
    col = mix(col, texture2D(alt, g).rgb, a);
  }
  // 다른 모습으로 바뀌는 이상한 점
  float a = 0.;
  if (odd == 3) a = box(p, vec4(768.,266.,870.,516.));
  if (odd == 4) a = box(p, vec4(602.,250.,678.,370.));
  if (odd == 6) a = box(p, vec4(411.,261.,508.,398.));
  if (odd == 8) a = box(p, vec4(705.,90.,742.,137.));
  if (odd == 11) a = box(p, vec4(200.,139.,272.,346.));
  if (odd == 14) a = box(p, vec4(1053.,287.,1113.,349.));
  if (odd == 15) a = box(p, vec4(784.,503.,1006.,730.));
  if (odd == 16) a = box(p, vec4(514.,568.,573.,658.));
  if (odd == 10) a = box(p, vec4(87.,288.,131.,356.));
  if (a > 0.) col = mix(col, texture2D(alt, odd == 8 ? p/size : uv).rgb, a*k);
  if (odd == 7 && k > 0.) {
    vec2 g = (p-vec2(-34.,-9.)*k)/size;
    col = mix(col, texture2D(alt, uv).rgb, box(p, vec4(664.,560.,713.,642.)));
    col = mix(col, texture2D(room, g).rgb, texture2D(cut, g).r);
  }
  col *= lit;
  // 번개와 비
  float f = flash;
  if (odd == 9 && p.x > 1150.) f = 0.;
  col += m.b*f*vec3(.36,.45,.55);
  col += flash*col*.3*smoothstep(560.,1250.,p.x)*(1.-m.b);
  if (m.b > .3) {
    float dir = (odd == 1 && p.x > 1020. && p.x < 1120.) ? -1. : 1.;
    float near = smoothstep(930., 1230., p.x); // 가까운 창일수록 빗줄기가 굵고 길다
    for (int i = 0; i < 3; i++) {
      float n = float(i), w = mix(5., 11., near)-n*1.6, span = mix(70., 150., near)-n*18.;
      float x = (p.x+p.y*.17+n*37.)/w, c = floor(x), h = hash(c+n*17.);
      float line = smoothstep(.13, .05, abs(fract(x)-.5));
      float y = fract(p.y/span-dir*beat(1.)/TAU*(26.-n*4.)+h);
      col += line*smoothstep(0.,.05,y)*smoothstep(.24,.12,y)*vec3(.40,.50,.58)*(.8-n*.2)*m.b;
    }
  }
  gl_FragColor = vec4(col, 1.);
}`;

/** 그림을 바꾸면 올린다. 기기에 남은 옛 그림과 섞이지 않는다. */
const artVersion = 2;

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
  if (!o?.at) return 1;
  const [from, to] = o.at;
  const edge = Math.min(0.5, (to - from) / 3);
  return ease(Math.max(0, Math.min(1, (time - from) / edge, (to - time) / edge)));
}
const wave = (time, n) => Math.sin((time / LOOP) * Math.PI * 2 * n);
const bump = (time, c, w) => Math.max(0, 1 - Math.abs(time - c) / w);
export const swayAt = (time) => wave(time, 3) * 0.7 + wave(time + 1.3, 7) * 0.3;
export const flashAt = (time) => Math.min(1, bump(time, 6.55, 0.22) + 0.7 * bump(time, 7.0, 0.3));

export async function createScene(canvas, base, calm = false) {
  const art = await Promise.all(['room.webp', 'alt.webp', 'mask.png', 'cut.png'].map((f) => image(`${base}${f}?v=${artVersion}`)));
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: false });
  if (!gl) throw Error('이 기기에서는 움직이는 그림을 보여 줄 수 없어요.');
  let at;
  function setup() {
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, 'a');
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    at = (name) => gl.getUniformLocation(program, name);
    art.forEach((img, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      for (const [key, value] of [
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      ])
        gl.texParameteri(gl.TEXTURE_2D, key, value);
      gl.uniform1i(at(['room', 'alt', 'mask', 'cut'][i]), i);
    });
    const slots = Object.fromEntries(['t', 'sway', 'flash', 'k', 'odd', 'view'].map((n) => [n, at(n)]));
    at = (name) => slots[name];
  }
  setup();
  let lost = false;
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    lost = true;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    setup();
    lost = false;
  });
  /** index: 이상한 점 번호(없으면 -1), o: 그 정보, view: [가운데x, 가운데y, 배율] */
  return function draw(time, index = -1, o = null, view = [640, 360, 1]) {
    if (lost) return;
    // 화면에 보이는 크기만큼만 그린다. 큰 화면에서는 또렷하고 휴대폰에서는 가볍다.
    const width = Math.min(2560, Math.max(960, Math.round(canvas.clientWidth * Math.min(devicePixelRatio || 1, 2.5))));
    if (canvas.width !== width) {
      canvas.width = width;
      canvas.height = Math.round((width * 9) / 16);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    gl.uniform1f(at('t'), time);
    gl.uniform1f(at('sway'), swayAt(time));
    gl.uniform1f(at('flash'), flashAt(time) * (calm ? 0.35 : 0.8));
    gl.uniform1f(at('k'), amount(o, time));
    gl.uniform1i(at('odd'), index + 1 ? slot[o.id] : 0);
    gl.uniform3f(at('view'), ...view);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
/** 셰이더 안의 번호. 규칙 파일의 순서를 바꿔도 어긋나지 않게 이름으로 잇는다. */
export const slot = {
  rain: 1, fire: 2, arch: 3, mirror: 4, chandelier: 5, portrait: 6, glass: 7, candle: 8,
  flash: 9, clock: 10, lady: 11, sway: 12, pendulum: 13, helmet: 14, chair: 15, cup: 16,
};
