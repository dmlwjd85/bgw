import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import {
  getDatabase,
  get,
  ref,
  onValue,
  onDisconnect,
  set,
  push,
  runTransaction,
  update,
} from 'firebase/database';
import { firebaseConfig } from '../../../mafia/src/firebase-config';
import { roomLives } from './themePlay.js';
import { start, play, expire, gameOver } from './game.js';

let login;
async function connect() {
  const app = initializeApp(firebaseConfig, 'bgw-lens');
  const auth = getAuth(app);
  await auth.authStateReady();
  const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
  return { uid: user.uid, db: getDatabase(app) };
}
const random = () => crypto.getRandomValues(new Uint32Array(1))[0];
export async function room({ code, stage, mode, receive, fail, beforeJoin }) {
  const host = !code;
  const { db, uid } = await (login ??= connect().catch((e) => {
    login = null;
    throw e;
  }));
  const path = (key) => ref(db, 'rooms/lens4-' + code + '/' + key);
  if (host) {
    for (let attempt = 0; attempt < 8; attempt++) {
      code = String(100000 + (random() % 900000));
      const claim = await runTransaction(path('hostUid'), (old) => (old == null ? uid : undefined));
      if (claim.committed) break;
      code = '';
    }
    if (!code) throw Error('방을 만들 수 없어요. 다시 시도해 주세요.');
  }
  let data = { stage, mode, players: [uid], game: null },
    closed = false,
    offset = 0;
  const now = () => Date.now() + offset;
  const stops = [],
    timers = [],
    seen = new Set();
  const mine = 'joinRequests/' + uid;
  const actionPath = 'actions/' + uid;
  const cleanup = host ? { hostUid: null, public: null } : { [mine]: null, [actionPath]: null };
  const root = path('');
  const drop = onDisconnect(root);
  function close() {
    if (closed) return;
    closed = true;
    stops.forEach((fn) => fn());
    timers.forEach(clearInterval);
    clearTimeout(expiry);
    void update(root, cleanup)
      .then(() => drop.cancel())
      .catch(() => {});
  }
  let expiry;
  const error = (message) => {
    if (!closed) {
      close();
      fail(message);
    }
  };
  const lost = () => error('연결이 끊어졌어요. 방을 다시 열어 주세요.');
  function deliver() {
    if (closed) return;
    clearTimeout(expiry);
    expiry = setTimeout(() => error('20분 동안 활동이 없어 방을 닫았어요.'), 1200000);
    receive({ ...data, code, host, uid, now });
  }
  function publish(next) {
    if (closed) return;
    data = next;
    deliver();
    void set(path('public'), JSON.stringify(data)).catch(lost);
  }
  function apply(actor, msg) {
    const g = data.game;
    if (!g || msg?.seed !== g.seed || !Number.isInteger(msg.action)) return;
    const next = play(g, g.players.indexOf(actor), msg.action, now());
    if (next !== g) publish({ ...data, game: next });
  }
  let enrolled = false;
  let requests = {};
  try {
    const clock = ref(db, '.info/serverTimeOffset');
    stops.push(
      onValue(clock, (s) => {
        offset = Number(s.val()) || 0;
      })
    );
    await drop.update(cleanup);
    if (host) {
      await set(path('public'), JSON.stringify(data));
      deliver();
      stops.push(
        onValue(
          path('joinRequests'),
          (snap) => {
            requests = snap.val() || {};
            const ids = Object.keys(requests).filter((id) => id !== uid);
            const players = [uid, ...data.players.slice(1).filter((id) => ids.includes(id))];
            for (const id of ids)
              if (!players.includes(id) && !data.game && players.length < (mode === 'duel' ? 2 : 4))
                players.push(id);
            if (players.join() !== data.players.join()) publish({ ...data, players, game: null });
          },
          lost
        )
      );
      stops.push(
        onValue(
          path('actions'),
          (snap) => {
            snap.forEach((person) =>
              person.forEach((item) => {
                if (seen.has(item.key)) return;
                seen.add(item.key);
                apply(person.key, item.val());
                void set(item.ref, null).catch(lost);
              })
            );
          },
          lost
        )
      );
      timers.push(
        setInterval(() => {
          const g = data.game;
          if (g && !g.done && now() >= g.end) publish({ ...data, game: expire(g, now()) });
        }, 100)
      );
    } else {
      const raw = (await get(path('public'))).val();
      if (!raw) throw Error('방 번호를 확인해 주세요.');
      const info = JSON.parse(raw);
      if (info.players.includes(uid)) throw Error('이미 참여 중이에요. 다른 기기로 접속해 주세요.');
      if (info.game) throw Error('이미 시작한 방이에요.');
      if (info.players.length >= (info.mode === 'duel' ? 2 : 4)) throw Error('방이 가득 찼어요.');
      const hearts = beforeJoin ? await beforeJoin(info.stage) : true;
      if (!hearts) {
        close();
        throw Error('방 참가를 취소했어요.');
      }
      await set(path(mine), hearts);
      stops.push(
        onValue(
          path('public'),
          (snap) => {
            if (!snap.exists()) return error('방장이 방을 닫았어요.');
            data = JSON.parse(snap.val());
            if (data.players.includes(uid)) {
              enrolled = true;
              deliver();
            } else if (enrolled || data.game || data.players.length >= (data.mode === 'duel' ? 2 : 4))
              error('이 방에 입장할 수 없어요.');
          },
          lost
        )
      );
      timers.push(
        setTimeout(() => {
          if (!enrolled) error('방장이 응답하지 않아요.');
        }, 10000)
      );
    }
    let connected = false;
    stops.push(
      onValue(ref(db, '.info/connected'), (s) => {
        if (s.val()) connected = true;
        else if (connected) lost();
      })
    );
  } catch (e) {
    close();
    throw e;
  }
  return {
    close,
    begin(stage, previous, initial) {
      if (!host || data.players.length < 2) return;
      const lives = data.game && !gameOver(data.game) ? data.game.lives
        : initial && roomLives(mode, initial[0], data.players.slice(1).map(id => requests[id]));
      publish({
        ...data,
        stage,
        game: start(stage, mode, data.players, now() + 3000, random(), previous, lives),
      });
    },
    send(seed, action) {
      if (closed) return;
      if (host) apply(uid, { seed, action });
      else void push(path(actionPath), { seed, action }).catch(lost);
    },
  };
}
