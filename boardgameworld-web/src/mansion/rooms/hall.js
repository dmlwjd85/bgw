import art from './hall.art.js';

/** 둘째 방 · 비바람 치는 현관 홀. 좌표는 원화 1280×720 기준. 항목 설명은 dining.js와 같다. */
export const hall = {
  id: 'hall',
  art,
  name: '현관 홀',
  diary: '계단 밑에서 찾은 쪽지',
  story: [
    '하나, 둘, 셋… 열까지 세고 찾으러 와.',
    '비를 맞고 돌아왔는데 아무도 우리를 못 봤어. 그래서 계속 숨어 있었어.',
    '동생은 계단 위에, 나는 커튼 뒤에. 인형이 망을 봐 줘.',
    '외투 아저씨가 그랬어. 손님이 우리를 찾아내면 숨바꼭질이 끝난대.',
    '찾았다! 이제 저녁 먹으러 식당에 갈게.',
  ],
  oddities: [
    { id: 'deer', level: 1, kind: '변화', name: '돌아보는 사슴', text: '벽에 걸린 사슴이 아주 천천히 고개를 돌려 우리를 봐요.', x: 124, y: 150, rx: 96, ry: 122 },
    { id: 'doll', level: 1, kind: '변화', name: '사라지는 인형', text: '흔들의자에 앉은 인형이 조금씩 옅어져 사라져요.', x: 238, y: 545, rx: 84, ry: 72 },
    { id: 'girl', level: 1, kind: '변화', name: '소녀가 나간 그림', text: '왼쪽 그림에서 소녀가 조금씩 옅어지고 의자만 남아요.', x: 464, y: 316, rx: 64, ry: 78 },
    { id: 'landing', level: 1, kind: '변화', name: '계단 위의 아이', text: '계단 위 어두운 문에서 하얀 아이가 조금씩 다가와요.', x: 626, y: 305, rx: 52, ry: 86 },
    { id: 'sheet', level: 1, kind: '변화', name: '천 아래 앉은 손님', text: '빈 의자를 덮은 천이 조금씩 부풀어 사람 모양이 돼요.', x: 968, y: 545, rx: 108, ry: 132 },
    { id: 'rocking', level: 1, kind: '이치', name: '혼자 흔들리는 의자', text: '아무도 밀지 않았는데 흔들의자가 점점 크게 흔들려요.', x: 238, y: 570, rx: 104, ry: 126, frame: (s, k, n) => 1 + Math.round(((k * s.wave(4) + 1) / 2) * (n - 2)) },
    { id: 'lantern', level: 1, kind: '이치', name: '기울어지는 등불', text: '바람에 흔들리던 등불이 조금씩 기울더니 그대로 멈춰요.', x: 616, y: 128, rx: 64, ry: 90, frame: (s, k, n) => Math.round(k * (n - 1)) },
    { id: 'neck', level: 2, kind: '변화', name: '뒤로 도는 인형', text: '인형의 머리만 아주 천천히 뒤로 돌아가요.', x: 216, y: 508, rx: 56, ry: 56 },
    { id: 'coat', level: 2, kind: '변화', name: '모자를 쓴 외투', text: '걸려 있던 모자가 어느새 외투 위로 옮겨 가고 눈이 빛나요.', x: 92, y: 345, rx: 88, ry: 76 },
    { id: 'boy', level: 2, kind: '변화', name: '돌아앉는 소년', text: '오른쪽 그림 속 소년이 조금씩 등을 돌리고 앉아요.', x: 822, y: 316, rx: 64, ry: 78 },
    { id: 'ball', level: 2, kind: '변화', name: '계단의 빨간 공', text: '없던 공이 계단 위에 조금씩 생겨나요.', x: 709, y: 492, rx: 44, ry: 44 },
    { id: 'record', level: 2, kind: '이치', name: '저절로 도는 음반', text: '아무도 틀지 않은 축음기에서 낡은 왈츠가 점점 크게 들려요.', x: 1144, y: 480, rx: 72, ry: 96 },
    { id: 'steps', level: 2, kind: '변화', name: '젖은 발자국', text: '물웅덩이에서 작은 발자국이 하나씩 걸어 나와요.', x: 572, y: 646, rx: 90, ry: 72 },
    { id: 'gate', level: 2, kind: '변화', name: '대문 앞의 손님', text: '바깥 대문 앞에 등불을 든 누군가가 조금씩 나타나요.', x: 233, y: 418, rx: 44, ry: 50 },
    { id: 'shadow', level: 2, kind: '변화', name: '주인 없는 그림자', text: '벽에 아이 그림자가 조금씩 짙어져요.', x: 844, y: 482, rx: 42, ry: 58 },
    { id: 'fingers', level: 3, kind: '변화', name: '문 뒤의 손가락', text: '열린 문 뒤에서 하얀 손가락이 아주 천천히 나와요.', x: 389, y: 402, rx: 36, ry: 46 },
    { id: 'puddle', level: 3, kind: '짝', name: '물에 비친 여인', text: '아무도 없는데 물웅덩이에 거꾸로 선 사람이 조금씩 비쳐요.', x: 712, y: 652, rx: 88, ry: 44 },
    { id: 'face', level: 3, kind: '변화', name: '창밖의 얼굴', text: '깨진 창 너머에서 하얀 얼굴이 조금씩 떠올라요.', x: 1140, y: 346, rx: 42, ry: 62 },
    { id: 'drop', level: 3, kind: '방향', name: '거슬러 오르는 물방울', text: '물방울이 웅덩이에서 천장으로 올라가요.', x: 716, y: 440, rx: 42, ry: 260, always: true },
    { id: 'moth', level: 3, kind: '방향', name: '거꾸로 도는 나방', text: '등불 주위를 돌던 나방이 뒤로 날아요.', x: 640, y: 148, rx: 86, ry: 72, always: true },
    { id: 'deerGone', level: 1, kind: '변화', name: '사라지는 사슴', text: '벽에 걸린 사슴이 조금씩 옅어져 사라져요.', x: 114, y: 150, rx: 104, ry: 126 },
    { id: 'dollStairs', level: 1, kind: '짝', name: '계단에 앉은 인형', text: '흔들의자의 인형과 똑같은 인형이 계단에 나타나요.', x: 606, y: 440, rx: 50, ry: 48 },
    { id: 'dollBig', level: 1, kind: '변화', name: '커지는 인형', text: '흔들의자의 인형이 조금씩 커져요.', x: 236, y: 520, rx: 104, ry: 104 },
    { id: 'catNap', level: 1, kind: '변화', name: '낮잠 자는 고양이', text: '천을 덮은 의자 위에 식당의 고양이가 와서 자요.', x: 940, y: 566, rx: 62, ry: 46 },
    { id: 'landingLit', level: 1, kind: '변화', name: '불이 켜지는 방', text: '계단 위 어두운 방이 조금씩 환해져요.', x: 624, y: 298, rx: 42, ry: 84 },
    { id: 'lanternBlue', level: 1, kind: '변화', name: '파란 등불', text: '노란 등불이 조금씩 파랗게 변해요.', x: 640, y: 128, rx: 64, ry: 86 },
    { id: 'lanternOut', level: 1, kind: '변화', name: '꺼지는 등불', text: '등불이 조금씩 어두워지다 꺼져요.', x: 640, y: 128, rx: 64, ry: 86 },
    { id: 'dollEyes', level: 2, kind: '변화', name: '인형의 붉은 눈', text: '인형의 눈이 조금씩 붉게 빛나요.', x: 222, y: 508, rx: 42, ry: 42 },
    { id: 'boyTwin', level: 2, kind: '짝', name: '똑같아진 그림', text: '소년의 그림이 어느새 소녀의 그림으로 바뀌었어요.', x: 822, y: 316, rx: 64, ry: 78 },
    { id: 'boyNear', level: 2, kind: '변화', name: '다가오는 소년', text: '그림 속 소년이 조금씩 이쪽으로 다가와요.', x: 822, y: 316, rx: 64, ry: 78 },
    { id: 'boyHat', level: 2, kind: '변화', name: '모자를 쓴 소년', text: '소년의 머리에 검은 모자가 내려앉아요.', x: 822, y: 272, rx: 48, ry: 46 },
    { id: 'girlTilt', level: 2, kind: '이치', name: '기울어지는 그림', text: '소녀의 액자가 조금씩 한쪽으로 기울어요.', x: 465, y: 318, rx: 82, ry: 92 },
    { id: 'landingEyes', level: 2, kind: '변화', name: '어둠 속의 눈', text: '계단 위 어두운 문에서 붉은 눈이 하나씩 떠요.', x: 622, y: 306, rx: 42, ry: 76 },
    { id: 'sheetHands', level: 2, kind: '변화', name: '천 위의 손자국', text: '하얀 천에 검은 손자국이 하나씩 찍혀요.', x: 966, y: 540, rx: 100, ry: 116 },
    { id: 'hornEye', level: 2, kind: '변화', name: '나팔 속의 눈', text: '축음기 나팔 안에서 커다란 눈이 떠요.', x: 1132, y: 438, rx: 44, ry: 48 },
    { id: 'leafBack', level: 2, kind: '방향', name: '거슬러 구르는 낙엽', text: '문에서 들어오던 낙엽이 거꾸로 문 쪽으로 굴러가요.', x: 530, y: 586, rx: 250, ry: 58, at: [2, 6.6], always: true },
    { id: 'puddleBig', level: 2, kind: '변화', name: '넓어지는 물웅덩이', text: '물웅덩이가 조금씩 넓어져요.', x: 716, y: 654, rx: 136, ry: 58 },
    { id: 'sheetSpider', level: 2, kind: '변화', name: '천 위의 거미', text: '의자를 덮은 하얀 천 위에서 거미가 자라나요.', x: 984, y: 478, rx: 50, ry: 50 },
    { id: 'wallWord', level: 2, kind: '변화', name: '벽의 글씨', text: '벽에 ‘여기 있어’라는 글씨가 서서히 새겨져요.', x: 800, y: 209, rx: 72, ry: 38 },
    { id: 'deerFlip', level: 2, kind: '방향', name: '반대쪽을 보는 사슴', text: '사슴이 어느새 벽 쪽을 보고 있어요.', x: 114, y: 150, rx: 104, ry: 126 },
    { id: 'mouse', level: 2, kind: '변화', name: '현관의 생쥐', text: '식당에 있던 생쥐가 현관을 가로질러 의자 밑으로 들어가요.', x: 640, y: 700, rx: 240, ry: 40, at: [3, 5.2], always: true },
    { id: 'girlFlip', level: 3, kind: '방향', name: '돌아앉은 소녀', text: '소녀가 어느새 반대쪽을 보고 앉아 있어요.', x: 464, y: 316, rx: 64, ry: 78 },
    { id: 'hatGone', level: 3, kind: '변화', name: '사라지는 모자', text: '외투걸이에 걸린 모자가 조금씩 사라져요.', x: 150, y: 336, rx: 44, ry: 48 },
    { id: 'treeEyes', level: 3, kind: '변화', name: '나무의 눈', text: '문밖 검은 나무가 노란 눈을 떠요.', x: 256, y: 334, rx: 38, ry: 40 },
    { id: 'ink', level: 3, kind: '변화', name: '검게 물드는 웅덩이', text: '맑은 물웅덩이가 조금씩 검어져요.', x: 716, y: 653, rx: 104, ry: 42 },
    { id: 'wallCrack', level: 3, kind: '변화', name: '자라는 금', text: '소녀의 그림 위쪽 벽에 금이 조금씩 뻗어요.', x: 516, y: 196, rx: 76, ry: 54 },
    { id: 'brickEye', level: 3, kind: '변화', name: '벽돌 사이의 눈', text: '드러난 벽돌 하나가 빠지고 그 안에서 눈이 떠요.', x: 1250, y: 293, rx: 40, ry: 40 },
    { id: 'tile', level: 3, kind: '짝', name: '붉은 타일', text: '물웅덩이 앞 검은 타일 하나가 붉어져요.', x: 694, y: 700, rx: 58, ry: 36 },
    { id: 'scratch', level: 3, kind: '변화', name: '문의 손톱자국', text: '열린 문에 긴 손톱자국이 조금씩 그어져요.', x: 342, y: 400, rx: 42, ry: 62 },
    { id: 'postEye', level: 3, kind: '변화', name: '기둥 위의 눈알', text: '왼쪽 계단 기둥의 둥근 장식이 눈알로 바뀌어요.', x: 505, y: 411, rx: 36, ry: 38 },
  ],
  loops: [
    { clip: 'rain', pan: -0.6, volume: 0.36 },
    { clip: 'wind', pan: 0.2, volume: 0.24 },
    { clip: 'waltz', pan: 0.75, volume: 0.42, only: 'record' },
  ],
  cues: [
    { clip: 'drip', pan: 0.15, volume: 0.4, not: 'drop', at: [2.75, 7.75] },
    { clip: 'creak', pan: -0.65, volume: 0.34, only: 'rocking', at: [0.6, 3.1, 5.6, 8.1] },
    { clip: 'thunder', pan: -0.4, volume: 0.5, at: [7.05] },
  ],
  /** 한 장면을 그린다. 돌려주는 것은 일렁이는 불빛들 [x, y, 반지름, 세기, 빛깔] */
  flow(s) {
    const { t, k, wave, hash } = s;
    const blow = 0.6 * wave(2) + 0.4 * wave(3, 1); // 집 안을 지나는 바람
    const branch = Math.round(2 * Math.max(-1, Math.min(1, blow + 0.35 * wave(9))));
    if (branch) s.put('tree', branch < 0 ? branch + 2 : branch + 1);
    s.rain([
      [202, 240, 62, 305, 0.8],
      [1064, 128, 104, 342, 0.4],
    ], 1 - 0.7 * k('face'));
    s.put('curtainL', t * 2.4);
    s.put('curtainR', t * 2.4);
    // 바람에 굴러 들어오는 낙엽 한 장
    const roll = k('leafBack') ? 1 - (t - 2) / 4.6 : (t - 2) / 4.6;
    if (roll > 0 && roll < 1) s.bug(6, 296 + 470 * roll + 22 * Math.sin(roll * 15), 566 + 66 * roll - 24 * Math.abs(Math.sin(roll * 12)) * (1 - roll), roll * 19, 1, 0.35 + 0.65 * Math.abs(Math.cos(roll * 21)));
    if (k('record')) s.put('disc', s.run('disc', k('record')) * 11);
    const blue = k('lanternBlue'),
      out = k('lanternOut');
    if (!k('lantern')) s.put('lantern', 3 + 3 * Math.max(-1, Math.min(1, 0.75 * wave(2) + 0.25 * wave(3, 1))));
    s.odds();
    const web = k('sheetSpider');
    if (web > 0.04) s.bug(7, 984, 478, 0.1 * wave(2), 0.12 + 0.75 * web);
    // 바닥을 가로질러 천 덮은 의자 밑으로 들어가는 생쥐
    const run = (t - 3) / 2.2;
    if (k('mouse') && run > 0 && run < 1) {
      s.bug(Math.floor(t * 13) % 4, 380 + 540 * run, 742 - 88 * run + 1.4 * Math.sin(t * 38), 0, 1, -1);
      s.put('sheet_', 0);
    }
    // 등불을 맴도는 나방
    const tilt = k('lantern') ? 0.2 * k('lantern') : 0.036 * wave(2) + 0.012 * wave(3, 1),
      lamp = [640 + 156 * Math.sin(tilt), -14 + 156 * Math.cos(tilt)],
      way = k('moth') ? -1 : 1,
      o = way * ((t / 10) * Math.PI * 4 + 0.7 * wave(1));
    if (Math.sin(o) > -0.4) s.bug(5, lamp[0] + 50 * Math.cos(o), lamp[1] + 24 * Math.sin(o) + 5 * wave(7), -0.5 * Math.cos(o) + (k('moth') ? Math.PI : 0), 1, 0.35 + 0.65 * Math.abs(wave(37)));
    // 천장에서 물웅덩이로 떨어지는 물방울과 물결. 거꾸로일 때는 물결이 모였다가 방울이 솟는다
    const up = !!k('drop'),
      beat = (t + 2.2) % 5,
      fall = up ? 1 - beat / 1.5 : (beat - 4.35) / 0.65;
    if (fall > 0 && fall < 1) s.speck(715, 60 + 590 * (up ? fall : fall * fall), [0.55, 0.68, 0.78], 1, 1, up ? 4 : Math.round(3 + 5 * fall));
    const age = up ? 5 - beat : beat;
    if (age < 2.6)
      for (let ring = 0; ring < 2; ring++) {
        const r = age * 46 - ring * 15;
        if (r > 2) for (let i = 0; i < 44; i++) {
          const a = (i / 44) * Math.PI * 2, x = r * Math.cos(a), y = r * Math.sin(a) * 0.27;
          if (Math.hypot(x / 94, y / 23) < 1) s.speck(716 + x, 653 + y, [0.3, 0.36, 0.42], (0.75 - ring * 0.25) * Math.exp(-age * 1.1));
        }
      }
    s.dust([[840, 60, 220, 300, [0.12, 0.15, 0.19]], [520, 60, 240, 300, [0.15, 0.11, 0.05]], [260, 420, 700, 240, [0.07, 0.08, 0.09]]], 26);
    const wick = 0.5 * wave(9) + 0.3 * wave(17, 1) + 0.2 * wave(29);
    return [
      [lamp[0], lamp[1], 430, 0.55 * wick * (1 - out), [0.24, 0.17, 0.07]],
      blue ? [640, 142, 520, blue, [-0.5, -0.12, 0.55]] : [640, 142, 560, out, [-0.74, -0.68, -0.52]],
      [lamp[0], lamp[1], 90, 0.5 + 0.5 * wick, [0.12, 0.08, 0.03]],
    ];
  },
};
