#!/usr/bin/env node
/* The quote finder (notes/quotes.md, "Exhaustive"; the owner, November
   29, 2026: "be exhaustive and do not limit number of quotes from each
   book"). It reads the library's books and proposes lines that may meet
   the rules of November 8, 2026: 10 to 60 words, standing alone, worth
   typing, no near duplicate of a quote on the site or of another
   candidate, nothing published after PD_LAST_YEAR, nothing crude. It proposes;
   a person reads every candidate and decides (notes/quotes-batch-<n>.md).
   It never writes the quotes: scripts/add-library-quotes.mjs does, from
   the kept list.

   The batches. A batch is a slice of the books that have no quote yet,
   in a fixed order, so the rule can be computed again:
     - a book on the site (not in src/_data/bookDrafts.js), from a
       Standard Ebooks edition;
     - written in English (its edition names no translator: a
       translation's own year is not in the data yet, and the rules
       need it);
     - published in PD_LAST_YEAR or earlier (library.json, pubYear);
     - not a gathering of other people's songs or of a translation the
       edition does not flag (SKIP, below);
     - with no quote on the site, as quote-sources.json stood before
       the batch (BEFORE, below, keeps that fixed);
     - in the order of its slug; batch n is books BATCH*(n-1) to
       BATCH*n - 1 of that list.

   Usage:
     node scripts/find-quotes.mjs --batch=1            write the candidates
     node scripts/find-quotes.mjs --batch=1 --list     the batch's books
     node scripts/find-quotes.mjs --book=<slug>        one book, any book

   Output: .cache/quotes/batch-<n>.json (every candidate with its reader
   link and score) and .cache/quotes/batch-<n>.txt (the same, numbered,
   to read). */

import fs from "node:fs";
import path from "node:path";
import { typedOk } from "../src/assets/js/util/typeset.js";
import { blockedIn } from "../src/assets/js/engine/wordfilter.js";
import { PD_LAST_YEAR } from "../src/assets/js/engine/public-domain.js";

export const BATCH = 250;
export const MIN_WORDS = 10;
export const MAX_WORDS = 60;
/* Below this score a window is not proposed (score(), below). */
export const MIN_SCORE = 6;

/* Books that pass every test above but are not one author's own words
   in English as first printed. */
export const SKIP = {
  "songs-of-the-cattle-trail-and-cow-camp": "songs of many hands, gathered by their editor",
  "sir-gawain-and-the-green-knight": "a translation from Middle English the edition does not flag",
};

/* Books that stay in their batch's slice but give no candidates: found
   while reviewing batch 1 or 2, after the slices were drawn, so the slices
   keep their books. */
export const NO_CANDIDATES = {
  pinocchio: "a translation from the Italian the edition does not flag, of a year the data does not give",
  /* Found while reviewing batch 2. */
  "the-pearl": "a translation from Middle English (Sophie Jewett's) the edition does not flag, of a year the data does not give",
  "vikram-and-the-vampire": "Burton's rendering of tales told in Sanskrit, a translation the edition does not flag",
  "zuni-folktales": "Cushing's renderings of tales told in Zuni, a translation the edition does not flag",
  /* Found while reviewing release 273. */
  "right-ho-jeeves": "first published in 1934; its edition's colophon gave 1922",
};

/* Books whose year was corrected after the slices were drawn: the year
   the slices were drawn with, so that every batch keeps its books. */
export const SLICE_YEAR = { "right-ho-jeeves": 1922 };

/* A site collection gathers pieces of several years under the year of
   its earliest (notes/quotes.md, step 7), so a piece may be later than
   PD_LAST_YEAR. Its candidates are proposed only when its author died in
   PD_LAST_YEAR or earlier, by src/_data/authorNotes.json ("he died in 1906", "he
   was killed in France ... of 1918"); with no year there, none. */
let _notes = null;
export function authorDied(author) {
  if (!_notes) { _notes = {}; try { _notes = read("src/_data/authorNotes.json"); } catch {} }
  const notes = _notes;
  const m = /\b(?:died|was killed)\b[^.;]*?\b(\d{4})\b/.exec(String(notes[author] || ""));
  return m ? Number(m[1]) : null;
}
export function collectionTooLate(title, author) {
  if (!isCollection(title)) return false;
  const d = authorDied(author);
  return !(d && d <= PD_LAST_YEAR);
}

/* The quotes on the site before batch 1, by the slug of the book their
   link names: a book with any is not in a batch. Recorded once so that
   a later batch's quotes never move the slices. */
export const BEFORE_FILE = "scripts/lib/quotes-batch-books.json";

const root = path.resolve(".");
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));

export const words = (t) => (String(t).match(/[\p{L}\p{N}’']+/gu) || []).length;
export const flat = (t) => String(t).toLowerCase().replace(/[’']/g, "").normalize("NFD").replace(/[̀-ͯ]/g, "").match(/[a-z0-9]+/g) || [];

/* A site collection (src/data/books: "Poetry", "Short Fiction", "Short
   Plays", "Mr. Mulliner Stories"): the work of a quote is the poem,
   story or play its chapter belongs to (notes/quotes.md, step 7). */
export const isCollection = (title) => /^(Poetry|Short Fiction|Short Plays|Essays|Selected Essays)$|\bStories$/.test(String(title));
export function workOfChapter(title) {
  const t = String(title || "").trim();
  const m = /^(.*?),\s*(Chapter|Part|Canto|Book|Act|Scene)\b.*$/.exec(t);
  return m ? { work: m[1].trim(), where: t.slice(m[1].length).replace(/^,\s*/, "") } : { work: t, where: "" };
}

/* ── Which books ─────────────────────────────────────────────────── */

export async function batchBooks(n) {
  const lib = read("src/data/library.json");
  const drafts = (await import(path.join(root, "src/_data/bookDrafts.js"))).default;
  const before = new Set(read(BEFORE_FILE).quoted);
  const eligible = [];
  for (const b of lib) {
    if (Object.hasOwn(drafts, b.slug) || before.has(b.slug) || Object.hasOwn(SKIP, b.slug)) continue;
    const py = Object.hasOwn(SLICE_YEAR, b.slug) ? SLICE_YEAR[b.slug] : b.pubYear;
    if (!(typeof py === "number" && py > 0 && py <= PD_LAST_YEAR)) continue;
    const d = read(`src/data/books/${b.slug}.json`);
    const src = d.source || {};
    if (src.name !== "Standard Ebooks") continue;
    if (Array.isArray(src.translators) && src.translators.length) continue;
    if (!/^en(-|$)/.test(String(src.language || ""))) continue;
    eligible.push(b.slug);
  }
  eligible.sort();
  return { eligible, books: eligible.slice(BATCH * (n - 1), BATCH * n) };
}

/* ── Sentences ───────────────────────────────────────────────────── */

const ABBR = /(?:\b(?:Mr|Mrs|Ms|Dr|St|Mt|Jr|Sr|Messrs|Mme|Mlle|Capt|Col|Gen|Lt|Sgt|Rev|Prof|Hon|Gov|Rep|Sen|vs|etc|viz|cf|No|Vol|ch|p|pp|i\.e|e\.g|[A-Z])\.)$/;
/* Cut a run of text into sentences, keeping each one's exact characters
   (line breaks too). A sentence ends at . ! ? (with any closing quote or
   bracket after it) before a space and a capital or an opening mark. */
export function sentences(text) {
  const out = [];
  let start = 0;
  const re = /[.!?]+[’”)\]]*(?=\s+[“‘"(]?[A-Z])/g;
  let m;
  while ((m = re.exec(text))) {
    const end = m.index + m[0].length;
    const before = text.slice(start, end);
    if (m[0].startsWith(".") && ABBR.test(before.replace(/[’”)\]]+$/, ""))) continue;
    out.push({ s: start, e: end });
    start = end;
    while (start < text.length && /\s/.test(text[start])) start++;
  }
  if (start < text.length) out.push({ s: start, e: text.length });
  return out.filter((x) => text.slice(x.s, x.e).trim());
}

/* ── Where the words can come from in a paragraph ────────────────── */

/* The runs of a paragraph a quote may be taken from, each with its
   offset: the narration of a paragraph with no speech in it, or one
   whole speech (between “ and ”) that is complete in itself. A play's
   speaker ("AUBREY.") is left out; a run with a stage direction in
   brackets is not used. */
export function runsOf(text, isPlay) {
  let t = text, off = 0;
  if (isPlay) {
    const m = /^([A-Z][A-Z .’'&-]{1,40})\.\s+/.exec(t);
    if (m) { off = m[0].length; t = t.slice(off); }
  }
  if (/[[\]]/.test(t)) return [];
  if (!/[“”]/.test(t)) return [{ text: t, off }];
  const runs = [];
  const re = /“([^“”]+)”/g;
  let m;
  while ((m = re.exec(t))) runs.push({ text: m[1], off: off + m.index + 1, speech: true });
  return runs;
}

/* ── How good a window is ────────────────────────────────────────── */

const GENERAL = new Set(`man men woman women life lives love world nature truth heart hearts soul souls mind minds time nothing everything everyone everybody every always never all none whoever whatever whoso people human mankind humanity happiness happy unhappy wisdom wise fool fools folly virtue virtues vice good evil friend friends friendship death die hope fear god youth age old money wealth poor rich poverty art arts beauty beautiful knowledge ignorance duty honour honor courage war peace liberty freedom justice power pride vanity sorrow joy pleasure pain kindness character habit habits experience society nobody anything genius success failure memory dream dreams faith reason labour labor work children child heaven soul thought thoughts truth lie lies love loves hate silence sleep laughter tears woman’s man’s nations nation country law laws religion conscience nature’s sin sins grief patience ambition fortune fame learning books book education marriage husband wife home time’s day night sun earth sea sky spring summer winter autumn flowers tree trees rose stars`.split(/\s+/));
const PRESENT = new Set("is are can cannot must should will may might does do has have makes make knows know loves love seems seem lies becomes become never always".split(" "));
const PAST = new Set("was were had did said went came looked took saw knew thought felt asked replied answered cried turned stood sat smiled laughed told gave began seemed shook nodded walked ran found left heard ago yesterday".split(" "));
const PERSONAL = new Set("he she him her his hers they them their theirs".split(" "));
const DEICTIC = new Set("this these here now today yesterday tomorrow presently tonight".split(" "));
const OPENERS = /^(And|But|Or|Nor|So|Yet|Then|Still|Besides|Moreover|Thus|Hence|Therefore|However|Also|Indeed|Well|Oh|Ah|Yes|No,|Why,|There,|Here|This|That|These|Those|It was|She|He|They|His|Her|Their|Him|Them|After|Before|When|While|As soon|At last|At length|Meanwhile|Suddenly)\b/;
const GOOD_OPENERS = /^(There is|There are|There was never|No man|No one|Nobody|Nothing|Every|All|He who|He that|She who|Those who|They who|Whoever|Whatever|A man|A woman|Men|Women|Life|Love|The man who|The world|The heart|The best|The worst|The only|The secret|The great|It is (a|the|not|better|always|never|easy|hard)|Never|Always|To be|To know|To love|What is|Happiness|Truth|Time|Death|Nature|Beauty|Youth|Age|Wisdom|Knowledge|Courage|Friendship)\b/;
const NAME_OK = new Set(["I", "God", "Heaven", "Nature", "Providence", "Fate", "Fortune", "Time", "Death", "Love", "Truth", "Lord", "English", "Englishman", "America", "American", "Americans", "England", "Christian", "Christ", "Bible", "Sunday", "Christmas", "O", "Oh", "Ah", "Sir", "Madam"]);

export function score(text) {
  const toks = String(text).match(/[\p{L}’']+/gu) || [];
  const lower = toks.map((w) => w.toLowerCase());
  let s = 0;
  const has = (set) => lower.filter((w) => set.has(w)).length;
  s += 1.2 * Math.min(6, has(GENERAL));
  s += 0.8 * Math.min(4, has(PRESENT));
  s -= 1.5 * has(PAST);
  /* "he who", "they that": general, not a character. */
  let personal = 0;
  for (let i = 0; i < lower.length; i++) if (PERSONAL.has(lower[i]) && !/^(who|that|whose|whom)$/.test(lower[i + 1] || "")) personal++;
  s -= 1.6 * personal;
  s -= 0.8 * has(DEICTIC);
  /* A name in the middle of a sentence ties the line to its scene. */
  const sentStart = new Set();
  String(text).replace(/(^|[.!?:;—]\s*[“‘]?|\n[“‘]?)(\p{Lu}[\p{L}’']*)/gu, (m, a, w) => { sentStart.add(w); return m; });
  let names = 0;
  toks.forEach((w, i) => { if (i > 0 && /^\p{Lu}/u.test(w) && !NAME_OK.has(w) && !sentStart.has(w)) names++; });
  s -= 2 * names;
  /* "I" telling what happened, not what is so. */
  const firstPast = lower.filter((w) => w === "i" || w === "me" || w === "my").length && has(PAST) ? 2 : 0;
  s -= firstPast;
  /* Talk between people in a scene: I and you, a question back. */
  s -= 1.2 * Math.min(3, lower.filter((w) => w === "i" || w === "me" || w === "my" || w === "i’m" || w === "i’ll" || w === "i’ve").length);
  s -= 0.6 * Math.min(4, lower.filter((w) => w === "you" || w === "your" || w === "you’re" || w === "you’ll").length);
  if (/(of course|Mr\.|Mrs\.|Miss|Sir|Madam)\b/.test(text)) s -= 1.5;
  if ((text.match(/\?/g) || []).length > 1) s -= 1.5;
  if (!has(GENERAL)) s -= 2;
  if (OPENERS.test(text)) s -= 3;
  if (GOOD_OPENERS.test(text)) s += 3;
  if (/[0-9]/.test(text)) s -= 2;
  if (/!/.test(text) && !/\n/.test(text)) s -= 1;
  /* Speech addressed to someone in the scene. */
  if (/\b(you|your)\b/i.test(text) && /\b(sir|madam|my dear|my boy|my lord|dear)\b/i.test(text)) s -= 2;
  /* Longer lines must earn their length. */
  const n = toks.length;
  if (n > 45) s -= 1;
  return Math.round(s * 10) / 10;
}

/* ── Is a window usable at all ───────────────────────────────────── */

export function usable(t) {
  const n = words(t);
  if (n < MIN_WORDS || n > MAX_WORDS) return "length";
  if (!/^[“‘]?\p{Lu}/u.test(t)) return "starts mid-sentence";
  if (!/[.!?][’”]?$/.test(t)) return "ends mid-sentence";
  if (/[()[\]{}<>_*#|\\/@=+…]|\.\.\./.test(t) || /—$/.test(t) || /—\s*[’”]?$/.test(t)) return "markup or a broken line";
  if (/["]/.test(t)) return "straight quote";
  if (!typedOk(t)) return "a character no keyboard types";
  if ((t.match(/\p{Lu}/gu) || []).length > t.length / 4) return "capitals";
  if ((t.match(/[\p{L}’'-]+/gu) || []).some((w) => w.length > 20)) return "a word too long for a phone's line";
  if (blockedIn(t).length) return "crude";
  /* Quotation marks inside must balance. */
  if ((t.match(/“/g) || []).length !== (t.match(/”/g) || []).length) return "quotation marks";
  if ((t.match(/‘/g) || []).length > (t.match(/’/g) || []).length) return "quotation marks";
  /* An opening single quote must close: a ’ after it that ends a word
     run, not an apostrophe inside a word. */
  for (const m of t.matchAll(/‘/g)) if (!/’(?![\p{L}])/u.test(t.slice(m.index))) return "quotation marks";
  return "";
}

/* ── Near duplicates ─────────────────────────────────────────────── */

export function shingles(t, k = 3) {
  const w = flat(t);
  const out = new Set();
  for (let i = 0; i + k <= w.length; i++) out.add(w.slice(i, i + k).join(" "));
  if (!out.size && w.length) out.add(w.join(" "));
  return out;
}
/* Two lines are near duplicates when most of the shorter one's runs of
   three words are in the other (a line inside a longer one, or the same
   line twice with a word changed). */
export function nearDup(a, b) {
  let inter = 0;
  const [s, l] = a.size <= b.size ? [a, b] : [b, a];
  for (const x of s) if (l.has(x)) inter++;
  return s.size ? inter / s.size >= 0.5 : false;
}
export class DupIndex {
  constructor() { this.items = []; this.by = new Map(); }
  add(id, text) {
    const sh = shingles(text);
    const i = this.items.length;
    this.items.push({ id, sh });
    for (const x of sh) { if (!this.by.has(x)) this.by.set(x, []); this.by.get(x).push(i); }
  }
  find(text) {
    const sh = shingles(text);
    const seen = new Set();
    for (const x of sh) for (const i of this.by.get(x) || []) {
      if (seen.has(i)) continue;
      seen.add(i);
      if (nearDup(sh, this.items[i].sh)) return this.items[i].id;
    }
    return null;
  }
}

/* ── One book ────────────────────────────────────────────────────── */

export function findInBook(slug, { minScore = MIN_SCORE } = {}) {
  const lib = read("src/data/library.json");
  const meta = lib.find((b) => b.slug === slug) || {};
  const d = read(`src/data/books/${slug}.json`);
  const isPlay = meta.genre === "play";
  const coll = isCollection(d.title);
  if (Object.hasOwn(NO_CANDIDATES, slug) || collectionTooLate(d.title, meta.author || d.author)) return [];
  const out = [];
  d.chapters.forEach((c, ch) => {
    (c.paragraphs || []).forEach((para, p) => {
      const isVerse = /\n/.test(para.text);
      const found = [];
      for (const run of runsOf(para.text, isPlay)) {
        const ss = sentences(run.text);
        for (let i = 0; i < ss.length; i++) {
          for (let j = i; j < ss.length && j < i + 4; j++) {
            const t = run.text.slice(ss[i].s, ss[j].e).trim();
            const n = words(t);
            if (n > MAX_WORDS) break;
            if (n < MIN_WORDS) continue;
            /* Verse: a whole line to a whole line. */
            if (isVerse) {
              const a = run.off + ss[i].s, b = run.off + ss[j].e;
              if (!(a === 0 || para.text[a - 1] === "\n") || !(b === para.text.length || para.text[b] === "\n")) continue;
            }
            if (usable(t)) continue;
            found.push({ t, sc: score(t), s: run.off + ss[i].s, e: run.off + ss[j].e, speech: !!run.speech });
          }
        }
      }
      /* The best windows of a paragraph that do not overlap. */
      found.sort((x, y) => y.sc - x.sc || words(x.t) - words(y.t));
      const taken = [];
      for (const f of found) {
        if (f.sc < minScore) break;
        if (taken.some((g) => f.s < g.e && g.s < f.e)) continue;
        taken.push(f);
      }
      for (const f of taken) {
        const w = coll ? workOfChapter(c.title) : null;
        out.push({
          slug, ch, p,
          author: meta.author || d.author,
          work: coll ? w.work : d.title,
          collection: coll,
          where: coll ? (w.where || "") : c.title || "",
          year: meta.pubYear,
          text: f.t,
          words: words(f.t),
          score: f.sc,
          speech: f.speech,
          link: `/read/?book=${slug}&ch=${ch}&p=${p}`,
        });
      }
    });
  });
  return out;
}

/* ── Main ────────────────────────────────────────────────────────── */

async function main() {
  const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, "").split("="); return [k, v ?? true]; }));
  if (!fs.existsSync(path.join(root, BEFORE_FILE))) {
    /* Written once, before the first batch's quotes went in. */
    const src = read("src/data/quote-sources.json");
    const quoted = [...new Set(Object.values(src).map((s) => (/^\/read\/\?book=([a-z0-9-]+)&/.exec(s.link || "") || [])[1]).filter(Boolean))].sort();
    fs.writeFileSync(path.join(root, BEFORE_FILE), JSON.stringify({ note: "The books with a quote on the site before batch 1 (December 1, 2026); scripts/find-quotes.mjs leaves them out of every batch.", quoted }, null, 1) + "\n");
  }
  const n = Number(args.batch || 0);
  if (args.book) {
    for (const c of findInBook(args.book, { minScore: Number(args.min ?? MIN_SCORE) })) console.log(`${c.score}\t${c.link}\t${c.text.replace(/\n/g, " / ")}`);
    return;
  }
  if (!n) { console.error("Give --batch=<n> or --book=<slug>."); process.exit(2); }
  const { eligible, books } = await batchBooks(n);
  if (args.list) { console.log(`${eligible.length} books in the rule; batch ${n}: ${books.length}`); console.log(books.join("\n")); return; }

  const quotes = read("src/data/quotes.json");
  const idx = new DupIndex();
  for (const q of quotes) if (!/^p-/.test(q.id)) idx.add(q.id, q.text);
  const cands = [];
  const dropped = { "near duplicate of a quote on the site": 0, "near duplicate of another candidate": 0 };
  for (const slug of books) {
    for (const c of findInBook(slug)) {
      const d = idx.find(c.text);
      if (d) { dropped[d.startsWith("c") && d.includes(":") ? "near duplicate of another candidate" : "near duplicate of a quote on the site"]++; continue; }
      c.key = `c${n}:${cands.length + 1}`;
      idx.add(c.key, c.text);
      cands.push(c);
    }
  }
  fs.mkdirSync(path.join(root, ".cache/quotes"), { recursive: true });
  fs.writeFileSync(path.join(root, `.cache/quotes/batch-${n}.json`), JSON.stringify({ batch: n, books, candidates: cands, dropped }, null, 1));
  const lines = [];
  let last = "";
  for (const c of cands) {
    if (c.slug !== last) { lines.push(`\n## ${c.slug} (${c.author}, ${c.year})`); last = c.slug; }
    lines.push(`${c.key.split(":")[1]}\t${c.score}\t${c.text.replace(/\n/g, " / ")}`);
  }
  fs.writeFileSync(path.join(root, `.cache/quotes/batch-${n}.txt`), lines.join("\n") + "\n");
  const per = new Map();
  for (const c of cands) per.set(c.slug, (per.get(c.slug) || 0) + 1);
  console.log(`batch ${n}: ${books.length} books (of ${eligible.length} in the rule), ${cands.length} candidates from ${per.size} of them`);
  console.log(`left out as near duplicates: ${JSON.stringify(dropped)}`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
