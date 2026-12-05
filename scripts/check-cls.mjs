#!/usr/bin/env node
/* Nothing moves while a main page loads (release 284). The typing test
   has its own gate (check-practice-shift); this one holds the other main
   pages to the same: with the CPU four times slower, each page loads on
   a phone (390 wide) and on a computer (1440 wide), and the layout
   shifts the browser reports, left out when a key or tap just before
   caused them, add up to no more than 0.02.

   The reader is the page it was written for: a long book opened at
   /read/?book=the-moon-pool, with and without &zen=1 (the Library's Read
   button), and an article of the 1911 encyclopedia. Its chapter's text
   arrives after the page, and its chapter list and end controls must not
   sit where the text will come.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-cls.mjs
          (npm run cls; needs _site served, an OG_SKIP=1 build is fine;
          the page of You is checked only in the build with accounts,
          GT_ACCOUNTS=1) */
import { chromium, settingsAsBuilt } from "./lib/gate-browser.mjs";

/* Settings as a visitor has it: its groups apart, not merged (lib/gate-browser.mjs). */
settingsAsBuilt();

const B = process.env.BASE_URL || "http://localhost:8765";
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";
const LIMIT = 0.02;
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
}

const PAGES = [
  ["home", "/"],
  ["practice", "/practice/"],
  ["lessons", "/lessons/"],
  ["library", "/library/"],
  ["stats", "/stats/"],
  ...(ACCOUNTS ? [["you", "/you/"]] : []),
  ["settings", "/settings/"],
  ["quotes", "/quotes/"],
  ["a quote", "/read/?quote=q-austen-i-never-wish-to-offend-but-i-am-so-fooli"],
  ["a book's page", "/library/the-moon-pool/"],
  ["a long book", "/read/?book=the-moon-pool"],
  ["a long book, zen", "/read/?book=the-moon-pool&zen=1"],
  ["an encyclopedia article", "/read/?eb=a"],
  ["myths", "/myths/"],
  ["recipes", "/recipes/"],
  ["the dictionary", "/library/dictionary/"],
  ["guide", "/guide/"],
  ["changelog", "/changelog/"],
  ["ranks", "/ranks/"],
  ["games", "/games/"],
];
/* A page that moves more than the limit today, with the most it moves.
   A ceiling only goes down: fix the page, then take it out. The
   dictionary's first screen is drawn again by its script after the page
   has loaded (pages/dictionary-page.js), and the rows move up. */
const KNOWN = { "the dictionary": { phone: 0.2, computer: 0.1 } };
const SIZES = [["phone", { width: 390, height: 844 }, true], ["computer", { width: 1440, height: 900 }, false]];

const OBSERVE = () => {
  window.__ls = [];
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        window.__ls.push({
          v: e.value, input: e.hadRecentInput,
          src: (e.sources || []).map((s) => {
            const n = s.node;
            const name = !n ? "?" : n.nodeType === 1 ? (n.id ? "#" + n.id : n.tagName.toLowerCase() + "." + String(n.className || "").split(" ")[0]) : "#text";
            return `${name} ${Math.round(s.previousRect.y)}->${Math.round(s.currentRect.y)}`;
          }).slice(0, 2).join(", "),
        });
      }
    }).observe({ type: "layout-shift", buffered: true });
  } catch {}
};

const browser = await chromium.launch();
for (const [sizeName, viewport, phone] of SIZES) {
  console.log(`\nOn a ${sizeName}`);
  for (const [name, path] of PAGES) {
    const ctx = await browser.newContext({ viewport, ...(phone ? { hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : {}) });
    await ctx.addInitScript(OBSERVE);
    const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    let status = 0;
    try {
      const r = await p.goto(B + path, { waitUntil: "load", timeout: 60000 });
      status = r ? r.status() : 0;
      await p.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
      await p.waitForTimeout(3000);
    } catch (e) { chk(false, `${name}: loads`, String(e).slice(0, 120)); await ctx.close(); continue; }
    const ls = (await p.evaluate(() => window.__ls || [])).filter((e) => !e.input);
    const total = ls.reduce((n, e) => n + e.v, 0);
    const worst = ls.slice().sort((a, b) => b.v - a.v).slice(0, 2).map((e) => `${e.v.toFixed(4)} ${e.src}`).join(" | ");
    chk(status === 200, `${name}: the page is there`, `${status} ${path}`);
    const known = KNOWN[name] && KNOWN[name][sizeName];
    if (known) chk(total <= known, `${name}: loading shifts no more than ${known} (the known ceiling; the aim is ${LIMIT})`, `${total.toFixed(4)} ${worst}`);
    else chk(total <= LIMIT, `${name}: loading shifts no more than ${LIMIT}`, `${total.toFixed(4)} ${worst}`);
    await ctx.close();
  }
}
await browser.close();
console.log(`\ncls: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
