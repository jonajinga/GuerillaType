#!/usr/bin/env node
/* A page whose lists do not come says so, and says what to do next
   (plans/copy.md): Search, on its page and in its window, and Today. When
   the connection is back, the next key in Search asks again.
   Usage: BASE_URL=http://127.0.0.1:8765 npm run nothing-loads */
import { chromium } from "./lib/gate-browser.mjs";

const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, ""), SAY = "This did not load. Check your connection and try again.";
let pass = 0, fail = 0;
const chk = (ok, what, more = "") => { ok ? pass++ : fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${what}${more && !ok ? "  " + String(more).slice(0, 300) : ""}`); };
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage(), errors = [];
p.on("pageerror", (e) => errors.push(String(e)));
let cut = true;
let asked = 0;
await ctx.route((u) => u.pathname.startsWith("/data/"), (r) => { if (/search-pages/.test(r.request().url())) asked++; return cut ? r.abort() : r.continue(); });
const says = (sel) => p.waitForFunction(([s, t]) => { const e = document.querySelector(s); return e && e.checkVisibility() && e.innerText.includes(t); }, [sel, SAY], { timeout: 15000 }).then(() => true, () => false);

await p.goto(`${B}/today/`, { waitUntil: "load" });
chk(await says("#today-theme"), "Today says that its picks did not load", await p.innerText("#today"));
chk(await p.evaluate(() => [...document.querySelectorAll("a[data-today-slot]")].every((a) => a.getAttribute("href"))), "and each row still leads to its list");

await p.goto(`${B}/search/?q=walden`, { waitUntil: "load" });
chk(await says("main"), "the search page says so, and does not search for good", await p.innerText("main"));
chk(!/Nothing matches|Searching/.test(await p.innerText("main")), "and does not say that nothing matches", await p.innerText("main"));
await p.waitForTimeout(2000);
chk(asked <= 3, "and it does not ask over and over by itself", `${asked} times`);
cut = false;
await p.fill("main input[type=search]", "walden pond"); await p.fill("main input[type=search]", "walden");
chk(await p.waitForFunction(() => document.querySelectorAll("main .search-result").length > 0, null, { timeout: 30000 }).then(() => true, () => false), "with the connection back, the next key finds it", await p.innerText("main"));
const books = await p.waitForFunction(() => [...document.querySelectorAll("main a.search-result")].some((a) => /^\/library\/walden\//.test(a.getAttribute("href"))), null, { timeout: 30000 }).then(() => true, () => false);
chk(books, "the texts among it");

cut = true;
await p.goto(`${B}/privacy/`, { waitUntil: "load" });
await p.waitForTimeout(600);
await p.keyboard.press("Control+k");
await p.waitForSelector(".site-search input", { state: "visible", timeout: 10000 });
await p.keyboard.type("walden", { delay: 30 });
chk(await says(".site-search__none"), "the search over a page says so too", await p.evaluate(() => (document.querySelector("dialog[open]") || document.body).innerText.slice(0, 200)));
cut = false;
await p.keyboard.type(" "); await p.keyboard.press("Backspace");
chk(await p.waitForFunction(() => document.querySelectorAll(".site-search__row").length > 0, null, { timeout: 30000 }).then(() => true, () => false), "and finds it once the connection is back");
chk(!errors.length, "no error on any page", errors.join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
