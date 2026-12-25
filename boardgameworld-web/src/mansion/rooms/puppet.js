import art from './puppet.art.js';

/** 무대 앞의 조가비 등 */
const SHELLS = [450, 544, 640, 736, 830];
/** 저마다 그 인형의 모습이 바뀌는 이상한 점. 바뀌는 동안에는 흔들지 않는다 */
const DOLLS = { wolf: ['wolfGrin'], girl: ['girlWolf', 'girlFloat', 'stringHand'], wiz: ['wizardBone', 'cloudSheep'], croc: ['crocBite', 'crocTurn', 'cloudSheep'] };

/** 놀이공원 여덟째 장소 · 인형 극장. 좌표는 원화 1280×720 기준. 항목 설명은 dining.js와 같다. */
export const puppet = {
  id: 'puppet',
  art,
  name: '인형 극장',
  go: '인형 극장으로 가기',
  storm: false,
  diary: '무대 밑에서 나온 인형사의 공책',
  story: [
    '줄은 모두 열두 가닥. 내가 쥔 것은 여덟뿐인데 인형은 다 움직인다.',
    '늑대가 대사를 바꾸었다. 오늘은 빨간 모자가 도망치지 않았다.',
    '객석에는 의자가 셋. 불을 끄면 늘 하나가 삐걱인다.',
    '호두까기 병정은 무대에 오른 적이 없다. 그래도 매일 구두에 톱밥이 묻어 있다.',
    '마지막 공연. 막을 내렸는데 뒤에서 박수가 들린다. 줄이 내 손목에도 묶여 있다.',
  ],
  oddities: [
    { id: 'wolfGrin', level: 1, kind: '변화', name: '웃는 늑대', text: '늑대 인형의 눈이 노래지고 이를 드러내며 씩 웃어요.', x: 512, y: 346, rx: 44, ry: 42 },
    { id: 'nutTeeth', level: 1, kind: '변화', name: '입 벌린 병정', text: '호두까기 병정의 눈이 하얘지고 턱이 크게 벌어져요.', x: 920, y: 470, rx: 40, ry: 42 },
    { id: 'nutGone', level: 1, kind: '변화', name: '사라진 병정', text: '무대 옆 호두까기 병정이 조금씩 작아지다 사라져요.', x: 920, y: 506, rx: 46, ry: 106 },
    { id: 'squirrelSit', level: 1, kind: '변화', name: '깨어난 다람쥐', text: '상자에서 자던 다람쥐가 일어나 앉아 우리를 봐요.', x: 184, y: 574, rx: 64, ry: 48 },
    { id: 'squirrelGone', level: 1, kind: '변화', name: '사라진 다람쥐', text: '상자에서 자던 다람쥐가 조금씩 작아지다 사라져요.', x: 184, y: 576, rx: 62, ry: 44 },
    { id: 'chestTeeth', level: 1, kind: '변화', name: '이가 난 상자', text: '열린 상자에 뾰족한 이가 돋고 빨간 혀가 늘어져요.', x: 188, y: 560, rx: 112, ry: 84 },
    { id: 'puppetWave', level: 1, kind: '변화', name: '손 흔드는 나무 인형', text: '작업대에 앉은 나무 인형이 한 팔을 들어 흔들어요.', x: 1016, y: 400, rx: 50, ry: 62 },
    { id: 'wizardBone', level: 1, kind: '변화', name: '해골 마법사', text: '마법사 인형이 모자와 수염만 남고 해골로 변해요.', x: 680, y: 394, rx: 54, ry: 64 },
    { id: 'stringHand', level: 1, kind: '변화', name: '줄을 쥔 손', text: '무대 위에서 커다란 손이 내려와 빨간 모자의 줄을 쥐어요.', x: 594, y: 218, rx: 52, ry: 44 },
    { id: 'chairCloak', level: 1, kind: '변화', name: '첫째 의자의 손님', text: '왼쪽 의자에 까만 두건을 쓴 손님이 등을 돌리고 앉아 있어요.', x: 536, y: 590, rx: 64, ry: 104 },
    { id: 'forestDead', level: 1, kind: '변화', name: '잎이 진 숲', text: '무대에 그린 푸른 숲이 잎 하나 없는 까만 나무로 변해요.', x: 640, y: 290, rx: 206, ry: 124 },
    { id: 'cloudSheep', level: 1, kind: '변화', name: '양이 된 구름', text: '줄에 매달린 종이 구름 두 개가 하얀 양으로 변해요.', x: 728, y: 262, rx: 84, ry: 46 },
    { id: 'puppetsDance', level: 1, kind: '이치', name: '춤추는 인형들', text: '아무도 줄을 잡지 않았는데 인형 넷이 점점 크게 흔들려요.', x: 646, y: 384, rx: 194, ry: 78 },
    { id: 'swanSwim', level: 1, kind: '이치', name: '헤엄치는 백조', text: '종이 백조가 파란 물결 위를 혼자 미끄러져 가요.', x: 634, y: 450, rx: 158, ry: 40 },
    { id: 'curtainGreen', level: 1, kind: '변화', name: '초록 장막', text: '무대의 자줏빛 장막이 조금씩 초록빛으로 변해요.', x: 640, y: 326, rx: 240, ry: 168 },
    { id: 'cuckooBone', level: 2, kind: '변화', name: '뼈꾸기', text: '뻐꾸기시계의 문에서 뼈만 남은 새가 튀어나와요.', x: 316, y: 210, rx: 48, ry: 40 },
    { id: 'clockGone', level: 2, kind: '변화', name: '사라진 뻐꾸기시계', text: '벽에 걸린 뻐꾸기시계가 추까지 조금씩 사라져요.', x: 284, y: 286, rx: 58, ry: 104 },
    { id: 'sunAngry', level: 2, kind: '변화', name: '화난 해', text: '노란 종이 해에 잔뜩 찡그린 얼굴이 생겨요.', x: 558, y: 265, rx: 46, ry: 46 },
    { id: 'sunSet', level: 2, kind: '이치', name: '지는 해', text: '무대에 매달린 종이 해가 천천히 아래로 져요.', x: 558, y: 312, rx: 52, ry: 98 },
    { id: 'pigBoar', level: 2, kind: '변화', name: '멧돼지 인형', text: '선반의 분홍 돼지가 엄니 난 멧돼지로 변해요.', x: 150, y: 280, rx: 44, ry: 44 },
    { id: 'henRoast', level: 2, kind: '변화', name: '구워진 닭', text: '선반의 노란 닭 인형이 통닭으로 변해요.', x: 146, y: 450, rx: 46, ry: 46 },
    { id: 'shoesTip', level: 2, kind: '변화', name: '발끝으로 선 신발', text: '벗어 둔 발레 신발이 혼자 발끝으로 서 있어요.', x: 876, y: 616, rx: 80, ry: 80 },
    { id: 'shoesMushroom', level: 2, kind: '변화', name: '버섯 돋은 신발', text: '발레 신발에서 빨간 버섯이 돋아나요.', x: 878, y: 640, rx: 82, ry: 54 },
    { id: 'girlWolf', level: 2, kind: '변화', name: '두건 속의 늑대', text: '빨간 두건 속 얼굴이 작은 늑대로 변해요.', x: 594, y: 348, rx: 38, ry: 40 },
    { id: 'girlFloat', level: 2, kind: '이치', name: '떠오르는 빨간 모자', text: '빨간 모자 인형이 줄을 타고 공중으로 올라가요.', x: 592, y: 336, rx: 48, ry: 120 },
    { id: 'swanBlack', level: 2, kind: '변화', name: '까만 백조', text: '하얀 백조가 조금씩 까매지고 눈이 붉어져요.', x: 750, y: 452, rx: 42, ry: 38 },
    { id: 'crocBite', level: 2, kind: '변화', name: '눈이 붉은 악어', text: '악어 인형의 눈이 붉어지고 입이 더 크게 벌어져요.', x: 760, y: 358, rx: 46, ry: 38 },
    { id: 'crocTurn', level: 2, kind: '방향', name: '돌아선 악어', text: '왼쪽을 보던 악어 인형이 어느새 오른쪽을 봐요.', x: 782, y: 390, rx: 66, ry: 66 },
    { id: 'paintHand', level: 2, kind: '변화', name: '물감 손', text: '물감 통에서 빨간 물감으로 된 손이 올라와요.', x: 1096, y: 420, rx: 40, ry: 48 },
    { id: 'shellEyes', level: 2, kind: '변화', name: '조가비의 눈', text: '무대 앞 조가비 등마다 눈알이 하나씩 들어 있어요.', x: 640, y: 497, rx: 212, ry: 38 },
    { id: 'nutBack', level: 2, kind: '방향', name: '돌아선 병정', text: '앞을 보던 호두까기 병정이 어느새 뒤돌아 서 있어요.', x: 920, y: 506, rx: 46, ry: 106 },
    { id: 'lampScream', level: 2, kind: '변화', name: '비명 지르는 등', text: '초록 벽등의 유리가 비명을 지르는 얼굴로 변해요.', x: 1192, y: 244, rx: 42, ry: 52 },
    { id: 'waveHands', level: 2, kind: '변화', name: '물결의 손', text: '파란 종이 물결 사이로 작은 손들이 올라와요.', x: 582, y: 462, rx: 140, ry: 38 },
    { id: 'crownFloat', level: 2, kind: '이치', name: '떠오르는 왕관', text: '바닥에 놓인 금빛 왕관이 혼자 공중으로 떠올라요.', x: 426, y: 574, rx: 54, ry: 84 },
    { id: 'chairGone', level: 2, kind: '변화', name: '사라진 의자', text: '셋이던 나무 의자 가운데 가운데 것이 사라져요.', x: 640, y: 620, rx: 50, ry: 82 },
    { id: 'canPour', level: 2, kind: '이치', name: '물 주는 물뿌리개', text: '양철 물뿌리개가 혼자 기울어 물을 뿌려요.', x: 1112, y: 616, rx: 92, ry: 74 },
    { id: 'canEye', level: 3, kind: '변화', name: '물뿌리개의 눈', text: '물뿌리개 주둥이가 커다란 눈으로 변해 우리를 봐요.', x: 1074, y: 584, rx: 38, ry: 38 },
    { id: 'crownFingers', level: 3, kind: '변화', name: '손가락 왕관', text: '왕관의 뾰족한 끝이 모두 금빛 손가락으로 변해요.', x: 426, y: 610, rx: 48, ry: 44 },
    { id: 'donkeyBack', level: 3, kind: '방향', name: '돌아선 당나귀', text: '선반의 당나귀 인형이 어느새 뒤돌아 있어요.', x: 150, y: 362, rx: 42, ry: 46 },
    { id: 'sawTeeth', level: 3, kind: '변화', name: '이가 난 톱', text: '작업대의 톱날이 잇몸 달린 진짜 이로 변해요.', x: 1132, y: 466, rx: 62, ry: 38 },
    { id: 'castleDragon', level: 3, kind: '변화', name: '성 위의 용', text: '무대에 그린 성 위에 초록 용이 날아와 앉아요.', x: 640, y: 288, rx: 40, ry: 40 },
    { id: 'fanFace', level: 3, kind: '변화', name: '우는 부채', text: '펼친 부채에 우는 여인의 얼굴이 그려져요.', x: 1006, y: 646, rx: 76, ry: 44 },
    { id: 'fanGone', level: 3, kind: '변화', name: '사라진 부채', text: '바닥에 펼쳐진 부채가 조금씩 작아지다 사라져요.', x: 1006, y: 646, rx: 76, ry: 44 },
    { id: 'swordBone', level: 3, kind: '변화', name: '뼈로 된 칼', text: '바닥에 놓인 나무칼의 날이 기다란 뼈로 변해요.', x: 366, y: 666, rx: 68, ry: 40 },
    { id: 'curtainFingers', level: 3, kind: '변화', name: '장막을 쥔 손', text: '오른쪽 장막 뒤에서 하얀 손가락이 천을 붙잡아요.', x: 832, y: 320, rx: 36, ry: 40 },
    { id: 'puppetFace', level: 3, kind: '변화', name: '얼굴 생긴 나무 인형', text: '밋밋하던 나무 인형의 머리에 사람 얼굴이 그려져요.', x: 1034, y: 376, rx: 38, ry: 40 },
    { id: 'crossBones', level: 3, kind: '변화', name: '뼈 막대', text: '벽에 걸린 인형 조종 막대가 모두 뼈로 변해요.', x: 1044, y: 322, rx: 62, ry: 62 },
    { id: 'coneEyes', level: 3, kind: '변화', name: '눈알 추', text: '뻐꾸기시계의 솔방울 추 두 개가 눈알로 변해요.', x: 283, y: 346, rx: 42, ry: 50 },
    { id: 'archFace', level: 3, kind: '변화', name: '울부짖는 조각', text: '무대 꼭대기 나무 장식이 울부짖는 얼굴로 변해요.', x: 640, y: 94, rx: 44, ry: 52 },
    { id: 'lampRed', level: 3, kind: '변화', name: '붉은 벽등', text: '오른쪽 벽의 초록 등이 조금씩 붉게 변해요.', x: 1190, y: 246, rx: 50, ry: 60 },
  ],
  loops: [
    { clip: 'wind', pan: 0, volume: 0.12 },
    { clip: 'waltz', pan: 0, volume: 0.05 },
  ],
  cues: [
    { clip: 'creak', pan: 0, volume: 0.24, only: 'puppetsDance', at: [1.2, 3.8, 6.2, 8.8] },
    { clip: 'creak', pan: 0, volume: 0.07, not: 'puppetsDance', at: [2.9, 7.8] },
    { clip: 'tick', pan: -0.6, volume: 0.1, not: 'clockGone', at: [0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5, 9.5] },
    { clip: 'drip', pan: 0.7, volume: 0.3, only: 'canPour', at: [1, 2.6, 4.2, 5.8, 7.4, 9] },
  ],
  /** 한 장면을 그린다. 돌려주는 것은 일렁이는 불빛들 [x, y, 반지름, 세기, 빛깔] */
  flow(s) {
    const { t, k, wave } = s;
    // 줄에 매달린 인형. 평소에는 아주 조금, 춤출 때는 저마다 크게 흔들린다
    const dance = k('puppetsDance');
    if (!['forestDead', 'sunSet', 'sunAngry', 'curtainGreen', 'castleDragon'].some(k) || dance)
      Object.entries(DOLLS).forEach(([name, own], i) => {
        if (own.some(k)) return;
        const v = 6 * (0.1 + 0.9 * dance) * wave(3 + (dance ? i % 2 : 0), i * 0.5);
        if (Math.abs(v) > 0.5) s.put(name, 6 + v);
      });
    if (!['squirrelSit', 'squirrelGone', 'chestTeeth'].some(k)) {
      const breath = wave(3);
      if (Math.abs(breath) > 0.4) s.put('breath', breath > 0 ? 1 : 0);
    }
    s.odds();
    // 기울어진 물뿌리개에서 떨어지는 물방울
    const pour = k('canPour');
    if (pour > 0.55)
      for (let i = 0; i < 14; i++) {
        const v = (t * 1.3 + s.hash(i)) % 1,
          a = 0.42 * pour;
        s.speck(1162 - 98 * Math.cos(a) - 78 * Math.sin(a) * -0.2 - 4 - 12 * s.hash(i + 4) - 16 * v, 664 - 76 * Math.cos(a) + 98 * Math.sin(a) + 66 * v * v + 10 * v, [0.3, 0.42, 0.5], Math.min(1, (pour - 0.55) * 5) * (0.6 + 0.4 * s.hash(i + 9)), 1, 3);
      }
    // 무대 앞 조가비 등
    SHELLS.forEach((x, i) => s.speck(x - 3, 494, [0.2, 0.15, 0.06], 0.25 + 0.75 * Math.max(0, wave(4 + (i % 3), i * 1.9)), 5, 6));
    // 벽등을 맴도는 나방
    const o = (t / 10) * Math.PI * 4 + 0.7 * wave(1);
    s.bug(5, 1190 + 42 * Math.cos(o), 240 + 26 * Math.sin(o) + 4 * wave(7), -0.5 * Math.cos(o), 1, 0.35 + 0.65 * Math.abs(wave(37)));
    s.dust([[470, 190, 340, 260, [0.12, 0.11, 0.07]], [1040, 160, 220, 260, [0.08, 0.1, 0.05]], [60, 200, 380, 320, [0.07, 0.08, 0.07]]], 42);
    const red = k('lampRed');
    return [
      [1192, 246, 280, 0.4 * wave(8) + 0.22 * wave(17, 1), red ? [0.16, 0.03, 0.02] : [0.09, 0.11, 0.04]],
      [640, 498, 420, 0.3 * wave(5) + 0.18 * wave(11, 1), [0.09, 0.07, 0.03]],
      [558, 265, 200, 0.2 * wave(3), [0.05, 0.04, 0.02]],
    ];
  },
};
