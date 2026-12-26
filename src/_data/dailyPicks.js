/* The day's set on /today/ (plans/todays-picks.md, section 2; the owner,
   December 12, 2026; before that, four fixed picks: release 27). Six
   picks for each day, the same for everyone on a date, shortest first:
   something short, a quote, verse, prose, a speech, and the daily text.
   The first five are dealt here; the sixth is built in the browser
   (engine/crowd.js). The slots and their kinds are one table,
   assets/js/today/set.js.

   One file per month of the calendar, /data/daily/<YYYY>-<MM>.json
   (src/daily-data.njk), each a list of that month's days, from the
   month of the first day of the deal (EPOCH) to a year and two months
   past the day of the build. assets/js/today.js reads the month's file
   and shows the entry of the reader's own date.

   A day's entry is { p: [pick, pick, pick, pick, pick] }, a pick for
   each dealt slot in order:
     { s: slot, k: kind, id, href, t: [parts of its name], why, w, c, o? }
   `href` opens the pick ready to type. `t` names it: a string, or
   { title } for the title of a book, set in italics. `why` is its
   reason, one short line. `w` and `c` are its words and characters, as
   util/time-text.js counts them, so the page shows its typing time.
   `o` is how the pick opens, for the page to show beside the list on a
   wide screen (T4): whole sentences of its first paragraph, or whole
   lines of its first verse, at most OPEN_MAX characters, never cut in
   the middle; left out where the first sentence alone is longer, and
   where the pick is already named by its own words.

   HOW A DAY IS DEALT. Days are counted from EPOCH, one after another.
     1. The date comes first. A speech given on the date is the day's
        speech. A text of an author born or died on the date takes its
        slot (src/_data/authorDays.js): a book or a story the prose, a
        poem the verse, a speech the speech when none was given that
        day.
     2. Otherwise a slot turns through its kinds by the day, and takes
        the next of that kind in a fixed shuffled order, so nothing
        comes twice until its kind has been all used, and every text of
        a kind can have its day. A text the date brought is not counted
        against its kind.
        A poem dealt for the verse gives way to the poem of the day
        (lib/poems-shared.js, poemDays) from the date that list names,
        where that poem fits; its own turn is counted as taken.
     3. The quote is not dealt: it is Today's quote, the one Practice
        types for "Today's" (engine/quotes.js, quoteOfDay), so one name
        means one quote (decision 7).
   A day's set changes only when the Library does.

   EVERY PICK FITS ONE SITTING: at most its slot's cap in words, and for
   the long slots at most 400 typing words of five characters, ten
   minutes at 40 wpm. A book or a story gives one whole paragraph, typed
   on its own; a speech is given whole where it fits, else one
   paragraph. A short text with no title (a proverb, an idiom, a fact, a
   riddle, a rhyme) is named by its own words, so it is dealt only where
   that line is at most SHORT_LINE characters, which fits the row's room
   at 390 px (check-today measures every one).

   A REASON FOR EACH PICK, the first that holds, each made from the data
   so it is true by construction (never a season, since the reader may
   be in either hemisphere):
     1. the date: "Given on this day in 1826", "Born on this day in 1775";
     2. a round year, where the year is the work's own: "100 years old
        this year", "Given 150 years ago";
     3. the work's own facts: "A poem of 1891", "Fiction of 1863",
        "Collected in 1884", "A Norse myth".

   A THEMED DAY (T6; the owner, December 13, 2026) is an author's day.
   Where the date brings a pick (a speech given on it, or a text of an
   author born or died on it), every other slot that author can fill
   is theirs too: a quote of theirs, verse, prose, a speech, a line of
   self-talk. It is a theme only where that makes THEME_MIN of the five
   slots or more; then the day's entry carries
     theme: { who, slots: [slot ids], line, tip }
   where `line` says whose day it is ("A day of Abraham Lincoln") and
   `tip` names the slots ("The quote, the prose, and the speech are by
   Abraham Lincoln."). Every part of it is a fact of
   the data: the date, the author's name on each text, the slots. No
   author of the Library has a text for all five slots, and the daily
   text is 50 common words, so no day is one author's in every pick;
   the line names the slots that are. A season is never a theme. A day
   with no theme is dealt exactly as it was before themes: on a themed
   day each slot is first dealt as usual, so every kind's turn moves on
   as it would have, and only then given to the author.

   NEVER FEATURED (decision 6): src/data/never-featured.json lists picks
   kept out of the deal. Dealing is not filtering: the word filter never
   touches literature, no text is changed, and a text listed there stays
   in the Library.

   A DEFAULT EXPORT ONLY (see quotes.js). What the gate needs rides on
   the export, not enumerable (scripts/check-today.mjs). */

import fs from "node:fs";
import path from "node:path";
import books from "./books.js";
import stories from "./stories.js";
import quoteShards from "./quoteShards.js";
import facts from "./facts.js";
import speeches from "./speeches.js";
import proverbs from "./proverbs.js";
import idioms from "./idioms.js";
import riddles from "./riddles.js";
import twisters from "./twisters.js";
import selfTalk from "./selfTalk.js";
import poems from "./poems.js";
import { poemDays } from "../../lib/poems-shared.js";
import { poemBefore } from "../assets/js/engine/poem-before.js";
import songs from "./songs.js";
import rhymes from "./rhymes.js";
import myths from "./myths.js";
import parables from "./parables.js";
import correspondence from "./correspondence.js";
import { readAuthorDates } from "../../lib/author-dates.js";
import { topicName } from "../assets/js/shorts/data.js";
import { countWords } from "../assets/js/util/time-text.js";
import { quoteOfDay } from "../assets/js/engine/quotes.js";
import { EPOCH, DEALT, SLOTS, REASON_MAX, THEME_MIN, themeLine, themeTip, dayNumber } from "../assets/js/today/set.js";
import { FRONT, BACK, open, sentenceEnds } from "../../scripts/lib/book-lines.mjs";

/* The longest a pick of a long slot may be, in words; also in typing
   words of five characters, so 400 is ten minutes at 40 wpm. */
const MAX_WORDS = 400;
/* A book's passage is a real passage: no shorter than this. */
const MIN_PASSAGE_WORDS = 80;
/* The longest line of its own words a short text is named by. */
const SHORT_LINE = 60;
const SHORT_CAP = SLOTS.find((s) => s.id === "short").cap;
const fits = (words, chars) => words > 0 && words <= MAX_WORDS && chars <= MAX_WORDS * 5;
const firstSentence = (text) => (String(text).match(/^.*?[.!?]["”’)]*(?=\s|$)/) || [String(text)])[0];
const firstLine = (text) => String(text).split("\n")[0];
/* How a text opens, shown as written: of verse (a text with line
   breaks), its first lines, four at most; of prose, its first
   sentences. Always whole lines or whole sentences within OPEN_MAX
   characters, or nothing. */
const OPEN_MAX = 240;
function opening(text) {
  const first = String(text || "").split(/\n\s*\n/)[0].trim();
  if (!first) return "";
  if (first.includes("\n")) {
    const out = [];
    for (const line of first.split("\n")) {
      if (out.length === 4 || out.join("\n").length + line.length + 1 > OPEN_MAX) break;
      out.push(line);
    }
    return out.join("\n");
  }
  /* Never to stop on the author's own ellipsis, which would read as a
     cut: the opening ends on the last sentence before it that fits. */
  let end = 0;
  for (const e of sentenceEnds(first)) {
    if (e > OPEN_MAX) break;
    if (!/(…|\.\.\.)["'”’)\]]*$/.test(first.slice(0, e))) end = e;
  }
  return first.slice(0, end).trim();
}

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
/* A number from a text, for a seed that does not depend on order. */
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

/* One whole paragraph of a book, a story, or a speech to type on its
   own, or null: not in front or back matter, MIN_PASSAGE_WORDS to
   MAX_WORDS long, beginning with a capital (or a quotation mark before
   one) and ending a sentence, with every quotation it opens closed.
   Chosen among those by the text's own slug, so the same text always
   gives the same paragraph. The text itself is read from its file here
   and left there. The word filter never touches it. */
const BOOKS_DIR = path.resolve("src/data/books");
const STORIES_DIR = path.resolve("src/data/stories");
const SPEECHES_DIR = path.resolve("src/data/speeches");
const passages = new Map();
function passageOf(dir, slug) {
  const key = `${dir}/${slug}`;
  if (passages.has(key)) return passages.get(key);
  let b, at = null;
  try { b = JSON.parse(fs.readFileSync(path.join(dir, `${slug}.json`), "utf8")); } catch { b = null; }
  if (b) {
    const found = [];
    (b.chapters || []).forEach((c, ch) => {
      const title = String(c.title || "").trim();
      if (FRONT.test(title) || BACK.test(title)) return;
      for (const p of c.paragraphs || []) {
        const t = typeof p.text === "string" ? p.text : "";
        const words = countWords(t);
        if (words < MIN_PASSAGE_WORDS || !fits(words, t.length) || t !== t.trim()) continue;
        if (!/^["'“‘(]*\p{Lu}/u.test(t) || !/[.!?…]["'”’)\]]*$/.test(t) || open(t) !== 0 || (t.match(/"/g) || []).length % 2) continue;
        found.push({ ch, p: p.id, words, chars: t.length, o: opening(t) });
      }
    });
    at = found.length ? found[hash(slug) % found.length] : null;
  }
  passages.set(key, at);
  return at;
}

/* A speech's pick: the whole speech where it fits and is one page of
   one part, its paragraphs joined by one space each; otherwise one
   paragraph of it, as for a book. Null when neither will do. */
function speechPick(s) {
  const words = s.chapters.reduce((n, c) => n + c.w, 0);
  const chars = s.chapters.reduce((n, c) => n + c.c + c.n, 0) - 1;
  if (fits(words, chars) && s.chapters.length === 1 && s.chapters[0].pages.length === 1) return { whole: true, ch: 0, words, chars };
  const at = passageOf(SPEECHES_DIR, s.slug);
  return at && { whole: false, ...at };
}

/* The words of the rhymes and the tongue twisters, which their lists
   leave in their files: a text's paragraphs, joined by one space each,
   as the practice page types them. */
function shardTexts(dir) {
  const out = new Map();
  let files = [];
  try { files = fs.readdirSync(path.resolve(dir)).filter((f) => /^\d+\.json$/.test(f)); } catch {}
  for (const f of files) {
    const all = JSON.parse(fs.readFileSync(path.resolve(dir, f), "utf8"));
    for (const [id, r] of Object.entries(all)) {
      const paras = (r.chapters || []).flatMap((c) => (c.paragraphs || []).map((p) => p.text));
      out.set(id, paras.join(" "));
      firstParas.set(`${dir}/${id}`, paras[0] || "");
    }
  }
  return out;
}
/* The first paragraph or verse of each, for how it opens. */
const firstParas = new Map();
const firstOf = (dir, id) => firstParas.get(`${dir}/${id}`) || "";

/* --- reasons ------------------------------------------------------- */

/* "A" or "An" before a word, by its first letter. */
const an = (word) => (/^[aeiou]/i.test(word) ? "An" : "A");
/* A book's shelf, as a line: with a year, "Fiction of 1863"; alone,
   "Philosophy". The shelf is the site's own (bookGenres.js). */
const SHELF = {
  fiction: "Fiction", mystery: "A mystery", adventure: "An adventure", scifi: "Science fiction", fantasy: "A fantasy",
  philosophy: "Philosophy", poetry: "Poetry", nonfiction: "Nonfiction", play: "A play", stories: "Stories",
  autobiography: "An autobiography", essay: "Essays", gothic: "A gothic tale", travel: "Travel writing", children: "A children’s book",
};
const ROUND = (age) => age >= 50 && age % 50 === 0;
function reasonOf(kind, x, year) {
  /* The round year, only where the data's year is surely the work's
     own (a book's, a story's, a letter's, and a speech's below) and not
     a collection's or a printing's; else the line given. */
  const own = (y, line) => (Number.isInteger(y) && y > 0 && ROUND(year - y) ? `${year - y} years old this year` : line);
  switch (kind) {
    case "proverb": return `Printed in ${proverbs.source.printed.match(/\d{4}/)[0]}`;
    case "idiom": return "An English idiom";
    case "riddle": return "An old riddle";
    case "twister": return x.yearIs === "collection" ? `Collected in ${x.year}` : `A tongue twister of ${x.year}`;
    case "fact": return topicName(x.topic);
    case "selftalk": return x.year ? `From a book of ${x.year}` : "From a book";
    case "quote": return Number.isInteger(x.year) && x.year > 0 ? `From a work of ${x.year}` : "A quotation";
    case "poem": return x.year ? `A poem of ${x.year}` : "A poem";
    /* A song with no known writer carries the year of the book it
       was printed in, not its own. */
    case "song": return x.yearIs === "collection" ? `Collected in ${x.year}` : /^(Anonymous|Traditional)$/.test(x.writer) ? `Printed in ${x.year}` : `A song of ${x.year}`;
    case "rhyme": return x.yearIs === "collection" ? `Collected in ${x.year}` : x.kind === "limerick" ? `A limerick of ${x.year}` : `A rhyme of ${x.year}`;
    case "book": {
      const shelf = SHELF[x.genre] || "A book";
      return Number.isInteger(x.pubYear) && x.pubYear >= 1500 ? own(x.pubYear, `${shelf} of ${x.pubYear}`) : shelf;
    }
    case "story": { const y = Number(x.year); return Number.isInteger(y) && y > 0 ? own(y, `A story of ${y}`) : "A short story"; }
    case "myth": { const line = `${an(x.traditionName)} ${x.traditionName} myth`; return line.length <= REASON_MAX ? line : "A myth"; }
    case "parable": return `Printed in ${x.year}`;
    case "letter": return own(x.year, `A letter of ${x.year}`);
    case "speech": {
      if (x.yearNum > 0 && ROUND(year - x.yearNum)) return `Given ${year - x.yearNum} years ago`;
      return `${x.whole ? "A speech" : "From a speech"} of ${x.year}`;
    }
    default: return "";
  }
}

function load({ themes = true } = {}) {
  let never = new Set();
  try { never = new Set(JSON.parse(fs.readFileSync(path.resolve("src/data/never-featured.json"), "utf8")).ids || []); } catch {}
  const ok = (kind, id) => !never.has(`${kind}:${id}`);
  const enc = encodeURIComponent;
  const rhymeText = shardTexts("src/data/rhymes"), twisterText = shardTexts("src/data/twisters");
  shardTexts("src/data/songs");
  /* The poems that were cut short, and the day they were made whole: a
     day before it keeps the pick it had, words and length and all. */
  const poemsBefore = JSON.parse(fs.readFileSync(path.resolve("src/data/poetry-before.json"), "utf8"));
  let today = "";
  const poemOn = (p) => ({ ...p, ...poemBefore(poemsBefore, p.id, today) });

  /* For each kind: its list in a fixed order, and `make`, which gives a
     pick's own part ({ id, href, t, w, c, x }) or null where the text
     will not do. `x` is what the reason reads, dropped before writing. */
  const K = {
    proverb: {
      list: dealt(proverbs.items.filter((p) => p.text.length <= SHORT_LINE && countWords(p.text) <= SHORT_CAP), (p) => p.id, 101),
      make: (p) => ({ id: p.id, href: `/practice/?mode=proverb&pz=${enc(p.id)}`, t: [p.text], w: countWords(p.text), c: p.text.length, x: p }),
    },
    idiom: {
      list: dealt(idioms.filter((i) => i.text.length <= SHORT_LINE && countWords(i.text) <= SHORT_CAP), (i) => i.id, 103),
      make: (i) => ({ id: i.id, href: `/practice/?mode=idiom&iid=${enc(i.id)}`, t: [i.text], w: countWords(i.text), c: i.text.length, x: i }),
    },
    /* A riddle is shown, and its answer is what is typed. */
    riddle: {
      list: dealt(riddles.items.filter((r) => firstLine(r.text).length <= SHORT_LINE && countWords(r.text) <= SHORT_CAP && r.typed), (r) => r.id, 107),
      make: (r) => ({ id: r.id, href: `/practice/?mode=riddle&pz=${enc(r.id)}`, t: [firstLine(r.text)], w: countWords(r.typed), c: r.typed.length, x: r, o: opening(r.text) }),
    },
    twister: {
      list: dealt(twisters.filter((s) => s.words <= SHORT_CAP && twisterText.has(s.id) && s.title.length <= SHORT_LINE), (s) => s.id, 109),
      make: (s) => ({ id: s.id, href: `/practice/?book=twister:${enc(s.id)}`, t: [s.title], w: countWords(twisterText.get(s.id)), c: twisterText.get(s.id).length, x: s, o: opening(firstOf("src/data/twisters", s.id)) }),
    },
    fact: {
      list: dealt(facts.list.filter((f) => countWords(f.text) <= SHORT_CAP && firstSentence(f.text).length <= SHORT_LINE), (f) => f.id, 37),
      make: (f) => ({ id: f.id, href: `/practice/?book=fact:${enc(f.id)}`, t: [firstSentence(f.text)], w: countWords(f.text), c: f.text.length, x: f }),
    },
    selftalk: {
      list: dealt(selfTalk.lines.filter((l) => countWords(l.text) <= SHORT_CAP), (l) => l.id, 113),
      make: (l) => ({ id: l.id, href: `/practice/?book=selftalk:${enc(l.id)}`, t: [l.writer, { title: l.work }], w: countWords(l.text), c: l.text.length, x: l, o: opening(l.text) }),
    },
    poem: {
      list: dealt(poems.filter((p) => fits(countWords(p.text), p.text.length)), (p) => p.id, 127),
      make: (whole) => { const p = poemOn(whole); return { id: p.id, href: `/practice/?mode=poem&pid=${enc(p.id)}`, t: [p.title, p.author], w: countWords(p.text), c: p.text.length, x: p, o: opening(p.text) }; },
    },
    song: {
      list: dealt(songs.filter((s) => fits(s.words, s.chars)), (s) => s.id, 131),
      make: (s) => ({ id: s.id, href: `/practice/?book=song:${enc(s.id)}`, t: [s.title, /^(Anonymous|Traditional)$/.test(s.writer) ? "" : s.writer], w: s.words, c: s.chars, x: s, o: opening(firstOf("src/data/songs", s.id)) }),
    },
    /* A rhyme is named by its first line. A riddle in rhyme is the
       Riddle's, not verse to type. */
    rhyme: {
      list: dealt(rhymes.filter((s) => !s.riddle && rhymeText.has(s.id) && s.first.length <= SHORT_LINE && fits(countWords(rhymeText.get(s.id)), rhymeText.get(s.id).length)), (s) => s.id, 137),
      make: (s) => ({ id: s.id, href: `/practice/?book=rhyme:${enc(s.id)}`, t: [s.first], w: countWords(rhymeText.get(s.id)), c: rhymeText.get(s.id).length, x: s, o: opening(firstOf("src/data/rhymes", s.id)) }),
    },
    book: {
      list: dealt(books, (b) => b.slug, 11),
      make: (b) => { const at = passageOf(BOOKS_DIR, b.slug); return at && { id: b.slug, href: `/practice/?book=${enc(b.slug)}&ch=${enc(at.ch)}&p=${enc(at.p)}`, t: [{ title: b.title }, b.author], w: at.words, c: at.chars, x: b, o: at.o }; },
    },
    story: {
      list: dealt(stories, (s) => s.slug, 139),
      make: (s) => { const at = passageOf(STORIES_DIR, s.slug); return at && { id: s.slug, href: `/practice/?book=${enc(s.slug)}&ch=${enc(at.ch)}&p=${enc(at.p)}`, t: [s.title, s.author], w: at.words, c: at.chars, x: s, o: at.o }; },
    },
    myth: {
      list: dealt(myths.items.filter((m) => fits(countWords(m.text), m.text.length)), (m) => m.id, 149),
      make: (m) => ({ id: m.id, href: `/practice/?mode=myth&pz=${enc(m.id)}&from=myth`, t: [m.title], w: countWords(m.text), c: m.text.length, x: m, o: opening((m.paras || [])[0] || m.text) }),
    },
    parable: {
      list: dealt(parables.filter((p) => fits(countWords(p.text), p.text.length)), (p) => p.id, 151),
      make: (p) => ({ id: p.id, href: `/practice/?mode=parable&pid=${enc(p.id)}`, t: [p.title], w: countWords(p.text), c: p.text.length, x: p, o: opening(p.text) }),
    },
    letter: {
      list: dealt(correspondence.items.filter((l) => fits(countWords(l.text), l.text.length)), (l) => l.id, 157),
      make: (l) => ({ id: l.id, href: `/practice/?mode=correspondence&pz=${enc(l.id)}&from=correspondence`, t: [l.title], w: countWords(l.text), c: l.text.length, x: l, o: opening((l.paras || [])[0] || l.text) }),
    },
    speech: {
      list: dealt(speeches, (s) => s.slug, 41),
      make: (s) => {
        const at = speechPick(s);
        return at && { id: s.slug, href: `/practice/?book=${enc(s.slug)}&ch=${enc(at.ch)}&${at.whole ? "page=0" : `p=${enc(at.p)}`}`, t: [s.title, s.author], w: at.words, c: at.chars, x: { ...s, whole: at.whole }, o: at.whole ? opening(((s.chapters[0].paragraphs || [])[0] || {}).text) : at.o };
      },
    },
  };
  for (const [kind, k] of Object.entries(K)) k.list = k.list.filter((x) => ok(kind, x.id || x.slug));

  /* The next of a kind in its order, passing over a text that gives no
     pick; null when the kind has none at all. */
  const at = Object.fromEntries(Object.keys(K).map((k) => [k, 0]));
  const next = (kind) => {
    const k = K[kind];
    for (let tries = 0; tries < k.list.length; tries++) {
      const made = k.make(k.list[at[kind]++ % k.list.length]);
      if (made) return made;
    }
    return null;
  };

  /* The quote of a day: Today's quote, by the same rule the practice
     page follows (engine/quotes.js, quoteOfDay). A quote on the never
     list carries `nf` in its file (quoteShards.js), and the rule passes
     it over on both sides. */
  const shards = quoteShards.map((s) => Object.values(s.items));
  const quoteFor = (dayNum) => {
    const q = quoteOfDay(dayNum, (n) => shards[n]);
    return q && { id: q.id, href: `/practice/?mode=quote&qid=${enc(q.id)}`, t: [q.author || "", q.source ? { title: q.source } : ""], w: countWords(q.text), c: q.text.length, x: q, o: opening(q.text) };
  };

  /* What the date brings. Speeches by the day they were given: only a
     speech with a full date, as "June 4, 2009". */
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const given = new Map();
  for (const s of speeches) {
    const m = /^([A-Z][a-z]+) (\d{1,2}), (\d{3,4})$/.exec(String(s.dateText || ""));
    if (!m || MONTHS.indexOf(m[1]) < 0 || !ok("speech", s.slug)) continue;
    const md = `${String(MONTHS.indexOf(m[1]) + 1).padStart(2, "0")}-${m[2].padStart(2, "0")}`;
    if (!given.has(md)) given.set(md, []);
    given.get(md).push({ s, year: Number(m[3]) });
  }
  for (const list of given.values()) list.sort((a, b) => a.year - b.year || a.s.slug.localeCompare(b.s.slug));
  /* Authors' days: a text of theirs, by the address the list gives. */
  const bySlug = (list) => new Map(list.map((x) => [x.slug, x]));
  const bookBy = bySlug(books), storyBy = bySlug(stories), speechBy = bySlug(speeches), poemBy = new Map(poems.map((p) => [p.id, p]));
  const authors = new Map();
  for (const a of readAuthorDates()) {
    const m = /^\/(library|stories|speeches|poetry)\/([^/]+)\/$/.exec(a.href || "");
    if (!m || (a.ev !== "born" && a.ev !== "died")) continue;
    const [slot, kind, x] = m[1] === "library" ? ["prose", "book", bookBy.get(m[2])] : m[1] === "stories" ? ["prose", "story", storyBy.get(m[2])] : m[1] === "speeches" ? ["speech", "speech", speechBy.get(m[2])] : ["verse", "poem", poemBy.get(m[2])];
    if (!x || !ok(kind, m[2])) continue;
    if (kind === "poem" && !fits(countWords(x.text), x.text.length)) continue;
    if (!authors.has(a.md)) authors.set(a.md, []);
    authors.get(a.md).push({ slot, kind, x, who: a.author, why: `${a.ev === "born" ? "Born" : "Died"} on this day in ${a.year}` });
  }

  /* How it opens is left out where the pick is named by those very
     words (a rhyme by its first line, a riddle by its only line). */
  const finish = (slot, kind, made, why) => {
    const t = made.t.filter(Boolean);
    const o = made.o && made.o !== t[0] ? made.o : "";
    return { s: slot, k: kind, id: made.id, href: made.href, t, why, w: made.w, c: made.c, ...(o ? { o } : {}) };
  };
  /* An author's day (T6): what an author can give each slot, by the
     name each text carries. The same name, letter for letter: two
     writers who share a name are told apart in the data, and are not
     joined here. */
  const AUTHOR_OF = { poem: (x) => x.author, song: (x) => x.writer, book: (x) => x.author, story: (x) => x.author, letter: (x) => x.writer, speech: (x) => x.author, selftalk: (x) => x.writer };
  const SLOT_KINDS = { verse: ["poem", "song"], prose: ["book", "story", "letter"], speech: ["speech"], short: ["selftalk"] };
  const byAuthor = new Map();
  const listsOf = (who) => {
    if (!byAuthor.has(who)) {
      const lists = {};
      for (const [slot, kinds] of Object.entries(SLOT_KINDS)) lists[slot] = kinds.flatMap((kind) => K[kind].list.filter((x) => AUTHOR_OF[kind](x) === who).map((x) => [kind, x]));
      lists.passage = [];
      quoteShards.forEach((sh, shard) => { for (const q of Object.values(sh.items)) if (q && q.author === who && q.text && q.text.length < 400 && !q.nf) lists.passage.push([shard, q]); });
      lists.passage.sort((a, b) => String(a[1].id).localeCompare(String(b[1].id)));
      byAuthor.set(who, lists);
    }
    return byAuthor.get(who);
  };
  /* The author's pick for a slot, the texts taking the days in turn; a
     text that gives nothing to type is passed over. */
  const authorPick = (who, slot, turn, year) => {
    const list = listsOf(who)[slot] || [];
    for (let j = 0; j < list.length; j++) {
      const [kind, x] = list[(turn + j) % list.length];
      if (slot === "passage") {
        const made = { id: x.id, href: `/practice/?mode=quote&qid=${enc(x.id)}`, t: [x.author || "", x.source ? { title: x.source } : ""], w: countWords(x.text), c: x.text.length, x, o: opening(x.text) };
        return { pick: finish("passage", "quote", made, reasonOf("quote", x, year)), quote: [kind, x.id] };
      }
      const made = K[kind].make(x);
      if (made) return { pick: finish(slot, kind, made, reasonOf(kind, made.x, year)) };
    }
    return null;
  };
  const themeQuotes = {};
  const poemOfDay = poemDays();
  let themed = 0;

  const first = dayNumber(EPOCH);
  const now = new Date();
  const last = Math.round(Date.UTC(now.getUTCFullYear() + 1, now.getUTCMonth() + 3, 0) / 864e5);
  const months = [];
  let byDate = 0;
  for (let n = first; n <= last; n++) {
    const date = new Date(n * 864e5), year = date.getUTCFullYear(), month = date.getUTCMonth() + 1, i = n - first;
    const md = `${String(month).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
    today = `${year}-${md}`;
    const claimed = {};
    /* Whose day it is, if anyone's: the author of the pick the date
       brings, the speech's before the born or died. */
    let who = null;
    const claimedBy = {};
    const onDay = given.get(md);
    if (onDay) {
      /* With several given on the date, one each year in turn. */
      for (let j = 0; j < onDay.length && !claimed.speech; j++) {
        const g = onDay[(year + j) % onDay.length];
        const made = K.speech.make(g.s);
        if (made) { claimed.speech = finish("speech", "speech", made, `Given on this day in ${g.year}`); claimedBy.speech = g.s.author; who = g.s.author; }
      }
    }
    const born = authors.get(md) || [];
    for (let j = 0; j < born.length; j++) {
      const a = born[(year + j) % born.length];
      if (claimed[a.slot]) continue;
      const made = K[a.kind].make(a.x);
      if (made) { claimed[a.slot] = finish(a.slot, a.kind, made, a.why); claimedBy[a.slot] = a.who; who = who || a.who; }
    }
    byDate += Object.keys(claimed).length;
    const p = DEALT.map((slot) => {
      if (claimed[slot.id]) return claimed[slot.id];
      if (slot.id === "passage") { const q = quoteFor(n); return q ? finish("passage", "quote", q, reasonOf("quote", q.x, year)) : null; }
      const kind = slot.kinds[i % slot.kinds.length];
      const made = next(kind);
      const ofDay = kind === "poem" && today >= poemOfDay.from ? poemOfDay.days.get(md) : null;
      if (ofDay && fits(countWords(ofDay.text), ofDay.text.length) && ok("poem", ofDay.id)) return finish(slot.id, kind, K.poem.make(ofDay), "The poem of the day");
      return made ? finish(slot.id, kind, made, reasonOf(kind, made.x, year)) : null;
    });
    /* An author's day: the slots the date did not fill, given to the
       author where they have a text for them. The slots were dealt
       above all the same, so the days after are as they would be. */
    let theme = null;
    if (themes && who) {
      const mine = Object.keys(claimedBy).filter((id) => claimedBy[id] === who);
      const more = {};
      for (const slot of DEALT) {
        if (claimed[slot.id]) continue;
        const got = authorPick(who, slot.id, year + i, year);
        if (got) more[slot.id] = got;
      }
      const slots = DEALT.map((slot) => slot.id).filter((id) => mine.includes(id) || more[id]);
      if (slots.length >= THEME_MIN) {
        DEALT.forEach((slot, at) => { if (more[slot.id]) p[at] = more[slot.id].pick; });
        if (more.passage) themeQuotes[n] = more.passage.quote;
        theme = { who, slots, line: themeLine(who), tip: themeTip(who, slots) };
        themed++;
      }
    }
    const key = `${year}-${String(month).padStart(2, "0")}`;
    if (!months.length || months[months.length - 1].month !== key) months.push({ month: key, days: [] });
    months[months.length - 1].days.push(theme ? { p, theme } : { p });
  }
  /* Hidden properties, so Eleventy still sees one list of months. */
  const hide = (name, value) => Object.defineProperty(months, name, { value });
  hide("speechPick", speechPick);
  hide("firstSentence", firstSentence);
  hide("firstLine", firstLine);
  hide("shortLine", SHORT_LINE);
  hide("openMax", OPEN_MAX);
  hide("opening", opening);
  hide("never", never);
  hide("byDate", byDate);
  /* The themed days: how many, the quote of each (by its day's number,
     the file it is in and its id), for Today's quote on the practice
     page, and the same days dealt with no themes, for the gate. */
  hide("themed", themed);
  hide("themeQuotes", themeQuotes);
  hide("unthemed", () => load({ themes: false }));
  hide("sizes", Object.fromEntries(Object.entries(K).map(([k, v]) => [k, v.list.length])));
  hide("texts", { rhyme: rhymeText, twister: twisterText });
  return hide("maxWords", MAX_WORDS);
}

export default load();
