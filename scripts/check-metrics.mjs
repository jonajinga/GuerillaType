/* check-metrics: engine/metrics.js reads a run back out of its
   keystroke log, in node, with no DOM. Builds small logs by hand and
   checks the per-second series, the four character counts and the
   word strip against what the engine would have done with the same
   keys. Node-only: `node scripts/check-metrics.mjs`. */

import { analyseRun, perSecondSeries, charStats, wordHistory, smoothSeries, consistency } from "../src/assets/js/engine/metrics.js";
import { MARK_BACKSPACE, MARK_WORD_BACKSPACE, MARK_PAUSE, MARK_END } from "../src/assets/js/share/codec.js";
import { buildRows, applyFilter, sortRows, toCsv, histogram } from "../src/assets/js/stats/history.js";

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${ok || !extra ? "" : "  -- " + extra}`);
  ok ? pass++ : fail++;
};
const near = (a, b, tol = 0.01) => Math.abs(a - b) <= tol;

/* keys("abc", 100) -> three entries 100 ms apart, the first at 0. */
function keys(text, gap, first = 0) {
  return Array.from(text).map((ch, i) => [ch, i === 0 ? first : gap]);
}

console.log("\n## A clean run");
{
  const target = "the quick brown fox";
  const log = keys(target, 120);
  const r = analyseRun(log, target, { ms: 2400 });
  chk(r.correctKeys === 19 && r.totalKeys === 19 && r.wrongKeys === 0, "every key counted correct");
  chk(near(r.wpm, 95) && near(r.accuracy, 100), "net wpm and accuracy as the engine defines them", `${r.wpm} ${r.accuracy}`);
  chk(JSON.stringify(r.chars) === JSON.stringify({ correct: 19, incorrect: 0, extra: 0, missed: 0 }), "19 correct, nothing else");
  chk(r.series.seconds === 2 && r.series.ends[1] === 2400, "2.4 s is two buckets, the last running to 2400 ms", JSON.stringify(r.series.ends));
  chk(near(r.series.wpm[r.series.seconds - 1], r.wpm), "the last wpm point is the figure on the card");
  chk(r.series.errors.every((e) => e === 0), "no error marks");
  chk(r.words.length === 4 && r.words[3].partial && r.words[3].burst === null, "four words, the last unfinished with no burst");
  chk(r.words[1].word === "quick" && near(r.words[1].burst, 100, 0.5), "a word burst is chars-plus-space over the time since the last space", String(r.words[1].burst));
  chk(r.words.every((w) => w.clean && w.errors === 0), "every word clean");
}

console.log("\n## Errors, backspace, and the final state of the text");
{
  const target = "ab cd";
  // a, X (wrong for b), backspace, b, space, c, d
  const log = [["a", 0], ["X", 100], [MARK_BACKSPACE, 100], ["b", 100], [" ", 100], ["c", 100], ["d", 100]];
  const r = analyseRun(log, target, { ms: 1000 });
  chk(r.totalKeys === 6 && r.correctKeys === 5 && r.wrongKeys === 1, "backspace is not a keystroke; the wrong key still counts against accuracy", `${r.totalKeys} ${r.correctKeys} ${r.wrongKeys}`);
  chk(r.chars.correct === 5 && r.chars.incorrect === 0, "a corrected letter is correct in the final state", JSON.stringify(r.chars));
  chk(r.words[0].errors === 1 && r.words[0].clean === true && r.words[0].typed === "ab", "the word remembers the wrong key but reads clean");
  chk(r.series.errors.reduce((a, b) => a + b, 0) === 1, "one error mark in the series");

  const r2 = analyseRun([["a", 0], ["X", 100], [" ", 100], ["c", 100], ["d", 100]], target, { ms: 1000 });
  chk(r2.chars.incorrect === 1 && r2.chars.correct === 4, "an uncorrected wrong letter is incorrect", JSON.stringify(r2.chars));
  chk(r2.words[0].clean === false && r2.words[0].typed === "aX", "and the word shows what was typed");

  // a, b, x (letter where the space should be), space (now wrong for c) ...
  const r3 = analyseRun([["a", 0], ["b", 100], ["x", 100], ["c", 100], ["d", 100]], target, { ms: 1000 });
  chk(r3.chars.extra === 1, "a letter typed where the word should have ended is extra", JSON.stringify(r3.chars));

  // a, space (word left early: b missed), c, d
  const r4 = analyseRun([["a", 0], [" ", 100], ["c", 100], ["d", 100]], "ab cd", { ms: 1000 });
  chk(r4.chars.missed === 1, "a space struck inside a word leaves a missed letter", JSON.stringify(r4.chars));
}

console.log("\n## Settings that change what a key means");
{
  const target = "ab cd";
  const stop = analyseRun([["a", 0], ["X", 100], ["b", 100], [" ", 100], ["c", 100], ["d", 100]], target, { ms: 1000, prefs: { stopOnError: "letter" } });
  chk(stop.cursor === 5 && stop.chars.correct === 5 && stop.chars.incorrect === 0, "stop on error: a wrong key does not move the caret", JSON.stringify(stop.chars));
  chk(stop.wrongKeys === 1 && near(stop.accuracy, 500 / 6), "but it still costs accuracy", String(stop.accuracy));

  const forgive = analyseRun([["a", 0], [" ", 100], ["c", 100], ["d", 100]], target, { ms: 1000, prefs: { forgiveErrors: true } });
  chk(forgive.chars.missed === 1 && forgive.chars.correct === 4 && forgive.cursor === 5, "forgive errors: a dropped letter is missed and the run carries on", JSON.stringify(forgive.chars));

  const skip = analyseRun([["a", 0], [" ", 100], ["c", 100], ["d", 100]], target, { ms: 1000, prefs: { spaceSkipsWords: true } });
  chk(skip.chars.missed === 1 && skip.cursor === 5 && skip.words.length === 2, "space skips words: the hole is missed, the next word is reached", JSON.stringify(skip.chars));

  const strict = analyseRun([["a", 0], [" ", 100], ["c", 100], ["d", 100]], target, { ms: 1000, prefs: { spaceSkipsWords: true, strictSpace: true } });
  chk(strict.cursor === 4 && strict.chars.missed === 1 && strict.chars.extra === 1 && strict.chars.incorrect === 1, "strict space outranks the skip: the space lands on b, and c and d fall one place late", `${strict.cursor} ${JSON.stringify(strict.chars)}`);

  const caps = analyseRun(keys("ab cd", 100), "Ab Cd", { ms: 1000, prefs: { ignoreCapitalization: true } });
  chk(caps.chars.correct === 5 && caps.wrongKeys === 0, "ignore capitalization folds case");
  const lazy = analyseRun(keys("cafe", 100), "café", { ms: 1000, prefs: { lazyMode: true } });
  chk(lazy.chars.correct === 4, "lazy mode folds accents");
  const punct = analyseRun([["a", 0], ["b", 100], [" ", 100], ["c", 100]], "ab, c", { ms: 1000, prefs: { skipPunctuation: true } });
  chk(punct.chars.correct === 5 && punct.wrongKeys === 0, "skip punctuation clears the comma for free", JSON.stringify(punct.chars));
}

console.log("\n## Markers and time");
{
  const target = "ab cd ef";
  const log = [["a", 0], ["b", 100], [" ", 100], [MARK_PAUSE, 300], ["c", 100], ["d", 100], [" ", 100], ["e", 100], [MARK_END, 50], ["f", 100]];
  const r = analyseRun(log, target, { ms: 1200 });
  chk(r.stoppedEarly === true && r.totalKeys === 7, "the end marker stops the walk; keys after it are not read");
  chk(r.lastKeyAt === 950, "the pause delta is active time and counts, and so is the time up to the stop", String(r.lastKeyAt));
  const wb = analyseRun([["a", 0], ["b", 100], [" ", 100], ["c", 100], [MARK_WORD_BACKSPACE, 100], ["c", 100], ["d", 100]], "ab cd", { ms: 800 });
  chk(wb.cursor === 5 && wb.chars.correct === 5 && wb.words.length === 2, "word backspace walks back to the start of the word", `${wb.cursor} ${wb.words.length}`);
  const timed = analyseRun(keys("abc", 100), "abc def", { ms: 30000 });
  chk(timed.series.seconds === 30 && near(timed.series.wpm[29], timed.wpm), "a timed run runs to the bell even when the keys stopped early", String(timed.series.seconds));
  chk(timed.series.raw.slice(1).every((v) => v === 0) === false || timed.series.burst[0] > 0, "the first second carries the keys");
  const sliver = analyseRun(keys("abcdef", 200), "abcdef", { ms: 1040 });
  chk(sliver.series.seconds === 1 && sliver.series.ends[0] === 1040, "a 40 ms sliver folds into the previous second", JSON.stringify(sliver.series.ends));
}

console.log("\n## Wrappers and helpers");
{
  const target = "the quick brown fox";
  const log = keys(target, 120);
  chk(perSecondSeries(log, target, { ms: 2400 }).seconds === 2, "perSecondSeries returns the series");
  chk(charStats(log, target, { ms: 2400 }).correct === 19, "charStats returns the four counts");
  chk(wordHistory(log, target, { ms: 2400 }).length === 4, "wordHistory returns the words");
  chk(JSON.stringify(smoothSeries([0, 10, 20, 30], 3)) === JSON.stringify([5, 10, 20, 25]), "smoothSeries averages a centred window, edges over what is there");
  chk(JSON.stringify(smoothSeries([1, 2, 3], 1)) === JSON.stringify([1, 2, 3]), "smoothSeries with width 1 is the identity");
  chk(consistency([50, 50, 50]) === 100 && consistency([]) === 100, "consistency is 100 for a steady or empty run");
  const e = analyseRun([], "abc", { ms: 0 });
  chk(e.series.seconds === 1 && e.chars.correct === 0 && e.words.length === 0, "an empty log is a quiet run, not a crash");
  const g = analyseRun(null, null, {});
  chk(g.totalKeys === 0, "nulls are tolerated");
}

console.log("\n## History rows, filters, CSV, histogram (node side)");
{
  const sessions = [
    { id: "a", at: "2026-03-01T10:00:00.000Z", mode: "time", duration: 30, wpm: 60, raw: 65, acc: 97, cons: 70, chars: 300, correctChars: 290, errors: 10, lang: "en-1k", cs: [290, 5, 2, 3], link: { dur: 30 } },
    { id: "b", at: "2026-03-02T10:00:00.000Z", mode: "time", duration: 30, wpm: 70, raw: 75, acc: 98, cons: 72, chars: 350, correctChars: 340, errors: 10, lang: "en-1k" },
    { id: "c", at: "2026-03-03T10:00:00.000Z", mode: "words", wpm: 50, raw: 55, acc: 95, cons: 60, chars: 250, correctChars: 240, errors: 10, lang: "de-1k", link: { words: 50 } },
    { id: "d", at: "2026-03-04T10:00:00.000Z", mode: "time", duration: 60, wpm: 300, raw: 310, acc: 99, cons: 90, chars: 1500, correctChars: 1490, errors: 10, lang: "en-1k", suspect: true },
    { id: "e", at: "2026-03-05T10:00:00.000Z", mode: "quote", wpm: 55, raw: 60, acc: 96, cons: 65, chars: 120, correctChars: 115, errors: 5, lang: "en" },
  ];
  const rows = buildRows(sessions);
  chk(rows.length === 5, "one row per session");
  chk(rows.find((r) => r.id === "b").pb && !rows.find((r) => r.id === "a").pb, "the faster 30 s run is the best, the slower is not");
  chk(rows.find((r) => r.id === "c").pb && rows.find((r) => r.id === "e").pb, "a different mode or length is its own record");
  chk(!rows.find((r) => r.id === "d").pb, "a flagged run never holds a best");
  chk(rows.find((r) => r.id === "a").len === "d:30" && rows.find((r) => r.id === "c").len === "w:50" && rows.find((r) => r.id === "e").len === "", "length keys: seconds, words, or none");
  chk(rows.find((r) => r.id === "b").cs === null, "a session without cs is carried, not dropped");
  chk(applyFilter(rows, { mode: "time" }).length === 3, "filter by mode");
  chk(applyFilter(rows, { lang: "de-1k" }).length === 1, "filter by list");
  chk(applyFilter(rows, { len: "d:30" }).length === 2, "filter by length");
  chk(applyFilter(rows, { from: "2026-03-02", to: "2026-03-04" }).length === 3, "filter by date range, inclusive");
  chk(applyFilter(rows, { pb: true }).length === 3, "personal bests only");
  const byWpm = sortRows(rows, "wpm", "desc");
  chk(byWpm[0].id === "d" && byWpm[4].id === "c", "sort by wpm descending");
  const byMode = sortRows(rows, "mode", "asc");
  chk(byMode[0].mode === "quote" && byMode[4].mode === "words", "sort by a string column");
  const csv = toCsv(applyFilter(rows, { mode: "time" }));
  const lines = csv.trim().split("\r\n");
  chk(lines.length === 4 && lines[0].startsWith("id,at,day,mode,list"), "CSV has a header and one line per row", lines[0].slice(0, 40));
  chk(lines.some((l) => l.includes(",290,5,2,3,")), "CSV carries the four character counts", lines[1]);
  chk(toCsv([{ ...rows[0], lang: "a,\"b\"" }]).includes("\"a,\"\"b\"\"\""), "CSV quotes a field with a comma or a quote");
  const h = histogram(rows);
  chk(h.bins.reduce((s, b) => s + b.n, 0) === 5, "every row lands in a bin");
  chk(histogram([]).bins.length === 0, "no rows, no bins");
  chk(histogram(rows.filter((r) => r.wpm < 100)).width === 5 || histogram(rows.filter((r) => r.wpm < 100)).width === 10, "a narrow spread gets narrow bars");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
