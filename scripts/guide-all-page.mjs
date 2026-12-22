#!/usr/bin/env node
/* Writes the include lines of src/guide.md (/guide/all/) in the map's
   order: every article's part once, an accounts-only article inside the
   accounts condition, and {% guideRest %} after every twenty parts, so
   that the page's includes never run out of stack
   (scripts/lib/guide/shortcodes.mjs, guideRest). Everything above the
   first include line is kept as it is.

   Run after adding, moving or removing an article in the map:
     node scripts/guide-all-page.mjs */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const EVERY = 20;
const { default: topics } = await import(pathToFileURL(resolve(ROOT, "scripts/lib/guide/map/index.mjs")).href);
const lines = [];
let n = 0;
for (const t of topics) for (const g of t.groups) for (const a of g.articles) {
  const inc = `{% include "partials/guide/${a.part || a.slug + ".md"}" %}`;
  /* An article only while Ask the guide is shown (help: src/_data/site.js) sits inside that condition; one marked `quarters` sits inside site.quarters.on (site.quarters.shown, put away on December 20, 2026). */
  const cond = a.help ? "site.help.on" : a.quarters ? "site.quarters.on" : a.accounts ? "site.accounts.enabled" : "";
  lines.push(cond ? `{% if ${cond} %}${inc}\n{% endif %}` : inc);
  if (++n % EVERY === 0) lines.push("{% guideRest %}");
}
const file = resolve(ROOT, "src/guide.md");
const src = readFileSync(file, "utf8").split("\n");
const first = src.findIndex((l) => l.includes('{% include "partials/guide/') || l.includes("{% guideRest %}"));
writeFileSync(file, src.slice(0, first).join("\n") + "\n" + lines.join("\n") + "\n");
console.log(`[guide-all-page] ${n} parts, a rest after every ${EVERY}`);
