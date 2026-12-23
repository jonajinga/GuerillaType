/* How far across the bridge a person is (engine/bridge.js), kept in
   preferences.bridge:

     { from, to, n, keys: { "h": [presses, errors, timed, ms] }, rest: [...] }

   `n` is the step they type on, which is also settings.layout as a step's
   address. `keys` has a window for each letter that has moved so far and
   `rest` one for all the letters that have not, by the rule letter practice
   keeps its own (engine/letters.js, addPress). Whether a letter is ready is
   judged against the person's own typing, never against a number of the
   site's: right 19 times in 20, and not much slower than the letters that
   stayed. The record is only kept, never shown to anyone.

   Pure: no DOM, no storage. */
import { addPress } from "./letters.js";
import { getLayout } from "./layouts.js";
import { isOwn } from "./own-layout.js";
import { canCross, stepsBetween, stepId, readStep } from "./bridge.js";

export const PRESSES = 20, RIGHT = 0.95, SLOWER = 1.35;
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const win = (w) => (Array.isArray(w) && w.length === 4 && w.every((x) => Number.isFinite(x) && x >= 0) ? w : null);
const LETTER = /^\p{L}$/u;

/* The record as it can be trusted, or null when there is no crossing. */
export function bridgeOf(prefs) {
  const b = obj(obj(prefs).bridge), a = getLayout(b.from), z = getLayout(b.to);
  if (typeof b.from !== "string" || typeof b.to !== "string" || b.from.includes("~") || (b.to.includes("~") && !isOwn(b.to)) || !canCross(a, z)) return null;
  const steps = stepsBetween(a, z), n = Math.max(1, Math.min(steps.length, Math.floor(Number(b.n)) || 1)), keys = {};
  for (const [c, w] of Object.entries(obj(b.keys)).slice(0, 60)) if (LETTER.test(c) && win(w)) keys[c] = win(w);
  return { from: b.from, to: b.to, n, keys, rest: win(b.rest) || [0, 0, 0, 0], steps, id: stepId(b.from, b.to, n) };
}
export const kept = (b) => ({ from: b.from, to: b.to, n: b.n, keys: b.keys, rest: b.rest });
export const begin = (from, to) => ({ from, to, n: 1, keys: {}, rest: [0, 0, 0, 0] });

/* The letters this step brings home, and those that wait. */
export const newLetters = (b) => b.steps[b.n - 1].moved;
export const waitingLetters = (b) => b.steps[b.n - 1].waiting;
/* Every letter not where it was when the crossing began. */
export function movedSoFar(b) {
  const a = getLayout(b.from), s = b.steps[b.n - 1], out = new Set();
  for (const [code, [base]] of Object.entries(s.keys)) if (LETTER.test(base) && (!a.codes[code] || a.codes[code].base !== base)) out.add(base);
  return out;
}

/* A finished run typed on this step, into the record. */
export function noteRun(b, presses) {
  const away = movedSoFar(b), keys = { ...b.keys }; let rest = b.rest;
  for (const p of presses || []) {
    const ch = String(p.ch || "").toLowerCase();
    if (!LETTER.test(ch)) continue;
    if (away.has(ch)) keys[ch] = addPress(keys[ch], !!p.ok, Number(p.ms)); else rest = addPress(rest, !!p.ok, Number(p.ms));
  }
  return { ...b, keys, rest };
}

/* How one letter stands: { n, right (0 to 1), slow (its time against the
   rest's, or null), ready }. */
export function standing(b, ch) {
  const [n, err, t, ms] = b.keys[ch] || [0, 0, 0, 0], [, , rt, rms] = b.rest;
  const right = n ? 1 - err / n : 0, slow = t > 4 && rt > 9 ? ms / t / (rms / rt) : null;
  return { n: Math.round(n), right, slow, ready: n >= PRESSES && right >= RIGHT && (slow === null || slow <= SLOWER) };
}
/* A step of marks alone has no letters to wait for. */
export const stepReady = (b) => newLetters(b).every((c) => standing(b, c).ready);

/* On to the next step, or back one. A letter that moves again starts its
   window again. Null past the end: the person has arrived. */
export function toStep(b, n) {
  if (n > b.steps.length) return null;
  if (n < 1) return kept(b);
  const s = b.steps[n - 1], keys = { ...b.keys };
  if (n > b.n) for (const c of [...s.moved, ...s.waiting]) delete keys[c];
  return { from: b.from, to: b.to, n, keys, rest: b.rest };
}
export { stepId, readStep };
