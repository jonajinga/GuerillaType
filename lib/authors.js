/* The authors, and the texts on the site their names and sources lead to
   (the owner's request of 9 November 2026: "when a quote or some other
   text is up and below it is its source listed and it exists on our site
   users should be able to click it as a link and go to it. same with
   authors").

   Read at build time from the same files the pages are made from. Two
   things come out of it:

   1. The authors: everyone named as the author, writer or speaker of a
      book, story, poem, speech, song, rhyme, tongue twister, fable,
      self-talk line or quote. A name is read as a person by
      authorKey(): accents, full stops, spaces and a gloss in brackets
      do not count ("W.B. Yeats" is "W. B. Yeats", "Mark Twain (Samuel
      Clemens)" is "Mark Twain", though a bracketed birth year tells two
      people of one name apart), and SAME_PERSON joins the few names the
      data spells two ways, each checked by hand. Nothing else is
      joined: two people never share an entry. A credit of several
      people names each (util/author-names.js). Someone with two or more
      texts here has an entry on /authors/ (src/authors.njk), at
      /authors/?a=<slug>, and their name links there wherever it shows.
      Someone with one text has nothing else to go to, so their name
      stays plain.

   2. The sources: the work a quote, a self-talk line, a poem, a rhyme
      or a song is taken from, when that work has a page here. A quote
      that records where it was read on this site (quote-sources.json,
      `link`: /read/?book=<slug>) is matched by that slug. Anything else
      is matched by its work's title and its author, both normalized
      (normTitle, authorKey), and only when exactly one text here has
      both; a source that matches nothing, or more than one thing,
      stays plain text. Nothing is matched in the browser: it looks up
      what this wrote in /data/links.json.

   scripts/check-source-links.mjs holds the pages and the files to this.
   A DEFAULT-FREE MODULE: imported by src/_data/authorIndex.js, by
   eleventy.config.js (the authorLinks and workHref filters) and by the
   gate. */

import fs from "node:fs";
import path from "node:path";
import slugifyLib from "@sindresorhus/slugify";
import { splitAuthors, isPerson } from "../src/assets/js/util/author-names.js";
import { loadSet } from "./rhyme-list.js";
import { outsideSample } from "./small.js";

/* An author's slug: "emile-coue" from "Émile Coué". */
export const slugify = (s) => slugifyLib(String(s), { decamelize: false });
/* The site's own `slugify` filter (eleventy.config.js), which the lists'
   author filters are made with (data-f-by="{{ a | slugify }}"), so a
   link to a list chosen by one author takes the value the list has. */
export const listSlug = (s) => String(s || "").toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-");

const fold = (s) => String(s || "").normalize("NFKD").replace(/[̀-ͯ]/g, "");

/* Names the data spells in two ways for one person, checked by hand:
   key -> the key it joins. Never a guess from a surname. */
const SAME_PERSON = {
  williambutleryeats: "wbyeats",
  marcustulliuscicero: "cicero",
  johannwolfgangvongoethe: "jwvongoethe",
  aleksandrikuprin: "aleksandrkuprin",
};

/* Two people the data names alike, told apart by the year each was born
   in brackets after the name: "Samuel Butler (1612)" wrote
   Hudibras and "Samuel Butler (1835)" wrote Erewhon. A bracketed year
   is part of the name, so authorKey keeps it; any other bracket is a
   gloss and goes. The address the shared name had, which named them
   both, opens a choice between them on /authors/ (src/_data/authorIndex.js,
   pages/authors-boot.js): old slug -> the names it now splits into. */
export const SPLIT_NAMES = {
  "samuel-butler": ["Samuel Butler (1612)", "Samuel Butler (1835)"],
};

export function authorKey(name) {
  const k = fold(name).replace(/\s*\((?!\d{4}\))[^)]*\)\s*/g, " ").toLowerCase().replace(/[^a-z0-9]/g, "");
  return SAME_PERSON[k] || k;
}

/* A title as it is matched: no accents, case, punctuation or leading
   article, and "&" read as "and". */
export function normTitle(t) {
  return fold(t).toLowerCase().replace(/&/g, " and ").replace(/[’'`]/g, "").replace(/[^a-z0-9]+/g, " ").trim().replace(/^(the|a|an) /, "");
}

/* "Shakespeare" from "William Shakespeare", for the order of the list. */
function surname(a) {
  const w = String(a || "").replace(/\s*\(.*?\)\s*/g, " ").replace(/,? (Jr\.|Sr\.|the Younger|the Elder)$/, "").trim().split(/\s+/);
  return w.length ? w[w.length - 1] : "";
}

function read(file, fallback) {
  try { return JSON.parse(fs.readFileSync(path.resolve(file), "utf8")); } catch { return fallback; }
}
function readDir(dir) {
  const d = path.resolve(dir);
  if (!fs.existsSync(d)) return [];
  return fs.readdirSync(d).filter((f) => f.endsWith(".json")).map((f) => read(path.join(d, f), null)).filter(Boolean);
}
function bookDrafts() {
  /* src/_data/bookDrafts.js is a module with a default export of slugs;
     read its keys as text so this stays synchronous. */
  try {
    const src = fs.readFileSync(path.resolve("src/_data/bookDrafts.js"), "utf8");
    const body = src.slice(src.indexOf("export default"));
    return new Set([...body.matchAll(/^\s*"([a-z0-9-]+)"\s*:/gm)].map((m) => m[1]).concat(Object.keys(outsideSample())));
  } catch { return new Set(); }
}

/* Every kind, in the order an author's page lists them: [key, one, many]. */
export const KINDS = [
  ["book", "book", "books"],
  ["story", "short story", "short stories"],
  ["poem", "poem", "poems"],
  ["speech", "speech", "speeches"],
  ["song", "song", "songs"],
  ["rhyme", "rhyme", "rhymes"],
  ["twister", "tongue twister", "tongue twisters"],
  ["parable", "fable", "fables"],
  ["selftalk", "self-talk line", "self-talk lines"],
  ["quote", "quote", "quotes"],
];
/* The kinds an author's page lists one by one, each to its own page; the
   rest it counts, with a link to their list chosen by this author. */
export const LISTED = new Set(["book", "story", "poem", "speech"]);
/* The list page and its author filter for each counted kind. */
const LIST_OF = { song: "/songs/", rhyme: "/rhymes/", twister: "/tongue-twisters/", parable: "/parables/", selftalk: "/self-talk/", quote: "/quotes/" };
/* The order of preference for the name an author is shown by. */
const NAME_RANK = { book: 0, story: 1, poem: 2, speech: 3, selftalk: 4, song: 5, rhyme: 6, twister: 7, parable: 8, quote: 9 };

/* How many of an author's quotes their page shows, whole: the shortest
   (buildAuthorIndex); the rest are a link away, in the quotes list
   chosen by them. */
export const QUOTES_SHOWN = 5;

let memo = null;
export function buildAuthorIndex() {
  if (memo) return memo;
  const drafts = bookDrafts();

  /* ── The texts with pages, the places a source can lead ── */
  const works = [];
  const library = read("src/data/library.json", []).filter((b) => b && b.slug && !drafts.has(b.slug));
  for (const b of library) works.push({ kind: "book", id: b.slug, title: b.title, author: b.author, year: typeof b.pubYear === "number" ? b.pubYear : null, href: `/library/${b.slug}/` });
  for (const s of readDir("src/data/stories")) if (s.slug) works.push({ kind: "story", id: s.slug, title: s.title, author: s.author, year: Number(s.year) || null, href: `/stories/${s.slug}/` });
  for (const s of readDir("src/data/speeches")) if (s.slug) works.push({ kind: "speech", id: s.slug, title: s.title, author: s.author, year: Number(s.yearNum || s.year) || null, href: `/speeches/${s.slug}/` });
  for (const p of read("src/data/poetry.json", [])) if (p && p.id && p.text) works.push({ kind: "poem", id: p.id, title: p.title, author: p.author, year: Number(p.year) || null, href: `/poetry/${p.id}/` });
  for (const w of works) w.keys = new Set([authorKey(w.author), ...splitAuthors(w.author).map(authorKey)]);
  /* A quote's `link` reads a book, a story or a speech by its slug, which
     names its files under /data/books/. */
  const bySlug = new Map(works.filter((w) => w.kind !== "poem").map((w) => [w.id, w]));
  const byTitle = new Map();
  for (const w of works) {
    const k = normTitle(w.title);
    if (!byTitle.has(k)) byTitle.set(k, []);
    byTitle.get(k).push(w);
  }

  /* The one text here with this title by this author, or null. A part of
     a larger work (a poem, an essay, a speech; sourceKind "part") is
     looked for among the poems, stories and speeches first, and a work
     standing alone among the books; more than one left is no match. */
  function resolve(title, author, hint) {
    if (!title || !author) return null;
    const ak = authorKey(author);
    const parts = splitAuthors(author).map(authorKey);
    const c = (byTitle.get(normTitle(title)) || []).filter((w) => w.keys.has(ak) || parts.some((p) => w.keys.has(p)));
    if (c.length <= 1) return c[0] || null;
    const pref = c.filter((w) => (hint === "part" ? w.kind !== "book" : w.kind === "book"));
    return pref.length === 1 ? pref[0] : null;
  }

  /* ── Who wrote what ── */
  const people = new Map(); // key -> { names: Map(name -> { n, rank }), items: { kind: [...] }, by: { kind: Map(name -> n) } }
  function credit(name, kind, item) {
    for (const one of splitAuthors(name)) {
      if (!isPerson(one)) continue;
      const k = authorKey(one);
      if (!k) continue;
      if (!people.has(k)) people.set(k, { key: k, names: new Map(), items: {}, by: {} });
      const p = people.get(k);
      const nm = p.names.get(one) || { n: 0, rank: 99 };
      nm.n++;
      nm.rank = Math.min(nm.rank, NAME_RANK[kind]);
      p.names.set(one, nm);
      (p.items[kind] = p.items[kind] || []).push(item);
      /* The exact string a list's author filter is made from: the whole
         credit, as the list writes it. */
      const by = (p.by[kind] = p.by[kind] || new Map());
      by.set(name, (by.get(name) || 0) + 1);
    }
  }
  for (const w of works) credit(w.author, w.kind, w);
  const songs = read("scripts/lib/songs.json", []);
  for (const s of songs) credit(s.writer, "song", { id: s.id, title: s.title });
  const rhymes = loadSet("rhyme");
  for (const r of rhymes) credit(r.writer, "rhyme", { id: r.id, title: r.title });
  const twisters = loadSet("twister");
  for (const r of twisters) credit(r.writer, "twister", { id: r.id, title: r.title });
  /* Every fable is Aesop's: each one's id and its edition say so
     (src/data/parables.json, "p-aesop-…", "Aesop's Fables"). */
  const parables = read("src/data/parables.json", []).filter((p) => p && p.id && p.text);
  for (const p of parables) if (/^p-aesop-/.test(p.id) && /Aesop/.test(p.source || "")) credit("Aesop", "parable", { id: p.id, title: p.title });
  const st = read("scripts/lib/self-talk.json", { sources: [], lines: [] });
  const stSource = new Map((st.sources || []).map((s) => [s.id, s]));
  for (const l of st.lines || []) { const s = stSource.get(l.source); if (s) credit(s.writer, "selftalk", { id: l.id }); }
  const quotes = read("src/data/quotes.json", []).filter((q) => q && q.id && q.text);
  for (const q of quotes) credit(q.author, "quote", { id: q.id, text: q.text });

  /* ── The authors with two texts or more ── */
  const used = new Set();
  const authors = [];
  for (const p of people.values()) {
    const total = Object.values(p.items).reduce((n, l) => n + l.length, 0);
    if (total < 2) continue;
    const name = [...p.names].sort((a, b) => a[1].rank - b[1].rank || b[1].n - a[1].n || a[0].localeCompare(b[0]))[0][0];
    let slug = slugify(name) || "author";
    for (let i = 2; used.has(slug); i++) slug = `${slugify(name)}-${i}`;
    used.add(slug);
    const counts = {};
    for (const [k] of KINDS) if (p.items[k]) counts[k] = p.items[k].length;
    const listed = {};
    for (const k of LISTED) if (p.items[k]) {
      listed[k] = p.items[k].slice().sort((a, b) => (a.year ?? 1e9) - (b.year ?? 1e9) || a.title.localeCompare(b.title)).map((w) => [w.title, w.href, w.year]);
    }
    /* Each counted kind's list, filtered to this author: one link for
       each way the data writes the name (a quote by "W.B. Yeats" and one
       by "W. B. Yeats" are two choices in the quotes' author filter). */
    const lists = {};
    for (const k of Object.keys(LIST_OF)) if (p.by[k]) {
      lists[k] = [...p.by[k]].map(([nm, n]) => [k === "parable" || k === "twister" ? LIST_OF[k] : `${LIST_OF[k]}?by=${listSlug(nm)}`, n, nm]);
    }
    /* A few of their quotes, shown whole on their page under Quotes
       (plans/apple-sitewide.md, phase 1): [id, text]. Text is never cut
       off, so the page keeps its calm by showing the shortest few, in
       the order of the quotes' file; the rest are a link away. */
    const quotes = p.items.quote || [];
    const short = new Set(quotes.map((q, i) => [String(q.text).length, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, QUOTES_SHOWN).map(([, i]) => i));
    const quoteSample = quotes.filter((q, i) => short.has(i)).map((q) => [q.id, q.text]);
    authors.push({ slug, name, key: p.key, names: [...p.names.keys()], sort: `${surname(name)} ${name}`.toLowerCase(), total, counts, listed, lists, quoteSample });
  }
  authors.sort((a, b) => a.sort.localeCompare(b.sort));
  const byKey = new Map(authors.map((a) => [a.key, a]));
  const nameToSlug = {};
  for (const a of authors) for (const n of a.names) nameToSlug[n] = a.slug;
  /* Any other spelling that reads as one of them (a credit split into
     its people is looked up part by part). */
  const authorOf = (name) => (isPerson(name) ? byKey.get(authorKey(name)) || null : null);

  /* ── The sources, matched once here ── */
  const stats = {};
  const tally = (kind, ok) => { const s = (stats[kind] = stats[kind] || { shown: 0, linked: 0 }); s.shown++; if (ok) s.linked++; };
  const byPair = new Map(); // "title\nauthor" -> href, or null when two texts disagree
  const byId = {};
  const titles = {};
  const pair = (title, author) => `${title}\n${author}`;
  function note(kind, id, title, author, w) {
    tally(kind, !!w);
    if (!w) return;
    const k = pair(title, author);
    if (!byPair.has(k)) byPair.set(k, w.href);
    else if (byPair.get(k) !== w.href) byPair.set(k, null);
    byId[`${kind}:${id}`] = { href: w.href, k };
    /* A part read in a larger work (a poem in "Poetry") names that
       work in the link's words for a screen reader and its tip. */
    if (normTitle(title) !== normTitle(w.title)) titles[w.href] = w.title;
  }
  const qsrc = read("src/data/quote-sources.json", {});
  const quoteWork = new Map();
  /* First the quotes that find their work themselves; then a quote that
     does not, whose title and author are those of a quote that did (the
     same work, read in the same book here: "Endymion" by John Keats in
     his Poetry), and only when every such quote found the same page. */
  const found = new Map();
  const pairHref = new Map();
  for (const q of quotes) {
    if (!q.source) continue;
    const s = qsrc[q.id] || {};
    const m = typeof s.link === "string" ? s.link.match(/^\/read\/\?book=([a-z0-9-]+)(?:&ch=(\d+))?/) : null;
    const w = m ? bySlug.get(m[1]) || null : resolve(q.source, q.author, q.sourceKind);
    if (!w) continue;
    found.set(q.id, { w, ch: m && m[2] != null ? Number(m[2]) : null });
    const k = pair(q.source, q.author);
    pairHref.set(k, pairHref.has(k) && pairHref.get(k) !== w ? null : w);
  }
  for (const q of quotes) {
    if (!q.source) continue;
    const f = found.get(q.id) || (pairHref.get(pair(q.source, q.author)) ? { w: pairHref.get(pair(q.source, q.author)), ch: null } : null);
    if (f) quoteWork.set(q.id, { href: f.w.href, ch: f.ch, kind: f.w.kind });
    note("quote", q.id, q.source, q.author, f ? f.w : null);
  }
  for (const l of st.lines || []) {
    const s = stSource.get(l.source);
    if (!s) continue;
    note("selftalk", l.id, s.work, s.writer, resolve(s.work, s.writer, null));
  }
  for (const p of read("src/data/poetry.json", [])) if (p && p.id && p.text && p.source) note("poem", p.id, p.source, p.author, resolve(p.source, p.author, null));
  for (const r of rhymes) if (r.source) note("rhyme", r.id, r.source, r.writer || "", isPerson(r.by) ? resolve(r.source, r.by, null) : null);
  for (const s of songs) if (s.source && s.source.book) note("song", s.id, s.source.book, s.writer, isPerson(s.writer) ? resolve(s.source.book, s.writer, null) : null);
  for (const p of parables) if (p.source) note("parable", p.id, p.source, "Aesop", resolve(p.source, "Aesop", null));

  /* /data/links.json: names to slugs, and each source that leads
     somewhere, by its title and author where every text with that pair
     leads to the same place, else by the text's own id. */
  const w = {};
  for (const [k, href] of byPair) if (href) w[k] = href;
  /* Only the ids whose pair is not enough. */
  const idsNeeded = {};
  for (const [id, { href, k }] of Object.entries(byId)) if (w[k] !== href) idsNeeded[id] = href;
  const links = { a: nameToSlug, w, i: idsNeeded, t: titles };

  memo = { authors, byKey, authorOf, nameToSlug, works, resolve, quoteWork, stats, links, byPairHref: (t, a) => byPair.get(pair(t, a)) || null };
  return memo;
}

/* The address of an author's entry. */
export const authorHref = (slug) => `/authors/?a=${slug}`;
