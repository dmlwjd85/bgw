import art from './cellar.art.js';

/** 아홉째 방 · 지하실. 좌표는 원화 1280×720 기준. 항목 설명은 dining.js와 같다. */
export const cellar = {
  id: 'cellar',
  art,
  name: '지하실',
  diary: '술통 밑에 끼인 쪽지',
  story: [
    '지하실 문은 밖에서만 잠근다. 그런데 오늘 아침, 안에서 잠겨 있었다.',
    '아무도 물을 틀지 않았는데 바닥이 늘 젖어 있다. 작은 발자국이 섞여 있다.',
    '광대 상자를 내다 버렸다. 다음 날 같은 자리에 돌아와 있었다.',
    '계단을 세어 보았다. 내려올 때는 열 칸, 올라갈 때는 열한 칸이다.',
    '숨바꼭질은 끝나지 않았다. 마지막으로 숨은 사람은 술래였다.',
  ],
  oddities: [
    { id: 'ghostDown', level: 1, kind: '변화', name: '계단을 내려오는 유령', text: '어두운 문에서 하얀 유령이 나와 계단을 내려와요.', x: 645, y: 419, rx: 54, ry: 155 },
    { id: 'barrelEyes', level: 1, kind: '변화', name: '술통 속의 눈', text: '술통 뚜껑이 들리고 두 눈이 내다봐요.', x: 109, y: 487, rx: 91, ry: 46 },
    { id: 'chestEyes', level: 1, kind: '변화', name: '궤짝 속의 눈', text: '궤짝이 열리고 손가락과 두 눈이 보여요.', x: 1021, y: 485, rx: 107, ry: 56 },
    { id: 'snake', level: 1, kind: '변화', name: '사과 바구니의 뱀', text: '사과 바구니에서 초록 뱀이 기어 나와요.', x: 62, y: 634, rx: 67, ry: 78 },
    { id: 'flood', level: 1, kind: '변화', name: '넘치는 개수대', text: '개수대에서 끈적한 초록 물이 넘쳐흘러요.', x: 257, y: 485, rx: 84, ry: 88 },
    { id: 'hamperEyes', level: 1, kind: '변화', name: '빨래 바구니의 눈', text: '빨래 바구니 뚜껑이 들리고 두 눈이 보여요.', x: 881, y: 474, rx: 65, ry: 36 },
    { id: 'puddleRed', level: 1, kind: '변화', name: '붉게 물든 웅덩이', text: '바닥에 고인 물이 조금씩 붉어져요.', x: 576, y: 647, rx: 141, ry: 43 },
    { id: 'duckBig', level: 1, kind: '변화', name: '커지는 오리', text: '웅덩이의 장난감 오리가 아주 커다래져요.', x: 552, y: 623, rx: 62, ry: 54 },
    { id: 'catSit', level: 1, kind: '변화', name: '일어나 앉은 고양이', text: '자던 고양이가 계단에 앉아 우리를 봐요.', x: 570, y: 511, rx: 60, ry: 58 },
    { id: 'catGone', level: 1, kind: '변화', name: '사라지는 고양이', text: '계단의 고양이가 조금씩 작아지다 사라져요.', x: 570, y: 528, rx: 60, ry: 37 },
    { id: 'lampSwing', level: 1, kind: '이치', name: '크게 흔들리는 등', text: '바람도 없는데 천장의 등이 크게 흔들려요.', x: 640, y: 120, rx: 74, ry: 84 },
    { id: 'lampGreen', level: 1, kind: '변화', name: '초록 등불', text: '노란 등불 빛이 조금씩 초록빛으로 변해요.', x: 640, y: 130, rx: 56, ry: 70 },
    { id: 'ballStairs', level: 1, kind: '이치', name: '계단을 내려오는 공', text: '빨간 공이 문에서 나와 계단을 통통 내려와요.', x: 669, y: 481, rx: 63, ry: 148 },
    { id: 'jackShut', level: 1, kind: '변화', name: '닫힌 광대 상자', text: '튀어나와 있던 광대가 사라지고 상자가 닫혀요.', x: 1039, y: 398, rx: 72, ry: 86 },
    { id: 'doorShut', level: 2, kind: '이치', name: '저절로 닫히는 문', text: '계단 위의 문이 혼자 천천히 닫혀요.', x: 642, y: 297, rx: 54, ry: 84 },
    { id: 'doorHand', level: 2, kind: '변화', name: '문틀을 잡은 손', text: '어둠 속에서 나온 손이 문틀을 움켜쥐어요.', x: 596, y: 312, rx: 36, ry: 36 },
    { id: 'doorEyes', level: 2, kind: '변화', name: '문 안의 두 눈', text: '계단 위 어두운 문 안에서 두 눈이 빛나요.', x: 623, y: 289, rx: 36, ry: 36 },
    { id: 'wallChild', level: 2, kind: '변화', name: '벽에 진 아이 그림자', text: '아무도 없는데 계단 옆 벽에 아이 그림자가 져요.', x: 430, y: 481, rx: 36, ry: 72 },
    { id: 'catArch', level: 2, kind: '변화', name: '등을 세운 고양이', text: '고양이가 일어나 등을 세우고 꼬리를 치켜들어요.', x: 570, y: 513, rx: 60, ry: 56 },
    { id: 'catTwin', level: 2, kind: '짝', name: '술통 위의 고양이', text: '똑같은 고양이가 술통 위에서도 자고 있어요.', x: 124, y: 477, rx: 60, ry: 36 },
    { id: 'catBig', level: 2, kind: '변화', name: '커지는 고양이', text: '고양이가 조금씩 부풀어 아주 커다래져요.', x: 571, y: 507, rx: 107, ry: 62 },
    { id: 'clownTeeth', level: 2, kind: '변화', name: '이가 난 광대', text: '광대의 눈이 하얗게 비고 이가 뾰족해져요.', x: 1031, y: 361, rx: 36, ry: 36 },
    { id: 'clockEye', level: 2, kind: '변화', name: '눈이 된 시계', text: '시계 판이 커다란 눈으로 바뀌어요.', x: 330, y: 278, rx: 36, ry: 36 },
    { id: 'clockSpin', level: 2, kind: '이치', name: '미친 듯이 도는 시계', text: '시곗바늘 두 개가 서로 반대로 빙빙 돌아요.', x: 331, y: 276, rx: 42, ry: 42 },
    { id: 'skullShelf', level: 2, kind: '변화', name: '해골이 된 모래시계', text: '선반의 모래시계가 해골로 바뀌어요.', x: 398, y: 283, rx: 36, ry: 36 },
    { id: 'lampOff', level: 2, kind: '변화', name: '꺼진 등불', text: '탁자 위의 등불이 꺼져 오른쪽이 어두워져요.', x: 1192, y: 440, rx: 50, ry: 96 },
    { id: 'bats', level: 2, kind: '변화', name: '매달린 박쥐 세 마리', text: '오른쪽 천장에 박쥐가 거꾸로 매달려 있어요.', x: 1113, y: 139, rx: 80, ry: 119 },
    { id: 'wallWord', level: 2, kind: '변화', name: '벽의 글씨', text: '선반 아래 돌벽에 ‘가지 마’라는 글씨가 새겨져요.', x: 397, y: 392, rx: 61, ry: 36 },
    { id: 'mouse', level: 2, kind: '변화', name: '지하실의 생쥐', text: '생쥐가 돌바닥을 끝에서 끝까지 달려가요.', x: 640, y: 696, rx: 620, ry: 36, at: [2.4, 7.4], always: true },
    { id: 'steps', level: 2, kind: '변화', name: '젖은 발자국', text: '물웅덩이에서 개수대 쪽으로 맨발 자국이 찍혀요.', x: 422, y: 635, rx: 59, ry: 91 },
    { id: 'puddleGone', level: 2, kind: '이치', name: '마른 웅덩이', text: '바닥에 고여 있던 물이 말라 없어져요.', x: 577, y: 647, rx: 150, ry: 46 },
    { id: 'scaleGone', level: 2, kind: '변화', name: '사라진 체중계', text: '바닥의 체중계가 조금씩 사라져요.', x: 874, y: 669, rx: 79, ry: 52 },
    { id: 'garlic', level: 2, kind: '변화', name: '해골 마늘', text: '매달린 마늘이 작은 해골로 바뀌어요.', x: 850, y: 319, rx: 36, ry: 54 },
    { id: 'panFace', level: 2, kind: '변화', name: '프라이팬의 얼굴', text: '가장 큰 프라이팬에 웃는 얼굴이 떠올라요.', x: 987, y: 336, rx: 36, ry: 36 },
    { id: 'duckTwin', level: 2, kind: '짝', name: '두 마리 오리', text: '웅덩이에 똑같은 오리가 한 마리 더 떠 있어요.', x: 484, y: 635, rx: 36, ry: 36 },
    { id: 'chestHand', level: 2, kind: '변화', name: '궤짝 밑의 손', text: '궤짝 밑에서 작은 손이 나와 있어요.', x: 995, y: 625, rx: 36, ry: 36 },
    { id: 'puddleMan', level: 3, kind: '변화', name: '물에 비친 사람', text: '아무도 없는데 웅덩이에 모자 쓴 사람이 비쳐요.', x: 634, y: 643, rx: 36, ry: 36 },
    { id: 'duckGone', level: 3, kind: '변화', name: '사라진 오리', text: '웅덩이의 장난감 오리가 사라져요.', x: 558, y: 645, rx: 39, ry: 36 },
    { id: 'duckFlip', level: 3, kind: '방향', name: '돌아선 오리', text: '장난감 오리가 어느새 오른쪽을 보고 있어요.', x: 556, y: 644, rx: 36, ry: 36 },
    { id: 'catFlip', level: 3, kind: '방향', name: '돌아누운 고양이', text: '고양이가 어느새 반대쪽을 보고 누워 있어요.', x: 573, y: 528, rx: 62, ry: 37 },
    { id: 'clockGone', level: 3, kind: '변화', name: '사라진 시계', text: '선반의 시계가 조금씩 사라져요.', x: 334, y: 275, rx: 43, ry: 41 },
    { id: 'glassFlip', level: 3, kind: '방향', name: '뒤집힌 모래시계', text: '선반의 모래시계가 거꾸로 뒤집혀 있어요.', x: 397, y: 282, rx: 36, ry: 36 },
    { id: 'bottleGone', level: 3, kind: '변화', name: '사라진 약병', text: '선반 오른쪽 끝의 약병이 사라져요.', x: 429, y: 290, rx: 36, ry: 36 },
    { id: 'jar', level: 3, kind: '변화', name: '눈알이 든 병', text: '선반 왼쪽 갈색 병이 눈알이 든 병으로 바뀌어요.', x: 295, y: 281, rx: 36, ry: 36 },
    { id: 'spider', level: 3, kind: '변화', name: '거미줄의 주인', text: '왼쪽 거미줄에 까만 거미가 나타나요.', x: 265, y: 156, rx: 37, ry: 43 },
    { id: 'waterUp', level: 3, kind: '방향', name: '올라가는 물방울', text: '개수대에 떨어지던 물방울이 수도꼭지로 올라가요.', x: 229, y: 406, rx: 36, ry: 42, always: true },
    { id: 'lampGhost', level: 3, kind: '변화', name: '등불 속의 유령', text: '탁자 위 등불 불꽃이 작은 유령으로 바뀌어요.', x: 1192, y: 431, rx: 36, ry: 36 },
    { id: 'green', level: 3, kind: '변화', name: '풋사과 바구니', text: '빨간 사과가 모두 초록 사과로 변해요.', x: 61, y: 628, rx: 67, ry: 37 },
    { id: 'panGone', level: 3, kind: '변화', name: '사라진 프라이팬', text: '가장 큰 프라이팬이 고리만 남고 사라져요.', x: 989, y: 320, rx: 40, ry: 61 },
    { id: 'frog', level: 3, kind: '변화', name: '냄비 속의 개구리', text: '개수대 밑 냄비에 개구리가 앉아 있어요.', x: 275, y: 531, rx: 36, ry: 36 },
  ],
  loops: [{ clip: 'wind', pan: 0, volume: 0.18 }],
  cues: [
    { clip: 'drip', pan: -0.6, volume: 0.4, at: [0.62, 2.62, 4.62, 6.62, 8.62] },
    { clip: 'drip', pan: -0.1, volume: 0.3, at: [1.5, 6.5] },
    { clip: 'creak', pan: 0, volume: 0.32, only: 'lampSwing', at: [1.6, 4.1, 6.6, 9.1] },
    { clip: 'creak', pan: 0, volume: 0.34, only: 'doorShut', at: [1.4, 5.8] },
    { clip: 'creak', pan: 0.5, volume: 0.28, only: 'chestEyes', at: [2, 6.4] },
    { clip: 'creak', pan: -0.6, volume: 0.28, only: 'barrelEyes', at: [2, 6.4] },
    { clip: 'mouse', pan: -0.4, volume: 0.24, only: 'mouse', at: [2.7] },
    { clip: 'thunder', pan: 0, volume: 0.26, at: [7.05] },
  ],
  /** 한 장면을 그린다. 돌려주는 것은 일렁이는 불빛들 [x, y, 반지름, 세기, 빛깔] */
  flow(s) {
    const { t, k, wave } = s;
    // 떼어 그린 물건들은 저마다 이상해질 때 이상한 그림에 자리를 내준다
    const swing = k('lampSwing'),
      sway = swing ? 0.32 * swing * wave(4) : 0.03 * wave(2, 0.8);
    if (swing) s.put('swing', 7 + 7 * swing * wave(4));
    else s.put('lamp', 4 + 4 * wave(2, 0.8));
    if (!['puddleRed', 'puddleGone', 'puddleMan', 'duckBig'].some(k)) s.put('shine', t * 3);
    if (!['duckGone', 'duckFlip', 'duckBig', 'puddleRed', 'puddleGone'].some(k)) s.put('duck', t * 1.6);
    if (!['jackShut', 'clownTeeth', 'chestEyes', 'lampOff'].some(k)) {
      const up = 2 * wave(4) + 0.5 * wave(9);
      if (Math.abs(up) > 0.4) s.put('clown', up > 0 ? (up > 1.2 ? 0 : 1) : up < -1.2 ? 3 : 2);
    }
    if (!['catSit', 'catArch', 'catGone', 'catFlip', 'catBig', 'ghostDown'].some(k)) {
      const breath = wave(3);
      if (Math.abs(breath) > 0.4) s.put('breath', breath > 0 ? 1 : 0);
    }
    s.odds();
    const spin = k('clockSpin');
    if (spin) s.put('hands', t * 16 * spin);
    // 수도꼭지에서 떨어지는 물방울. 거꾸로 올라갈 때도 있다
    const v = (t % 2) / 0.62,
      up = k('waterUp') > 0.5;
    if (v < 1) s.speck(228, up ? 430 - 50 * v : 380 + 50 * v * v, [0.74, 0.86, 0.96], 1, 1, 3);
    // 천장에서 웅덩이로 떨어지는 물방울
    const w = ((t + 4.2) % 5) / 0.7;
    if (!k('puddleGone')) {
      if (w < 1) s.speck(520, 40 + 602 * w * w, [0.7, 0.82, 0.92], 0.9, 1, 4);
      else if (w < 1.6) for (const d of [-1, -0.4, 0.5, 1]) s.speck(520 + d * 26 * (w - 1), 641 - 40 * (w - 1) * (1.6 - w) * 3, [0.72, 0.84, 0.94], 1.5 - w * 0.9, 1, 1);
    }
    // 화면 왼쪽에서 들어와 오른쪽으로 나가는 생쥐
    const run = (t - 2.4) / 5;
    if (k('mouse') && run > 0 && run < 1) s.bug(Math.floor(t * 13) % 4, -26 + 1332 * run, 683 + 1.4 * Math.sin(t * 38), 0, 1, -1);
    // 등불을 맴도는 나방
    const o = (t / 10) * Math.PI * 4 + 0.7 * wave(1);
    s.bug(5, 640 + 58 * Math.cos(o) - 120 * sway, 122 + 24 * Math.sin(o) + 5 * wave(7), -0.5 * Math.cos(o), 1, 0.35 + 0.65 * Math.abs(wave(37)));
    s.dust([[540, 100, 200, 420, [0.13, 0.11, 0.07]], [1040, 330, 220, 260, [0.13, 0.1, 0.06]], [180, 260, 260, 300, [0.07, 0.08, 0.08]]], 26);
    const hue = k('lampGreen'),
      table = 1 - k('lampOff');
    return [
      [640 - 120 * sway, 150, 440, 0.5 * wave(9) + 0.3 * wave(17, 1), [0.11, 0.085, 0.045]],
      [1192, 430, 270, table * (0.6 * wave(8, 2) + 0.4 * wave(19)), [0.13, 0.1, 0.05]],
      [640, 160, 480, hue, [-0.4, 0.06, -0.2]],
    ];
  },
};
