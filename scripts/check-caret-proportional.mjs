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

   Letters held after a word (engine/word-line.js) move the text too, and
   there the renderer reads one letter a word, not every letter
   (_measure). So its remembered place for each letter is compared with
   the true one after every key of runs full of slips, Backspaces and
   early spaces: in lines, justified, on the tape, with shuffled letters
   and in Garamond, at 390 and 1440 px. A slip adds no element to the page
   (that cost 5 ms a key), and one after a paragraph's last word stands on
   that word's line with the cursor past it.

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

const QUOTE = "/practice/?mode=quote&qid=p-bellamy-with-a-view-to-these-two-ends-the-in";
for (const [name, url, prefs] of [["a quote", QUOTE, {}], ["a quote, justified", QUOTE, { textJustify: true }], ["a quote in Garamond", QUOTE, { readingFont: "site" }], ["50 words", "/practice/?mode=words&words=50", {}], ["the tape", "/practice/?mode=tape", {}], ["shuffled letters", "/practice/?mode=words&words=50&mods=shuffled", {}]]) for (const width of [390, 1440]) {
  const ctx = await b.newContext({ viewport: { width, height: 850 }, serviceWorkers: "block", reducedMotion: "reduce" });
  const q = await ctx.newPage();
  await q.goto(`${B}/privacy/`, { waitUntil: "load" });
  await q.evaluate(async (prefs) => { const m = await import("/assets/js/profiles.js"); m.updateActive((pr) => { pr.preferences = { ...(pr.preferences || {}), ...prefs }; return pr; }); }, prefs);
  await q.goto(B + url, { waitUntil: "domcontentloaded" });
  await q.waitForFunction(() => window.__tt && window.__tt.renderer && window.__tt.renderer.chars.length > 20, null, { timeout: 25000 }).catch(() => {});
  await Promise.race([q.evaluate(() => document.fonts.ready.then(() => true)), q.waitForTimeout(15000)]);
  await q.waitForTimeout(500);
  const r = await q.evaluate(async () => {
    const e = window.__tt, R = e.renderer, out = { worst: 0, held: 0, most: 0, inKey: 0, added: 0, whole: true, keys: 0 };
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const rect = Element.prototype.getBoundingClientRect; let reads = 0;
    const text = document.getElementById("tt-text"), count = () => text.querySelectorAll("*").length;
    for (let i = 0; i < 240 && !e.finished; i++) {
      const n = rnd(), right = e.targetArr[e.cursor] || " ", had = count(), len = R.chars.length, seen = R._known >= len;
      reads = 0; Element.prototype.getBoundingClientRect = function () { reads++; return rect.call(this); };
      if (n < 0.08) e.onBackspace(); else e.onChar(n < 0.22 || (right === " " && n < 0.5) ? "q" : n < 0.25 ? " " : right);
      /* The cursor is placed before the frame is drawn (_placeSoon). */
      out.inKey = Math.max(out.inKey, reads);
      await new Promise((f) => requestAnimationFrame(() => f()));
      Element.prototype.getBoundingClientRect = rect;
      out.keys++;
      /* The tape is given more words as it goes, and those are read whole. */
      if (seen && R.chars.length === len) out.most = Math.max(out.most, reads);
      if (R.chars.length === len) out.added = Math.max(out.added, count() - had);
      out.held = Math.max(out.held, text.querySelectorAll(".tt-char--extra").length);
      if (i === 239 || i % 60 === 59) { await new Promise((f) => setTimeout(f, 320)); if (R._posCount < R.chars.length) out.whole = false; }
      if (R._dirty) continue;
      const ir = R.inner.getBoundingClientRect();
      for (let k = 0; k < R._posCount; k++) {
        const c = R.chars[k].el.getBoundingClientRect(), o = k * 4;
        if (c.width || c.height) out.worst = Math.max(out.worst, Math.abs(c.left - ir.left - R._pos[o]), Math.abs(c.top - ir.top - R._pos[o + 1]));
      }
    }
    const tops = new Set(); let base = null;
    for (const c of R.chars.slice(0, 200)) if (!c.isSpace) { const y = c.el.getBoundingClientRect().top; if (base === null) base = y; tops.add(Math.round(y - base)); }
    /* Lines are a full line apart; anything less is a word out of line. */
    const ys = [...tops].sort((x, y) => x - y); out.flat = ys.every((y, k) => !k || y - ys[k - 1] > 14);
    return out;
  }).catch((err) => ({ err: String(err).slice(0, 160) }));
  chk(r.keys >= 200 && r.held >= 2 && r.worst < 0.5 && r.whole, `held letters, ${name}, ${width} px: every letter is where the page remembers it, after every key`, JSON.stringify(r));
  /* Every letter to the end of the text was read before: 400 and more. */
  chk(r.flat, `held letters, ${name}, ${width} px: the words of a line stand at one height`, JSON.stringify(r.flat));
  chk(r.most <= 260 && r.added <= 0, `held letters, ${name}, ${width} px: a slip adds no element, and reads a word at a time`, `${r.most} reads at the most, ${r.added} elements`);
  await ctx.close();
}
for (const width of [390, 1440]) {
  const ctx = await b.newContext({ viewport: { width, height: 850 }, serviceWorkers: "block", reducedMotion: "reduce" });
  const q = await ctx.newPage();
  await q.goto(`${B}/practice/?mode=poem&pid=p-blake-tyger&from=poem`, { waitUntil: "domcontentloaded" });
  await q.waitForFunction(() => window.__tt && window.__tt.renderer && window.__tt.renderer.chars.length > 20, null, { timeout: 25000 }).catch(() => {});
  await q.waitForTimeout(700);
  const r = await q.evaluate(() => {
    const e = window.__tt, R = e.renderer; let i = 0;
    while (i < e.targetArr.length && !R.chars[i].el.classList.contains("tt-char--paraspace")) e.onChar(e.targetArr[i++]);
    e.onChar("q"); e.onChar("x"); R._placeNow();
    const h = document.querySelector("#tt-text .tt-char--extra"), a = h && h.getBoundingClientRect(), l = R.chars[i - 1].el.getBoundingClientRect(), c = R.caret.getBoundingClientRect();
    return { text: h && h.textContent, top: a && Math.round(a.top - l.top), gap: a && Math.round(a.left - l.right), cursor: a && Math.round(c.left - a.right) };
  }).catch((err) => ({ err: String(err).slice(0, 160) }));
  chk(r.text === "qx" && r.top === 0 && r.gap === 0 && Math.abs(r.cursor) <= 2, `held letters, ${width} px: after a paragraph's last word they stand on its line, with the cursor past them`, JSON.stringify(r));
  await ctx.close();
}

await b.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
