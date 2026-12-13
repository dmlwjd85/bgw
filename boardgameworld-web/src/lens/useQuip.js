import { useEffect, useRef, useState } from 'react';
import { createPicker, quipKind, SHOW_MS } from './quips.js';
import { layout } from './game.js';

const pick = createPicker();
let ids = 0;
/**
 * 정답을 하나 찾을 때마다 멘트를 만든다. 혼자·함께·대결·온라인 모두 g.found가 바뀌는 순간을 보고 판단한다.
 * quip: 지금 화면에 띄울 멘트(없으면 null), finale: 장면을 모두 찾았을 때의 마지막 멘트(결과 창에 남는다)
 */
export function useQuip(g) {
  const [quip, setQuip] = useState(null);
  const [finale, setFinale] = useState('');
  const seen = useRef(null);
  useEffect(() => {
    if (!g) {
      seen.current = null;
      setQuip(null);
      setFinale('');
      return;
    }
    const prev = seen.current;
    if (!prev || prev.seed !== g.seed) {
      seen.current = { seed: g.seed, found: [...g.found], at: null };
      setQuip(null);
      setFinale('');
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
    const text = pick(kind);
    seen.current = { seed: g.seed, found: [...g.found], at: now };
    if (kind === 'last') {
      setFinale(text);
      setQuip(null);
    } else {
      setQuip({ id: ++ids, kind, text, label: layout(g.stage, g.seed)[index]?.label || '', player: g.found[index] });
    }
  }, [g]);
  useEffect(() => {
    if (!quip) return;
    const timer = setTimeout(() => setQuip(null), SHOW_MS);
    return () => clearTimeout(timer);
  }, [quip]);
  return { quip, finale };
}
