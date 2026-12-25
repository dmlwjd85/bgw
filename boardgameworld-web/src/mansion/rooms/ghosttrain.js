import art from './ghosttrain.art.js';

/** 놀이공원 셋째 장소 · 유령 열차. 좌표는 원화 1280×720 기준. 항목 설명은 dining.js와 같다. */
export const ghosttrain = {
  id: 'ghosttrain',
  art,
  name: '유령 열차',
  go: '유령 열차로 가기',
  storm: false,
  diary: '좌석 밑에 끼어 있던 승차표',
  story: [
    '열차는 하루에 한 번, 손님이 없는 시각에 혼자 떠난다.',
    '세 칸이 나갔다가 세 칸이 돌아왔다. 그런데 자리가 따뜻하다.',
    '굴 안쪽에는 전등을 달지 않았다. 불빛이 보이면 돌아서 나올 것.',
    '관은 비어 있어야 한다. 밤마다 뚜껑을 세 번 두드려 확인할 것.',
    '내 이름이 적힌 묘비를 보았다. 글씨가 아직 마르지 않았다.',
  ],
  oddities: [
    { id: 'dragonBone', level: 1, kind: '변화', name: '뼈가 된 용', text: '열차 앞머리의 초록 용이 조금씩 하얀 해골로 변해요.', x: 452, y: 386, rx: 58, ry: 52 },
    { id: 'dragonStare', level: 1, kind: '방향', name: '우리를 보는 용', text: '왼쪽을 보던 용이 고개를 돌려 노란 눈으로 우리를 봐요.', x: 456, y: 390, rx: 60, ry: 56 },
    { id: 'ghostGrin', level: 1, kind: '변화', name: '웃는 유령', text: '하얀 천 유령의 눈이 치켜 올라가고 이가 가득한 입으로 웃어요.', x: 362, y: 113, rx: 42, ry: 44, rest: true },
    { id: 'ghostGone', level: 1, kind: '변화', name: '사라진 유령', text: '줄에 매달린 천 유령이 조금씩 사라져요.', x: 358, y: 176, rx: 72, ry: 134, rest: true },
    { id: 'ghostBlack', level: 1, kind: '변화', name: '까만 유령', text: '하얀 천 유령이 조금씩 까맣게 물들고 두 눈만 하얘져요.', x: 358, y: 188, rx: 72, ry: 122, rest: true },
    { id: 'windowWitch', level: 1, kind: '변화', name: '창가의 마녀', text: '노란 창문 뒤에 뾰족한 모자를 쓴 그림자가 나타나요.', x: 670, y: 318, rx: 44, ry: 60 },
    { id: 'windowPumpkin', level: 1, kind: '변화', name: '호박이 된 창문', text: '커다란 창문이 활짝 웃는 호박으로 바뀌어요.', x: 640, y: 282, rx: 92, ry: 104 },
    { id: 'catSit', level: 1, kind: '변화', name: '깨어난 고양이', text: '상자 위에서 자던 고양이가 일어나 앉아 초록 눈으로 우리를 봐요.', x: 384, y: 530, rx: 56, ry: 58 },
    { id: 'hatBone', level: 1, kind: '변화', name: '해골 손님', text: '빨간 열차 칸에 높은 모자를 쓴 해골이 타고 있어요.', x: 776, y: 432, rx: 56, ry: 86 },
    { id: 'carGirl', level: 1, kind: '변화', name: '비치는 아이', text: '맨 끝 자리에 몸이 비치는 아이가 앉아 있어요.', x: 1010, y: 444, rx: 48, ry: 66 },
    { id: 'coffinBone', level: 1, kind: '변화', name: '열린 관', text: '관 뚜껑이 사라지고 팔짱 낀 해골이 서 있어요.', x: 76, y: 408, rx: 60, ry: 122 },
    { id: 'coffinGone', level: 1, kind: '변화', name: '사라진 관', text: '왼쪽 벽에 기대선 관이 조금씩 사라져요.', x: 72, y: 408, rx: 64, ry: 126 },
    { id: 'carGone', level: 1, kind: '변화', name: '사라진 끝 칸', text: '열차의 맨 끝 칸이 조금씩 사라지고 선로만 남아요.', x: 958, y: 486, rx: 110, ry: 72 },
    { id: 'wallFingers', level: 1, kind: '변화', name: '성벽 너머의 손', text: '성벽 뒤에서 커다란 잿빛 손가락이 올라와 벽을 붙잡아요.', x: 694, y: 54, rx: 66, ry: 42 },
    { id: 'trainRoll', level: 1, kind: '이치', name: '혼자 떠나는 열차', text: '아무도 타지 않은 열차가 왼쪽으로 혼자 굴러가요.', x: 690, y: 456, rx: 372, ry: 112 },
    { id: 'batBite', level: 2, kind: '변화', name: '눈뜬 박쥐', text: '나무 박쥐의 눈이 노랗게 빛나고 입이 벌어져요.', x: 1021, y: 177, rx: 38, ry: 38 },
    { id: 'batFold', level: 2, kind: '변화', name: '날개를 접은 박쥐', text: '날개를 폈던 박쥐가 거꾸로 매달려 날개로 몸을 감싸요.', x: 1031, y: 176, rx: 106, ry: 62 },
    { id: 'batDown', level: 2, kind: '이치', name: '내려오는 박쥐', text: '박쥐의 줄이 조금씩 길어져 아래로 내려와요.', x: 1031, y: 232, rx: 106, ry: 92 },
    { id: 'ghostLegs', level: 2, kind: '변화', name: '유령의 다리', text: '천 유령 밑에서 낡은 구두를 신은 두 다리가 내려와요.', x: 348, y: 312, rx: 42, ry: 42, rest: true },
    { id: 'ghostSwing', level: 2, kind: '이치', name: '흔들리는 유령', text: '바람도 없는데 천 유령이 크게 흔들려요.', x: 360, y: 190, rx: 110, ry: 130 },
    { id: 'coffinHand', level: 2, kind: '변화', name: '관에서 나온 손', text: '관 뚜껑이 비스듬히 열리고 잿빛 손이 뚜껑을 붙잡아요.', x: 78, y: 406, rx: 66, ry: 124 },
    { id: 'caseHand', level: 2, kind: '변화', name: '가방 속의 손', text: '가방이 살짝 열리고 하얀 손가락이 나와요.', x: 488, y: 634, rx: 64, ry: 58 },
    { id: 'signalEye', level: 2, kind: '변화', name: '눈알 신호등', text: '빨간 신호등이 커다란 눈알로 바뀌어요.', x: 1207, y: 227, rx: 40, ry: 40 },
    { id: 'signalGreen', level: 2, kind: '변화', name: '초록 신호', text: '빨간 불이 꺼지고 그 아래 초록 불이 켜져요.', x: 1206, y: 252, rx: 44, ry: 58 },
    { id: 'graveHand', level: 2, kind: '변화', name: '묘비 앞의 손', text: '가운데 묘비 앞 바닥에서 뼈만 남은 손이 올라와요.', x: 961, y: 630, rx: 38, ry: 48 },
    { id: 'graveWord', level: 2, kind: '변화', name: '묘비의 글씨', text: '비어 있던 오른쪽 묘비에 ‘너’라는 글씨가 새겨져요.', x: 1032, y: 642, rx: 42, ry: 48 },
    { id: 'smokeSkull', level: 2, kind: '변화', name: '해골 연기', text: '꺼져 있던 열차 굴뚝에서 해골 모양 연기가 피어올라요.', x: 526, y: 332, rx: 42, ry: 80 },
    { id: 'catTails', level: 2, kind: '변화', name: '꼬리가 둘인 고양이', text: '고양이가 등을 돌리고 앉았는데 꼬리가 두 개예요.', x: 372, y: 532, rx: 68, ry: 60 },
    { id: 'barrelArm', level: 2, kind: '변화', name: '통에서 나온 촉수', text: '녹슨 통 위 등불을 초록 촉수가 감싸요.', x: 170, y: 386, rx: 52, ry: 58 },
    { id: 'doorEyes', level: 2, kind: '변화', name: '문틈의 눈', text: '오른쪽 나무 문이 벌어지고 어둠 속에서 노란 눈이 빛나요.', x: 916, y: 362, rx: 90, ry: 76 },
    { id: 'carVampire', level: 2, kind: '변화', name: '창백한 손님', text: '끝 칸 앞자리에 까만 망토를 두른 신사가 앉아 있어요.', x: 932, y: 440, rx: 48, ry: 72 },
    { id: 'tunnelEyes', level: 2, kind: '변화', name: '굴속의 눈', text: '깜깜한 굴 안쪽에서 노란 눈들이 떠올라요.', x: 392, y: 370, rx: 50, ry: 48 },
    { id: 'bellRing', level: 2, kind: '이치', name: '혼자 울리는 종', text: '아무도 당기지 않았는데 금빛 종이 흔들려요.', x: 1179, y: 374, rx: 48, ry: 44 },
    { id: 'lampOut', level: 2, kind: '변화', name: '꺼진 벽등', text: '왼쪽 벽등이 조금씩 꺼져 그 둘레가 어두워져요.', x: 186, y: 264, rx: 66, ry: 78 },
    { id: 'windowRed', level: 2, kind: '변화', name: '붉은 창문', text: '노란 창문의 빛이 조금씩 붉게 변해요.', x: 640, y: 280, rx: 92, ry: 106 },
    { id: 'footprints', level: 2, kind: '변화', name: '젖은 발자국', text: '승강장 바닥에 젖은 맨발 자국이 하나씩 찍혀요.', x: 652, y: 640, rx: 44, ry: 72 },
    { id: 'coffinFace', level: 3, kind: '변화', name: '관의 얼굴', text: '관 뚜껑의 나뭇결이 슬픈 얼굴로 변해요.', x: 92, y: 384, rx: 42, ry: 64 },
    { id: 'lollyBite', level: 3, kind: '변화', name: '베어 문 사탕', text: '바닥에 떨어진 사탕을 누가 한입 베어 물었어요.', x: 742, y: 622, rx: 42, ry: 36 },
    { id: 'lollySnail', level: 3, kind: '변화', name: '달팽이가 된 사탕', text: '동그란 사탕에서 더듬이가 나와 달팽이가 돼요.', x: 732, y: 616, rx: 60, ry: 42 },
    { id: 'glassesEyes', level: 3, kind: '변화', name: '안경 속의 눈', text: '바닥에 놓인 안경 속에서 두 눈이 우리를 봐요.', x: 788, y: 674, rx: 48, ry: 36 },
    { id: 'glassesGone', level: 3, kind: '변화', name: '사라진 안경', text: '바닥에 놓인 안경이 조금씩 사라져요.', x: 802, y: 674, rx: 54, ry: 36 },
    { id: 'leverHand', level: 3, kind: '변화', name: '손잡이를 쥔 손', text: '조종대의 쇠 손잡이를 돌로 된 손이 쥐고 있어요.', x: 1090, y: 396, rx: 42, ry: 42 },
    { id: 'leverTurn', level: 3, kind: '이치', name: '혼자 넘어간 손잡이', text: '왼쪽으로 기울었던 조종대 손잡이가 혼자 오른쪽으로 넘어가요.', x: 1114, y: 404, rx: 48, ry: 46 },
    { id: 'graveSkull', level: 3, kind: '변화', name: '묘비의 해골', text: '왼쪽 묘비에 해골과 엇갈린 뼈가 새겨져요.', x: 894, y: 640, rx: 42, ry: 50 },
    { id: 'bellMouth', level: 3, kind: '변화', name: '웃는 종', text: '금빛 종에 눈과 이를 드러낸 입이 생겨요.', x: 1180, y: 374, rx: 38, ry: 42 },
    { id: 'crateEyes', level: 3, kind: '변화', name: '상자 속의 눈', text: '고양이가 자는 상자의 틈에서 노란 눈이 내다봐요.', x: 347, y: 623, rx: 44, ry: 36 },
    { id: 'ivyEyes', level: 3, kind: '변화', name: '담쟁이의 눈', text: '창문 오른쪽 담쟁이 잎 사이에서 작은 눈들이 빛나요.', x: 788, y: 310, rx: 58, ry: 122 },
    { id: 'pinBack', level: 3, kind: '방향', name: '거꾸로 도는 바람개비', text: '깡통에 꽂힌 바람개비가 갑자기 반대쪽으로 돌아요.', x: 588, y: 584, rx: 44, ry: 44 },
    { id: 'lanternRed', level: 3, kind: '변화', name: '붉은 등불', text: '통 위의 초록 등불이 조금씩 붉게 변해요.', x: 162, y: 374, rx: 42, ry: 50 },
    { id: 'wallGap', level: 3, kind: '변화', name: '빠진 성벽', text: '가운데 성벽 꼭대기의 네모난 조각 하나가 사라져요.', x: 702, y: 52, rx: 40, ry: 36 },
  ],
  loops: [
    { clip: 'wind', pan: 0, volume: 0.2 },
    { clip: 'waltz', pan: 0, volume: 0.035 },
  ],
  cues: [
    { clip: 'creak', pan: -0.4, volume: 0.32, only: 'ghostSwing', at: [1.25, 3.75, 6.25, 8.75] },
    { clip: 'creak', pan: -0.1, volume: 0.4, only: 'trainRoll', at: [1, 5.5] },
    { clip: 'creak', pan: 0.4, volume: 0.28, only: 'doorEyes', at: [1.6, 6.4] },
    { clip: 'tick', pan: 0.7, volume: 0.6, only: 'bellRing', at: [0.4, 1.2, 2, 2.8, 3.6, 4.4, 5.2, 6, 6.8, 7.6, 8.4, 9.2] },
    { clip: 'drip', pan: 0, volume: 0.3, only: 'footprints', at: [1.2, 3.6, 6.2, 8.8] },
  ],
  /** 한 장면을 그린다. 돌려주는 것은 일렁이는 불빛들 [x, y, 반지름, 세기, 빛깔] */
  flow(s) {
    const { t, k, wave } = s;
    // 줄에 매달린 천 유령. 평소에는 조금, 이상해지면 크게 흔들린다. 모습이 바뀔 때는 먼저 멈춘다
    const swing = 0.24 * s.calm('ghostGrin', 'ghostGone', 'ghostBlack', 'ghostLegs') + 0.76 * k('ghostSwing');
    if (swing) s.put('swing', 6 + 6 * swing * wave(4));
    // 혼자 굴러가는 열차. 상자 위 고양이의 뒤로 지나간다
    const roll = k('trainRoll');
    if (roll) {
      s.reveal('rails', roll * 6); // 열차 밑은 바로, 둘레 그림자는 칸이 하나씩
      s.part('train', { dx: -78 * roll });
      s.part('catFront');
    }
    if (!['catSit', 'catTails', 'trainRoll'].some(k)) {
      const breath = wave(3);
      if (Math.abs(breath) > 0.4) s.put('breath', breath > 0 ? 1 : 0);
    }
    if (k('bellRing')) s.put('bell', 6 + 6 * k('bellRing') * wave(12));
    s.odds();
    // 바람개비. 바람이 세졌다 약해졌다 한다
    s.put('pin', s.run('pin', (1 - 2 * k('pinBack')) * (9 + 4 * wave(2))));
    // 밤하늘의 별
    for (let i = 0; i < 26; i++) {
      const x = 20 + 1240 * s.hash(i + 3),
        y = 10 + 46 * s.hash(i + 31);
      if ((x > 490 && x < 790) || (x > 100 && x < 280) || x > 1000) continue;
      s.speck(x, y, [0.34, 0.38, 0.46], 0.35 + 0.5 * Math.max(0, wave(3 + (i % 5), i * 2.3)));
    }
    // 굴에서 새어 나오는 찬 바람에 실린 먼지
    for (let i = 0; i < 9; i++) {
      const v = (t / 10 + s.hash(i + 60)) % 1;
      s.speck(430 - 150 * v, 420 + 60 * s.hash(i + 70) + 40 * v, [0.12, 0.15, 0.17], Math.sin(v * Math.PI), 1 + (i % 2), 1);
    }
    // 바람에 날려 승강장을 지나는 낙엽
    for (let i = 0; i < 3; i++) {
      const v = (s.run(`leaf${i}`) / (11 + 3 * i) + s.hash(i + 5)) % 1;
      s.bug(6, 1320 - 1360 * v, [604, 676, 700][i] - 22 * Math.abs(Math.sin(v * 15 + i)), -5 * Math.sin(v * 9 + i * 2), 0.4 + 0.08 * i, 0.4 + 0.6 * Math.abs(Math.cos(v * 21 + i)));
    }
    // 오른쪽 벽등을 맴도는 나방
    const o = (t / 10) * Math.PI * 4 + 0.7 * wave(1);
    s.bug(5, 1096 + 42 * Math.cos(o), 262 + 26 * Math.sin(o) + 4 * wave(7), -0.5 * Math.cos(o), 1, 0.35 + 0.65 * Math.abs(wave(37)));
    s.dust([[120, 210, 150, 220, [0.12, 0.09, 0.05]], [1030, 210, 140, 220, [0.12, 0.09, 0.05]], [560, 300, 170, 260, [0.1, 0.08, 0.04]]], 24);
    const red = k('lanternRed');
    return [
      [184, 262, 240, (1 - k('lampOut')) * (0.45 * wave(9) + 0.3 * wave(17, 1)), [0.12, 0.09, 0.04]],
      [1096, 258, 240, 0.4 * wave(8, 2) + 0.25 * wave(19), [0.12, 0.09, 0.04]],
      [162, 376, 130, red || 0.5 * wave(7) + 0.3 * wave(13, 3), red ? [0.22, -0.1, -0.08] : [0.04, 0.12, 0.06]],
      [640, 290, 220, 0.3 * wave(5) + 0.2 * wave(11), [0.08, 0.06, 0.02]],
    ];
  },
};
