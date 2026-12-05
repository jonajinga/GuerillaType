#!/usr/bin/env node
/* check-riddles: Riddles (release 115; src/data/riddles.json,
   scripts/import-riddles.mjs, pages/puzzle-run.js).

   Node:
     A. The riddles are the rhymes' riddles and those chosen from Dean
        Rivers (1903), each found word for word in its book; the file is
        current; every source records its printing, address and rights;
        each typed answer is the book's answer without its article.
   Browser (BASE_URL):
     B. /modes/ opens a riddle, and the guide says how the mode works.
     C. The riddle is shown and its answer hidden: no letter of the
        answer can be read before it is typed, the screen reader is kept
        out of the text and the input is described by the riddle, and
        no key hint gives the next letter away.
     D. The answer typed in lower case ends the run: the card shows the
        riddle in full and the answer as the book prints it, names the
        book, keeps the run as a riddle (assisted) and sets a best.
     E. A wrong key is counted; Show the word shows the answer's word,
        the card counts it, and the run sets no best.
     F. At a phone's width (390 px) nothing is wider than the screen.
     G. The list, /riddles/ (release 215), at 1440 and 390 px: every
        riddle a row that types it, its book named, its answer hidden
        until Show the answer and hidden again, the search blind to the
        answers, the i box crediting each book, Back to riddles, and the
        check once a riddle is answered.

   Usage: node scripts/check-riddles.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-riddles.mjs */

import fs from "node:fs";
import { build, OUT, RIVERS, RIVERS_FILE, typedAnswer } from "./import-riddles.mjs";
import { riddleRound } from "../src/assets/js/puzzles/kinds.js";
import { counter, openBrowser, ready, typeRun, card, session, overflow } from "./lib/puzzle-gate.mjs";

const B = process.env.BASE_URL || "";
const { chk, done } = counter();

console.log("\n## A. The data");
const data = JSON.parse(fs.readFileSync(OUT, "utf8"));
const list = data.riddles;
{
  const built = build();
  chk(JSON.stringify(built.data) === JSON.stringify(data) && !built.report.missing.length, "src/data/riddles.json is what the import writes (node scripts/import-riddles.mjs), and every Rivers riddle is in his book word for word");
  chk(/eBook #52598/.test(fs.readFileSync(RIVERS_FILE, "utf8")), "Rivers' text is Project Gutenberg's ebook 52598");
  const src = new Map(data.sources.map((s) => [s.id, s]));
  chk(data.sources.every((s) => s.title && s.printed && /^https:\/\/www\.gutenberg\.org\/ebooks\/\d+$/.test(s.url) && /public domain in the United States/.test(s.rights)), "every source records its printing, its address and its rights", JSON.stringify(data.sources.map((s) => s.id)));
  chk(list.length >= 90 && list.every((r) => src.has(r.source)), `${list.length} riddles, each with its source`);
  chk(list.filter((r) => r.source === "rivers").length === RIVERS.length, "every riddle chosen from Rivers is kept");
  chk(list.every((r) => r.typed === typedAnswer(r.answer) && r.typed.split(" ").length <= 4 && r.ref), "each answer is typed as the book gives it, without its article or full stop, in four words or fewer, and records where it is printed");
  chk(typedAnswer("A Walnut.") === "walnut" && typedAnswer("The letter M.") === "letter m" && typedAnswer("A fire-brand with sparks on it") === null, "the typed answer drops a leading article and the full stop, and a long answer is left out");
  chk(new Set(list.map((r) => r.id)).size === list.length, "each riddle has an id of its own");
  const r = riddleRound(list[0], src.get(list[0].source));
  chk(r.text === list[0].typed && r.promptText === list[0].text && r.reveal.includes(`The answer: ${list[0].answer}`), "a round types the answer, shows the riddle, and reveals the answer as printed", JSON.stringify(r).slice(0, 200));
}

if (B) {
  const { browser, errors, page } = await openBrowser();
  const seen = (p) => p.evaluate(() => {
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
    chk((await p.getAttribute("#modes-riddle", "href")) === "/practice/?mode=riddle", "More modes opens a riddle");
    const guide = await (await p.goto(B + "/guide/")).text();
    chk(/id="?riddles-mode/.test(guide) && /capitals and punctuation do not count/i.test(guide), "the guide's section tells how a riddle is answered");
    await ctx.close();
  }

  console.log("\n## C. The riddle shown, the answer hidden");
  const { ctx, p } = await page();
  await p.goto(B + "/practice/?mode=riddle", { waitUntil: "load" });
  await ready(p);
  const st = await p.evaluate(() => {
    const inp = document.getElementById("tt-input");
    const ids = (inp.getAttribute("aria-describedby") || "").split(/\s+/);
    return {
      target: window.__tt.target, mode: window.__tt.mode,
      prompt: document.getElementById("tt-puzzle-prompt").textContent,
      boxShown: !document.getElementById("tt-puzzle").hidden,
      hide: document.documentElement.hasAttribute("data-puzzle-hide"),
      ariaHidden: document.getElementById("tt-text").getAttribute("aria-hidden"),
      described: ids.includes("tt-puzzle-prompt"),
      caps: window.__tt.ignoreCapitalization, skip: window.__tt.skipPunctuation,
    };
  });
  const item = list.find((r) => r.typed === st.target && r.text === st.prompt);
  chk(!!item && st.mode === "riddle" && st.boxShown && st.hide, "a riddle is shown over its hidden answer", JSON.stringify(st).slice(0, 300));
  chk(st.ariaHidden === "true" && st.described, "the screen reader is kept out of the answer, and the input is described by the riddle");
  chk(st.caps === true && st.skip === true, "capitals and punctuation do not count");
  chk((await seen(p)).length === 0, "no letter of the answer can be read before a key");
  chk((await p.evaluate(() => document.querySelectorAll(".is-next").length)) === 0, "no key hint shows the next letter");

  console.log("\n## D. The answer typed");
  let early = [];
  await typeRun(p, { pace: 90, lower: true, onKey: async (c) => { const v = await seen(p); const bad = v.filter((k) => k > c + 1); if (bad.length) early.push(...bad); } });
  chk(!early.length, "at no key was a letter shown before it was typed", early.slice(0, 5).join());
  const c = await card(p);
  chk(c.kind === "riddle" && c.notes[0] === item.text && c.notes.includes(`The answer: ${item.answer}`), "the card shows the riddle in full and the answer as printed", c.notes.join(" | "));
  chk(/^From .+, \d{4}, Project Gutenberg\.$/.test(c.credit) && /gutenberg\.org\/ebooks\//.test(c.creditLink), "and names the book, its year and its link, and no more (the owner, December 5, 2026)", c.credit);
  chk(c.notes.some((t) => /^Your first best for riddles: \d+ wpm\.$/.test(t)), "the first answer sets a best", c.notes.join(" | "));
  const s1 = await session(p);
  chk(s1.mode === "riddle" && s1.rule === "assisted" && s1.bests["riddle:assisted"], "the run is kept as a riddle, assisted, with its best under those rules", JSON.stringify(s1));
  chk((await p.evaluate(() => document.getElementById("tt-text").getAttribute("aria-hidden"))) === null, "the answer is shown and read once the run ends");
  await ctx.close();

  console.log("\n## E. A wrong key, and the word shown");
  {
    const { ctx, p } = await page();
    await p.goto(B + "/practice/?mode=riddle&pz=" + list[0].id, { waitUntil: "load" });
    await ready(p);
    chk((await p.evaluate(() => window.__tt.target)) === list[0].typed, "?pz= opens that riddle");
    await p.keyboard.type(list[0].typed[0] === "q" ? "z" : "q");
    const bad = await p.evaluate(() => { const c = window.__tt.renderer.chars[0].el; const cs = getComputedStyle(c); return { cls: c.className, color: cs.color }; });
    chk(/tt-char--incorrect/.test(bad.cls) && /, 0\)|transparent/.test(bad.color), "a wrong key is a mark with no letter in it", JSON.stringify(bad));
    await p.keyboard.press("Backspace");
    await p.keyboard.press("Control+Enter");
    await p.waitForTimeout(80);
    chk((await seen(p)).includes(0) && (await p.textContent("#tt-puzzle-status")) === "The word is shown. The card will count it.", "Ctrl Enter shows the word, and says the card will count it");
    await typeRun(p, { pace: 90, lower: true });
    const c2 = await card(p);
    const s2 = await session(p);
    chk(s2.errors >= 1, "the wrong key is counted", JSON.stringify(s2));
    chk(c2.notes.includes("1 word was shown to you, so this run sets no best.") && !s2.bests["riddle:assisted"], "the card counts the word shown, and the run sets no best", c2.notes.join(" | "));
    await ctx.close();
  }

  console.log("\n## F. A phone's width");
  {
    const { ctx, p } = await page({ width: 390, height: 844 });
    const long = list.reduce((a, b) => (b.text.length > a.text.length ? b : a));
    await p.goto(B + "/practice/?mode=riddle&pz=" + long.id, { waitUntil: "load" });
    await ready(p);
    const o1 = await overflow(p);
    chk(!o1.scroll && !o1.wide.length, "the longest riddle fits at 390 px", JSON.stringify(o1));
    await typeRun(p, { lower: true });
    await card(p);
    const o2 = await overflow(p);
    chk(!o2.scroll && !o2.wide.length, "and so does its card", JSON.stringify(o2));
    await ctx.close();
  }

  console.log("\n## G. The list, /riddles/ (release 215)");
  for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const { ctx, p } = await page(vp);
    await p.goto(B + "/riddles/", { waitUntil: "load" });
    await p.waitForTimeout(400);
    const st = await p.evaluate(() => {
      const rows = [...document.querySelectorAll("#corpus-list .lib-item")];
      const r = rows.filter((x) => !x.hidden && x.offsetParent).sort((x, y) => x.getBoundingClientRect().top - y.getBoundingClientRect().top)[0];
      const a = r.querySelector(".lib-item__title");
      const ans = r.querySelector(".riddle-answer");
      const btn = r.querySelector("[data-show-answer]");
      const seen = rows.filter((x) => { const n = x.querySelector(".riddle-answer"); return n && (!n.hidden || n.getClientRects().length); }).length;
      return { rows: rows.length, href: a.getAttribute("href"), text: a.innerText.trim(), line: r.querySelector(".lib-item__line").textContent.trim(), seen, ansHidden: ans.hidden, btn: btn ? [btn.textContent.trim(), btn.getAttribute("aria-expanded"), btn.getAttribute("aria-controls") === ans.id, btn.getClientRects().length > 0] : null, h1: document.querySelector("h1").textContent.trim(), lede: !!document.querySelector(".page-title__lede"), info: document.querySelector(".page-title .info-btn").getAttribute("aria-label"), wide: document.documentElement.scrollWidth > innerWidth + 1, body: document.getElementById("corpus-list").innerText };
    });
    const first = list[0];
    chk(st.rows === list.length && st.href === `/practice/?mode=riddle&pz=${first.id}&from=riddle` && st.text === first.text, `${vp.width}: every riddle is a row, each typing that one`, JSON.stringify({ rows: st.rows, href: st.href }));
    chk(st.seen === 0 && st.ansHidden && !list.some((x) => st.body.includes(`The answer: ${x.answer}`)), `${vp.width}: no answer shows until it is asked for`, `${st.seen} shown`);
    chk(!!st.btn && st.btn[0] === "Show the answer" && st.btn[1] === "false" && st.btn[2] && st.btn[3], `${vp.width}: each row has Show the answer, a button that says it is closed and names the answer it opens`, JSON.stringify(st.btn));
    chk(st.line === data.sources.find((x) => x.id === first.source).title, `${vp.width}: a row names its book`, st.line);
    chk(st.h1 === "Riddles" && !st.lede && st.info === "About the riddles" && !st.wide, `${vp.width}: the title, its explanation in the i box with no lede, and nothing wider than the screen`, JSON.stringify({ h1: st.h1, lede: st.lede, wide: st.wide }));
    await p.click(`.lib-item[data-id="${first.id}"] [data-show-answer]`);
    const open = await p.evaluate((id) => { const r = document.querySelector(`.lib-item[data-id="${id}"]`); const a = r.querySelector(".riddle-answer"); const b = r.querySelector("[data-show-answer]"); return { shown: !a.hidden && a.getClientRects().length > 0, text: a.textContent.trim(), exp: b.getAttribute("aria-expanded"), label: b.textContent.trim(), url: location.href, others: document.querySelectorAll(".riddle-answer:not([hidden])").length }; }, first.id);
    chk(open.shown && open.text === `The answer: ${first.answer}` && open.exp === "true" && open.label === "Hide the answer" && open.others === 1 && !/practice/.test(open.url), `${vp.width}: Show the answer shows that answer alone, as the book prints it, and does not open the test`, JSON.stringify(open));
    await p.click(`.lib-item[data-id="${first.id}"] [data-show-answer]`);
    chk(await p.evaluate((id) => document.querySelector(`.lib-item[data-id="${id}"] .riddle-answer`).hidden, first.id), `${vp.width}: and Hide the answer hides it again`);
    if (vp.width === 1440) {
      await p.click(".page-title .info-btn");
      await p.waitForTimeout(250);
      const about = await p.evaluate(() => { const d = document.getElementById("riddles-about"); return d && d.open ? d.textContent.replace(/\s+/g, " ") : ""; });
      chk(data.sources.every((x) => about.includes(x.title) && about.includes(x.printed)) && /public domain in the United States/.test(about), "the i box credits each book, its printing and its rights, as the mode does", about.slice(0, 200));
      await p.keyboard.press("Escape");
      /* The search does not read the answers. */
      await p.fill("#corpus-search", first.typed);
      await p.waitForTimeout(500);
      const hits = await p.evaluate(() => [...document.querySelectorAll("#corpus-list .lib-item")].filter((r) => !r.hidden && r.offsetParent).length);
      const inText = list.filter((x) => (x.text + " " + data.sources.find((s) => s.id === x.source).title).toLowerCase().includes(first.typed.toLowerCase())).length;
      chk(hits === inText, "the search reads the riddles, not their answers", `${hits} found, ${inText} hold the words`);
      const pick = list[5];
      await p.goto(B + `/practice/?mode=riddle&pz=${pick.id}&from=riddle`, { waitUntil: "load" });
      await ready(p);
      chk((await p.evaluate(() => window.__tt.target)) === pick.typed && (await p.textContent("#tt-back-link .tt-back-link__label")) === "Back to riddles", "a row's link opens that riddle, with Back to riddles");
      await typeRun(p, { pace: 90, lower: true });
      await card(p);
      await p.goto(B + "/riddles/", { waitUntil: "load" });
      await p.waitForTimeout(500);
      chk(!!(await p.$(`.lib-item[data-id="${pick.id}"] .lib-item__mark--done`)), "and once answered to its end, its row has the check");
    }
    await ctx.close();
  }

  chk(!errors.length, "no page errors and no console errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks B to G are skipped)");
}
done();
