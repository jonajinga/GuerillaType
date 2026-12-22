#!/usr/bin/env node
/* The page must follow the caret while you type.

   The book reader, custom text, quotes, idioms, poems and long lessons
   all render the whole passage into the page and set .tt-text--full /
   --reader. That branch of the renderer deliberately does not slide
   lines up the way the default mode does, which is right for a short
   passage the reader wants to sit still. For a long one it meant the
   caret walked off the bottom of the window and the typist had to stop
   and scroll by hand to see what to type next.

   Measured on a 521-character poem in a 700px viewport before the fix:
   the caret ranged from -292px to 960px and sat outside the viewport in
   8 of 21 samples.

   Usage: node scripts/check-caret-follow.mjs  (needs _site served on 8765) */
import { chromium } from "./lib/gate-browser.mjs";

const B = process.env.BASE_URL || "http://localhost:8765";
const VH = 700;
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };

process.on("unhandledRejection", (e) => {
  console.log(`  FAIL  unhandled rejection — ${e?.message ?? e}`);
  console.log("\nRUN ABORTED — counts below are partial.");
  process.exit(1);
});

/* Service worker blocked: pwa.js reloads on controllerchange, and a
   reload mid-run resets scroll under the measurement. */
const b = await chromium.launch();

const MODES = [
  ["poem", "/practice/?mode=poem"],
  ["book", "/practice/?book=alice-in-wonderland&ch=0"],
  ["lesson", "/practice/?mode=lesson&lesson=57"],
];

for (const [name, url] of MODES) {
  const p = await b.newPage({ viewport: { width: 1100, height: VH }, serviceWorkers: "block" });
  p.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 140)));
  await p.goto(B + url, { waitUntil: "domcontentloaded" });
  const rendered = await p.waitForSelector(".tt-char", { timeout: 25000 }).then(() => true).catch(() => false);
  if (!rendered) { chk(false, `${name}: passage renders`); await p.close(); continue; }

  const isFull = await p.$eval("#tt-text", (e) =>
    e.classList.contains("tt-text--full") || e.classList.contains("tt-text--reader")).catch(() => false);
  chk(isFull, `${name}: uses the full/reader branch`);

  await p.click(".tt-stage").catch(() => {});
  const keys = await p.$$eval(".tt-char", (els) =>
    els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)));

  let offscreen = 0, samples = 0, lo = 1e9, hi = -1e9, lowScrolled = -1e9, scrolledN = 0;
  for (let i = 0; i < keys.length; i++) {
    await p.keyboard.type(keys[i], { delay: 1 });
    if (i % 25 !== 0 || i === 0) continue;
    /* once the scroll has settled (it eases over a few frames) */
    await p.waitForTimeout(350);
    const at = await p.evaluate(() => {
      const c = document.querySelector(".tt-caret");
      /* Where the cursor was put on its line: its drawn top less the margin that stands it on the letters (engine/cursor-fit.js). */
      return c ? { y: Math.round(c.getBoundingClientRect().top - (parseFloat(getComputedStyle(c).marginTop) || 0)), s: Math.round(scrollY) } : null;
    });
    if (at === null) continue;
    const y = at.y;
    samples++; lo = Math.min(lo, y); hi = Math.max(hi, y);
    if (at.s > 0) { scrolledN++; lowScrolled = Math.max(lowScrolled, y); }
    // A caret flush with the bottom edge is already too late: the line
    // you are about to type has to be visible, not merely the cursor.
    if (y < 0 || y > VH - 40) offscreen++;
  }
  chk(samples > 0, `${name}: caret was sampled while typing`, `${samples} samples over ${keys.length} chars`);
  chk(offscreen === 0, `${name}: caret never left the readable area`,
    samples ? `range ${lo}..${hi} in a ${VH}px viewport, ${offscreen} outside` : "");
  /* Once the page follows, the cursor's line rides just above the middle (the owner, December 7, 2026): never lower than 45 percent of the view, give or take a pixel. */
  if (scrolledN) chk(lowScrolled <= Math.round(VH * 0.45) + 2, `${name}: while the page follows, the cursor rides just above the middle`, `lowest ${lowScrolled} of ${VH} px over ${scrolledN} samples`);
  await p.close();
}

/* Release 103: a phone's own keyboard. On an iPhone the window keeps its
   height when the keyboard opens and only the visual viewport shrinks,
   so the caret hid behind the keyboard and its bar. Here the visual
   viewport says 400 px of a 700 px window are visible, and the caret
   must stay inside those 400. */
{
  const VIS = 400;
  const ctx = await b.newContext({ viewport: { width: 390, height: VH }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
  await ctx.addInitScript((vis) => {
    const listeners = [];
    const vv = { height: vis, width: 390, offsetTop: 0, offsetLeft: 0, scale: 1, pageTop: 0,
      addEventListener: (t, f) => { if (t === "resize") listeners.push(f); }, removeEventListener: () => {} };
    Object.defineProperty(window, "visualViewport", { value: vv, configurable: true });
  }, VIS);
  const p = await ctx.newPage();
  await p.goto(B + "/practice/?book=alice-in-wonderland&ch=0", { waitUntil: "domcontentloaded" });
  const ok = await p.waitForSelector(".tt-char", { timeout: 25000 }).then(() => true).catch(() => false);
  chk(ok, "phone keyboard: the book renders at 390 px");
  if (ok) {
    await p.click(".tt-stage").catch(() => {});
    const keys = (await p.$$eval(".tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)))).slice(0, 900);
    let out = 0, n = 0, hi = -1e9;
    for (let i = 0; i < keys.length; i++) {
      /* 12 ms a key, about 900 wpm. At 1 ms the first four lines went by
         in less time than the page takes to glide down one, so the check
         measured the glide and not the place it comes to rest. */
      await p.keyboard.type(keys[i], { delay: 12 });
      if (i % 30 !== 0 || i === 0) continue;
      const y = await p.evaluate(() => { const c = document.querySelector(".tt-caret"); return c ? Math.round(c.getBoundingClientRect().bottom) : null; });
      if (y === null) continue;
      n++; hi = Math.max(hi, y);
      if (y < 0 || y > VIS - 20) out++;
    }
    chk(n > 0 && out === 0, `phone keyboard: the caret stays in the ${VIS} px left visible, never behind the keyboard (release 103)`, `lowest ${hi}, ${out} of ${n} outside`);
  }
  await ctx.close();
}

/* The owner's report of 21 November 2026: on a long text the page moved
   a little but not enough, and the cursor went off the page. Two causes,
   each held here:
     1. something above the text grows after it was measured (a line
        appears, a font arrives), so the kept position is short;
     2. near the end of the page there is no page left below to scroll
        into, so the follow stops where the document ends. */
for (const [label, setup] of [
  ["a block grows above the text after typing starts", "grow"],
  ["no page left below the text", "short"],
]) {
  const p = await b.newPage({ viewport: { width: 1100, height: VH }, serviceWorkers: "block" });
  await p.goto(B + "/practice/?book=alice-in-wonderland&ch=0", { waitUntil: "domcontentloaded" });
  const ok = await p.waitForSelector(".tt-char", { timeout: 25000 }).then(() => true).catch(() => false);
  if (!ok) { chk(false, `${label}: the book renders`); await p.close(); continue; }
  if (setup === "short") await p.addStyleTag({ content: "footer, .site-footer, #tt-below, .practice-below{display:none !important}" });
  await p.click(".tt-stage").catch(() => {});
  const keys = await p.$$eval(".tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)));
  let out = 0, n = 0, worst = 0;
  for (let i = 0; i < keys.length; i++) {
    await p.keyboard.type(keys[i], { delay: 1 });
    if (setup === "grow" && i === 40) {
      await p.evaluate(() => { const s = document.querySelector(".tt-stage") || document.getElementById("tt-text"); const d = document.createElement("div"); d.style.height = "300px"; d.id = "gate-grow"; s.parentNode.insertBefore(d, s); });
    }
    if (i % 25 !== 0 || i < 50) continue;
    await p.waitForTimeout(450);
    const y = await p.evaluate(() => { const c = document.querySelector(".tt-caret"); return c ? Math.round(c.getBoundingClientRect().top) : null; });
    if (y === null) continue;
    n++;
    if (y < 0 || y > VH - 40) { out++; worst = Math.max(worst, y); }
  }
  chk(n > 0 && out === 0, `${label}: the cursor stays on the page to the end of the text`, `${out} of ${n} outside${out ? `, lowest ${worst} in ${VH}` : ""}`);
  await p.close();
}

/* A long text on a phone shows four lines and slides (the owner, 22
   November 2026): the box is four lines tall, the page never scrolls,
   the cursor stays in the box, and no line is cut at its top. */
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
  const p = await ctx.newPage();
  await p.goto(B + "/practice/?book=alice-in-wonderland&ch=0", { waitUntil: "domcontentloaded" });
  const ok = await p.waitForSelector(".tt-char", { timeout: 25000 }).then(() => true).catch(() => false);
  if (ok) {
    await p.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 25000 }).catch(() => {});
    await p.click(".tt-stage").catch(() => {});
    const keys = Array.from(await p.evaluate(() => window.__tt.target)).slice(0, 700);
    let worst = { out: 0, scrolled: 0, cut: 0, n: 0 };
    const lh = await p.evaluate(() => parseFloat(getComputedStyle(document.getElementById("tt-text")).lineHeight));
    const box = await p.evaluate(() => Math.round(document.getElementById("tt-text").getBoundingClientRect().height));
    for (let i = 0; i < keys.length; i++) {
      await p.keyboard.type(keys[i], { delay: 1 });
      if (i % 35 !== 0 || i === 0) continue;
      const st = await p.evaluate(() => {
        const t = document.getElementById("tt-text").getBoundingClientRect(), c = document.querySelector(".tt-caret").getBoundingClientRect();
        const first = [...document.querySelectorAll("#tt-text .tt-char")].map((e) => e.getBoundingClientRect()).find((r) => r.bottom > t.top + 1);
        return { inBox: c.top >= t.top - 1 && c.bottom <= t.bottom + 1, scrollY: scrollY, cut: first ? first.top < t.top - 1 : false };
      });
      worst.n++;
      if (!st.inBox) worst.out++;
      if (st.scrollY > 0) worst.scrolled++;
      if (st.cut) worst.cut++;
    }
    chk(Math.abs(box - lh * 4) <= 2, "phone: a long text's box is four lines tall", `${box} px, line ${lh}`);
    chk(worst.n > 0 && worst.out === 0 && worst.scrolled === 0 && worst.cut === 0, "phone: the cursor stays in the box, the page never scrolls, and no line is cut at the top", JSON.stringify(worst));
  } else chk(false, "phone: the book renders");
  await ctx.close();
}

await b.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
