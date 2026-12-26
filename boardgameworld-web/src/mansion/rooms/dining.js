import art from './dining.art.js';

/** 샹들리에 촛불이 꺼지는 차례 */
const OUT = [0, 4, 6, 1, 8, 3, 5, 7, 2];

/**
 * 첫째 방 · 식당. 좌표는 원화 1280×720 기준.
 * 이상한 점: level은 1 쉬움~3 어려움(어려울수록 천천히 변한다).
 * always는 처음부터 이상한 것, at은 그 일이 장면에서 일어나는 때(초).
 */
export const dining = {
  id: 'dining',
  art,
  name: '식당',
  diary: '저택 주인의 일기',
  story: [
    '밤마다 식탁을 차린다. 두 자리는 늘 비어 있다.',
    '폭풍이 치던 그날, 아이들은 숨바꼭질을 하러 나갔다.',
    '시계는 10시 10분에 맞춰 두었다. 아이들이 나간 시각이다.',
    '아내와 나는 그림이 되어, 벽에서 문만 바라보며 기다린다.',
    '고양이가 현관 쪽을 보고 운다. 아이들이 이 집에 와 있다.',
  ],
  oddities: [
    { id: 'rain', level: 1, kind: '방향', name: '거꾸로 내리는 비', text: '가운데 창에서만 비가 서서히 하늘로 올라가요.', x: 1068, y: 270, rx: 52, ry: 150 },
    { id: 'fire', level: 1, kind: '이치', name: '굳어 가는 불', text: '왼쪽 벽난로 불이 서서히 굳어 그림이 돼요. 장작 소리도 잦아들어요.', x: 236, y: 520, rx: 62, ry: 76 },
    { id: 'arch', level: 1, kind: '변화', name: '문 너머의 손님', text: '어두운 문 안에서 누가 조금씩 다가와요.', x: 817, y: 395, rx: 66, ry: 125 },
    { id: 'mirror', level: 1, kind: '변화', name: '거울 속 여인', text: '방에는 아무도 없는데 거울 속에서 누가 조금씩 다가와요.', x: 640, y: 306, rx: 58, ry: 80 },
    { id: 'chandelier', level: 1, kind: '이치', name: '흔들리는 샹들리에', text: '아무도 건드리지 않았는데 샹들리에가 점점 크게 흔들려요.', x: 640, y: 118, rx: 118, ry: 98, frame: (s, k, n) => 1 + ((k * s.wave(4) + 1) / 2) * (n - 1) },
    { id: 'chair', level: 1, kind: '변화', name: '사라지는 의자', text: '맨 앞 오른쪽 의자가 조금씩 옅어지다 사라져요.', x: 938, y: 612, rx: 82, ry: 118 },
    { id: 'feet', level: 1, kind: '변화', name: '커튼 속의 사람', text: '빨간 커튼이 조금씩 부풀더니 사람 모양이 돼요. 발도 보여요.', x: 1170, y: 545, rx: 74, ry: 162 },
    { id: 'portrait', level: 2, kind: '변화', name: '빈 초상화', text: '그림 속 신사가 조금씩 옅어지다 사라지고 의자만 남아요.', x: 460, y: 330, rx: 72, ry: 90 },
    { id: 'glass', level: 2, kind: '이치', name: '미끄러지는 유리잔', text: '식탁 위 유리잔이 달팽이처럼 천천히 미끄러져요.', x: 672, y: 594, rx: 54, ry: 52 },
    { id: 'candle', level: 2, kind: '변화', name: '꺼지는 촛불', text: '샹들리에 오른쪽 끝 촛불 두 개가 서서히 꺼져요.', x: 720, y: 116, rx: 44, ry: 48 },
    { id: 'flash', level: 2, kind: '짝', name: '번개가 없는 창', text: '번개가 칠 때 맨 앞 창만 어두워요.', x: 1238, y: 270, rx: 72, ry: 240, at: [6.2, 7.6], always: true },
    { id: 'pendulum', level: 2, kind: '이치', name: '멈추는 시계추', text: '큰 시계의 추가 점점 느려지다 멈춰요. 똑딱 소리도 사라져요.', x: 106, y: 460, rx: 52, ry: 108 },
    { id: 'helmet', level: 2, kind: '변화', name: '돌아보는 갑옷', text: '갑옷이 아주 천천히 고개를 돌려 붉은 눈으로 우리를 봐요.', x: 1084, y: 320, rx: 54, ry: 58 },
    { id: 'cat', level: 2, kind: '변화', name: '눈을 뜨는 고양이', text: '자던 고양이가 슬그머니 노란 눈을 떠요.', x: 212, y: 655, rx: 84, ry: 52 },
    { id: 'mouse', level: 2, kind: '방향', name: '뒤로 달리는 생쥐', text: '생쥐가 꼬리부터 거꾸로 달려가요.', x: 1140, y: 686, rx: 150, ry: 36, at: [4.1, 5.5], always: true },
    { id: 'lady', level: 3, kind: '변화', name: '웃는 여인', text: '왼쪽 초상화의 여인이 조금씩 우리 쪽으로 고개를 돌리며 웃어요.', x: 236, y: 240, rx: 62, ry: 116 },
    { id: 'clock', level: 3, kind: '변화', name: '거꾸로 가는 시계', text: '10시 10분에 멈춰 있던 긴 바늘이 슬금슬금 거꾸로 돌아요.', x: 110, y: 320, rx: 50, ry: 56 },
    { id: 'cup', level: 3, kind: '변화', name: '사라지는 유리잔', text: '왼쪽 앞 유리잔이 조금씩 옅어지다 사라져요.', x: 548, y: 605, rx: 44, ry: 52 },
    { id: 'sway', level: 3, kind: '방향', name: '바람을 거스르는 촛불', text: '촛불이 한쪽으로 쏠릴 때 하나만 반대로 누워요.', x: 668, y: 466, rx: 34, ry: 42 },
    { id: 'gaze', level: 3, kind: '변화', name: '고개 돌린 신사', text: '초상화 속 신사가 아주 천천히 옆을 봐요. 무슨 소리를 들었을까요?', x: 460, y: 330, rx: 72, ry: 90 },
    { id: 'face', level: 3, kind: '변화', name: '창밖의 얼굴', text: '창밖 어둠 속에서 하얀 얼굴이 조금씩 떠올라요.', x: 1234, y: 385, rx: 44, ry: 88 },
    { id: 'catGone', level: 1, kind: '변화', name: '사라지는 고양이', text: '자던 고양이가 조금씩 옅어지다 사라져요.', x: 212, y: 655, rx: 84, ry: 52 },
    { id: 'catFloat', level: 1, kind: '이치', name: '떠오르는 고양이', text: '고양이가 잠든 채로 둥실 떠올라요.', x: 208, y: 634, rx: 90, ry: 72 },
    { id: 'hangLady', level: 1, kind: '변화', name: '거꾸로 내려오는 여인', text: '둥근 들보에서 머리 긴 여인이 거꾸로 내려와요.', x: 772, y: 182, rx: 36, ry: 98 },
    { id: 'catBig', level: 2, kind: '변화', name: '커지는 고양이', text: '고양이가 조금씩 부풀어 아주 커다래져요.', x: 172, y: 626, rx: 140, ry: 84 },
    { id: 'catFlip', level: 3, kind: '방향', name: '돌아누운 고양이', text: '고양이가 어느새 반대쪽을 보고 누워 있어요.', x: 206, y: 655, rx: 90, ry: 52 },
    { id: 'hearthLit', level: 1, kind: '이치', name: '저절로 켜진 벽난로', text: '꺼져 있던 가운데 벽난로에서 불이 타올라요.', x: 640, y: 462, rx: 62, ry: 44 },
    { id: 'darkRing', level: 1, kind: '변화', name: '꺼지는 샹들리에', text: '샹들리에의 촛불이 하나씩 모두 꺼져요.', x: 640, y: 118, rx: 118, ry: 82 },
    { id: 'corridor', level: 1, kind: '변화', name: '불이 켜지는 복도', text: '어둡던 문 너머 복도가 조금씩 밝아져요.', x: 818, y: 395, rx: 62, ry: 126 },
    { id: 'fireGreen', level: 1, kind: '변화', name: '초록 불', text: '왼쪽 벽난로 불이 조금씩 초록빛으로 바뀌어요.', x: 236, y: 520, rx: 62, ry: 76 },
    { id: 'tilt', level: 2, kind: '이치', name: '기울어지는 액자', text: '신사의 액자가 조금씩 한쪽으로 기울어요.', x: 459, y: 330, rx: 90, ry: 104 },
    { id: 'wine', level: 2, kind: '이치', name: '차오르는 잔', text: '빈 유리잔에 붉은 포도주가 저절로 차올라요.', x: 687, y: 594, rx: 40, ry: 46 },
    { id: 'clockMelt', level: 2, kind: '이치', name: '녹아내리는 시계', text: '큰 시계의 숫자판이 치즈처럼 녹아 흘러내려요.', x: 108, y: 370, rx: 36, ry: 68 },
    { id: 'message', level: 2, kind: '변화', name: '거울의 글씨', text: '거울에 ‘찾아 줘’라는 글씨가 서서히 나타나요.', x: 640, y: 312, rx: 58, ry: 62 },
    { id: 'paws', level: 2, kind: '변화', name: '식탁 위의 발자국', text: '하얀 식탁보에 젖은 발자국이 하나씩 찍혀요.', x: 594, y: 572, rx: 46, ry: 58 },
    { id: 'near', level: 2, kind: '변화', name: '다가오는 신사', text: '그림 속 신사가 조금씩 이쪽으로 다가와요.', x: 460, y: 330, rx: 72, ry: 90 },
    { id: 'hat', level: 2, kind: '변화', name: '모자를 쓴 신사', text: '신사의 머리에 어느새 검은 모자가 얹혔어요.', x: 460, y: 296, rx: 50, ry: 50 },
    { id: 'ball', level: 2, kind: '변화', name: '굴러온 빨간 공', text: '갑옷 앞 바닥에 아이들의 빨간 공이 나타나요.', x: 1022, y: 642, rx: 44, ry: 44 },
    { id: 'upside', level: 2, kind: '이치', name: '거꾸로 선 유리잔', text: '왼쪽 앞 유리잔이 뒤집힌 채 서 있어요.', x: 548, y: 608, rx: 44, ry: 52 },
    { id: 'plateFly', level: 2, kind: '이치', name: '뒤집혀 떠오른 접시', text: '맨 앞 접시가 혼자 떠올라 뒤집혔는데 냅킨이 떨어지지 않아요.', x: 639, y: 589, rx: 50, ry: 69 },
    { id: 'spiderBig', level: 2, kind: '변화', name: '커지는 거미', text: '줄을 타던 거미가 조금씩 커져요.', x: 468, y: 212, rx: 46, ry: 60 },
    { id: 'mice', level: 2, kind: '짝', name: '줄지어 가는 생쥐', text: '한 마리이던 생쥐가 세 마리나 달려가요.', x: 1140, y: 686, rx: 150, ry: 36, at: [4.1, 6.1], always: true },
    { id: 'blueCandle', level: 2, kind: '변화', name: '파란 촛불', text: '식탁 위 촛불 세 개가 조금씩 파랗게 변해요.', x: 640, y: 462, rx: 58, ry: 44 },
    { id: 'blueChair', level: 2, kind: '변화', name: '파랗게 물드는 의자', text: '맨 앞 오른쪽 의자의 붉은 천이 파랗게 물들어요.', x: 948, y: 600, rx: 58, ry: 104 },
    { id: 'twin', level: 3, kind: '짝', name: '하나 늘어난 유리잔', text: '촛대 왼쪽에 없던 유리잔이 하나 생겼어요.', x: 610, y: 582, rx: 40, ry: 48 },
    { id: 'archGrip', level: 3, kind: '변화', name: '문가의 젖은 손가락', text: '어두운 문 안에서 푸르죽죽한 손가락이 하나씩 나와 기둥을 잡아요.', x: 752, y: 420, rx: 36, ry: 38 },
    { id: 'noHands', level: 3, kind: '변화', name: '바늘 없는 시계', text: '큰 시계의 바늘이 조금씩 사라져요.', x: 110, y: 320, rx: 50, ry: 56 },
    { id: 'spoon', level: 3, kind: '변화', name: '사라지는 숟가락', text: '맨 앞 접시 오른쪽의 숟가락이 사라져요.', x: 722, y: 650, rx: 36, ry: 40 },
    { id: 'dress', level: 3, kind: '변화', name: '물드는 드레스', text: '부인의 검은 드레스가 조금씩 붉어져요.', x: 238, y: 284, rx: 48, ry: 72 },
    { id: 'hearthMelt', level: 3, kind: '이치', name: '녹아내리는 벽난로', text: '왼쪽 돌 벽난로의 선반이 촛농처럼 녹아 흘러내려요.', x: 247, y: 480, rx: 51, ry: 54 },
  ],
  loops: [
    { clip: 'fire', pan: -0.6, volume: 0.34, not: 'fire' },
    { clip: 'rain', pan: 0.65, volume: 0.2 },
    { clip: 'wind', pan: 0, volume: 0.14 },
  ],
  cues: [
    { clip: 'tick', pan: -0.85, volume: 0.3, not: 'pendulum', at: [0.5, 2.5, 4.5, 6.5, 8.5] },
    { clip: 'tock', pan: -0.85, volume: 0.3, not: 'pendulum', at: [1.5, 3.5, 5.5, 7.5, 9.5] },
    { clip: 'mouse', pan: 0.6, volume: 0.22, at: [4.15] },
    { clip: 'thunder', pan: 0.4, volume: 0.42, at: [7.05] },
  ],
  /** 한 장면을 그린다. 돌려주는 것은 일렁이는 불빛들 [x, y, 반지름, 세기, 빛깔] */
  flow(s) {
    const { t, k, wave, hash } = s;
    // 창밖의 비. 거꾸로 내리는 비는 느려지다 멈춘 뒤 하늘로 올라간다
    s.rain([
      [940, 196, 44, 256, 0.15],
      [1040, 136, 62, 330, 0.4, 1 - 2 * k('rain')],
      [1196, 0, 84, 512, 1],
    ], 1 - 0.75 * k('face'));
    s.put('pendulum', 4 + 4 * wave(5) * (1 - k('pendulum')));
    const alive = 1 - k('fire');
    const green = k('fireGreen');
    s.put('fire', s.run('fire', alive) * 11, [1 - 0.62 * green, 1 + 0.12 * green, 1 - 0.1 * green]);
    if (k('hearthLit') === 1) s.put('hearth', t * 11);
    // 고양이: 숨 쉬고, 꼬리와 귀를 까딱인다
    if (!['cat', 'catGone', 'catFloat', 'catBig', 'catFlip'].some(k)) {
      s.put('breath', 1 + wave(3));
      const flick = Math.max(0, wave(4));
      if (flick > 0.35) s.put('tail', flick > 0.75 ? 1 : 0);
      if ((t > 2.8 && t < 2.95) || (t > 3.15 && t < 3.3)) s.put('ear', 0);
    }
    if (!k('feet')) s.put('curtain', t * 2);
    // 바닥을 가로질러 의자 뒤를 지나 식탁보 밑으로 들어가는 생쥐
    const run = (t - 4.1) / 1.7;
    for (let i = 0; i < (k('mice') ? 3 : 1); i++) {
      const at = run - i * 0.14;
      if (at > 0 && at < 1) s.bug(Math.floor(t * 13 + i) % 4, 1318 - 464 * (k('mouse') ? 1 - at : at), 668 + 1.4 * Math.sin(t * 38 + i));
    }
    if (run > 0 && run < 1.3) s.put('chair', 0);
    s.odds();
    // 들보에서 줄을 타고 오르내리는 거미
    const drop = 208 + 20 * wave(1);
    s.speck(467, 172, [0.3, 0.29, 0.26], 0.5, 1, Math.round((drop - 172) * 0.75));
    const fat = k('spiderBig');
    if (fat) s.bug(7, 468, drop + 14 * fat, 0.12 * wave(3), 0.36 + 0.64 * fat);
    else s.bug(4, 468, drop, 0.12 * wave(3));
    // 촛불: 모두 같은 바람에 눕는다
    const blue = k('blueCandle');
    const wind = wave(3) * 0.7 + wave(7, 5.7) * 0.3;
    art.flames.forEach((_, i) => {
      if (i < 9 && k('chandelier')) return;
      if (k('darkRing') && k('darkRing') * 9 > OUT.indexOf(i) && OUT.includes(i)) return;
      if ((i === 4 || i === 6) && k('candle') && hash(Math.floor(t * 9) + i) < k('candle') * 1.3) return;
      const lean = i === 17 ? wind * (1 - 2.25 * k('sway')) : wind;
      s.put(`flame${i}`, 3 + 3 * Math.max(-1, Math.min(1, lean + 0.25 * wave(13, i * 1.7))), i > 14 && blue ? [1 - 0.55 * blue, 1 - 0.2 * blue, 1 + 1.6 * blue] : undefined);
    });
    // 난로에서 튀는 불티
    for (let i = 0; i < 7; i++) {
      const life = (t * (0.3 + 0.1 * (i % 3)) + hash(i)) % 1;
      s.speck(229 + (hash(i + 9) - 0.5) * 30 + 7 * Math.sin(life * 9 + i), 548 - 104 * life, [1, 0.55, 0.16], (1 - life) * alive);
    }
    // 열린 틈으로 들이치는 빗방울
    for (let i = 0; i < 7; i++) {
      const life = (t * (0.7 + 0.1 * (i % 3)) + hash(i + 3)) % 1;
      s.speck(1236 - 54 * life, 322 + i * 25 + hash(i) * 14 + 44 * life * life, [0.42, 0.52, 0.62], (1 - life) * 0.8, 1, 2);
    }
    s.dust([[180, 180, 360, 380, [0.12, 0.1, 0.07]], [480, 140, 330, 380, [0.13, 0.11, 0.07]], [860, 200, 320, 360, [0.08, 0.1, 0.13]]], 30);
    if (k('flash')) s.mute = { box: [1150, 0, 130, 520], k: 1 };
    return [
      [236, 560, 380, alive * (0.5 * wave(13) + 0.3 * wave(21, 1) + 0.2 * wave(34, 2)), [0.26 - 0.16 * green, 0.16 + 0.06 * green, 0.06]],
      [640, 470, 240, 0.6 * wave(7) + 0.4 * wave(17, 2), [0.13, 0.09, 0.04]],
      [640, 120, 270, (0.6 * wave(9, 1) + 0.4 * wave(19)) * (1 - k('darkRing')) - 1.6 * k('darkRing'), [0.12, 0.08, 0.03]],
      green ? [236, 560, 420, green, [-0.3, 0.22, -0.12]] : [640, 480, 170, k('hearthLit') * (0.7 + 0.3 * wave(13)), [0.3, 0.16, 0.05]],
    ];
  },
};
