/* Challenge runner — converts a challenge definition into typing-engine
   options, then evaluates the goal predicate on finish. */

import { TypingEngine } from "./typing-engine.js";
import { testText } from "./wordpicker.js";
import { randomQuote } from "./quotes.js";
import { loadLessons } from "./lesson-text.js";
import { speedBelow } from "../util/speed-unit.js";
import { belowPair } from "../util/number-look.js";

/* The word list a challenge's text is drawn from, by its source: the
   list it names, or the site's own list of numbers, punctuation or code
   (src/data/words). Null for a text that is not from a list (a quote, a
   poem, a speech, a fixed passage). The practice page loads it and
   hands it to buildSourceText as `wordlist`; scripts/check-catalog.mjs
   does the same from the files. */
export function sourceList(source, lang = "en") {
  return sourceLists(source, lang)[0] || null;
}
/* The same, as the lists to try in turn: a challenge in the language
   chosen in the test bar ("lang", "yours") takes that language's list
   of its size, else its 1,000 words, else English. */
export function sourceLists(source, lang = "en") {
  const s = source || {};
  if (s.type === "lang" || s.type === "yours") return [...new Set([`${lang}-${s.size || "1k"}`, `${lang}-1k`, `en-${s.size || "1k"}`, "en-1k"])];
  const one = legacyList(s);
  return one ? [one] : [];
}
function legacyList(s) {
  if (s.type === "wordlist") return s.id || "en-1k";
  if (s.type === "numbers") return "numbers";
  if (s.type === "punctuation") return "punctuation";
  if (s.type === "code") return s.id || "code-js";
  if (s.type === "mountain") return s.id || "en-5k";
  return null;
}

/* How many words a challenge's text holds at the start: what its card
   says for a word count, and for a timed run enough for its length at
   twice its goal (more streams in as the cursor nears the end, as in a
   timed test; streamPool below). */
export function sourceCount(challenge) {
  const c = challenge || {};
  if (c.mode === "time" && c.durationSec) {
    const wpm = (c.goal && c.goal.wpm) || 60;
    return Math.max(40, Math.min(400, Math.ceil((c.durationSec / 60) * wpm * 2)));
  }
  return c.words || (c.source && c.source.words) || 60;
}

/* The words a timed challenge streams once its first ones run low: the
   same list, or the symbols' pool. Null when the run does not stream. */
export function streamPool(challenge, wordlist) {
  const c = challenge || {};
  if (c.mode !== "time") return null;
  const src = c.source || {};
  if (src.type === "symbols") return Array.isArray(src.pool) ? src.pool : null;
  return Array.isArray(wordlist) && wordlist.length ? wordlist : null;
}

export async function buildSourceText(source, opts = {}) {
  const { wordlist, pangrams } = opts;
  const n = opts.count || source.words || 60;
  switch (source.type) {
    /* A list, shuffled and shuffled again once it runs out
       (wordpicker.js testText), so a long challenge never runs short. */
    case "wordlist":
    case "lang":
    /* Your keys: the practice page draws from the adaptive picker; with no
       picker (a gate), the list as it stands. */
    case "yours":
    case "numbers":
    case "punctuation":
    case "code":
      return testText(wordlist || [], n);
    case "symbols":
      /* Only symbols: the tokens of the site's code lists that hold no
         letter or digit (src/_data/challenges.js gathers them). */
      return testText(source.pool || [], n);
    case "quote": {
      const q = await randomQuote(source.length);
      return q ? q.text : "the quick brown fox jumps over the lazy dog";
    }
    case "pangrams": {
      const list = pangrams || ["the quick brown fox jumps over the lazy dog"];
      return list[Math.floor(Math.random() * list.length)];
    }
    case "mountain": {
      /* Three parts, each harder: words 1 to 200 of the 5,000-word
         list, then 201 to 1,000, then 1,001 to 5,000. */
      const list = wordlist || [];
      const parts = [[0, 200, 0.25], [200, 1000, 0.375], [1000, 5000, 0.375]];
      return parts.map(([a, b, share]) => testText(list.slice(a, b), Math.round(n * share))).filter(Boolean).join(" ");
    }
    case "poetry": {
      // A public-domain poem, one paragraph block per line so the
      // line breaks the blurb promises are visible on the surface.
      try {
        const res = await fetch("/data/poetry.json", { cache: "default" });
        const poems = res.ok ? await res.json() : [];
        const pool = poems.filter((p) => p && p.text && p.text.length >= 120 && p.text.length <= 900);
        const poem = (pool.length ? pool : poems)[Math.floor(Math.random() * Math.max(1, (pool.length ? pool : poems).length))];
        if (poem && poem.text) {
          const lines = String(poem.text).replace(/\r\n?/g, "\n").split("\n").map((l) => l.trim()).filter(Boolean);
          if (lines.length > 1) return lines;
          return lines[0] || "the quick brown fox jumps over the lazy dog";
        }
      } catch {}
      return "the quick brown fox jumps over the lazy dog";
    }
    case "speech": {
      // The curriculum's speech excerpts (Lincoln, Douglass, Churchill,
      // ...) are literal lessons tagged "speech"; borrow one at random.
      try {
        const lessons = await loadLessons();
        const pool = lessons.filter((l) => l && l.source === "literal" && Array.isArray(l.tags) && l.tags.includes("speech") && l.text);
        const pick = pool[Math.floor(Math.random() * pool.length)];
        if (pick) return String(pick.text).trim();
      } catch {}
      return "the quick brown fox jumps over the lazy dog";
    }
    case "literal": {
      // A fixed passage declared on the challenge itself (alphabet
      // sprints). Without this case they fell through to the pangram.
      return String(source.text || "").trim() || "the quick brown fox jumps over the lazy dog";
    }
    default: return "the quick brown fox jumps over the lazy dog";
  }
}

/* The rules a challenge declares, as engine options.

   A challenge's blurb can promise a way of typing ("cursor halts on
   every wrong key", "you can't fix mistakes", "only the second half
   counts"). Until this existed those were words on a card: the run
   used whatever the profile had set. The practice page now lays the
   returned options OVER the profile's when it builds the engine, so a
   challenge runs under its own rules whatever is in Settings.

   Returns {} for a challenge with no rules. `scoreFrom` becomes the
   engine's splitAt; evaluateGoal below scores result.afterSplit. */
export function challengeRules(challenge) {
  const c = challenge || {};
  const r = c.rules || {};
  const out = {};
  if (r.stopOnError === "letter" || r.stopOnError === "word") out.stopOnError = r.stopOnError;
  else if (c.stopOnError === true) out.stopOnError = "letter";
  if (r.confidenceMode === "on" || r.confidenceMode === "max") out.confidenceMode = r.confidenceMode;
  if (r.forgiveErrors === false) out.forgiveErrors = false;
  if (r.scoreFrom > 0 && r.scoreFrom < 1) out.splitAt = r.scoreFrom;
  return out;
}

/* `unit`, the person's speed unit (util/speed-unit.js): a reason is
   written in it, compared there, rounded down, and given a decimal
   where the two whole numbers would read the same, so it never says
   "60 wpm, below the 60 wpm goal" (release 241). */
export function evaluateGoal(goal, result, rules, unit = "wpm") {
  /* A failed run (difficulty, a minimum) clears nothing, goal or no
     goal. Nor does a run flagged as faster than a person types, one
     typed with test modifiers, or one an assist helped (a challenge
     turns the assists off, so this is a run from before that). */
  if (result && result.failed) return { passed: false, reasons: ["the run failed"] };
  if (result && result.suspect) return { passed: false, reasons: ["the run was flagged as faster than a person types, so it clears nothing"] };
  if (result && result.mods) return { passed: false, reasons: ["test modifiers were on, so the run clears nothing"] };
  if (result && result.rule === "assisted") return { passed: false, reasons: ["an assist was on, so the run clears nothing"] };
  if (!goal) return { passed: false, reasons: ["this challenge has no goal"] };
  const reasons = [];
  let passed = true;
  /* scoreFrom: judge the part of the run after the split. A run that
     never reached the split has no second half and cannot pass. */
  if (rules && rules.scoreFrom) {
    const s = result.afterSplit;
    if (!s) return { passed: false, reasons: ["the run ended before the scored part began"] };
    result = Object.assign({}, result, { wpm: s.wpm, accuracy: s.accuracy });
  }
  /* The run's exact speed where it has one (the practice page keeps it
     beside the record's tenth), the speed its card shows (release 257),
     so a run shown under the goal never passes it. */
  const wpm = !(rules && rules.scoreFrom) && Number.isFinite(result._wpmExact) ? result._wpmExact : result.wpm;
  if (goal.wpm != null && wpm < goal.wpm) { passed = false; const [v, g] = speedBelow(wpm, goal.wpm, unit); reasons.push(`${v}, below the ${g} goal`); }
  if (goal.acc != null && result.accuracy < goal.acc) { passed = false; const [v, g] = belowPair(result.accuracy, goal.acc, 0); reasons.push(`${v}% accuracy, below ${g}%`); }
  if (goal.consistency != null) {
    /* A run with fewer than two finished words has no consistency, and
       so does not reach a consistency goal. */
    if (result.consistency == null || !Number.isFinite(Number(result.consistency))) { passed = false; reasons.push(`no consistency, which needs two finished words`); }
    else if (result.consistency < goal.consistency) { passed = false; const [v, g] = belowPair(result.consistency, goal.consistency, 0); reasons.push(`${v}% consistency, below ${g}%`); }
  }
  return { passed, reasons };
}

/* A drill is done when a fair run of it is typed at 95% accuracy or
   better over at least 20 keys, with no speed asked (the owner's
   decision of 8 November 2026). A failed, flagged, assisted or modified
   run does not count. */
export const DRILL_DONE = { acc: 95, keys: 20 };
export function drillOutcome(result) {
  const r = result || {};
  if (r.failed) return { done: false, reasons: ["the run failed"] };
  if (r.suspect) return { done: false, reasons: ["the run was flagged as faster than a person types"] };
  if (r.mods) return { done: false, reasons: ["test modifiers were on"] };
  if (r.rule === "assisted") return { done: false, reasons: ["an assist was on"] };
  const reasons = [];
  if ((Number(r.chars) || 0) < DRILL_DONE.keys) reasons.push(`${Number(r.chars) || 0} keys typed, fewer than ${DRILL_DONE.keys}`);
  if ((Number(r.accuracy) || 0) < DRILL_DONE.acc) { const [v, g] = belowPair(Number(r.accuracy) || 0, DRILL_DONE.acc, 0); reasons.push(`${v}% accuracy, below ${g}%`); }
  return { done: reasons.length === 0, reasons };
}
/* The same rule over a run in history (its acc and chars as stored). */
export const drillRunDone = (s) => !!s && !s.suspect && !s.mods && s.rule !== "assisted" && (Number(s.acc) || 0) >= DRILL_DONE.acc && (Number(s.chars) || 0) >= DRILL_DONE.keys;
