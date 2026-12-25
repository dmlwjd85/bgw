import { useEffect, useState } from 'react';
import { games, comingSoon, hubRows } from './games.js';
import './hub.css';
import UpdateButton from './UpdateButton.jsx';
import InstallButton from './InstallButton.jsx';
import FullButton from './FullButton.jsx';
import ResumeBanner from './ResumeBanner.jsx';
import OfflinePack from './OfflinePack.jsx';
import GuardianMenu from './GuardianMenu.jsx';
import { APP_BUILD } from '../../shared/app-shell.js';
import { connectPlayBilling, store } from '../../shared/store/index.js';

function Thumb({ row }) {
  if (row.images?.length) {
    return (
      <span className="row-thumb row-thumb-stack">
        {row.images.slice(0, 2).map((src) => (
          <img key={src} src={src} alt="" />
        ))}
      </span>
    );
  }
  return <span className={`row-thumb row-mark row-mark-${row.theme || 'soon'}`} aria-hidden="true" />;
}

function Row({ row }) {
  const className = `game-row game-row-${row.theme || 'soon'}${row.soon ? ' is-soon' : ''}`;
  const body = (
    <>
      <Thumb row={row} />
      <span className="row-text">
        <span className="row-name">{row.name}</span>
        <span className="row-blurb">{row.blurb}</span>
      </span>
      {!row.soon && <span className="row-go">열기</span>}
    </>
  );
  if (row.soon || !row.href) {
    return (
      <div className={className} aria-disabled="true">
        {body}
      </div>
    );
  }
  return (
    <a className={className} href={row.href}>
      {body}
    </a>
  );
}

export default function Hub() {
  const [mode, setMode] = useState('all');
  const [online, setOnline] = useState(navigator.onLine);
  const [, setOwnedTick] = useState(0);
  const refreshOwned = () => setOwnedTick((n) => n + 1);
  useEffect(() => {
    const refresh = () => setOnline(navigator.onLine);
    window.addEventListener('online', refresh);
    window.addEventListener('offline', refresh);
    return () => {
      window.removeEventListener('online', refresh);
      window.removeEventListener('offline', refresh);
    };
  }, []);
  useEffect(() => {
    if (!APP_BUILD) return;
    connectPlayBilling();
    if (store.entitlements.enforced) store.entitlements.restore().then(refreshOwned, () => {});
  }, []);
  return (
    <main className="hub">
      <header className="hub-head">
        <div className="hub-tools">
          <InstallButton />
          <FullButton className="hub-full" list>
            <span>전체 화면</span>
          </FullButton>
        </div>
        {!APP_BUILD && <UpdateButton />}
        <h1>보드게임 월드</h1>
      </header>
      {!APP_BUILD && <OfflinePack online={online} />}
      {online && <ResumeBanner />}
      <nav className="hub-filters" aria-label="몇 명이 놀까요?">
        {Object.entries({ all: '모두', solo: '혼자', pair: '둘이', group: '3명 이상' }).map(
          ([key, label]) => (
            <button key={key} aria-pressed={mode === key} onClick={() => setMode(key)}>
              {label}
            </button>
          )
        )}
      </nav>
      <div className="hub-grid">
        {hubRows(games, comingSoon, mode).map((row) => (
          <Row key={row.id} row={row} />
        ))}
      </div>
      <footer className="hub-foot">
        {APP_BUILD && <GuardianMenu onChange={refreshOwned} />}
        <p className="hub-credit">글꼴 둥근모꼴 · 김중태 · Public Domain</p>
      </footer>
    </main>
  );
}
