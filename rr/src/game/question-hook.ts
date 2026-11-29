/**
 * 2차에서 수업 문제를 끼우는 자리.
 * 호스트가 행동을 판정하기 직전(beforeAction)과 직후(afterAction)에 호출한다.
 * 1차는 questionSetEnabled 가 항상 false 이고, 훅은 곧장 통과한다.
 * 보너스 크레딧이나 비공개 조사 보상은 여기에만 연결하면 된다.
 */
export interface QuestionHookContext {
  seat: number;
  actionType: string;
  roomCode: string;
  questionSetEnabled: false;
}

export interface QuestionHookResult {
  proceed: boolean;
  bonusCredits?: number;
  grantPrivateInvestigate?: boolean;
}

export function questionSetEnabled(): false {
  return false;
}

export async function beforeAction(_ctx: QuestionHookContext): Promise<QuestionHookResult> {
  return { proceed: true };
}

export async function afterAction(_ctx: QuestionHookContext): Promise<QuestionHookResult> {
  return { proceed: true };
}
