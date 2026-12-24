import React, { useRef, useState, useMemo, useLayoutEffect } from 'react';
import { Crowd } from './Crowd.jsx';
import { Alterations } from './Alterations.jsx';
import { scenes, number } from './scenes.js';
import { layout, hit, score, count, duration, hintCost } from './game.js';
import { canOfferReward, rewardButtonLabel, showRewarded } from '../../../shared/ads/rewarded.js';

// Reveal only the retouched areas for this round. The original is shared by both views.
function differenceMask(spots) {
  return spots
    .map(
      ({ x, y, rx, ry, solid }) =>
        `radial-gradient(ellipse ${rx}% ${ry}% at ${x}% ${y}%, black ${solid}%, transparent 100%)`
    )
    .join(', ');
}
function Scene({ g, spots, masks, hidden, side, view, setView, onTry, flip, active }) {
  const touches = useRef(new Map());
  const scene = scenes[g.stage];
  const [miss, setMiss] = useState(null);
  const direction = flip ? -1 : 1;
  function coords(e) {
    const box = e.currentTarget.getBoundingClientRect();
    const x = (100 * (e.clientX - box.x)) / box.width,
      y = (100 * (e.clientY - box.y)) / box.height;
    return flip ? [100 - x, 100 - y] : [x, y];
  }
  function down(e) {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY, view });
  }
  function move(e) {
    const t = touches.current.get(e.pointerId);
    if (!t || !view) return;
    const box = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - t.x,
      dy = e.clientY - t.y;
    if (Math.hypot(dx, dy) < 6 && !t.moved) return;
    t.moved = true;
    const limit = (x) => Math.max(-25, Math.min(x, 25));
    setView([
      limit(t.view[0] + (direction * 100 * dx) / box.width),
      limit(t.view[1] + (direction * 100 * dy) / box.height),
    ]);
  }
  function up(e) {
    const t = touches.current.get(e.pointerId);
    touches.current.delete(e.pointerId);
    if (!active || !t || t.moved || Math.hypot(e.clientX - t.x, e.clientY - t.y) > 16) return;
    const [x, y] = coords(e);
    const id = hit(g, x, y);
    if (id < 0) setMiss({ x, y, key: e.timeStamp });
    onTry(id);
  }
  return (
    <div className="frame">
      <div className="crop" style={{ '--ratio': scene.ratio }}>
        <div
          className="picture"
          style={{ transform: view ? 'scale(2) translate(' + view[0] + '%,' + view[1] + '%)' : 'none' }}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={(e) => touches.current.delete(e.pointerId)}
        >
          <img src={scene.image} alt={scene.title} draggable="false" />
          {side === 1 && scene.procedural && <Alterations image={scene.image} spots={spots} seed={g.seed} />}
          {side === 1 &&
            masks.map(
              (mask, layer) =>
                mask && (
                  <img
                    key={layer}
                    className="retouch"
                    src={scene.layers[layer]}
                    alt=""
                    draggable="false"
                    style={{ maskImage: mask, WebkitMaskImage: mask }}
                  />
                )
            )}
          {!hidden &&
            spots.map(({ label, x, y, hitX, hitY }, i) => {
              const claimed = g.found[i] >= 0;
              if (!claimed && !g.done && g.hint !== i) return null;
              return (
                <div
                  key={i}
                  aria-label={label}
                  style={{ left: x + '%', top: y + '%', width: hitX * 2 + '%', height: hitY * 2 + '%' }}
                  className={
                    'ring ' +
                    (claimed ? 'p' + g.found[i] : g.done ? 'missed' : 'hint') +
                    (g.done && i === g.lastFound ? ' final' : '')
                  }
                >
                  {claimed && <b>{g.players.length === 1 ? '✓' : g.found[i] + 1}</b>}
                </div>
              );
            })}
          {miss && (
            <div
              className="wrong"
              key={miss.key}
              style={{ left: miss.x + '%', top: miss.y + '%' }}
              onAnimationEnd={() => setMiss(null)}
            >
              ×
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
export function Panel({ g, player, flip, seconds, active, onTry, leave, pause, results, quip }) {
  const [view, setView] = useState(null);
  const seek = scenes[g.stage].seek;
  const boards = useRef(null);
  const [across, setAcross] = useState(false);
  const ratio = scenes[g.stage].ratio;
  // Place canvases side by side only when that gives each work more space.
  useLayoutEffect(() => {
    if (seek) return;
    const observer = new ResizeObserver(([{ contentRect }]) => {
      setAcross(contentRect.width > contentRect.height * ratio);
    });
    observer.observe(boards.current);
    return () => observer.disconnect();
  }, [ratio, seek]);
  const [zoom, setZoom] = useState(1);
  const [hidden, setHidden] = useState(false);
  // Guests receive a new copy of the same indices after every score update.
  const spots = useMemo(() => layout(g), [g.stage, g.seed]);
  const masks = useMemo(
    () =>
      scenes[g.stage].layers.map((_, layer) => differenceMask(spots.filter((spot) => spot.layer === layer))),
    [g.stage, spots]
  );
  const lives = g.lives[g.mode === 'duel' ? player : 0];
  const found = g.found.filter((i) => i !== -1).length;
  const solo = g.mode === 'solo';
  return (
    <section
      className={'panel p' + player + (flip ? ' flip' : '') + (seek ? ' seeking' : '')}
      data-player={player}
    >
      <header className="stats">
        <button
          className="bare"
          onClick={g.done ? results : pause || leave}
          aria-label={g.done ? '게임 결과' : pause ? '잠깐 멈추기' : '나가기'}
        >
          {g.done ? '결과' : pause ? '멈춤' : '나가기'}
        </button>
        <strong>{g.players.length === 1 ? number(g.stage) + '단계' : player + 1 + '번'}</strong>
        <span className="life">
          {'♥'.repeat(lives)}
          <i>{'♡'.repeat(3 - lives)}</i>
        </span>
        <b className={seconds <= 10 ? 'urgent' : ''}>{seconds}초</b>
        <span>
          {found} / {g.found.length}
        </span>
        {seek ? (
          <button className="zoom" onClick={() => setZoom(zoom > 1 ? 1 : 2)}>
            {zoom > 1 ? '줄이기' : '확대'}
          </button>
        ) : (
          <button className="zoom" onClick={() => setView(view ? null : [0, 0])}>
            {view ? '줄이기' : '확대'}
          </button>
        )}
      </header>
      <div className="track">
        <div style={{ width: (100 * seconds) / duration(g.stage) + '%' }} />
      </div>
      {quip && (
        <div className={'quip ' + quip.kind} key={quip.id} role="status" aria-live="polite">
          <b>{quip.text}</b>
          {quip.label && <small>{quip.label}</small>}
        </div>
      )}
      {seek ? (
        <Crowd {...{ g, spots, flip, active, onTry, hidden, zoom, setZoom }} />
      ) : (
        <div className="boards" ref={boards}>
          <div className={across ? 'pair across' : 'pair'}>
            {[0, 1].map((side) => (
              <Scene key={side} {...{ g, spots, masks, hidden, side, view, setView, onTry, flip, active }} />
            ))}
          </div>
        </div>
      )}
      <footer className="clues">
        {g.done ? (
          <>
            <strong aria-live="polite">
              {g.lives.includes(0) ? '게임 오버' : g.timedOut ? '시간 초과 · ♥ −1' : '모두 발견!'}
            </strong>
            {!seek && g.lastFound >= 0 && (
              <span className="last-label">마지막 · {spots[g.lastFound].label}</span>
            )}
            <button onClick={() => setHidden(!hidden)}>{hidden ? '표시 켜기' : '표시 끄기'}</button>
            <button className="results" onClick={results}>
              결과 보기
            </button>
          </>
        ) : (
          <>
            <strong>
              {seek
                ? '얼굴을 눌러 크게 봐요'
                : view
                  ? '밀어서 두 그림 함께 이동'
                  : '다른 곳 ' + count(g.stage) + '군데를 찾으세요'}
            </strong>
            {solo && (
              <button
                className="hintButton"
                disabled={!active || g.hint !== -1 || seconds <= hintCost(g.stage)}
                onClick={() => {
                  setView(null);
                  onTry('hint');
                }}
              >
                {g.hint >= 0 ? '힌트 사용' : `힌트 −${hintCost(g.stage)}초`}
              </button>
            )}
            {solo && g.hint >= 0 && !g.extraHint && canOfferReward() && (
              <button
                className="hintButton"
                disabled={!active || seconds <= hintCost(g.stage)}
                onClick={async () => {
                  const result = await showRewarded();
                  if (result.rewarded) onTry('extra-hint');
                }}
              >
                {rewardButtonLabel('광고 보고 힌트 한 번 더', '힌트 한 번 더')}
              </button>
            )}
          </>
        )}
      </footer>
      {g.players.length > 1 && (
        <div className="scores">
          {g.players.map((_, i) => (
            <span key={i} className={'p' + i}>
              {i + 1}번　{score(g, i)}개 {g.mode === 'duel' ? '♥' + g.lives[i] : ''}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
