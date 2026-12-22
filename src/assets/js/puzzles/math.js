/* Mental math (the owner, 24 November 2026): a problem is shown, such as
   17 × 6, and its answer typed, 102; then the next one follows. Written
   for this site; pure, with a seeded draw (puzzles/numbers.js, seeded),
   so a round can be opened again by its seed and the gates run it in
   Node. pages/puzzle-run.js runs it on the practice page, the form on
   /modes/ sets its choices, and the guide tells the rules
   (partials/guide/more-modes.md, Mental math).

   The choices:
     ops   which operations, one or more; more than one are mixed, each
           problem drawn from one of them at random.
     size  how large the numbers are: 1, 2 or 3 digits.
     neg   whether a number below zero may appear (addition,
           subtraction, multiplication and division).
     len   the run's length: a time ("t30", "t60", "t120" seconds) or a
           number of problems ("n10", "n20", "n50").

   The rule of each operation, at a size of d digits:
     add   two numbers of d digits.
     sub   two numbers of d digits; without negatives the larger comes
           first, so the answer is never below zero.
     mul   a number of d digits times one of d - 1 digits (at least
           one digit), neither of them 1.
     div   a multiplication turned around: the product divided by the
           second number, so every answer is whole.
     sq    a number of d digits, squared.
     root  the square root of a perfect square whose root has d digits.
     pct   a percentage of a round number, the answer always whole: a
           number of tens up to 100 at one digit, of tens from 100 to
           1000 at two, and of hundreds from 1000 to 10000 at three.
   An answer is typed in figures, with a hyphen before one below zero. */

import { seeded } from "./numbers.js";

export const OPS = ["add", "sub", "mul", "div", "sq", "root", "pct"];
export const OP_NAMES = {
  add: "Addition", sub: "Subtraction", mul: "Multiplication", div: "Division",
  sq: "Squares", root: "Square roots", pct: "Percentages",
};
export const SIZES = [1, 2, 3];
export const SIZE_NAMES = { 1: "One digit", 2: "Two digits", 3: "Three digits" };
export const LENGTHS = ["t30", "t60", "t120", "n10", "n20", "n50"];
export const LENGTH_NAMES = { t30: "30 seconds", t60: "60 seconds", t120: "120 seconds", n10: "10 problems", n20: "20 problems", n50: "50 problems" };
export const DEFAULTS = Object.freeze({ ops: ["add", "sub"], size: 2, neg: false, len: "t60" });
/* A timed run draws this many problems, more than anyone answers in
   two minutes; one who reaches the last ends the run there. */
export const TIMED_PROBLEMS = 200;
export const PERCENTS = [5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90];

/* The choices, from anything: a URL's values (ops repeated or joined by
   commas), a stored preference, or nothing. Unknown values fall back to
   the defaults, and no operation chosen means the default ones. */
export function normalChoices(c) {
  const o = c && typeof c === "object" ? c : {};
  const raw = Array.isArray(o.ops) ? o.ops : typeof o.ops === "string" ? [o.ops] : [];
  const want = new Set(raw.flatMap((x) => String(x).split(",")).map((x) => x.trim()));
  const ops = OPS.filter((k) => want.has(k));
  const size = SIZES.includes(Number(o.size)) ? Number(o.size) : DEFAULTS.size;
  const neg = o.neg === true || o.neg === "1" || o.neg === 1;
  const len = LENGTHS.includes(o.len) ? o.len : DEFAULTS.len;
  return { ops: ops.length ? ops : DEFAULTS.ops.slice(), size, neg, len };
}

/* The choices in an address: ?ops=add&ops=sub&size=2&neg=1&len=t60. */
export function choicesFromParams(params) {
  const ops = params.getAll ? params.getAll("ops") : [];
  return normalChoices({ ops, size: params.get("size"), neg: params.get("neg"), len: params.get("len") });
}

/* The choices as one word, for the key a best is kept under
   (puzzles/kinds.js, bestKey): "add.sub-2-p-t60". */
export function choiceKey(c) {
  const n = normalChoices(c);
  return `${n.ops.join(".")}-${n.size}-${n.neg ? "n" : "p"}-${n.len}`;
}

/* A run's length: { secs } for a time, { count } for problems. */
export function lengthOf(len) {
  const m = /^([tn])(\d+)$/.exec(LENGTHS.includes(len) ? len : DEFAULTS.len);
  return m[1] === "t" ? { secs: Number(m[2]), count: 0 } : { secs: 0, count: Number(m[2]) };
}

const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
/* The numbers of d digits; one digit starts at `floor`. */
const span = (d, floor = 1) => [Math.max(floor, d === 1 ? 1 : 10 ** (d - 1)), 10 ** d - 1];
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const lcm = (a, b) => (a / gcd(a, b)) * b;

/* A number as shown: a minus sign (U+2212) below zero, and in
   parentheses after an operator. As said: "negative 3". As typed: a
   hyphen. */
const shown = (n, inner = false) => (n < 0 ? (inner ? `(−${-n})` : `−${-n}`) : String(n));
const said = (n) => (n < 0 ? `negative ${-n}` : String(n));
export const typed = (n) => String(n);

/* Below zero, now and then, when negatives are allowed. */
const sign = (r, neg) => (neg && r() < 1 / 3 ? -1 : 1);

/* One problem: { op, shown, said, answer }. */
export function drawProblem(op, size, neg, r) {
  const d = SIZES.includes(size) ? size : DEFAULTS.size;
  if (op === "add" || op === "sub") {
    const [lo, hi] = span(d);
    let a = int(r, lo, hi) * sign(r, neg), b = int(r, lo, hi) * sign(r, neg);
    if (op === "sub" && !neg && a < b) [a, b] = [b, a];
    const word = op === "add" ? "plus" : "minus";
    const mark = op === "add" ? "+" : "−";
    return { op, shown: `${shown(a)} ${mark} ${shown(b, true)}`, said: `${said(a)} ${word} ${said(b)}`, answer: op === "add" ? a + b : a - b };
  }
  if (op === "mul" || op === "div") {
    const [lo, hi] = span(d, 2);
    const [lo2, hi2] = span(Math.max(1, d - 1), 2);
    const a = int(r, lo, hi) * sign(r, neg), b = int(r, lo2, hi2) * sign(r, neg);
    if (op === "mul") return { op, shown: `${shown(a)} × ${shown(b, true)}`, said: `${said(a)} times ${said(b)}`, answer: a * b };
    const p = a * b;
    return { op, shown: `${shown(p)} ÷ ${shown(b, true)}`, said: `${said(p)} divided by ${said(b)}`, answer: a };
  }
  if (op === "sq") {
    const [lo, hi] = span(d, 2);
    const a = int(r, lo, hi);
    return { op, shown: `${a}²`, said: `${a} squared`, answer: a * a };
  }
  if (op === "root") {
    const [lo, hi] = span(d, 2);
    const a = int(r, lo, hi);
    return { op, shown: `√${a * a}`, said: `the square root of ${a * a}`, answer: a };
  }
  /* pct */
  const p = PERCENTS[Math.floor(r() * PERCENTS.length)];
  const step = lcm(10 ** Math.max(1, d - 1), 100 / gcd(p, 100));
  const top = 10 ** (d + 1), bottom = d === 1 ? step : 10 ** d;
  const base = step * int(r, Math.ceil(bottom / step), Math.floor(top / step));
  return { op: "pct", shown: `${p}% of ${base}`, said: `${p} percent of ${base}`, answer: (base * p) / 100 };
}

/* A round: the problems, the text typed (their answers, one space
   between), and each problem's place in it. `end` takes in the space
   after an answer, as the other modes' items do. */
export function mathRound(choices, seed) {
  const c = normalChoices(choices);
  const { secs, count } = lengthOf(c.len);
  const n = count || TIMED_PROBLEMS;
  const r = seeded(seed);
  const items = [];
  let at = 0;
  for (let i = 0; i < n; i++) {
    const op = c.ops[Math.floor(r() * c.ops.length)];
    let it = drawProblem(op, c.size, c.neg, r);
    if (items.length && it.shown === items[items.length - 1].shown) it = drawProblem(op, c.size, c.neg, r);
    const t = typed(it.answer);
    const start = at;
    at += t.length + 1;
    items.push({ ...it, typed: t, start, end: i < n - 1 ? at : at - 1 });
  }
  return {
    id: String(Number(seed) >>> 0), choices: c, choice: choiceKey(c),
    text: items.map((it) => it.typed).join(" "), items, secs, count,
  };
}

/* How a run went: the problems answered (the cursor passed the whole
   answer) and those right (answered with no wrong key, and not shown).
   `errored` are the places a wrong key struck (the engine's
   erroredCursors), `told` the [start, end) spans shown. */
export function scoreRun(round, { endCursor = 0, errored = [], told = [] } = {}) {
  const bad = new Set(errored);
  const out = { answered: 0, right: 0, missed: [] };
  for (const it of (round && round.items) || []) {
    if (endCursor < it.start + it.typed.length) break;
    out.answered++;
    let ok = true;
    for (let i = it.start; i < it.end && ok; i++) if (bad.has(i)) ok = false;
    if (ok && told.some(([s, e]) => s < it.end && e > it.start)) ok = false;
    if (ok) out.right++;
    else out.missed.push(it);
  }
  return out;
}

/* Problems right a minute, to one decimal. */
export const perMinute = (right, ms) => (ms > 0 ? Math.round((right / (ms / 60000)) * 10) / 10 : 0);

/* "45 seconds", "1 minute", "2 minutes 5 seconds". */
export function timeWords(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(s / 60), r = s % 60;
  const part = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  if (!m) return part(r, "second");
  return r ? `${part(m, "minute")} ${part(r, "second")}` : part(m, "minute");
}

/* The choices in words, for the card: "Addition and subtraction, two
   digits, 60 seconds". */
export function choicesSaid(c) {
  const n = normalChoices(c);
  const names = n.ops.map((k, i) => (i ? OP_NAMES[k].toLowerCase() : OP_NAMES[k]));
  const list = names.length < 3 ? names.join(" and ") : `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
  return `${list}, ${SIZE_NAMES[n.size].toLowerCase()}${n.neg ? ", with negatives" : ""}, ${LENGTH_NAMES[n.len]}`;
}

/* The same in the results card's one line: "addition, one digit · 60 seconds". */
export function choicesLine(c) {
  const said = choicesSaid(c), at = said.lastIndexOf(", ");
  return `${said.charAt(0).toLowerCase()}${said.slice(1, at)} · ${said.slice(at + 2)}`;
}

/* The most characters an answer can have under these choices: the room
   the answer's slot keeps (pages/puzzle-run.js), the same for every
   problem so its start gives nothing away. A sign counts where a number
   may be below zero. */
export function maxAnswerLength(choices) {
  const c = normalChoices(choices);
  const d = c.size, small = Math.max(1, d - 1);
  const digits = { add: d + 1, sub: d + 1, mul: d + small, div: d, sq: 2 * d, root: d, pct: d + 1 };
  const signed = { add: 1, sub: 1, mul: 1, div: 1, sq: 0, root: 0, pct: 0 };
  return Math.max(...c.ops.map((k) => digits[k] + (c.neg ? signed[k] : 0)));
}
