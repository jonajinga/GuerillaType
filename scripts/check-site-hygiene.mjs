#!/usr/bin/env node
/* check-site-hygiene: what the audit of 21 November 2026 put right stays
   right. Node only, against a build in _site (or SITE).

     A. The sitemap lists every page of a paginated list (the shelves,
        each language's drills, first and last lines, the further pages
        of the library and the quotes), and leaves out the 404 page and
        the thanks page, which say noindex.
     B. Endurance, the long run's page and Dictation link their own small
        stylesheet, not the fallback of every page partial.
     C. main.js loads the debug overlay only when asked for.
     D. The theme builder's name field has a name for a screen reader.
     E. The guide's answers say nothing the site has stopped being true
        of: no "no free text from people anywhere", no leaderboards that
        "break the privacy model", no "serif display headers".
     F. No stray folder named "undefined" is in the repository.

   Usage: node scripts/check-site-hygiene.mjs   (after a build) */
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { execSync } from "node:child_process";
import { settingsPagesHtml } from "./lib/settings-pages.mjs";

const SITE = process.env.SITE || "_site";
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { ok ? pass++ : fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`); };
const read = (p) => { try { return readFileSync(join(SITE, p), "utf8"); } catch { return ""; } };

console.log("\nA. the sitemap");
{
  const xml = read("sitemap.xml");
  const urls = new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname));
  const want = [];
  const dirs = (d) => (existsSync(join(SITE, d)) ? readdirSync(join(SITE, d), { withFileTypes: true }).filter((e) => e.isDirectory() && existsSync(join(SITE, d, e.name, "index.html"))).map((e) => `/${d}/${e.name}/`) : []);
  want.push(...dirs("shelves"));
  want.push(...dirs("drills").filter((p) => /^\/drills\/[a-z]{2}\/$/.test(p)));
  for (const p of ["/first-lines/", "/last-lines/", "/library/page/2/", "/quotes/page/2/"]) if (existsSync(join(SITE, p, "index.html"))) want.push(p);
  const missing = want.filter((p) => !urls.has(p));
  chk(want.length > 10 && !missing.length, `every page of a paginated list is in the sitemap (${want.length} checked)`, missing.slice(0, 8).join(" "));
  chk(!urls.has("/404.html") && !urls.has("/contact-thanks/"), "the 404 page and the thanks page are not");
  const noindex = /<meta(?=[^>]*name="?robots)(?=[^>]*content="?noindex)[^>]*>/;
  chk(noindex.test(read("404.html")) && noindex.test(read("contact-thanks/index.html")), "and both say noindex");
}

console.log("\nB. the stylesheets of three pages");
for (const p of ["endurance", "long-run", "dictation"]) {
  const html = read(`${p}/index.html`);
  if (!html) { chk(false, `/${p}/ is built`); continue; }
  chk(/page-tools\.css/.test(html) && !/page-all\.css/.test(html), `/${p}/ links page-tools.css, not page-all.css`);
}

console.log("\nC. the debug overlay");
{
  const main = readFileSync("src/assets/js/main.js", "utf8");
  chk(!/^import\s+["']\.\/debug-overlay\.js["']/m.test(main) && /import\(["']\.\/debug-overlay\.js["']\)/.test(main), "main.js imports it only when the flag is on");
}

console.log("\nD. the theme builder's name");
{
  /* Settings is a page for each group since release 125: all of them. */
  const html = settingsPagesHtml();
  const tag = (html.match(/<input[^>]*id="?theme-builder-name"?[^>]*>/) || [""])[0];
  chk(!!tag && /aria-label="?Theme name/.test(tag), "the name field has a name for a screen reader", tag.slice(0, 160));
}

console.log("\nE. the guide's answers");
{
  const faq = readFileSync("src/_includes/partials/guide/faq.md", "utf8");
  const stale = ["no free text from people anywhere", "breaks the privacy model", "serif display headers"].filter((s) => faq.includes(s));
  chk(!stale.length, "no answer says what is no longer true", stale.join("; "));
}

console.log("\nF. the repository");
{
  const tracked = execSync("git ls-files undefined", { encoding: "utf8" }).trim();
  chk(tracked === "", "no stray folder named undefined", tracked.split("\n").slice(0, 3).join(" "));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
