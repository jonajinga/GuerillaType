#!/usr/bin/env node
/* Nothing is cut off (CLAUDE.md, "Text is never cut off"; the owner,
   November 29, 2026). On one page of each list template and on the pages a
   sweep found cut (release 282), at 320, 390 and 1440 px wide:

     A. No search box's placeholder is wider than its text box (measured
        with a canvas in the input's own font). The input's accessible label
        keeps the full description of what is searched.
     B. No visible text element has overflow hidden, no wrapping, and more
        text than it shows.
     C. No visible text carries an ellipsis or a line clamp that is cutting
        it. (A person's own typed text, a field's value, scrolls inside its
        field and is left out; so is the reader's book text, whose
        automatic hyphens are by design.)
     D. No word of a card's title, a word-list cell, a drill row or the
        typing bar's mode summary sits on two lines.
     F. No control's words (a button, a chip, a tab, a choice in a
        segmented control) straddle the edge of the screen, or of a box that
        scrolls or clips sideways: half in view and half out is cut, as the
        leaderboards' Your boards were at 390 px (release 568). A shelf's
        cards and a ticker's words peek in at the edge by design, so a card
        that is not a control is left out.

     G. No table is wider than the page, unless a box around it scrolls.
     H. With the browser's text doubled, no word of a button on the
        results card is broken between its letters, no button runs past
        the screen, and no two of the card's numbers overlap.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-no-cut.mjs
          (npm run no-cut; needs _site served, an OG_SKIP=1 build is fine) */
import { chromium } from "./lib/gate-browser.mjs";
import { engineReady } from "./lib/settled.mjs";

const BASE = (process.env.BASE_URL || "http://localhost:8765").replace(/\/$/, "");
const WIDTHS = [[320, 700], [390, 844], [1440, 900]];
/* What does not fit a narrow phone only: measured at 360 px too. */
const AT_360 = ["/about/"];

/* One page of each list template, then the pages the sweep named. A page
   a build does not have (accounts only) is skipped. */
const PAGES = [
  "/songs/", "/first-lines/", "/last-lines/", "/quotes/", "/library/", "/lessons/",
  "/riddles/", "/dialogue/", "/parables/", "/proverbs/", "/facts/", "/recipes/",
  "/self-talk/", "/myths/", "/correspondence/", "/idioms/", "/poetry/", "/rhymes/",
  "/tongue-twisters/", "/speeches/", "/plays/", "/stories/", "/authors/", "/challenges/",
  "/drills/", "/wikipedia/", "/wordlists/", "/wordlists/mk-5k/", "/wordlists/el-5k/",
  "/settings/", "/u/", "/", "/practice/", "/practice/?mode=phonetic", "/practice/?mode=sqrt2",
  "/about/",
];
const SHELVES = "/shelves/";

const fails = [];
let checked = 0, skipped = 0;
const fail = (where, msg) => fails.push(`${where}: ${msg}`);

const browser = await chromium.launch();

/* The in-page measurements. Returns a list of problem strings. */
const measure = () => {
  const out = [];
  const seen = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 3 || r.height < 3) return false;
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.display === "none" || cs.visibility === "hidden" || cs.opacity === "0") return false;
      if (e.hidden || e.inert) return false;
    }
    return true;
  };
  const name = (el) => `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : ""}`;
  const own = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  const inBook = (el) => !!el.closest(".reader, .book-text, [data-reader], textarea, .uploader__box");

  /* A. placeholders. */
  const canvas = document.createElement("canvas").getContext("2d");
  for (const inp of document.querySelectorAll("input[placeholder], textarea[placeholder]")) {
    if (inp.value || !seen(inp) || inp.tagName === "TEXTAREA") continue;
    const cs = getComputedStyle(inp);
    canvas.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const w = canvas.measureText(inp.placeholder).width + (parseFloat(cs.letterSpacing) || 0) * inp.placeholder.length;
    const box = inp.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth);
    if (w > box + 0.5) out.push(`placeholder "${inp.placeholder}" is ${Math.round(w)} px in a ${Math.round(box)} px box (${name(inp)})`);
  }

  /* B and C. Text that is clipped or elided. */
  for (const el of document.body.querySelectorAll("*")) {
    if (!own(el) || inBook(el) || !seen(el)) continue;
    const cs = getComputedStyle(el);
    const clipX = cs.overflowX === "hidden" || cs.overflowX === "clip";
    if (clipX && cs.whiteSpace.startsWith("nowrap") && el.scrollWidth > el.clientWidth + 1) {
      out.push(`"${el.textContent.trim().slice(0, 40)}" is clipped, ${el.scrollWidth} px in ${el.clientWidth} (${name(el)})`);
    }
    if (cs.textOverflow === "ellipsis" && el.scrollWidth > el.clientWidth + 1) {
      out.push(`"${el.textContent.trim().slice(0, 40)}" ends in an ellipsis (${name(el)})`);
    }
    const clamp = cs.webkitLineClamp || cs.getPropertyValue("-webkit-line-clamp");
    if (clamp && clamp !== "none" && el.scrollHeight > el.clientHeight + 1) {
      out.push(`"${el.textContent.trim().slice(0, 40)}" is cut by a line clamp (${name(el)})`);
    }
  }

  /* F. A control's words half in view: its box crosses the screen's edge,
     or the edge of an ancestor that scrolls or clips sideways. */
  for (const el of document.body.querySelectorAll("button, a.btn, [role=tab], .seg__opt, .chip")) {
    if (!el.textContent.trim() || inBook(el) || !seen(el)) continue;
    const r = el.getBoundingClientRect();
    const straddles = (lo, hi) => (r.left < lo - 1 && r.right > lo + 1) || (r.left < hi - 1 && r.right > hi + 1);
    if (straddles(0, innerWidth)) { out.push(`"${el.textContent.trim().slice(0, 40)}" runs past the screen's edge (${name(el)})`); continue; }
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const ox = getComputedStyle(a).overflowX;
      if (ox === "visible") continue;
      const b = a.getBoundingClientRect();
      if (straddles(b.left, b.right)) { out.push(`"${el.textContent.trim().slice(0, 40)}" runs past the edge of ${name(a)}, which ${ox === "hidden" || ox === "clip" ? "clips" : "scrolls"} (${name(el)})`); break; }
    }
  }

  /* G. A table runs past the page, with nothing around it that scrolls. */
  for (const t of document.querySelectorAll("table")) {
    if (!seen(t) || inBook(t) || t.getBoundingClientRect().right <= innerWidth + 1) continue;
    let scrolls = false;
    for (let a = t.parentElement; a && a !== document.body; a = a.parentElement) if (/auto|scroll/.test(getComputedStyle(a).overflowX)) scrolls = true;
    if (!scrolls) out.push(`a table runs ${Math.round(t.getBoundingClientRect().right - innerWidth)} px past the screen's edge (${name(t)})`);
  }

  /* E. A figure card (the profile's Best speed and Streak): none of its text runs past the card's edge, so a unit wraps
     below its number instead of being cut off at the border. */
  for (const tile of document.querySelectorAll(".ap-tile")) {
    if (!seen(tile)) continue;
    const box = tile.getBoundingClientRect(), walker = document.createTreeWalker(tile, NodeFilter.SHOW_TEXT);
    for (let t; (t = walker.nextNode());) {
      if (!t.data.trim()) continue;
      const rg = document.createRange();
      rg.selectNodeContents(t);
      for (const r of rg.getClientRects()) if (r.width > 0.5 && r.right > box.right + 1) out.push(`"${t.data.trim().slice(0, 30)}" runs past its card's edge, ${Math.round(r.right - box.right)} px (${name(tile)})`);
    }
  }

  /* D. Words on two lines. */
  const SEL = ".shelf__name, .wordlist-detail__word, .drill-row .lib-item__title, .drill-row .lc-meta > span:not(:has(.lc-keys)), .test-bar__summary-text, .author-book__title, .lib-item__title";
  let words = 0;
  for (const el of document.querySelectorAll(SEL)) {
    if (!seen(el) || inBook(el)) continue;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let t; (t = walker.nextNode());) {
      const re = /[^\s­​\-‐‑‒–—―]+/g;
      for (let m; (m = re.exec(t.data));) {
        const rg = document.createRange();
        rg.setStart(t, m.index); rg.setEnd(t, m.index + m[0].length);
        const rects = [...rg.getClientRects()].filter((r) => r.width > 0.5);
        if (!rects.length) continue;
        words++;
        const top = Math.min(...rects.map((r) => r.top)), bot = Math.max(...rects.map((r) => r.bottom));
        const h = Math.min(...rects.map((r) => r.height));
        if (bot - top > h * 1.5) out.push(`the word "${m[0]}" is split over two lines (${name(el)})`);
      }
    }
  }
  return { out, words };
};

async function run(path, label, width, height, prep) {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: width < 600, isMobile: width < 600, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  try {
    const res = await page.goto(BASE + path, { waitUntil: "load" });
    if (!res || res.status() >= 400) { skipped++; return; }
    await page.waitForTimeout(700);
    if (prep) await prep(page);
    const r = await page.evaluate(measure);
    checked++;
    for (const m of new Set(r.out)) fail(`${label || path} at ${width}`, m);
  } catch (e) {
    fail(`${label || path} at ${width}`, `could not be measured: ${e.message.split("\n")[0]}`);
  } finally {
    await ctx.close();
  }
}

/* A shelf and a drill list, found from their index pages. */
async function firstLink(prefix, index) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  try {
    const res = await page.goto(BASE + index, { waitUntil: "load" });
    if (!res || res.status() >= 400) return null;
    return await page.evaluate((p) => {
      const a = [...document.querySelectorAll(`a[href^="${p}"]`)].find((x) => x.getAttribute("href").length > p.length);
      return a ? a.getAttribute("href") : null;
    }, prefix);
  } finally { await ctx.close(); }
}
const shelf = await firstLink("/shelves/", "/library/");
const pages = PAGES.slice();
if (shelf) pages.push(shelf);
const drill = await firstLink("/drills/", "/drills/");
if (drill && drill !== "/drills/") pages.push(drill);

/* Rule F, tried on a row of chips that scrolls sideways with the second
   chip half off the screen, as Your boards were at 390 px before release
   568: the rule must find it, and must leave a whole chip alone. */
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 300 } });
  const page = await ctx.newPage();
  await page.setContent(`<body style="margin:0"><ul style="display:flex;gap:6px;overflow-x:auto;margin:0;padding:0;list-style:none"><li style="flex:none"><button class="btn" style="white-space:nowrap;width:220px">60 seconds · English</button></li><li style="flex:none"><button class="btn" style="white-space:nowrap;width:220px">Daily · English</button></li></ul></body>`);
  const r = await page.evaluate(measure);
  const cut = r.out.filter((m) => /runs past the (screen's edge|edge of)/.test(m));
  if (!(cut.length >= 1 && cut.every((m) => m.includes("Daily")))) fail("rule F's own test", `a chip half off the screen was not found, or a whole one was: ${JSON.stringify(r.out)}`);
  await ctx.close();
}

for (const [w, h] of WIDTHS) {
  for (const p of pages) {
    await run(p, null, w, h, p === "/u/"
      ? async (page) => {
        /* the profile page (accounts build) shows its figures once it has a profile: show the card with a long figure */
        await page.evaluate(() => {
          const t = document.querySelector(".u-tiles");
          for (let e = t; e && e !== document.body; e = e.parentElement) e.hidden = false;
          for (const [k, v] of [["best", "88.50"], ["streak", "365"]]) { const el = document.querySelector(`[data-u="${k}"]`); if (el) el.textContent = v; }
          for (const el of document.querySelectorAll(".u-fig .ap-tile__unit")) { el.hidden = false; el.textContent = "wpm"; }
        });
        await page.waitForTimeout(100);
      } : p === "/settings/"
      ? async (page) => {
        /* The typing font field sits in the text card's group. */
        await page.evaluate(() => { const f = document.getElementById("pref-typingFontLocal"); if (f) { f.scrollIntoView(); for (let e = f.parentElement; e; e = e.parentElement) { if (e.tagName === "DETAILS") e.open = true; e.hidden = false; } } });
        await page.waitForTimeout(200);
      } : null);
  }
}
for (const p of AT_360) await run(p, null, 360, 740, null);

/* H. The results card with the browser's text at twice its size. */
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const label = `the results card with doubled text at ${w}`;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 600, isMobile: w < 600 });
  const page = await ctx.newPage();
  try {
    await page.goto(`${BASE}/practice/?mode=words&words=10`, { waitUntil: "load" });
    await engineReady(page);
    await page.addStyleTag({ content: "html{font-size:200%!important}" });
    await page.focus("#tt-input");
    await page.keyboard.type(await page.evaluate(() => window.__tt.target), { delay: 30 });
    await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
    const r = await page.evaluate(() => {
      const out = [];
      let n = 0;
      for (const b of document.querySelectorAll("#tt-results .results__actions button, #tt-results .results__actions a")) {
        const box = b.getBoundingClientRect();
        if (box.width < 3) continue;
        n++;
        if (box.left < -1 || box.right > innerWidth + 1) out.push(`"${b.textContent.trim()}" runs past the screen`);
        const walker = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
        for (let t; (t = walker.nextNode());) for (const m of t.data.matchAll(/\S+/g)) {
          const rg = document.createRange();
          rg.setStart(t, m.index); rg.setEnd(t, m.index + m[0].length);
          const lines = new Set([...rg.getClientRects()].filter((x) => x.width > 0.5).map((x) => Math.round(x.top)));
          if (lines.size > 1) out.push(`the word "${m[0]}" is broken over ${lines.size} lines`);
        }
      }
      const nums = [...document.querySelectorAll("#tt-results .results__side .results__value")].map((e) => [e.textContent.trim(), e.getBoundingClientRect()]).filter(([, x]) => x.width > 0);
      for (let i = 0; i < nums.length; i++) for (let j = i + 1; j < nums.length; j++) {
        const [a, x] = nums[i], [b, y] = nums[j];
        if (x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 1 && y.top < x.bottom - 1) out.push(`"${a}" and "${b}" are drawn over each other`);
      }
      return { out, n };
    });
    checked++;
    if (!r.n) fail(label, "the card has no buttons to measure");
    for (const m of r.out) fail(label, m);
  } catch (e) { fail(label, `could not be measured: ${e.message.split("\n")[0]}`); }
  await ctx.close();
}
await browser.close();

console.log(`no-cut: ${checked} page measures, ${skipped} skipped (not in this build)`);
if (fails.length) {
  console.log(`FAIL ${fails.length}`);
  for (const f of fails) console.log("  " + f);
  console.log("Text is never cut off: let the words wrap onto another line instead of ending in an ellipsis or being clipped (docs/rules.md, \"Text is never cut off\").");
  process.exit(1);
}
console.log("PASS: nothing is cut off");
