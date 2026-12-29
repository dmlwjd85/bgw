import React, { useState, useRef, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { Panel } from './Board.jsx';
import FullButton from '../FullButton.jsx';
import { setupFullscreen } from '../../../shared/fullscreen.js';
import {
  scenes,
  sources,
  collections,
  kindOf,
  firstStage,
  number,
  lastStage,
  themeCount,
  stamp,
  variantIndex,
} from './scenes.js';
import { themeAt, nextInTheme, initialLives, myLives, badgePicture } from './themePlay.js';
import { start, play, count, hintCost, score, winner, duration, expire, gameOver, grantExtraHint, revive } from './game.js';
import { canOfferReward, rewardButtonLabel, showRewarded } from '../../../shared/ads/rewarded.js';
import { afterSoloResult, beforeSoloStart, initBreakAds } from '../../../shared/ads/breaks.js';
import { pageHref } from '../../../shared/app-shell.js';
import { useQuip } from './useQuip.js';
import { playMusic, stopMusic, holdMusic, playVoice, stopVoice } from './sound.js';
import { lensStorage, songs, seekSongs, loadPrefs, savePrefs, loadVoice, saveVoice } from './songs.js';
import { badgeState, recordPicture } from '../detective/perfect.js';
import medal from '../detective/perfect.webp';
import './style.css';
import '../detective/perfect.css';

setupFullscreen();
// Set only by the versioned Bichum web bridge. The store app keeps its own rules.
const tickets = window.bichumThemes;
async function authorize(i) {
  const { key, title } = themeAt(i);
  return !tickets || tickets.begin(key, title);
}

// 배경음악 파일: 틀린 그림 찾기 bgm-1~3.mp3, 숨은 인물 찾기 seek-bgm-1~3.mp3
const songUrls = import.meta.glob('./{bgm,seek-bgm}-*.mp3', {
  eager: true,
  query: '?url',
  import: 'default',
});
const songFiles = Object.fromEntries(
  Object.entries(songUrls).map(([path, url]) => [path.slice(2).replace('.mp3', ''), url])
);
// 숨은 인물 찾기 멘트 목소리: voice/hidden-n-001.mp3 처럼 멘트 고정 번호가 파일 이름이다.
// 서비스 워커는 파일을 저장하지 않으므로 앱 설치 때 미리 내려받지 않고, 멘트가 나올 때 한 줄씩 불러온다.
const voiceUrls = import.meta.glob('./voice/*.mp3', { eager: true, query: '?url', import: 'default' });
const voiceFiles = Object.fromEntries(
  Object.entries(voiceUrls).map(([path, url]) => [path.slice(8).replace('.mp3', ''), url])
);
const fromHash = () => collections[location.hash.slice(1)]?.start ?? 0;
const games = { spot: '틀린 그림 찾기', seek: '숨은 그림 찾기', odd: '수상한 그림 찾기' };
const art = import.meta.env.BASE_URL + 'lens/';
const modes = { solo: '혼자 하기', team: '같이 찾기', duel: '둘이 대결' };
const pad = (i) => String(i + 1).padStart(2, '0');
const modeNote = (mode, stage) =>
  mode === 'solo' ? `힌트는 한 번 쓸 수 있어요. 쓰면 ${hintCost(stage)}초가 줄어요.` : teamMode[mode];
const teamMode = {
  team: '힘을 합쳐 찾아요. 하트 3개를 같이 써요.',
  duel: '먼저 찾으면 1점! 하트를 다 쓰면 져요.',
};
const storeForLens = lensStorage(window);
const read = (key = 'lens-stamps') => {
  try {
    return JSON.parse(storeForLens.getItem(key)) || {};
  } catch {
    return {};
  }
};
const historyKey = 'lens-replays-v3';
const lastBoards = read(historyKey);
function warm(src) {
  const img = new Image();
  img.src = src;
  return img.decode();
}
let audio;
function tone(f) {
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume();
    const osc = audio.createOscillator(),
      amp = audio.createGain(),
      t = audio.currentTime;
    osc.type = 'sine';
    osc.frequency.value = f;
    osc.frequency.exponentialRampToValueAtTime(f * (f < 200 ? 0.58 : 1.5), t + 0.115);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.linearRampToValueAtTime(0.08, t + 0.009);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    osc.connect(amp).connect(audio.destination);
    osc.start();
    osc.stop(t + 0.25);
  } catch {}
}
function Choices({ options, value, choose }) {
  return (
    <div className="choices">
      {Object.entries(options).map(([id, name]) => (
        <button key={id} onClick={() => choose(id)} aria-pressed={id === value} data-choice={id}>
          {name}
        </button>
      ))}
    </div>
  );
}
function preload(stage) {
  const scene = scenes[stage];
  return Promise.all([scene.image, ...scene.layers].map(warm));
}
const perfectKey = 'lens-perfect-v1';
function Medal({ badge, title, fresh, lost, duel }) {
  const { earned, count, size } = badge;
  const detail = earned ? (fresh ? title + ' · 하트 3개를 모두 지켰어요!' : title + ' · 모두 완성!')
    : duel ? '혼자 하기나 같이 찾기에서 도전해요.'
      : lost ? '다음에 하트 3개로 다시 도전해요.'
        : '하트를 지켜 ' + size + '장 모두 완성해요!';
  return (
    <div role="status" className={'medal-line' + (earned ? ' collected' : '') + (fresh ? ' celebrate' : '')}>
      <img src={medal} alt="" className="detective-medal" />
      <div>
        <b>완벽한 탐정{fresh ? ' 배지 획득!' : earned ? ' 배지 획득' : ' 도전'}</b>
        <small>{detail}</small>
      </div>
      {!fresh && !duel && !lost && <strong>{count}/{size}</strong>}
    </div>
  );
}

function App() {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const refresh = () => setOnline(navigator.onLine);
    window.addEventListener('online', refresh);
    window.addEventListener('offline', refresh);
    return () => {
      window.removeEventListener('online', refresh);
      window.removeEventListener('offline', refresh);
    };
  }, []);
  const [joining, setJoining] = useState(false);
  const [stage, setStage] = useState(fromHash),
    [mode, setMode] = useState('solo');
  const [badges, setBadges] = useState(() => read(perfectKey));
  const [award, setAward] = useState(null);
  const [stamps, setStamps] = useState(read),
    [game, setGame] = useState(null),
    [network, setNetwork] = useState(null);
  const [code, setCode] = useState(''),
    [busy, setBusy] = useState(''),
    [error, setError] = useState('');
  const [now, setNow] = useState(Date.now),
    [paused, setPaused] = useState(0),
    [showResult, setShowResult] = useState(false);
  const [sound, setSound] = useState(true),
    [confirm, setConfirm] = useState(false);
  const reserve = useRef(0);
  const connection = useRef(null),
    request = useRef(0);
  // 조선판과 나머지 시리즈는 음악 켬/끔과 고른 곡을 따로 기억한다.
  const [allPrefs, setAllPrefs] = useState(() => ({
      spot: loadPrefs(storeForLens, false),
      seek: loadPrefs(storeForLens, true),
    })),
    [musicFail, setMusicFail] = useState(false),
    [voiceOn, setVoiceOn] = useState(() => loadVoice(storeForLens));
  const g = network ? network.game : game;
  const musicKind = kindOf(g?.stage ?? stage) === 'seek' ? 'seek' : 'spot';
  const prefs = allPrefs[musicKind];
  const music = prefs.music,
    song = prefs.song;
  const musicNow = useRef({ kind: musicKind, prefs: allPrefs }),
    playing = useRef(null);
  musicNow.current = { kind: musicKind, prefs: allPrefs };
  const { quip, finale, cue } = useQuip(g);
  const voiceNow = useRef(voiceOn);
  voiceNow.current = voiceOn;
  // 새 멘트가 나올 때마다 목소리를 읽어 준다(앞 목소리는 멈춘다). 숨은 인물 찾기에서만 번호표가 있다.
  useEffect(() => {
    if (cue && voiceNow.current && voiceFiles[cue.id]) void playVoice(voiceFiles[cue.id]);
  }, [cue]);
  // 게임이 끝나 그림 고르기로 돌아가면 남은 목소리도 멈춘다.
  useEffect(() => {
    if (!g) stopVoice();
  }, [g]);
  function changeVoice(on) {
    setVoiceOn(on);
    saveVoice(storeForLens, on);
    if (!on) stopVoice();
  }
  function startMusic() {
    const { kind: k, prefs: all } = musicNow.current;
    const { music: on, song: id } = all[k];
    const slot = (k === 'seek' ? 'seek-bgm-' : 'bgm-') + id;
    if (!on) {
      if (playing.current) {
        stopMusic();
        playing.current = null;
      }
      return;
    }
    if (playing.current === slot) return;
    playing.current = slot;
    setMusicFail(false);
    playMusic(songFiles[slot] || '')
      .then((ok) => {
        if (!ok && playing.current === slot) playing.current = null;
      })
      .catch(() => {
        if (playing.current === slot) playing.current = null;
        setMusicFail(true);
      });
  }
  useEffect(() => {
    if (playing.current) startMusic();
  }, [musicKind]);
  function changeMusic(next) {
    const k = musicKind;
    const merged = { ...allPrefs[k], ...next };
    const all = { ...allPrefs, [k]: merged };
    setAllPrefs(all);
    savePrefs(storeForLens, merged, k === 'seek');
    musicNow.current = { kind: k, prefs: all };
    if (!merged.music) {
      stopMusic();
      playing.current = null;
    } else startMusic();
  }
  const nowAt = () => (network ? network.now() : Date.now());
  const shared = g?.mode === 'duel' && !network;
  const cleared = g?.done && !g.found.includes(-1);
  const seconds = g ? Math.max(0, Math.min(duration(g.stage), Math.ceil((g.end - now) / 1000))) : 0;
  const wait = g ? Math.ceil((g.begin - now) / 1000) : 0;
  function leave() {
    request.current++;
    connection.current?.close();
    connection.current = null;
    setNetwork(null);
    setGame(null);
    setBusy('');
    setPaused(0);
    setShowResult(false);
    setConfirm(false);
  }
  // 첫 터치 뒤에 배경음악을 시작한다. 화면을 나가면 멈추고, 화면이 가려지면 잠시 멈춘다.
  useEffect(() => {
    const touch = () => startMusic();
    const leaveMusic = () => {
      stopVoice();
      stopMusic();
      playing.current = null;
    };
    const visible = () => holdMusic(document.hidden);
    document.addEventListener('pointerdown', touch, true);
    document.addEventListener('keydown', touch, true);
    addEventListener('pagehide', leaveMusic);
    document.addEventListener('visibilitychange', visible);
    return () => {
      document.removeEventListener('pointerdown', touch, true);
      document.removeEventListener('keydown', touch, true);
      removeEventListener('pagehide', leaveMusic);
      document.removeEventListener('visibilitychange', visible);
      leaveMusic();
    };
  }, []);
  useEffect(() => {
    if (!g || g.done || paused) return;
    const timer = setInterval(() => {
      const t = nowAt();
      setNow(t);
      if (!network && t >= g.end) setGame((prev) => prev && expire(prev, t));
    }, 100);
    const hide = () => {
      if (document.hidden && !network) setPaused(Date.now());
    };
    document.addEventListener('visibilitychange', hide);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', hide);
    };
  }, [g?.seed, g?.end, g?.done, paused]);
  useEffect(() => {
    // 다 찾으면 바로 결과 창을 연다. 못 찾고 끝나면 남은 정답부터 보여 주고 '결과 보기'로 연다.
    setShowResult(!!cleared);
    if (!g) return;
    if (!g.done) {
      lastBoards[g.stage] = g.indices;
      try {
        storeForLens.setItem(historyKey, JSON.stringify(lastBoards));
      } catch {}
    }
    if (g.done && sound) tone(cleared ? 880 : 164);
    if (!cleared || g.mode === 'duel') return;
    const key = stamp(g.stage);
    const stars = 1 + Number(g.lives[0] === 3) + Number(seconds >= duration(g.stage) / 2);
    const progress = { ...stamps, [key]: Math.max(stamps[key] || 0, stars) };
    setStamps(progress);
    try {
      storeForLens.setItem('lens-stamps', JSON.stringify(progress));
    } catch {}
  }, [g?.seed, g?.done]);
  useEffect(() => {
    if (g && seconds <= 10 && seconds > 0 && !g.done && !paused && sound) tone(seconds < 4 ? 422 : 320);
  }, [seconds]);
  const launching = useRef(false);
  async function launch(i) {
    if (launching.current) return;
    // 혼자 하기에서 새 판(처음 시작·처음부터 다시)을 열 때만 하루 무료 판수를 확인한다. 다음 그림·다시 하기는 같은 판이다.
    if (!network && mode === 'solo' && !tickets && (!g || gameOver(g))) {
      launching.current = true;
      const ok = await beforeSoloStart({ solo: true });
      launching.current = false;
      if (!ok) return;
    }
    if (launching.current) return;
    launching.current = true;
    const id = network ? request.current : ++request.current;
    if (sound) tone(520);
    setBusy('장면을 펼치고 있어요');
    setError('');
    try {
      await preload(i);
      if (request.current !== id) return;
      if (tickets && (!g || gameOver(g))) {
        if (network && network.players.length < 2) return;
        setBusy('테마를 확인하고 있어요');
        if (!(await authorize(i)) || request.current !== id) return;
      }
      const lives = tickets ? initialLives(mode, tickets.left(themeAt(i).key)) : undefined;
      setStage(i);
      setNow(nowAt());
      setShowResult(false);
      if (network) connection.current?.begin(i, lastBoards[i], lives);
      else
        setGame(
          start(
            i,
            mode,
            mode === 'duel' ? [0, 1] : [0],
            Date.now() + 1100,
            crypto.getRandomValues(new Uint32Array(1))[0],
            lastBoards[i],
            g && !gameOver(g) ? g.lives : lives
          )
        );
    } catch (e) {
      if (request.current === id) setError(e.message?.endsWith('요.') ? e.message : '그림을 불러오지 못했어요. 다시 시도해 주세요.');
    } finally {
      launching.current = false;
      if (request.current === id) setBusy('');
    }
  }
  async function connect(join) {
    if (!navigator.onLine) return setError('온라인 방은 인터넷에 연결한 뒤 사용할 수 있어요.');
    if (join && !/^\d{6}$/.test(code)) return setError('방 번호 여섯 자리를 입력하세요.');
    const id = ++request.current;
    setBusy('방에 연결하는 중');
    setError('');
    if (sound) tone(480);
    const fail = (msg) => {
      if (request.current === id) {
        leave();
        setError(msg);
      }
    };
    try {
      const { room } = await import('./online.js');
      if (request.current !== id) return;
      let lastTheme = null;
      let started = false;
      const conn = await room({
        stage,
        mode,
        code: join ? code : '',
        beforeJoin: tickets ? async (i) => {
          if (!Number.isInteger(i) || !scenes[i]) throw Error('방의 그림을 확인해 주세요.');
          await preload(i);
          if (request.current !== id || !(await authorize(i)) || request.current !== id) return false;
          lastTheme = themeAt(i).key;
          return tickets.left(lastTheme);
        } : undefined,
        fail,
        receive: (info) => {
          if (request.current !== id) return;
          if (tickets && info.game) {
            const key = themeAt(info.game.stage).key;
            if ((!info.host && key !== lastTheme) || (!started && !tickets.left(key))) {
              fail('테마를 다시 확인해 주세요.');
              return;
            }
            if (!started) {
              reserve.current = Math.max(0, tickets.left(key) - info.game.lives[0]);
              started = true;
            }
          }
          if (!info.game) {
            setConfirm(false);
            setShowResult(false);
          }
          setBusy('');
          setNetwork(info);
          setStage(info.stage);
          setMode(info.mode);
          setNow(info.now());
          if (!info.game || info.game.done) {
            const next =
              info.game && gameOver(info.game)
                ? (tickets ? themeAt(info.stage).first : firstStage(info.stage))
                : info.game
                  ? (tickets ? nextInTheme(info.stage) : Math.min(lastStage(info.stage), info.stage + 1))
                  : info.stage;
            void preload(next).catch(() => {});
          }
        },
      });
      if (request.current !== id) conn.close();
      else connection.current = conn;
    } catch (e) {
      fail(e.message.includes('요.') ? e.message : '방에 연결할 수 없어요. 연결을 확인하고 다시 시도하세요.');
    }
  }
  function onTry(player, action) {
    if (sound && !(action >= 0 && g.found[action] !== -1)) tone(action === -1 ? 130 : 740);
    if (network) connection.current?.send(g.seed, action);
    else {
      const t = Date.now();
      setGame((prev) => (action === 'extra-hint' ? grantExtraHint(prev) : play(prev, player, action, t)));
    }
  }
  function resume() {
    if (paused) {
      const dt = Date.now() - paused;
      setGame((prev) => ({ ...prev, end: prev.end + dt, begin: prev.begin + dt }));
      setPaused(0);
      setNow(Date.now());
    }
    setConfirm(false);
  }
  const active = !busy && !paused && !confirm && !g?.done && seconds > 0 && wait <= 0;
  const canStart = !network || network.host;
  const scene = scenes[stage];
  const seek = scene.seek;
  const series = kindOf(stage);
  const gallery = series === 'gallery';
  const { start: startAt, size: total, title: headline } = collections[series];
  const kind = seek ? 'seek' : 'spot';
  const title = games[kind];
  const group = seek ? ['seek', 'medieval'] : ['spot', 'gallery'];
  const stride = gallery ? 10 : 1;
  const shelf = scenes
    .slice(startAt, startAt + total)
    .filter((_, i) => seek || (gallery ? i % stride === 0 : i < themeCount));
  const selected = seek
    ? stage - startAt
    : gallery
      ? Math.floor((stage - startAt) / stride)
      : stage % themeCount;
  const switchTo = (key) => {
    if (series === key) return;
    setStage(collections[key].start);
    window.history.replaceState(null, '', key === 'spot' ? location.pathname : '#' + key);
  };
  const subheading = seek ? '그림 속 다섯 사람을 찾아보세요' : `두 그림에서 다른 곳 ${count(stage)}개를 찾아요`;
  const eyebrow = seek
    ? (series === 'seek' ? '조선 풍속화' : '중세 유럽') + ' · ' + total + '장'
    : gallery
      ? '작가 ' + shelf.length + '명 · ' + total + '점'
      : '15개 테마 · 150장';
  const win = g?.done && g.mode === 'duel' ? winner(g) : null;
  const over = g && gameOver(g);
  const theme = themeAt(stage);
  const remaining = tickets?.left(theme.key);
  const badge = badgeState(badges, theme.key, badgePicture(stage).size);
  const celebrating = !!g && g.seed === award && badge.earned;
  const nextPicture = tickets ? nextInTheme(stage) : stage + 1;
  const cost = !tickets?.paid ? '' : remaining ? ' · 추가 차감 없음' : ' · 1코인';
  const playingSeed = useRef(null);
  const lifeCount = g && myLives(network, g, reserve.current);
  useEffect(() => {
    if (!tickets || !g) return;
    const picture = badgePicture(g.stage);
    // Like the existing picture stamps, a shared clear counts, a duel does not.
    const updated = recordPicture(badges, picture, lifeCount, cleared && g.mode !== 'duel');
    if (updated !== badges) {
      if (updated[picture.key] === true) setAward(g.seed);
      setBadges(updated);
      try { storeForLens.setItem(perfectKey, JSON.stringify(updated)); } catch {}
    }
    tickets.lose(picture.key, lifeCount);
  }, [g?.stage, g?.seed, g?.done, lifeCount]);
  useEffect(() => {
    if (g?.done && playingSeed.current === g.seed && (!tickets || lifeCount === 0)) {
      globalThis.dispatchEvent?.(new Event('bichum:finish'));
    }
    playingSeed.current = g && !g.done ? g.seed : null;
  }, [g?.done, g?.seed]);
  // 혼자 하기 판이 끝난 결과 화면이 나온 뒤 전면 광고를 살핀다(빈도 제한은 공통 규칙).
  const adCheckedSeed = useRef(null);
  useEffect(() => {
    initBreakAds();
  }, []);
  useEffect(() => {
    // 그림 한 장이 아니라 하트를 다 써서 판이 끝났을 때만 센다(하루 무료 판수와 같은 기준).
    if (!g?.done || !gameOver(g) || !showResult || network || g.mode !== 'solo' || tickets) return;
    if (adCheckedSeed.current === g.seed) return;
    adCheckedSeed.current = g.seed;
    void afterSoloResult({ solo: true });
  }, [g?.done, g?.seed, g?.mode, showResult, network]);
  const result =
    win !== null
      ? win === -1
        ? '무승부'
        : win + 1 + '번이 이겼어요!'
      : cleared
        ? (!tickets && stage === lastStage(stage))
          ? '마지막 그림 완성!'
          : '그림 완성!'
        : g?.lives[0] === 0
          ? '게임 오버'
          : '시간이 다 됐어요';
  const players = shared ? [0, 1] : [network ? network.players.indexOf(network.uid) : 0];
  return (
    <>
      {g ? (
        <main key={g.seed} className={'match ' + (shared ? 'shared' : '')}>
          {players.map((i) => (
            <Panel
              key={i}
              g={g}
              player={i}
              flip={shared && i === 0}
              seconds={seconds}
              active={active}
              results={() => setShowResult(true)}
              onTry={(action) => onTry(i, action)}
              quip={quip && (!shared || quip.player === i) ? quip : null}
              pause={network ? null : () => setPaused(Date.now())}
              leave={() => setConfirm(true)}
            />
          ))}
          {wait > 0 && !paused && !confirm && (
            <div className="veil">
              <div className="countdown">
                <small>
                  {title} · {count(stage)}
                  {seek ? '명' : '개'}
                </small>
                {gallery && <p>{scene.artist}</p>}
                <h2>{scene.title}</h2>
                <strong>{wait}</strong>
              </div>
            </div>
          )}
          {g.done && showResult && !confirm && (
            <div className="veil result-veil">
              <article className="dialog">
                <small>
                  {scene.artist || '그림 ' + pad(number(stage) - 1)}　·　{scene.title}
                </small>
                <h2>
                  {over && win !== null ? '게임 오버 · ' : ''}
                  {result}
                </h2>
                {tickets && cleared && g.mode !== 'duel' && (celebrating || (!badge.earned && lifeCount === 3)) &&
                  <Medal badge={badge} title={theme.title} fresh={celebrating} />}
                {finale && cleared && <p className="finale">{finale}</p>}
                <p className="remaining">
                  {g.timedOut && (g.mode === 'duel' ? '시간 초과 · 각자 ♥ −1' : '시간 초과 · ♥ −1')}
                  {g.timedOut && <br />}
                  {g.lives
                    .map(
                      (n, i) =>
                        (g.mode === 'duel' ? i + 1 + '번 ' : '남은 하트 ') + '♥'.repeat(n) + '♡'.repeat(3 - n)
                    )
                    .join('　')}
                </p>
                {g.players.length === 1 ? (
                  <p>
                    {count(stage) - g.found.filter((v) => v === -1).length}
                    {seek ? '명' : '개'} 발견　·　{seconds}초 남음
                  </p>
                ) : (
                  <div className="scores">
                    {g.players.map((_, i) => (
                      <span className={'p' + i} key={i}>
                        {i + 1}번　{score(g, i)}개
                      </span>
                    ))}
                  </div>
                )}
                {canStart && !over && (tickets || stage < lastStage(stage)) && (
                  <button className="gold" onClick={() => launch(nextPicture)}>
                    다음 그림{tickets ? ' · 추가 차감 없음' : ''}　›
                  </button>
                )}
                {!tickets && canStart && over && g.mode === 'solo' && !g.revived && canOfferReward() && (
                  <button
                    className="gold"
                    onClick={async () => {
                      const result = await showRewarded();
                      if (!result.rewarded) return;
                      setGame((prev) => revive(prev, Date.now()));
                      setShowResult(false);
                    }}
                  >
                    {rewardButtonLabel('광고 보고 이어서 하기', '이어서 하기')}
                  </button>
                )}
                {canStart ? (
                  over ? (
                    tickets && network ? <button className="gold" onClick={leave}>테마 선택으로</button> :
                    <button className="gold" onClick={() => launch(tickets ? theme.first : startAt)}>
                      {tickets ? '같은 테마 다시 시작' + (tickets.paid ? ' · 1코인' : '') : '첫 그림부터 다시 시작'}
                    </button>
                  ) : (
                    <button onClick={() => launch(stage)}>이 그림 다시 하기</button>
                  )
                ) : (
                  <p>{tickets && over ? '방에서 나가면 남은 하트로 이어 할 수 있어요.' : '방장이 다음 경기를 준비하고 있어요'}</p>
                )}
                <button onClick={() => setShowResult(false)}>정답 다시 보기</button>
                <button onClick={leave}>
                  {network ? (canStart ? '방 닫기' : '방 나가기') : '다른 그림 고르기'}
                </button>
              </article>
            </div>
          )}
          {(paused || confirm) && (
            <div className="veil">
              <article className="dialog">
                <h2>{paused ? '잠시 멈춤' : network?.host ? '방을 닫을까요?' : '방에서 나갈까요?'}</h2>
                {confirm && (
                  <p>{canStart ? '방을 닫으면 모두 게임이 끝나요.' : '다른 친구들도 대기실로 돌아가요.'}</p>
                )}
                <button className="gold" onClick={resume}>
                  계속하기
                </button>
                <button onClick={() => changeMusic({ music: !music })} aria-pressed={music}>
                  배경음악 {music ? '켬' : '끔'}
                </button>
                {musicKind === 'seek' && (
                  <button onClick={() => changeVoice(!voiceOn)} aria-pressed={voiceOn} data-voice-pause>
                    멘트 목소리 {voiceOn ? '켬' : '끔'}
                  </button>
                )}
                <button onClick={leave}>
                  {network ? (canStart ? '방 닫기' : '방 나가기') : '그만하고 그림 고르기'}
                </button>
              </article>
            </div>
          )}
        </main>
      ) : network ? (
        <main className="lobby">
          <article className="dialog">
            <img src={scene.image} alt="" />
            <small>
              {scene.title} · {title}
            </small>
            <h2>{modes[mode]} 대기실</h2>
            <p>같이 할 사람에게 방 번호를 알려 주세요</p>
            <strong className="code">{network.code}</strong>
            <p>
              나는 {players[0] + 1}번　·　{network.players.length} / {mode === 'duel' ? 2 : 4}명 모였어요
            </p>
            <p>{modeNote(mode, stage)}</p>
            {tickets?.paid && <p>{remaining ? '이 테마는 추가 차감 없이 이어서 해요.' : '테마 시작 시 1코인 · 하트를 다 쓸 때까지'}</p>}
            {canStart ? (
              <button className="gold" disabled={network.players.length < 2} onClick={() => launch(stage)}>
                게임 시작{cost}
              </button>
            ) : (
              <p>방장이 시작하면 함께 출발해요.</p>
            )}
            <button onClick={leave}>{canStart ? '방 닫기' : '방 나가기'}</button>
          </article>
        </main>
      ) : (
        <main className="home">
          <nav>
            <a href="../">‹ 게임 목록</a>
            <span className="navbtns">
              <button onClick={() => changeMusic({ music: !music })} aria-pressed={music} data-music>
                음악 {music ? '켬' : '끔'}
              </button>
              {musicKind === 'seek' && (
                <button onClick={() => changeVoice(!voiceOn)} aria-pressed={voiceOn} data-voice>
                  목소리 {voiceOn ? '켬' : '끔'}
                </button>
              )}
              <button
                onClick={() => {
                  if (!sound) tone(488);
                  setSound(!sound);
                }}
                aria-pressed={sound}
              >
                소리 {sound ? '켬' : '끔'}
              </button>
              <FullButton className="full" list />
            </span>
          </nav>
          <div className="entry">
            <strong>무엇을 찾을까요?</strong>
            <button
              className="join-toggle"
              disabled={!online}
              aria-expanded={joining}
              aria-controls="join-room"
              onClick={() => setJoining(!joining)}
            >
              {!online ? '오프라인 · 한 화면 놀이' : joining ? '입력 닫기' : '방 들어가기'}
            </button>
          </div>
          {online && joining && (
            <form
              id="join-room"
              onSubmit={(e) => {
                e.preventDefault();
                connect(true);
              }}
            >
              <input
                autoFocus
                inputMode="numeric"
                placeholder="방 번호 6자리"
                aria-label="방 번호"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              />
              <button>들어가기</button>
              {tickets?.paid && <small>새 테마는 방에 참가할 때 1코인 · 확인 후 차감해요.</small>}
            </form>
          )}
          <Choices
            options={games}
            value={kind}
            choose={(key) => {
              // 움직이는 그림에서 이상한 일을 찾는 놀이는 따로 만든 화면으로 간다
              if (key === 'odd') location.href = pageHref('../mansion/');
              else if (key !== kind) switchTo(key);
            }}
          />
          <div className="series-tabs" role="group" aria-label="시리즈">
            {group.map((key) => (
              <button key={key} aria-pressed={key === series} data-series={key} onClick={() => switchTo(key)}>
                {collections[key].tab}
                {tickets && seek && badges[key] === true &&
                  <img className="tab-medal" src={medal} alt="완벽한 탐정 배지 획득" />}
              </button>
            ))}
          </div>
          <div className={'cover ' + series}>
            <div>
              <small>{eyebrow}</small>
              <h1>{headline}</h1>
              <p>{subheading}</p>
            </div>
          </div>
          <div className="library">
            <div className="settings">
              <div className="pick-heading">
                <strong>누구랑 할까요?</strong>
                <button
                  className="jump"
                  onClick={() => {
                    const shelf = document.getElementById('shelf');
                    shelf.focus({ preventScroll: true });
                    shelf.scrollIntoView({ block: 'start' });
                  }}
                >
                  {gallery ? '작가' : seek ? '장면' : '테마'} 고르기 ↓
                </button>
              </div>
              <Choices options={modes} value={mode} choose={setMode} />
              {gallery && <strong className="artist">{scene.artist}</strong>}
              <h2>
                {pad(number(stage) - 1)}　{scene.title}
              </h2>
              <p>
                {duration(stage)}초　·　♥ {remaining || 3}　·　{seek ? '사람 5명 찾기' : `다른 곳 ${count(stage)}개`}
              </p>
              {!seek && (
                <div className="variants" aria-label={gallery ? '작품 선택' : '테마 안의 그림 선택'}>
                  {Array.from({ length: 10 }, (_, n) => {
                    const idx = variantIndex(stage, n);
                    return (
                      <button
                        key={idx}
                        onClick={() => setStage(idx)}
                        data-variant={n}
                        data-perfect={tickets && (badge.earned || badge.done.has(n)) ? 'yes' : undefined}
                        aria-label={gallery ? scenes[idx].title : n + 1 + '번째 그림'}
                        title={scenes[idx].title}
                        aria-pressed={idx === stage}
                      >
                        <img
                          src={scenes[idx].thumb ?? art + (n ? 'extra/t' : 't') + (idx + 1) + '.webp'}
                          alt=""
                        />
                        <b>{stamps[stamp(idx)] ? '✓' : n + 1}</b>
                      </button>
                    );
                  })}
                </div>
              )}
              {tickets && <div className="theme-fee" aria-live="polite">
                <span>{theme.title}</span>
                <b>{tickets.paid ? (remaining ? '추가 차감 없음' : '테마 1코인') : tickets.trial ? '무료 체험' : '코인 차감 없음'}</b>
                <small>{remaining ? '남은 하트 ' + remaining + '개로 이어서 도전해요.' : '하트 3개를 다 쓸 때까지 계속 도전해요.'}</small>
              </div>}
              {tickets && <Medal badge={badge} title={theme.title} lost={!!remaining && remaining < 3} duel={mode === 'duel'} />}
              <button className="gold" onClick={() => launch(stage)}>
                {mode === 'solo'
                  ? remaining ? '이어서 도전' : '게임 시작'
                  : mode === 'team'
                    ? '한 화면에서 같이 시작'
                    : '한 화면에서 마주 보고 시작'}{cost}
              </button>
              {online && mode !== 'solo' && (
                <button className="host-room" onClick={() => connect(false)}>
                  방 만들기 · 각자 휴대폰으로 {mode === 'duel' ? '2' : '2~4'}명
                </button>
              )}
              <p className="tips">
                {modeNote(mode, stage)}
                <br />
                틀리거나 시간이 다 되면 하트가 하나 줄어요.
              </p>
              <details className="music-picker">
                <summary>음악 고르기</summary>
                <div className="bgm" aria-label="배경음악">
                  <Choices
                    options={Object.fromEntries(musicKind === 'seek' ? seekSongs : songs)}
                    value={music ? song : ''}
                    choose={(id) => changeMusic({ music: true, song: id })}
                  />
                  {musicFail && <small>배경음악을 불러오지 못했어요. 잠시 뒤 다시 눌러 보세요.</small>}
                </div>
              </details>
              {gallery && (
                <a className="museum-link" href={scene.source} rel="noreferrer" target="_blank">
                  원래 그림 보기 ↗
                </a>
              )}
            </div>
            <div className="shelf" id="shelf" tabIndex={-1}>
              <div className="label">
                <strong>{seek ? '장면 고르기' : gallery ? '작가 고르기' : '테마 고르기'}{tickets?.paid ? ' · 선택은 무료' : ''}</strong>
                <span>
                  {scenes.slice(startAt, startAt + total).filter((_, i) => stamps[stamp(i + startAt)]).length}{' '}
                  / {total} 완료
                </span>
              </div>
              <div className={gallery ? 'chapters artists' : 'chapters'}>
                {shelf.map((s, i) => (
                  <button
                    key={i}
                    data-stage={startAt + i * stride}
                    data-perfect={tickets && seek && badge.done.has(i) ? 'yes' : undefined}
                    aria-pressed={selected === i}
                    onClick={() => {
                      setStage(startAt + i * stride);
                      const settings = document.querySelector('.settings');
                      settings.querySelector('.gold').focus({ preventScroll: true });
                      settings.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
                    }}
                  >
                    <img loading="lazy" src={s.thumb ?? art + 't' + (i + 1) + '.webp'} alt="" />
                    {tickets && !seek && badges[themeAt(startAt + i * stride).key] === true ?
                      <img className="shelf-medal" src={medal} alt="완벽한 탐정 배지 획득" /> : <b>{pad(i)}</b>}
                    <span>{gallery ? s.artist : s.title}</span>
                    {tickets?.paid && <small className="theme-price">
                      {tickets.left(themeAt(startAt + i * stride).key) ? '이어하기' : '시작 시 1코인'}
                    </small>}
                    <em>
                      {seek
                        ? '★'.repeat(stamps[stamp(i + startAt)] || 0)
                        : Array.from(
                            { length: 10 },
                            (_, n) => stamps[stamp(variantIndex(startAt + i * stride, n))]
                          ).filter(Boolean).length + '/10'}
                    </em>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <details>
            <summary>게임 방법과 그림 출처</summary>
            {gallery && (
              <p>
                명화 시리즈는 저작권 보호 기간이 끝난 작품의 공개 이미지를 사용해요. 게임용으로 바꾼 부분은 두
                번째 그림에만 나타나요. 작품별 원본은 선택한 그림의 출처 링크에서 볼 수 있어요.
              </p>
            )}
            <p>
              숨은 그림 찾기는 아래 초상화로 얼굴을 확인하고, 그림에서 같은 사람을 눌러 보세요.
            </p>
            <p>
              틀린 그림 찾기는 두 그림에서 서로 다른 곳을 찾아 어느 쪽에서든 눌러 보세요. 매번 5곳이 새로
              뽑혀요. 오답이나 시간 초과로 하트를 1개씩 잃고, 0개가 되면
              게임 오버예요. 시간이 끝나도 하트가 남으면 다음 장면으로 넘어갈 수 있어요. 완료 별은 모두 찾은
              장면에만 남아요. 마지막에 찾은 곳은 흰 테두리, 놓친 곳은 금색으로 표시돼요.
            </p>
            <p>
              대결에서는 같은 곳을 먼저 찾은 사람만 점수를 얻어요. 시간이 끝나면 둘 다 하트를 1개씩 잃어요. 한
              명만 하트를 다 쓰면 즉시 패배해요. 그 외에는 점수가 높으면 이기고 동점이면 남은 하트로 결정해요.
              온라인은 한 사람당 한 기기가 필요해요. 누군가 나가면 대기실로 돌아가요.
            </p>
            <p>
              각 테마 첫 그림에는 직접 만든 삽화와 아래 출처의 사진을 사용했어요. 두 번째부터는 게임용으로
              만든 삽화와 사진풍 이미지예요. 우주 사진은 관측 파장에 따라 색을 입힌 자료예요.
            </p>
            {sources.map(([n, id, credit]) => (
              <a
                key={id}
                href={
                  credit ? 'https://images.nasa.gov/details/' + id : 'https://images.unsplash.com/photo-' + id
                }
                target="_blank"
                rel="noreferrer"
              >
                {n}. {scenes[n - 1].title} · {credit || 'Unsplash'} ↗
              </a>
            ))}
          </details>
        </main>
      )}
      {busy && (
        <div className="veil">
          <article className="dialog">
            <p>{busy}</p>
            <button onClick={leave}>취소</button>
          </article>
        </div>
      )}
      {error && (
        <div className="veil">
          <article className="dialog">
            <p>{error}</p>
            <button onClick={() => setError('')}>확인</button>
          </article>
        </div>
      )}
    </>
  );
}
// Touch browsers can synthesize a click on the results panel that replaces the last tapped spot.
document.addEventListener(
  'touchend',
  (e) => {
    if (e.target.closest('.picture') && e.cancelable) e.preventDefault();
  },
  { passive: false }
);
createRoot(document.getElementById('root')).render(<App />);
