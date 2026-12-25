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
    const roll = (t - 2) / 4.6;
    if (roll > 0 && roll < 1) s.bug(6, 296 + 470 * roll + 22 * Math.sin(roll * 15), 566 + 66 * roll - 24 * Math.abs(Math.sin(roll * 12)) * (1 - roll), roll * 19, 1, 0.35 + 0.65 * Math.abs(Math.cos(roll * 21)));
    if (k('record')) s.put('disc', s.run('disc', k('record')) * 11);
    if (!k('lantern')) s.put('lantern', 3 + 3 * Math.max(-1, Math.min(1, 0.75 * wave(2) + 0.25 * wave(3, 1))));
    s.odds();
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
      [lamp[0], lamp[1], 430, 0.55 * wick, [0.24, 0.17, 0.07]],
      [lamp[0], lamp[1], 90, 0.5 + 0.5 * wick, [0.12, 0.08, 0.03]],
    ];
  },
};
