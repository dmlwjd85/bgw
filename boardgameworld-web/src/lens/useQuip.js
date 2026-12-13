import { useEffect, useRef, useState } from 'react';
import { createPicker, quipKind, SHOW_MS } from './quips.js';
import { pools as seekPools, lineId as seekLineId } from './seekQuips.js';
import { layout } from './game.js';
import { kindOf } from './scenes.js';

// 조선판은 조선시대 말투를 쓰고 다른 시리즈는 판타지 멘트를 쓴다. 최근 멘트 기억도 따로 한다.
const pickSpot = createPicker();
const pickSeek = createPicker(Math.random, seekPools);
let ids = 0;
/**
 * 정답을 하나 찾을 때마다 멘트를 만든다. 혼자·함께·대결·온라인 모두 g.found가 바뀌는 순간을 보고 판단한다.
 * quip: 지금 화면에 띄울 멘트(없으면 null), finale: 장면을 모두 찾았을 때의 마지막 멘트(결과 창에 남는다),
 * cue: 목소리로 읽어 줄 멘트의 번호표({key, id}, 없으면 null)
 */
export function useQuip(g) {
  const [quip, setQuip] = useState(null);
  const [finale, setFinale] = useState(''),
    [cue, setCue] = useState(null);
  const seen = useRef(null);
  useEffect(() => {
    if (!g) {
      seen.current = null;
      setQuip(null);
      setFinale('');
      setCue(null);
      return;
    }
    const prev = seen.current;
    if (!prev || prev.seed !== g.seed) {
      seen.current = { seed: g.seed, found: [...g.found], at: null };
      setQuip(null);
      setFinale('');
      setCue(null);
      return;
    }
    const fresh = [];
    g.found.forEach((v, i) => {
      if (v !== -1 && prev.found[i] === -1) fresh.push(i);
    });
    if (!fresh.length) return;
    const now = Date.now();
    const found = g.found.filter((v) => v !== -1).length;
    const kind = quipKind({ found, total: g.found.length, gap: prev.at == null ? null : now - prev.at });
    const index = fresh[fresh.length - 1];
    const seek = kindOf(g.stage) === 'seek';
    const text = (seek ? pickSeek : pickSpot)(kind);
    seen.current = { seed: g.seed, found: [...g.found], at: now };
    // 목소리 신호: 같은 멘트가 연달아 나와도 새 신호로 보이도록 번호를 붙인다.
    const voiceId = seek ? seekLineId(kind, text) : '';
    setCue(voiceId ? { key: ++ids, id: voiceId } : null);
    if (kind === 'last') {
      setFinale(text);
      setQuip(null);
    } else {
      setQuip({
        id: ++ids,
        kind,
        text,
        label: seek ? '' : layout(g)[index]?.label || '',
        voiceId,
        player: g.found[index],
      });
    }
  }, [g]);
  useEffect(() => {
    if (!quip) return;
    const timer = setTimeout(() => setQuip(null), SHOW_MS);
    return () => clearTimeout(timer);
  }, [quip]);
  return { quip, finale, cue };
}
