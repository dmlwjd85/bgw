import { LOOP } from './rules.js';

/** 원화 한 장을 셰이더로 움직인다. 모든 움직임은 LOOP초에 딱 맞게 되풀이된다. */
const vertex = `attribute vec2 a; varying vec2 v; void main(){ v = a*.5+.5; gl_Position = vec4(a,0.,1.); }`;
const fragment = `precision highp float;
varying vec2 v;
uniform sampler2D room, alt, mask, cut;
uniform float t, sway, flash, k; // k: 지금 이상한 정도 0~1
uniform int odd;
uniform vec3 view;               // 보는 가운데(px), 배율
const float TAU = 6.2831853;
float hash(float n){ return fract(sin(n*91.345)*47453.5453); }
// 가운데는 통째로, 가장자리로 갈수록 덜 움직이게
float soft(vec2 p, vec2 c, vec2 r){ return smoothstep(1.4, .8, length((p-c)/r)); }
float box(vec2 p, vec2 c, vec2 r){ vec2 q = smoothstep(r+4., r-4., abs(p-c)); return q.x*q.y; }
float beat(float n){ return t/${LOOP}.*TAU*n; }
void main(){
  vec2 p = view.xy + (vec2(v.x,1.-v.y)-.5)*vec2(1280.,720.)/view.z;
  // 샹들리에는 달린 불꽃까지 함께 흔들려야 해서 맨 먼저 기울인다
  if (odd == 5) { float a = .085*sin(beat(4.))*soft(p, vec2(640.,92.), vec2(118.,88.)); vec2 d = p-vec2(640.,-20.); p = vec2(640.,-20.)+vec2(d.x*cos(a)-d.y*sin(a), d.x*sin(a)+d.y*cos(a)); }
  vec3 m = texture2D(mask, p/vec2(1280.,720.)).rgb;
  vec2 q = p;
  // 촛불: 모두 같은 바람에 눕는다
  float s = sway;
  if (odd == 12 && distance(p, vec2(667.,402.)) < 18.) s = -sway;
  q.x -= m.r*7.*s;
  q.y += m.r*2.5*sin(beat(13.)+p.x*.05);
  // 벽난로 불
  float lit = 1.;
  if (odd != 2) {
    q += m.g*vec2(sin(p.y*.12+beat(11.))*3.+sin(p.y*.23+beat(19.))*1.6, sin(p.x*.16+p.y*.09+beat(17.))*7.+sin(p.x*.31+beat(9.))*3.);
    lit += (sin(beat(13.))*.5+sin(beat(21.)+1.)*.5)*(m.g*.16+.05*smoothstep(420.,60.,distance(p,vec2(250.,450.))));
  }
  // 물건이 움직이는 이상한 점
  if (odd == 10) { float b = .5-.5*cos(beat(4.)); vec2 c = vec2(640.,622.); q = mix(q, c+(q-c)/(1.+.2*b), soft(p, vec2(640.,598.), vec2(40.,40.))); }
  if (odd == 11) { float w = soft(p, vec2(36.,158.), vec2(26.,34.))*k; float a = -.24*w; vec2 c = vec2(37.,190.); vec2 d = q-c; q = c+vec2(d.x*cos(a)-d.y*sin(a), d.x*sin(a)+d.y*cos(a))-vec2(3.,0.)*w; }
  vec2 uv = q/vec2(1280.,720.);
  vec3 col = texture2D(room, uv).rgb;
  // 다른 모습이 비치는 이상한 점
  float a = 0.;
  if (odd == 3) a = box(p, vec2(769.,302.), vec2(36.,74.));
  if (odd == 4) a = box(p, vec2(642.,242.), vec2(26.,43.));
  if (odd == 6) a = box(p, vec2(510.,266.), vec2(26.,35.));
  if (odd == 8) a = box(p, vec2(744.,96.), vec2(18.,22.));
  if (a > 0.) col = mix(col, texture2D(alt, uv).rgb, a*k);
  if (odd == 7 && k > 0.) {
    vec2 g = (p-vec2(-27.,-5.)*k)/vec2(1280.,720.);
    col = mix(col, texture2D(alt, uv).rgb, box(p, vec2(693.,558.), vec2(26.,42.)));
    col = mix(col, texture2D(room, g).rgb, texture2D(cut, g).r);
  }
  col *= lit;
  // 번개와 비
  float f = flash;
  if (odd == 9 && p.x > 1100.) f = 0.;
  col += m.b*f*vec3(.34,.44,.55);
  col += flash*col*.35*smoothstep(500.,1250.,p.x)*(1.-m.b);
  if (m.b > .4) {
    float dir = (odd == 1 && p.x > 985. && p.x < 1070.) ? -1. : 1.;
    vec2 g = floor(p/2.)*2.;
    for (int i = 0; i < 2; i++) {
      float n = float(i), w = 11.-n*4., span = 150.-n*50.;
      float x = g.x+g.y*.2+n*37.;
      float c = floor(x/w), h = hash(c+n*17.);
      float on = step(fract(x/w)*w, 2.1);
      float y = fract(g.y/span-dir*beat(1.)/TAU*(24.-n*4.)+h);
      col += on*step(y, .17)*vec3(.26,.36,.42)*(.75-n*.3)*m.b;
    }
  }
  gl_FragColor = vec4(col, 1.);
}`;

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
  const art = await Promise.all(['room.webp', 'alt.webp', 'mask.png', 'cut.png'].map((f) => image(base + f)));
  canvas.width = 1280;
  canvas.height = 720;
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
export const slot = { rain: 1, fire: 2, arch: 3, mirror: 4, chandelier: 5, portrait: 6, glass: 7, candle: 8, flash: 9, napkin: 10, lady: 11, sway: 12 };
