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

/* The letter block: the first ten keys of the top, home and bottom
   rows, where the fingers rest and reach. */
const BLOCK = [1, 2, 3].flatMap((r) => ROW_CODES[r].slice(0, 10).map((code, col) => ({ code, row: r, col })));
const FINGER_IDS = ["l-pinky", "l-ring", "l-middle", "l-index", "r-index", "r-middle", "r-ring", "r-pinky"];

/* The positional drills, by id: which keys of the letter block each
   names. `shift` adds the keys' shifted characters (the finger drills
   type capitals too, as they always did). */
export const POSITIONAL = {
  "home-row": { name: "Home row", keys: (k) => k.row === 2 },
  "top-row": { name: "Top row", keys: (k) => k.row === 1 },
  "bottom-row": { name: "Bottom row", keys: (k) => k.row === 3 },
  "left-hand": { name: "Left hand", keys: (k) => k.finger >= 1 && k.finger <= 4 },
  "right-hand": { name: "Right hand", keys: (k) => k.finger >= 5 && k.finger <= 8 },
  ...Object.fromEntries(FINGER_IDS.map((f, i) => [`finger-${f}`, { finger: i + 1, shift: true, keys: (k) => k.finger === i + 1 }])),
};
export const isPositional = (id) => Object.hasOwn(POSITIONAL, String(id || ""));

/* The keys of a positional drill on a layout: each as { code, base,
   shift, row, finger }, in board order. A dead key (an accent that
   waits for the next letter) is left out: it types nothing by itself. */
export function positionalKeys(id, layoutId = "qwerty") {
  const def = POSITIONAL[id];
  if (!def) return [];
  const lay = getLayout(layoutId) || getLayout("qwerty");
  const dead = new Set(Array.from(lay.dead || ""));
  const out = [];
  for (const b of BLOCK) {
    const k = lay.codes[b.code];
    if (!k) continue;
    const key = { code: b.code, base: k.base, shift: k.shift, row: b.row, finger: k.finger };
    if (!def.keys(key)) continue;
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
  if (def && def.shift) for (const k of keys) if (k.shift && k.shift !== k.base && !dead.has(k.shift) && k.shift.trim()) chars.push(k.shift);
  return [...new Set(chars)];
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
export function keysText(chars, words, { n = 40, rng = Math.random, enough = 12 } = {}) {
  const set = new Set(chars);
  const lower = chars.filter((c) => c.toLowerCase() === c);
  const upper = chars.filter((c) => c.toLowerCase() !== c);
  const base = lower.length ? lower : chars;
  const pool = [...new Set((words || []).map((w) => String(w)).filter((w) => w.length >= 2 && Array.from(w).every((c) => set.has(c))))];
  const items = [];
  if (pool.length >= enough) {
    const round = [];
    while (items.length < Math.round(n * 0.75)) {
      if (!round.length) round.push(...shuffled(pool, rng));
      items.push(round.pop());
    }
  }
  const group = () => {
    const len = 2 + Math.floor(rng() * 4);
    let g = "";
    while (Array.from(g).length < len) {
      const c = pick(base, rng);
      const a = Array.from(g);
      if (a.length >= 2 && a[a.length - 1] === c && a[a.length - 2] === c) continue;
      g += c;
      if (base.length === 1 && a.length >= 1) break;
    }
    if (upper.length && rng() < 0.25) g = pick(upper, rng) + Array.from(g).slice(1).join("");
    return g;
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
  return keysText(positionalChars(id, layoutId), words, opts);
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
      blurb: `Type for ${timeText(secs)} at ${wpm} wpm or faster with ${cons}% consistency: an even speed, second by second.` });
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
      rules: { scoreFrom: 0.5 }, blurb: `Type for ${timeText(mins * 60)}; only the second half counts. ${wpm} wpm at 96% to clear it.` });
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
