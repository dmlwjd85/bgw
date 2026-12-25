import art from './library.art.js';

/** 셋째 방 · 서재. 좌표는 원화 1280×720 기준. 항목 설명은 dining.js와 같다. */
export const library = {
  id: 'library',
  art,
  name: '서재',
  diary: '책갈피로 쓰던 편지',
  story: [
    '아이들을 찾으려고 책을 모두 뒤졌다. 숨바꼭질 이야기는 한 줄도 없었다.',
    '사다리가 밤마다 조금씩 옮겨 가 있다. 높은 곳을 보라는 뜻일까.',
    '까마귀가 아이 목소리로 숫자를 센다. 하나, 둘, 셋.',
    '책장 뒤에서 웃음소리가 들렸다. 벽을 두드리니 저쪽에서도 두드렸다.',
    '책장이 열렸다. 안에는 작은 신발 두 켤레가 나란히 놓여 있었다.',
  ],
  oddities: [
    { id: 'secretDoor', level: 1, kind: '변화', name: '열리는 책장', text: '사다리 뒤 책장이 조금씩 사라지고 어두운 통로가 나타나요.', x: 212, y: 440, rx: 70, ry: 200 },
    { id: 'guest', level: 1, kind: '변화', name: '의자에 앉은 사람', text: '빈 의자에 백발의 누군가가 등을 돌리고 앉아 있어요.', x: 640, y: 420, rx: 72, ry: 100 },
    { id: 'ravenGone', level: 1, kind: '변화', name: '빈 새장', text: '새장 문이 열리고 까마귀가 사라져요.', x: 1036, y: 384, rx: 74, ry: 66 },
    { id: 'ravenWings', level: 1, kind: '변화', name: '날개를 편 까마귀', text: '얌전하던 까마귀가 날개를 활짝 펴고 부리를 벌려요.', x: 1055, y: 375, rx: 72, ry: 56 },
    { id: 'catSit', level: 1, kind: '변화', name: '일어나 앉은 고양이', text: '자던 고양이가 일어나 앉아 우리를 봐요.', x: 744, y: 614, rx: 66, ry: 70 },
    { id: 'catArch', level: 1, kind: '변화', name: '등을 세운 고양이', text: '고양이가 등을 세우고 털을 곤두세워요.', x: 738, y: 614, rx: 70, ry: 68 },
    { id: 'catGone', level: 1, kind: '변화', name: '사라지는 고양이', text: '깔개 위 고양이가 조금씩 작아지다 사라져요.', x: 736, y: 640, rx: 72, ry: 46 },
    { id: 'catFloat', level: 1, kind: '이치', name: '떠오르는 고양이', text: '고양이가 잠든 채로 둥실 떠올라요.', x: 736, y: 616, rx: 76, ry: 70 },
    { id: 'headless', level: 1, kind: '변화', name: '머리 없는 흉상', text: '대리석 흉상의 머리가 조금씩 사라져요.', x: 405, y: 326, rx: 60, ry: 68 },
    { id: 'skullGlobe', level: 1, kind: '변화', name: '해골이 된 지구본', text: '둥근 지구본이 조금씩 커다란 해골로 바뀌어요.', x: 902, y: 446, rx: 58, ry: 62 },
    { id: 'lampOut', level: 1, kind: '변화', name: '깨진 등', text: '초록 갓에 금이 가고 등불이 꺼져요.', x: 536, y: 410, rx: 56, ry: 74 },
    { id: 'ladderMove', level: 1, kind: '이치', name: '혼자 움직이는 사다리', text: '아무도 밀지 않았는데 사다리가 왼쪽으로 굴러가요.', x: 240, y: 414, rx: 96, ry: 220 },
    { id: 'shipGone', level: 1, kind: '변화', name: '사라진 배', text: '그림 속 돛단배가 사라지고 바다만 남아요.', x: 885, y: 292, rx: 58, ry: 74 },
    { id: 'rain', level: 1, kind: '방향', name: '거꾸로 내리는 비', text: '창밖의 비가 서서히 하늘로 올라가요.', x: 640, y: 290, rx: 104, ry: 160 },
    { id: 'skullOpen', level: 2, kind: '변화', name: '입을 벌린 해골', text: '선반의 해골이 이쪽을 보며 입을 크게 벌려요.', x: 65, y: 368, rx: 44, ry: 48 },
    { id: 'moonEye', level: 2, kind: '변화', name: '달의 눈', text: '둥근 달이 조금씩 노란 고양이 눈으로 변해요.', x: 692, y: 188, rx: 42, ry: 40 },
    { id: 'hand', level: 2, kind: '변화', name: '책 사이의 손', text: '오른쪽 책장 책 사이에서 하얀 손이 나와요.', x: 988, y: 304, rx: 44, ry: 38 },
    { id: 'face', level: 2, kind: '변화', name: '창밖의 여인', text: '오른쪽 아래 유리창 너머로 하얀 여인이 들여다봐요.', x: 713, y: 388, rx: 44, ry: 52 },
    { id: 'catBig', level: 2, kind: '변화', name: '커지는 고양이', text: '고양이가 조금씩 부풀어 아주 커다래져요.', x: 736, y: 626, rx: 106, ry: 64 },
    { id: 'catWhite', level: 2, kind: '변화', name: '하얗게 변하는 고양이', text: '까만 고양이의 털이 조금씩 하얘져요.', x: 736, y: 640, rx: 72, ry: 46 },
    { id: 'catDesk', level: 2, kind: '짝', name: '책상 위의 고양이', text: '똑같은 고양이가 책상 위에도 나타나 자고 있어요.', x: 712, y: 446, rx: 54, ry: 38 },
    { id: 'owlGone', level: 2, kind: '변화', name: '사라진 올빼미', text: '책장 위 올빼미가 조금씩 작아지다 사라져요.', x: 240, y: 80, rx: 48, ry: 64 },
    { id: 'skullGone', level: 2, kind: '변화', name: '사라진 해골', text: '선반의 해골이 사라지고 책만 보여요.', x: 65, y: 368, rx: 44, ry: 48 },
    { id: 'ladderGone', level: 2, kind: '변화', name: '사라진 사다리', text: '책장에 기대 있던 사다리가 조금씩 사라져요.', x: 262, y: 420, rx: 82, ry: 216 },
    { id: 'globeGone', level: 2, kind: '변화', name: '사라진 지구본', text: '창가의 지구본이 받침대째 사라져요.', x: 904, y: 480, rx: 60, ry: 92 },
    { id: 'booksFloat', level: 2, kind: '이치', name: '떠오르는 책', text: '깔개 옆에 쌓인 책이 둥실 떠올라요.', x: 842, y: 610, rx: 56, ry: 66 },
    { id: 'quill', level: 2, kind: '이치', name: '글 쓰는 깃펜', text: '깃펜이 혼자 일어나 책에 글을 써요.', x: 606, y: 436, rx: 62, ry: 44 },
    { id: 'candleOut', level: 2, kind: '변화', name: '꺼지는 촛불', text: '오른쪽 촛대의 촛불이 하나씩 꺼져요.', x: 1204, y: 392, rx: 56, ry: 46 },
    { id: 'stickFloat', level: 2, kind: '이치', name: '떠오르는 촛대', text: '세 갈래 촛대가 탁자에서 천천히 떠올라요.', x: 1204, y: 424, rx: 50, ry: 100 },
    { id: 'lampBlue', level: 2, kind: '변화', name: '보랏빛 등불', text: '따뜻하던 등불 빛이 조금씩 보랏빛으로 변해요.', x: 536, y: 410, rx: 60, ry: 76 },
    { id: 'shipNear', level: 2, kind: '변화', name: '다가오는 배', text: '그림 속 배가 조금씩 이쪽으로 다가와요.', x: 885, y: 292, rx: 58, ry: 74 },
    { id: 'tilt', level: 2, kind: '이치', name: '기울어지는 그림', text: '바다 그림이 조금씩 한쪽으로 기울어요.', x: 885, y: 292, rx: 80, ry: 92 },
    { id: 'mouse', level: 2, kind: '변화', name: '서재의 생쥐', text: '생쥐가 깔개 앞을 끝에서 끝까지 달려가요.', x: 640, y: 696, rx: 620, ry: 36, at: [2.4, 7.4], always: true },
    { id: 'spider', level: 2, kind: '변화', name: '지구본의 거미', text: '지구본 위에서 까만 거미가 자라나요.', x: 906, y: 444, rx: 46, ry: 46 },
    { id: 'wallWord', level: 2, kind: '변화', name: '벽의 글씨', text: '흉상 위 돌벽에 ‘쉿’이라는 글씨가 새겨져요.', x: 402, y: 214, rx: 48, ry: 46 },
    { id: 'soles', level: 2, kind: '변화', name: '젖은 발자국', text: '사다리 아래 마룻바닥에 작은 맨발 자국이 하나씩 찍혀요.', x: 404, y: 690, rx: 110, ry: 36 },
    { id: 'owlRed', level: 3, kind: '변화', name: '붉은 눈의 올빼미', text: '올빼미의 노란 눈이 조금씩 붉어져요.', x: 254, y: 52, rx: 42, ry: 40 },
    { id: 'bustSmile', level: 3, kind: '변화', name: '웃는 흉상', text: '찡그리던 흉상이 이쪽을 보며 웃어요.', x: 412, y: 304, rx: 44, ry: 48 },
    { id: 'bookEyes', level: 3, kind: '변화', name: '책 속의 눈', text: '펼친 책에 두 눈이 그려져 우리를 봐요.', x: 640, y: 456, rx: 54, ry: 36 },
    { id: 'catFlip', level: 3, kind: '방향', name: '돌아누운 고양이', text: '고양이가 어느새 반대쪽을 보고 누워 있어요.', x: 738, y: 640, rx: 76, ry: 46 },
    { id: 'sandUp', level: 3, kind: '방향', name: '거꾸로 흐르는 모래', text: '모래시계의 모래가 아래에서 위로 올라가요.', x: 107, y: 362, rx: 36, ry: 50, always: true },
    { id: 'glassGone', level: 3, kind: '변화', name: '사라진 모래시계', text: '해골 옆 모래시계가 사라지고 책이 보여요.', x: 107, y: 362, rx: 36, ry: 50 },
    { id: 'chessGone', level: 3, kind: '변화', name: '사라진 체스판', text: '둥근 탁자 위 체스판이 말과 함께 사라져요.', x: 1132, y: 508, rx: 84, ry: 38 },
    { id: 'shipFlip', level: 3, kind: '방향', name: '돌아가는 배', text: '배가 어느새 반대쪽으로 가고 있어요.', x: 885, y: 292, rx: 58, ry: 74 },
    { id: 'booksTall', level: 3, kind: '짝', name: '높아지는 책더미', text: '세 권이던 책더미가 점점 높아져요.', x: 842, y: 592, rx: 54, ry: 88 },
    { id: 'crack', level: 3, kind: '변화', name: '갈라지는 벽', text: '바다 그림 위쪽 돌벽에 금이 조금씩 뻗어요.', x: 932, y: 134, rx: 78, ry: 76 },
    { id: 'candleLean', level: 3, kind: '방향', name: '바람을 거스르는 촛불', text: '촛불이 한쪽으로 쏠릴 때 가운데 하나만 반대로 누워요.', x: 1204, y: 370, rx: 34, ry: 40 },
    { id: 'mothBack', level: 3, kind: '방향', name: '거꾸로 도는 나방', text: '등불을 맴돌던 나방이 뒤로 날아요.', x: 536, y: 382, rx: 76, ry: 60, always: true },
    { id: 'palm', level: 3, kind: '변화', name: '창문의 손자국', text: '왼쪽 유리창에 하얀 손자국이 떠올라요.', x: 619, y: 330, rx: 38, ry: 42 },
    { id: 'glowBook', level: 3, kind: '변화', name: '빛나는 책', text: '왼쪽 책장의 붉은 책 한 권이 조금씩 빛나요.', x: 112, y: 470, rx: 40, ry: 60 },
  ],
  loops: [
    { clip: 'rain', pan: 0, volume: 0.24 },
    { clip: 'wind', pan: 0, volume: 0.16 },
  ],
  cues: [
    { clip: 'creak', pan: -0.7, volume: 0.3, only: 'ladderMove', at: [1.2, 6.2] },
    { clip: 'mouse', pan: -0.1, volume: 0.24, only: 'mouse', at: [2.7] },
    { clip: 'thunder', pan: 0, volume: 0.44, at: [7.05] },
  ],
  /** 한 장면을 그린다. 돌려주는 것은 일렁이는 불빛들 [x, y, 반지름, 세기, 빛깔] */
  flow(s) {
    const { t, k, wave } = s;
    s.rain([[536, 80, 210, 346, 0.35, 1 - 2 * k('rain')]], 1 - 0.7 * k('face'));
    s.put('curtainL', t * 2);
    s.put('curtainR', t * 2);
    if (!['catSit', 'catArch', 'catGone', 'catFloat', 'catBig', 'catWhite', 'catFlip'].some(k)) {
      const breath = wave(3);
      if (Math.abs(breath) > 0.4) s.put('breath', breath > 0 ? 1 : 0);
    }
    // 까마귀: 고개를 까딱이다 가끔 톡 뛴다
    if (!k('ravenGone') && !k('ravenWings')) {
      if (t > 7.4 && t < 7.62) s.put('raven', 2);
      else if (Math.floor(t * 1.4) % 5 === 1) s.put('raven', 0);
      else if (Math.floor(t * 1.4) % 5 === 3) s.put('raven', 1);
    }
    s.odds();
    // 모래시계: 가운데 목으로 모래가 흐른다
    if (!k('glassGone')) {
      const up = k('sandUp') ? -1 : 1;
      for (let i = 0; i < 4; i++) {
        const v = (((t * 1.6 * up + i / 4) % 1) + 1) % 1;
        s.speck(107, 362 + v * 21, [0.75, 0.6, 0.34], 0.85, 1, 2);
      }
      if (up < 0) for (let i = 0; i < 3; i++) s.speck(107, 362 - (((t * 1.6 + i / 3) % 1) * 14), [0.75, 0.6, 0.34], 0.8, 1, 2);
    }
    // 화면 왼쪽에서 들어와 오른쪽으로 나가는 생쥐
    const run = (t - 2.4) / 5;
    if (k('mouse') && run > 0 && run < 1) s.bug(Math.floor(t * 13) % 4, -26 + 1332 * run, 683 + 1.4 * Math.sin(t * 38), 0, 1, -1);
    const web = k('spider');
    if (web > 0.04) s.bug(7, 906, 444, 0.1 * wave(2), 0.12 + 0.72 * web);
    // 등불을 맴도는 나방
    const o = (k('mothBack') ? -1 : 1) * ((t / 10) * Math.PI * 4 + 0.7 * wave(1));
    if (!k('lampOut')) s.bug(5, 536 + 54 * Math.cos(o), 372 + 26 * Math.sin(o) + 5 * wave(7), -0.5 * Math.cos(o) + (k('mothBack') ? Math.PI : 0), 1, 0.35 + 0.65 * Math.abs(wave(37)));
    // 촛불
    const wind = wave(3) * 0.7 + wave(7, 5.7) * 0.3,
      lift = k('stickFloat');
    [0, 1, 2].forEach((i) => {
      if (lift) return;
      if (k('candleOut') * 3.2 > [1, 0, 2][i] + 0.4) return s.put(`flame${i}`, 7);
      const lean = i === 1 ? wind * (1 - 2.25 * k('candleLean')) : wind;
      s.put(`flame${i}`, 3 + 3 * Math.max(-1, Math.min(1, lean + 0.25 * wave(13, i * 1.7))));
    });
    s.dust([[420, 160, 260, 300, [0.12, 0.13, 0.11]], [860, 200, 380, 320, [0.13, 0.1, 0.06]], [120, 200, 300, 340, [0.09, 0.09, 0.09]]], 30);
    const lamp = 1 - k('lampOut'),
      hue = k('lampBlue');
    return [
      [535, 410, 330, lamp * (0.5 * wave(9) + 0.3 * wave(17, 1)), [0.12, 0.09, 0.04]],
      [1204, 380, 300, (0.6 * wave(7) + 0.4 * wave(17, 2)) * (1 - k('candleOut')) - 1.5 * k('candleOut'), [0.16, 0.11, 0.05]],
      hue ? [535, 400, 400, hue, [0.1, -0.42, 0.62]] : [535, 420, 380, k('lampOut'), [-0.42, -0.36, -0.2]],
    ];
  },
};
