import art from './greenhouse.art.js';

/** 열째 방 · 온실. 좌표는 원화 1280×720 기준. 항목 설명은 dining.js와 같다. */
export const greenhouse = {
  id: 'greenhouse',
  art,
  name: '온실',
  diary: '화분 밑에 묻힌 종이',
  story: [
    '정원사는 그만두었다. 물을 주지 않아도 저절로 자란다고 했다.',
    '욕조를 옮겨다 연못으로 쓴다. 물고기는 한 마리만 남았다.',
    '갑옷은 분명히 창밖을 보게 세워 두었다. 오늘은 욕조를 보고 있다.',
    '까마귀가 사람 말을 배웠다. 아이들 이름만 부른다.',
    '찾았다, 하고 말하면 끝나는 놀이였다. 아무도 그 말을 하지 않았다.',
  ],
  oddities: [
    { id: 'tubWoman', level: 1, kind: '변화', name: '욕조 속의 여인', text: '비어 있던 욕조에 긴 머리 여인이 잠겨 있어요.', x: 587, y: 497, rx: 90, ry: 36 },
    { id: 'tubHands', level: 1, kind: '변화', name: '욕조를 잡은 두 손', text: '물속에서 나온 두 손이 욕조 가장자리를 붙잡아요.', x: 615, y: 518, rx: 82, ry: 36 },
    { id: 'trap', level: 1, kind: '변화', name: '이빨 난 화분', text: '왼쪽 앞 고사리가 이빨을 드러낸 식충 식물로 변해요.', x: 114, y: 576, rx: 120, ry: 143 },
    { id: 'crowFly', level: 1, kind: '변화', name: '날개를 편 까마귀', text: '새장 속 까마귀가 날개를 펴고 울어요.', x: 176, y: 240, rx: 64, ry: 61 },
    { id: 'catSit', level: 1, kind: '변화', name: '일어나 앉은 고양이', text: '자던 고양이가 의자에 앉아 우리를 봐요.', x: 425, y: 561, rx: 62, ry: 60 },
    { id: 'catGone', level: 1, kind: '변화', name: '사라지는 고양이', text: '의자 위의 고양이가 조금씩 옅어지다 사라져요.', x: 425, y: 577, rx: 62, ry: 39 },
    { id: 'roseWilt', level: 1, kind: '변화', name: '시든 장미', text: '빨간 장미가 까맣게 시들어 고개를 숙여요.', x: 252, y: 452, rx: 52, ry: 73 },
    { id: 'jack', level: 1, kind: '변화', name: '웃는 호박', text: '가장 큰 호박에 불 켜진 얼굴이 생겨요.', x: 961, y: 622, rx: 45, ry: 36 },
    { id: 'armorGone', level: 1, kind: '변화', name: '사라진 갑옷', text: '창을 든 갑옷이 조금씩 사라져요.', x: 1082, y: 493, rx: 104, ry: 215 },
    { id: 'windowRise', level: 1, kind: '변화', name: '창 아래에서 올라오는 노인', text: '가운데 창 아래에서 창백한 노인이 손을 들고 올라와요.', x: 590, y: 331, rx: 40, ry: 81 },
    { id: 'fernGrow', level: 1, kind: '이치', name: '자라나는 고사리', text: '왼쪽 기둥 위 고사리가 창을 가릴 만큼 자라요.', x: 393, y: 317, rx: 162, ry: 162 },
    { id: 'tubFloat', level: 1, kind: '이치', name: '떠오르는 욕조', text: '물이 가득 찬 욕조가 바닥에서 둥실 떠올라요.', x: 638, y: 504, rx: 206, ry: 155 },
    { id: 'candlesOut', level: 1, kind: '변화', name: '꺼진 촛불', text: '샹들리에의 촛불이 모두 꺼져 어두워져요.', x: 641, y: 155, rx: 207, ry: 162 },
    { id: 'ghost', level: 1, kind: '변화', name: '두건 쓴 유령', text: '오른쪽 기둥 앞에 두건 쓴 하얀 유령이 서 있어요.', x: 807, y: 504, rx: 58, ry: 106 },
    { id: 'catArch', level: 2, kind: '변화', name: '등을 세운 고양이', text: '고양이가 일어나 등을 세우고 꼬리를 치켜들어요.', x: 425, y: 563, rx: 62, ry: 58 },
    { id: 'pillarSliced', level: 2, kind: '이치', name: '어긋난 기둥', text: '왼쪽 화분을 받친 기둥이 토막토막 어긋났는데 무너지지 않아요.', x: 382, y: 514, rx: 36, ry: 61 },
    { id: 'rabbit', level: 2, kind: '변화', name: '토끼가 된 고양이', text: '까만 고양이가 하얀 토끼로 바뀌어요.', x: 425, y: 574, rx: 62, ry: 43 },
    { id: 'crowGone', level: 2, kind: '변화', name: '빈 새장', text: '새장 속의 까마귀가 사라져요.', x: 172, y: 240, rx: 56, ry: 61 },
    { id: 'armorFace', level: 2, kind: '방향', name: '고개 돌린 갑옷', text: '옆을 보던 갑옷이 고개를 돌려 앞을 봐요.', x: 1103, y: 371, rx: 37, ry: 37 },
    { id: 'pillarGrip', level: 2, kind: '변화', name: '기둥 뒤의 손가락', text: '오른쪽 화분 기둥 뒤에서 젖은 손가락이 하나씩 나와요.', x: 900, y: 512, rx: 36, ry: 38 },
    { id: 'windowLady', level: 2, kind: '변화', name: '창밖의 하얀 여인', text: '가운데 창밖에서 하얀 여인이 들여다봐요.', x: 693, y: 313, rx: 51, ry: 75 },
    { id: 'roofTentacle', level: 2, kind: '변화', name: '지붕에서 내려오는 다리', text: '유리 지붕에서 빨판 달린 초록 다리가 조금씩 내려와요.', x: 430, y: 224, rx: 36, ry: 102 },
    { id: 'bats', level: 2, kind: '변화', name: '매달린 박쥐 세 마리', text: '왼쪽 창 위에 박쥐가 거꾸로 매달려 있어요.', x: 491, y: 137, rx: 70, ry: 75 },
    { id: 'skullPumpkin', level: 2, kind: '변화', name: '해골이 된 호박', text: '가장 작은 호박이 해골로 바뀌어요.', x: 988, y: 670, rx: 41, ry: 39 },
    { id: 'pumpkinRoll', level: 2, kind: '이치', name: '혼자 구르는 호박', text: '왼쪽 호박이 욕조 앞으로 혼자 굴러가요.', x: 806, y: 669, rx: 149, ry: 52 },
    { id: 'duck', level: 2, kind: '변화', name: '욕조의 오리', text: '욕조 물에 노란 장난감 오리가 떠 있어요.', x: 715, y: 504, rx: 36, ry: 36 },
    { id: 'tubArm', level: 2, kind: '변화', name: '물에서 나온 촉수', text: '욕조 물에서 초록 촉수가 구부러져 나와요.', x: 633, y: 497, rx: 49, ry: 36 },
    { id: 'underHand', level: 2, kind: '변화', name: '욕조 밑의 손', text: '욕조 밑 어둠에서 작은 손이 나와 있어요.', x: 598, y: 633, rx: 36, ry: 36 },
    { id: 'steps', level: 2, kind: '변화', name: '젖은 발자국', text: '욕조에서 오른쪽으로 맨발 자국이 찍혀요.', x: 750, y: 681, rx: 107, ry: 43 },
    { id: 'fernDead', level: 2, kind: '변화', name: '말라 버린 고사리', text: '오른쪽 기둥 위 고사리가 누렇게 말라요.', x: 894, y: 364, rx: 78, ry: 57 },
    { id: 'stoolGone', level: 2, kind: '이치', name: '의자 없이 자는 고양이', text: '의자가 사라졌는데 고양이는 그대로 떠서 자요.', x: 424, y: 654, rx: 69, ry: 67 },
    { id: 'chandSwing', level: 2, kind: '이치', name: '흔들리는 샹들리에', text: '바람도 없는데 샹들리에가 크게 흔들려요.', x: 640, y: 118, rx: 122, ry: 90 },
    { id: 'rain', level: 2, kind: '방향', name: '거꾸로 내리는 비', text: '유리 밖의 비가 서서히 하늘로 올라가요.', x: 640, y: 300, rx: 130, ry: 150 },
    { id: 'mouse', level: 2, kind: '변화', name: '온실의 생쥐', text: '생쥐가 타일 바닥을 끝에서 끝까지 달려가요.', x: 640, y: 696, rx: 620, ry: 36, at: [2.4, 7.4], always: true },
    { id: 'glassWord', level: 2, kind: '변화', name: '유리창의 글씨', text: '가운데 창에 ‘도와줘’라는 글씨가 떠올라요.', x: 617, y: 290, rx: 74, ry: 36 },
    { id: 'owl', level: 2, kind: '변화', name: '투구 위의 올빼미', text: '갑옷의 투구 위에 올빼미가 앉아 있어요.', x: 1095, y: 315, rx: 36, ry: 41 },
    { id: 'frog', level: 3, kind: '변화', name: '욕조 끝의 개구리', text: '욕조 오른쪽 가장자리에 개구리가 앉아 있어요.', x: 791, y: 503, rx: 36, ry: 36 },
    { id: 'floorWave', level: 3, kind: '이치', name: '굽이치는 바닥', text: '딱딱한 돌바닥이 물결처럼 굽이쳐요.', x: 658, y: 654, rx: 408, ry: 59 },
    { id: 'pumpkinsUp', level: 3, kind: '이치', name: '떠오르는 호박', text: '바닥의 호박 세 개가 하나씩 허공으로 떠올라요.', x: 910, y: 484, rx: 116, ry: 209 },
    { id: 'armorFlip', level: 3, kind: '방향', name: '돌아선 갑옷', text: '갑옷이 어느새 반대쪽을 보고 서 있어요.', x: 1094, y: 493, rx: 116, ry: 215 },
    { id: 'herbGone', level: 3, kind: '변화', name: '사라진 풀 다발', text: '새장 옆에 매달린 풀 다발이 사라져요.', x: 234, y: 170, rx: 36, ry: 79 },
    { id: 'herbBat', level: 3, kind: '변화', name: '박쥐가 된 풀 다발', text: '오른쪽 창 위의 풀 다발이 박쥐로 바뀌어요.', x: 987, y: 205, rx: 42, ry: 93 },
    { id: 'pumpkinGone', level: 3, kind: '변화', name: '사라진 호박', text: '가장 작은 호박이 조금씩 사라져요.', x: 988, y: 677, rx: 45, ry: 36 },
    { id: 'crowTurn', level: 3, kind: '방향', name: '돌아앉은 까마귀', text: '왼쪽을 보던 까마귀가 어느새 오른쪽을 봐요.', x: 176, y: 240, rx: 65, ry: 61 },
    { id: 'candleOne', level: 3, kind: '변화', name: '꺼진 초 하나', text: '샹들리에의 촛불 하나만 꺼져요.', x: 693, y: 92, rx: 36, ry: 36 },
    { id: 'roseWhite', level: 3, kind: '변화', name: '하얘진 장미', text: '빨간 장미가 조금씩 하얗게 바래요.', x: 249, y: 416, rx: 46, ry: 36 },
    { id: 'spearNoodle', level: 3, kind: '이치', name: '휘어진 도끼창', text: '갑옷이 든 쇠 도끼창이 국수처럼 휘어 늘어져요.', x: 1000, y: 374, rx: 44, ry: 74 },
    { id: 'tapGone', level: 3, kind: '변화', name: '사라진 수도꼭지', text: '욕조의 수도꼭지와 샤워기가 사라져요.', x: 648, y: 457, rx: 57, ry: 58 },
    { id: 'sidePress', level: 3, kind: '변화', name: '유리에 붙은 얼굴', text: '오른쪽 유리벽에 할머니가 두 손과 얼굴을 바짝 붙이고 있어요.', x: 1096, y: 300, rx: 36, ry: 38 },
    { id: 'dripUp', level: 3, kind: '방향', name: '올라가는 물방울', text: '욕조에 떨어지던 물방울이 수도꼭지로 올라가요.', x: 640, y: 498, rx: 36, ry: 36, always: true },
  ],
  loops: [
    { clip: 'rain', pan: 0, volume: 0.34 },
    { clip: 'wind', pan: 0, volume: 0.1 },
  ],
  cues: [
    { clip: 'drip', pan: 0, volume: 0.34, at: [0.5, 3, 5.5, 8] },
    { clip: 'creak', pan: 0, volume: 0.3, only: 'chandSwing', at: [1.6, 4.1, 6.6, 9.1] },
    { clip: 'creak', pan: 0.6, volume: 0.3, only: 'armorFace', at: [2, 6.4] },
    { clip: 'mouse', pan: -0.4, volume: 0.24, only: 'mouse', at: [2.7] },
    { clip: 'thunder', pan: 0, volume: 0.5, at: [7.05] },
  ],
  /** 한 장면을 그린다. 돌려주는 것은 일렁이는 불빛들 [x, y, 반지름, 세기, 빛깔] */
  flow(s) {
    const { t, k, wave } = s;
    const way = 1 - 2 * k('rain');
    s.rain([[0, 0, 330, 510, 0.6, way], [950, 0, 330, 510, 0.6, way], [330, 0, 620, 440, 0.4, way]], 1 - 0.4 * k('windowLady'));
    // 떼어 그린 물건들은 저마다 이상해질 때 이상한 그림에 자리를 내준다
    if (!['crowFly', 'crowGone', 'crowTurn'].some(k)) s.put('cage', 4 + 4 * wave(2, 0.4));
    const swing = k('chandSwing');
    if (swing) s.put('chandSwing', 6 + 6 * swing * wave(4));
    const leaf = (name, turn) => {
      const v = 0.6 * wave(2, turn) + 0.4 * wave(5, turn * 2);
      if (Math.abs(v) > 0.2) s.put('sway' + name, v < 0 ? (v < -0.6 ? 0 : 1) : v > 0.6 ? 3 : 2);
    };
    if (!k('fernGrow')) leaf('fernL', 0.4);
    if (!k('fernDead')) leaf('fernR', 1.7);
    if (!k('trap')) leaf('bigL', 2.6);
    if (!['armorFlip', 'armorGone'].some(k)) leaf('bigR', 3.9);
    if (!['catSit', 'catArch', 'catGone', 'rabbit', 'stoolGone'].some(k)) {
      const breath = wave(3);
      if (Math.abs(breath) > 0.4) s.put('breath', breath > 0 ? 1 : 0);
    }
    const still = !['tubWoman', 'tubHands', 'tubFloat', 'tubArm', 'duck'].some(k);
    if (still && !k('tapGone')) s.put('water', t * 3.6);
    if (still) s.put('fish', t * 2);
    s.odds();
    // 수도꼭지에서 떨어지는 물방울. 거꾸로 올라갈 때도 있다
    const v = (t % 2.5) / 0.5,
      up = k('dripUp') > 0.5;
    if (v < 1 && !['tapGone', 'tubFloat'].some(k)) s.speck(639, up ? 510 - 25 * v : 485 + 25 * v * v, [0.8, 0.9, 0.98], 1, 1, 2);
    // 촛불
    const wind = wave(3) * 0.7 + wave(7, 5.7) * 0.3;
    if (!swing)
      for (let i = 0; i < 7; i++) {
        if (k('candlesOut') || (i === 4 && k('candleOne') > 0.5)) continue;
        s.put(`flame${i}`, 3 + 3 * Math.max(-1, Math.min(1, wind + 0.35 * wave(11, i * 1.9))));
      }
    // 화면 왼쪽에서 들어와 오른쪽으로 나가는 생쥐
    const run = (t - 2.4) / 5;
    if (k('mouse') && run > 0 && run < 1) s.bug(Math.floor(t * 13) % 4, -26 + 1332 * run, 683 + 1.4 * Math.sin(t * 38), 0, 1, -1);
    // 촛불을 맴도는 나방
    const o = (t / 10) * Math.PI * 4 + 0.7 * wave(1);
    if (!k('candlesOut')) s.bug(5, 640 + 96 * Math.cos(o), 118 + 34 * Math.sin(o) + 5 * wave(7), -0.5 * Math.cos(o), 1, 0.35 + 0.65 * Math.abs(wave(37)));
    // 풀잎 사이를 떠다니는 반딧불
    for (let i = 0; i < 8; i++) {
      const x = [420, 350, 880, 930, 130, 60, 1180, 1050][i],
        y = [330, 420, 350, 440, 520, 610, 560, 610][i],
        on = Math.max(0, Math.sin((t / 10) * Math.PI * 2 * (2 + (i % 3)) + i * 1.9));
      s.speck(x + 26 * wave(1, i * 2.3) + 9 * wave(3, i), y + 18 * wave(1, i * 1.1 + 1) + 6 * wave(4, i * 3), [0.8, 0.95, 0.36], on * 0.95, 2, 2);
    }
    s.dust([[540, 180, 200, 300, [0.12, 0.11, 0.08]], [120, 260, 260, 260, [0.07, 0.09, 0.11]], [900, 260, 260, 260, [0.07, 0.09, 0.11]]], 22);
    return [[640, 120, 380, (1 - k('candlesOut')) * (0.5 * wave(9) + 0.3 * wave(17, 1)), [0.1, 0.075, 0.035]]];
  },
};
