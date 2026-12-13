import { detailsByTheme } from './details.js';
// Each edit was made in place on a 768 × 512 registration grid.
// [detail, centre x and y, horizontal and vertical feather radii, optional opaque percentage]
const data = [
  [
    '토끼네 빵집',
    ['나무 구멍의 부엉이', 134, 77, 33, 34],
    ['나뭇가지 위 새', 441, 51, 31, 34],
    ['천막 아래 등불', 711, 165, 35, 44],
    ['토끼의 나비넥타이', 425, 270, 28, 20],
    ['파이의 윗면', 539, 329, 68, 29],
    ['바구니 속 열매', 337, 400, 64, 33],
  ],
  [
    '안개 낀 산장',
    ['산등성이 위의 새', 111, 141, 46, 23],
    ['산 위의 작은 구름', 479, 154, 58, 32],
    ['지붕의 굴뚝', 599, 359, 18, 27],
    ['호수의 백조', 251, 459, 41, 34],
    ['선착장의 나룻배', 363, 438, 27, 23],
  ],
  [
    '오리온의 심장',
    ['푸른 별무리', 125, 116, 58, 55],
    ['파란 가스의 결', 454, 82, 78, 39],
    ['금빛 쌍성', 602, 259, 50, 47],
    ['검은 먼지 띠', 330, 362, 77, 61],
    ['나선형 가스', 640, 413, 52, 42],
    ['주황빛 별', 93, 406, 33, 33],
  ],
  [
    '용이 지키는 항구',
    ['등대 위 깃발', 247, 62, 37, 20],
    ['달 모양', 441, 57, 38, 36],
    ['돛의 색', 320, 274, 73, 83, 85],
    ['폭포 아래 돛단배', 507, 298, 39, 46],
    ['돌담 옆 닻', 87, 370, 54, 79, 85],
    ['바위 위 등불', 581, 365, 33, 49],
  ],
  [
    '비취빛 호수',
    ['파란 하늘의 구름', 309, 71, 82, 34],
    ['봉우리의 만년설', 505, 121, 76, 41],
    ['왼쪽의 작은 배', 70, 282, 30, 13],
    ['오른쪽의 작은 배', 541, 293, 26, 16],
    ['물 위의 새 가족', 617, 454, 70, 30],
    ['노를 젓는 배', 257, 390, 145, 75],
  ],
  [
    '안드로메다',
    ['나선팔의 푸른 빛', 235, 87, 49, 46],
    ['황금빛 위성 은하', 483, 123, 30, 43],
    ['청록색 별무리', 190, 264, 45, 41],
    ['삼각형 별자리', 631, 329, 39, 36],
    ['노란 타원 은하', 247, 440, 47, 36],
    ['갈라진 먼지 띠', 462, 387, 49, 52],
  ],
  [
    '산호초의 보물선',
    ['작은 바다거북', 299, 111, 46, 31],
    ['해마 한 마리', 696, 180, 29, 49],
    ['돌기둥 앞 물고기', 204, 229, 33, 25],
    ['위쪽 흰동가리', 340, 299, 34, 23],
    ['보물 상자의 보석', 95, 370, 29, 22],
    ['조개 속 진주', 310, 437, 29, 26],
    ['모래 위 망원경', 516, 452, 68, 37, 84],
  ],
  [
    '새벽의 들판',
    ['구름 위의 새', 310, 128, 49, 23],
    ['안개 앞 나무', 130, 316, 43, 54],
    ['둥근 나무', 540, 253, 52, 69],
    ['오른쪽 소나무', 723, 244, 44, 68],
    ['풀을 뜯는 사슴', 411, 373, 42, 33],
    ['들판의 바위', 151, 437, 65, 25],
  ],
  [
    '우리 은하의 중심',
    ['주황색 세 별', 142, 139, 37, 33],
    ['붉은 성운', 634, 100, 39, 40],
    ['검은 먼지 구름', 496, 199, 49, 47],
    ['왼쪽의 밝은 별', 217, 308, 41, 40],
    ['우측 쌍성', 664, 369, 39, 29],
    ['가스의 둥근 고리', 371, 406, 83, 58],
  ],
  [
    '마법사의 서재',
    ['빨간 약병', 26, 241, 27, 37],
    ['공중의 책', 424, 35, 58, 39],
    ['지붕 아래 부엉이', 702, 70, 68, 79, 84],
    ['창가의 달', 595, 112, 27, 28],
    ['고양이 꼬리', 181, 364, 50, 48],
    ['수정의 빛깔', 407, 386, 45, 38],
  ],
  [
    '금빛 능선',
    ['하늘을 나는 독수리', 409, 72, 67, 45],
    ['능선에 얹힌 구름', 672, 80, 105, 55],
    ['왼쪽 쌍봉', 171, 344, 60, 67],
    ['바위 위 등산객', 512, 339, 16, 25],
    ['벼랑 끝 바위', 677, 374, 55, 65, 83],
    ['왼쪽 아래 소나무', 75, 416, 59, 79],
  ],
  [
    '소마젤란의 날개',
    ['왼쪽 위의 별', 133, 77, 34, 31],
    ['검은 먼지 기둥', 451, 103, 37, 43],
    ['푸른 세 별', 570, 164, 40, 37],
    ['중앙의 밝은 별', 331, 201, 43, 43],
    ['보랏빛 별', 304, 310, 32, 31],
    ['작은 나선 은하', 132, 423, 33, 33],
    ['진분홍 별무리', 681, 394, 41, 39],
  ],
  [
    '달맞이 밤장',
    ['기둥의 탈', 39, 193, 34, 54],
    ['처마 밑 등롱', 91, 121, 33, 62, 89],
    ['달 옆의 학', 444, 59, 61, 56, 86],
    ['연꽃 등불', 612, 413, 45, 44, 86],
    ['호랑이의 공', 421, 458, 52, 51],
    ['바구니 속 과일', 708, 423, 61, 51],
  ],
  [
    '구름 위 급행열차',
    ['비행선', 482, 57, 93, 54, 85],
    ['기차 옆 열기구', 409, 130, 29, 38],
    ['하늘 끝 열기구', 741, 76, 27, 41, 83],
    ['구름 사이의 해', 475, 225, 24, 23],
    ['풍차의 날개', 707, 209, 78, 76, 87],
    ['지도 위 나침반', 332, 446, 44, 36],
    ['책 표지', 463, 469, 80, 43],
    ['찻잔과 받침', 651, 475, 57, 42],
  ],
  [
    '첫눈의 선물',
    ['선물 가게의 리본', 151, 65, 72, 74],
    ['트리 위의 별', 432, 26, 35, 35],
    ['진열대의 유리구', 234, 355, 47, 57],
    ['사슴 앞 썰매', 471, 360, 127, 74, 88],
    ['눈사람의 목도리', 702, 386, 67, 69, 86],
    ['금빛 선물 상자', 499, 484, 71, 53, 87],
  ],
];

const root = (import.meta.env?.BASE_URL ?? '/') + 'lens/';
export const scenes = data.map(([title, ...details], i) => {
  const sets = [details, ...detailsByTheme[i]];
  return {
    title,
    ratio: i === 12 || i === 13 ? 766 / 484 : i === 14 ? 766 / 534 : i % 3 === 0 ? 766 / 510 : 1.5,
    image: root + (i + 1) + '.webp',
    layers: sets.map((_, j) => root + (j ? 'alt' + j : 'edited') + '/' + (i + 1) + '.webp'),
    spots: sets.flatMap((items, layer) =>
      items.map(([label, x, y, rx, ry, solid = 74]) => ({
        label,
        layer,
        solid,
        x: (100 * x) / 768,
        y: (100 * y) / 512,
        rx: (100 * rx) / 768,
        ry: (100 * ry) / 512,
        hitX: (100 * Math.max(28, rx * 0.91)) / 768,
        hitY: (100 * Math.max(28, ry * 0.91)) / 512,
      }))
    ),
  };
});
export const sources = [
  [2, '1470770841072-f978cf4d019e'],
  [5, '1501785888041-af3ef285b470'],
  [8, '1470252649378-9c29740c9fa8'],
  [11, '1469474968028-56623f02e42e'],
  [3, 'PIA01322', 'NASA/JPL-Caltech/STScI'],
  [6, 'PIA04921', 'NASA/JPL/California Institute of Technology'],
  [9, 'PIA03653', 'NASA/JPL-Caltech'],
  [12, 'PIA16884', 'NASA/CXC/JPL-Caltech/STScI'],
];

import { crowds } from './people.js';
import { medieval } from './medieval.js';
import { paintings } from './gallery.js';
import features from './features.json' with { type: 'json' };

export const themeCount = 15;
export const seekStart = themeCount * 10;
export const medievalStart = seekStart + crowds.length;
export const galleryStart = medievalStart + medieval.length;
export const collections = {
  spot: { start: 0, size: seekStart, title: '한눈탐정', tab: '테마 여행' },
  seek: { start: seekStart, size: crowds.length, title: '조선 한 바퀴', tab: '조선판' },
  medieval: { start: medievalStart, size: medieval.length, title: '중세의 하루', tab: '중세판' },
  gallery: { start: galleryStart, size: paintings.length * 10, title: '명화 산책', tab: '명화 시리즈' },
};
export const kindOf = (idx) =>
  idx < seekStart ? 'spot' : idx < medievalStart ? 'seek' : idx < galleryStart ? 'medieval' : 'gallery';
export const firstStage = (idx) => collections[kindOf(idx)].start;
export const lastStage = (idx) => firstStage(idx) + collections[kindOf(idx)].size - 1;
export const number = (idx) => idx - firstStage(idx) + 1;
export const stamp = (idx) => (idx < seekStart ? 'spot' + idx : 'seek-v2-' + idx);
export const variantIndex = (idx, n) =>
  idx >= galleryStart ? idx - ((idx - galleryStart) % 10) + n : (idx % themeCount) + n * themeCount;

for (const [i, points] of features.entries()) {
  const id = scenes.length + 1;
  scenes.push({
    title: data[i % themeCount][0] + ' · ' + (2 + Math.floor(i / themeCount)),
    image: root + 'extra/' + id + '.webp',
    ratio: 1.5,
    layers: [],
    procedural: true,
    spots: points.map(([x, y, effect]) => ({
      label: ['모양', '색상', '별빛'][effect],
      effect,
      x: x / 5.1,
      y: y / 3.4,
      hitX: 21 / 5.1,
      hitY: 21 / 3.4,
    })),
  });
}
for (const [folder, list] of [
  ['joseon', crowds],
  ['medieval', medieval],
]) {
  for (const [i, [title, coordinates]] of list.entries()) {
    scenes.push({
      title,
      image: root + folder + '/' + (i + 1) + '.webp',
      thumb: root + (folder === 'joseon' ? 'crowd' : folder) + '/t' + (i + 1) + '.webp',
      ratio: 1.5,
      layers: [],
      seek: true,
      spots: Array.from({ length: coordinates.length / 2 }, (_, j) => ({
        label: '인물 ' + (j + 1),
        x: coordinates[j * 2] / 4.8,
        y: coordinates[j * 2 + 1] / 3.2,
        hitX: 13 / 4.8,
        hitY: 16 / 3.2,
      })),
    });
  }
}
for (const { artist, works } of paintings) {
  for (const { title, source, ratio, points } of works) {
    const id = scenes.length - galleryStart + 1;
    // Features use a grid where the shorter dimension is 340. Keep each canvas uncropped.
    const w = Math.round(340 * Math.max(1, ratio)),
      h = Math.round(340 * Math.max(1, 1 / ratio));
    scenes.push({
      artist,
      title,
      source,
      ratio,
      image: root + 'gallery/' + id + '.webp',
      thumb: root + 'gallery/t' + id + '.webp',
      procedural: true,
      layers: [],
      spots: points.map(([x, y, effect]) => ({
        x: (100 * x) / w,
        y: (100 * y) / h,
        painting: true,
        hitX: 1900 / w,
        hitY: 1900 / h,
        effect,
        label: effect === 0 ? '모양' : '명암',
      })),
    });
  }
}
