/* Test modifiers (the owner's decisions of 1 and 2 November 2026,
   plans/parity.md, section 2 and section 12, item 9; notes/modifiers.md
   says which modifiers other typing tests offer, which of them each one
   answers, and why the rest are left out).

   A modifier changes a test without changing what the test is. Some
   change the words (backward, capitals, more punctuation), some the
   view (words that fade, a mirrored line), one the keyboard layout. A
   run with any modifier in force is labeled ("with backward,
   mirrored"), sets no test best (test-rules.js, "modified") and earns
   no speed achievement.

   This file is pure: the list, which modifiers combine, the code an
   address, a share link and a stored run carry, and the changes to the
   words. No DOM and no storage, so the gates run it in Node. The
   practice page draws the view (pages/practice-mods.js) and the
   renderer marks the words the view needs (engine/renderer.js).

   The word filter still applies (engine/wordfilter.js): a modifier
   that makes new words out of old ones (backward, made-up words) has
   each new word checked, in the language of the list it came from, and
   a word the filter would remove is drawn again (shapeWords).

   Written for this site from the public description of what each kind
   of modifier does. No code from another typing site (GPL) or any other project. */

import { decorate, testText } from "./wordpicker.js";
import { shuffle } from "../util/rng.js";

/* The modes a modifier can change. Words come from a list in a timed
   test, a word test, zen and adaptive practice; a quote keeps its own
   words. The view and the layout can change for all five. Memory needs
   a text that does not grow while it is hidden: a word test or a quote. */
export const LIST_MODES = new Set(["time", "words", "zen", "adaptive"]);
export const VIEW_MODES = new Set(["time", "words", "quote", "zen", "adaptive"]);
const FIXED_MODES = new Set(["words", "quote"]);

/* Every modifier, in the order the dialog and Settings list them.
   `label` is how a run's note names it ("with backward, mirrored"). */
export const MODIFIERS = [
  { id: "backward", kind: "words", name: "Backward", label: "backward",
    hint: "Each word is spelled backward." },
  { id: "randomCaps", kind: "words", name: "Random capitals", label: "random capitals",
    hint: "Any letter may be a capital, so Shift can come at any moment." },
  { id: "capitals", kind: "words", name: "Capitals", label: "capitals",
    hint: "Every word starts with a capital letter." },
  { id: "morePunct", kind: "words", name: "More punctuation", label: "more punctuation",
    hint: "Brackets, quotes, colons and other marks on far more words than the punctuation extra puts them." },
  { id: "moreNumbers", kind: "words", name: "Numbers mixed in", label: "numbers mixed in",
    hint: "Years, times, prices, percentages and other numbers among the words." },
  { id: "madeUp", kind: "words", name: "Made-up words", label: "made-up words",
    hint: "Words that are not real, built from the letter pairs of the word list, so you read every letter." },
  { id: "growing", kind: "words", name: "Growing words", label: "growing words",
    hint: "Each run of 25 words goes from short words to long ones." },
  { id: "shrinking", kind: "words", name: "Shrinking words", label: "shrinking words",
    hint: "Each run of 25 words goes from long words to short ones." },
  { id: "noLetter", kind: "words", name: "A letter held back", label: "a letter held back",
    hint: "No word uses the letter you choose, to rest a finger or to practice around a key." },
  { id: "mixed", kind: "words", name: "Mixed languages", label: "mixed languages",
    hint: "Each word comes from one of the word lists you choose." },
  { id: "fade", kind: "view", name: "Words fade", label: "words fade",
    hint: "A word fades away once you have typed it." },
  { id: "hideAhead", kind: "view", name: "Next words hidden", label: "next words hidden",
    hint: "Only the word you are on, and as many after it as you choose, are shown." },
  { id: "oneWord", kind: "view", name: "One word at a time", label: "one word at a time",
    hint: "Only the word you are on is shown." },
  { id: "mirror", kind: "view", name: "Mirrored", label: "mirrored",
    hint: "The text is drawn as a mirror shows it, right to left." },
  { id: "upsideDown", kind: "view", name: "Upside down", label: "upside down",
    hint: "The text is drawn upside down." },
  { id: "readAhead", kind: "view", name: "Read ahead", label: "read ahead",
    hint: "Once you start, the word you are on is hidden, so you type it from memory while you read on." },
  { id: "memory", kind: "view", name: "Memory", label: "memory",
    hint: "The words show for a few seconds, then hide. For word and quote tests." },
  { id: "layouts", kind: "layout", name: "Layout cycling", label: "layout cycling",
    hint: "The keyboard layout changes among the layouts you choose. Your keys are read through each layout's key map, and the on-screen keyboard follows." },
];
export const MODIFIER_IDS = MODIFIERS.map((m) => m.id);
const BY_ID = new Map(MODIFIERS.map((m) => [m.id, m]));
export const modifierById = (id) => BY_ID.get(id) || null;

/* Pairs that cannot be on together, because one undoes the other or
   together they would hide every word. Turning one on turns the other
   off, and the page says so (clashText). */
export const CLASHES = [
  ["growing", "shrinking"],
  ["oneWord", "hideAhead"], ["oneWord", "readAhead"], ["oneWord", "memory"],
  ["hideAhead", "readAhead"], ["hideAhead", "memory"],
  ["readAhead", "memory"],
];
export function clashesWith(id) {
  const out = [];
  for (const [a, b] of CLASHES) {
    if (a === id) out.push(b);
    else if (b === id) out.push(a);
  }
  return out;
}

/* The choices some modifiers take, with their defaults: what a new
   profile holds (profiles.js) and what Settings resets to. */
export const OPTION_DEFAULTS = Object.freeze({
  modLayouts: Object.freeze(["qwerty", "dvorak", "colemak"]),
  modLayoutEvery: 10,
  modLists: Object.freeze(["en-1k", "es-1k", "fr-1k", "de-1k"]),
  modAhead: 1,
  modReadAhead: 1,
  modLetter: "e",
});
/* Every how many words layout cycling moves on; 0 is once a run. */
export const LAYOUT_EVERY = [0, 5, 10, 25];
export const AHEAD = [0, 1, 2, 3];
export const READ_AHEAD = [1, 2, 3];
/* How many layouts, and how many word lists, can be chosen. */
export const SLOTS = 4;
export const LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");

const ID_RE = /^[a-z0-9-]{1,40}$/;
const oneOf = (v, list, dflt) => {
  const n = Number(v);
  return list.includes(n) ? n : dflt;
};
/* A list of ids, cleaned: known where the caller can say what is known,
   no repeats, at most SLOTS. */
function idList(v, known) {
  const src = Array.isArray(v) ? v : [];
  const out = [];
  for (const x of src) {
    const id = typeof x === "string" ? x : "";
    if (!ID_RE.test(id) || out.includes(id)) continue;
    if (known && !known.has(id)) continue;
    out.push(id);
    if (out.length >= SLOTS) break;
  }
  return out;
}

/* Which modifiers are on, in the list's order, with every clash settled
   by keeping the one listed first. A synced profile can arrive with
   both of a clashing pair on (two devices, one switch each), and this
   is the one place that decides what such a profile does. */
export function cleanOn(ids) {
  const want = new Set((Array.isArray(ids) ? ids : []).filter((id) => BY_ID.has(id)));
  const out = [];
  for (const id of MODIFIER_IDS) {
    if (!want.has(id)) continue;
    if (clashesWith(id).some((x) => out.includes(x))) continue;
    out.push(id);
  }
  return out;
}

/* A modifier set: which are on, and their choices.
     { on: ["backward", "mirror"], layouts: [...], every: 10,
       lists: [...], ahead: 1, hidden: 1, letter: "e" }
   `known` may name the layouts and lists that exist ({ layouts: Set,
   lists: Set }), so that nothing unknown reaches the engine. */
export function makeSet(on, opts = {}, known = {}) {
  const o = opts || {};
  const layouts = idList(o.layouts, known.layouts);
  const lists = idList(o.lists, known.lists);
  const letter = typeof o.letter === "string" && LETTERS.includes(o.letter) ? o.letter : OPTION_DEFAULTS.modLetter;
  return {
    on: cleanOn(on),
    layouts: layouts.length ? layouts : idList(OPTION_DEFAULTS.modLayouts, known.layouts),
    every: oneOf(o.every, LAYOUT_EVERY, OPTION_DEFAULTS.modLayoutEvery),
    lists: lists.length ? lists : idList(OPTION_DEFAULTS.modLists, known.lists),
    ahead: oneOf(o.ahead, AHEAD, OPTION_DEFAULTS.modAhead),
    hidden: oneOf(o.hidden, READ_AHEAD, OPTION_DEFAULTS.modReadAhead),
    letter,
  };
}
export const EMPTY_SET = Object.freeze(makeSet([]));

/* The set a profile holds: preferences.modifiers is a map of switches,
   one per modifier (so sync settles each switch on its own, as it does
   auto-advance), and the choices are preferences of their own. */
export function setFromPrefs(prefs, known = {}) {
  const p = prefs || {};
  const map = p.modifiers && typeof p.modifiers === "object" && !Array.isArray(p.modifiers) ? p.modifiers : {};
  return makeSet(Object.keys(map).filter((k) => map[k] === true), {
    layouts: p.modLayouts, every: p.modLayoutEvery, lists: p.modLists,
    ahead: p.modAhead, hidden: p.modReadAhead, letter: p.modLetter,
  }, known);
}

/* Turn one modifier on in a list of ids: the list with it on and every
   modifier it clashes with off, and the ones turned off. */
export function turnOn(ids, id) {
  if (!BY_ID.has(id)) return { on: cleanOn(ids), off: [] };
  const clash = clashesWith(id);
  const off = (ids || []).filter((x) => clash.includes(x));
  return { on: cleanOn([...(ids || []).filter((x) => !clash.includes(x)), id]), off };
}
/* What the page says when turning one on turned others off. */
export function clashText(id, off) {
  const m = BY_ID.get(id);
  const names = (off || []).map((x) => (BY_ID.get(x) || {}).name).filter(Boolean);
  if (!m || !names.length) return "";
  const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
  return `${m.name} and ${list} cannot be on together, so ${list} ${names.length === 1 ? "is" : "are"} now off.`;
}

/* Does this modifier change a test of this mode? A layout list or a
   mix of lists needs two or more to change anything. */
export function appliesTo(id, mode, set = null) {
  const m = BY_ID.get(id);
  if (!m) return false;
  if (id === "memory") return FIXED_MODES.has(mode);
  if (m.kind === "words" && !LIST_MODES.has(mode)) return false;
  if (m.kind !== "words" && !VIEW_MODES.has(mode)) return false;
  if (set && id === "layouts" && set.layouts.length < 2) return false;
  if (set && id === "mixed" && set.lists.length < 2) return false;
  return true;
}
/* The modifiers a run of this mode is typed under: the set's, less any
   that do nothing here. */
export function activeIds(set, mode) {
  const s = set || EMPTY_SET;
  return s.on.filter((id) => appliesTo(id, mode, s));
}
/* Why a modifier that is on does nothing in this mode, in words, or "". */
export function idleReason(id, mode, set = null) {
  const m = BY_ID.get(id);
  if (!m || appliesTo(id, mode, set)) return "";
  if (id === "memory" && VIEW_MODES.has(mode)) return "Memory works on word and quote tests.";
  if (m.kind === "words" && mode === "quote") return "A quote keeps its own words.";
  if (set && id === "layouts" && set.layouts.length < 2) return "Choose two layouts or more.";
  if (set && id === "mixed" && set.lists.length < 2) return "Choose two word lists or more.";
  return "Not for this test.";
}

/* ── The code an address, a share link and a stored run carry ────────
   One string, the modifiers in the list's order, separated by dots, a
   modifier's choices after it, separated by underscores:

     backward.mirror
     hideAhead_2.noLetter_e
     mixed_en-1k_es-1k.layouts_qwerty_dvorak_10

   Only letters, digits, "-", "_" and ".", which an address carries
   as they are. Ids never hold "_" or ".". */
export function encodeMods(set, ids = null) {
  const s = set || EMPTY_SET;
  const on = ids ? cleanOn(ids) : s.on;
  return on.map((id) => {
    if (id === "hideAhead") return `hideAhead_${s.ahead}`;
    if (id === "readAhead") return `readAhead_${s.hidden}`;
    if (id === "noLetter") return `noLetter_${s.letter}`;
    if (id === "mixed") return ["mixed", ...s.lists].join("_");
    if (id === "layouts") return ["layouts", ...s.layouts, s.every].join("_");
    return id;
  }).join(".");
}
/* The reverse. Unknown parts are dropped; a choice the code leaves out
   comes from `fallback` (the reader's own set), then the default.
   Returns null when nothing in the code is a modifier. */
export function decodeMods(code, known = {}, fallback = null) {
  const str = typeof code === "string" ? code.slice(0, 400) : "";
  if (!str) return null;
  const fb = fallback || EMPTY_SET;
  const on = [];
  const opts = { layouts: fb.layouts, every: fb.every, lists: fb.lists, ahead: fb.ahead, hidden: fb.hidden, letter: fb.letter };
  for (const item of str.split(".")) {
    const [id, ...args] = item.split("_");
    if (!BY_ID.has(id)) continue;
    on.push(id);
    if (id === "hideAhead" && args.length) opts.ahead = args[0];
    else if (id === "readAhead" && args.length) opts.hidden = args[0];
    else if (id === "noLetter" && args.length) opts.letter = args[0];
    else if (id === "mixed" && args.length) opts.lists = args;
    else if (id === "layouts" && args.length) {
      const last = args[args.length - 1];
      if (/^\d+$/.test(last)) { opts.every = last; opts.layouts = args.slice(0, -1); } else opts.layouts = args;
    }
  }
  if (!on.length) return null;
  return makeSet(on, opts, known);
}

/* The names of a run's modifiers, as a note: "with backward, mirrored".
   A letter held back names its letter ("no e"). "" for none. */
export function modsWords(set, ids = null) {
  const s = set || EMPTY_SET;
  const on = ids ? cleanOn(ids) : s.on;
  return on.map((id) => (id === "noLetter" ? `no ${s.letter}` : BY_ID.get(id).label));
}
export function modsNote(set, ids = null) {
  const words = modsWords(set, ids);
  return words.length ? `with ${words.join(", ")}` : "";
}
/* The note for a stored run, from the code it keeps. */
export function noteForCode(code) {
  const s = decodeMods(code);
  return s ? modsNote(s) : "";
}

/* ── The words ───────────────────────────────────────────────────────
   Letters are cut into what a reader sees as one letter (a letter and
   its accent stay together), so a word spelled backward keeps é as é. */
const segmenter = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
export function letters(word) {
  const w = String(word || "");
  return segmenter ? Array.from(segmenter.segment(w), (x) => x.segment) : Array.from(w);
}
export function reverseWord(word) {
  return letters(word).reverse().join("");
}
/* One letter as a capital, when it has a capital of one letter (ß
   becomes SS, which would change the word's length, so it stays). */
function upper(ch, locale) {
  let up;
  try { up = ch.toLocaleUpperCase(locale || undefined); } catch { up = ch.toUpperCase(); }
  return up !== ch && Array.from(up).length === 1 ? up : ch;
}
export function capitalFirst(word, locale) {
  const w = String(word || "");
  const m = /\p{Ll}/u.exec(w);
  if (!m || /\p{L}/u.test(w.slice(0, m.index))) return w;
  return w.slice(0, m.index) + upper(w.charAt(m.index), locale) + w.slice(m.index + 1);
}
export function randomCapitals(word, rng = Math.random, locale, rate = 0.3) {
  let out = "";
  for (const ch of String(word || "")) out += /\p{Ll}/u.test(ch) && rng() < rate ? upper(ch, locale) : ch;
  return out;
}

/* More punctuation: about half the words take a mark, most often at the
   end, now and then around the word or before it. */
const WRAPS = [["(", ")"], ["[", "]"], ["{", "}"], ["\"", "\""], ["'", "'"], ["<", ">"]];
const ENDS = [",", ";", ":", ".", "!", "?", "...", "'s"];
const LEADS = ["#", "@"];
export function punctuate(words, rng = Math.random) {
  const pick = (a) => a[Math.floor(rng() * a.length)];
  return (words || []).map((w) => {
    if (!w || rng() >= 0.5) return w;
    const r = rng();
    if (r < 0.35) { const [a, b] = pick(WRAPS); return a + w + b; }
    if (r < 0.9) return w + pick(ENDS);
    return pick(LEADS) + w;
  });
}

/* Numbers mixed in: about one word in four becomes a number of the
   kind people type: a year, a time, a price, a decimal, a percentage,
   a number with a thousands comma, an ordinal, a fraction or a range.
   A range takes a hyphen, never a dash. */
export function numbersIn(words, rng = Math.random) {
  const int = (a, b) => a + Math.floor(rng() * (b - a + 1));
  const pad = (n, k = 2) => String(n).padStart(k, "0");
  const ordinal = (n) => {
    const t = n % 100;
    const s = t >= 11 && t <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th";
    return `${n}${s}`;
  };
  const FORMS = [
    () => String(int(1900, 2039)),
    () => `${int(1, 12)}:${pad(int(0, 59))}`,
    () => `$${int(1, 999)}.${pad(int(0, 99))}`,
    () => `${int(0, 99)}.${int(0, 9)}`,
    () => `${int(1, 100)}%`,
    () => `${int(1, 99)},${pad(int(0, 999), 3)}`,
    () => ordinal(int(1, 31)),
    () => `${int(1, 9)}/${int(2, 12)}`,
    () => { const a = int(1, 50); return `${a}-${a + int(1, 50)}`; },
  ];
  return (words || []).map((w) => (rng() < 0.25 ? FORMS[Math.floor(rng() * FORMS.length)]() : w));
}

/* Growing or shrinking words: the words in runs of `size`, each run
   ordered by length (shortest first to grow, longest first to shrink),
   words of one length in the order they came. The same words, in a
   new order, so `from` is moved with them. */
export function byLength(words, from, dir = 1, size = 25) {
  const w = words || [];
  const f = from || [];
  const outW = [], outF = [];
  for (let i = 0; i < w.length; i += size) {
    const idx = [];
    for (let j = i; j < Math.min(w.length, i + size); j++) idx.push(j);
    idx.sort((a, b) => dir * (letters(w[a]).length - letters(w[b]).length) || a - b);
    for (const j of idx) { outW.push(w[j]); outF.push(f[j]); }
  }
  return { words: outW, from: outF };
}

/* A letter held back: the list without any word that uses it, with or
   without an accent (holding back e takes é and ë with it). */
const bare = (w) => String(w).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export function withoutLetter(list, letter) {
  const l = String(letter || "").toLowerCase();
  if (!l) return (list || []).slice();
  return (list || []).filter((w) => !bare(w).includes(l));
}

/* Made-up words: each letter chosen by the two before it, from the
   letter pairs of the list's own words, so the words look like the
   language without being in it. A word that turns out to be real is
   made again. Returns null for a list with too few plain words to learn
   from (the code and number lists). */
export function madeUpMaker(list, rng = Math.random) {
  const real = new Set();
  const next = new Map();
  for (const raw of list || []) {
    const w = String(raw || "").toLowerCase();
    if (!/^\p{L}+$/u.test(w)) continue;
    real.add(w);
    let a = "^", b = "^";
    for (const ch of [...letters(w), "$"]) {
      const key = `${a}\u0001${b}`;
      if (!next.has(key)) next.set(key, []);
      next.get(key).push(ch);
      a = b;
      b = ch;
    }
  }
  if (real.size < 30) return null;
  const pool = [...real];
  const one = () => {
    let a = "^", b = "^", out = "";
    for (let i = 0; i < 14; i++) {
      const opts = next.get(`${a}\u0001${b}`);
      if (!opts) break;
      const ch = opts[Math.floor(rng() * opts.length)];
      if (ch === "$") break;
      out += ch;
      a = b;
      b = ch;
    }
    return out;
  };
  return function make() {
    for (let t = 0; t < 12; t++) {
      const w = one();
      const n = letters(w).length;
      if (n >= 2 && n <= 12 && !real.has(w)) return w;
    }
    return pool[Math.floor(rng() * pool.length)];
  };
}

/* Words from several lists: round by round, each list gives one word in
   a shuffled order, so every list is in any test of as many words as
   there are lists, and none takes more than its share. Never the same
   word twice in a row. `pools` is [{ id, words }]. */
export function drawMixed(n, pools, rng = Math.random) {
  const ps = (pools || []).filter((p) => p && Array.isArray(p.words) && p.words.length);
  const words = [], from = [];
  if (!ps.length) return { words, from };
  const bags = ps.map(() => []);
  let order = [];
  while (words.length < n) {
    if (!order.length) order = shuffle(ps.map((_, i) => i), rng);
    const k = order.pop();
    if (!bags[k].length) bags[k] = shuffle(ps[k].words, rng);
    let w = bags[k].pop();
    if (w === words[words.length - 1] && bags[k].length) {
      const other = bags[k].pop();
      bags[k].unshift(w);
      w = other;
    }
    words.push(w);
    from.push(ps[k].id);
  }
  return { words, from };
}

/* The words before any mark is added: the base words in their order
   for growing or shrinking, spelled backward if asked, and then the
   word filter, which the letters are final for from here on. A word the
   filter would remove (a word spelled backward can spell one) is drawn
   again from its own list: `ctx.pick(listId)` gives a fresh base word,
   `ctx.blocked(word, listId)` asks the filter in that list's language.
   Every later step adds marks, numbers or capitals, which the filter
   reads past (wordfilter.js wordParts), so nothing after this can make
   a word it would remove. */
export function shapeWords(words, from, ids, ctx = {}) {
  const on = new Set(ids || []);
  const blocked = typeof ctx.blocked === "function" ? ctx.blocked : () => false;
  const pick = typeof ctx.pick === "function" ? ctx.pick : null;
  let w = (words || []).slice();
  let f = (from || []).slice();
  if (on.has("growing") || on.has("shrinking")) ({ words: w, from: f } = byLength(w, f, on.has("shrinking") ? -1 : 1));
  const shape = (x) => (on.has("backward") ? reverseWord(x) : x);
  const outW = [], outF = [];
  for (let i = 0; i < w.length; i++) {
    let word = shape(w[i]);
    if (blocked(word, f[i])) {
      word = null;
      for (let t = 0; t < 20 && pick && word == null; t++) {
        const cand = shape(pick(f[i]));
        if (cand && !blocked(cand, f[i])) word = cand;
      }
    }
    if (word) { outW.push(word); outF.push(f[i]); }
  }
  return { words: outW, from: outF };
}

/* The marks and capitals, after the extras (punctuation and numbers)
   have dressed the words: more punctuation, then capitals, then random
   capitals. */
export function dressWords(words, ids, { rng = Math.random, locale } = {}) {
  const on = new Set(ids || []);
  let w = (words || []).slice();
  if (on.has("morePunct")) w = punctuate(w, rng);
  if (on.has("capitals")) w = w.map((x) => capitalFirst(x, locale));
  if (on.has("randomCaps")) w = w.map((x) => randomCapitals(x, rng, locale));
  return w;
}

/* Does this set change the words of a test of this mode? */
export function changesWords(ids) {
  return (ids || []).some((id) => (BY_ID.get(id) || {}).kind === "words");
}
/* Does it make new letters a list never had (so the filter must read
   each word, in its own language)? */
export function makesNewWords(ids) {
  return (ids || []).some((id) => id === "backward" || id === "madeUp");
}

/* The whole test's words with these modifiers, from these pools:
     n        how many words;
     ids      the modifiers in force (activeIds);
     pools    [{ id, words }]: one list, or each of a mix, a letter held
              back already taken out;
     base     optional (n) -> words, for a picker of its own (adaptive
              practice); otherwise the words are drawn as a test draws
              them (wordpicker.js testText), or mixed;
     extras   { punctuation, numbers }, the mode bar's extras;
     blocked  (word, listId) -> true for a word the filter removes.
   Returns { words, from }, `from` naming each word's list. */
export function modWords(n, ids, { pools = [], base = null, extras = {}, rng = Math.random, blocked = () => false, locale } = {}) {
  const on = new Set(ids || []);
  const ps = (pools || []).filter((p) => p && Array.isArray(p.words) && p.words.length);
  if (!ps.length) return { words: [], from: [] };
  const makers = on.has("madeUp") ? new Map(ps.map((p) => [p.id, madeUpMaker(p.words, rng)])) : null;
  const pickBase = (id) => {
    const p = ps.find((x) => x.id === id) || ps[0];
    const make = makers && makers.get(p.id);
    return make ? make() : p.words[Math.floor(rng() * p.words.length)];
  };
  let words, from;
  if (ps.length > 1) ({ words, from } = drawMixed(n, ps, rng));
  else {
    words = typeof base === "function" ? base(n) : testText(ps[0].words, n).split(" ").filter(Boolean);
    from = words.map(() => ps[0].id);
  }
  if (makers) words = words.map((w, i) => { const make = makers.get(from[i]); return make ? make() : w; });
  ({ words, from } = shapeWords(words, from, [...on], { blocked, pick: pickBase }));
  if (on.has("moreNumbers")) words = numbersIn(words, rng);
  if (extras && (extras.punctuation || extras.numbers)) words = decorate(words, { punctuation: !!extras.punctuation, numbers: !!extras.numbers }, rng);
  words = dressWords(words, [...on], { rng, locale });
  return { words, from };
}

/* How long the words show before Memory hides them: two seconds, and
   half a second for each word, from 4 to 20 seconds. */
export function memorySeconds(wordCount) {
  return Math.max(4, Math.min(20, Math.round(2 + 0.5 * (Number(wordCount) || 0))));
}

/* Layout cycling: which layout a word typed under. `every` 0 is once a
   run: the run's number picks it. */
export function layoutFor(set, wordsDone, runNumber = 0) {
  const s = set || EMPTY_SET;
  const ls = s.layouts || [];
  if (!ls.length) return null;
  if (!s.every) return ls[((runNumber % ls.length) + ls.length) % ls.length];
  return ls[Math.floor((Number(wordsDone) || 0) / s.every) % ls.length];
}
