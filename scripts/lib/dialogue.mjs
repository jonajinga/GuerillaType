/* Dialogue mode's passages (release 82, plans/boards.md, "Release 82,
   Dialogue mode"): the spoken lines of the library's books and short
   stories, found at build time and written as /data/dialogue/<n>.json,
   which the practice page reads (src/assets/js/engine/dialogue.js holds
   the shapes, the lengths and the shard function).

   What counts as dialogue here:

   - Only a book of fiction (its genre one of FICTION_GENRES, by
     scripts/lib/book-facts.mjs and src/_data/bookMeta.js, so no poetry,
     play, essay, memoir or other nonfiction) that is on the site (not a
     draft), and every short story. Speeches, plays, poems and songs are
     not read at all.
   - A paragraph is spoken when it holds a line in double curly quotes
     and is mostly that line: it opens with the quotation mark, or the
     quoted words are at least half of it. A paragraph whose speech runs
     on into the next one (an opening mark and no closing one, as the
     editions print a long speech) is spoken too.
   - An exchange is a run of spoken paragraphs with no narration between
     them. A passage is an exchange from its first paragraph, whole when
     it fits, or as much of its start as fits a length, and it ends where
     a speech ends (a closing mark, or the end of a sentence), never in
     the middle of a speech or on a line broken off with a dash.
   - Left out: a paragraph with a chapter heading, a footnote mark or
     any markup ([ ] { } < > | _ * # and the like), a straight double
     quote, a line of verse, a character no keyboard types
     (util/typeset.js, typedOk), a paragraph mostly in capitals, a word
     of more than WORD_MAX characters (it would run off a 320 px
     phone's line, which holds 21, since the surface never breaks a
     word); a
     passage that begins in the middle of a sentence or of a speech
     begun before it; one of fewer than MIN_WORDS words.
   - The words are the edition's, untouched: its punctuation, its
     dashes and curly quotes. The word filter never reads them
     (CLAUDE.md).

   An even spread: each work gives at most PER_WORK passages of each
   length, picked evenly through it, one to an exchange, so a long
   novel does not crowd out a story. The same words found in two works
   (a story that is also in a collection) are kept once, for the first
   work read; stories are read first, so the credit is the story's own
   page. */

import fs from "node:fs";
import path from "node:path";
import { pageStarts, pageOf } from "../../src/assets/js/engine/book-structure.js";
import { typedOk } from "../../src/assets/js/util/typeset.js";
import { bookFacts } from "./book-facts.mjs";
import { DIALOGUE_SHARDS, DIALOGUE_LENGTHS, DIALOGUE_MIN, DIALOGUE_MAX, dialogueShardOf, dialogueBucket, dialogueChars } from "../../src/assets/js/engine/dialogue.js";

export const FICTION_GENRES = new Set(["fiction", "adventure", "mystery", "scifi", "fantasy", "gothic", "children", "stories", "fables"]);
export const PER_WORK = { short: 3, medium: 2, long: 1 };
export const MIN_WORDS = 12;
const PARA_MAX = 700;
export const WORD_MAX = 20;

const OPEN = "“", CLOSE = "”";
/* Markup, footnote marks and signs a chapter heading or an apparatus
   carries; a paragraph with any of them is not read. */
const MARKUP = /[[\]{}<>|_*#@\\~^=+†‡§¹²³⁰-⁹"]/;
const HEADING = /^\s*[“‘]?\s*(chapter|book|part|volume|section|canto|act|scene|letter|footnote|note)\b\s*[\divxlc]/i;
/* A footnote's number stuck to a word ("word12"), or a number in
   brackets the markup rule already refuses. */
const STUCK_NUMBER = /\p{L}\d/u;

/* How the double quotes fall in a paragraph, read in order: each
   opening mark starts a speech and each closing one ends it. `startsInside`:
   its first mark closes a speech begun before it (a paragraph of a long
   speech printed without its opening mark); `runsOn`: a speech is still
   open at its end; `ok`: no mark out of turn (a closing one with no
   speech open but the first, or an opening one inside a speech). */
export function quoteShape(t) {
  let opens = 0, closes = 0, inside = 0, depth = 0, startsInside = false, ok = true;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (c === OPEN) { opens++; if (depth) ok = false; depth = 1; continue; }
    if (c === CLOSE) {
      if (!depth) { if (!opens && !closes) startsInside = true; else ok = false; }
      closes++; depth = 0; continue;
    }
    if (depth) inside++;
  }
  return { opens, closes, inside, startsInside, runsOn: depth === 1, ok };
}

/* Is this paragraph clean enough to type as it stands? */
export function cleanParagraph(t) {
  if (typeof t !== "string" || !t || t.length > PARA_MAX) return false;
  if (t.includes("\n") || t !== t.trim()) return false;
  if (!typedOk(t)) return false;
  if (MARKUP.test(t) || HEADING.test(t) || STUCK_NUMBER.test(t)) return false;
  const letters = t.replace(/[^\p{L}]/gu, "");
  const caps = t.replace(/[^\p{Lu}]/gu, "");
  if (letters.length > 10 && caps.length / letters.length > 0.5) return false;
  /* A word the typing surface cannot break: no more than WORD_MAX
     characters between spaces (words joined by dashes count as one), so
     every line fits a 320 px phone, which holds 21. */
  if (t.split(" ").some((w) => [...w].length > WORD_MAX)) return false;
  return true;
}

/* A spoken paragraph: { runsOn } when it is, null when it is not. */
export function spoken(t) {
  if (!cleanParagraph(t)) return null;
  const s = quoteShape(t);
  if (!s.opens || !s.ok || s.startsInside) return null;
  if (!t.startsWith(OPEN) && s.inside < t.length * 0.5) return null;
  return { runsOn: s.runsOn };
}

/* Does a passage end well on this paragraph? */
function endsWell(t, info) {
  if (info.runsOn) return false;
  if (/[—–⸺⸻-]”?$/.test(t) || /\.\.\.\s*”?$/.test(t)) return false;
  return /[.!?]”?$|”$/.test(t);
}

/* Is a speech still open where paragraph i begins? The nearest paragraph
   before it with any double quotes left one open (an edition prints a
   speech of several paragraphs with an opening mark on each and a
   closing one on the last, and now and then a paragraph of it with
   none). */
function speechOpenBefore(texts, i) {
  for (let k = i - 1; k >= 0 && k >= i - 6; k--) {
    const s = quoteShape(String(texts[k] || ""));
    if (s.opens + s.closes) return s.runsOn;
  }
  return false;
}

/* A passage reads on its own when it is an exchange (two turns or
   more: a paragraph that does not carry on the speech before it), or
   when it says who speaks (words outside the quotation marks). */
function readsAlone(run, upto) {
  let turns = 1;
  for (let k = 1; k <= upto; k++) if (!run[k - 1].info.runsOn) turns++;
  if (turns >= 2) return true;
  /* One speech alone: it needs its "said X", and a thought ("she
     thought") is not a spoken line. */
  const said = run.slice(0, upto + 1).map((r) => outside(r.t)).join(" ");
  if (/\b(thought|thinks|thinking|wondered|reflected|mused|wrote|read)\b/i.test(said)) return false;
  return (said.match(/\p{L}{2,}/gu) || []).length >= 2;
}
/* The words of a paragraph outside its double quotes. */
function outside(t) {
  let out = "", depth = 0;
  for (const c of t) {
    if (c === OPEN) { depth = 1; continue; }
    if (c === CLOSE) { depth = 0; continue; }
    if (!depth) out += c;
  }
  return out;
}

const words = (text) => text.join(" ").split(/\s+/).filter(Boolean).length;

/* Every candidate passage of one chapter: { p, text, bucket, run }. */
export function chapterPassages(texts) {
  const out = [];
  let i = 0;
  while (i < texts.length) {
    const first = spoken(texts[i]);
    if (!first) { i++; continue; }
    /* The exchange: this paragraph and the spoken ones after it. */
    const run = [];
    let j = i;
    for (; j < texts.length; j++) {
      const info = spoken(texts[j]);
      if (!info) break;
      run.push({ t: texts[j], info });
    }
    const prev = i > 0 ? String(texts[i - 1] || "") : "";
    /* Not one that carries on a speech begun in the narration before it,
       nor one that opens in the middle of a sentence. */
    const carries = speechOpenBefore(texts, i);
    const midSentence = /^“?\s*\p{Ll}/u.test(run[0].t);
    if (!carries && !midSentence) {
      const best = {};
      const text = [];
      for (let k = 0; k < run.length; k++) {
        text.push(run[k].t);
        const n = dialogueChars(text);
        if (n > DIALOGUE_MAX) break;
        if (n < DIALOGUE_MIN || !endsWell(run[k].t, run[k].info) || words(text) < MIN_WORDS || !readsAlone(run, k)) continue;
        best[dialogueBucket(text)] = text.slice();
      }
      for (const b of DIALOGUE_LENGTHS) if (best[b]) out.push({ p: i, text: best[b], bucket: b, run: i });
    }
    i = j;
  }
  return out;
}

/* Up to `n` of a list, spread evenly through it. */
function spread(list, n) {
  if (list.length <= n) return list.slice();
  const out = [];
  for (let k = 0; k < n; k++) out.push(list[Math.floor(((k + 0.5) * list.length) / n)]);
  return out;
}

/* The passages one work gives, with the even spread. */
export function workPassages(work, kind) {
  const cands = [];
  (work.chapters || []).forEach((c, ci) => {
    const texts = (c.paragraphs || []).map((p) => String((p && p.text) || ""));
    const found = chapterPassages(texts);
    if (!found.length) return;
    const starts = pageStarts(texts);
    for (const f of found) cands.push({ ...f, ch: ci, chapter: String(c.title || ""), page: pageOf(starts, f.p), runKey: `${ci}:${f.run}` });
  });
  const used = new Set();
  const out = [];
  /* The longest first, so an exchange that fits only a long passage is
     not taken by its own short start. */
  for (const b of ["long", "medium", "short"]) {
    const pool = cands.filter((c) => c.bucket === b && !used.has(c.runKey));
    for (const c of spread(pool, PER_WORK[b])) {
      if (used.has(c.runKey)) continue;
      used.add(c.runKey);
      out.push({
        id: `${work.slug}.${c.ch}.${c.p}`,
        kind,
        slug: work.slug,
        title: work.title || "",
        author: work.author || "",
        ch: c.ch,
        chapter: c.chapter,
        page: c.page,
        p: c.p,
        text: c.text,
      });
    }
  }
  return out.sort((a, b) => a.ch - b.ch || a.p - b.p);
}

const sameWords = (text) => text.join(" ").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().slice(0, 160);

/* Gathers the passages work by work, as the build reads each one
   (scripts/lib/book-parts.mjs, writeBookParts, hands every story and
   book it reads to `story` and `book`, so no file is read twice), and
   settles them at the end in one order whatever order the files came
   in: the stories, then the books, each by slug. `meta` is
   src/_data/bookMeta.js, for a book's genre; the books held back
   (src/_data/bookDrafts.js) never reach it, as writeBookParts skips
   them. */
export function dialogueCollector({ meta = {} } = {}) {
  const found = { story: new Map(), book: new Map() };
  return {
    /* `slug`: the file's name, which is the address the reader is at. */
    story(work, slug = work && work.slug) {
      if (work && slug && Array.isArray(work.chapters)) found.story.set(slug, workPassages({ ...work, slug }, "story"));
    },
    book(work, slug = work && work.slug) {
      if (!work || !slug || !Array.isArray(work.chapters)) return;
      if (!FICTION_GENRES.has(bookFacts(work, meta[slug]).genre)) return;
      found.book.set(slug, workPassages({ ...work, slug }, "book"));
    },
    result() {
      const passages = [];
      const seen = new Set();
      const works = { story: 0, book: 0 };
      for (const kind of ["story", "book"]) {
        for (const slug of [...found[kind].keys()].sort()) {
          let n = 0;
          for (const x of found[kind].get(slug)) {
            const key = sameWords(x.text);
            if (seen.has(key)) continue;
            seen.add(key);
            passages.push(x);
            n++;
          }
          if (n) works[kind]++;
        }
      }
      return { passages, works };
    },
  };
}

/* Every passage, read straight from the files (the gate's node half,
   scripts/check-dialogue.mjs, when there is no build to read).
   `drafts` is src/_data/bookDrafts.js. */
export function buildDialogue({ booksDir = path.resolve("src/data/books"), storiesDir = path.resolve("src/data/stories"), drafts = {}, meta = {} } = {}) {
  const c = dialogueCollector({ meta });
  const read = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")) : []);
  for (const [dir, kind] of [[storiesDir, "story"], [booksDir, "book"]]) {
    for (const f of read(dir)) {
      if (kind === "book" && Object.hasOwn(drafts, f.slice(0, -5))) continue;
      let w;
      try { w = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); } catch { continue; }
      c[kind](w, f.slice(0, -5));
    }
  }
  return c.result();
}

/* The files: /data/dialogue/<n>.json, each an array of passages. Any
   file an earlier build left that this one does not write is removed. */
export function writeDialogue(outDir, passages) {
  const shards = Array.from({ length: DIALOGUE_SHARDS }, () => []);
  for (const x of passages) shards[dialogueShardOf(x.id)].push(x);
  fs.mkdirSync(outDir, { recursive: true });
  const names = new Set();
  shards.forEach((list, n) => {
    fs.writeFileSync(path.join(outDir, `${n}.json`), JSON.stringify(list));
    names.add(`${n}.json`);
  });
  for (const f of fs.readdirSync(outDir)) if (!names.has(f)) fs.rmSync(path.join(outDir, f), { force: true });
  return shards.map((s) => s.length);
}
