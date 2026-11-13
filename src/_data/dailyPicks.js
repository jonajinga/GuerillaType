/* Today's picks on the home page (plans/content-modes.md, section 6;
   release 27): a book, a passage, a fact and a speech for each day of
   the year, the same for everyone. One file per month,
   /data/daily/<MM>.json (src/daily-data.njk), each a list of that
   month's days; assets/js/today.js reads the month's file and shows the
   entry of the day, by the date in UTC.

   Each kind is put in a fixed shuffled order and dealt out a day at a
   time, so nothing comes twice in a year while a kind has 366 items or
   more, and a day's picks change only when the library does. The same
   day brings the same picks every year.

   A DEFAULT EXPORT ONLY (see quotes.js). */

import books from "./books.js";
import quotes from "./quotes.js";
import facts from "./facts.js";
import speeches from "./speeches.js";
import { topicName } from "../assets/js/shorts/data.js";

const DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/* A fixed order: sorted by id first, so the order of the files on disk
   never matters. */
function dealt(list, key, seed) {
  const a = list.slice().sort((x, y) => String(key(x)).localeCompare(String(key(y))));
  const r = rng(seed);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function load() {
  const B = dealt(books, (b) => b.slug, 11);
  const P = dealt(quotes.filter((q) => q.opening), (q) => q.id, 23);
  const F = dealt(facts.list, (f) => f.id, 37);
  const S = dealt(speeches, (s) => s.slug, 41);
  if (!B.length || !P.length || !F.length || !S.length) return [];
  const months = [];
  let d = 0;
  for (let m = 0; m < 12; m++) {
    const days = [];
    for (let i = 0; i < DAYS[m]; i++, d++) {
      const b = B[d % B.length], p = P[d % P.length], f = F[d % F.length], s = S[d % S.length];
      days.push({
        book: { slug: b.slug, title: b.title, author: b.author },
        passage: { id: p.id, author: p.author || "", from: p.source || "" },
        fact: { id: f.id, topic: topicName(f.topic) },
        speech: { slug: s.slug, title: s.title, author: s.author },
      });
    }
    months.push({ month: String(m + 1).padStart(2, "0"), days });
  }
  return months;
}

export default load();
