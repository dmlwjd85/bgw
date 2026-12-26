import art from './circus.art.js';

/** 놀이공원 다섯째 장소 · 서커스 천막. 좌표는 원화 1280×720 기준. 항목 설명은 dining.js와 같다. */
export const circus = {
  id: 'circus',
  art,
  name: '서커스 천막',
  go: '서커스 천막으로 가기',
  storm: false,
  diary: '모래 속에 묻혀 있던 공연 순서표',
  story: [
    '첫째 순서, 사자. 우리 문은 공연 내내 잠겨 있었다.',
    '둘째 순서, 마술사. 상자에 들어간 사람은 아직 나오지 않았다.',
    '셋째 순서, 그네. 손을 놓은 뒤로 아무도 떨어지는 것을 보지 못했다.',
    '관객이 한 명도 없는데 박수 소리가 멈추지 않는다.',
    '마지막 순서에는 이름이 비어 있다. 지금 이것을 읽는 사람의 차례다.',
  ],
  oddities: [
    { id: 'lanternSpider', level: 1, kind: '변화', name: '등 속의 거미', text: '노란 종이 등 안에 커다란 거미의 그림자가 비쳐요.', x: 250, y: 166, rx: 62, ry: 60, rest: true },
    { id: 'cannonBone', level: 1, kind: '변화', name: '대포 속의 해골', text: '빨간 대포 구멍에서 모자를 쓴 해골이 내다봐요.', x: 412, y: 366, rx: 48, ry: 50 },
    { id: 'cabinetMan', level: 1, kind: '변화', name: '얼굴 없는 마술사', text: '파란 마술 상자가 열리고 얼굴 없는 마술사가 서 있어요.', x: 128, y: 414, rx: 98, ry: 138 },
    { id: 'cabinetCut', level: 1, kind: '이치', name: '토막 난 상자', text: '파란 마술 상자가 세 토막으로 나뉘고 가운데가 밀려나요.', x: 116, y: 416, rx: 88, ry: 138 },
    { id: 'lionRoar', level: 1, kind: '변화', name: '깨어난 사자', text: '우리에서 자던 사자가 일어나 입을 벌리고 으르렁거려요.', x: 1048, y: 396, rx: 78, ry: 66 },
    { id: 'lionBone', level: 1, kind: '변화', name: '뼈만 남은 사자', text: '우리 속 사자가 갈기만 남고 해골로 변해요.', x: 1048, y: 412, rx: 80, ry: 48 },
    { id: 'lionGone', level: 1, kind: '변화', name: '빈 우리', text: '우리 속에서 자던 사자가 조금씩 사라져요.', x: 1048, y: 412, rx: 80, ry: 48 },
    { id: 'rabbitSit', level: 1, kind: '변화', name: '깨어난 토끼', text: '받침대에서 자던 토끼가 일어나 앉아 붉은 눈으로 우리를 봐요.', x: 642, y: 516, rx: 58, ry: 62 },
    { id: 'hoopTeeth', level: 1, kind: '변화', name: '이가 난 고리', text: '찢어진 종이 고리가 이가 가득한 커다란 입으로 변해요.', x: 800, y: 386, rx: 62, ry: 76 },
    { id: 'curtainFace', level: 1, kind: '변화', name: '장막 틈의 얼굴', text: '파란 장막이 벌어지고 커다란 인형 얼굴이 내다봐요.', x: 640, y: 384, rx: 76, ry: 84 },
    { id: 'trapezeBone', level: 1, kind: '변화', name: '거꾸로 매달린 해골', text: '빈 그네에 해골 곡예사가 거꾸로 매달려 있어요.', x: 640, y: 184, rx: 66, ry: 118, rest: true },
    { id: 'trapezeDoll', level: 1, kind: '변화', name: '그네 탄 인형', text: '빈 그네에 분홍 옷을 입은 인형이 앉아 있어요.', x: 640, y: 230, rx: 66, ry: 64, rest: true },
    { id: 'lanternSwing', level: 1, kind: '이치', name: '흔들리는 등', text: '바람도 없는데 노란 종이 등이 크게 흔들려요.', x: 250, y: 150, rx: 106, ry: 80 },
    { id: 'trapezeSwing', level: 1, kind: '이치', name: '혼자 흔들리는 그네', text: '아무도 타지 않은 그네가 크게 흔들려요.', x: 640, y: 190, rx: 106, ry: 92 },
    { id: 'curtainThin', level: 1, kind: '변화', name: '땅에서 솟은 두건', text: '파란 장막 앞 땅에서 얼굴 없는 두건이 조금씩 솟아올라요.', x: 639, y: 389, rx: 51, ry: 67 },
    { id: 'barSkull', level: 2, kind: '변화', name: '해골 역기', text: '역기의 까만 쇠공 두 개가 해골로 변해요.', x: 442, y: 570, rx: 90, ry: 50 },
    { id: 'barFloat', level: 2, kind: '이치', name: '떠오르는 역기', text: '무거운 역기가 혼자 공중으로 떠올라요.', x: 442, y: 540, rx: 92, ry: 74 },
    { id: 'megaTongue', level: 2, kind: '변화', name: '혀를 내민 확성기', text: '놋쇠 확성기에서 빨갛고 긴 혀가 나와요.', x: 518, y: 664, rx: 46, ry: 38 },
    { id: 'toad', level: 2, kind: '변화', name: '양동이의 두꺼비', text: '색종이가 든 양동이에 초록 두꺼비가 앉아 있어요.', x: 914, y: 530, rx: 44, ry: 38 },
    { id: 'accFace', level: 2, kind: '변화', name: '웃는 아코디언', text: '빨간 아코디언에 눈과 이를 드러낸 입이 생겨요.', x: 862, y: 648, rx: 56, ry: 48 },
    { id: 'accLegs', level: 2, kind: '변화', name: '다리 난 아코디언', text: '아코디언에 거미 다리가 돋아 몸을 일으켜요.', x: 844, y: 654, rx: 86, ry: 58 },
    { id: 'benchShades', level: 2, kind: '변화', name: '그림자 관객', text: '빈 관객석에 하얀 눈의 까만 그림자들이 앉아 있어요.', x: 488, y: 416, rx: 62, ry: 50 },
    { id: 'rabbitHorn', level: 2, kind: '변화', name: '뿔 난 토끼', text: '자는 토끼의 머리에 작은 사슴뿔이 돋아요.', x: 636, y: 530, rx: 66, ry: 46 },
    { id: 'rabbitGone', level: 2, kind: '변화', name: '빈 받침대', text: '받침대에서 자던 하얀 토끼가 조금씩 사라져요.', x: 638, y: 534, rx: 62, ry: 42 },
    { id: 'rabbitTurn', level: 2, kind: '이치', name: '떠오른 토끼', text: '자던 토끼가 잠든 채 떠올라 거꾸로 뒤집혀요.', x: 642, y: 436, rx: 56, ry: 128 },
    { id: 'hatEars', level: 2, kind: '변화', name: '모자 속의 토끼', text: '토끼가 있던 자리에 두 귀만 나온 마술 모자가 놓여 있어요.', x: 640, y: 520, rx: 50, ry: 54 },
    { id: 'skateBones', level: 2, kind: '변화', name: '신발 속의 뼈', text: '바퀴 달린 신발에 다리뼈 두 개가 서 있어요.', x: 296, y: 594, rx: 54, ry: 86 },
    { id: 'skateRoll', level: 2, kind: '이치', name: '혼자 가는 신발', text: '바퀴 달린 신발이 모래 위를 혼자 굴러가요.', x: 334, y: 642, rx: 90, ry: 50 },
    { id: 'cannonMouth', level: 2, kind: '변화', name: '입을 벌린 대포', text: '대포 구멍이 이와 혀가 있는 입으로 변해요.', x: 406, y: 372, rx: 46, ry: 46 },
    { id: 'stiltPants', level: 2, kind: '변화', name: '바지 입은 죽마', text: '기대 놓은 긴 나무다리가 줄무늬 바지를 입고 서 있어요.', x: 1208, y: 352, rx: 46, ry: 80 },
    { id: 'hoopForest', level: 2, kind: '이치', name: '고리 너머의 숲', text: '고리 안쪽으로 달이 뜬 푸른 숲이 보여요.', x: 802, y: 384, rx: 62, ry: 76 },
    { id: 'sandWave', level: 2, kind: '이치', name: '출렁이는 모래', text: '둥근 모래판이 바다처럼 출렁여요.', x: 644, y: 609, rx: 448, ry: 94 },
    { id: 'lionMan', level: 2, kind: '변화', name: '사람 얼굴 사자', text: '우리 속 사자가 노인의 얼굴로 우리를 봐요.', x: 1040, y: 408, rx: 76, ry: 50 },
    { id: 'lanternFace', level: 2, kind: '변화', name: '웃는 등', text: '노란 종이 등에 눈을 감고 웃는 달의 얼굴이 생겨요.', x: 250, y: 166, rx: 62, ry: 60, rest: true },
    { id: 'tentArm', level: 2, kind: '변화', name: '천막에서 내려오는 팔', text: '천막 꼭대기에서 하얀 장갑 낀 팔이 조금씩 내려와요.', x: 799, y: 116, rx: 36, ry: 110 },
    { id: 'tentSwell', level: 2, kind: '변화', name: '부푸는 천막', text: '그네 뒤의 빨간 천막이 밖에서 누가 미는 것처럼 부풀어요.', x: 640, y: 150, rx: 36, ry: 79 },
    { id: 'bottleGhost', level: 3, kind: '변화', name: '병 속의 유령', text: '초록 병 안에 작은 유령이 떠 있어요.', x: 1008, y: 640, rx: 36, ry: 44 },
    { id: 'bottleShip', level: 3, kind: '변화', name: '병 속의 배', text: '초록 병 안에 작은 돛단배가 들어 있어요.', x: 1006, y: 640, rx: 36, ry: 44 },
    { id: 'bottleFlip', level: 3, kind: '방향', name: '거꾸로 선 병', text: '모래에 꽂힌 초록 병이 어느새 거꾸로 서 있어요.', x: 1008, y: 636, rx: 36, ry: 46 },
    { id: 'cabinetEyes', level: 3, kind: '변화', name: '상자의 눈', text: '파란 마술 상자의 금빛 별이 모두 눈으로 변해요.', x: 112, y: 424, rx: 84, ry: 126 },
    { id: 'flagFish', level: 3, kind: '변화', name: '물고기 뼈 깃발', text: '줄에 매달린 세모 깃발이 모두 물고기 뼈로 변해요.', x: 794, y: 160, rx: 396, ry: 62 },
    { id: 'hoopMelt', level: 3, kind: '이치', name: '녹아내리는 고리', text: '종이를 붙인 쇠고리가 아래부터 녹아 흘러내려요.', x: 800, y: 418, rx: 52, ry: 99 },
    { id: 'poleGrip', level: 3, kind: '변화', name: '기둥을 쥔 털북숭이', text: '오른쪽 기둥 뒤에서 털북숭이 손가락이 하나씩 나와요.', x: 898, y: 230, rx: 36, ry: 38 },
    { id: 'accBreath', level: 3, kind: '이치', name: '숨 쉬는 아코디언', text: '아무도 켜지 않는 아코디언이 늘었다 줄었다 해요.', x: 852, y: 646, rx: 80, ry: 52 },
    { id: 'megaFlip', level: 3, kind: '방향', name: '돌아선 확성기', text: '오른쪽을 보던 확성기가 어느새 왼쪽을 봐요.', x: 484, y: 648, rx: 60, ry: 46 },
    { id: 'megaSmoke', level: 3, kind: '변화', name: '연기 손', text: '확성기에서 나온 까만 연기가 손 모양이 돼요.', x: 528, y: 616, rx: 42, ry: 54 },
    { id: 'wormBucket', level: 3, kind: '변화', name: '꿈틀대는 양동이', text: '양동이의 색종이가 모두 지렁이로 변해요.', x: 914, y: 556, rx: 50, ry: 44 },
    { id: 'sandHands', level: 3, kind: '변화', name: '모래에서 나온 두 손', text: '모래판 앞쪽에서 잿빛 두 손이 천천히 솟아올라요.', x: 620, y: 664, rx: 36, ry: 38 },
    { id: 'veilLady', level: 3, kind: '변화', name: '베일 쓴 관객', text: '빈 관객석에 까만 베일을 쓴 여인이 혼자 앉아 있어요.', x: 490, y: 432, rx: 48, ry: 72 },
    { id: 'podiumFace', level: 3, kind: '변화', name: '웃는 받침대', text: '토끼가 자는 받침대의 무늬가 웃는 얼굴로 변해요.', x: 642, y: 606, rx: 56, ry: 38 },
  ],
  loops: [
    { clip: 'waltz', pan: 0, volume: 0.1 },
    { clip: 'wind', pan: 0, volume: 0.14 },
  ],
  cues: [
    { clip: 'creak', pan: 0, volume: 0.34, only: 'trapezeSwing', at: [1.25, 3.75, 6.25, 8.75] },
    { clip: 'creak', pan: -0.6, volume: 0.3, only: 'lanternSwing', at: [1, 3.4, 5.9, 8.4] },
    { clip: 'creak', pan: -0.7, volume: 0.34, only: 'cabinetMan', at: [1.6, 6.4] },
    { clip: 'creak', pan: 0.3, volume: 0.22, only: 'accBreath', at: [0.8, 4.1, 7.5] },
  ],
  /** 한 장면을 그린다. 돌려주는 것은 일렁이는 불빛들 [x, y, 반지름, 세기, 빛깔] */
  flow(s) {
    const { t, k, wave } = s;
    // 종이 등과 빈 그네. 평소에는 아주 조금, 이상해지면 크게 흔들린다. 모습이 바뀔 때는 먼저 멈춘다
    const glow = 0.18 * s.calm('lanternSpider', 'lanternFace') + 0.82 * k('lanternSwing'),
      lamp = glow * wave(4, 0.6);
    if (glow) s.put('swing', 6 + 6 * lamp);
    const bar = 0.2 * s.calm('trapezeBone', 'trapezeDoll', 'tentSwell') + 0.8 * k('trapezeSwing');
    if (bar) s.put('trapeze', 6 + 6 * bar * wave(4));
    if (!['rabbitSit', 'rabbitHorn', 'rabbitGone', 'rabbitTurn', 'hatEars'].some(k)) {
      const breath = wave(4);
      if (Math.abs(breath) > 0.4) s.put('breath', breath > 0 ? 1 : 0);
    }
    if (!['lionRoar', 'lionBone', 'lionGone', 'lionMan'].some(k)) {
      const snore = wave(2, 1);
      if (Math.abs(snore) > 0.35) s.put('snore', snore > 0 ? 1 : 0);
    }
    if (k('accBreath')) s.put('squeeze', 4 + 4 * k('accBreath') * wave(3));
    s.odds();
    // 종이 등을 맴도는 나방
    for (let i = 0; i < 2; i++) {
      const o = (t / 10) * Math.PI * (4 + 2 * i) * (i ? -1 : 1) + 0.7 * wave(1 + i, i * 2);
      s.bug(5, 250 + 40 * lamp + (78 + 16 * i) * Math.cos(o), 172 + (34 + 8 * i) * Math.sin(o) + 4 * wave(7 + i), -0.5 * Math.cos(o), 1 - 0.2 * i, 0.35 + 0.65 * Math.abs(wave(37 - 4 * i)));
    }
    // 모래판을 가로지르는 낙엽
    for (let i = 0; i < 2; i++) {
      const v = (s.run(`leaf${i}`) / (12 + 4 * i) + s.hash(i + 5)) % 1;
      s.bug(6, 1310 - 1350 * v, [588, 694][i] - 22 * Math.abs(Math.sin(v * 15 + i)), -5 * Math.sin(v * 9 + i * 2), 0.42 + 0.08 * i, 0.4 + 0.6 * Math.abs(Math.cos(v * 21 + i)));
    }
    // 줄에 매달린 작은 전구
    [[78, 122], [166, 119], [442, 87], [494, 77], [550, 49]].forEach(([x, y], i) => s.speck(x - 2, y - 2, [0.3, 0.22, 0.09], 0.35 + 0.65 * Math.max(0, wave(5 + i, i * 2.1)), 4, 5));
    // 천막 틈으로 든 빛 속의 먼지
    s.dust([[140, 200, 260, 240, [0.12, 0.09, 0.04]], [540, 300, 220, 220, [0.1, 0.09, 0.06]], [860, 260, 280, 260, [0.1, 0.09, 0.06]]], 40);
    return [
      [250 + 46 * lamp, 165, 330, 0.4 * wave(7) + 0.25 * wave(17, 1), [0.12, 0.085, 0.035]],
      [640, 540, 420, 0.3 * wave(3) + 0.15 * wave(8, 1), [0.05, 0.04, 0.02]],
    ];
  },
};
