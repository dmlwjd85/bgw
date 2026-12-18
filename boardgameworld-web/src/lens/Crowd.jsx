import React, { useRef, useState, useLayoutEffect } from 'react';
import { hit } from './game.js';
import { scenes } from './scenes.js';

function Portrait({ src, spot }) {
  const size = 100 / 5.2;
  return (
    <img
      alt=""
      src={src}
      draggable="false"
      style={{
        width: size * 100 + '%',
        left: 50 - spot.x * size + '%',
        top: 50 - (spot.y * size) / 1.5 + '%',
      }}
    />
  );
}

export function Crowd({ g, spots, flip, active, onTry, hidden }) {
  const scene = scenes[g.stage];
  const frame = useRef(null);
  const [area, setArea] = useState([1, 1]);
  const [miss, setMiss] = useState(null);
  const [detail, setDetail] = useState(-1);
  useLayoutEffect(() => {
    const resize = new ResizeObserver(([entry]) =>
      setArea([entry.contentRect.width, entry.contentRect.height])
    );
    resize.observe(frame.current);
    return () => resize.disconnect();
  }, []);
  const [w, h] = area;
  // The whole scene stays on screen. Spots are percentages of that picture.
  const width = Math.min(w, h * scene.ratio);
  const height = width / scene.ratio;
  const left = (w - width) / 2;
  const top = (h - height) / 2;
  function up(e) {
    if (e.button !== 0 || !active) return;
    const box = e.currentTarget.getBoundingClientRect();
    let x = (100 * (e.clientX - box.left)) / box.width;
    let y = (100 * (e.clientY - box.top)) / box.height;
    if (flip) {
      x = 100 - x;
      y = 100 - y;
    }
    if (x < 0 || y < 0 || x > 100 || y > 100) return;
    const id = hit(g, x, y);
    if (id < 0) setMiss({ x, y, key: e.timeStamp });
    onTry(id);
  }
  useLayoutEffect(() => {
    if (g.done || g.hint >= 0) setDetail(-1);
  }, [g.done, g.hint]);
  return (
    <>
      <div className="crowd-map" ref={frame}>
        <div className="picture" style={{ left, top, width, height }} onPointerUp={up}>
          <img src={scene.image} alt={scene.title} draggable="false" />
          {!hidden &&
            spots.map(({ x, y, hitX, hitY }, i) => {
              const owner = g.found[i];
              if (owner < 0 && !g.done && g.hint !== i) return null;
              return (
                <div
                  key={i}
                  className={
                    'ring ' +
                    (owner >= 0 ? 'p' + owner : g.done ? 'missed' : 'hint') +
                    (g.done && i === g.lastFound ? ' final' : '')
                  }
                  style={{ left: x + '%', top: y + '%', width: hitX * 2 + '%', height: hitY * 2 + '%' }}
                >
                  <b>{i + 1}</b>
                </div>
              );
            })}
          {miss && (
            <div
              key={miss.key}
              className="wrong"
              style={{ left: miss.x + '%', top: miss.y + '%' }}
              onAnimationEnd={() => setMiss(null)}
            >
              ×
            </div>
          )}
        </div>
      </div>
      <div className="targets">
        {spots.map((spot, i) => (
          <button
            key={i}
            className={'portrait ' + (g.found[i] >= 0 ? 'found p' + g.found[i] : '')}
            onClick={() => setDetail(i)}
            aria-label={i + 1 + '번 인물'}
          >
            <Portrait src={scene.image} spot={spot} />
            <b>{g.found[i] >= 0 ? '✓' : i + 1}</b>
          </button>
        ))}
      </div>
      {detail >= 0 && (
        <button className="portrait-popup" onClick={() => setDetail(-1)}>
          <span className="portrait">
            <Portrait src={scene.image} spot={spots[detail]} />
          </span>
          <strong>{detail + 1}번 인물 · 눌러서 닫기</strong>
        </button>
      )}
    </>
  );
}
