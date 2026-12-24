import { afterEach } from 'vitest';

/**
 * AI끼리 두는 긴 시험이 연달아 돌면 시험 일꾼이 본체에 답할 틈이 없어 60초 뒤 'onTaskUpdate' 오류가 난다.
 * 시험 하나가 끝날 때마다 숨을 돌리게 한다.
 */
afterEach(() => new Promise<void>((done) => setTimeout(done, 5)));
