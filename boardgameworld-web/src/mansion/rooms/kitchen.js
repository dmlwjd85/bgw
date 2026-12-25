import art from './kitchen.art.js';

/** 넷째 방 · 부엌. 좌표는 원화 1280×720 기준. 항목 설명은 dining.js와 같다. */
export const kitchen = {
  id: 'kitchen',
  art,
  name: '부엌',
  diary: '요리사의 장보기 쪽지',
  story: [
    '감자 한 자루, 사과 한 바구니. 아이들이 돌아오면 먹을 케이크도 구웠다.',
    '아침마다 케이크가 한 조각씩 없다. 쥐가 먹은 자국은 아니다.',
    '솥을 저으면 국자가 무겁다. 밑에서 누가 잡아당기는 것 같다.',
    '뒷문은 밖에서 잠겨 있다. 그런데 문고리가 밤마다 돌아간다.',
    '오늘은 접시를 두 개 더 놓았다. 조금 뒤 접시가 비어 있었다.',
  ],
  oddities: [
    { id: 'doorGhost', level: 1, kind: '변화', name: '열리는 뒷문', text: '뒷문이 조금씩 열리고 어둠 속에 하얀 아이가 서 있어요.', x: 374, y: 376, rx: 84, ry: 156 },
    { id: 'catSit', level: 1, kind: '변화', name: '일어나 앉은 고양이', text: '자던 고양이가 의자에 앉아 우리를 봐요.', x: 354, y: 550, rx: 62, ry: 66 },
    { id: 'catArch', level: 1, kind: '변화', name: '등을 세운 고양이', text: '고양이가 등을 세우고 꼬리를 치켜들어요.', x: 354, y: 546, rx: 62, ry: 68 },
    { id: 'catGone', level: 1, kind: '변화', name: '사라지는 고양이', text: '의자 위 고양이가 조금씩 작아지다 사라져요.', x: 354, y: 576, rx: 60, ry: 40 },
    { id: 'catFloat', level: 1, kind: '이치', name: '떠오르는 고양이', text: '고양이가 잠든 채로 의자에서 둥실 떠올라요.', x: 354, y: 550, rx: 64, ry: 66 },
    { id: 'cakeGone', level: 1, kind: '변화', name: '없어지는 케이크', text: '유리 뚜껑 속 케이크가 부스러기만 남아요.', x: 792, y: 470, rx: 50, ry: 44 },
    { id: 'pumpkin', level: 1, kind: '변화', name: '웃는 호박', text: '호박에 얼굴이 생기고 안에서 빛이 나요.', x: 715, y: 480, rx: 42, ry: 40 },
    { id: 'barrelEyes', level: 1, kind: '변화', name: '통 속의 눈', text: '나무통 뚜껑이 들리고 두 눈이 우리를 봐요.', x: 1166, y: 478, rx: 76, ry: 42 },
    { id: 'broomFly', level: 1, kind: '이치', name: '날아오르는 빗자루', text: '빗자루가 벽에서 떨어져 혼자 떠올라요.', x: 294, y: 398, rx: 60, ry: 160 },
    { id: 'fireBlue', level: 1, kind: '변화', name: '파란 불', text: '솥 밑의 불이 조금씩 파랗게 변해요.', x: 640, y: 456, rx: 84, ry: 44 },
    { id: 'stoolGone', level: 1, kind: '변화', name: '사라진 의자', text: '식탁 앞 빈 의자가 조금씩 사라져요.', x: 752, y: 652, rx: 72, ry: 68 },
    { id: 'stoolBoy', level: 1, kind: '변화', name: '의자에 앉은 아이', text: '빈 의자에 옛날 옷을 입은 아이가 등을 돌리고 앉아 있어요.', x: 752, y: 572, rx: 68, ry: 112 },
    { id: 'windowLady', level: 2, kind: '변화', name: '창밖의 여인', text: '오른쪽 창문 너머로 하얀 여인이 들여다봐요.', x: 1140, y: 292, rx: 48, ry: 84 },
    { id: 'rain', level: 1, kind: '방향', name: '거꾸로 내리는 비', text: '창밖의 비가 서서히 하늘로 올라가요.', x: 1138, y: 250, rx: 54, ry: 116 },
    { id: 'soupHand', level: 2, kind: '변화', name: '솥에서 나온 손', text: '끓는 수프 속에서 초록 손이 올라와요.', x: 642, y: 380, rx: 44, ry: 40 },
    { id: 'plateFace', level: 2, kind: '변화', name: '우는 접시', text: '벽난로 위 가운데 접시에 우는 얼굴이 떠올라요.', x: 603, y: 214, rx: 38, ry: 38 },
    { id: 'sackEyes', level: 2, kind: '변화', name: '자루 속의 눈', text: '감자 자루 속에서 두 눈이 우리를 봐요.', x: 1087, y: 580, rx: 48, ry: 40 },
    { id: 'slime', level: 2, kind: '변화', name: '넘치는 개수대', text: '개수대에서 초록 물이 넘쳐 바닥까지 흘러요.', x: 1040, y: 498, rx: 92, ry: 118 },
    { id: 'eyeClock', level: 2, kind: '변화', name: '눈이 된 시계', text: '시계판이 커다란 눈으로 바뀌어 우리를 봐요.', x: 730, y: 206, rx: 46, ry: 44 },
    { id: 'teapot', level: 2, kind: '변화', name: '화난 찻주전자', text: '찻주전자에 잔뜩 찡그린 얼굴이 생겨요.', x: 190, y: 388, rx: 40, ry: 38 },
    { id: 'appleCore', level: 2, kind: '변화', name: '먹힌 사과', text: '식탁 위 사과가 벌레 먹은 속만 남아요.', x: 677, y: 507, rx: 36, ry: 38 },
    { id: 'eyeJar', level: 2, kind: '변화', name: '눈알이 든 병', text: '찬장 맨 왼쪽 병 속이 눈알로 바뀌어요.', x: 118, y: 314, rx: 34, ry: 40 },
    { id: 'knife', level: 2, kind: '이치', name: '일어선 칼', text: '누워 있던 칼이 도마에 꽂힌 채 서 있어요.', x: 578, y: 480, rx: 72, ry: 50 },
    { id: 'skulls', level: 2, kind: '변화', name: '해골 마늘', text: '벽에 걸린 마늘이 작은 해골로 바뀌어요.', x: 836, y: 334, rx: 36, ry: 62 },
    { id: 'breadMouth', level: 2, kind: '변화', name: '입 벌린 빵', text: '빵 자른 자리에 이가 난 입이 생겨요.', x: 520, y: 484, rx: 52, ry: 36 },
    { id: 'catBig', level: 2, kind: '변화', name: '커지는 고양이', text: '고양이가 조금씩 부풀어 아주 커다래져요.', x: 354, y: 556, rx: 90, ry: 58 },
    { id: 'catWhite', level: 2, kind: '변화', name: '하얗게 변하는 고양이', text: '까만 고양이의 털이 조금씩 하얘져요.', x: 354, y: 576, rx: 60, ry: 40 },
    { id: 'catBarrel', level: 2, kind: '짝', name: '나무통 위의 고양이', text: '똑같은 고양이가 나무통 위에도 나타나 자고 있어요.', x: 1166, y: 460, rx: 58, ry: 42 },
    { id: 'bat', level: 2, kind: '변화', name: '박쥐가 된 약초', text: '맨 왼쪽 약초 다발이 거꾸로 매달린 박쥐로 바뀌어요.', x: 362, y: 134, rx: 44, ry: 82 },
    { id: 'cupboard', level: 2, kind: '변화', name: '찬장 속의 아이', text: '찬장 아래 문이 열리고 하얀 아이가 내다봐요.', x: 162, y: 550, rx: 60, ry: 92 },
    { id: 'snake', level: 1, kind: '변화', name: '바구니의 뱀', text: '사과 바구니에 초록 뱀이 감겨 있어요.', x: 1222, y: 624, rx: 58, ry: 72 },
    { id: 'potato', level: 2, kind: '이치', name: '굴러가는 감자', text: '떨어진 감자가 혼자 천천히 굴러가요.', x: 1052, y: 667, rx: 92, ry: 36 },
    { id: 'candleTall', level: 2, kind: '이치', name: '자라는 양초', text: '타면 짧아져야 할 양초가 점점 길어져요.', x: 850, y: 424, rx: 36, ry: 74 },
    { id: 'panSwing', level: 2, kind: '이치', name: '혼자 흔들리는 프라이팬', text: '벽에 걸린 가운데 프라이팬만 혼자 흔들려요.', x: 898, y: 322, rx: 40, ry: 58 },
    { id: 'mouse', level: 2, kind: '변화', name: '부엌의 생쥐', text: '생쥐가 식탁 앞을 끝에서 끝까지 달려가요.', x: 640, y: 696, rx: 620, ry: 36, at: [2.4, 7.4], always: true },
    { id: 'clockGone', level: 2, kind: '변화', name: '사라진 시계', text: '벽난로 위 시계가 조금씩 사라져요.', x: 730, y: 204, rx: 50, ry: 46 },
    { id: 'catFlip', level: 3, kind: '방향', name: '돌아누운 고양이', text: '고양이가 어느새 반대쪽을 보고 누워 있어요.', x: 354, y: 576, rx: 60, ry: 40 },
    { id: 'panFace', level: 3, kind: '변화', name: '프라이팬 속 얼굴', text: '가장 큰 프라이팬에 웃는 얼굴이 비쳐요.', x: 973, y: 346, rx: 38, ry: 40 },
    { id: 'frog', level: 3, kind: '변화', name: '냄비 속 개구리', text: '개수대 밑 냄비에 초록 개구리가 앉아 있어요.', x: 1018, y: 536, rx: 40, ry: 48 },
    { id: 'hairBowl', level: 3, kind: '변화', name: '그릇의 머리카락', text: '찬장 꼭대기 그릇에서 긴 머리카락이 흘러나와요.', x: 96, y: 152, rx: 58, ry: 62 },
    { id: 'clockBack', level: 3, kind: '방향', name: '거꾸로 가는 시계', text: '빨간 초침이 반대쪽으로 돌아요.', x: 730, y: 206, rx: 46, ry: 44, always: true },
    { id: 'steamDown', level: 3, kind: '방향', name: '내려오는 김', text: '솥에서 피어오르던 김이 솥으로 도로 내려가요.', x: 646, y: 348, rx: 52, ry: 50, always: true },
    { id: 'dripUp', level: 3, kind: '방향', name: '올라가는 물', text: '수도꼭지에서 떨어지던 물방울이 위로 올라가요.', x: 1058, y: 396, rx: 36, ry: 44, always: true },
    { id: 'plateGone', level: 3, kind: '변화', name: '사라진 접시', text: '시계 옆 작은 접시가 조금씩 사라져요.', x: 662, y: 216, rx: 36, ry: 36 },
    { id: 'garlicGone', level: 3, kind: '변화', name: '사라진 마늘', text: '벽에 걸린 마늘 다발이 조금씩 사라져요.', x: 836, y: 326, rx: 36, ry: 60 },
    { id: 'broomGone', level: 3, kind: '변화', name: '사라진 빗자루', text: '문 옆에 세워 둔 빗자루가 조금씩 사라져요.', x: 286, y: 424, rx: 44, ry: 126 },
    { id: 'ladleGone', level: 3, kind: '변화', name: '사라진 국자', text: '벽에 걸린 국자가 사라지고 빈자리만 남아요.', x: 935, y: 308, rx: 34, ry: 46 },
    { id: 'wallWord', level: 3, kind: '변화', name: '벽의 글씨', text: '벽난로 위 돌벽에 ‘배고파’라는 글씨가 새겨져요.', x: 540, y: 148, rx: 62, ry: 38 },
    { id: 'crack', level: 3, kind: '변화', name: '갈라지는 벽', text: '창문 왼쪽 돌벽에 금이 조금씩 뻗어요.', x: 1022, y: 236, rx: 50, ry: 84 },
    { id: 'palmDoor', level: 3, kind: '변화', name: '둥근 창의 손자국', text: '뒷문의 둥근 유리창에 하얀 손자국이 떠올라요.', x: 379, y: 307, rx: 38, ry: 38 },
  ],
  loops: [
    { clip: 'fire', pan: 0, volume: 0.32 },
    { clip: 'rain', pan: 0.6, volume: 0.18 },
  ],
  cues: [
    { clip: 'creak', pan: -0.5, volume: 0.3, only: 'doorGhost', at: [1.4, 6] },
    { clip: 'creak', pan: 0.4, volume: 0.22, only: 'panSwing', at: [0.9, 2.9, 4.9, 8.9] },
    { clip: 'mouse', pan: -0.3, volume: 0.24, only: 'mouse', at: [2.7] },
    { clip: 'thunder', pan: 0.4, volume: 0.42, at: [7.05] },
  ],
  /** 한 장면을 그린다. 돌려주는 것은 일렁이는 불빛들 [x, y, 반지름, 세기, 빛깔] */
  flow(s) {
    const { t, k, wave } = s;
    const way = 1 - 2 * k('rain');
    s.rain([[1096, 136, 84, 228, 0.3, way], [352, 280, 54, 54, 0.25, way]], 1 - 0.7 * k('windowLady'));
    const blue = k('fireBlue');
    s.put('fire', t * 11, [1 - 0.72 * blue, 1 - 0.18 * blue, 1 + 3.2 * blue]);
    s.put('steam', (k('steamDown') ? -1 : 1) * t * 8.4);
    if (!k('clockGone') && !k('eyeClock')) s.put('tick', (k('clockBack') ? -1 : 1) * Math.floor(t));
    if (!['catSit', 'catArch', 'catGone', 'catFloat', 'catBig', 'catWhite', 'catFlip'].some(k)) {
      const breath = wave(3);
      if (Math.abs(breath) > 0.4) s.put('breath', breath > 0 ? 1 : 0);
    }
    const swing = k('panSwing');
    if (swing) s.put('pan', 4 + 4 * swing * wave(5));
    s.odds();
    // 끓는 수프: 거품이 솟았다 꺼진다
    if (!k('soupHand')) for (let i = 0; i < 5; i++) {
      const u = (t * 0.7 + s.hash(i)) % 1,
        n = Math.floor(t * 0.7 + s.hash(i));
      if (u < 0.6) s.speck(616 + 50 * s.hash(i * 7 + (n % 7)), 393.5 + 3 * s.hash(i * 3 + (n % 7) + 1), u > 0.42 ? [0.3, 0.4, 0.16] : [0.62, 0.76, 0.34], 0.9, u > 0.2 ? 2 : 1, 1);
    }
    // 수도꼭지에서 떨어지는 물
    const fall = k('dripUp') ? -1 : 1;
    for (let i = 0; i < 3; i++) {
      const v = (((t * 0.9 * fall + i / 3) % 1) + 1) % 1;
      s.speck(1060.5 - 2.6 * v, 382 + 40 * v * v, [0.74, 0.86, 0.94], 0.95, 2, 3);
    }
    // 천장에서 줄을 타고 오르내리는 거미
    const down = 118 + 34 * wave(1);
    for (let y = 58; y < down - 4; y += 4) s.speck(1022, y, [0.5, 0.5, 0.48], 0.4, 1, 2);
    s.bug(4, 1022, down, 0.12 * wave(3), 1);
    // 화면 왼쪽에서 들어와 오른쪽으로 나가는 생쥐
    const run = (t - 2.4) / 5;
    if (k('mouse') && run > 0 && run < 1) s.bug(Math.floor(t * 13) % 4, -26 + 1332 * run, 683 + 1.4 * Math.sin(t * 38), 0, 1, -1);
    // 촛불
    const wind = wave(3) * 0.7 + wave(7, 5.7) * 0.3;
    if (!k('candleTall')) s.put('flame0', 3 + 3 * Math.max(-1, Math.min(1, wind + 0.25 * wave(13))));
    s.dust([[540, 160, 220, 240, [0.14, 0.11, 0.06]], [980, 200, 200, 300, [0.09, 0.1, 0.11]], [120, 200, 300, 340, [0.1, 0.09, 0.07]]], 26);
    return [
      [640, 130, 330, 0.3 * wave(9) + 0.2 * wave(17, 1), [0.1, 0.08, 0.04]],
      [642, 440, 300, 0.6 * wave(11) + 0.4 * wave(19, 2), [0.16, 0.09, 0.03]],
      [850, 400, 190, 0.6 * wave(7) + 0.4 * wave(17, 2), [0.1, 0.08, 0.04]],
      [642, 440, 320, blue, [-0.2, 0, 0.42]],
    ];
  },
};
