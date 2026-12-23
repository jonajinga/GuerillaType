/* How check-typing-perf judges a time that strays.

   One run of a case can read far over its median: once 4.0 ms where the
   median was 0.9 (December 23, 2026). The 99th percentile of 145 keys is
   the second slowest key alone, so two pauses of the machine are enough.
   A case over its limit is therefore run twice more and judged by the
   middle of the three. The limit does not move, and the cases that needed
   it are counted: more than SECOND_LOOKS of them is no longer noise, and
   the gate fails, whatever the middles say. */
export const SECOND_LOOKS = 5;

export const middle = (three) => three.slice().sort((a, b) => a - b)[three.length >> 1];

/* `look` runs the case once and gives its reading; `over` says whether a
   reading is over a limit. The readings taken: one, or three. */
export async function looksAt(look, over) {
  const looks = [await look()];
  if (over(looks[0])) looks.push(await look(), await look());
  return looks;
}
