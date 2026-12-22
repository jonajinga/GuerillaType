#!/usr/bin/env node
/* check-no-email: no email address anywhere on the built site, and no
   link that invites people to email the owner (the owner's rule of
   November 7, 2026: the contact form is the only way in). A share link
   that opens the reader's own mail app with no address (mailto:?subject=)
   is the reader's choice and is allowed. So is code that only names
   the scheme, such as the notes' Markdown, which lets a person's own
   note link to an address they write (highlights/markdown.js): a link
   to an address has an "@" after "mailto:".

   Node only; reads _site after a build:  node scripts/check-no-email.mjs */
import { readdir, readFile } from "node:fs/promises";
import { join, extname } from "node:path";

const ROOT = "_site";
const SKIP = new Set(["og", "assets/vendor"]);
const EXT = new Set([".html", ".js", ".json", ".txt", ".xml", ".webmanifest"]);
const ADDRESS = /[A-Za-z0-9._%+-]+@(?:[A-Za-z0-9-]+\.)*guerillatype\.com/g;
const MAILTO = /mailto:(?!\?)[^"'\s>@]*@[^"'\s>]*/g;
let passed = 0, failed = 0;
const hits = [];

async function walk(dir, rel = "") {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (SKIP.has(r)) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) { await walk(p, r); continue; }
    if (!EXT.has(extname(e.name))) continue;
    /* Library texts are public-domain books; an address inside one is the author's, not ours. */
    if (r.startsWith("data/books/") || r.startsWith("data/stories/")) continue;
    const s = await readFile(p, "utf8");
    for (const m of s.matchAll(ADDRESS)) hits.push(`${r}: ${m[0]}`);
    for (const m of s.matchAll(MAILTO)) hits.push(`${r}: ${m[0]}`);
  }
}
await walk(ROOT);
const ok = hits.length === 0;
console.log(`  ${ok ? "PASS" : "FAIL"}  no site email address and no mailto link to an address in _site${ok ? "" : "  " + hits.slice(0, 8).join(" | ")}`);
ok ? passed++ : failed++;
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
