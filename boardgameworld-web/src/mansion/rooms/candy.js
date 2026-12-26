import art from './candy.art.js';

/** 놀이공원 열째 장소 · 과자 가게. 좌표는 원화 1280×720 기준. 항목 설명은 dining.js와 같다. */
export const candy = {
  id: 'candy',
  art,
  name: '과자 가게',
  go: '과자 가게로 가기',
  storm: false,
  diary: '계산대 서랍에 있던 외상 장부',
  story: [
    '문을 닫은 지 오래인데 초콜릿은 아직 따뜻하다. 저 기계는 전깃줄이 없다.',
    '생강 과자 사람 다섯. 밤마다 하나씩 자리를 바꾼다. 세어 보면 늘 다섯이다.',
    '고슴도치는 틀에서 잔다. 깨우지 말 것. 그 애만 겨울이 온 줄 안다.',
    '문에 난 둥근 창은 밖을 보라고 낸 것인데, 요즘은 밖에서 들여다본다.',
    '외상값: 웃음 셋, 비명 하나. 마지막 줄에 내 이름이 적혀 있다. 글씨도 내 글씨다.',
  ],
  oddities: [
    { id: 'houseFace', level: 1, kind: '변화', name: '화난 과자집', text: '과자집 창문이 노란 눈으로, 문이 이가 난 입으로 변해요.', x: 322, y: 392, rx: 46, ry: 48 },
    { id: 'cakeHand', level: 1, kind: '변화', name: '케이크에서 나온 손', text: '케이크 꼭대기에서 잿빛 손이 천천히 솟아올라요.', x: 567, y: 312, rx: 44, ry: 54 },
    { id: 'hedgeUp', level: 1, kind: '변화', name: '깨어난 고슴도치', text: '틀 안에서 자던 고슴도치가 일어서서 우리를 봐요.', x: 386, y: 614, rx: 60, ry: 58 },
    { id: 'coneTongue', level: 1, kind: '변화', name: '메롱 아이스크림', text: '커다란 아이스크림에 눈이 생기고 혀를 쭉 내밀어요.', x: 128, y: 374, rx: 76, ry: 74 },
    { id: 'apronMan', level: 1, kind: '변화', name: '앞치마를 입은 유령', text: '벽에 걸린 앞치마를 창백한 유령이 입고 서 있어요.', x: 846, y: 352, rx: 60, ry: 146 },
    { id: 'doorEye', level: 1, kind: '변화', name: '문에 난 눈', text: '초록 문의 둥근 창으로 커다란 눈이 들여다봐요.', x: 1011, y: 270, rx: 50, ry: 50 },
    { id: 'fountSkull', level: 1, kind: '변화', name: '초콜릿 해골', text: '초콜릿 분수 꼭대기에서 해골이 솟아올라요.', x: 762, y: 278, rx: 40, ry: 44 },
    { id: 'coneSkulls', level: 1, kind: '변화', name: '해골 아이스크림', text: '아이스크림 세 덩이가 위에서부터 해골로 변해요.', x: 125, y: 338, rx: 78, ry: 110 },
    { id: 'hedgeCactus', level: 1, kind: '변화', name: '선인장이 된 고슴도치', text: '틀 안의 고슴도치가 꽃 핀 둥근 선인장으로 변해요.', x: 388, y: 624, rx: 62, ry: 48 },
    { id: 'doorBaker', level: 1, kind: '변화', name: '창밖의 빵집 할아버지', text: '초록 문의 둥근 창으로 흰 수염 할아버지가 들여다봐요.', x: 1011, y: 270, rx: 50, ry: 50 },
    { id: 'portRise', level: 1, kind: '변화', name: '둥근 창의 노인', text: '초록 문 둥근 창 아래에서 창백한 노인이 올라와요.', x: 1010, y: 272, rx: 36, ry: 38 },
    { id: 'hedgeGone', level: 1, kind: '변화', name: '사라진 고슴도치', text: '틀 안에서 자던 고슴도치가 옅어지다 사라져요.', x: 388, y: 628, rx: 60, ry: 42 },
    { id: 'ceilArm', level: 1, kind: '변화', name: '천장에서 내려오는 팔', text: '천장에서 창백한 팔이 소 그림 위로 조금씩 내려와요.', x: 611, y: 198, rx: 36, ry: 94 },
    { id: 'lampSwing', level: 1, kind: '이치', name: '흔들리는 등', text: '바람도 없는데 왼쪽 컵케이크 등이 점점 크게 흔들려요.', x: 523, y: 146, rx: 66, ry: 70 },
    { id: 'cakeFloat', level: 1, kind: '이치', name: '떠오르는 케이크', text: '계산대 위의 케이크가 천천히 공중으로 떠올라요.', x: 567, y: 336, rx: 66, ry: 96 },
    { id: 'cowBone', level: 2, kind: '변화', name: '뼈만 남은 소', text: '액자 속 소가 꽃을 문 채 뼈로 변해요.', x: 640, y: 234, rx: 56, ry: 62 },
    { id: 'caseEyes', level: 2, kind: '변화', name: '눈알 도넛', text: '진열장 속 도넛 세 개의 구멍마다 눈알이 생겨요.', x: 304, y: 490, rx: 60, ry: 40 },
    { id: 'giftClaw', level: 2, kind: '변화', name: '상자 속의 손톱', text: '맨 위 선물 상자가 열리고 초록 손이 나와요.', x: 528, y: 548, rx: 56, ry: 46 },
    { id: 'jellyFace', level: 2, kind: '변화', name: '웃는 젤리', text: '초록 젤리에 까만 눈과 이가 난 입이 생겨요.', x: 857, y: 560, rx: 50, ry: 40 },
    { id: 'lampJelly', level: 2, kind: '변화', name: '해파리 등', text: '왼쪽 컵케이크 등이 다리를 늘어뜨린 해파리로 변해요.', x: 523, y: 170, rx: 50, ry: 62 },
    { id: 'kettleTrunk', level: 2, kind: '변화', name: '코끼리 주전자', text: '난로 위 구리 주전자가 코를 치켜든 코끼리로 변해요.', x: 1142, y: 386, rx: 56, ry: 50 },
    { id: 'macTeeth', level: 2, kind: '변화', name: '이가 난 마카롱', text: '쌓아 둔 마카롱이 저마다 입을 벌리고 이를 드러내요.', x: 670, y: 382, rx: 54, ry: 56 },
    { id: 'scaleTeeth', level: 2, kind: '변화', name: '저울에 놓인 틀니', text: '접시저울의 왼쪽 접시에 틀니가 놓여 있어요.', x: 967, y: 620, rx: 40, ry: 38 },
    { id: 'sackFace', level: 2, kind: '변화', name: '꿰맨 얼굴', text: '설탕 자루에 단추 눈과 꿰맨 입이 생겨요.', x: 612, y: 636, rx: 50, ry: 40 },
    { id: 'cowOut', level: 2, kind: '변화', name: '액자 밖의 발굽', text: '액자 속 소가 앞발을 액자 밖으로 내밀어요.', x: 657, y: 290, rx: 42, ry: 42 },
    { id: 'houseWitch', level: 2, kind: '변화', name: '과자집의 마녀', text: '과자집 문이 열리고 조그만 마녀가 서 있어요.', x: 334, y: 402, rx: 42, ry: 42 },
    { id: 'cakeMouth', level: 2, kind: '변화', name: '입 벌린 케이크', text: '케이크 한가운데가 이가 난 커다란 입으로 벌어져요.', x: 567, y: 370, rx: 62, ry: 40 },
    { id: 'menBack', level: 2, kind: '방향', name: '돌아선 과자 사람', text: '생강 과자 사람 다섯이 어느새 모두 뒤돌아 있어요.', x: 365, y: 194, rx: 134, ry: 44 },
    { id: 'fountOcto', level: 2, kind: '변화', name: '초콜릿 다리', text: '초콜릿 분수에서 기다란 다리들이 기어 나와요.', x: 760, y: 376, rx: 76, ry: 70 },
    { id: 'giftBite', level: 2, kind: '변화', name: '이가 난 상자', text: '맨 아래 선물 상자가 입을 벌리고 혀를 내밀어요.', x: 492, y: 640, rx: 46, ry: 40 },
    { id: 'tileHand', level: 2, kind: '변화', name: '바닥 밑의 눈', text: '바닥 타일이 들리고 노란 눈과 손가락이 보여요.', x: 902, y: 676, rx: 72, ry: 42 },
    { id: 'jarHand', level: 2, kind: '변화', name: '유리병 속의 손', text: '맨 오른쪽 유리병 안에서 손이 유리를 짚어요.', x: 459, y: 290, rx: 40, ry: 46 },
    { id: 'cowTurn', level: 2, kind: '방향', name: '돌아선 소', text: '액자 속 소가 뒤돌아 엉덩이와 꼬리를 보여요.', x: 640, y: 234, rx: 56, ry: 62 },
    { id: 'pinRoll', level: 2, kind: '이치', name: '굴러가는 밀대', text: '바닥의 밀대가 혼자 앞쪽으로 굴러와요.', x: 226, y: 660, rx: 104, ry: 56 },
    { id: 'apronSwell', level: 2, kind: '변화', name: '누가 입은 앞치마', text: '걸려 있던 앞치마가 안에 누가 든 것처럼 부풀어요.', x: 845, y: 366, rx: 40, ry: 72 },
    { id: 'floorWave', level: 2, kind: '이치', name: '굽이치는 바닥', text: '분홍 타일 바닥이 물결처럼 굽이쳐요.', x: 624, y: 670, rx: 548, ry: 42 },
    { id: 'caneBones', level: 3, kind: '변화', name: '뼈 사탕', text: '유리컵에 꽂힌 지팡이 사탕이 모두 뼈로 변해요.', x: 1196, y: 544, rx: 50, ry: 66 },
    { id: 'menBite', level: 3, kind: '변화', name: '머리 없는 과자 사람', text: '가운데 생강 과자 사람의 머리를 누가 베어 먹었어요.', x: 366, y: 194, rx: 38, ry: 42 },
    { id: 'jarMan', level: 3, kind: '변화', name: '유리병 속의 사람', text: '두 번째 유리병 안에 조그만 할아버지가 갇혀 있어요.', x: 336, y: 290, rx: 40, ry: 46 },
    { id: 'milkGhost', level: 3, kind: '변화', name: '우유 속의 유령', text: '앞쪽 우유병 속에 조그만 유령이 떠 있어요.', x: 749, y: 620, rx: 36, ry: 42 },
    { id: 'manBone', level: 3, kind: '변화', name: '과자 해골', text: '맨 왼쪽 생강 과자 사람에게 하얀 뼈가 그려져요.', x: 263, y: 194, rx: 38, ry: 42 },
    { id: 'pinLegs', level: 3, kind: '변화', name: '다리 돋은 밀대', text: '바닥의 밀대 밑에 지네 같은 다리가 잔뜩 돋아요.', x: 240, y: 652, rx: 88, ry: 40 },
    { id: 'counterFace', level: 3, kind: '변화', name: '계산대의 얼굴', text: '계산대 오른쪽 나무판이 성난 얼굴로 변해요.', x: 746, y: 520, rx: 58, ry: 56 },
    { id: 'hatMushroom', level: 3, kind: '변화', name: '버섯 모자', text: '벽에 걸린 하얀 요리사 모자가 큰 버섯으로 변해요.', x: 893, y: 276, rx: 46, ry: 52 },
    { id: 'milkFall', level: 3, kind: '변화', name: '쓰러진 우유병', text: '앞쪽 우유병이 넘어져 우유가 바닥에 쏟아져요.', x: 768, y: 626, rx: 68, ry: 62 },
    { id: 'antsLine', level: 3, kind: '변화', name: '설탕 나르는 개미', text: '쏟아진 설탕에서 개미들이 줄지어 왼쪽으로 가요.', x: 556, y: 690, rx: 90, ry: 36 },
    { id: 'wallGreen', level: 3, kind: '변화', name: '초록 줄무늬', text: '벽의 분홍 줄무늬가 조금씩 연둣빛으로 변해요.', x: 640, y: 250, rx: 420, ry: 150 },
    { id: 'menUp', level: 3, kind: '이치', name: '떠다니는 과자 사람', text: '생강 과자 사람들이 선반을 떠나 허공을 빙글빙글 떠다녀요.', x: 423, y: 211, rx: 244, ry: 101 },
    { id: 'doorGrip', level: 3, kind: '변화', name: '열리는 문의 손가락', text: '초록 문이 조금 열리고 창백한 손가락이 하나씩 문을 잡아요.', x: 1003, y: 357, rx: 57, ry: 158 },
    { id: 'scaleTip', level: 3, kind: '이치', name: '기우는 저울', text: '아무것도 얹지 않은 저울이 혼자 왼쪽으로 기울어요.', x: 1014, y: 600, rx: 92, ry: 78 },
  ],
  loops: [
    { clip: 'wind', pan: 0, volume: 0.1 },
    { clip: 'waltz', pan: 0.2, volume: 0.04 },
  ],
  cues: [
    { clip: 'creak', pan: -0.2, volume: 0.3, only: 'lampSwing', at: [1.25, 3.75, 6.25, 8.75] },
    { clip: 'creak', pan: -0.2, volume: 0.06, not: 'lampSwing', at: [3.4, 8.3] },
    { clip: 'drip', pan: 0.2, volume: 0.1, at: [0.9, 2.3, 4.6, 6.1, 7.7, 9.4] },
  ],
  /** 한 장면을 그린다. 돌려주는 것은 일렁이는 불빛들 [x, y, 반지름, 세기, 빛깔] */
  flow(s) {
    const { t, k, wave } = s;
    // 흘러내리는 초콜릿
    s.put('flow', Math.floor(t * 4) % 8);
    // 매달린 컵케이크 등. 평소에는 아주 조금, 흔들릴 때는 점점 크게
    const sway = 0.1 * s.calm('lampJelly') + 0.9 * k('lampSwing'),
      lamp = k('wallGreen') ? 0 : sway * wave(4);
    if (Math.abs(lamp) > 0.08) s.put('swing', 6 + 6 * lamp);
    if (!['hedgeUp', 'hedgeGone', 'hedgeCactus'].some(k)) {
      const breath = wave(3);
      if (Math.abs(breath) > 0.4) s.put('breath', breath > 0 ? 1 : 0);
    }
    // 이따금 혼자 떨리는 젤리
    if (!k('jellyFace')) {
      const v = (t % 5) / 1.6,
        shake = v < 1 ? (1 - v) * Math.sin(v * Math.PI * 8) : 0;
      if (Math.abs(shake) > 0.12) s.put('wobble', shake < 0 ? (shake < -0.5 ? 0 : 1) : shake > 0.5 ? 3 : 2);
    }
    s.odds();
    // 문에 난 창 너머의 별
    if (!['doorEye', 'doorBaker', 'portRise', 'doorGrip'].some(k)) for (let i = 0; i < 7; i++) s.speck(990 + 44 * s.hash(i + 3), 250 + 26 * s.hash(i + 17), [0.3, 0.34, 0.42], 0.3 + 0.5 * Math.max(0, wave(3 + (i % 4), i * 2.3)));
    // 오른쪽 등을 맴도는 나방
    const o = (t / 10) * Math.PI * 4 + 0.7 * wave(1);
    s.bug(5, 757 + 50 * Math.cos(o), 170 + 30 * Math.sin(o) + 4 * wave(7), -0.5 * Math.cos(o), 1, 0.35 + 0.65 * Math.abs(wave(37)));
    s.dust([[380, 150, 320, 260, [0.12, 0.1, 0.06]], [640, 150, 260, 260, [0.12, 0.1, 0.06]], [980, 200, 240, 320, [0.07, 0.08, 0.08]]], 42);
    return [
      [523, 174, 300, 0.4 * wave(7) + 0.22 * wave(17, 1), [0.12, 0.085, 0.05]],
      [757, 174, 300, 0.4 * wave(6, 2) + 0.22 * wave(19, 1), [0.12, 0.085, 0.05]],
      [1011, 270, 130, 0.3 * wave(3), [0.02, 0.04, 0.09]],
    ];
  },
};
