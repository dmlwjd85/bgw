/**
 * 배포용 값은 src/firebase-config.ts 에 있습니다. 웹 설정값이라 저장소에 올립니다.
 * 다른 프로젝트로 시험할 때만 이 파일을 복사해 값을 채우세요.
 * useFirebase 가 false 이거나 그 파일이 없으면, 같은 컴퓨터의 여러 탭으로 시험하는 로컬 모드로 동작합니다.
 */
export const useFirebase = false;

export const firebaseConfig = {
  apiKey: '',
  authDomain: '',
  databaseURL: '',
  projectId: '',
};
