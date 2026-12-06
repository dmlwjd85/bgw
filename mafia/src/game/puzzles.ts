/** 쪽지와 무관한 자물쇠. 정답은 하나이고, 명단을 알려 주지 않는다. */
export interface Puzzle {
  star: 1 | 2 | 3;
  prompt: string;
  choices: string[];
  answer: number;
  hint: string;
}

const LOGIC: Array<Omit<Puzzle, 'star'>> = [
  {
    prompt: '쪽지 세 장 중 진짜는 한 장뿐이다.\n가: “나는 진짜다.”\n나: “다는 가짜다.”\n다: “가와 나 둘 다 가짜다.”\n진짜는?',
    choices: ['가', '나', '다'],
    answer: 2,
    hint: '진짜가 하나뿐이면, 가가 진짜일 때 모순이 생기는지 먼저 보세요.',
  },
  {
    prompt: '문 세 개 중 진짜 쪽지는 하나다.\n가: “나는 가짜다.”\n나: “가는 가짜다.”\n다: “나는 진짜다.”\n진짜는? (가와 다는 같이 참일 수 없다)',
    choices: ['가', '나', '다'],
    answer: 1,
    hint: '가가 진짜면 자기 말과 어긋납니다. 다가 진짜면 가도 참이 됩니다.',
  },
  {
    prompt: '셋 중 참은 하나다.\n가: “나는 참이다.”\n나: “가는 참이다.”\n다: “가는 거짓이다.”\n참은?',
    choices: ['가', '나', '다'],
    answer: 2,
    hint: '가가 참이면 나도 참이 되어 둘이 됩니다.',
  },
];

export function puzzleFor(seed: number): Puzzle {
  const n = Math.abs(Math.floor(seed));
  const kind = n % 3;
  if (kind === 0) return { star: 1, ...LOGIC[n % LOGIC.length] };
  if (kind === 1) return sequencePuzzle(n);
  return scalePuzzle(n);
}

function sequencePuzzle(seed: number): Puzzle {
  const start = 1 + (seed % 5);
  const firstGap = 2 + (seed % 3);
  const seq = [start];
  let gap = firstGap;
  for (let i = 0; i < 4; i++) {
    seq.push(seq[seq.length - 1] + gap);
    gap += 2;
  }
  const answer = seq[4];
  const shown = seq.slice(0, 4).join(', ');
  const choices = uniqueChoices([answer, answer + 2, answer - 2, answer + gap], answer);
  return {
    star: 2,
    prompt: `${shown}, ?\n물음표에 들어갈 수는?`,
    choices: choices.map(String),
    answer: choices.indexOf(answer),
    hint: '이웃한 수의 차이를 적어 보세요.',
  };
}

function scalePuzzle(seed: number): Puzzle {
  const pear = 2 + (seed % 3);
  const apple = pear + 1 + (seed % 2);
  const orange = 2 + (seed % 4);
  const answer = apple * orange;
  const choices = uniqueChoices([answer, answer + pear, Math.max(1, answer - orange), answer + orange], answer);
  return {
    star: 3,
    prompt: `사과 ${apple}개 = 배 ${pear}개, 배 1개 = 귤 ${orange}개. 사과 1개는 귤 몇 개?`,
    choices: choices.map((n) => `${n}개`),
    answer: choices.indexOf(answer),
    hint: '배를 귤로 바꾼 다음, 사과를 배로 바꾸세요.',
  };
}

function uniqueChoices(raw: number[], answer: number): number[] {
  const out: number[] = [];
  for (const n of raw) {
    if (!Number.isInteger(n) || n <= 0 || out.includes(n)) continue;
    out.push(n);
    if (out.length === 4) break;
  }
  if (!out.includes(answer)) out[0] = answer;
  while (out.length < 3) out.push((out[out.length - 1] ?? answer) + out.length + 3);
  return out;
}

export function puzzleCorrect(puzzle: Puzzle, choice: number): boolean {
  return choice === puzzle.answer;
}
