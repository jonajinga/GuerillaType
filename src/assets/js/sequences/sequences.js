/* Endless runs (plans/boards.md, "Endless runs"; the owner, 24 November
   2026): a sequence typed for as long as you can keep it right. This
   module is what each run is and its rules, with no page in it, so the
   typing test (pages/endless-mode.js), the account service
   (workers/api/src/lb/sequences.ts, through seq-check.js), the gate
   (scripts/check-sequences.mjs) and the Worker's tests all read one
   copy.

   THE TEXT  A sequence is items joined by a separator: digits with
             none ("3.14159..."), numbers and names with a space
             ("1 2 3", "hydrogen helium"). createStream builds it as far
             as it is needed; the digits of pi, e, the golden ratio and
             the square root of 2 come from src/data/digits/ (scripts/
             build-digits.mjs), handed in as they load.
   THE RULES Stop on error, always: the practice page's stop on error
             at "letter" (engine/typing-engine.js, freedom=false). A
             wrong key shows as wrong where the cursor is, and the
             cursor stays; the right key, or Backspace, clears it, and
             nothing further can be typed until then. Backspace never
             takes back a right key. A run ends on End or Escape, after
             IDLE_MS with no key, or at the sequence's end; what it keeps
             is what was right, so a finished run holds no uncorrected
             error. Sudden death: the first wrong key ends the run, which
             keeps what was right before it.
             Capitals and accents do not count, and a straight quote
             types a curly one, so the plain keys type every name.
   THE COUNT Items reached: the items typed right to their last
             character (a digit after the point is one item). Time: from
             the first key to the last right one. Corrections: the wrong
             keys, each of which had to be put right.

   Pure: no imports but the data, nothing that touches a page. */

import { ELEMENT_NAMES } from "./elements.js";
import { COUNTRY_NAMES } from "./countries.js";

/* No key for this long ends a run. */
export const IDLE_MS = 60000;
/* The digits load in chunks of this many (scripts/build-digits.mjs),
   the next when the cursor is this near the end of what is loaded. */
export const DIGIT_CHUNK = 10000;
export const LOAD_AHEAD = 1500;

export const PANGRAM = "The quick brown fox jumps over the lazy dog.";
/* The ICAO spelling alphabet, as published: Alfa and Juliett. */
export const PHONETIC = Object.freeze(["Alfa", "Bravo", "Charlie", "Delta", "Echo", "Foxtrot", "Golf", "Hotel", "India", "Juliett", "Kilo", "Lima", "Mike",
  "November", "Oscar", "Papa", "Quebec", "Romeo", "Sierra", "Tango", "Uniform", "Victor", "Whiskey", "X-ray", "Yankee", "Zulu"]);
export const ROMAN_END = 3999;

/* Roman numerals in the standard subtractive form, 1 to 3,999. */
export function roman(n) {
  if (!Number.isInteger(n) || n < 1 || n > ROMAN_END) return "";
  const parts = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let out = "";
  for (const [v, s] of parts) while (n >= v) { out += s; n -= v; }
  return out;
}

/* The rows of a layout, each left to right and then right to left: the
   three rows of letters, as engine/layouts.js LAYOUTS has them. */
export function rowItems(rows) {
  const r = Array.isArray(rows) ? rows.slice(1, 4) : [];
  return r.flatMap((s) => { const a = Array.from(String(s)); return [a.join(""), a.slice().reverse().join("")]; });
}

/* Each sequence's items, as a generator. `ctx.rows` is the layout's
   rows for the keyboard's rows. */
const GEN = {
  *count() { for (let n = 1; ; n++) yield String(n); },
  *roman() { for (let n = 1; n <= ROMAN_END; n++) yield roman(n); },
  *binary() { for (let n = 0; ; n++) yield n.toString(2); },
  *hex() { for (let n = 0; ; n++) yield n.toString(16).toUpperCase(); },
  *primes() {
    const found = [];
    for (let n = 2; ; n++) {
      let prime = true;
      for (const p of found) { if (p * p > n) break; if (n % p === 0) { prime = false; break; } }
      if (prime) { found.push(n); yield String(n); }
    }
  },
  *powers() { for (let n = 1n; ; n *= 2n) yield n.toString(); },
  *fibonacci() { let a = 1n, b = 1n; for (;;) { yield a.toString(); [a, b] = [b, a + b]; } },
  *alphabet() { yield* "abcdefghijklmnopqrstuvwxyz"; },
  *alphabetBack() { yield* "zyxwvutsrqponmlkjihgfedcba"; },
  *phonetic() { yield* PHONETIC; },
  *phoneticBack() { yield* [...PHONETIC].reverse(); },
  *rows(ctx) { yield* rowItems(ctx && ctx.rows); },
  *pangram() { yield* PANGRAM.split(" "); },
  *elements() { yield* ELEMENT_NAMES; },
  *countries() { yield* COUNTRY_NAMES; },
};

/* The sequences, in the order /modes/ and the run page list them.
     group    constants | counting | sprints
     digits   the constant whose digits are typed after `lead`
     gen      the items' generator, joined by `sep`
     shown    the text ahead shows (false: from memory, only what you typed)
     sprint   it has a finish, and is ranked by time
     partial  a sprint long enough that a run short of the finish counts
     noun     what an item is called, one and many */
const D = (id, name, constant, lead, shown) => ({ id, name, group: "constants", digits: constant, lead, sep: "", shown, noun: ["digit", "digits"] });
const L = Object.freeze;
export const SEQUENCES = L({
  pi: L(D("pi", "Pi", "pi", "3.", true)),
  "pi-memory": L(D("pi-memory", "Pi from memory", "pi", "3.", false)),
  e: L(D("e", "e", "e", "2.", true)),
  "e-memory": L(D("e-memory", "e from memory", "e", "2.", false)),
  phi: L(D("phi", "The golden ratio", "phi", "1.", true)),
  "phi-memory": L(D("phi-memory", "The golden ratio from memory", "phi", "1.", false)),
  sqrt2: L(D("sqrt2", "The square root of 2", "sqrt2", "1.", true)),
  "sqrt2-memory": L(D("sqrt2-memory", "The square root of 2 from memory", "sqrt2", "1.", false)),
  count: L({ id: "count", name: "Count up", group: "counting", gen: "count", sep: " ", shown: true, noun: ["number", "numbers"] }),
  roman: L({ id: "roman", name: "Roman numerals", group: "counting", gen: "roman", sep: " ", shown: true, noun: ["numeral", "numerals"] }),
  binary: L({ id: "binary", name: "Count in binary", group: "counting", gen: "binary", sep: " ", shown: true, noun: ["number", "numbers"] }),
  hex: L({ id: "hex", name: "Count in hexadecimal", group: "counting", gen: "hex", sep: " ", shown: true, noun: ["number", "numbers"] }),
  primes: L({ id: "primes", name: "Primes", group: "counting", gen: "primes", sep: " ", shown: true, noun: ["prime", "primes"] }),
  "primes-memory": L({ id: "primes-memory", name: "Primes from memory", group: "counting", gen: "primes", sep: " ", shown: false, noun: ["prime", "primes"] }),
  powers: L({ id: "powers", name: "Powers of two", group: "counting", gen: "powers", sep: " ", shown: true, noun: ["power", "powers"] }),
  fibonacci: L({ id: "fibonacci", name: "Fibonacci numbers", group: "counting", gen: "fibonacci", sep: " ", shown: true, noun: ["number", "numbers"] }),
  alphabet: L({ id: "alphabet", name: "The alphabet", group: "sprints", gen: "alphabet", sep: "", shown: true, sprint: true, noun: ["letter", "letters"] }),
  "alphabet-back": L({ id: "alphabet-back", name: "The alphabet backward", group: "sprints", gen: "alphabetBack", sep: "", shown: true, sprint: true, noun: ["letter", "letters"] }),
  phonetic: L({ id: "phonetic", name: "The phonetic alphabet", group: "sprints", gen: "phonetic", sep: " ", shown: true, sprint: true, noun: ["word", "words"] }),
  "phonetic-back": L({ id: "phonetic-back", name: "The phonetic alphabet backward", group: "sprints", gen: "phoneticBack", sep: " ", shown: true, sprint: true, noun: ["word", "words"] }),
  rows: L({ id: "rows", name: "The keyboard's rows", group: "sprints", gen: "rows", sep: " ", shown: true, sprint: true, layout: true, noun: ["row", "rows"] }),
  pangram: L({ id: "pangram", name: "The pangram", group: "sprints", gen: "pangram", sep: " ", shown: true, sprint: true, noun: ["word", "words"] }),
  elements: L({ id: "elements", name: "The periodic table", group: "sprints", gen: "elements", sep: " ", shown: true, sprint: true, partial: true, noun: ["element", "elements"] }),
  countries: L({ id: "countries", name: "Countries A to Z", group: "sprints", gen: "countries", sep: " ", shown: true, sprint: true, partial: true, noun: ["country", "countries"] }),
});
export const SEQUENCE_IDS = L(Object.keys(SEQUENCES));
export const GROUPS = L([
  ["constants", "Numbers that never end"],
  ["counting", "Counting"],
  ["sprints", "Sprints"],
]);
export const sequenceOf = (id) => (typeof id === "string" && Object.prototype.hasOwnProperty.call(SEQUENCES, id) ? SEQUENCES[id] : null);

/* The rule words, in an address and a best's key. */
export const RULES = L(["stop", "death"]);
export const ruleOf = (v) => (v === "death" || v === "sd" || v === "1" ? "death" : "stop");

/* The boards (accounts builds; workers/api/src/lb/sequences.ts): each
   sequence and its sudden death, this week and all time; the keyboard's
   rows on QWERTY only; and Pi Day, March 14 by UTC, for that day alone,
   kept afterward. */
const WEEK = ["week", "all"];
export const SEQ_BOARDS = L(Object.fromEntries([
  ...SEQUENCE_IDS.flatMap((s) => [[s, L({ seq: s, rule: "stop", windows: WEEK })], [`${s}-sd`, L({ seq: s, rule: "death", windows: WEEK })]]),
  ["pi-day", L({ seq: "pi", rule: "stop", windows: ["day"], piDay: true })],
]));
export const SEQ_BOARD_IDS = L(Object.keys(SEQ_BOARDS));
export const seqBoard = (id) => (typeof id === "string" && Object.prototype.hasOwnProperty.call(SEQ_BOARDS, id) ? SEQ_BOARDS[id] : null);
/* The board a run of a sequence and rule posts to, or null. The
   keyboard's rows have a board on QWERTY alone. */
export function boardOf(seq, rule, layout = "qwerty") {
  const s = sequenceOf(seq);
  if (!s || (s.layout && layout !== "qwerty")) return null;
  return ruleOf(rule) === "death" ? `${seq}-sd` : seq;
}
/* A board's name: "Pi", "Pi, sudden death", "Pi Day 2027". */
export function boardName(id, year = "") {
  const b = seqBoard(id);
  if (!b) return "";
  if (b.piDay) return `Pi Day${year ? ` ${year}` : ""}`;
  const s = SEQUENCES[b.seq];
  return b.rule === "death" ? `${s.name}, sudden death` : s.name;
}
/* Pi Day: March 14. `day` is "YYYY-MM-DD" (UTC on the boards; the
   person's own date for the home page's line). */
export const isPiDay = (day) => typeof day === "string" && /^\d{4}-03-14$/.test(day);
export const SEQ_TICKET_MS = 24 * 60 * 60 * 1000;
/* A run with fewer right keys is not posted. */
export const SEQ_MIN_KEYS = 10;

/* A personal best's key: the sequence, the rule, and for the keyboard's
   rows the layout. */
export function seqBestKey(seq, rule, layout = "") {
  const s = sequenceOf(seq);
  return [seq, ruleOf(rule), s && s.layout ? layout || "qwerty" : ""].filter(Boolean).join(":");
}
/* One number that orders bests: more items first, then the faster. */
export const bestRank = (items, ms) => (Number(items) || 0) * 1e10 - Math.min(9999999999, Math.max(0, Number(ms) || 0));

/* Two characters are the same key: capitals, accents and curly quotes
   do not count. */
const fold = (c) => String(c).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[‘’]/g, "'");
export const sameKey = (typed, want) => typed === want || (typeof want === "string" && want !== "" && fold(typed) === fold(want));

/* The text of a sequence, built as far as it is asked for.
     createStream(spec, { digits, total, rows })
       digits  the places after the point loaded so far (a digit run)
       total   how many places exist in all (the run ends there)
       rows    the layout's rows (the keyboard's rows)
     .charAt(i)    the character at i, or "" past what is built
     .text         what is built
     .ensure(n)    build until n characters, or the end
     .more(d)      a digit run: the next chunk of places
     .itemsAt(pos) the items typed right to their end at pos
     .complete     nothing more will ever come
     .loaded       a digit run: places loaded */
/** @param {any} spec @param {{ digits?: string, total?: number, rows?: string[] | null }} [opts] */
export function createStream(spec, { digits = "", total = Infinity, rows = null } = {}) {
  const s = typeof spec === "string" ? sequenceOf(spec) : spec;
  if (!s) throw new Error("no such sequence");
  if (s.digits) {
    let text = s.lead + String(digits || "");
    const st = {
      get text() { return text; },
      get loaded() { return text.length - s.lead.length; },
      get complete() { return st.loaded >= total; },
      charAt: (i) => text[i] || "",
      ensure() { return st; },
      more(d) { text += String(d || ""); return st; },
      itemsAt: (pos) => Math.max(0, Math.min(pos, text.length) - s.lead.length),
      itemCount: () => st.loaded,
      ends: null,
    };
    return st;
  }
  const it = GEN[s.gen]({ rows });
  let text = "", done = false;
  const ends = [];
  const st = {
    get text() { return text; },
    get complete() { return done; },
    ends,
    ensure(n) {
      while (!done && text.length < n) {
        const r = it.next();
        if (r.done) { done = true; break; }
        text += (ends.length ? s.sep : "") + r.value;
        ends.push(text.length);
      }
      return st;
    },
    charAt(i) { st.ensure(i + 1); return text[i] || ""; },
    more() { return st; },
    itemsAt(pos) {
      let lo = 0, hi = ends.length;
      while (lo < hi) { const m = (lo + hi) >> 1; if (ends[m] <= pos) lo = m + 1; else hi = m; }
      return lo;
    },
    /* A finite sequence's length in items, once built. */
    itemCount() { st.ensure(Infinity); return ends.length; },
  };
  /* A finite sequence is built at once: the longest is 3,999 numerals. */
  if (s.sprint || s.gen === "roman") st.ensure(Infinity);
  return st;
}

/* One run under the rules.
     createRun(stream, { death })
     .key(k, t)  a key ("\b" is Backspace) at t ms; returns
                 { right, wrong, done } for the page to paint
     .end(why)   End, Escape or idle: the run ends where it stands
     .state      { pos, held, errors, over, endedBy, wrongKey, t0, last }
     .result()   { items, chars, errors, ms, finished, endedBy } */
export function createRun(stream, { death = false } = {}) {
  const S = { pos: 0, held: null, errors: 0, over: false, endedBy: "", wrongKey: "", t0: null, last: null };
  const finish = (why) => { if (!S.over) { S.over = true; S.endedBy = why; S.held = null; } };
  const api = {
    state: S,
    key(k, t) {
      if (S.over) return { over: true };
      if (k === "\b") {
        if (S.held !== null) { S.held = null; return { cleared: true }; }
        return {};
      }
      const want = stream.charAt(S.pos);
      if (!want) return { blocked: true };
      if (S.t0 === null) S.t0 = t;
      if (sameKey(k, want)) {
        S.held = null;
        S.pos++;
        S.last = t;
        if (stream.complete && !stream.charAt(S.pos)) finish("done");
        return { right: true, done: S.over };
      }
      S.errors++;
      if (death) { S.wrongKey = k; finish("wrong"); return { wrong: true, done: true }; }
      S.held = k;
      return { wrong: true };
    },
    end(why = "end") { finish(why); },
    result() {
      return {
        items: stream.itemsAt(S.pos), chars: S.pos, errors: S.errors,
        ms: S.t0 === null || S.last === null ? 0 : Math.max(0, Math.round(S.last - S.t0)),
        finished: S.endedBy === "done", endedBy: S.endedBy || (S.over ? "end" : ""),
      };
    },
  };
  return api;
}

/* A run's keys, as the page logs them and the service reads them:
   { t: [ms since the key before, ...], k: "keys" }, "\b" for Backspace. */
export function readSeqLog(log, maxKeys = 400000) {
  if (!log || typeof log !== "object" || !Array.isArray(log.t) || typeof log.k !== "string") return null;
  const keys = Array.from(log.k);
  if (keys.length !== log.t.length || keys.length > maxKeys) return null;
  const out = [];
  let t = 0;
  for (let i = 0; i < keys.length; i++) {
    const d = log.t[i];
    if (!Number.isInteger(d) || d < 0 || d > 86400000) return null;
    t += d;
    out.push([t, keys[i]]);
  }
  return out;
}

/* Play a log on the rules: what the page shows on its card and what
   the service records, from the same keys. A gap of IDLE_MS or more
   ended the run before the key after it. */
/** @param {{ seq: string, rule?: string, events: any[], digits?: string, rows?: string[] | null }} args */
export function replaySeq({ seq, rule = "stop", events, digits = "", rows = null }) {
  const s = sequenceOf(seq);
  if (!s) return null;
  const stream = createStream(s, { digits, total: s.digits ? String(digits).length : Infinity, rows });
  const run = createRun(stream, { death: ruleOf(rule) === "death" });
  let prev = null, ignored = 0;
  for (const [t, k] of events || []) {
    if (run.state.over) { ignored++; continue; }
    if (prev !== null && t - prev >= IDLE_MS) { run.end("idle"); ignored++; continue; }
    run.key(k, t);
    prev = t;
  }
  if (!run.state.over) run.end("end");
  return { ...run.result(), ignored, state: run.state };
}

/* Speed from a result: right characters a minute, and in wpm (five a
   word), for the site's unit (util/speed-unit.js). */
export function speedOf(r) {
  const min = (Number(r && r.ms) || 0) / 60000;
  const cpm = min > 0 ? (Number(r.chars) || 0) / min : 0;
  return { cpm, wpm: cpm / 5, ipm: min > 0 ? (Number(r.items) || 0) / min : 0 };
}

/* A best's ghost: when the run had typed each step's worth of right
   characters, at most 400 points, so a long best stays small. */
export function paceOf(times) {
  const n = Array.isArray(times) ? times.length : 0;
  if (!n) return { step: 1, at: [] };
  const step = Math.max(1, Math.ceil(n / 400));
  const at = [];
  for (let i = step - 1; i < n; i += step) at.push(Math.round(times[i]));
  return { step, at };
}
/* Where the ghost is after `ms`: characters, between the points. */
export function paceCharsAt(pace, ms) {
  if (!pace || !Array.isArray(pace.at) || !pace.at.length) return 0;
  const { step, at } = pace;
  if (ms >= at[at.length - 1]) return at.length * step;
  let lo = 0, hi = at.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (at[m] < ms) lo = m + 1; else hi = m; }
  const t1 = at[lo], t0 = lo ? at[lo - 1] : 0, c0 = lo * step;
  return c0 + (t1 > t0 ? ((ms - t0) / (t1 - t0)) * step : step);
}

export default { SEQUENCES, SEQUENCE_IDS, SEQ_BOARDS, createStream, createRun, replaySeq, readSeqLog };
