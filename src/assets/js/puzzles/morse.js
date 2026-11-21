/* Morse code (release 117): the International Morse Code's letters and
   digits (ITU-R M.1677-1), the timing of its sounds, and a round of
   words to read. Written for this site; pure, so the gates run it in
   Node. pages/puzzle-run.js draws the code and plays it with Web Audio.

   Timing, by the "PARIS" standard: at w words a minute a dot lasts
   1200 / w milliseconds, a dash three dots, the gap inside a letter one
   dot, between letters three, between words seven. */

export const CODE = {
  a: ".-", b: "-...", c: "-.-.", d: "-..", e: ".", f: "..-.", g: "--.", h: "....", i: "..", j: ".---",
  k: "-.-", l: ".-..", m: "--", n: "-.", o: "---", p: ".--.", q: "--.-", r: ".-.", s: "...", t: "-",
  u: "..-", v: "...-", w: ".--", x: "-..-", y: "-.--", z: "--..",
  0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----.",
};
const BACK = Object.fromEntries(Object.entries(CODE).map(([k, v]) => [v, k]));

/* "sos" as ["...", "---", "..."]. A sign with no code is left out. */
export const encodeWord = (w) => Array.from(String(w).toLowerCase()).map((c) => CODE[c]).filter(Boolean);
export const decodeLetter = (code) => BACK[code] || "";

/* How a screen reader is told a letter's code: "dot dash dot". */
export const saidCode = (code) => Array.from(code).map((s) => (s === "." ? "dot" : "dash")).join(" ");

export const SPEEDS = [5, 10, 15, 20];
export const dotMs = (wpm) => 1200 / (SPEEDS.includes(Number(wpm)) ? Number(wpm) : 10);

/* The tones of a word: [onMs, offMs] pairs, the last gap a word's. */
export function schedule(word, wpm) {
  const u = dotMs(wpm);
  const out = [];
  const letters = encodeWord(word);
  letters.forEach((code, li) => {
    Array.from(code).forEach((s, si) => {
      const last = si === code.length - 1;
      out.push([s === "." ? u : 3 * u, last ? (li === letters.length - 1 ? 7 * u : 3 * u) : u]);
    });
  });
  return out;
}
export const scheduleMs = (sched) => sched.reduce((t, [on, off]) => t + on + off, 0);

export const MORSE_CHOICES = ["letters", "words"];
export const MORSE_WORDS = 5;
export const MORSE_LETTERS = 8;
export const HOW = ["see", "hear", "both"];

/* A round: five common words (or eight single letters), from the list
   given, picked by a seeded draw. `items` are the words, each with its
   place in the typed text. */
export function morseRound(choice, words, rand, seed = 0) {
  const kind = MORSE_CHOICES.includes(choice) ? choice : "words";
  const pool = kind === "letters" ? Object.keys(CODE).filter((c) => /[a-z]/.test(c)) : (words || []).filter((w) => /^[a-z]{2,6}$/.test(w));
  const n = kind === "letters" ? MORSE_LETTERS : MORSE_WORDS;
  const picked = [];
  for (let i = 0; i < n && pool.length; i++) {
    let w = pool[Math.floor(rand() * pool.length)];
    if (picked.length && w === picked[picked.length - 1] && pool.length > 1) w = pool[(pool.indexOf(w) + 1) % pool.length];
    picked.push(w);
  }
  let at = 0;
  const items = picked.map((w, i) => {
    const start = at;
    at += w.length + 1;
    return { word: w, code: encodeWord(w), start, end: i < picked.length - 1 ? at : at - 1 };
  });
  return { id: String(seed >>> 0), choice: kind, text: picked.join(" "), items };
}
