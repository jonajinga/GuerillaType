/* The fading keyboard (release 312; plans/keyboards.md, "The fading
   keyboard"; plans/lessons.md, phase 3, item 5). With Key labels set to
   Fading, a letter's legend goes when Stats says the person has learned
   that key, and a cap that has gone blank is a plain cap. No DOM here:
   the practice page asks once, at the start of a run, which letters are
   to be blank, and viz/live-keyboard.js paints that.

   LEARNED is the key map's own word: "mastered" in stats/key-numbers.js
   (keyMastery), read the same way Stats reads it. A letter key, both
   cases together, 60 presses or more, under 5% errors, and at or above
   the middle speed of the letters typed 10 times or more. The map in
   Stats and this keyboard cannot disagree about which keys are learned.

   COMES BACK. A key can be learned over its whole life and be slipping
   now. So the same 5% is also asked of the key's recent window, the last
   200 or so presses the adaptive model keeps (profile.perKey, which is
   weighted toward the newest, engine/adaptive.js). A learned key whose
   recent window holds that many errors, over at least 10 presses, shows
   its legend again, and goes blank again when the window is clean. A
   miss during a run brings the legend back for the rest of that run
   (viz/live-keyboard.js, markMistake).

   TWO STEPS, NOT A GRAY. A legend is shown as every other legend is, at
   the contrast the keyboard already holds it to (4.5 to 1 on every cap,
   skin and finger color), or it is not drawn at all. There is no middle
   tone: a legend faded part of the way to its cap would be half readable,
   and fall under 4.5 to 1 on the way. The keyboard fades one key at a
   time, as each is learned, until the home row, then the rest, are blank.

   Pure: no storage, no DOM. */
import { LAYOUTS, layoutRows } from "../engine/layouts.js";
import { keyNumbers, letterKeys, keyMastery, MASTERY_ERRORS, MASTERY_LEARNING } from "../stats/key-numbers.js";

const isLetter = (ch) => /\p{L}/u.test(ch);

/* The letter keys of a layout, as the key map in Stats takes them
   (stats/viz-keyboard.js, layoutLetters). */
function lettersOf(layout) {
  if (layout === "numpad") return [];
  return [...new Set(layoutRows(LAYOUTS[layout] ? layout : "qwerty").flat().map((c) => c.ch).filter(isLetter))];
}

/* A letter's recent window: both cases of perKey added together. */
function recent(perKey, ch) {
  const a = (perKey && perKey[ch]) || null, b = (perKey && perKey[ch.toUpperCase()]) || null;
  const n = (a ? Number(a.n) || 0 : 0) + (b && ch.toUpperCase() !== ch ? Number(b.n) || 0 : 0);
  const errors = (a ? Number(a.errors) || 0 : 0) + (b && ch.toUpperCase() !== ch ? Number(b.errors) || 0 : 0);
  return { n, errors };
}

/* The letters of `layout` whose legends are blank, as an array of
   lowercase characters, from a profile's lifetime numbers
   (perCharDetail) and recent window (perKey). */
export function blankLetters(profile, layout) {
  const p = profile || {};
  const letters = lettersOf(layout);
  if (!letters.length) return [];
  const board = letterKeys(keyNumbers(p.perCharDetail, p.perKey));
  const status = keyMastery(board, letters);
  return letters.filter((ch) => {
    if (status[ch] !== "mastered") return false;
    const r = recent(p.perKey, ch);
    return !(r.n >= MASTERY_LEARNING && r.errors / r.n >= MASTERY_ERRORS);
  });
}

/* HEAT (release K6; plans/keyboards.md, Lights). The keys a person misses
   most, as a warmth from 0 to 1 for each letter, read once at the start of
   a run from the same lifetime numbers as mastery. A key counts only after
   MASTERY_LEARNING presses and 2% errors, so a few early slips never heat
   a key; the key with the highest rate is the warmest, and a rate of 10%
   or more is full. Letters only; a layout with no letters has none.
   Returns { char: warmth } for the keys that are warm, lowercase. */
export function heatLetters(profile, layout) {
  const p = profile || {};
  const letters = lettersOf(layout);
  if (!letters.length) return {};
  const board = letterKeys(keyNumbers(p.perCharDetail, p.perKey));
  const rates = {};
  let top = 0;
  for (const ch of letters) {
    const e = board[ch];
    if (!e || e.n < MASTERY_LEARNING) continue;
    const r = e.errorRate;
    if (r < 0.02) continue;
    rates[ch] = r;
    if (r > top) top = r;
  }
  const out = {};
  for (const [ch, r] of Object.entries(rates)) out[ch] = Math.round(Math.min(1, r / Math.max(0.1, top)) * 100) / 100;
  return out;
}
