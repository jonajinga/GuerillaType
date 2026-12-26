#!/usr/bin/env node
/* Dialogue mode (release 82; every exchange since release 266,
   plans/dialogue.md, DL1): passages of spoken lines from the library's
   books and short stories, a passage to a test. The build stores where
   each exchange lies (scripts/lib/dialogue.mjs); the words come from the
   chapter files the reader serves. scripts/check-dialogue-finder.mjs
   holds the finder to its hand-marked sample, the locations to real
   paragraphs, the fair pick and the old ids.

   The node half reads the build's locations (_site/data/dialogue/), or
   works them out from src/data when there is no build, reads every
   passage's words from its work, and holds them to the rules:

     A. They come from the books of fiction on the site and the short
        stories only: never a speech, a play, a book of poems or songs,
        an essay or other nonfiction, nor a book held back.
     B. Each is the edition's own words: every paragraph in it speaks,
        with its quotation marks (or, where an edition prints speech so,
        the dash before it), and an exchange ends with a speech closed
        (a part of a long one may break between the sentences of a
        speech).
     C. Each carries its work's title, author and slug, its chapter, and
        the reader's page that holds it.
     D. The lengths: every passage between the shortest and the longest
        (engine/dialogue.js), each of short, medium and long well
        filled; a long exchange kept whole, in parts.
     E. Untidy text is kept (the owner, December 1, 2026), but every
        character has a plain key, there is no line of verse, and no word
        is too long for a 320 px phone's line.
     F. No passage twice: no id twice, no paragraph in two passages, no
        exchange's words twice, and the files of a size a phone fetches
        quickly.

   The browser half, with BASE_URL, on a computer and a phone:

     G. ?mode=dialogue runs one passage, in the Mode list beside Quote,
        with its lengths; the caption names the author and the work; it
        loads with no layout shift (check-practice-shift's measure).
     H. Typed to its end, the results card credits the work, with a link
        to the place in the reader, which opens at the passage; the run
        sets a dialogue best for its length.
     I. Next passage brings another, of the same length; a part of a
        long exchange offers its next part instead.
     J. The menu's Practice and Library pages hold Dialogue, which opens
        the dialogue page (release 267); the mode stays on the mode bar,
        and the phone sheet lists it.

   Run: node scripts/check-dialogue.mjs
        BASE_URL=http://127.0.0.1:PORT node scripts/check-dialogue.mjs */

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { DIALOGUE_SHARDS, DIALOGUE_LENGTHS, DIALOGUE_MIN, DIALOGUE_MAX, dialogueShardOf, dialogueBucket, dialogueChars, dialogueHref, dialogueTokens, dialogueIdOf, dialoguePieces } from "../src/assets/js/engine/dialogue.js";
import { buildDialogue, dialogueFiles, FICTION_GENRES, WORD_MAX, cleanParagraph, workStyle, quoteShape } from "./lib/dialogue.mjs";
import { bookFacts } from "./lib/book-facts.mjs";
import { pageStarts, pageOf } from "../src/assets/js/engine/book-structure.js";
import { keyFor } from "../src/assets/js/engine/plain-keys.js";
/* What a person types for a passage: the plain key for each character
   (engine/plain-keys.js): " for a curly quote, - for a dash. */
const keysFor = (s) => [...s].map((c) => keyFor(c, true)).join("");

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const imp = async (p) => (await import(pathToFileURL(path.resolve(p)).href)).default;
const drafts = await imp("src/_data/bookDrafts.js");
const meta = await imp("src/_data/bookMeta.js");

/* ── The locations ── */
const OUT = path.resolve("_site/data/dialogue");
let shards, built = false;
if (fs.existsSync(path.join(OUT, "index.json"))) {
  built = true;
  shards = Array.from({ length: DIALOGUE_SHARDS }, (_, n) => JSON.parse(fs.readFileSync(path.join(OUT, `${n}.json`), "utf8")));
  console.log("The build's locations (_site/data/dialogue)");
} else {
  console.log("No build (_site/data/dialogue): working the locations out from src/data");
  shards = dialogueFiles(buildDialogue({ drafts, meta }).works).shards;
}
const works = shards.flatMap((s, n) => (s.works || []).map((w) => ({ ...w, _file: n })));

const readWork = (kind, slug) => {
  const f = path.resolve("src/data", kind === "story" ? "stories" : "books", `${slug}.json`);
  try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return null; }
};

const bad = { kind: [], notSame: [], noMarks: [], silent: [], noSource: [], badPage: [], length: [], heading: [], marks: [], typed: [], unclean: [], long: [], overlap: [], dupId: [], dupWords: [] };
const by = Object.fromEntries(DIALOGUE_LENGTHS.map((b) => [b, 0]));
let passages = 0, curly = 0, parted = 0;
const noMarkStarts = new Set();
const storySlugs = new Set();
const ids = new Set(), words = new Set();
const hrefs = [];
const elsewhere = ["speeches", "plays", "songs"].map((d) => path.resolve("src/data", d));
for (const w of works) {
  const kind = w.k;
  const book = readWork(kind, w.s);
  if (!book || (kind !== "book" && kind !== "story")) { bad.kind.push(`${w.s}: no ${kind}`); continue; }
  if (kind === "book") {
    if (Object.hasOwn(drafts, w.s)) bad.kind.push(`${w.s}: a book held back`);
    const g = bookFacts(book, meta[w.s]).genre;
    if (!FICTION_GENRES.has(g)) bad.kind.push(`${w.s}: a book of ${g}`);
  } else storySlugs.add(w.s);
  if (elsewhere.some((d) => fs.existsSync(path.join(d, `${w.s}.json`)))) bad.kind.push(`${w.s}: a speech, play or song has this slug`);
  if (!(typeof w.t === "string" && w.t && typeof w.a === "string" && w.a && /^[a-z0-9-]+$/.test(w.s)) || book.title !== w.t || book.author !== w.a) bad.noSource.push(w.s);
  const wstyle = workStyle(book), dash = wstyle === "dash";
  const starts = new Map();
  const used = new Set();
  for (const t of dialogueTokens(w)) {
    passages++;
    const id = dialogueIdOf(w.s, t);
    if (ids.has(id)) bad.dupId.push(id);
    ids.add(id);
    const c = book.chapters[t.c];
    const paras = c ? c.paragraphs.map((p) => String(p.text || "")) : [];
    let text = paras.slice(t.p, t.p + t.n);
    if (!c || text.length !== t.n) { bad.notSame.push(id); continue; }
    /* A piece of a paragraph too long for one test (dialoguePieces). */
    if (t.k != null) text = [dialoguePieces(text[0])[t.k] || ""];
    if (!starts.has(t.c)) starts.set(t.c, pageStarts(paras));
    const page = pageOf(starts.get(t.c), t.p);
    if (!Number.isInteger(page) || page < 0) bad.badPage.push(id);
    if (hrefs.length < 50) hrefs.push(dialogueHref({ kind, slug: w.s, ch: t.c, page }));
    for (let k = t.p; k < t.p + t.n; k++) { const key = `${t.c}:${k}${t.k != null ? `:${t.k}` : ""}`; if (used.has(key)) bad.overlap.push(id); used.add(key); }
    if (t.part > 1) parted++;
    if (t.part === 1) {
      const key = text.join(" ").toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 400);
      if (words.has(key)) bad.dupWords.push(id);
      words.add(key);
    }
    const all = text.join(" ");
    if (/’/.test(all)) curly++;
    /* A part of a long speech or paragraph (release 266) carries on a speech
       opened before it, so it may hold no mark of its own: the passages
       with none, which the page may pick, are listed here, and G reads
       the one the page picks against them. */
    if (!/[“”‘]|(?:^|\s)[―—–]/.test(all)) noMarkStarts.add(all.slice(0, 80));
    const style = wstyle;
    const whole = paras.slice(t.p, t.p + t.n);
    /* An exchange ends with a speech closed, or, where the chapter or a
       paragraph that cannot be typed cuts it off, with a full sentence. */
    const last = whole[whole.length - 1];
    const endsOpen = t.part === t.parts && t.k == null && quoteShape(last, style).runsOn && !/[.!?][”’]?$/.test(last);
    if (t.k == null && (dash ? !text.every((x) => /^[―—–]/.test(x)) : (t.part === 1 && !/[“‘]/.test(text[0])) || endsOpen)) bad.noMarks.push(id);
    /* A paragraph of a long speech may be printed without marks; the
       speech it carries on is in the passage or the part before. */
    if (!dash && t.k == null && t.part === 1 && !/[“”‘’]/.test(text[text.length - 1]) && !quoteShape(text[text.length - 1], style, true).runsOn) bad.silent.push(id);
    const n = dialogueChars(text);
    if ((t.parts === 1 && n < DIALOGUE_MIN) || (n > DIALOGUE_MAX && !(t.k != null && dialoguePieces(text[0]).length === 1)) || dialogueBucket(text) !== t.b) bad.length.push(`${id} ${n}`);
    by[t.b]++;
    if (whole.some((x) => /\n/.test(x))) bad.typed.push(id);
    if (whole.some((x) => !cleanParagraph(x))) bad.unclean.push(id);
    if (text.some((x) => x.split(" ").some((y) => [...y].length > WORD_MAX))) bad.long.push(id);
  }
}

console.log("\nA. Only books of fiction and short stories");
chk(passages > 100000 && bad.kind.length === 0, "every passage is from a book of fiction on the site or a short story", bad.kind.length ? bad.kind.slice(0, 4).join("; ") : `${passages} passages`);
chk(works.length > 1000 && storySlugs.size > 300, "spread across the library", `${works.length} works, ${storySlugs.size} of them stories`);

console.log("\nB and C. The edition's own words, with their source");
chk(bad.notSame.length === 0, "B. every passage's paragraphs are in its work, at its chapter and paragraph", bad.notSame.slice(0, 4).join(", "));
chk(bad.noMarks.length === 0, "B. every conversation opens on a quotation mark (or a dash) and ends with a speech closed, or with a full sentence where the chapter or an untypable paragraph cuts it off", bad.noMarks.slice(0, 4).join(", "));
chk(bad.silent.length === 0, "B. every passage ends on speech (a paragraph of a long speech may be printed without marks)", bad.silent.slice(0, 4).join(", "));
chk(curly > passages / 4, "B. the edition's curly apostrophes and quotes are kept", `${curly} passages with ’`);
chk(bad.noSource.length === 0, "C. every work names its title, author and slug, as its book does", bad.noSource.slice(0, 4).join(", "));
chk(bad.badPage.length === 0, "C. and the reader's page that holds each passage", bad.badPage.slice(0, 4).join(", "));
chk(hrefs.every((h) => /^\/(library|stories)\/[a-z0-9-]+\/#ch=\d+&page=\d+$/.test(h)), "C. the link to the place is its work's page at that chapter and page", hrefs[0]);

console.log("\nD. The lengths");
chk(bad.length.length === 0, `every passage is ${DIALOGUE_MIN} to ${DIALOGUE_MAX} characters, of the length stored (a piece of a long paragraph is cut only at sentence ends)`, bad.length.slice(0, 4).join(", "));
chk(DIALOGUE_LENGTHS.every((b) => by[b] >= 10000), "short, medium and long each have thousands of passages", JSON.stringify(by));
chk(parted > 1000, "a long exchange is kept whole, offered in parts", `${parted} later parts`);

console.log("\nE. Clean");
chk(bad.long.length === 0, `no word over ${WORD_MAX} characters, so every line fits a 320 px phone`, bad.long.slice(0, 3).join(", "));
chk(bad.typed.length === 0, "no line of verse", bad.typed.slice(0, 3).join(", "));
chk(bad.unclean.length === 0, "every character has a plain key (engine/plain-keys.js), and every paragraph passes the finder's own tests", bad.unclean.slice(0, 3).join(", "));

console.log("\nF. No duplicates, and the files");
chk(bad.dupId.length === 0, "no id twice", bad.dupId.slice(0, 3).join(", "));
chk(bad.overlap.length === 0, "no two passages share a paragraph", bad.overlap.slice(0, 3).join(", "));
chk(bad.dupWords.length === 0, "no exchange's words twice", bad.dupWords.slice(0, 3).join(", "));
chk(works.every((w) => w._file === dialogueShardOf(w.s)), "each work is in the file its slug names (engine/dialogue.js)");
if (built) {
  const files = fs.readdirSync(OUT).filter((f) => f.endsWith(".json"));
  chk(files.length === DIALOGUE_SHARDS + 1 && files.includes("index.json"), `${DIALOGUE_SHARDS} files and index.json, and nothing else`, files.length);
  const sizes = files.map((f) => fs.statSync(path.join(OUT, f)).size);
  const total = sizes.reduce((a, b) => a + b, 0);
  chk(Math.max(...sizes) < 160 * 1024, "no file over 160 KB, so a test fetches one small file", `largest ${Math.round(Math.max(...sizes) / 1024)} KB, ${(total / 1e6).toFixed(2)} MB in all`);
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
    chk((/[“”‘]|(?:^|\s)[―—–]/.test(text) || noMarkStarts.has(text.slice(0, 80))) && dialogueChars([text]) >= DIALOGUE_MIN && dialogueBucket([text]) === "medium", `G. ${vpName}: one passage of medium length, with its quotation marks (double or single curly, or the dash an edition prints speech with), or a part that carries on a speech opened before it`, text.slice(0, 80));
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
      const row = document.querySelector("#results-source-row");
      const a = row && row.querySelector("a[data-dialogue-link]");
      const next = [...document.querySelectorAll("#tt-results button, #tt-results a")].find((b) => /^\s*Next (passage|part)/.test(b.textContent));
      const me = (await import("/assets/js/profiles.js")).getActive() || {};
      return {
        source: row ? row.textContent.replace(/\s+/g, " ").trim() : "",
        href: a ? a.getAttribute("href") : "",
        next: next ? (next.querySelector(".results__btn-label, span") || next).textContent.replace(/\s+/g, " ").trim() : "",
        best: Object.keys(me.testBests || {}).filter((k) => k.startsWith("dialogue:")),
      };
    });
    chk(/^From .+\.( Part \d+ of \d+\.)? Read it in the (book|story)$/.test(h.source), `H. ${vpName}: the card's Source row credits the work`, h.source);
    chk(/^\/(library|stories)\/[a-z0-9-]+\/#ch=\d+&page=\d+$/.test(h.href), `H. ${vpName}: and links to its place in the reader`, h.href);
    chk(h.best.length === 1 && /^dialogue:medium\|-\|-\|/.test(h.best[0]), `H. ${vpName}: the run sets a best for a medium dialogue`, JSON.stringify(h.best));
    if (vpName === "computer" && h.href) {
      const r = await ctx.newPage();
      await r.goto(B + h.href, { waitUntil: "load" });
      /* The passage's opening words. A short first speech leaves room for
         the next one, which stands in a paragraph of its own. The reader
         sets "..." as one ellipsis (readingForm, util/typeset.js), where the
         test has three keys to press: the same words, so read as such. */
      const first = text.slice(0, 40);
      const shown = await r.waitForFunction((f) => document.body.innerText.replace(/\u2060/g, "").replace(/\u2026/g, "...").replace(/\s+/g, " ").includes(f), first, { timeout: 15000 }).then(() => true).catch(() => false);
      chk(shown, "H. the reader opens at the passage", first);
      await r.close();
    }

    // I. Next passage.
    /* A part of a long exchange offers its next part instead (release 266). */
    const isPart = /^Next part/.test(h.next);
    chk(/^Next (passage|part)/.test(h.next), `I. ${vpName}: the card's next action is Next passage, or Next part in a long exchange`, h.next);
    await p.evaluate(() => {
      const b = [...document.querySelectorAll("#tt-results button, #tt-results a")].find((x) => /Next (passage|part)/.test(x.textContent));
      if (b) b.click();
    });
    await p.waitForFunction((t) => {
      const x = window.__tt && window.__tt.target;
      const s = Array.isArray(x) ? x.join(" ") : String(x || "");
      return s && s !== t && document.querySelector("#tt-text .tt-char");
    }, text, { timeout: 15000 }).catch(() => {});
    const again = await targetOf(p);
    /* The middle of one long speech may hold no mark of its own, as in G. */
    chk(again !== text && (/[“”‘]|(?:^|\s)[―—–]/.test(again) || noMarkStarts.has(again.slice(0, 80))) && (isPart || dialogueBucket([again]) === "medium") && await p.evaluate(() => window.__tt.mode) === "dialogue", `I. ${vpName}: ${isPart ? "Next part brings the exchange's next part" : "Next passage brings another medium passage"}`, again.slice(0, 60));

    // J. The phone sheet and the menu.
    if (vpName === "phone") {
      await p.tap("#tt-mode-summary");
      await p.waitForTimeout(500);
      const inSheet = await p.evaluate(() => !!document.querySelector('#tt-mode-sheet[open] [data-mode-row="dialogue"]'));
      chk(inSheet, "J. phone: the sheet lists Dialogue");
      await p.keyboard.press("Escape").catch(() => {});
    } else {
      const rows = [];
      for (const m of ["/menu/practice/all/", "/menu/library/all/"]) { /* release 433: the Everything pages */
        await p.goto(B + m, { waitUntil: "load" });
        rows.push(await p.evaluate(() => { const a = [...document.querySelectorAll("main a")].find((x) => x.textContent.trim().startsWith("Dialogue")); return a ? a.getAttribute("href") : ""; }));
      }
      chk(rows.every((r) => r === "/dialogue/"), "J. the menu's Practice and Library pages hold Dialogue, which opens the dialogue page (release 267)", rows.join(" "));
    }
    chk(errs.length === 0, `${vpName}: no page errors`, errs.join(" | "));
    await ctx.close();
  }
  await browser.close();
}
