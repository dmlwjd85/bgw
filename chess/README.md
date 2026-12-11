# 체스 (보드게임 월드)

한 대의 큰 태블릿(27인치 등)을 가로로 눕혀 놓고 두 사람이 마주 앉아 두는 체스입니다.
주소: https://dmlwjd85.github.io/bgw/chess/

- 규칙 엔진: `src/engine.ts`(수 생성·캐슬링·앙파상·승격), `src/game.ts`(기록·무승부 판정), `src/match.ts`(시계·기권·제안·저장)
- 앉는 방법: `src/layout.ts` — 긴 변(백 아래/흑 위), 짧은 변(백 왼쪽/오른쪽). 패널과 겹침 창은 앉은 사람 쪽으로 돌아갑니다.
- 말 디자인(설정에서 바꿈): 흑요석과 상아 · 네온 크리스털 · 갑옷 기사(3D, Three.js, 필요할 때만 불러옴) · 2D 가벼운 말(대체)
  - `src/geometry.ts` 말 모양, `src/scene3d.ts` 재질·조명·그림자·움직임, `src/sync.ts` 판과 3D 물체 맞추기
  - 새 디자인은 `THEMES_3D`에 재질을 더하고 `pieces.ts`의 목록과 `style.css`의 `body[data-pieces=…]`(판 재질)에 이름을 더하면 됩니다.
- 저장: 이 기기의 localStorage만 씁니다(서버·Firebase 없음).
- 테스트: `npm test` (perft, 캐슬링·앙파상·승격·메이트·스테일메이트, 시계, 저장, 3D 모양·맞추기)
- AI 대전: 새 게임 창에서 상대를 고릅니다 — 새내기 폰 · 노련한 나이트 · 무적의 킹. `src/ai.ts`가 스톡피시(웹어셈블리)를 따로 도는 일꾼에서 돌리고, AI와 둘 때만 불러옵니다(약 7MB).
  - 엔진: [Stockfish.js 17.1](https://github.com/nmrugg/stockfish.js) (GPLv3). 빌드할 때 `node_modules/stockfish`에서 `public/engine/`으로 복사하며, 라이선스 글도 `engine/LICENSE.txt`로 함께 배포합니다.
- 가볍게: 3D 판은 움직일 때만 다시 그리고, 그리는 크기는 한 변 1280픽셀까지, 말 그림자는 기본으로 끕니다(메뉴에서 켤 수 있음).
