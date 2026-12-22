/* Star Shooter's rules (games/stars.js, release 110), kept apart from
   the drawing so the gate can check them in Node.

   No imports that touch the page: plain functions of time, words and
   letters. */

import { baseLetter } from "../engine/plain-keys.js";

export const LIVES = 3;
export const SPRINT_MS = 60000;
/* A word this long or longer comes as a big asteroid, which splits in
   two when it is destroyed. Each piece keeps at least PIECE_MIN letters. */
export const SPLIT_MIN = 7;
export const PIECE_MIN = 3;
/* Survival's power-ups: every EVERY asteroids destroyed, one comes as a
   special asteroid, shield and slow in turn. */
export const POWER = {
  EVERY: 8,
  SLOW_MS: 6000,
  SLOW_FACTOR: 0.5,
  CYCLE: ["shield", "slow"],
  WORDS: { shield: "shield", slow: "slow" },
};
/* Survival builds this much faster than Classic and Sprint. */
export const SURVIVAL_PACE = 1.5;

/* Difficulty is a function of time alone, never of how well you play.
   `t` is seconds of pressure: game seconds, times SURVIVAL_PACE in
   Survival. Words get longer every 20 seconds, asteroids come more
   often, and the trip from the edge to the ship gets shorter. */
export const LENGTHS = [[3, 6], [3, 8], [4, 10], [5, 12]];
export const lengths = (t) => LENGTHS[Math.min(LENGTHS.length - 1, Math.floor(t / 20))];
export const gapMs = (t) => Math.max(1000, 2600 - t * 20);
export const travelMs = (t) => Math.max(4500, 11000 - t * 60);
/* How many asteroids at once: few on a phone, where every word has to
   be read from a narrow screen. */
export const maxOnScreen = (w) => (w < 480 ? 3 : w < 900 ? 4 : 6);

/* The combo multiplier, as in Catch the Word: wide tiers, so one slip
   does not undo a run. */
export function multiplier(combo) {
  if (combo >= 20) return 3;
  if (combo >= 10) return 2;
  if (combo >= 5) return 1.5;
  return 1;
}
export const points = (word, combo) => Math.round(10 * [...word].length * multiplier(combo));

const VOWELS = new Set("aeiouy");
const isVowel = (c) => c !== undefined && VOWELS.has(baseLetter(c));
/* Two letters that sound as one, never broken apart ("th" in "toge|ther"),
   and pairs that start a syllable together ("gr" in "para|graph"). */
const DIGRAPHS = new Set(["th", "ch", "sh", "ph", "wh", "gh", "ck", "ng", "qu"]);
const BLENDS = new Set(["bl", "br", "cl", "cr", "dr", "fl", "fr", "gl", "gr", "pl", "pr", "sc", "sk", "sl", "sp", "st", "tr"]);
const pair = (a, b) => baseLetter(a || "") + baseLetter(b || "");

/* Where a big asteroid's word breaks: the places that leave PIECE_MIN
   letters or more on each side, best first, never inside a pair of
   letters that sound as one. A break between syllables beats one that
   is only near the middle: before a consonant (or a pair that starts a
   syllable) that a vowel follows, as in "pa|per" and "para|graph"; or
   between two consonants after a vowel, as in "win|dow". */
export function breakPoints(word) {
  const L = [...word];
  const n = L.length;
  const out = [];
  for (let i = PIECE_MIN; i <= n - PIECE_MIN; i++) {
    const z = L[i - 2], a = L[i - 1], b = L[i], c = L[i + 1], d = L[i + 2];
    if (DIGRAPHS.has(pair(a, b))) continue;
    const onset = !isVowel(b) && (isVowel(c) || ((DIGRAPHS.has(pair(b, c)) || BLENDS.has(pair(b, c))) && isVowel(d)));
    const vcv = isVowel(a) && onset;
    const vccv = !isVowel(a) && !isVowel(b) && isVowel(z);
    const score = Math.abs(i - n / 2) - (vcv || vccv ? 1.5 : 0);
    out.push({ i, score });
  }
  return out.sort((x, y) => x.score - y.score || x.i - y.i).map((x) => x.i);
}

/* The two pieces of a big asteroid's word, or null when it does not
   split: too short, or no break leaves two pieces that `ok` accepts
   (the word filter) and that start with keys no other asteroid on
   screen starts with (`taken`), and not with each other's. */
export function splitWord(word, { ok = () => true, taken = new Set() } = {}) {
  const L = [...String(word || "")];
  if (L.length < SPLIT_MIN) return null;
  for (const i of breakPoints(word)) {
    const a = L.slice(0, i).join(""), b = L.slice(i).join("");
    const ka = baseLetter(a[0]), kb = baseLetter(b[0]);
    if (ka === kb || taken.has(ka) || taken.has(kb)) continue;
    if (!ok(a) || !ok(b)) continue;
    return [a, b];
  }
  return null;
}

/* The distance from the middle of a w by h box to its edge, inset by
   `m`, along the angle `a` (radians, 0 pointing right). */
export function edgeDistance(w, h, a, m = 0) {
  const hw = Math.max(1, w / 2 - m), hh = Math.max(1, h / 2 - m);
  const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a));
  return Math.min(c > 1e-6 ? hw / c : Infinity, s > 1e-6 ? hh / s : Infinity);
}

/* The smallest difference between two angles, in radians. */
export function angleGap(a, b) {
  const d = Math.abs(((a - b) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI);
  return d;
}
