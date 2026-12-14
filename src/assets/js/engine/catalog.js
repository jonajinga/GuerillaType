/* The drills and challenges as recipes (plans/challenges-drills.md).

   A positional drill names physical keys, not letters: "the home row",
   "the left index finger's keys". At the start of a run its keys are
   read from the person's keyboard layout (engine/layout-registry.js,
   through engine/layouts.js), and its text is made from them: real
   words of the person's language that use only those keys, and, when
   too few exist, groups of the keys themselves. Every key the drill
   names is typed at least once, and nothing else is. On Dvorak, "Home
   row" drills a o e u i d h t n s.

   Pure: no DOM and no storage, so the build, the browser and the gates
   (scripts/check-catalog.mjs) read the same file. */

import { getLayout, ROW_CODES } from "./layouts.js";

/* Every key of the main block, rows 0 (numbers) to 3, with its row and
   column. The letter block is the first ten keys of rows 1 to 3, where
   the fingers rest and reach. */
const ALL_KEYS = [0, 1, 2, 3].flatMap((r) => ROW_CODES[r].map((code, col) => ({ code, row: r, col, block: r >= 1 && col < 10 })));
const FINGER_IDS = ["l-pinky", "l-ring", "l-middle", "l-index", "r-index", "r-middle", "r-ring", "r-pinky"];
const FINGER_NAMES = ["left little finger", "left ring finger", "left middle finger", "left index finger", "right index finger", "right middle finger", "right ring finger", "right little finger"];
/* The keys added to the home row one at a time, in teaching order. */
const TEACH = ["KeyE", "KeyI", "KeyR", "KeyU", "KeyT", "KeyY", "KeyO", "KeyW", "KeyN", "KeyM", "KeyV", "KeyC", "KeyB", "KeyX", "KeyQ", "KeyP", "KeyZ", "Comma", "Period", "Slash",
  "Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0"];
const QWERTY_CAP = Object.fromEntries(ALL_KEYS.map((k, i) => [k.code, ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"][k.row][k.col]]));

/* The positional drills, by id: which keys each names (`keys`), the key
   it is about (`focus`, typed in every word and group), and whether it
   types the keys' capitals and shifted marks too (`shift`). */
const homeBlock = (k) => k.block && k.row === 2;
export const POSITIONAL = {
  "home-row": { name: "Home row", keys: (k) => k.block && k.row === 2 },
  "top-row": { name: "Top row", keys: (k) => k.block && k.row === 1 },
  "bottom-row": { name: "Bottom row", keys: (k) => k.block && k.row === 3 },
  "number-row": { name: "Number row", kind: "rows", keys: (k) => k.row === 0 && k.col >= 1 && k.col <= 10 },
  "left-hand": { name: "Left hand", keys: (k) => k.block && k.finger >= 1 && k.finger <= 4 },
  "right-hand": { name: "Right hand", keys: (k) => k.block && k.finger >= 5 && k.finger <= 8 },
  ...Object.fromEntries(FINGER_IDS.map((f, i) => [`finger-${f}`, { finger: i + 1, shift: true, keys: (k) => k.block && k.finger === i + 1 }])),
  /* One key, with the other keys of its finger. */
  /* Ids in lower case, as an address parameter is kept: key-j,
     key-digit1, key-semicolon. */
  ...Object.fromEntries(ALL_KEYS.map((key) => [`key-${key.code.replace(/^Key/, "").toLowerCase()}`, {
    kind: "keys", code: key.code, name: `One key: the ${QWERTY_CAP[key.code]} key on QWERTY`, focusCode: key.code,
    keys: (k, f) => k.code === key.code || (k.block && k.finger === f),
  }])),
  /* The home row and one key more, then another: the order a course
     adds them. */
  ...Object.fromEntries(TEACH.map((code, i) => [`block-${i + 1}`, {
    kind: "blocks", name: `Building block ${i + 1}: the home row and ${i + 1} ${i ? "keys" : "key"} more`, focusCode: code,
    keys: (k) => homeBlock(k) || TEACH.slice(0, i + 1).includes(k.code),
  }])),
  "rows-home-top": { kind: "reaches", name: "Home and top rows", keys: (k) => k.block && (k.row === 2 || k.row === 1) },
  "rows-home-bottom": { kind: "reaches", name: "Home and bottom rows", keys: (k) => k.block && (k.row === 2 || k.row === 3) },
  "rows-top-bottom": { kind: "reaches", name: "Top and bottom rows", keys: (k) => k.block && (k.row === 1 || k.row === 3) },
  "rows-letters": { kind: "reaches", name: "All three letter rows", keys: (k) => k.block },
  ...Object.fromEntries(FINGER_IDS.map((f, i) => [`reach-${f}`, {
    kind: "reaches", name: `Reach: ${FINGER_NAMES[i]}`, finger: i + 1,
    keys: (k) => k.finger === i + 1 && (k.block || (k.row === 0 && k.col >= 1 && k.col <= 10)),
  }])),
  "same-finger": { kind: "reaches", name: "Same-finger pairs", special: "sameFinger", keys: (k) => k.block },
  "shift-opposite": { kind: "shift", name: "Shift with the other hand", special: "shift", keys: (k) => k.block },
  "space-fingers": { kind: "rows", name: "Space after every finger", special: "space", keys: (k) => k.block },
};
export const isPositional = (id) => Object.hasOwn(POSITIONAL, String(id || ""));

/* The keys of a positional drill on a layout: each as { code, base,
   shift, row, col, finger }, in board order. A dead key (an accent that
   waits for the next letter) is left out: it types nothing by itself. */
export function positionalKeys(id, layoutId = "qwerty") {
  const def = POSITIONAL[id];
  if (!def) return [];
  const lay = getLayout(layoutId) || getLayout("qwerty");
  const dead = new Set(Array.from(lay.dead || ""));
  const focusFinger = def.focusCode && lay.codes[def.focusCode] ? lay.codes[def.focusCode].finger : null;
  const out = [];
  for (const b of ALL_KEYS) {
    const k = lay.codes[b.code];
    if (!k) continue;
    const key = { code: b.code, base: k.base, shift: k.shift, row: b.row, col: b.col, block: b.block, finger: k.finger };
    if (!def.keys(key, focusFinger)) continue;
    if (dead.has(k.base) || !k.base || !k.base.trim()) continue;
    out.push(key);
  }
  return out;
}

/* The characters a positional drill types on a layout. */
export function positionalChars(id, layoutId = "qwerty") {
  const def = POSITIONAL[id];
  const keys = positionalKeys(id, layoutId);
  const lay = getLayout(layoutId) || getLayout("qwerty");
  const dead = new Set(Array.from(lay.dead || ""));
  const chars = keys.map((k) => k.base);
  if (def && (def.shift || def.special === "shift")) for (const k of keys) if (k.shift && k.shift !== k.base && !dead.has(k.shift) && k.shift.trim()) chars.push(k.shift);
  return [...new Set(chars)];
}
/* The character a drill of one key, or a building block, is about. */
export function positionalFocus(id, layoutId = "qwerty") {
  const def = POSITIONAL[id];
  if (!def || !def.focusCode) return [];
  const lay = getLayout(layoutId) || getLayout("qwerty");
  const k = lay.codes[def.focusCode];
  return k && k.base && !Array.from(lay.dead || "").includes(k.base) ? [k.base] : [];
}

/* A small seeded random source (mulberry32), so a gate can ask for the
   same text twice; a run passes Math.random. */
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
const pick = (list, rng) => list[Math.floor(rng() * list.length)];
function shuffled(list, rng) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/* Text for a set of keys: `n` items, each a real word from `words` that
   uses only these characters when at least `enough` such words exist,
   with groups of the keys themselves (two to five, never three of one
   key in a row) for the rest, and for any key the words leave out, so
   every key is typed. Capitals, when the set has them, open a group. */
export function keysText(chars, words, { n = 40, rng = Math.random, enough = 12, focus = [] } = {}) {
  const set = new Set(chars);
  const must = new Set(focus);
  const lower = chars.filter((c) => c.toLowerCase() === c);
  const upper = chars.filter((c) => c.toLowerCase() !== c);
  const base = lower.length ? lower : chars;
  const pool = [...new Set((words || []).map((w) => String(w)).filter((w) => w.length >= 2 && Array.from(w).every((c) => set.has(c)) && (!must.size || Array.from(w).some((c) => must.has(c)))))];
  const items = [];
  if (pool.length >= enough) {
    const round = [];
    while (items.length < Math.round(n * 0.75)) {
      if (!round.length) round.push(...shuffled(pool, rng));
      items.push(round.pop());
    }
  }
  /* A group is a list of keys, not of code points: a key of two
     characters (the Arabic lam-alef) is one unit and is never split. */
  const group = () => {
    const len = 2 + Math.floor(rng() * 4);
    const a = [];
    while (a.length < len) {
      const c = pick(base, rng);
      if (a.length >= 2 && a[a.length - 1] === c && a[a.length - 2] === c) continue;
      a.push(c);
      if (base.length === 1 && a.length >= 1) break;
    }
    if (upper.length && rng() < 0.25) a[0] = pick(upper, rng);
    /* A drill about one key types it in every group. */
    if (must.size && !a.some((c) => must.has(c))) a[Math.floor(rng() * a.length)] = pick([...must], rng);
    return a.join("");
  };
  while (items.length < n) items.push(group());
  /* Every key at least once. */
  const typed = new Set(items.join(""));
  const missing = chars.filter((c) => !typed.has(c));
  for (let i = 0; i < missing.length; i += 3) items.push(missing.slice(i, i + 3).join(""));
  const out = shuffled(items, rng);
  for (let i = 1; i < out.length; i++) if (out[i] === out[i - 1]) { const j = (i + 1) % out.length; [out[i], out[j]] = [out[j], out[i]]; }
  return out.join(" ");
}

/* The text of a positional drill on a layout, from a word list of the
   person's language. */
export function positionalText(id, layoutId, words, opts = {}) {
  const def = POSITIONAL[id] || {};
  const rng = opts.rng || Math.random;
  const n = opts.n || 40;
  const chars = positionalChars(id, layoutId);
  /* Words are matched on the keys' own characters, unshifted: lowering a
     capital is not always its key ("I" is the shift of "ı" on Turkish Q). */
  const set = new Set(positionalKeys(id, layoutId).map((k) => k.base));
  const real = [...new Set((words || []).map(String).filter((w) => w.length >= 2 && Array.from(w).every((c) => set.has(c))))];
  if (def.special === "sameFinger") {
    /* Words with two different keys in a row under one finger. */
    const lay = getLayout(layoutId) || getLayout("qwerty");
    const fingerOf = {};
    for (const k of positionalKeys(id, layoutId)) fingerOf[k.base] = k.finger;
    const sfb = real.filter((w) => { const a = Array.from(w); for (let i = 1; i < a.length; i++) if (a[i] !== a[i - 1] && fingerOf[a[i]] && fingerOf[a[i]] === fingerOf[a[i - 1]]) return true; return false; });
    if (sfb.length >= 12) return pickN(sfb, n, rng).join(" ");
    return keysText(chars, words, opts);
  }
  if (def.special === "shift" && real.length >= 12) {
    /* The capital is the layout's own: Shift on the key, as the Turkish
       board makes "İ" of "i". */
    const up = {};
    for (const k of positionalKeys(id, layoutId)) up[k.base] = k.shift;
    return pickN(real, n, rng).map((w) => { const a = Array.from(w); return (up[a[0]] || a[0]) + a.slice(1).join(""); }).join(" ");
  }
  if (def.special === "space" && real.length >= 12) {
    /* Short words, their last letters spread over the fingers. */
    const fingerOf = {};
    for (const k of positionalKeys(id, layoutId)) fingerOf[k.base] = k.finger;
    const by = {};
    for (const w of real.filter((x) => x.length <= 4)) { const f = fingerOf[w[w.length - 1]]; if (f) (by[f] ||= []).push(w); }
    const fs = Object.keys(by);
    if (fs.length >= 4) return Array.from({ length: n }, (_, i) => pick(by[fs[i % fs.length]], rng)).join(" ");
  }
  return keysText(chars, words, { ...opts, focus: positionalFocus(id, layoutId) });
}
function pickN(pool, n, rng) {
  const out = [];
  let round = [];
  while (out.length < n) {
    if (!round.length) round = shuffled(pool, rng);
    out.push(round.pop());
  }
  return out;
}

/* Which characters of `text` a layout cannot type: not a key's
   character on either layer, nor a letter whose base letter is (an
   accented letter typed with its plain key). `cellFor` is
   engine/layouts.js keyCellFor. */
export function untypeable(text, layoutId, cellFor) {
  const out = new Set();
  for (const c of Array.from(String(text || ""))) {
    if (!c.trim()) continue;
    if (!cellFor(c, layoutId)) out.add(c);
  }
  return [...out];
}

/* ══ Challenges ══════════════════════════════════════════════════════

   A family is one kind of goal; a ladder is a family with everything
   but its speed fixed ("Speed, 60 seconds"); a tier is one speed on a
   ladder, and one challenge. Every challenge is made here from the
   table below and the site's word lists, never written by hand:
   challengeCatalog() multiplies them out. A challenge's id names its
   recipe ("sp-60-70": speed, 60 seconds, 70 wpm), so it stays the same
   when a word list changes.

   Words in a challenge come from the language chosen in the test bar
   (source "lang", resolved when the run starts), unless the family is
   about a list of its own (a language's list, a code list, the marks).

   The tiers are named by their goal. The five speed tiers the site
   began with keep their names (Bronze to Diamond) on the tiers they
   became, through CHALLENGE_ALIASES. */

const range = (a, b, step) => { const out = []; for (let x = a; x <= b; x += step) out.push(x); return out; };
const plural = (n, one, many) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
const timeText = (secs) => (secs < 60 ? plural(secs, "second", "seconds") : plural(secs / 60, "minute", "minutes"));

export const CHALLENGE_FAMILIES = [
  ["speed", "Speed"], ["distance", "Distance"], ["accuracy", "Accuracy"], ["endurance", "Endurance"],
  ["consistency", "Consistency"], ["nofix", "No fixing"], ["stop", "Stop on error"], ["second", "Second wind"],
  ["language", "Languages"], ["code", "Code"], ["marks", "Numbers, symbols and capitals"], ["texts", "Real texts"],
  ["yours", "Your keys"], ["special", "Special"],
];

const MARKS = {
  numbers: { name: "Numbers", unit: "numbers", list: "numbers", counts: [50, 100], tiers: [35, 40, 45], acc: 96, what: "numbers" },
  punctuation: { name: "Punctuation", unit: "words", list: "punctuation", counts: [30, 60], tiers: [35, 50, 65], acc: 95, what: "words with punctuation" },
  symbols: { name: "Symbols", unit: "symbols", list: null, counts: [30, 60], tiers: [25, 35, 45], acc: 95, what: "symbols from the site's code lists, and no letters" },
  capitals: { name: "Capitals", unit: "acronyms", list: "acronyms", counts: [40, 80], tiers: [35, 45, 55], acc: 95, what: "acronyms in capitals" },
};
const TEXTS = {
  "quote-short": { name: "A short quote", source: { type: "quote", length: "short" }, tiers: [40, 55, 70], acc: 96 },
  "quote-medium": { name: "A quote", source: { type: "quote", length: "medium" }, tiers: [40, 55, 70], acc: 96 },
  "quote-long": { name: "A long quote", source: { type: "quote", length: "long" }, tiers: [35, 50, 65], acc: 97 },
  poem: { name: "A poem", source: { type: "poetry" }, tiers: [30, 45, 60], acc: 96 },
  speech: { name: "A speech", source: { type: "speech" }, tiers: [35, 50, 65], acc: 96 },
  pangram: { name: "A pangram", source: { type: "pangrams" }, tiers: [35, 50, 65], acc: 97 },
};

/* The challenges the site began with that keep their own recipe: none
   of the families says what they ask. */
const SPECIAL = {
  "mountain-climb": { name: "Mountain climb", blurb: "Words get harder as you climb: the 200 most common, then to the 1,000th, then to the 5,000th.", mode: "words", words: 80, source: { type: "mountain", id: "en-5k" }, goal: { wpm: 55, acc: 94 } },
  "alphabet-sprint": { name: "Alphabet sprint", blurb: "Type the alphabet five times in a row, no errors.", mode: "words", words: 5, source: { type: "literal", text: "abcdefghijklmnopqrstuvwxyz abcdefghijklmnopqrstuvwxyz abcdefghijklmnopqrstuvwxyz abcdefghijklmnopqrstuvwxyz abcdefghijklmnopqrstuvwxyz" }, goal: { wpm: 60, acc: 100 } },
  "numbers-alphabet": { name: "Numbers and alphabet", blurb: "Digits 0 to 9, then a to z, then the digits and the capitals again.", mode: "words", words: 4, source: { type: "literal", text: "0123456789 abcdefghijklmnopqrstuvwxyz 0123456789 ABCDEFGHIJKLMNOPQRSTUVWXYZ" }, goal: { wpm: 50, acc: 100 } },
  "code-marathon": { name: "Code marathon", blurb: "200 tokens of JavaScript. Symbols matter.", mode: "words", words: 200, source: { type: "code", id: "code-js", words: 200 }, goal: { wpm: 40, acc: 95 } },
};

/* Every id the site has used for a challenge that is now another's, and
   the recipe it opens. An old best counts for its recipe when it meets
   the recipe's goal (challengeBestFor below). The five speed tiers keep
   their names here. */
export const CHALLENGE_ALIASES = {
  sprint: "sp-60-60", marathon: "nd-5-50", "word-100": "ds-100-70", "word-500": "ds-500-60",
  "quote-chase": "tx-quote-medium-55", pangram: "tx-pangram-50", numbers: "mk-numbers-50-40", punctuation: "mk-punctuation-30-50",
  "code-mode": "cd-code-js-45", "lightning-15": "sp-15-80", "blitz-30": "sp-30-70", "two-min": "sp-120-60", "ten-min": "nd-10-40",
  "word-50": "ds-50-60", "word-200": "ds-200-60", "word-1000": "ds-1000-50", "perfect-100": "ac-100-100-40", "precision-50": "ac-50-99-40",
  "stop-on-error": "so-50-45", "speed-tier-bronze": "sp-60-40", "speed-tier-silver": "sp-60-70", "speed-tier-gold": "sp-60-90",
  "speed-tier-platinum": "sp-60-110", "speed-tier-diamond": "sp-60-130", "long-quote": "tx-quote-long-50", "poetry-run": "tx-poem-45",
  "speech-run": "tx-speech-50", "symbols-only": "mk-symbols-30-35", "uppercase-sprint": "mk-capitals-40-45", "numbers-100": "mk-numbers-100-35",
  "no-backspace": "nf-100-95-50", comeback: "sw-3-60", "hour-of-power": "nd-60-40",
};
const TIER_NAMES = { "sp-60-40": "Bronze", "sp-60-70": "Silver", "sp-60-90": "Gold", "sp-60-110": "Platinum", "sp-60-130": "Diamond" };
/* Ids that open something that is not a challenge. */
export const CHALLENGE_GONE = { zen: "/practice/?mode=zen" };

export function resolveChallengeId(id) {
  const s = String(id || "");
  return Object.hasOwn(CHALLENGE_ALIASES, s) ? CHALLENGE_ALIASES[s] : s;
}
/* The old ids that open a recipe. */
export function aliasesOf(id) {
  return Object.keys(CHALLENGE_ALIASES).filter((k) => CHALLENGE_ALIASES[k] === id);
}

/* `lists`: { language: [{ id, name }], code: [{ id, name }] } (the
   site's word lists, src/_data/wordlists.js), and `symbols`, the
   letterless tokens of the code lists. */
export function challengeCatalog(lists = {}) {
  const out = [];
  let order = 0;
  const add = (family, ladder, ladderName, tierLabel, c) => {
    out.push({ family, ladder, ladderName, tier: tierLabel, tierName: TIER_NAMES[c.id] || "", name: `${ladderName}, ${tierLabel}`, order: order++, ...c });
  };
  const lang = (size) => ({ type: "lang", size });

  for (const secs of [15, 30, 60, 120]) for (const wpm of range(20, 150, 10)) {
    add("speed", `sp-${secs}`, `Speed, ${timeText(secs)}`, `${wpm} wpm`, { id: `sp-${secs}-${wpm}`, mode: "time", durationSec: secs, source: lang("1k"), goal: { wpm, acc: 95 },
      blurb: `Type for ${timeText(secs)} at ${wpm} wpm or faster, with 95% accuracy.` });
  }
  for (const words of [25, 50, 100, 200, 500, 1000]) for (const wpm of range(20, 120, 10)) {
    add("distance", `ds-${words}`, `Distance, ${plural(words, "word", "words")}`, `${wpm} wpm`, { id: `ds-${words}-${wpm}`, mode: "words", words, source: lang(words >= 500 ? "5k" : "1k"), goal: { wpm, acc: 95 },
      blurb: `Type ${plural(words, "word", "words")} at ${wpm} wpm or faster, with 95% accuracy.` });
  }
  for (const words of [50, 100, 250]) for (const acc of [97, 98, 99, 100]) for (const wpm of [20, 40, 60]) {
    add("accuracy", `ac-${words}-${acc}`, `Accuracy, ${plural(words, "word", "words")} at ${acc}%`, `${wpm} wpm`, { id: `ac-${words}-${acc}-${wpm}`, mode: "words", words, source: lang("1k"), goal: { wpm, acc },
      blurb: acc === 100 ? `Type ${plural(words, "word", "words")} with no wrong key, at ${wpm} wpm or faster.` : `Type ${plural(words, "word", "words")} at ${acc}% accuracy or better, at ${wpm} wpm or faster.` });
  }
  for (const mins of [5, 10, 20, 30, 60]) for (const wpm of range(30, 90, 10)) {
    add("endurance", `nd-${mins}`, `Endurance, ${timeText(mins * 60)}`, `${wpm} wpm`, { id: `nd-${mins}-${wpm}`, mode: "time", durationSec: mins * 60, source: lang("5k"), goal: { wpm, acc: 96 },
      blurb: `Type for ${timeText(mins * 60)} and hold ${wpm} wpm at 96% accuracy.` });
  }
  for (const secs of [60, 120]) for (const cons of [70, 80, 90]) for (const wpm of [30, 50, 70]) {
    add("consistency", `cs-${secs}-${cons}`, `Consistency, ${timeText(secs)} at ${cons}%`, `${wpm} wpm`, { id: `cs-${secs}-${cons}-${wpm}`, mode: "time", durationSec: secs, source: lang("1k"), goal: { wpm, acc: 95, consistency: cons },
      blurb: `Type for ${timeText(secs)} at ${wpm} wpm or faster with ${cons}% consistency: an even speed, word by word.` });
  }
  for (const words of [50, 100, 200]) for (const acc of [95, 97, 99]) for (const wpm of [30, 50, 70]) {
    add("nofix", `nf-${words}-${acc}`, `No fixing, ${plural(words, "word", "words")} at ${acc}%`, `${wpm} wpm`, { id: `nf-${words}-${acc}-${wpm}`, mode: "words", words, source: lang("1k"), goal: { wpm, acc },
      rules: { confidenceMode: "max", forgiveErrors: false }, blurb: `Type ${plural(words, "word", "words")} without Backspace, at ${acc}% accuracy and ${wpm} wpm or faster.` });
  }
  for (const words of [50, 100]) for (const wpm of [30, 45, 60]) {
    add("stop", `so-${words}`, `Stop on error, ${plural(words, "word", "words")}`, `${wpm} wpm`, { id: `so-${words}-${wpm}`, mode: "words", words, source: lang("1k"), goal: { wpm, acc: 96 },
      rules: { stopOnError: "letter" }, blurb: `The cursor stops at every wrong key until it is right. ${plural(words, "word", "words")} at ${wpm} wpm and 96%.` });
  }
  for (const mins of [3, 5, 10]) for (const wpm of [45, 60, 75]) {
    add("second", `sw-${mins}`, `Second wind, ${timeText(mins * 60)}`, `${wpm} wpm`, { id: `sw-${mins}-${wpm}`, mode: "time", durationSec: mins * 60, source: lang("1k"), goal: { wpm, acc: 96 },
      rules: { scoreFrom: 0.5 }, blurb: `Type for ${timeText(mins * 60)}; only the second half counts. Clear it at ${wpm} wpm and 96% accuracy.` });
  }
  for (const l of lists.language || []) for (const wpm of [30, 45, 60]) {
    add("language", `lg-${l.id}`, l.name, `${wpm} wpm`, { id: `lg-${l.id}-${wpm}`, mode: "time", durationSec: 60, source: { type: "wordlist", id: l.id }, goal: { wpm, acc: 95 },
      blurb: `60 seconds of ${l.name} at ${wpm} wpm and 95% accuracy.` });
  }
  for (const l of lists.code || []) for (const wpm of [25, 35, 45]) {
    const name = String(l.name).replace(/^Code: /, "");
    add("code", `cd-${l.id}`, `Code: ${name}`, `${wpm} wpm`, { id: `cd-${l.id}-${wpm}`, mode: "words", words: 50, source: { type: "code", id: l.id, words: 50 }, goal: { wpm, acc: 95 },
      blurb: `50 tokens of ${name} at ${wpm} wpm and 95% accuracy.` });
  }
  for (const [kind, m] of Object.entries(MARKS)) for (const n of m.counts) for (const wpm of m.tiers) {
    const source = kind === "symbols" ? { type: "symbols", words: n, pool: lists.symbols || [] } : { type: "wordlist", id: m.list, words: n };
    add("marks", `mk-${kind}-${n}`, `${m.name}, ${n} ${m.unit}`, `${wpm} wpm`, { id: `mk-${kind}-${n}-${wpm}`, mode: "words", words: n, source, goal: { wpm, acc: m.acc },
      blurb: `${n} ${m.what}, at ${wpm} wpm and ${m.acc}% accuracy.` });
  }
  for (const [kind, t] of Object.entries(TEXTS)) for (const wpm of t.tiers) {
    add("texts", `tx-${kind}`, t.name, `${wpm} wpm`, { id: `tx-${kind}-${wpm}`, mode: "quote", source: t.source, goal: { wpm, acc: t.acc },
      blurb: `${t.name}, picked at random, at ${wpm} wpm and ${t.acc}% accuracy.` });
  }
  for (const wpm of [30, 45, 60]) {
    add("yours", "yk", "Your keys", `${wpm} wpm`, { id: `yk-${wpm}`, mode: "words", words: 50, source: { type: "yours", size: "1k" }, goal: { wpm, acc: 95 },
      blurb: `50 words chosen for the keys you type slowest or miss most, at ${wpm} wpm and 95% accuracy.` });
  }
  for (const [id, c] of Object.entries(SPECIAL)) add("special", id, c.name, `${c.goal.wpm} wpm`, { id, ...c });
  return out;
}

/* How long a challenge takes, about, in seconds: its time, or its
   words at its goal. */
export function challengeSeconds(c) {
  if (c.durationSec) return c.durationSec;
  const wpm = (c.goal && c.goal.wpm) || 40;
  return Math.round(((c.words || 50) / wpm) * 60);
}

/* A challenge's best: its own, or an old id's that meets its goal. */
export function challengeBestFor(bests, c) {
  const b = bests || {};
  let best = b[c.id] || null;
  for (const old of aliasesOf(c.id)) {
    const o = b[old];
    if (!o || !c.goal) continue;
    if ((c.goal.wpm != null && o.wpm < c.goal.wpm) || (c.goal.acc != null && o.acc < c.goal.acc)) continue;
    if (!best || o.wpm > best.wpm) best = o;
  }
  return best;
}

/* ── The daily and the weekly challenge ─────────────────────────────
   The same for everyone, picked from the catalog by the date alone, so
   no server is asked and it is the same with accounts on or off. The
   daily is under two minutes; the weekly a longer goal, five to
   thirty. */
export function dayKey(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
export function weekKey(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = t.getUTCFullYear();
  const wk = Math.ceil(((t - Date.UTC(y, 0, 1)) / 86400000 + 1) / 7);
  return `${y}-W${String(wk).padStart(2, "0")}`;
}
export function hash(s) {
  let h = 2166136261;
  for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
const DAILY_FAMILIES = new Set(["speed", "distance", "accuracy", "marks", "nofix"]);
const WEEKLY_FAMILIES = new Set(["distance", "endurance", "second", "accuracy", "nofix"]);
export function dailyPool(catalog) {
  return catalog.filter((c) => DAILY_FAMILIES.has(c.family) && challengeSeconds(c) <= 120 && c.goal && c.goal.wpm >= 30 && c.goal.wpm <= 80);
}
export function weeklyPool(catalog) {
  return catalog.filter((c) => WEEKLY_FAMILIES.has(c.family) && challengeSeconds(c) >= 300 && challengeSeconds(c) <= 1800 && c.goal && c.goal.wpm >= 30 && c.goal.wpm <= 80);
}
export function dailyChallenge(catalog, d = new Date()) {
  const pool = dailyPool(catalog);
  return pool.length ? pool[hash(`day ${dayKey(d)}`) % pool.length] : null;
}
export function weeklyChallenge(catalog, d = new Date()) {
  const pool = weeklyPool(catalog);
  return pool.length ? pool[hash(`week ${weekKey(d)}`) % pool.length] : null;
}
/* The longest run of days in a row in a set of "YYYY-MM-DD" keys, and
   the run that ends today or yesterday. */
export function dayRuns(keys, today = dayKey()) {
  const days = [...new Set(keys || [])].filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k)).sort();
  const ms = (k) => Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10));
  let longest = 0, run = 0, prev = null;
  for (const k of days) {
    run = prev != null && ms(k) - prev === 86400000 ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = ms(k);
  }
  const last = days.length ? ms(days[days.length - 1]) : null;
  const now = ms(today);
  const current = last != null && now - last <= 86400000 ? run : 0;
  return { longest, current };
}

/* A challenge's family, from its id's prefix (an old id through
   CHALLENGE_ALIASES). */
const FAMILY_BY_PREFIX = { sp: "speed", ds: "distance", ac: "accuracy", nd: "endurance", cs: "consistency", nf: "nofix", so: "stop", sw: "second", lg: "language", cd: "code", mk: "marks", tx: "texts", yk: "yours" };
export function challengeFamilyOf(id) {
  const s = resolveChallengeId(id);
  if (Object.hasOwn(SPECIAL, s)) return "special";
  return FAMILY_BY_PREFIX[s.split("-")[0]] || null;
}

/* ══ Drills ══════════════════════════════════════════════════════════

   The drills the site began with stay as they were written (their words
   in src/_data/drills.js), but for the drills of places, which follow
   the layout (above). The rest are recipes, made from the data:

     places    a key, a building block, rows together, a finger's reach,
               same-finger pairs, Shift, the space bar (POSITIONAL)
     pairs     the 60 commonest letter pairs and 40 commonest groups of
               each language with a 5,000-word list: bg-<lang>-<letters>
     bands     that list's words by rank, 1 to 100 and on:
               fq-<lang>-<from>-<to>
     numbers   money, dates, times, phone numbers, two-digit numbers:
               num-<kind>
     symbols   each mark of the keyboard, between words: sym-<name>
     code      each code list's keywords, symbols and brackets:
               cx-<list>-<part>
     yours     your weakest keys, your weakest pairs, your missed words:
               you-<kind>

   A recipe's text is made when the run starts, from its id, the
   person's layout and language, and the lists it names. */

export const DRILL_ALIASES = {
  "bigram-th": "bg-en-th", "bigram-he": "bg-en-he", "bigram-in": "bg-en-in", "bigram-er": "bg-en-er", "bigram-an": "bg-en-an", "bigram-re": "bg-en-re",
  "trigram-tion": "bg-en-tion", "trigram-ing": "bg-en-ing", "trigram-ent": "bg-en-ent", "trigram-est": "bg-en-est",
};
export const resolveDrillId = (id) => (Object.hasOwn(DRILL_ALIASES, String(id || "")) ? DRILL_ALIASES[id] : String(id || ""));
export const drillAliasesOf = (id) => Object.keys(DRILL_ALIASES).filter((k) => DRILL_ALIASES[k] === id);

const LETTER = /^\p{L}+$/u;
/* The commonest letter pairs and groups of a language, from its word
   list in rank order: each counted once a word, a common word counting
   more (1 / (1 + rank / 500)), and kept only when at least 12 words of
   the list hold it, so its drill has words to type. */
export function ngramTop(words, { pairs = 60, triples = 30, quads = 10 } = {}) {
  const score = { 2: new Map(), 3: new Map(), 4: new Map() };
  const hold = { 2: new Map(), 3: new Map(), 4: new Map() };
  (words || []).forEach((w, rank) => {
    const a = Array.from(String(w).toLowerCase());
    for (const n of [2, 3, 4]) {
      const seen = new Set();
      for (let i = 0; i + n <= a.length; i++) {
        const g = a.slice(i, i + n).join("");
        if (seen.has(g) || !LETTER.test(g)) continue;
        seen.add(g);
        score[n].set(g, (score[n].get(g) || 0) + 1 / (1 + rank / 500));
        hold[n].set(g, (hold[n].get(g) || 0) + 1);
      }
    }
  });
  const top = (n, k) => [...score[n].entries()].filter(([g]) => hold[n].get(g) >= 12).sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)).slice(0, k).map(([g]) => g);
  return { pairs: top(2, pairs), groups: [...top(3, triples), ...top(4, quads)] };
}

export const BANDS = [...Array.from({ length: 10 }, (_, i) => [i * 100 + 1, (i + 1) * 100]), ...Array.from({ length: 8 }, (_, i) => [1001 + i * 500, 1500 + i * 500])];

/* The pairs, groups and bands of one language: `words` its 5,000-word
   list, `name` its name. */
export function languageDrills(lang, name, words) {
  const { pairs, groups } = ngramTop(words);
  const out = [];
  for (const g of [...pairs, ...groups]) {
    const pair = Array.from(g).length === 2;
    out.push({ id: `bg-${lang}-${g}`, name: `${pair ? "Pair" : "Group"}: ${g}`, kind: "pairs", lang, keys: g });
  }
  for (const [a, b] of BANDS) {
    if (a > (words || []).length) break;
    out.push({ id: `fq-${lang}-${a}-${b}`, name: `Words ${a.toLocaleString("en-US")} to ${b.toLocaleString("en-US")}`, kind: "bands", lang, keys: "" });
  }
  return out;
}

const SYMBOLS = [
  ["excl", "!", "Exclamation point"], ["at", "@", "At sign"], ["hash", "#", "Hash"], ["dollar", "$", "Dollar sign"], ["percent", "%", "Percent sign"],
  ["circumflex", "^", "Circumflex"], ["amp", "&", "Ampersand"], ["star", "*", "Asterisk"], ["parens", "()", "Parentheses"], ["minus", "-", "Hyphen"],
  ["underscore", "_", "Underscore"], ["equals", "=", "Equals sign"], ["plus", "+", "Plus sign"], ["brackets", "[]", "Square brackets"],
  ["braces", "{}", "Braces"], ["semicolon", ";", "Semicolon"], ["colon", ":", "Colon"], ["apostrophe", "'", "Apostrophe"], ["quote", "\"", "Quotation marks"],
  ["comma", ",", "Comma"], ["period", ".", "Period"], ["angles", "<>", "Angle brackets"], ["slash", "/", "Slash"], ["question", "?", "Question mark"],
  ["backslash", "\\", "Backslash"], ["pipe", "|", "Vertical bar"], ["backtick", "`", "Backtick"], ["tilde", "~", "Tilde"],
];
const NUMBER_DRILLS = [
  ["pairs", "Two-digit numbers"],
  ["money", "Money"],
  ["dates", "Dates", "Dates written as 2026-11-08 and 11/08/2026."],
  ["times", "Times", "Times of day written as 9:30 and 14:05."],
  ["phone", "Phone numbers", "Phone numbers written as 555-0123 and (555) 012-3456."],
];
const CODE_PARTS = {
  keywords: { name: "keywords", test: (t) => /^[\p{L}_][\p{L}\p{N}_]*$/u.test(t) },
  symbols: { name: "symbols", test: (t) => /^[^\p{L}\p{N}\s]+$/u.test(t) },
  brackets: { name: "brackets", test: (t) => /[()[\]{}<>]/.test(t) },
};
export const codePart = (part, tokens) => (tokens || []).filter((t) => CODE_PARTS[part] && !/\s/.test(String(t)) && CODE_PARTS[part].test(String(t)));

/* The drills /drills/ lists beyond the ones the site began with:
   `codeLists` [{ id, name, words }]. */
export function generatedDrills(codeLists = []) {
  const out = [];
  for (const [id, def] of Object.entries(POSITIONAL)) {
    if (!def.kind) continue;
    out.push({ id, name: def.name, kind: def.kind, positional: true });
  }
  for (const [k, name, desc] of NUMBER_DRILLS) out.push({ id: `num-${k}`, name, kind: "numbers", desc: desc || "", keys: "0123456789" });
  for (const [k, ch, name] of SYMBOLS) out.push({ id: `sym-${k}`, name: `Symbol: ${name}`, kind: "symbols", keys: ch, words: [ch] });
  for (const l of codeLists) {
    const label = String(l.name).replace(/^Code: /, "");
    for (const part of Object.keys(CODE_PARTS)) {
      const toks = [...new Set(codePart(part, l.words))];
      if (toks.length < 8) continue;
      out.push({ id: `cx-${l.id}-${part}`, name: `${label}: ${CODE_PARTS[part].name}`, kind: "code", keys: [...new Set(toks.join(""))].join("").replace(/\s/g, ""), words: toks });
    }
  }
  out.push({ id: "you-keys", name: "Your weakest keys", kind: "yours", keys: "" });
  out.push({ id: "you-pairs", name: "Your weakest pairs", kind: "yours", keys: "" });
  out.push({ id: "you-missed", name: "Your missed words", kind: "yours", keys: "" });
  return out;
}

/* What a generated drill's run needs: { family, list } where list names
   the word list to load (or "lang", the person's language list). */
export function drillRecipe(id) {
  const s = resolveDrillId(id);
  if (isPositional(s)) return { family: "places", list: "lang" };
  let m;
  if ((m = /^bg-([a-z]{2})-(\p{L}{2,4})$/u.exec(s))) return { family: "pairs", lang: m[1], gram: m[2], list: `${m[1]}-5k` };
  if ((m = /^fq-([a-z]{2})-(\d+)-(\d+)$/.exec(s))) return { family: "bands", lang: m[1], from: +m[2], to: +m[3], list: `${m[1]}-5k` };
  if ((m = /^num-([a-z]+)$/.exec(s)) && NUMBER_DRILLS.some((d) => d[0] === m[1])) return { family: "numbers", kind: m[1], list: null };
  if ((m = /^sym-([a-z]+)$/.exec(s))) { const d = SYMBOLS.find((x) => x[0] === m[1]); if (d) return { family: "symbols", ch: d[1], list: "lang" }; }
  if ((m = /^cx-(code-[a-z]+)-(keywords|symbols|brackets)$/.exec(s))) return { family: "code", list: m[1], part: m[2] };
  if ((m = /^you-(keys|pairs|missed)$/.exec(s))) return { family: "yours", kind: m[1], list: m[1] === "missed" ? "missed" : "lang" };
  /* Words everyone misses (release 53; engine/missed-words.js): this
     week's words come from the account service, so the page hands
     them in. Listed on /drills/ only in the build with accounts. */
  if (s === "everyone-missed") return { family: "everyone", list: null };
  return null;
}

/* A drill of named keys (the coach's "Drill ), D, and :"): every word
   holds one of them, in turn. A letter comes in words that have it, a
   capital at the start of a word, a bracket around a word, and any other
   mark beside or between words. At most twelve keys, one character each;
   "" when none can be typed this way. */
const PAIR = { "(": "()", ")": "()", "[": "[]", "]": "[]", "{": "{}", "}": "{}", "<": "<>", ">": "<>" };
export function keysDrillText(keys, words, n = 40, rng = Math.random) {
  const ks = [...new Set(Array.from(String(keys || "")).filter((c) => !/\s/.test(c)))].slice(0, 12);
  const plain = (words || []).map(String).filter((w) => LETTER.test(w));
  const pool = plain.length ? plain : ["word", "key", "type", "line", "time", "home"];
  const short = pool.filter((w) => w.length >= 2 && w.length <= 7);
  const base = short.length ? short : pool;
  if (!ks.length) return "";
  const int = (a, b) => a + Math.floor(rng() * (b - a + 1));
  const make = (k) => {
    const lower = k.toLowerCase();
    if (/\p{L}/u.test(k)) {
      if (k !== lower) {
        const starts = base.filter((w) => w[0] === lower);
        const w = pick(starts.length ? starts : base, rng);
        return starts.length ? k + w.slice(1) : k + w;
      }
      const has = base.filter((w) => w.includes(k));
      return pick(has.length ? has : [k + pick(base, rng)], rng);
    }
    if (/\d/.test(k)) return pick([`${k}${int(0, 9)}`, `${int(1, 9)}${k}`, `${pick(base, rng)} ${k}`], rng);
    const w = pick(base, rng), w2 = pick(base, rng);
    if (PAIR[k]) return `${PAIR[k][0]}${w}${PAIR[k][1]}`;
    return pick([`${w}${k}`, `${w}${k} ${w2}`, `${k}${w}`, `${w}${k}${w2}`], rng);
  };
  return Array.from({ length: n }, (_, i) => make(ks[i % ks.length])).join(" ");
}

/* The text of a generated drill: `ctx` { layout, words (its list), model
   (the adaptive model, for yours), rng, n }. */
export function generatedDrillText(id, ctx = {}) {
  const r = drillRecipe(id);
  const rng = ctx.rng || Math.random;
  const n = ctx.n || 40;
  const words = (ctx.words || []).map(String);
  if (!r) return "";
  const int = (a, b) => a + Math.floor(rng() * (b - a + 1));
  const p2 = (x) => String(x).padStart(2, "0");
  switch (r.family) {
    case "places": return positionalText(resolveDrillId(id), ctx.layout || "qwerty", words, { rng, n });
    case "pairs": {
      const pool = words.filter((w) => w.toLowerCase().includes(r.gram));
      return pickN(pool.length ? pool : [r.gram], n, rng).join(" ");
    }
    case "bands": return pickN(words.slice(r.from - 1, r.to).filter(Boolean), n, rng).join(" ");
    case "numbers": {
      const make = {
        pairs: () => String(int(10, 99)),
        money: () => `$${int(0, 1) ? int(1, 99) : int(1, 9).toLocaleString("en-US") + "," + String(int(0, 999)).padStart(3, "0")}.${p2(int(0, 99))}`,
        dates: () => (int(0, 1) ? `${int(1900, 2030)}-${p2(int(1, 12))}-${p2(int(1, 28))}` : `${p2(int(1, 12))}/${p2(int(1, 28))}/${int(1900, 2030)}`),
        times: () => `${int(0, 1) ? int(1, 12) : p2(int(0, 23))}:${p2(int(0, 59))}`,
        phone: () => (int(0, 1) ? `555-${String(int(0, 9999)).padStart(4, "0")}` : `(${int(200, 999)}) ${String(int(0, 999)).padStart(3, "0")}-${String(int(0, 9999)).padStart(4, "0")}`),
      }[r.kind];
      return Array.from({ length: n }, make).join(" ");
    }
    case "symbols": {
      const short = words.filter((w) => w.length >= 2 && w.length <= 6 && LETTER.test(w));
      const pool = short.length ? short : ["word", "key", "type", "line"];
      const ch = Array.from(r.ch);
      return Array.from({ length: n }, () => {
        const w = pick(pool, rng), w2 = pick(pool, rng);
        if (ch.length === 2) return `${ch[0]}${w}${ch[1]}`;
        const shapes = [`${w}${ch[0]}`, `${ch[0]}${w}`, `${w}${ch[0]}${w2}`, `${int(1, 99)}${ch[0]}`];
        return pick(shapes, rng);
      }).join(" ");
    }
    case "code": {
      const toks = [...new Set(codePart(r.part, words))];
      return pickN(toks.length ? toks : ["x"], n, rng).join(" ");
    }
    case "yours": {
      if (r.kind === "missed") return pickN(words.length ? words : ["the"], n, rng).join(" ");
      const model = ctx.model;
      if (r.kind === "pairs" && model && model.weakBigrams) {
        const weak = (model.weakBigrams(10) || []).map((b) => (Array.isArray(b) ? b[0] : b && b.bg) || b).filter((b) => typeof b === "string");
        const pool = words.filter((w) => weak.some((b) => w.includes(b)));
        if (pool.length >= 12) return pickN(pool, n, rng).join(" ");
      }
      if (r.kind === "keys" && ctx.keys) {
        const t = keysDrillText(ctx.keys, words, n, rng);
        if (t) return t;
      }
      if (ctx.picker) return ctx.picker(n);
      return pickN(words.length ? words : ["the"], n, rng).join(" ");
    }
    /* Each of the week's words, then again in another order, to n. */
    case "everyone": return words.length ? pickN(words, n, rng).join(" ") : "";
    default: return "";
  }
}
