#!/usr/bin/env node
/* The rhymes at /rhymes/ and the tongue twisters at /tongue-twisters/
   (notes/rhymes.md; the owner's decisions of 8 November 2026).

   scripts/lib/rhymes.json and scripts/lib/twisters.json list every
   item: its title, its writer (or "Traditional"), its year, its kind,
   the printing it is typed from (`src`, a key of the file's `sources`,
   each a Project Gutenberg ebook of a dated printing of PD_LAST_YEAR or
   earlier), and its first and last lines in that ebook (`start` at
   `line`, `last` at `lastLine`, counted from the line after the ebook's
   START banner, as scripts/import-songs.mjs counts them). A riddle has
   its `answer`, with the line the printing gives it on; the answer is
   never part of the words typed.

   Three steps, as for the songs, so the build and the gate never need
   the network:

     node scripts/import-rhymes.mjs --fetch [rhymes|twisters]
       Gets each ebook once into .cache/rhymes/ (git ignores it), a few
       seconds apart, and saves each item's lines, exactly as the ebook
       has them, to src/content/<rhymes|twisters>/<id>.txt.

     node scripts/import-rhymes.mjs
       Turns the saved lines into the files the pages read:
       src/data/rhymes/<n>.json and src/data/twisters/<n>.json, a few
       files each by a hash of the id (shardOf below; the pages work out
       the same number, src/assets/js/rhymes/data.js).

     node scripts/import-rhymes.mjs --check
       Writes nothing; fails when a file is not what its sources give.

   What is typed is the words as the printing gives them, verse by verse,
   by the songs' rule (import-songs.mjs songText): verse numbers,
   pictures, note marks and the printer's marks for italic are left out,
   and nothing else. No word filter: these are public-domain texts
   (CLAUDE.md). The downloads are data: this script reads them and runs
   nothing from them. */

import fs from "node:fs";
import path from "node:path";
import { songText, wordCheck as songWordCheck, pgLines, songChapters, wordCount } from "./import-songs.mjs";
import { typedOk } from "./lib/typeset.mjs";

const PG_CACHE = ".cache/rhymes";
const PAUSE_MS = 4000;
const UA = "GuerillaType rhyme importer (https://guerillatype.com/contact/)";

/* Each collection: its list, where its lines are kept, where its files
   go and how many files it is kept in. The pages compute the file from
   the id (src/assets/js/rhymes/data.js has the same numbers): change
   both together. */
export const SETS = {
  rhyme: { manifest: "scripts/lib/rhymes.json", key: "rhymes", texts: "src/content/rhymes", out: "src/data/rhymes", shards: 4 },
  twister: { manifest: "scripts/lib/twisters.json", key: "twisters", texts: "src/content/twisters", out: "src/data/twisters", shards: 1 },
};

export function shardOf(id, shards) {
  let h = 2166136261;
  const s = String(id);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % shards;
}

export function readSet(kind) {
  const set = SETS[kind];
  const m = JSON.parse(fs.readFileSync(set.manifest, "utf8"));
  return { set, sources: m.sources, items: m[set.key] };
}
export const pgUrl = (n) => `https://www.gutenberg.org/ebooks/${n}`;
/* A source is a Project Gutenberg ebook (`ebook`) or an Internet Archive
   scan (`ia`, its identifier). An item from a scan has no ebook line to
   cut at: its `text` is the printed lines as read on the page image
   (`page`, the printed number, and `leaf`, the scan's page), word for
   word, and the gate holds its words to the scan's own text. */
export const sourceUrl = (s, it) => (s.ia ? `https://archive.org/details/${s.ia}/page/n${it.leaf}/mode/1up` : pgUrl(s.ebook));
export const sourceHost = (s) => (s.ia ? "Internet Archive" : "Project Gutenberg");
export const sourceFile = (kind, it) => path.join(SETS[kind].texts, `${it.id}.txt`);

export async function getPg(n, { fetchIt = true } = {}) {
  const file = path.join(PG_CACHE, `pg${n}.txt`);
  if (fs.existsSync(file) && fs.statSync(file).size > 0) return fs.readFileSync(file, "utf8");
  if (!fetchIt) return null;
  fs.mkdirSync(PG_CACHE, { recursive: true });
  const res = await fetch(`https://www.gutenberg.org/cache/epub/${n}/pg${n}.txt`, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`ebook ${n}: HTTP ${res.status}`);
  const text = await res.text();
  fs.writeFileSync(file, text);
  await new Promise((r) => setTimeout(r, PAUSE_MS));
  return text;
}

/* The item's lines in its ebook, both ends checked against the list, so
   a changed ebook stops the import rather than cutting in the wrong
   place. A riddle's answer line is checked too. */
export function excerpt(raw, it, ebook) {
  const lines = pgLines(raw);
  const at = it.line, last = it.lastLine;
  if (!(at >= 0) || (lines[at] || "").trim() !== it.start) throw new Error(`ebook ${ebook}: line ${at} is not "${it.start}"`);
  if (!(last >= at) || (lines[last] || "").trim() !== it.last) throw new Error(`ebook ${ebook}: line ${last} is not "${it.last}"`);
  if (it.answer && !(lines[it.answer.line] || "").includes(it.answer.text)) throw new Error(`ebook ${ebook}: line ${it.answer.line} does not give the answer "${it.answer.text}"`);
  return lines.slice(at, last + 1).join("\n") + "\n";
}

/* A footnote mark the songs' rule does not know, "[*]": not a word. */
const STAR = /\[\*\]/g;
/* A rhyme's number set in brackets, "(12.)" (Newell's), read as the
   verse number the songs' rule leaves out. */
const BRACKET_NO = /^(\s*)\((\d{1,3})\.\)(?=\s)/gm;
const prep = (src) => String(src).replace(STAR, "").replace(BRACKET_NO, "$1$2.");
export const verseText = (src) => songText(prep(src));
export const wordCheck = (src) => songWordCheck(prep(src));

/* What a riddle's answer is, as words, so the gate can hold it out of
   what is typed: the answer without a leading article. */
export function answerWords(a) {
  return String(a || "").toLowerCase().replace(/[^a-z\s'-]/g, " ").replace(/^\s*(?:an?|the)\s+/, "").replace(/\s+/g, " ").trim();
}

/* What the pages read of one item. */
export function record(kind, it, sources, src) {
  const s = sources[it.src];
  /* An item the printing sets as prose (`prose: true`, a tongue twister
     run on across its lines) is one paragraph of running text. */
  const verses = verseText(src).verses.map((v) => (it.prose ? v.replace(/\n/g, " ") : v));
  return {
    id: it.id,
    title: it.title,
    writer: it.writer,
    year: it.year,
    ...(it.yearIs ? { yearIs: it.yearIs } : {}),
    ...(kind === "rhyme" ? { kind: it.kind } : {}),
    source: s.book,
    printed: s.printed,
    rights: it.rights || s.rights,
    sourceRef: s.ia ? `Internet Archive scan ${s.ia}, page ${it.page}` : `Project Gutenberg ebook ${s.ebook}, line ${it.line}`,
    sourceUrl: sourceUrl(s, it),
    host: sourceHost(s),
    ...(it.answer ? { answer: it.answer.text } : {}),
    words: wordCount(verses),
    chapters: songChapters(verses),
  };
}

export function buildShards(kind, readSrc) {
  const { set, sources, items } = readSet(kind);
  const shards = Array.from({ length: set.shards }, () => ({}));
  for (const it of items) shards[shardOf(it.id, set.shards)][it.id] = record(kind, it, sources, readSrc(it));
  return shards;
}

const shardText = (o) => JSON.stringify(o) + "\n";

async function main() {
  const args = process.argv.slice(2);
  const mode = args[0] && args[0].startsWith("--") ? args[0] : "";
  const only = args.filter((a) => !a.startsWith("--"));
  const kinds = Object.keys(SETS).filter((k) => !only.length || only.includes(k) || only.includes(SETS[k].key));
  let bad = [];
  for (const kind of kinds) {
    const { set, sources, items } = readSet(kind);
    if (mode === "--fetch") {
      fs.mkdirSync(set.texts, { recursive: true });
      const keep = new Set(items.map((it) => `${it.id}.txt`));
      for (const f of fs.readdirSync(set.texts)) if (!keep.has(f)) fs.rmSync(path.join(set.texts, f));
      for (const it of items) {
        const s = sources[it.src];
        if (s.ia) { fs.writeFileSync(sourceFile(kind, it), `${it.text}\n`); continue; }
        fs.writeFileSync(sourceFile(kind, it), excerpt(await getPg(s.ebook), it, s.ebook));
      }
      console.log(`Saved the sources of ${items.length} ${set.key} in ${set.texts}/.`);
      continue;
    }
    const shards = buildShards(kind, (it) => fs.readFileSync(sourceFile(kind, it), "utf8"));
    if (mode === "--check") {
      shards.forEach((o, n) => {
        const f = path.join(set.out, `${n}.json`);
        if (!fs.existsSync(f) || fs.readFileSync(f, "utf8") !== shardText(o)) bad.push(f);
      });
      continue;
    }
    fs.mkdirSync(set.out, { recursive: true });
    for (const f of fs.readdirSync(set.out)) if (/^\d+\.json$/.test(f) && Number(f.slice(0, -5)) >= set.shards) fs.rmSync(path.join(set.out, f));
    shards.forEach((o, n) => fs.writeFileSync(path.join(set.out, `${n}.json`), shardText(o)));
    const odd = [];
    for (const o of shards) for (const r of Object.values(o)) for (const c of r.chapters) for (const p of c.paragraphs) if (!typedOk(p.text)) odd.push(r.id);
    console.log(`Wrote ${items.length} ${set.key} in ${set.shards} files in ${set.out}/.${odd.length ? ` Not typeable: ${[...new Set(odd)].join(", ")}` : ""}`);
  }
  if (bad.length) { console.error(`Not what the sources give: ${bad.join(", ")}. Run node scripts/import-rhymes.mjs.`); process.exit(1); }
  if (mode === "--check") console.log("The rhyme and tongue twister files are what the sources give.");
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error(e.message || e); process.exit(1); });
