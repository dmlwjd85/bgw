import art from './bumper.art.js';

/** 천장에 매달린 색전구 [x, y, 빛깔] */
const BULBS = [
  [233, 45, [0.34, 0.06, 0.06]],
  [297, 103, [0.3, 0.22, 0.08]],
  [372, 141, [0.08, 0.22, 0.32]],
  [921, 140, [0.34, 0.06, 0.06]],
  [974, 103, [0.08, 0.22, 0.32]],
  [1043, 45, [0.3, 0.22, 0.08]],
];

/** 놀이공원 아홉째 장소 · 범퍼카 경기장. 좌표는 원화 1280×720 기준. 항목 설명은 dining.js와 같다. */
export const bumper = {
  id: 'bumper',
  art,
  name: '범퍼카',
  go: '범퍼카 타러 가기',
  storm: false,
  diary: '조종실 서랍에 있던 근무 일지',
  story: [
    '전기를 내렸는데 차가 조금씩 움직인다. 아침마다 바퀴 자국이 새로 나 있다.',
    '빨간 차는 늘 파란 차를 보고 선다. 돌려놓아도 다시 그쪽을 본다.',
    '여우가 노란 차에서 잔다. 거기만 따뜻하다. 조금 전까지 누가 탄 것처럼.',
    '분실물: 가방 하나, 양말 한 짝, 모자 하나. 찾으러 온 아이는 없다.',
    '마지막 운행. 탄 사람 넷, 내린 사람 셋. 초록 차는 한 번도 멈춘 적이 없다고 적혀 있다.',
  ],
  oddities: [
    { id: 'redFace', level: 1, kind: '변화', name: '이를 드러낸 빨간 차', text: '빨간 차의 앞머리가 이를 드러내고 웃는 얼굴로 변해요.', x: 376, y: 506, rx: 70, ry: 56 },
    { id: 'redTurn', level: 1, kind: '방향', name: '돌아선 빨간 차', text: '오른쪽을 보던 빨간 차가 어느새 우리를 똑바로 봐요.', x: 266, y: 494, rx: 180, ry: 92 },
    { id: 'redDrive', level: 1, kind: '이치', name: '혼자 가는 빨간 차', text: '아무도 타지 않은 빨간 차가 혼자 천천히 움직여요.', x: 310, y: 470, rx: 226, ry: 114 },
    { id: 'foxSit', level: 1, kind: '변화', name: '깨어난 여우', text: '노란 차에서 자던 여우가 일어나 앉아 우리를 봐요.', x: 732, y: 384, rx: 52, ry: 60 },
    { id: 'foxGone', level: 1, kind: '변화', name: '사라진 여우', text: '노란 차에서 자던 여우가 조금씩 작아지다 사라져요.', x: 730, y: 404, rx: 50, ry: 38 },
    { id: 'blueDummy', level: 1, kind: '변화', name: '노란 인형 손님', text: '빈 파란 차에 얼굴 없는 노란 인형이 타고 있어요.', x: 531, y: 372, rx: 60, ry: 54 },
    { id: 'blueSleep', level: 1, kind: '변화', name: '조는 파란 차', text: '파란 차의 둥근 불빛이 반쯤 감긴 졸린 눈으로 변해요.', x: 528, y: 462, rx: 72, ry: 40 },
    { id: 'yellowMummy', level: 1, kind: '변화', name: '노란 차의 미라', text: '빈 노란 차에 붕대를 감은 미라가 앉아 있어요.', x: 852, y: 380, rx: 60, ry: 66 },
    { id: 'greenMoss', level: 1, kind: '변화', name: '풀이 돋은 차', text: '초록 차가 이끼와 풀꽃으로 뒤덮여요.', x: 948, y: 500, rx: 160, ry: 96 },
    { id: 'greenCrow', level: 1, kind: '변화', name: '초록 차의 허수아비', text: '빈 초록 차에 밀짚모자를 쓴 허수아비가 앉아 있어요.', x: 1016, y: 420, rx: 76, ry: 92 },
    { id: 'greenGone', level: 1, kind: '변화', name: '사라진 초록 차', text: '맨 앞 초록 차가 위에서부터 조금씩 사라져요.', x: 950, y: 500, rx: 160, ry: 100 },
    { id: 'helmetSkull', level: 1, kind: '변화', name: '모자를 쓴 해골', text: '바닥의 가죽 모자 속에서 해골이 우리를 봐요.', x: 486, y: 642, rx: 56, ry: 56 },
    { id: 'coneGnome', level: 1, kind: '변화', name: '난쟁이가 된 고깔', text: '주황 고깔이 수염 난 난쟁이 인형으로 바뀌어요.', x: 1202, y: 630, rx: 54, ry: 72 },
    { id: 'boothGorilla', level: 1, kind: '변화', name: '조종실의 고릴라', text: '빈 조종실에 커다란 고릴라가 앉아 있어요.', x: 1140, y: 310, rx: 72, ry: 100 },
    { id: 'fanSpin', level: 1, kind: '이치', name: '혼자 도는 선풍기', text: '멈춰 있던 벽 선풍기가 혼자 점점 빨리 돌아요.', x: 277, y: 218, rx: 56, ry: 56 },
    { id: 'fanEye', level: 2, kind: '변화', name: '선풍기의 눈', text: '벽 선풍기 한가운데가 커다란 눈으로 변해요.', x: 278, y: 218, rx: 42, ry: 42 },
    { id: 'hornTeeth', level: 2, kind: '변화', name: '이가 난 확성기', text: '벽에 걸린 확성기 안쪽에 뾰족한 이가 돋아요.', x: 604, y: 202, rx: 46, ry: 46 },
    { id: 'hornFlower', level: 2, kind: '변화', name: '꽃이 된 확성기', text: '벽에 걸린 확성기가 커다란 보랏빛 꽃으로 변해요.', x: 616, y: 202, rx: 58, ry: 48 },
    { id: 'hornGone', level: 2, kind: '변화', name: '사라진 확성기', text: '벽에 걸린 확성기가 줄까지 조금씩 사라져요.', x: 622, y: 186, rx: 60, ry: 64 },
    { id: 'bagMonster', level: 2, kind: '변화', name: '가방 속의 눈', text: '갈색 가방 뚜껑이 열리고 동그란 두 눈이 내다봐요.', x: 150, y: 624, rx: 76, ry: 44 },
    { id: 'bagMouth', level: 2, kind: '변화', name: '이가 난 가방', text: '갈색 가방이 이가 가득한 커다란 입으로 벌어져요.', x: 140, y: 640, rx: 88, ry: 56 },
    { id: 'tireDonut', level: 2, kind: '변화', name: '도넛 타이어', text: '기대 놓은 타이어가 분홍 도넛으로 변해요.', x: 1036, y: 642, rx: 56, ry: 54 },
    { id: 'tireSnake', level: 2, kind: '변화', name: '뱀이 된 타이어', text: '쌓아 둔 타이어 두 개가 또아리를 튼 뱀으로 변해요.', x: 1118, y: 624, rx: 58, ry: 56 },
    { id: 'tireRoll', level: 2, kind: '이치', name: '굴러가는 타이어', text: '기대 놓은 타이어가 혼자 왼쪽으로 굴러가요.', x: 984, y: 642, rx: 110, ry: 54 },
    { id: 'windowWhale', level: 2, kind: '변화', name: '창밖의 고래', text: '창밖 밤하늘에 커다란 고래가 떠 있어요.', x: 448, y: 288, rx: 58, ry: 46 },
    { id: 'oilSmile', level: 2, kind: '변화', name: '웃는 기름', text: '바닥에 고인 기름이 무지갯빛 눈으로 웃어요.', x: 972, y: 674, rx: 76, ry: 38 },
    { id: 'oilGrow', level: 2, kind: '이치', name: '번지는 기름', text: '바닥에 고인 기름이 조금씩 넓게 번져요.', x: 994, y: 672, rx: 140, ry: 46 },
    { id: 'foxBone', level: 2, kind: '변화', name: '뼈만 남은 여우', text: '자던 여우가 꼬리 끝만 남고 뼈로 변해요.', x: 730, y: 404, rx: 50, ry: 38 },
    { id: 'lampWeb', level: 2, kind: '변화', name: '거미줄 등', text: '운전대 모양 등이 거미줄로 변하고 한가운데 거미가 있어요.', x: 787, y: 260, rx: 46, ry: 46 },
    { id: 'lampRoll', level: 2, kind: '이치', name: '돌아가는 운전대 등', text: '벽에 걸린 운전대 모양 등이 혼자 천천히 돌아가요.', x: 787, y: 260, rx: 46, ry: 46 },
    { id: 'sockPuppet', level: 2, kind: '변화', name: '일어선 양말', text: '떨어진 줄무늬 양말이 단추 눈을 뜨고 일어서요.', x: 322, y: 640, rx: 58, ry: 54 },
    { id: 'boxBones', level: 2, kind: '변화', name: '뼈가 든 공구함', text: '빨간 공구함 속 연장이 모두 하얀 뼈로 변해요.', x: 606, y: 588, rx: 64, ry: 40 },
    { id: 'meshHands', level: 2, kind: '변화', name: '천장의 손', text: '천장 철망 위에서 기다란 두 손이 철망을 움켜쥐어요.', x: 560, y: 70, rx: 100, ry: 60 },
    { id: 'helmetTurtle', level: 2, kind: '변화', name: '거북이 모자', text: '바닥의 가죽 모자가 안경 쓴 거북이로 변해요.', x: 486, y: 642, rx: 56, ry: 56 },
    { id: 'blueFins', level: 2, kind: '변화', name: '지느러미 돋은 차', text: '파란 차의 양옆에 커다란 지느러미가 돋아요.', x: 528, y: 446, rx: 100, ry: 70 },
    { id: 'coneFlip', level: 2, kind: '방향', name: '거꾸로 선 고깔', text: '주황 고깔이 뾰족한 끝으로 거꾸로 서 있어요.', x: 1202, y: 634, rx: 54, ry: 70 },
    { id: 'strawSnake', level: 3, kind: '변화', name: '빨대 뱀', text: '쏟아진 컵의 줄무늬 빨대가 가느다란 뱀으로 변해요.', x: 806, y: 660, rx: 48, ry: 38 },
    { id: 'pistolBanana', level: 3, kind: '변화', name: '바나나 물총', text: '바닥의 노란 물총이 바나나로 변해요.', x: 692, y: 656, rx: 50, ry: 38 },
    { id: 'pistolTurn', level: 3, kind: '방향', name: '돌아선 물총', text: '바닥의 노란 물총이 어느새 반대쪽을 향해 있어요.', x: 692, y: 656, rx: 50, ry: 38 },
    { id: 'moonSmile', level: 3, kind: '변화', name: '웃는 달', text: '창밖의 초승달이 이를 드러낸 웃는 입으로 변해요.', x: 420, y: 240, rx: 38, ry: 38 },
    { id: 'yellowCat', level: 3, kind: '변화', name: '고양이 눈 불빛', text: '노란 차의 둥근 불빛이 초록 고양이 눈으로 변해요.', x: 700, y: 448, rx: 48, ry: 38 },
    { id: 'fanHands', level: 3, kind: '변화', name: '손이 된 날개', text: '벽 선풍기의 날개 네 장이 잿빛 손으로 변해요.', x: 277, y: 218, rx: 56, ry: 56 },
    { id: 'brickFace', level: 3, kind: '변화', name: '벽돌 얼굴', text: '왼쪽 벽의 벽돌이 무뚝뚝한 얼굴로 변해요.', x: 116, y: 356, rx: 56, ry: 60 },
    { id: 'cupStand', level: 3, kind: '변화', name: '일어선 컵', text: '쓰러져 있던 종이컵이 어느새 똑바로 서 있어요.', x: 846, y: 656, rx: 50, ry: 42 },
    { id: 'stoolSkull', level: 3, kind: '변화', name: '의자 위의 해골', text: '조종실 나무 의자에 작은 해골이 놓여 있어요.', x: 1142, y: 376, rx: 38, ry: 38 },
    { id: 'boxNest', level: 3, kind: '변화', name: '공구함의 새알', text: '빨간 공구함 속에 하늘빛 새알 세 개가 든 둥지가 있어요.', x: 606, y: 588, rx: 64, ry: 40 },
    { id: 'bulbBerry', level: 3, kind: '변화', name: '딸기 전구', text: '왼쪽 위 빨간 전구가 빛나는 딸기로 변해요.', x: 233, y: 44, rx: 36, ry: 38 },
    { id: 'bagGone', level: 3, kind: '변화', name: '사라진 가방', text: '바닥에 놓인 갈색 가방이 조금씩 작아지다 사라져요.', x: 138, y: 642, rx: 90, ry: 56 },
    { id: 'sockGone', level: 3, kind: '변화', name: '사라진 양말', text: '떨어진 줄무늬 양말이 조금씩 작아지다 사라져요.', x: 324, y: 648, rx: 58, ry: 38 },
    { id: 'wallPurple', level: 3, kind: '변화', name: '보랏빛 벽', text: '경기장의 초록 벽이 조금씩 보랏빛으로 변해요.', x: 640, y: 280, rx: 460, ry: 150 },
  ],
  loops: [
    { clip: 'wind', pan: 0, volume: 0.14 },
    { clip: 'waltz', pan: -0.2, volume: 0.03 },
  ],
  cues: [
    { clip: 'creak', pan: -0.4, volume: 0.36, only: 'redDrive', at: [0.8, 3.2, 5.6, 8] },
    { clip: 'creak', pan: -0.5, volume: 0.22, only: 'fanSpin', at: [1.2, 3.8, 6.4, 9] },
    { clip: 'creak', pan: 0.1, volume: 0.07, not: 'redDrive', at: [3.3, 8.1] },
    { clip: 'drip', pan: 0.4, volume: 0.24, only: 'oilGrow', at: [1.4, 4, 6.6, 9.2] },
  ],
  /** 한 장면을 그린다. 돌려주는 것은 일렁이는 불빛들 [x, y, 반지름, 세기, 빛깔] */
  flow(s) {
    const { t, k, wave } = s;
    // 혼자 도는 선풍기. 처음에는 한 칸씩, 갈수록 빨리 돈다
    const fan = k('fanSpin');
    if (fan) s.put('spin', s.run('fan', 1.5 + 22 * fan * fan));
    if (!['foxSit', 'foxGone', 'foxBone'].some(k)) {
      const breath = wave(3);
      if (Math.abs(breath) > 0.4) s.put('breath', breath > 0 ? 1 : 0);
    }
    s.odds();
    // 혼자 가는 빨간 차. 차 밑은 바로, 둘레 그림자는 칸이 하나씩 바뀐다
    const drive = k('redDrive');
    if (drive) {
      s.reveal('redHole', drive * 6);
      s.part('red', { dx: 80 * drive });
    }
    // 매달린 색전구
    BULBS.forEach(([x, y, color], i) => {
      if (i === 0 && k('bulbBerry')) return;
      s.speck(x - 3, y - 3, color, 0.3 + 0.7 * Math.max(0, wave(3 + (i % 3), i * 2.1)), 5, 6);
    });
    // 창밖의 별
    for (let i = 0; i < 12; i++) s.speck(384 + 100 * s.hash(i + 3), 186 + 40 * s.hash(i + 17), [0.3, 0.34, 0.42], 0.3 + 0.5 * Math.max(0, wave(3 + (i % 4), i * 2.3)));
    // 운전대 등을 맴도는 나방
    const o = (t / 10) * Math.PI * 4 + 0.7 * wave(1);
    s.bug(5, 787 + 56 * Math.cos(o), 258 + 40 * Math.sin(o) + 4 * wave(7), -0.5 * Math.cos(o), 1, 0.35 + 0.65 * Math.abs(wave(37)));
    // 바닥을 쓸고 가는 낙엽
    for (let i = 0; i < 2; i++) {
      const v = (s.run(`leaf${i}`) / (12 + 4 * i) + s.hash(i + 4)) % 1;
      s.bug(6, -40 + 1360 * v, [566, 704][i] - 20 * Math.abs(Math.sin(v * 15 + i)), 5 * Math.sin(v * 9 + i * 2), 0.42 + 0.08 * i, 0.4 + 0.6 * Math.abs(Math.cos(v * 21 + i)));
    }
    s.dust([[640, 170, 300, 240, [0.12, 0.1, 0.05]], [360, 200, 240, 260, [0.05, 0.08, 0.12]], [80, 160, 260, 280, [0.06, 0.08, 0.05]]], 40);
    return [
      [787, 260, 300, 0.4 * wave(7) + 0.22 * wave(17, 1), [0.12, 0.095, 0.035]],
      [1152, 306, 170, 0.35 * wave(9, 1), [0.05, 0.1, 0.04]],
      [233, 45, 200, 0.4 * wave(4), [0.12, 0.02, 0.02]],
      [974, 103, 190, 0.4 * wave(4, 2), [0.02, 0.07, 0.12]],
    ];
  },
};
