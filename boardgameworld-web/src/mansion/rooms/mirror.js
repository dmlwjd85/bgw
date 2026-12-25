import art from './mirror.art.js';

/** 놀이공원 둘째 장소 · 거울의 집. 좌표는 원화 1280×720 기준. 항목 설명은 dining.js와 같다. */
export const mirror = {
  id: 'mirror',
  art,
  name: '거울의 집',
  go: '거울의 집으로 가기',
  storm: false,
  diary: '거울 뒤에 끼워 둔 쪽지',
  story: [
    '거울을 닦을 때는 절대로 눈을 마주치지 말 것.',
    '손님이 다섯 명 들어갔는데 거울에는 여섯 명이 비쳤다.',
    '마네킹의 모자를 벗겨 두었다. 아침이면 다시 쓰고 있다.',
    '나가는 문을 찾는 손님이 있거든, 거울 속에서 찾으라고 할 것.',
    '이제 알겠다. 비치는 쪽이 우리였다.',
  ],
  oddities: [
    { id: 'mannSkull', level: 1, kind: '변화', name: '해골 마네킹', text: '밋밋하던 마네킹의 머리가 조금씩 해골로 변해요.', x: 93, y: 306, rx: 42, ry: 48 },
    { id: 'mirrorLady', level: 1, kind: '변화', name: '거울 속의 여인', text: '아무도 없는데 가운데 거울에 하얀 여인이 비쳐요.', x: 640, y: 378, rx: 54, ry: 94 },
    { id: 'mirrorShade', level: 1, kind: '변화', name: '거울 속의 그림자', text: '가운데 거울에 높은 모자를 쓴 까만 사람이 비쳐요.', x: 640, y: 382, rx: 54, ry: 112 },
    { id: 'ovalMan', level: 1, kind: '변화', name: '거울 속의 노인', text: '오른쪽 둥근 거울에 수염 난 노인의 얼굴이 떠올라요.', x: 894, y: 366, rx: 64, ry: 106 },
    { id: 'catSit', level: 1, kind: '변화', name: '일어나 앉은 고양이', text: '자던 고양이가 일어나 앉아 초록 눈으로 우리를 봐요.', x: 462, y: 484, rx: 58, ry: 66 },
    { id: 'catGone', level: 1, kind: '변화', name: '사라지는 고양이', text: '빨간 의자 위 고양이가 조금씩 작아지다 사라져요.', x: 459, y: 514, rx: 66, ry: 40 },
    { id: 'catFloat', level: 1, kind: '이치', name: '떠오르는 고양이', text: '고양이가 잠든 채로 둥실 떠올라요.', x: 459, y: 478, rx: 68, ry: 74 },
    { id: 'dummyJaw', level: 1, kind: '변화', name: '입을 벌린 인형', text: '의자에 앉은 인형의 눈이 하얘지고 턱이 활짝 벌어져요.', x: 1144, y: 440, rx: 40, ry: 46 },
    { id: 'dummyGone', level: 1, kind: '변화', name: '빈 의자', text: '의자에 앉아 있던 인형이 조금씩 사라져요.', x: 1122, y: 522, rx: 70, ry: 120 },
    { id: 'mannGone', level: 1, kind: '변화', name: '사라진 마네킹', text: '빨간 옷의 마네킹이 그림자까지 사라져요.', x: 104, y: 452, rx: 100, ry: 212 },
    { id: 'hatFloat', level: 1, kind: '이치', name: '떠오르는 모자', text: '마네킹의 높은 모자가 혼자 떠올라요.', x: 90, y: 232, rx: 46, ry: 76 },
    { id: 'ballEye', level: 1, kind: '변화', name: '눈알이 된 거울 공', text: '천장의 거울 공이 커다란 눈알로 바뀌어요.', x: 640, y: 129, rx: 58, ry: 58, rest: true },
    { id: 'ballSwing', level: 1, kind: '이치', name: '흔들리는 거울 공', text: '바람도 없는데 천장의 거울 공이 크게 흔들려요.', x: 640, y: 118, rx: 86, ry: 86 },
    { id: 'greenHand', level: 1, kind: '변화', name: '거울에서 나온 팔', text: '금이 간 초록 거울에서 까만 팔이 뻗어 나와요.', x: 1056, y: 316, rx: 78, ry: 48 },
    { id: 'drumGhost', level: 1, kind: '변화', name: '북 치는 유령', text: '비치는 두 손이 북채를 들고 북을 쳐요.', x: 808, y: 542, rx: 72, ry: 50 },
    { id: 'maskTeeth', level: 2, kind: '변화', name: '이가 난 가면', text: '웃는 하얀 가면이 눈을 뜨고 뾰족한 이를 드러내요.', x: 302, y: 247, rx: 36, ry: 40 },
    { id: 'monkeyMad', level: 2, kind: '변화', name: '화난 원숭이', text: '태엽 원숭이의 눈이 붉어지고 이를 드러내요.', x: 266, y: 430, rx: 38, ry: 38 },
    { id: 'monkeyClap', level: 2, kind: '이치', name: '혼자 치는 심벌즈', text: '태엽도 감지 않았는데 원숭이가 심벌즈를 쳐요.', x: 280, y: 454, rx: 42, ry: 38 },
    { id: 'gloveStand', level: 2, kind: '변화', name: '일어선 장갑', text: '하얀 장갑 두 짝이 손가락을 세우고 일어서요.', x: 544, y: 652, rx: 64, ry: 40 },
    { id: 'dialFace', level: 2, kind: '변화', name: '화난 저울', text: '저울의 둥근 판에 화난 얼굴이 생겨요.', x: 1005, y: 388, rx: 42, ry: 42 },
    { id: 'dummyBack', level: 2, kind: '방향', name: '뒤돌아본 인형', text: '인형의 머리가 뒤로 완전히 돌아가 뒤통수만 보여요.', x: 1144, y: 438, rx: 40, ry: 44 },
    { id: 'catArch', level: 2, kind: '변화', name: '등을 세운 고양이', text: '고양이가 등을 세우고 이를 드러내요.', x: 459, y: 476, rx: 68, ry: 74 },
    { id: 'catBlack', level: 2, kind: '변화', name: '까맣게 변하는 고양이', text: '하얀 고양이의 털이 조금씩 까매져요.', x: 459, y: 514, rx: 66, ry: 40 },
    { id: 'sunBone', level: 2, kind: '변화', name: '거울 속의 해골', text: '햇살 테두리 거울에서 해골이 손을 흔들어요.', x: 385, y: 345, rx: 56, ry: 58 },
    { id: 'archGirl', level: 2, kind: '변화', name: '거울 속의 아이', text: '마네킹 뒤 거울에 머리를 땋은 아이가 비쳐요.', x: 166, y: 418, rx: 42, ry: 96 },
    { id: 'umbrellaBat', level: 2, kind: '변화', name: '박쥐 우산', text: '옷걸이에 걸린 우산이 거꾸로 매달린 박쥐로 바뀌어요.', x: 1236, y: 420, rx: 38, ry: 96 },
    { id: 'spider', level: 2, kind: '변화', name: '내려온 거미', text: '둥근 거울 앞에 까만 거미가 줄을 타고 내려와요.', x: 888, y: 330, rx: 44, ry: 46 },
    { id: 'stoolTeeth', level: 2, kind: '변화', name: '이가 난 의자', text: '고양이가 자는 빨간 의자에 이가 가득한 입이 생겨요.', x: 474, y: 574, rx: 62, ry: 40 },
    { id: 'shadowHorn', level: 2, kind: '변화', name: '뿔 난 그림자', text: '벽에 비친 마네킹의 그림자에 두 뿔이 돋아요.', x: 36, y: 310, rx: 42, ry: 64 },
    { id: 'mannNear', level: 2, kind: '이치', name: '다가오는 마네킹', text: '마네킹이 조금씩 커지며 앞으로 다가와요.', x: 116, y: 420, rx: 116, ry: 240 },
    { id: 'ballRoll', level: 2, kind: '이치', name: '혼자 구르는 공', text: '노란 공이 오른쪽으로 혼자 굴러가요.', x: 602, y: 596, rx: 70, ry: 40 },
    { id: 'lampOut', level: 2, kind: '변화', name: '꺼지는 등', text: '오른쪽 천장 등이 조금씩 꺼져 그 둘레가 어두워져요.', x: 940, y: 172, rx: 74, ry: 76 },
    { id: 'bulbsRed', level: 2, kind: '변화', name: '붉은 전구', text: '가운데 거울을 두른 전구가 모두 붉게 변해요.', x: 640, y: 362, rx: 100, ry: 156 },
    { id: 'mirrorWord', level: 2, kind: '변화', name: '거울의 글씨', text: '가운데 거울에 ‘나가’라는 글씨가 떠올라요.', x: 640, y: 344, rx: 70, ry: 46 },
    { id: 'spotsBack', level: 2, kind: '방향', name: '거꾸로 도는 빛', text: '거울 공이 뿌리는 빛 조각이 모두 반대쪽으로 흘러가요.', x: 640, y: 330, rx: 600, ry: 190 },
    { id: 'mouse', level: 2, kind: '변화', name: '거울의 집 생쥐', text: '생쥐가 바닥을 끝에서 끝까지 달려가요.', x: 640, y: 700, rx: 620, ry: 36, at: [2.4, 7.4], always: true },
    { id: 'sunMoon', level: 3, kind: '변화', name: '달이 된 해 가면', text: '금빛 해 가면이 은빛 달 가면으로 바뀌어요.', x: 816, y: 242, rx: 40, ry: 42 },
    { id: 'handBone', level: 3, kind: '변화', name: '뼈만 남은 손', text: '지팡이를 쥔 마네킹의 두 손이 뼈로 변해요.', x: 180, y: 472, rx: 38, ry: 40 },
    { id: 'ballPumpkin', level: 3, kind: '변화', name: '호박이 된 공', text: '노란 공이 웃는 호박으로 바뀌어요.', x: 557, y: 580, rx: 38, ry: 38 },
    { id: 'catMask', level: 3, kind: '변화', name: '웃는 고양이 가면', text: '까만 고양이 가면의 눈이 빛나고 송곳니가 나요.', x: 966, y: 246, rx: 38, ry: 40 },
    { id: 'blueSmile', level: 3, kind: '변화', name: '웃는 파란 가면', text: '울고 있던 파란 가면이 활짝 웃어요.', x: 467, y: 247, rx: 36, ry: 40 },
    { id: 'candleFinger', level: 3, kind: '변화', name: '손가락 초', text: '탁자 위의 초가 사람 손가락으로 바뀌어요.', x: 309, y: 432, rx: 34, ry: 40 },
    { id: 'cardEyes', level: 3, kind: '변화', name: '카드의 눈', text: '바닥에 떨어진 카드마다 커다란 눈이 생겨요.', x: 724, y: 654, rx: 50, ry: 38 },
    { id: 'lampSkull', level: 3, kind: '변화', name: '등 속의 해골', text: '왼쪽 천장 등의 불꽃이 작은 해골로 바뀌어요.', x: 341, y: 174, rx: 38, ry: 42 },
    { id: 'palm', level: 3, kind: '변화', name: '거울의 손자국', text: '햇살 테두리 거울에 손자국이 떠올라요.', x: 384, y: 346, rx: 42, ry: 44 },
    { id: 'scaleSpin', level: 3, kind: '이치', name: '혼자 도는 바늘', text: '아무도 올라서지 않았는데 저울 바늘이 빙빙 돌아요.', x: 1005, y: 389, rx: 40, ry: 40 },
    { id: 'sunGone', level: 3, kind: '변화', name: '사라진 해 가면', text: '벽에 걸린 금빛 해 가면이 조금씩 사라져요.', x: 818, y: 243, rx: 42, ry: 44 },
    { id: 'gloveGone', level: 3, kind: '변화', name: '사라진 장갑', text: '바닥의 하얀 장갑이 조금씩 사라져요.', x: 541, y: 656, rx: 60, ry: 36 },
    { id: 'hatGone', level: 3, kind: '변화', name: '사라진 중산모', text: '옷걸이에 걸린 둥근 모자가 조금씩 사라져요.', x: 1176, y: 289, rx: 38, ry: 42 },
    { id: 'catFlip', level: 3, kind: '방향', name: '돌아누운 고양이', text: '고양이가 어느새 반대쪽을 보고 누워 있어요.', x: 459, y: 514, rx: 66, ry: 40 },
  ],
  loops: [
    { clip: 'wind', pan: 0, volume: 0.16 },
    { clip: 'waltz', pan: 0, volume: 0.05 },
  ],
  cues: [
    { clip: 'creak', pan: 0, volume: 0.32, only: 'ballSwing', at: [1.25, 3.75, 6.25, 8.75] },
    { clip: 'creak', pan: 0.7, volume: 0.3, only: 'dummyBack', at: [2, 6.6] },
    { clip: 'tick', pan: -0.5, volume: 0.6, only: 'monkeyClap', at: [0.6, 1.6, 2.6, 3.6, 4.6, 5.6, 6.6, 7.6, 8.6, 9.6] },
    { clip: 'mouse', pan: -0.4, volume: 0.24, only: 'mouse', at: [2.7] },
  ],
  /** 한 장면을 그린다. 돌려주는 것은 일렁이는 불빛들 [x, y, 반지름, 세기, 빛깔] */
  flow(s) {
    const { t, k, wave } = s;
    const { bulbs } = art;
    // 거울 공. 평소에는 아주 조금, 이상해지면 크게 흔들린다. 눈알이 될 때는 먼저 멈춘다
    const swing = 0.17 * s.calm('ballEye') + 0.83 * k('ballSwing');
    if (swing) s.put('swing', 6 + 6 * swing * wave(4));
    s.put('tasselL', 3 + 3 * (0.6 * wave(3, 1) + 0.4 * wave(7)));
    s.put('tasselR', 3 + 3 * (0.6 * wave(3, 2.4) + 0.4 * wave(7, 1)));
    if (!['catSit', 'catArch', 'catGone', 'catFloat', 'catBlack', 'catFlip'].some(k)) {
      const breath = wave(3);
      if (Math.abs(breath) > 0.4) s.put('breath', breath > 0 ? 1 : 0);
    }
    if (k('monkeyClap')) s.put('clap', 3 * k('monkeyClap') * Math.max(0, wave(10, -Math.PI * 0.7)) ** 0.6);
    if (k('scaleSpin')) s.put('needle', s.run('needle', 13 * k('scaleSpin') ** 1.5));
    s.odds();
    if (!k('candleFinger')) s.put('flame0', 3 + 3 * Math.max(-1, Math.min(1, wave(3) * 0.6 + wave(7, 5.7) * 0.4)));
    // 가운데 거울을 두른 전구가 차례로 반짝인다
    const red = k('bulbsRed');
    for (let i = 0; i < bulbs.length; i += 2) {
      const on = Math.max(0, Math.sin((t / 10) * Math.PI * 2 * 6 - i * 0.55));
      if (on > 0.3) s.speck(bulbs[i] - 2, bulbs[i + 1] - 2, [0.3, 0.24 * (1 - red), 0.12 * (1 - red)], on, 4, 4);
    }
    // 거울 공이 벽과 바닥에 뿌리는 빛 조각
    const way = s.run('spots', 1 - 2 * k('spotsBack')) / 26,
      shine = 1 - k('ballEye');
    for (let i = 0; i < 34; i++) {
      const v = (((way + s.hash(i)) % 1) + 1) % 1,
        side = Math.sin(v * Math.PI),
        y = 150 + 480 * s.hash(i + 50) + 36 * (1 - side);
      s.speck(1280 * v, y, [0.5, 0.52, 0.57], shine * side * (0.75 + 0.25 * wave(5 + (i % 4), i)), 5 + (i % 3), 5);
    }
    // 거울 공의 조각이 번쩍인다
    for (let i = 0; i < 9; i++) {
      const on = Math.max(0, Math.sin((t / 10) * Math.PI * 2 * (3 + (i % 4)) + i * 2.1)) ** 6,
        a = s.hash(i + 7) * 6.28,
        r = 42 * Math.sqrt(s.hash(i + 19));
      s.speck(640 + r * Math.cos(a) + 26 * k('ballSwing') * wave(4), 129 + r * Math.sin(a), [0.6, 0.62, 0.66], shine * on, 2, 2);
    }
    // 화면 왼쪽에서 들어와 오른쪽으로 나가는 생쥐
    const run = (t - 2.4) / 5;
    if (k('mouse') && run > 0 && run < 1) s.bug(Math.floor(t * 13) % 4, -26 + 1332 * run, 702 + 1.4 * Math.sin(t * 38), 0, 1, -1);
    // 왼쪽 등을 맴도는 나방
    const o = (t / 10) * Math.PI * 4 + 0.7 * wave(1);
    s.bug(5, 341 + 50 * Math.cos(o), 176 + 24 * Math.sin(o) + 4 * wave(7), -0.5 * Math.cos(o), 1, 0.35 + 0.65 * Math.abs(wave(37)));
    s.dust([[240, 180, 200, 280, [0.13, 0.11, 0.07]], [840, 180, 200, 280, [0.13, 0.11, 0.07]], [560, 260, 160, 280, [0.1, 0.1, 0.1]]], 26);
    return [
      [341, 172, 300, 0.4 * wave(9) + 0.25 * wave(17, 1), [0.1, 0.075, 0.035]],
      [940, 172, 300, (1 - k('lampOut')) * (0.4 * wave(8, 2) + 0.25 * wave(19)), [0.1, 0.075, 0.035]],
      [309, 418, 190, 0.5 * wave(11) + 0.3 * wave(23, 1), [0.12, 0.08, 0.03]],
      [640, 360, 260, red || 0.2 * wave(6), red ? [0.1, -0.16, -0.18] : [0.05, 0.04, 0.02]],
    ];
  },
};
