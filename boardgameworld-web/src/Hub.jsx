import { useEffect, useState } from 'react';
import { games, comingSoon, hubRows } from './games.js';
import './hub.css';
import UpdateButton from './UpdateButton.jsx';
import InstallButton from './InstallButton.jsx';
import ResumeBanner from './ResumeBanner.jsx';
import GuardianMenu from './GuardianMenu.jsx';
import { APP_BUILD } from '../../shared/app-shell.js';
import { store } from '../../shared/store/index.js';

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
      {/* 결제가 붙은 스토어 앱에서만 '바로 하기'·'무료 체험'으로 바뀐다. 그 밖에는 '열기' */}
      {!row.soon && <span className="row-go">{store.access.hubLabel(row.id) ?? '열기'}</span>}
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
  // 구매 내역이 바뀌면 목록의 단추 글자를 다시 그린다
  const [, setOwnedTick] = useState(0);
  const refreshOwned = () => setOwnedTick((n) => n + 1);
  useEffect(() => {
    // 로그인이 없으므로, 앱을 켤 때 스토어 계정의 구매 목록을 다시 읽어 기기에 맞춘다
    if (store.entitlements.enforced) store.entitlements.restore().then(refreshOwned, () => {});
  }, []);
  return (
    <main className="hub">
      <header className="hub-head">
        <InstallButton />
        {/* 스토어 앱은 스토어가 업데이트하므로 웹 설치판용 업데이트 단추를 숨긴다 */}
        {!APP_BUILD && <UpdateButton />}
        <h1>보드게임 월드</h1>
      </header>
      <ResumeBanner />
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
        {/* 구매, 구매 복원, 이용 내역은 보호자 메뉴 안에만 둔다. 스토어 앱에서만 보인다 */}
        {APP_BUILD && <GuardianMenu onChange={refreshOwned} />}
        <p className="hub-credit">글꼴 둥근모꼴 · 김중태 · Public Domain</p>
      </footer>
    </main>
  );
}
