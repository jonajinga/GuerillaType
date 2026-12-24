#!/usr/bin/env node
/* Invariants for the quotation corpus.

   The failure mode specific to quotations is misattribution. A corpus
   that files one line under two different names is wrong in at least
   one place, and it cannot tell you which. Three such conflicts shipped
   here, all of them well-known misattributions rather than genuine
   scholarly disputes.

   Since 8 November 2026 it also holds the quotes taken off the site,
   likely still under copyright in the United States
   (notes/quote-copyright-audit.md; src/data/quotes-removed.json), to
   staying off, and, with BASE_URL, what a visitor sees who follows an
   old link to one.

   Run: node scripts/check-quotes.mjs
        BASE_URL=http://127.0.0.1:PORT node scripts/check-quotes.mjs */

import { typedOk } from "./lib/typeset.mjs";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { PD_LAST_YEAR } from "../src/assets/js/engine/public-domain.js";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };

const a = JSON.parse(readFileSync(resolve("src/data/quotes.json"), "utf8"));
chk(Array.isArray(a) && a.length > 0, "corpus loads", `${a.length} quotes`);

const ids = a.map((q) => q.id);
chk(new Set(ids).size === ids.length, "every id is unique", `${ids.length - new Set(ids).size} collision(s)`);

const key = (q) => String(q.text || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/[^a-z0-9 ]/g, "");
const keys = a.map(key);
const dup = [...new Set(keys.filter((k, i) => keys.indexOf(k) !== i))];
chk(dup.length === 0, "no quote appears twice", dup.length ? `${dup.length} duplicated` : "");

/* The one that matters: the same words filed under different names. */
const byText = new Map();
for (const q of a) {
  const k = key(q);
  if (!byText.has(k)) byText.set(k, new Set());
  byText.get(k).add(String(q.author || "").trim());
}
const conflicts = [...byText.entries()].filter(([, s]) => s.size > 1);
chk(conflicts.length === 0, "no quote is attributed to two different people",
  conflicts.length ? conflicts.slice(0, 3).map(([, s]) => [...s].join(" vs ")).join("; ") : "");

const untypeable = a.filter((q) => !typedOk(q.text));
chk(untypeable.length === 0, "every quote is typed with plain keys (verse keeps its lines; scripts/lib/typeset.mjs)",
  untypeable.length ? untypeable.slice(0, 3).map((q) => q.id).join(", ") : "");

const missing = a.filter((q) => !q.id || !String(q.text || "").trim() || !String(q.author || "").trim());
chk(missing.length === 0, "every quote has text and an author",
  missing.length ? missing.slice(0, 3).map((q) => q.id).join(", ") : "");

/* An attribution nobody can check is not an attribution. */
const vague = a.filter((q) => /^(anonymous|unknown|n\/?a|various)$/i.test(String(q.author || "").trim()));
chk(vague.length === 0, "no quote is filed as anonymous",
  vague.length ? vague.slice(0, 3).map((q) => q.id).join(", ") : "");

/* Brief quotation is ordinary practice, but a long extract from a
   modern work is a different proposition. This is a tripwire on length,
   not a copyright judgement -- it flags entries worth a human look. */
/* Since 8 November 2026 (notes/quotes.md): a quote added since is 10 to
   60 words, a little over for a famous line, and none is longer than 70. */
const words = (t) => (String(t).match(/[\p{L}\p{N}’']+/gu) || []).length;
const pagesFile = JSON.parse(readFileSync(resolve("scripts/lib/quote-pages.json"), "utf8"));
const older = new Set(pagesFile.ids);
/* Passages (9 November 2026, notes/quotes.md, Passages): the "very long"
   quotes, 400 to 2,000 characters from the site's own books, stories and
   speeches. An id that starts "p-" is a passage, and only a passage may
   be so long. */
const isPassage = (q) => /^p-/.test(q.id);
const longest = a.filter((q) => !isPassage(q) && words(q.text) > 70);
chk(longest.length === 0, "no quote has grown into a long extract", longest.length ? longest.map((q) => `${q.id} (${words(q.text)} words)`).join(", ") : "none over 70 words");
const offLength = a.filter((q) => !older.has(q.id) && !isPassage(q) && (words(q.text) < 10 || words(q.text) > 66));
chk(offLength.length === 0, "every quote added since 8 November 2026 is 10 to 66 words", offLength.slice(0, 3).map((q) => `${q.id} (${words(q.text)})`).join(", "));

/* Nothing that failed the attribution audit may come back. This is the
   check that matters most: the corpus was assembled from quote
   aggregators and inherited their canon of misattributions, so the
   pressure is always toward re-importing the same sediment. */
const verdicts = JSON.parse(readFileSync(resolve("scripts/quotes-verification.json"), "utf8"));
const returned = a.filter((q) => verdicts.discard.includes(q.id));
chk(returned.length === 0, "no discarded quotation has returned",
  returned.length ? returned.slice(0, 3).map((q) => q.id).join(", ") : `${verdicts.discard.length} on the list`);

/* And the corrected attributions must stay corrected.

   Both halves matter. Checking only the authors let a corrected entry
   pass by being DELETED -- `q &&` skipped the missing id and the message
   still announced the full count it had never checked. So assert the
   entries are present first, then that each carries its true author. */
/* A corrected attribution may since have been taken off the site for
   copyright (below); every other one must still be here. */
const removed = JSON.parse(readFileSync(resolve("src/data/quotes-removed.json"), "utf8"));
const gone = new Set(removed.ids);
const wanted = Object.entries(verdicts.reattribute).filter(([id]) => !gone.has(id));
const absent = wanted.filter(([id]) => !a.some((q) => q.id === id));
chk(absent.length === 0, "every reattributed quotation is still in the corpus",
  absent.length ? absent.slice(0, 3).map(([id]) => id).join(", ") : `all ${wanted.length} present`);

const reverted = wanted
  .map(([id, author]) => [a.find((q) => q.id === id), author])
  .filter(([q, author]) => q && q.author !== author);
chk(reverted.length === 0, "reattributed quotations kept their true author",
  reverted.length ? reverted.slice(0, 3).map(([q, w]) => `${q.id} should be ${w}`).join("; ")
                  : `${wanted.length - absent.length} verified`);

chk(a.length + gone.size >= 441, "corpus has not shrunk unexpectedly: every quote that left is on the removed list", `${a.length} here, ${gone.size} removed`);

console.log("\n## Where each quote is from (notes/quotes.md)");
const sources = JSON.parse(readFileSync(resolve("src/data/quote-sources.json"), "utf8"));
const FROM = new Set(["library", "dictionary", "checked"]);
/* Wikiquote is a finding aid only (release 273): its lines guided the
   search, and no wording was taken from it. */
const DICTS = new Set(["bartlett", "wikiquote"]);
const noSource = a.filter((q) => { const s = sources[q.id]; return !s || !FROM.has(s.from) || !String(s.pd || "").trim() || typeof s.y !== "number" || (s.from === "checked" && !String(s.where || "").trim()); });
chk(noSource.length === 0, "every quote records where it is from, why it may be here and its year", noSource.slice(0, 3).map((q) => q.id).join(", "));
chk(Object.keys(sources).every((id) => a.some((q) => q.id === id)), "the sources file names no quote that is not on the site");
/* The record speaks against the credit: a saying the note calls someone
   else's, or words the note says were changed. A quote shows as its
   author's own words, so neither may stand (December 22, 2026: a saying
   had been credited for weeks to a person its own note said never said
   it). The note is put right with the quote, or the quote goes. */
const lastName = (q) => String(q.author || "").replace(/\s*\(.*?\)/g, "").trim().split(/\s+/).pop();
const against = (q, where) => {
  const w = String(where || ""), last = lastName(q).replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");
  return new RegExp(`\\bnot (?:by )?${last}\\b|\\bnot (?:his|hers|theirs)\\b|\\bnever (?:said|wrote)\\b|\\bmisattributed\\b`, "iu").test(w)
    || /\b(reworded|condensed|misquoted|paraphrased?|abridged|adapted)\b/i.test(w);
};
const PROBE = { author: "Ada Example" };
chk(["in print by 1895; not Example's", "a saying, not hers", "Works, 1900 (reworded)", "she never said it", "Works, 1900 (condensed)"].every((w) => against(PROBE, w)) && !against(PROBE, "Notebook, 1900, where she says it is not enough"), "the rule on source notes finds a note that denies its author, and leaves a plain one alone");
const denied = a.filter((q) => against(q, (sources[q.id] || {}).where));
chk(denied.length === 0, "no quote's own source note says the words are not its author's, or were reworded or condensed", denied.slice(0, 5).map((q) => q.id).join(", "));
const gov = (s) => /United States government/.test(s.pd || "");
const late = a.filter((q) => { const s = sources[q.id] || {}; return !(s.y <= PD_LAST_YEAR || gov(s)) || (typeof q.year === "number" && q.year > PD_LAST_YEAR && !gov(s)); });
chk(late.length === 0, `every quote was published in ${PD_LAST_YEAR} or earlier, or is a work of the United States government`, late.slice(0, 3).map((q) => q.id).join(", "));
const checkedNew = a.filter((q) => (sources[q.id] || {}).from === "checked" && !older.has(q.id));
chk(checkedNew.length === 0, "only the quotes from before 8 November 2026 are filed as checked by hand; every new one is from a text on the site or a dictionary", checkedNew.slice(0, 3).map((q) => q.id).join(", "));
const badFound = a.filter((q) => { const f = (sources[q.id] || {}).found; return f && (!DICTS.has(f.in)); });
chk(badFound.length === 0, "every dictionary a quote was found in is one the site credits", badFound.slice(0, 3).map((q) => q.id).join(", "));
const dictNoPrint = a.filter((q) => { const s = sources[q.id] || {}; return s.from === "dictionary" && !(s.found && s.print && /^https:\/\/www\.gutenberg\.org\/ebooks\/\d+$/.test(s.print.url || "") && s.print.title); });
chk(dictNoPrint.length === 0, "every quote from a dictionary names the dictionary and the early printing of its work its words are checked against", dictNoPrint.slice(0, 3).map((q) => q.id).join(", "));

/* The words of a quote from a text on this site are that text's words,
   in order, from the paragraph its link names: the quote is typed as the
   site prints it. Punctuation may differ at the end only. */
const flat = (t) => String(t).toLowerCase().replace(/[’']/g, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-z0-9]+/g) || [];
const textCache = new Map();
function chapterWords(slug, ch, p) {
  let book = textCache.get(slug);
  if (book === undefined) {
    book = null;
    for (const dir of ["books", "stories", "speeches"]) {
      try { book = JSON.parse(readFileSync(resolve(`src/data/${dir}/${slug}.json`), "utf8")); break; } catch {}
    }
    if (textCache.size > 40) textCache.clear();
    textCache.set(slug, book);
  }
  const c = book && book.chapters && book.chapters[ch];
  if (!c) return null;
  /* A stage direction in square brackets is not spoken, and a quote
     leaves it out. */
  const plain = (xs) => xs.map((x) => x.text).join(" ").replace(/\[[^\]]*\]/g, " ");
  return { from: flat(plain(c.paragraphs.slice(0, p))).length, to: flat(plain(c.paragraphs.slice(0, p + 1))).length, words: flat(plain(c.paragraphs)) };
}
const lib = a.filter((q) => (sources[q.id] || {}).from === "library");
const wrong = [];
for (const q of lib) {
  const m = /^\/read\/\?book=([a-z0-9-]+)&ch=(\d+)&p=(\d+)$/.exec(sources[q.id].link || "");
  if (!m) { wrong.push(`${q.id} (link)`); continue; }
  const cw = chapterWords(m[1], Number(m[2]), Number(m[3]));
  const qw = flat(q.text);
  if (!cw) { wrong.push(`${q.id} (no such chapter)`); continue; }
  let ok = false;
  for (let i = cw.from; i <= Math.min(cw.words.length - qw.length, cw.to) && !ok; i++) {
    let k = 0;
    while (k < qw.length && cw.words[i + k] === qw[k]) k++;
    ok = k === qw.length;
  }
  if (!ok) wrong.push(q.id);
}
chk(lib.length > 0 && wrong.length === 0, "the words of every quote from a text on this site are that text's words, from the paragraph its link names", wrong.length ? wrong.slice(0, 3).join(", ") : `${lib.length} checked`);

/* No quote repeats another: none is inside another, word for word. */
const flatText = a.map((q) => ` ${flat(q.text).join(" ")} `);
const inside = [];
/* The audit of 1 November 2026 noted a few near duplicates among the
   older quotes; they keep their ids, and nothing new may join them. */
/* A passage may hold a quote: it is the longer reading around a known
   line. No passage is inside another, and no quote inside a quote. */
for (let i = 0; i < a.length; i++) for (let j = 0; j < a.length; j++) if (i !== j && !(older.has(a[i].id) && older.has(a[j].id)) && !(isPassage(a[j]) && !isPassage(a[i])) && flatText[j].length > flatText[i].length && flatText[j].includes(flatText[i])) inside.push(`${a[i].id} in ${a[j].id}`);
chk(inside.length === 0, "no quote is a part of another", inside.slice(0, 3).join("; "));

console.log("\n## The quotes the finder found, by batch (notes/quotes.md, Exhaustive)");
/* scripts/find-quotes.mjs proposes, a person reads every candidate,
   notes/quotes-batch-<n>.md records the review, and
   scripts/add-library-quotes.mjs writes the kept ones, marked `batch`. */
{
  const { DupIndex, words: fwords, collectionTooLate, MIN_WORDS, MAX_WORDS } = await import("./find-quotes.mjs");
  const lib = new Map(JSON.parse(readFileSync(resolve("src/data/library.json"), "utf8")).map((b) => [b.slug, b]));
  const batched = a.filter((q) => (sources[q.id] || {}).batch);
  const batchNos = [...new Set(batched.map((q) => sources[q.id].batch))];
  chk(batched.length > 0, "there are quotes the finder found", `${batched.length} in batch${batchNos.length === 1 ? "" : "es"} ${batchNos.join(", ")}`);
  const LINK = /^\/read\/\?book=([a-z0-9-]+)&ch=(\d+)&p=(\d+)$/;
  const noLink = batched.filter((q) => { const s = sources[q.id]; const m = LINK.exec(s.link || ""); return s.from !== "library" || !m || !lib.has(m[1]); });
  chk(noLink.length === 0, "every one has its reader link: a book of the library, its chapter and its paragraph", noLink.slice(0, 3).map((q) => q.id).join(", "));
  const offBounds = batched.filter((q) => fwords(q.text) < MIN_WORDS || fwords(q.text) > MAX_WORDS);
  chk(offBounds.length === 0, `every one is ${MIN_WORDS} to ${MAX_WORDS} words`, offBounds.slice(0, 3).map((q) => `${q.id} (${fwords(q.text)})`).join(", "));
  const late = batched.filter((q) => { const s = sources[q.id]; const b = lib.get(LINK.exec(s.link)[1]) || {}; return !(s.y <= PD_LAST_YEAR) || !(b.pubYear <= PD_LAST_YEAR) || (typeof q.year === "number" && q.year > PD_LAST_YEAR) || (q.sourceKind === "part" && collectionTooLate("Poetry", q.author)); });
  chk(late.length === 0, `nothing dated after ${PD_LAST_YEAR}: the work's year, and for a piece of a collection, its author died by ${PD_LAST_YEAR}`, late.slice(0, 3).map((q) => q.id).join(", "));
  /* Near duplicates: each against every other quote but a passage (a
     passage may hold a quote; the check above). */
  const idx = new DupIndex();
  const near = [];
  for (const q of a) {
    if (/^p-/.test(q.id)) continue;
    const hit = (sources[q.id] || {}).batch ? idx.find(q.text) : null;
    if (hit) near.push(`${q.id} ~ ${hit}`);
    idx.add(q.id, q.text);
  }
  const idx2 = new DupIndex();
  for (const q of [...a].reverse()) {
    if (/^p-/.test(q.id)) continue;
    const hit = (sources[q.id] || {}).batch ? idx2.find(q.text) : null;
    if (hit) near.push(`${q.id} ~ ${hit}`);
    idx2.add(q.id, q.text);
  }
  chk(near.length === 0, "no near duplicates: none shares most of its runs of three words with another quote", [...new Set(near)].slice(0, 3).join("; "));
  /* The kept lists are the record: every kept line is on the site, and
     every quote of a batch is a kept line. */
  const kept = new Map();
  for (const n of batchNos) {
    const f = JSON.parse(readFileSync(resolve(`scripts/lib/quotes-batch-${n}.json`), "utf8"));
    for (const k of f.kept) kept.set(`${n}\u0000${k.link}\u0000${k.text}`, true);
  }
  const unrecorded = batched.filter((q) => !kept.has(`${sources[q.id].batch}\u0000${sources[q.id].link}\u0000${q.text}`));
  chk(unrecorded.length === 0 && kept.size === batched.length, "the quotes of each batch are exactly the lines its review kept (scripts/lib/quotes-batch-<n>.json)", `${batched.length} quotes, ${kept.size} kept${unrecorded.length ? `; ${unrecorded.slice(0, 3).map((q) => q.id).join(", ")}` : ""}`);
  /* Each batch is its own slice of the books, reviewed in its own note
     (batch 2 and on, as batch 1): the batches run 1, 2, ... with none
     missing; a quote of batch n comes from a book of batch n's slice
     that gives candidates; and the note's kept lines are the kept list. */
  const { batchBooks, NO_CANDIDATES } = await import("./find-quotes.mjs");
  const maxN = Math.max(...batchNos);
  const gaps = Array.from({ length: maxN }, (_, i) => i + 1).filter((n) => !batchNos.includes(n));
  chk(gaps.length === 0, "the batches run from 1 with none missing", gaps.length ? `no quotes in batch ${gaps.join(", ")}` : `1 to ${maxN}`);
  const outside = [];
  const notes = [];
  for (const n of [...batchNos].sort((x, y) => x - y)) {
    const slice = new Set((await batchBooks(n)).books);
    for (const q of batched.filter((x) => sources[x.id].batch === n)) {
      const slug = LINK.exec(sources[q.id].link)[1];
      if (!slice.has(slug) || Object.hasOwn(NO_CANDIDATES, slug)) outside.push(`${q.id} (batch ${n})`);
    }
    let md = "";
    try { md = readFileSync(resolve(`notes/quotes-batch-${n}.md`), "utf8"); } catch { notes.push(`batch ${n}: no notes/quotes-batch-${n}.md`); continue; }
    const f = JSON.parse(readFileSync(resolve(`scripts/lib/quotes-batch-${n}.json`), "utf8"));
    const keptLinks = [...md.matchAll(/^- K(?:, cut)?: .*?\(\[book=[^\]]+\]\((\/read\/\?book=[a-z0-9-]+&ch=\d+&p=\d+)\)/gm)].map((m) => m[1]).sort();
    const listLinks = f.kept.map((k) => k.link).sort();
    if (keptLinks.length !== listLinks.length || keptLinks.some((l, i) => l !== listLinks[i])) notes.push(`batch ${n}: the note keeps ${keptLinks.length}, the list ${listLinks.length}`);
  }
  chk(outside.length === 0, "each quote of a batch comes from a book of that batch's slice, one that gives candidates", outside.slice(0, 3).join(", "));
  chk(notes.length === 0, "each batch's review note (notes/quotes-batch-<n>.md) keeps exactly the lines of its kept list", notes.slice(0, 3).join("; "));
}

console.log("\n## The quotes found with Wikiquote's lists as a guide (release 273; notes/quotes-wikiquote.md)");
/* scripts/find-wikiquote-quotes.mjs proposes, a person reads every
   candidate, notes/quotes-wikiquote.md records the review, and
   scripts/add-wikiquote-quotes.mjs writes the kept lines, each marked
   found: { in: "wikiquote" }: A, a line of the site's own text, by its
   reader link; B, a line of an author the site does not hold, typed from
   a Project Gutenberg transcription of the author's own work. */
{
  const { DupIndex, words: fwords, MIN_WORDS, MAX_WORDS } = await import("./find-quotes.mjs");
  const LINK = /^\/read\/\?book=([a-z0-9-]+)&ch=(\d+)&p=(\d+)$/;
  const GUT = /^https:\/\/www\.gutenberg\.org\/ebooks\/(\d+)$/;
  const wq = a.filter((q) => ((sources[q.id] || {}).found || {}).in === "wikiquote");
  const A = wq.filter((q) => sources[q.id].from === "library");
  const B = wq.filter((q) => sources[q.id].from === "dictionary");
  chk(wq.length > 0 && A.length + B.length === wq.length, "there are quotes found with Wikiquote's lists, each from a text on the site or a Project Gutenberg printing", `${A.length} from the site's texts, ${B.length} from Project Gutenberg`);
  const badA = A.filter((q) => !LINK.test(sources[q.id].link || ""));
  const badB = B.filter((q) => { const s = sources[q.id]; return !(s.print && GUT.test(s.print.url || "") && s.print.title) || s.link; });
  chk(badA.length === 0 && badB.length === 0, "each names where its words are: the reader link, or the ebook it is typed from", [...badA, ...badB].slice(0, 3).map((q) => q.id).join(", "));
  const offB = wq.filter((q) => fwords(q.text) < MIN_WORDS || fwords(q.text) > MAX_WORDS);
  chk(offB.length === 0, `every one is ${MIN_WORDS} to ${MAX_WORDS} words`, offB.slice(0, 3).map((q) => `${q.id} (${fwords(q.text)})`).join(", "));
  const lateW = wq.filter((q) => { const s = sources[q.id]; return !(s.y <= PD_LAST_YEAR || gov(s)) || (typeof q.year === "number" && q.year > PD_LAST_YEAR && !gov(s)); });
  chk(lateW.length === 0, `nothing published after ${PD_LAST_YEAR} but the words of a US official in office`, lateW.slice(0, 3).map((q) => q.id).join(", "));
  const near = [];
  for (const order of [a, [...a].reverse()]) {
    const ix = new DupIndex();
    for (const q of order) {
      if (/^p-/.test(q.id)) continue;
      const hit = ((sources[q.id] || {}).found || {}).in === "wikiquote" ? ix.find(q.text) : null;
      if (hit) near.push(`${q.id} ~ ${hit}`);
      ix.add(q.id, q.text);
    }
  }
  chk(near.length === 0, "no near duplicates: none shares most of its runs of three words with another quote", [...new Set(near)].slice(0, 3).join("; "));
  /* The kept list is the record, and the review note keeps the same lines. */
  const keyOf = (q) => { const s = sources[q.id]; return `${s.link || `ebook ${(GUT.exec(s.print.url) || [])[1]}`}\u0000${q.text}`; };
  const list = JSON.parse(readFileSync(resolve("scripts/lib/quotes-wikiquote.json"), "utf8"));
  const kept = new Set(list.kept.map((k) => `${k.link || `ebook ${k.ebook}`}\u0000${k.text}`));
  const unrec = wq.filter((q) => !kept.has(keyOf(q)));
  chk(unrec.length === 0 && kept.size === wq.length, "the quotes are exactly the lines the review kept (scripts/lib/quotes-wikiquote.json)", `${wq.length} quotes, ${kept.size} kept${unrec.length ? `; ${unrec.slice(0, 3).map((q) => q.id).join(", ")}` : ""}`);
  let md = "";
  try { md = readFileSync(resolve("notes/quotes-wikiquote.md"), "utf8"); } catch {}
  const noteKept = [...md.matchAll(/^- K(?:, cut)?: .*\((?:\[book=[^\]]+\]\((\/read\/\?book=[a-z0-9-]+&ch=\d+&p=\d+)\)|[^()]*?ebook (\d+))\)$/gm)].map((m) => m[1] || `ebook ${m[2]}`).sort();
  const listKept = list.kept.map((k) => k.link || `ebook ${k.ebook}`).sort();
  chk(md && noteKept.length === listKept.length && noteKept.every((l, i) => l === listKept[i]), "the review note (notes/quotes-wikiquote.md) keeps exactly the lines of the kept list", `the note keeps ${noteKept.length}, the list ${listKept.length}`);
}

console.log("\n## The random quote picks a work first (engine/quotes.js, randomQuote)");
{
  const E = await import(pathToFileURL(resolve("src/assets/js/engine/quotes.js")).href);
  const shards = (await import(pathToFileURL(resolve("src/_data/quoteShards.js")).href)).default;
  const weights = (await import(pathToFileURL(resolve("src/_data/quoteWeights.js")).href)).default;
  const live = a.filter((q) => q && q.id && q.text);
  /* The chance of each work, worked out exactly from the files and their
     weights: a file by its weight, then a quote in it by 1 over its
     work's count. Every work with a quote of the length should have
     1 in (number of works). */
  for (const b of ["short", "medium", "long", "very-long", "any"]) {
    const key = E.weightKey(b);
    const W = weights[key];
    const total = W.reduce((x, y) => x + y, 0);
    const chance = new Map();
    for (const sh of shards) {
      const pool = Object.values(sh.items).filter((q) => E.inBand(q, b));
      const ws = pool.map((q) => 1 / (key === "any" ? q.wa : q.wn));
      const sum = ws.reduce((x, y) => x + y, 0);
      pool.forEach((q, i) => { const k = E.workKey(q); chance.set(k, (chance.get(k) || 0) + (W[sh.n] / total) * (ws[i] / sum)); });
    }
    const works = new Set(live.filter((q) => E.inBand(q, b)).map(E.workKey));
    const fair = 1 / works.size;
    let worst = 0;
    for (const k of works) worst = Math.max(worst, Math.abs((chance.get(k) || 0) / fair - 1));
    chk(chance.size === works.size && worst < 0.02, `${b}: each of the ${works.size.toLocaleString("en-US")} works is as likely as any other`, `worst ${(worst * 100).toFixed(2)}% from even`);
  }

  /* And drawn many times through randomQuote itself, with the files
     served from memory: the work with the most quotes comes up about
     as often as any work, not as often as its quotes would make it. */
  const prevFetch = globalThis.fetch;
  globalThis.fetch = async (u) => {
    const m = /\/data\/quotes\/(\d+)\.json$/.exec(String(u));
    const body = m ? shards[Number(m[1])].items : /quote-weights\.json$/.test(String(u)) ? weights : null;
    return { ok: !!body, status: body ? 200 : 404, json: async () => body };
  };
  try {
    const pool = live.filter((q) => E.inBand(q, "any"));
    const per = new Map();
    for (const q of pool) per.set(E.workKey(q), (per.get(E.workKey(q)) || 0) + 1);
    const [bigKey, bigN] = [...per.entries()].sort((x, y) => y[1] - x[1])[0];
    const DRAWS = 20000;
    let big = 0, last = "", repeats = 0;
    for (let i = 0; i < DRAWS; i++) {
      const q = await E.randomQuote("random", last);
      if (!q) continue;
      if (q.id === last) repeats++;
      last = q.id;
      if (E.workKey(q) === bigKey) big++;
    }
    const expect = DRAWS / per.size;
    chk(big < expect * 2 + 5 * Math.sqrt(expect) && repeats === 0, `the work with the most quotes (${bigN}) comes up as often as any work, and never the same quote twice running`, `${big} of ${DRAWS} draws, about ${expect.toFixed(0)} for any work; by its quotes it would have had ${Math.round(DRAWS * bigN / pool.length)}`);
    const FULL = 4000, expectFull = FULL / per.size;
    let bigFull = 0;
    for (let i = 0; i < FULL; i++) if (E.workKey(E.pickQuote(live, "any", "")) === bigKey) bigFull++;
    chk(bigFull < expectFull * 2 + 5 * Math.sqrt(expectFull), "and the same over the whole list (pickQuote, for a tag)", `${bigFull} of ${FULL} draws, about ${expectFull.toFixed(1)} for any work; by its quotes ${Math.round(FULL * bigN / pool.length)}`);
    const favs = live.slice(0, 50);
    const seen = new Set();
    for (let i = 0; i < 4000; i++) seen.add(E.pickQuote(favs, "all", "").id);
    chk(seen.size === favs.length, "your favorites are still each as likely as the next (\"all\")", `${seen.size} of ${favs.length} seen`);
  } finally {
    globalThis.fetch = prevFetch;
  }
}

console.log("\n## Passages (notes/quotes.md, Passages)");
/* Until their release (src/_data/held.js) the passages wait in
   src/data/held/passages.json, and the quotes hold none. */
const SHOWN = (await import(pathToFileURL(resolve("src/_data/held.js")).href)).default.passages;
const heldFile = SHOWN ? { quotes: [], sources: {} } : JSON.parse(readFileSync(resolve("src/data/held/passages.json"), "utf8"));
const passages = SHOWN ? a.filter(isPassage) : heldFile.quotes;
const psrc = SHOWN ? sources : heldFile.sources;
if (!SHOWN) chk(!a.some(isPassage) && heldFile.quotes.length === Object.keys(heldFile.sources).length, "the passages are held back: none among the quotes, each held one with its source");
chk(passages.length >= 300, "there are passages, the very long quotes", `${passages.length}`);
const badBand = [...a, ...(SHOWN ? [] : passages)].filter((q) => isPassage(q) !== (q.text.length >= 400) || (isPassage(q) && q.text.length > 2000));
chk(badBand.length === 0, "every passage is 400 to 2,000 characters, and every quote of 400 or more is a passage", badBand.slice(0, 3).map((q) => `${q.id} (${q.text.length})`).join(", "));
const unsourced = passages.filter((q) => { const s = psrc[q.id] || {}; return s.from !== "library" || !/^\/read\/\?book=[a-z0-9-]+&ch=\d+&p=\d+$/.test(s.link || "") || !s.ed || !String(s.ed.name || "").trim() || !String(q.source || "").trim(); });
chk(unsourced.length === 0, "every passage is from a text on this site: its work, its place there and the edition it is typed from", unsourced.slice(0, 3).map((q) => q.id).join(", "));
const lineBreaks = passages.filter((q) => /\n/.test(q.text));
chk(lineBreaks.length === 0, "every passage is prose, one paragraph to type", lineBreaks.slice(0, 3).map((q) => q.id).join(", "));

console.log("\n## The quotes that had a page of their own until 8 November 2026");
const redirects = readFileSync(resolve("src/_redirects"), "utf8");
chk(pagesFile.ids.length === 199, "199 quotes had a page of their own", String(pagesFile.ids.length));
const lost = pagesFile.ids.filter((id) => !a.some((q) => q.id === id) && !gone.has(id));
chk(lost.length === 0, "every one is still on the site, by the same id", lost.slice(0, 3).join(", "));
/* One taken off the site since goes to the quotes list instead
   (check-item-pages holds that). */
const unsent = pagesFile.ids.filter((id) => !gone.has(id)).filter((id) => !redirects.includes(`\n/quotes/${id} /read/?quote=${id} 301\n`) || !redirects.includes(`\n/quotes/${id}/ /read/?quote=${id} 301\n`));
chk(unsent.length === 0, "each old page of a quote still here, with and without its slash, is sent to the quote in the reader (301)", unsent.slice(0, 3).join(", "));
const newSent = a.filter((q) => !older.has(q.id) && redirects.includes(`/quotes/${q.id}`));
chk(newSent.length === 0, "no quote added since has a rule of its own: it never had a page", newSent.slice(0, 3).map((q) => q.id).join(", "));

console.log("\n## Quotes taken off the site (8 November 2026)");
/* The owner: "Remove the 204, check the 40." Every quote the audit puts
   under Remove is on the list; every one under Check is on it too unless
   the audit's Kept after checking table gives the print of PD_LAST_YEAR or
   earlier that keeps it. */
const audit = readFileSync(resolve("notes/quote-copyright-audit.md"), "utf8");
const section = (name, next) => { const i = audit.indexOf(`## ${name}`); const j = next ? audit.indexOf(`## ${next}`, i + 1) : -1; return i < 0 ? "" : audit.slice(i, j < 0 ? undefined : j); };
const idsIn = (text) => [...text.matchAll(/^\| `([^`]+)`/gm)].map((m) => m[1]);
const toRemove = idsIn(section("Remove", "Check"));
const toCheck = idsIn(section("Check", "Kept after checking"));
const keptAfter = idsIn(section("Kept after checking", "Removed after checking"));
chk(toRemove.length === 204 && toCheck.length === 40, "the audit lists 204 to remove and 40 to check", `${toRemove.length} and ${toCheck.length}`);
chk(toRemove.every((id) => gone.has(id)), "every quote under Remove is on the removed list", toRemove.filter((id) => !gone.has(id)).slice(0, 3).join(", "));
const undecided = toCheck.filter((id) => gone.has(id) === keptAfter.includes(id));
chk(undecided.length === 0, "every quote under Check is either removed or kept with its evidence, never both", undecided.slice(0, 3).join(", "));
chk(keptAfter.every((id) => a.some((q) => q.id === id)), "every quote kept after checking is on the site", keptAfter.filter((id) => !a.some((q) => q.id === id)).join(", "));
const back = a.filter((q) => gone.has(q.id));
chk(back.length === 0, "no quote taken off the site is in the corpus", back.slice(0, 3).map((q) => q.id).join(", "));
chk(new Set(removed.ids).size === removed.ids.length && removed.ids.every((id) => /^q-[a-z0-9-]+$/.test(id)), "the removed list names each quote once, by its id", `${removed.ids.length} ids`);
/* And those that went for their words, not their copyright. */
const forWords = idsIn(section("Removed on December 22, 2026"));
chk(forWords.length === 6 && forWords.every((id) => gone.has(id)), "every quote that went for its words is on the removed list", String(forWords.length));
chk(removed.ids.every((id) => toRemove.includes(id) || toCheck.includes(id) || forWords.includes(id)), "nothing is on the removed list that the audit did not judge");

if (process.env.BASE_URL) await browserHalf(process.env.BASE_URL.replace(/\/$/, ""));
else console.log("\n(BASE_URL not set: the browser half is skipped)");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

/* What a visitor sees who follows an old link to a quote taken off the
   site: a plain sentence, never an error, and the site still works. */
async function browserHalf(B) {
  console.log("\n## In the browser: old links to a quote taken off the site");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e && e.message || e)));
  const goneId = removed.ids[0];
  const live = a.find((q) => q.text.length < 60) || a[0];
  try {
    /* A quote test reads one small file, not every quote
       (engine/quotes.js): by its id, today's, and one of a length. */
    const asked = [];
    page.on("request", (r) => { const u = new URL(r.url()); if (u.pathname.startsWith("/data/quotes")) asked.push(u.pathname); });
    const far = a.filter((q) => !String(q.text).includes("\n")).pop();
    for (const [addr, want] of [[`/practice/?mode=quote&quote=id&qid=${far.id}`, far.text], ["/practice/?mode=quote&quote=daily", null], ["/practice/?mode=quote&quote=long", null]]) {
      asked.length = 0;
      await page.goto(B + addr, { waitUntil: "domcontentloaded" });
      const t = await page.waitForFunction(() => window.__tt && window.__tt.target ? String(window.__tt.target) : null, null, { timeout: 15000 }).then((h) => h.jsonValue()).catch(() => "");
      await page.waitForTimeout(500);
      const okText = want ? t.replace(/\s+/g, " ").startsWith(String(want).replace(/\s+/g, " ").slice(0, 30)) : t.length > 0;
      chk(okText && !asked.includes("/data/quotes.json") && asked.some((u) => /^\/data\/quotes\/\d+\.json$/.test(u)), `the practice page types ${addr.split("?")[1]} from one quote file, without /data/quotes.json`, `${[...new Set(asked)].join(" ")} | ${t.slice(0, 30)}`);
    }

    /* A work first (engine/quotes.js, randomQuote): the head of the
       page holds the files' weights, picks a file with a weight for
       the length, and the files carry each quote's work counts. */
    {
      const weights = (await import(pathToFileURL(resolve("src/_data/quoteWeights.js")).href)).default;
      asked.length = 0;
      await page.goto(`${B}/practice/?mode=quote&quote=long`, { waitUntil: "domcontentloaded" });
      await page.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 15000 }).catch(() => {});
      const head = await page.evaluate(() => ({ qw: window.__ttQW || null, shard: window.__ttQuoteShard }));
      const served = await page.evaluate(() => fetch("/data/quote-weights.json").then((r) => r.json()).catch(() => null));
      const file = await page.evaluate((n) => fetch(`/data/quotes/${n}.json`).then((r) => r.json()).catch(() => null), head.shard);
      const items = file ? Object.values(file) : [];
      chk(!!head.qw && JSON.stringify(head.qw) === JSON.stringify(weights) && JSON.stringify(served) === JSON.stringify(weights), "the practice page's head and /data/quote-weights.json hold the quote files' weights, as the build works them out");
      chk(head.shard >= 0 && weights.long[head.shard] > 0 && items.length > 0 && items.every((q) => q.wn >= 1 && (q.text.length >= 400 || q.wa >= 1)), "a long quote comes from a file with a weight for long, whose quotes carry their work's counts", `file ${head.shard}, weight ${weights.long[head.shard]}`);
    }

    /* The practice page: the link names a gone quote. */
    await page.goto(`${B}/practice/?mode=quote&quote=id&qid=${goneId}`, { waitUntil: "domcontentloaded" });
    const said = await page.waitForFunction(() => { const t = document.getElementById("toast"); return t && !t.hidden && /no longer on the site/.test(t.textContent) ? t.textContent : null; }, null, { timeout: 15000 }).then((h) => h.jsonValue()).catch(() => "");
    const typed = await page.waitForFunction(() => window.__tt && window.__tt.target ? String(window.__tt.target) : null, null, { timeout: 15000 }).then((h) => h.jsonValue()).catch(() => "");
    const isLive = a.some((q) => String(q.text).replace(/\s+/g, " ").startsWith(String(typed).replace(/\s+/g, " ").slice(0, 30)));
    chk(/no longer on the site/.test(said) && typed.length > 0 && isLive, "the practice page says the quote is no longer on the site, and gives another quote on the site to type", `${said} | ${String(typed).slice(0, 40)}`);

    /* Previous and Next skip a gone quote left in this tab's trail. */
    await page.evaluate(([g, l]) => sessionStorage.setItem("tt:quote-trail", JSON.stringify({ ids: [l, g], pos: 1 })), [goneId, live.id]);
    await page.goto(`${B}/practice/?mode=quote&quote=short`, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 15000 });
    const trail = await page.evaluate(() => JSON.parse(sessionStorage.getItem("tt:quote-trail") || "{}"));
    chk(Array.isArray(trail.ids) && !trail.ids.includes(goneId) && trail.ids.includes(live.id), "the tab's trail of quotes lets the gone one go, so Previous and Next skip it", JSON.stringify(trail));

    /* The quote's old page goes to the list, which says why. */
    await page.goto(`${B}/quotes/?gone=1`, { waitUntil: "domcontentloaded" });
    const note = await page.waitForFunction(() => { const n = document.getElementById("quotes-gone"); return n && !n.hidden ? n.textContent.trim() : null; }, null, { timeout: 15000 }).then((h) => h.jsonValue()).catch(() => "");
    /* A row is drawn when it is first shown (pages/quotes-boot.js). A sort
       goes over every quote, and the list keeps the order it gives for the
       reader (tt:list-order:quotes), so that order holds them all. */
    await page.goto(`${B}/quotes/?sort=year`, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => localStorage.getItem("tt:list-order:quotes"), null, { timeout: 15000 }).catch(() => {});
    const rows = await page.evaluate(() => new Set(JSON.parse(localStorage.getItem("tt:list-order:quotes") || "[]")).size);
    const count = await page.evaluate(() => document.getElementById("quotes-count").textContent.trim());
    chk(/no longer on the site/.test(note), "the quotes list says the quote that link opened is no longer on the site", note);
    chk(rows === a.length && count.startsWith(`${a.length.toLocaleString("en-US")} quotes`), "the list holds every quote on the site and says how many, from the data", `${rows} rows, "${count}"`);

    /* A profile's marks on a gone quote are let go quietly there. */
    await page.evaluate(async ([g, l]) => {
      const prof = await import("/assets/js/profiles.js");
      prof.updateActive((p) => {
        p.corpusProgress = { ...(p.corpusProgress || {}), quote: { [g]: { wpm: 50, acc: 99, at: "2026-11-01T00:00:00.000Z" }, [l]: { wpm: 50, acc: 99, at: "2026-11-01T00:00:00.000Z" } } };
        p.favorites = [{ id: g, at: "2026-11-01T00:00:00.000Z" }, { id: l, at: "2026-11-01T00:00:00.000Z" }];
        return p;
      });
    }, [goneId, live.id]);
    await page.goto(`${B}/quotes/?fresh=1`, { waitUntil: "domcontentloaded" });
    const kept = await page.waitForFunction(([g]) => {
      const p = JSON.parse(localStorage.getItem("tt:profiles") || "[]")[0];
      if (!p) return null;
      const typed = Object.keys((p.corpusProgress || {}).quote || {});
      const favs = (p.favorites || []).map((f) => f.id);
      return typed.includes(g) || favs.includes(g) ? null : { typed, favs };
    }, [goneId], { timeout: 15000 }).then((h) => h.jsonValue()).catch(() => null);
    chk(!!kept && kept.typed.includes(live.id) && kept.favs.includes(live.id), "the quotes page lets go of the typed mark and the favorite on a gone quote, and keeps the others", JSON.stringify(kept));

    /* A shared run that names a gone quote. */
    await page.goto(`${B}/r/?v=1&wpm=62&raw=68&acc=97&con=84&dur=30&mode=quote&src=q:${goneId}&d=2026-09-16`, { waitUntil: "domcontentloaded" });
    const shared = await page.waitForFunction(() => { const t = document.querySelector('[data-r="text"]'); return t && !t.hidden ? t.textContent.trim() : null; }, null, { timeout: 15000 }).then((h) => h.jsonValue()).catch(() => "");
    const card = await page.evaluate(() => !document.getElementById("tt-shared").hidden && document.getElementById("tt-invalid").hidden);
    chk(shared === "This quote is no longer on the site." && card, "a shared run on a gone quote shows its numbers and says the quote is no longer on the site", shared);

    chk(errors.length === 0, "no page error on the way", errors.slice(0, 2).join(" | "));
  } finally {
    await browser.close();
  }
}
