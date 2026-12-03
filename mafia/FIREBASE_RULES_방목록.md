# 마피아 방 목록·자동 정리용 데이터베이스 규칙 추가

Firebase 콘솔 → Realtime Database → **규칙** 탭에서 아래 두 군데만 고치고 **게시**를 누르세요.
(다른 앱의 규칙도 같은 곳에 있으니, 전체를 덮어쓰지 말고 이 부분만 바꿉니다.)

## 1. `"mafiaRooms"` 바로 위에 이 덩어리를 새로 붙여 넣기

```json
"mafiaLobby": {
  ".read": "auth != null",
  ".indexOn": [
    "activeAt"
  ],
  "$code": {
    ".write": "auth != null && (root.child('mafiaRooms').child($code).child('hostUid').val() === auth.uid || (!newData.exists() && (!root.child('mafiaRooms').child($code).exists() || data.child('activeAt').val() < now - 1200000)))",
    "code": {
      ".validate": "newData.isString() && newData.val() === $code"
    },
    "phase": {
      ".validate": "newData.isString() && newData.val().length <= 12"
    },
    "day": {
      ".validate": "newData.isNumber()"
    },
    "humans": {
      ".validate": "newData.isNumber()"
    },
    "bots": {
      ".validate": "newData.isNumber()"
    },
    "alive": {
      ".validate": "newData.isNumber()"
    },
    "activeAt": {
      ".validate": "newData.isNumber()"
    },
    "createdAt": {
      ".validate": "newData.isNumber()"
    },
    "updatedAt": {
      ".validate": "newData.isNumber()"
    },
    "$other": {
      ".validate": false
    }
  }
},
```

## 2. `"mafiaRooms"` → `"$code"` 바로 아래 `".write"` 한 줄을 이것으로 바꾸기

```json
".write": "!newData.exists() && auth != null && (data.child('hostUid').val() === auth.uid || root.child('mafiaLobby').child($code).child('activeAt').val() < now - 1200000)",
```

- 1번: 방장 기기가 자기 방 요약(단계·인원·마지막 반응 시각)을 올리고, 누구나(로그인한 기기) 목록을 볼 수 있게 합니다.
- 2번: 원래처럼 방장은 언제든 자기 방을 지울 수 있고, **사람의 반응이 20분(1,200,000ms) 넘게 없는 방**만 다른 방장 기기가 대신 지울 수 있게 합니다.
- 규칙을 올리기 전에도 게임은 그대로 되고, 방장 기기가 켜져 있으면 20분 무반응 방은 그 기기가 스스로 닫습니다.
