#!/usr/bin/env node
/* check-daily-result: release 56, a daily result to share (plans/social.md,
   section 6; plans/boards.md, "Release 56"; share/daily-picture.js,
   share/daily-share.js, pages/ranked-run.js).

   Node:
     A. One text a day for everyone: the Daily's text comes from the day
        alone, the same for every person and every call that day, and
        another the next day.
     B. The blocks: one for each word, missed when a letter was still
        wrong as you moved on or was skipped (56.3), clean when a mistake
        was put right.
     C. The picture holds only the allowed parts: the model has no place
        for a handle or a word, and the drawing draws only the title, the
        day, the speed, the accuracy, the legend and the address, and one
        shape for each word. No emoji in either file.
     D. The model refuses anything else, and never says 100% unless it
        was.
     E. Square (56.4), dated (56.5), every block inside it.
     F. The link is today's Daily and carries nothing else.
     G. The rules in the code: only a finished Daily gets Share and its
        picture,
        nothing about it is sent to this site, and Share is the device's
        own share first, then the sheet (56.2).
   Browser (BASE_URL; either build, since the files are the same; a
   real Daily needs an account and a ticket, so the card is a stand-in):
     H. The picture is drawn as a 1080 square, filled and hollow where
        the model says; the card gains Share and not the picture (release
        346: the picture left the card); with no share of the device's
        own, Share opens the sheet of three, which shows the picture with
        its words, whose Save picture is the picture and whose Copy link
        only copies the link.
     I. Accounts off: the Daily is not in the build, so nothing is shown.

   Usage: node scripts/check-daily-result.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-daily-result.mjs */

import { readFileSync } from "node:fs";
import { rankedText, dailySeed, useRankedWords } from "../src/assets/js/engine/ranked.js";
import PL from "../src/assets/js/engine/ranked-words/pl.js";
import { SIZE, MAX_BLOCKS, LEGEND, TITLE, wordBlocks, dayText, dailyModel, pictureAlt, blockGrid, drawDaily } from "../src/assets/js/share/daily-picture.js";
import * as THEME from "../lib/og/theme.js";

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + String(x).slice(0, 400)}`);
  ok ? pass++ : fail++;
};
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

console.log("\n## A. One text a day for everyone");
{
  const a = rankedText("daily", dailySeed("2026-11-15"));
  chk(a.split(" ").length === 50 && a === rankedText("daily", dailySeed("2026-11-15")), "the Daily of a day is 50 words, the same on every call");
  chk(dailySeed("2026-11-15") === dailySeed("2026-11-15") && dailySeed("2026-11-15") !== dailySeed("2026-11-16") && a !== rankedText("daily", dailySeed("2026-11-16")), "its seed is the day alone, and the next day's text is another");
  useRankedWords("pl", PL);
  chk(rankedText("daily-pl", dailySeed("2026-11-15")) !== a, "each language has its own Daily");
  const boot = read("src/assets/js/pages/ranked-run.js");
  chk(/\[todayUtc\(now\), todayUtc\(now - 86400000\)\]\.find\(\(d\) => dailySeed\(d\) === ticket\.seed\)/.test(boot), "the picture's day is the day whose text was typed, from the ticket's seed");
}

console.log("\n## B. The blocks");
{
  const t = "the cat sat on the mat";
  chk(JSON.stringify(wordBlocks(t, t.split(""), [])) === JSON.stringify([true, true, true, true, true, true]), "a clean run: six filled blocks");
  const typo = t.split(""); typo[5] = "x";
  chk(JSON.stringify(wordBlocks(t, typo, [])) === JSON.stringify([true, false, true, true, true, true]), "a letter still wrong as you moved on: that word is missed");
  chk(JSON.stringify(wordBlocks(t, t.split(""), [[8, 10]])) === JSON.stringify([true, true, false, true, true, true]), "a skipped letter: that word is missed");
  chk(JSON.stringify(wordBlocks(t, t.split("").slice(0, 10), [])) === JSON.stringify([true, true, false, false, false, false]), "a word not reached is not clean");
  chk(wordBlocks(t, null, []).every((b) => b === false) && wordBlocks("", [], []).length === 0, "no typing, no clean word; no text, no blocks");
  const long = Array.from({ length: 300 }, () => "ab").join(" ");
  chk(wordBlocks(long, long.split(""), []).length === MAX_BLOCKS, `at most ${MAX_BLOCKS} blocks`);
  chk(JSON.stringify(wordBlocks(["the", "cat"], "the cat".split(""), [])) === "[true,true]", "a target given as words");
}

const RUN = { speed: "61 wpm", acc: 97.4, blocks: [true, false, ...Array(48).fill(true)], day: "2026-11-15" };
console.log("\n## C. Only the allowed parts");
{
  const m = dailyModel({ ...RUN, handle: "quiet-otter-12", words: ["the", "cat"], text: "the cat sat", name: "Ada" });
  chk(JSON.stringify(Object.keys(m)) === JSON.stringify(["title", "date", "speed", "accuracy", "blocks"]), "the model has a title, a day, a speed, an accuracy and the blocks, and nothing else", JSON.stringify(Object.keys(m)));
  const json = JSON.stringify(m);
  chk(!/otter|Ada|"cat"|sat/.test(json), "a handle, a name or a word handed in goes nowhere", json.slice(0, 200));
  chk(m.title === TITLE && m.date === "November 15, 2026" && m.speed === "61 wpm" && m.accuracy === "97%" && m.blocks.length === 50, "its parts", json.slice(0, 160));
  /* The drawing, on a context that writes down what is drawn. */
  const drawn = { text: [], fills: 0, strokes: 0, shapes: 0 };
  const ctx = new Proxy({}, {
    get(o, k) {
      if (k === "fillText") return (s, x, y, w) => drawn.text.push({ s, x, y, w });
      if (k === "roundRect" || k === "rect") return () => { drawn.shapes++; };
      if (k === "fill") return () => { drawn.fills++; };
      if (k === "stroke") return () => { drawn.strokes++; };
      if (k in o) return o[k];
      return () => {};
    },
    set(o, k, v) { o[k] = v; return true; },
  });
  drawDaily(ctx, m, THEME);
  const allowed = [TITLE, m.date, "Speed", m.speed, "Accuracy", m.accuracy, LEGEND, THEME.SITE.domain];
  const said = drawn.text.map((t) => t.s);
  chk(JSON.stringify([...said].sort()) === JSON.stringify([...allowed].sort()), "only the title, the day, the speed, the accuracy, the legend and the address are drawn", JSON.stringify(said));
  chk(drawn.shapes === 50 && drawn.fills === 49 && drawn.strokes === 1, "one shape a word: 49 filled, 1 hollow", JSON.stringify(drawn));
  chk(drawn.text.every((t) => t.x >= 0 && t.y > 0 && t.y < SIZE && (!t.w || t.x + t.w <= SIZE)), "every line inside the square, held to its room");
  const lang = dailyModel({ ...RUN, lang: "Polish" });
  chk(lang.date === "November 15, 2026 · Polish", "a Daily in another language names it", lang.date);
  chk(pictureAlt(m) === "Your daily run, November 15, 2026: 61 wpm, 97% accuracy, 49 of 50 words left right.", "a reader hears the same parts", pictureAlt(m));
  const EMOJI = /\p{Extended_Pictographic}/u;
  const files = ["src/assets/js/share/daily-picture.js", "src/assets/js/share/daily-share.js"];
  chk(files.every((f) => !EMOJI.test(read(f))), "no emoji in either file: the blocks are drawn");
}

console.log("\n## D. The model refuses anything else");
{
  chk(dailyModel({ ...RUN, day: "2026-13-40" }) === null && dailyModel({ ...RUN, day: "yesterday" }) === null, "a day that is not one");
  chk(dailyModel({ ...RUN, speed: "fast" }) === null && dailyModel({ ...RUN, speed: "61 wpm by quiet-otter" }) === null && dailyModel({ ...RUN, speed: 61 }) === null, "a speed that is not a number and a unit");
  chk(dailyModel({ ...RUN, acc: 101 }) === null && dailyModel({ ...RUN, acc: -1 }) === null && dailyModel({ ...RUN, acc: "x" }) === null, "an accuracy out of range");
  chk(dailyModel({ ...RUN, blocks: [] }) === null && dailyModel({ ...RUN, blocks: ["the"] }) === null && dailyModel({ ...RUN, blocks: Array(MAX_BLOCKS + 1).fill(true) }) === null, "blocks that are not true or false, none, or too many");
  chk(dailyModel({ ...RUN, lang: "Polish 2" }) === null && dailyModel({ ...RUN, lang: "<b>x</b>" }) === null, "a language that is not a name");
  chk(dailyModel({ ...RUN, acc: 99.99 }).accuracy === "99%" && dailyModel({ ...RUN, acc: 100 }).accuracy === "100%", "never 100% unless it was");
  chk(["1,234 cpm", "5.12 wps", "61 wpm"].every((s) => dailyModel({ ...RUN, speed: s })), "the person's unit");
  chk(dayText("2026-01-01") === "January 1, 2026", "the day in words");
}

console.log("\n## E. Square, dated, every block inside");
{
  chk(SIZE === 1080, "1080 by 1080 (56.4)");
  for (const n of [1, 10, 50, 100, MAX_BLOCKS]) {
    const cells = blockGrid(n);
    const inside = cells.every((c) => c.x >= 0 && c.y >= 400 && c.x + c.size <= SIZE - 60 && c.y + c.size <= 900 && c.size >= 8);
    const apart = cells.every((c, i) => i === 0 || cells[i - 1].y < c.y || cells[i - 1].x + cells[i - 1].size < c.x);
    chk(cells.length === n && inside && apart, `${n} blocks: each inside the space for them, none touching`, JSON.stringify(cells.slice(-1)));
  }
}

console.log("\n## F. The link");
{
  const share = read("src/assets/js/share/daily-share.js");
  const m = /export const dailyLink = \(board, origin\) => `\$\{origin\}\/practice\/\?ranked=\$\{encodeURIComponent\(board\)\}`;/.test(share);
  chk(m, "the link is today's Daily in its language, and nothing else: no seed, no words, no handle");
}

console.log("\n## G. The rules in the code");
{
  const boot = read("src/assets/js/pages/ranked-run.js");
  chk(/if \(spec\.daily && !stopped && r && !r\.failed\) \{/.test(boot) && /import\("\.\.\/share\/daily-share\.js"\)/.test(boot) && /place\.also\(made\.item\)/.test(boot), "only a finished Daily has the picture among its ways to share, and only it loads the code");
  const share = read("src/assets/js/share/daily-share.js");
  const pic = read("src/assets/js/share/daily-picture.js");
  chk(!/\bfetch\(|sendBeacon|XMLHttpRequest|gt-api/.test(share + pic.replace(/fetch[^\n]*\n/g, (s) => (/url\(\/assets\/fonts\/og\//.test(s) ? "" : s))), "nothing about the picture is sent to this site");
  chk(/nav\.share && nav\.canShare && nav\.canShare\(\{ files: \[file\] \}\)/.test(share) && /await nav\.share\(\{ files: \[file\], title: model\.title, url: link \}\)/.test(share) && /openSheet\(/.test(share), "Share is the device's own share with the picture and the link, else the sheet (56.2)");
  chk(/Copy picture and link/.test(share) && /Save picture/.test(share) && /Copy link only/.test(share) && /The picture shows your speed, your accuracy, and the blocks\. It has no name and none of the words\./.test(share), "the sheet's three rows and what it says");
  chk(/icon\("image"\)/.test(share) && /icon\("copy"\)/.test(share) && /icon\("download"\)/.test(share), "its icons are our own, from util/icons.js");
}

if (B) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: B }).catch(() => {});
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
  await p.goto(`${B}/practice/?ranked=daily`, { waitUntil: "load" });
  const accounts = await p.evaluate(() => !!document.querySelector('meta[name="gt-api"]'));
  console.log(`\n  (a build with accounts ${accounts ? "on" : "off"})`);

  console.log("\n## H. The picture and Share, on a stand-in card");
  const got = await p.evaluate(async () => {
    /* No share of the device's own, so the sheet opens. */
    try { Object.defineProperty(navigator, "canShare", { value: undefined, configurable: true }); } catch {}
    const m = await import("/assets/js/share/daily-share.js");
    const host = document.createElement("section");
    host.id = "tt-results-standin";
    host.innerHTML = '<div class="ranked-result" id="standin-box"></div><div class="results__actions"></div>';
    document.body.append(host);
    const target = "the cat sat on the mat";
    const typed = target.split(""); typed[5] = "x";
    const out = m.paintDaily({ result: { target, typed, skippedSpans: [], accuracy: 95.5, wpm: 61 }, board: "daily", day: "2026-11-15", speed: "61 wpm" });
    const img = out && out.picture;
    const onCard = host.querySelectorAll("img, figure, #tt-daily-picture").length;
    await new Promise((ok) => { if (img.complete && img.naturalWidth) ok(); else { img.onload = ok; img.onerror = ok; setTimeout(ok, 8000); } });
    /* Sample the first two blocks: filled ink, then hollow paper. */
    const c = document.createElement("canvas"); c.width = 1080; c.height = 1080;
    const g = c.getContext("2d"); g.drawImage(img, 0, 0);
    const cells = (await import("/assets/js/share/daily-picture.js")).blockGrid(6);
    const px = (cell) => Array.from(g.getImageData(cell.x + cell.size / 2, cell.y + cell.size / 2, 1, 1).data.slice(0, 3));
    const btn = out.item, buttons = host.querySelectorAll("button").length;
    btn.pick();
    await new Promise((ok) => setTimeout(ok, 800));
    const sheet = document.getElementById("daily-share");
    const rows = sheet ? [...sheet.querySelectorAll(".glist__row")].map((r) => r.textContent.trim()) : [];
    const shown = sheet ? sheet.querySelector("#tt-daily-picture") : null;
    const inSheet = !!shown && shown === img && shown.checkVisibility() && shown.getBoundingClientRect().width > 0;
    const save = sheet && sheet.querySelector("#daily-share-save");
    sheet && sheet.querySelector("#daily-share-link").click();
    await new Promise((ok) => setTimeout(ok, 500));
    let clip = "";
    try { clip = await navigator.clipboard.readText(); } catch {}
    return {
      link: out && out.link, onCard, inSheet, w: img.naturalWidth, h: img.naturalHeight, alt: img.alt, first: px(cells[0]), second: px(cells[1]),
      button: btn.label, id: btn.id, closes: btn.closes, buttons, open: !!(sheet && sheet.open), rows,
      save: save ? [save.getAttribute("href").slice(0, 5), save.getAttribute("download")] : null,
      status: sheet ? sheet.querySelector("#daily-share-status").textContent : "", clip,
    };
  }).catch((e) => ({ error: String(e) }));
  const ink = (c) => c && c.every((v) => v < 60);
  const paper = (c) => c && c.every((v) => v > 200);
  chk(got.w === 1080 && got.h === 1080, "the picture is a 1080 square", JSON.stringify(got));
  chk(ink(got.first) && paper(got.second), "the first word's block is filled, the missed second word's hollow", JSON.stringify([got.first, got.second]));
  chk(got.alt === "Your daily run, November 15, 2026: 61 wpm, 95% accuracy, 5 of 6 words left right.", "its words for a reader", got.alt);
  chk(got.button === "Share the day's picture" && got.id === "tt-daily-share" && got.closes === true && got.buttons === 0, "the picture is a choice in the card's own Share, and the card gains no second button", JSON.stringify([got.button, got.id, got.closes, got.buttons]));
  chk(got.onCard === 0, "and not the picture: the card shows none (release 346)", String(got.onCard));
  chk(got.inSheet, "the sheet shows the picture being shared, with its words", JSON.stringify(got.inSheet));
  chk(got.open && JSON.stringify(got.rows) === JSON.stringify(["Copy picture and link", "Save picture", "Copy link only"]), "with no share of the device's own, Share opens the sheet of three", JSON.stringify(got.rows));
  chk(got.save && got.save[0] === "blob:" && got.save[1] === "guerillatype-daily-2026-11-15.png", "Save picture is the picture, named by its day", JSON.stringify(got.save));
  chk(got.link === `${B}/practice/?ranked=daily` && (got.clip === got.link || /could not be copied/.test(got.status)), "Copy link only copies today's Daily", JSON.stringify([got.link, got.clip, got.status]));
  if (got.clip === got.link) chk(got.status === "Copied the link.", "and says so", got.status);

  if (!accounts) {
    console.log("\n## I. Accounts off");
    await p.goto(`${B}/practice/?ranked=daily`, { waitUntil: "load" });
    await p.waitForTimeout(1200);
    const off = await p.evaluate(() => ({ panel: (document.getElementById("tt-ranked-title") || {}).textContent || "", pic: !!document.getElementById("tt-daily-picture") || !!document.getElementById("tt-daily-share") }));
    chk(/not available here/i.test(off.panel) && !off.pic, "the Daily is not in this build, and no picture or its Share shows", JSON.stringify(off));
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks H and I are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
