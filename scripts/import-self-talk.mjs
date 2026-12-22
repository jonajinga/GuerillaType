#!/usr/bin/env node
/* Self-talk (notes/self-talk.md; the owner's decisions of 8 November
   2026): encouraging, steadying lines from writers published in PD_LAST_YEAR or
   earlier, each word for word from a dated printing.

   scripts/lib/self-talk.json lists the sources (the writer, the work,
   the translator, the printing and its date, the Project Gutenberg ebook
   the words are taken from, and, where that ebook does not show its own
   date, the dated printing on the Internet Archive each line was checked
   against) and the lines (the source, the chapter, the theme and the
   words as the ebook has them). This writes the lines' files,
   src/data/self-talk/<n>.json, with the words set as literature is set
   (util/typeset.js), and nothing else.

     node scripts/import-self-talk.mjs           write the files
     node scripts/import-self-talk.mjs --fetch   also keep each ebook in
                                                 .cache/self-talk/, so
                                                 check-self-talk can hold
                                                 every line to it */

import fs from "node:fs";
import path from "node:path";
import { typesetProse, typedOk } from "./lib/typeset.mjs";
import { SHORTS, shortShard } from "../src/assets/js/shorts/data.js";

export const MANIFEST = "scripts/lib/self-talk.json";
export const OUT = "src/data/self-talk";
export const CACHE = ".cache/self-talk";
export const SHARDS = SHORTS.selftalk.shards;
const UA = "GuerillaType self-talk importer (https://guerillatype.com/contact/)";

export const readManifest = () => JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
export const ebookUrl = (n) => `https://www.gutenberg.org/ebooks/${n}`;

/* The words of a text, in order, as the word-for-word check compares
   them: letters and digits only, case kept. Typography (curly quotes,
   dashes, italics marks) is not a word. */
export const wordsOf = (s) => String(s).normalize("NFC").match(/[\p{L}\p{N}]+/gu) || [];

/* An ebook's body, without its Project Gutenberg banner, the marks of
   its footnotes ("[12]", "[A]"), its italics marks and its section
   marks, so a line is found across them. */
export function ebookBody(raw) {
  let t = String(raw).replace(/\r/g, "");
  const a = t.search(/\*\*\* ?START OF[^\n]*\n/);
  if (a >= 0) t = t.slice(t.indexOf("\n", a) + 1);
  const b = t.search(/\*\*\* ?END OF/);
  if (b >= 0) t = t.slice(0, b);
  return t.replace(/\[\d+\]|\[[A-Z]\]/g, " ").replace(/[_+]/g, "");
}

/* Is the line in the ebook, word for word and in order? */
export function inEbook(line, body) {
  const w = wordsOf(line);
  const all = wordsOf(body);
  const first = w[0];
  for (let i = 0; i <= all.length - w.length; i++) {
    if (all[i] !== first) continue;
    let ok = true;
    for (let j = 1; j < w.length; j++) if (all[i + j] !== w[j]) { ok = false; break; }
    if (ok) return true;
  }
  return false;
}

export function buildShards(M = readManifest()) {
  const src = new Map(M.sources.map((s) => [s.id, s]));
  const shards = Array.from({ length: SHARDS }, () => ({}));
  for (const l of M.lines) {
    const s = src.get(l.source);
    const text = typesetProse(l.text);
    const rec = { id: l.id, text, words: wordsOf(l.text).length, theme: l.theme, writer: s.writer, work: s.work };
    if (s.translator) rec.translator = s.translator;
    if (s.year) rec.year = s.year;
    if (l.chapter) rec.chapter = l.chapter;
    rec.printing = s.printing;
    rec.ebook = s.ebook;
    rec.sourceUrl = ebookUrl(s.ebook);
    if (s.checkedAgainst) rec.checkedAgainst = s.checkedAgainst;
    shards[shortShard("selftalk", l.id)][l.id] = rec;
  }
  return shards;
}

async function fetchEbooks(M) {
  fs.mkdirSync(CACHE, { recursive: true });
  for (const s of M.sources) {
    const f = path.join(CACHE, `pg${s.ebook}.txt`);
    if (fs.existsSync(f)) continue;
    const r = await fetch(`https://www.gutenberg.org/cache/epub/${s.ebook}/pg${s.ebook}.txt`, { headers: { "User-Agent": UA } });
    if (!r.ok) throw new Error(`ebook ${s.ebook}: HTTP ${r.status}`);
    fs.writeFileSync(f, await r.text());
    console.log(`kept ebook ${s.ebook}`);
    await new Promise((res) => setTimeout(res, 3000));
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const M = readManifest();
  if (process.argv.includes("--fetch")) await fetchEbooks(M);
  const shards = buildShards(M);
  fs.mkdirSync(OUT, { recursive: true });
  for (const f of fs.readdirSync(OUT)) fs.unlinkSync(path.join(OUT, f));
  shards.forEach((o, n) => fs.writeFileSync(path.join(OUT, `${n}.json`), JSON.stringify(o) + "\n"));
  const bad = shards.flatMap((o) => Object.values(o)).filter((r) => !typedOk(r.text)).map((r) => r.id);
  if (bad.length) console.warn(`not typeable: ${bad.join(", ")}`);
  console.log(`${M.lines.length} lines in ${SHARDS} files`);
}
