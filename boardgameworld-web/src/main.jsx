import React, { lazy, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Hub from './Hub.jsx';
// 설치 창 이벤트는 첫 화면이 그려지기 전에 올 수 있어 먼저 불러 둔다.
import './appInstall.js';
import './index.css';
import { setupFullscreen } from '../../shared/fullscreen.js';

setupFullscreen();

// 새 배포 뒤 옛 화면이 찾던 조각 파일이 사라졌으면 한 번만 새로 불러온다.
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  const last = Number(sessionStorage.getItem('bgw-stale-reload-at') || 0);
  if (Date.now() - last < 30000) return;
  sessionStorage.setItem('bgw-stale-reload-at', String(Date.now()));
  window.location.reload();
});

// Prepare the small Mafia package on the first web visit, before the
// connection drops. Native builds carry these assets inside the application.
if (import.meta.env.PROD && import.meta.env.VITE_BGW_APP !== '1' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const root = import.meta.env.BASE_URL;
    void navigator.serviceWorker.register(root + 'sw.js', { scope: root }).catch(() => {});
    const base = root + 'mafia/';
    void navigator.serviceWorker.register(base + 'sw.js', { scope: base }).catch(() => {});
  });
}

const Classic = lazy(() => import('./App.jsx'));

function Root() {
  const [classic, setClassic] = useState(() => window.location.hash === '#classic');
  useEffect(() => {
    const onHash = () => setClassic(window.location.hash === '#classic');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  if (classic) {
    return (
      <Suspense fallback={<p className="hub-kicker">이전 게임을 여는 중</p>}>
        <Classic />
      </Suspense>
    );
  }
  return <Hub />;
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);
