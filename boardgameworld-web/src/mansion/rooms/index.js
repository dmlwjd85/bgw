import { dining } from './dining.js';
import { hall } from './hall.js';
import { library } from './library.js';
import { kitchen } from './kitchen.js';
import { bedroom } from './bedroom.js';
import { nursery } from './nursery.js';
import { bathroom } from './bathroom.js';
import { attic } from './attic.js';
import { cellar } from './cellar.js';
import { greenhouse } from './greenhouse.js';
import { carousel } from './carousel.js';
import { mirror } from './mirror.js';
import { ghosttrain } from './ghosttrain.js';
import { dressing } from './dressing.js';
import { circus } from './circus.js';
import { wheel } from './wheel.js';
import { shooting } from './shooting.js';
import { puppet } from './puppet.js';
import { bumper } from './bumper.js';
import { candy } from './candy.js';

/** 테마마다 장소를 모은다. place: '…이 이겼어요'와 별명에 쓰는 짧은 이름, secret: 이야기를 다 읽었을 때 나오는 [첫 화면, 결과 화면] 글 */
export const themes = [
  {
    id: 'mansion',
    name: '버려진 저택',
    place: '저택',
    rooms: [dining, hall, library, kitchen, bedroom, nursery, bathroom, attic, cellar, greenhouse],
    secret: ['비어 있던 두 자리가 채워졌어요. 저택의 이야기를 모두 읽었어요.', '그날 밤, 식탁의 두 자리가 채워졌다. 저택의 이야기를 모두 읽었어요.'],
  },
  {
    id: 'park',
    name: '멈춘 놀이공원',
    place: '놀이공원',
    rooms: [carousel, mirror, ghosttrain, dressing, circus, wheel, shooting, puppet, bumper, candy],
    secret: ['마지막 손님이 돌아왔어요. 놀이공원의 이야기를 모두 읽었어요.', '그날 밤, 멈췄던 회전목마가 한 바퀴를 돌았다. 놀이공원의 이야기를 모두 읽었어요.'],
  },
];
export const rooms = themes.flatMap((t) => t.rooms);
