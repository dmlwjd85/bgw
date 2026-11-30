import { useCallback, useEffect, useState } from 'react';
import { BUILT_AT, fetchLatestVersion, installUpdate, isNewer, versionLabel } from './appUpdate.js';

/** 허브 오른쪽 위: 지금 버전을 보여 주고, 새 버전이 있으면 '업데이트 설치'로 바뀐다. */
export default function UpdateButton() {
  const [state, setState] = useState('idle'); // idle | checking | latest | new | installing | offline
  const [latestAt, setLatestAt] = useState('');

  const check = useCallback(async (quiet) => {
    if (!quiet) setState('checking');
    try {
      const latest = await fetchLatestVersion();
      setLatestAt(latest.builtAt);
      setState(isNewer(latest.version) ? 'new' : quiet ? 'idle' : 'latest');
    } catch {
      setState(quiet ? 'idle' : 'offline');
    }
  }, []);

  useEffect(() => {
    void check(true);
    const onShow = () => {
      if (document.visibilityState === 'visible') void check(true);
    };
    document.addEventListener('visibilitychange', onShow);
    const timer = window.setInterval(() => void check(true), 5 * 60 * 1000);
    return () => {
      document.removeEventListener('visibilitychange', onShow);
      window.clearInterval(timer);
    };
  }, [check]);

  useEffect(() => {
    if (state !== 'latest' && state !== 'offline') return undefined;
    const timer = window.setTimeout(() => setState('idle'), 2500);
    return () => window.clearTimeout(timer);
  }, [state]);

  const onClick = () => {
    if (state === 'new') {
      setState('installing');
      void installUpdate();
      return;
    }
    if (state !== 'checking' && state !== 'installing') void check(false);
  };

  const now = versionLabel(BUILT_AT);
  const label = {
    idle: '업데이트 확인',
    checking: '확인하는 중…',
    latest: '최신 버전이에요',
    offline: '인터넷 연결을 확인하세요',
    new: '업데이트 설치',
    installing: '설치하는 중…',
  }[state];

  return (
    <div className={`hub-update is-${state}`}>
      <button type="button" className="hub-update-btn" onClick={onClick} disabled={state === 'installing'} data-update-state={state}>
        {label}
      </button>
      <span className="hub-update-ver">
        {state === 'new' && versionLabel(latestAt) ? `새 버전 ${versionLabel(latestAt)}` : now ? `지금 버전 ${now}` : '개발판'}
      </span>
    </div>
  );
}
