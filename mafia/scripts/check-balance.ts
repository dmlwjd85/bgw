/**
 * 같이 하기 균형 재기: AI끼리 판을 붙여 인원·구성별 시민 승률을 잰다.
 * src/game/balance.ts의 표는 이 스크립트로 잰 값이다. 규칙이나 AI를 고치면 다시 돌려 표를 맞춘다.
 *
 *   npx vite-node scripts/check-balance.ts [판 수=300] [인원=7,8,9,10] [구성=추천,m2,m3,m2-avenger,추천-sight]
 *
 * 이름에 sight가 들어가면 '사건 현장'을, manor가 들어가면 '저택의 밤'(지령·룰렛·저택 사건·뒷조사)을 켠다. old는 재판이 생기기 전 규칙이다. 아무것도 없으면 정통이다.
 */
import { addBot, runBots } from '../src/game/bots';
import { randomFor } from '../src/game/casebook';
import { applyRecommendation, createClassicRoom, createRoom, setConfig, startGame, tick } from '../src/game/engine';
import { MANOR } from '../src/game/trial';

const games = Number(process.argv[2] ?? 300);
const sizes = (process.argv[3] ?? '7,8,9,10').split(',').map(Number);
const variants = (process.argv[4] ?? '추천').split(',');

for (const variant of variants) {
  for (const n of sizes) {
    let town = 0;
    let days = 0;
    let seconds = 0;
    let stalled = 0;
    let votes = 0, stood = 0, stoodMafia = 0, out = 0, outMafia = 0, ghosts = 0, flips = 0;
    for (let k = 0; k < games; k++) {
      const rng = randomFor((Math.imul(k + 1, 2654435761) ^ (n * 7919)) >>> 0);
      Math.random = rng;
      let state = variant.includes('old') ? createRoom('7359') : createClassicRoom('7359');
      for (let i = 0; i < n; i++) state = addBot(state, rng).state;
      state = applyRecommendation(state).state;
      const mafia = /m(\d)/.exec(variant);
      state = setConfig(state, {
        ...(mafia ? { mafia: Number(mafia[1]) } : {}),
        ...(variant.includes('sight') ? { sight: true } : {}),
        ...(variant.includes('manor') ? MANOR : {}),
        ...(variant.includes('avenger') ? { avenger: 1 } : {}),
        ...(variant.includes('detective') ? { detective: 1 } : {}),
        ...(variant.includes('lawyer') ? { lawyer: 1 } : {}),
      }).state;
      const start = 1_770_000_000_000;
      let now = start;
      const begun = startGame(state, rng, now);
      if (begun.error) throw new Error(begun.error);
      state = begun.state;
      for (let i = 0; i < 40_000 && state.public.phase !== 'ended'; i++) {
        // 실제 방과 같은 박자(0.25초). 더 성기게 돌리면 AI가 덜 말하고 투표를 놓쳐 마피아 쪽으로 기운 값이 나온다.
        now += 250;
        const before = state.public;
        state = runBots(tick(state, now, rng), now, rng);
        const pub = state.public;
        if (pub.phase === 'vote' && before.phase === 'day') votes += 1;
        if (pub.trial?.step === 'plea' && !before.trial) { stood += 1; if (state.secret.roles[pub.trial.seat] === 'mafia') stoodMafia += 1; }
        if (pub.trial?.step === 'verdict' && before.trial?.step !== 'verdict') {
          const t = pub.trial, g = t.ghosts ?? 0;
          ghosts += g;
          const plain = t.out - (t.gOut ?? 0) >= Math.floor((t.jury - g) / 2) + 1 ? 'out' : 'stay';
          if (g && plain !== t.result) flips += 1;
        }
        if (pub.trial?.step === 'verdict' && before.trial?.step !== 'verdict' && pub.trial.result === 'out') { out += 1; if (state.secret.roles[pub.trial.seat] === 'mafia') outMafia += 1; }
      }
      if (state.public.phase !== 'ended') {
        stalled += 1;
        continue;
      }
      if (state.public.winner === 'town') town += 1;
      days += state.public.day;
      seconds += (now - start) / 1000;
    }
    const done = Math.max(1, games - stalled);
    console.log(`${variant.padEnd(12)} ${n}명  시민 승 ${Math.round((100 * town) / done)}%  평균 ${(days / done).toFixed(1)}일 ${(seconds / done / 60).toFixed(1)}분  멈춘 판 ${stalled}${stood ? `  · 낮마다 재판 ${Math.round((100 * stood) / votes)}% (선 사람 중 마피아 ${Math.round((100 * stoodMafia) / stood)}%) 내보냄 ${Math.round((100 * out) / stood)}% (그중 마피아 ${Math.round((100 * outMafia) / Math.max(1, out))}%) · 유령 표 판마다 ${(ghosts / done).toFixed(1)}장, 결과를 뒤집은 재판 ${Math.round((100 * flips) / stood)}%` : ''}`);
  }
}
