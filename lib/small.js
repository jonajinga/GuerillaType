/* The small build (GT_SMALL=1; plans/open-source.md, "A small build").

   The site's reading data is big: 1,585 books (925 MB), the 1911
   encyclopedia (239 MB) and the dictionary. A full build takes several
   minutes and writes about 2 GB. With GT_SMALL=1 the build still makes
   every kind of page, but from a sample: twelve books and about a hundred
   encyclopedia articles, so a first build takes a minute or two and writes
   about 750 MB, where a full one writes 2 GB. Its pages are not
   minified (eleventy.config.js), since that was most of its time. Without GT_SMALL nothing here does anything, and the
   build is what it always was.

   A page that links to a book or an article outside the sample leads to
   the not-found page in a small build. That is expected.

   A book outside the sample is treated as a draft is (src/_data/
   bookDrafts.js): it is left out of every list, page and file. */
import fs from "node:fs";
import path from "node:path";
import { EB_DIR, writeEb1911 } from "./eb1911.js";
import season from "../src/assets/js/engine/site-book-season.js";

export const SMALL = process.env.GT_SMALL === "1";

/* Twelve books of every shape: novels, a short one, a play of each kind,
   a story, an essay; and the site's book this season, which the build
   with accounts has a page for (src/site-book.njk). */
export const SMALL_BOOKS = new Set([
  "pride-and-prejudice", "frankenstein", "dracula", "a-christmas-carol",
  "treasure-island", "the-time-machine", "peter-pan", "heart-of-darkness",
  "hamlet", "romeo-and-juliet", "the-call-of-cthulhu", "a-modest-proposal",
  season.slug,
]);

export const bookInSample = (slug) => !SMALL || SMALL_BOOKS.has(slug);

/* Every book file's slug that is not in the sample, as the keys of a
   draft list. Empty when not SMALL. */
export function outsideSample(dir = path.resolve("src/data/books")) {
  const out = {};
  if (!SMALL || !fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith(".json")) continue;
    const slug = f.slice(0, -5);
    if (!SMALL_BOOKS.has(slug)) out[slug] = "Outside the small build's sample (GT_SMALL=1).";
  }
  return out;
}

/* The encyclopedia's sample: every 10th text file's first article, about
   a hundred spread from A to Z. The files are written once per build to
   .cache/eb1911-small/, in the same layout as src/data/eb1911/, so the
   pages (src/_data/eb1911.js) and the copy to _site/data read them the
   same way. Null when not SMALL or when there is no encyclopedia. */
export const EB_SMALL_DIR = ".cache/eb1911-small";
const EB_EVERY = 10;
let ebMemo;
export function smallEb1911Dir() {
  if (!SMALL) return null;
  if (ebMemo !== undefined) return ebMemo;
  ebMemo = null;
  const src = path.resolve(EB_DIR);
  if (!fs.existsSync(path.join(src, "index.json"))) return ebMemo;
  const index = JSON.parse(fs.readFileSync(path.join(src, "index.json"), "utf8"));
  const articles = [];
  for (let k = 0; k < index.s.length; k += EB_EVERY) {
    const shard = JSON.parse(fs.readFileSync(path.join(src, "a", `${k}.json`), "utf8"));
    const [id, f] = Object.entries(shard)[0] || [];
    if (!id) continue;
    /* The shard's form (lib/eb1911.js fileForm) back to an article. */
    articles.push({ id, title: f.t, by: f.by, volume: f.v, page: f.pg, quality: f.q != null ? f.q : 3, chars: f.n, chapters: f.c.map(([title, paragraphs]) => ({ title, paragraphs })) });
  }
  const dest = path.resolve(EB_SMALL_DIR);
  writeEb1911(articles, dest);
  ebMemo = dest;
  return ebMemo;
}
