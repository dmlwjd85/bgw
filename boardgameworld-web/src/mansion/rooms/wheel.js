import art from './wheel.art.js';

/** 맨 위부터 시계 방향으로 매달린 칸의 빛깔(빨강 0, 크림 1, 초록 2, 하늘 3, 노랑 4, 파랑 5) */
const CABS = [0, 1, 2, 3, 4, 2, 0, 5, 1, 0, 4, 5];

/** 놀이공원 여섯째 장소 · 바닷가 관람차. 좌표는 원화 1280×720 기준. 항목 설명은 dining.js와 같다. */
export const wheel = {
  id: 'wheel',
  art,
  name: '관람차',
  go: '바닷가 관람차로 가기',
  storm: false,
  diary: '난간에 묶여 있던 뱃사람의 편지',
  story: [
    '관람차는 전기를 끊은 날부터 멈춰 있다. 그런데 칸의 차례가 매일 다르다.',
    '맨 아래 칸은 늘 젖어 있다. 바다에 한 번 다녀온 것처럼.',
    '잠수복을 세워 두었을 뿐이다. 안에는 아무도 없다. 없어야 한다.',
    '등대는 오래전에 문을 닫았다. 저 불빛은 배를 부르는 것이 아니다.',
    '칸은 열둘, 내린 사람은 열하나. 마지막 손님은 아직 위에 있다.',
  ],
  oddities: [
    { id: 'diverSkull', level: 1, kind: '변화', name: '잠수복의 해골', text: '잠수복 헬멧의 둥근 창에 해골이 비쳐요.', x: 258, y: 360, rx: 44, ry: 44 },
    { id: 'diverWave', level: 1, kind: '변화', name: '손 흔드는 잠수복', text: '가만히 서 있던 잠수복이 한 손을 들어 흔들어요.', x: 288, y: 414, rx: 56, ry: 100 },
    { id: 'diverGone', level: 1, kind: '변화', name: '사라진 잠수복', text: '왼쪽에 서 있던 잠수복이 조금씩 사라져요.', x: 254, y: 464, rx: 70, ry: 144 },
    { id: 'mermaidTeeth', level: 1, kind: '변화', name: '이가 난 인어', text: '인어 조각이 까만 눈으로 우리를 보며 뾰족한 이를 드러내요.', x: 1016, y: 354, rx: 44, ry: 44 },
    { id: 'gullWake', level: 1, kind: '변화', name: '깨어난 갈매기', text: '말뚝에서 자던 갈매기가 일어나 부리를 벌리고 우리를 봐요.', x: 140, y: 580, rx: 72, ry: 64 },
    { id: 'cabinShade', level: 1, kind: '변화', name: '칸 속의 그림자', text: '관람차 맨 왼쪽 빨간 칸에 하얀 눈의 그림자가 타고 있어요.', x: 438, y: 272, rx: 48, ry: 50 },
    { id: 'seaArm', level: 1, kind: '변화', name: '바다의 다리', text: '관람차 오른쪽 바다에서 커다란 초록 다리가 솟아올라요.', x: 916, y: 384, rx: 52, ry: 88 },
    { id: 'seaSnake', level: 1, kind: '변화', name: '바다의 용', text: '난간 너머 바다에서 긴 목의 괴물이 고개를 들어요.', x: 334, y: 338, rx: 62, ry: 56 },
    { id: 'chairBone', level: 1, kind: '변화', name: '누워 있는 해골', text: '줄무늬 의자에 색안경을 쓴 해골이 누워 있어요.', x: 474, y: 542, rx: 86, ry: 92 },
    { id: 'ghostShip', level: 1, kind: '변화', name: '유령선', text: '먼바다의 작은 돛단배가 초록 불을 켠 유령선으로 바뀌어요.', x: 1118, y: 326, rx: 72, ry: 58 },
    { id: 'trikeChild', level: 1, kind: '변화', name: '자전거 탄 아이', text: '빨간 세발자전거에 몸이 비치는 아이가 타고 있어요.', x: 612, y: 568, rx: 72, ry: 116 },
    { id: 'rainMan', level: 1, kind: '변화', name: '노란 비옷 손님', text: '관람차 맨 아래 칸에 노란 비옷을 입은 사람이 앉아 있어요.', x: 640, y: 482, rx: 48, ry: 48 },
    { id: 'wheelTurn', level: 1, kind: '이치', name: '혼자 도는 관람차', text: '멈춰 있던 관람차가 삐걱거리며 혼자 돌아요.', x: 640, y: 274, rx: 244, ry: 250 },
    { id: 'cabinSwing', level: 1, kind: '이치', name: '흔들리는 칸', text: '관람차 오른쪽 위 크림색 칸 혼자 크게 흔들려요.', x: 742, y: 98, rx: 62, ry: 54 },
    { id: 'seaRed', level: 1, kind: '변화', name: '붉은 바다', text: '검푸른 바다가 조금씩 붉게 물들어요.', x: 640, y: 440, rx: 640, ry: 96 },
    { id: 'gullGone', level: 2, kind: '변화', name: '빈 말뚝', text: '말뚝에서 자던 갈매기가 조금씩 사라져요.', x: 134, y: 604, rx: 66, ry: 42 },
    { id: 'gullTwo', level: 2, kind: '변화', name: '머리가 둘인 갈매기', text: '자는 갈매기의 머리가 두 개로 늘어나요.', x: 140, y: 590, rx: 70, ry: 54 },
    { id: 'bucketHand', level: 2, kind: '변화', name: '양동이의 손', text: '물고기 꼬리가 있던 양동이에서 잿빛 손이 올라와요.', x: 976, y: 596, rx: 50, ry: 48 },
    { id: 'candyTeeth', level: 2, kind: '변화', name: '화난 솜사탕', text: '분홍 솜사탕에 까만 눈과 뾰족한 이가 생겨요.', x: 804, y: 646, rx: 50, ry: 40 },
    { id: 'hubSkull', level: 2, kind: '변화', name: '관람차의 해골', text: '관람차 한가운데 금빛 별이 해골로 변해요.', x: 640, y: 238, rx: 44, ry: 44 },
    { id: 'diverOctopus', level: 2, kind: '변화', name: '헬멧 속의 문어', text: '잠수복 헬멧에 물이 차고 작은 문어가 들어 있어요.', x: 258, y: 360, rx: 44, ry: 44 },
    { id: 'mermaidBone', level: 2, kind: '변화', name: '뼈만 남은 인어', text: '인어 조각이 머리카락만 남고 뼈로 변해요.', x: 1020, y: 440, rx: 72, ry: 122 },
    { id: 'mermaidBack', level: 2, kind: '방향', name: '돌아선 인어', text: '인어 조각이 어느새 바다 쪽으로 돌아서 있어요.', x: 1022, y: 440, rx: 72, ry: 122 },
    { id: 'mermaidGone', level: 2, kind: '변화', name: '사라진 인어', text: '오른쪽 인어 조각이 받침까지 조금씩 사라져요.', x: 1026, y: 452, rx: 70, ry: 132 },
    { id: 'anchorSnake', level: 2, kind: '변화', name: '뱀이 된 밧줄', text: '닻 옆의 밧줄이 또아리를 튼 뱀으로 변해요.', x: 896, y: 560, rx: 70, ry: 54 },
    { id: 'railHands', level: 2, kind: '변화', name: '난간을 잡은 손', text: '바다 쪽에서 젖은 손 두 개가 난간을 붙잡아요.', x: 902, y: 452, rx: 48, ry: 46 },
    { id: 'chairCrab', level: 2, kind: '변화', name: '의자의 게', text: '줄무늬 의자에 커다란 빨간 게가 앉아 있어요.', x: 490, y: 532, rx: 58, ry: 50 },
    { id: 'chairFlip', level: 2, kind: '방향', name: '돌아선 의자', text: '줄무늬 의자가 어느새 반대쪽을 보고 놓여 있어요.', x: 471, y: 544, rx: 82, ry: 90 },
    { id: 'trikeWeed', level: 2, kind: '변화', name: '바다에서 온 자전거', text: '빨간 세발자전거가 해초와 따개비로 뒤덮여요.', x: 600, y: 614, rx: 88, ry: 80 },
    { id: 'trikeRoll', level: 2, kind: '이치', name: '혼자 가는 자전거', text: '아무도 타지 않은 세발자전거가 혼자 굴러가요.', x: 548, y: 616, rx: 144, ry: 82 },
    { id: 'scopeStare', level: 2, kind: '방향', name: '우리를 보는 망원경', text: '바다를 보던 망원경이 어느새 우리를 향해 있어요.', x: 360, y: 400, rx: 48, ry: 42 },
    { id: 'lampOut', level: 2, kind: '변화', name: '꺼진 가로등', text: '왼쪽 가로등이 조금씩 꺼져 그 둘레가 어두워져요.', x: 153, y: 238, rx: 64, ry: 78 },
    { id: 'houseRed', level: 2, kind: '변화', name: '붉은 등대', text: '먼 등대의 노란 불빛이 붉게 변해요.', x: 116, y: 316, rx: 76, ry: 44 },
    { id: 'boatFloat', level: 2, kind: '이치', name: '떠오르는 종이배', text: '바닥에 놓인 종이배가 혼자 공중으로 떠올라요.', x: 730, y: 552, rx: 52, ry: 76 },
    { id: 'cabinRed', level: 2, kind: '변화', name: '붉은 관람차', text: '빛깔이 저마다 다르던 칸이 모두 붉게 변해요.', x: 640, y: 274, rx: 244, ry: 250 },
    { id: 'gateMan', level: 2, kind: '변화', name: '얼굴 없는 검표원', text: '오른쪽 표 받는 곳에 얼굴 없는 검표원이 서 있어요.', x: 1204, y: 488, rx: 66, ry: 148 },
    { id: 'scopeEye', level: 3, kind: '변화', name: '망원경의 눈', text: '망원경의 유리가 사람 눈으로 변해요.', x: 328, y: 412, rx: 36, ry: 38 },
    { id: 'ringTeeth', level: 3, kind: '변화', name: '이가 난 튜브', text: '난간에 걸린 튜브 안쪽에 뾰족한 이가 돋아요.', x: 76, y: 496, rx: 46, ry: 60 },
    { id: 'ringSnake', level: 3, kind: '변화', name: '뱀이 된 튜브', text: '난간에 걸린 튜브가 제 꼬리를 문 뱀으로 변해요.', x: 76, y: 496, rx: 46, ry: 60 },
    { id: 'ringGone', level: 3, kind: '변화', name: '사라진 튜브', text: '난간에 걸린 빨간 튜브가 조금씩 사라져요.', x: 74, y: 496, rx: 46, ry: 60 },
    { id: 'boatMouse', level: 3, kind: '변화', name: '종이배의 생쥐', text: '하얀 종이배에 작은 생쥐가 타고 있어요.', x: 730, y: 590, rx: 46, ry: 40 },
    { id: 'postFace', level: 3, kind: '변화', name: '말뚝의 얼굴', text: '갈매기가 앉은 말뚝에 늙은 얼굴이 새겨져요.', x: 154, y: 662, rx: 46, ry: 44 },
    { id: 'bucketOctopus', level: 3, kind: '변화', name: '양동이의 문어', text: '양동이 가장자리로 문어 다리가 넘어와요.', x: 970, y: 634, rx: 54, ry: 64 },
    { id: 'candyJelly', level: 3, kind: '변화', name: '해파리 솜사탕', text: '분홍 솜사탕이 말랑한 해파리로 변해요.', x: 818, y: 656, rx: 64, ry: 44 },
    { id: 'cloudSkull', level: 3, kind: '변화', name: '해골 구름', text: '오른쪽 하늘의 구름이 해골 모양이 돼요.', x: 1090, y: 140, rx: 110, ry: 58 },
    { id: 'sharkFin', level: 3, kind: '변화', name: '바다의 지느러미', text: '난간 너머 물결 사이로 커다란 지느러미가 솟아요.', x: 910, y: 392, rx: 54, ry: 40 },
    { id: 'cabinGhosts', level: 3, kind: '변화', name: '칸 속의 유령', text: '관람차 왼쪽 아래 크림색 칸에 작은 유령 셋이 타고 있어요.', x: 464, y: 376, rx: 46, ry: 48 },
    { id: 'cabinGone', level: 3, kind: '변화', name: '빠진 칸', text: '관람차 왼쪽 위 파란 칸 하나가 사라져요.', x: 540, y: 98, rx: 48, ry: 50 },
    { id: 'shipGone', level: 3, kind: '변화', name: '사라진 배', text: '먼바다에 떠 있던 돛단배가 조금씩 사라져요.', x: 1155, y: 344, rx: 48, ry: 42 },
    { id: 'shipBack', level: 3, kind: '방향', name: '돌아선 배', text: '먼바다의 돛단배가 어느새 뱃머리를 반대로 돌렸어요.', x: 1155, y: 344, rx: 48, ry: 42 },
  ],
  loops: [
    { clip: 'wind', pan: 0, volume: 0.24 },
    { clip: 'waltz', pan: 0, volume: 0.03 },
  ],
  cues: [
    { clip: 'creak', pan: 0, volume: 0.42, only: 'wheelTurn', at: [0.8, 3.2, 5.6, 8] },
    { clip: 'creak', pan: 0.2, volume: 0.32, only: 'cabinSwing', at: [1.25, 3.75, 6.25, 8.75] },
    { clip: 'creak', pan: -0.1, volume: 0.2, only: 'trikeRoll', at: [1.2, 4.2, 7.4] },
    { clip: 'drip', pan: 0.5, volume: 0.32, only: 'railHands', at: [1.2, 3.6, 6.2, 8.8] },
    { clip: 'creak', pan: 0, volume: 0.1, not: 'wheelTurn', at: [2.6, 7.7] },
  ],
  /** 한 장면을 그린다. 돌려주는 것은 일렁이는 불빛들 [x, y, 반지름, 세기, 빛깔] */
  flow(s) {
    const { t, k, wave } = s;
    const turn = k('wheelTurn');
    // 바다에 비친 달빛과 물결. 물건보다 먼저 그려서 앞의 것을 가리지 않게 자리를 고른다
    const red = k('seaRed');
    const glint = (x, y, power, w) => s.speck(x, y, red ? [0.2 + 0.1 * red, 0.24 * (1 - red), 0.3 * (1 - red)] : [0.2, 0.24, 0.3], power, w, 1);
    // 멀리 떠 있는 배
    if (!['ghostShip', 'shipGone', 'shipBack'].some(k)) {
      const bob = wave(3, 1);
      if (Math.abs(bob) > 0.4) s.put('bob', bob > 0 ? 1 : 0);
    }
    if (turn) {
      // 바퀴를 떼어 내고 진짜로 돌린다. 한 칸만큼 천천히, 녹슨 쇠가 걸렸다 풀리듯 돈다
      // 처음에는 제자리에서 새 칸으로 한 점씩 넘어가고, 다 넘어간 다음에야 밑그림을 치운다
      const ready = Math.min(1, turn * 25),
        go = Math.max(0, (turn - 0.04) / 0.96),
        step = 5 * go,
        slip = (Math.floor(step) + Math.min(1, (step % 1) * 1.6) ** 2) / 5,
        way = (Math.min(1, 0.25 * go + 0.75 * slip) * Math.PI) / 6;
      if (ready === 1) s.part('sky');
      CABS.forEach((n, i) => {
        const a = (i * Math.PI) / 6 + way;
        s.reveal('cab', ready, { n, dx: 153 * Math.sin(a), dy: 0.75 * (244.8 - 204 * Math.cos(a) - 448.8) });
      });
      s.turn('rim', way, 640, 238.4);
      s.part('legs');
    } else if (!k('cabinRed')) {
      // 바람에 조금씩 흔들리는 칸
      for (const i of [0, 1, 2, 3, 4, 8, 9, 10, 11]) {
        if ((i === 1 && k('cabinSwing')) || (i === 9 && k('cabinShade')) || (i === 8 && k('cabinGhosts')) || (i === 11 && k('cabinGone'))) continue;
        const v = wave(3 + (i % 3), i * 1.7);
        if (Math.abs(v) > 0.45) s.put(`sway${i}`, v > 0 ? 1 : 0);
      }
      if (k('cabinSwing')) s.put('wild', 6 + 6 * k('cabinSwing') * wave(5));
    }
    if (!['gullWake', 'gullGone', 'gullTwo'].some(k)) {
      const breath = wave(3);
      if (Math.abs(breath) > 0.4) s.put('breath', breath > 0 ? 1 : 0);
    }
    s.odds();
    // 물결에 부서지는 달빛
    for (let i = 0; i < 46; i++) {
      const near = s.hash(i + 11),
        y = 364 + 58 * near,
        x = 640 + (s.hash(i + 3) - 0.5) * (120 + 150 * near);
      if (Math.abs(Math.abs(x - 640) - (y - 270) * 0.51) < 22) continue;
      const on = Math.max(0, wave(4 + (i % 5), i * 2.4));
      if (on > 0.3) glint(x, y, on, 3 + Math.round(4 * near));
    }
    for (let i = 0; i < 40; i++) {
      const x = [[340, 390], [860, 950], [1090, 1270], [206, 214], [0, 60]][i % 5];
      const y = 374 + 44 * s.hash(i + 71),
        on = Math.max(0, wave(3 + (i % 4), i * 1.9));
      if (on > 0.5) glint(x[0] + (x[1] - x[0]) * s.hash(i + 41), y, 0.6 * on, 4);
    }
    // 밤하늘의 별
    for (let i = 0; i < 40; i++) {
      const x = 1280 * s.hash(i + 3),
        y = 10 + 200 * s.hash(i + 31);
      if (Math.hypot(x - 640, y - 238) < 236 || (x < 400 && y > 66 && y < 176) || (x > 890 && y > 80 && y < 196) || Math.hypot(x - 153, y - 236) < 80) continue;
      s.speck(x, y, [0.34, 0.38, 0.46], 0.35 + 0.5 * Math.max(0, wave(3 + (i % 5), i * 2.3)));
    }
    // 천천히 깜박이는 등대
    const flash = Math.max(0, wave(2, 0.4)) ** 3;
    s.speck(81, 303, k('houseRed') ? [0.5, 0.1, 0.06] : [0.5, 0.42, 0.2], 0.3 + 0.7 * flash, 3, 4);
    // 부두를 지나는 낙엽
    for (let i = 0; i < 2; i++) {
      const v = (s.run(`leaf${i}`) / (10 + 4 * i) + s.hash(i + 5)) % 1;
      s.bug(6, -40 + 1360 * v, [600, 700][i] - 24 * Math.abs(Math.sin(v * 15 + i)), 5 * Math.sin(v * 9 + i * 2), 0.42 + 0.08 * i, 0.4 + 0.6 * Math.abs(Math.cos(v * 21 + i)));
    }
    // 가로등을 맴도는 나방
    const o = (t / 10) * Math.PI * 4 + 0.7 * wave(1);
    s.bug(5, 153 + 44 * Math.cos(o), 238 + 28 * Math.sin(o) + 4 * wave(7), -0.5 * Math.cos(o), 1, 0.35 + 0.65 * Math.abs(wave(37)));
    return [
      [153, 236, 260, (1 - k('lampOut')) * (0.45 * wave(8) + 0.25 * wave(17, 1)), [0.12, 0.09, 0.04]],
      [84, 306, 150, 0.9 * flash, k('houseRed') ? [0.2, 0.02, 0] : [0.16, 0.13, 0.06]],
      [640, 420, 300, 0.3 * wave(3) + 0.15 * wave(7, 1), [0.03, 0.04, 0.06]],
    ];
  },
};
