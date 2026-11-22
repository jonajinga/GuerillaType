/* Typing Golf's holes (games/golf.js, release 123): short public-domain
   texts already in the site's data, as the golf page carries them.

   The short course is proverbs, from Preston's dictionary of 1880
   (src/data/proverbs.json); the long course is quotes
   (src/data/quotes.json, as src/_data/quotes.js keeps them). A hole is
   one line a person can type on any keyboard: letters, digits, spaces
   and plain punctuation, with curly quotes and apostrophes, which the
   plain key types. Neither is word-filtered: literature never is
   (CLAUDE.md).

   About ninety of each, chosen the same way on every build (every n-th
   of those that qualify, in the files' order), so the page stays small
   and a round draws nine of them at random. */

import fs from "node:fs";
import path from "node:path";
import quotes from "./quotes.js";

const POOL = 90;
const PLAIN = /^[A-Za-z0-9 ,.;:!?'"‘’“”-]+$/;
const ok = (t, min, max) => typeof t === "string" && t.length >= min && t.length <= max && PLAIN.test(t) && !/\s\s/.test(t) && t === t.trim();

function every(list, n) {
  if (list.length <= n) return list;
  const step = list.length / n;
  return Array.from({ length: n }, (_, i) => list[Math.floor(i * step)]);
}

function proverbs() {
  try {
    const j = JSON.parse(fs.readFileSync(path.resolve("src/data/proverbs.json"), "utf8"));
    return (j.proverbs || []).filter((p) => p && ok(p.text, 18, 48)).map((p) => ({ text: p.text, by: "A proverb" }));
  } catch {
    return [];
  }
}

const long = quotes.filter((q) => q && ok(q.text, 50, 110) && q.author).map((q) => ({ text: q.text, by: q.source ? `${q.author}, ${q.source}` : q.author }));

export default {
  short: every(proverbs(), POOL),
  long: every(long, POOL),
};
