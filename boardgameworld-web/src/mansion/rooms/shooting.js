import art from './shooting.art.js';

/** 천막 밑에 매달린 작은 전구들 */
const BULBS = [[271, 126], [326, 134], [385, 134], [441, 125], [539, 122], [586, 134], [640, 139], [693, 134], [742, 122], [840, 125], [896, 136], [952, 134], [1010, 125]];

/** 놀이공원 일곱째 장소 · 사격 놀이터. 좌표는 원화 1280×720 기준. 항목 설명은 dining.js와 같다. */
export const shooting = {
  id: 'shooting',
  art,
  name: '사격 놀이터',
  go: '사격 놀이터로 가기',
  storm: false,
  diary: '계산대 밑에서 나온 점수표',
  story: [
    '노란 오리는 다섯 마리. 쏘아 맞힌 적이 없는데 아침이면 자리가 바뀌어 있다.',
    '상품을 받아 간 아이가 없다. 그런데 선반의 상품은 하나씩 늘어난다.',
    '코르크 총알은 모두 세어 두었다. 밤마다 누가 한 발씩 쏜다.',
    '너구리는 주인이 떠난 날부터 계산대를 지킨다. 누구에게서 지키는 걸까.',
    '마지막 점수판. 백 점, 백 점, 백 점. 이름 적는 칸은 비어 있다.',
  ],
  oddities: [
    { id: 'robotArms', level: 1, kind: '변화', name: '두 팔 든 로봇', text: '왼쪽 선반의 양철 로봇이 두 팔을 들고 눈을 붉게 빛내요.', x: 318, y: 202, rx: 44, ry: 48 },
    { id: 'raccoonSit', level: 1, kind: '변화', name: '깨어난 너구리', text: '담요에서 자던 너구리가 일어나 앉아 우리를 봐요.', x: 1036, y: 424, rx: 70, ry: 72 },
    { id: 'raccoonStand', level: 1, kind: '변화', name: '일어선 너구리', text: '자던 너구리가 두 발로 서서 우리를 가리켜요.', x: 1048, y: 418, rx: 76, ry: 74 },
    { id: 'counterRise', level: 1, kind: '변화', name: '선반 뒤의 광대', text: '깡통 뒤에서 슬픈 광대가 손을 들고 조금씩 올라와요.', x: 642, y: 366, rx: 74, ry: 82 },
    { id: 'giraffeLong', level: 1, kind: '변화', name: '목이 길어진 기린', text: '기린 인형의 목이 길게 늘어나 선반 밖으로 나와요.', x: 950, y: 312, rx: 66, ry: 54 },
    { id: 'doorShade', level: 1, kind: '변화', name: '문틈의 그림자', text: '오른쪽 좁은 문이 열리고 까만 그림자가 하얀 눈으로 내다봐요.', x: 1078, y: 300, rx: 46, ry: 104 },
    { id: 'popMouth', level: 1, kind: '변화', name: '이가 난 팝콘 상자', text: '쓰러진 팝콘 상자에 뾰족한 이와 혀가 생겨요.', x: 1040, y: 660, rx: 62, ry: 50 },
    { id: 'targetEyes', level: 1, kind: '변화', name: '눈이 된 과녁', text: '동그란 과녁 네 개가 모두 커다란 눈으로 변해요.', x: 640, y: 292, rx: 194, ry: 44 },
    { id: 'flamingo', level: 1, kind: '변화', name: '분홍 홍학', text: '기대 놓은 스카이콩콩이 분홍 홍학으로 바뀌어요.', x: 464, y: 562, rx: 66, ry: 112 },
    { id: 'roofHand', level: 1, kind: '변화', name: '천막을 쥔 손', text: '왼쪽 위에서 커다란 손이 천막 끝을 붙잡아요.', x: 88, y: 104, rx: 92, ry: 102 },
    { id: 'awningTeeth', level: 1, kind: '변화', name: '천막의 이빨', text: '줄무늬 천막 끝에 길고 뾰족한 이빨이 돋아요.', x: 640, y: 112, rx: 310, ry: 46 },
    { id: 'ducksMove', level: 1, kind: '이치', name: '움직이는 오리', text: '멈춰 있던 노란 오리들이 오른쪽으로 천천히 미끄러져요.', x: 640, y: 216, rx: 252, ry: 40 },
    { id: 'lampSwing', level: 1, kind: '이치', name: '흔들리는 등불', text: '바람도 없는데 왼쪽 등불이 점점 크게 흔들려요.', x: 202, y: 238, rx: 62, ry: 92 },
    { id: 'pogoHop', level: 1, kind: '이치', name: '혼자 뛰는 스카이콩콩', text: '기대 놓은 스카이콩콩이 혼자 콩콩 뛰어요.', x: 468, y: 562, rx: 58, ry: 114 },
    { id: 'registerGone', level: 1, kind: '변화', name: '사라진 금전 등록기', text: '계산대 왼쪽 금빛 등록기가 조금씩 옅어지다 사라져요.', x: 246, y: 408, rx: 88, ry: 78 },
    { id: 'duckBone', level: 2, kind: '변화', name: '뼈만 남은 오리', text: '한가운데 노란 오리가 뼈만 남아요.', x: 641, y: 218, rx: 42, ry: 42 },
    { id: 'ducksLook', level: 2, kind: '방향', name: '우리를 보는 오리', text: '옆을 보던 오리 세 마리가 어느새 우리를 봐요.', x: 690, y: 216, rx: 182, ry: 40 },
    { id: 'duckUpside', level: 2, kind: '방향', name: '거꾸로 매달린 오리', text: '넷째 오리가 막대 밑에 거꾸로 매달려 있어요.', x: 736, y: 250, rx: 44, ry: 66 },
    { id: 'gumEyes', level: 2, kind: '변화', name: '눈알 사탕', text: '뽑기 통의 알사탕이 모두 눈알로 변해요.', x: 84, y: 420, rx: 48, ry: 46 },
    { id: 'gumDragon', level: 2, kind: '변화', name: '통 속의 용', text: '뽑기 통에 작은 빨간 용이 웅크리고 자고 있어요.', x: 84, y: 420, rx: 48, ry: 46 },
    { id: 'scarfBug', level: 2, kind: '변화', name: '애벌레 목도리', text: '떨어진 초록 목도리가 통통한 애벌레로 변해요.', x: 744, y: 662, rx: 94, ry: 50 },
    { id: 'scarfCrawl', level: 2, kind: '이치', name: '기어가는 목도리', text: '떨어진 초록 목도리가 꿈틀꿈틀 왼쪽으로 기어가요.', x: 694, y: 662, rx: 146, ry: 52 },
    { id: 'cactusHand', level: 2, kind: '변화', name: '손이 된 선인장', text: '화분의 선인장이 가시 돋은 초록 손으로 변해요.', x: 1130, y: 584, rx: 46, ry: 72 },
    { id: 'cactusGrow', level: 2, kind: '변화', name: '자라는 선인장', text: '작은 선인장이 조금씩 자라 커다래져요.', x: 1130, y: 576, rx: 56, ry: 86 },
    { id: 'jarBrain', level: 2, kind: '변화', name: '병 속의 뇌', text: '구슬이 든 유리병에 분홍 뇌가 떠 있어요.', x: 408, y: 436, rx: 40, ry: 48 },
    { id: 'penguinBack', level: 2, kind: '방향', name: '돌아선 펭귄', text: '펭귄 인형이 어느새 뒤돌아 앉아 있어요.', x: 966, y: 206, rx: 44, ry: 46 },
    { id: 'bellHand', level: 2, kind: '변화', name: '종을 누르는 손', text: '계산대 뒤에서 하얀 손이 올라와 작은 종을 눌러요.', x: 862, y: 440, rx: 56, ry: 42 },
    { id: 'registerMouth', level: 2, kind: '변화', name: '등록기의 입', text: '금빛 등록기 서랍이 이와 혀가 있는 입으로 벌어져요.', x: 286, y: 446, rx: 58, ry: 44 },
    { id: 'boardEyes', level: 2, kind: '변화', name: '판자 뒤의 눈', text: '계산대 앞판이 부서지고 노란 눈과 발톱이 보여요.', x: 744, y: 554, rx: 60, ry: 58 },
    { id: 'cansCry', level: 2, kind: '변화', name: '우는 깡통', text: '가운데 쌓인 깡통마다 우는 얼굴이 생겨요.', x: 640, y: 370, rx: 46, ry: 48 },
    { id: 'cansFlip', level: 2, kind: '이치', name: '거꾸로 선 깡통 탑', text: '오른쪽 깡통 탑이 뒤집혀 깡통 하나 위에 거꾸로 서 있어요.', x: 750, y: 369, rx: 42, ry: 47 },
    { id: 'stoolMouth', level: 2, kind: '변화', name: '입이 난 발판', text: '나무 발판의 두 단 사이에 하얀 이가 드러나요.', x: 330, y: 594, rx: 58, ry: 44 },
    { id: 'registerMelt', level: 2, kind: '이치', name: '녹아내리는 등록기', text: '금빛 등록기가 촛농처럼 녹아 계산대 밑으로 흘러내려요.', x: 245, y: 519, rx: 66, ry: 93 },
    { id: 'awningArm', level: 2, kind: '변화', name: '천막 끝의 초록 다리', text: '천막 끝에서 빨판 달린 초록 다리가 조금씩 내려와요.', x: 862, y: 226, rx: 36, ry: 112 },
    { id: 'word', level: 2, kind: '변화', name: '판자의 글씨', text: '계산대 앞판에 ‘맞혀 봐’라는 글씨가 새겨져요.', x: 626, y: 536, rx: 74, ry: 38 },
    { id: 'gunTurn', level: 2, kind: '방향', name: '돌아선 장난감 총', text: '가운데 장난감 총이 어느새 반대쪽을 겨누고 있어요.', x: 672, y: 456, rx: 72, ry: 40 },
    { id: 'globeEye', level: 3, kind: '변화', name: '유리 공 속의 눈', text: '눈 내리는 유리 공 속의 집이 커다란 눈으로 바뀌어요.', x: 322, y: 384, rx: 36, ry: 38 },
    { id: 'globeBroken', level: 3, kind: '변화', name: '깨진 유리 공', text: '왼쪽 선반의 유리 공이 깨지고 눈이 쏟아져요.', x: 326, y: 386, rx: 38, ry: 40 },
    { id: 'rocketAlien', level: 3, kind: '변화', name: '로켓의 손님', text: '장난감 로켓의 둥근 창에서 초록 얼굴이 내다봐요.', x: 325, y: 291, rx: 36, ry: 36 },
    { id: 'mouseBone', level: 3, kind: '변화', name: '뼈만 남은 태엽 쥐', text: '오른쪽 선반의 태엽 쥐가 뼈만 남아요.', x: 966, y: 388, rx: 46, ry: 38 },
    { id: 'mouseKey', level: 3, kind: '이치', name: '혼자 도는 태엽', text: '태엽 쥐의 등에 꽂힌 태엽이 혼자 돌아가요.', x: 970, y: 374, rx: 40, ry: 38 },
    { id: 'binoEyes', level: 3, kind: '변화', name: '쌍안경의 눈', text: '바닥의 쌍안경 속에서 두 눈이 우리를 봐요.', x: 898, y: 660, rx: 48, ry: 42 },
    { id: 'cloudsAngry', level: 3, kind: '변화', name: '화난 구름', text: '벽에 그린 구름마다 화난 얼굴이 생겨요.', x: 640, y: 276, rx: 252, ry: 108 },
    { id: 'gumUp', level: 3, kind: '이치', name: '빠져나온 알사탕', text: '뽑기 통의 알사탕이 유리를 뚫고 하나씩 떠올라요.', x: 72, y: 328, rx: 54, ry: 114 },
    { id: 'gunFlowers', level: 3, kind: '변화', name: '꽃 핀 장난감 총', text: '장난감 총 끝마다 하얀 꽃이 피어요.', x: 608, y: 432, rx: 134, ry: 40 },
    { id: 'lampDancer', level: 3, kind: '변화', name: '춤추는 불꽃', text: '왼쪽 등불의 불꽃이 춤추는 작은 사람이 돼요.', x: 201, y: 254, rx: 38, ry: 42 },
    { id: 'penguinTeeth', level: 3, kind: '변화', name: '이가 난 펭귄', text: '펭귄 인형의 눈이 붉어지고 부리에 이가 나요.', x: 966, y: 194, rx: 38, ry: 38 },
    { id: 'robotMouse', level: 3, kind: '변화', name: '로봇 속의 생쥐', text: '로봇 가슴의 작은 문이 열리고 생쥐가 내다봐요.', x: 322, y: 206, rx: 38, ry: 38 },
    { id: 'popMoths', level: 3, kind: '변화', name: '나방이 된 팝콘', text: '바닥에 흩어진 팝콘이 하얀 나방으로 변해 앉아요.', x: 1020, y: 652, rx: 82, ry: 62 },
    { id: 'doorGrip', level: 3, kind: '변화', name: '문틈의 발톱', text: '오른쪽 좁은 문틈에서 검은 손가락이 하나씩 나와요.', x: 1098, y: 332, rx: 36, ry: 38 },
  ],
  loops: [
    { clip: 'wind', pan: 0, volume: 0.14 },
    { clip: 'waltz', pan: 0.3, volume: 0.035 },
  ],
  cues: [
    { clip: 'creak', pan: -0.7, volume: 0.3, only: 'lampSwing', at: [1.25, 3.75, 6.25, 8.75] },
    { clip: 'creak', pan: -0.7, volume: 0.07, not: 'lampSwing', at: [3.1, 8.2] },
    { clip: 'creak', pan: 0, volume: 0.24, only: 'ducksMove', at: [0.8, 3.4, 6, 8.6] },
    { clip: 'mouse', pan: 0.5, volume: 0.24, only: 'mouseKey', at: [1.4, 4.4, 7.6] },
  ],
  /** 한 장면을 그린다. 돌려주는 것은 일렁이는 불빛들 [x, y, 반지름, 세기, 빛깔] */
  flow(s) {
    const { t, k, wave } = s;
    // 기둥에 걸린 등불. 평소에는 아주 조금, 이상해지면 크게 흔들린다
    const sway = 0.14 * s.calm('lampDancer') + 0.86 * k('lampSwing'),
      lamp = sway * wave(5, 0.4);
    if (sway) s.put('swing', 6 + 6 * lamp);
    if (!['raccoonSit', 'raccoonStand'].some(k)) {
      const breath = wave(3);
      if (Math.abs(breath) > 0.4) s.put('breath', breath > 0 ? 1 : 0);
    }
    // 혼자 뛰는 스카이콩콩. 조금씩 더 높이 뛴다
    const hop = k('pogoHop');
    if (hop) {
      s.part('pogoHole');
      s.part('pogo', { dy: -34 * hop * Math.abs(wave(7)) });
    }
    // 태엽은 처음에는 아주 천천히, 갈수록 빨리 돈다. 얇아졌다 넓어지며 제자리에서 돈다
    const wind = k('mouseKey');
    if (wind) {
      const face = Math.cos((0.06 + 1.1 * wind) * s.run('key') * 2);
      s.part('keyHole');
      s.part('key', { x: 972.4, flat: face < 0 ? Math.min(-0.16, face) : Math.max(0.16, face) });
    } else s.still('key');
    s.odds();
    // 깜박이는 작은 전구
    BULBS.forEach(([x, y], i) => {
      if ((k('awningTeeth') && x > 336 && x < 946) || (k('awningArm') && x > 830 && x < 896)) return;
      s.speck(x - 2, y - 2, [0.28, 0.2, 0.08], 0.3 + 0.7 * Math.max(0, wave(4 + (i % 4), i * 2.1)), 4, 5);
    });
    // 등불을 맴도는 나방
    const o = (t / 10) * Math.PI * 4 + 0.7 * wave(1);
    s.bug(5, 203 + 50 * lamp + 46 * Math.cos(o), 250 + 30 * Math.sin(o) + 4 * wave(7), -0.5 * Math.cos(o), 1, 0.35 + 0.65 * Math.abs(wave(37)));
    // 바닥을 지나는 낙엽
    for (let i = 0; i < 2; i++) {
      const v = (s.run(`leaf${i}`) / (11 + 4 * i) + s.hash(i + 8)) % 1;
      s.bug(6, 1310 - 1350 * v, [676, 706][i] - 22 * Math.abs(Math.sin(v * 15 + i)), -5 * Math.sin(v * 9 + i * 2), 0.42 + 0.08 * i, 0.4 + 0.6 * Math.abs(Math.cos(v * 21 + i)));
    }
    s.dust([[160, 160, 180, 220, [0.12, 0.09, 0.05]], [420, 160, 440, 240, [0.08, 0.08, 0.08]], [840, 180, 300, 260, [0.09, 0.08, 0.05]]], 36);
    return [
      [203 + 40 * lamp, 252, 300, 0.45 * wave(8) + 0.25 * wave(17, 1), [0.12, 0.085, 0.035]],
      [640, 140, 420, 0.25 * wave(5) + 0.15 * wave(11, 1), [0.07, 0.055, 0.025]],
      [640, 520, 420, 0.25 * wave(3), [0.04, 0.035, 0.02]],
    ];
  },
};
