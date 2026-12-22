/* Mental math and Morse code in the test bar (release 184; art/more-modes/
   plan.md, decisions 6, 14 and 19). The choices were a form on /modes/;
   they are buttons in the bar now, and each one rewrites the address in
   place, naming only the choices that differ from the mode's start:

     /practice/?mode=math                         addition and subtraction,
                                                  two digits, 60 seconds
     /practice/?mode=math&ops=mul&ops=div         multiplication and division
     /practice/?mode=math&size=3&neg=1&len=n20    three digits, below zero,
                                                  20 problems
     /practice/?mode=morse&morse=letters&how=both&speed=15

   The names are the form's own, so an old link opens the same run, and
   so is every best's key (puzzles/kinds.js, bestKey). An address with
   none of a mode's names takes the last choices the profile kept
   (preferences.mentalMath, set by the bar as it was by the form); one
   with any of them takes exactly those, and the rest of its start.

   Pure, and importing only the two modes' own modules, so the gates run
   it in Node and the practice page loads it with nothing else. */

import { OPS, DEFAULTS, SIZE_NAMES, LENGTH_NAMES, normalChoices } from "./math.js";
import { SPEEDS, HOW, MORSE_CHOICES } from "./morse.js";
import { DEFAULTS as PAD_START, LENGTH_NAMES as PAD_LENGTHS, normalChoices as padChoices } from "./numpad.js";

/* ---- Mental math ---- */
export const MATH_KEYS = Object.freeze(["ops", "size", "neg", "len"]);
export const hasMathChoices = (params) => MATH_KEYS.some((k) => params.has(k));

/* The choices an address names. `ops` may be repeated or joined by
   commas; it may also come back empty, which only the bar can make
   (every operation turned off), and which a run refuses. */
export function mathFromParams(params) {
  const c = normalChoices({ ops: params.getAll("ops"), size: params.get("size"), neg: params.get("neg"), len: params.get("len") });
  return { ops: c.ops, size: c.size, neg: c.neg, len: c.len };
}

/* The choices the profile kept, or null. */
export function keptMath(profile) {
  const k = profile && profile.preferences && profile.preferences.mentalMath;
  return k && typeof k === "object" ? normalChoices(k) : null;
}

/* The operations with one turned on or off, in the order the bar has
   them. */
export function toggleOp(ops, op, on) {
  const have = new Set(ops);
  if (on) have.add(op); else have.delete(op);
  return OPS.filter((k) => have.has(k));
}

/* The address of a set of choices. With no operation chosen the address
   leaves them out (a reload then has the start's), and the page
   refuses the run itself. */
export function mathAddress(c) {
  const ops = OPS.filter((k) => ((c && c.ops) || []).includes(k));
  const n = normalChoices({ ...c, ops: ops.length ? ops : DEFAULTS.ops });
  const q = new URLSearchParams();
  q.set("mode", "math");
  if (ops.length && ops.join() !== DEFAULTS.ops.join()) for (const k of ops) q.append("ops", k);
  if (n.size !== DEFAULTS.size) q.set("size", String(n.size));
  if (n.neg) q.set("neg", "1");
  if (n.len !== DEFAULTS.len) q.set("len", n.len);
  return `/practice/?${q}`;
}

/* The phone's label: "Mental math · 60 s", "Mental math · 20 problems". */
export function mathPill(name, c) {
  const len = String(c.len);
  return `${name} · ${len[0] === "t" ? `${len.slice(1)} s` : `${len.slice(1)} problems`}`;
}
/* What Options names: the size of the numbers. */
export const mathOptionsWord = (c) => SIZE_NAMES[c.size] || SIZE_NAMES[DEFAULTS.size];
export const mathLengthWord = (len) => LENGTH_NAMES[len] || LENGTH_NAMES[DEFAULTS.len];

/* ---- Morse code ---- */
export const MORSE_KEYS = Object.freeze(["morse", "how", "speed"]);
export const MORSE_START = Object.freeze({ morse: "words", how: "see", speed: 10 });

/* The choices an address names (pages/puzzle-run.js reads the same). */
export function morseFromParams(params) {
  const morse = MORSE_CHOICES.includes(params.get("morse")) ? params.get("morse") : MORSE_START.morse;
  const how = HOW.includes(params.get("how")) ? params.get("how") : MORSE_START.how;
  const speed = SPEEDS.includes(Number(params.get("speed"))) ? Number(params.get("speed")) : MORSE_START.speed;
  return { morse, how, speed };
}

export function morseAddress(c) {
  const n = morseFromParams(new URLSearchParams({ morse: String(c.morse), how: String(c.how), speed: String(c.speed) }));
  const q = new URLSearchParams();
  q.set("mode", "morse");
  if (n.morse !== MORSE_START.morse) q.set("morse", n.morse);
  if (n.how !== MORSE_START.how) q.set("how", n.how);
  if (n.speed !== MORSE_START.speed) q.set("speed", String(n.speed));
  return `/practice/?${q}`;
}

export const morseOptionsWord = (c) => `${c.speed} wpm`;

/* ---- Number pad (release 217) ----
     /practice/?mode=numpad                       mixed figures, 1 minute
     /practice/?mode=numpad&figures=decimal&len=n50
   The figures and the time are in the bar; a length in figures, which
   takes the place of the time, is under Options, as mental math's
   length in problems is. */
export const PAD_KEYS = Object.freeze(["figures", "len"]);
export function padFromParams(params) {
  return padChoices({ figures: params.get("figures"), len: params.get("len") });
}
export function padAddress(c) {
  const n = padChoices(c);
  const q = new URLSearchParams();
  q.set("mode", "numpad");
  if (n.figures !== PAD_START.figures) q.set("figures", n.figures);
  if (n.len !== PAD_START.len) q.set("len", n.len);
  return `/practice/?${q}`;
}
/* The phone's label: "Number pad · 1 min", "Number pad · 50 figures". */
export function padPill(name, c) {
  const len = padChoices(c).len;
  return `${name} · ${len[0] === "t" ? `${Number(len.slice(1)) / 60} min` : PAD_LENGTHS[len]}`;
}
/* What Options names: a length in figures, when one is chosen. */
export const padOptionsWord = (c) => (padChoices(c).len[0] === "n" ? PAD_LENGTHS[padChoices(c).len] : "");

export default { hasMathChoices, mathFromParams, keptMath, toggleOp, mathAddress, mathPill, morseFromParams, morseAddress, padFromParams, padAddress, padPill };
