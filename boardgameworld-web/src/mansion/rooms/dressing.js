import art from './dressing.art.js';

/** 놀이공원 넷째 장소 · 광대 분장실. 좌표는 원화 1280×720 기준. 항목 설명은 dining.js와 같다. */
export const dressing = {
  id: 'dressing',
  art,
  name: '분장실',
  go: '광대 분장실로 가기',
  storm: false,
  diary: '화장대 서랍에서 나온 수첩',
  story: [
    '분장을 지웠는데 거울 속 얼굴은 아직 웃고 있다.',
    '옷걸이에 옷은 세 벌, 광대는 두 명. 한 벌은 누구의 것일까.',
    '노란 옷은 밤마다 조금씩 살이 찐다.',
    '문을 두드려도 대답하지 말 것. 우리는 문을 두드리지 않는다.',
    '빈 의자를 치우지 마라. 그가 앉아 있다.',
  ],
  oddities: [
    { id: 'wigFace', level: 1, kind: '변화', name: '가발 밑의 얼굴', text: '밋밋하던 나무 머리에 눈을 크게 뜬 얼굴이 생겨요.', x: 518, y: 374, rx: 42, ry: 50 },
    { id: 'mirrorClown', level: 1, kind: '변화', name: '거울 속의 광대', text: '아무도 없는데 가운데 거울에 슬픈 광대가 비쳐요.', x: 640, y: 332, rx: 62, ry: 66 },
    { id: 'mirrorEye', level: 1, kind: '변화', name: '거울의 눈', text: '가운데 거울이 커다란 초록 눈으로 변해요.', x: 640, y: 306, rx: 70, ry: 92 },
    { id: 'yellowHead', level: 1, kind: '변화', name: '옷 위의 얼굴', text: '걸려 있던 노란 광대 옷 위로 웃는 얼굴이 솟아요.', x: 280, y: 294, rx: 48, ry: 48, rest: true },
    { id: 'dogSit', level: 1, kind: '변화', name: '깨어난 강아지', text: '바구니에서 자던 강아지가 고개를 들고 우리를 봐요.', x: 266, y: 608, rx: 84, ry: 66 },
    { id: 'dogGone', level: 1, kind: '변화', name: '빈 바구니', text: '바구니에서 자던 하얀 강아지가 조금씩 사라져요.', x: 272, y: 616, rx: 82, ry: 44 },
    { id: 'jackBone', level: 1, kind: '변화', name: '튀어나온 해골', text: '상자 뚜껑이 열리고 광대 모자를 쓴 해골이 튀어나와요.', x: 524, y: 572, rx: 60, ry: 82 },
    { id: 'tigerOut', level: 1, kind: '변화', name: '뛰쳐나온 호랑이', text: '오른쪽 그림의 호랑이가 종이를 찢고 나와 으르렁거려요.', x: 866, y: 270, rx: 58, ry: 72 },
    { id: 'tigerGone', level: 1, kind: '변화', name: '사라진 호랑이', text: '오른쪽 그림에서 호랑이만 조금씩 사라져요.', x: 868, y: 270, rx: 56, ry: 72 },
    { id: 'shoeLegs', level: 1, kind: '변화', name: '신발 속의 다리', text: '커다란 광대 신발에 줄무늬 양말을 신은 두 다리가 서 있어요.', x: 388, y: 532, rx: 58, ry: 58 },
    { id: 'ballMouth', level: 1, kind: '변화', name: '입이 생긴 공', text: '줄무늬 공이 이를 드러내고 웃어요.', x: 971, y: 636, rx: 60, ry: 58 },
    { id: 'lampSwing', level: 1, kind: '이치', name: '흔들리는 등', text: '바람도 없는데 천장의 초록 등이 크게 흔들려요.', x: 640, y: 116, rx: 106, ry: 70 },
    { id: 'wigFloat', level: 1, kind: '이치', name: '떠오르는 가발', text: '주황색 가발이 나무 머리에서 혼자 떠올라요.', x: 512, y: 312, rx: 52, ry: 74 },
    { id: 'balloonRise', level: 1, kind: '이치', name: '떠오르는 풍선 강아지', text: '바닥에 있던 분홍 풍선 강아지가 둥실 떠올라요.', x: 422, y: 566, rx: 66, ry: 134 },
    { id: 'doorClown', level: 1, kind: '변화', name: '문틈의 광대', text: '왼쪽 문이 살짝 열리고 광대가 틈으로 들여다봐요.', x: 124, y: 360, rx: 72, ry: 230 },
    { id: 'elephantBone', level: 2, kind: '변화', name: '뼈만 남은 코끼리', text: '왼쪽 그림의 코끼리가 조금씩 해골로 변해요.', x: 424, y: 244, rx: 58, ry: 62 },
    { id: 'elephantGone', level: 2, kind: '변화', name: '사라진 코끼리', text: '왼쪽 그림에서 코끼리와 공이 조금씩 사라져요.', x: 424, y: 248, rx: 58, ry: 68 },
    { id: 'drumPush', level: 2, kind: '변화', name: '밀려 나온 북', text: '큰북의 별이 사라지고 누가 안에서 가죽을 밀어내요.', x: 1146, y: 560, rx: 48, ry: 84 },
    { id: 'drumHand', level: 2, kind: '변화', name: '북에서 나온 손', text: '큰북의 가죽이 찢어지고 하얀 손이 뻗어 나와요.', x: 1124, y: 562, rx: 66, ry: 84 },
    { id: 'duckTeeth', level: 2, kind: '변화', name: '화난 오리', text: '노란 고무 오리의 눈이 붉어지고 부리에 이가 나요.', x: 696, y: 636, rx: 38, ry: 38 },
    { id: 'wigSnake', level: 2, kind: '변화', name: '뱀이 된 가발', text: '주황색 곱슬머리가 모두 꿈틀거리는 뱀으로 변해요.', x: 512, y: 356, rx: 58, ry: 54 },
    { id: 'wigGreen', level: 2, kind: '변화', name: '초록 가발', text: '주황색 가발이 조금씩 초록색으로 물들어요.', x: 512, y: 350, rx: 50, ry: 48 },
    { id: 'stripeHands', level: 2, kind: '변화', name: '소매 속의 손', text: '파란 줄무늬 옷의 소매에서 털북숭이 손이 나와요.', x: 348, y: 440, rx: 46, ry: 40 },
    { id: 'dogThree', level: 2, kind: '변화', name: '셋이 된 강아지', text: '바구니에 자던 강아지가 어느새 세 마리예요.', x: 266, y: 622, rx: 84, ry: 54 },
    { id: 'balloonTeeth', level: 2, kind: '변화', name: '화난 풍선 강아지', text: '분홍 풍선 강아지에 까만 눈과 뾰족한 이가 생겨요.', x: 448, y: 622, rx: 42, ry: 42 },
    { id: 'lampHand', level: 2, kind: '변화', name: '등을 쥔 손', text: '빨간 등의 놋쇠 받침이 뼈만 남은 손으로 변해요.', x: 768, y: 388, rx: 40, ry: 44 },
    { id: 'shadeBlue', level: 2, kind: '변화', name: '파란 등갓', text: '탁자 위 빨간 등갓이 조금씩 파란색으로 변해요.', x: 767, y: 336, rx: 48, ry: 42 },
    { id: 'wardrobeEyes', level: 2, kind: '변화', name: '옷장 속의 눈', text: '옷장 문이 열리고 하얀 손과 두 눈이 나타나요.', x: 992, y: 404, rx: 56, ry: 156 },
    { id: 'lampBats', level: 2, kind: '변화', name: '등에 매달린 박쥐', text: '천장 등 둘레에 작은 박쥐 세 마리가 매달려요.', x: 640, y: 170, rx: 62, ry: 42, rest: true },
    { id: 'costumeDance', level: 2, kind: '이치', name: '춤추는 옷', text: '아무도 입지 않은 노란 옷이 혼자 흔들려요.', x: 280, y: 410, rx: 78, ry: 128 },
    { id: 'stoolGone', level: 2, kind: '변화', name: '사라진 의자', text: '화장대 앞의 둥근 나무 의자가 조금씩 사라져요.', x: 640, y: 550, rx: 62, ry: 70 },
    { id: 'stoolLegs', level: 2, kind: '변화', name: '닭다리 의자', text: '둥근 의자의 다리가 발톱 달린 닭다리로 변해요.', x: 640, y: 556, rx: 72, ry: 66 },
    { id: 'cycleRoll', level: 2, kind: '이치', name: '혼자 가는 외발자전거', text: '벽에 기대 있던 외발자전거가 북 뒤로 혼자 굴러가요.', x: 1096, y: 504, rx: 92, ry: 104 },
    { id: 'mirrorWord', level: 2, kind: '변화', name: '거울의 붉은 글씨', text: '가운데 거울에 ‘웃어’라는 붉은 글씨가 나타나요.', x: 640, y: 318, rx: 66, ry: 48 },
    { id: 'tableCrawler', level: 2, kind: '변화', name: '탁자 밑의 짐승', text: '화장대 밑 어둠 속에 노란 눈의 까만 짐승이 웅크려요.', x: 520, y: 512, rx: 70, ry: 48 },
    { id: 'hornSnake', level: 2, kind: '변화', name: '나팔 속의 뱀', text: '바닥에 놓인 나팔에서 초록 뱀이 기어 나와요.', x: 792, y: 668, rx: 54, ry: 38 },
    { id: 'parrotBone', level: 3, kind: '변화', name: '뼈만 남은 앵무새', text: '새장 속 초록 앵무새가 조금씩 해골로 변해요.', x: 1030, y: 198, rx: 40, ry: 42, rest: true },
    { id: 'parrotGone', level: 3, kind: '변화', name: '빈 새장', text: '새장 속 앵무새가 조금씩 사라져요.', x: 1030, y: 198, rx: 40, ry: 42, rest: true },
    { id: 'parrotFlip', level: 3, kind: '방향', name: '돌아선 앵무새', text: '왼쪽을 보던 앵무새가 어느새 오른쪽을 봐요.', x: 1030, y: 198, rx: 40, ry: 42, rest: true },
    { id: 'crow', level: 3, kind: '변화', name: '새장 속의 까마귀', text: '초록 앵무새가 붉은 눈의 까마귀로 바뀌어요.', x: 1030, y: 200, rx: 40, ry: 42, rest: true },
    { id: 'puffEyes', level: 3, kind: '변화', name: '눈뜬 분첩', text: '탁자 위의 분첩에 눈과 작은 발이 생겨요.', x: 694, y: 404, rx: 40, ry: 36 },
    { id: 'jarEyes', level: 3, kind: '변화', name: '물감 병의 눈', text: '작은 물감 병마다 눈알이 하나씩 떠 있어요.', x: 592, y: 406, rx: 54, ry: 36 },
    { id: 'pomEyes', level: 3, kind: '변화', name: '눈이 된 방울', text: '하얀 옷의 까만 방울 세 개가 눈으로 변해요.', x: 394, y: 377, rx: 36, ry: 46 },
    { id: 'pinSkull', level: 3, kind: '변화', name: '해골 곤봉', text: '곤봉 세 개의 둥근 머리가 작은 해골로 변해요.', x: 798, y: 512, rx: 56, ry: 36 },
    { id: 'pinGone', level: 3, kind: '변화', name: '사라진 곤봉', text: '나란히 선 곤봉 세 개 가운데 하나가 사라져요.', x: 800, y: 560, rx: 38, ry: 62 },
    { id: 'boxPeek', level: 3, kind: '변화', name: '상자 틈의 눈', text: '상자 뚜껑이 살짝 들리고 노란 눈이 내다봐요.', x: 530, y: 590, rx: 54, ry: 36 },
    { id: 'crankTurn', level: 3, kind: '이치', name: '혼자 도는 손잡이', text: '아무도 만지지 않은 상자의 손잡이가 빙글빙글 돌아요.', x: 552, y: 616, rx: 40, ry: 38 },
    { id: 'duckFlip', level: 3, kind: '방향', name: '돌아선 오리', text: '왼쪽을 보던 고무 오리가 어느새 오른쪽을 봐요.', x: 707, y: 648, rx: 40, ry: 38 },
    { id: 'tigerBack', level: 3, kind: '방향', name: '돌아앉은 호랑이', text: '오른쪽 그림의 호랑이가 등을 돌리고 앉아요.', x: 868, y: 270, rx: 56, ry: 72 },
    { id: 'elephantHead', level: 3, kind: '방향', name: '물구나무선 코끼리', text: '왼쪽 그림의 코끼리가 공 위에 거꾸로 서 있어요.', x: 424, y: 248, rx: 58, ry: 68 },
  ],
  loops: [
    { clip: 'wind', pan: 0, volume: 0.1 },
    { clip: 'waltz', pan: -0.3, volume: 0.05 },
  ],
  cues: [
    { clip: 'creak', pan: 0, volume: 0.32, only: 'lampSwing', at: [1.25, 3.75, 6.25, 8.75] },
    { clip: 'creak', pan: -0.7, volume: 0.36, only: 'doorClown', at: [1.4, 6.2] },
    { clip: 'creak', pan: 0.5, volume: 0.32, only: 'wardrobeEyes', at: [1.8, 6.8] },
    { clip: 'creak', pan: 0.7, volume: 0.24, only: 'cycleRoll', at: [1.2, 5.2] },
    { clip: 'tick', pan: -0.2, volume: 0.5, only: 'crankTurn', at: [0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5, 9.5] },
  ],
  /** 한 장면을 그린다. 돌려주는 것은 일렁이는 불빛들 [x, y, 반지름, 세기, 빛깔] */
  flow(s) {
    const { t, k, wave } = s;
    // 천장 등. 평소에는 아주 조금, 이상해지면 크게 흔들린다
    const swing = 0.12 * s.calm('lampBats') + 0.88 * k('lampSwing'),
      lamp = swing * wave(4);
    if (swing) s.put('swing', 6 + 6 * lamp);
    // 옷걸이의 노란 옷
    const dance = 0.2 * s.calm('yellowHead') + 0.8 * k('costumeDance');
    if (dance) s.put('dance', 6 + 6 * dance * (0.75 * wave(3, 1) + 0.25 * wave(8)));
    // 고개를 갸웃거리는 앵무새
    const tilt = s.calm('parrotBone', 'parrotGone', 'parrotFlip', 'crow');
    if (tilt) s.put('tilt', 2 + 2 * tilt * Math.max(-1, Math.min(1, 1.6 * wave(2, 0.8) + 0.8 * wave(5))));
    if (!['dogSit', 'dogGone', 'dogThree'].some(k)) {
      const breath = wave(3);
      if (Math.abs(breath) > 0.4) s.put('breath', breath > 0 ? 1 : 0);
    }
    if (k('crankTurn')) s.put('crank', s.run('crank', 9 * k('crankTurn') ** 1.5));
    s.odds();
    // 거울을 천천히 스치는 빛
    if (!['mirrorEye', 'mirrorClown'].some(k)) {
      const v = ((t / 10) * 2) % 1;
      for (let i = 0; i < 96; i++) {
        const y = 246 + (i * 4) / 3,
          x = 540 + 230 * v - (y - 246) * 0.55;
        if (x > 586 && x < 694 && (x - 640) ** 2 / 3400 + (y - 330) ** 2 / 9000 < 1) s.speck(x, y, [0.07, 0.085, 0.09], Math.sin(v * Math.PI), 9, 1);
      }
    }
    // 천장 등을 맴도는 나방 두 마리
    for (let i = 0; i < 2; i++) {
      const o = (t / 10) * Math.PI * (4 + 2 * i) * (i ? -1 : 1) + 0.7 * wave(1 + i, i * 2);
      s.bug(5, 640 + 34 * lamp + (66 + 20 * i) * Math.cos(o), 168 + (24 + 6 * i) * Math.sin(o) + 4 * wave(7 + i), -0.5 * Math.cos(o), 1 - 0.25 * i, 0.35 + 0.65 * Math.abs(wave(37 - 4 * i)));
    }
    // 바닥에 떨어진 그림 종이 위를 구르는 낙엽
    const leaf = (s.run('leaf') / 14) % 1;
    s.bug(6, 1310 - 1350 * leaf, 700 - 20 * Math.abs(Math.sin(leaf * 17)), -5 * Math.sin(leaf * 11), 0.42, 0.4 + 0.6 * Math.abs(Math.cos(leaf * 23)));
    s.dust([[500, 180, 280, 260, [0.13, 0.12, 0.07]], [700, 330, 160, 120, [0.13, 0.09, 0.05]], [420, 440, 440, 180, [0.08, 0.08, 0.06]]], 34);
    const hue = k('shadeBlue');
    return [
      [640 + 44 * lamp, 160, 420, 0.35 * wave(9) * wave(2, 1) + 0.18 * wave(17, 1), [0.09, 0.085, 0.045]],
      [767, 340, 220, hue || 0.45 * wave(8, 2) + 0.25 * wave(19), hue ? [-0.2, 0, 0.12] : [0.12, 0.07, 0.03]],
    ];
  },
};
