/* Number pad (release 217; plans/modes.md, item 1): rows of figures for
   the number pad, as office and data-entry tests set them, each figure
   typed and then Enter. Written for this site; pure, with a seeded draw
   (puzzles/numbers.js, seeded), so a round can be opened again by its
   seed and the gates run it in Node. pages/puzzle-run.js runs it on the
   practice page, the test bar sets its choices (puzzles/puzzle-bar.js),
   and the guide tells the rules (partials/guide/more-modes.md, Number
   pad).

   The choices:
     figures  whole numbers, decimals (amounts with cents, and figures
              of one or three places), or the two mixed, as a ledger's
              column mixes them.
     len      the run's length: a time ("t60", "t180", "t300" seconds) or
              a count of figures ("n25", "n50", "n100").

   Every figure is digits, with at most one point, and never a comma, a
   sign or a space: a number pad's own keys. On the page each figure is
   a line of its own, and Enter ends it, as the number pad's Enter does;
   the top row's digits and the main Enter type the same.

   Speed is kept as everywhere (wpm), and beside it the measure such
   tests use: keystrokes per hour (KPH), the right keys (digits, points
   and Enters) for each hour of typing. */

import { seeded } from "./numbers.js";

export const FIGURES = ["whole", "decimal", "mixed"];
export const FIGURE_NAMES = { whole: "Whole numbers", decimal: "Decimals", mixed: "Mixed" };
export const FIGURE_SHORT = { whole: "Whole", decimal: "Decimals", mixed: "Mixed" };
export const LENGTHS = ["t60", "t180", "t300", "n25", "n50", "n100"];
export const LENGTH_NAMES = { t60: "1 minute", t180: "3 minutes", t300: "5 minutes", n25: "25 figures", n50: "50 figures", n100: "100 figures" };
export const DEFAULTS = Object.freeze({ figures: "mixed", len: "t60" });
/* A timed run draws a figure and a half for each second, more than the
   fastest typist enters (at 30,000 KPH, about one figure a second); one
   who reaches the last ends the run there. */
export const TIMED_PER_SECOND = 1.5;
/* Only these keys: digits, the point, and the Enter between figures
   (a space in the engine's text, which Enter types in this mode). */
export const FIGURE_RE = /^(?:0|[1-9]\d*)(?:\.\d+)?$/;

export function normalChoices(c) {
  const o = c && typeof c === "object" ? c : {};
  return {
    figures: FIGURES.includes(o.figures) ? o.figures : DEFAULTS.figures,
    len: LENGTHS.includes(o.len) ? o.len : DEFAULTS.len,
  };
}
export function choicesFromParams(params) {
  return normalChoices({ figures: params.get("figures"), len: params.get("len") });
}
export const choiceKey = (c) => { const n = normalChoices(c); return `${n.figures}-${n.len}`; };

/* A run's length: { secs } for a time, { count } for figures. */
export function lengthOf(len) {
  const m = /^([tn])(\d+)$/.exec(LENGTHS.includes(len) ? len : DEFAULTS.len);
  return m[1] === "t" ? { secs: Number(m[2]), count: 0 } : { secs: 0, count: Number(m[2]) };
}

const digitsOf = (r, n) => {
  let s = String(1 + Math.floor(r() * 9));
  for (let i = 1; i < n; i++) s += String(Math.floor(r() * 10));
  return s;
};
/* How many digits a whole number has: mostly three or four, as a
   ledger's amounts run, now and then one, two or five. */
function wholeLength(r) {
  const x = r();
  if (x < 0.08) return 1;
  if (x < 0.25) return 2;
  if (x < 0.55) return 3;
  if (x < 0.88) return 4;
  return 5;
}
export function drawWhole(r) { return digitsOf(r, wholeLength(r)); }
/* A decimal: most often an amount with cents (36.50, 4821.07); else a
   figure of one place or three (12.5, 0.375). */
export function drawDecimal(r) {
  const x = r();
  const places = x < 0.7 ? 2 : x < 0.85 ? 1 : 3;
  const intLen = Math.max(1, wholeLength(r) - 1);
  const int = r() < 0.12 ? "0" : digitsOf(r, intLen);
  let frac = "";
  for (let i = 0; i < places; i++) frac += String(Math.floor(r() * 10));
  return `${int}.${frac}`;
}
export function drawFigure(kind, r) {
  if (kind === "whole") return drawWhole(r);
  if (kind === "decimal") return drawDecimal(r);
  return r() < 0.5 ? drawWhole(r) : drawDecimal(r);
}

/* A round: the figures, one a line. `text` is the list of lines, which
   the engine types as paragraphs; Enter crosses from one to the next. */
export function numpadRound(choices, seed) {
  const c = normalChoices(choices);
  const { secs, count } = lengthOf(c.len);
  const n = count || Math.ceil(secs * TIMED_PER_SECOND);
  const r = seeded(seed);
  const lines = [];
  for (let i = 0; i < n; i++) {
    let f = drawFigure(c.figures, r);
    /* Never the same figure twice in a row. */
    if (i && f === lines[i - 1]) f = drawFigure(c.figures, r);
    lines.push(f);
  }
  return { id: String(seed >>> 0), choice: choiceKey(c), choices: c, secs, count, text: lines };
}

/* Keystrokes per hour: the right keys (digits, points and Enters typed
   right, the text as it stood at the end) over the hours of typing. */
export function kph(rightKeys, ms) {
  const k = Number(rightKeys) || 0, t = Number(ms) || 0;
  return t > 0 && k > 0 ? Math.round((k * 3600000) / t) : 0;
}

/* The choices in a few words: "Mixed figures, for 1 minute." */
export function choicesSaid(c) {
  const n = normalChoices(c);
  const what = n.figures === "whole" ? "Whole numbers" : n.figures === "decimal" ? "Decimals" : "Whole numbers and decimals";
  return `${what}, ${n.len[0] === "t" ? `for ${LENGTH_NAMES[n.len]}` : LENGTH_NAMES[n.len]}`;
}
