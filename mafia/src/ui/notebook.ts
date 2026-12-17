import type { PrivateState, PublicState } from '../game/types';
import { esc } from './text';

/** 지금 퍼즐 시트로 띄울 쪽지. 풀었거나 투표가 시작되어 퍼즐이 사라졌으면 없다. */
export function puzzleSlip(self: PrivateState | null, puzzleId: number | null) {
  if (!self || puzzleId == null) return undefined;
  return (self.mySlips ?? []).find((slip) => slip.id === puzzleId && slip.puzzle);
}

/** 수첩·퍼즐 시트. player-view는 열고 닫기만 맡긴다. puzzleMsg는 퍼즐 시트 안에 띄울 안내(틀린 답 등)이다. */
export function notebookHtml(pub: PublicState, self: PrivateState, puzzleId: number | null, puzzleMsg = ''): string {
  if (!pub.config.slips) return '';
  const slips = self.mySlips ?? [];
  const cards = slips
    .map((slip) => {
      const label = slip.locked ? '잠김' : slip.half ? '반쪽' : slip.status === 'relic' ? '유품' : '열림';
      const puzzle =
        slip.locked && slip.puzzle && pub.phase !== 'vote' && pub.phase !== 'reveal'
          ? `<button type="button" data-act="slip-puzzle" data-id="${slip.id}">퍼즐 풀기</button>`
          : '';
      const reveal = !slip.locked ? `<button type="button" data-act="slip-reveal" data-id="${slip.id}">쪽지 보이기</button>` : '';
      return `<li class="slip-card"><b>${label}</b><p>${slip.locked ? '아직 봉인되어 있습니다.' : esc(slip.text)}</p>${puzzle}${reveal}</li>`;
    })
    .join('');
  const relic = (pub.slipPublic ?? [])
    .map((row) => `<li><b>${pub.phase==='ended' && row.forged ? '가짜' : row.half ? '반쪽' : '공개'}</b> ${esc(pub.seats[row.owner]?.name ?? '')} · ${esc(row.text)}</li>`)
    .join('');
  const rates =
    pub.config.difficulty === 'hard'
      ? ''
      : `<section><h3>가능한 세계</h3><p>남은 조합 ${self.worldCount ?? 0}개</p>${
          (self.worldRates ?? []).map((row) => `<p>${esc(pub.seats[row.seat]?.name ?? '')} ${Math.round(row.rate * 100)}%</p>`).join('')
        }${(self.worldClear ?? []).map((seat) => `<p>${esc(pub.seats[seat]?.name ?? '')} 절대 아님</p>`).join('')}</section>`;
  const forge = self.forge
    ? `<section><h3>위조 쪽지</h3><p class="quiet">거짓말은 놀이의 일부입니다. 숨은 쪽지와의 부딪힘은 알려 주지 않습니다.</p>${self.forge.options
        .map((option) => `<button type="button" data-act="slip-forge" data-choice="${option.id}">${esc(option.text)}${option.clashesPublic ? ' · 부딪힘' : ' · 통과'}</button>`)
        .join('')}</section>`
    : '';
  const openPuzzle = puzzleSlip(self, puzzleId);
  const puzzle = openPuzzle?.puzzle
    ? `<div class="claim-veil" data-act="slip-close"><div class="claim-sheet" role="dialog" aria-label="쪽지 퍼즐"><button type="button" class="pop-x" data-act="slip-close" aria-label="닫기">✕</button><p>별 ${openPuzzle.puzzle.star}</p><p>${esc(openPuzzle.puzzle.prompt).split('\n').join('<br>')}</p>${openPuzzle.puzzle.choices
        .map((choice, index) => `<button type="button" data-act="slip-solve" data-id="${openPuzzle.id}" data-choice="${index}">${esc(choice)}</button>`)
        .join('')}${puzzleMsg ? `<p class="warning" role="alert">${esc(puzzleMsg)}</p>` : ''}${openPuzzle.puzzle.hint ? `<p>${esc(openPuzzle.puzzle.hint)}</p>` : `<button type="button" data-act="slip-hint" data-id="${openPuzzle.id}">양초 힌트 (${self.hintCandles ?? 0})</button>`}</div></div>`
    : '';
  // 두 시트는 같은 층이라 나중에 그린 것이 위에 온다. 퍼즐을 수첩 뒤에 붙여야 화면에서 수첩 위에 뜬다.
  return `<div class="claim-veil" data-act="slip-close"><div class="claim-sheet" role="dialog" aria-label="추리 수첩"><button type="button" class="pop-x" data-act="slip-close" aria-label="닫기">✕</button>
    <h2>추리 수첩</h2>
    <section><h3>쪽지 상자</h3><p>양초 ${self.hintCandles ?? 0}</p><ul>${cards || '<li>아직 받은 쪽지가 없습니다.</li>'}</ul></section>
    <section><h3>진술 모음</h3><ul>${relic || '<li>공개된 쪽지가 없습니다.</li>'}</ul></section>
    ${rates}
    ${forge}
  </div></div>${puzzle}`;
}

export function hostSlipHtml(pub: PublicState): string {
  if (!pub.config.slips) return '';
  const progress = pub.slipProgress ? `<p class="quiet">쪽지 푸는 중 ${pub.slipProgress.opened}/${pub.slipProgress.opened + pub.slipProgress.locked}</p>` : '';
  const cards = (pub.slipPublic ?? []).map((row) => `<li>${esc(pub.seats[row.owner]?.name ?? '')}: ${esc(row.text)}</li>`).join('');
  return `<section class="slip-wall">${progress}${cards ? `<ul>${cards}</ul>` : ''}</section>`;
}
