import React, { lazy, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Hub from './Hub.jsx';
// 설치 창 이벤트는 첫 화면이 그려지기 전에 올 수 있어 먼저 불러 둔다.
import './appInstall.js';
import './index.css';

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
