/* Ciphers' rules (games/ciphers.js), kept apart from the drawing so the
   gate (scripts/check-ciphers.mjs) can check them in Node.

   A dispatch is a short sentence in a substitution cipher: each letter
   of the alphabet stands for another, never for itself, and the same
   cipher letter always stands for the same plain letter. Some of the
   pairs are given at the start; the rest are found by typing. The
   person types the sentence's letters and spaces in order; punctuation
   is shown and passed over. Typing the right plain letter where a
   cipher letter is still hidden decodes it, and every other place that
   cipher letter stands shows its plain letter too.

   Written for this site. No imports that touch the page. */

export const ALPHABET = "abcdefghijklmnopqrstuvwxyz";
export const CLASSIC_DISPATCHES = 5;
export const SPRINT_MS = 60000;
/* Points: a right key, a cipher letter decoded by typing it, and a
   wrong key (a cost, never below zero for the round). In Classic and
   Daily a dispatch also earns up to SPEED_MAX for speed, less
   SPEED_PER_S for each second it took. */
export const POINTS = { key: 10, decode: 25, wrong: 5 };
export const SPEED_MAX = 100;
export const SPEED_PER_S = 2;
/* The share of a dispatch's letters given at the start: more early in a
   Classic round, fewer later. */
export const GIVEN = { classic: [0.6, 0.55, 0.5, 0.45, 0.4], sprint: [0.5], daily: [0.45] };

/* FNV-1a, 32 bit, of a string. */
export function hash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}
/* A small seeded generator (mulberry32): the same seed, the same draws. */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(list, rand) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* A substitution key: plain letter to cipher letter, a to z, no letter
   its own (a derangement), so nothing reads as itself. */
export function makeKey(rand = Math.random) {
  const plain = ALPHABET.split("");
  let cipher;
  do cipher = shuffle(plain, rand); while (cipher.some((c, i) => c === plain[i]));
  return Object.fromEntries(plain.map((p, i) => [p, cipher[i]]));
}
/* The key the other way: cipher letter to plain letter. */
export const invert = (key) => Object.fromEntries(Object.entries(key).map(([p, c]) => [c, p]));

/* A letter the game asks for: a to z, either case. */
export const isLetter = (ch) => /^[a-z]$/i.test(ch);
/* Is this character typed (a letter or a space), or shown and passed over? */
export const isTyped = (ch) => ch === " " || isLetter(ch);

/* The sentence in cipher, in capitals, with spaces and punctuation as they are. */
export function encode(text, key) {
  return [...String(text)].map((ch) => (isLetter(ch) ? key[ch.toLowerCase()].toUpperCase() : ch)).join("");
}
/* And back, for the gate: the cipher read with the inverted key, in lower case. */
export function decode(cipher, key) {
  const inv = invert(key);
  return [...String(cipher)].map((ch) => (isLetter(ch) ? inv[ch.toLowerCase()] : ch)).join("");
}

/* The keys a person types for a sentence: its letters, in lower case,
   and its spaces; punctuation is passed over. */
export const typedKeys = (text) => [...String(text)].filter(isTyped).map((c) => c.toLowerCase()).join("");

/* The plain letters given at the start: letters in a seeded order,
   taken while the share of the sentence's letters they cover stays
   within `share`, with at least four letters, or two in five of them,
   left to find. */
export function givenLetters(text, share, rand = Math.random) {
  const counts = {};
  for (const ch of String(text).toLowerCase()) if (isLetter(ch)) counts[ch] = (counts[ch] || 0) + 1;
  const distinct = Object.keys(counts).sort();
  const total = distinct.reduce((n, l) => n + counts[l], 0);
  const keepHidden = Math.max(4, Math.ceil(distinct.length * 0.4));
  const given = new Set();
  let covered = 0;
  for (const l of shuffle(distinct, rand)) {
    if (distinct.length - given.size <= keepHidden) break;
    if ((covered + counts[l]) / total > share) continue;
    given.add(l);
    covered += counts[l];
  }
  return given;
}

/* The distinct letters of a sentence. */
export const lettersOf = (text) => new Set([...String(text).toLowerCase()].filter(isLetter));

/* One dispatch, ready to play: the sentence, its key, its cipher and the
   plain letters given. */
export function dispatch(line, share, rand = Math.random) {
  const key = makeKey(rand);
  return { text: line.text, by: line.by || "", key, cipher: encode(line.text, key), given: givenLetters(line.text, share, rand) };
}

/* The state of a dispatch as it is typed. `known` is the plain letters
   showing (given or found); `pos` the place in the sentence's
   characters. step() takes one key and says what it did:
     "ok"      a right key;
     "decode"  a right key that decoded a hidden cipher letter;
     "bad"     a wrong key (nothing moves);
     "ignore"  a key the dispatch does not ask for (punctuation).
   The cursor never stops on punctuation. */
export function board(d) {
  const chars = [...d.text];
  const known = new Set(d.given);
  const found = new Set();
  const hinted = new Set();
  let pos = 0;
  const skip = () => { while (pos < chars.length && !isTyped(chars[pos])) pos++; };
  skip();
  const want = () => (pos < chars.length ? chars[pos].toLowerCase() : null);
  return {
    chars, known, found, hinted,
    get pos() { return pos; },
    get done() { return pos >= chars.length; },
    want,
    /* Is the letter at the cursor still hidden? */
    hidden() { const w = want(); return !!w && w !== " " && !known.has(w); },
    step(ch) {
      const w = want();
      if (w === null) return "ignore";
      const k = String(ch).toLowerCase();
      if (!isTyped(k)) return "ignore";
      if (k !== w) return "bad";
      const decoded = w !== " " && !known.has(w);
      if (decoded) { known.add(w); found.add(w); }
      pos++;
      skip();
      return decoded ? "decode" : "ok";
    },
    /* Enter: show the hidden letter at the cursor, for no points. */
    hint() {
      if (!this.hidden()) return null;
      const w = want();
      known.add(w);
      hinted.add(w);
      return w;
    },
    /* Where a plain letter stands in the sentence. */
    places(letter) { return chars.reduce((n, c) => n + (c.toLowerCase() === letter ? 1 : 0), 0); },
    /* The keys left to type. */
    rest() { return typedKeys(chars.slice(pos).join("")); },
  };
}

/* A dispatch's points for speed: Classic and Daily. */
export const speedPoints = (ms) => Math.max(0, Math.round(SPEED_MAX - SPEED_PER_S * (ms / 1000)));

/* The UTC day of a date, "YYYY-MM-DD": Daily's dispatch is the same for
   everyone on that day, wherever they are. */
export const utcDay = (d = new Date()) => d.toISOString().slice(0, 10);
/* Daily's dispatch: the line, the key and the given letters all follow
   from the day, so everyone gets the same one. */
export function dailyDispatch(pool, day) {
  if (!pool.length) return null;
  const line = pool[hash("ciphers-daily-v1:" + day) % pool.length];
  return dispatch(line, GIVEN.daily[0], seeded(hash("ciphers-key-v1:" + day)));
}
/* A Classic round: five lines, none twice, shortest first, so a round
   builds as the given letters thin out. */
export function classicLines(pool, rand = Math.random) {
  return shuffle(pool, rand).slice(0, CLASSIC_DISPATCHES).sort((a, b) => a.text.length - b.text.length);
}
/* Sprint's lines: the whole pool in a fresh order. */
export const sprintLines = (pool, rand = Math.random) => shuffle(pool, rand);

/* Spoken forms, for the screen reader. A cipher word letter by letter;
   a word as far as it is known, with "cipher X" for a hidden letter. */
export const spellCipher = (cipher) => cipher.split(" ").map((w) => [...w].filter(isLetter).join(" ")).filter(Boolean).join(", ");
export function spellKnown(word, key, known) {
  return [...word].filter(isLetter).map((ch) => {
    const l = ch.toLowerCase();
    return known.has(l) ? l : `cipher ${key[l].toUpperCase()}`;
  }).join(", ");
}
