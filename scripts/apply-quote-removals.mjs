#!/usr/bin/env node
/* Take the quotes listed in src/data/quotes-removed.json off the site.

   The owner, 8 November 2026, on notes/quote-copyright-audit.md:
   "Remove the 204, check the 40." The 204 under Remove go, and so do
   the 38 of the 40 under Check whose wording could not be traced to a
   print of PD_LAST_YEAR or earlier (the audit's Check section has the evidence
   for the two that stay).

   The list is the record, and is served with the site at
   /data/quotes-removed.json, so a page reached by an old link can say
   the quote is no longer on the site instead of failing, and a
   profile's marks on those quotes can be let go quietly
   (engine/gone-quotes.js).

   This script:
     - drops every listed quote from src/data/quotes.json;
     - writes the block of src/_redirects between its two marker lines,
       sending each removed quote's page (with and without its slash) to
       /quotes/?gone=1, where the list says the quote is gone.

   Re-runnable: a second run changes nothing.
   Run: node scripts/apply-quote-removals.mjs */

import { readFileSync, writeFileSync } from "node:fs";

const QUOTES = "src/data/quotes.json";
const REMOVED = "src/data/quotes-removed.json";
const REDIRECTS = "src/_redirects";
const BEGIN = "# Quotes taken off the site on 8 November 2026, likely still under copyright in the";
const END = "# End of the removed quotes.";

const removed = JSON.parse(readFileSync(REMOVED, "utf8"));
const gone = new Set(removed.ids);
const quotes = JSON.parse(readFileSync(QUOTES, "utf8"));
const kept = quotes.filter((q) => !gone.has(q.id));
writeFileSync(QUOTES, JSON.stringify(kept, null, 2) + "\n");

/* One rule per address form. Cloudflare Pages reads a rule here before
   it looks for a file, and allows 2,000 of them. */
function redirectBlock(ids) {
  const lines = [
    `${BEGIN}`,
    "# United States (notes/quote-copyright-audit.md). Written by scripts/apply-quote-removals.mjs.",
  ];
  for (const id of ids) lines.push(`/quotes/${id} /quotes/?gone=1 301`, `/quotes/${id}/ /quotes/?gone=1 301`);
  lines.push(END);
  return lines.join("\n");
}

let r = readFileSync(REDIRECTS, "utf8");
const block = redirectBlock(removed.ids);
const a = r.indexOf(BEGIN), b = r.indexOf(END);
if (a >= 0 && b > a) r = r.slice(0, a) + block + r.slice(b + END.length);
else r = r.replace(/\n*$/, "\n\n") + block + "\n";
writeFileSync(REDIRECTS, r);

console.log(`quotes: ${quotes.length} -> ${kept.length} (${quotes.length - kept.length} removed now, ${gone.size} on the list)`);
