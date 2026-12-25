import art from './bedroom.art.js';

/** 다섯째 방 · 침실. 좌표는 원화 1280×720 기준. 항목 설명은 dining.js와 같다. */
export const bedroom = {
  id: 'bedroom',
  art,
  name: '침실',
  diary: '베개 밑의 일기',
  story: [
    '잠이 오지 않는다. 눈을 감으면 아이들 발소리가 침대를 빙빙 돈다.',
    '아들의 초상화가 오늘은 조금 웃는 것 같다. 어제는 아니었다.',
    '오르골 뚜껑을 분명히 닫고 잤다. 새벽에 음악 소리에 깼다.',
    '침대 밑에서 속삭임이 들렸다. ‘엄마, 아직 못 찾았어?’',
    '이제 무섭지 않다. 오늘 밤에는 내가 술래를 하기로 했다.',
  ],
  oddities: [
    { id: 'wardrobe', level: 1, kind: '변화', name: '옷장 속의 손', text: '옷장 문이 조금씩 열리고 기다란 손이 문을 잡아요.', x: 206, y: 370, rx: 54, ry: 180 },
    { id: 'lump', level: 1, kind: '변화', name: '이불 속의 누군가', text: '납작하던 이불이 사람 모양으로 부풀어 올라요.', x: 640, y: 440, rx: 110, ry: 62 },
    { id: 'catSit', level: 1, kind: '변화', name: '일어나 앉은 고양이', text: '자던 고양이가 침대에 앉아 우리를 봐요.', x: 722, y: 446, rx: 62, ry: 56 },
    { id: 'trunk', level: 1, kind: '변화', name: '여행 가방의 팔', text: '여행 가방이 열리고 창백한 팔이 나와요.', x: 252, y: 632, rx: 104, ry: 64 },
    { id: 'chairBoy', level: 1, kind: '변화', name: '흔들의자의 아이', text: '인형이 있던 자리에 옛날 옷을 입은 아이가 앉아 있어요.', x: 326, y: 466, rx: 60, ry: 88 },
    { id: 'catArch', level: 1, kind: '변화', name: '등을 세운 고양이', text: '고양이가 등을 세우고 꼬리를 치켜들어요.', x: 712, y: 440, rx: 66, ry: 62 },
    { id: 'shadow', level: 1, kind: '변화', name: '모자 쓴 그림자', text: '아무도 없는데 벽에 모자 쓴 사람의 그림자가 져요.', x: 934, y: 440, rx: 62, ry: 116 },
    { id: 'catGone', level: 1, kind: '변화', name: '사라지는 고양이', text: '이불 위 고양이가 조금씩 작아지다 사라져요.', x: 722, y: 464, rx: 58, ry: 38 },
    { id: 'catFloat', level: 1, kind: '이치', name: '떠오르는 고양이', text: '고양이가 잠든 채로 침대에서 둥실 떠올라요.', x: 722, y: 438, rx: 60, ry: 62 },
    { id: 'chairRock', level: 1, kind: '이치', name: '혼자 흔들리는 의자', text: '아무도 밀지 않는데 흔들의자가 앞뒤로 흔들려요.', x: 322, y: 466, rx: 88, ry: 110 },
    { id: 'trunkGone', level: 1, kind: '변화', name: '사라진 여행 가방', text: '바닥의 여행 가방이 조금씩 사라져요.', x: 252, y: 638, rx: 104, ry: 64 },
    { id: 'lampBlue', level: 1, kind: '변화', name: '보랏빛 등불', text: '따뜻하던 등불 빛이 조금씩 보랏빛으로 변해요.', x: 422, y: 390, rx: 50, ry: 66 },
    { id: 'stoolGone', level: 1, kind: '변화', name: '사라진 의자', text: '화장대 앞 의자가 조금씩 사라져요.', x: 1058, y: 592, rx: 66, ry: 76 },
    { id: 'rain', level: 1, kind: '방향', name: '거꾸로 내리는 비', text: '창밖의 비가 서서히 하늘로 올라가요.', x: 1096, y: 290, rx: 50, ry: 136 },
    { id: 'dollEyes', level: 2, kind: '변화', name: '눈이 빈 인형', text: '도자기 인형의 눈이 까맣게 비고 입이 벌어져요.', x: 315, y: 436, rx: 38, ry: 40 },
    { id: 'ladyBone', level: 2, kind: '변화', name: '해골이 된 부인', text: '초상화 속 부인이 조금씩 해골로 변해요.', x: 346, y: 264, rx: 50, ry: 60 },
    { id: 'boyGone', level: 2, kind: '변화', name: '빈 초상화', text: '둥근 초상화 속 소년이 사라지고 어두운 바탕만 남아요.', x: 927, y: 272, rx: 48, ry: 56 },
    { id: 'mirrorGirl', level: 2, kind: '변화', name: '거울 속의 아이', text: '화장대 거울에 하얀 여자아이가 비쳐요.', x: 1180, y: 350, rx: 46, ry: 78 },
    { id: 'rosesDead', level: 2, kind: '변화', name: '시드는 장미', text: '붉은 장미가 조금씩 까맣게 시들어요.', x: 846, y: 380, rx: 44, ry: 52 },
    { id: 'underEyes', level: 2, kind: '변화', name: '침대 밑의 눈', text: '침대 밑 어둠 속에서 두 눈이 우리를 봐요.', x: 712, y: 603, rx: 74, ry: 36 },
    { id: 'windowFace', level: 3, kind: '변화', name: '창밖의 얼굴', text: '오른쪽 창유리에 커다란 얼굴이 다가와 붙어요.', x: 1114, y: 290, rx: 40, ry: 64 },
    { id: 'legs', level: 2, kind: '변화', name: '슬리퍼를 신은 다리', text: '빈 슬리퍼에 비치는 두 다리가 서 있어요.', x: 762, y: 612, rx: 52, ry: 68 },
    { id: 'spiderBed', level: 2, kind: '변화', name: '휘장의 거미', text: '베개 위 붉은 휘장에 커다란 거미가 나타나요.', x: 692, y: 255, rx: 44, ry: 46 },
    { id: 'hair', level: 2, kind: '변화', name: '빗의 머리카락', text: '머리빗에서 긴 머리카락이 자라 화장대 밑으로 늘어져요.', x: 1100, y: 484, rx: 42, ry: 56 },
    { id: 'armCandle', level: 2, kind: '변화', name: '촛불을 든 팔', text: '왼쪽 벽의 촛대가 진짜 사람 팔로 바뀌어요.', x: 436, y: 288, rx: 42, ry: 56 },
    { id: 'woolEye', level: 2, kind: '변화', name: '눈알 실뭉치', text: '바닥의 실뭉치가 커다란 눈알로 바뀌어요.', x: 388, y: 574, rx: 44, ry: 38 },
    { id: 'catWhite', level: 2, kind: '변화', name: '하얗게 변하는 고양이', text: '까만 고양이의 털이 조금씩 하얘져요.', x: 722, y: 464, rx: 58, ry: 38 },
    { id: 'catBig', level: 2, kind: '변화', name: '커지는 고양이', text: '고양이가 조금씩 부풀어 아주 커다래져요.', x: 722, y: 452, rx: 84, ry: 52 },
    { id: 'catTrunk', level: 2, kind: '짝', name: '가방 위의 고양이', text: '똑같은 고양이가 여행 가방 위에도 나타나 자고 있어요.', x: 250, y: 600, rx: 56, ry: 38 },
    { id: 'tilt', level: 2, kind: '이치', name: '기울어지는 초상화', text: '부인의 초상화가 조금씩 한쪽으로 기울어요.', x: 348, y: 268, rx: 74, ry: 82 },
    { id: 'slippersWalk', level: 2, kind: '이치', name: '걸어가는 슬리퍼', text: '빈 슬리퍼가 한 발씩 혼자 걸어가요.', x: 816, y: 662, rx: 98, ry: 48 },
    { id: 'woolRoll', level: 2, kind: '이치', name: '풀려 가는 실뭉치', text: '실뭉치가 혼자 굴러가며 실이 길게 풀려요.', x: 414, y: 590, rx: 66, ry: 44 },
    { id: 'vaseGone', level: 2, kind: '변화', name: '사라진 꽃병', text: '침대 옆 장미 꽃병과 컵이 함께 사라져요.', x: 850, y: 392, rx: 48, ry: 54 },
    { id: 'candleOut', level: 2, kind: '변화', name: '꺼지는 촛불', text: '오른쪽 벽에 걸린 촛불이 서서히 꺼져요.', x: 854, y: 266, rx: 40, ry: 46 },
    { id: 'mouse', level: 2, kind: '변화', name: '침실의 생쥐', text: '생쥐가 깔개 앞을 끝에서 끝까지 달려가요.', x: 640, y: 696, rx: 620, ry: 36, at: [2.4, 7.4], always: true },
    { id: 'wallWord', level: 2, kind: '변화', name: '벽의 글씨', text: '오른쪽 벽에 ‘일어나’라는 글씨가 새겨져요.', x: 918, y: 178, rx: 60, ry: 38 },
    { id: 'ladyRed', level: 3, kind: '변화', name: '붉은 눈의 부인', text: '초상화 속 부인이 붉은 눈으로 이가 보이게 웃어요.', x: 349, y: 260, rx: 40, ry: 42 },
    { id: 'boyBack', level: 3, kind: '방향', name: '돌아선 소년', text: '초상화 속 소년이 뒤돌아서 뒤통수만 보여요.', x: 927, y: 272, rx: 48, ry: 56 },
    { id: 'alarmTeeth', level: 3, kind: '변화', name: '이가 난 시계', text: '자명종 시계에 이가 난 입이 생겨요.', x: 449, y: 420, rx: 34, ry: 36 },
    { id: 'teeth', level: 3, kind: '변화', name: '컵 속의 틀니', text: '물컵 속에 틀니가 가라앉아 있어요.', x: 867, y: 424, rx: 34, ry: 36 },
    { id: 'boneDancer', level: 3, kind: '변화', name: '해골 발레리나', text: '오르골 위의 발레리나가 작은 해골로 바뀌어요.', x: 1167, y: 440, rx: 36, ry: 38 },
    { id: 'dancerStop', level: 3, kind: '이치', name: '멈춘 발레리나', text: '빙글빙글 돌던 오르골의 발레리나가 멈춰 있어요.', x: 1167, y: 440, rx: 36, ry: 38, always: true },
    { id: 'perfumeEye', level: 3, kind: '변화', name: '향수병 속의 눈', text: '맨 왼쪽 향수병 속에 눈알이 떠 있어요.', x: 1073, y: 438, rx: 34, ry: 36 },
    { id: 'skullCrown', level: 3, kind: '변화', name: '해골 장식', text: '침대 꼭대기 장식이 해골로 바뀌어요.', x: 640, y: 118, rx: 64, ry: 38 },
    { id: 'doorFace', level: 2, kind: '변화', name: '우는 옷장', text: '옷장 왼쪽 문에 우는 얼굴이 새겨져요.', x: 150, y: 312, rx: 42, ry: 60 },
    { id: 'pillowFace', level: 3, kind: '변화', name: '베개의 얼굴', text: '왼쪽 베개에 슬픈 얼굴 자국이 떠올라요.', x: 590, y: 411, rx: 44, ry: 36 },
    { id: 'catFlip', level: 3, kind: '방향', name: '돌아누운 고양이', text: '고양이가 어느새 반대쪽을 보고 누워 있어요.', x: 722, y: 464, rx: 58, ry: 38 },
    { id: 'slippersGone', level: 3, kind: '변화', name: '사라진 슬리퍼', text: '깔개 위 슬리퍼가 조금씩 사라져요.', x: 769, y: 654, rx: 56, ry: 36 },
    { id: 'alarmGone', level: 3, kind: '변화', name: '사라진 시계', text: '등불 옆 자명종 시계가 조금씩 사라져요.', x: 449, y: 416, rx: 34, ry: 38 },
    { id: 'palmMirror', level: 3, kind: '변화', name: '거울의 손자국', text: '화장대 거울 안쪽에서 하얀 손자국이 떠올라요.', x: 1180, y: 346, rx: 42, ry: 52 },
  ],
  loops: [
    { clip: 'rain', pan: 0.5, volume: 0.2 },
    { clip: 'wind', pan: 0, volume: 0.12 },
  ],
  cues: [
    { clip: 'creak', pan: -0.5, volume: 0.3, only: 'chairRock', at: [1.2, 3.7, 6.2, 8.7] },
    { clip: 'creak', pan: -0.7, volume: 0.3, only: 'wardrobe', at: [2, 6.4] },
    { clip: 'mouse', pan: -0.4, volume: 0.24, only: 'mouse', at: [2.7] },
    { clip: 'thunder', pan: 0.5, volume: 0.42, at: [7.05] },
  ],
  /** 한 장면을 그린다. 돌려주는 것은 일렁이는 불빛들 [x, y, 반지름, 세기, 빛깔] */
  flow(s) {
    const { t, k, wave } = s;
    s.rain([[1058, 146, 74, 280, 0.32, 1 - 2 * k('rain')]], 1 - 0.7 * k('windowFace'));
    if (!['catSit', 'catArch', 'catGone', 'catFloat', 'catBig', 'catWhite', 'catFlip', 'lump'].some(k)) {
      const breath = wave(3);
      if (Math.abs(breath) > 0.4) s.put('breath', breath > 0 ? 1 : 0);
    }
    if (!k('alarmGone') && !k('alarmTeeth')) s.put('tick', Math.floor(t));
    // 오르골의 발레리나. 이상한 점이 오르골이면 그 그림이 대신 그려진다
    const spin = () => s.put('dancer', k('dancerStop') ? 0 : Math.floor(t * 4.8));
    const rock = k('chairRock');
    if (rock) s.put('rock', 4 + 4 * rock * wave(4));
    s.odds();
    if (k('boneDancer') * 18 < 6.5) spin(); // 여섯째 장까지는 도는 모습, 그다음부터 뼈로 바뀐다
    // 화면 왼쪽에서 들어와 오른쪽으로 나가는 생쥐
    const run = (t - 2.4) / 5;
    if (k('mouse') && run > 0 && run < 1) s.bug(Math.floor(t * 13) % 4, -26 + 1332 * run, 683 + 1.4 * Math.sin(t * 38), 0, 1, -1);
    // 등불을 맴도는 나방
    const o = (t / 10) * Math.PI * 4 + 0.7 * wave(1);
    s.bug(5, 421 + 44 * Math.cos(o), 362 + 20 * Math.sin(o) + 4 * wave(7), -0.5 * Math.cos(o), 1, 0.35 + 0.65 * Math.abs(wave(37)));
    // 촛불
    const wind = wave(3) * 0.7 + wave(7, 5.7) * 0.3,
      out = k('candleOut');
    [0, 1, 2].forEach((i) => {
      if (i === 1 && out > 0.45) return s.put(`flame${i}`, 7);
      s.put(`flame${i}`, 3 + 3 * Math.max(-1, Math.min(1, wind + 0.25 * wave(13, i * 1.7))));
    });
    s.dust([[880, 200, 220, 340, [0.1, 0.11, 0.13]], [380, 200, 120, 220, [0.14, 0.11, 0.06]], [540, 180, 220, 220, [0.09, 0.07, 0.06]]], 26);
    const hue = k('lampBlue');
    return [
      [422, 370, 290, 0.5 * wave(9) + 0.3 * wave(17, 1), [0.13, 0.1, 0.05]],
      [854, 255, 200, (0.6 * wave(7) + 0.4 * wave(17, 2)) * (1 - out) - 1.6 * out, [0.12, 0.09, 0.04]],
      [1219, 400, 210, 0.6 * wave(7, 1) + 0.4 * wave(19, 2), [0.12, 0.09, 0.04]],
      [422, 370, 330, hue, [-0.02, -0.38, 0.55]],
    ];
  },
};
