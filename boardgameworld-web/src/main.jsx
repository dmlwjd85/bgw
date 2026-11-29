import React, { lazy, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Hub from './Hub.jsx';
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
