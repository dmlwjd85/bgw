# 숨은 인물 찾기 배경음악·멘트 (아직 게임 화면에 연결하지 않은 준비물)

숨은 인물 찾기 게임이 저장소에 아직 없어서(2026-12-13 확인), 게임 화면과 상관없이 쓸 수 있는 부품만 먼저 만들어 두었습니다.

- `bgm-1~3.mp3`: 김홍도 풍속화풍 국악 연주곡 3곡(비단 가게 한낮 / 햇살 마당 잔치 / 돌담길 오후). 3초 크로스페이드 루프, 가사 없음.
- `sound.js`: 끊김 없는 반복 재생(`playMusic(url)`, `stopMusic()`, `holdMusic(true/false)`). 음량은 효과음보다 작게(0.14).
- `songs.js`: 곡 목록과 저장값(`hidden-bgm`, `hidden-bgm-song`)
- `quips.js`: 숨은 인물을 찾을 때마다 쓸 멘트 86줄 + 빠른 연속 12줄 + 마지막 12줄, `quipKind()`·`createPicker()`로 종류 판정과 반복 방지
- 연결 방법은 한눈탐정(`src/lens/main.jsx`, `useQuip.js`, PR #180)과 같습니다: 첫 터치 뒤 재생, `pagehide`에서 정지, 정답이 늘어날 때 멘트 표시(`pointer-events: none`, 1.7초).
