# 우리 반 러시안 룰렛

삼봉초 6학년 교실에서 쓰는 웹 보드게임입니다. 선생님 컴퓨터가 교실 TV에 공용 보드판을 보여주고, 모둠 6개(2명씩, 기기 1대)는 폰이나 태블릿에서 조사와 행동을 고릅니다. 원작은 넷플릭스 데블스 플랜 시즌3 2일차 감옥 매치 러시안 룰렛이고, 1차는 놀이만 있습니다.

배포 주소는 [https://dmlwjd85.github.io/bgw/rr/](https://dmlwjd85.github.io/bgw/rr/) 입니다.

## 실행

```bash
npm install
npm run dev
```

개발 주소는 `http://localhost:5173/bgw/rr/` 입니다. Vite `base`는 `/bgw/rr/` 입니다.

1. 선생님 화면에서 **교실 화면**을 열고 **방 만들기**를 누릅니다.
2. TV에 나온 방 코드나 QR로 모둠 기기가 들어옵니다.
3. 빈 자리 1번부터 6번을 고르고, 6자리가 차면 선생님이 **시작**을 누릅니다.

`src/firebase-config.ts`의 `useFirebase`가 false이거나 그 파일이 없으면 **이 컴퓨터 시험 모드**입니다. 같은 브라우저의 탭끼리 동기화되므로, 탭 7개(호스트 1, 모둠 6)로 한 판을 끝까지 해볼 수 있습니다. 저장소에 올라간 설정은 Firebase 모드입니다.

```bash
npm test
npm run build
npm run preview
```

미리보기도 `/bgw/rr/` 경로입니다.

## 규칙 (1차)

- 약실 6칸, 탄환 2발. 시작 총구는 1번부터 6번 가운데 무작위.
- 크레딧 16개. 남은 수는 그 모둠만 압니다.
- 공개 조사 1, 비공개 조사 2, 1칸 회전 3, 2칸 회전 4.
- 조작은 한 번에 1개에서 3개. 합이 6이 되면 그 모둠이 붙어 있는 두 칸을 바꿉니다. 6을 넘긴 값은 사라지고 적립은 0이 됩니다. 한쪽에만 탄환이 있으면 자리가 바뀌고, 둘 다 있거나 둘 다 없으면 그대로입니다.
- 자발적 패스와 비공개 조사, 조작은 교실 화면에 **비공개 행동 완료**로만 나옵니다.
- 차례는 45초. 시간이 지나면 크레딧 없이 **시간 초과 패스**가 교실 화면에 공개됩니다. 선생님은 30초씩 연장하거나 일시정지, 강제 패스를 할 수 있습니다.
- 크레딧을 다 쓴 모둠은 차례가 오면 자동 패스하고, 이것도 비공개 행동으로만 보입니다.
- 3모둠이 크레딧을 다 쓰면 총구가 가리킨 자리부터 시계 방향으로 격발합니다. 탄환이 있는 2모둠이 이번 판 아웃이고, 생존 4모둠은 별을 받습니다.
- 조작으로 바뀐 내용은 그 모둠 화면과, 판이 끝난 뒤 호스트 **다시보기**에만 남습니다.
- 옆자리하고만 작게 말하는 규칙은 안내문으로 알립니다. 앱이 대화를 막지는 않습니다.
- 수업 문제는 없습니다. `questionSetEnabled`는 꺼져 있고, 행동 전후에 끼울 자리는 `src/game/question-hook.ts`에 있습니다.

## 배포 (GitHub Pages)

이 폴더는 보드게임월드(`bgw`) 저장소 안에 있습니다. `main`에 푸시되면 `.github/workflows/deploy-pages.yml`이 이 폴더를 빌드해 `boardgameworld-web/dist/rr/`에 넣고, 그 사이트를 `gh-pages` 브랜치 루트로 올립니다. 주소는 [https://dmlwjd85.github.io/bgw/rr/](https://dmlwjd85.github.io/bgw/rr/) 입니다.

사이트 경로는 `/bgw/rr/` 입니다. 이 게임만 따로 배포하는 워크플로는 두지 않습니다. 보드게임월드와 같이, Settings → Pages → Source는 **Deploy from a branch**, 브랜치 `gh-pages`, 폴더 `/ (root)` 입니다.

## Firebase 연결

교실의 여러 기기를 묶을 때는 Firebase Realtime Database를 씁니다. 웹에 들어가는 `apiKey`, `authDomain`, `databaseURL`, `projectId`는 클라이언트에 공개되는 값이라 `src/firebase-config.ts`에 적어 저장소에 올립니다. GitHub Actions(`.github/workflows/deploy-pages.yml`)가 이 파일을 포함해 빌드하기 때문입니다.

배포 프로젝트는 `sambong-world-2026`입니다. Realtime Database, 익명 로그인, `firebase/database.rules.json` 규칙은 이미 연결되어 있습니다. `useFirebase`가 `true`이면 교실 화면에 **Firebase 연결됨**이 나옵니다.

다른 프로젝트로 바꿀 때만 `src/firebase-config.example.ts`를 참고해 `src/firebase-config.ts`의 값을 바꿉니다. 데이터베이스 규칙을 바꿀 때는 `firebase/database.rules.json`을 콘솔 규칙과 같이 맞춥니다.

`src/firebase-config.ts`가 없거나 `useFirebase`가 false이면 로컬 시험 모드로 동작합니다.

### 비밀을 나누는 방법

호스트(선생님 화면)가 판의 기준입니다. 약실의 진짜 탄환, 모둠별 남은 크레딧, 조작 적립, 다시보기 기록은 호스트만 가집니다.

- **로컬 시험 모드:** 비밀은 호스트 탭의 메모리와 `sessionStorage`에만 있습니다. 다른 탭은 읽을 수 없습니다. 학생 탭으로 가는 개인 결과(내 크레딧, 내가 본 칸)는 자리 키로 암호화합니다. 같은 컴퓨터에서 개발자 도구로 입장 메시지를 보면 그 키를 얻을 수 있으므로, 로컬 모드는 시험용입니다.
- **Firebase:** `secret`은 호스트만 읽고 씁니다. `private/{기기 uid}`는 그 기기만 읽습니다. `actions/{기기 uid}`는 그 기기만 쓰고 호스트만 읽습니다. 명세의 `private/자리번호`를 uid로 둔 이유는, 로그인 없이 자리 번호만으로는 "그 자리 기기만" 규칙을 만들 수 없기 때문입니다. 자리 번호는 데이터 안에 들어 있습니다.

학생 기기를 새로고침하면 같은 자리로 돌아옵니다. 호스트 탭을 유지하세요. 로컬 모드에서 호스트 탭을 새로고침하면 그 탭의 `sessionStorage`로 방이 이어집니다.

## 그림과 글꼴

`assets/README.md`에 파일 이름, 크기, 투명 배경, 용도가 있습니다. 같은 이름으로 파일을 바꾸면 그림만 교체됩니다.

화면 글꼴은 둥근모꼴(DungGeunMo)입니다. 글꼴 파일의 이름표에는 제작자 김중태, Public Domain, 버전 1.200이라고 적혀 있습니다. `assets/dunggeunmo.woff2`는 한글 음절과 기본 라틴 문자를 남긴 부분집합입니다. 효과음은 파일을 두지 않고 브라우저 WebAudio로 만듭니다. 음소거와 볼륨은 그 기기에 저장됩니다.
