import { useEffect, useState } from 'react';
import { hubResumeItems, judgeItem } from './hubResume.js';

export default function ResumeBanner() {
  const [items, setItems] = useState(null);
  const [views, setViews] = useState({});

  useEffect(() => {
    try {
      const list = hubResumeItems(window.localStorage);
      if (!list.length) return;
      setItems(list);
    } catch {}
  }, []);

  useEffect(() => {
    if (!items) return;
    let cancelled = false;
    Promise.all(items.map((item) => judgeItem(item, window.fetch.bind(window), window.localStorage)))
      .then((results) => {
        if (cancelled) return;
        const newViews = {};
        results.forEach((v) => { newViews[v.key] = v; });
        setViews(newViews);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [items]);

  if (!items) return null;

  return (
    <div className="hub-resume-list">
      {items.map((item) => {
        const view = views[item.key];
        if (!view) {
          return (
            <section key={item.key} className="hub-resume is-checking" aria-live="polite">
              <p className="hub-resume-title">하던 게임을 찾는 중…</p>
            </section>
          );
        }

        if (!view.show) return null;

        const toneClass = view.tone ? `tone-${view.tone}` : '';
        const content = (
          <>
            <p className="hub-resume-title">{view.title}</p>
            {view.button && <a className="hub-resume-btn" href={view.href}>{view.button}</a>}
            {view.detail && <p className="hub-resume-detail">{view.detail}</p>}
            {view.hint && <p className="hub-resume-hint">{view.hint}</p>}
          </>
        );

        if (toneClass === 'tone-gone') {
          return <section key={item.key} className={`hub-resume ${toneClass}`} role="status">{content}</section>;
        }

        return <section key={item.key} className={`hub-resume ${toneClass}`} aria-live="polite">{content}</section>;
      })}
    </div>
  );
}
