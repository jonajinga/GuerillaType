/* What a test is, and when a run may set a personal best (the owner's
   decisions of 1 November 2026, plans/options.md section 7, and
   notes/test-mode-proposal.md section 4.3).

   A TEST is a timed, word or quote run from the mode bar, with a setup
   fixed before the first key. Everything else is practice: zen,
   adaptive, lessons, drills, challenges, books, your texts, poems,
   idioms, parables, Practice my mistakes and slow words, a ranked run
   (which has its own board) and "Type this test" from a link. Practice
   is saved and counts for stats, XP and streaks as before; it never
   sets a test best, and it never fails for a test's difficulty or
   minimums unless the person adds its kind (see "Where the fail rules
   apply", below).

   A test sets a best only when every one of these holds:

     - it reached its own end (the bell, the last word, the end of the
       quote), not Esc or End test;
     - it is at least 15 seconds or 10 words long (a quote, any length);
     - it was not paused;
     - for a timed test, a key was pressed in its last 5 seconds;
     - it is not a Repeat of the words just typed;
     - no test modifier changed it (engine/modifiers.js).

   A run that fails one is still saved (a run ended early, as before,
   once it has 20 keystrokes and 5 seconds) and carries the reason, so
   the results card and the stats page can say why it set no best.

   Pure: a result in, a code out. No storage, no page. The recorder
   (session-recorder.js) asks it for every run, the results card asks
   it what to say, and the gates read it directly. */

import { noteForCode } from "./modifiers.js";

/* The three kinds of run that are tests. */
/* Dialogue (release 82) and Dictionary (release 90) are tests as a
   quote is: a passage or an entry of a chosen
   length, its best kept by the length of the passage typed. */
export const TEST_MODES = new Set(["time", "words", "quote", "dialogue", "dictionary"]);
/* The tests whose text is their own, with no word list and no extras. */
const OWN_TEXT = new Set(["quote", "dialogue", "dictionary"]);

/* The shortest test that sets a best: the same minimum a run needs to
   count toward a mission or an achievement, kept once in
   engine/run-counts.js (small, so the Depot and the Worker load it
   without this file) so the three never drift apart. */
export { MIN_SECONDS as MIN_BEST_SECONDS, MIN_WORDS as MIN_BEST_WORDS } from "./run-counts.js";
import { MIN_SECONDS as MIN_BEST_SECONDS, MIN_WORDS as MIN_BEST_WORDS } from "./run-counts.js";
/* A timed test whose last 5 seconds had no key in them was left to the
   clock, and is no measure of anything. */
export const IDLE_END_MS = 5000;

/* Why a run set no best. The first three say it was not a test at all;
   "modified" says a modifier changed it (the owner's decision of 1
   November 2026, plans/options.md section 2); the rest say which rule a
   test broke, in the order they are checked. */
export const NO_BEST_REASONS = ["practice", "ranked", "link", "modified", "short", "early", "paused", "idle", "repeat"];

export function wordCount(target) {
  const t = Array.isArray(target) ? target.join(" ") : String(target || "");
  return t.split(/\s+/).filter(Boolean).length;
}

/* The reason a finished run sets no best, or null when it may set one.

   `result` is what the engine hands the page (mode, duration, target,
   stopped, paused, idleEndMs), with `context` added by the page:
   "practice", "ranked", "link" or "repeat" for a run that came from one
   of those, and nothing for a test chosen in the mode bar; and `mods`,
   the code of the modifiers it was typed under (engine/modifiers.js),
   when there were any.

   The order matters only for what the card says. A setup shorter than
   the floor comes before an early end, because finishing it would not
   help; an early end comes before a pause, because it is the plainer
   fact; a repeat comes last, because a new test is the cure for it. */
export function noBestReason(result) {
  const r = result || {};
  if (!TEST_MODES.has(r.mode)) return "practice";
  const ctx = r.context || null;
  if (ctx === "practice" || ctx === "ranked" || ctx === "link") return ctx;
  /* A modifier makes a different test (backward words, a mirrored
     line), so no best of the plain setup can come from it. */
  if (typeof r.mods === "string" && r.mods) return "modified";
  if (r.mode === "time" && !(Number(r.duration) >= MIN_BEST_SECONDS)) return "short";
  if (r.mode === "words" && wordCount(r.target) < MIN_BEST_WORDS) return "short";
  if (r.stopped) return "early";
  if (r.paused) return "paused";
  if (r.mode === "time" && Number(r.idleEndMs) >= IDLE_END_MS) return "idle";
  if (ctx === "repeat") return "repeat";
  return null;
}

/* What the results card says in place of "Saved to this profile" when a
   test set no best: what happened, then what to do to set one. Null for
   a run that was not a test, which keeps the card's own words. */
export function noBestText(code, result) {
  const r = result || {};
  switch (code) {
    case "modified":
      return "A run with modifiers sets no best. Turn the modifiers off to set one.";
    case "short":
      return r.mode === "words"
        ? `Fewer than ${MIN_BEST_WORDS} words, so this run sets no best. Choose ${MIN_BEST_WORDS} words or more to set one.`
        : `Shorter than ${MIN_BEST_SECONDS} seconds, so this run sets no best. Choose ${MIN_BEST_SECONDS} seconds or more to set one.`;
    case "early":
      return "Ended early, so this run sets no best. Finish a test to set one.";
    case "paused":
      return "Paused, so this run sets no best. Type a test from start to end without a pause to set one.";
    case "idle": {
      const s = Math.max(Math.round(IDLE_END_MS / 1000), Math.floor((Number(r.idleEndMs) || 0) / 1000));
      return `No key in the last ${s} seconds, so this run sets no best. Keep typing to the end of a test to set one.`;
    }
    case "repeat":
      /* A quote's own best still counts on a Repeat (quoteBestKey). */
      return r.mode === "quote"
        ? "The same quote again, so this run sets no best for its length. It still counts for this quote's own best."
        : "The same words again, so this run sets no best. Start a new test to set one.";
    default:
      return null;
  }
}

/* ── The setup, recorded with every run and said in words ────────────
   A test's setup is its kind and length, its word list, its extras
   (punctuation and numbers), its rules and the keyboard layout. The
   list and the layout were always stored with a run; the extras and
   the rules are stored from now on (session-recorder.js: `extras`, a
   code, and `rule`, a word). */

/* The four assists. Any of them makes a run "assisted": each can only
   make a test easier, and an assisted test keeps bests of its own. There
   was a fifth, Space skips words: since typing lines up at each space
   (engine/word-line.js) every test does what it did, so it helps no one
   more than another. Its preference stays in old profiles and is not read. */
export const ASSISTS = ["forgiveErrors", "ignoreCapitalization", "skipPunctuation", "lazyMode"];

/* The rule level, one word (the owner's decision of 1 November 2026):
   "assisted" when any assist is on; otherwise "expert" or "master" by
   difficulty; otherwise "strict" under Opposite-hand Shift; otherwise
   "standard". `cfg` is the run's settings, the shape testConfig() and
   the practice page's runConfig() give.

   Opposite-hand Shift (plans/options.md, sections 6 and 12) only ever
   makes a test harder: a capital typed with the wrong Shift is a wrong
   key. So it is a level of its own, "strict", with bests of its own,
   as expert and master have, and a best set under it is never compared
   with a standard one. Under expert or master it adds no level, since
   there a wrong Shift is a wrong key like any other and fails the test
   the same way; with an assist on the test is assisted, as every
   assisted test is, whatever else is on. Delete on error and Stop on
   error change how a mistake is put right, not what counts as one, so
   neither changes the level. */
export const RULE_WORDS = ["standard", "assisted", "expert", "master", "strict"];
export function ruleWord(cfg) {
  const c = cfg || {};
  if (ASSISTS.some((k) => !!c[k])) return "assisted";
  if (c.difficulty === "expert" || c.difficulty === "master") return c.difficulty;
  if (c.oppositeShift && !c.ignoreCapitalization) return "strict";
  return "standard";
}

/* The five levels as one choice (plans/quiet.md, S7): Test rules beside
   a test offers them in this order, and choosing one sets the rules
   behind it. `note` is the one line the dialog shows for the level in
   force. levelRules(level) is what a level writes: every assist off,
   Opposite-hand Shift on for strict alone, and the difficulty. Assisted
   writes nothing: it is any assist on, and which assist is the
   person's to choose, in Settings (null). */
export const RULE_LEVELS = [
  { id: "standard", name: "Standard", note: "No assists, at Normal difficulty." },
  { id: "assisted", name: "Assisted", note: "One assist or more is on." },
  { id: "strict", name: "Strict", note: "A capital counts only with the Shift on the other hand." },
  { id: "expert", name: "Expert", note: "A word left with a mistake fails the test." },
  { id: "master", name: "Master", note: "The first wrong key fails the test." },
];
export function levelRules(level) {
  if (level === "assisted" || !RULE_LEVELS.some((l) => l.id === level)) return null;
  const out = {};
  for (const k of ASSISTS) out[k] = false;
  out.oppositeShift = level === "strict";
  out.difficulty = level === "expert" || level === "master" ? level : "normal";
  return out;
}

/* ── Where the fail rules apply ──────────────────────────────────────
   The owner's decision of 2 November 2026: difficulty (expert, master)
   and the three minimums (speed, accuracy, burst) apply to tests, and
   to the kinds of practice a person adds, in Test rules or in Settings.
   They are kept in preferences.failRulesAlso, a map of switches by
   group like auto-advance's, empty at first. A lesson, a drill or a
   book page with no switch on runs at normal difficulty with no
   minimum, whatever a test is set to.

   Everything else in Test rules (the assists, stop on error, backspace,
   strict space, blind mode, how typos show) applies to practice as it
   does to tests, as it always did: it says how the person likes to type. A challenge is
   judged by the rules it declares and its goal, and a ranked run by the
   board's fixed settings, so neither takes these.

   The groups follow how the practice page tells runs apart (practice-
   boot.js, ruleScope; share/ghost.js for Type this test). `label` is
   what the switch says; `noun` is the group inside a sentence. */
export const FAIL_RULES = ["difficulty", "minWpm", "minAcc", "minBurst"];
export const RULE_GROUPS = [
  { id: "lessons", label: "Lessons", noun: "lessons" },
  { id: "drills", label: "Drills", noun: "drills" },
  { id: "texts", label: "Books, poems, idioms, parables and your texts", noun: "books, poems, idioms, parables and your texts" },
  { id: "zen", label: "Zen, adaptive and letters", noun: "zen, adaptive and letter practice" },
  { id: "mistakes", label: "Practice my mistakes and slow words", noun: "Practice my mistakes and slow words" },
  { id: "shared", label: "Type this test, on a shared run's page", noun: "Type this test" },
];
export const RULE_GROUP_IDS = RULE_GROUPS.map((g) => g.id);

/* The groups switched on, as a clean map: known groups only, and only
   the ones that are on. Anything else a profile holds reads as off. */
export function failRulesAlso(v) {
  const out = {};
  if (!v || typeof v !== "object" || Array.isArray(v)) return out;
  for (const id of RULE_GROUP_IDS) if (v[id] === true) out[id] = true;
  return out;
}

/* Do the fail rules apply to a run? `scope` is "test" for a test, a
   group id for practice, or null for a challenge or a ranked run. */
export function failRulesApply(scope, also) {
  if (scope === "test") return true;
  return RULE_GROUP_IDS.includes(scope) && failRulesAlso(also)[scope] === true;
}

/* A run's settings (the shape testConfig() gives) with the fail rules
   set to normal and off where they do not apply. The rest is kept. */
export function scopeRules(cfg, scope, also) {
  const out = { ...(cfg || {}) };
  if (!failRulesApply(scope, also)) Object.assign(out, { difficulty: "normal", minWpm: 0, minAcc: 0, minBurst: 0 });
  return out;
}

/* The group in a sentence, for a run failed under rules it was added
   to: "lessons", "zen, adaptive and letter practice". */
export function ruleGroupNoun(scope) {
  const g = RULE_GROUPS.find((x) => x.id === scope);
  return g ? g.noun : "";
}

/* The extras as stored: "p", "n", "pn", or "" for neither, and "b"
   after them for an English list in British spelling (Settings >
   Typing test > British spelling). British spelling changes the words
   a test is made of (colour is a letter longer than color, travelled
   has two l's), so it is part of the setup the way punctuation is, and
   a test in British spelling keeps bests of its own. */
export function extrasCode(x) {
  const e = x || {};
  return `${e.punctuation ? "p" : ""}${e.numbers ? "n" : ""}${e.british ? "b" : ""}`;
}
export function extrasWords(code) {
  const c = String(code || "");
  const p = c.includes("p"), n = c.includes("n"), b = c.includes("b");
  const extra = p && n ? "punctuation and numbers" : p ? "punctuation" : n ? "numbers" : "";
  return [b ? "British spelling" : "", extra].filter(Boolean).join(" · ");
}

const count = (n) => Number(n).toLocaleString("en-US");
/* A test's length in words: "60 seconds", "25 words", "medium quote". */
export function lengthWords(mode, length) {
  const n = Number(length);
  if (mode === "time") return n === 1 ? "1 second" : `${count(n)} seconds`;
  if (mode === "words") return n === 1 ? "1 word" : `${count(n)} words`;
  if (mode === "quote") return `${String(length || "any").replace("-", " ")} quote`;
  if (mode === "dialogue") return `${String(length || "any")} dialogue`;
  if (mode === "dictionary") return `${String(length || "any")} definition`;
  return "";
}

/* A setup in words, the way the results card and the stats page say
   it: "60 seconds · English 1k · punctuation · assisted". The rules
   are said only when they are not standard, and the layout only when
   asked for (opts.layout), so the common case stays short. `listName`
   and `layoutName` turn ids into names where the page has them. */
export function setupWords(s, opts = {}) {
  const setup = s || {};
  const parts = [lengthWords(setup.mode, setup.length)];
  if (!OWN_TEXT.has(setup.mode) && setup.list) parts.push(opts.listName ? opts.listName(setup.list) : setup.list);
  parts.push(extrasWords(setup.extras));
  if (setup.rule && setup.rule !== "standard") parts.push(setup.rule);
  if (opts.layout && setup.layout) parts.push(opts.layoutName ? opts.layoutName(setup.layout) : setup.layout);
  const text = parts.filter(Boolean).join(" · ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/* The extras and rules of a stored run, for a table: "punctuation ·
   assisted", or "standard" when there is nothing more to say; and its
   modifiers when it had any: "punctuation · with backward, mirrored".
   A run recorded before these were kept has no `rule`, and gets "". */
export function setupNote(run) {
  const r = run || {};
  if (typeof r.rule !== "string" || !r.rule) return "";
  const parts = [extrasWords(r.extras)];
  if (r.rule !== "standard") parts.push(r.rule);
  if (typeof r.mods === "string" && r.mods) parts.push(noteForCode(r.mods));
  return parts.filter(Boolean).join(" · ") || "standard";
}

/* ── Personal bests, one per setup ───────────────────────────────────
   profile.testBests holds the best counted test for each setup, under
   a key that names it whole: kind and length, word list, extras, rule
   level and keyboard layout (the owner's decisions of 1 November 2026:
   every rule level and every layout keeps its own bests). A quote's
   text is not drawn from a list and has no extras, so those two parts
   are "-" for it:

     time:60|en-1k|-|standard|qwerty
     words:25|en-5k|pn|assisted|colemak
     quote:short|-|-|standard|qwerty

   Each value is the whole run that set it, { wpm, acc, raw, cons, at,
   id }, never the best of each number glued together; sync keeps the
   faster record per key, and a tie stays with the earlier run. */
export const QUOTE_LENGTHS = ["short", "medium", "long", "very-long"];

export function testKey(setup) {
  const s = setup || {};
  if (!TEST_MODES.has(s.mode) || s.length == null || s.length === "") return null;
  const quote = OWN_TEXT.has(s.mode);
  return [
    `${s.mode}:${s.length}`,
    quote ? "-" : (s.list || "-"),
    quote ? "-" : (s.extras || "-"),
    RULE_WORDS.includes(s.rule) ? s.rule : "standard",
    s.layout || "qwerty",
  ].join("|");
}

export function parseTestKey(key) {
  const parts = String(key || "").split("|");
  if (parts.length !== 5) return null;
  const [kindLength, list, extras, rule, layout] = parts;
  const at = kindLength.indexOf(":");
  const mode = kindLength.slice(0, at);
  const length = kindLength.slice(at + 1);
  if (at < 1 || !TEST_MODES.has(mode) || !length) return null;
  return {
    mode,
    length: OWN_TEXT.has(mode) ? length : Number(length),
    list: list === "-" ? "" : list,
    extras: extras === "-" ? "" : extras,
    rule,
    layout,
  };
}

/* The fastest best of each kind of test, from profile.testBests: one for
   each "time:60" or "words:25", the faster of that kind's setups (word
   list, extras, layout), leaving out assisted runs, whose assists make a
   test easier, and quotes, whose best is about a text. A tie stays with
   the earlier run. Sorted as a reader looks for them: the standard
   lengths first (15, 30, 60 and 120 seconds, then 10, 25, 50 and 100
   words), then any other in key order. The public summary
   (public-summary.js) and the room's shelf (quarters-state.js) both
   read it, so what a person's profile and their quarters say of their
   bests is the same. Returns [{ key, mode, length, wpm, acc, at }]. */
const KIND_ORDER = ["time:15", "time:30", "time:60", "time:120", "words:10", "words:25", "words:50", "words:100"];
const KIND_KEY = /^(time|words):\d{1,4}$/;
export function kindOrder(a, b) {
  const ia = KIND_ORDER.indexOf(a), ib = KIND_ORDER.indexOf(b);
  if (ia !== ib) return (ia < 0 ? 1e9 : ia) - (ib < 0 ? 1e9 : ib);
  return a < b ? -1 : a > b ? 1 : 0;
}
export function kindBests(testBests) {
  const tb = testBests && typeof testBests === "object" ? testBests : {};
  const best = {};
  for (const [key, rec] of Object.entries(tb)) {
    const setup = parseTestKey(key);
    if (!setup || (setup.mode !== "time" && setup.mode !== "words") || setup.rule === "assisted") continue;
    if (!rec || typeof rec !== "object" || !Number.isFinite(Number(rec.wpm))) continue;
    const k = `${setup.mode}:${setup.length}`;
    const cur = best[k];
    if (!cur || Number(rec.wpm) > Number(cur.rec.wpm) || (Number(rec.wpm) === Number(cur.rec.wpm) && String(rec.at || "") < String(cur.rec.at || ""))) best[k] = { rec, setup };
  }
  return Object.keys(best).filter((k) => KIND_KEY.test(k)).sort(kindOrder).map((key) => ({ key, mode: best[key].setup.mode, length: best[key].setup.length, wpm: Number(best[key].rec.wpm), acc: best[key].rec.acc, at: String(best[key].rec.at || "") }));
}

/* The setup of a stored run, as the key above needs it, or null when
   the run is not a test or its length is not known. A run recorded
   before setups were kept has no `rule`; it is read as standard here,
   but such a run never reaches testBests (the recorder only files a
   run it has just written, and History leaves them out). */
export function setupOfRun(run) {
  const r = run || {};
  if (!TEST_MODES.has(r.mode)) return null;
  let length = null;
  if (r.mode === "time") length = Number(r.duration) > 0 ? Number(r.duration) : null;
  else if (r.mode === "words") {
    const m = /^w:(\d+)$/.exec(r.len || "");
    length = m ? Number(m[1]) : (r.link && Number(r.link.words) > 0 ? Number(r.link.words) : null);
  } else {
    /* "q:long", "g:long" for a dialogue passage, "e:long" for a
       dictionary entry (release 90). */
    const m = (r.mode === "dialogue" ? /^g:([a-z]+)$/ : r.mode === "dictionary" ? /^e:([a-z]+)$/ : /^q:([a-z]+)$/).exec(r.len || "");
    length = m ? m[1] : null;
  }
  if (length == null) return null;
  return {
    mode: r.mode,
    length,
    list: OWN_TEXT.has(r.mode) ? "" : (r.lang || ""),
    extras: OWN_TEXT.has(r.mode) ? "" : (r.extras || ""),
    rule: RULE_WORDS.includes(r.rule) ? r.rule : "standard",
    layout: r.layout || "qwerty",
  };
}

/* The lifetime best: the fastest counted test of any setup, and the
   best accuracy of a counted test. Kept in lifetime under names of
   their own (bestTestWpm, bestTestAcc), so nothing an older build
   writes (it wrote bestWpm and bestAccuracy from any run) can stand in
   for them. */
export function lifetimeBest(profile) {
  const lt = (profile && profile.lifetime) || {};
  return { wpm: Number(lt.bestTestWpm) || 0, acc: Number(lt.bestTestAcc) || 0 };
}

/* ── A best for each quote ───────────────────────────────────────────
   A quote test keeps two bests (the owner's decision of 1 November
   2026): its length's, under testKey() above ("quote:short|..."), and
   the quote's own, under quoteBestKey() here, in the same
   profile.testBests and synced the same way, by the faster whole run
   per key:

     qid:<quote id>|<rule level>|<keyboard layout>

   A Repeat sets no length best, because the words are no longer fresh,
   but it may still set the quote's own best: typing the same quote
   faster is the point of a best for one quote. Everything else that
   stops a quote test counting (an early end, a pause, a challenge, a
   link) stops this one too. The record carries the quote's first words
   and its author, public text both, so the stats page can name it
   without the quotes file. */
export function quoteBestKey(q) {
  const x = q || {};
  const id = typeof x.id === "string" ? x.id : "";
  if (!id || id.length > 80 || /[|\s]/.test(id)) return null;
  return `qid:${id}|${RULE_WORDS.includes(x.rule) ? x.rule : "standard"}|${x.layout || "qwerty"}`;
}
export function parseQuoteKey(key) {
  const m = /^qid:([^|\s]{1,80})\|([a-z]+)\|([^|]+)$/.exec(String(key || ""));
  return m ? { id: m[1], rule: m[2], layout: m[3] } : null;
}
/* May this finished quote run set its quote's own best? A counted quote
   test, or one whose only fault is being a Repeat. */
export function countsForQuoteBest(result, noBest) {
  const r = result || {};
  return r.mode === "quote" && !r.suspect && (!noBest || noBest === "repeat");
}
/* The first words of a quote, to name its best: up to six words, with
   "..." when there is more. */
export function quoteOpening(text, words = 6) {
  const all = String(Array.isArray(text) ? text.join(" ") : text || "").trim().split(/\s+/).filter(Boolean);
  if (!all.length) return "";
  return all.length > words ? `${all.slice(0, words).join(" ")}...` : all.join(" ");
}
/* A quote's best in words: "Life is what happens..." · John Lennon,
   then the rules and layout as setupWords() says them. */
export function quoteBestWords(rec, setup, opts = {}) {
  const r = rec || {};
  const s = setup || {};
  const parts = [r.t ? `"${r.t}"` : "A quote", typeof r.by === "string" && r.by ? r.by : ""];
  if (s.rule && s.rule !== "standard") parts.push(s.rule);
  if (opts.layout && s.layout) parts.push(opts.layoutName ? opts.layoutName(s.layout) : s.layout);
  return parts.filter(Boolean).join(" · ");
}
