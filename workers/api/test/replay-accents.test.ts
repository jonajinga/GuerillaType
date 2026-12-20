import { describe, expect, it, afterEach } from "vitest";
import { boardPlainLetters, rankedText, useRankedQuotes, useRankedWords, isQuoteBoard, RANKED_PREFS } from "../../../src/assets/js/engine/ranked.js";
import PL_WORDS from "../../../src/assets/js/engine/ranked-words/pl.js";
import RANKED_QUOTES from "../../../src/assets/js/engine/ranked-quotes.js";
import { verifyRun } from "../../../src/assets/js/engine/verify.js";
import { analyseRun } from "../../../src/assets/js/engine/metrics.js";
import { keyFor, baseLetter } from "../../../src/assets/js/engine/plain-keys.js";
import { MARK_BACKSPACE, encodeLog, toBase64Url } from "../../../src/assets/js/share/codec.js";
import { checkedRun } from "../src/social/replay.js";
import { HttpError } from "../src/http.js";

/* Release 573 (plans/rating-and-competition.md, P1). On the page one key
   types a curly quote, a dash and, in a library text, an accented letter
   (plain-keys.js). The account service replays every run it ranks, and
   until this release it never knew a quote's board was a library text,
   so "cafe" typed for "café" read as a slip: 89% where the page gave
   100%, and a lower speed with it. The board now decides
   (ranked.js boardPlainLetters), on the page and here alike.

   The page's score here is analyseRun read as the page reads a library
   text (mode "quote", plain-keys.js LIBRARY_MODES), with the ranked
   settings; scripts/check-verify.mjs drives the real engine. */

type Entry = [string, number];
const r2 = (x: number) => Math.round(x * 100) / 100;

/* `target` typed key by key with `keyOf`, human gaps, and a slip put
   right with Backspace at each place in `slipsAt`. */
function typeWith(target: string, keyOf: (ch: string) => string, slipsAt: number[] = []): Entry[] {
  const out: Entry[] = [];
  let g = 0;
  const gap = () => { g = (g * 7 + 13) % 23; return out.length ? 70 + g * 11 : 0; };
  Array.from(target).forEach((ch, i) => {
    if (slipsAt.includes(i)) { out.push(["q", gap()]); out.push([MARK_BACKSPACE, gap()]); }
    out.push([keyOf(ch), gap()]);
  });
  return out;
}
const plain = (ch: string) => keyFor(ch, true);
const page = (log: Entry[], text: string, fix = false) =>
  analyseRun(log, text, { prefs: fix ? { ...RANKED_PREFS, fixToFinish: true } : RANKED_PREFS, mode: "quote" });

const ID = "q-replay-accents-test";
const TEXT = "\u201CThe caf\u00E9\u2019s fa\u00E7ade \u2014 na\u00EFve, said Zo\u00EB \u2014 is d\u00E9j\u00E0 vu,\u201D wrote Ren\u00E9e; \u2018r\u00F4le\u2019 and \u00C9mile\u2013Ch\u00E2teau, S\u00F8ren.";
useRankedWords("pl", PL_WORDS);
const withTestQuote = () => useRankedQuotes({ ...RANKED_QUOTES, short: [...RANKED_QUOTES.short, { id: ID, text: TEXT }] });
afterEach(() => useRankedQuotes(RANKED_QUOTES));

describe("the replay reads a library board's plain keys as the page does", () => {
  it("knows which boards are library texts", () => {
    withTestQuote();
    for (const b of ["quote-short", "quote-medium", "quote-long", "weekly", "year", "q-anthony-failure", ID]) expect(boardPlainLetters(b), b).toBe(true);
    for (const b of ["time-15", "time-60", "words-25", "daily", "daily-pl", "time-60-pl", "time-60-pn", "code-js", "hour", "nope"]) expect(boardPlainLetters(b), b).toBe(false);
  });

  it("scores accents, curly quotes and dashes typed with the plain key at the page's speed and accuracy, to the hundredth", () => {
    withTestQuote();
    expect(isQuoteBoard(ID)).toBe(true);
    expect(rankedText(ID, 0)).toBe(TEXT);
    for (const slipsAt of [[], [3, 40, 90]]) {
      const log = typeWith(TEXT, plain, slipsAt);
      const p = page(log, TEXT);
      const v = verifyRun({ target: TEXT, log, board: ID });
      expect(v.flags).toEqual([]);
      expect(r2(v.wpm)).toBe(r2(p.wpm));
      expect(r2(v.raw)).toBe(r2(p.raw));
      expect(r2(v.acc)).toBe(r2(p.accuracy));
      expect(v.ms).toBe(p.ms);
      if (!slipsAt.length) expect(v.acc).toBe(100);
    }
    /* Each character with its own key is right too. */
    const own = typeWith(TEXT, (ch) => ch);
    expect(verifyRun({ target: TEXT, log: own, board: ID }).acc).toBe(100);
  });

  it("would have marked the same clean run under the floor without the board's rule", () => {
    const log = typeWith(TEXT, plain);
    const old = analyseRun(log, TEXT, { prefs: RANKED_PREFS });
    expect(old.accuracy).toBeLessThan(95);
    expect(page(log, TEXT).accuracy).toBe(100);
  });

  it("reads the year's text, curly quotes and long dashes typed plain, as the page does", () => {
    const text = rankedText("year", 2027);
    expect(/[\u201C\u201D\u2019]/.test(text) && /\u2014/.test(text)).toBe(true);
    const log = typeWith(text, plain);
    const p = page(log, text);
    const v = verifyRun({ target: text, log, board: "year" });
    expect(p.accuracy).toBe(100);
    expect(v.flags).toEqual([]);
    expect(r2(v.acc)).toBe(100);
    expect(r2(v.wpm)).toBe(r2(p.wpm));
  });

  it("counts a race's or a duel's run of a library board the page's way (social/replay.ts checkedRun)", () => {
    withTestQuote();
    const log = typeWith(TEXT, plain, [10, 70]);
    const p = page(log, TEXT, true);
    const out = checkedRun(ID, 0, toBase64Url(encodeLog(log, { quantum: 1 })), () => new HttpError(410, "gone", "gone"));
    expect(out.acc).toBe(r2(p.accuracy));
    expect(out.wpm).toBe(r2(p.wpm));
    expect(out.ms).toBe(Math.round(p.ms));
  });

  it("keeps a word board strict: an accented letter typed plain is a slip there, on the page and in the replay", () => {
    let text = "";
    for (let s = 1; s < 500; s++) { text = rankedText("daily-pl", s); if (Array.from(text).some((ch) => baseLetter(ch) !== ch)) break; }
    const log = typeWith(text, baseLetter);
    const v = verifyRun({ target: text, log, board: "daily-pl" });
    const strict = analyseRun(log, text, { prefs: RANKED_PREFS, mode: "words" });
    expect(strict.accuracy).toBeLessThan(100);
    expect(r2(v.acc)).toBe(r2(strict.accuracy));
    expect(r2(v.wpm)).toBe(r2(strict.wpm));
  });
});
