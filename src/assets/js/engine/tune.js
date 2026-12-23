/* The tune (plans/keyboards-free.md, release 12): each letter a note, so that
   ordinary words make one. The key sound "Tune" plays it (engine/sounds.js).

   A letter is always the same step of a scale of five notes, in which no two
   clash, and the letters used most lie in the middle of it, so a common word
   moves by small steps and "the" is heard as the same three notes each time. A
   space plays a low note of the chord, and each word takes the next of four
   chords, so a sentence goes somewhere and comes home. The rhythm is the
   typist's own.

   Pure: tuneOf(key, step) gives the note for a key after `step` words, and says
   what to play: { f, low, soft }. */
const SCALE = [0, 2, 4, 7, 9];                       // the five notes, in half steps
const CHORDS = [0, -5, -3, -7];                      // home, then three others, and home again
const OFTEN = "etaoinshrdlucmfwypvbgkjxqz";          // the letters, most used first
const MIDDLE = 7;                                    // the scale's step the most used letter takes
const HOME = 261.63;                                 // the C in the middle of a piano
const hz = (half) => HOME * 2 ** (half / 12), stepHz = (n) => hz(SCALE[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5));
/* 0, 1, -1, 2, -2: out from the middle, as the letters grow rarer. */
const out = (i) => (i % 2 ? (i + 1) / 2 : -i / 2);
export function tuneOf(key, step = 0) {
  const ch = String(key == null ? "" : key).normalize("NFD").charAt(0).toLowerCase(), at = OFTEN.indexOf(ch);
  if (ch === " " || key === "Enter") return { f: hz(CHORDS[((step % 4) + 4) % 4] - 12), low: true, soft: false };
  if (ch && at >= 0) return { f: stepHz(Math.round(MIDDLE - 2 + out(at) * 0.6)), low: false, soft: false };
  /* A figure or a letter of another alphabet has a step of its own too, and a mark is a soft high note. */
  if (ch && /[\p{L}\p{N}]/u.test(ch)) return { f: stepHz(1 + (ch.codePointAt(0) % 9)), low: false, soft: false };
  return { f: stepHz(12), low: false, soft: true };
}
