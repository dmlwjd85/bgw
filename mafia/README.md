# 마피아 하우스

교실에서 쓰는 웹 마피아입니다. 선생님 화면이 교실 TV에서 사회를 보고, 학생은 폰이나 태블릿으로 들어옵니다. 놀이 규칙만 있고, 수업 질문 연결은 나중입니다. 자세한 판정 순서는 [RULES.md](RULES.md)에 있습니다.

배포 주소는 [https://dmlwjd85.github.io/bgw/mafia/](https://dmlwjd85.github.io/bgw/mafia/) 입니다.

## 실행

```bash
npm install
npm run dev
```

개발 주소는 `http://localhost:5174/bgw/mafia/` 입니다. Vite `base`는 `/bgw/mafia/` 입니다.

1. 첫 화면에서 **방 만들기 (방장)**를 누르고 방장 모드를 고릅니다. 진행자 모드(교실 TV로 진행), 참가 모드(방장도 한 자리에 앉아 참가), 마스터 모드(모두의 직업을 보는 참관) 중 하나입니다.
2. TV의 방 코드나 QR로 학생이 들어옵니다.
3. 이름 칸에 쓴 뒤 **정하기**를 누릅니다(3글자까지, 서로 달라야 함). 도트 인물 초상화 30장(남녀 15장씩) 중 하나를 고릅니다. 최대 15명까지 앉을 수 있습니다.
4. 선생님이 직업 수와 시간을 확인하고 **시작**을 누릅니다.

`?local=1` 을 붙이거나 `src/firebase-config.ts`의 `useFirebase`가 꺼져 있으면 **이 컴퓨터 시험 모드**입니다. 같은 브라우저의 탭끼리 BroadcastChannel로 동기화됩니다. 저장소에 올라간 설정은 Firebase 모드입니다.

```bash
npm test
npm run build
npm run preview
```

미리보기도 `/bgw/mafia/` 경로입니다.

## 배포

이 폴더는 `bgw` 저장소 안에 있습니다. `main`에 푸시되면 `.github/workflows/deploy-pages.yml`이 이 폴더를 테스트하고 빌드해 `boardgameworld-web/dist/mafia/`에 넣습니다. 룰렛도 같은 배포에 같이 들어갑니다.

## Firebase

교실의 여러 기기는 Firebase Realtime Database를 씁니다. 경로는 룰렛의 `rooms`와 겹치지 않는 `mafiaRooms/$code` 입니다. 규칙은 `rr/firebase/database.rules.json` 한 파일에 룰렛 규칙과 함께 있습니다. 콘솔에 올리는 일은 이 저장소 밖에서 합니다.

웹에 들어가는 설정값은 `src/firebase-config.ts`에 있습니다.

## 그림과 소리

배경은 `public/art/`의 도트 장면 다섯 장입니다(구글 제미나이로 그리고 오른쪽 아래 표시를 지운 1280×720). 대기실은 비 오는 밤 언덕 위 고딕 저택과 철문, 낮·밤·아침은 같은 연회장의 흐린 낮빛·번개 치는 밤·새벽빛, 룰렛방은 스포트라이트 아래 작은 원탁과 리볼버입니다. 러시안 룰렛과 같은 그림을 씁니다.

배경은 16:9 틀에 고정되어 화면 비율이 달라도 그림과 효과 좌표가 같이 움직입니다. 촛불·벽난로·가로등 빛이 흔들리고, 몇 초~20여 초마다 번개가 두 번 번쩍이며, 가끔 오른쪽 아치 창 윗부분에 사람 그림자가 스쳐 지나갑니다(`src/ui/scene.ts`의 `startAmbience`). 움직임 줄이기를 켠 기기에서는 멈춥니다. 경로는 `src/assets.ts`의 `ART.scenes`만 가리킵니다.

자리 그림(Gemini로 그린 도트 인물 초상화 30장)은 `public/art/portraits/`에 있고 `ART.icons`가 가리킵니다. 19~30번은 예전 데이터베이스 규칙(1~18)에서도 고를 수 있게 진짜 번호를 시각 값에 실어 보냅니다. 새 규칙은 `rr/firebase/database.rules.json`(1~30)입니다.

글꼴은 [Neo둥근모](https://github.com/neodgm/neodgm) 1.601입니다. 1990년대 비트맵 글꼴 둥근모꼴을 은빈 정(Dalgona.)이 트루타입으로 옮긴 글꼴이고, SIL Open Font License 1.1로 상업적 이용이 됩니다. 파일은 `public/fonts/neodgm.woff2`, 라이선스 전문은 `public/fonts/OFL.txt`입니다. 예약된 글꼴 이름 Neo둥근모, NeoDunggeunmo는 바꾸지 않고 그대로 씁니다.

비, 심장, 낮은 소리, 문, 천둥, 탄창, 총성은 WebAudio로 만들고 파일을 받지 않습니다. 음소거, 볼륨, 빗방울 개수는 각 기기에 있습니다. 약한 기기와 움직임 줄이기를 켠 브라우저는 빗방울을 적게 뿌리거나 끕니다.

## 앱으로 설치하기

- 첫 화면·방 코드 화면·대기실에 **📲 앱으로 설치** 버튼이 있습니다(이미 설치한 앱으로 열면 숨김).
- 안드로이드 Chrome·Edge: 브라우저 설치 창이 바로 뜹니다. 삼성 인터넷·카카오톡 등은 화면에 따라 설치 방법을 안내합니다.
- 아이폰·아이패드: 웹에서는 설치 창을 띄울 수 없어 공유 버튼 → **홈 화면에 추가** 순서를 안내합니다.
- `public/manifest.webmanifest`, `public/icons/`, `public/sw.js`(늘 인터넷 먼저, 끊겼을 때만 보관본)로 구성됩니다.
