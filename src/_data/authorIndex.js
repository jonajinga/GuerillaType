/* The authors and the sources that lead somewhere (lib/authors.js): what
   /authors/ (src/authors.njk) lists, the files its entries are read from
   (/data/authors/<n>.json, src/authors-shards.njk), the search's list of
   authors (/data/authors.json) and the names and sources the browser
   links (/data/links.json, util/work-links.js).

   A DEFAULT EXPORT ONLY (see quotes.js). */

import { buildAuthorIndex, KINDS, SPLIT_NAMES } from "../../lib/authors.js";
import { AUTHOR_SHARDS, authorShardOf } from "../assets/js/util/author-names.js";
import { sourceHref } from "../assets/js/util/work-links.js";
import fs from "node:fs";
import path from "node:path";
import books from "./books.js";
import { loadCovers, coverOf } from "../../lib/covers.js";
import { lifeLine } from "../../lib/author-lives.js";

function load() {
  const x = buildAuthorIndex();
  const nouns = Object.fromEntries(KINDS.map(([k, one, many]) => [k, [one, many]]));
  /* "3 books · 12 quotes", in KINDS' order. */
  const summary = (c) => KINDS.filter(([k]) => c[k]).map(([k, one, many]) => `${c[k].toLocaleString("en-US")} ${c[k] === 1 ? one : many}`).join(" · ");
  const authors = x.authors.map((a) => ({ slug: a.slug, name: a.name, names: a.names, total: a.total, counts: a.counts, summary: summary(a.counts), kinds: Object.keys(a.counts) }));
  const shards = Array.from({ length: AUTHOR_SHARDS }, (_, n) => ({ n, items: {} }));
  /* An author's page (pages/authors-boot.js; plans/apple-sitewide.md,
     phase 1) opens on their name, their life in one line and the note
     on them (src/_data/authorNotes.json, by any name the data gives
     them; lib/author-lives.js reads the line out of the note), then
     their books as covers, each with its year and the share the visitor
     has typed: a book's row is [title, href, year, cover, paragraphs],
     the cover's address or "" for a book without one. */
  let notes = {};
  try { notes = JSON.parse(fs.readFileSync(path.resolve("src/_data/authorNotes.json"), "utf8")); } catch {}
  const covers = loadCovers();
  const bookBy = new Map(books.map((b) => [`/library/${b.slug}/`, b]));
  for (const a of x.authors) {
    const note = a.names.map((nm) => notes[nm]).find((t) => typeof t === "string" && t.trim()) || "";
    const l = { ...a.listed };
    if (l.book) l.book = l.book.map(([t, href, year]) => {
      const b = bookBy.get(href);
      const cv = b ? coverOf(b, covers) : null;
      return [t, href, year, cv ? cv.avif : "", b ? b.paragraphCount : 0];
    });
    const item = { n: a.name, c: a.counts, l, s: a.lists };
    if (note) { item.o = note; const w = lifeLine(note); if (w) item.w = w; }
    if (a.quoteSample && a.quoteSample.length) item.q = a.quoteSample;
    shards[authorShardOf(a.slug)].items[a.slug] = item;
  }
  /* An address that named two people at once, before they were told
     apart (lib/authors.js, SPLIT_NAMES): its entry is a choice between
     them, [name, slug, life line] for each that has a page. */
  for (const [old, names] of Object.entries(SPLIT_NAMES)) {
    if (x.authors.some((a) => a.slug === old)) continue;
    const to = names.map((nm) => x.authors.find((a) => a.names.includes(nm))).filter(Boolean);
    if (to.length < 2) continue;
    const base = String(names[0]).replace(/\s*\(\d{4}\)$/, "");
    shards[authorShardOf(old)].items[old] = { n: base, x: to.map((a) => [a.name, a.slug, shards[authorShardOf(a.slug)].items[a.slug].w || ""]) };
  }
  /* The work each quote in the list is from, for the rows the quotes
     list draws from /data/quotes-list.json (src/quotes-list-data.njk):
     each page once, [href, the work's title when the quote names a part
     of it], and each quote's index into them. */
  const quoteWorks = { works: [], at: {} };
  const seen = new Map();
  let quotes = [];
  try { quotes = JSON.parse(fs.readFileSync(path.resolve("src/data/quotes.json"), "utf8")); } catch {}
  for (const q of Array.isArray(quotes) ? quotes : []) {
    const href = q && q.source ? sourceHref(x.links, q.source, q.author, `quote:${q.id}`) : "";
    if (!href) continue;
    if (!seen.has(href)) { seen.set(href, quoteWorks.works.length); quoteWorks.works.push([href, x.links.t[href] || ""]); }
    quoteWorks.at[q.id] = seen.get(href);
  }
  return { authors, shards, quoteWorks, links: x.links, stats: x.stats, nouns, kinds: KINDS.filter(([k]) => x.authors.some((a) => a.counts[k])).map(([k, , many]) => [k, many[0].toUpperCase() + many.slice(1)]) };
}

export default load();
