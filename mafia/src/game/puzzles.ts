/** 쪽지와 무관한 자물쇠. 정답은 하나이고, 명단을 알려 주지 않는다. */
export interface Puzzle {
  star: 1 | 2 | 3;
  prompt: string;
  choices: string[];
  answer: number;
  hint: string;
}

/**
 * 진짜·가짜를 가리는 퍼즐. 진짜(참말)는 하나뿐이고 나머지는 모두 거짓말이다.
 * claims[누구](real)은 real번이 진짜일 때 그 쪽지에 적힌 말이 참인지 답한다.
 * 테스트가 이 표로 모든 경우를 따져 맞는 답이 하나뿐인지 확인하므로, 문제 글을 고치면 표도 같이 고친다.
 * 보기 이름 '나'가 '나(자기)'로 읽히면 답이 달라지니 “나는 …” 꼴의 문장은 쓰지 않는다.
 */
export interface LogicPuzzle extends Omit<Puzzle, 'star'> {
  claims: Array<(real: number) => boolean>;
}

const GA = 0;
const NA = 1;
const DA = 2;

export const LOGIC_PUZZLES: LogicPuzzle[] = [
  {
    prompt:
      '쪽지 세 장 중 진짜는 한 장뿐이다.\n진짜 쪽지에 적힌 말은 참말이고, 가짜 쪽지에 적힌 말은 거짓말이다.\n가: “나 쪽지는 가짜다.”\n나: “다 쪽지는 가짜다.”\n다: “가 쪽지와 나 쪽지는 둘 다 가짜다.”\n진짜 쪽지는?',
    choices: ['가', '나', '다'],
    answer: NA,
    hint: '가 쪽지가 진짜라고 해 보세요. 그러면 다 쪽지는 가짜이니, 나 쪽지에 적힌 말도 참말이 됩니다. 참말은 하나뿐이어야 해요.',
    claims: [(real) => real !== NA, (real) => real !== DA, (real) => real !== GA && real !== NA],
  },
  {
    prompt:
      '문 세 개에 쪽지가 한 장씩 붙어 있고, 진짜 쪽지는 한 장뿐이다.\n진짜 쪽지에 적힌 말은 참말이고, 가짜 쪽지에 적힌 말은 거짓말이다.\n가 문: “다 문의 쪽지는 가짜다.”\n나 문: “가 문의 쪽지는 가짜다.”\n다 문: “나 문의 쪽지가 진짜다.”\n진짜 쪽지가 붙은 문은?',
    choices: ['가', '나', '다'],
    answer: GA,
    hint: '다 문의 쪽지가 진짜라면 나 문의 쪽지도 진짜여야 합니다. 진짜가 둘이 될 수는 없어요.',
    claims: [(real) => real !== DA, (real) => real !== GA, (real) => real === NA],
  },
  {
    prompt: '셋 중 참은 하나다.\n가: “이 말은 참이다.”\n나: “가는 참이다.”\n다: “가는 거짓이다.”\n참은?',
    choices: ['가', '나', '다'],
    answer: DA,
    hint: '가가 참이면 나도 참이 되어 둘이 됩니다.',
    claims: [(real) => real === GA, (real) => real === GA, (real) => real !== GA],
  },
];

export function puzzleFor(seed: number): Puzzle {
  const n = Math.abs(Math.floor(seed));
  const kind = n % 3;
  // 종류를 n % 3으로 고르니, 같은 n을 다시 3으로 나누면 늘 첫 문제만 나온다. 그래서 몫으로 고른다.
  const turn = Math.floor(n / 3);
  if (kind === 0) {
    const { prompt, choices, answer, hint } = LOGIC_PUZZLES[turn % LOGIC_PUZZLES.length];
    return { star: 1, prompt, choices: [...choices], answer, hint };
  }
  if (kind === 1) return sequencePuzzle(n, turn);
  return scalePuzzle(turn);
}

function sequencePuzzle(seed: number, turn: number): Puzzle {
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
  const choices = ladderChoices(answer, 2, turn % 4);
  return {
    star: 2,
    prompt: `${shown}, ?\n물음표에 들어갈 수는?`,
    choices: choices.map(String),
    answer: choices.indexOf(answer),
    hint: '이웃한 수의 차이를 적어 보세요.',
  };
}

/** 사과 여러 개를 배로, 배 한 개를 귤로 바꾼다. 사과 한 개가 배 몇 개인지는 늘 나누어떨어진다. */
function scalePuzzle(turn: number): Puzzle {
  const orangesPerPear = 2 + (Math.floor(turn / 4) % 3);
  const pearsPerApple = 2 + (Math.floor(turn / 12) % 3);
  const apples = 2 + (Math.floor(turn / 36) % 2);
  const pears = apples * pearsPerApple;
  const answer = pearsPerApple * orangesPerPear;
  const choices = ladderChoices(answer, orangesPerPear, turn % 4);
  return {
    star: 3,
    prompt: `사과 ${apples}개는 배 ${pears}개와 바꿀 수 있고, 배 1개는 귤 ${orangesPerPear}개와 바꿀 수 있다.\n사과 1개는 귤 몇 개와 바꿀 수 있을까?`,
    choices: choices.map((n) => `${n}개`),
    answer: choices.indexOf(answer),
    hint: '사과 1개가 배 몇 개인지 먼저 구하고, 그 배를 모두 귤로 바꿔 보세요.',
  };
}

/** 작은 수부터 step 간격으로 늘어놓은 보기 네 개. 정답은 slot번째에 두되, 0 이하가 나오면 앞으로 당긴다. */
function ladderChoices(answer: number, step: number, slot: number): number[] {
  const at = Math.min(slot, Math.ceil(answer / step) - 1);
  return [0, 1, 2, 3].map((i) => answer + (i - at) * step);
}

export function puzzleCorrect(puzzle: Puzzle, choice: number): boolean {
  return choice === puzzle.answer;
}
