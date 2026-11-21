#!/usr/bin/env node
/* check-proverbs: Proverbs (release 115; src/data/proverbs.json,
   scripts/import-proverbs.mjs, pages/puzzle-run.js, src/modes.njk).

   Node:
     A. The proverbs are Preston's, read from the Gutenberg text kept in
        src/content/proverbs/, the file is current, and its source and
        rights are recorded; none is an idiom the site already holds,
        none holds a word the filter blocks or a theme left out, each
        can be typed, and no meaning is written that the book does not
        give.
   Browser (BASE_URL):
     B. /modes/ opens a proverb, and the guide says how the mode works.
     C. A proverb loads with no error and is typed to its end: the card
        says where Preston files it and names the book, the run is kept
        as a proverb, and it sets a best under its rules.
     D. A wrong key is counted, and a slower run keeps the best.
     E. ?pz=<id> opens that proverb, and Next then brings a fresh one.
     F. At a phone's width (390 px) nothing is wider than the screen.

   Usage: node scripts/check-proverbs.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-proverbs.mjs */

import fs from "node:fs";
import { build, SOURCE_FILE, OUT, LEFT_OUT, MAX_CHARS } from "./import-proverbs.mjs";
import { blockedIn } from "../src/assets/js/engine/wordfilter.js";
import { typedOk } from "./lib/typeset.mjs";
import { proverbRound, bestKey } from "../src/assets/js/puzzles/kinds.js";
import { counter, openBrowser, ready, typeRun, card, session, overflow } from "./lib/puzzle-gate.mjs";

const B = process.env.BASE_URL || "";
const { chk, done } = counter();

console.log("\n## A. The data");
const data = JSON.parse(fs.readFileSync(OUT, "utf8"));
const list = data.proverbs;
{
  const src = fs.readFileSync(SOURCE_FILE, "utf8");
  chk(/eBook #39281/.test(src) && /Compiler: Thomas Preston/.test(src), "the source text is Project Gutenberg's ebook 39281, compiled by Thomas Preston");
  chk(JSON.stringify(build().data) === JSON.stringify(data), "src/data/proverbs.json is what the import writes from it (node scripts/import-proverbs.mjs)");
  const s = data.source || {};
  chk(s.title === "A Dictionary of English Proverbs and Proverbial Phrases" && s.by === "Thomas Preston" && /1880/.test(s.printed) && s.url === "https://www.gutenberg.org/ebooks/39281" && /public domain in the United States/.test(s.rights), "the file names its book, compiler, printing, address and rights", JSON.stringify(s));
  chk(list.length > 1000, `${list.length} proverbs`);
  const idioms = new Set(JSON.parse(fs.readFileSync("src/data/idioms.json", "utf8")).map((i) => i.text.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim()));
  const dup = list.filter((p) => idioms.has(p.text.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim()));
  chk(!dup.length, "no proverb is an idiom the site already holds", dup.slice(0, 3).map((p) => p.text).join(" | "));
  const bad = list.filter((p) => blockedIn(p.text).length || LEFT_OUT.test(p.text) || p.text.length > MAX_CHARS || !typedOk(p.text) || /[_[\]]/.test(p.text));
  chk(!bad.length, "none holds a blocked word or a theme left out, a sign no key types, or a bracket", bad.slice(0, 3).map((p) => p.text).join(" | "));
  const ids = new Set(list.map((p) => p.id));
  chk(ids.size === list.length && list.every((p) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.id) && p.id.length <= 90), "each has an id of its own that an address can carry");
  const srcText = src.replace(/\s+/g, " ");
  const notIn = list.filter((p) => !srcText.includes(`${p.n}. `));
  chk(!notIn.length && list.every((p) => p.subject && Number.isInteger(p.n)), "each keeps Preston's number and subject word");
  /* No meaning is written: the card says what the book says, nothing more. */
  const keys = new Set(list.flatMap((p) => Object.keys(p)));
  chk([...keys].every((k) => ["id", "n", "text", "subject", "gloss"].includes(k)), "a proverb holds its text, number, subject and Preston's own gloss, and no meaning of the site's", [...keys].join());
  const g = list.find((p) => p.gloss);
  chk(!!g && srcText.includes(`[${g.gloss.means}]`), "a gloss is Preston's bracketed word", JSON.stringify(g));
  const r = proverbRound({ id: "x", text: "Money makes money.", subject: "Money" }, data.source);
  chk(r.reveal.join(" ") === "Preston files it under money.", "the card says where Preston files it", r.reveal.join(" | "));
  chk(bestKey("proverb", "", "standard") === "proverb:standard" && bestKey("numbers", "dates", "assisted") === "numbers:dates:assisted", "bests are kept by mode, choice and rules");
}

if (B) {
  const { browser, errors, page } = await openBrowser();

  console.log("\n## B. The page and the guide");
  {
    const { ctx, p } = await page();
    await p.goto(B + "/modes/", { waitUntil: "load" });
    const row = await p.evaluate(() => { const a = document.getElementById("modes-proverb"); return a ? { href: a.getAttribute("href"), text: a.textContent.replace(/\s+/g, " ").trim() } : null; });
    chk(!!row && row.href === "/practice/?mode=proverb" && row.text.includes(`${list.length.toLocaleString("en-US")} proverbs`), "More modes opens a proverb and counts them", JSON.stringify(row));
    chk((await p.getAttribute("a.info-btn", "href")) === "/guide/#more-modes", "the information button opens the guide's section");
    const guide = await (await p.goto(B + "/guide/")).text();
    chk(/id="?more-modes/.test(guide) && /id="?proverbs-mode/.test(guide) && /Preston gives no meanings/.test(guide), "the guide has the section, with Proverbs in it");
    await ctx.close();
  }

  console.log("\n## C. A proverb typed to its end");
  const { ctx, p } = await page();
  await p.goto(B + "/practice/?mode=proverb", { waitUntil: "load" });
  await ready(p);
  const first = await p.evaluate(() => ({ target: window.__tt.target, mode: window.__tt.mode, kind: document.getElementById("tt-text").dataset.kind, heading: (document.getElementById("tt-heading") || {}).textContent, hide: document.documentElement.hasAttribute("data-puzzle-hide"), box: document.getElementById("tt-puzzle").hidden, back: (document.querySelector(".tt-back-link") || {}).textContent }));
  const item = list.find((x) => x.text === first.target);
  chk(!!item && first.mode === "proverb" && first.kind === "proverb", "the text is one of the proverbs", first.target);
  chk(!first.hide && first.box, "a proverb is shown as any text is, with no prompt over it");
  await typeRun(p, { pace: 90 });
  const c = await card(p);
  chk(c.kind === "proverb" && c.notes[0] === `Preston files it under ${item.subject.toLowerCase()}.`, "the card says where Preston files it", c.notes.join(" | "));
  chk(/^From A Dictionary of English Proverbs and Proverbial Phrases, by Thomas Preston \(Whittaker and Co\., London, 1880\), Project Gutenberg\. Printed in 1880, so in the public domain in the United States\.$/.test(c.credit) && c.creditLink === "https://www.gutenberg.org/ebooks/39281", "and names the book, its printing and its rights", c.credit);
  chk(c.notes.some((t) => /^Your first best for proverbs: \d+ wpm\.$/.test(t)), "the first run sets a best", c.notes.join(" | "));
  chk(/Next proverb/.test(c.next), "Next brings another proverb", c.next);
  const s1 = await session(p);
  chk(s1.mode === "proverb" && s1.errors === 0 && s1.bests["proverb:standard"] && s1.bests["proverb:standard"].wpm === Math.round(s1.wpm * 10) / 10, "the run is kept as a proverb, and its speed is the best for proverbs under standard rules", JSON.stringify(s1));

  console.log("\n## D. A wrong key, and a slower run");
  await p.evaluate(() => window.ttRestart && window.ttRestart());
  await ready(p);
  await p.waitForFunction(() => window.__tt.cursor === 0, null, { timeout: 5000 });
  await typeRun(p, { wrong: true, fix: true, pace: 220 });
  const c2 = await card(p);
  const s2 = await session(p);
  chk(s2.count === 2 && s2.errors >= 1, "the wrong key is counted", JSON.stringify(s2));
  chk(s2.bests["proverb:standard"].wpm === s1.bests["proverb:standard"].wpm && c2.notes.some((t) => t === `Your best for proverbs: ${Math.round(s1.bests["proverb:standard"].wpm)} wpm.`), "a slower run keeps the best, and the card says it", c2.notes.join(" | "));
  await ctx.close();

  console.log("\n## E. A proverb by its id");
  {
    const { ctx, p } = await page();
    const pick = list[Math.floor(list.length / 2)];
    await p.goto(B + `/practice/?mode=proverb&pz=${pick.id}`, { waitUntil: "load" });
    await ready(p);
    chk((await p.evaluate(() => window.__tt.target)) === pick.text, "?pz= opens that proverb", pick.id);
    await typeRun(p);
    await card(p);
    chk((await p.getAttribute(".results__btn.btn--primary", "href")) === "/practice/?mode=proverb", "and Next is a fresh one");
    await ctx.close();
  }

  console.log("\n## F. A phone's width");
  {
    const { ctx, p } = await page({ width: 390, height: 844 });
    await p.goto(B + "/practice/?mode=proverb", { waitUntil: "load" });
    await ready(p);
    const o1 = await overflow(p);
    chk(!o1.scroll && !o1.wide.length, "the practice page fits at 390 px", JSON.stringify(o1));
    await typeRun(p);
    await card(p);
    const o2 = await overflow(p);
    chk(!o2.scroll && !o2.wide.length, "and so does its card", JSON.stringify(o2));
    await p.goto(B + "/modes/", { waitUntil: "load" });
    const o3 = await overflow(p);
    chk(!o3.scroll && !o3.wide.length, "and More modes", JSON.stringify(o3));
    await ctx.close();
  }

  chk(!errors.length, "no page errors and no console errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks B to F are skipped)");
}
done();
