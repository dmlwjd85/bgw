import { useState } from 'react';
import { FULL_PASS, checkGate, makeGate, productName, store } from '../../shared/store/index.js';

function day(ms) {
  if (!ms) return '';
  const d = new Date(ms);
  return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`;
}

/**
 * 설정 · 보호자 메뉴. 전체 이용권 구매, 구매 복원, 이용 내역을 여기에만 모아 둔다.
 * 어린이가 우연히 들어오지 않도록 곱셈 문제를 먼저 묻는다.
 * 결제가 아직 붙지 않았으면 구매와 복원 단추는 '준비 중'으로 보인다.
 */
export default function GuardianMenu({ onChange }) {
  const [open, setOpen] = useState(false);
  const [gate, setGate] = useState(null); // 풀어야 할 문제. null 이면 통과한 상태
  const [answer, setAnswer] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const { entitlements } = store;
  const ready = entitlements.enforced;
  const hasPass = entitlements.hasPass();
  const history = entitlements.history();

  const show = () => {
    setGate(makeGate());
    setAnswer('');
    setNote('');
    setOpen(true);
  };
  const close = () => setOpen(false);

  const submitGate = (event) => {
    event.preventDefault();
    if (checkGate(gate, answer)) {
      setGate(null);
      setNote('');
      return;
    }
    setGate(makeGate());
    setAnswer('');
    setNote('답이 달라요. 다시 풀어 주세요.');
  };

  const run = async (work, done) => {
    setBusy(true);
    setNote('');
    try {
      setNote(done(await work()));
      onChange?.();
    } catch {
      setNote('스토어에 연결하지 못했어요. 잠시 뒤에 다시 해 주세요.');
    } finally {
      setBusy(false);
    }
  };
  const buy = () => run(() => entitlements.buy(FULL_PASS), (ok) => (ok ? '구매했어요. 고맙습니다.' : ''));
  const restore = () =>
    run(
      () => entitlements.restore(),
      (count) => (count > 0 ? '구매한 것을 다시 불러왔어요.' : '이 스토어 계정에는 구매한 것이 없어요.')
    );

  return (
    <>
      <button type="button" className="hub-guardian-open" onClick={show}>
        ⚙ 설정 · 보호자 메뉴
      </button>
      {open && (
        <div className="hub-guardian-shade" onClick={close}>
          <section
            className="hub-guardian"
            role="dialog"
            aria-modal="true"
            aria-labelledby="hub-guardian-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="hub-guardian-title">{gate ? '보호자 확인' : '설정 · 보호자 메뉴'}</h2>
            {gate ? (
              <form onSubmit={submitGate}>
                <p>어른이 풀어 주세요.</p>
                <label className="hub-guardian-quiz">
                  <span>{gate.question}</span>
                  <input
                    autoFocus
                    inputMode="numeric"
                    pattern="[0-9]*"
                    autoComplete="off"
                    value={answer}
                    onChange={(event) => setAnswer(event.target.value)}
                    aria-label="답"
                  />
                </label>
                <button type="submit" className="hub-guardian-main">확인</button>
              </form>
            ) : (
              <>
                <div className="hub-guardian-block">
                  <h3>{productName(FULL_PASS)}</h3>
                  <p>
                    {hasPass
                      ? '이용 중이에요. 기본 게임을 모두 쓸 수 있어요.'
                      : '한 번 구매하면 기본 게임을 모두 쓸 수 있어요. 방에 들어오는 사람은 사지 않아도 돼요.'}
                  </p>
                  {!hasPass && (
                    <button type="button" className="hub-guardian-main" onClick={buy} disabled={!ready || busy}>
                      {ready ? '전체 이용권 구매' : '구매는 준비 중이에요'}
                    </button>
                  )}
                </div>
                <div className="hub-guardian-block">
                  <h3>구매 복원</h3>
                  <p>다시 설치했거나 기기를 바꿨을 때, 같은 스토어 계정으로 산 것을 다시 불러와요.</p>
                  <button type="button" onClick={restore} disabled={!ready || busy}>
                    {ready ? '구매 복원' : '복원은 준비 중이에요'}
                  </button>
                </div>
                <div className="hub-guardian-block">
                  <h3>이용 내역</h3>
                  {history.length === 0 ? (
                    <p>구매한 것이 없어요.</p>
                  ) : (
                    <ul>
                      {history.map((item) => (
                        <li key={item.productId}>
                          <span>{productName(item.productId)}</span>
                          <span>{day(item.purchasedAt)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}
            <p className="hub-guardian-note" role="status">{note}</p>
            <button type="button" className="hub-guardian-close" onClick={close}>닫기</button>
          </section>
        </div>
      )}
    </>
  );
}
