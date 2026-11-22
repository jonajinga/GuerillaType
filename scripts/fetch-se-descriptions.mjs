#!/usr/bin/env node
/* The description of each library book typed from a Standard Ebooks
   edition, for the information button on the book's page (the owner's
   request of 22 November 2026).

   Standard Ebooks writes a long description for every edition, in the
   edition's metadata (src/epub/content.opf, <dc:description>), and
   dedicates its own work on the edition, metadata included, to the
   public domain under CC0 1.0 (each repository's LICENSE.md and
   Uncopyright page; notes/standard-ebooks.md, "Their work: CC0"). This
   reads that one file of each book's repository, at the commit the book
   was imported from (its JSON's source block), from
   raw.githubusercontent.com, one request at a time with a pause between
   them, and nothing from their website. It is the build's global data
   bookDescriptions, which only the book pages read; it is not published
   as a file.

   It keeps the description as paragraphs with their italics (the titles
   of works) and no other markup (their links go, their words stay), and
   writes src/_data/bookDescriptions.json:
     { "<slug>": { "paras": ["..."], "commit": "<sha>" } }
   A book taken out of a collection (source.only) is left out: its
   edition's description is the collection's, not the book's. So is a
   book from Project Gutenberg, which has none. The books left without a
   description are listed in notes/book-descriptions.md.

   Run:
     node scripts/fetch-se-descriptions.mjs            every book not yet held
     node scripts/fetch-se-descriptions.mjs --all      every book again
     node scripts/fetch-se-descriptions.mjs --only=a,b these books */

import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const OUT = resolve(ROOT, "src/_data/bookDescriptions.json");
const NOTE = resolve(ROOT, "notes/book-descriptions.md");
const PAUSE_MS = 1500;
const args = process.argv.slice(2);
const all = args.includes("--all");
const only = (args.find((a) => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);

const held = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : {};
const dir = resolve(ROOT, "src/data/books");
const books = readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(resolve(dir, f), "utf8")));

const unescape = (s) => s
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&amp;/g, "&");

/* The paragraphs of a <dc:description>, as plain text. */
export function descriptionParas(opf) {
  const m = /<dc:description[^>]*>([\s\S]*?)<\/dc:description>/.exec(opf);
  if (!m) return null;
  const html = unescape(m[1]);
  /* Each paragraph as text with only its italics kept, as <i>: every
     other tag goes (its words stay), and the text is escaped again. */
  const esc = (t) => unescape(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const paras = html.split(/<\/p>/i)
    .map((p) => p.split(/(<[^>]+>)/).map((tok) => {
      if (!tok.startsWith("<")) return esc(tok);
      const t = /^<(\/?)(i|em)\b[^>]*>$/i.exec(tok);
      return t ? `<${t[1]}i>` : "";
    }).join("").replace(/\s+/g, " ").replace(/<i>\s*<\/i>/g, "").trim())
    .filter(Boolean);
  return paras.length ? paras : null;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const lacking = [];
let fetched = 0;
for (const b of books.sort((x, y) => x.slug.localeCompare(y.slug))) {
  const s = b.source || {};
  if (only.length && !only.includes(b.slug)) continue;
  if (s.name !== "Standard Ebooks" || !s.repository || !s.commit) { lacking.push([b.slug, b.title, "a Project Gutenberg text, which has no description"]); continue; }
  if (s.only) { lacking.push([b.slug, b.title, `taken from the collection ${s.title}, whose description is the collection's`]); continue; }
  if (!all && !only.length && held[b.slug] && held[b.slug].commit === s.commit) continue;
  const repo = s.repository.replace(/^https:\/\/github\.com\//, "");
  const url = `https://raw.githubusercontent.com/${repo}/${s.commit}/src/epub/content.opf`;
  let paras = null;
  try {
    const r = await fetch(url, { headers: { "User-Agent": "se-descriptions/1.0" } });
    if (r.ok) paras = descriptionParas(await r.text());
    else console.log(`  ${b.slug}: HTTP ${r.status}`);
  } catch (e) {
    console.log(`  ${b.slug}: ${e.message}`);
  }
  fetched++;
  if (paras) held[b.slug] = { paras, commit: s.commit };
  else lacking.push([b.slug, b.title, "no description could be read"]);
  if (fetched % 50 === 0) {
    console.log(`${fetched} read`);
    writeFileSync(OUT, JSON.stringify(held, null, 1) + "\n");
  }
  await sleep(PAUSE_MS);
}
const sorted = Object.fromEntries(Object.keys(held).sort().map((k) => [k, held[k]]));
writeFileSync(OUT, JSON.stringify(sorted, null, 1) + "\n");
if (!only.length) {
  writeFileSync(NOTE, `# Books without a description\n\nWritten by \`scripts/fetch-se-descriptions.mjs\`. A book's page shows its description, from its Standard Ebooks edition (CC0), behind the information button beside its title. These ${lacking.length} books have none, and show no button:\n\n${lacking.map(([slug, title, why]) => `- \`${slug}\`, ${title}: ${why}.`).join("\n")}\n`);
}
console.log(`Done: ${fetched} read, ${Object.keys(sorted).length} held, ${lacking.length} without a description.`);
