/* The gates' own waits: an async question given to waitForFunction is held
   to its answer (scripts/lib/gate-browser.mjs, heldToItsAnswer). Playwright
   alone takes the promise for a yes, and a gate then waits for nothing.

     node scripts/check-gate-waits.mjs      # no build and no server needed */
import { chromium } from "./lib/gate-browser.mjs";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x && !ok ? "  " + x : ""}`); ok ? pass++ : fail++; };
const how = (w) => w.then(() => "yes", (e) => e.name);
const browser = await chromium.launch();
const ctx = await browser.newContext(), p = await ctx.newPage();
await p.goto("data:text/html,<title>one</title>");
const short = { timeout: 700 };

chk(await how(p.waitForFunction(async () => false, null, short)) === "TimeoutError", "an async question that answers no times out");
chk(await how(p.waitForFunction(() => new Promise((r) => r(false)), null, short)) === "TimeoutError", "so does one that is a promise");
chk(await how(p.waitForFunction(async () => new Promise(() => {}), null, short)) === "TimeoutError", "and one that never answers");
const t0 = Date.now();
await p.evaluate(() => { window.n = 0; setTimeout(() => { window.n = 7; }, 600); });
const h = await p.waitForFunction(async (min) => window.n > min && window.n, 3, { timeout: 5000 });
chk(await h.jsonValue() === 7 && Date.now() - t0 >= 550, "one that comes true is waited for, given its argument, and hands back what it answered");
chk(/no such thing/.test(await p.waitForFunction(async () => { throw new Error("no such thing"); }, null, short).then(() => "", (e) => e.message)), "one that throws says what it threw");
const over = how(p.waitForFunction(async () => { await new Promise((r) => setTimeout(r, 50)); return document.title === "two"; }, null, { timeout: 8000 }));
await p.waitForTimeout(200); await p.goto("data:text/html,<title>two</title>");
chk(await over === "yes", "one asked while the page goes to another is asked of the next");
chk(await how(p.waitForFunction(() => false, null, short)) === "TimeoutError" && await how(p.waitForFunction(() => 1, null, short)) === "yes", "a plain question is as it was");
const [q] = await Promise.all([ctx.waitForEvent("page"), p.evaluate(() => { window.open("about:blank"); })]);
chk(await how(q.waitForFunction(async () => false, null, short)) === "TimeoutError", "a tab the page opens itself is held too");
const r = await browser.newPage();
chk(await how(r.waitForFunction(async () => false, null, short)) === "TimeoutError", "and a page opened from the browser");
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
