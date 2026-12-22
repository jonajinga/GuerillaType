#!/usr/bin/env node
/* check-pd-year: the public-domain year lives in one place
   (plans/rating-and-competition.md, P0; the owner, December 20, 2026).

   A work published in the United States enters the public domain on
   January 1 of the 96th year after it was published. The site says
   "published in 1930 or earlier" and "published before 1931" on many
   pages, and the scripts that bring in library works test the same
   year. All of them read src/assets/js/engine/public-domain.js, so that
   on January 1 one line moves the year for the whole site.

   What must hold:
   A. The source. PD_LAST_YEAR is a whole year, PD_BEFORE the next, and
      it is never ahead of the date: 1931 only from January 1, 2027
      (UTC), 1932 only from January 1, 2028. A year behind the date is
      a warning, not a failure: the new year's works may wait for their
      checks. PD_TODAY=YYYY-MM-DD runs the check as of another day.
   B. No cut-off year written by hand. The site's templates, guide,
      scripts, browser code, functions and the account service hold no
      "1930 or earlier", "before 1931", "after 1930" or "<= 1930" (any
      year from 1925 to 1939) outside the source. The changelog keeps
      its years, since it is history, and so do the texts and data of
      each work (a song's own reason, "Published before 1931, so ...",
      stays true). A sentence about something else that happens to name
      such a year is listed in ALLOW below, with why.
   C. The built pages. Each page that says the year says the source's,
      and none says another: Songs, Rhymes, Tongue twisters, Self-talk,
      Quotes, the license page, the site map, the contact form and the
      guide (the whole guide and its articles). Read from _site (or SITE); skipped, and said so, with no
      build.

   Node only: it reads files, no browser. */
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { PD_LAST_YEAR, PD_BEFORE, pdLastYearFor } from "../src/assets/js/engine/public-domain.js";

const ROOT = process.cwd();
const SITE = resolve(process.env.SITE || join(ROOT, "_site"));

let fails = 0;
const chk = (ok, label, detail = "") => {
  if (!ok) fails++;
  console.log(`${ok ? "ok  " : "FAIL"} ${label}${!ok && detail ? `\n       ${detail}` : ""}`);
};
const L = PD_LAST_YEAR, B = PD_BEFORE;

/* ── A. The source ─────────────────────────────────────────────────── */
console.log("\n## A. The source");
const today = process.env.PD_TODAY ? new Date(`${process.env.PD_TODAY}T00:00:00Z`) : new Date();
chk(!Number.isNaN(today.getTime()), "the day to check against is a date", process.env.PD_TODAY);
chk(Number.isInteger(L) && L >= 1925 && L <= 2100, `PD_LAST_YEAR is a whole year (${L})`);
chk(B === L + 1, `PD_BEFORE is the year after it (${B})`);
chk(pdLastYearFor(new Date("2026-12-31T23:59:59Z")) === 1930 && pdLastYearFor(new Date("2027-01-01T00:00:00Z")) === 1931 && pdLastYearFor(new Date("2028-01-01T00:00:00Z")) === 1932,
  "the year turns on January 1, UTC: 1930 through December 31, 2026, 1931 from 2027, 1932 from 2028");
const due = pdLastYearFor(today);
chk(L <= due, `the year is not ahead of the date: ${L}, and works of ${due} or earlier are free on ${today.toISOString().slice(0, 10)}`,
  `PD_LAST_YEAR may be ${L} only from January 1, ${L + 96} (UTC).`);
if (L < due) console.log(`warn the year is behind the date: works of ${due} are free; move PD_LAST_YEAR in src/assets/js/engine/public-domain.js once they are checked`);

/* ── B. No cut-off year by hand ────────────────────────────────────── */
console.log("\n## B. No cut-off year written by hand");
const SOURCE_FILES = new Set([
  "src/assets/js/engine/public-domain.js",
  "src/_data/publicDomain.js",
  "scripts/lib/pd-year.mjs",
  "scripts/check-pd-year.mjs",
]);
/* Sentences that name such a year about something else. Each is the
   file and the words, so a new one is never let through by accident. */
const ALLOW = [
  // The owner's own words, quoted as said on November 29, 2026.
  ["scripts/check-voice.mjs", "published before\n     1931"],
  // A made-up post in the board's test, not a claim about the library.
  ["scripts/check-board.mjs", "More poems from before 1929"],
];
const ROOTS = ["src", "lib", "scripts", "functions", "workers/api/src", "eleventy.config.js"];
const SKIP_DIRS = new Set(["node_modules", "changelog", "content", "data", "vendor", "fonts", "img", "images", "og"]);
const SKIP_FILES = new Set([
  // Each book's own description, and the lessons' passages: the works' words and facts.
  "src/_data/bookDescriptions.json", "src/_data/authorNotes.json", "src/_data/lesson-passages.json",
]);
const EXT = /\.(njk|md|js|mjs|ts|json|html)$/;
const files = [];
const walk = (p) => {
  const rel = relative(ROOT, p).split(sep).join("/");
  if (!existsSync(p)) return;
  const st = statSync(p);
  if (st.isDirectory()) {
    if (SKIP_DIRS.has(p.split(sep).pop())) return;
    for (const f of readdirSync(p)) walk(join(p, f));
    return;
  }
  if (!EXT.test(rel) || SOURCE_FILES.has(rel) || SKIP_FILES.has(rel)) return;
  // The scripts' own data (songs.json, covers.json and the rest) are the works' records.
  if (rel.startsWith("scripts/") && rel.endsWith(".json")) return;
  // The account service's generated planner drafts come from scripts/build-planner.mjs.
  if (rel === "workers/api/src/planner/drafts.json") return;
  files.push([rel, p]);
};
for (const r of ROOTS) walk(join(ROOT, r));

const GAP = String.raw`(?:\s|\*|\/\/|#)+`;
const YEAR = String.raw`19(?:2[5-9]|3\d)`;
const PATTERNS = [
  new RegExp(String.raw`\b${YEAR}${GAP}or${GAP}earlier\b`, "g"),
  new RegExp(String.raw`\b(?:before|after)${GAP}${YEAR}\b`, "gi"),
  new RegExp(String.raw`[<>]=?\s*${YEAR}\b(?!\s*[-–])`, "g"),
];
const found = [];
for (const [rel, p] of files) {
  const text = readFileSync(p, "utf8");
  if (!/19[23]\d/.test(text)) continue;
  for (const re of PATTERNS) {
    for (const m of text.matchAll(re)) {
      const near = text.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40);
      if (ALLOW.some(([f, words]) => f === rel && near.includes(words.split("\n")[0].trim()) && text.includes(words))) continue;
      const line = text.slice(0, m.index).split("\n").length;
      found.push(`${rel}:${line}: ${m[0].replace(/\s+/g, " ")}`);
    }
  }
}
chk(files.length > 500, `the site's code, pages and scripts are read (${files.length} files)`);
chk(found.length === 0, "no cut-off year is written by hand outside src/assets/js/engine/public-domain.js",
  `${found.slice(0, 12).join("\n       ")}${found.length > 12 ? `\n       ... and ${found.length - 12} more` : ""}\n       Read the year from the source: {{ publicDomain.lastYear }} or {{ publicDomain.before }} in a template, PD_LAST_YEAR or PD_BEFORE in code.`);

/* ── C. The built pages ────────────────────────────────────────────── */
console.log("\n## C. The built pages say the source's year");
if (!existsSync(join(SITE, "index.html"))) {
  console.log(`skip no built site in ${SITE}: build first to check the pages`);
} else {
  const page = (url) => {
    const f = join(SITE, url, "index.html");
    return existsSync(f) ? readFileSync(f, "utf8") : null;
  };
  /* What each page must say, as plain text without tags. */
  const PAGES = [
    ["/songs/", [`published before ${B}`, `1900 to ${L}`]],
    ["/rhymes/", [`printed before ${B}`]],
    ["/tongue-twisters/", [`printed before ${B}`]],
    ["/self-talk/", [`published before ${B}`]],
    ["/quotes/", [`published before ${B}`, `1900 to ${L}`]],
    ["/license/", [`published in ${L} or earlier`, `printed in ${L} or earlier`, `printed before ${B}`, `published before ${L}, or was given by an official`]],
    ["/sitemap/", [`published in ${L} or earlier`, `printed in ${L} or earlier`, `printed before ${B}`]],
    ["/contact/", [`published before ${B}`]],
    ["/guide/all/", [`published in ${L} or earlier`, `printed in ${L} or earlier`, `printed before ${B}`, `published before ${L}, or was given by an official`]],
    ["/guide/songs/", [`published in ${L} or earlier`, `before 1700 to ${L}`]],
    ["/guide/speeches/", [`published before ${L}, or was given by an official`]],
    ["/guide/correspondence/", [`printed before ${B}`]],
  ];
  const plain = (html) => html.replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ");
  for (const [url, want] of PAGES) {
    const html = page(url);
    if (!html) { chk(false, `${url} is built`); continue; }
    const text = plain(html) + " " + [...html.matchAll(/content="([^"]*)"/g)].map((m) => m[1]).join(" ");
    const missing = want.filter((w) => !text.includes(w));
    chk(missing.length === 0, `${url} says the source's year`, `missing: ${missing.join("; ")}`);
    /* And no other cut-off year: "N or earlier" only with the source's
       year, and "published before N" or "printed before N" only with
       PD_BEFORE, or PD_LAST_YEAR in the speeches' own rule. */
    const wrong = [];
    for (const m of text.matchAll(/\b(19\d\d) or earlier\b/g)) if (Number(m[1]) !== L) wrong.push(m[0]);
    for (const m of text.matchAll(/\b(?:published|printed|issued) before (19\d\d)\b(.{0,40})/g)) {
      const y = Number(m[1]);
      if (y < 1925 || y > 1939 || y === B) continue;
      if (y === L && /^, or (?:was )?given by an official/.test(m[2])) continue;
      wrong.push(m[0].slice(0, 60));
    }
    chk(wrong.length === 0, `${url} names no other cut-off year`, [...new Set(wrong)].slice(0, 5).join("; "));
  }
}

console.log(fails ? `\npd-year: ${fails} failed` : "\npd-year: PASS");
process.exit(fails ? 1 : 0);
