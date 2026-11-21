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
   words, and so does a passage of dialogue (release 82) and a dictionary
   entry (release 90). The view and
   the layout can change for all six. Memory needs a text that does not
   grow while it is hidden: a word test, a quote or a passage. */
export const LIST_MODES = new Set(["time", "words", "zen", "adaptive"]);
export const VIEW_MODES = new Set(["time", "words", "quote", "dialogue", "dictionary", "zen", "adaptive"]);
const FIXED_MODES = new Set(["words", "quote", "dialogue", "dictionary"]);

/* Every modifier, in the order the dialog and Settings list them.
   `label` is how a run's note names it ("with backward, mirrored"). */
export const ALL_MODIFIERS = [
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
    hint: "The words show for a few seconds, then hide. For word, quote, dialogue and dictionary tests." },
  /* Added 9 November 2026 (notes/modifiers.md): the rest of what other
     typing tests offer, written fresh, each within the house rules. */
  { id: "allCaps", kind: "words", name: "All capitals", label: "all capitals",
    hint: "Every letter is a capital, for practice with Caps Lock or a held Shift." },
  { id: "altCase", kind: "words", name: "Alternating case", label: "alternating case",
    hint: "The letters of each word go small, capital, small, capital." },
  { id: "plain", kind: "words", name: "No capitals or marks", label: "no capitals or marks",
    hint: "Every word in small letters, with its punctuation taken off." },
  { id: "doubled", kind: "words", name: "Every letter twice", label: "every letter twice",
    hint: "Each letter is typed twice, so a word like cat is ccaatt." },
  { id: "rot13", kind: "words", name: "Letters shifted by 13", label: "letters shifted by 13",
    hint: "Each letter from a to z is swapped for the one 13 places along the alphabet, so the words read as code." },
  { id: "morse", kind: "words", name: "Morse code", label: "Morse code",
    hint: "Each word in Morse code: dots and hyphens, with a slash between its letters." },
  { id: "commonFirst", kind: "words", name: "Common words more often", label: "common words more often",
    hint: "The commonest words of the list come up far more often, as they do in everyday writing." },
  { id: "weakKeys", kind: "words", name: "Weak keys", label: "weak keys",
    hint: "Words chosen for the keys that slow you down, as adaptive practice chooses them." },
  { id: "randomLetters", kind: "words", name: "Random letters", label: "random letters",
    hint: "Strings of random letters from the list's alphabet, so no word can be typed from memory." },
  { id: "symbols", kind: "words", name: "Random symbols", label: "random symbols",
    hint: "Short strings of the symbol keys: brackets, slashes, signs and marks." },
  { id: "randomChars", kind: "words", name: "Random characters", label: "random characters",
    hint: "Short strings of any key on the keyboard: letters, digits and symbols mixed." },
  { id: "binary", kind: "words", name: "Binary", label: "binary",
    hint: "Numbers in binary, made of 0 and 1." },
  { id: "hex", kind: "words", name: "Hexadecimal", label: "hexadecimal",
    hint: "Numbers in hexadecimal, the digits and the letters a to f." },
  { id: "ipv4", kind: "words", name: "IPv4 addresses", label: "IPv4 addresses",
    hint: "Internet addresses in four parts, like 192.168.4.20." },
  { id: "ipv6", kind: "words", name: "IPv6 addresses", label: "IPv6 addresses",
    hint: "Internet addresses in hexadecimal groups, short forms with :: included." },
  { id: "arrows", kind: "words", name: "Arrow keys", label: "arrow keys",
    hint: "Strings of arrows, typed with the four arrow keys." },
  { id: "poems", kind: "words", name: "Poems", label: "poems",
    hint: "The words of a public-domain poem from the library, in order, one poem after another." },
  { id: "wiki", kind: "words", name: "Wikipedia", label: "Wikipedia",
    hint: "The words of a Wikipedia article, in order, fetched through this site and credited under the text." },
  { id: "scanLines", kind: "view", name: "Scan lines", label: "scan lines",
    hint: "The text glows behind faint lines, like an old monitor. Nothing flickers." },
  { id: "sway", kind: "motion", name: "Swaying text", label: "swaying text",
    hint: "The text sways slowly from side to side." },
  { id: "spin", kind: "motion", name: "Turning text", label: "turning text",
    hint: "The text turns slowly, a full turn every half minute." },
  { id: "shake", kind: "motion", name: "Shaking text", label: "shaking text",
    hint: "The text trembles a little, all the time." },
  { id: "spinLetters", kind: "motion", name: "Turning letters", label: "turning letters",
    hint: "The letters you have not typed yet turn in place." },
  { id: "drift", kind: "motion", name: "A moving background", label: "a moving background",
    hint: "Soft bands of color drift behind the text." },
  { id: "speak", kind: "listen", name: "Hear each word", label: "hear each word",
    hint: "Each word is said aloud by your device as you reach it." },
  { id: "listenOnly", kind: "listen", name: "Listen only", label: "listen only",
    hint: "Each word is said aloud as you reach it, and none is shown until you type it." },
  { id: "layouts", kind: "layout", name: "Layout cycling", label: "layout cycling",
    hint: "The keyboard layout changes among the layouts you choose. Your keys are read through each layout's key map, and the on-screen keyboard follows." },
  { id: "mirrorKeys", kind: "layout", name: "Mirrored keys", label: "mirrored keys",
    hint: "Each letter key types the letter of the key across from it, so q types p and a types the key under your right little finger." },
  { id: "noSpace", kind: "layout", name: "No spaces", label: "no spaces",
    hint: "The words run together and the spaces are passed over for you. A space typed is a mistake." },
  { id: "underscores", kind: "layout", name: "Underscores for spaces", label: "underscores for spaces",
    hint: "An underscore stands between the words, and you type it in place of a space." },
  { id: "noRestart", kind: "run", name: "No restart", label: "no restart",
    hint: "Restart does nothing until the run ends. Esc and End test still end it, so you can always stop." },
  /* Added for release 113 (notes/modifiers.md, "Added for release 113"):
     five that change only how the words are drawn and two that move
     them. Each is CSS on data-mods, like the view above: the words to
     type, the engine and a screen reader's words line are untouched, so
     the real word is what counts as right. */
  { id: "reversed", kind: "view", name: "Letters in reverse", label: "letters in reverse",
    hint: "Each word is drawn with its letters in reverse order, and you type it the right way round." },
  { id: "shuffled", kind: "view", name: "Shuffled letters", label: "shuffled letters",
    hint: "The letters after the first in each word are drawn out of order, and you type the word as it is spelled." },
  { id: "missing", kind: "view", name: "Missing letters", label: "missing letters",
    hint: "One letter in most words is a blank until you type it, so you work out the word." },
  { id: "everyOther", kind: "view", name: "Every other word hidden", label: "every other word hidden",
    hint: "Every second word stays hidden until you reach it." },
  { id: "blurAhead", kind: "view", name: "Blurred words ahead", label: "blurred words ahead",
    hint: "The words after the one you are on are blurred until you reach them." },
  { id: "breathe", kind: "motion", name: "Breathing text", label: "breathing text",
    hint: "The text grows and shrinks a little, slowly, like a breath." },
  { id: "wave", kind: "motion", name: "Wavy letters", label: "wavy letters",
    hint: "The letters you have not typed yet rise and fall in a slow wave." },
];
/* The thirty added on 9 November 2026 wait for their own release (TODO.md,
   section 00, release 16; src/_data/held.js says the same for the pages).
   Until then no page offers them and cleanOn drops them, so a link or a
   synced profile that names one types the test without it. Empty this set
   to release them. */
export const HELD_MODIFIERS = new Set([]);
export const MODIFIERS = ALL_MODIFIERS.filter((m) => !HELD_MODIFIERS.has(m.id));
export const MODIFIER_IDS = MODIFIERS.map((m) => m.id);
const BY_ID = new Map(MODIFIERS.map((m) => [m.id, m]));
export const modifierById = (id) => BY_ID.get(id) || null;

/* The six groups of the picker, in its order (plans/quiet.md, S6): one
   picker, beside a test and in Settings, lists the modifiers under
   these headings, by name. `tests` says which tests a group changes,
   for the guide, which prints every hint above in a loop. `footnote`
   is the one line a group keeps under its rows: only Motion has one,
   its warning (notes/modifiers.md). */
const EVERY_TEST = "For every test in the test bar.";
export const MODIFIER_GROUPS = [
  { kind: "words", title: "The words", tests: "For timed and word tests, zen and adaptive practice. A quote, a passage of dialogue or a dictionary entry keeps its own words.", footnote: null },
  { kind: "view", title: "The view", tests: EVERY_TEST, footnote: null },
  { kind: "motion", title: "Motion", tests: EVERY_TEST,
    footnote: "Warning: these move the text or the page all through a run, which can make people with vestibular disorders or motion sickness dizzy or ill. None moves while your device is set to reduce motion." },
  { kind: "listen", title: "Listening", tests: EVERY_TEST, footnote: null },
  /* "The keys", with the keys between the words, once the held modifiers
     come (release 16). */
  { kind: "layout", title: "The layout", tests: EVERY_TEST, footnote: null },
  { kind: "run", title: "The run", tests: EVERY_TEST, footnote: null },
];
/* What the picker says under its groups, beside a test and in Settings. */
export const MODIFIERS_NOTE = "A run with a modifier on is labeled with it and sets no personal best.";

/* Pairs that cannot be on together, because one undoes the other or
   together they would hide every word. Turning one on turns the other
   off, and the page says so (clashText). */
/* Modifiers that each make the whole of a test's words: only one at a
   time. Made-up words and mixed languages still combine with each other,
   as they always have. */
export const SOURCES = ["randomLetters", "symbols", "randomChars", "binary", "hex", "ipv4", "ipv6", "arrows", "poems", "wiki", "weakKeys", "commonFirst"];
/* Modifiers that each decide every letter's case: only one at a time,
   and none with random capitals or capitals (which still go together,
   as they always have). */
const CASES = ["allCaps", "altCase", "plain"];
const SOME_CASE = ["randomCaps", "capitals"];
const pairsOf = (a, b = null) => {
  const out = [];
  if (b) { for (const x of a) for (const y of b) out.push([x, y]); return out; }
  for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) out.push([a[i], a[j]]);
  return out;
};
export const CLASHES = [
  ["growing", "shrinking"],
  ["oneWord", "hideAhead"], ["oneWord", "readAhead"], ["oneWord", "memory"],
  ["hideAhead", "readAhead"], ["hideAhead", "memory"],
  ["readAhead", "memory"],
  ...pairsOf(SOURCES),
  ...pairsOf(SOURCES, ["madeUp", "mixed", "noLetter"]),
  /* A poem or an article is read in order: no reordering by length. */
  ...pairsOf(["poems", "wiki"], ["growing", "shrinking"]),
  ...pairsOf(CASES),
  ...pairsOf(CASES, SOME_CASE),
  ["plain", "morePunct"],
  /* Morse code is dots and hyphens: no case, no letters doubled or marks. */
  ...pairsOf(["morse"], [...CASES, ...SOME_CASE, "doubled", "morePunct", "moreNumbers", "randomLetters", "symbols", "randomChars", "binary", "hex", "ipv4", "ipv6", "arrows"]),
  /* Listening needs the words read in order, one by one. */
  ["speak", "listenOnly"],
  ...pairsOf(["listenOnly"], ["oneWord", "hideAhead", "readAhead", "memory"]),
  ["noSpace", "underscores"],
  ["mirrorKeys", "layouts"],
  /* Turning text and swaying text both turn the text box. */
  ["sway", "spin"], ["sway", "shake"], ["spin", "shake"],
  /* Release 113. Both put a word's letters in a new order. */
  ["reversed", "shuffled"],
  /* Each hides or blurs words that these already hide. */
  ...pairsOf(["everyOther", "blurAhead"], ["oneWord", "listenOnly"]),
  ["blurAhead", "hideAhead"],
  /* Listen only shows a letter only once typed: nothing to reorder or leave blank. */
  ...pairsOf(["reversed", "shuffled", "missing"], ["listenOnly"]),
  /* Both move each letter that is not typed yet. */
  ["wave", "spinLetters"],
  /* Breathing text moves the text box with an animation of its own, as
     these do: one at a time. */
  ...pairsOf(["breathe"], ["sway", "spin", "shake", "drift"]),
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
  if (id === "memory" && VIEW_MODES.has(mode)) return "Memory works on word, quote, dialogue and dictionary tests.";
  if (m.kind === "words" && mode === "quote") return "A quote keeps its own words.";
  if (m.kind === "words" && mode === "dialogue") return "A dialogue passage keeps its own words.";
  if (m.kind === "words" && mode === "dictionary") return "A dictionary entry keeps its own words.";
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
  const shape = (x) => {
    let y = on.has("backward") ? reverseWord(x) : x;
    if (on.has("rot13")) y = rot13(y);
    return y;
  };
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
    if (word) { outW.push(on.has("doubled") ? doubleLetters(word) : word); outF.push(f[i]); }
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
  if (on.has("allCaps")) w = w.map((x) => allCapitals(x, locale));
  if (on.has("altCase")) w = w.map((x) => alternateCase(x, locale));
  if (on.has("plain")) w = w.map((x) => plainWord(x, locale)).filter(Boolean);
  if (on.has("morse")) w = w.map((x) => toMorse(x)).filter(Boolean);
  return w;
}

/* Does this set change the words of a test of this mode? */
export function changesWords(ids) {
  return (ids || []).some((id) => (BY_ID.get(id) || {}).kind === "words");
}
/* Does it make new letters a list never had (so the filter must read
   each word, in its own language)? */
export function makesNewWords(ids) {
  return (ids || []).some((id) => id === "backward" || id === "madeUp" || id === "rot13" || id === "randomLetters");
}
/* Does it make every word itself, from nothing but chance (no list's
   words needed beyond their letters)? */
export const GENERATED = new Set(["randomLetters", "symbols", "randomChars", "binary", "hex", "ipv4", "ipv6", "arrows"]);
/* Does it take its words, in order, from a text (a poem, an article)? */
export const TEXT_SOURCES = new Set(["poems", "wiki"]);
export const textSourceOf = (ids) => (ids || []).find((id) => TEXT_SOURCES.has(id)) || null;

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
export function modWords(n, ids, { pools = [], base = null, extras = {}, rng = Math.random, blocked = () => false, locale, textSource = null } = {}) {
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
  const gen = [...on].find((id) => GENERATED.has(id));
  if (gen) {
    const letterSet = gen === "randomLetters" ? alphabetOf(ps[0].words) : null;
    words = [];
    for (let i = 0; words.length < n && i < n * 20; i++) {
      const w = generate(gen, rng, letterSet);
      if (gen === "randomLetters" && blocked(w, ps[0].id)) continue;
      words.push(w);
    }
    from = words.map(() => ps[0].id);
    /* Made of chance alone: the letter changes still apply, with no list
       to draw again from, and the case changes; no other marks. */
    ({ words, from } = shapeWords(words, from, [...on].filter((id) => id === "backward" || id === "rot13" || id === "doubled")));
    words = dressWords(words, [...on].filter((id) => id === "randomCaps" || id === "allCaps" || id === "altCase"), { rng, locale });
    return { words, from };
  }
  if (textSource) {
    words = textSource(n);
    from = words.map(() => ps[0].id);
  } else if (on.has("commonFirst") && ps.length === 1) {
    words = commonFirstDraw(ps[0].words, n, rng);
    from = words.map(() => ps[0].id);
  } else if (ps.length > 1) ({ words, from } = drawMixed(n, ps, rng));
  else {
    words = typeof base === "function" ? base(n) : testText(ps[0].words, n).split(" ").filter(Boolean);
    from = words.map(() => ps[0].id);
  }
  if (makers) words = words.map((w, i) => { const make = makers.get(from[i]); return make ? make() : w; });
  /* A poem's or an article's words are its author's: they are typed as
     written, and the word filter never reads them (as in the library). */
  ({ words, from } = shapeWords(words, from, [...on], { blocked: textSource ? () => false : blocked, pick: textSource ? null : pickBase }));
  if (on.has("moreNumbers")) words = numbersIn(words, rng);
  if (extras && (extras.punctuation || extras.numbers)) words = decorate(words, { punctuation: !!extras.punctuation, numbers: !!extras.numbers, lang: ps.length === 1 ? (/^([a-z]{2,3})-\d+k$/.exec(ps[0].id) || [])[1] : undefined }, rng);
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


/* ── The modifiers added on 9 November 2026 ─────────────────────────
   Each written for this site from a one-line description of what such a
   modifier does elsewhere (notes/modifiers.md). */

/* Letters shifted by 13: a to z and A to Z only; anything else stays. */
export function rot13(word) {
  return String(word || "").replace(/[a-z]/gi, (c) => {
    const base = c <= "Z" ? 65 : 97;
    return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base);
  });
}
/* Every letter twice: each letter (with its accent) doubled; marks and
   digits stay single. */
export function doubleLetters(word) {
  return letters(word).map((ch) => (/\p{L}/u.test(ch) ? ch + ch : ch)).join("");
}
export function allCapitals(word, locale) {
  let out = "";
  for (const ch of String(word || "")) out += /\p{Ll}/u.test(ch) ? upper(ch, locale) : ch;
  return out;
}
/* Small, capital, small, capital, counting letters only. */
export function alternateCase(word, locale) {
  let out = "", k = 0;
  for (const ch of String(word || "")) {
    if (!/\p{L}/u.test(ch)) { out += ch; continue; }
    let low;
    try { low = ch.toLocaleLowerCase(locale || undefined); } catch { low = ch.toLowerCase(); }
    if (Array.from(low).length !== 1) low = ch;
    out += k++ % 2 ? upper(low, locale) : low;
  }
  return out;
}
/* No capitals or marks: small letters, and only letters and digits. */
export function plainWord(word, locale) {
  let w;
  try { w = String(word || "").toLocaleLowerCase(locale || undefined); } catch { w = String(word || "").toLowerCase(); }
  return w.replace(/[^\p{L}\p{M}\p{N}]/gu, "");
}

/* Morse code: International Morse, letters and digits. An accented
   letter is sent as its plain letter. Letters are joined by a slash, so
   a word stays one word. A hyphen stands for the dash, since it is the
   key that types one. */
const MORSE = {
  a: ".-", b: "-...", c: "-.-.", d: "-..", e: ".", f: "..-.", g: "--.", h: "....", i: "..", j: ".---",
  k: "-.-", l: ".-..", m: "--", n: "-.", o: "---", p: ".--.", q: "--.-", r: ".-.", s: "...", t: "-",
  u: "..-", v: "...-", w: ".--", x: "-..-", y: "-.--", z: "--..",
  0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----.",
};
export function toMorse(word) {
  const plain = String(word || "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  return [...plain].map((c) => MORSE[c]).filter(Boolean).join("/");
}

/* Common words more often: a list is kept in order of use, the
   commonest first, so a word's chance falls with its place in the list
   (rank r drawn with a chance of about 1 in r). */
export function commonFirstDraw(list, n, rng = Math.random) {
  const w = list || [];
  if (!w.length) return [];
  const out = [];
  const logN = Math.log(w.length + 1);
  while (out.length < n) {
    const r = Math.min(w.length - 1, Math.floor(Math.exp(rng() * logN)) - 1);
    const word = w[Math.max(0, r)];
    if (word !== out[out.length - 1] || w.length < 3) out.push(word);
  }
  return out;
}

/* The letters a list is written in, for random letters: every small
   letter its words use, at most 60. */
export function alphabetOf(list) {
  const set = new Set();
  for (const raw of list || []) {
    for (const ch of letters(String(raw || "").toLowerCase())) if (/^\p{Ll}\p{M}*$/u.test(ch)) set.add(ch);
    if (set.size >= 60) break;
  }
  const out = [...set];
  return out.length >= 5 ? out : "abcdefghijklmnopqrstuvwxyz".split("");
}

const SYMBOLS = "!@#$%^&*()-_=+[]{};:'\",.<>/?\\|`~".split("");
const PRINTABLE = Array.from({ length: 94 }, (_, i) => String.fromCharCode(33 + i));
const ARROWS = ["\u2190", "\u2191", "\u2192", "\u2193"];
export const ARROW_KEYS = { ArrowLeft: "\u2190", ArrowUp: "\u2191", ArrowRight: "\u2192", ArrowDown: "\u2193" };
/* One generated word of this kind. */
export function generate(kind, rng = Math.random, alphabet = null) {
  const int = (a, b) => a + Math.floor(rng() * (b - a + 1));
  const pick = (a) => a[Math.floor(rng() * a.length)];
  const str = (pool, a, b) => { let s = ""; for (let i = int(a, b); i > 0; i--) s += pick(pool); return s; };
  const hexDigits = "0123456789abcdef".split("");
  if (kind === "randomLetters") return str(alphabet || "abcdefghijklmnopqrstuvwxyz".split(""), 2, 8);
  if (kind === "symbols") return str(SYMBOLS, 1, 5);
  if (kind === "randomChars") return str(PRINTABLE, 2, 7);
  if (kind === "binary") return str(["0", "1"], 4, 8);
  if (kind === "hex") return (rng() < 0.3 ? "0x" : "") + str(hexDigits, 2, 8);
  if (kind === "ipv4") return [int(1, 255), int(0, 255), int(0, 255), int(0, 254)].join(".");
  if (kind === "ipv6") {
    const groups = Array.from({ length: 8 }, () => str(hexDigits, 1, 4).replace(/^0+(?=.)/, ""));
    if (rng() < 0.5) {
      /* The short form: one run of groups left out, written :: */
      const at = int(1, 5), len = int(2, 4);
      return `${groups.slice(0, at).join(":")}::${groups.slice(at + len).join(":")}`;
    }
    return groups.join(":");
  }
  if (kind === "arrows") return str(ARROWS, 2, 6);
  return "";
}

/* Mirrored keys: each key of the three letter rows and the number row
   swapped with the one across from it (q and p, a and the key under the
   right little finger, 1 and 0). Keys outside those spans stay. */
const MIRROR_ROWS = [
  ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0"],
  ["KeyQ", "KeyW", "KeyE", "KeyR", "KeyT", "KeyY", "KeyU", "KeyI", "KeyO", "KeyP"],
  ["KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ", "KeyK", "KeyL", "Semicolon"],
  ["KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "KeyN", "KeyM", "Comma", "Period", "Slash"],
];
export const MIRROR_CODES = Object.freeze(Object.fromEntries(MIRROR_ROWS.flatMap((row) => row.map((c, i) => [c, row[row.length - 1 - i]]))));

/* The words of a text, in order, as a source that hands out the next n
   each time it is asked and goes round again at the end. */
export function textWords(text) {
  return String(text || "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
}
export function orderedSource(words) {
  const w = words || [];
  let at = 0;
  return (n) => {
    const out = [];
    if (!w.length) return out;
    while (out.length < n) { out.push(w[at % w.length]); at++; }
    return out;
  };
}
