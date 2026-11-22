/* Word Tetris's rules (games/tetris.js, release 121), kept apart from
   the drawing so the gate can check them in Node.

   The well is COLS columns wide. One word falls at a time as a block,
   a letter to a cell, and slides from side to side as it falls. The
   first right letter holds the block over the columns it is above (the
   aim); the last letter drops it, and each of its letters falls to the
   bottom of its own column. A row is full when every column has a
   letter at that height, and a full row clears. A word that lands
   before it is typed lands as blank cells, and a row with a blank never
   clears. The well is full when a letter finds no room in its column.

   No imports that touch the page: plain functions of time, words and
   heights. */

export const COLS = 10;
export const MIN_ROWS = 8;
export const MAX_ROWS = 14;
export const SPRINT_MS = 120000;
export const ROW_POINTS = 100;

/* How many rows the well has: as many cells of about a tenth of the
   width as the height holds, from 8 to 14. Fixed for a round. */
export function rowsFor(w, h) {
  const cell = Math.max(28, Math.min(48, w / COLS));
  return Math.max(MIN_ROWS, Math.min(MAX_ROWS, Math.floor(h / cell)));
}
/* The side of a cell, in px: the well fits the stage. */
export const cellFor = (w, h, rows) => Math.max(10, Math.floor(Math.min(w / COLS, h / rows, 52)));

/* Difficulty is a function of time alone, never of how well you play.
   Words get longer every 25 seconds. A block's fall from the top of
   the well to its floor takes longer the longer its word, so a short
   word lands sooner; every fall gets shorter with time, to a floor. */
export const LENGTHS = [[2, 4], [3, 5], [3, 6], [4, 7]];
export const lengths = (t) => LENGTHS[Math.min(LENGTHS.length - 1, Math.floor(t / 25))];
export const fallMs = (t, len) => Math.round((5000 + 900 * len) * Math.max(0.45, 1 - t / 240));
/* The block moves one column sideways every slideMs, turning at the walls. */
export const slideMs = (t) => Math.max(260, Math.round(520 - t * 2));

/* The combo multiplier, as in the other games: wide tiers. */
export function multiplier(combo) {
  if (combo >= 20) return 3;
  if (combo >= 10) return 2;
  if (combo >= 5) return 1.5;
  return 1;
}
export const points = (word, combo) => Math.round(10 * [...word].length * multiplier(combo));

/* Where a block of `len` letters at column `col` comes to rest: the
   row its bottom touches, counted from the floor (0), is the highest
   column under it. `heights` is each column's letters. */
export const restRow = (heights, col, len) => Math.max(...heights.slice(col, col + len));

/* Drop a word's letters into the well, each to the bottom of its own
   column. `stack` is the columns' cells from the floor up (a letter,
   or null for a blank: a word that landed before it was typed), and is
   changed. Returns false when a letter finds no room (the well is
   full); the letters that fit stay. */
export function settle(stack, word, col, rows, blank = false) {
  const letters = [...word];
  let ok = true;
  letters.forEach((ch, i) => {
    const c = stack[col + i];
    if (!c) return;
    if (c.length >= rows) { ok = false; return; }
    c.push(blank ? null : ch);
  });
  return ok;
}

/* Is the row at height r (0 at the floor) full: a letter in every
   column? A blank cell keeps its row from ever clearing. */
export const rowFull = (stack, r) => stack.every((c) => c.length > r && c[r] !== null);

/* Clear every full row, and the cells above each move down. Returns
   how many cleared. */
export function clearRows(stack) {
  let n = 0;
  const top = Math.max(...stack.map((c) => c.length));
  for (let r = top - 1; r >= 0; r--) {
    if (!rowFull(stack, r)) continue;
    for (const c of stack) c.splice(r, 1);
    n++;
  }
  return n;
}

/* The next column of a sliding block, and its direction: one step,
   turning at a wall. */
export function slide(col, dir, len) {
  const max = COLS - len;
  if (max <= 0) return { col: 0, dir };
  let c = col + dir, d = dir;
  if (c < 0 || c > max) { d = -dir; c = col + d; }
  return { col: Math.max(0, Math.min(max, c)), dir: d };
}
