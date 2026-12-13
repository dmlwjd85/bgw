import { describe, expect, it } from 'vitest';
import { homePath } from './home';
import { manualDialogHtml } from './manual';

describe('마피아 하우스 홈', () => {
  it.each(['#rooms', '#play', '#host', '?role=host', '?room=1234#play'])('%s에서 다시 입장하지 않는다', route => {
    expect(homePath('https://example.org/bgw/mafia/' + route)).toBe('/bgw/mafia/');
  });

  it('연결 방식과 설치 경로는 유지한다', () => {
    expect(homePath('https://example.org/mafia/?local=1&room=1234&role=host#host')).toBe('/mafia/?local=1');
  });

  it('모달 설명서 안에서도 홈으로 갈 수 있다', () => {
    expect(manualDialogHtml()).toContain('data-mafia-home');
  });
});
