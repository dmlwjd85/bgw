import { useEffect, useState } from 'react';
import { hubRows } from './games.js';
import { allSaved, saveAll } from './offlinePacks.js';

const gameCount = hubRows().filter((row) => !row.soon).length;
const web = import.meta.env.PROD && import.meta.env.VITE_BGW_APP !== '1';
const supported = web && 'serviceWorker' in navigator && 'caches' in window;

export default function OfflinePack({ online }) {
  const [state, setState] = useState('checking');
  const [percent, setPercent] = useState(0);
  useEffect(() => {
    if (!supported || state === 'saving') return;
    let live = true;
    function check() {
      if (document.hidden) return;
      allSaved().catch(() => false).then(ok => {
        if (live) setState(current => ok ? 'ready' : ['ready', 'checking'].includes(current) ? 'idle' : current);
      });
    }
    check();
    document.addEventListener('visibilitychange', check);
    navigator.serviceWorker.addEventListener('controllerchange', check);
    return () => {
      live = false;
      document.removeEventListener('visibilitychange', check);
      navigator.serviceWorker.removeEventListener('controllerchange', check);
    };
  }, [online, state]);

  async function download() {
    setState('saving');
    setPercent(0);
    try {
      await saveAll(setPercent);
      setState('ready');
    } catch (err) {
      setState(err.message === 'quota' ? 'quota' : 'retry');
    }
  }

  if (!web) return online ? null : <div className="offline-pack">오프라인 · 한 기기에서 놀 수 있어요</div>;
  const ready = state === 'ready';
  const saving = state === 'saving';
  const line = !supported ? '이 브라우저에서는 오프라인 저장을 지원하지 않아요.'
    : ready ? `게임 ${gameCount}개 저장 완료 · 방 만들기와 입장은 인터넷이 필요해요.`
    : !online ? '인터넷에 연결하면 남은 게임을 저장할 수 있어요.'
    : saving ? '저장이 끝날 때까지 이 화면을 열어 두세요.'
    : state === 'quota' ? '저장 공간을 비우고 다시 눌러 주세요.'
    : state === 'retry' ? '저장이 멈췄어요. 받은 파일은 그대로 두고 이어서 저장해요.'
    : '인터넷 없이 놀 수 있게 미리 받아요. 약 290MB · 와이파이 권장';
  return (
    <section className="offline-pack" aria-label="오프라인 게임">
      {supported && !ready && (
        <button onClick={download} disabled={saving || !online || state === 'checking'}>
          {saving ? '저장 중 ' + percent + '%' : ['retry', 'quota'].includes(state) ? '이어서 저장' : `게임 ${gameCount}개 모두 저장`}
        </button>
      )}
      <span role="status">{line}</span>
    </section>
  );
}
