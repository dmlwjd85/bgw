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

export function Crowd({ g, spots, flip, active, onTry, hidden, zoom, setZoom }) {
  const scene = scenes[g.stage];
  const frame = useRef(null),
    fingers = useRef(new Map());
  const [area, setArea] = useState([1, 1]);
  const [center, setCenter] = useState([50, 50]);
  const [miss, setMiss] = useState(null);
  const [detail, setDetail] = useState(-1);
  const [fit, setFit] = useState(false);
  useLayoutEffect(() => {
    const resize = new ResizeObserver(([entry]) =>
      setArea([entry.contentRect.width, entry.contentRect.height])
    );
    resize.observe(frame.current);
    return () => resize.disconnect();
  }, []);
  const [w, h] = area;
  const base = (fit ? Math.min : Math.max)(w, h * scene.ratio);
  const width = base * zoom,
    height = width / scene.ratio;
  const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
  const offset = (v, a, b) => (a > b ? clamp(b / 2 - (v * a) / 100, b - a, 0) : (b - a) / 2);
  const left = offset(center[0], width, w),
    top = offset(center[1], height, h);
  const points = () => [...fingers.current.values()];
  const distance = () => {
    const [a, b] = points();
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  const sign = flip ? -1 : 1;
  function down(e) {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.current.size > 1) points().forEach((p) => (p.moved = true));
  }
  function zoomAt(a, b, factor) {
    const box = frame.current.getBoundingClientRect();
    const x = flip ? box.right - a : a - box.left;
    const y = flip ? box.bottom - b : b - box.top;
    const next = clamp(zoom * factor, 1, 5);
    setCenter([
      (100 * (x - left + ((w / 2 - x) * zoom) / next)) / width,
      (100 * (y - top + ((h / 2 - y) * zoom) / next)) / height,
    ]);
    setZoom(next);
  }
  function move(e) {
    const p = fingers.current.get(e.pointerId);
    if (!p) return;
    const dx = sign * (e.clientX - p.x),
      dy = sign * (e.clientY - p.y);
    if (!p.moved && Math.hypot(dx, dy) < 6) return;
    p.moved = true;
    const pinch = fingers.current.size === 2 && distance();
    p.x = e.clientX;
    p.y = e.clientY;
    if (pinch) {
      const [a, b] = points();
      zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, distance() / pinch);
    } else setCenter([(100 * (w / 2 - left - dx)) / width, (100 * (h / 2 - top - dy)) / height]);
  }
  function up(e) {
    const p = fingers.current.get(e.pointerId);
    fingers.current.delete(e.pointerId);
    if (!p || p.moved || !active || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10) return;
    const box = frame.current.getBoundingClientRect();
    const x = (100 * ((flip ? box.right - e.clientX : e.clientX - box.left) - left)) / width;
    const y = (100 * ((flip ? box.bottom - e.clientY : e.clientY - box.top) - top)) / height;
    if (x < 0 || y < 0 || x > 100 || y > 100) return;
    const id = hit(g, x, y);
    if (id < 0) setMiss({ x, y, key: e.timeStamp });
    onTry(id);
  }
  // Leave the full board visible in review, even when a player finished zoomed in.
  useLayoutEffect(() => {
    if (g.done || g.hint >= 0) {
      setFit(true);
      setZoom(1);
      setCenter([50, 50]);
      setDetail(-1);
    }
  }, [g.done, g.hint]);
  return (
    <>
      <div
        className="crowd-map"
        ref={frame}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={(e) => fingers.current.delete(e.pointerId)}
        onWheel={(e) => zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * 0.002))}
      >
        <div className="picture" style={{ left, top, width, height }}>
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
            aria-label={i + 1 + '번 인물 확대'}
          >
            <Portrait src={scene.image} spot={spot} />
            <b>{g.found[i] >= 0 ? '✓' : i + 1}</b>
          </button>
        ))}
        <button
          className="fit"
          onClick={() => {
            setZoom(1);
            setFit(!fit);
            setCenter([50, 50]);
          }}
        >
          {fit ? '채우기' : '전체'}
        </button>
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
