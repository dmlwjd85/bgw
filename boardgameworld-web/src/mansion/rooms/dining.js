/**
 * 첫째 방 · 식당. 좌표는 원화 1280×720 기준.
 * 이상한 점: slot은 셰이더 안의 번호, level은 1 쉬움~3 어려움(어려울수록 천천히 변한다).
 * always는 처음부터 이상한 것, at은 그 일이 장면에서 일어나는 때(초).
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
    { slot: 1, id: 'rain', level: 1, kind: '방향', name: '거꾸로 내리는 비', text: '가운데 창에서만 비가 서서히 하늘로 올라가요.', x: 1068, y: 270, rx: 52, ry: 150 },
    { slot: 2, id: 'fire', level: 1, kind: '이치', name: '굳어 가는 불', text: '왼쪽 벽난로 불이 서서히 굳어 그림이 돼요. 장작 소리도 잦아들어요.', x: 236, y: 520, rx: 62, ry: 76 },
    { slot: 3, id: 'arch', level: 1, kind: '변화', name: '문 너머의 손님', text: '어두운 문 안에서 누가 조금씩 다가와요.', x: 817, y: 395, rx: 66, ry: 125 },
    { slot: 4, id: 'mirror', level: 1, kind: '변화', name: '거울 속 여인', text: '방에는 아무도 없는데 거울 속에서 누가 조금씩 다가와요.', x: 640, y: 306, rx: 58, ry: 80 },
    { slot: 5, id: 'chandelier', level: 1, kind: '이치', name: '흔들리는 샹들리에', text: '아무도 건드리지 않았는데 샹들리에가 점점 크게 흔들려요.', x: 640, y: 118, rx: 118, ry: 98 },
    { slot: 15, id: 'chair', level: 1, kind: '변화', name: '사라지는 의자', text: '맨 앞 오른쪽 의자가 조금씩 옅어져 사라져요.', x: 938, y: 612, rx: 82, ry: 118 },
    { slot: 18, id: 'feet', level: 1, kind: '변화', name: '커튼 뒤의 맨발', text: '빨간 커튼이 조금씩 부풀더니 사람 모양이 돼요. 발도 보여요.', x: 1170, y: 545, rx: 74, ry: 162 },
    { slot: 6, id: 'portrait', level: 2, kind: '변화', name: '빈 초상화', text: '그림 속 신사가 조금씩 옅어지고 의자만 남아요.', x: 460, y: 330, rx: 72, ry: 90 },
    { slot: 7, id: 'glass', level: 2, kind: '이치', name: '미끄러지는 유리잔', text: '식탁 위 유리잔이 달팽이처럼 천천히 미끄러져요.', x: 672, y: 594, rx: 54, ry: 52 },
    { slot: 8, id: 'candle', level: 2, kind: '변화', name: '꺼지는 촛불', text: '샹들리에 오른쪽 끝 촛불 두 개가 서서히 꺼져요.', x: 720, y: 116, rx: 44, ry: 48 },
    { slot: 9, id: 'flash', level: 2, kind: '짝', name: '번개가 없는 창', text: '번개가 칠 때 맨 앞 창만 어두워요.', x: 1238, y: 270, rx: 72, ry: 240, at: [6.2, 7.6], always: true },
    { slot: 13, id: 'pendulum', level: 2, kind: '이치', name: '멈추는 시계추', text: '큰 시계의 추가 점점 느려지다 멈춰요. 똑딱 소리도 사라져요.', x: 106, y: 460, rx: 52, ry: 108 },
    { slot: 14, id: 'helmet', level: 2, kind: '변화', name: '돌아보는 갑옷', text: '갑옷이 아주 천천히 고개를 돌려 붉은 눈으로 우리를 봐요.', x: 1084, y: 320, rx: 54, ry: 58 },
    { slot: 17, id: 'cat', level: 2, kind: '변화', name: '눈을 뜨는 고양이', text: '자던 고양이가 슬그머니 노란 눈을 떠요.', x: 212, y: 655, rx: 84, ry: 52 },
    { slot: 19, id: 'mouse', level: 2, kind: '방향', name: '뒤로 달리는 생쥐', text: '생쥐가 꼬리부터 거꾸로 달려가요.', x: 1140, y: 686, rx: 150, ry: 36, at: [4.1, 5.5], always: true },
    { slot: 11, id: 'lady', level: 3, kind: '변화', name: '웃는 여인', text: '왼쪽 초상화의 여인이 조금씩 우리 쪽으로 고개를 돌리며 웃어요.', x: 236, y: 240, rx: 62, ry: 116 },
    { slot: 10, id: 'clock', level: 3, kind: '변화', name: '거꾸로 가는 시계', text: '10시 10분에 멈춰 있던 긴 바늘이 슬금슬금 거꾸로 돌아요.', x: 110, y: 320, rx: 50, ry: 56 },
    { slot: 16, id: 'cup', level: 3, kind: '변화', name: '사라지는 유리잔', text: '왼쪽 앞 유리잔이 조금씩 옅어져 사라져요.', x: 548, y: 605, rx: 44, ry: 52 },
    { slot: 12, id: 'sway', level: 3, kind: '방향', name: '바람을 거스르는 촛불', text: '촛불이 한쪽으로 쏠릴 때 하나만 반대로 누워요.', x: 668, y: 466, rx: 34, ry: 42 },
    { slot: 20, id: 'gaze', level: 3, kind: '변화', name: '고개 돌린 신사', text: '초상화 속 신사가 아주 천천히 옆을 봐요. 무슨 소리를 들었을까요?', x: 460, y: 330, rx: 72, ry: 90 },
    { slot: 21, id: 'face', level: 3, kind: '변화', name: '창밖의 얼굴', text: '창밖 어둠 속에서 하얀 얼굴이 조금씩 떠올라요.', x: 1234, y: 385, rx: 44, ry: 88 },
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
  /** 난롯불, 촛불, 창문 */
  beats: (sin) => [0.5 * sin(13) + 0.3 * sin(21, 1) + 0.2 * sin(34, 2), 0.6 * sin(7) + 0.4 * sin(17, 2), 0.7 * sin(2, -4.6) + 0.3 * sin(5, -11), 0],
  shader: `
vec3 scene(vec2 p){
  // 샹들리에: 평소에는 아주 조금만 흔들린다. 불꽃까지 함께 흔들려야 해서 맨 먼저 기울인다
  if (p.y < 260. && abs(p.x-640.) < 156.) p = turn(p, vec2(640.,-60.), mix(.004*drift(3.), .055*drift(4.), is(5))*soft(p, vec2(640.,120.), vec2(112.,100.)));
  // 맨 앞 창: 살짝 열린 한 짝이 바람에 삐걱거린다. 커튼은 이 바람에 흔들린다
  float gust = sin(beat(2.)-p.y*.013)+.45*sin(beat(5.)-p.y*.03+p.x*.05);
  if (within(p, vec4(1196.,296.,1242.,508.))) p.x += 1.7*beatNow.z*smoothstep(1198.,1226.,p.x)*smoothstep(1240.,1231.,p.x);
  vec3 m = tex(mask, p);
  vec2 q = p;
  // 촛불: 모두 같은 바람에 눕는다
  float s = on(12) && distance(p, vec2(668.,460.)) < 17. ? mix(sway, -1.25*sway, is(12)) : sway;
  if (m.r > 0.) q += m.r*vec2(-6.*s, 2.*sin(beat(13.)+p.x*.05));
  // 벽난로 불
  float alive = 1.-is(2), heat = alive*beatNow.x;
  if (m.g > 0.) q += m.g*alive*vec2(sin(p.y*.17+beat(11.))*1.7+sin(p.y*.33+beat(19.))*.9, sin(p.x*.22+p.y*.12+beat(17.))*4.2+sin(p.x*.42+beat(9.))*1.8);
  vec3 col = tex(room, q);
  float free = max(m.g, step(.05,m.r)*smoothstep(.5,.8,col.r)), cloak = 0.; // free: 스스로 빛나는 정도, cloak: 창을 가린 커튼

  // 시계추: 무게추 뒤에서 흔들린다
  if (abs(p.x-107.) < 16. && abs(p.y-468.) < 82.) {
    vec2 g = turn(p, vec2(102.7,386.), .034+.034*drift(5.)*(1.-is(13)));
    col = mix(col, tex(alt, g), tex(cut, g).g*(1.-tex(cut, p).b));
  }
  // 유령: 다른 그림과 달라진 곳만 떠다니며 겹친다
  if (on(3) && within(p, vec4(766.,264.,872.,518.))) {
    vec2 g = vec2(818.,510.)+(p-vec2(818.,510.)-vec2(3.5*drift(2.), 3.*drift(3.)-4.))/(.78+.24*is(3));
    g = clamp(g, vec2(766.,264.), vec2(872.,518.));
    vec3 c = tex(alt, g);
    float a = is(3)*box(p, vec4(768.,266.,870.,516.))*differ(c, tex(room, g))*(.86+.14*drift(9.));
    col = mix(col, c, a); free = max(free, a*.8);
  }
  if (on(4) && within(p, vec4(600.,248.,680.,372.))) {
    vec2 g = vec2(640.,372.)+(p-vec2(640.,372.)-vec2(1.5*drift(3.),0.))/(1.+.22*is(4));
    vec3 r = tex(room, p);
    float a = is(4)*box(p, vec4(602.,250.,678.,370.))*smoothstep(.17, .06, r.r-r.b);
    col = mix(col, tex(alt, g), a); free = max(free, a*.35);
  }
  // 다른 모습으로 바뀌는 것들
  float a = 0.;
  if (on(6)) a = is(6)*box(p, vec4(411.,261.,508.,398.));
  if (on(8)) a = max(a, is(8)*box(p, vec4(705.,90.,742.,137.)));
  if (on(15)) a = max(a, is(15)*box(p, vec4(784.,503.,1006.,730.)));
  if (on(16)) a = max(a, is(16)*box(p, vec4(514.,568.,573.,658.)));
  if (a > 0.) col = mix(col, tex(alt, p), a);
  // 아주 천천히 돌아보는 것들: 중간 모습은 alt2의 빈자리에 옮겨 두었다
  if (on(11) && within(p, vec4(198.,137.,274.,348.))) { vec2 d = push(p); col = mix(tex(room, p-d*is(11)), tex(alt, p+d*(1.-is(11))), is(11)); }
  if (on(20) && within(p, vec4(411.,261.,508.,399.))) col = stages(col, tex(alt2, p+vec2(130.,0.)), tex(alt2, p+vec2(260.,0.)), tex(alt2, p), is(20));
  if (on(14) && within(p, vec4(1053.,287.,1113.,349.))) {
    vec2 d = push(p);
    vec3 c = tex(alt, p+d*(1.-is(14)));
    col = mix(tex(room, p-d*is(14)), c, smoothstep(.08,.92,is(14)));
    free = max(free, smoothstep(.75,1.,is(14))*smoothstep(.18,.4,c.r-c.g)); // 붉은 눈
  }
  // 시계: 긴 바늘만 떼어 거꾸로 돌린다. 바늘 없는 문자판은 alt에 있다
  if (on(10) && within(p, vec4(90.,292.,129.,356.))) {
    const vec2 pin = vec2(109.,324.), oval = vec2(.62, 1.);
    vec3 dial = tex(alt, p);
    vec2 u = (p-pin)/oval;
    float w = 5.1*is(10);
    vec2 g = vec2(u.x*cos(w)-u.y*sin(w), u.x*sin(w)+u.y*cos(w));
    float r = length(g);
    float hand = smoothstep(.80, .90, dot(g/max(r,.1), vec2(.82,-.57)))*step(2.5, r)*step(r, 26.);
    vec3 shade = min(vec3(1.), tex(room, pin+g*oval)/max(tex(alt, pin+g*oval), vec3(.05)));
    float hour = step(u.x, 0.);
    float still = max(hour*step(r, 20.), step(length(u), 3.5));
    col = mix(dial, col, still)*mix(vec3(1.), shade, hand);
  }
  if (on(21)) {
    vec3 c = tex(alt2, p);
    float b = is(21)*box(p, vec4(1206.,314.,1240.,486.));
    col = mix(col, c, b); b *= differ(c, tex(room, p)); free = max(free, b*.8); cloak = b; // 얼굴 앞에는 비를 덜 그린다
  }
  if (on(7) && is(7) > 0. && within(p, vec4(630.,545.,720.,650.))) {
    float w = is(7);
    vec2 g = p-vec2(-34.*w, -9.*w);
    col = mix(col, tex(alt, p), box(p, vec4(664.,560.,713.,642.)));
    if (g.x > 664.) col = mix(col, tex(room, g), tex(cut, g).r);
  }
  // 고양이: 숨 쉬고, 꼬리와 귀를 까딱인다
  if (within(p, vec4(116.,594.,298.,708.))) {
    vec2 g = p;
    g.y = 690.+(g.y-690.)*(1.-.03*drift(3.)*soft(p, vec2(186.,655.), vec2(48.,36.)));
    g += soft(p, vec2(214.,682.), vec2(17.,11.))*vec2(1.5*drift(3.), 3.4*max(0.,drift(4.)));
    g = mix(g, turn(g, vec2(262.,640.), .22), soft(p, vec2(268.,632.), vec2(9.,9.))*max(pulse(2.9,.14), pulse(3.25,.14)));
    float w = is(17), f = max(tex(cut, g).r, step(.001, w)*box(p, vec4(118.,596.,296.,706.)));
    vec3 c = tex(alt, g);
    if (w > 0.) { vec3 e = tex(alt2, g); c = stages(c, tex(alt2, g+vec2(200.,0.)), tex(alt2, g+vec2(400.,0.)), e, w); free = max(free, smoothstep(.6,1.,w)*smoothstep(.12,.3,e.g-e.b)*smoothstep(.3,.5,e.g)*soft(p, vec2(252.,652.), vec2(24.,16.))); }
    col = mix(col, c, f);
  }
  // 커튼: 묶은 곳은 가만히, 나머지는 바람에 부푼다
  if (within(p, vec4(1100.,0.,1244.,704.))) {
    float hide = min(1., is(18)*3.)*smoothstep(335., 372., p.y); // 커튼 뒤 손님이 부풀기 시작하면 그 자락은 덜 흔들린다
    float w = smoothstep(4., 130., abs(p.y-450.))*smoothstep(30., 200., p.y)*(p.y > 450. ? .7 : 1.)*(1.-hide);
    vec2 g = p+vec2(w*3.6*gust, 0.);
    float f = tex(cut, g).r*box(p, vec4(1104.,-9.,1240.,674.));
    col = mix(col, tex(alt, g)*(1.+.13*w*sin(beat(2.)-p.y*.013+p.x*.11)), f);
    cloak = max(cloak, f);
    if (hide > 0.) {
      vec2 e = p+vec2(1.6*drift(2.)*smoothstep(690.,560.,p.y)*smoothstep(380.,430.,p.y), 0.);
      float b = hide*box(p, vec4(1103.,340.,p.y < 494. ? 1206. : 1237.,698.));
      vec3 c = tex(alt2, e-vec2(150.,0.));
      col = mix(col, stages(c, c, tex(alt2, e-vec2(300.,0.)), tex(alt2, e), is(18)), b); cloak = max(cloak, b);
    }
  }
  // 들보에서 줄을 타고 오르내리는 거미
  float drop = 208.+20.*drift(1.);
  if (abs(p.x-468.) < 14. && p.y > 170. && p.y < 250.) {
    col = mix(col, vec3(.62,.6,.56), .4*smoothstep(1.,.3,abs(p.x-468.))*step(p.y, drop));
    vec4 b = bug((turn(p, vec2(468.,drop), .12*drift(3.))-vec2(458.,drop-9.))/20., 4.);
    col = mix(col, b.rgb*.7, b.a);
  }
  // 바닥을 가로질러 의자 뒤를 지나 식탁보 밑으로 들어가는 생쥐
  float run = (t-4.1)/1.7;
  if (run > 0. && run < 1. && p.y > 630. && p.x > 820.) {
    vec2 c = vec2(1290.-464.*(on(19) ? 1.-run : run), 640.);
    float cloth = smoothstep(-1., 1., p.x-mix(884., 905., (p.y-657.)/63.)), seen = cloth*(1.-tex(cut, p).b*(1.-is(15)));
    col *= 1.-.5*seen*smoothstep(1.,.2,length((p-c-vec2(25.,53.))/vec2(23.,4.)));
    vec4 b = bug((p-c-vec2(0.,1.2*sin(t*38.)))/56., floor(mod(t*13., 4.)));
    col = mix(col, b.rgb*.42, b.a*seen);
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
  if (alive > .02 && within(p, vec4(200.,430.,262.,568.))) for (int i = 0; i < 6; i++) {
    float n = float(i), life = fract(t/10.*(3.+mod(n,2.))+hash(n));
    vec2 o = vec2(229.+(hash(n+9.)-.5)*30.+7.*sin(life*9.+n), 548.-104.*life);
    col += vec3(1.,.55,.16)*smoothstep(1.7,.3,distance(p,o))*(1.-life)*smoothstep(0.,.1,life)*alive;
  }
  // 문 너머로 흐르는 안개
  if (within(p, vec4(768.,262.,872.,520.))) {
    float mist = sin(p.x*.05+beat(1.)+sin(p.y*.045-beat(1.))*1.8)*sin(p.y*.038-beat(2.)+p.x*.021);
    float inside = smoothstep(.22,.08,max(col.r,col.b))*box(p, vec4(774.,280.,864.,514.));
    col += vec3(.05,.07,.10)*(.5+.5*mist)*inside*smoothstep(270.,480.,p.y);
  }
  // 창밖의 비
  if (m.b > .3) {
    float near = smoothstep(930.,1230.,p.x);
    vec3 drops = rain(p, near, 1.);
    if (on(1) && p.x > 1020. && p.x < 1120.) drops = mix(drops, rain(p, near, -1.), is(1));
    col += drops*m.b*(1.-cloak)*(1.-dark*.3);
  }
  // 열린 틈으로 들이치는 빗방울
  if (within(p, vec4(1160.,300.,1240.,520.))) for (int i = 0; i < 6; i++) {
    float n = float(i), life = fract(t/10.*(7.+mod(n,3.))+hash(n+3.));
    vec2 d = p-vec2(1236.-54.*life, 322.+n*27.+hash(n)*14.+44.*life*life);
    d = vec2(d.x+d.y*.7, d.y-d.x*.55);
    col += vec3(.42,.52,.62)*smoothstep(1.,.2,length(d/vec2(1.1,3.4)))*smoothstep(0.,.1,life)*(1.-life);
  }
  col += dust(p)*vec3(.30,.27,.2)*(.35+col)*smoothstep(90.,200.,p.y)*(1.-smoothstep(560.,640.,p.y));
  return col;
}`,
};
