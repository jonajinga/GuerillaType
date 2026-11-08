#!/usr/bin/env node
/* Send each old quote page to the quote in the reader.

   Until 8 November 2026 each of 199 quotes had a page of its own at
   /quotes/<id>/. Since then no quote has a page (notes/quotes.md): a
   quote opens in the reader by its id, /read/?quote=<id>, as a song
   does. scripts/lib/quote-pages.json lists the ids that had a page;
   this writes the block of src/_redirects between its two marker lines,
   one rule for each address form, with and without the slash.

   A quote taken off the site (src/data/quotes-removed.json) keeps its
   own rule in the block scripts/apply-quote-removals.mjs writes, to
   /quotes/?gone=1. Re-runnable: a second run changes nothing.
   Run: node scripts/apply-quote-moves.mjs */

import { readFileSync, writeFileSync } from "node:fs";

const PAGES = "scripts/lib/quote-pages.json";
const REDIRECTS = "src/_redirects";
const BEGIN = "# Quote pages retired on 8 November 2026: each quote opens in the reader";
const END = "# End of the retired quote pages.";

const { ids } = JSON.parse(readFileSync(PAGES, "utf8"));
const lines = [BEGIN, "# (notes/quotes.md). Written by scripts/apply-quote-moves.mjs."];
for (const id of ids) lines.push(`/quotes/${id} /read/?quote=${id} 301`, `/quotes/${id}/ /read/?quote=${id} 301`);
lines.push(END);
const block = lines.join("\n");

let r = readFileSync(REDIRECTS, "utf8");
const a = r.indexOf(BEGIN), b = r.indexOf(END);
if (a >= 0 && b > a) r = r.slice(0, a) + block + r.slice(b + END.length);
else r = r.replace(/\n*$/, "\n\n") + block + "\n";
writeFileSync(REDIRECTS, r);
console.log(`quote pages: ${ids.length} sent to the reader`);
