#!/usr/bin/env node
/* check-blank: Fill in the blank (release 118; puzzles/blank.js,
   src/_data/blanks.js, /data/blanks.json, pages/puzzle-run.js).

   Node:
     A. Every sentence is one of the site's quotes, word for word, with
        its author (and work and year where the quote has them); it is
        one sentence of 40 to 120 characters, holds no word the filter
        blocks, and its blank is a word of five letters or more, letters
        only, not the first and not a name; the same quote always blanks
        the same word.
   Browser (BASE_URL):
     B. /modes/ opens a blank, and the guide says how the mode works.
     C. The sentence is shown with its blank as slots: every other letter
        can be read, none of the blank's before it is typed; the screen
        reader is read the sentence with "blank" in the word's place, and
        is kept out of the text; key hints are off in the blank alone.
     D. Typed whole, the blank judged like any letter: the card names the
        word and the quote's author; the run is kept as a blank and sets
        a best.
     E. A wrong key in the blank is a mark with no letter and is counted.
     F. At a phone's width (390 px) nothing is wider than the screen.
     G. Ctrl Enter shows the missing word from anywhere, and the card
        counts it.

   Usage: node scripts/check-blank.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-blank.mjs */

import fs from "node:fs";
import { blankRows, blankOf, blankSaid, MIN_CHARS, MAX_CHARS, MIN_WORD } from "../src/assets/js/puzzles/blank.js";
import { blockedIn } from "../src/assets/js/engine/wordfilter.js";
import { counter, openBrowser, ready, typeRun, card, session, overflow } from "./lib/puzzle-gate.mjs";

const B = process.env.BASE_URL || "";
const { chk, done } = counter();
const quotes = JSON.parse(fs.readFileSync("src/data/quotes.json", "utf8"));
const rows = blankRows(quotes);
const byId = new Map(quotes.map((q) => [q.id, q]));
const word = (r) => Array.from(r.text).slice(r.b[0], r.b[1]).join("");

console.log("\n## A. The sentences");
{
  chk(rows.length >= 500, `${rows.length} sentences from ${quotes.length} quotes`);
  const notQuote = rows.filter((r) => { const q = byId.get(r.id); return !q || q.text !== r.text || q.author !== r.author || (q.source || undefined) !== r.source || (q.year || undefined) !== r.year; });
  chk(!notQuote.length, "each is a quote word for word, with its author, work and year", notQuote.slice(0, 2).map((r) => r.id).join());
  const badLen = rows.filter((r) => { const n = Array.from(r.text).length; return n < MIN_CHARS || n > MAX_CHARS || /\n/.test(r.text) || /[.!?][”"’']?\s+\S/.test(r.text); });
  chk(!badLen.length, "each is one sentence of 40 to 120 characters", badLen.slice(0, 2).map((r) => r.text).join(" | "));
  chk(!rows.some((r) => blockedIn(r.text).length), "none holds a word the filter blocks");
  const badBlank = rows.filter((r) => { const w = word(r); return !new RegExp(`^\\p{Ll}{${MIN_WORD},}$`, "u").test(w) || r.b[0] === 0 || /\S/.test(Array.from(r.text)[r.b[0] - 1] || " ") && !/[“"‘'(]/.test(Array.from(r.text)[r.b[0] - 1]); });
  chk(!badBlank.length, "each blank is a word of five letters or more, letters only, not the first and not a name", badBlank.slice(0, 3).map((r) => `${r.id}: ${word(r)}`).join(" | "));
  chk(rows.every((r) => JSON.stringify(blankOf(byId.get(r.id))) === JSON.stringify(r.b)), "the same quote always blanks the same word");
  const r = { id: "x", text: "The quick brown fox jumps over.", b: [10, 15] };
  chk(blankSaid(r) === "The quick blank fox jumps over.", "the prompt reads the sentence with blank in the word's place");
}

if (B) {
  const { browser, errors, page } = await openBrowser();
  const visible = (p) => p.evaluate(() => {
    const out = [];
    window.__tt.renderer.chars.forEach((c, i) => {
      if (!c || !c.el || c.isSpace) return;
      const cs = getComputedStyle(c.el);
      if (cs.visibility !== "hidden" && !/rgba\(\d+, \d+, \d+, 0\)|transparent/.test(cs.color)) out.push(i);
    });
    return out;
  });

  console.log("\n## B. The page and the guide");
  {
    const { ctx, p } = await page();
    await p.goto(B + "/modes/", { waitUntil: "load" });
    const row = await p.evaluate(() => { const a = document.getElementById("modes-blank"); return a ? { href: a.getAttribute("href"), text: a.textContent } : null; });
    chk(!!row && row.href === "/practice/?mode=blank" && row.text.includes(`${rows.length.toLocaleString("en-US")} sentences`), "More modes opens a blank and counts them", JSON.stringify(row));
    const served = await (await p.goto(B + "/data/blanks.json")).json();
    chk(JSON.stringify(served) === JSON.stringify(rows), "/data/blanks.json is the sentences chosen");
    const guide = await (await p.goto(B + "/guide/")).text();
    chk(/id="?blank-mode/.test(guide) && /judged like any other letter/.test(guide), "the guide's section tells how the mode works");
    await ctx.close();
  }

  console.log("\n## C. The sentence and its blank");
  const pick = rows.find((r) => r.b[0] > 10) || rows[0];
  const { ctx, p } = await page();
  await p.goto(B + "/practice/?mode=blank&pz=" + pick.id, { waitUntil: "load" });
  await ready(p);
  const st = await p.evaluate(() => ({
    target: window.__tt.target,
    prompt: document.getElementById("tt-puzzle-prompt").textContent,
    promptSr: document.getElementById("tt-puzzle-prompt").classList.contains("sr-only"),
    described: (document.getElementById("tt-input").getAttribute("aria-describedby") || "").includes("tt-puzzle-prompt"),
    hidden: document.getElementById("tt-text").getAttribute("aria-hidden"),
    hints: document.querySelectorAll(".is-next").length,
  }));
  chk(st.target === pick.text, "?pz= opens that sentence");
  const v0 = await visible(p);
  const inBlank = (k) => k >= pick.b[0] && k < pick.b[1];
  const letters = Array.from(pick.text).map((c, i) => (/\s/.test(c) ? -1 : i)).filter((i) => i >= 0);
  chk(letters.filter((i) => !inBlank(i)).every((i) => v0.includes(i)) && !v0.some(inBlank), "every letter but the blank's can be read, and none of the blank's");
  chk(st.prompt === blankSaid(pick) && st.promptSr && st.described && st.hidden === "true", "a screen reader is read the sentence with blank in the word's place, and kept out of the text", st.prompt);
  let leaked = [];
  await typeRun(p, { pace: 90, onKey: async (c) => {
    const v = await visible(p);
    const bad = v.filter((k) => inBlank(k) && k > c + 1);
    if (bad.length) leaked.push(...bad);
  } });
  chk(!leaked.length, "no letter of the blank is shown before it is typed", leaked.slice(0, 4).join());

  console.log("\n## D. The card");
  const c = await card(p);
  chk(c.kind === "blank" && c.notes[0] === `The missing word: ${word(pick)}.`, "the card names the missing word", c.notes.join(" | "));
  chk(c.credit.includes(pick.author) && !/public domain/.test(c.credit), "and the quote's author, with no rights sentence (the owner, December 5, 2026)", c.credit);
  const s1 = await session(p);
  chk(s1.mode === "blank" && s1.bests[`blank:${s1.rule}`], "the run is kept as a blank, with a best", JSON.stringify(s1));
  chk(!(await visible(p)).length || (await p.evaluate(() => document.querySelectorAll(".tt-char--blank").length)) === 0, "the blank is filled in at the end");
  await ctx.close();

  console.log("\n## E. A wrong key in the blank");
  {
    const { ctx, p } = await page();
    await p.goto(B + "/practice/?mode=blank&pz=" + pick.id, { waitUntil: "load" });
    await ready(p);
    const hintsOut = await p.evaluate(() => document.querySelectorAll(".is-next").length);
    /* Type up to the blank, then a wrong key in it. */
    const arr = Array.from(pick.text);
    for (let i = 0; i < pick.b[0]; i++) { await p.keyboard.type(arr[i]); await p.waitForTimeout(20); }
    const right = arr[pick.b[0]];
    await p.keyboard.type(right === "z" ? "q" : "z");
    await p.waitForTimeout(40);
    const bad = await p.evaluate((i) => { const c = window.__tt.renderer.chars[i].el; return { cls: c.className, color: getComputedStyle(c).color }; }, pick.b[0]);
    chk(/tt-char--incorrect/.test(bad.cls) && /, 0\)|transparent/.test(bad.color), "a wrong key in the blank is a mark with no letter", JSON.stringify(bad));
    chk((await p.evaluate(() => document.querySelectorAll(".is-next").length)) === 0, "no key hint while the cursor is in the blank", String(hintsOut));
    await p.keyboard.press("Backspace");
    await typeRun(p, { pace: 30 });
    await card(p);
    const s = await session(p);
    chk(s.errors >= 1 && s.mode === "blank", "the wrong key is counted", JSON.stringify(s));
    await ctx.close();
  }

  console.log("\n## G. Show the word");
  {
    const { ctx, p } = await page();
    await p.goto(B + "/practice/?mode=blank&pz=" + pick.id, { waitUntil: "load" });
    await ready(p);
    await p.keyboard.press("Control+Enter");
    await p.waitForTimeout(80);
    const v = await visible(p);
    chk(v.includes(pick.b[0]) && (await p.textContent("#tt-puzzle-status")) === "The word is shown. The card will count it.", "Ctrl Enter shows the missing word from anywhere in the sentence");
    await typeRun(p, { pace: 30 });
    const c = await card(p);
    chk(c.notes.includes("1 word was shown to you, so this run sets no best."), "and the card counts it", c.notes.join(" | "));
    await ctx.close();
  }

  console.log("\n## F. A phone's width");
  {
    const { ctx, p } = await page({ width: 390, height: 844 });
    const long = rows.reduce((a, b) => (b.text.length > a.text.length ? b : a));
    await p.goto(B + "/practice/?mode=blank&pz=" + long.id, { waitUntil: "load" });
    await ready(p);
    const o1 = await overflow(p);
    chk(!o1.scroll && !o1.wide.length, "the longest sentence fits at 390 px", JSON.stringify(o1));
    await typeRun(p);
    await card(p);
    const o2 = await overflow(p);
    chk(!o2.scroll && !o2.wide.length, "and so does its card", JSON.stringify(o2));
    await ctx.close();
  }

  chk(!errors.length, "no page errors and no console errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks B to F are skipped)");
}
done();
