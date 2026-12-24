/** 둘째 방 · 비바람 치는 현관 홀. 좌표는 원화 1280×720 기준. 항목 설명은 dining.js와 같다. */
export const hall = {
  id: 'hall',
  name: '현관 홀',
  diary: '계단 밑에서 찾은 쪽지',
  story: [
    '하나, 둘, 셋… 열까지 세고 찾으러 와.',
    '비를 맞고 돌아왔는데 아무도 우리를 못 봤어. 그래서 계속 숨어 있었어.',
    '동생은 계단 위에, 나는 커튼 뒤에. 인형이 망을 봐 줘.',
    '외투 아저씨가 그랬어. 손님이 우리를 찾아내면 숨바꼭질이 끝난대.',
    '찾았다! 이제 저녁 먹으러 식당에 갈게.',
  ],
  oddities: [
    { slot: 1, id: 'deer', level: 1, kind: '변화', name: '돌아보는 사슴', text: '벽에 걸린 사슴이 아주 천천히 고개를 돌려 우리를 봐요.', x: 124, y: 150, rx: 96, ry: 122 },
    { slot: 2, id: 'doll', level: 1, kind: '변화', name: '사라지는 인형', text: '흔들의자에 앉은 인형이 조금씩 옅어져 사라져요.', x: 238, y: 545, rx: 84, ry: 72 },
    { slot: 3, id: 'girl', level: 1, kind: '변화', name: '소녀가 나간 그림', text: '왼쪽 그림에서 소녀가 조금씩 옅어지고 의자만 남아요.', x: 464, y: 316, rx: 64, ry: 78 },
    { slot: 4, id: 'landing', level: 1, kind: '변화', name: '계단 위의 아이', text: '계단 위 어두운 문에서 하얀 아이가 조금씩 다가와요.', x: 626, y: 305, rx: 52, ry: 86 },
    { slot: 5, id: 'sheet', level: 1, kind: '변화', name: '천 아래 앉은 손님', text: '빈 의자를 덮은 천이 조금씩 부풀어 사람 모양이 돼요.', x: 968, y: 545, rx: 108, ry: 132 },
    { slot: 6, id: 'rocking', level: 1, kind: '이치', name: '혼자 흔들리는 의자', text: '아무도 밀지 않았는데 흔들의자가 점점 크게 흔들려요.', x: 238, y: 570, rx: 104, ry: 126 },
    { slot: 14, id: 'lantern', level: 1, kind: '이치', name: '기울어지는 등불', text: '바람에 흔들리던 등불이 조금씩 기울더니 그대로 멈춰요.', x: 616, y: 128, rx: 64, ry: 90 },
    { slot: 7, id: 'neck', level: 2, kind: '변화', name: '뒤로 도는 인형', text: '인형의 머리만 아주 천천히 뒤로 돌아가요.', x: 216, y: 508, rx: 56, ry: 56 },
    { slot: 8, id: 'coat', level: 2, kind: '변화', name: '모자를 쓴 외투', text: '걸려 있던 모자가 어느새 외투 위로 옮겨 가고 눈이 빛나요.', x: 92, y: 345, rx: 88, ry: 76 },
    { slot: 9, id: 'boy', level: 2, kind: '변화', name: '돌아앉는 소년', text: '오른쪽 그림 속 소년이 조금씩 등을 돌리고 앉아요.', x: 822, y: 316, rx: 64, ry: 78 },
    { slot: 10, id: 'ball', level: 2, kind: '변화', name: '계단의 빨간 공', text: '없던 공이 계단 위에 조금씩 생겨나요.', x: 709, y: 492, rx: 44, ry: 44 },
    { slot: 11, id: 'record', level: 2, kind: '이치', name: '저절로 도는 음반', text: '아무도 틀지 않은 축음기에서 낡은 왈츠가 점점 크게 들려요.', x: 1144, y: 480, rx: 72, ry: 96 },
    { slot: 12, id: 'steps', level: 2, kind: '변화', name: '젖은 발자국', text: '물웅덩이에서 작은 발자국이 하나씩 걸어 나와요.', x: 572, y: 646, rx: 90, ry: 72 },
    { slot: 13, id: 'gate', level: 2, kind: '변화', name: '대문 앞의 손님', text: '바깥 대문 앞에 등불을 든 누군가가 조금씩 나타나요.', x: 233, y: 418, rx: 44, ry: 50 },
    { slot: 15, id: 'shadow', level: 2, kind: '변화', name: '주인 없는 그림자', text: '벽에 아이 그림자가 조금씩 짙어져요.', x: 844, y: 482, rx: 42, ry: 58 },
    { slot: 16, id: 'fingers', level: 3, kind: '변화', name: '문 뒤의 손가락', text: '열린 문 뒤에서 하얀 손가락이 아주 천천히 나와요.', x: 389, y: 402, rx: 36, ry: 46 },
    { slot: 17, id: 'puddle', level: 3, kind: '짝', name: '물에 비친 여인', text: '아무도 없는데 물웅덩이에 거꾸로 선 사람이 조금씩 비쳐요.', x: 712, y: 652, rx: 88, ry: 44 },
    { slot: 18, id: 'face', level: 3, kind: '변화', name: '창밖의 얼굴', text: '깨진 창 너머에서 하얀 얼굴이 조금씩 떠올라요.', x: 1140, y: 346, rx: 42, ry: 62 },
    { slot: 19, id: 'drop', level: 3, kind: '방향', name: '거슬러 오르는 물방울', text: '물방울이 웅덩이에서 천장으로 올라가요.', x: 716, y: 440, rx: 42, ry: 260, always: true },
    { slot: 20, id: 'moth', level: 3, kind: '방향', name: '거꾸로 도는 나방', text: '등불 주위를 돌던 나방이 뒤로 날아요.', x: 640, y: 148, rx: 86, ry: 72, always: true },
  ],
  loops: [
    { clip: 'rain', pan: -0.6, volume: 0.36 },
    { clip: 'wind', pan: 0.2, volume: 0.24 },
    { clip: 'waltz', pan: 0.75, volume: 0.42, only: 'record' },
  ],
  cues: [
    { clip: 'drip', pan: 0.15, volume: 0.4, not: 'drop', at: [2.75, 7.75] },
    { clip: 'creak', pan: -0.65, volume: 0.34, only: 'rocking', at: [0.6, 3.1, 5.6, 8.1] },
    { clip: 'thunder', pan: -0.4, volume: 0.5, at: [7.05] },
  ],
  /** 바람, 등불의 일렁임, 등불의 기울기 */
  beats: (sin) => [0.6 * sin(2) + 0.4 * sin(3, 1), 0.5 * sin(9) + 0.3 * sin(17, 1) + 0.2 * sin(29), 0.032 * sin(2) + 0.012 * sin(3, 1), 0],
  shader: `
const vec2 hook = vec2(640.,-14.);
vec3 scene(vec2 p){
  vec3 m = tex(mask, p);
  vec2 q = p;
  float blow = beatNow.x; // 집 안을 지나는 바람
  // 문밖 나무와 거미줄이 바람에 흔들린다
  if (within(p, vec4(198.,236.,268.,420.))) q.x += m.b*smoothstep(400.,270.,p.y)*(2.2*blow+.8*sin(beat(9.)+p.y*.05));
  if (p.y < 230. && abs(p.x-640.) > 180.) q += vec2(1.3,.7)*sin(beat(3.)+p.x*.02)*(soft(p, vec2(285.,85.), vec2(48.,46.))+soft(p, vec2(985.,85.), vec2(44.,46.))+soft(p, vec2(400.,165.), vec2(44.,36.))+soft(p, vec2(905.,165.), vec2(48.,40.)));
  // 천장에서 물웅덩이로 떨어지는 물방울과 물결
  float wet = 0., fall = mod(t, 5.);
  if (within(p, vec4(610.,618.,822.,684.))) {
    vec2 d = (p-vec2(716.,653.))/vec2(1.,.27);
    float r = length(d), age = mod(t-2.8, 5.), way = on(19) ? -1. : 1.;
    if (on(19)) age = 5.-age;
    float w = sin(r*.42-age*15.)*exp(-age*1.15)*smoothstep(age*46.+16., age*46.-4., r)*exp(-r*.012);
    q += m.g*vec2(w*.9+.5*sin(p.y*.4+beat(5.)), w*1.7+.4*sin(p.x*.13+beat(4.)));
    wet = m.g*w;
  }
  vec3 col = tex(room, q);
  float free = 0., cloak = 0.;

  // 그 자리에서 바뀌는 것들
  float a = 0.;
  if (on(3)) a = max(a, is(3)*box(p, vec4(421.,257.,508.,373.)));
  if (on(8)) a = max(a, is(8)*box(p, vec4(8.,288.,180.,416.)));
  if (on(12)) { // 발자국은 웅덩이에서 가까운 것부터 하나씩
    float far = 1.-smoothstep(500., 650., p.x+(720.-p.y)*.25);
    a = max(a, box(p, vec4(490.,574.,660.,716.))*smoothstep(far*.8, far*.8+.2, is(12)));
  }
  if (a > 0.) {
    vec3 c = tex(alt, p);
    col = mix(col, on(12) && p.y > 560. && p.x < 670. ? col+(c-col)*1.7 : c, a);
    if (on(8)) free = max(free, smoothstep(.6,1.,a)*smoothstep(.35,.6,c.r)*soft(p, vec2(92.,318.), vec2(26.,12.)));
  }
  // 아주 천천히 돌아보는 것들: 중간 모습은 alt2의 빈자리에 옮겨 두었다
  if (on(1) && within(p, vec4(8.,18.,218.,280.))) {
    float n = is(1);
    vec2 d = push(p), far = vec2(236.,-4.), before = clamp(p-d*n, vec2(5.,15.), vec2(221.,283.)), after = clamp(p+d*(1.-n), vec2(5.,15.), vec2(221.,283.));
    float one = tex(cut, before+far).g*(1.-n), two = tex(cut, after+far).b*n;
    vec3 c = tex(alt, after);
    col = mix(tex(alt2, p+far), (tex(room, before)*one+c*two)/max(one+two, .01), min(1., one+two)); // 벽 위에서 머리만 돌아간다
    free = max(free, smoothstep(.7,1.,is(1))*smoothstep(.45,.7,c.r)*smoothstep(.2,.4,c.r-c.b)*soft(p, vec2(140.,152.), vec2(34.,16.)));
  }
  if (on(5) && within(p, vec4(860.,408.,1080.,672.))) col = stages(col, tex(alt2, p+vec2(30.,0.)), tex(alt2, p+vec2(-486.,40.)), tex(alt, p), is(5));
  if (on(9) && within(p, vec4(778.,256.,866.,373.))) col = stages(col, tex(alt2, p+vec2(0.,-240.)), tex(alt2, p+vec2(400.,160.)), tex(alt2, p), is(9));
  a = 0.;
  if (on(10)) a = max(a, is(10)*box(p, vec4(680.,462.,738.,522.)));
  if (on(15)) a = max(a, is(15)*box(p, vec4(820.,436.,868.,528.)));
  if (on(17)) a = max(a, is(17)*box(p, vec4(612.,620.,820.,684.)));
  if (a > 0.) {
    vec2 g = on(17) && p.y > 610. ? q+m.g*vec2(1.2*sin(p.y*.5+beat(6.)),0.) : p-vec2(on(15) ? 1.5*drift(3.)*smoothstep(520.,450.,p.y) : 0., 0.);
    col = mix(col, tex(alt2, g), a);
  }
  if (on(16)) { vec2 g = min(p+vec2(15.*(1.-is(16)), .8*drift(3.)), vec2(410.,438.)); vec3 c = tex(alt2, g); col = mix(col, c, smoothstep(0.,.8,is(16))*box(p, vec4(372.,372.,409.,436.))*differ(c, tex(room, g))); }
  if (on(18)) { vec3 c = tex(alt2, p); float b = is(18)*box(p, vec4(1064.,294.,1168.,398.))*differ(c, tex(room, p)); col = mix(col, c, b); free = max(free, b*.6); }
  if (on(13)) { vec2 g = p-vec2(1.2*drift(2.),0.); vec3 c = tex(alt, g); float b = is(13)*box(p, vec4(206.,388.,262.,443.))*differ(c, tex(room, g)); col = mix(col, c, b); free = max(free, b*smoothstep(.45,.75,c.r)); }
  if (on(4) && within(p, vec4(592.,216.,658.,380.))) {
    vec2 c = vec2(626.,374.), g = c+(p-c-vec2(2.2*drift(2.), 2.*drift(3.)-3.))/(.76+.26*is(4));
    g = clamp(g, vec2(592.,216.), vec2(658.,380.));
    vec3 e = tex(alt, g);
    float b = is(4)*box(p, vec4(596.,222.,650.,374.))*differ(e, tex(room, g))*(.85+.15*drift(9.));
    col = mix(col, e, b); free = max(free, b*.8);
  }

  // 바람에 굴러 들어오는 낙엽 한 장
  float roll = (t-2.)/4.6;
  if (roll > 0. && roll < 1. && p.y > 520.) {
    vec2 c = vec2(296.+470.*roll+22.*sin(roll*15.), 566.+66.*roll-24.*abs(sin(roll*12.))*(1.-roll));
    float in1 = smoothstep(0.,.08,roll)*smoothstep(1.,.93,roll);
    col *= 1.-.3*in1*smoothstep(1.,.1,length((p-vec2(c.x,572.+66.*roll))/vec2(11.,3.)));
    vec2 d = turn(p, c, -roll*19.)-c; d.y /= .35+.65*abs(cos(roll*21.));
    vec4 b = bug(d/24.+.5, 6.); col = mix(col, b.rgb*.85, b.a*in1);
  }

  // 흔들의자
  if (within(p, vec4(128.,430.,360.,706.))) {
    float rock = is(6)*.062*drift(4.);
    col *= 1.-.42*smoothstep(1.,.25,length((p-vec2(238.+rock*90.,672.))/vec2(92.,17.)))*smoothstep(640.,660.,p.y);
    vec2 g = turn(p, vec2(246.+rock*150.,690.), -rock);
    float f = tex(cut, g).r*box(g, vec4(136.,440.,346.,700.));
    vec3 c = tex(alt, g);
    if (on(2)) c = mix(c, tex(alt2, g-vec2(126.,430.)), is(2)); // 빈 흔들의자 그림은 왼쪽 위에 옮겨 두었다
    if (on(7) && within(g, vec4(176.,456.,276.,560.))) c = stages(c, tex(alt2, g+vec2(724.,-436.)), tex(alt2, g+vec2(834.,-436.)), tex(alt2, g), is(7));
    col = mix(col, c, f);
    cloak = f;
  }

  // 커튼: 봉과 묶은 끈 사이가 바람에 부푼다
  if (p.x > 990. && p.x < 1250. && p.y < 690.) {
    bool r = p.x > 1090.;
    float top = r ? 40. : 128., end = r ? 338. : 350.;
    float h = clamp((p.y-top)/(end-top), 0., 1.), w = sin(h*3.14159);
    w *= w;
    float puff = blow*.5+.5+.35*sin(beat(5.)-p.y*.02);
    vec2 g = p+vec2(w*(r ? 13. : -9.)*puff+w*2.*sin(beat(3.)-p.y*.045+p.x*.05), 0.);
    float f = tex(cut, g).r*(r ? box(g, vec4(1116.,20.,1240.,678.)) : box(g, vec4(1002.,92.,1068.,438.)));
    col = mix(col, tex(alt, g)*(1.+.16*w*sin(beat(3.)-p.y*.045+p.x*.13)), f);
    cloak = f;
  }

  // 저절로 도는 음반
  if (on(11) && within(p, vec4(1108.,494.,1188.,524.))) {
    vec2 d = (p-vec2(1148.,509.5))/vec2(33.,7.4);
    float r = length(d), g = atan(d.y, d.x)-beat(9.);
    float disc = is(11)*smoothstep(1.,.93,r)*smoothstep(1168.,1163.,p.x);
    col += disc*step(.42,r)*vec3(.30,.33,.38)*pow(abs(cos(g)), 14.)*(1.-.4*r);
    col = mix(col, vec3(.85,.72,.42), is(11)*smoothstep(.36,.3,r)*smoothstep(.55,.8,cos(g))*.8);
  }

  // 빛: 밤, 번개
  col = relight(p, col, free, flash, mix(4., p.x < 400. ? 1.25 : 1.9, cloak));
  // 등불과 등불이 던지는 빛
  float lean = mix(beatNow.z, .2, is(14));
  vec2 lamp0 = vec2(640.,142.), at = turn(lamp0, hook, lean);
  float wick = beatNow.y;
  float pool = smoothstep(430., 30., distance(p*vec2(1.,.9), at*vec2(1.,.9))), rest = smoothstep(430., 30., distance(p*vec2(1.,.9), lamp0*vec2(1.,.9)));
  col *= 1.+vec3(.34,.24,.10)*((pool-rest)*2.2+pool*wick*.22)*(1.+dark*.6);
  if (abs(p.x-640.) < 90. && p.y < 236.) {
    float near = distance(p, at);
    col += vec3(.36,.22,.07)*exp(-near*near/1500.)*(.55+.12*wick);
    vec2 g = turn(p, hook, -lean);
    float f = tex(cut, g).r*box(g, vec4(602.,-9.,678.,203.));
    vec2 e = g; float fm = tex(mask, g).r;
    e.x -= fm*(3.2*sin(beat(5.))+1.6*sin(beat(13.)+p.y*.2)); e.y += fm*1.6*sin(beat(11.));
    vec3 c = tex(alt, e);
    col = mix(col, c*(1.+.10*wick*smoothstep(.4,.8,c.r)), f);
    // 등불을 맴도는 나방
    float o = beat(2.)+.7*sin(beat(1.));
    vec2 b = at+vec2(50.*cos(o), 24.*sin(o)+5.*sin(beat(7.)));
    vec2 d = turn(p, b, -.5*cos(o)-(on(20) ? 3.14 : 0.))-b;
    d.x /= .35+.65*abs(sin(beat(37.)));
    vec4 s = bug(d/(17.+3.*sin(o))+.5, 5.);
    if (sin(o) > -.15 || f < .5) col = mix(col, s.rgb*1.05, s.a);
  }
  // 물방울
  float u = (mod(t-2.8, 5.)-4.35)/.65; // 떨어지는 동안 0~1
  if (on(19)) u = 1.-mod(t-2.8, 5.)/1.5;
  if (u > 0. && u < 1. && abs(p.x-716.) < 5.) {
    float y = 60.+590.*(on(19) ? u : u*u);
    vec2 d = (p-vec2(716.,y))/vec2(1.5, on(19) ? 5. : 3.+7.*u);
    col += vec3(.55,.68,.78)*smoothstep(1.,.2,length(d));
  }
  col += wet*vec3(.30,.36,.42);
  // 문밖과 창밖의 비, 달빛 속 먼지
  if (m.b > .2) col += rain(p, p.x < 400. ? .75 : .45, 1.)*m.b*(1.-cloak*(p.x < 400. ? 1. : .8))*(p.x < 400. ? .8 : 1.)*(1.-dark*.3);
  float beam = smoothstep(60., 10., abs((p.y-250.)-(1060.-p.x)*.62))*step(p.x, 1060.)*step(840., p.x);
  col += dust(p)*(vec3(.20,.25,.32)*(beam+.15)+vec3(.3,.22,.1)*pool*.6)*(.4+col);
  return col;
}`,
};
