import art from './attic.art.js';

/** 여덟째 방 · 다락방. 좌표는 원화 1280×720 기준. 항목 설명은 dining.js와 같다. */
export const attic = {
  id: 'attic',
  art,
  name: '다락방',
  diary: '여행 가방 속의 편지',
  story: [
    '아이들이 없어진 날, 다락은 벌써 다 찾아보았다고 했다.',
    '그런데 밤마다 천장에서 발소리가 난다. 두 사람 것이다.',
    '천을 씌워 둔 의자가 어제보다 창가에 가까이 와 있다.',
    '가방을 열지 말라고 적혀 있었다. 내가 쓴 글씨가 아니다.',
    '술래가 너무 늦는다고, 둘이서 웃는 소리가 들렸다.',
  ],
  oddities: [
    { id: 'sheetMan', level: 1, kind: '변화', name: '천 밑의 사람', text: '천을 씌운 의자에 누가 천천히 올라앉아요.', x: 921, y: 555, rx: 126, ry: 136 },
    { id: 'globeSkull', level: 1, kind: '변화', name: '해골 지구본', text: '지구본의 둥근 땅이 커다란 해골로 바뀌어요.', x: 567, y: 495, rx: 62, ry: 94 },
    { id: 'trunkHand', level: 1, kind: '변화', name: '가방 속의 손', text: '닫혀 있던 여행 가방이 열리고 창백한 손이 나와요.', x: 669, y: 636, rx: 107, ry: 73 },
    { id: 'kingGone', level: 1, kind: '변화', name: '줄만 남은 임금님', text: '꼭두각시 임금님이 사라지고 줄만 늘어져요.', x: 1005, y: 297, rx: 52, ry: 105 },
    { id: 'bustless', level: 1, kind: '변화', name: '머리 없는 조각상', text: '하얀 조각상의 머리가 사라져요.', x: 923, y: 336, rx: 54, ry: 73 },
    { id: 'catSit', level: 1, kind: '변화', name: '일어나 앉은 고양이', text: '자던 고양이가 의자에 앉아 우리를 봐요.', x: 937, y: 537, rx: 67, ry: 68 },
    { id: 'catGone', level: 1, kind: '변화', name: '사라지는 고양이', text: '천 위의 고양이가 조금씩 작아지다 사라져요.', x: 937, y: 558, rx: 67, ry: 43 },
    { id: 'chairRock', level: 1, kind: '이치', name: '혼자 흔들리는 의자', text: '아무도 밀지 않았는데 인형이 앉은 의자가 흔들려요.', x: 172, y: 578, rx: 112, ry: 136 },
    { id: 'horseGone', level: 1, kind: '변화', name: '사라진 목마', text: '흔들 목마가 조금씩 사라져요.', x: 396, y: 573, rx: 126, ry: 126 },
    { id: 'girlOut', level: 1, kind: '변화', name: '그림을 나간 소녀', text: '그림 속 소녀가 사라지고 빈 의자만 남아요.', x: 400, y: 465, rx: 45, ry: 63 },
    { id: 'hornHand', level: 1, kind: '변화', name: '나팔에서 나오는 손', text: '축음기 나팔 속에서 손이 천천히 나와요.', x: 1115, y: 442, rx: 40, ry: 36 },
    { id: 'shadowMan', level: 1, kind: '변화', name: '모자 쓴 그림자', text: '창문 옆 벽에 모자 쓴 사람의 그림자가 져요.', x: 844, y: 405, rx: 61, ry: 137 },
    { id: 'trunkGhost', level: 1, kind: '변화', name: '가방에 앉은 아이', text: '여행 가방 위에 하얗게 비치는 아이가 앉아 있어요.', x: 707, y: 527, rx: 43, ry: 92 },
    { id: 'lampRed', level: 1, kind: '변화', name: '붉어지는 등불', text: '노란 등불이 조금씩 붉은빛으로 변해요.', x: 640, y: 240, rx: 50, ry: 74 },
    { id: 'dollTurn', level: 2, kind: '방향', name: '고개 돌리는 인형', text: '의자에 앉은 인형이 고개를 뒤로 천천히 돌려요.', x: 145, y: 493, rx: 45, ry: 56 },
    { id: 'kingBone', level: 2, kind: '변화', name: '해골 임금님', text: '꼭두각시 임금님의 얼굴이 해골로 변해요.', x: 999, y: 290, rx: 36, ry: 37 },
    { id: 'twinBoy', level: 2, kind: '짝', name: '두 장이 된 소년', text: '소녀의 그림이 오른쪽과 똑같은 소년 그림으로 바뀌어요.', x: 405, y: 461, rx: 73, ry: 80 },
    { id: 'boyNear', level: 2, kind: '이치', name: '다가오는 소년', text: '그림 속 소년이 조금씩 앞으로 다가와요.', x: 823, y: 464, rx: 52, ry: 64 },
    { id: 'horseBack', level: 2, kind: '방향', name: '뒤돌아선 목마', text: '목마가 어느새 왼쪽을 보고 서 있어요.', x: 399, y: 573, rx: 132, ry: 126 },
    { id: 'lanternSwing', level: 2, kind: '이치', name: '크게 흔들리는 등', text: '바람도 없는데 천장의 등이 크게 흔들려요.', x: 640, y: 232, rx: 70, ry: 80 },
    { id: 'catArch', level: 2, kind: '변화', name: '등을 세운 고양이', text: '고양이가 일어나 등을 세우고 꼬리를 치켜들어요.', x: 937, y: 539, rx: 67, ry: 66 },
    { id: 'rabbit', level: 2, kind: '변화', name: '토끼가 된 고양이', text: '까만 고양이가 하얀 토끼로 바뀌어요.', x: 937, y: 556, rx: 67, ry: 48 },
    { id: 'owlCat', level: 2, kind: '변화', name: '들보 위의 고양이', text: '올빼미가 있던 들보에서 고양이가 자고 있어요.', x: 421, y: 94, rx: 58, ry: 59 },
    { id: 'owlTwin', level: 2, kind: '짝', name: '두 마리 올빼미', text: '들보 오른쪽에 똑같은 올빼미가 앉아 있어요.', x: 887, y: 92, rx: 46, ry: 57 },
    { id: 'bat', level: 2, kind: '변화', name: '매달린 박쥐', text: '들보 밑에 박쥐 한 마리가 거꾸로 매달려 있어요.', x: 841, y: 203, rx: 36, ry: 71 },
    { id: 'fallen', level: 2, kind: '변화', name: '쓰러진 병정', text: '창턱에 서 있던 병정들이 모두 쓰러져요.', x: 657, y: 414, rx: 60, ry: 36 },
    { id: 'bearTeeth', level: 2, kind: '변화', name: '이가 난 곰 인형', text: '곰 인형의 눈이 붉어지고 뾰족한 이가 나요.', x: 735, y: 417, rx: 36, ry: 36 },
    { id: 'sackEyes', level: 2, kind: '변화', name: '자루 속의 눈', text: '감자 자루 속 어둠에서 두 눈이 빛나요.', x: 1074, y: 527, rx: 40, ry: 36 },
    { id: 'windowFace', level: 2, kind: '변화', name: '창밖의 얼굴', text: '곰 인형 뒤 유리창에 희미한 얼굴이 떠올라요.', x: 719, y: 383, rx: 36, ry: 43 },
    { id: 'booksFloat', level: 2, kind: '이치', name: '떠오르는 책', text: '가방 위의 책이 한 권씩 둥실 떠올라요.', x: 637, y: 543, rx: 56, ry: 82 },
    { id: 'bustHat', level: 2, kind: '변화', name: '모자 쓴 조각상', text: '조각상이 어느새 까만 모자를 쓰고 있어요.', x: 912, y: 289, rx: 42, ry: 38 },
    { id: 'ballEye', level: 2, kind: '변화', name: '눈알이 된 공', text: '빨간 공이 커다란 눈알로 바뀌어요.', x: 520, y: 677, rx: 36, ry: 36 },
    { id: 'ballRoll', level: 2, kind: '이치', name: '혼자 구르는 공', text: '빨간 공이 목마 앞으로 혼자 굴러가요.', x: 429, y: 681, rx: 126, ry: 40 },
    { id: 'rain', level: 2, kind: '방향', name: '거꾸로 내리는 비', text: '창밖의 비가 서서히 하늘로 올라가요.', x: 640, y: 290, rx: 96, ry: 150 },
    { id: 'mouse', level: 2, kind: '변화', name: '다락의 생쥐', text: '생쥐가 마루를 끝에서 끝까지 달려가요.', x: 640, y: 696, rx: 620, ry: 36, at: [2.4, 7.4], always: true },
    { id: 'wallWord', level: 2, kind: '변화', name: '벽의 글씨', text: '왼쪽 돌벽에 ‘돌아봐’라는 글씨가 새겨져요.', x: 149, y: 396, rx: 62, ry: 36 },
    { id: 'bearBack', level: 3, kind: '방향', name: '돌아앉은 곰 인형', text: '곰 인형이 어느새 창밖을 보고 앉아 있어요.', x: 733, y: 417, rx: 36, ry: 36 },
    { id: 'four', level: 3, kind: '변화', name: '넷이 된 병정', text: '다섯이던 병정 가운데 가운데 하나가 사라져요.', x: 661, y: 414, rx: 36, ry: 36 },
    { id: 'rungGone', level: 3, kind: '변화', name: '빠진 사다리 칸', text: '사다리의 발판 하나가 사라져요.', x: 305, y: 328, rx: 36, ry: 36 },
    { id: 'sunCry', level: 3, kind: '변화', name: '우는 해', text: '칠판에 그린 웃는 해가 눈물을 흘려요.', x: 499, y: 487, rx: 36, ry: 36 },
    { id: 'skullBooks', level: 3, kind: '변화', name: '책 위의 해골', text: '쌓아 둔 책 위에 작은 해골이 놓여 있어요.', x: 639, y: 551, rx: 36, ry: 36 },
    { id: 'spider', level: 3, kind: '변화', name: '거미줄의 주인', text: '왼쪽 거미줄에 까만 거미가 나타나요.', x: 377, y: 295, rx: 39, ry: 44 },
    { id: 'owlGone', level: 3, kind: '변화', name: '떠난 올빼미', text: '들보 위 올빼미가 조금씩 사라져요.', x: 406, y: 92, rx: 43, ry: 57 },
    { id: 'blocksGone', level: 3, kind: '변화', name: '사라진 나무토막', text: '쌓아 둔 글자 나무토막이 조금씩 사라져요.', x: 794, y: 676, rx: 59, ry: 49 },
    { id: 'gramPlay', level: 3, kind: '이치', name: '혼자 도는 축음기', text: '아무도 틀지 않은 축음기의 음반이 돌아가요.', x: 1162, y: 506, rx: 56, ry: 36 },
    { id: 'catFlip', level: 3, kind: '방향', name: '돌아누운 고양이', text: '고양이가 어느새 반대쪽을 보고 누워 있어요.', x: 937, y: 558, rx: 68, ry: 43 },
    { id: 'bustSmile', level: 3, kind: '변화', name: '웃는 조각상', text: '조각상이 앞을 보며 빙긋 웃어요.', x: 923, y: 337, rx: 54, ry: 73 },
    { id: 'underHand', level: 3, kind: '변화', name: '의자 밑의 손', text: '천 자락 밑에서 작은 손이 나와 있어요.', x: 919, y: 689, rx: 36, ry: 36 },
    { id: 'moonEye', level: 3, kind: '변화', name: '달이 된 눈', text: '창문 위쪽의 달이 노란 눈으로 바뀌어요.', x: 694, y: 182, rx: 36, ry: 39 },
    { id: 'palm', level: 3, kind: '변화', name: '창문의 손자국', text: '왼쪽 유리창에 손자국이 떠올라요.', x: 573, y: 330, rx: 36, ry: 36 },
  ],
  loops: [
    { clip: 'rain', pan: 0, volume: 0.3 },
    { clip: 'wind', pan: 0, volume: 0.16 },
    { clip: 'waltz', pan: 0.75, volume: 0.42, only: 'gramPlay' },
  ],
  cues: [
    { clip: 'creak', pan: -0.7, volume: 0.32, only: 'chairRock', at: [1.2, 3.7, 6.2, 8.7] },
    { clip: 'creak', pan: 0, volume: 0.3, only: 'lanternSwing', at: [1.6, 4.1, 6.6, 9.1] },
    { clip: 'creak', pan: 0, volume: 0.3, only: 'trunkHand', at: [2, 6.4] },
    { clip: 'mouse', pan: -0.4, volume: 0.24, only: 'mouse', at: [2.7] },
    { clip: 'drip', pan: -0.4, volume: 0.24, at: [1.1, 4.45, 7.8] },
    { clip: 'thunder', pan: 0, volume: 0.46, at: [7.05] },
  ],
  /** 한 장면을 그린다. 돌려주는 것은 일렁이는 불빛들 [x, y, 반지름, 세기, 빛깔] */
  flow(s) {
    const { t, k, wave } = s;
    s.rain([[534, 90, 212, 346, 0.4, 1 - 2 * k('rain')]], 1 - 0.5 * k('windowFace'));
    // 떼어 그린 물건들은 저마다 이상해질 때 이상한 그림에 자리를 내준다
    const swing = k('lanternSwing'),
      sway = swing ? 0.3 * swing * wave(4) : 0.028 * wave(2, 0.8);
    if (swing) s.put('swing', 7 + 7 * swing * wave(4));
    else s.put('lamp', 4 + 4 * wave(2, 0.8));
    if (!['kingGone', 'kingBone'].some(k)) s.put('king', 3 + 3 * wave(2, 2.4));
    if (!k('owlCat') && !k('owlGone')) {
      if (t % 5 > 4.82 || (t > 2.2 && t < 2.34)) s.put('owl', 0);
      else if (t > 5.4 && t < 7.4) s.put('owl', 1);
    }
    if (!['catSit', 'catArch', 'catGone', 'catFlip', 'rabbit', 'sheetMan'].some(k)) {
      const breath = wave(3);
      if (Math.abs(breath) > 0.4) s.put('breath', breath > 0 ? 1 : 0);
    }
    const rock = k('chairRock');
    if (rock) s.put('rock', 4 + 4 * rock * wave(4));
    s.odds();
    const play = k('gramPlay');
    if (play) s.put('record', t * 9 * play);
    // 지붕에서 새는 빗물. 떨어진 자리에 작게 튄다
    const drop = ((t + 2.25) % 3.35) / 0.62;
    if (drop < 1) s.speck(512, 176 + 438 * drop * drop, [0.7, 0.82, 0.92], 0.95, 1, 4);
    else if (drop < 1.5) for (const d of [-1, 0.2, 1]) s.speck(512 + d * 16 * (drop - 1), 612 - 34 * (drop - 1) * (1.5 - drop) * 4, [0.7, 0.82, 0.92], 1.4 - drop * 0.8, 1, 1);
    // 화면 왼쪽에서 들어와 오른쪽으로 나가는 생쥐
    const run = (t - 2.4) / 5;
    if (k('mouse') && run > 0 && run < 1) s.bug(Math.floor(t * 13) % 4, -26 + 1332 * run, 683 + 1.4 * Math.sin(t * 38), 0, 1, -1);
    // 등불을 맴도는 나방
    const o = (t / 10) * Math.PI * 4 + 0.7 * wave(1);
    s.bug(5, 640 + 52 * Math.cos(o) - 130 * sway, 232 + 24 * Math.sin(o) + 5 * wave(7), -0.5 * Math.cos(o), 1, 0.35 + 0.65 * Math.abs(wave(37)));
    s.dust([[540, 160, 200, 460, [0.13, 0.12, 0.09]], [180, 260, 260, 300, [0.1, 0.08, 0.05]], [880, 260, 260, 300, [0.1, 0.08, 0.05]]], 30);
    const hue = k('lampRed');
    return [
      [640 - 140 * sway, 240, 420, 0.5 * wave(9) + 0.3 * wave(17, 1), [0.11, 0.085, 0.045]],
      [640, 240, 460, hue, [0.18, -0.34, -0.42]],
    ];
  },
};
