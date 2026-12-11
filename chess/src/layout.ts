// 앉는 방법에 따른 판 회전과 양쪽 패널의 위치·방향.
import type { Color } from './engine';

export type Seating = 'long' | 'short-wl' | 'short-wr';

export interface PanelPlacement {
  /** 화면에서 패널이 놓이는 쪽 */
  side: 'left' | 'right';
  /** 패널 내용을 돌리는 각도(시계 방향). 그 자리에 앉은 사람 쪽을 향한다. */
  rot: 0 | 90 | 180 | 270;
}

export interface Layout {
  /** 판 전체를 돌리는 각도(시계 방향) */
  board: 0 | 90 | 270;
  panels: Record<Color, PanelPlacement>;
}

export function layoutFor(seating: Seating): Layout {
  switch (seating) {
    // 긴 변에 마주 앉기: 백은 아래, 흑은 위. 각자 오른손 쪽 패널에 잡은 말을 둔다.
    case 'long':
      return { board: 0, panels: { w: { side: 'right', rot: 0 }, b: { side: 'left', rot: 180 } } };
    // 짧은 변에 마주 앉기: 백이 왼쪽 끝에 앉는다. 판은 시계 방향으로 90도.
    case 'short-wl':
      return { board: 90, panels: { w: { side: 'left', rot: 90 }, b: { side: 'right', rot: 270 } } };
    case 'short-wr':
      return { board: 270, panels: { w: { side: 'right', rot: 270 }, b: { side: 'left', rot: 90 } } };
  }
}
