#!/usr/bin/env node
/* check-texts-extras: release 9, the first half of task/texts-extras.

     A. Your word lists (engine/own-lists.js), in node: how a list is
        split (words, lines, the words between | signs), the three
        orders, and the ids.
     B. A list made on the Custom page, kept in this browser only, and
        typed in a time test: the test's words come from the list alone.
     C. Search quotes in a quote test (pages/quote-search.js): the
        button opens it, words find quotes and say how many, Down and
        Enter type the one chosen, and "very long" is not offered while
        the passages are held back (src/_data/held.js).
     D. Repeat quotes: on, a restart in the middle of a quote brings the
        same quote back; off, it moves on.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-texts-extras.mjs
          (npm run texts-extras; without BASE_URL only A runs) */
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
const B = process.env.BASE_URL || "";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; return ok; };
const done = () => { console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); };

/* ── A ── */
console.log("A. your word lists, in node");
{
  /* own-lists.js reads localStorage only when asked; parseItems and
     ownDraw need none. */
  const L = await mod("src/assets/js/engine/own-lists.js");
  chk(JSON.stringify(L.parseItems("  hola  adiós\n gracias ", "words")) === '["hola","adiós","gracias"]', "A. words: each word on its own");
  chk(JSON.stringify(L.parseItems("good morning\n\nthank you  \n", "lines")) === '["good morning","thank you"]', "A. lines: each line, blank ones left out");
  chk(JSON.stringify(L.parseItems("good morning | thank you|see you soon", "pipe")) === '["good morning","thank you","see you soon"]', "A. pipes: the words between | signs");
  chk(L.parseItems("a​b", "words")[0] === "ab", "A. invisible characters are taken out");
  const items = ["one", "two", "three", "four"];
  const inOrder = L.ownDraw(items, "order");
  chk(inOrder.next(6) === "one two three four one two", "A. in order: as written, then from the start", inOrder.next ? "" : "no next()");
  const sh = L.ownDraw(items, "shuffle");
  const round = sh.next(4).split(" ");
  chk(round.length === 4 && new Set(round).size === 4 && items.every((w) => round.includes(w)), "A. shuffled: each once in a round", round.join(" "));
  const rnd = L.ownDraw(items, "random").next(40).split(" ");
  chk(rnd.length === 40 && rnd.every((w) => items.includes(w)), "A. random: only the list's own words");
  chk(L.isOwnList("own-abcd1234") && !L.isOwnList("en-1k") && !L.isOwnList("own-"), "A. a list's id starts own- and nothing else passes");
}
if (!B) { console.log("\n(no BASE_URL: the browser parts are skipped)"); done(); }

const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const fresh = async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  return { ctx, page, errors };
};
const ready = (page) => page.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector("#tt-text .tt-char") && !/^Loading/.test((document.getElementById("tt-hint") || {}).textContent || ""), null, { timeout: 30000 });
const typed = (page) => page.evaluate(() => String(window.__tt.target));

/* ── B ── */
console.log("\nB. a word list of your own");
{
  const { ctx, page, errors } = await fresh();
  const sent = [];
  page.on("request", (r) => { if (r.method() !== "GET") sent.push(r.method() + " " + r.url()); });
  await page.goto(`${B}/texts/#word-lists`, { waitUntil: "networkidle" });
  await page.fill("#wl-name", "Gate verbs");
  await page.fill("#wl-words", "hablar | comer | vivir | tener calor");
  await page.selectOption("#wl-split", "pipe");
  await page.click("#wl-save");
  const link = page.locator('#wl-saved a:has-text("Type for 30 seconds")').first();
  await link.waitFor({ timeout: 8000 }).catch(() => {});
  const href = await link.getAttribute("href").catch(() => null);
  chk(/^\/practice\/\?mode=time&duration=30&lang=own-[a-z0-9]+$/.test(href || ""), "B. the saved list has its own Type for 30 seconds", href);
  const stored = await page.evaluate(() => Object.keys(localStorage).filter((k) => /word-lists/.test(k)).map((k) => localStorage.getItem(k)).join(""));
  chk(/Gate verbs/.test(stored), "B. the list is kept in this browser");
  if (href) {
    await page.goto(B + href, { waitUntil: "load" });
    await ready(page);
    const words = (await typed(page)).split(" ");
    const allowed = new Set(["hablar", "comer", "vivir", "tener", "calor"]);
    chk(words.length >= 8 && words.every((w) => allowed.has(w)), "B. the test's words come from the list alone", words.slice(0, 10).join(" "));
    chk(/tener calor/.test(await typed(page)), "B. a phrase kept together stays together");
  }
  chk(sent.filter((s) => !/umami|\/api\/event|sw\.js/.test(s)).length === 0, "B. nothing is sent", sent.join(" "));
  chk(errors.length === 0, "B. no page errors", errors.join(" "));
  await ctx.close();
}

/* ── C ── */
console.log("\nC. search quotes in a quote test");
{
  const { ctx, page, errors } = await fresh();
  await page.goto(`${B}/practice/?mode=quote`, { waitUntil: "load" });
  await ready(page);
  /* No button on the bar since 22 November 2026: its command opens it. */
  await page.evaluate(() => window.ttCommandHooks.openQuoteSearch());
  await page.waitForSelector("#tt-quote-search[open]", { timeout: 8000 }).catch(() => {});
  chk(await page.evaluate(() => { const d = document.getElementById("tt-quote-search"); return !!(d && d.open); }), "C. its command opens Search quotes");
  const lens = await page.$$eval("#tt-qs-len option", (os) => os.map((o) => o.value));
  const held = !(await mod("src/_data/held.js")).default.passages;
  chk(held ? !lens.includes("very-long") : lens.includes("very-long"), held ? "C. no Very long while the passages are held back" : "C. Very long is offered", lens.join(","));
  await page.fill("#tt-qs-q", "Flatland");
  await page.waitForFunction(() => document.querySelectorAll("#tt-qs-list li").length > 0, null, { timeout: 8000 }).catch(() => {});
  const count = await page.textContent("#tt-qs-count");
  const n = await page.$$eval("#tt-qs-list li", (li) => li.length);
  chk(n > 0 && /\d/.test(count), "C. words find quotes, and the count says how many", `${n}: ${count}`);
  await page.fill("#tt-qs-q", "zzqqxxnothing");
  await page.waitForTimeout(400);
  chk(await page.$$eval("#tt-qs-list li", (li) => li.length) === 0, "C. words that match nothing find nothing", await page.textContent("#tt-qs-count"));
  await page.fill("#tt-qs-q", "Flatland");
  await page.waitForFunction(() => document.querySelectorAll("#tt-qs-list li").length > 0, null, { timeout: 8000 }).catch(() => {});
  const before = await typed(page);
  await page.focus("#tt-qs-q");
  await page.keyboard.press("ArrowDown");
  const want = await page.evaluate(() => (document.activeElement && document.activeElement.closest("li") || {}).textContent || "");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => !document.getElementById("tt-quote-search").open, null, { timeout: 8000 }).catch(() => {});
  /* The restart draws the chosen quote a moment later. */
  await page.waitForFunction((b) => window.__tt && window.__tt.target && String(window.__tt.target) !== b, before, { timeout: 8000 }).catch(() => {});
  await ready(page);
  const got = await typed(page);
  chk(want.length > 0 && want.replace(/\s+/g, " ").includes(got.slice(0, 30).replace(/\s+/g, " ")), "C. Down then Enter types the quote chosen", `${got.slice(0, 50)} | ${want.slice(0, 60)}`);
  chk(errors.length === 0, "C. no page errors", errors.join(" "));
  await ctx.close();
}

/* ── D ── */
console.log("\nD. Repeat quotes");
for (const on of [true, false]) {
  const { ctx, page, errors } = await fresh();
  await page.goto(`${B}/privacy/`);
  await page.evaluate(async (v) => { const m = await import("/assets/js/profiles.js"); m.updateActive((p) => { p.preferences = { ...(p.preferences || {}), repeatQuotes: v }; return p; }); }, on);
  await page.goto(`${B}/practice/?mode=quote`, { waitUntil: "load" });
  await ready(page);
  const first = await typed(page);
  await page.keyboard.type(first.slice(0, 3), { delay: 30 });
  await page.waitForFunction(() => document.getElementById("tt-stage").dataset.state === "running", null, { timeout: 5000 }).catch(() => {});
  await page.evaluate(() => window.ttRestart());
  /* Off, wait for the next quote; on, give it the same time to change. */
  await page.waitForFunction((f) => window.__tt && window.__tt.target && String(window.__tt.target) !== f, first, { timeout: 3000 }).catch(() => {});
  await ready(page);
  const second = await typed(page);
  chk(on ? second === first : second !== first, on ? "D. on: a restart mid-quote brings the same quote back" : "D. off: a restart moves on to another quote", `${first.slice(0, 30)} | ${second.slice(0, 30)}`);
  chk(errors.length === 0, `D. no page errors (${on ? "on" : "off"})`, errors.join(" "));
  await ctx.close();
}

await browser.close();
done();
