#!/usr/bin/env node
/* Read mode (the owner's request of 2 November 2026): a reader for the
   library's texts, Read on the practice page, and a read mark kept
   apart from the typed one.

   In node, always:
     A. The read mark in sync (sync/merge.js), held to the fold's laws
        as scripts/check-sync-merge.mjs holds the rest: idempotent,
        commutative, convergent; the later place wins, a read mark from
        either device stays, a reset (one text or a kind) travels and is
        applied to each side first, a read after the reset survives it,
        damaged records are dropped, an empty field is left out, the
        backup file (mergeSnapshot) carries it, and reconcile counts it
        as something a person did. The reader's text size stays on the
        device.
     B. The reader's paragraphs (reader/doc.js) start where the practice
        page's cut (engine/resume-spot.js, sliceTarget) starts: every
        stanza of every poem, every paragraph of every parable and of a
        book's chapter, and locate() finds each start again.

   Against a built site (BASE_URL):
     C. The reader opens from each kind of item page and from a book's
        page, with the whole text and the right headings.
     D. It keeps the place and restores it after a reload; a book keeps
        its chapter.
     E. Reaching the end marks the text read, never typed: no run, no
        typed mark, no XP, no achievement. The item's page and its list
        show the read mark and not the typed one, the eraser takes it
        off, and Clear all marks says it clears read marks and does.
     F. No "Type from here" beside the paragraphs (the owner's request
        of 7 November 2026): one Type this poem (book...) at the top,
        which types from the paragraph being read (a poem's stanza, a
        book's paragraph on a later page), drawn so before the page's
        script and typed so by it.
     G. Read on the practice page: before a run it shows the text from
        the cursor, with that word marked, and switching back types from
        the very spot; after a run ended early it opens where the run
        stopped and switching back types from there; a stanza read alone
        there, then Type this poem, types from that stanza.
     H. While a run is going Read is unavailable (aria-disabled) and
        pressing it leaves the run alone.
     I. Nothing moves: the button is there from the first paint, the
        page loads without a layout shift, and pressing Read moves
        neither the bar, the button nor the title.
     J. Keyboard and screen reader: a real button with aria-pressed,
        reached with Tab and pressed with Enter; focus goes to the
        paragraph with the cursor and back to the text on Escape; links
        and marks are named.
     K. At 320 px: the reader page and Read on the practice page fit the
        width, and the bar's buttons fit, during a run too.
     L. The text size is one setting (Settings, Reading), kept on the
        device; the reader has no size buttons and no Print (the owner's
        request of 8 November 2026).
     M. One paragraph alone: chosen by a click or Enter, with Previous
        and Next paragraph, the arrow keys, J and K, on into the chapters
        either side; Whole chapter back at that paragraph; the address,
        the place and the read mark follow; told to a screen reader;
        only a thin line of how far through the chapter above it, no
        title, byline, chapter name or count (the owner's request of 8
        November 2026), and Escape back to the whole chapter; fits 320 px.
     M2. One press, one paragraph (the owner's report of 8 November
        2026, the arrow keys pressed twice to move on): with smooth
        scrolling on, on the reader page and in Read on the practice
        page, the first press after opening, after a click on a
        paragraph, after Enter, after Previous and Next pressed with the
        mouse, after Whole chapter and back, in Zen, quick presses and
        presses across a chapter's end each move exactly one paragraph,
        and focus never stays on a hidden paragraph.
     N. Zen reading: its button and Z hide everything of the site but
        the text, keep the theme, the size and the background picture,
        say so to a screen reader, and Escape or the X in the corner
        leaves. The X (named Leave Zen) shows as Zen begins, goes on a
        scroll down and comes back on a scroll up or a focus, fading only
        without reduced motion and moving nothing. Kept on this device
        and drawn so from the first paint, without a layout shift; on
        the practice page too.
     O. No cursor in read mode (the owner's report of 8 November 2026):
        for a book, a poem and a quote, at full speed and with the
        computer slowed six times, Read pressed at once, toggled, and
        pressed after a run: in no frame is the typing cursor, the pace
        cursor or a line beside the place mark drawn, nor is focus in a
        field; the very start of a text has no place mark.
     P. No typing control while reading (the owner's report of 8
        November 2026, a song read in Zen on a phone with three of the
        test bar's buttons over Zen's X): at 390 x 844 and 1280 x 800,
        with and without Zen, for a book, a quote and a song, no control
        of the typing test shows while the text is read (only the way
        back and Read, and in Zen nothing of the bar), nothing overlaps
        Zen's X, the reader's own controls stay, and Read again brings
        the bar back exactly as it was.

   Usage: node scripts/check-read-mode.mjs            (A and B)
          BASE_URL=http://127.0.0.1:8775 node scripts/check-read-mode.mjs */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { mergeRemote, mergeSnapshot, toBlob, comparable, DEVICE_PREFERENCES } from "../src/assets/js/sync/merge.js";
import { isEmptyProfile, lastActivity } from "../src/assets/js/sync/reconcile.js";
import { sliceTarget } from "../src/assets/js/engine/resume-spot.js";
import { itemDoc, itemTarget, chapterParas, locate } from "../src/assets/js/reader/doc.js";
import { pageStarts } from "../src/assets/js/engine/book-structure.js";
import { confirmOk } from "./lib/confirm-ok.mjs";

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 260) : ""}`);
}
const clone = (x) => JSON.parse(JSON.stringify(x));
/* Equal as data: objects compared whatever the order of their keys. */
const canon = (v) => (Array.isArray(v) ? v.map(canon) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])])) : v);
const same = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));

/* ---------------------------------------------------------------- A */
console.log("\nA. the read mark in sync");
function blank(id = "11111111-2222-4333-8444-555555555555") {
  return {
    version: 7, id, name: "Default", createdAt: "2026-01-01T00:00:00.000Z",
    settings: {}, preferences: {}, lifetime: { sessions: 0, chars: 0, correctChars: 0, totalMs: 0, bestTestWpm: 0, bestTestAcc: 0, streakDays: 0, lastDay: null },
    perKey: {}, perBigram: {}, perTrigram: {}, perFinger: {}, perCharDetail: {}, missedWords: {}, missedWordsPeak: 0,
    sessions: [], daily: {}, hourly: {}, achievements: [], testBests: {}, challengeBests: {}, lessonBests: {}, lessonResults: [],
    sessionsByLesson: {}, bookProgress: {}, corpusProgress: {}, gameStats: { rounds: 0, totalCaught: 0, highScore: 0, bestStreak: 0, byMode: {} }, collections: [],
  };
}
const dev = (id, reading, resets) => { const p = blank(); if (reading) p.reading = reading; if (resets) p.resets = resets; return { id, p }; };
const up = (d) => clone(toBlob(d.p, d.id, "2026-06-01T00:00:00.000Z"));
const fold = (d, blobs) => { d.p = mergeRemote(d.p, blobs, { deviceId: d.id, now: Date.parse("2026-06-01T00:00:00Z") }); return d; };
const T = (n) => `2026-03-0${n}T10:00:00.000Z`;

{
  const a = dev("devA", { "poem:p1": { at: T(2), para: 3 }, "quote:q1": { at: T(1), done: T(1) } });
  const b = dev("devB", { "poem:p1": { at: T(3), para: 5 }, "book:emma": { at: T(4), ch: 2, para: 7, sig: "abc", done: T(4) } });
  chk(same(up(a).reading, a.p.reading), "toBlob carries profile.reading as it is");
  fold(a, [up(b)]); fold(b, [up(a)]);
  chk(same(a.p.reading["poem:p1"], { at: T(3), para: 5 }), "the later place wins", JSON.stringify(a.p.reading["poem:p1"]));
  chk(!!a.p.reading["quote:q1"].done && !!b.p.reading["quote:q1"].done && !!a.p.reading["book:emma"].done, "a read mark from either device is on both");
  chk(same(comparable(a.p).reading, comparable(b.p).reading), "the two devices agree (convergent)");
  const once = clone(a.p); fold(a, [up(b)]); fold(a, [up(b)]);
  chk(same(once, a.p), "folding again changes nothing (idempotent)");
  const c1 = fold(dev("devC"), [up(a), up(b)]), c2 = fold(dev("devC"), [up(b), up(a)]);
  chk(same(c1.p.reading, c2.p.reading), "the order the blobs come in does not matter (commutative)");

  /* The later place, and the earlier device's read mark: done stays,
     and is never later than at. */
  const x = dev("devX", { "parable:p9": { at: T(2), para: 1, done: T(2) } });
  const y = dev("devY", { "parable:p9": { at: T(5), para: 0 } });
  fold(y, [up(x)]);
  chk(same(y.p.reading["parable:p9"], { at: T(5), para: 0, done: T(2) }), "a newer place keeps the older read mark", JSON.stringify(y.p.reading["parable:p9"]));

  /* Resets travel. */
  const r1 = dev("devR1", { "poem:p1": { at: T(2), para: 2, done: T(2) }, "poem:p2": { at: T(2), done: T(2) }, "idiom:i1": { at: T(2), done: T(2) } });
  const r2 = dev("devR2", {}, { "read:poem:p1": T(3) });
  fold(r1, [up(r2)]);
  chk(!r1.p.reading["poem:p1"] && !!r1.p.reading["poem:p2"], "a reset of one text drops its record from before it, and only that one");
  const r3 = dev("devR3", {}, { "read:poem": T(3) });
  fold(r1, [up(r3)]);
  chk(!r1.p.reading["poem:p2"] && !!r1.p.reading["idiom:i1"], "a reset of a kind drops that kind's records, and only those");
  const r4 = dev("devR4", { "poem:p1": { at: T(5), para: 1, done: T(5) } });
  fold(r1, [up(r4)]);
  chk(!!(r1.p.reading["poem:p1"] && r1.p.reading["poem:p1"].done === T(5)), "a text read after the reset is read");
  const r5 = dev("devR5", { "book:emma": { at: T(6), ch: 1, para: 4, done: T(2) } }, { "read:book:emma": T(4) });
  fold(r5, []);
  const r6 = fold(dev("devR6"), [up(r5)]);
  chk(same(r6.p.reading["book:emma"], { at: T(6), ch: 1, para: 4 }), "a place from after a reset stays, its read mark from before it goes", JSON.stringify(r6.p.reading["book:emma"]));

  /* Damaged records. */
  const bad = dev("devBad", { "poem:ok": { at: T(1), para: 1 }, "nope:x": { at: T(1) }, "poem:noat": { para: 1 }, "poem:later": { at: T(1), done: T(4) }, "poem:neg": { at: T(1), para: -2 }, "quote:<b>": { at: T(1) } });
  const d1 = fold(dev("devD"), [up(bad)]);
  const keys = Object.keys(d1.p.reading || {}).sort();
  chk(same(keys, ["poem:later", "poem:neg", "poem:ok"]) && !("done" in d1.p.reading["poem:later"]) && !("para" in d1.p.reading["poem:neg"]),
    "a damaged blob puts nothing odd in: unknown kinds, no time, a read mark later than its place, a bad paragraph", JSON.stringify(d1.p.reading));

  /* Nothing read, nothing written. */
  const e1 = fold(dev("devE"), [up(dev("devF"))]);
  chk(!("reading" in e1.p), "a profile that has read nothing gets no reading field from a fold");

  /* The backup file. */
  const local = blank(), file = blank();
  file.reading = { "quote:q7": { at: T(2), done: T(2) } };
  const merged = mergeSnapshot(local, file, { now: Date.parse("2026-06-01T00:00:00Z") });
  chk(!!(merged.reading && merged.reading["quote:q7"] && merged.reading["quote:q7"].done), "importing a backup file brings its read marks in");

  /* Reconcile: reading is something a person did. */
  const rp = blank(); rp.reading = { "poem:p1": { at: T(8), para: 2 } };
  chk(isEmptyProfile(blank()) && !isEmptyProfile(rp), "a profile with a place or a read mark is not empty, so sync never throws it away");
  chk(lastActivity(rp) === T(8), "and its latest reading counts as its latest activity", lastActivity(rp));
  chk(DEVICE_PREFERENCES.includes("readerSize"), "the reader's text size stays on the device, like the typing text's size");
}

/* ---------------------------------------------------------------- B */
console.log("\nB. the reader's paragraphs start where the practice page cuts");
{
  const poems = JSON.parse(readFileSync(resolve("src/data/poetry.json"), "utf8"));
  const parables = JSON.parse(readFileSync(resolve("src/data/parables.json"), "utf8"));
  const quotes = JSON.parse(readFileSync(resolve("src/data/quotes.json"), "utf8"));
  const check = (kind, items) => {
    let n = 0; const bad = [];
    for (const it of items) {
      const t = itemTarget(kind, it);
      const doc = itemDoc(kind, it);
      const lines = doc.paras.flatMap((p) => p.parts.map((x) => x.text));
      const whole = Array.isArray(t) ? t : [t];
      if (kind === "poem" && !same(lines, whole)) { bad.push([it.id, "lines"]); continue; }
      doc.paras.forEach((p, i) => {
        n++;
        const first = p.parts[0];
        const cut = first.start > 0 ? sliceTarget(t, first.start) : { target: t };
        const head = Array.isArray(cut.target) ? cut.target[0] : cut.target;
        if (!String(head).startsWith(first.text.trimStart().slice(0, 30))) bad.push([it.id, i, String(head).slice(0, 30), first.text.slice(0, 30)]);
        const at = locate(doc.paras, first.start);
        if (at.para !== i || at.part !== 0) bad.push([it.id, i, "locate", JSON.stringify(at)]);
      });
    }
    return { n, bad };
  };
  const po = check("poem", poems);
  chk(po.n > poems.length && po.bad.length === 0, `every stanza of the ${poems.length} poems (${po.n}) starts where the cut starts, and locate finds it`, JSON.stringify(po.bad.slice(0, 3)));
  const pa = check("parable", parables);
  chk(pa.n >= parables.length && pa.bad.length === 0, `every paragraph of the ${parables.length} parables (${pa.n}) too, the moral included`, JSON.stringify(pa.bad.slice(0, 3)));
  /* A quote is one paragraph, or one per line when it is verse
     (plans/copy.md, Typography: verse keeps its lines in quotes too). */
  const some = quotes.slice(0, 50);
  const want = some.reduce((n, q) => n + (/\n/.test(q.text) ? q.text.split("\n").filter((l) => l.trim()).length : 1), 0);
  const qu = check("quote", some);
  chk(qu.n === want && qu.bad.length === 0, "a quote is one paragraph, or a line of verse each, from the start", `${qu.n} of ${want}; ${JSON.stringify(qu.bad.slice(0, 2))}`);
  const withMoral = parables.find((p) => p.moral);
  const md = itemDoc("parable", withMoral);
  chk(md.paras.length >= 2 && md.paras[md.paras.length - 1].cls === "moral", "a parable's moral is its last paragraph, marked as the moral");
  /* The reader is a reading view: a moral that is not the text's own
     edition's says whose it is in the byline, as on the parable's page
     (the typing screen leaves it to the results card; check-layouts). */
  const lentMoral = parables.find((p) => p.moralSource);
  /* A fable no edition gives a moral has none (the owner, 8 November
     2026): one paragraph, and a byline that says nothing of a moral. */
  const noMoral = parables.find((p) => !p.moral);
  const ownMoral = parables.find((p) => p.moral && !p.moralSource);
  const bl = (p) => (p ? itemDoc("parable", p).byline : "");
  chk(!!lentMoral && bl(lentMoral).endsWith(` · Moral from ${lentMoral.moralSource}`)
    && !!ownMoral && !/Moral/.test(bl(ownMoral)) && !!noMoral && !/Moral/.test(bl(noMoral)),
    "the reader's byline credits a borrowed moral, and says nothing of the text's own or of none", JSON.stringify([bl(lentMoral), bl(ownMoral), bl(noMoral)]));
  const nd = noMoral ? itemDoc("parable", noMoral) : { paras: [] };
  chk(nd.paras.length >= 1 && nd.paras.every((x) => x.cls !== "moral"), "a parable with no moral is its story alone, with no paragraph marked as a moral", `${nd.paras.length} paragraphs`);
  const index = JSON.parse(readFileSync(resolve("_site/data/books/alice-in-wonderland/index.json"), "utf8"));
  // A book in one part carries it in its outline (scripts/lib/book-parts.mjs).
  const part = index.chapters[0].part === 0 && index.text ? index.text : JSON.parse(readFileSync(resolve(`_site/data/books/alice-in-wonderland/${index.chapters[0].part}.json`), "utf8"));
  const texts = part.chapters[0 - part.first].map((x) => (typeof x === "string" ? x : x.text));
  const cp = chapterParas(texts, "alice-in-wonderland");
  const badBook = [];
  // A library book's pages are cut by length (engine/book-structure.js pageStarts).
  const starts = pageStarts(texts);
  cp.forEach((p) => {
    const page = texts.slice(starts[p.page], starts[p.page + 1]);
    const cut = p.parts[0].start > 0 ? sliceTarget(page, p.parts[0].start) : { target: page };
    if (cut.target[0] !== p.parts[0].text.trimStart()) badBook.push(p.idx);
  });
  chk(cp.length === index.chapters[0].n && badBook.length === 0, `each of a chapter's ${cp.length} paragraphs starts on its page where the cut does`, badBook.slice(0, 5).join(","));
}

/* ------------------------------------------------------------ browser */
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B) {
  console.log("\nBASE_URL is not set: the browser sections (C to L) need a built site served locally.");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const errs = [];
async function newPage(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", reducedMotion: "reduce", ...opts });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 200)));
  return p;
}
const p = await newPage();
const prof = () => p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive());
const reading = async () => (await prof()).reading || {};
const ready = async (pg = p) => {
  await pg.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
  await pg.waitForFunction(() => window.__tt && window.__tt.target && window.__tt.target.length > 0, null, { timeout: 15000 });
};
const target = (pg = p) => pg.evaluate(() => window.__tt.target);
const firstNonSpace = (t, o) => { while (o < t.length && /\s/.test(t[o])) o++; return o; };
const readerText = (pg = p) => pg.evaluate(() => [...document.querySelectorAll(".reader__para")].map((el) => [...el.querySelectorAll(".reader__p, .reader__line")].map((x) => x.textContent).join("\n")));
await p.goto(B + "/privacy/", { waitUntil: "load" });
await p.evaluate(() => localStorage.clear());

const poems = JSON.parse(readFileSync(resolve("_site/data/poetry.json"), "utf8"));
const poem = poems.find((x) => x.id === "p-dickinson-hope-is-thing-with-feathers") || poems[0];
const longPoem = poems.find((x) => x.id === "p-blake-tyger") || poems.find((x) => x.text.split(/\n\s*\n/).length >= 4);
const ITEMS = [
  ["quote", "q-emerson-friend", "/quotes/"],
  ["idiom", "id-bucket", "/idioms/"],
  ["parable", "p-aesop-tortoise", "/parables/"],
  ["poem", poem.id, "/poetry/"],
];
const files = { quote: "quotes", idiom: "idioms", parable: "parables", poem: "poetry" };

/* ---------------------------------------------------------------- C */
console.log("\nC. the reader opens from each kind of item page and from a book's page");
for (const [kind, id, dir] of ITEMS) {
  /* A quote has no page of its own (notes/quotes.md): its row on the
     list opens it ready to type (plans/quiet.md, section 7, answer 4),
     and the row's Read opens it in the reader. */
  const words = kind === "quote" ? JSON.parse(readFileSync(resolve("_site/data/quotes.json"), "utf8")).find((x) => x.id === id).text.split(/\s+/).slice(0, 6).join(" ") : "";
  await p.goto(B + (kind === "quote" ? `${dir}?q=${encodeURIComponent(words)}` : dir + id + "/"), { waitUntil: "load" });
  /* A row of the list is drawn when it is first shown
     (pages/quotes-boot.js), so the quote is found by its words. */
  const link = kind === "quote" ? await p.waitForSelector(`#quotes-list .lib-item[data-id="${id}"] .lib-item__type`, { state: "attached", timeout: 15000 }).catch(() => null) : await p.$("#corpus-read-link");
  if (kind === "quote") chk(!!link && (await link.getAttribute("href")) === `/read/?quote=${id}`, "quote: its row's Read on the list opens it in the reader");
  else chk(!!link && (await link.textContent()).trim() === "Read" && /[?&]zen=1/.test(await link.getAttribute("href")), `${kind}: its page has a Read link, named Read, that opens the reader in Zen`);
  if (kind === "quote") await p.goto(B + `/read/?quote=${id}`, { waitUntil: "load" });
  // Read is beside Type this, as wide as it (the owner's request of 22 November 2026).
  else await Promise.all([p.waitForURL(/\/read\/\?/), link.click()]);
  await p.waitForSelector(".reader__para", { timeout: 10000 });
  const item = JSON.parse(readFileSync(resolve(`_site/data/${files[kind]}.json`), "utf8")).find((x) => x.id === id);
  const t = itemTarget(kind, item);
  const shown = await readerText();
  const want = Array.isArray(t) ? t.join("\n") : t;
  chk(shown.join("\n").replace(/\s+/g, " ").trim() === want.replace(/\s+/g, " ").trim(), `${kind}: the reader shows the whole text`, JSON.stringify(shown).slice(0, 120));
  const h1 = await p.evaluate(() => { const h = document.querySelectorAll("h1"); return { n: h.length, text: h[0] && h[0].textContent.trim(), sr: !!(h[0] && h[0].classList.contains("visually-hidden")) }; });
  const titled = kind === "poem" || kind === "parable";
  chk(h1.n === 1 && (titled ? h1.text === item.title && !h1.sr : h1.sr && h1.text.length > 3), `${kind}: one h1, ${titled ? "its title" : "for a screen reader"}`, JSON.stringify(h1));
  if (kind === "poem") chk((await p.$$eval(".reader__stanza", (e) => e.length)) === item.text.split(/\n[ \t]*\n+/).filter((s) => s.trim()).length, "poem: one block per stanza");
  /* The list, as it is with no remembered search (release 284: ?fresh=1). */
  const backHref = await p.evaluate(() => document.getElementById("reader-back").getAttribute("href"));
  chk(kind === "quote" ? backHref === dir + "?fresh=1" : backHref === dir + id + "/", `${kind}: the way back goes to ${kind === "quote" ? "the list, unfiltered" : "its page"}`, backHref);
  /* And a press reaches it, and More beside it (the owner, 24 November
     2026: the text's box rose over the way back and took its presses). */
  const hit = await p.evaluate(() => {
    /* Out of Zen, at the top of the page, where the way back shows. */
    const html = document.documentElement, zen = html.hasAttribute("data-zen");
    if (zen) html.removeAttribute("data-zen");
    window.scrollTo(0, 0);
    const at = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); const t = document.elementFromPoint(r.left + Math.min(12, r.width / 2), r.top + r.height / 2); return !!t && el.contains(t); };
    const out = { back: at(document.getElementById("reader-back")), more: at(document.querySelector(".reader__more-wrap button")) };
    if (zen) html.setAttribute("data-zen", "");
    return out;
  });
  chk(hit.back && hit.more, `${kind}: a press reaches the way back, and More`, JSON.stringify(hit));
  const typeBtn = await p.evaluate(() => ({ from: document.querySelectorAll(".reader__from").length, said: /Type from here/.test(document.querySelector(".reader").textContent), type: ((document.querySelector(".reader__menu .reader__type") || {}).textContent || "").trim() }));
  chk(typeBtn.from === 0 && !typeBtn.said && typeBtn.type === `Type this ${kind}`, `${kind}: no Type from here anywhere; Type this ${kind} in More`, JSON.stringify(typeBtn));
}
const slug = "alice-in-wonderland";
const bindex = JSON.parse(readFileSync(resolve(`_site/data/books/${slug}/index.json`), "utf8"));
await p.goto(B + `/library/${slug}/`, { waitUntil: "load" });
/* Read is beside Continue (the owner's answer of 14 November 2026). */
await Promise.all([p.waitForURL(/\/read\/\?book=/), p.click("#book-read-link")]);
await p.waitForSelector(".reader__para", { timeout: 10000 });
const zenRead = await p.evaluate(() => ({ zen: document.documentElement.hasAttribute("data-zen"), kept: localStorage.getItem("tt:reader-zen") }));
chk(zenRead.zen && zenRead.kept !== "1", "book: Read on its page opens the reader in Zen (the owner's request of 22 November 2026), without making Zen the reader's choice on this device", JSON.stringify(zenRead));
await p.keyboard.press("Escape");
const bk = await p.evaluate(() => ({ h1: (document.querySelector("h1") || {}).textContent, h2: (document.querySelector("h2.reader__chapter") || {}).textContent, n: document.querySelectorAll(".reader__para").length, select: !!document.querySelector(".reader__select") }));
chk(bk.h1 === bindex.title && bk.h2 === bindex.chapters[0].title && bk.n === bindex.chapters[0].n && bk.select, "book: h1 the title, h2 the chapter, every paragraph of the chapter, and a chapter list", JSON.stringify(bk));

/* ---------------------------------------------------------------- D */
console.log("\nD. the place is kept and restored");
await p.evaluate(() => { const el = document.querySelector('.reader__para[data-para="12"]'); el.scrollIntoView({ block: "start" }); });
await p.waitForTimeout(1200);
let r = (await reading())[`book:${slug}`];
chk(r && r.ch === 0 && r.para >= 11 && r.para <= 13 && !r.done, "scrolled to paragraph 12, the place is saved in profile.reading", JSON.stringify(r));
await p.goto(B + `/read/?book=${slug}`, { waitUntil: "load" });
await p.waitForSelector(".reader__para", { timeout: 10000 });
await p.waitForTimeout(400);
const top = await p.evaluate(() => { const hb = document.querySelector(".site-header").getBoundingClientRect().bottom; const els = [...document.querySelectorAll(".reader__para")]; const i = els.findIndex((e) => e.getBoundingClientRect().bottom > hb + 8); return i; });
chk(Math.abs(top - r.para) <= 1, "reloaded, the reader opens at that paragraph", `top ${top}, saved ${r.para}`);
await p.click(".reader__next");
await p.waitForFunction(() => document.querySelector(".reader__chapter").textContent && document.querySelectorAll(".reader__para").length > 0 && document.querySelector(".reader__count").textContent.startsWith("Chapter 2"), null, { timeout: 10000 });
await p.waitForTimeout(1200);
r = (await reading())[`book:${slug}`];
chk(r && r.ch === 1 && r.sig, "Next chapter: the place moves to chapter 2, with the book's fingerprint", JSON.stringify(r));
chk(new URL(p.url()).searchParams.get("ch") === "1", "and the address names the chapter");
await p.goto(B + `/read/?book=${slug}`, { waitUntil: "load" });
await p.waitForSelector(".reader__para", { timeout: 10000 });
chk((await p.$eval(".reader__chapter", (e) => e.textContent)) === bindex.chapters[1].title, "reloaded, the book opens at its chapter");

/* ---------------------------------------------------------------- E */
console.log("\nE. the end marks the text read, never typed");
const before = await prof();
await p.goto(B + `/read/?poem=${longPoem.id}`, { waitUntil: "load" });
await p.waitForSelector(".reader__para", { timeout: 10000 });
await p.evaluate(() => scrollTo(0, 0));
await p.waitForTimeout(300);
chk(!((await reading())[`poem:${longPoem.id}`] || {}).done || (await p.evaluate(() => document.querySelector(".reader__end").getBoundingClientRect().top < innerHeight)), "not marked read before its end is reached (or the end is already on screen)");
await p.evaluate(() => document.querySelector(".reader__end").scrollIntoView({ block: "end" }));
await p.waitForTimeout(1500);
const after = await prof();
const rr = (after.reading || {})[`poem:${longPoem.id}`];
chk(!!(rr && rr.done), "its end on the screen for a second: marked read", JSON.stringify(rr));
chk(!((after.corpusProgress || {}).poem || {})[longPoem.id], "and not marked typed");
chk((after.sessions || []).length === (before.sessions || []).length && JSON.stringify(after.skill || null) === JSON.stringify(before.skill || null) && same(after.achievements || [], before.achievements || []) && same(after.testBests || {}, before.testBests || {}),
  "no run, no XP, no achievement, no best");
chk(await p.evaluate(() => !document.querySelector(".reader__done").hidden), "the reader says it was read to the end");
await p.goto(B + `/poetry/${longPoem.id}/`, { waitUntil: "load" });
chk(await p.evaluate(() => !document.getElementById("corpus-read").hidden && document.getElementById("corpus-done").hidden), "its page shows the read mark, not the typed one");
await p.goto(B + "/poetry/", { waitUntil: "load" });
await p.waitForFunction(() => /read/.test((document.getElementById("corpus-count") || {}).textContent || ""), null, { timeout: 8000 }).catch(() => {});
const row = await p.evaluate((id) => { const el = document.querySelector(`.lib-item[data-id="${id}"]`); return { read: !!el.querySelector(".lib-item__mark--read[role=img][aria-label=Read]"), typed: !!el.querySelector(".lib-item__mark--done") }; }, longPoem.id);
chk(row.read && !row.typed, "the poetry list shows an open book on its row, named Read, and no typed tick", JSON.stringify(row));
chk(/\b1 read\b/.test(await p.$eval("#corpus-count", (e) => e.textContent)), "and counts it", await p.$eval("#corpus-count", (e) => e.textContent));
await p.goto(B + `/poetry/${longPoem.id}/`, { waitUntil: "load" });
await p.click("#corpus-more");
await p.click("#corpus-read-clear");
await p.waitForTimeout(200);
chk(!(await reading())[`poem:${longPoem.id}`] && !!((await prof()).resets || {})[`read:poem:${longPoem.id}`] && await p.evaluate(() => document.activeElement && document.activeElement.id === "corpus-more"),
  "Clear the read mark, in More, takes the mark off, leaves a reset note for sync, and puts focus on More, where Read is");
/* Clear all marks says it clears read marks, and does. */
await p.evaluate(async (id) => { const { markRead } = await import("/assets/js/engine/reading.js"); markRead("poem", id); }, longPoem.id);
await p.goto(B + "/poetry/", { waitUntil: "load" });
/* Clear all marks is in the list's Filters sheet (plans/quiet.md,
   section 7, answer 4), which closes as the confirmation opens. */
await p.click("[data-lc-open]");
await p.waitForSelector("[data-lc-sheet][open] #corpus-clear-marks:not([hidden])", { timeout: 8000 });
await p.click("#corpus-clear-marks");
await p.waitForSelector("dialog[open], [role=dialog]:not([hidden])", { timeout: 5000 });
const msg = await p.evaluate(() => { const d = document.querySelector("dialog[open]") || document.querySelector("[role=dialog]:not([hidden])"); return d ? d.textContent : ""; });
chk(/read mark/.test(msg), "Clear all marks says it takes the read marks off", msg.replace(/\s+/g, " ").slice(0, 160));
/* Clearing is for good, so the dialog asks for a typed word first. */
await confirmOk(p);
await p.waitForTimeout(300);
chk(!Object.keys(await reading()).some((k) => k.startsWith("poem:")) && !!((await prof()).resets || {})["read:poem"], "and does, with a reset note for the kind");
/* A book's Reset progress leaves the read mark, and says so. */
await p.evaluate(async (s) => { const { markRead } = await import("/assets/js/engine/reading.js"); markRead("book", s, { ch: 0, para: 0 }); }, slug);
await p.goto(B + `/library/${slug}/`, { waitUntil: "load" });
chk(await p.evaluate(() => !document.getElementById("book-read").hidden), "a book read to its end shows the read mark on its page");
await p.click("#book-details-open");
await p.click("#book-reset");
/* The details close as the question opens: one dialog at a time. */
await p.waitForSelector("dialog[open], [role=dialog]:not([hidden])", { timeout: 5000 });
chk(await p.evaluate(() => document.querySelectorAll("dialog[open]").length === 1 && !document.getElementById("book-details").open), "the details close before the question opens");
const bmsg = await p.evaluate(() => { const d = document.querySelector("dialog[open]") || document.querySelector("[role=dialog]:not([hidden])"); return d ? d.textContent : ""; });
chk(/read mark stay/.test(bmsg), "Reset progress says the read mark stays", bmsg.replace(/\s+/g, " ").slice(0, 160));
await p.evaluate(() => { const d = document.querySelector("dialog[open]") || document.querySelector("[role=dialog]:not([hidden])"); [...d.querySelectorAll("button")].find((x) => /Reset progress/.test(x.textContent)).click(); });
await p.waitForTimeout(300);
chk(!!((await reading())[`book:${slug}`] || {}).done, "and it does stay");
await p.goto(B + "/library/", { waitUntil: "load" });
/* The list is a hundred books to a page; searching finds the book wherever it is. */
await p.fill("#library-search", "alice's adventures");
await p.waitForFunction((s) => { const el = document.querySelector(`.library-row__progress[data-slug="${s}"]`); return !!(el && el.offsetParent); }, slug, { timeout: 10000 }).catch(() => {});
chk(await p.evaluate((s) => !!document.querySelector(`.library-row__progress[data-slug="${s}"] .library-row__read[aria-label=Read]`), slug), "the library list shows the book's read mark");

/* ---------------------------------------------------------------- F */
console.log("\nF. Type this poem (book) types from the paragraph being read");
await p.goto(B + `/read/?poem=${longPoem.id}`, { waitUntil: "load" });
await p.waitForSelector(".reader__para", { timeout: 10000 });
await p.evaluate(() => scrollTo(0, 0));
const top0 = await p.evaluate(() => document.querySelector(".reader__type").getAttribute("href"));
chk(!/[?&]at=/.test(top0) && /pid=/.test(top0), "at the top, Type this poem types it from the start", top0);
await p.click('.reader__para[data-para="1"]');
await p.waitForFunction(() => document.querySelector(".reader").dataset.view === "paragraph", null, { timeout: 5000 }).catch(() => {});
const stanza2 = await p.evaluate(() => { const a = document.querySelector(".reader__type"); return { href: a.getAttribute("href"), name: a.getAttribute("aria-label"), line: document.querySelectorAll(".reader__para")[1].querySelector(".reader__line").textContent }; });
chk(/at=\d+/.test(stanza2.href) && stanza2.name === "Type this poem, from stanza 2", "the second stanza read alone: Type this poem carries its spot, and says so", JSON.stringify(stanza2));
await p.goto(B + stanza2.href, { waitUntil: "domcontentloaded" });
const early = await p.waitForFunction(() => { const c = document.querySelectorAll("#tt-text .tt-char:not(.tt-char--before)"); return c.length ? [...c].slice(0, 20).map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join("") : null; }, null, { timeout: 15000 }).then((h) => h.jsonValue()).catch(() => "");
await ready();
let tg = await target();
chk(tg.startsWith(stanza2.line.trimStart()), "the practice page types from the stanza", tg.slice(0, 40));
chk(stanza2.line.trimStart().replace(/\s+/g, " ").startsWith(early.replace(/\s+/g, " ").slice(0, 15)), "and draws it so before its script runs", early);
chk(!new URL(p.url()).searchParams.has("at"), "the spot leaves the address once used");
chk(/Typing from the spot you chose/.test(await p.evaluate(() => (document.getElementById("toast") || {}).textContent || "")), "a note says so");
await p.evaluate(() => window.ttRestart());
await p.waitForFunction((n) => window.__tt && window.__tt.target && window.__tt.target.length > n, tg.length, { timeout: 10000 }).catch(() => {});
await ready();
chk((await target()).length > tg.length, "Restart types it from the top");
/* A book: the second paragraph of page 2, read alone from the address
   (pages are cut by length, engine/book-structure.js pageStarts). */
const aliceIndex = JSON.parse(readFileSync(resolve(`_site/data/books/${slug}/index.json`), "utf8"));
const second = aliceIndex.chapters[0].pages[1] + 1;
await p.goto(B + `/read/?book=${slug}&ch=0&p=${second}&view=paragraph`, { waitUntil: "load" });
await p.waitForFunction(() => document.querySelector(".reader") && document.querySelector(".reader").dataset.view === "paragraph" && document.querySelector(".reader__para.is-current"), null, { timeout: 10000 }).catch(() => {});
const p7 = await p.evaluate(() => ({ href: document.querySelector(".reader__type").getAttribute("href"), label: document.querySelector(".reader__type").textContent, text: document.querySelector(".reader__para.is-current .reader__p").textContent }));
const u7 = new URL(B + p7.href);
chk(p7.label === "Type this book" && u7.searchParams.get("page") === "1" && Number(u7.searchParams.get("at")) > 0, "Type this book, on the second paragraph of page 2 alone, types from page 2, part way in", p7.href);
await p.goto(B + p7.href, { waitUntil: "load" });
await ready();
tg = await target();
chk(Array.isArray(tg) ? tg[0] === p7.text : String(tg).startsWith(p7.text.slice(0, 40)), "the practice page types the book from that paragraph", JSON.stringify(tg).slice(0, 80));

/* ---------------------------------------------------------------- G */
console.log("\nG. Read on the practice page, both ways");
const pUrl = `/practice/?mode=poem&pid=${longPoem.id}&from=poem`;
await p.evaluate(async (id) => { const m = await import("/assets/js/profiles.js"); m.updateActive((q) => { if (q.resume) delete q.resume["poem:" + id]; return q; }); }, longPoem.id);
await p.goto(B + pUrl, { waitUntil: "load" });
await ready();
const full = await target();
const btnInfo = await p.evaluate(() => { const b = document.getElementById("tt-read-btn"); return { tag: b.tagName, pressed: b.getAttribute("aria-pressed"), hidden: getComputedStyle(b).display === "none" }; });
chk(btnInfo.tag === "BUTTON" && btnInfo.pressed === "false" && !btnInfo.hidden, "a poem's test has Read: a button, not pressed", JSON.stringify(btnInfo));
{
  const q = await newPage();
  await q.goto(B + "/practice/?mode=time&duration=30", { waitUntil: "load" });
  await ready(q);
  const none = await q.evaluate(() => getComputedStyle(document.getElementById("tt-read-btn")).display === "none");
  /* Release 193: the Mode button, then its row. */
  await q.click("#tt-mode-pick").catch(() => {});
  await q.click('#tt-mode-panel [data-mode-row="quote"]').catch(() => {});
  await q.waitForFunction(() => getComputedStyle(document.getElementById("tt-read-btn")).display !== "none", null, { timeout: 10000 }).catch(() => {});
  const shown = await q.evaluate(() => getComputedStyle(document.getElementById("tt-read-btn")).display !== "none");
  chk(none && shown, "a timed test has no Read; switching to a quote in the mode bar brings it", JSON.stringify({ none, shown }));
  await q.context().close();
}
/* Pressed while the page is still loading, Read opens once the text is
   there: before the script answers the button, in the moment it first
   does (a press then was lost, and check-swipe failed now and then for
   it), and once the text is drawn. */
for (const when of ["shown", "answered", "drawn"]) {
  const q = await newPage();
  await q.addInitScript((when) => {
    const t = setInterval(() => {
      const b = document.getElementById("tt-read-btn"), s = document.getElementById("tt-stage");
      if (!b || !s || !b.offsetParent) return;
      if (when === "answered" ? !window.ttReadReady : when === "drawn" && s.dataset.state !== "ready") return;
      clearInterval(t);
      b.click();
    }, 2);
  }, when);
  await q.goto(B + pUrl, { waitUntil: "load" });
  const opened = await q.waitForSelector("#tt-read .reader__para", { timeout: 10000 }).then(() => true, () => false);
  chk(opened, `Read pressed while the page loads (as soon as the ${when === "shown" ? "button shows" : when === "answered" ? "script answers it" : "text is drawn"}) opens the reader`);
  await q.context().close();
}
await p.click("#tt-read-btn");
await p.waitForSelector("#tt-read .reader__para", { timeout: 10000 });
/* More sits on the line of the text's title, and takes a press (the
   owner, 24 November 2026: "align the ... with the chapter name"). */
{
  const more = await p.evaluate(() => {
    const t = document.querySelector(".tt-head__title"), m = document.querySelector("#tt-read .reader__more-wrap button");
    if (!t || !m || !t.getClientRects().length || getComputedStyle(t.closest(".tt-head")).visibility === "hidden") return { skip: true };
    const tr = t.getBoundingClientRect(), mr = m.getBoundingClientRect();
    const hit = document.elementFromPoint(mr.left + mr.width / 2, mr.top + mr.height / 2);
    return { title: Math.round(tr.top + tr.height / 2), more: Math.round(mr.top + mr.height / 2), pressable: !!hit && m.contains(hit) };
  });
  chk(more.skip || (Math.abs(more.title - more.more) <= 2 && more.pressable), "Read: More sits on the title's line, and a press reaches it", JSON.stringify(more));
}
let st = await p.evaluate(() => ({ pressed: document.getElementById("tt-read-btn").getAttribute("aria-pressed"), stage: getComputedStyle(document.getElementById("tt-stage")).display, para: !!document.querySelector('#tt-read .reader__para[data-para="0"].is-here'), mark: !!document.querySelector("#tt-read .reader__here"), focus: document.activeElement && document.activeElement.classList.contains("is-here") }));
chk(st.pressed === "true" && st.stage === "none" && st.para && !st.mark && st.focus, "before a run: pressed, the text gone, focus on the first stanza, and no place marked at the very start (it looked like a cursor)", JSON.stringify(st));
await p.click("#tt-read-btn");
await p.waitForTimeout(200);
st = await p.evaluate(() => ({ pressed: document.getElementById("tt-read-btn").getAttribute("aria-pressed"), stage: getComputedStyle(document.getElementById("tt-stage")).display, state: document.getElementById("tt-stage").dataset.state, cursor: window.__tt.cursor, focus: document.activeElement && document.activeElement.id }));
chk(st.pressed === "false" && st.stage !== "none" && st.state === "ready" && st.cursor === 0 && same(await target(), full) && st.focus === "tt-input", "pressed again: the same text, cursor where it was, focus back in the text", JSON.stringify(st));
/* Type part way, end it, Read opens at the spot, back types from it. */
await p.click(".tt-stage").catch(() => {});
const N = Math.min(60, full.length - 20);
for (let i = 0; i < N; i++) await p.keyboard.type(full[i], { delay: 15 });
await p.keyboard.press("Escape");
await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 8000 });
await p.click("#tt-read-btn");
await p.waitForSelector("#tt-read .reader__here", { timeout: 10000 });
const hereText = await p.evaluate(() => { const h = document.querySelector("#tt-read .reader__here"); return h ? h.textContent.replace("Your place: ", "") : ""; });
const o = firstNonSpace(full, N);
chk(full.slice(o).startsWith(hereText) && hereText.length > 0, "after a run ended early, Read opens with the place where it stopped", JSON.stringify([hereText, full.slice(o, o + 12)]));
await p.click("#tt-read-btn");
await p.waitForTimeout(300);
chk(await target() === full.slice(o) && (await p.evaluate(() => document.getElementById("tt-stage").dataset.state)) === "ready", "and pressed again, the next run types from that very spot", JSON.stringify((await target()).slice(0, 20)));
/* The third stanza read alone in the practice page's reader, then Type
   this poem. */
await p.click("#tt-read-btn");
await p.waitForSelector("#tt-read .reader__para", { timeout: 10000 });
const third = await p.evaluate(() => document.querySelectorAll("#tt-read .reader__para")[2].querySelector(".reader__line").textContent);
chk(await p.evaluate(() => !document.querySelector("#tt-read .reader__from") && !/Type from here/.test(document.getElementById("tt-read").textContent)), "no Type from here in Read on the practice page either");
await p.click('#tt-read .reader__para[data-para="2"]');
await p.waitForFunction(() => document.querySelector("#tt-read .reader").dataset.view === "paragraph", null, { timeout: 5000 }).catch(() => {});
/* Type this poem is a row of More (the owner's request of 22 November 2026). */
await p.click("#tt-read .reader__more");
await p.click("#tt-read .reader__type");
await p.waitForFunction((t) => window.__tt && window.__tt.target && String(window.__tt.target).startsWith(t), third.trimStart().slice(0, 20), { timeout: 10000 }).catch(() => {});
st = await p.evaluate(() => ({ reading: document.querySelector(".practice-page").hasAttribute("data-reading"), pressed: document.getElementById("tt-read-btn").getAttribute("aria-pressed") }));
chk(String(await target()).startsWith(third.trimStart()) && !st.reading && st.pressed === "false", "the third stanza alone, then Type this poem: the reader closes and the test types from there", JSON.stringify(st));

/* ---------------------------------------------------------------- H */
console.log("\nH. while a run is going, Read waits");
await p.evaluate(() => window.ttRestart());
await ready();
await p.click(".tt-stage").catch(() => {});
const t2 = await target();
for (let i = 0; i < 5; i++) await p.keyboard.type(t2[i], { delay: 20 });
const during = await p.evaluate(() => ({ dis: document.getElementById("tt-read-btn").getAttribute("aria-disabled"), state: document.getElementById("tt-stage").dataset.state }));
chk(during.dis === "true" && during.state === "running", "from the first key, Read says it is unavailable (aria-disabled)", JSON.stringify(during));
await p.evaluate(() => document.getElementById("tt-read-btn").click());
await p.waitForTimeout(300);
const during2 = await p.evaluate(() => ({ reading: document.querySelector(".practice-page").hasAttribute("data-reading"), state: document.getElementById("tt-stage").dataset.state, cursor: window.__tt.cursor, toast: (document.getElementById("toast") || {}).textContent }));
chk(!during2.reading && during2.state === "running" && during2.cursor === 5 && /Read waits until the test ends/.test(during2.toast), "pressed then, the run goes on untouched and a note says why", JSON.stringify(during2));
await p.keyboard.press("Escape");
await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 8000 });
chk(!(await p.evaluate(() => document.getElementById("tt-read-btn").hasAttribute("aria-disabled"))), "once the run ends, Read is available again");

/* ---------------------------------------------------------------- I */
console.log("\nI. nothing moves");
/* Read must not move anything as it appears: it is in the first paint
   (the early script shows it, before any module), and no layout shift
   while the page loads names it, the buttons after it or the title row.
   (The load's other shifts, of the typing text as the fonts arrive and
   the page's script takes it over, are check-practice-shift's to hold;
   they are listed here for the record.) A browser under load can now
   and then paint a frame before the early scripts under the bar have
   run at all, and then the mode bar itself changes from the HTML's
   timed test to the one in the address; such a load says nothing about
   Read, and is tried again, up to three times. */
const OBS2 = () => { window.__ls = []; window.__lsSrc = []; window.__lsEarly = false; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__ls.push(e.value); for (const s of e.sources || []) { const n = s.node; if (!n || n.nodeType !== 1 || !n.closest) continue; if (n.id === "tt-mode-slot" || n.id === "tt-mode-bar" || n.id === "tt-bar") window.__lsEarly = true; if (n.closest("#tt-read-btn, #tt-restart, #tt-sound, .tt-head") || (n.querySelector && n.querySelector("#tt-read-btn"))) window.__lsSrc.push(n.id || n.className); } } }).observe({ type: "layout-shift", buffered: true }); } catch {} };
for (const [name, opts] of [["computer", { reducedMotion: "no-preference" }], ["phone", { reducedMotion: "no-preference", viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" }]]) {
  for (const url of [pUrl, `/practice/?book=${slug}&ch=0&page=0`, "/practice/?mode=quote&quote=id&qid=q-emerson-friend&from=quote"]) {
    let res = null, early = 0;
    for (let attempt = 0; attempt < 3; attempt++) {
      const q = await newPage(opts);
      await q.addInitScript(OBS2);
      await q.goto(B + url, { waitUntil: "domcontentloaded" });
      const shownEarly = await q.evaluate(() => { const b = document.getElementById("tt-read-btn"); return !!b && getComputedStyle(b).display !== "none" && document.documentElement.hasAttribute("data-read-text"); });
      await ready(q);
      await q.waitForTimeout(800);
      const r = await q.evaluate(() => ({ cls: (window.__ls || []).reduce((a, b) => a + b, 0), inBar: window.__lsSrc || [], early: window.__lsEarly }));
      res = { shownEarly, ...r };
      if (url === pUrl) {
        const box = () => q.evaluate(() => ["tt-read-btn", "tt-restart", "tt-bar"].map((id) => { const b = document.getElementById(id).getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width)]; }).concat([(() => { const h = document.querySelector(".tt-head"); const b = h ? h.getBoundingClientRect() : { x: 0, y: 0, width: 0 }; return [Math.round(b.x), Math.round(b.y), Math.round(b.width)]; })()]));
        const b1 = await box();
        await q.click("#tt-read-btn");
        await q.waitForSelector("#tt-read .reader__para", { timeout: 10000 });
        const b2 = await box();
        res.press = { same: same(b1, b2), b1, b2 };
      }
      await q.context().close();
      if (r.early) early++;
      if (!r.inBar.length || !r.early) break;
    }
    chk(res.shownEarly && res.inBar.length === 0, `${name}, ${url.split("?")[1].split("&")[0]}: Read is in the first paint, and nothing in the load moves it, the buttons beside it or the title`, `${res.inBar.join(",")} (all shifts of the load: ${res.cls.toFixed(4)}; loads painted before the early scripts: ${early})`);
    if (url === pUrl) chk(!!(res.press && res.press.same), `${name}: pressing Read moves neither the button, Restart, the bar nor the title`, JSON.stringify(res.press || {}));
  }
}

/* ---------------------------------------------------------------- J */
console.log("\nJ. keyboard and screen reader");
await p.goto(B + pUrl, { waitUntil: "load" });
await ready();
await p.evaluate(() => document.getElementById("tt-back-link").focus());
let reached = false;
for (let i = 0; i < 12 && !reached; i++) { await p.keyboard.press("Tab"); reached = await p.evaluate(() => document.activeElement && document.activeElement.id === "tt-read-btn"); }
chk(reached, "Tab reaches Read in the bar");
await p.keyboard.press("Enter");
await p.waitForSelector("#tt-read .reader__para", { timeout: 10000 });
const kb = await p.evaluate(() => ({ pressed: document.getElementById("tt-read-btn").getAttribute("aria-pressed"), focus: document.activeElement && document.activeElement.className, region: document.getElementById("tt-read").getAttribute("aria-label") }));
chk(kb.pressed === "true" && /reader__para/.test(kb.focus) && !!kb.region, "Enter presses it; focus goes to the paragraph with the cursor, in a named region", JSON.stringify(kb));
await p.keyboard.press("ArrowDown");
const down = await p.evaluate(() => ({ para: document.activeElement && document.activeElement.dataset.para, tab: [...document.querySelectorAll("#tt-read .reader__para")].filter((e) => e.tabIndex === 0).length, desc: document.activeElement && (document.getElementById(document.activeElement.getAttribute("aria-describedby")) || {}).textContent }));
chk(down.para === "1" && down.tab === 1 && /Press Enter to read this stanza alone/.test(down.desc || ""), "the down arrow moves to the next stanza; one stanza is in the Tab order; each says what Enter does", JSON.stringify(down));
await p.keyboard.press("Escape");
await p.waitForTimeout(200);
const esc = await p.evaluate(() => ({ pressed: document.getElementById("tt-read-btn").getAttribute("aria-pressed"), focus: document.activeElement && document.activeElement.id, state: document.getElementById("tt-stage").dataset.state }));
chk(esc.pressed === "false" && esc.focus === "tt-input" && esc.state === "ready", "Escape switches back to the text, focus in it, no run ended", JSON.stringify(esc));
/* While reading, a letter typed is not typed into the hidden test. */
await p.click("#tt-read-btn");
await p.waitForSelector("#tt-read .reader__para", { timeout: 10000 });
await p.keyboard.press("k");
chk(await p.evaluate(() => document.getElementById("tt-stage").dataset.state === "ready" && window.__tt.cursor === 0), "a letter typed while reading starts no run");
await p.click("#tt-read-btn");
await p.goto(B + `/read/?poem=${longPoem.id}`, { waitUntil: "load" });
await p.waitForSelector(".reader__para", { timeout: 10000 });
/* The buttons shown: Type this poem and one More (plans/quiet.md,
   section 7, answer 7); no text size and no Print (the owner's request
   of 8 November 2026). More holds the rest, and a poem's own: Save to
   my texts, Share, Favorite with its stars, and Add to collection
   (release 44). No reading or typing
   time is shown. */
const names = await p.evaluate(() => [...document.querySelectorAll(".reader__tools button")].filter((b) => b.getClientRects().length).map((b) => b.getAttribute("aria-label") || b.textContent.trim()));
const row0 = await p.evaluate(() => { const t = document.querySelector(".reader__tools"); const kids = [...t.children].filter((c) => c.getClientRects().length); const b = document.querySelector(".reader-page__back a"), m = t.querySelector(".reader__more"); return { kids: kids.map((c) => c.className.split(" ")[0]), back: b && b.getBoundingClientRect().left < m.getBoundingClientRect().left, top: b && Math.abs(b.getBoundingClientRect().top + b.getBoundingClientRect().height / 2 - (m.getBoundingClientRect().top + m.getBoundingClientRect().height / 2)) < 4, sound: !!t.querySelector(".reader__bg"), type: !!t.querySelector(".reader__type:not(.more-menu__item)") }; });
chk(same(names, ["More"]) && row0.back && row0.top && !row0.sound && !row0.type, "the reader's row (the owner's request of 22 November 2026): the way back at the left and More at the right, on one line; no Type this poem button and no sound there", JSON.stringify({ names, ...row0 }));
await p.click(".reader__more");
const rows = await p.evaluate(() => ({ expanded: document.querySelector(".reader__more").getAttribute("aria-expanded"), focus: document.activeElement && document.activeElement.classList.contains("reader__menu") ? "the list" : (document.activeElement && document.activeElement.textContent.trim()), rows: [...document.querySelectorAll(".reader__menu .more-menu__item")].filter((b) => b.getClientRects().length).map((b) => b.querySelector(".more-menu__label").textContent), time: !!document.querySelector(".reader__time") }));
chk(rows.expanded === "true" && same(rows.rows, ["Type this poem", "Highlights and notes", "Zen", "Save to my texts", "Share", "Favorite", "Add to collection"]) && rows.focus === "the list" && !rows.time, "More opens with focus on its list, not on a row (a chapter list that took focus opened itself on a phone, the owner's report of 22 November 2026): Type this poem, Highlights and notes, Zen, Save to my texts, Share, Favorite (with its stars, since 14 November 2026), Add to collection (release 44); no time line", JSON.stringify(rows));
await p.keyboard.press("Escape");
chk(await p.evaluate(() => document.querySelector(".reader__menu").hidden && document.activeElement === document.querySelector(".reader__more")), "Escape closes More and focus goes back to it");

/* ---------------------------------------------------------------- K */
console.log("\nK. at 320 px");
{
  const q = await newPage({ viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" });
  for (const url of [`/read/?book=${slug}`, `/read/?poem=${longPoem.id}`, "/read/?quote=q-emerson-friend"]) {
    await q.goto(B + url, { waitUntil: "load" });
    await q.waitForSelector(".reader__para", { timeout: 10000 });
    const w = await q.evaluate(() => ({ sw: document.documentElement.scrollWidth, tools: [...document.querySelectorAll(".reader__tools button")].filter((b) => b.getClientRects().length).every((b) => { const r = b.getBoundingClientRect(); return r.right <= 320 && r.left >= 0 && r.width >= 36; }) }));
    chk(w.sw <= 320 && w.tools, `${url}: no sideways scroll, the tools fit`, JSON.stringify(w));
  }
  /* More on a phone (the owner's report of 22 November 2026): opening it
     opened the chapter list too, since focus went to its first row.
     Focus goes to the list itself now. */
  await q.goto(B + `/read/?book=${slug}`, { waitUntil: "load" });
  await q.waitForSelector(".reader__para", { timeout: 10000 });
  await q.tap(".reader__more");
  await q.waitForTimeout(200);
  const opened = await q.evaluate(() => ({ open: !document.querySelector(".reader__menu").hidden, on: document.activeElement && (document.activeElement.tagName + "." + document.activeElement.className), select: document.activeElement === document.querySelector(".reader__select") }));
  chk(opened.open && !opened.select && /\breader__menu\b/.test(opened.on || ""), "a phone: More opens with focus on its list, not on the chapter list", JSON.stringify(opened));
  await q.keyboard.press("Escape");
  await q.goto(B + pUrl, { waitUntil: "load" });
  await ready(q);
  const fits = () => q.evaluate(() => {
    const ids = ["tt-read-btn", "tt-restart", "tt-sound", "tt-bg-btn", "tt-mode-summary", "tt-bar-pause", "tt-bar-stop"].map((id) => document.getElementById(id)).filter((b) => b && getComputedStyle(b).display !== "none" && getComputedStyle(b).visibility !== "hidden" && b.getBoundingClientRect().width > 0);
    const rs = ids.map((b) => b.getBoundingClientRect());
    const inside = rs.every((r) => r.left >= 0 && r.right <= 320);
    let overlap = false;
    for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) if (rs[i].left < rs[j].right - 1 && rs[j].left < rs[i].right - 1 && rs[i].top < rs[j].bottom - 1 && rs[j].top < rs[i].bottom - 1) overlap = true;
    return { n: ids.length, inside, overlap, sw: document.documentElement.scrollWidth };
  });
  const f1 = await fits();
  chk(f1.inside && !f1.overlap && f1.sw <= 320, "the practice page's bar holds Read beside Options (release 80: no More; Restart once typing begins; sound in your picture's menu since release 200)", JSON.stringify(f1));
  await q.click("#tt-read-btn");
  await q.waitForSelector("#tt-read .reader__para", { timeout: 10000 });
  chk(await q.evaluate(() => document.documentElement.scrollWidth <= 320), "Read on the practice page fits the width");
  await q.click("#tt-read-btn");
  await q.waitForTimeout(200);
  const t3 = await target(q);
  await q.focus("#tt-input");
  for (let i = 0; i < 3; i++) await q.keyboard.type(t3[i], { delay: 30 });
  await q.waitForTimeout(200);
  const f2 = await fits();
  chk(f2.n >= 4 && f2.inside && !f2.overlap, "and during a run, with Pause and End test there too", JSON.stringify(f2));
  await q.context().close();
}

/* ---------------------------------------------------------------- L */
console.log("\nL. the text size, from Settings");
await p.goto(B + `/read/?poem=${longPoem.id}`, { waitUntil: "load" });
await p.waitForSelector(".reader__para", { timeout: 10000 });
const fs0 = await p.$eval(".reader__text", (e) => parseFloat(getComputedStyle(e).fontSize));
chk(await p.evaluate(() => !document.querySelector(".reader__size, .reader__print, [data-step]")), "the reader has no size buttons and no Print");
await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.preferences = x.preferences || {}; x.preferences.readerSize = 4; return x; }); });
await p.reload({ waitUntil: "load" });
await p.waitForSelector(".reader__para", { timeout: 10000 });
const fs1 = await p.$eval(".reader__text", (e) => parseFloat(getComputedStyle(e).fontSize));
chk((await p.$eval(".reader", (e) => e.dataset.size)) === "4" && fs1 > fs0, "Settings, Reading, Large: the reader opens with larger text", `${fs0} -> ${fs1}`);
const lineChars = await p.evaluate(() => {
  const el = document.querySelector(".reader__text");
  return Math.round(el.getBoundingClientRect().width / (parseFloat(getComputedStyle(el).fontSize) * 0.43));
});
chk(lineChars >= 55 && lineChars <= 80, "the column holds about 60 to 75 characters", String(lineChars));
await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.preferences.readerSize = 3; return x; }); });

/* ---------------------------------------------------------------- M */
console.log("\nM. one paragraph alone");
{
  const view = () => p.evaluate(() => {
    const r = document.querySelector(".reader");
    const shown = [...document.querySelectorAll(".reader__para")].filter((e) => getComputedStyle(e).display !== "none");
    return { view: r.dataset.view, shown: shown.length, para: shown.length === 1 ? shown[0].dataset.para : null, count: (document.querySelector(".reader__single-count") || {}).textContent, said: (document.querySelector('.reader > [role="status"]') || {}).textContent, ch: (document.querySelector(".reader__chapter") || {}).textContent, url: location.search };
  });
  const settle = () => p.waitForTimeout(250);
  await p.goto(B + `/read/?book=${slug}&ch=0&p=0`, { waitUntil: "load" });
  await p.waitForSelector(".reader__para", { timeout: 10000 });
  await p.click('.reader__para[data-para="2"]');
  await settle();
  let v = await view();
  chk(v.view === "paragraph" && v.shown === 1 && v.para === "2" && v.count === `Paragraph 3 of ${bindex.chapters[0].n}, chapter 1` && v.said === v.count, "a click on the third paragraph shows it alone, and says which, of how many", JSON.stringify(v));
  await p.keyboard.press("ArrowRight"); await settle();
  await p.keyboard.press("j"); await settle();
  v = await view();
  chk(v.para === "4" && v.count === `Paragraph 5 of ${bindex.chapters[0].n}, chapter 1`, "the right arrow and J go on, a paragraph at a time", JSON.stringify(v));
  await p.keyboard.press("k"); await settle();
  await p.keyboard.press("ArrowLeft"); await settle();
  v = await view();
  chk(v.para === "2", "K and the left arrow go back", JSON.stringify(v));
  await p.click(".reader__single-next"); await settle();
  chk((await view()).para === "3", "so does Next paragraph");
  await p.waitForTimeout(900);
  v = await view();
  const rp = (await reading())[`book:${slug}`] || {};
  chk(/[?&]p=3\b/.test(v.url) && /view=paragraph/.test(v.url) && rp.ch === 0 && rp.para === 3, "the address and the read place follow the paragraph", JSON.stringify({ url: v.url, rp }));
  await p.reload({ waitUntil: "load" });
  await p.waitForFunction(() => document.querySelector(".reader") && document.querySelector(".reader").dataset.view === "paragraph" && document.querySelector(".reader__para.is-current"), null, { timeout: 10000 }).catch(() => {});
  v = await view();
  chk(v.view === "paragraph" && v.para === "3", "reloaded, the same paragraph alone", JSON.stringify(v));
  /* On into the next chapter, and back. */
  await p.goto(B + `/read/?book=${slug}&ch=0&p=${bindex.chapters[0].n - 1}&view=paragraph`, { waitUntil: "load" });
  await p.waitForFunction(() => document.querySelector(".reader__para.is-current"), null, { timeout: 10000 });
  await p.click(".reader__single-next");
  await p.waitForFunction((t) => document.querySelector(".reader__chapter").textContent === t && document.querySelector(".reader__para.is-current"), bindex.chapters[1].title, { timeout: 10000 }).catch(() => {});
  v = await view();
  chk(v.ch === bindex.chapters[1].title && v.para === "0" && v.count === `Paragraph 1 of ${bindex.chapters[1].n}, chapter 2`, "Next paragraph after a chapter's last goes on to the next chapter's first", JSON.stringify(v));
  await p.keyboard.press("ArrowLeft");
  await p.waitForFunction((t) => document.querySelector(".reader__chapter").textContent === t && document.querySelector(".reader__para.is-current"), bindex.chapters[0].title, { timeout: 10000 }).catch(() => {});
  v = await view();
  chk(v.ch === bindex.chapters[0].title && v.para === String(bindex.chapters[0].n - 1), "and back, to the last paragraph of the chapter before", JSON.stringify(v));
  await p.goto(B + `/read/?book=${slug}&ch=0&p=0&view=paragraph`, { waitUntil: "load" });
  await p.waitForFunction(() => document.querySelector(".reader__para.is-current"), null, { timeout: 10000 });
  chk(await p.evaluate(() => document.querySelector(".reader__single-prev").disabled && !document.querySelector(".reader__single-next").disabled), "at the book's first paragraph there is nothing before");
  /* Whole chapter, at that paragraph. */
  await p.goto(B + `/read/?book=${slug}&ch=0&p=20&view=paragraph`, { waitUntil: "load" });
  await p.waitForFunction(() => document.querySelector(".reader__para.is-current"), null, { timeout: 10000 });
  await p.click(".reader__single-all");
  await settle();
  const all = await p.evaluate(() => { const el = document.querySelector('.reader__para[data-para="20"]'); const r = el.getBoundingClientRect(); const hb = document.querySelector(".site-header").getBoundingClientRect().bottom; return { view: document.querySelector(".reader").dataset.view, shown: [...document.querySelectorAll(".reader__para")].filter((e) => getComputedStyle(e).display !== "none").length, top: Math.round(r.top - hb), focus: document.activeElement === el, tab: el.tabIndex }; });
  chk(all.view === "chapter" && all.shown === bindex.chapters[0].n && all.top >= -2 && all.top < 80 && all.focus && all.tab === 0, "Whole chapter: the chapter again, that paragraph at the top, with focus", JSON.stringify(all));
  await p.waitForTimeout(900);
  chk(!/view=paragraph/.test(await p.evaluate(() => location.search)), "and the address says so");
  /* Enter on a paragraph with focus. */
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("Enter");
  await settle();
  v = await view();
  chk(v.view === "paragraph" && v.para === "21" && await p.evaluate(() => document.activeElement && document.activeElement.classList.contains("is-current")), "with the keyboard: the down arrow to the next paragraph, Enter reads it alone, focus on it", JSON.stringify(v));
  /* Above it only the thin line: no title, byline, chapter name or
     count to the eye; the title and the chapter stay for a screen reader. */
  const lean = await p.evaluate(() => {
    const clipped = (e) => { for (let x = e; x; x = x.parentElement) { const r = x.getBoundingClientRect(); if (getComputedStyle(x).overflow === "hidden" && (r.width <= 2 || r.height <= 2)) return true; } return false; };
    const seen = (sel) => [...document.querySelectorAll(sel)].some((e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== "hidden" && !clipped(e); });
    const fill = document.querySelector(".reader__single-fill");
    const line = document.querySelector(".reader__single-line");
    return { title: seen(".reader__title"), byline: seen(".reader__byline"), chapter: seen(".reader__chapter"), count: seen(".reader__single-count"), h1: !!document.querySelector("h1"), share: Math.round(fill.getBoundingClientRect().width / line.getBoundingClientRect().width * 100), lineH: Math.round(line.getBoundingClientRect().height), n: document.querySelectorAll(".reader__para").length, cur: Number(document.querySelector(".reader__para.is-current").dataset.para) };
  });
  const want = Math.round((lean.cur + 1) / lean.n * 100);
  chk(!lean.title && !lean.byline && !lean.chapter && !lean.count && lean.h1, "one paragraph alone: no title, byline, chapter name or count to see; the heading stays for a screen reader", JSON.stringify(lean));
  chk(Math.abs(lean.share - want) <= 2 && lean.lineH > 0 && lean.lineH <= 4, "a thin line under it shows how far through the chapter it is", JSON.stringify({ ...lean, want }));
  /* Previous and Next at the bottom, under the paragraph (the owner's
     request of 22 November 2026). */
  const below = await p.evaluate(() => { const para = document.querySelector(".reader__para.is-current").getBoundingClientRect(); const prev = document.querySelector(".reader__single-prev").getBoundingClientRect(), next = document.querySelector(".reader__single-next").getBoundingClientRect(); return { para: Math.round(para.bottom), prev: Math.round(prev.top), next: Math.round(next.top) }; });
  chk(below.prev >= below.para && below.next >= below.para, "Previous and Next paragraph sit under the paragraph", JSON.stringify(below));
  /* The bar holds to the foot of the screen: the next paragraph, of
     another length, leaves it where it was (the owner, 24 November 2026). */
  const barAt = () => p.evaluate(() => { const r = document.querySelector(".reader__single").getBoundingClientRect(); const c = document.querySelector(".reader__para.is-current").getBoundingClientRect(); return { top: Math.round(r.top), left: Math.round(r.left), w: Math.round(r.width), paraH: Math.round(c.height), fixed: getComputedStyle(document.querySelector(".reader__single")).position }; });
  const bar1 = await barAt();
  await p.keyboard.press("ArrowRight"); await settle();
  const bar2 = await barAt();
  await p.keyboard.press("ArrowLeft"); await settle();
  chk(bar1.fixed === "fixed" && bar1.top === bar2.top && bar1.left === bar2.left && bar1.w === bar2.w, "the bar stays put at the foot of the screen as the paragraph changes", JSON.stringify([bar1, bar2]));
  /* Escape: back to the whole chapter, at that paragraph. */
  await p.keyboard.press("Escape");
  await settle();
  v = await view();
  chk(v.view === "chapter" && v.shown === bindex.chapters[0].n && await p.evaluate(() => document.activeElement && document.activeElement.dataset.para === "21"), "Escape goes back to the whole chapter, at that paragraph, with focus", JSON.stringify(v));
  /* A poem read a stanza at a time is read at its last stanza only. */
  await p.evaluate(async (id) => { const r = await import("/assets/js/engine/reading.js"); r.clearRead("poem", id); }, longPoem.id);
  await p.goto(B + `/read/?poem=${longPoem.id}&p=0&view=paragraph`, { waitUntil: "load" });
  await p.waitForFunction(() => document.querySelector(".reader__para.is-current"), null, { timeout: 10000 });
  await p.waitForTimeout(1500);
  chk(!((await reading())[`poem:${longPoem.id}`] || {}).done, "a poem's first stanza alone, its end on the screen: not read yet");
  const nStanzas = await p.evaluate(() => document.querySelectorAll(".reader__para").length);
  for (let i = 1; i < nStanzas; i++) { await p.keyboard.press("ArrowRight"); await p.waitForTimeout(60); }
  await p.waitForTimeout(1600);
  chk(!!((await reading())[`poem:${longPoem.id}`] || {}).done, "its last stanza alone for a second: read", JSON.stringify((await reading())[`poem:${longPoem.id}`]));
  /* 320 px. */
  const q = await newPage({ viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true });
  await q.goto(B + `/read/?book=${slug}&ch=0&p=5&view=paragraph`, { waitUntil: "load" });
  await q.waitForFunction(() => document.querySelector(".reader__para.is-current"), null, { timeout: 10000 });
  const w = await q.evaluate(() => ({ sw: document.documentElement.scrollWidth, nav: [...document.querySelectorAll(".reader__single button, .reader__tools .reader__type")].every((b) => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= 320; }) }));
  chk(w.sw <= 320 && w.nav, "at 320 px, one paragraph alone fits, its controls and Type this book too", JSON.stringify(w));
  await q.context().close();
}

/* --------------------------------------------------------------- M2 */
console.log("\nM2. one press, one paragraph");
{
  /* Smooth scrolling on, as most people have it. */
  const r = await newPage({ reducedMotion: "no-preference" });
  const at = (pg = r, host = "") => pg.evaluate((h) => {
    const c = document.querySelector(`${h} .reader__para.is-current`);
    const a = document.activeElement;
    const hiddenFocus = !!(a && a.closest && a.closest(".reader__para") && !a.getClientRects().length);
    return { ch: (document.querySelector(`${h} .reader__chapter`) || {}).textContent || "", para: c ? Number(c.dataset.para) : -1, hiddenFocus };
  }, host);
  const settle = (pg = r) => pg.waitForTimeout(350);
  const press = async (key, label, d, pg = r, host = "") => {
    const a = await at(pg, host);
    await pg.keyboard.press(key);
    await settle(pg);
    const b = await at(pg, host);
    chk(b.ch === a.ch && b.para === a.para + d && !b.hiddenFocus, `${label}: one press of ${key === "ArrowRight" ? "→" : "←"} moves one paragraph`, JSON.stringify({ a, b }));
  };
  const n0 = bindex.chapters[0].n;
  /* The first press after opening on one paragraph alone. */
  await r.goto(B + `/read/?book=${slug}&ch=0&p=4&view=paragraph`, { waitUntil: "load" });
  await r.waitForFunction(() => document.querySelector(".reader__para.is-current"), null, { timeout: 10000 });
  await press("ArrowRight", "the first press after opening", 1);
  await press("ArrowRight", "the second", 1);
  await press("ArrowLeft", "back", -1);
  /* After a click on a paragraph. */
  await r.goto(B + `/read/?book=${slug}&ch=0&p=0`, { waitUntil: "load" });
  await r.waitForSelector(".reader__para", { timeout: 10000 });
  await r.waitForTimeout(500);
  await r.click('.reader__para[data-para="3"]');
  await settle();
  chk((await at()).para === 3, "a click reads the third paragraph alone");
  await press("ArrowRight", "the first press after a click", 1);
  await press("ArrowRight", "the next", 1);
  await press("ArrowLeft", "and back", -1);
  /* After Previous and Next pressed with the mouse. */
  await r.click(".reader__single-next");
  await settle();
  await press("ArrowRight", "after Next with the mouse", 1);
  await r.click(".reader__single-prev");
  await settle();
  await press("ArrowLeft", "after Previous with the mouse", -1);
  /* After Whole chapter, Enter on a paragraph. */
  await r.click(".reader__single-all");
  await settle();
  await r.keyboard.press("ArrowDown");
  await r.keyboard.press("Enter");
  await settle();
  await press("ArrowRight", "after Whole chapter, then Enter on a paragraph", 1);
  /* In Zen. */
  await r.keyboard.press("z");
  await settle();
  await press("ArrowRight", "in Zen", 1);
  await r.keyboard.press("Escape");
  await settle();
  /* Quick presses, each one counted. */
  const q0 = await at();
  for (let i = 0; i < 5; i++) { await r.keyboard.press("ArrowRight"); await r.waitForTimeout(30); }
  await r.waitForTimeout(600);
  const q1 = await at();
  chk(q1.para === q0.para + 5 && !q1.hiddenFocus, "five quick presses move five paragraphs", JSON.stringify({ q0, q1 }));
  /* Across a chapter's end: on, and on again at once. */
  await r.goto(B + `/read/?book=${slug}&ch=0&p=${n0 - 1}&view=paragraph`, { waitUntil: "load" });
  await r.waitForFunction(() => document.querySelector(".reader__para.is-current"), null, { timeout: 10000 });
  await r.keyboard.press("ArrowRight");
  await r.keyboard.press("ArrowRight");
  await r.waitForFunction((t) => document.querySelector(".reader__chapter").textContent === t && document.querySelector(".reader__para.is-current"), bindex.chapters[1].title, { timeout: 10000 }).catch(() => {});
  await r.waitForTimeout(500);
  const x = await at();
  chk(x.ch === bindex.chapters[1].title && x.para === 1, "two presses at a chapter's end: the next chapter's second paragraph, none lost while it loaded", JSON.stringify(x));
  /* Read on the practice page. */
  await r.goto(B + `/practice/?mode=book&book=${slug}`, { waitUntil: "load" });
  await ready(r);
  await r.click("#tt-read-btn");
  await r.waitForSelector("#tt-read .reader__para", { timeout: 10000 });
  await r.waitForTimeout(400);
  await r.click('#tt-read .reader__para[data-para="1"]');
  await settle();
  await press("ArrowRight", "Read on the practice page, after a click", 1, r, "#tt-read");
  await press("ArrowRight", "and the next", 1, r, "#tt-read");
  await press("ArrowLeft", "and back", -1, r, "#tt-read");
  await r.keyboard.press("Escape");
  await settle();
  chk(await r.evaluate(() => document.querySelector("#tt-read .reader").dataset.view === "chapter" && !document.getElementById("tt-read").hidden), "Escape there goes back to the whole chapter first");
  await r.keyboard.press("Escape");
  await settle();
  chk(await r.evaluate(() => document.getElementById("tt-read").hidden), "and a second Escape goes back to the typing");
  await r.context().close();
}

/* ---------------------------------------------------------------- N */
console.log("\nN. zen reading");
{
  const q = await newPage();
  const qerrs = [];
  q.on("pageerror", (e) => qerrs.push(String(e).slice(0, 200)));
  await q.goto(B + "/privacy/", { waitUntil: "load" });
  await q.evaluate(async () => { localStorage.setItem("tt:theme", "dark"); const m = await import("/assets/js/profiles.js"); m.updateActive((p) => { p.preferences.background = "twilight"; p.preferences.readerSize = 4; return p; }); });
  await q.goto(B + `/read/?poem=${longPoem.id}`, { waitUntil: "load" });
  await q.waitForSelector(".reader__para", { timeout: 10000 });
  const chrome = () => q.evaluate(() => {
    const d = (sel) => { const e = document.querySelector(sel); return e ? getComputedStyle(e).display : "absent"; };
    return { zen: document.documentElement.hasAttribute("data-zen"), header: d(".site-header"), footer: d(".site-footer"), tabs: d(".tab-bar"), back: d(".reader-page__back"), tools: d(".reader__tools"), text: d(".reader__text"), exit: d(".reader__zen-exit"), theme: document.documentElement.dataset.theme, size: document.querySelector(".reader").dataset.size, backdrop: document.documentElement.hasAttribute("data-backdrop"), said: (document.querySelector('.reader > [role="status"]') || {}).textContent, stored: localStorage.getItem("tt:reader-zen"), focus: document.activeElement && (document.activeElement.className || document.activeElement.tagName), main: !!document.querySelector("main") };
  });
  let z = await chrome();
  chk(!z.zen && z.header !== "none" && z.exit === "none", "out of zen reading, the site is all there", JSON.stringify(z));
  await q.click(".reader__more");
  await q.click(".reader__zen");
  await q.waitForTimeout(300);
  z = await chrome();
  chk(z.zen && z.header === "none" && z.footer === "none" && z.tabs === "none" && z.back === "none" && z.tools === "none" && z.text !== "none" && z.main,
    "Zen reading: the header, the menus, the bottom bar, the footer and the tools go; the text and the main landmark stay", JSON.stringify(z));
  chk(z.theme === "dark" && z.size === "4" && z.backdrop, "the theme, the text size and the background picture stay", JSON.stringify(z));
  chk(/Zen: only the text shows/.test(z.said || "") && z.stored === "1" && /reader__zen-exit/.test(z.focus || ""), "a screen reader is told; it is kept on this device; focus goes to the way out", JSON.stringify(z));
  const fsOn = await q.evaluate(() => !!document.fullscreenElement || !document.documentElement.requestFullscreen);
  chk(fsOn, "the browser is asked for its full screen (or has none to give)");
  const exitShown = await q.evaluate(() => { const e = document.querySelector(".reader__zen-exit"); const r = e.getBoundingClientRect(); return { op: getComputedStyle(e).opacity, w: r.width, inView: r.top >= 0 && r.right <= innerWidth }; });
  chk(exitShown.op === "1" && exitShown.w > 40 && exitShown.inView, "the way out shows while it has focus", JSON.stringify(exitShown));
  await q.keyboard.press("Escape");
  await q.waitForTimeout(300);
  z = await chrome();
  chk(!z.zen && z.header !== "none" && z.tools !== "none" && z.stored === "0" && /reader__more/.test(z.focus || "") && /Zen is off/.test(z.said || ""), "Escape leaves it: the site back, focus on More, which holds Zen, and it is said", JSON.stringify(z));
  chk(await q.evaluate(() => !document.fullscreenElement), "and the browser's full screen goes with it");
  await q.mouse.click(5, 300);
  await q.keyboard.press("z");
  await q.waitForTimeout(300);
  chk((await chrome()).zen, "Z enters it");
  /* The way out (the owner's request of 8 November 2026): an X, named
     Leave Zen, shown as Zen begins, gone on a scroll down, back on a
     scroll up, moving nothing as it comes and goes. In a short window,
     so the poem scrolls, with Zen kept from a visit before (a browser
     will not resize a window it has made full screen). */
  {
    /* On a phone in Zen, a clear band at the top of the screen, from its
       very top to below the corner buttons: the text scrolls out of sight
       under it, and nothing of the text shows through (the owner, 24
       November 2026: the title showed over the band). */
    {
      const pc = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true, isMobile: true });
      await pc.addInitScript(() => { try { localStorage.setItem("tt:reader-zen", "1"); } catch {} });
      const pz = await pc.newPage();
      await pz.goto(B + `/read/?poem=${longPoem.id}`, { waitUntil: "load" });
      await pz.waitForSelector(".reader__para", { timeout: 10000 });
      await pz.evaluate(() => window.scrollTo(0, 260));
      await pz.waitForTimeout(300);
      const band = await pz.evaluate(() => {
        const b = document.querySelector(".zen-band"); if (!b) return null;
        const r = b.getBoundingClientRect(), exit = document.querySelector(".reader__zen-exit").getBoundingClientRect();
        /* Above the text: a press passes through the band, so a lookup by
           point cannot see it; its layer is read instead. */
        const cs = getComputedStyle(b), text = document.querySelector(".reader__text");
        const over = Number(cs.zIndex) > 0 && cs.position === "fixed" && cs.transform !== "none" && cs.backgroundColor !== "rgba(0, 0, 0, 0)" && !!text && getComputedStyle(text).zIndex === "auto";
        return { top: Math.round(r.top), h: Math.round(r.height), below: r.bottom >= exit.bottom, over, z: cs.zIndex, bg: cs.backgroundColor, shown: cs.display };
      });
      chk(!!band && band.shown === "block" && band.top <= -100 && band.below && band.over, "on a phone in Zen, a band from above the top of the screen to below the corner buttons covers the scrolled text", JSON.stringify(band));
      await pc.close();
    }
    const zc = await browser.newContext({ viewport: { width: 1280, height: 420 }, serviceWorkers: "block", reducedMotion: "reduce" });
    await zc.addInitScript(() => { try { localStorage.setItem("tt:reader-zen", "1"); } catch {} });
    const z2 = await zc.newPage();
    z2.on("pageerror", (e) => qerrs.push(String(e).slice(0, 200)));
    await z2.goto(B + `/read/?poem=${longPoem.id}`, { waitUntil: "load" });
    await z2.waitForSelector(".reader__para", { timeout: 10000 });
    await z2.waitForTimeout(400);
    const exitNow = () => z2.evaluate(() => { const e = document.querySelector(".reader__zen-exit"); const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); return { zen: document.documentElement.hasAttribute("data-zen"), op: cs.opacity, pe: cs.pointerEvents, name: e.getAttribute("aria-label"), text: e.textContent.trim(), tip: e.dataset.tip || "", icon: !!e.querySelector("svg"), w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top), y: Math.round(scrollY), trans: cs.transitionDuration }; });
    let ex = await exitNow();
    chk(ex.zen && ex.op === "1" && ex.pe === "auto" && ex.name === "Leave Zen" && ex.text === "" && ex.icon && /Leave Zen/.test(ex.tip) && ex.w >= 44 && ex.h >= 44,
      "the way out is an X named Leave Zen, with its tip, at least 44 px, shown as Zen begins", JSON.stringify(ex));
    const top0 = ex.top;
    chk(parseFloat(ex.trans) <= 0.001, "with reduced motion it shows and goes without a fade", ex.trans);
    await z2.mouse.move(640, 300);
    for (let i = 0; i < 4; i++) { await z2.mouse.wheel(0, 250); await z2.waitForTimeout(80); }
    await z2.waitForTimeout(300);
    ex = await exitNow();
    chk(ex.op === "0" && ex.pe === "none" && ex.y > 0, "scrolling down hides it, and a tap there reaches the text", JSON.stringify(ex));
    await z2.mouse.wheel(0, -200);
    await z2.waitForTimeout(300);
    ex = await exitNow();
    chk(ex.op === "1" && ex.pe === "auto" && ex.top === top0, "scrolling up shows it again, in the same place", JSON.stringify(ex));
    for (let i = 0; i < 2; i++) { await z2.mouse.wheel(0, 250); await z2.waitForTimeout(80); }
    await z2.waitForTimeout(1400);
    await z2.evaluate(() => window.scrollBy(0, -150));
    await z2.waitForTimeout(250);
    chk((await exitNow()).op === "0", "a scroll the page makes by itself does not show it");
    await z2.focus(".reader__zen-exit");
    await z2.waitForTimeout(250);
    chk((await exitNow()).op === "1", "focused by keyboard, it shows");
    await z2.keyboard.press("Escape");
    await z2.waitForTimeout(250);
    chk(!(await exitNow()).zen, "and Escape leaves Zen");
    await zc.close();
    const m = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block", reducedMotion: "no-preference" });
    const mp = await m.newPage();
    await mp.goto(B + `/read/?poem=${longPoem.id}`, { waitUntil: "load" });
    await mp.waitForSelector(".reader__para", { timeout: 10000 });
    await mp.click(".reader__more");
    await mp.click(".reader__zen");
    await mp.waitForTimeout(300);
    const t = await mp.evaluate(() => getComputedStyle(document.querySelector(".reader__zen-exit")).transitionDuration);
    chk(parseFloat(t) >= 0.05 && parseFloat(t) <= 0.3, "without reduced motion it fades, briefly", t);
    await m.close();
  }
  {
    const m = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block", reducedMotion: "no-preference" });
    const mp = await m.newPage();
    await mp.goto(B + `/read/?poem=${longPoem.id}`, { waitUntil: "load" });
    await mp.waitForSelector(".reader__para", { timeout: 10000 });
    await mp.click(".reader__more");
    await mp.click(".reader__zen");
    await mp.waitForTimeout(300);
    const t = await mp.evaluate(() => getComputedStyle(document.querySelector(".reader__zen-exit")).transitionDuration);
    chk(parseFloat(t) >= 0.05 && parseFloat(t) <= 0.3, "without reduced motion it fades, briefly", t);
    await m.close();
  }
  /* Kept on this device, and drawn so from the first paint. */
  await q.addInitScript(() => { window.__ls = 0; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__ls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch {} });
  await q.goto(B + `/read/?poem=${longPoem.id}`, { waitUntil: "domcontentloaded" });
  const atParse = await q.evaluate(() => ({ zen: document.documentElement.hasAttribute("data-zen"), header: getComputedStyle(document.querySelector(".site-header")).display }));
  await q.waitForSelector(".reader__para", { timeout: 10000 });
  await q.waitForTimeout(800);
  const ls = await q.evaluate(() => window.__ls);
  chk(atParse.zen && atParse.header === "none" && ls < 0.01, "reloaded: still zen reading, set before the page is drawn, with no layout shift", JSON.stringify({ atParse, ls }));
  await q.click(".reader__zen-exit");
  await q.waitForTimeout(200);
  chk(!(await chrome()).zen, "the corner control leaves it");
  /* One-key shortcuts off: Z does nothing. */
  await q.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((p) => { p.preferences.singleKeyShortcutsOff = true; return p; }); });
  await q.mouse.click(5, 300);
  await q.keyboard.press("z");
  await q.waitForTimeout(200);
  chk(!(await chrome()).zen, "with the one-key shortcuts off in Settings, Z does nothing");
  await q.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((p) => { p.preferences.singleKeyShortcutsOff = false; return p; }); });
  /* The shortcuts list names the reader's keys. */
  await q.mouse.click(5, 300);
  await q.keyboard.press("?");
  await q.waitForSelector("#shortcuts-overlay[open]", { timeout: 5000 }).catch(() => {});
  const listed = await q.evaluate(() => (document.getElementById("shortcuts-overlay") || {}).textContent || "");
  chk(/Reading/.test(listed) && /Zen:/.test(listed) && /next paragraph/.test(listed), "the list ? opens has the reader's keys, under Reading", listed.replace(/\s+/g, " ").slice(0, 120));
  await q.keyboard.press("Escape");
  /* On the practice page: Read, then Z; Escape leaves zen reading first,
     and then the reader. */
  await q.goto(B + pUrl, { waitUntil: "load" });
  await ready(q);
  await q.click("#tt-read-btn");
  await q.waitForSelector("#tt-read .reader__para", { timeout: 10000 });
  await q.keyboard.press("z");
  await q.waitForTimeout(300);
  const pz = await q.evaluate(() => ({ zen: document.documentElement.hasAttribute("data-zen"), bar: getComputedStyle(document.getElementById("tt-bar")).display, head: (() => { const h = document.querySelector(".tt-head"); return h ? getComputedStyle(h).display : "none"; })(), text: getComputedStyle(document.querySelector("#tt-read .reader__text")).display }));
  chk(pz.zen && pz.bar === "none" && pz.head === "none" && pz.text !== "none", "on the practice page, zen reading leaves only the text too", JSON.stringify(pz));
  await q.keyboard.press("Escape");
  await q.waitForTimeout(250);
  const p1 = await q.evaluate(() => ({ zen: document.documentElement.hasAttribute("data-zen"), reading: document.querySelector(".practice-page").hasAttribute("data-reading") }));
  await q.keyboard.press("Escape");
  await q.waitForTimeout(250);
  const p2 = await q.evaluate(() => ({ zen: document.documentElement.hasAttribute("data-zen"), reading: document.querySelector(".practice-page").hasAttribute("data-reading") }));
  chk(!p1.zen && p1.reading && !p2.reading, "Escape leaves zen reading first, then the reader", JSON.stringify([p1, p2]));
  chk(qerrs.length === 0, "no page errors in zen reading", qerrs.slice(0, 2).join(" | "));
  await q.context().close();
}

/* ---------------------------------------------------------------- O */
console.log("\nO. no cursor in read mode");
{
  /* Anything that draws like a cursor while the text is read: the
     typing cursor, a letter marked as the cursor, the pace cursor, a
     line beside the place mark, or a text caret in a field. Measured
     every frame from the press of Read, so a cursor drawn for one frame
     (the first paint, a slow machine, a toggle) is caught. */
  const WATCH = () => {
    window.__cursorSeen = [];
    const look = () => {
      const page = document.querySelector(".practice-page");
      if (page && page.hasAttribute("data-reading")) {
        for (const el of document.querySelectorAll(".tt-caret, .tt-pace-caret, .tt-char--cursor, #tt-read .reader__here")) {
          const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
          const drawn = r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && Number(cs.opacity) > 0 && el.getClientRects().length > 0;
          if (!drawn) continue;
          if (el.classList.contains("reader__here")) { if (cs.boxShadow !== "none" || cs.borderLeftStyle !== "none") window.__cursorSeen.push("a line beside the place mark"); }
          else window.__cursorSeen.push(el.className.toString().slice(0, 40));
        }
        const a = document.activeElement;
        if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.getClientRects().length) window.__cursorSeen.push("focus in " + (a.id || a.tagName));
      }
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  };
  const seen = (pg) => pg.evaluate(() => [...new Set(window.__cursorSeen || [])]);
  const CASES = [
    ["a book", "/practice/?book=pride-and-prejudice&ch=0&page=0", true],
    ["a poem", pUrl, true],
    /* A quote starts again from the top after a run, so has no place. */
    ["a quote", "/practice/?mode=quote&quote=short", false],
  ];
  for (const slow of [false, true]) {
    for (const [name, url, keepsPlace] of CASES) {
      const q = await newPage();
      await q.addInitScript(WATCH);
      if (slow) { const cdp = await q.context().newCDPSession(q); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 }); }
      await q.goto(B + url, { waitUntil: "load" });
      await ready(q);
      /* Read at once, off and on again, and once more after a few
         letters typed and the run ended. */
      await q.click("#tt-read-btn");
      await q.waitForSelector("#tt-read .reader__para", { timeout: 20000 });
      await q.waitForTimeout(400);
      const atStart = await q.evaluate(() => !!document.querySelector("#tt-read .reader__here"));
      await q.click("#tt-read-btn");
      await q.waitForTimeout(300);
      await q.click("#tt-read-btn");
      await q.waitForSelector("#tt-read .reader__para", { timeout: 20000 });
      await q.waitForTimeout(400);
      await q.click("#tt-read-btn");
      await ready(q);
      await q.focus("#tt-input");
      const t = await target(q);
      await q.keyboard.type(String(t).slice(0, 12), { delay: 20 });
      await q.keyboard.press("Escape");
      await q.waitForSelector("#tt-results:not([hidden])", { timeout: 10000 }).catch(() => {});
      await q.click("#tt-read-btn");
      await q.waitForSelector("#tt-read .reader__para", { timeout: 20000 });
      await q.waitForTimeout(400);
      const later = await q.evaluate(() => { const h = document.querySelector("#tt-read .reader__here"); return h ? h.textContent.replace("Your place: ", "") : null; });
      const got = await seen(q);
      chk(got.length === 0 && !atStart && (!keepsPlace || !!later), `${name}${slow ? ", the computer slowed six times" : ""}: no cursor in read mode, at its start, toggled, and after a run${keepsPlace ? ", where the place is marked by a line under it" : ""}`, JSON.stringify({ got, atStart, later }));
      await q.context().close();
    }
  }
}

/* ---------------------------------------------------------------- P */
console.log("\nP. no typing control while reading");
{
  const songs = JSON.parse(readFileSync(resolve("_site/data/songs.json"), "utf8"));
  const CASES = [
    ["a book", "/practice/?book=pride-and-prejudice&ch=0&page=0"],
    ["a quote", "/practice/?mode=quote&quote=short"],
    ["a song", `/practice/?book=song:${(songs.find((x) => x.id === "the-unquiet-grave") || songs[0]).id}`],
  ];
  /* Every control of the test bar and the row over the text that shows,
     wherever the page has put it, with its box. */
  const SHOWN = () => {
    const seen = (el) => {
      if (!el.getClientRects().length) return false;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || Number(cs.opacity) === 0) return false;
      for (let n = el; n; n = n.parentElement) { const c = getComputedStyle(n); if (Number(c.opacity) === 0 || c.display === "none") return false; }
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
    };
    const ctl = "button, a[href], select, input, [role='button'], [role='radio'], [tabindex='0']";
    return [...document.querySelectorAll(`#tt-bar :is(${ctl}), #tt-mode-row :is(${ctl})`)].filter(seen).map((el) => {
      const r = el.getBoundingClientRect();
      return { id: el.id || el.className.toString().split(" ")[0], box: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] };
    });
  };
  const OVER_X = () => {
    const x = document.querySelector(".reader__zen-exit");
    if (!x || !x.getClientRects().length) return { x: null, over: [] };
    const a = x.getBoundingClientRect();
    const over = [];
    for (const el of document.querySelectorAll("button, a[href], select, input, [role='button']")) {
      if (el === x || x.contains(el) || !el.getClientRects().length) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden") continue;
      let gone = false;
      for (let n = el; n; n = n.parentElement) { const c = getComputedStyle(n); if (Number(c.opacity) === 0 || c.display === "none") { gone = true; break; } }
      if (gone) continue;
      const b = el.getBoundingClientRect();
      if (b.width && b.height && b.left < a.right && b.right > a.left && b.top < a.bottom && b.bottom > a.top) over.push(el.id || el.className.toString().split(" ")[0]);
    }
    return { x: [Math.round(a.left), Math.round(a.top)], over };
  };
  const KEEP = new Set(["tt-read-btn", "tt-back-link"]);
  for (const [w, h] of [[390, 844], [1280, 800]]) {
    for (const zen of [false, true]) {
      for (const [name, url] of CASES) {
        const q = await newPage({ viewport: { width: w, height: h }, ...(w < 768 ? { isMobile: true, hasTouch: true } : {}) });
        await q.goto(B + "/privacy/", { waitUntil: "load" });
        await q.evaluate((z) => { localStorage.setItem("tt:reader-zen", z ? "1" : "0"); localStorage.setItem("tt:swipe-hint", "1"); }, zen);
        await q.goto(B + url, { waitUntil: "load" });
        await ready(q);
        await q.waitForTimeout(300);
        const before = await q.evaluate(SHOWN);
        await q.click("#tt-read-btn");
        await q.waitForSelector("#tt-read .reader__para", { timeout: 20000 });
        await q.waitForTimeout(500);
        const during = await q.evaluate(SHOWN);
        const typing = during.filter((c) => !KEEP.has(c.id) && !/^tt-back-link/.test(c.id));
        const where = `${name}, ${w} x ${h}${zen ? ", Zen" : ""}`;
        chk(typing.length === 0 && (!zen || during.length === 0), `${where}: no typing control shows while the text is read${zen ? " (nothing of the bar in Zen)" : ""}`, JSON.stringify(typing.length ? typing : during));
        /* Type this and More, which holds Highlights and notes and Zen. */
        const own = await q.evaluate(() => [".reader__more"].map((s) => { const el = document.querySelector("#tt-read " + s); return !!el && !!el.getClientRects().length && getComputedStyle(el).visibility !== "hidden"; }));
        if (!zen) chk(own.every(Boolean), `${where}: the reader's own control stays (More, with Type this, Highlights and Zen)`, JSON.stringify(own));
        else {
          const ox = await q.evaluate(OVER_X);
          chk(!!ox.x && ox.over.length === 0, `${where}: nothing overlaps Zen's X`, JSON.stringify(ox));
          await q.keyboard.press("Escape");
          await q.waitForTimeout(200);
        }
        /* Back to typing: the bar as it was. */
        if (await q.evaluate(() => !!document.querySelector(".practice-page[data-reading]"))) {
          if (await q.evaluate(() => { const b = document.getElementById("tt-read-btn"); return !!b.getClientRects().length && getComputedStyle(b).visibility !== "hidden"; })) await q.click("#tt-read-btn");
          else await q.keyboard.press("Escape");
        }
        await ready(q);
        await q.waitForTimeout(400);
        const after = await q.evaluate(SHOWN);
        chk(JSON.stringify(after) === JSON.stringify(before), `${where}: typing again brings the bar back exactly as it was`, JSON.stringify({ before: before.map((c) => c.id), after: after.map((c) => c.id) }));
        await q.context().close();
      }
    }
  }
}

chk(errs.length === 0, "no page errors", errs.slice(0, 3).join(" | "));
/* ---------------------------------------------------------------- Back */
console.log("\nBack returns where you came from (release 284)");
{
  const qid = ITEMS.find(([k]) => k === "quote")[1];
  const quote = `/read/?quote=${qid}`;
  const idiom = ITEMS.find(([k]) => k === "idiom");
  const idiomPage = idiom[2] + idiom[1] + "/";
  const crumb = () => p.evaluate(() => { const a = document.querySelector("nav.breadcrumbs .breadcrumbs__link, #reader-back"); return a ? [a.getAttribute("href"), a.textContent.trim()] : null; });
  const from = async (url, ref) => { await p.goto(B + url, { waitUntil: "load", ...(ref ? { referer: ref.startsWith("http") ? ref : B + ref } : {}) }); await p.waitForTimeout(500); return crumb(); };
  let b = await from(quote, "/search/?q=moon");
  chk(b && b[0] === "/search/?q=moon" && b[1] === "Back to search", "a quote opened from the search results goes back to them", JSON.stringify(b));
  b = await from(quote, "/quotes/?q=liberty");
  chk(b && b[0] === "/quotes/?q=liberty" && b[1] === "Back to quotes", "a quote opened from a filtered list goes back to it, filters kept", JSON.stringify(b));
  b = await from(quote, "/");
  chk(b && b[0] === "/" && b[1] === "Back to Home", "a quote opened from Home goes back to Home", JSON.stringify(b));
  b = await from(quote);
  chk(b && b[0] === "/quotes/?fresh=1" && b[1] === "Back to quotes", "a quote opened with no earlier page goes to the list, unfiltered", JSON.stringify(b));
  b = await from(quote, "https://example.com/page");
  chk(b && b[0] === "/quotes/?fresh=1", "a quote opened from another site goes to the list", JSON.stringify(b));
  b = await from(quote, "/practice/");
  chk(b && b[0] === "/quotes/?fresh=1", "a page that does not lead to a quote is not a way back", JSON.stringify(b));
  b = await from(idiomPage, "/search/?q=moon");
  chk(b && b[0] === "/search/?q=moon" && b[1] === "Back to search", "an idiom's page opened from the search goes back to it", JSON.stringify(b));
  b = await from(idiomPage, "/idioms/?q=bird");
  chk(b && b[0] === "/idioms/?q=bird" && b[1] === "Back to idioms", "an idiom's page opened from its list goes back to it, filters kept", JSON.stringify(b));
  b = await from(idiomPage);
  chk(b && b[0] === "/idioms/?fresh=1", "an idiom's page opened with no earlier page goes to its list, unfiltered", JSON.stringify(b));
  /* A list that remembers a search opens clean from the link. */
  await p.goto(B + "/quotes/?q=liberty", { waitUntil: "load" });
  await p.waitForFunction(() => localStorage.getItem("tt:list:quotes"), null, { timeout: 10000 }).catch(() => {});
  await from(quote);
  await Promise.all([p.waitForURL((u) => u.pathname === "/quotes/"), p.click("#reader-back")]);
  await p.waitForTimeout(800);
  chk(new URL(p.url()).search === "" && (await p.evaluate(() => localStorage.getItem("tt:list:quotes"))) === null, "the link back to the list forgets the remembered search", p.url());
  /* The typing page's own link takes the same rule (practice-boot.js and
     the early script in typing-shell.njk): the page that led here, else
     the list as it is. */
  const tt = () => p.evaluate(() => { const a = document.getElementById("tt-back-link"); return a && !a.hidden ? [a.getAttribute("href"), a.textContent.trim()] : null; });
  const typed = async (url, ref) => { await p.goto(B + url, { waitUntil: "load", ...(ref ? { referer: ref.startsWith("http") ? ref : B + ref } : {}) }); await p.waitForSelector("#tt-text .tt-char", { timeout: 20000 }).catch(() => {}); const early = await tt(); await p.waitForTimeout(400); return [early, await tt()]; };
  const typeQuote = `/practice/?mode=quote&quote=id&qid=${qid}&from=quote`;
  let t = await typed(typeQuote, "/search/?q=moon");
  chk(t[1] && t[1][0] === "/search/?q=moon" && t[1][1] === "Back to search" && JSON.stringify(t[0]) === JSON.stringify(t[1]), "typing a quote found by the search: Back goes to the results, from the first paint and after the script", JSON.stringify(t));
  t = await typed(typeQuote, "/quotes/?q=liberty");
  chk(t[1] && t[1][0] === "/quotes/?q=liberty" && t[1][1] === "Back to quotes" && JSON.stringify(t[0]) === JSON.stringify(t[1]), "typing a quote from a filtered list: Back goes to the list with its filters", JSON.stringify(t));
  t = await typed(typeQuote);
  chk(t[1] && t[1][0] === "/quotes/?fresh=1" && t[1][1] === "Back to quotes" && JSON.stringify(t[0]) === JSON.stringify(t[1]), "typing a quote with no earlier page: Back goes to the list, unfiltered", JSON.stringify(t));
  t = await typed(`/practice/?mode=idiom&iid=${idiom[1]}&from=idiom`, "/search/?q=moon");
  chk(t[1] && t[1][0] === "/search/?q=moon" && t[1][1] === "Back to search", "typing an idiom found by the search: Back goes to the results", JSON.stringify(t));
  t = await typed(`/practice/?mode=idiom&iid=${idiom[1]}&from=idiom`, idiomPage);
  chk(t[1] && t[1][0] === "/idioms/?fresh=1" && t[1][1] === "Back to idioms", "typing an idiom from its own page: Back goes to the list, unfiltered", JSON.stringify(t));
  /* A book's, a story's and a speech's pages draw the link too. */
  for (const u of ["/library/the-moon-pool/", "/stories/a-case-of-identity/", "/speeches/a-new-beginning/"]) {
    b = await from(u, "/search/?q=moon");
    chk(b && b[0] === "/search/?q=moon" && b[1] === "Back to search", `${u}: the way back goes to the search results`, JSON.stringify(b));
  }
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
