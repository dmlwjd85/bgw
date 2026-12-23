/**
 * 보호자 확인. 구매, 구매 복원, 이용 내역은 이 확인을 지난 뒤에만 보인다.
 * 어린이가 우연히 누르지 않도록 두 자리 수 곱셈을 묻는다. 본인 확인이나 나이 확인은 아니다.
 */
export function makeGate(random = Math.random) {
  const a = 12 + Math.floor(random() * 8); // 12~19
  const b = 3 + Math.floor(random() * 7); // 3~9
  return { a, b, question: `${a} × ${b} = ?` };
}

export function checkGate(gate, input) {
  const text = String(input ?? '').trim();
  return /^\d+$/.test(text) && Number(text) === gate.a * gate.b;
}
