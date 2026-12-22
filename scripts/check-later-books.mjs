#!/usr/bin/env node
/* Every book of the library first published after the cutoff year
   (PD_LAST_YEAR, src/assets/js/engine/public-domain.js) says why it may
   be here: `basis` in src/data/library.json (docs/data.md, "Later
   books"). The owner, December 22, 2026: keep every book, and find and
   record the basis for each.

     A. A later work with no basis, or one that is not whole (its kind,
        why, a source with an address, the day it was checked), fails. So
        does a basis on a book that needs none, so that a changed year is
        noticed.
     B. The books whose reason is not stated by a source (`listed`) and
        those with none found yet (`unconfirmed`) are counted, and neither
        count may grow. When one is settled, lower its number here.
     C. The documents that speak of the texts do not say that every one is
        free by its date.
     D. The importer carries the basis over, and the file served to
        readers leaves it out.

   Node only. Run: npm run later-books */
import { existsSync, readFileSync } from "node:fs";
import { PD_LAST_YEAR } from "../src/assets/js/engine/public-domain.js";

let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  ${String(detail).slice(0, 300)}` : ""}`); ok ? pass++ : fail++; };

/* These go down, never up. */
const MOST = { listed: 12, unconfirmed: 0 };
const KINDS = ["not-renewed", "listed", "earlier", "unconfirmed"];
/* Only a work published before 1964 needed a renewal. */
const RENEWAL_BEFORE = 1964;

const books = JSON.parse(readFileSync("src/data/library.json", "utf8"));
const isLater = (b) => !(b.pubYear <= PD_LAST_YEAR);
function faults(b) {
  const x = b.basis;
  if (!x) return ["no basis"];
  const out = [];
  if (!KINDS.includes(x.kind)) out.push(`kind "${x.kind}"`);
  if (typeof x.why !== "string" || x.why.length < 20 || !/\.$/.test(x.why)) out.push("why is not a sentence");
  if (x.kind !== "unconfirmed" && !(Array.isArray(x.source) && x.source.length && x.source.every((u) => /^https:\/\/[\w.-]+\/\S+$/.test(u)))) out.push("no source");
  if (!/^20\d\d-\d\d-\d\d$/.test(x.checked || "")) out.push("no day");
  if (x.kind === "not-renewed" && !(b.pubYear < RENEWAL_BEFORE)) out.push(`${b.pubYear} needed no renewal`);
  return out;
}

console.log("\nA. a basis for each");
const later = books.filter(isLater);
const bad = later.map((b) => [b.slug, faults(b)]).filter(([, f]) => f.length);
chk(later.length > 0 && bad.length === 0, `each of the ${later.length} books dated after ${PD_LAST_YEAR} has its basis, whole`, bad.slice(0, 5).map(([s, f]) => `${s}: ${f.join(", ")}`).join(" | "));
const extra = books.filter((b) => b.basis && !isLater(b));
chk(extra.length === 0, "and no earlier book has one", extra.slice(0, 5).map((b) => b.slug).join(", "));
const good = { pubYear: 1950, basis: { kind: "not-renewed", why: "A renewal was looked for and not found.", source: ["https://example.org/1"], checked: "2026-12-22" } };
chk(!faults(good).length && faults({ pubYear: 1950 }).length && faults({ ...good, pubYear: 1970 }).length && faults({ ...good, basis: { ...good.basis, source: [] } }).length && faults({ ...good, basis: { ...good.basis, why: "" } }).length, "the rule finds a book without one, one with no source, one with no reason, and a year when no renewal was needed");

console.log("\nB. what is still open");
for (const [kind, most] of Object.entries(MOST)) {
  const n = later.filter((b) => b.basis && b.basis.kind === kind).length;
  chk(n <= most, `${kind}: ${n}, and no more than ${most}`);
  if (n < most) console.log(`  note  ${kind} is down to ${n}: lower MOST in scripts/check-later-books.mjs`);
}

console.log("\nC. the documents");
const DOCS = ["README.md", "LICENSES.md", "docs/your-own-copy.md", "docs/data.md", "src/license.md", "THIRD-PARTY-NOTICES.md"];
const claims = DOCS.filter((f) => existsSync(f)).flatMap((f) => (readFileSync(f, "utf8").match(/[^.]*\b(?:every|all)\b[^.:]*\b(?:free|public domain)\b[^.:]*\bby (?:its|their) dates?\b[^.]*/gi) || []).map((m) => `${f}: ${m.trim().slice(0, 80)}`));
chk(claims.length === 0, "none says that every text is free by its date", claims.join(" | "));
chk(["LICENSES.md", "docs/your-own-copy.md", "docs/data.md", "src/license.md"].every((f) => /not renewed/.test(readFileSync(f, "utf8"))), "and each that tells a reader about the texts gives the later books' reason");

console.log("\nD. kept, and not sent");
chk(/basis\.get\(s\)/.test(readFileSync("scripts/sync-standard-ebooks.mjs", "utf8")), "the importer carries each basis into the index it writes");
if (existsSync("_site/data/library.json")) chk(!/"basis"/.test(readFileSync("_site/data/library.json", "utf8")), "the index a browser reads leaves it out");
else console.log("  SKIP  no _site/data/library.json: build first");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
