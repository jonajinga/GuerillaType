/* Challenge runner — converts a challenge definition into typing-engine
   options, then evaluates the goal predicate on finish. */

import { TypingEngine } from "./typing-engine.js";
import { uniformText } from "./wordpicker.js";
import { loadQuotes, pickQuote } from "./quotes.js";
import { loadLessons } from "./lesson-text.js";

export async function buildSourceText(source, opts = {}) {
  const { wordlist, pangrams, numbers } = opts;
  switch (source.type) {
    case "wordlist": {
      const list = wordlist || [];
      return uniformText(list, source.words || 60);
    }
    case "quote": {
      const quotes = await loadQuotes();
      const q = pickQuote(quotes, source.length);
      return q ? q.text : "the quick brown fox jumps over the lazy dog";
    }
    case "pangrams": {
      const list = pangrams || ["the quick brown fox jumps over the lazy dog"];
      return list[Math.floor(Math.random() * list.length)];
    }
    case "numbers": {
      const list = numbers || Array.from({ length: 100 }, (_, i) => String(i + 1));
      return uniformText(list, 50);
    }
    case "punctuation": {
      const list = ["it's", "well-being", "don't", "isn't", "they're", "we're", "couldn't", "shouldn't", "you'll", "rock-solid"];
      return uniformText(list, 30);
    }
    case "code": {
      const list = ["function", "const", "let", "return", "if", "else", "for", "while", "import", "export", "await", "async", "class", "this", "=>", "===", "!==", "&&", "||"];
      return uniformText(list, 30);
    }
    case "mountain": {
      // Escalating tier: easy → medium → hard
      const easy = wordlist?.slice(0, 200) || [];
      const med = wordlist?.slice(200, 1000) || [];
      const hard = wordlist?.slice(1000) || [];
      return [
        uniformText(easy, 20),
        uniformText(med, 30),
        uniformText(hard, 30),
      ].join(" ");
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

export function evaluateGoal(goal, result, rules) {
  /* A failed run (difficulty, a minimum) clears nothing, goal or no
     goal. */
  if (result && result.failed) return { passed: false, reasons: ["the run failed"] };
  if (!goal) return { passed: true, reasons: [] };
  const reasons = [];
  let passed = true;
  /* scoreFrom: judge the part of the run after the split. A run that
     never reached the split has no second half and cannot pass. */
  if (rules && rules.scoreFrom) {
    const s = result.afterSplit;
    if (!s) return { passed: false, reasons: ["the run ended before the scored part began"] };
    result = Object.assign({}, result, { wpm: s.wpm, accuracy: s.accuracy });
  }
  if (goal.wpm != null && result.wpm < goal.wpm) { passed = false; reasons.push(`${Math.round(result.wpm)} wpm, below the ${goal.wpm} wpm goal`); }
  if (goal.acc != null && result.accuracy < goal.acc) { passed = false; reasons.push(`${Math.round(result.accuracy)}% accuracy, below ${goal.acc}%`); }
  if (goal.consistency != null && result.consistency < goal.consistency) { passed = false; reasons.push(`${Math.round(result.consistency)}% consistency, below ${goal.consistency}%`); }
  return { passed, reasons };
}
