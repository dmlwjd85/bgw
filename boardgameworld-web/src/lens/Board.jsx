import React, { useRef, useState } from 'react';
import { scenes, names } from './scenes.js';
import { layout, hit, score, count, duration } from './game.js';

function ObjectArt({ id }) {
  return (
    <span
      className="thing"
      style={{ backgroundPosition: (id % 5) * 25 + '% ' + Math.floor(id / 5) * 25 + '%' }}
      role="img"
      aria-label={names[id]}
    />
  );
}
function Scene({ g, side, view, setView, onTry, flip, active }) {
  const touches = useRef(new Map());
  const spots = layout(g.stage, g.seed);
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
          {spots.map(([id, x, y], i) => {
            const target = i < g.found.length,
              claimed = target && g.found[i] >= 0;
            const swap = target && i % 3 === 2;
            const visible = g.kind === 'seek' || !target || side === i % 2 || swap;
            const style = { left: x + '%', top: y + '%', width: 8.2 - g.stage * 0.21 + '%' };
            const replacement = scene.theme === '우주' ? 15 + ((id - 15 + 3) % 10) : (id + 6) % 15;
            return (
              <React.Fragment key={i}>
                {visible && (
                  <div className="item" style={style}>
                    <ObjectArt id={swap && side === 1 ? replacement : id} />
                  </div>
                )}
                {(claimed || g.hint === i || (g.done && target)) && (
                  <div
                    style={{ ...style, width: '11%' }}
                    className={'ring ' + (claimed ? 'p' + g.found[i] : g.done ? 'missed' : 'hint')}
                  >
                    {claimed && <b>{g.players.length === 1 ? '✓' : g.found[i] + 1}</b>}
                  </div>
                )}
              </React.Fragment>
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
export function Panel({ g, player, flip, seconds, active, onTry, leave, pause }) {
  const [view, setView] = useState(null);
  const targets = layout(g.stage, g.seed).slice(0, g.found.length);
  const lives = g.lives[g.mode === 'duel' ? player : 0];
  const found = g.found.filter((i) => i !== -1).length;
  const seek = g.kind === 'seek',
    solo = g.mode === 'solo';
  return (
    <section className={'panel p' + player + (flip ? ' flip' : '')} data-player={player}>
      <header className="stats">
        <button className="bare" onClick={pause || leave} aria-label={pause ? '일시 정지' : '나가기'}>
          {pause ? 'Ⅱ' : '‹'}
        </button>
        <strong>{g.players.length === 1 ? 'STAGE ' + (g.stage + 1) : player + 1 + 'P'}</strong>
        <span className="life">
          {'♥'.repeat(lives)}
          <i>{'♡'.repeat(3 - lives)}</i>
        </span>
        <b className={seconds <= 10 ? 'urgent' : ''}>{seconds}초</b>
        <span>
          {found} / {g.found.length}
        </span>
        <button className="zoom" onClick={() => setView(view ? null : [0, 0])}>
          {view ? '원본' : '확대'}
        </button>
      </header>
      <div className="track">
        <div style={{ width: (100 * seconds) / duration(g.stage) + '%' }} />
      </div>
      <div className={'boards ' + (seek ? 'seek' : 'spot')}>
        <div className={'pair ' + (seek ? 'single' : '')}>
          {[0, ...(seek ? [] : [1])].map((side) => (
            <Scene key={side} {...{ g, side, view, setView, onTry, flip, active }} />
          ))}
        </div>
      </div>
      <footer className="clues">
        {seek ? (
          targets.map(([id], i) => (
            <div className={'sample ' + (g.found[i] >= 0 ? 'checked' : '')} key={id}>
              <ObjectArt id={id} />
            </div>
          ))
        ) : (
          <strong>
            {view ? '밀어서 두 그림 함께 이동' : '다른 곳 ' + count(g.stage) + '군데를 찾으세요'}
          </strong>
        )}
        {solo && (
          <button
            className="hintButton"
            disabled={!active || g.hint !== -1 || seconds <= 5}
            onClick={() => {
              setView(null);
              onTry('hint');
            }}
          >
            {g.hint >= 0 ? '힌트 사용' : '힌트 −5초'}
          </button>
        )}
      </footer>
      {g.players.length > 1 && (
        <div className="scores">
          {g.players.map((_, i) => (
            <span key={i} className={'p' + i}>
              {i + 1}P　{score(g, i)}개 {g.mode === 'duel' ? '♥' + g.lives[i] : ''}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
