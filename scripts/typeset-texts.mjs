#!/usr/bin/env node
/* Set the literature as the Standard Ebooks manual sets it, once
   (plans/copy.md, Typography; the owner's decisions of November 7,
   2026). The texts were flattened for typing; the plain key now types a
   dash, a curly quote and, in library texts, an accented letter
   (src/assets/js/engine/plain-keys.js), so they get their characters
   back. scripts/lib/typeset.mjs says what changes and what stays.

     quotes, poems, idioms     text: real dashes, curly quotes, "..."
                               (idiom meanings and poem titles too: they
                               are shown, and "If--" is Kipling's "If—")
     lessons                   the literal texts of literature, speeches
                               and essays (by tag); never code, data or
                               the key drills
     books (live ones only)    each paragraph's quotes, dashes and
                               accents put back from its Project
                               Gutenberg file where it is found there,
                               then the rules above, and a chapter's
                               opening capitals put into ordinary case.
                               The books held back in bookDrafts.js are
                               left exactly as they are.

   Parables are set by scripts/import-aesop-parables.mjs, which reads
   them from their editions.

   Characters change inside paragraphs; no paragraph is added, removed
   or split, and no chapter title changes, so the marks people have
   made in a book stay with it (engine/book-structure.js fingerprints
   the chapter titles and paragraph counts).

   Safe to run again: every rule is idempotent.

   Usage: node scripts/typeset-texts.mjs [--books] [--stories] [--only=quotes,poems,...] */
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { typesetProse, smartQuotes, realDashes, openingCaps, sourceIndex, restoreFrom } from "./lib/typeset.mjs";

const ROOT = resolve(new URL("..", import.meta.url).pathname);
const args = process.argv.slice(2);
const only = (args.find((a) => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);
const want = (k) => !only.length || only.includes(k);

function rewriteJson(rel, fn) {
  const p = join(ROOT, rel);
  const raw = readFileSync(p, "utf8");
  const data = JSON.parse(raw);
  let changed = 0;
  for (const it of data) if (fn(it)) changed++;
  writeFileSync(p, JSON.stringify(data, null, 2) + (raw.endsWith("\n") ? "\n" : ""));
  console.log(`${rel}: ${changed} of ${data.length} changed`);
}
const set = (it, key, f) => {
  if (typeof it[key] !== "string") return false;
  const v = f(it[key]);
  if (v === it[key]) return false;
  it[key] = v;
  return true;
};

if (want("quotes")) rewriteJson("src/data/quotes.json", (q) => set(q, "text", typesetProse));
if (want("poems")) rewriteJson("src/data/poetry.json", (p) => [set(p, "text", typesetProse), set(p, "title", typesetProse)].some(Boolean));
if (want("idioms")) rewriteJson("src/data/idioms.json", (i) => [set(i, "text", typesetProse), set(i, "meaning", smartQuotes)].some(Boolean));

/* Lessons: only the literal texts of literature, speeches and essays.
   A lesson about punctuation keeps the marks it teaches; a code or data
   lesson keeps every character as a keyboard sends it. */
const LITERARY = new Set(["prose", "literature", "poetry", "speech", "history", "essay", "endurance", "science"]);
const NOT = new Set(["code", "programming", "tech", "data", "finance", "legal", "medical", "chess", "symbols", "math", "numbers", "punctuation", "mastery", "specialized"]);
if (want("lessons")) {
  const p = join(ROOT, "src/_data/lessons.js");
  let src = readFileSync(p, "utf8");
  const lessons = (await import(pathToFileURL(p).href)).default;
  let changed = 0;
  for (const l of lessons) {
    const tags = l.tags || [];
    if (l.source !== "literal" || typeof l.text !== "string") continue;
    if (!tags.some((t) => LITERARY.has(t)) || tags.some((t) => NOT.has(t)) || /`/.test(l.text)) continue;
    const next = typesetProse(l.text);
    if (next === l.text) continue;
    const from = JSON.stringify(l.text);
    if (!src.includes(`text: ${from}`)) { console.warn(`lesson ${l.id}: its text is not written as a plain string; left alone`); continue; }
    src = src.replace(`text: ${from}`, `text: ${JSON.stringify(next)}`);
    changed++;
  }
  writeFileSync(p, src);
  console.log(`src/_data/lessons.js: ${changed} lesson texts changed`);
}

/* The short stories (scripts/import-short-stories.mjs). Those from
   Standard Ebooks arrive set already; a Project Gutenberg one arrives as
   its file has it, often "--" and straight quotes, and is set by rule.
   Idempotent, so it runs over all of them. */
if (args.includes("--stories")) {
  const dir = join(ROOT, "src/data/stories");
  let n = 0, changed = 0;
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".json"))) {
    const path = join(dir, f);
    const raw = readFileSync(path, "utf8");
    const story = JSON.parse(raw);
    for (const ch of story.chapters || []) for (const p of ch.paragraphs || []) {
      const t = typesetProse(p.text);
      if (t !== p.text) { p.text = t; changed++; }
    }
    n++;
    const out = raw.includes("\n  ") ? JSON.stringify(story, null, 2) : JSON.stringify(story);
    writeFileSync(path, out + (raw.endsWith("\n") ? "\n" : ""));
  }
  console.log(`stories: ${n} set; ${changed} paragraphs changed`);
}

if (args.includes("--books")) {
  const drafts = (await import(pathToFileURL(join(ROOT, "src/_data/bookDrafts.js")).href)).default;
  const dir = join(ROOT, "src/data/books");
  let books = 0, found = 0, missed = 0;
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".json")).sort()) {
    const slug = f.slice(0, -5);
    if (drafts[slug]) continue;
    const path = join(dir, f);
    const raw = readFileSync(path, "utf8");
    const book = JSON.parse(raw);
    /* A Standard Ebooks edition is set by its importer from its own
       source; only a Project Gutenberg book is put back from its file. */
    const fromSe = !!(book.source && book.source.name === "Standard Ebooks");
    if (fromSe) continue;
    const srcPath = join(ROOT, "src/content/books", `${slug}.txt`);
    const index = !fromSe && existsSync(srcPath) ? sourceIndex(readFileSync(srcPath, "utf8")) : null;
    let at = 0;
    for (const ch of book.chapters || []) {
      (ch.paragraphs || []).forEach((para, i) => {
        let t = para.text;
        const r = index ? restoreFrom(index, t, at) : null;
        if (r) { t = r.text; at = r.at; found++; } else missed++;
        t = typesetProse(t);
        if (i === 0) t = openingCaps(t);
        para.text = t;
      });
      /* Chapter titles are left as they are: they are part of the
         book's structure fingerprint (engine/book-structure.js), and a
         changed title would clear every mark a reader has made in the
         book. The Standard Ebooks editions bring their own titles. */
    }
    if (typeof book.title === "string") book.title = smartQuotes(realDashes(book.title));
    const out = raw.includes("\n  ") ? JSON.stringify(book, null, 2) : JSON.stringify(book);
    writeFileSync(path, out + (raw.endsWith("\n") ? "\n" : ""));
    books++;
  }
  console.log(`books: ${books} set; ${found} paragraphs restored from their sources, ${missed} by rule alone`);
}
