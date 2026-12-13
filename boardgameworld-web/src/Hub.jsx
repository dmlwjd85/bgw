import { hubRows } from './games.js';
import './hub.css';
import UpdateButton from './UpdateButton.jsx';
import InstallButton from './InstallButton.jsx';
import ResumeBanner from './ResumeBanner.jsx';
import { APP_BUILD } from '../../shared/app-shell.js';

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
      <span className="row-go">{row.soon ? '곧' : '시작'}</span>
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
  return (
    <main className="hub">
      <header className="hub-head">
        <InstallButton />
        {/* 스토어 앱은 스토어가 업데이트하므로 웹 설치판용 업데이트 단추를 숨긴다 */}
        {!APP_BUILD && <UpdateButton />}
        <h1>보드게임 월드</h1>
      </header>
      <ResumeBanner />
      <div className="hub-grid">
        {hubRows().map((row) => (
          <Row key={row.id} row={row} />
        ))}
      </div>
      <footer className="hub-foot">
        <p className="hub-credit">글꼴 둥근모꼴 · 김중태 · Public Domain</p>
      </footer>
    </main>
  );
}
