#!/usr/bin/env node
/* check-one-button-signed: one black button on a page, for the pages a
   person sees signed in (the owner, December 23, 2026; CLAUDE.md, "One
   black button on a page"). check-one-button opens every page signed
   out, and so never saw five black Duel buttons on Friends.

   It starts the gates' own account service on this machine
   (scripts/lib/local-service.mjs), fills it with made-up people
   (scripts/lib/made-up-people.mjs), signs one of them in, opens each
   page that person can reach at 390 px, and counts the filled buttons
   as check-one-button does. Friends is opened on Requests as well.

   Usage: BASE_URL=http://localhost:8765 GT_ACCOUNTS=1 node scripts/check-one-button-signed.mjs
          (npm run one-button-signed) [--only=friends,class] */
import { chromium } from "./lib/gate-browser.mjs";
import { madeUpPeople, serveProfiles } from "./lib/made-up-people.mjs";

const BASE = (process.env.BASE_URL || "").replace(/\/$/, "").replace("//127.0.0.1", "//localhost");
if (!BASE || process.env.GT_ACCOUNTS !== "1") { console.log("SKIP  needs BASE_URL and a build with accounts (GT_ACCOUNTS=1)"); process.exit(0); }
const only = (process.argv.find((a) => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);
let pass = 0, fail = 0;
const chk = (ok, name, more = "") => { ok ? pass++ : fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${more ? `  ${more}` : ""}`); };

const browser = await chromium.launch();
const people = await madeUpPeople(browser, process.cwd(), BASE);
try {
  const jobs = [...people.pages, ["friends-requests", "/you/friends/", '[data-friends-view="requests"]']].filter((x) => !only.length || only.includes(x[0]));
  const total = jobs.length;
  const read = () => [...document.querySelectorAll("main .btn--primary")]
    .filter((b) => b.checkVisibility({ visibilityProperty: true }) && !b.closest("dialog, [role=dialog], [popover], [inert], [aria-hidden=true]"))
    .map((b) => (b.innerText || b.getAttribute("aria-label") || "").trim().replace(/\s+/g, " "));
  const work = async () => {
    for (let j; (j = jobs.shift());) {
      const [slug, url, press] = j;
      const ctx = await browser.newContext({ storageState: people.state, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce", serviceWorkers: "block" }), page = await ctx.newPage();
      await serveProfiles(ctx, BASE);
      try {
        await page.goto(BASE + url, { waitUntil: "load", timeout: 25000 });
        if (press) { await page.waitForSelector(press, { state: "visible", timeout: 15000 }); await page.click(press); }
        /* At rest when its words and its buttons have stood still. */
        let was = "", b = [];
        for (let i = 0, alike = 0; i < 30 && alike < 4; i++) {
          await page.waitForTimeout(300);
          b = await page.evaluate(read);
          const is = JSON.stringify([b, await page.evaluate(() => (document.querySelector("main") || document.body).innerText.length)]);
          alike = is === was ? alike + 1 : 0;
          was = is;
        }
        chk(b.length <= 1, `${slug}: one black button at most, signed in`, b.length > 1 ? `${b.length}: ${b.join(" | ")}` : "");
      } catch (e) { chk(false, `${slug}: opened`, String(e).slice(0, 160)); }
      await ctx.close();
    }
  };
  await Promise.all([1, 2, 3, 4].map(work));
  chk(total === pass + fail && (only.length || total > 40), "every page was read", String(total));
} finally { await browser.close(); people.svc.stop(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
