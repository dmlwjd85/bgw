import art from './carousel.art.js';

/** 놀이공원 첫째 장소 · 회전목마. 좌표는 원화 1280×720 기준. 항목 설명은 dining.js와 같다. */
export const carousel = {
  id: 'carousel',
  art,
  name: '회전목마',
  go: '회전목마로 가기',
  storm: false,
  diary: '매표소에 남은 근무 일지',
  story: [
    '오늘도 손님은 한 명도 없었다. 그런데 표가 한 장 뜯겨 있다.',
    '전기를 내렸는데 밤마다 회전목마의 불이 켜진다.',
    '점쟁이 인형이 카드를 내밀었다. 다음 손님이 온다고 적혀 있다.',
    '광대가 가리키는 쪽이 매일 조금씩 달라진다. 오늘은 매표소다.',
    '표를 뜯은 손님을 찾았다. 지금 이 그림을 보고 있다.',
  ],
  oddities: [
    { id: 'horseBone', level: 1, kind: '변화', name: '뼈만 남은 말', text: '맨 왼쪽 하얀 말이 조금씩 해골로 변해요.', x: 406, y: 446, rx: 44, ry: 64 },
    { id: 'horseGirl', level: 1, kind: '변화', name: '말을 탄 아이', text: '가운데 밤색 말에 하얀 아이가 올라타 있어요.', x: 630, y: 434, rx: 48, ry: 62 },
    { id: 'horseGone', level: 1, kind: '변화', name: '사라진 말', text: '맨 오른쪽 크림색 말이 조금씩 사라지고 봉만 남아요.', x: 870, y: 446, rx: 46, ry: 64 },
    { id: 'horseRise', level: 1, kind: '이치', name: '솟아오르는 말', text: '맨 왼쪽 하얀 말이 봉을 타고 지붕까지 올라가요.', x: 406, y: 410, rx: 46, ry: 96 },
    { id: 'boothLady', level: 1, kind: '변화', name: '매표소의 여인', text: '비어 있던 매표소 창문에 창백한 여인이 나타나요.', x: 114, y: 424, rx: 42, ry: 56 },
    { id: 'clownGone', level: 1, kind: '변화', name: '사라진 광대', text: '팔을 뻗은 나무 광대가 조금씩 사라져요.', x: 1084, y: 460, rx: 66, ry: 134 },
    { id: 'clownHush', level: 1, kind: '변화', name: '쉿 하는 광대', text: '광대가 뻗었던 팔을 거두고 입에 손가락을 대요.', x: 1066, y: 408, rx: 74, ry: 52 },
    { id: 'catSit', level: 1, kind: '변화', name: '일어나 앉은 고양이', text: '의자에서 자던 고양이가 일어나 앉아 우리를 봐요.', x: 286, y: 572, rx: 58, ry: 54 },
    { id: 'catGone', level: 1, kind: '변화', name: '사라지는 고양이', text: '의자 위 고양이가 조금씩 작아지다 사라져요.', x: 288, y: 586, rx: 56, ry: 38 },
    { id: 'catFloat', level: 1, kind: '이치', name: '떠오르는 고양이', text: '고양이가 잠든 채로 둥실 떠올라요.', x: 288, y: 556, rx: 58, ry: 64 },
    { id: 'moonSkull', level: 1, kind: '변화', name: '해골 달', text: '보름달에 해골의 얼굴이 떠올라요.', x: 453, y: 89, rx: 50, ry: 50 },
    { id: 'moonRed', level: 1, kind: '변화', name: '붉은 달', text: '하얗던 달이 조금씩 붉게 물들어요.', x: 453, y: 89, rx: 54, ry: 54 },
    { id: 'puddleHand', level: 1, kind: '변화', name: '웅덩이의 손', text: '물웅덩이에서 하얀 손이 올라와요.', x: 430, y: 644, rx: 62, ry: 52 },
    { id: 'balloonFly', level: 1, kind: '이치', name: '날아가는 풍선', text: '파란 풍선이 실에서 풀려 하늘로 날아가요.', x: 346, y: 340, rx: 56, ry: 122, rest: true },
    { id: 'benchHand', level: 1, kind: '변화', name: '의자 밑의 손', text: '긴 의자 밑에서 까만 두 손이 기어 나와요.', x: 280, y: 648, rx: 88, ry: 42 },
    { id: 'clownTeeth', level: 2, kind: '변화', name: '이가 난 광대', text: '광대의 눈이 하얗게 비고 이가 뾰족해져요.', x: 1093, y: 380, rx: 42, ry: 46 },
    { id: 'tellerRise', level: 2, kind: '변화', name: '깨어난 점쟁이', text: '점쟁이 인형이 두 손을 들고, 수정 구슬에 해골이 비쳐요.', x: 230, y: 424, rx: 50, ry: 52 },
    { id: 'mirrorFace', level: 2, kind: '변화', name: '거울 속의 얼굴', text: '회전목마 가운데 거울에 늙은 얼굴이 비쳐요.', x: 640, y: 217, rx: 52, ry: 38 },
    { id: 'crowOwl', level: 2, kind: '변화', name: '부엉이가 된 까마귀', text: '가로등 위 까마귀가 노란 눈의 부엉이로 바뀌어요.', x: 1110, y: 64, rx: 46, ry: 44 },
    { id: 'popEyes', level: 2, kind: '변화', name: '눈알 팝콘', text: '수레 속 팝콘이 모두 눈알로 바뀌어요.', x: 986, y: 524, rx: 66, ry: 36 },
    { id: 'boothGhost', level: 2, kind: '변화', name: '매표소의 유령', text: '매표소 창문 안에 하얀 유령이 둥둥 떠 있어요.', x: 116, y: 430, rx: 40, ry: 50 },
    { id: 'shoeBone', level: 2, kind: '변화', name: '신발 속의 뼈', text: '빨간 신발에서 다리뼈가 솟아 나와요.', x: 732, y: 620, rx: 42, ry: 48 },
    { id: 'catArch', level: 2, kind: '변화', name: '등을 세운 고양이', text: '고양이가 등을 세우고 꼬리를 치켜들어요.', x: 284, y: 560, rx: 62, ry: 60 },
    { id: 'horseTail', level: 2, kind: '변화', name: '물고기가 된 말', text: '점박이 회색 말의 뒷다리가 물고기 꼬리로 바뀌어요.', x: 750, y: 482, rx: 54, ry: 58 },
    { id: 'horseFlip', level: 2, kind: '방향', name: '거꾸로 가는 말', text: '가운데 밤색 말 혼자 반대쪽을 보고 달려요.', x: 644, y: 462, rx: 88, ry: 74 },
    { id: 'treeFace', level: 2, kind: '변화', name: '얼굴이 있는 나무', text: '왼쪽 나무줄기에 슬픈 얼굴이 생겨요.', x: 34, y: 204, rx: 42, ry: 54 },
    { id: 'shadowMan', level: 2, kind: '변화', name: '수레 뒤의 그림자', text: '팝콘 수레 뒤에 높은 모자를 쓴 까만 사람이 서 있어요.', x: 946, y: 410, rx: 40, ry: 66 },
    { id: 'organTeeth', level: 2, kind: '변화', name: '이가 난 오르간', text: '오르간의 건반이 이를 드러낸 커다란 입으로 바뀌어요.', x: 636, y: 424, rx: 48, ry: 38 },
    { id: 'catWhite', level: 2, kind: '변화', name: '하얗게 변하는 고양이', text: '까만 고양이의 털이 조금씩 하얘져요.', x: 288, y: 586, rx: 56, ry: 38 },
    { id: 'shoeWalk', level: 2, kind: '이치', name: '혼자 걷는 신발', text: '빨간 신발이 돌바닥을 혼자 걸어가요.', x: 686, y: 640, rx: 92, ry: 40 },
    { id: 'moonGone', level: 2, kind: '변화', name: '사라진 달', text: '밤하늘의 보름달이 조금씩 사라져요.', x: 453, y: 89, rx: 54, ry: 54 },
    { id: 'puddleRed', level: 2, kind: '변화', name: '붉은 웅덩이', text: '달이 비치던 물웅덩이가 붉게 물들어요.', x: 420, y: 672, rx: 104, ry: 36 },
    { id: 'lampGreen', level: 2, kind: '변화', name: '초록 등불', text: '팝콘 수레의 따뜻한 등불이 초록빛으로 변해요.', x: 1021, y: 482, rx: 40, ry: 44 },
    { id: 'signWord', level: 2, kind: '변화', name: '간판의 글씨', text: '비어 있던 가게 간판에 ‘어서 와’라는 글씨가 새겨져요.', x: 1194, y: 319, rx: 66, ry: 38 },
    { id: 'leafUp', level: 2, kind: '방향', name: '거꾸로 부는 바람', text: '오른쪽으로 날리던 낙엽이 모두 왼쪽으로 날아가요.', x: 640, y: 600, rx: 600, ry: 100 },
    { id: 'mouse', level: 2, kind: '변화', name: '광장의 생쥐', text: '생쥐가 돌바닥을 끝에서 끝까지 달려가요.', x: 640, y: 696, rx: 620, ry: 36, at: [2.4, 7.4], always: true },
    { id: 'horseStare', level: 3, kind: '변화', name: '붉은 눈의 말', text: '검은 말의 눈이 붉게 빛나요.', x: 534, y: 412, rx: 38, ry: 40 },
    { id: 'horseScream', level: 3, kind: '변화', name: '이를 드러낸 말', text: '크림색 말이 눈을 까뒤집고 긴 이를 드러내요.', x: 884, y: 412, rx: 38, ry: 40 },
    { id: 'horseStill', level: 3, kind: '리듬', name: '멈춘 말', text: '다른 말은 오르내리는데 검은 말만 멈춰 서 있어요.', x: 494, y: 454, rx: 66, ry: 72 },
    { id: 'bearTeeth', level: 3, kind: '변화', name: '이가 난 곰 인형', text: '상품 선반의 곰 인형 눈이 붉어지고 이가 나요.', x: 1168, y: 402, rx: 34, ry: 40 },
    { id: 'rabbitBack', level: 3, kind: '방향', name: '돌아앉은 토끼', text: '상품 선반의 토끼 인형이 뒤돌아 앉아 있어요.', x: 1200, y: 410, rx: 36, ry: 54 },
    { id: 'conductorBone', level: 3, kind: '변화', name: '해골 지휘자', text: '오르간 앞의 작은 지휘자가 해골 얼굴이 돼요.', x: 638, y: 386, rx: 38, ry: 36 },
    { id: 'coneTongue', level: 3, kind: '변화', name: '혀를 내민 아이스크림', text: '떨어진 아이스크림에 눈과 혀가 생겨요.', x: 822, y: 656, rx: 46, ry: 38 },
    { id: 'elephantSnake', level: 3, kind: '변화', name: '뱀이 된 코', text: '코끼리 인형의 코가 초록 뱀으로 바뀌어요.', x: 1216, y: 412, rx: 36, ry: 38 },
    { id: 'bowlGold', level: 3, kind: '변화', name: '어항의 금붕어', text: '비어 있던 어항에 금붕어가 헤엄쳐요.', x: 1230, y: 478, rx: 36, ry: 38 },
    { id: 'bowlFish', level: 3, kind: '변화', name: '어항의 이빨', text: '빈 어항에 이빨이 가득한 물고기가 떠 있어요.', x: 1230, y: 478, rx: 36, ry: 38 },
    { id: 'wheelBone', level: 3, kind: '변화', name: '관람차의 손님', text: '관람차 왼쪽 빨간 칸에서 해골이 손을 흔들어요.', x: 119, y: 242, rx: 38, ry: 40 },
    { id: 'crowGone', level: 3, kind: '변화', name: '사라진 까마귀', text: '가로등 위 까마귀가 조금씩 사라져요.', x: 1112, y: 64, rx: 44, ry: 40 },
    { id: 'balloonBlack', level: 3, kind: '변화', name: '까만 풍선', text: '파란 풍선이 조금씩 까맣게 변해요.', x: 347, y: 428, rx: 34, ry: 38, rest: true },
    { id: 'bulbsOut', level: 3, kind: '변화', name: '꺼진 색전구', text: '왼쪽 하늘의 색전구가 하나씩 꺼져요.', x: 214, y: 178, rx: 134, ry: 56 },
  ],
  loops: [
    { clip: 'waltz', pan: 0, volume: 0.16 },
    { clip: 'wind', pan: 0, volume: 0.16 },
  ],
  cues: [
    { clip: 'creak', pan: -0.2, volume: 0.16, not: 'horseStill', at: [1.4, 6.4] },
    { clip: 'creak', pan: 0.5, volume: 0.3, only: 'clownHush', at: [2.2, 7.1] },
    { clip: 'drip', pan: -0.3, volume: 0.3, only: 'puddleHand', at: [1.2, 3.6, 6.2, 8.8] },
    { clip: 'mouse', pan: -0.4, volume: 0.24, only: 'mouse', at: [2.7] },
  ],
  /** 한 장면을 그린다. 돌려주는 것은 일렁이는 불빛들 [x, y, 반지름, 세기, 빛깔] */
  flow(s) {
    const { t, k, wave } = s;
    const { bulbs } = art;
    s.put('ripple', t * 2.2);
    if (!['conductorBone', 'organTeeth'].some(k)) s.put('conductor', 3 + 3 * wave(5, 0.4));
    // 실이 묶인 곳을 붙들고 흔들리는 풍선. 이상해질 때는 천천히 멈춘 다음 바뀐다
    const sway = s.calm('balloonFly', 'balloonBlack');
    if (sway) s.put('balloons', 4 + 4 * sway * (0.7 * wave(2) + 0.3 * wave(5, 1)));
    if (!['catSit', 'catArch', 'catGone', 'catFloat', 'catWhite'].some(k)) {
      const breath = wave(3);
      if (Math.abs(breath) > 0.4) s.put('breath', breath > 0 ? 1 : 0);
    }
    s.odds();
    // 봉을 따라 오르내리는 말 다섯 마리. 이상해진 말도 함께 오르내린다
    const bob = (turn, calm = 1) => Math.round(3.4 * calm * wave(4, turn));
    const white = { dy: bob(0) - 54 * k('horseRise') };
    if (k('horseBone')) s.morph('horseBone', k('horseBone'), white);
    else s.part('white', white);
    const black = { dy: bob(1.6, 1 - k('horseStill')) };
    if (k('horseStare')) s.morph('horseStare', k('horseStare'), black);
    else s.part('black', black);
    const brown = { dy: bob(3.1) };
    // 봉을 가운데로 돌아선다. 옆으로 얇아졌다가 반대쪽을 보며 넓어진다
    const face = Math.cos(Math.PI * k('horseFlip'));
    s.part('brown', { ...brown, x: 645.3, flat: face < 0 ? Math.min(-0.2, face) : Math.max(0.2, face) });
    if (k('horseGirl')) s.part('horseGirl', { ...brown, n: k('horseGirl') * 20 - 1 });
    const grey = { dy: bob(4.5) };
    if (k('horseTail')) s.morph('horseTail', k('horseTail'), grey);
    else s.part('grey', grey);
    const cream = { dy: bob(5.7) };
    if (k('horseScream')) s.morph('horseScream', k('horseScream'), cream);
    else if (!k('horseGone')) s.part('cream', cream);
    else if (k('horseGone') < 1) s.part('creamGone', { ...cream, n: k('horseGone') * 22 - 1 });
    // 돌아가며 반짝이는 지붕의 전구
    for (let i = 0; i < bulbs.length; i += 2) {
      const on = Math.max(0, Math.sin((t / 10) * Math.PI * 2 * 8 - bulbs[i] * 0.045));
      if (on > 0.3) s.speck(bulbs[i] - 1.4, bulbs[i + 1] - 1.4, [0.42, 0.34, 0.16], on, 3, 3);
    }
    // 냄비에서 튀어 오르는 팝콘
    if (!k('popEyes'))
      for (let i = 0; i < 3; i++) {
        const v = ((t + i * 1.37) % 2.5) / 0.8,
          n = Math.floor((t + i * 1.37) / 2.5) + i * 5;
        if (v < 1) s.speck(944 + 36 * s.hash(n) + 12 * v, 514 - 64 * v * (1 - v), [0.5, 0.46, 0.34], 1, 2, 2);
      }
    // 바람에 날리는 낙엽
    const way = 1 - 2 * k('leafUp');
    for (let i = 0; i < 5; i++) {
      const v = (((s.run(`leaf${i}`, way) / (9 + 2 * i) + s.hash(i + 3)) % 1) + 1) % 1;
      s.bug(6, -40 + 1360 * v, [566, 622, 694, 600, 660][i] - 26 * Math.abs(Math.sin(v * 17 + i)), 5 * Math.sin(v * 11 + i * 2), 0.42 + 0.1 * (i % 3), 0.4 + 0.6 * Math.abs(Math.cos(v * 23 + i)));
    }
    // 화면 왼쪽에서 들어와 오른쪽으로 나가는 생쥐
    const run = (t - 2.4) / 5;
    if (k('mouse') && run > 0 && run < 1) s.bug(Math.floor(t * 13) % 4, -26 + 1332 * run, 700 + 1.4 * Math.sin(t * 38), 0, 1, -1);
    // 가로등을 맴도는 나방
    const o = (t / 10) * Math.PI * 4 + 0.7 * wave(1);
    s.bug(5, 1040 + 40 * Math.cos(o), 92 + 24 * Math.sin(o) + 4 * wave(7), -0.5 * Math.cos(o), 1, 0.35 + 0.65 * Math.abs(wave(37)));
    s.dust([[950, 420, 180, 200, [0.12, 0.09, 0.05]], [60, 380, 200, 220, [0.1, 0.08, 0.05]], [420, 330, 440, 200, [0.1, 0.08, 0.05]]], 24);
    const hue = k('lampGreen');
    return [
      [640, 330, 380, 0.35 * wave(8) + 0.2 * wave(15, 1), [0.07, 0.055, 0.03]],
      [84, 446, 190, 0.5 * wave(9) + 0.3 * wave(17, 2), [0.12, 0.09, 0.04]],
      [1010, 490, 190, hue || 0.4 * wave(7) + 0.2 * wave(13, 3), hue ? [-0.34, 0.12, -0.1] : [0.1, 0.075, 0.035]],
      [1040, 92, 180, 0.35 * wave(6, 1) + 0.25 * wave(19), [0.08, 0.07, 0.04]],
    ];
  },
};
