import { useEffect, useState } from 'react';
import { installSteps, isStandalone, onInstallChange, promptInstall } from './appInstall.js';

/** 허브 왼쪽 위: 앱으로 설치. 이미 설치한 앱으로 열려 있으면 숨긴다. */
export default function InstallButton() {
  const [hidden, setHidden] = useState(() => isStandalone());
  const [guide, setGuide] = useState(null);

  useEffect(() => onInstallChange(() => setHidden(isStandalone())), []);

  useEffect(() => {
    if (!guide) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setGuide(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [guide]);

  if (hidden) return null;

  const onClick = async () => {
    const prompted = await promptInstall();
    if (!prompted) setGuide(installSteps());
  };

  return (
    <>
      <div className="hub-install">
        <button type="button" className="hub-install-btn" onClick={onClick}>
          📲 앱으로 설치
        </button>
        <span className="hub-install-sub">홈 화면에 아이콘 추가</span>
      </div>
      {guide && (
        <div className="hub-install-veil" role="dialog" aria-modal="true" aria-labelledby="hub-install-title" onClick={(event) => event.target === event.currentTarget && setGuide(null)}>
          <div className="hub-install-card">
            <p id="hub-install-title" className="hub-install-title">{guide.title}</p>
            <ol>
              {guide.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
            {guide.note && <p className="hub-install-note">{guide.note}</p>}
            <button type="button" className="hub-install-ok" onClick={() => setGuide(null)}>
              알겠어요
            </button>
          </div>
        </div>
      )}
    </>
  );
}
