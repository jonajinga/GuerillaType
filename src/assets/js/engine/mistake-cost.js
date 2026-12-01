/* What each mistake cost (release 282; the owner, December 1, 2026).

   Read once a run is over, from its keystroke log and its text, by the
   same walk as everything else a run is read back with
   (engine/metrics.js analyseRun, its `trace`). Pure: no DOM and no
   profile, so the results card, the replay and a node check
   (scripts/check-mistake-cost.mjs) all get the same numbers.

   A mistake begins with a wrong key typed while the text was right.
   Every wrong key that follows before the text is right again belongs
   to the same mistake: a letter left out puts the keys after it one
   place off, and those are one slip, not five.

   It ends one of two ways:
     fixed   the text is right again and the cursor is back as far as it
             had got: the wrong keys taken back (Backspace, or a word at
             once with Ctrl+Backspace) and the right ones typed, or, with
             Stop on error, the right key typed over the wrong one.
     left    the run went on past it: a space typed at the end of the
             word with the wrong letters still in it, a skipped part, or
             the end of the run. A left mistake taken back later, words
             after, is fixed after all, and everything typed between is
             part of it.

   What it cost:
     lost    the time from the key before the wrong one to the end of
             the mistake, less the time the run's own pace takes for the
             characters that stretch left standing. The pace is the
             run's time outside every mistake over the characters it
             credited there. So a word typed wrong, erased and typed
             again costs the wrong keys, the backspaces and any right
             letters erased with them; a wrong letter left in costs the
             key itself. Never below zero.
     fix     from the key before the first one that took a wrong key
             away to the end: the backspaces and the retyping. Zero for
             a mistake left as it was.

   The speed it cost is the run's credited characters over its time
   less the time lost, against its speed: what the run would have been
   with the same characters and no time lost. */

import { analyseRun, netWpm } from "./metrics.js";
import { speedFigure } from "../util/speed-figure.js";

/* The costliest few that Details lists. */
export const SHOWN = 5;

const textOf = (target) => Array.from(Array.isArray(target) ? target.join(" ") : String(target || ""));

/* The word of the text around place i: [start, end). A wrong key where
   the text has a space belongs to the word before it. */
export function wordAround(arr, i) {
  let a = Math.max(0, Math.min(i, arr.length));
  if (a > 0 && (a >= arr.length || arr[a] === " ")) a--;
  while (a > 0 && arr[a - 1] !== " ") a--;
  let b = a;
  while (b < arr.length && arr[b] !== " ") b++;
  return [a, b];
}

/* { mistakes, lostMs, paceMs, ms, wpm, gainWpm }:
     mistakes  in the order typed, each { k, pos, word, typed, lostMs,
               fixMs, fixed, startMs, endMs }: k is the wrong key's
               index in the log (the replay goes to it), pos its place
               in the text, word the text's word there, typed what was
               typed for that word before the fix began (or as it was
               left)
     lostMs    all of them together, never more than the run's time
     paceMs    the run's own time for each character outside mistakes
     gainWpm   how much faster the run would have been with that time
               back, in wpm (0 when nothing was lost)
   `opts` are analyseRun's: ms, prefs, locale, mode, deadline. */
export function mistakeCosts(keylog, target, opts = {}) {
  const run = analyseRun(keylog, target, { ...opts, trace: true });
  const arr = textOf(target);
  const steps = run.trace || [];
  const typed = [];
  const bad = new Set();
  /* A wrong place a left mistake holds: place -> that mistake's index. */
  const leftOf = new Map();
  const list = [];
  let open = null;
  let prevT = 0, prevNet = 0;
  /* When the backspaces now being pressed began: a fix starts with the
     first of them, even one that takes back a right letter first. */
  let bsFrom = 0, prevOp = "";
  const reopen = new Set();

  const drop = (i) => {
    const old = typed[i];
    if (!old || old.ok) return false;
    bad.delete(i);
    if (leftOf.has(i)) { reopen.add(leftOf.get(i)); leftOf.delete(i); }
    return true;
  };
  const typedWord = (pos) => {
    const [a, b] = wordAround(arr, pos);
    const end = typed[b] && !typed[b].ok ? b + 1 : b;
    let out = "";
    for (let i = a; i < end && i < typed.length; i++) if (typed[i]) out += typed[i].ch;
    return out;
  };
  const wordAt = (pos) => { const [a, b] = wordAround(arr, pos); return arr.slice(a, b).join(""); };
  const close = (m, s, idx, fixed) => {
    m.endT = s.t; m.endNet = s.net; m.k1 = idx; m.fixed = fixed;
    if (m.typed == null) m.typed = typedWord(m.pos);
    if (!fixed) { const n = list.indexOf(m); for (const i of bad) if (!leftOf.has(i)) leftOf.set(i, n); }
    open = null;
  };

  steps.forEach((s, idx) => {
    const wasOpen = open;
    if (s.op === "bs" && prevOp !== "bs") bsFrom = prevT;
    const fixFrom = s.op === "bs" ? bsFrom : prevT;
    const before = open && open.typed == null ? typedWord(open.pos) : null;
    let removed = false;
    if (s.cut != null) {
      for (let i = s.cut; i < typed.length; i++) if (drop(i)) removed = true;
      if (typed.length > s.cut) typed.length = s.cut;
    }
    for (const [i, ch, ok] of s.puts) {
      if (drop(i)) removed = true;
      typed[i] = { ch, ok };
      if (!ok) bad.add(i);
    }
    /* A left mistake taken back: it is open again, and every mistake
       after it is part of it now. */
    if (reopen.size) {
      const n = Math.min(...reopen);
      reopen.clear();
      const m = list[n];
      for (const o of list.slice(n + 1)) { m.R = Math.max(m.R, o.R); m.typed = m.typed == null ? o.typed : m.typed; }
      list.length = n + 1;
      for (const [i, j] of [...leftOf]) if (j >= n) leftOf.delete(i);
      m.fixed = false; m.endT = null; m.k1 = null;
      if (m.fixStartT == null) m.fixStartT = fixFrom;
      open = m;
    }
    const active = bad.size - leftOf.size;
    if (!open && active > 0) {
      let a = Infinity;
      for (const i of bad) if (!leftOf.has(i) && i < a) a = i;
      open = { k: s.k, k0: idx, k1: null, pos: a, startT: prevT, startNet: prevNet, R: s.cursor, fixStartT: null, typed: null, fixed: false, endT: null, endNet: 0 };
      list.push(open);
    } else if (open && wasOpen === open && removed && open.fixStartT == null) {
      open.fixStartT = fixFrom;
      open.typed = before;
    }
    if (open) {
      open.R = Math.max(open.R, s.cursor);
      if (active === 0 && s.cursor >= open.R) close(open, s, idx, true);
      else if (active > 0 && (s.op === "skip" || leavesWord(s, arr, bad, leftOf))) close(open, s, idx, false);
    }
    prevT = s.t; prevNet = s.net; prevOp = s.op;
  });
  if (open && steps.length) close(open, steps[steps.length - 1], steps.length - 1, bad.size - leftOf.size === 0);

  /* The run's own pace: its time and credited characters outside every
     mistake. */
  const inside = new Uint8Array(steps.length);
  for (const m of list) for (let i = m.k0; i <= m.k1; i++) inside[i] = 1;
  let cleanMs = 0, cleanChars = 0, t0 = 0, n0 = 0;
  steps.forEach((s, i) => {
    if (!inside[i]) { cleanMs += s.t - t0; cleanChars += s.net - n0; }
    t0 = s.t; n0 = s.net;
  });
  const paceMs = cleanChars > 0 ? cleanMs / cleanChars : (run.netChars > 0 ? run.ms / run.netChars : 0);

  const mistakes = list.map((m) => {
    const span = Math.max(0, m.endT - m.startT);
    const lostMs = Math.max(0, span - paceMs * (m.endNet - m.startNet));
    return {
      k: m.k,
      pos: m.pos,
      word: wordAt(m.pos),
      typed: m.typed || "",
      lostMs,
      fixMs: m.fixStartT == null ? 0 : Math.max(0, m.endT - m.fixStartT),
      fixed: m.fixed,
      startMs: m.startT,
      endMs: m.endT,
    };
  });
  const ms = run.ms;
  const lostMs = Math.min(ms, mistakes.reduce((a, m) => a + m.lostMs, 0));
  const gainWpm = lostMs > 0 && ms - lostMs > 0 ? Math.max(0, netWpm(run.netChars, ms - lostMs) - run.wpm) : 0;
  return { mistakes, lostMs, paceMs, ms, wpm: run.wpm, gainWpm };
}

/* The step typed a right space where the text has one, past every
   wrong place still open: the run has moved on to the next word. */
function leavesWord(s, arr, bad, leftOf) {
  if (s.op !== "key") return false;
  const sp = s.puts.find(([i, ch, ok]) => ok && ch === " " && arr[i] === " ");
  if (!sp) return false;
  for (const i of bad) if (!leftOf.has(i) && i > sp[0]) return false;
  return true;
}

/* The costliest few, most first; the same cost keeps the order typed. */
export function costliest(mistakes, n = SHOWN) {
  return (Array.isArray(mistakes) ? mistakes : [])
    .map((m, i) => [m, i])
    .sort((x, y) => y[0].lostMs - x[0].lostMs || x[1] - y[1])
    .slice(0, n)
    .map(([m]) => m);
}

/* A time, in seconds, to two places (the rule of release 257 for every
   figure measured): "3.20 seconds". */
export const secondsText = (ms) => `${speedFigure((Number(ms) || 0) / 1000, 2)} seconds`;

/* The card's line, or "" when there is nothing to say: no mistake, or
   no time that shows at two places. `speed` is the speed it cost as the
   card writes a speed, unit and all ("4.10 wpm"). */
export function costLine(cost, speed) {
  if (!cost || !cost.mistakes || !cost.mistakes.length) return "";
  if (speedFigure(cost.lostMs / 1000, 2) === "0.00") return "";
  return `Mistakes cost you ${secondsText(cost.lostMs)}${speed ? `, about ${speed}` : ""}.`;
}

/* One mistake in words, for Details and the replay: "teh for the:
   0.82 seconds lost, fixed in 0.61 seconds." */
export function mistakeText(m) {
  if (!m) return "";
  const typed = m.typed === m.word ? "" : `${m.typed ? `“${m.typed}”` : "nothing"} for `;
  const end = m.fixed ? `fixed in ${secondsText(m.fixMs)}` : "left in";
  return `${typed}“${m.word}”: ${secondsText(m.lostMs)} lost, ${end}.`;
}
