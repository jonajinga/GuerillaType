#!/usr/bin/env node
/* check-numbers: Numbers and dates (release 116; puzzles/numbers.js,
   pages/puzzle-run.js, the guide's house rule under More modes).

   Node:
     A. The house rule, held to examples: counts with no "and" and a
        hyphen from twenty-one to ninety-nine, thousands and millions;
        ordinals; years in pairs, "oh" for 1901 to 1909, "hundred" for a
        round century, 2000 to 2009 as thousands; dates with the month's
        name, an ordinal day and the comma.
     B. A round: five items from a seed (the same seed, the same round),
        each item's place in the typed text, counts shown with commas,
        years without, and every item drawn of the kind chosen.
   Browser (BASE_URL):
     C. /modes/ opens the mode from one row (release 185: the kinds are
        a choice beside the test), and the guide states the house rule.
     D. A round by its seed: the five shown in figures over the hidden
        words, the first marked, the input described by them; typed in
        words, the next is marked as the cursor reaches it, and the card
        shows each with its words. The run is kept as numbers and dates,
        under standard rules, and sets a best for its kind.
     E. A wrong key is counted, and Next is a fresh round of the kind.
     F. At a phone's width (390 px) nothing is wider than the screen.

   Usage: node scripts/check-numbers.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-numbers.mjs */

import { cardinal, ordinal, yearWords, dateWords, withCommas, numbersRound, ITEMS, NUMBER_CHOICES } from "../src/assets/js/puzzles/numbers.js";
import { counter, openBrowser, ready, typeRun, card, session, overflow } from "./lib/puzzle-gate.mjs";
import { GUIDE_ALL } from "./lib/guide/addresses.mjs";

const B = process.env.BASE_URL || "";
const { chk, done } = counter();

console.log("\n## A. The house rule");
{
  const cases = [
    [0, "zero"], [7, "seven"], [13, "thirteen"], [20, "twenty"], [21, "twenty-one"], [99, "ninety-nine"],
    [100, "one hundred"], [101, "one hundred one"], [110, "one hundred ten"], [999, "nine hundred ninety-nine"],
    [1000, "one thousand"], [1947, "one thousand nine hundred forty-seven"], [10010, "ten thousand ten"],
    [2300015, "two million three hundred thousand fifteen"], [1000000, "one million"], [45000000, "forty-five million"],
  ];
  const bad = cases.filter(([n, w]) => cardinal(n) !== w);
  chk(!bad.length, `counts: ${cases.length} examples, no "and", hyphens from twenty-one to ninety-nine`, bad.map(([n]) => `${n}: ${cardinal(n)}`).join(" | "));
  const ords = [[1, "first"], [2, "second"], [3, "third"], [4, "fourth"], [5, "fifth"], [8, "eighth"], [9, "ninth"], [11, "eleventh"], [12, "twelfth"], [20, "twentieth"], [21, "twenty-first"], [22, "twenty-second"], [23, "twenty-third"], [30, "thirtieth"], [31, "thirty-first"]];
  const badO = ords.filter(([n, w]) => ordinal(n) !== w);
  chk(!badO.length, "ordinals, first to thirty-first", badO.map(([n]) => `${n}: ${ordinal(n)}`).join(" | "));
  const years = [[1912, "nineteen twelve"], [1905, "nineteen oh five"], [1900, "nineteen hundred"], [1066, "ten sixty-six"], [1100, "eleven hundred"], [1776, "seventeen seventy-six"], [2000, "two thousand"], [2009, "two thousand nine"], [2010, "twenty ten"], [2026, "twenty twenty-six"]];
  const badY = years.filter(([n, w]) => yearWords(n) !== w);
  chk(!badY.length, "years in pairs, with oh, hundred, and two thousand to 2009", badY.map(([n]) => `${n}: ${yearWords(n)}`).join(" | "));
  chk(dateWords(2, 3, 1912) === "March third, nineteen twelve" && dateWords(11, 31, 1999) === "December thirty-first, nineteen ninety-nine" && dateWords(0, 1, 2005) === "January first, two thousand five", "dates: the month's name, an ordinal day, the comma and the year");
  chk(withCommas(1947) === "1,947" && withCommas(2300015) === "2,300,015" && withCommas(999) === "999", "counts are shown with commas");
}

console.log("\n## B. A round");
{
  const a = numbersRound("mixed", 42), b = numbersRound("mixed", 42), c = numbersRound("mixed", 43);
  chk(JSON.stringify(a) === JSON.stringify(b) && a.text !== c.text, "the same seed draws the same round, another seed another");
  let ok = true;
  for (const choice of NUMBER_CHOICES) for (let seed = 1; seed < 200; seed++) {
    const r = numbersRound(choice, seed);
    const t = Array.from(r.text);
    if (r.items.length !== ITEMS || r.text.split(" ").length < ITEMS) ok = false;
    r.items.forEach((it, i) => {
      const got = t.slice(it.start, it.start + Array.from(it.words).length).join("");
      if (got !== it.words) ok = false;
      if (i < ITEMS - 1 && r.items[i + 1].start !== it.end) ok = false;
      if (choice === "years" && !/^\d{4}$/.test(it.shown)) ok = false;
      if (choice === "dates" && !/^[A-Z][a-z]+ \d{1,2}, \d{4}$/.test(it.shown)) ok = false;
      if (choice === "counts" && !/^\d{1,3}(,\d{3})*$/.test(it.shown)) ok = false;
    });
  }
  chk(ok, "every round of every kind: five items, each in its place in the text, counts with commas, years without, dates in full");
}

if (B) {
  const { browser, errors, page } = await openBrowser();

  console.log("\n## C. The page and the guide");
  {
    const { ctx, p } = await page();
    await p.goto(B + "/modes/", { waitUntil: "load" });
    /* Release 185 (art/more-modes/plan.md, decisions 3 and 4): the list
       has one row for the mode, which opens it in the typing test; the
       kinds are a choice beside the test, not rows. */
    const rows = await p.evaluate(() => [...document.querySelectorAll('a[id^="modes-numbers"]')].map((a) => a.getAttribute("href")));
    chk(JSON.stringify(rows) === JSON.stringify(["/practice/?mode=numbers"]) && NUMBER_CHOICES.length === 4 && (await p.locator("main form").count()) === 0, "More modes has one row for Numbers and dates, opening it in the typing test, and no form", JSON.stringify(rows));
    const guide = await (await p.goto(B + GUIDE_ALL)).text();
    chk(/id="?numbers-mode/.test(guide) && /nineteen oh five/.test(guide) && /March third, nineteen twelve/.test(guide) && /A number has no/.test(guide), "the guide states the house rule");
    await ctx.close();
  }

  console.log("\n## D. A round by its seed");
  const want = numbersRound("dates", 4242);
  const { ctx, p } = await page();
  await p.goto(B + "/practice/?mode=numbers&numbers=dates&pz=4242", { waitUntil: "load" });
  await ready(p);
  const st = await p.evaluate(() => ({
    target: window.__tt.target,
    items: [...document.querySelectorAll("#tt-puzzle-prompt .tt-puzzle__item")].map((n) => ({ text: n.textContent, label: n.getAttribute("aria-label"), cur: n.getAttribute("aria-current") })),
    described: (document.getElementById("tt-input").getAttribute("aria-describedby") || "").includes("tt-puzzle-prompt"),
    hidden: document.getElementById("tt-text").getAttribute("aria-hidden"),
    caps: window.__tt.ignoreCapitalization, skip: window.__tt.skipPunctuation,
  }));
  chk(st.target === want.text && st.items.map((x) => x.text).join("|") === want.items.map((x) => x.shown).join("|"), "the five dates are shown in figures, and their words are the text", JSON.stringify(st.items.map((x) => x.text)));
  chk(st.items[0].cur === "true" && st.items.every((x) => x.label), "the first is marked, and each is labeled for a screen reader", JSON.stringify(st.items));
  chk(st.described && st.hidden === "true" && st.caps === false && st.skip === false, "the input is described by them, the words are hidden, and capitals and punctuation count");
  const marks = [];
  await typeRun(p, { pace: 90, onKey: async (c) => { if (c === want.items[2].start + 1) marks.push(await p.evaluate(() => [...document.querySelectorAll("#tt-puzzle-prompt .tt-puzzle__item")].findIndex((n) => n.getAttribute("aria-current") === "true"))); } });
  chk(marks[0] === 2, "the third is marked once the cursor reaches its words", JSON.stringify(marks));
  const c = await card(p);
  chk(c.kind === "numbers" && want.items.every((it) => c.notes.includes(`${it.shown}: ${it.words}.`)), "the card shows each with its words", c.notes.join(" | "));
  const s1 = await session(p);
  chk(s1.mode === "numbers" && s1.rule === "standard" && s1.bests["numbers:dates:standard"], "the run is kept as numbers and dates, standard, with a best for dates", JSON.stringify(s1));
  chk(/Next set of numbers/.test(c.next) && (await p.getAttribute(".results__btn.btn--primary", "href")) === "/practice/?mode=numbers&numbers=dates", "Next is a fresh round of dates", c.next);
  await ctx.close();

  console.log("\n## E. A wrong key");
  {
    const { ctx, p } = await page();
    await p.goto(B + "/practice/?mode=numbers&numbers=counts", { waitUntil: "load" });
    await ready(p);
    await typeRun(p, { wrong: true, fix: false, pace: 40 });
    await card(p);
    const s = await session(p);
    chk(s.errors >= 1 && s.mode === "numbers", "a wrong key is counted", JSON.stringify(s));
    await ctx.close();
  }

  console.log("\n## F. A phone's width");
  {
    const { ctx, p } = await page({ width: 390, height: 844 });
    await p.goto(B + "/practice/?mode=numbers&numbers=mixed&pz=777", { waitUntil: "load" });
    await ready(p);
    const o1 = await overflow(p);
    chk(!o1.scroll && !o1.wide.length, "the round fits at 390 px", JSON.stringify(o1));
    await typeRun(p);
    await card(p);
    const o2 = await overflow(p);
    chk(!o2.scroll && !o2.wide.length, "and so does its card", JSON.stringify(o2));
    await ctx.close();
  }

  chk(!errors.length, "no page errors and no console errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks C to F are skipped)");
}
done();
