#!/usr/bin/env node
/* Dialogue mode (release 82; plans/boards.md, "Release 82, Dialogue
   mode"): passages of spoken lines from the library's books and short
   stories, a passage to a test.

   The node half reads the passages the build wrote (_site/data/dialogue/,
   scripts/lib/dialogue.mjs), or works them out from src/data when there
   is no build, and holds them to the rules:

     A. They come from the books of fiction on the site and the short
        stories only: never a speech, a play, a book of poems or songs,
        an essay or other nonfiction, nor a book held back.
     B. Each is the edition's own words: its paragraphs are the ones at
        its chapter and paragraph in its work, letter for letter, with
        their curly quotes and dashes; it has its quotation marks, open
        and closed, and every paragraph in it speaks.
     C. Each carries its work's title, author and slug, its chapter, and
        the reader's page that holds it.
     D. The lengths: every passage between the shortest and the longest
        (engine/dialogue.js), each of short, medium and long well
        filled, and no work over its share (PER_WORK).
     E. No chapter heading, footnote mark or markup in any passage, no
        character a keyboard does not type, and no word too long for a
        320 px phone's line.
     F. No passage twice: no id twice, no words twice, and each in the
        file its id names, the files of a size a phone fetches quickly.

   The browser half, with BASE_URL, on a computer and a phone:

     G. ?mode=dialogue runs one passage, in the Mode list beside Quote,
        with its lengths; the caption names the author and the work; it
        loads with no layout shift (check-practice-shift's measure).
     H. Typed to its end, the results card credits the work, with a link
        to the place in the reader, which opens at the passage; the run
        sets a dialogue best for its length.
     I. Next passage brings another, of the same length.
     J. The menu's Practice holds Dialogue, which opens the mode; the
        phone sheet lists it.

   Run: node scripts/check-dialogue.mjs
        BASE_URL=http://127.0.0.1:PORT node scripts/check-dialogue.mjs */

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { DIALOGUE_SHARDS, DIALOGUE_LENGTHS, DIALOGUE_MIN, DIALOGUE_MAX, dialogueShardOf, dialogueBucket, dialogueChars, dialogueHref } from "../src/assets/js/engine/dialogue.js";
import { buildDialogue, FICTION_GENRES, PER_WORK, WORD_MAX, cleanParagraph } from "./lib/dialogue.mjs";
import { bookFacts } from "./lib/book-facts.mjs";
import { pageStarts, pageOf } from "../src/assets/js/engine/book-structure.js";
import { typedOk } from "../src/assets/js/util/typeset.js";
import { keyFor } from "../src/assets/js/engine/plain-keys.js";
/* What a person types for a passage: the plain key for each character
   (engine/plain-keys.js): " for a curly quote, - for a dash. */
const keysFor = (s) => [...s].map((c) => keyFor(c, true)).join("");

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const imp = async (p) => (await import(pathToFileURL(path.resolve(p)).href)).default;
const drafts = await imp("src/_data/bookDrafts.js");
const meta = await imp("src/_data/bookMeta.js");

/* ── The passages ── */
const OUT = path.resolve("_site/data/dialogue");
let passages = [];
let files = null;
if (fs.existsSync(OUT)) {
  files = fs.readdirSync(OUT).filter((f) => f.endsWith(".json")).sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
  for (const f of files) {
    const list = JSON.parse(fs.readFileSync(path.join(OUT, f), "utf8"));
    for (const x of list) passages.push({ ...x, _file: parseInt(f, 10) });
  }
  console.log(`The build's passages: ${passages.length} in ${files.length} files`);
} else {
  console.log("No build (_site/data/dialogue): working the passages out from src/data");
  passages = buildDialogue({ drafts, meta }).passages.map((x) => ({ ...x, _file: dialogueShardOf(x.id) }));
}

const readWork = (() => {
  const cache = new Map();
  return (kind, slug) => {
    const k = `${kind}:${slug}`;
    if (!cache.has(k)) {
      const f = path.resolve("src/data", kind === "story" ? "stories" : "books", `${slug}.json`);
      let w = null;
      try { w = JSON.parse(fs.readFileSync(f, "utf8")); } catch {}
      cache.set(k, w);
    }
    return cache.get(k);
  };
})();

console.log("\nA. Only books of fiction and short stories");
{
  const bad = [];
  const elsewhere = ["speeches", "plays", "songs"].map((d) => path.resolve("src/data", d));
  for (const x of passages) {
    if (x.kind !== "book" && x.kind !== "story") { bad.push(`${x.id}: kind ${x.kind}`); continue; }
    const w = readWork(x.kind, x.slug);
    if (!w) { bad.push(`${x.id}: no ${x.kind} ${x.slug}`); continue; }
    if (x.kind === "book") {
      if (Object.hasOwn(drafts, x.slug)) bad.push(`${x.id}: a book held back`);
      const g = bookFacts(w, meta[x.slug]).genre;
      if (!FICTION_GENRES.has(g)) bad.push(`${x.id}: a book of ${g}`);
    }
    if (elsewhere.some((d) => fs.existsSync(path.join(d, `${x.slug}.json`)))) bad.push(`${x.id}: a speech, play or song has this slug`);
  }
  chk(passages.length > 1000 && bad.length === 0, "every passage is from a book of fiction on the site or a short story", bad.length ? bad.slice(0, 4).join("; ") : `${passages.length} passages`);
  const works = new Set(passages.map((x) => `${x.kind}:${x.slug}`));
  const stories = new Set(passages.filter((x) => x.kind === "story").map((x) => x.slug));
  chk(works.size > 500 && stories.size > 100, "spread across the library", `${works.size} works, ${stories.size} of them stories`);
}

console.log("\nB and C. The edition's own words, with their source");
{
  const notSame = [], noMarks = [], silent = [], noSource = [], badPage = [];
  for (const x of passages) {
    if (!(typeof x.title === "string" && x.title && typeof x.author === "string" && x.author && typeof x.slug === "string" && /^[a-z0-9-]+$/.test(x.slug)
      && Number.isInteger(x.ch) && x.ch >= 0 && Number.isInteger(x.p) && x.p >= 0 && Number.isInteger(x.page) && x.page >= 0 && typeof x.chapter === "string")) { noSource.push(x.id); continue; }
    const w = readWork(x.kind, x.slug);
    const c = w && w.chapters && w.chapters[x.ch];
    const paras = c ? c.paragraphs.map((p) => String(p.text || "")) : [];
    if (!Array.isArray(x.text) || !x.text.length || x.text.some((t, i) => paras[x.p + i] !== t)) { notSame.push(x.id); continue; }
    if (w.title !== x.title || w.author !== x.author || String(c.title || "") !== x.chapter) noSource.push(`${x.id} (names)`);
    if (pageOf(pageStarts(paras), x.p) !== x.page) badPage.push(x.id);
    const all = x.text.join(" ");
    const opens = (all.match(/“/g) || []).length, closes = (all.match(/”/g) || []).length;
    if (!opens || !closes || !/”[^“]*$/.test(all)) noMarks.push(x.id);
    if (x.text.some((t) => !/[“”]/.test(t))) silent.push(x.id);
  }
  chk(notSame.length === 0, "B. every passage is its work's paragraphs, letter for letter, at its chapter and paragraph", notSame.slice(0, 4).join(", "));
  chk(noMarks.length === 0, "B. every passage has its quotation marks, and ends with a speech closed", noMarks.slice(0, 4).join(", "));
  chk(silent.length === 0, "B. every paragraph of a passage holds speech", silent.slice(0, 4).join(", "));
  const curly = passages.filter((x) => x.text.join(" ").includes("’")).length;
  chk(curly > passages.length / 4, "B. the edition's curly apostrophes and quotes are kept", `${curly} passages with ’`);
  chk(noSource.length === 0, "C. every passage names its work's title, author and slug, and its chapter", noSource.slice(0, 4).join(", "));
  chk(badPage.length === 0, "C. and the reader's page that holds it", badPage.slice(0, 4).join(", "));
  const hrefs = passages.slice(0, 50).map(dialogueHref);
  chk(hrefs.every((h) => /^\/(library|stories)\/[a-z0-9-]+\/#ch=\d+&page=\d+$/.test(h)), "C. the link to the place is its work's page at that chapter and page", hrefs[0]);
}

console.log("\nD. The lengths");
{
  const by = Object.fromEntries(DIALOGUE_LENGTHS.map((b) => [b, 0]));
  const out = [];
  for (const x of passages) {
    const n = dialogueChars(x.text);
    if (n < DIALOGUE_MIN || n > DIALOGUE_MAX) out.push(`${x.id} ${n}`);
    by[dialogueBucket(x.text)]++;
  }
  chk(out.length === 0, `every passage is ${DIALOGUE_MIN} to ${DIALOGUE_MAX} characters`, out.slice(0, 4).join(", "));
  chk(DIALOGUE_LENGTHS.every((b) => by[b] >= 500), "short, medium and long each have hundreds of passages", JSON.stringify(by));
  const perWork = new Map();
  for (const x of passages) {
    const k = `${x.kind}:${x.slug}:${dialogueBucket(x.text)}`;
    perWork.set(k, (perWork.get(k) || 0) + 1);
  }
  const over = [...perWork].filter(([k, n]) => n > PER_WORK[k.split(":")[2]]);
  chk(over.length === 0, "no work gives more than its share of a length", over.slice(0, 3).map(([k, n]) => `${k} ${n}`).join(", "));
}

console.log("\nE. Clean");
{
  const heading = passages.filter((x) => x.text.some((t) => /^\s*[“‘]?\s*(chapter|book|part|volume|section|canto)\s+[\divxlc]+\b/i.test(t)));
  const marks = passages.filter((x) => x.text.some((t) => /[[\]{}<>|_*#\\†‡§¹²³"]|\p{L}\d/u.test(t)));
  const typed = passages.filter((x) => x.text.some((t) => !typedOk(t) || /\n/.test(t)));
  const unclean = passages.filter((x) => x.text.some((t) => !cleanParagraph(t)));
  const long = passages.filter((x) => x.text.some((t) => t.split(" ").some((w) => [...w].length > WORD_MAX)));
  chk(long.length === 0, `no word over ${WORD_MAX} characters, so every line fits a 320 px phone`, long.slice(0, 3).map((x) => x.id).join(", "));
  chk(heading.length === 0, "no chapter heading", heading.slice(0, 3).map((x) => x.id).join(", "));
  chk(marks.length === 0, "no footnote mark, markup or straight double quote", marks.slice(0, 3).map((x) => x.id).join(", "));
  chk(typed.length === 0, "every character is typed with a key (util/typeset.js, typedOk), and no line of verse", typed.slice(0, 3).map((x) => x.id).join(", "));
  chk(unclean.length === 0, "every paragraph passes the extraction's own rule", unclean.slice(0, 3).map((x) => x.id).join(", "));
}

console.log("\nF. No duplicates, and the files");
{
  const ids = passages.map((x) => x.id);
  chk(new Set(ids).size === ids.length, "no id twice", ids.length - new Set(ids).size);
  const key = (x) => x.text.join(" ").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const keys = passages.map(key);
  chk(new Set(keys).size === keys.length, "no passage's words twice", keys.length - new Set(keys).size);
  const firsts = new Map();
  let overlap = 0;
  for (const x of passages) {
    for (let i = 0; i < x.text.length; i++) {
      const k = `${x.kind}:${x.slug}:${x.ch}:${x.p + i}`;
      if (firsts.has(k)) overlap++;
      firsts.set(k, x.id);
    }
  }
  chk(overlap === 0, "no two passages share a paragraph", overlap);
  chk(passages.every((x) => x._file === dialogueShardOf(x.id)), "each passage is in the file its id names (engine/dialogue.js)");
  if (files) {
    chk(files.length === DIALOGUE_SHARDS && files.every((f, i) => f === `${i}.json`), `${DIALOGUE_SHARDS} files, 0.json to ${DIALOGUE_SHARDS - 1}.json, and nothing else`, files.length);
    const sizes = files.map((f) => fs.statSync(path.join(OUT, f)).size);
    const total = sizes.reduce((a, b) => a + b, 0);
    chk(Math.max(...sizes) < 160 * 1024, "no file over 160 KB, so a test fetches one small file", `largest ${Math.round(Math.max(...sizes) / 1024)} KB, ${(total / 1e6).toFixed(2)} MB in all`);
  }
}

if (process.env.BASE_URL) await browserHalf(process.env.BASE_URL.replace(/\/$/, ""));
else console.log("\n(BASE_URL not set: the browser half is skipped)");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

async function browserHalf(B) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const DESK = { viewport: { width: 1440, height: 900 } };
  const PHONE = {
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2,
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  };
  const OBSERVE = () => {
    window.__ls = [];
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__ls.push({ v: e.value, input: e.hadRecentInput }); }).observe({ type: "layout-shift", buffered: true }); } catch {}
  };
  const shift = (p) => p.evaluate(() => (window.__ls || []).filter((e) => !e.input).reduce((n, e) => n + e.v, 0));
  const ready = (p) => p.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector("#tt-text .tt-char"), null, { timeout: 30000 });
  const targetOf = (p) => p.evaluate(() => { const t = window.__tt.target; return Array.isArray(t) ? t.join(" ") : String(t); });

  for (const [vpName, vp] of [["computer", DESK], ["phone", PHONE]]) {
    console.log(`\nG to J. On a ${vpName}`);
    const ctx = await browser.newContext(vp);
    await ctx.addInitScript(OBSERVE);
    const p = await ctx.newPage();
    const errs = [];
    p.on("pageerror", (e) => errs.push(String(e).slice(0, 200)));
    /* A failed request is not a page error: with accounts on and no account
       service running here, its requests are refused. */
    p.on("console", (m) => { if (m.type() === "error" && !/^Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 200)); });
    await p.goto(B + "/practice/?mode=dialogue&dialogue=medium", { waitUntil: "load" });
    await ready(p);
    await p.waitForTimeout(vpName === "phone" ? 2500 : 1200);
    const g = await p.evaluate(() => {
      const bar = document.getElementById("tt-mode-bar");
      const modes = [...bar.querySelectorAll("#tt-mode-panel [data-mode-row][data-test]")].map((b) => b.dataset.modeRow);
      const lens = [...bar.querySelectorAll("[data-dialogue]")].map((b) => b.dataset.dialogue);
      const cap = document.getElementById("tt-caption");
      return {
        mode: window.__tt.mode, modes, lens,
        checked: (bar.querySelector('#tt-mode-panel [data-mode-row][aria-current="true"]') || {}).dataset?.modeRow,
        len: (bar.querySelector('[data-dialogue][aria-checked="true"]') || {}).dataset?.dialogue,
        caption: cap && !cap.hidden ? [...cap.children].map((s) => s.textContent.replace(/\s+/g, " ").trim()).join(" / ") : "",
        kind: document.getElementById("tt-text").dataset.kind,
        summary: document.getElementById("tt-mode-summary-text").textContent.trim(),
      };
    });
    const text = await targetOf(p);
    chk(g.mode === "dialogue" && g.checked === "dialogue" && g.len === "medium" && g.kind === "dialogue", `G. ${vpName}: ?mode=dialogue runs a dialogue test, medium checked`, JSON.stringify(g));
    chk(g.modes.indexOf("dialogue") === g.modes.indexOf("quote") + 1 && JSON.stringify(g.lens) === JSON.stringify(["short", "medium", "long", "any"]), `G. ${vpName}: Dialogue sits beside Quote, with short, medium, long and any`, `${g.modes.join(" ")} / ${g.lens.join(" ")}`);
    chk(/[“”]/.test(text) && dialogueChars([text]) >= DIALOGUE_MIN && dialogueBucket([text]) === "medium", `G. ${vpName}: one passage of medium length, with its quotation marks`, text.slice(0, 80));
    chk(/^[^/]+ \/ from \S/.test(g.caption), `G. ${vpName}: the caption names the author and the work`, g.caption);
    chk(g.summary === "Dialogue · medium", `G. ${vpName}: the phone button names it`, g.summary);
    const ls = await shift(p);
    chk(ls < 0.01, `G. ${vpName}: loading shifts less than 0.01`, ls.toFixed(4));

    // H. Typed to its end.
    if (vpName === "phone") await p.tap("#tt-text").catch(() => {});
    else await p.click("#tt-text").catch(() => {});
    /* Under 285 wpm (typing-engine.js marks a faster run suspect, and a
       suspect run sets no best). */
    await p.keyboard.type(keysFor(text), { delay: 60 });
    await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 90000 });
    await p.waitForTimeout(800);
    const h = await p.evaluate(async () => {
      const row = document.querySelector("#results-source-row .results__row-body");
      const a = row && row.querySelector("a[data-dialogue-link]");
      const next = [...document.querySelectorAll("#tt-results button, #tt-results a")].find((b) => /^\s*Next passage/.test(b.textContent));
      const me = (await import("/assets/js/profiles.js")).getActive() || {};
      return {
        source: row ? row.textContent.replace(/\s+/g, " ").trim() : "",
        href: a ? a.getAttribute("href") : "",
        next: next ? (next.querySelector(".results__btn-label, span") || next).textContent.replace(/\s+/g, " ").trim() : "",
        best: Object.keys(me.testBests || {}).filter((k) => k.startsWith("dialogue:")),
      };
    });
    chk(/^From .+\. Read it in the (book|story)$/.test(h.source), `H. ${vpName}: the card's Source row credits the work`, h.source);
    chk(/^\/(library|stories)\/[a-z0-9-]+\/#ch=\d+&page=\d+$/.test(h.href), `H. ${vpName}: and links to its place in the reader`, h.href);
    chk(h.best.length === 1 && /^dialogue:medium\|-\|-\|/.test(h.best[0]), `H. ${vpName}: the run sets a best for a medium dialogue`, JSON.stringify(h.best));
    if (vpName === "computer" && h.href) {
      const r = await ctx.newPage();
      await r.goto(B + h.href, { waitUntil: "load" });
      /* The passage's first paragraph, from the data (the engine holds the
         text as one string). */
      const typed = passages.find((x) => x.text.join(" ") === text);
      const first = typed ? typed.text[0] : text.slice(0, 20);
      const shown = await r.waitForFunction((f) => document.body.innerText.includes(f), first, { timeout: 15000 }).then(() => true).catch(() => false);
      chk(!!typed && shown, "H. the reader opens at the passage", first);
      await r.close();
    }

    // I. Next passage.
    chk(/^Next passage/.test(h.next), `I. ${vpName}: the card's next action is Next passage`, h.next);
    await p.evaluate(() => {
      const b = [...document.querySelectorAll("#tt-results button, #tt-results a")].find((x) => /Next passage/.test(x.textContent));
      if (b) b.click();
    });
    await p.waitForFunction((t) => {
      const x = window.__tt && window.__tt.target;
      const s = Array.isArray(x) ? x.join(" ") : String(x || "");
      return s && s !== t && document.querySelector("#tt-text .tt-char");
    }, text, { timeout: 15000 }).catch(() => {});
    const again = await targetOf(p);
    chk(again !== text && /[“”]/.test(again) && dialogueBucket([again]) === "medium" && await p.evaluate(() => window.__tt.mode) === "dialogue", `I. ${vpName}: Next passage brings another medium passage`, again.slice(0, 60));

    // J. The phone sheet and the menu.
    if (vpName === "phone") {
      await p.tap("#tt-mode-summary");
      await p.waitForTimeout(500);
      const inSheet = await p.evaluate(() => !!document.querySelector('#tt-mode-sheet[open] [data-mode-row="dialogue"]'));
      chk(inSheet, "J. phone: the sheet lists Dialogue");
      await p.keyboard.press("Escape").catch(() => {});
    } else {
      await p.goto(B + "/menu/practice/", { waitUntil: "load" });
      const row = await p.evaluate(() => { const a = [...document.querySelectorAll("a")].find((x) => x.textContent.trim().startsWith("Dialogue")); return a ? a.getAttribute("href") : ""; });
      chk(row === "/practice/?mode=dialogue", "J. the menu's Practice page holds Dialogue, which opens the mode", row);
    }
    chk(errs.length === 0, `${vpName}: no page errors`, errs.join(" | "));
    await ctx.close();
  }
  await browser.close();
}
