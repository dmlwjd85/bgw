/**
 * 배포용 값은 src/firebase-config.ts 에 있다.
 * useFirebase 가 false 이거나 그 파일이 없으면, 같은 컴퓨터의 여러 탭으로 시험하는 로컬 모드로 동작한다.
 * 주소에 ?local=1 을 붙여도 로컬 모드가 된다.
 */
export const useFirebase = false;

export const firebaseConfig = {
  apiKey: '',
  authDomain: '',
  databaseURL: '',
  projectId: '',
};
