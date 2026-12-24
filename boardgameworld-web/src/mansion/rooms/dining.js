/**
 * 첫째 방 · 식당. 좌표는 원화 1280×720 기준.
 * 이상한 점: slot은 셰이더 안의 번호, at은 장면 안에서 일어나는 때(초, 없으면 내내), level은 1 쉬움~3 어려움.
 */
export const dining = {
  id: 'dining',
  name: '식당',
  diary: '저택 주인의 일기',
  story: [
    '밤마다 식탁을 차린다. 두 자리는 늘 비어 있다.',
    '폭풍이 치던 그날, 아이들은 숨바꼭질을 하러 나갔다.',
    '시계는 10시 10분에 맞춰 두었다. 아이들이 나간 시각이다.',
    '아내와 나는 그림이 되어, 벽에서 문만 바라보며 기다린다.',
    '고양이가 현관 쪽을 보고 운다. 아이들이 이 집에 와 있다.',
  ],
  oddities: [
    { slot: 1, id: 'rain', level: 1, kind: '방향', name: '거꾸로 내리는 비', text: '가운데 창에서만 비가 하늘로 올라가요.', x: 1068, y: 270, rx: 52, ry: 150 },
    { slot: 2, id: 'fire', level: 1, kind: '이치', name: '얼어붙은 불', text: '왼쪽 벽난로 불이 그림처럼 멈추고 장작 소리도 사라졌어요.', x: 236, y: 520, rx: 62, ry: 76 },
    { slot: 3, id: 'arch', level: 1, kind: '순간', name: '문 너머의 손님', text: '어두운 문 안에서 누가 떠올랐다 사라져요.', x: 817, y: 395, rx: 66, ry: 125, at: [1.4, 4] },
    { slot: 4, id: 'mirror', level: 1, kind: '순간', name: '거울 속 여인', text: '방에는 아무도 없는데 거울 속에서 누가 다가와요.', x: 640, y: 306, rx: 58, ry: 80, at: [4, 6.2] },
    { slot: 5, id: 'chandelier', level: 1, kind: '이치', name: '흔들리는 샹들리에', text: '아무도 건드리지 않았는데 샹들리에가 크게 흔들려요.', x: 640, y: 118, rx: 118, ry: 98 },
    { slot: 15, id: 'chair', level: 1, kind: '순간', name: '사라지는 의자', text: '맨 앞 오른쪽 의자가 통째로 없어졌다 돌아와요.', x: 938, y: 612, rx: 82, ry: 118, at: [2.4, 4.4] },
    { slot: 18, id: 'feet', level: 1, kind: '순간', name: '커튼 뒤의 맨발', text: '빨간 커튼 뒤에 누가 숨어 있어요. 발이 다 보여요.', x: 1170, y: 545, rx: 74, ry: 162, at: [0.6, 3] },
    { slot: 6, id: 'portrait', level: 2, kind: '순간', name: '빈 초상화', text: '그림 속 신사가 의자만 남기고 자리를 비워요.', x: 460, y: 330, rx: 72, ry: 90, at: [7.4, 9.2] },
    { slot: 7, id: 'glass', level: 2, kind: '이치', name: '걸어가는 유리잔', text: '식탁 위 유리잔이 혼자 미끄러져요.', x: 672, y: 594, rx: 54, ry: 52, at: [4.6, 7.4] },
    { slot: 8, id: 'candle', level: 2, kind: '순간', name: '꺼졌다 켜지는 촛불', text: '샹들리에 오른쪽 끝 촛불 두 개가 저 혼자 꺼져요.', x: 720, y: 116, rx: 44, ry: 48, at: [3, 4.8] },
    { slot: 9, id: 'flash', level: 2, kind: '짝', name: '번개가 없는 창', text: '번개가 칠 때 맨 앞 창만 어두워요.', x: 1238, y: 270, rx: 72, ry: 240, at: [6.2, 7.6] },
    { slot: 13, id: 'pendulum', level: 2, kind: '이치', name: '멈춘 시계추', text: '큰 시계의 추가 멈췄어요. 똑딱 소리도 들리지 않아요.', x: 106, y: 460, rx: 52, ry: 108 },
    { slot: 14, id: 'helmet', level: 2, kind: '순간', name: '돌아보는 갑옷', text: '갑옷이 고개를 돌려 붉은 눈으로 우리를 봐요.', x: 1084, y: 320, rx: 54, ry: 58, at: [2, 3.6] },
    { slot: 17, id: 'cat', level: 2, kind: '순간', name: '눈을 뜬 고양이', text: '자던 고양이가 노란 눈을 번쩍 뜨고 우리를 봐요.', x: 212, y: 655, rx: 84, ry: 52, at: [3.6, 5.6] },
    { slot: 19, id: 'mouse', level: 2, kind: '방향', name: '뒤로 달리는 생쥐', text: '생쥐가 꼬리부터 거꾸로 달려가요.', x: 1140, y: 686, rx: 150, ry: 36, at: [4.1, 5.5] },
    { slot: 11, id: 'lady', level: 3, kind: '순간', name: '웃는 여인', text: '왼쪽 초상화의 여인이 우리를 보고 씩 웃어요.', x: 236, y: 240, rx: 62, ry: 116, at: [5.2, 6.6] },
    { slot: 10, id: 'clock', level: 3, kind: '순간', name: '건너뛰는 시계', text: '10시 10분이던 시계가 잠깐 12시를 가리켜요.', x: 110, y: 320, rx: 50, ry: 56, at: [3.4, 5] },
    { slot: 16, id: 'cup', level: 3, kind: '순간', name: '사라지는 유리잔', text: '왼쪽 앞 유리잔이 잠깐 없어졌다 돌아와요.', x: 548, y: 605, rx: 44, ry: 52, at: [8, 9.4] },
    { slot: 12, id: 'sway', level: 3, kind: '방향', name: '바람을 거스르는 촛불', text: '모든 촛불이 한쪽으로 쏠릴 때 하나만 반대로 누워요.', x: 668, y: 466, rx: 34, ry: 42 },
    { slot: 20, id: 'gaze', level: 3, kind: '순간', name: '고개 돌린 신사', text: '초상화 속 신사가 옆을 봐요. 무슨 소리를 들었을까요?', x: 460, y: 330, rx: 72, ry: 90, at: [1.8, 4] },
    { slot: 21, id: 'face', level: 3, kind: '순간', name: '창밖의 얼굴', text: '번개가 치는 순간, 창밖에서 하얀 얼굴이 들여다봐요.', x: 1232, y: 400, rx: 48, ry: 92, at: [5.8, 7.8] },
  ],
  loops: [
    { clip: 'fire', pan: -0.6, volume: 0.34, not: 'fire' },
    { clip: 'rain', pan: 0.65, volume: 0.2 },
    { clip: 'wind', pan: 0, volume: 0.14 },
  ],
  cues: [
    { clip: 'tick', pan: -0.85, volume: 0.3, not: 'pendulum', at: [0.5, 2.5, 4.5, 6.5, 8.5] },
    { clip: 'tock', pan: -0.85, volume: 0.3, not: 'pendulum', at: [1.5, 3.5, 5.5, 7.5, 9.5] },
    { clip: 'mouse', pan: 0.6, volume: 0.22, at: [4.15] },
    { clip: 'thunder', pan: 0.4, volume: 0.42, at: [7.05] },
  ],
  /** 난롯불, 촛불 */
  beats: (sin) => [0.5 * sin(13) + 0.3 * sin(21, 1) + 0.2 * sin(34, 2), 0.6 * sin(7) + 0.4 * sin(17, 2), 0, 0],
  shader: `
vec3 scene(vec2 p){
  // 샹들리에: 평소에는 아주 조금만 흔들린다. 불꽃까지 함께 흔들려야 해서 맨 먼저 기울인다
  if (p.y < 260. && abs(p.x-640.) < 156.) p = turn(p, vec2(640.,-60.), (on(5) ? .055*drift(4.) : .004*drift(3.))*soft(p, vec2(640.,120.), vec2(112.,100.)));
  vec3 m = tex(mask, p);
  vec2 q = p;
  // 촛불: 모두 같은 바람에 눕는다
  float s = on(12) && distance(p, vec2(668.,460.)) < 17. ? -1.25*sway : sway;
  if (m.r > 0.) q += m.r*vec2(-6.*s, 2.*sin(beat(13.)+p.x*.05));
  // 벽난로 불
  float heat = on(2) ? 0. : beatNow.x;
  if (!on(2) && m.g > 0.) q += m.g*vec2(sin(p.y*.17+beat(11.))*1.7+sin(p.y*.33+beat(19.))*.9, sin(p.x*.22+p.y*.12+beat(17.))*4.2+sin(p.x*.42+beat(9.))*1.8);
  vec3 col = tex(room, q);
  float free = max(m.g, step(.05,m.r)*smoothstep(.5,.8,col.r)), cloak = 0.; // free: 스스로 빛나는 정도, cloak: 창을 가린 커튼

  // 시계추: 무게추 뒤에서 흔들린다
  if (abs(p.x-107.) < 16. && abs(p.y-468.) < 82.) {
    vec2 g = turn(p, vec2(102.7,386.), on(13) ? 0. : .034+.034*drift(5.));
    col = mix(col, tex(alt, g), tex(cut, g).g*(1.-tex(cut, p).b));
  }
  // 유령: 다른 그림과 달라진 곳만 떠다니며 겹친다
  if (on(3) && within(p, vec4(766.,264.,872.,518.))) {
    vec2 g = vec2(818.,510.)+(p-vec2(818.,510.)-vec2(3.5*drift(2.), 3.*drift(3.)-4.))/(.94+.08*is(3));
    g = clamp(g, vec2(766.,264.), vec2(872.,518.));
    vec3 c = tex(alt, g);
    float a = is(3)*box(p, vec4(768.,266.,870.,516.))*differ(c, tex(room, g))*(.86+.14*drift(9.));
    col = mix(col, c, a); free = max(free, a*.8);
  }
  if (on(4) && within(p, vec4(600.,248.,680.,372.))) {
    vec2 g = vec2(640.,372.)+(p-vec2(640.,372.)-vec2(1.5*drift(3.),0.))/(1.+.2*smoothstep(4.2,5.9,t));
    vec3 r = tex(room, p);
    float a = is(4)*box(p, vec4(602.,250.,678.,370.))*smoothstep(.17, .06, r.r-r.b);
    col = mix(col, tex(alt, g), a); free = max(free, a*.35);
  }
  // 다른 모습으로 바뀌는 것들
  float a = 0.;
  if (on(6)) a = is(6)*box(p, vec4(411.,261.,508.,398.));
  if (on(8)) a = max(a, is(8)*box(p, vec4(705.,90.,742.,137.)));
  if (on(10)) a = max(a, is(10)*box(p, vec4(87.,288.,131.,356.)));
  if (on(11)) a = max(a, is(11)*box(p, vec4(200.,139.,272.,346.)));
  if (on(14)) a = max(a, is(14)*box(p, vec4(1053.,287.,1113.,349.)));
  if (on(15)) a = max(a, is(15)*box(p, vec4(784.,503.,1006.,730.)));
  if (on(16)) a = max(a, is(16)*box(p, vec4(514.,568.,573.,658.)));
  if (a > 0.) {
    vec3 c = tex(alt, p);
    col = mix(col, c, a);
    if (on(14)) free = max(free, a*smoothstep(.18,.4,c.r-c.g)); // 붉은 눈
  }
  if (on(20)) col = mix(col, tex(alt2, p), is(20)*box(p, vec4(411.,261.,508.,398.)));
  if (on(21)) {
    float b = is(21)*box(p, vec4(1206.,314.,1278.,486.))*differ(tex(alt2, p), tex(room, p));
    col = mix(col, tex(alt2, p), b); free = max(free, b*.7);
  }
  if (on(7) && is(7) > 0. && within(p, vec4(630.,545.,720.,650.))) {
    float w = is(7);
    vec2 g = p-vec2(-34.*w, -9.*w+.7*sin(beat(40.))*w*(1.-w)*4.);
    col = mix(col, tex(alt, p), box(p, vec4(664.,560.,713.,642.)));
    if (g.x > 664.) col = mix(col, tex(room, g), tex(cut, g).r);
  }
  // 고양이: 숨 쉬고, 꼬리와 귀를 까딱인다
  if (within(p, vec4(116.,594.,298.,708.))) {
    vec2 g = p;
    g.y = 690.+(g.y-690.)*(1.-.03*drift(3.)*soft(p, vec2(186.,655.), vec2(48.,36.)));
    g += soft(p, vec2(214.,682.), vec2(17.,11.))*vec2(1.5*drift(3.), 3.4*max(0.,drift(4.)));
    g = mix(g, turn(g, vec2(262.,640.), .22), soft(p, vec2(268.,632.), vec2(9.,9.))*max(pulse(2.9,.14), pulse(3.25,.14)));
    float w = is(17), f = max(tex(cut, g).r, w*box(p, vec4(118.,596.,296.,706.)));
    vec3 c = tex(alt, g);
    if (w > 0.) { vec3 e = tex(alt2, g); c = mix(c, e, w); free = max(free, w*smoothstep(.12,.3,e.g-e.b)*smoothstep(.3,.5,e.g)*soft(p, vec2(252.,652.), vec2(24.,16.))); }
    col = mix(col, c, f);
  }
  // 커튼: 묶은 곳은 가만히, 나머지는 바람에 부푼다
  if (within(p, vec4(1100.,0.,1244.,704.))) {
    float hide = is(18)*smoothstep(330., 380., p.y);
    float w = smoothstep(4., 130., abs(p.y-450.))*smoothstep(30., 200., p.y)*(p.y > 450. ? .7 : 1.)*(1.-hide);
    float gust = sin(beat(2.)-p.y*.013)+.45*sin(beat(5.)-p.y*.03+p.x*.05);
    vec2 g = p+vec2(w*3.6*gust, 0.);
    float f = tex(cut, g).r*box(p, vec4(1104.,-9.,1240.,674.));
    col = mix(col, tex(alt, g)*(1.+.13*w*sin(beat(2.)-p.y*.013+p.x*.11)), f);
    cloak = f;
    if (hide > 0.) {
      vec2 e = p+vec2(1.6*drift(2.)*smoothstep(690.,560.,p.y)*smoothstep(380.,430.,p.y), 0.);
      float b = hide*box(p, vec4(1103.,340.,p.y < 494. ? 1206. : 1237.,698.));
      col = mix(col, tex(alt2, e), b); cloak = max(cloak, b);
    }
  }
  // 들보에서 줄을 타고 오르내리는 거미
  float drop = 208.+20.*drift(1.);
  if (abs(p.x-468.) < 14. && p.y > 170. && p.y < 250.) {
    col = mix(col, vec3(.62,.6,.56), .4*smoothstep(1.,.3,abs(p.x-468.))*step(p.y, drop));
    vec4 b = bug((turn(p, vec2(468.,drop), .12*drift(3.))-vec2(458.,drop-9.))/20., 4.);
    col = mix(col, b.rgb*.7, b.a);
  }
  // 바닥을 가로지르는 생쥐
  float run = (t-4.2)/1.2;
  if (run > 0. && run < 1. && p.y > 640. && p.x > 990.) {
    vec2 c = vec2(on(19) ? 950.+340.*run : 1290.-340.*run, 640.);
    col *= 1.-.5*smoothstep(1.,.2,length((p-c-vec2(25.,53.))/vec2(23.,4.)));
    vec4 b = bug((p-c-vec2(0.,1.2*sin(t*38.)))/56., floor(mod(t*13., 4.)));
    col = mix(col, b.rgb*.42, b.a);
  }

  // 빛: 깊어지는 밤, 번개, 그리고 불빛의 일렁임
  float f = flash;
  if (on(9) && p.x > 1150.) f *= 1.-m.b*(1.-cloak);
  col = relight(p, col, free, f, 4.);
  float hearth = smoothstep(380., 30., distance(p*vec2(1.,1.15), vec2(236.,644.)));
  float wick = beatNow.y;
  col *= 1.+heat*(1.-m.g*.6)*hearth*vec3(.24,.15,.06)*(1.+dark);
  col *= 1.+wick*vec3(.10,.07,.03)*(smoothstep(230.,20.,distance(p, vec2(640.,480.)))+.6*smoothstep(260.,40.,distance(p, vec2(640.,125.))))*(1.+dark);
  // 난로에서 튀는 불티
  if (!on(2) && within(p, vec4(200.,430.,262.,568.))) for (int i = 0; i < 6; i++) {
    float n = float(i), life = fract(t/10.*(3.+mod(n,2.))+hash(n));
    vec2 o = vec2(229.+(hash(n+9.)-.5)*30.+7.*sin(life*9.+n), 548.-104.*life);
    col += vec3(1.,.55,.16)*smoothstep(1.7,.3,distance(p,o))*(1.-life)*smoothstep(0.,.1,life);
  }
  // 문 너머로 흐르는 안개
  if (within(p, vec4(768.,262.,872.,520.))) {
    float mist = sin(p.x*.05+beat(1.)+sin(p.y*.045-beat(1.))*1.8)*sin(p.y*.038-beat(2.)+p.x*.021);
    float inside = smoothstep(.22,.08,max(col.r,col.b))*box(p, vec4(774.,280.,864.,514.));
    col += vec3(.05,.07,.10)*(.5+.5*mist)*inside*smoothstep(270.,480.,p.y);
  }
  // 창밖의 비
  if (m.b > .3) {
    float dir = on(1) && p.x > 1020. && p.x < 1120. ? -1. : 1.;
    col += rain(p, smoothstep(930.,1230.,p.x), dir)*m.b*(1.-cloak)*(1.-dark*.3);
  }
  col += dust(p)*vec3(.30,.27,.2)*(.35+col)*smoothstep(90.,200.,p.y)*(1.-smoothstep(560.,640.,p.y));
  return col;
}`,
};
