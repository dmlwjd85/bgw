import art from './nursery.art.js';

/** 여섯째 방 · 아이들 방. 좌표는 원화 1280×720 기준. 항목 설명은 dining.js와 같다. */
export const nursery = {
  id: 'nursery',
  art,
  name: '아이들 방',
  diary: '침대 틈의 그림일기',
  story: [
    '오늘은 숨바꼭질을 했다. 우리가 이겼다. 아무도 우리를 못 찾았다.',
    '배가 고파서 부엌에 갔다. 케이크를 조금 먹었다. 맛있었다.',
    '엄마가 우리를 부르며 울었다. 여기 있다고 했는데 못 듣는다.',
    '인형들이 밤마다 같이 놀아 준다. 임금님이 술래를 제일 잘한다.',
    '누가 우리를 찾으러 왔다. 이 그림을 보고 있는 사람이다.',
  ],
  oddities: [
    { id: 'horseSkull', level: 1, kind: '변화', name: '해골 목마', text: '흔들 목마의 머리가 조금씩 해골로 변해요.', x: 334, y: 508, rx: 54, ry: 50 },
    { id: 'bedChild', level: 1, kind: '변화', name: '침대에 누운 아이', text: '비어 있던 왼쪽 침대에 하얀 아이가 잠들어 있어요.', x: 524, y: 460, rx: 74, ry: 52 },
    { id: 'chalkKids', level: 1, kind: '변화', name: '손잡은 분필 아이들', text: '칠판의 집이 슬픈 얼굴의 두 아이로 바뀌고 해가 울어요.', x: 408, y: 306, rx: 78, ry: 56 },
    { id: 'kingGone', level: 1, kind: '변화', name: '줄만 남은 인형', text: '임금님 인형이 사라지고 줄만 늘어져 있어요.', x: 1132, y: 316, rx: 60, ry: 96 },
    { id: 'catSit', level: 1, kind: '변화', name: '일어나 앉은 고양이', text: '자던 고양이가 침대에 앉아 우리를 봐요.', x: 770, y: 460, rx: 60, ry: 52 },
    { id: 'chestEyes', level: 1, kind: '변화', name: '상자 속의 눈', text: '장난감 상자가 열리고 손가락과 두 눈이 보여요.', x: 1024, y: 482, rx: 92, ry: 46 },
    { id: 'horseGirl', level: 1, kind: '변화', name: '목마를 탄 아이', text: '흔들 목마에 하얀 여자아이가 올라타 있어요.', x: 272, y: 526, rx: 56, ry: 96 },
    { id: 'catArch', level: 1, kind: '변화', name: '등을 세운 고양이', text: '고양이가 등을 세우고 꼬리를 치켜들어요.', x: 770, y: 440, rx: 60, ry: 62 },
    { id: 'catGone', level: 1, kind: '변화', name: '사라지는 고양이', text: '이불 위 고양이가 조금씩 작아지다 사라져요.', x: 770, y: 470, rx: 58, ry: 38 },
    { id: 'catFloat', level: 1, kind: '이치', name: '떠오르는 고양이', text: '고양이가 잠든 채로 침대에서 둥실 떠올라요.', x: 770, y: 442, rx: 60, ry: 62 },
    { id: 'shadowWoman', level: 1, kind: '변화', name: '여인의 그림자', text: '아무도 없는데 칠판 옆 벽에 머리를 올린 여인의 그림자가 져요.', x: 508, y: 334, rx: 50, ry: 82 },
    { id: 'horseRock', level: 1, kind: '이치', name: '혼자 흔들리는 목마', text: '아무도 타지 않았는데 목마가 앞뒤로 흔들려요.', x: 276, y: 578, rx: 122, ry: 116 },
    { id: 'horseGone', level: 1, kind: '변화', name: '사라진 목마', text: '흔들 목마가 조금씩 사라져요.', x: 276, y: 578, rx: 122, ry: 112 },
    { id: 'lampBlue', level: 1, kind: '변화', name: '초록 등불', text: '따뜻하던 등불 빛이 조금씩 초록빛으로 변해요.', x: 1183, y: 440, rx: 52, ry: 78 },
    { id: 'soldiersAim', level: 2, kind: '변화', name: '총을 겨눈 병정', text: '장난감 병정들이 옆으로 돌아 곰 인형에게 총을 겨눠요.', x: 852, y: 270, rx: 80, ry: 44 },
    { id: 'teddyTeeth', level: 2, kind: '변화', name: '이가 난 곰 인형', text: '곰 인형의 눈이 붉어지고 뾰족한 이가 나요.', x: 941, y: 274, rx: 38, ry: 42 },
    { id: 'clownTeeth', level: 2, kind: '변화', name: '이가 난 광대', text: '상자에서 나온 광대의 눈이 하얗게 비고 이가 뾰족해져요.', x: 1029, y: 356, rx: 40, ry: 42 },
    { id: 'kingBone', level: 2, kind: '변화', name: '해골 임금님', text: '임금님 인형의 얼굴이 해골로 변해요.', x: 1131, y: 286, rx: 40, ry: 46 },
    { id: 'windowMan', level: 2, kind: '변화', name: '창밖의 노인', text: '빗속에서 커다란 노인의 얼굴이 창에 다가와요.', x: 666, y: 350, rx: 48, ry: 70 },
    { id: 'soldiersFall', level: 2, kind: '변화', name: '쓰러진 병정', text: '줄지어 서 있던 병정들이 모두 쓰러져요.', x: 846, y: 274, rx: 78, ry: 42 },
    { id: 'ballApple', level: 2, kind: '변화', name: '사과가 된 공', text: '빨간 공이 벌레 먹은 사과로 바뀌어요.', x: 856, y: 654, rx: 40, ry: 40 },
    { id: 'bedHand', level: 2, kind: '변화', name: '침대 밑의 손', text: '오른쪽 침대 밑 어둠 속에서 작은 손이 나와요.', x: 812, y: 598, rx: 62, ry: 36 },
    { id: 'houseEye', level: 2, kind: '변화', name: '인형의 집 속 눈', text: '인형의 집 창문에서 커다란 눈이 내다봐요.', x: 96, y: 452, rx: 44, ry: 40 },
    { id: 'jackClosed', level: 2, kind: '변화', name: '닫힌 상자', text: '튀어나와 있던 광대가 사라지고 상자가 닫혀요.', x: 1036, y: 390, rx: 62, ry: 80 },
    { id: 'pillowHead', level: 2, kind: '변화', name: '베개 위의 머리', text: '왼쪽 베개에 도자기 인형의 머리만 놓여 있어요.', x: 527, y: 450, rx: 44, ry: 38 },
    { id: 'catWhite', level: 2, kind: '변화', name: '하얗게 변하는 고양이', text: '까만 고양이의 털이 조금씩 하얘져요.', x: 770, y: 470, rx: 58, ry: 38 },
    { id: 'catBig', level: 2, kind: '변화', name: '커지는 고양이', text: '고양이가 조금씩 부풀어 아주 커다래져요.', x: 770, y: 456, rx: 84, ry: 54 },
    { id: 'catTwin', level: 2, kind: '짝', name: '왼쪽 침대의 고양이', text: '똑같은 고양이가 왼쪽 침대에도 나타나 자고 있어요.', x: 502, y: 468, rx: 58, ry: 38 },
    { id: 'ballRoll', level: 2, kind: '이치', name: '혼자 구르는 공', text: '빨간 공이 깔개 위를 혼자 굴러가요.', x: 796, y: 666, rx: 90, ry: 46 },
    { id: 'blocksFloat', level: 2, kind: '이치', name: '떠오르는 글자 나무토막', text: '쌓여 있던 나무토막이 하나씩 떠올라 흩어져요.', x: 762, y: 604, rx: 74, ry: 84 },
    { id: 'trainRun', level: 2, kind: '이치', name: '뒤로 가는 기차', text: '멈춰 있던 장난감 기차가 혼자 뒤로 움직여요.', x: 540, y: 642, rx: 96, ry: 40 },
    { id: 'boardTilt', level: 2, kind: '이치', name: '기울어지는 칠판', text: '벽에 걸린 칠판이 조금씩 한쪽으로 기울어요.', x: 404, y: 298, rx: 100, ry: 90 },
    { id: 'boardGone', level: 2, kind: '변화', name: '사라진 칠판', text: '벽에 걸린 칠판이 조금씩 사라져요.', x: 405, y: 294, rx: 92, ry: 82 },
    { id: 'rain', level: 2, kind: '방향', name: '거꾸로 내리는 비', text: '창밖의 비가 서서히 하늘로 올라가요.', x: 640, y: 300, rx: 66, ry: 126 },
    { id: 'mouse', level: 2, kind: '변화', name: '아이들 방의 생쥐', text: '생쥐가 깔개 앞을 끝에서 끝까지 달려가요.', x: 640, y: 696, rx: 620, ry: 36, at: [2.4, 7.4], always: true },
    { id: 'wallWord', level: 2, kind: '변화', name: '벽의 글씨', text: '오른쪽 벽에 ‘놀자’라는 글씨가 새겨져요.', x: 1078, y: 178, rx: 54, ry: 42 },
    { id: 'dollShade', level: 3, kind: '변화', name: '인형의 집 그림자', text: '인형의 집 불 켜진 위층에 까만 사람이 서 있어요.', x: 183, y: 386, rx: 36, ry: 44 },
    { id: 'teddyBack', level: 3, kind: '방향', name: '돌아앉은 곰 인형', text: '곰 인형이 어느새 뒤돌아 앉아 있어요.', x: 942, y: 276, rx: 40, ry: 42 },
    { id: 'moonGrin', level: 3, kind: '변화', name: '웃는 달', text: '모빌의 달에 이를 드러내고 웃는 얼굴이 생겨요.', x: 642, y: 144, rx: 40, ry: 38 },
    { id: 'trainFace', level: 3, kind: '변화', name: '화난 기차', text: '장난감 기차 앞머리에 화난 얼굴이 생겨요.', x: 480, y: 650, rx: 46, ry: 38 },
    { id: 'starSpider', level: 3, kind: '변화', name: '거미가 된 별', text: '모빌 왼쪽 아래 별이 까만 거미로 바뀌어요.', x: 613, y: 184, rx: 36, ry: 38 },
    { id: 'chalkScream', level: 3, kind: '변화', name: '비명 지르는 그림', text: '칠판의 집이 비명을 지르는 얼굴로 바뀌어요.', x: 398, y: 312, rx: 62, ry: 54 },
    { id: 'lampGhost', level: 3, kind: '변화', name: '등불 속의 유령', text: '등불 불꽃이 작은 유령으로 바뀌어요.', x: 1183, y: 426, rx: 38, ry: 44 },
    { id: 'windowBroken', level: 3, kind: '변화', name: '깨진 지붕 창', text: '인형의 집 지붕 창 하나가 깨지고 불이 꺼져요.', x: 167, y: 303, rx: 36, ry: 38 },
    { id: 'catFlip', level: 3, kind: '방향', name: '돌아누운 고양이', text: '고양이가 어느새 반대쪽을 보고 누워 있어요.', x: 770, y: 470, rx: 58, ry: 38 },
    { id: 'ballGone', level: 3, kind: '변화', name: '사라진 공', text: '깔개 옆 빨간 공이 조금씩 사라져요.', x: 853, y: 656, rx: 38, ry: 38 },
    { id: 'teddyGone', level: 3, kind: '변화', name: '사라진 곰 인형', text: '선반 끝 곰 인형이 조금씩 사라져요.', x: 942, y: 276, rx: 40, ry: 42 },
    { id: 'soldierGone', level: 3, kind: '변화', name: '넷이 된 병정', text: '다섯이던 병정 가운데 가운데 하나가 사라져요.', x: 852, y: 270, rx: 36, ry: 44 },
    { id: 'starGone', level: 3, kind: '변화', name: '떨어진 별', text: '모빌 오른쪽 아래 별이 실과 함께 사라져요.', x: 668, y: 180, rx: 36, ry: 42 },
    { id: 'palm', level: 3, kind: '변화', name: '창문의 손자국', text: '왼쪽 유리창에 작은 손자국이 떠올라요.', x: 608, y: 328, rx: 38, ry: 42 },
  ],
  loops: [
    { clip: 'rain', pan: 0, volume: 0.22 },
    { clip: 'wind', pan: 0, volume: 0.12 },
  ],
  cues: [
    { clip: 'creak', pan: -0.6, volume: 0.3, only: 'horseRock', at: [1.2, 3.7, 6.2, 8.7] },
    { clip: 'creak', pan: 0.6, volume: 0.28, only: 'chestEyes', at: [2, 6.4] },
    { clip: 'mouse', pan: -0.4, volume: 0.24, only: 'mouse', at: [2.7] },
    { clip: 'thunder', pan: 0, volume: 0.44, at: [7.05] },
  ],
  /** 한 장면을 그린다. 돌려주는 것은 일렁이는 불빛들 [x, y, 반지름, 세기, 빛깔] */
  flow(s) {
    const { t, k, wave } = s;
    s.rain([[580, 176, 120, 250, 0.35, 1 - 2 * k('rain')]], 1 - 0.7 * k('windowMan'));
    // 모빌, 광대, 줄 인형. 그 물건이 이상해질 때는 이상한 그림에 자리를 내준다
    if (!['moonGrin', 'starSpider', 'starGone'].some(k)) s.put('mobile', t * 2.4);
    if (!['clownTeeth', 'jackClosed', 'chestEyes'].some(k)) {
      const up = 2 + 2 * wave(4) + 0.4 * wave(9);
      if (Math.abs(up - 2) > 0.25) s.put('clown', up);
    }
    if (!['kingGone', 'kingBone'].some(k)) s.put('king', 3 + 3 * wave(2, 0.6));
    if (!['catSit', 'catArch', 'catGone', 'catFloat', 'catBig', 'catWhite', 'catFlip'].some(k)) {
      const breath = wave(3);
      if (Math.abs(breath) > 0.4) s.put('breath', breath > 0 ? 1 : 0);
    }
    const rock = k('horseRock');
    if (rock) s.put('rock', 4 + 4 * rock * wave(4));
    s.odds();
    // 화면 왼쪽에서 들어와 오른쪽으로 나가는 생쥐
    const run = (t - 2.4) / 5;
    if (k('mouse') && run > 0 && run < 1) s.bug(Math.floor(t * 13) % 4, -26 + 1332 * run, 683 + 1.4 * Math.sin(t * 38), 0, 1, -1);
    // 등불을 맴도는 나방
    const o = (t / 10) * Math.PI * 4 + 0.7 * wave(1);
    s.bug(5, 1183 + 46 * Math.cos(o), 396 + 22 * Math.sin(o) + 4 * wave(7), -0.5 * Math.cos(o), 1, 0.35 + 0.65 * Math.abs(wave(37)));
    s.dust([[560, 200, 160, 340, [0.1, 0.11, 0.13]], [1060, 260, 200, 260, [0.14, 0.11, 0.06]], [120, 220, 260, 300, [0.1, 0.08, 0.05]]], 26);
    const hue = k('lampBlue');
    return [
      [1183, 420, 320, 0.5 * wave(9) + 0.3 * wave(17, 1), [0.13, 0.1, 0.05]],
      [172, 420, 170, 0.3 * wave(5) + 0.2 * wave(13, 2), [0.08, 0.06, 0.03]],
      [1183, 420, 350, hue, [-0.38, 0.12, -0.12]],
    ];
  },
};
