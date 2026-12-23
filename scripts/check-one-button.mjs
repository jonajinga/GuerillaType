#!/usr/bin/env node
/* check-one-button: one black button on a page (the owner, December 23,
   2026; CLAUDE.md, "One black button on a page"). The filled button,
   .btn--primary, is the one thing the page asks for; every other action
   is quiet. A window over a page keeps its own, so a dialog is not
   counted, and neither is a picture of a button: the results card's
   preview and the sample of a theme, in Settings.

   It opens every page scripts/lib/calm/pages.mjs knows, at 390 px, as a
   new visitor (and with the profile a line of that list names), opens
   every fold in the page, and counts the filled buttons that show.

   STILL TO COME is the list of pages that had more when the rule was
   made, each with its count. It only shrinks: a page over its count
   fails, a page under it fails until its number comes down here, and a
   page not on the list may have one. A page is never added.

   Usage: BASE_URL=http://127.0.0.1:8765 GT_ACCOUNTS=1 node scripts/check-one-button.mjs
          (npm run one-button) [--only=coach-plan,ranked] [--list] */

import { chromium } from "./lib/gate-browser.mjs";
import { PAGES } from "./lib/calm/pages.mjs";
import { SEEDS } from "./lib/calm/seeds.mjs";

const STILL_TO_COME = {
  ranked: { on: 7 },
  texts: { on: 2, off: 2 },
  "texts-seeded": { on: 2, off: 2 },
  "texts-organized": { on: 2, off: 2 },
};

const BASE = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!BASE) { console.log("SKIP  no BASE_URL"); process.exit(0); }
const build = process.env.GT_ACCOUNTS === "1" ? "on" : "off";
const only = (process.argv.find((a) => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);
const list = process.argv.includes("--list");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { if (!ok || only.length) console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? `  ${x}` : ""}`); ok ? pass++ : fail++; };
const jobs = PAGES.filter((p) => p.builds.includes(build) && !p.test && (!only.length || only.includes(p.slug)));
const found = {};
const browser = await chromium.launch();
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/* The filled buttons that show on one page. Three readings alike in a row
   are the page at rest. */
async function visit(p, first = 700) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce", serviceWorkers: "block" });
  const page = await ctx.newPage();
  try {
    if (p.seed) {
      await page.goto(`${BASE}/privacy/`, { waitUntil: "load" });
      const seed = SEEDS[p.seed];
      await page.evaluate(`(${seed.run})(${JSON.stringify(seed.arg)})`);
    }
    await page.goto(BASE + p.url, { waitUntil: "load" });
    if (p.wait) await page.waitForSelector(p.wait, { state: "attached", timeout: 15000 });
    await page.waitForTimeout(first);
    const read = () => page.evaluate(() => {
      for (const d of document.querySelectorAll("main details")) d.open = true;
      return [...document.querySelectorAll("main .btn--primary")]
        .filter((b) => b.checkVisibility({ visibilityProperty: true }) && !b.closest("dialog, [role=dialog], [popover], [inert], [aria-hidden=true], .theme-builder__preview"))
        .map((b) => (b.innerText || b.getAttribute("aria-label") || "").trim().replace(/\s+/g, " "));
    });
    let now = await read();
    for (let i = 0, alike = 0; i < 20 && alike < 2; i++) {
      await page.waitForTimeout(250);
      const next = await read();
      alike = same(next, now) ? alike + 1 : 0;
      now = next;
    }
    return now;
  } catch (e) { chk(false, `${p.slug}: opened`, String(e).slice(0, 160)); return null; } finally { await ctx.close(); }
}
const mayHave = (slug) => (STILL_TO_COME[slug] || {})[build] ?? 1;
const right = (slug, b) => !b || (STILL_TO_COME[slug] ? b.length === mayHave(slug) : b.length <= 1);
async function work() {
  for (let p; (p = jobs.shift());) { const b = await visit(p); if (b) found[p.slug] = b; }
}
await Promise.all([1, 2, 3, 4, 5].map(work));
/* A page read wrong is read again, alone and slower, since a busy machine
   draws some of a page late. */
for (const p of PAGES) if (p.slug in found && !right(p.slug, found[p.slug])) found[p.slug] = (await visit(p, 2500)) || found[p.slug];
await browser.close();
for (const [slug, b] of Object.entries(found)) {
  const may = mayHave(slug);
  if (list && b.length > 1) console.log(`  ${slug}: ${b.length}  ${b.join(" | ")}`);
  chk(b.length <= may, `${slug}: ${may === 1 ? "one black button at most" : `no more than the ${may} it had`}`, b.length > may ? `${b.length}: ${b.join(" | ")}` : "");
  if (STILL_TO_COME[slug]) chk(b.length === may || b.length > may, `${slug}: its count in STILL TO COME is what it has`, b.length < may ? `${b.length}, and the list says ${may}: bring it down` : "");
}
if (!only.length) chk(Object.keys(STILL_TO_COME).every((s) => PAGES.some((p) => p.slug === s)), "every page still to come is a page");
console.log(`\n${pass} passed, ${fail} failed (${Object.keys(found).length} pages, accounts ${build})`);
process.exit(fail ? 1 : 0);
