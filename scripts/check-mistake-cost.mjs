/* check-mistake-cost: what each mistake cost (release 282), in node,
   with no DOM. engine/mistake-cost.js reads a run's keystroke log
   through engine/metrics.js analyseRun (its `trace`) and says, for each
   mistake, the time it lost against the run's own pace, how long the
   fix took, and whether it was fixed or left. Small logs are built by
   hand, every key 100 ms after the one before, so each answer can be
   worked out on paper; the arithmetic is written beside each check.

   What must hold:
     A. A run with no mistakes: none listed, nothing lost, no card line;
        and analyseRun without `trace` keeps no trace and gives the same
        numbers as with it.
     B. A mistake put right with Backspace: fixed; the wrong keys and the
        backspaces are the time lost; the fix runs from the first
        backspace to the last letter typed again; what was typed is the
        word before the fix.
     C. A word taken back with Ctrl+Backspace: the right letters erased
        with it count as lost too.
     D. A mistake left in: left, it costs its own key, the fix is zero,
        and the next word starts no new mistake.
     E. A mistake left in and taken back words later: one mistake,
        fixed, the fix from the first of the backspaces.
     F. Stop on error: the right key typed over the wrong one is the fix.
     G. An extra letter (where the text has a space) and a missed letter
        (a space inside a word; and with Forgive errors, a letter passed
        over): each one mistake, belonging to the word it is in.
     H. The card's line and the words for one mistake: two decimal
        places, seconds spelled out, and nothing at all when no time
        shows; the costliest few, most first.
     I. Settings and the page: the card, Details and the replay call
        this module, and the guide's Errors section says how it is
        measured.

   Node-only: `node scripts/check-mistake-cost.mjs`. */

import { readFileSync } from "node:fs";
import { mistakeCosts, costliest, costLine, mistakeText, secondsText, wordAround, SHOWN } from "../src/assets/js/engine/mistake-cost.js";
import { analyseRun } from "../src/assets/js/engine/metrics.js";
import { MARK_BACKSPACE as BS, MARK_WORD_BACKSPACE as WBS } from "../src/assets/js/share/codec.js";

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${ok || !extra ? "" : "  -- " + extra}`);
  ok ? pass++ : fail++;
};
const near = (a, b, tol = 0.5) => Math.abs(a - b) <= tol;
/* Every key 100 ms after the one before; the first at 0. */
const log = (...parts) => parts.flatMap((p) => (Array.isArray(p) ? [p] : Array.from(p).map((c) => [c, 100]))).map((e, i) => [e[0], i === 0 ? 0 : 100]);
const show = (r) => JSON.stringify(r.mistakes.map((m) => ({ ...m, lostMs: Math.round(m.lostMs), fixMs: Math.round(m.fixMs) })));

console.log("\n## A. No mistakes");
{
  const text = "the quick brown fox";
  const keys = log(text);
  const r = mistakeCosts(keys, text, { ms: 0 });
  chk(r.mistakes.length === 0 && r.lostMs === 0 && r.gainWpm === 0, "none listed and nothing lost", show(r));
  chk(costLine(r, "0.00 wpm") === "", "no line on the card");
  /* 19 characters, the first at 0 and the rest 100 ms apart: 1,800 ms. */
  chk(near(r.paceMs, 1800 / 19, 0.01), "the pace is the run's time over its characters", String(r.paceMs));
  const plain = analyseRun(keys, text, { ms: 0 });
  const traced = analyseRun(keys, text, { ms: 0, trace: true });
  chk(!("trace" in plain) && Array.isArray(traced.trace) && traced.trace.length === keys.length, "analyseRun keeps a trace only when asked, one step a key");
  chk(plain.wpm === traced.wpm && plain.accuracy === traced.accuracy && JSON.stringify(plain.chars) === JSON.stringify(traced.chars) && JSON.stringify(plain.words) === JSON.stringify(traced.words), "and the trace changes no number");
  const empty = mistakeCosts([], text, {});
  chk(empty.mistakes.length === 0 && empty.lostMs === 0, "an empty log has no mistakes");
}

console.log("\n## B. Fixed with Backspace");
{
  /* "teh", two backspaces, "he", then the rest. Keys at 0, 100, ...:
     t0 e100 h200 bs300 bs400 h500 e600, then " quick" to 1200. */
  const text = "the quick";
  const keys = log("teh", [BS], [BS], "he quick");
  const r = mistakeCosts(keys, text, { ms: 0 });
  const m = r.mistakes[0];
  chk(r.mistakes.length === 1 && m.fixed === true, "one mistake, fixed", show(r));
  chk(m.word === "the" && m.typed === "teh" && m.pos === 1 && m.k === 1, "its word, what was typed before the fix, its place and its key in the log", show(r));
  /* Outside it: t (0 ms, 1 char) and " quick" (600 ms, 6 chars): 600 / 7. */
  const pace = 600 / 7;
  chk(near(r.paceMs, pace, 0.01), "the pace is the time outside the mistake over the characters typed there", String(r.paceMs));
  /* The mistake runs from t (0) to the e typed again (600) and leaves
     two characters: 600 - 2 x pace. */
  chk(near(m.lostMs, 600 - 2 * pace), "time lost: the stretch less the run's pace for the two letters it left", String(m.lostMs));
  /* From h (200), before the first backspace, to e (600). */
  chk(near(m.fixMs, 400), "the fix: the backspaces and the retyping", String(m.fixMs));
  chk(near(r.lostMs, m.lostMs) && r.gainWpm > 0, "the run's total, and the speed it cost");
}

console.log("\n## C. A word taken back");
{
  /* "the quikc", Ctrl+Backspace, "quick". k at 700 is the wrong key;
     the word goes at 900 and "quick" is typed again to 1400. */
  const text = "the quick";
  const keys = log("the quikc", [WBS], "quick");
  const r = mistakeCosts(keys, text, { ms: 0 });
  const m = r.mistakes[0];
  chk(r.mistakes.length === 1 && m.fixed && m.word === "quick" && m.typed === "quikc", "one mistake in quick, fixed", show(r));
  /* Outside: "the qui" (0 to 600, 7 chars): 600 / 7. Inside: 600 to
     1400, leaving 2 characters (c, k): the erased "qui" counts as lost. */
  const pace = 600 / 7;
  chk(near(m.lostMs, 800 - 2 * pace), "the right letters erased with the word are lost too", String(m.lostMs));
  chk(near(m.fixMs, 600), "the fix runs from the word taken back to its last letter", String(m.fixMs));
}

console.log("\n## D. Left in");
{
  /* "thw quick": w at 200 is wrong, the space at 300 moves on. */
  const text = "the quick";
  const keys = log("thw quick");
  const r = mistakeCosts(keys, text, { ms: 0 });
  const m = r.mistakes[0];
  chk(r.mistakes.length === 1 && m.fixed === false && m.fixMs === 0, "one mistake, left, with no fix", show(r));
  chk(m.word === "the" && m.typed === "thw", "what was left", show(r));
  /* Outside: "th" (100 ms, 2 chars) and "quick" (500 ms, 5 chars):
     600 / 7. Inside: w and the space, 100 to 300, leaving the space:
     200 - pace. */
  const pace = 600 / 7;
  chk(near(m.lostMs, 200 - pace), "it costs the wrong key", String(m.lostMs));
  const two = mistakeCosts(log("thw quack"), text, { ms: 0 });
  chk(two.mistakes.length === 2 && two.mistakes.every((x) => !x.fixed) && two.mistakes[1].word === "quick", "a second mistake left in, a word later, is a second mistake", show(two));
  const atEnd = mistakeCosts(log("the quicx"), text, { ms: 0 });
  chk(atEnd.mistakes.length === 1 && !atEnd.mistakes[0].fixed && atEnd.mistakes[0].typed === "quicx", "a mistake in the last word, as the run ends, is left", show(atEnd));
}

console.log("\n## E. Left, then taken back");
{
  /* "thw qu", four backspaces, "e quick": the space closed it as left,
     the fourth backspace takes the w back. */
  const text = "the quick";
  const keys = log("thw qu", [BS], [BS], [BS], [BS], "e quick");
  const r = mistakeCosts(keys, text, { ms: 0 });
  const m = r.mistakes[0];
  chk(r.mistakes.length === 1 && m.fixed === true && m.word === "the", "one mistake, fixed after all", show(r));
  /* The backspaces start at 600, after u (500); the space after e,
     typed again, is at 1100. */
  chk(near(m.fixMs, 600), "the fix from the first backspace", String(m.fixMs));
}

console.log("\n## F. Stop on error");
{
  /* t0, x100 (wrong; the cursor stays), h200 over it, e300. */
  const text = "the";
  const r = mistakeCosts([["t", 0], ["x", 100], ["h", 100], ["e", 100]], text, { ms: 0, prefs: { stopOnError: "letter" } });
  const m = r.mistakes[0];
  chk(r.mistakes.length === 1 && m.fixed && m.typed === "tx", "the right key over the wrong one fixes it", show(r));
  chk(near(m.fixMs, 100), "the fix is the key typed again", String(m.fixMs));
  /* Outside: t (0 ms) and e (100 ms): 50 ms a character. Inside: 0 to
     200, leaving h: 200 - 50. */
  chk(near(m.lostMs, 150), "time lost", String(m.lostMs));
}

console.log("\n## G. Extra and missed characters");
{
  const text = "ab cd";
  const extra = mistakeCosts(log("abx", [BS], " cd"), text, { ms: 0 });
  chk(extra.mistakes.length === 1 && extra.mistakes[0].fixed && extra.mistakes[0].word === "ab" && extra.mistakes[0].typed === "abx", "a letter where the space was belongs to the word before it", show(extra));
  const missed = mistakeCosts(log("a ", [BS], "b cd"), text, { ms: 0 });
  chk(missed.mistakes.length === 1 && missed.mistakes[0].fixed && missed.mistakes[0].word === "ab", "a space inside a word, put right", show(missed));
  const forgiven = mistakeCosts(log("a cd"), text, { ms: 0, prefs: { forgiveErrors: true } });
  chk(forgiven.mistakes.length === 1 && !forgiven.mistakes[0].fixed && forgiven.mistakes[0].word === "ab" && forgiven.mistakes[0].typed === "a", "Forgive errors: a letter passed over is one mistake, left", show(forgiven));
  const skipped = mistakeCosts(log("a cd"), text, { ms: 0, prefs: { spaceSkipsWords: true } });
  chk(skipped.mistakes.length === 1 && !skipped.mistakes[0].fixed && skipped.mistakes[0].lostMs >= 0, "Space skips the word: the letters skipped are one mistake, left, never a negative cost", show(skipped));
  chk(JSON.stringify(wordAround(Array.from("ab cd"), 2)) === "[0,2]" && JSON.stringify(wordAround(Array.from("ab cd"), 3)) === "[3,5]", "a space belongs to the word before it");
}

console.log("\n## H. The words");
{
  chk(secondsText(3200) === "3.20 seconds" && secondsText(0) === "0.00 seconds" && secondsText(1234.5) === "1.23 seconds", "seconds to two places", secondsText(3200));
  const r = mistakeCosts(log("teh", [BS], [BS], "he quick"), "the quick", { ms: 0 });
  chk(/^Mistakes cost you \d+\.\d\d seconds, about 4\.10 wpm\.$/.test(costLine(r, "4.10 wpm")), "the card's line", costLine(r, "4.10 wpm"));
  chk(costLine({ mistakes: [{}], lostMs: 4 }, "0.00 wpm") === "", "no line when no time shows at two places");
  chk(mistakeText({ word: "the", typed: "teh", lostMs: 820, fixMs: 610, fixed: true }) === "“teh” for “the”: 0.82 seconds lost, fixed in 0.61 seconds.", "one fixed mistake in words", mistakeText({ word: "the", typed: "teh", lostMs: 820, fixMs: 610, fixed: true }));
  chk(mistakeText({ word: "ab", typed: "", lostMs: 100, fixMs: 0, fixed: false }) === "nothing for “ab”: 0.10 seconds lost, left in.", "one left mistake in words");
  const many = [3, 9, 1, 9, 5, 7, 2].map((s, i) => ({ lostMs: s * 100, k: i }));
  chk(JSON.stringify(costliest(many).map((m) => m.k)) === "[1,3,5,4,0]" && SHOWN === 5, "the costliest five, most first, ties in the order typed");
}

console.log("\n## I. Where it shows");
{
  const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
  const boot = read("src/assets/js/pages/practice-boot.js");
  chk(/mistakeCosts\(/.test(boot) && /id="tt-mistake-cost"/.test(boot) && /id="results-costs-row"/.test(boot), "the results card: the line and Details' list");
  const replay = read("src/assets/js/share/replay.js");
  chk(/mistakeCosts\(/.test(replay) && /data-replay-mark/.test(replay) && /data-replay-mistakes/.test(replay), "the replay: marks on the timeline and a list");
  const guide = read("src/_includes/partials/guide/stats.md");
  chk(/id="mistake-cost"/.test(guide) && /run's own pace/.test(guide), "the guide's Errors section defines the measure");
  const words = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  chk(guide.includes(`the costliest ${words[SHOWN]},`), "and names as many costliest mistakes as Details lists", `SHOWN is ${SHOWN}`);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
