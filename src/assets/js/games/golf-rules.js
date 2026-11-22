/* Typing Golf's rules (games/golf.js, release 123), kept apart from the
   drawing so the gate can check them in Node.

   A round is nine holes. A hole is a short text, and its par is its
   number of characters: the keys a clean typing takes. Every right key
   is a stroke, and so is every Backspace. A wrong key is typed in red
   and the cursor waits until Backspace takes it out, so each mistake is
   one stroke over par. A hole scores points, as some golf scoring
   does, so a higher score is better: 3 at par, 2 one over, 1 two over, and
   none for more.

   No imports that touch the page. */

export const HOLES = 9;
export const par = (text) => [...String(text)].length;
export function pointsFor(over) {
  if (over <= 0) return 3;
  if (over === 1) return 2;
  if (over === 2) return 1;
  return 0;
}
export function resultName(over) {
  if (over <= 0) return "Par";
  if (over === 1) return "Bogey";
  if (over === 2) return "Double bogey";
  if (over === 3) return "Triple bogey";
  return `${over} over par`;
}
/* Strokes over par as a golfer writes them: "Even", "+3". */
export const overText = (over) => (over <= 0 ? "Even" : `+${over}`);

/* Nine holes from a pool, none twice. */
export function course(pool, rand = Math.random) {
  const list = Array.isArray(pool) ? pool.slice() : [];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list.slice(0, HOLES);
}

/* Where Backspace with a modifier (a word at a time) goes back to: the
   start of the word the cursor is in, or of the one before it. */
export function wordStart(text, pos) {
  const t = [...String(text)];
  let i = pos;
  while (i > 0 && t[i - 1] === " ") i--;
  while (i > 0 && t[i - 1] !== " ") i--;
  return i;
}
