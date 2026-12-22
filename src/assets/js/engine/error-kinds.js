/* The kinds of error (plans/stats-and-profiles.md, section 2; the owner's
   answer S3 of 14 November 2026). Each wrong key of a run is read once,
   at the run's end, from the keystroke log and the text
   (engine/metrics.js analyseRun, its `slips`), and named as one of six
   kinds, or none:

     next      a key beside the right one on the run's layout
     missed    a letter left out: the key typed is the one after it, or
               space was pressed inside a word
     extra     a letter added: the right key came straight after it, or
               a letter fell where the text had a space
     swapped   two letters in the wrong order: the next letter first,
               then this one
     doubled   one letter typed twice: the key typed is the letter
               before it
     case      a capital missed or added
     other     none of these

   With free typing (Stop on error off) the caret moves on after a wrong
   key, so a letter left out puts every key after it one place off until
   the word is fixed: those keys are the same mistake and are not counted
   again. With Stop on error on, the right key always follows a wrong one,
   so "the right key came next" says nothing, and extra and swapped are
   read only from the keys themselves.

   What a run keeps (engine/session-recorder.js): `ek`, the seven counts
   in KINDS order, when there was a wrong key; `eh`, the keys and wrong
   keys in the first and the second half of the run's time; `q4`, the
   speed of each quarter of its time (release 498); and `ex`, up
   to EXAMPLES of the mistakes themselves, [kind, the text's character,
   the key typed], for the pairs a kind is made of. Characters only,
   never a word. Runs typed before this was written keep none of these,
   and Stats says its kinds are counted from then on. */

import { analyseRun, mistakeCosts } from "./metrics.js";
import { keyCellFor } from "./layouts.js";
import { runSlowWords } from "./slow-words.js";

export const KINDS = ["next", "missed", "extra", "swapped", "doubled", "case", "other"];
export const EXAMPLES = 8;
export const Q4_MIN_MS = 20000;
export const Q4_MIN_KEYS = 40;
/* The most a quarter's speed may be on a stored run (wpm). */
export const Q4_MAX = 500;
const K = Object.fromEntries(KINDS.map((k, i) => [k, i]));

const isCaseOf = (c, e) => c !== e && c.toLowerCase() === e.toLowerCase() && c.toUpperCase() === e.toUpperCase();

/* Beside each other on the layout: the same row or the next one, and at
   most one key along. The rows' stagger makes a key's neighbors above
   and below one along either way. */
export function besideOnLayout(a, b, layout = "qwerty") {
  if (!a || !b || a === b || a === " " || b === " ") return false;
  const x = keyCellFor(a, layout), y = keyCellFor(b, layout);
  if (!x || !y || x.code === y.code) return false;
  return Math.abs(x.row - y.row) <= 1 && Math.abs(x.col - y.col) <= 1;
}

/* The kind of each slip, in order: an index into KINDS, or -1 for a key
   that is the same mistake as the one before it. */
export function classifySlips(slips, target, { freedom = true, layout = "qwerty" } = {}) {
  const arr = Array.isArray(target) ? Array.from(target.join(" ")) : Array.from(String(target || ""));
  const out = [];
  /* A shift in progress: a letter left out (dir +1) or added (dir -1)
     puts every later key one place off, until a backspace. */
  let shift = null;
  for (let n = 0; n < slips.length; n++) {
    const s = slips[n];
    const prev = n > 0 ? slips[n - 1] : null;
    const c = s.ch, e = s.exp, i = s.pos;
    if (shift && prev && prev.next !== undefined && i === prev.pos + 1 && !s.hole && c === arr[i + shift]) {
      out.push(-1);
      continue;
    }
    shift = null;
    let k;
    /* A run that lines up at each space knows what some slips were
       (metrics.js, `how`): a space left out, a stray one, one too many. */
    if (s.how === "gap") { out.push(K.missed); continue; }
    if (s.how === "stray" || s.how === "lead") { out.push(K.extra); continue; }
    if (s.hole) k = K.missed;
    else if (e === undefined) k = K.other;
    else if (isCaseOf(c, e)) k = K.case;
    else if (c === arr[i + 1] && s.next === e) {
      k = K.swapped;
      /* The second key of the pair lands one place on, wrong too. */
      if (freedom && slips[n + 1] && slips[n + 1].pos === i + 1 && slips[n + 1].ch === e) { out.push(k); out.push(-1); n++; continue; }
    } else if (c === " " && e !== " ") k = K.missed;
    else if (c === arr[i + 1]) { k = K.missed; shift = 1; }
    else if (e === " ") { k = K.extra; shift = -1; }
    else if (i > 0 && c === arr[i - 1]) { k = K.doubled; shift = -1; }
    else if (freedom && s.next === e) { k = K.extra; shift = -1; }
    else if (besideOnLayout(c, e, layout)) k = K.next;
    else k = K.other;
    if (!freedom) shift = null;
    out.push(k);
  }
  return out;
}

/* What a run keeps: { ek, eh, ex } as above, or null when the log holds
   no key. `opts` are analyseRun's, with `layout`. */
export function errorKinds(keylog, target, opts = {}) {
  const run = analyseRun(keylog, target, opts);
  if (!run.totalKeys) return null;
  const kinds = classifySlips(run.slips, target, { freedom: run.freedom, layout: opts.layout || "qwerty" });
  const ek = KINDS.map(() => 0);
  const ex = [];
  kinds.forEach((k, n) => {
    if (k < 0) return;
    ek[k]++;
    const s = run.slips[n];
    if (ex.length < EXAMPLES && k !== K.other) ex.push([k, oneChar(s.exp), oneChar(s.hole ? "" : s.ch)]);
  });
  const out = { eh: run.halves.slice() };
  /* The speed of each quarter of the run (release 498), worked out here
     beside the halves, once, at the end. Left out for a run under 20
     seconds or under 40 keys, where a quarter says nothing. */
  if (run.ms >= Q4_MIN_MS && run.totalKeys >= Q4_MIN_KEYS && Array.isArray(run.quarters)) out.q4 = run.quarters.slice();
  if (ek.some((x) => x > 0)) out.ek = ek;
  if (ex.length) out.ex = ex;
  /* What the run's fixed mistakes cost (plans/race-and-replay-polish.md,
     S2): the time spent noticing and the time spent fixing, in ms, and
     the speed lost, wpm to one decimal. A run with none keeps three
     zeros, so the Coach counts it. */
  const costs = mistakeCosts(keylog, target, opts);
  out.mc = [Math.round(costs.notice), Math.round(costs.fix), Math.round(costs.total * 10) / 10];
  /* Two things the recorder adds to the profile and does not keep on the
     run (release 256): `tx`, the keys typed in place of each key, and
     `sw`, the run's slow and quick words (engine/slow-words.js). */
  const tx = typedInstead(run.slips, kinds);
  if (tx.length) out.tx = tx;
  out.sw = runSlowWords(run.words);
  return out;
}

/* What you type instead (release 256): for each wrong key that took the
   place of the text's character, [the text's character, the key typed,
   count]. A letter left out or added and two letters swapped say what
   happened to the text, not which key took a key's place, so those
   kinds are left out, as is a key that only follows a mistake already
   counted. One character each, never a word. */
const IN_PLACE = new Set([K.next, K.doubled, K.case, K.other]);
export function typedInstead(slips, kinds) {
  const m = new Map();
  (Array.isArray(slips) ? slips : []).forEach((s, n) => {
    if (!s || s.hole || !IN_PLACE.has(kinds[n])) return;
    const a = oneChar(s.exp), b = oneChar(s.ch);
    if (!a || !b || a === b || a === " " || b === " ") return;
    const key = a + "\u0000" + b;
    m.set(key, (m.get(key) || 0) + 1);
  });
  return [...m].map(([k, n]) => { const [a, b] = k.split("\u0000"); return [a, b, n]; });
}

const oneChar = (c) => (typeof c === "string" ? Array.from(c).slice(0, 1).join("") : "");

/* A run's speed by quarter, [wpm, wpm, wpm, wpm], when it holds exactly
   four whole numbers from 0 to Q4_MAX; null for an older run, which does
   not know it, and for anything of another shape. */
export function runQ4(s) {
  const q = s && typeof s === "object" ? s.q4 : null;
  return Array.isArray(q) && q.length === 4 && q.every((x) => Number.isInteger(x) && x >= 0 && x <= Q4_MAX) ? q : null;
}

/* A stored run's cost of mistakes, [notice ms, fix ms, wpm lost], when it
   holds exactly those three numbers; null for a run from before. */
export function runCosts(s) {
  const m = s && typeof s === "object" ? s.mc : null;
  return Array.isArray(m) && m.length === 3 && Number.isInteger(m[0]) && m[0] >= 0 && Number.isInteger(m[1]) && m[1] >= 0 && Number.isFinite(m[2]) && m[2] >= 0 ? m : null;
}

/* A stored run's three fields, checked: what a record from another
   device or an older copy of the site may hold is read only when it has
   this shape. */
export function runKinds(s) {
  if (!s || typeof s !== "object") return null;
  const eh = Array.isArray(s.eh) && s.eh.length === 4 && s.eh.every((x) => Number.isInteger(x) && x >= 0) ? s.eh : null;
  if (!eh) return null;
  const ek = Array.isArray(s.ek) && s.ek.length === KINDS.length && s.ek.every((x) => Number.isInteger(x) && x >= 0) ? s.ek : KINDS.map(() => 0);
  const ex = Array.isArray(s.ex) ? s.ex.filter((x) => Array.isArray(x) && x.length === 3 && Number.isInteger(x[0]) && x[0] >= 0 && x[0] < KINDS.length - 1 && typeof x[1] === "string" && typeof x[2] === "string").slice(0, EXAMPLES) : [];
  return { eh, ek, ex };
}
