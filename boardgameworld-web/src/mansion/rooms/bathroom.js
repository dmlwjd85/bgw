import art from './bathroom.art.js';

/** 일곱째 방 · 욕실. 좌표는 원화 1280×720 기준. 항목 설명은 dining.js와 같다. */
export const bathroom = {
  id: 'bathroom',
  art,
  name: '욕실',
  diary: '거울 뒤에 끼워 둔 쪽지',
  story: [
    '아무도 물을 받지 않았는데 욕조가 가득 차 있다. 물은 아직 따뜻하다.',
    '오리 장난감은 큰아이 것이다. 다락에 넣어 두었는데 물 위에 떠 있다.',
    '거울에 김이 서리면 작은 손자국이 나타난다. 늘 안쪽에 찍혀 있다.',
    '젖은 발자국을 따라갔다. 욕조에서 시작해 벽 앞에서 끝난다.',
    '벽 너머에서 물장구 소리가 났다. 둘이서 웃고 있었다.',
  ],
  oddities: [
    { id: 'tubLady', level: 1, kind: '변화', name: '물속의 여인', text: '욕조 물 위로 눈을 감은 창백한 얼굴이 떠올라요.', x: 566, y: 456, rx: 82, ry: 38 },
    { id: 'toiletArm', level: 1, kind: '변화', name: '변기 속의 촉수', text: '변기 뚜껑이 열리고 초록 촉수가 기어 나와요.', x: 1002, y: 456, rx: 90, ry: 86 },
    { id: 'catSit', level: 1, kind: '변화', name: '일어나 앉은 고양이', text: '자던 고양이가 일어나 앉아 우리를 봐요.', x: 736, y: 616, rx: 68, ry: 72 },
    { id: 'cabinetSkull', level: 1, kind: '변화', name: '거울장 속의 해골', text: '거울장이 활짝 열리고 어두운 선반에 해골이 놓여 있어요.', x: 192, y: 186, rx: 62, ry: 108 },
    { id: 'catArch', level: 1, kind: '변화', name: '등을 세운 고양이', text: '고양이가 등을 세우고 꼬리를 치켜들어요.', x: 736, y: 602, rx: 68, ry: 80 },
    { id: 'windowLady', level: 1, kind: '변화', name: '창밖의 여인', text: '빗속에서 하얀 여인이 창 너머에 떠 있어요.', x: 692, y: 312, rx: 56, ry: 74 },
    { id: 'catGone', level: 1, kind: '변화', name: '사라지는 고양이', text: '깔개 위 고양이가 조금씩 작아지다 사라져요.', x: 736, y: 642, rx: 70, ry: 42 },
    { id: 'catFloat', level: 1, kind: '이치', name: '떠오르는 고양이', text: '고양이가 잠든 채로 둥실 떠올라요.', x: 736, y: 616, rx: 72, ry: 68 },
    { id: 'stoolGone', level: 1, kind: '변화', name: '사라진 의자', text: '수건이 놓인 나무 의자가 조금씩 사라져요.', x: 408, y: 618, rx: 68, ry: 90 },
    { id: 'fernGone', level: 1, kind: '변화', name: '사라진 화분', text: '오른쪽 고사리 화분이 받침대째 사라져요.', x: 1168, y: 512, rx: 94, ry: 192 },
    { id: 'curtainGone', level: 1, kind: '변화', name: '사라진 휘장', text: '욕조 옆 초록 휘장이 조금씩 사라져요.', x: 470, y: 318, rx: 72, ry: 228 },
    { id: 'towelGhost', level: 1, kind: '변화', name: '유령이 된 수건', text: '걸려 있던 빨간 수건이 눈 뚫린 유령 모양으로 변해요.', x: 74, y: 514, rx: 52, ry: 84 },
    { id: 'fernTeeth', level: 1, kind: '변화', name: '이가 난 화분', text: '고사리가 이빨 달린 식물로 자라나요.', x: 1168, y: 400, rx: 94, ry: 86 },
    { id: 'waterGreen', level: 1, kind: '변화', name: '초록 목욕물', text: '욕조의 물이 조금씩 초록빛으로 변해요.', x: 640, y: 467, rx: 154, ry: 36 },
    { id: 'mirrorBoy', level: 2, kind: '변화', name: '거울 속의 아이', text: '거울에 눈이 까만 아이가 비쳐요.', x: 195, y: 204, rx: 50, ry: 78 },
    { id: 'basketEyes', level: 2, kind: '변화', name: '바구니 속의 눈', text: '빨래 바구니 뚜껑이 들리고 두 눈이 우리를 봐요.', x: 924, y: 432, rx: 56, ry: 38 },
    { id: 'sinkRed', level: 2, kind: '변화', name: '붉은 물', text: '세면대 수도꼭지에서 붉은 물이 흘러요.', x: 220, y: 410, rx: 42, ry: 38 },
    { id: 'curtainMan', level: 2, kind: '변화', name: '휘장 뒤의 사람', text: '초록 휘장 뒤에 키 큰 사람의 그림자가 비쳐요.', x: 462, y: 340, rx: 50, ry: 172 },
    { id: 'tubHands', level: 2, kind: '변화', name: '욕조를 잡은 손', text: '물속에서 나온 두 손이 욕조 가장자리를 잡아요.', x: 618, y: 478, rx: 82, ry: 38 },
    { id: 'toiletSlime', level: 2, kind: '변화', name: '넘치는 변기', text: '변기에서 초록 물이 넘쳐 바닥까지 흘러요.', x: 976, y: 544, rx: 78, ry: 78 },
    { id: 'rabbit', level: 2, kind: '변화', name: '토끼가 된 수건', text: '의자 위 파란 수건이 하얀 토끼로 바뀌어요.', x: 408, y: 554, rx: 58, ry: 48 },
    { id: 'scaleEye', level: 2, kind: '변화', name: '눈이 된 체중계', text: '체중계의 눈금판이 커다란 눈으로 바뀌어요.', x: 1055, y: 632, rx: 44, ry: 38 },
    { id: 'fin', level: 2, kind: '변화', name: '욕조의 지느러미', text: '욕조 물 위로 회색 지느러미가 솟아올라요.', x: 590, y: 456, rx: 46, ry: 38 },
    { id: 'spider', level: 2, kind: '변화', name: '욕조의 거미', text: '하얀 욕조 옆면에서 까만 거미가 자라나요.', x: 662, y: 530, rx: 44, ry: 44 },
    { id: 'moonEye', level: 2, kind: '변화', name: '달의 눈', text: '둥근 달이 조금씩 노란 고양이 눈으로 변해요.', x: 693, y: 184, rx: 38, ry: 38 },
    { id: 'catWhite', level: 2, kind: '변화', name: '하얗게 변하는 고양이', text: '까만 고양이의 털이 조금씩 하얘져요.', x: 736, y: 642, rx: 70, ry: 42 },
    { id: 'catBig', level: 2, kind: '변화', name: '커지는 고양이', text: '고양이가 조금씩 부풀어 아주 커다래져요.', x: 736, y: 626, rx: 102, ry: 60 },
    { id: 'catToilet', level: 2, kind: '짝', name: '변기 위의 고양이', text: '똑같은 고양이가 변기 뚜껑 위에도 나타나 자고 있어요.', x: 982, y: 472, rx: 60, ry: 40 },
    { id: 'tilt', level: 2, kind: '이치', name: '기울어지는 그림', text: '금붕어 그림이 조금씩 한쪽으로 기울어요.', x: 1196, y: 212, rx: 76, ry: 92 },
    { id: 'basketGone', level: 2, kind: '변화', name: '사라진 바구니', text: '벽 앞 빨래 바구니가 조금씩 사라져요.', x: 926, y: 486, rx: 60, ry: 76 },
    { id: 'towelGone', level: 2, kind: '변화', name: '사라진 수건', text: '벽에 걸린 빨간 수건이 고리째 사라져요.', x: 73, y: 470, rx: 50, ry: 108 },
    { id: 'bottlesFloat', level: 2, kind: '이치', name: '떠오르는 약병', text: '유리 선반의 약병과 비누와 컵이 둥실 떠올라요.', x: 194, y: 312, rx: 82, ry: 56 },
    { id: 'mouse', level: 2, kind: '변화', name: '욕실의 생쥐', text: '생쥐가 깔개 앞을 끝에서 끝까지 달려가요.', x: 640, y: 696, rx: 620, ry: 36, at: [2.4, 7.4], always: true },
    { id: 'soles', level: 2, kind: '변화', name: '젖은 발자국', text: '욕조 옆 바닥에 젖은 맨발 자국이 하나씩 찍혀요.', x: 870, y: 640, rx: 92, ry: 64 },
    { id: 'rain', level: 2, kind: '방향', name: '거꾸로 내리는 비', text: '창밖의 비가 서서히 하늘로 올라가요.', x: 642, y: 250, rx: 112, ry: 150 },
    { id: 'candleOut', level: 2, kind: '변화', name: '꺼지는 촛불', text: '오른쪽 벽의 두 촛불이 하나씩 꺼져요.', x: 881, y: 226, rx: 52, ry: 56 },
    { id: 'fishBone', level: 3, kind: '변화', name: '뼈만 남은 금붕어', text: '그림 속 금붕어가 뼈만 남아요.', x: 1195, y: 222, rx: 46, ry: 46 },
    { id: 'duckTeeth', level: 3, kind: '변화', name: '이가 난 오리', text: '장난감 오리가 뾰족한 이를 드러내요.', x: 712, y: 456, rx: 38, ry: 36 },
    { id: 'shark', level: 3, kind: '변화', name: '상어가 된 금붕어', text: '그림 속 금붕어가 커다란 상어로 바뀌어요.', x: 1195, y: 222, rx: 46, ry: 46 },
    { id: 'bottleEye', level: 3, kind: '변화', name: '약병 속의 눈', text: '갈색 약병 속에 눈알이 떠 있어요.', x: 150, y: 338, rx: 34, ry: 38 },
    { id: 'catFlip', level: 3, kind: '방향', name: '돌아누운 고양이', text: '고양이가 어느새 반대쪽을 보고 누워 있어요.', x: 736, y: 642, rx: 70, ry: 42 },
    { id: 'duckGone', level: 3, kind: '변화', name: '사라진 오리', text: '욕조에 떠 있던 오리가 조금씩 사라져요.', x: 712, y: 456, rx: 38, ry: 36 },
    { id: 'chainGone', level: 3, kind: '변화', name: '그림자만 남은 줄', text: '변기 물통의 당김줄은 사라졌는데 벽에 그림자가 그대로 남아 있어요.', x: 1104, y: 216, rx: 34, ry: 112 },
    { id: 'palm', level: 3, kind: '변화', name: '창문의 손자국', text: '유리창에 하얀 손자국이 떠올라요.', x: 609, y: 322, rx: 38, ry: 42 },
    { id: 'dripUp', level: 3, kind: '방향', name: '올라가는 물방울', text: '세면대에 떨어지던 물방울이 수도꼭지로 올라가요.', x: 233, y: 404, rx: 34, ry: 38, always: true },
    { id: 'scaleSpin', level: 3, kind: '이치', name: '혼자 도는 바늘', text: '아무도 올라서지 않았는데 체중계 바늘이 돌아가요.', x: 1055, y: 632, rx: 44, ry: 38 },
    { id: 'wallWord', level: 3, kind: '변화', name: '벽의 글씨', text: '왼쪽 벽에 ‘들어와’라는 글씨가 새겨져요.', x: 366, y: 128, rx: 62, ry: 38 },
    { id: 'crack', level: 3, kind: '변화', name: '갈라지는 벽', text: '오른쪽 촛불 위쪽 벽에 금이 조금씩 뻗어요.', x: 902, y: 122, rx: 78, ry: 68 },
    { id: 'soapGone', level: 3, kind: '변화', name: '사라진 비누', text: '유리 선반 위 비누가 조금씩 사라져요.', x: 210, y: 344, rx: 34, ry: 36 },
    { id: 'brushGone', level: 3, kind: '변화', name: '사라진 칫솔', text: '유리 선반 끝 칫솔이 컵과 함께 사라져요.', x: 244, y: 322, rx: 34, ry: 42 },
  ],
  loops: [
    { clip: 'rain', pan: 0, volume: 0.24 },
    { clip: 'wind', pan: 0, volume: 0.1 },
  ],
  cues: [
    { clip: 'creak', pan: -0.6, volume: 0.3, only: 'cabinetSkull', at: [1.4, 6] },
    { clip: 'creak', pan: 0.5, volume: 0.28, only: 'toiletArm', at: [1.4, 6] },
    { clip: 'mouse', pan: -0.4, volume: 0.24, only: 'mouse', at: [2.7] },
    { clip: 'thunder', pan: 0, volume: 0.44, at: [7.05] },
  ],
  /** 한 장면을 그린다. 돌려주는 것은 일렁이는 불빛들 [x, y, 반지름, 세기, 빛깔] */
  flow(s) {
    const { t, k, wave } = s;
    s.rain([[534, 92, 218, 302, 0.35, 1 - 2 * k('rain')]], 1 - 0.5 * k('windowLady'));
    if (!['curtainGone', 'curtainMan'].some(k)) s.put('curtain', t * 2);
    if (!k('chainGone')) s.put('pull', 4 + 4 * wave(4, 0.8) * (0.55 + 0.45 * wave(1)));
    if (!['duckGone', 'duckTeeth', 'waterGreen'].some(k)) s.put('duck', t * 3.2);
    if (!['catSit', 'catArch', 'catGone', 'catFloat', 'catBig', 'catWhite', 'catFlip'].some(k)) {
      const breath = wave(3);
      if (Math.abs(breath) > 0.4) s.put('breath', breath > 0 ? 1 : 0);
    }
    s.odds();
    // 물 위에서 흔들리는 빛
    const green = k('waterGreen');
    for (let i = 0; i < 16; i++) {
      const v = (t * (0.05 + 0.04 * s.hash(i)) + s.hash(i + 20)) % 1,
        x = 520 + 250 * ((s.hash(i + 40) + v * 0.35) % 1),
        glow = Math.sin(Math.PI * v) * (0.5 + 0.5 * wave(2 + (i % 4), i));
      s.speck(x, 462.5 + 9 * s.hash(i + 60) * (1 - Math.abs(x - 640) / 190), [0.6 - 0.3 * green, 0.72, 0.8 - 0.5 * green], 0.55 * glow, 2 + (i % 3), 1);
    }
    // 세면대 수도꼭지에서 떨어지는 물방울
    const fall = k('dripUp') ? -1 : 1,
      v = (((t * 0.8 * fall) % 1) + 1) % 1;
    if (v < 0.62) s.speck(233.5, 391 + 34 * (v / 0.62) ** 2, [0.74, 0.86, 0.94], 0.95, 2, 3);
    const web = k('spider');
    if (web > 0.04) s.bug(7, 662, 530, 0.1 * wave(2), 0.12 + 0.72 * web);
    // 화면 왼쪽에서 들어와 오른쪽으로 나가는 생쥐
    const run = (t - 2.4) / 5;
    if (k('mouse') && run > 0 && run < 1) s.bug(Math.floor(t * 13) % 4, -26 + 1332 * run, 683 + 1.4 * Math.sin(t * 38), 0, 1, -1);
    // 촛불
    const wind = wave(3) * 0.7 + wave(7, 5.7) * 0.3,
      out = k('candleOut');
    [0, 1, 2, 3].forEach((i) => {
      if (i > 1 && out * 2.4 > 0.5 + (i - 2)) return s.put(`flame${i}`, 7);
      s.put(`flame${i}`, 3 + 3 * Math.max(-1, Math.min(1, wind + 0.25 * wave(13, i * 1.7))));
    });
    s.dust([[540, 180, 200, 280, [0.1, 0.11, 0.13]], [320, 160, 120, 220, [0.13, 0.1, 0.06]], [820, 160, 140, 220, [0.13, 0.1, 0.06]]], 24);
    return [
      [393, 215, 270, 0.6 * wave(7) + 0.4 * wave(17, 2), [0.12, 0.09, 0.04]],
      [881, 215, 270, (0.6 * wave(7, 1) + 0.4 * wave(19, 2)) * (1 - out) - 1.8 * out, [0.13, 0.1, 0.05]],
      [640, 466, 200, green, [-0.1, 0.16, -0.04]],
    ];
  },
};
