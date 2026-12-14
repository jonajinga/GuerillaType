#!/usr/bin/env node
/* The caret must stay on its character when the surface is proportional.

   The renderer caches every character's position once and deliberately
   does NOT refresh that cache when a mistyped glyph is swapped in. The
   justification in the code was "the typing font is monospace, so
   swapping one glyph for another keeps the same advance width".

   True of the monospace typing surface. False of the reader surface,
   which renders books, quotes, idioms, poems and parables in Lora -- a
   proportional serif with 21 distinct advance widths. Substituting a
   narrow glyph for a wide one there shifts every character after it,
   and the caret stayed where the stale positions put it: measured at
   646px to the LEFT of its character after 24 substitutions, worsening
   with every further mistake.

   Since 14 November 2026 a book is typed in the typing font by default
   (the owner's answer 9); EB Garamond, proportional, is still a choice in
   Settings (Font for books and long texts: EB Garamond), and this check
   makes it first.

   Usage: node scripts/check-caret-proportional.mjs  (needs _site on 8765) */
import { chromium } from "./lib/gate-browser.mjs";

const B = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };

process.on("unhandledRejection", (e) => {
  console.log(`  FAIL  unhandled rejection — ${e?.message ?? e}`);
  console.log("\nRUN ABORTED — counts below are partial.");
  process.exit(1);
});

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
p.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 140)));

await p.goto(`${B}/privacy/`, { waitUntil: "load" });
await p.evaluate(async () => {
  const m = await import("/assets/js/profiles.js");
  m.updateActive((prof) => { prof.preferences = prof.preferences || {}; prof.preferences.readingFont = "site"; return prof; });
});
await p.goto(`${B}/practice/?book=alice-in-wonderland&ch=0`, { waitUntil: "domcontentloaded" });
const rendered = await p.waitForSelector(".tt-char", { timeout: 25000 }).then(() => true).catch(() => false);
chk(rendered, "reader passage renders");
/* Let the webfonts arrive before measuring. A fixed pause is not enough:
   the faces come from a CDN, and on a slow day the last one lands four
   seconds in, mid-run, re-wrapping the passage under the caret (measured
   2026-10-06: worst drift 448px with a 1.2 s pause, 1.0px waiting for
   the fonts). The renderer re-measures when the fonts are ready, so that
   is the moment to wait for. Bounded, so a blocked CDN still lets the
   check run against the fallback face. */
await Promise.race([p.evaluate(() => document.fonts.ready.then(() => true)), p.waitForTimeout(15000)]);
await p.waitForTimeout(400);

/* If the surface were monospace this whole check would be vacuous, so
   assert the precondition rather than assume it. */
const widths = await p.$$eval(".tt-char", (els) => {
  const w = new Set();
  els.forEach((e) => { if (/[a-z]/i.test(e.textContent)) w.add(+e.getBoundingClientRect().width.toFixed(1)); });
  return [...w];
}).catch(() => []);
chk(widths.length > 1, "the reader surface is proportional", `${widths.length} distinct advance widths`);

await p.click(".tt-stage").catch(() => {});
const keys = await p.$$eval(".tt-char", (els) =>
  els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)));

/* Where the caret is headed, not where it is mid-glide. Since M7a the
   "Smooth caret motion" switch (on by default) really does glide the
   caret, with a CSS transition on left/top (typing-surface.css). This
   loop types far faster than a person, and each keystroke restarts the
   transition from wherever the caret has got to, so a raw rect trails
   the text by hundreds of pixels (683 measured) while every
   destination is right. Finishing the running transitions jumps the
   caret to its destination, which is the position this check is
   about; the glide itself is the look gate's business. Transitions
   only: the idle blink is an infinite animation, and finish() throws
   on one of those. */
const probe = () => p.evaluate(() => {
  const cs = [...document.querySelectorAll(".tt-char")];
  const caret = document.querySelector(".tt-caret");
  const n = cs.findIndex((e) => !e.classList.contains("tt-char--correct") && !e.classList.contains("tt-char--incorrect"));
  if (!caret || n < 0) return null;
  if (caret.getAnimations) caret.getAnimations().forEach((a) => { const t = a.effect && a.effect.getTiming(); if ("transitionProperty" in a || (t && t.iterations !== Infinity)) a.finish(); });
  const c = caret.getBoundingClientRect(), t = cs[n].getBoundingClientRect();
  return { dx: c.left - t.left, dy: c.top - t.top };
});

let worst = 0, errs = 0, samples = 0;
for (let i = 0; i < Math.min(keys.length - 1, 200); i++) {
  // Substitute a narrow glyph for whatever was there: the exact case
  // the cache assumed could not happen.
  const wrong = i % 6 === 2 && /[a-z]/i.test(keys[i]);
  await p.keyboard.type(wrong ? "i" : keys[i], { delay: 1 });
  if (wrong) errs++;
  const r = await probe();
  if (!r) continue;
  samples++;
  if (Math.abs(r.dx) > Math.abs(worst)) worst = r.dx;
}

chk(errs >= 15, "enough substitutions to accumulate drift", `${errs} substitutions`);
chk(samples > 100, "caret was sampled throughout", `${samples} samples`);
// A couple of pixels is sub-glyph rounding; a character width is not.
chk(Math.abs(worst) <= 6, "caret stays on its character despite mistyping",
  `worst ${worst.toFixed(1)}px (646px before the fix)`);

await b.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
