# 보드게임 월드 스토어 앱 (`app/`)

웹(GitHub Pages)으로 배포하던 보드게임 월드를 구글플레이에 올릴 수 있는 앱으로 싸는 폴더입니다.
[Capacitor](https://capacitorjs.com) 9를 씁니다. 웹 화면 파일을 앱 안에 담고, 안드로이드 껍데기가 그 파일을 엽니다.
같은 구조에 iOS 프로젝트를 더하면 애플 앱스토어용도 만들 수 있습니다(맨 아래).

웹 배포(`.github/workflows/deploy-pages.yml`)는 그대로입니다. 이 폴더는 웹 배포에 영향을 주지 않습니다.

## 폴더 구성

| 위치 | 내용 |
| --- | --- |
| `app/capacitor.config.json` | 앱 ID(`io.github.dmlwjd85.bgw`), 앱 이름(보드게임 월드), 웹 폴더(`www`) |
| `app/scripts/build-web.mjs` | 허브와 게임 4개(룰렛, 마피아, 조선의 거상, 체스)를 앱용으로 빌드해 `app/www/`에 모읍니다 |
| `app/www/` | 빌드할 때마다 새로 만드는 웹 화면(저장소에는 넣지 않음) |
| `app/android/` | 안드로이드 프로젝트(아이콘, 시작 화면, 버전, 서명 설정) |
| `shared/app-shell.js` | 앱 안에서만 달라지는 동작을 모은 공통 부품 |
| `.github/workflows/build-android.yml` | GitHub에서 APK·AAB를 만드는 작업 |

## 앱용 웹 빌드가 웹과 다른 점

빌드할 때 `VITE_BGW_APP=1`을 주면 앱용이 됩니다(`build-web.mjs`가 넣어 줍니다). 이 값이 없으면 지금까지와 똑같은 웹 빌드입니다.

- 주소가 `/bgw/`가 아니라 `/`에서 시작합니다. 앱 안에서는 화면이 `https://localhost/`로 열립니다.
- 앱 안에서는 폴더 주소(`./mafia/`)가 열리지 않아 게임으로 가는 주소에 `index.html`을 붙입니다.
- 초대 링크와 QR은 공개 사이트 주소(`https://dmlwjd85.github.io/bgw/…`)로 만듭니다. 앱 안의 주소는 다른 기기가 열 수 없기 때문입니다. 그래서 QR을 찍은 친구는 웹으로 들어오고, 앱과 웹이 같은 방에서 만납니다.
- '앱으로 설치', '업데이트 확인' 단추와 서비스 워커는 뺍니다. 앱 업데이트는 스토어가 합니다.

새 게임을 더할 때는 `build-web.mjs`의 `projects`와 `pages`에 한 줄씩 넣고, 다른 기기에 보여 줄 주소는 `shareRoot()`, 게임으로 가는 주소는 `pageHref()`를 쓰면 됩니다.

## 빌드하기

### GitHub에서 (컴퓨터에 아무것도 설치하지 않아도 됨)

- `app/` 아래를 고친 PR을 열면 **Build Android app** 작업이 시험용 APK를 만듭니다. 작업 화면 아래 Artifacts의 `boardgameworld-test-apk`를 내려받아 안드로이드 기기에 설치해 볼 수 있습니다.
- 스토어에 올릴 파일은 Actions 탭 → Build Android app → **Run workflow**로 만듭니다. 서명 키가 등록되어 있으면 `boardgameworld-store-aab`(AAB)가 함께 나옵니다.

### 내 컴퓨터에서

Node.js 24 이상, JDK 21, Android Studio(안드로이드 SDK)가 필요합니다.

```bash
node app/scripts/build-web.mjs --install   # 웹 화면을 app/www 에 모음 (처음에는 --install)
cd app
npm ci
npx cap sync android                        # app/www 를 안드로이드 프로젝트로 복사
npx cap open android                        # Android Studio 로 열어 실행
```

## 스토어에 올리기 전에 직접 하실 일

아래는 계정, 돈, 서명, 약관이 걸려 있어 본인이 해야 합니다.

1. **앱 ID 확정.** 지금은 `io.github.dmlwjd85.bgw`입니다. 구글플레이에 한 번 올리면 바꿀 수 없습니다. 바꾸려면 `capacitor.config.json`, `android/app/build.gradle`(namespace, applicationId), `android/app/src/main/res/values/strings.xml`, `MainActivity.java`의 package와 폴더 경로를 함께 고칩니다.
2. **구글플레이 개발자 계정.** 등록비가 있습니다. 2023년 11월 13일 이후에 만든 개인 계정은 정식 출시 전에 테스터 12명 이상이 14일 동안 참여하는 비공개 테스트를 거쳐야 합니다(2026년 12월 Play Console 고객센터 기준).
3. **업로드 키 만들기와 등록.** 키와 비밀번호는 저장소에 넣지 말고 안전한 곳에 따로 보관하세요. 잃어버리면 같은 키로 업데이트를 올릴 수 없습니다.
   ```bash
   keytool -genkeypair -v -keystore upload-key.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
   base64 -w0 upload-key.jks > upload-key.base64.txt   # macOS: base64 -i upload-key.jks
   ```
   저장소 Settings → Secrets and variables → Actions에 네 가지를 등록합니다: `BGW_KEYSTORE_BASE64`(위 텍스트 파일 내용), `BGW_KEYSTORE_PASSWORD`, `BGW_KEY_ALIAS`(위 예시는 `upload`), `BGW_KEY_PASSWORD`.
4. **스토어 등록 정보.** 앱 이름과 설명, 512×512 아이콘(`boardgameworld-web/public/pwa-512.png`), 1024×500 대표 이미지, 휴대폰 화면 캡처, 개인정보처리방침 주소, 데이터 보안 양식(익명 로그인과 방 정보를 Firebase에 저장), 콘텐츠 등급 설문, 대상 연령.
5. **콘텐츠 등급.** 마피아(총소리 연출)가 들어 있습니다. 등급 설문에서 어떻게 분류되는지는 설문을 해 봐야 압니다. 고스톱은 이 저장소에서 빠져 앱에 들어가지 않습니다.
6. **광고 제거 상품과 AdMob ID.** Play Console에 1회 상품 `bgw_full_pass`(광고 제거 · 후원 패스)를 만들고 가격을 정합니다. AdMob 실제 앱 ID·보상형 단위 ID는 `shared/ads/config.js`에서 바꿉니다. 아래 '이용권 구조'와 '광고'를 보세요.

## 이용권 구조 (게임 7종 무료, 광고 제거 1회 결제)

허브의 7종 게임(마피아 하우스·에어하키·한눈탐정·물빛정원·조선 대행수·체스·장기)은 설치 후 모두 무료입니다. 하루 횟수 제한과 유료 잠금은 없습니다. 한 번 사는 상품은 **광고 제거 · 후원 패스**뿐이고, 예전 평생 이용권 `bgw_full_pass`를 이미 산 사람은 자동으로 광고 제거 상태가 됩니다. 공통 코드는 `shared/store/`에 있고, 허브와 게임은 `store` 하나만 가져다 씁니다.

| 파일 | 맡은 일 |
| --- | --- |
| `catalog.js` | 상품 ID와 기본 게임 목록. 게임은 모두 무료입니다 |
| `entitlements.js` | 광고 제거 여부, 구매, 구매 복원, 이용 내역. 저장 키 `bgw.store.owned.v1`은 그대로입니다 |
| `trial.js` | 예전 하루 횟수 기록. 지금은 쓰지 않고, 기기에 남은 값도 지우지 않습니다 |
| `access.js` | 게임이 이용 가능 여부를 묻는 곳. 지금은 항상 허용합니다 |
| `billing.js` | 결제 연결 자리 |
| `play-billing.js` | 안드로이드 앱에서 NativePurchases 플러그인을 연결합니다 |
| `guardian.js` | 보호자 확인(곱셈 문제) |

- **게임은 구매 없이 전부 열립니다.** 웹(GitHub Pages)과 앱 모두 같습니다. 기존 기록·도감·이어하기·구매 저장 키는 지우지 않습니다.
- **구매 메뉴는 보호자 메뉴 안에만 있습니다.** 스토어 앱의 허브 맨 아래 '설정 · 보호자 메뉴'에서 곱셈 문제를 풀면 광고 제거 · 후원 패스 구매, 구매 복원, 이용 내역이 보입니다.
- **구매 복원은 로그인 없이 됩니다.** 예전 `bgw_full_pass` 구매도 광고 제거로 이어집니다.
- **가격은 코드에 없습니다.** Play Console에서 상품을 만들 때 정합니다. 상품 ID는 기존과 같이 `bgw_full_pass`입니다.

무료 횟수와 구매 기록은 기기에 적어 두는 값이라 기기를 잘 아는 사람은 고칠 수 있습니다. 구매 기록은 앱을 켤 때 스토어 목록으로 다시 맞추고, 더 단단히 하려면 서버 확인이 필요합니다.

## 광고

전면·배너 광고는 없습니다. 플레이어가 단추를 눌렀을 때만 **보상형 광고**를 보여 주고, 끝까지 보면 힌트·보너스 물방울·이어하기 같은 선택 보상을 줍니다. 광고를 보지 않아도 게임은 그대로 할 수 있습니다.

- 설정 한곳: `shared/ads/config.js`. 기본값은 Google 공식 테스트 ID입니다. 실제 ID가 나오면 이 파일(또는 `VITE_ADMOB_APP_ID`, `VITE_ADMOB_REWARDED_ID`)만 바꾸고 `node app/scripts/sync-admob.mjs`를 실행합니다.
- 가족 안전: 기본으로 아동 대상 태그, 동의 연령 미만 태그, 광고 등급 G, 비맞춤형 광고를 켭니다. 끄려면 `familySafe`를 false로 두거나 `VITE_ADMOB_FAMILY_SAFE=0`을 줍니다.
- 웹(GitHub Pages)에는 광고 SDK가 없어 보상 단추를 숨기고, 호출해도 오류 없이 지나갑니다.
- 광고 제거를 산 사람은 같은 보상을 광고 없이 받습니다.

대상 연령에 어린이가 포함되면 구글플레이 가족 정책을 따라야 합니다. 어린이에게 보이는 광고는 가족 자체 인증 광고 SDK 요건이 있을 수 있으니, 출시 전에 Play Console 안내를 다시 확인하세요.

인앱결제: 게임 속 재화와 실제 돈이 구분되어야 하고, 구매를 부추기는 연출은 안 됩니다. 광고 제거 1회 상품만 팔고 구매 화면을 보호자 메뉴 안에 둡니다.

## 로그인

구글 계정 로그인은 넣지 않습니다(2026년 12월 13일 결정). 앱에서도 웹과 같이 가입이나 로그인 화면 없이 바로 놉니다. 방을 만들고 이어 하는 데 쓰는 Firebase 익명 로그인은 그대로이고, 이메일이나 비밀번호 같은 계정 정보를 묻지 않습니다. 계정이 없으므로 기록을 다른 기기로 옮기는 기능은 없습니다.

국내에서는 만 14세 미만 아동의 개인정보를 모을 때 법정대리인 동의가 필요한 점도 광고 설계에 영향을 줍니다. 법적 판단은 전문가 확인이 필요합니다.

## 나중에 애플 앱스토어로 넓히기

Mac과 Xcode, 애플 개발자 계정(연회비)이 필요합니다. 웹 화면과 `shared/app-shell.js`는 그대로 쓰고, `app/`에서 `npm install @capacitor/ios` → `npx cap add ios` → `npx cap sync ios`로 iOS 프로젝트를 더합니다. 애플은 웹사이트를 그대로 싼 앱을 반려하는 일이 있고, 어린이 대상 앱의 광고 규정이 구글과 다르므로 그때 다시 확인해야 합니다.

## 아직 확인하지 못한 것

- 실제 안드로이드 기기에서의 실행. 소리, 진동, 화면 꺼짐 방지, 전체 화면, 화면 가장자리 여백, 체스 AI 엔진, 기기 음성으로 읽어 주는 대사(마피아의 일부)가 앱 안에서도 웹과 같게 동작하는지 기기에서 확인이 필요합니다.
- 앱 크기. 한눈탐정 그림만 약 208MB라 전체가 280MB쯤 됩니다. 구글플레이 기본 모듈 한도(500MB, 2026년 12월 기준) 안이지만 내려받기에 부담이 될 수 있습니다.
- 웹을 새로 배포해도 앱은 스토어에 새 버전을 올려야 바뀝니다. 방 규칙이 크게 바뀌는 업데이트는 웹과 앱을 함께 올려야 서로 만날 수 있습니다.
