/* Tug of War's rules (plans/games.md, section 7). Pure: the service
   (which decides) and the page (which draws) use this one file, and
   scripts/check-balance.mjs plays it.

   A PULL is a run of heaves on one beat. For each heave a player is
   offered a short word and a long one whose first keys differ. The short
   one landed before its beat pulls 1, the long one 2, and nothing landed
   pulls nothing.

   THE CHOICE. The first rule made words longer for each long one landed
   and shorter for each miss. That leveled speeds, and it leveled the
   choice with them: whatever a player did, their words moved until they
   pulled 1 a heave. So a word's length no longer follows how it went.
   It follows the player's hands, and two things make the choice:
     - the long word is sometimes a little longer than the short one and
       sometimes a great deal, up to 1.75 of what a beat allows;
     - land early and the next pair is offered at once, so time saved on
       a short word can be spent on a long one.
   The question at each heave is whether there is time for the long word,
   and it has a right answer that a person can learn to see.

   THE HANDS. Nothing is declared. The first three heaves of a match pull
   nothing and measure two things, the wait before a word's first key and
   the time a key takes. The measure is quick to believe a faster hand
   and slow to believe a slower one, so typing slowly on purpose buys
   nothing: scripts/lib/balance/tug.mjs tries it three ways. */

export const BEAT_MS = 3800;
export const WARM = 3;               // heaves that measure and pull nothing
export const PULLS = 3;              // best of
export const LINE = 5;               // how far the rope must go
export const CLOSE_FROM = 7, CLOSE_BY = 0.75, CLOSE_LEAST = 0.5; // the lines close in
export const MOST_HEAVES = 20;       // by then a hair decides
export const SHORT = 0.6, LONG = [0.85, 1.75];
const REMEMBER = 8;                  // words the measure looks back over
const UNEVEN = 0.25;                 // room for uneven hands, in root letters
const SLOWER = 1.03;                 // the most a hand is believed to slow, a word
const SUDDEN = 0.78, WARY = 0.85;    // a hand suddenly this much quicker, and what is believed of it

/* A player's measure. `see` and `key` are what a stranger is given. */
export const newMeasure = () => ({ words: [], key: 0, see: 650 });
const total = (a, i) => a.reduce((t, w) => t + w[i], 0);

/* A word landed, or missed: its letters typed, the wait before the first
   key, and the ms from there to the last. */
export function measure(m, { letters, wait, ms }) {
  if (!(letters > 0) || !(ms > 0)) return m;
  const words = [...m.words, [letters, Math.max(0, wait), ms]].slice(-REMEMBER);
  const pace = (list) => total(list, 2) / total(list, 0);
  const seen = m.seen ? m.seen + 1 : 1;
  let key = pace(words);
  if (seen > WARM && key > m.key) key = Math.min(key, m.key * SLOWER);
  const last = words.slice(-2);
  if (last.length > 1 && pace(last) < key * SUDDEN) key = pace(last) * WARY;
  return { words, key, see: total(words, 1) / words.length, seen };
}

/* The two lengths offered. `rand` is drawn from the room's seed. */
export function lengths(m, rand) {
  const round = (x) => Math.floor(x) + (rand() < x - Math.floor(x) ? 1 : 0);
  const key = m.key || 330;
  const room = Math.max(1.5, (BEAT_MS - m.see) / key);
  const n = Math.max(1.8, room - UNEVEN * Math.sqrt(room));
  const short = Math.max(2, round(n * SHORT));
  return { short, long: Math.max(short + 1, round(n * (LONG[0] + (LONG[1] - LONG[0]) * rand()))) };
}

/* When a player's pair for a heave is offered: as the last one is
   landed, and never more than a beat ahead. */
export const offeredAt = (heave, landedAt) => Math.max(landedAt, (heave - 1) * BEAT_MS, 0);
export const beatAt = (heave) => (heave + 1) * BEAT_MS;

/* A camp's pull on a heave, from each member's 0, 1 or 2. In step, every
   one landing, is worth half a pull more. Camps of different sizes pull
   by their mean. */
export function campPull(got) {
  if (!got.length) return 0;
  const mean = got.reduce((a, b) => a + b, 0) / got.length;
  return mean + (got.length > 1 && got.every((g) => g > 0) ? 0.5 : 0);
}
export const inStep = (got) => got.length > 1 && got.every((g) => g > 0);
export const lineAt = (heave) => (heave < CLOSE_FROM ? LINE : Math.max(CLOSE_LEAST, LINE - (heave - CLOSE_FROM + 1) * CLOSE_BY));
/* 1 and -1 for a side over its line, 0 for a pull still on. */
export function decided(rope, heave) {
  if (Math.abs(rope) >= lineAt(heave) - 1e-9) return rope > 0 ? 1 : -1;
  return heave >= MOST_HEAVES ? Math.sign(rope) || 1 : 0;
}

/* Words of a length: one word, or a few with spaces, from `pick`, which
   gives a word of { min, max } letters. `avoid` refuses a first key. */
export function wordsOf(length, pick, avoid = () => false) {
  const out = [];
  let left = length;
  while (left > 0) {
    const first = !out.length;
    const n = left <= 9 ? left : Math.min(8, Math.max(3, Math.round(left / Math.ceil(left / 7)) - 1));
    const w = pick({ min: n, max: n, avoid: first ? (x) => avoid([...x][0]) : null }) || pick({ min: Math.max(1, n - 1), max: n + 1, avoid: first ? (x) => avoid([...x][0]) : null });
    if (!w) break;
    out.push(w);
    left -= [...w].length + 1;
    if (left < 2) break;
  }
  return out.join(" ");
}
