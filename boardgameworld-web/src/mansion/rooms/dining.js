import art from './dining.art.js';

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
    { id: 'chandelier', level: 1, kind: '이치', name: '흔들리는 샹들리에', text: '아무도 건드리지 않았는데 샹들리에가 점점 크게 흔들려요.', x: 640, y: 118, rx: 118, ry: 98, frame: (s, k, n) => 1 + Math.round(((k * s.wave(4) + 1) / 2) * (n - 2)) },
    { id: 'chair', level: 1, kind: '변화', name: '사라지는 의자', text: '맨 앞 오른쪽 의자가 조금씩 옅어져 사라져요.', x: 938, y: 612, rx: 82, ry: 118 },
    { id: 'feet', level: 1, kind: '변화', name: '커튼 뒤의 맨발', text: '빨간 커튼이 조금씩 부풀더니 사람 모양이 돼요. 발도 보여요.', x: 1170, y: 545, rx: 74, ry: 162 },
    { id: 'portrait', level: 2, kind: '변화', name: '빈 초상화', text: '그림 속 신사가 조금씩 옅어지고 의자만 남아요.', x: 460, y: 330, rx: 72, ry: 90 },
    { id: 'glass', level: 2, kind: '이치', name: '미끄러지는 유리잔', text: '식탁 위 유리잔이 달팽이처럼 천천히 미끄러져요.', x: 672, y: 594, rx: 54, ry: 52 },
    { id: 'candle', level: 2, kind: '변화', name: '꺼지는 촛불', text: '샹들리에 오른쪽 끝 촛불 두 개가 서서히 꺼져요.', x: 720, y: 116, rx: 44, ry: 48 },
    { id: 'flash', level: 2, kind: '짝', name: '번개가 없는 창', text: '번개가 칠 때 맨 앞 창만 어두워요.', x: 1238, y: 270, rx: 72, ry: 240, at: [6.2, 7.6], always: true },
    { id: 'pendulum', level: 2, kind: '이치', name: '멈추는 시계추', text: '큰 시계의 추가 점점 느려지다 멈춰요. 똑딱 소리도 사라져요.', x: 106, y: 460, rx: 52, ry: 108 },
    { id: 'helmet', level: 2, kind: '변화', name: '돌아보는 갑옷', text: '갑옷이 아주 천천히 고개를 돌려 붉은 눈으로 우리를 봐요.', x: 1084, y: 320, rx: 54, ry: 58 },
    { id: 'cat', level: 2, kind: '변화', name: '눈을 뜨는 고양이', text: '자던 고양이가 슬그머니 노란 눈을 떠요.', x: 212, y: 655, rx: 84, ry: 52 },
    { id: 'mouse', level: 2, kind: '방향', name: '뒤로 달리는 생쥐', text: '생쥐가 꼬리부터 거꾸로 달려가요.', x: 1140, y: 686, rx: 150, ry: 36, at: [4.1, 5.5], always: true },
    { id: 'lady', level: 3, kind: '변화', name: '웃는 여인', text: '왼쪽 초상화의 여인이 조금씩 우리 쪽으로 고개를 돌리며 웃어요.', x: 236, y: 240, rx: 62, ry: 116 },
    { id: 'clock', level: 3, kind: '변화', name: '거꾸로 가는 시계', text: '10시 10분에 멈춰 있던 긴 바늘이 슬금슬금 거꾸로 돌아요.', x: 110, y: 320, rx: 50, ry: 56 },
    { id: 'cup', level: 3, kind: '변화', name: '사라지는 유리잔', text: '왼쪽 앞 유리잔이 조금씩 옅어져 사라져요.', x: 548, y: 605, rx: 44, ry: 52 },
    { id: 'sway', level: 3, kind: '방향', name: '바람을 거스르는 촛불', text: '촛불이 한쪽으로 쏠릴 때 하나만 반대로 누워요.', x: 668, y: 466, rx: 34, ry: 42 },
    { id: 'gaze', level: 3, kind: '변화', name: '고개 돌린 신사', text: '초상화 속 신사가 아주 천천히 옆을 봐요. 무슨 소리를 들었을까요?', x: 460, y: 330, rx: 72, ry: 90 },
    { id: 'face', level: 3, kind: '변화', name: '창밖의 얼굴', text: '창밖 어둠 속에서 하얀 얼굴이 조금씩 떠올라요.', x: 1234, y: 385, rx: 44, ry: 88 },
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
    s.put('fire', s.run('fire', alive) * 11);
    // 고양이: 숨 쉬고, 꼬리와 귀를 까딱인다
    if (!k('cat')) {
      s.put('breath', 1 + wave(3));
      const flick = Math.max(0, wave(4));
      if (flick > 0.35) s.put('tail', flick > 0.75 ? 1 : 0);
      if ((t > 2.8 && t < 2.95) || (t > 3.15 && t < 3.3)) s.put('ear', 0);
    }
    if (!k('feet')) s.put('curtain', t * 2);
    // 바닥을 가로질러 의자 뒤를 지나 식탁보 밑으로 들어가는 생쥐
    const run = (t - 4.1) / 1.7;
    if (run > 0 && run < 1) {
      s.bug(Math.floor(t * 13) % 4, 1318 - 464 * (k('mouse') ? 1 - run : run), 668 + 1.4 * Math.sin(t * 38));
      s.put('chair', 0);
    }
    s.odds();
    // 들보에서 줄을 타고 오르내리는 거미
    const drop = 208 + 20 * wave(1);
    s.speck(467, 172, [0.3, 0.29, 0.26], 0.5, 1, Math.round((drop - 172) * 0.75));
    s.bug(4, 468, drop, 0.12 * wave(3));
    // 촛불: 모두 같은 바람에 눕는다
    const wind = wave(3) * 0.7 + wave(7, 5.7) * 0.3;
    art.flames.forEach((_, i) => {
      if (i < 9 && k('chandelier')) return;
      if ((i === 4 || i === 6) && k('candle') && hash(Math.floor(t * 9) + i) < k('candle') * 1.3) return;
      const lean = i === 17 ? wind * (1 - 2.25 * k('sway')) : wind;
      s.put(`flame${i}`, 3 + 3 * Math.max(-1, Math.min(1, lean + 0.25 * wave(13, i * 1.7))));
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
      [236, 560, 380, alive * (0.5 * wave(13) + 0.3 * wave(21, 1) + 0.2 * wave(34, 2)), [0.26, 0.16, 0.06]],
      [640, 470, 240, 0.6 * wave(7) + 0.4 * wave(17, 2), [0.13, 0.09, 0.04]],
      [640, 120, 270, 0.6 * wave(9, 1) + 0.4 * wave(19), [0.12, 0.08, 0.03]],
    ];
  },
};
