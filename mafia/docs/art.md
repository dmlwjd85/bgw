# 마피아 하우스 그림 만드는 길

그림은 전부 `public/art`의 도트 그림이고, 경로는 `src/assets.ts`만 가리킨다. 도형(SVG·CSS)으로 그림을 대신하지 않는다.

## 세 가지 원칙

1. **원본에서 바로 만든다.** 이미 줄이고 압축한 그림을 다시 줄이면 점이 사라진다. 원본(2752×1536 PNG)은 제작 노트북 `ComfyUI/output/mafia_art`에 있고, 초상화 원본 시트는 `ComfyUI/output/mafia_assets`에 있다. 저장소에는 넣지 않는다(장당 5MB).
2. **줄일 때는 부드럽게, 키울 때는 또렷하게.** `image-rendering: pixelated`는 그림을 *키울* 때만 쓴다. 줄일 때 쓰면 점이 군데군데 빠져 자글거린다. 배경·초상화는 화면보다 크게 준비해 브라우저가 부드럽게 줄이게 하고, 폰에서 키워 보이는 세로 컷신만 pixelated로 둔다.
3. **한 화면에 탁자는 하나.** 폰의 탁자 칸은 `table-hall-day/night.webp`(탁자를 치운 방) 위에 `round-table.webp`를 얹는다. 긴 연회 탁자가 있는 `day-hall.webp`는 TV·안내 화면의 배경으로만 쓴다.

## 도구(`art-src/`)

| 파일 | 하는 일 | 쓰는 원본 |
| --- | --- | --- |
| `hall.py` | 연회 탁자를 치우고 양탄자와 난로·창을 이어 붙여 탁자 칸의 방을 만든다 | `final_day.png`, `final_night.png` |
| `table.py` | 게임판 그림에서 둥근 탁자만 오려 위에서 본 각도로 편다 | `final_board.png` |
| `match.py` → `faces.py` | 원본 시트에서 초상화 자리를 찾아 90장을 다시 오리고, 여섯 색 벽지 바탕을 깐다 | 초상화 시트 |
| `redot.py` | 공통: 점 크기 맞추기와 키우기 | |
| `sights.py` | 사건 현장 여섯 장: 단서 방 그림을 한밤으로 가라앉히고 컷신 속 인물의 그림자를 세운다 | `public/art`의 그림만 |
| `trial.py` | 최후의 변론 무대(`trial-hall.webp`): 탁자를 치운 밤의 방에 한 줄기 불빛과 양탄자 위의 둥근 빛을 얹는다 | `public/art`의 그림만 |

`MAFIA_ORIG`(큰 원본 폴더)와 `MAFIA_SHEETS`(초상화 시트 폴더)를 환경 변수로 넘긴다. 불빛 위치(난로·촛대·번개 창)는 `src/style.css`의 `.backdrop` 아래에 있으니, 배경을 바꾸면 함께 맞춘다.
