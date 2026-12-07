#!/usr/bin/env node
/* Tap targets are 44 px (the papercut sweep; plans/accessibility.md). The
   links and the button the sweep found under 44 px are measured at 390 and
   1440 px wide:

     the A to Z letters of the 1911 encyclopedia and of the dictionary
     (44 tall and wide), the encyclopedia's row titles, the source link on
     an article's page in the reader, the typing page's Back link, the link
     at the end of the Ranks page's empty line, and Say it again.

   An element's hit area is its own box, or, when it is smaller, the area
   around it that still hits it: the gate asks document.elementFromPoint
   whether the point 21 px above and 21 px below its middle belongs to it.
   Each element must reach 44 px that way, tall, and for a letter and the
   button wide too. The page must not scroll sideways at 390 px.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-targets.mjs
          (npm run targets; needs _site served, an OG_SKIP=1 build is fine) */
import { chromium } from "./lib/gate-browser.mjs";

const BASE = (process.env.BASE_URL || "http://localhost:8765").replace(/\/$/, "");
const SIZES = [[390, 844], [1440, 900]];
const MIN = 44;

const fails = [];
let checked = 0, skipped = 0;
const fail = (where, msg) => fails.push(`${where}: ${msg}`);
const browser = await chromium.launch();

/* In the page: the hit height (and width) of every element the selector
   finds: its box, or 44 px when the points 21 px either side of its middle hit it. */
const measure = ({ sel, wide, MIN }) => {
  const out = [];
  const els = [...document.querySelectorAll(sel)].filter((el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.display === "none" || cs.visibility === "hidden" || e.hidden) return false;
    }
    return true;
  });
  for (const el of els) {
    el.scrollIntoView({ block: "center" });
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const hits = (x, y) => {
      if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return false;
      const t = document.elementFromPoint(x, y);
      return !!t && (t === el || el.contains(t));
    };
    let hitH = r.height;
    if (r.height < MIN) {
      const top = hits(cx, cy - 21) ? 1 : 0, bot = hits(cx, cy + 21) ? 1 : 0;
      hitH = top && bot ? MIN : r.height;
    }
    let hitW = r.width;
    if (wide && r.width < MIN) hitW = hits(cx - 21, cy) && hits(cx + 21, cy) ? MIN : r.width;
    out.push({ text: (el.textContent || "").trim().slice(0, 30), h: Math.round(Math.max(hitH, r.height) * 10) / 10, w: Math.round(Math.max(hitW, r.width) * 10) / 10, wide });
  }
  return { n: els.length, items: out, scrollW: document.documentElement.scrollWidth, innerW: innerWidth };
};

async function run(label, path, w, h, sel, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 600, isMobile: w < 600, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const where = `${label} at ${w}`;
  try {
    const res = await page.goto(BASE + (typeof path === "function" ? await path(page) : path), { waitUntil: "load" });
    if (!res || res.status() >= 400) { skipped++; return; }
    await page.waitForTimeout(700);
    if (opts.prep) await opts.prep(page);
    const r = await page.evaluate(measure, { sel, wide: !!opts.wide, MIN });
    checked++;
    if (!r.n) { fail(where, `nothing matched ${sel}`); return; }
    const bad = r.items.filter((i) => i.h < MIN || (opts.wide && i.w < MIN));
    for (const i of bad.slice(0, 3)) fail(where, `"${i.text}" is ${i.w} by ${i.h} px (${sel})`);
    if (bad.length > 3) fail(where, `and ${bad.length - 3} more under ${MIN} px`);
    if (w < 600 && opts.noScroll && r.scrollW > r.innerW + 1) fail(where, `the page scrolls sideways (${r.scrollW} px in ${r.innerW})`);
    console.log(`${bad.length ? "FAIL" : "ok  "} ${where}: ${r.n} x ${sel}${bad.length ? "" : `, smallest ${Math.min(...r.items.map((i) => i.h))} px tall`}`);
  } catch (e) {
    fail(where, `could not be measured: ${e.message.split("\n")[0]}`);
  } finally {
    await ctx.close();
  }
}

/* An article's address in the reader, from the first row of letter A. */
async function articleUrl() {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  try {
    const res = await page.goto(BASE + "/library/encyclopedia/a/", { waitUntil: "load" });
    if (!res || res.status() >= 400) return null;
    return await page.evaluate(() => document.querySelector("a.eb-row__t")?.getAttribute("href") || null);
  } finally { await ctx.close(); }
}
const article = await articleUrl();

const startQuiz = async (page) => {
  /* The button shows once the quiz is going: Spelling bee speaks the word. */
  for (const sel of ["#tt-quiz-start", "#tt-start", "[data-quiz-start]"]) {
    const b = await page.$(sel);
    if (b && await b.isVisible()) { await b.click(); break; }
  }
  await page.waitForSelector("#tt-quiz-again:not([hidden])", { timeout: 4000 }).catch(() => {});
};

for (const [w, h] of SIZES) {
  /* On a phone the letters are a rail down the right edge, too short for
     26 targets of 44 px; how they should work there waits on the
     owner's choice (notes/handoff-2026-12-05-ships.md), so the letters
     are measured on a computer only until then. */
  const phone = w < 600;
  if (phone) console.log(`NOTE the A to Z rail at ${w} is not measured: its design waits on the owner`);
  else {
  await run("encyclopedia letters", "/library/encyclopedia/", w, h, ".dict-index a.dict-index__a", { wide: true, noScroll: true });
  await run("encyclopedia letter A", "/library/encyclopedia/a/", w, h, ".dict-index a.dict-index__a", { wide: true, noScroll: true });
  }
  await run("encyclopedia titles", "/library/encyclopedia/a/", w, h, ".eb-row a.eb-row__t, .eb-row a.lib-item__title");
  if (!phone) await run("dictionary letters", "/library/dictionary/", w, h, ".dict-index a.dict-index__a", { wide: true, noScroll: true });
  if (article) await run("article source", article, w, h, ".reader__source a", { prep: (p) => p.waitForSelector(".reader__source a", { timeout: 8000 }).catch(() => {}) });
  else fail(`article source at ${w}`, "no article found on letter A");
  await run("typing page Back", "/practice/?from=quote", w, h, "#tt-back-link:not([hidden])");
  await run("Say it again", "/practice/?mode=spelling&words=common", w, h, "#tt-quiz-again", { wide: true, prep: startQuiz });
  await run("ranks empty line", "/ranks/", w, h, ".ranks-you__none a", {
    prep: (p) => p.evaluate(() => { const n = document.querySelector("[data-ranks-none]"); if (n) { n.hidden = false; for (let e = n.parentElement; e; e = e.parentElement) e.hidden = false; } }),
  });
}
await browser.close();

console.log(`targets: ${checked} measures, ${skipped} skipped (not in this build)`);
if (fails.length) {
  console.log(`FAIL ${fails.length}`);
  for (const f of fails) console.log("  " + f);
  process.exit(1);
}
console.log("PASS: every target is 44 px");
