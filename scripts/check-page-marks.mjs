#!/usr/bin/env node
/* The marks the page's own frame is styled by (src/assets/js/util/
   page-marks.js, lib/page-has.js) say what the :has() rules they replaced
   said, in every state and after every way out of it.

   A. No stylesheet hangs a :has() on html, body, main, the practice page, or
      the arena of a game, where words come and go in play: each is looked at again whenever anything is added anywhere.
   B. The built pages carry what they have (data-page-has).
   C. In the browser, at 390 and 1440 px: every rule's old selector and its
      new one pick the same elements, asked at each step of these walks: a
      sheet opened and closed by its button, by Escape, by a pull, by a
      script, and by being taken off the page while open; the picture menu;
      the pinned tests; a run, its card, its tags, and the next test; the
      on-screen keyboard and the hands; focus in the header during a run; a
      text shown whole; a page left and come back to.
   D. Adding an element during a run costs little.

   Usage: node scripts/check-page-marks.mjs  (_site served on 8765) */
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, settingsAsBuilt } from "./lib/gate-browser.mjs";
import { PAGE_HAS, pageHas } from "../lib/page-has.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), B = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x && !ok ? "  " + x : ""}`); ok ? pass++ : fail++; };

/* [old, new]: the element each rule styles. */
const HAS = (id) => `html[data-page-has~="${id}"]`;
const QUIET = ":is(.site-header,.test-bar,.tt-live-acts,.tt-mode-row,.tt-caption,.practice-page__bottom,.announce,.site-footer)";
const RULES = [
  ["body:has(#tt-stage)", `${HAS("stage")} body`],
  [".site-main:has(#tt-stage):not(:has(.tt-text--full, .tt-text--reader))", `${HAS("stage")}:not([data-text-whole]) .site-main`],
  ["body:has(#tt-stage):not(:has(#tt-results:not([hidden]), .tt-text--full, .tt-text--reader)) > .site-footer", `${HAS("stage")}:not([data-results-up], [data-text-whole]) body > .site-footer`],
  [":is(html:has(.dialog[open]),html:has(.rules-dialog[open]),html:has(.sheet[open]),html:has(.mode-sheet[open]),html:has(.tab-sheet[open]))", "html[data-sheet]"],
  ["html:has(.picture-menu[open])", "html[data-sheet-menu]"],
  ["html:has(.pins-menu[open]:not(:modal))", "html[data-sheet][data-sheet-pins]"],
  ["body:has(.bg-float:not([hidden])) .site-footer", "html[data-bg-float] .site-footer"],
  [".practice-page:has(.tt-stage[data-state=\"running\"]) > .tt-goal", ".tt-stage[data-state=\"running\"] ~ .tt-goal"],
  [".practice-page:has(.tt-stage[data-state=\"running\"]) > .tt-welcome", ".tt-stage[data-state=\"running\"] ~ .tt-welcome"],
  [".practice-page:has(> #tt-results:not([hidden])) > :is(.tt-goal,.tt-mode-row,.live-kb,.live-ticker,.tt-font-notice,.tt-crowd-note,.practice-page__bottom,.tt-stage)", "html[data-results-up] .practice-page > :is(.tt-goal,.tt-mode-row,.live-kb,.live-ticker,.tt-font-notice,.tt-crowd-note,.practice-page__bottom,.tt-stage)"],
  ["body:has(#tt-results:not([hidden])) :is(.vkbd,.hands)", "html[data-results-up] :is(.vkbd,.hands)"],
  [".practice-page:has(.tt-text--full) > .practice-page__bottom", "html[data-text-whole] .practice-page > .practice-page__bottom"],
  [".practice-page:has(> .live-kb:not([hidden])) > .practice-page__bottom", ".practice-page > .live-kb:not([hidden]) ~ .practice-page__bottom"],
  [".practice-page:has(> .hands:not([hidden])) > .practice-page__bottom", ".practice-page > .hands:not([hidden]) ~ .practice-page__bottom"],
  ["body[data-running]:has(#tt-bar) :is(#tt-live,.tt-progress)", `${HAS("bar")} body[data-running] :is(#tt-live,.tt-progress)`],
  [`body[data-running]:has(#tt-bar):not(:has(.site-header:focus-within, .site-header[data-awake], .test-bar:focus-within)) ${QUIET}`, `${HAS("bar")}:not([data-held-header], [data-held-bar]) body[data-running] ${QUIET}`],
  [`body[data-running]:has(#tt-bar):not(:has(.site-header:focus-within, .site-header[data-awake])) ${QUIET}`, `${HAS("bar")}:not([data-held-header]) body[data-running] ${QUIET}`],
  ["html:has(.contents)", HAS("contents")],
  ["body:has(.reader[data-view=\"paragraph\"])", "html[data-reader-one] body"],
  [".site-main:has(> [data-section-page])", `${HAS("section")} .site-main`],
  [".site-main:has(> .section-page--places)", `${HAS("places")} .site-main`],
  ["body:has(.section-page--places) .site-footer", `${HAS("places")} .site-footer`],
  ["body:has(.run-tags__list:not([hidden])) .tab-bar", "html[data-tags-open] .tab-bar"],
  ["body:has(#start-here) .site-footer", `${HAS("start-here")} .site-footer`],
  ["body:has(.book-header) .breadcrumbs", `${HAS("book")} .breadcrumbs`],
  [".site-main:has(.ap-kind)", `${HAS("kind")} .site-main`],
  [".site-main:has(> .settings-hub)", `${HAS("hub")} .site-main`],
  [".site-main:has(> .settings-hub) + .site-footer", `${HAS("hub")} .site-main + .site-footer`],
];

console.log("\n## A. The stylesheets");
{
  const found = [];
  const walk = (d) => { for (const f of readdirSync(d, { withFileTypes: true })) { const p = join(d, f.name); if (f.isDirectory()) walk(p); else if (/\.css$/.test(f.name)) for (const m of readFileSync(p, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/(?:^|[\s,}(>+~])((?:html|body|:root|\.site-main|\.practice-page|\.gx-arena)(?:[.#[:][^\s,{>+~]*)*):has\(/g)) found.push(`${f.name}: ${m[0].trim()}`); } };
  walk(join(ROOT, "src/assets/css/partials"));
  /* The docs' panel, a page with no test. */
  const left = found.filter((x) => !x.startsWith("panel.css:"));
  chk(!left.length, "no rule hangs a :has() on html, body, main, the practice page, or a game's arena (util/page-marks.js, lib/page-has.js)", left.join(" | "));
}

console.log("\n## B. What a page has");
chk(JSON.stringify(pageHas('<html><body><!-- id="tt-bar" --><main class="a contents b"><div id=tt-stage></div><script>"<i class=book-header>"</script></main>')) === '["stage","contents"]', "read from the page's own markup, not from a comment or a script");
const PAGES = ["/", "/practice/", "/guide/", "/guide/mistakes/", "/settings/", "/settings/typing-test/", "/stats/", "/you/", "/library/", "/library/alice-in-wonderland/", "/poetry/", "/privacy/", "/lessons/", "/menu/practice/", "/read/?poem=p-blake-tyger"];

settingsAsBuilt();
const browser = await chromium.launch();
const errors = [];
for (const [w, h, touch] of [[390, 844, true], [1440, 900, false]]) {
  console.log(`\n## C. ${w} px`);
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, serviceWorkers: "block" });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
  /* Every rule, both ways, now. */
  const same = async (what, ask = null) => {
    const r = await p.evaluate(async (rules) => {
      await new Promise((f) => setTimeout(f, 0));
      const off = [], ids = (s) => [...document.querySelectorAll(s)];
      for (const [a, b] of rules) { const x = ids(a), y = ids(b); if (x.length !== y.length || x.some((e, i) => e !== y[i])) off.push(`${a} picks ${x.length}, ${b} picks ${y.length}`); }
      return { off, marks: [...document.documentElement.attributes].map((a) => a.name).filter((n) => /^data-(sheet|results-up|text-whole|tags-open|held|reader-one|bg-float)/.test(n)).join(" ") };
    }, RULES);
    const met = !ask || ask.split(" ").every((m) => (m.startsWith("!") ? !r.marks.split(" ").includes(m.slice(1)) : r.marks.split(" ").includes(m)));
    chk(!r.off.length && met, `${w} px, ${what}${ask ? ` (${ask})` : ""}`, `${r.off.slice(0, 3).join("; ")} marks: ${r.marks}`);
  };
  const go = async (u) => { await p.goto(B + u, { waitUntil: "load" }); await p.waitForTimeout(350); };
  const ready = async () => { await p.waitForFunction(() => window.__tt && window.__tt.target && window.__tt.renderer.chars.length, null, { timeout: 25000 }); await p.waitForTimeout(250); };
  const bad = [];
  for (const u of PAGES) {
    await go(u);
    const r = await p.evaluate((rules) => rules.filter(([a, b]) => { const x = [...document.querySelectorAll(a)], y = [...document.querySelectorAll(b)]; return x.length !== y.length || x.some((e, i) => e !== y[i]); }).map((x) => x[0]), RULES);
    if (r.length) bad.push(`${u}: ${r[0]}`);
  }
  chk(!bad.length, `${w} px, each of ${PAGES.length} pages as it opens`, bad.join(" | "));

  await go("/practice/?mode=words&words=10"); await ready();
  await same("the practice page at rest", "!data-sheet !data-results-up");
  const dialogs = await p.evaluate(() => [...document.querySelectorAll("dialog")].filter((d) => d.id && d.matches(".dialog, .rules-dialog, .sheet, .mode-sheet, .tab-sheet, .picture-menu")).map((d) => d.id));
  const plain = await p.evaluate((ids) => ids.find((id) => !document.getElementById(id).matches(".picture-menu")), dialogs);
  chk(dialogs.length >= 4, `${w} px, there are sheets to open`, dialogs.join());
  for (const id of dialogs) {
    const menu = await p.evaluate((id) => document.getElementById(id).matches(".picture-menu"), id), on = menu ? "data-sheet-menu" : "data-sheet";
    const show = () => p.evaluate((id) => document.getElementById(id).showModal(), id);
    await show(); await same(`#${id} open`, on);
    await p.keyboard.press("Escape"); await p.waitForTimeout(420);
    if (await p.evaluate((id) => document.getElementById(id).open, id)) await p.evaluate((id) => document.getElementById(id).close(), id);
    await same(`#${id} closed with Escape`, `!${on}`);
    await show(); await p.evaluate((id) => document.getElementById(id).close(), id); await same(`#${id} closed by a script`, `!${on}`);
  }
  await p.evaluate((id) => { const d = document.getElementById(id); d.showModal(); }, plain);
  await same("a sheet open", "data-sheet");
  await p.evaluate((id) => { const d = document.getElementById(id); window.__d = d; window.__at = [d.parentNode, d.nextSibling]; d.remove(); }, plain);
  await same("and taken off the page while it was open", "!data-sheet");
  await p.evaluate(() => { window.__d.removeAttribute("open"); window.__at[0].insertBefore(window.__d, window.__at[1]); });
  await p.evaluate(() => { const d = document.createElement("dialog"); d.className = "sheet"; d.id = "x-sheet"; const box = document.createElement("div"); box.append(d); document.body.append(box); d.showModal(); });
  await same("a sheet a script made", "data-sheet");
  await p.evaluate(() => document.getElementById("x-sheet").parentNode.remove());
  await same("and gone with the box around it", "!data-sheet");
  if (await p.locator("#tt-pins-btn:visible").count()) {
    await p.click("#tt-pins-btn"); await p.waitForTimeout(300); await same("the pinned tests", "data-sheet data-sheet-pins");
    await p.keyboard.press("Escape"); await p.waitForTimeout(400); await same("the pinned tests closed", "!data-sheet !data-sheet-pins");
  }
  /* A pull: the sheet follows a finger down and closes (sheet-swipe.js). */
  if (touch) {
    const cdp = await ctx.newCDPSession(p), sheet = "tt-mode-sheet";
    if (dialogs.includes(sheet)) {
      await p.evaluate((id) => document.getElementById(id).showModal(), sheet); await p.waitForTimeout(500);
      await same("the mode sheet before a pull", "data-sheet");
      const at = await p.evaluate((id) => { const g = document.querySelector(`#${id} .sheet__grip`) || document.getElementById(id), r = g.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 8 }; }, sheet);
      const t = (type, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: at.x, y }] });
      await t("touchStart", at.y); for (let k = 1; k <= 12; k++) { await t("touchMove", at.y + k * 40); await p.waitForTimeout(16); } await t("touchEnd", 0);
      await p.waitForTimeout(700);
      const closed = await p.evaluate((id) => !document.getElementById(id).open, sheet);
      await same(closed ? "closed by a pull" : "a pull that left it open", closed ? "!data-sheet" : "data-sheet");
      if (!closed) await p.evaluate((id) => document.getElementById(id).close(), sheet);
    }
  }
  /* A run. */
  await p.evaluate(() => { document.getElementById("tt-live-keyboard").hidden = false; }); await same("the on-screen keyboard showing");
  await p.evaluate(() => { document.getElementById("tt-live-keyboard").hidden = true; const g = document.getElementById("tt-hands"); if (g) g.hidden = false; }); await same("the hands showing");
  await p.evaluate(() => { const g = document.getElementById("tt-hands"); if (g) g.hidden = true; });
  await p.focus("#tt-input");
  const words = (await p.evaluate(() => window.__tt.targetArr.join("")));
  await p.keyboard.type(words.slice(0, 6), { delay: 30 }); await same("a run going", "!data-held-header !data-held-bar");
  await p.evaluate(() => { const b = document.querySelector(".site-header a, .site-header button"); b.focus({ preventScroll: true }); }); await same("focus in the header in a run", "data-held-header");
  await p.evaluate(() => { document.activeElement.blur(); }); await same("and gone from it", "!data-held-header");
  await p.evaluate(() => document.querySelector(".site-header").setAttribute("data-awake", "")); await same("the header called back", "data-held-header");
  await p.evaluate(() => document.querySelector(".site-header").removeAttribute("data-awake")); await same("and let go", "!data-held-header");
  await p.focus("#tt-input"); await p.keyboard.type(words.slice(6), { delay: 30 });
  await p.waitForSelector("#tt-results:not([hidden])", { timeout: 15000 }); await p.waitForTimeout(500); await same("the results card", "data-results-up");
  await p.evaluate(() => { for (const d of document.querySelectorAll("#tt-results details")) d.open = true; }); await p.waitForTimeout(900); await same("its Details open, with the replay");
  await p.evaluate(() => { const l = document.createElement("div"); l.className = "run-tags__list"; document.querySelector("#tt-results").append(l); }); await same("the list of tags open", "data-tags-open");
  await p.evaluate(() => { document.querySelector("#tt-results > .run-tags__list").hidden = true; }); await same("and closed", "!data-tags-open");
  await p.evaluate(() => { document.querySelector("#tt-results > .run-tags__list").hidden = false; }); await same("open again", "data-tags-open");
  await p.keyboard.press("Escape"); await p.evaluate(() => { const b = document.querySelector('.results__actions [aria-keyshortcuts="Enter"]'); if (b) b.click(); }); await p.waitForTimeout(900); await same("the next test, with the card gone", "!data-results-up !data-tags-open");
  /* A text shown whole, from its first paint. */
  await go("/practice/?mode=quote&qid=p-bellamy-with-a-view-to-these-two-ends-the-in"); await ready(); await same("a text shown whole", "data-text-whole");
  await go("/practice/?mode=time&duration=15"); await ready(); await same("a test of lines", "!data-text-whole");
  /* Left with a sheet open, and come back to from the browser's memory. */
  await p.evaluate((id) => document.getElementById(id).showModal(), plain); await go("/privacy/"); await p.goBack({ waitUntil: "load" }); await p.waitForTimeout(700); await same("left with a sheet open, and come back to");
  await go("/library/alice-in-wonderland/"); await same("a book's page");
  await ctx.close();
}

console.log("\n## D. What an added element costs");
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" }), p = await ctx.newPage();
  await p.goto(B + "/practice/?mode=time&duration=60", { waitUntil: "load" }); await p.waitForFunction(() => window.__tt && window.__tt.renderer.chars.length > 20); await p.waitForTimeout(900);
  const ms = await p.evaluate(async () => { const w = document.querySelector(".tt-word"), a = []; for (let i = 0; i < 31; i++) { await new Promise((f) => requestAnimationFrame(() => setTimeout(f, 1))); document.body.offsetWidth; const s = performance.now(); w.appendChild(document.createElement("i")); document.body.offsetWidth; a.push(performance.now() - s); } a.sort((x, y) => x - y); return a[15]; });
  console.log(`  NOTE  ${ms.toFixed(2)} ms to add an element to a word (1.70 before, December 23, 2026)`);
  chk(ms < 1.2, "adding an element to a word costs under 1.2 ms", `${ms.toFixed(2)} ms`);
  await ctx.close();
}
chk(!errors.length, "no page error", errors.slice(0, 2).join(" | "));
chk(PAGE_HAS.length === new Set(PAGE_HAS).size, "each thing a page has is named once");
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
