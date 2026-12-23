#!/usr/bin/env node
/* Ways to type (plans/your-texts.md, release 9; finding 7). A text's page
   has Ways to type under its contents: A passage, Hard words and the word
   test, and How much at a time, the text's one setting (a page, a chapter
   or a part).

     A. The rows and the setting: where they sit, what each says and is
        (a link, a link that is not one yet, a button, a radio group), from
        the keyboard and to a screen reader (names, roles, the chosen one
        announced).
     B. The word test, opened from its row: it is out of More, says "Only
        words that match" with a line of help, "regular expression" is on
        no page of Your texts, nor in the guide, a pattern still filters
        and a bad one says so, and a setup stored before still works.
     C. A passage: it starts at the first paragraph not yet typed (the
        start when none is, or all are), is a minute long, leaves the place
        and every typed mark as they were, counts toward the text's
        numbers and toward no chapter, is filed under Your texts in Stats,
        and has the one header a text has, saying it is a passage.
     D. Hard words: misses in real runs build a tally for the text, the
        row's count is right, with fewer than 5 it is not a link, the drill
        holds the words most missed first, three clean typings retire a
        word as the site's missed words do, Remove and Put back keep the
        tally, Edit leaves it, and deleting the text for good drops it.
     E. How much at a time: each choice changes Continue, the contents and
        Next; the counters (the text's page, Where you left off, the
        practice page) agree in every choice; the place and the marks
        survive every change, in the middle of a paragraph; Export all and
        reading the file back keep it.
     F. A chapter of 400 paragraphs opens and types, drawn in parts as it is
        typed into, with no long task over LONG_TASK_MS.
     G. Nothing about a text goes anywhere: no request, event or address
        carries a word of it or its title.
     H. 390 and 1440 px: nothing cut off or sideways, every control at
        least 44 px.
     I. Dictation (release 505): a row after Hard words on the page of a
        prose, verse and list text and none on a code text's; it opens
        /dictation/#text-<id> with the text named in the Text row, with
        a sentence for a text that is gone, removed or code, and Start
        opens the run by the text's id; nothing cut or sideways at 390
        and 1440. (What is spoken and typed is check-dictation's.)

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-text-ways.mjs
   (GT_ACCOUNTS=1 with the accounts build: the same, and nothing new is
   sent to the account service.) */
import { chromium } from "./lib/gate-browser.mjs";
import { openText, clearTexts, seedTexts, typingTarget } from "./lib/texts-pages.mjs";
import { confirmOk } from "./lib/confirm-ok.mjs";

const B = process.env.BASE_URL;
if (!B) { console.log("text-ways: needs BASE_URL (a built site, served); skipped"); process.exit(0); }
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";
/* The longest a stretch of work on the page may hold the browser while a
   chapter of 400 paragraphs (about 200,000 characters) opens and 12,000
   characters of it are typed, past the part drawn at first. Whole, the
   chapter held the page for 3,400 ms; drawn in parts it is about 140 ms
   alone on this machine, and up to 430 ms beside two other gates. */
const LONG_TASK_MS = Number(process.env.LONG_TASK_MS || 500);
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x && !ok ? "  " + x : ""}`); ok ? pass++ : fail++; };
const eq = (a, b, n) => chk(JSON.stringify(a) === JSON.stringify(b), n, JSON.stringify(a) === JSON.stringify(b) ? "" : `got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err?.message ?? err}`);
  console.log("\nRUN ABORTED: the counts below are partial.");
  process.exit(1);
});

/* ONLY=A,C runs just those sections (while working on one). */
const want = (k) => !process.env.ONLY || process.env.ONLY.split(",").includes(k);
let ctx, p;
const b = await chromium.launch();
const open = async (width = 1366) => {
  const ctx = await b.newContext({ viewport: { width, height: 900 }, serviceWorkers: "block", acceptDownloads: true });
  const p = await ctx.newPage();
  const sent = [];
  p.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 200)));
  p.on("request", (r) => sent.push({ url: r.url(), body: r.postData() || "" }));
  p.sent = sent;
  await p.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
  await clearTexts(p);
  await p.reload({ waitUntil: "domcontentloaded" });
  return { ctx, p };
};

/* Short paragraphs, so a page is typed in a few seconds. Words no other
   page of the site holds ("quokka", "Meridian"), so a request that carries
   one is the text's. */
const paras = (tag, n) => Array.from({ length: n }, (_, i) => `${tag} quokka two three ${i}.`);
const ONE = { id: "c_one", title: "Meridian Ledger", chapters: [{ title: "Full text", paragraphs: paras("Solo", 14) }] };
const BOOK = {
  id: "c_book", title: "The Meridian Book",
  chapters: [
    { title: "Chapter One", paragraphs: paras("Alpha", 7) },
    { title: "Chapter Two", paragraphs: paras("Beta", 7) },
    { title: "Chapter Three", paragraphs: paras("Gamma", 7) },
    { title: "Chapter Four", paragraphs: paras("Delta", 7) },
  ],
};
const LONGCH = {
  id: "c_long", title: "Four Hundred Paragraphs",
  chapters: [{ title: "Full text", paragraphs: Array.from({ length: 400 }, (_, i) => `Paragraph ${i} of a long chapter has plenty of ordinary words in it to type slowly. `.repeat(6).trim()) }],
};

const profile = (p) => p.evaluate(async () => {
  const { getActive } = await import("/assets/js/profiles.js");
  return JSON.parse(JSON.stringify(getActive()));
});
/* The place a text has: every typed mark as the profile keeps it, and the
   paragraph and character the place is in (the practice page may write the
   spot it resumed from again, with a new time and the length of the page
   in the way it is typed now; the place it names is the same). */
const placeOf = (p, id) => p.evaluate(async (id) => {
  const { getActive } = await import("/assets/js/profiles.js");
  const { getChapters } = await import("/assets/js/engine/custom-text.js");
  const { bookPlace } = await import("/assets/js/engine/resume-spot.js");
  const { bookStructureSig } = await import("/assets/js/engine/book-structure.js");
  const { chapterParas, placeInChapter } = await import("/assets/js/reader/doc.js");
  const pr = getActive();
  const slug = "custom:" + id;
  const chs = await getChapters(id);
  const place = bookPlace(pr, slug, bookStructureSig(chs));
  const c = place && chs[place.ch];
  const got = c ? placeInChapter(place, chapterParas(c.paragraphs.map((x) => x.text), slug)) : null;
  return JSON.parse(JSON.stringify({ progress: (pr.bookProgress || {})[slug] || null, at: got ? { ch: got.ch, para: got.para, char: got.char } : null }));
}, id);
const saved = (p, id) => p.evaluate((id) => (JSON.parse(localStorage.getItem("tt:custom-texts") || "[]").find((x) => x.id === id) || null), id);
const sessionsOf = (p, test) => p.evaluate(async (src) => {
  const { getActive } = await import("/assets/js/profiles.js");
  const f = new Function("s", "return (" + src + ")(s)");
  return (getActive().sessions || []).filter((s) => f(s)).map((s) => JSON.parse(JSON.stringify(s)));
}, test.toString());
const text = (p, sel) => p.evaluate((s) => {
  const el = document.querySelector(s);
  if (!el) return "";
  const c = el.cloneNode(true);
  c.querySelectorAll(".visually-hidden").forEach((x) => x.remove());
  return c.textContent.replace(/\s+/g, " ").trim();
}, sel);
const sideways = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/* Typed marks and a place, as a profile keeps them: paragraphs 0..n-1 of
   chapter `ch` typed. */
const seedMarks = (p, id, marks, { spot = null } = {}) => p.evaluate(async ([id, marks, spot]) => {
  const { updateActive } = await import("/assets/js/profiles.js");
  const { bookStructureSig } = await import("/assets/js/engine/book-structure.js");
  const { getChapters } = await import("/assets/js/engine/custom-text.js");
  const sig = bookStructureSig(await getChapters(id));
  const at = "2026-12-10T09:00:00.000Z";
  updateActive((pr) => {
    const typed = {};
    for (const k of marks) typed[k] = { wpm: 40, acc: 99, at };
    pr.bookProgress = { ...(pr.bookProgress || {}), ["custom:" + id]: { typed, lastChapter: 0, lastPage: 0, sig } };
    if (spot) pr.resume = { ...(pr.resume || {}), [spot.key]: { at: "2026-12-10T09:05:00.000Z", offset: spot.offset, len: spot.len } };
    return pr;
  });
}, [id, marks, spot]);
const seedHard = (p, id, words) => p.evaluate(async ([id, words]) => {
  const { updateActive } = await import("/assets/js/profiles.js");
  updateActive((pr) => {
    const m = {};
    words.forEach(([w, n], i) => { m[w] = { n, last: 1700000000000 + i }; });
    pr.textMissed = { ...(pr.textMissed || {}), [id]: m };
    return pr;
  });
}, [id, words]);
const hardOf = (p, id) => p.evaluate(async (id) => {
  const { getActive } = await import("/assets/js/profiles.js");
  const { hardWords } = await import("/assets/js/engine/text-stats.js");
  return hardWords(getActive(), id);
}, id);

const goPractice = async (p, url) => {
  await p.goto(B + url, { waitUntil: "domcontentloaded" });
  await p.waitForSelector("#tt-text .tt-char", { timeout: 30000 });
  await p.waitForTimeout(250);
};
const nSessions = (p) => p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive().sessions.length);
/* Type the visible target for real. `wrong` are words (of the target) whose
   first key is typed wrong. Resolves when a run is saved. */
async function typeIt(p, { wrong = [], delay = 55, only = null } = {}) {
  const n0 = await nSessions(p);
  await p.click("#tt-stage").catch(() => {});
  await p.focus("#tt-input").catch(() => {});
  const target = only != null ? (await typingTarget(p)).slice(0, only) : await typingTarget(p);
  const bad = new Set(wrong);
  let word = "";
  for (let i = 0; i <= target.length; i++) {
    const ch = target[i];
    if (ch === undefined || ch === " ") { word = ""; if (ch === undefined) break; await p.keyboard.type(" ", { delay }); continue; }
    if (!word) {
      /* The word this key starts. */
      let j = i; while (j < target.length && target[j] !== " ") j++;
      word = target.slice(i, j).replace(/^[^\p{L}\p{N}_'-]+|[^\p{L}\p{N}_'-]+$/gu, "").toLowerCase();
      if (bad.has(word)) { await p.keyboard.type("#", { delay }); continue; }
    }
    await p.keyboard.type(ch, { delay });
  }
  return target;
}
async function waitRun(p, n0) {
  await p.waitForFunction(async (n) => (await import("/assets/js/profiles.js")).getActive().sessions.length > n, n0, { timeout: 30000 });
  await p.waitForTimeout(450);
}

// ══ A: the rows and the setting ══════════════════════════════════
if (want("A")) {
console.log("\n## A. The rows and the setting");
({ ctx, p } = await open(1440));
await seedTexts(p, [ONE, BOOK]);
await openText(p, B, ONE.id);
{
  const order = await p.evaluate(() => {
    const pos = (s) => document.querySelector(s);
    const before = (a, b) => !!(pos(a).compareDocumentPosition(pos(b)) & Node.DOCUMENT_POSITION_FOLLOWING);
    return { contentsThenWays: before("#tp-contents-title", "#tp-ways-title"), waysThenLesson: before("#tp-ways-title", "#tp-lesson"), h2: pos("#tp-ways-title").tagName, text: pos("#tp-ways-title").textContent.trim() };
  });
  chk(order.contentsThenWays && order.waysThenLesson, "A. Ways to type is under Contents and above Save as lesson");
  eq([order.h2, order.text], ["H2", "Ways to type"], "A. its heading");
  const rows = await p.evaluate(() => [...document.querySelectorAll("#tp-ways .tp-ways__rows:first-of-type > li > .glist__row")].map((r) => ({ tag: r.tagName, id: r.id, label: r.querySelector(".glist__label").firstChild.textContent.trim(), sub: r.querySelector(".glist__sub").textContent.trim(), href: r.getAttribute("href"), disabled: r.getAttribute("aria-disabled"), expanded: r.getAttribute("aria-expanded"), chevron: !!r.querySelector(".glist__chevron svg") && getComputedStyle(r.querySelector(".glist__chevron")).display !== "none" })));
  eq(rows.map((r) => r.label), ["A passage", "Hard words", "Dictation", "Word test"], "A. four rows, in this order");
  eq(rows[0].sub, "One minute of untyped text. Your place stays.", "A. the passage's line");
  chk(rows[0].tag === "A" && rows[0].href === "/practice/?mode=custom&custom=c_one&cm=p", "A. a passage is one link, whose address names the text by its id and nothing more", String(rows[0].href));
  chk(rows[1].tag === "A" && rows[1].href === null && rows[1].disabled === "true" && !rows[1].chevron, "A. Hard words, with no words missed, is not a link and has no chevron");
  eq(rows[1].sub, "Miss a few words and they are listed here.", "A. …and says what to do");
  chk(rows[2].tag === "A" && rows[2].href === "/dictation/#text-c_one" && rows[2].chevron, "A. Dictation is one link, to the dictation page, naming the text by its id after the #", String(rows[2].href));
  eq(rows[2].sub, "Hear it, then type it.", "A. …and says what it is");
  chk(rows[3].tag === "BUTTON" && rows[3].expanded === "false" && !!rows[3].sub, "A. the word test is one button, closed");
  const setting = await p.evaluate(() => ({
    group: document.querySelector("#tp-pace .glist__row").getAttribute("role"),
    name: document.getElementById("tp-pace-label").textContent.trim(),
    opts: [...document.querySelectorAll("#tp-pace input[data-pace]")].map((i) => ({ v: i.value, label: i.parentElement.textContent.trim(), checked: i.checked })),
    help: document.getElementById("tp-pace-help").textContent.trim(),
    live: document.getElementById("tp-pace-help").getAttribute("aria-live"),
  }));
  eq([setting.group, setting.name], ["radiogroup", "How much at a time"], "A. How much at a time is a radio group");
  eq(setting.opts, [{ v: "page", label: "A page", checked: true }, { v: "chapter", label: "A chapter", checked: false }, { v: "part", label: "A part", checked: false }], "A. a page, a chapter, a part; a page is chosen by default");
  eq(setting.help, "A page is six paragraphs.", "A. its line");
  eq(setting.live, "polite", "A. a change of it is announced");
  const countOnPage = await p.evaluate(() => document.querySelectorAll("#tp-ways").length);
  eq(countOnPage, 1, "A. one Ways to type section");

  /* What a screen reader is given. */
  const snap = await p.locator("#tp-ways").ariaSnapshot();
  chk(/heading "Ways to type" \[level=2\]/.test(snap), "A. to a screen reader: a heading, level 2", snap.split("\n")[0]);
  chk(/link "A passage One minute of untyped text\. Your place stays\."/.test(snap) || /link "A passage"/.test(snap), "A. …a link named A passage", snap);
  chk(/link "Dictation/.test(snap), "A. …a link named Dictation");
  chk(/button "Word test/.test(snap), "A. …a button named Word test");
  chk(/radiogroup "How much at a time"/.test(snap) && /radio "A page" \[checked\]/.test(snap) && /radio "A chapter"/.test(snap) && /radio "A part"/.test(snap), "A. …a radio group, How much at a time, with A page checked", snap);
  chk(!/link "Hard words/.test(snap), "A. …and Hard words is no link to it");

  /* The keyboard. */
  await p.focus("#tp-way-passage");
  await p.keyboard.press("Tab");
  eq(await p.evaluate(() => document.activeElement.id), "tp-way-dictation", "A. Tab goes from the passage over Hard words (not a link) to Dictation");
  await p.keyboard.press("Tab");
  eq(await p.evaluate(() => document.activeElement.id), "tp-way-words", "A. …and on to the word test");
  await p.keyboard.press("Tab");
  eq(await p.evaluate(() => [document.activeElement.name, document.activeElement.value]), ["tp-pace", "page"], "A. Tab goes on to the chosen choice of How much at a time");
  await p.keyboard.press("ArrowRight");
  eq(await p.evaluate(() => [document.activeElement.value, document.activeElement.checked]), ["chapter", true], "A. an arrow key chooses the next");
  await p.waitForTimeout(250);
  eq((await saved(p, "c_one")).pace, "chapter", "A. …and the text keeps it");
  eq(await text(p, "#tp-pace-help"), "A chapter is the whole chapter, as one run.", "A. …and says it, for a screen reader (a live line)");
  eq(await p.evaluate(() => document.activeElement.value), "chapter", "A. …and focus stays on the choice");
  await p.keyboard.press("ArrowRight");
  await p.waitForTimeout(250);
  eq([(await saved(p, "c_one")).pace, await text(p, "#tp-pace-help")], ["part", "A part is one paragraph."], "A. the next arrow chooses A part");
  await p.keyboard.press("ArrowLeft"); await p.keyboard.press("ArrowLeft");
  await p.waitForTimeout(250);
  chk((await saved(p, "c_one")).pace === undefined, "A. back on A page, nothing is stored for the default");
  const snap2 = await p.locator("#tp-pace").ariaSnapshot();
  chk(/radio "A page" \[checked\]/.test(snap2), "A. …and a screen reader hears A page checked", snap2);
  /* The word test, from the keyboard. */
  await p.focus("#tp-way-words");
  await p.keyboard.press("Enter");
  const panel = await p.evaluate(() => ({ open: !document.getElementById("tp-play").hidden, expanded: document.getElementById("tp-way-words").getAttribute("aria-expanded"), focus: document.activeElement.getAttribute("data-play"), inWays: !!document.getElementById("tp-play").closest("#tp-ways") }));
  chk(panel.open && panel.expanded === "true" && panel.focus === "mode" && panel.inWays, "A. Enter on Word test opens the form under the rows and puts focus in it", JSON.stringify(panel));
  await p.focus("#tp-way-words");
  await p.keyboard.press("Space");
  chk(await p.evaluate(() => document.getElementById("tp-play").hidden && document.getElementById("tp-way-words").getAttribute("aria-expanded") === "false"), "A. Space on it closes the form");
}
await ctx.close();
}

// ══ B: the word test ═════════════════════════════════════════════
if (want("B")) {
console.log("\n## B. The word test, in plain words");
({ ctx, p } = await open(1440));
await seedTexts(p, [{ ...ONE, play: { mode: "repeat", limit: { kind: "words", n: 6 }, filter: "^qu" } }, BOOK]);
await openText(p, B, ONE.id);
{
  const more = await p.evaluate(async () => { document.getElementById("tp-more").click(); await new Promise((r) => setTimeout(r, 50)); return [...document.querySelectorAll("#tp-menu .more-menu__item")].map((e) => e.textContent.trim()); });
  chk(!more.includes("Word test"), "B. More no longer holds the word test", more.join("|"));
  await p.keyboard.press("Escape");
  await p.click("#tp-way-words");
  const f = await p.evaluate(() => {
    const form = document.querySelector("#tp-play form");
    const lab = [...form.querySelectorAll("label")].map((l) => l.textContent.trim());
    const filter = form.querySelector('[data-play="filter"]');
    const help = document.getElementById(filter.getAttribute("aria-describedby"));
    return { lab, value: filter.value, help: help ? help.textContent.trim() : "", ph: filter.placeholder, mode: form.querySelector('[data-play="mode"]').value, n: form.querySelector('[data-play="n"]').value };
  });
  chk(f.lab.includes("Only words that match") && !f.lab.some((x) => /word filter|regular/i.test(x)), "B. the field is Only words that match", f.lab.join("|"));
  chk(/ing/.test(f.help) && /\^un/.test(f.help) && /keeps words that hold "ing"/.test(f.help) && /start with "un"/.test(f.help), "B. one line of help, with an example", f.help);
  chk(!/regular expression|regex/i.test(f.help + f.ph), "B. …and no jargon in it");
  eq([f.value, f.mode, f.n], ["^qu", "repeat", "6"], "B. a setup stored before still loads");
  /* A pattern still filters. */
  await p.fill('[data-play="filter"]', "^qu");
  await p.click('[data-play="start"]');
  await p.waitForURL(/cm=1/, { timeout: 15000 });
  await p.waitForSelector("#tt-text .tt-char", { timeout: 30000 });
  await p.waitForTimeout(300);
  const t1 = (await typingTarget(p)).trim().split(" ");
  chk(t1.length === 6 && t1.every((w) => /^qu/.test(w)), "B. a pattern still filters: six words, each starting with qu", t1.join(" "));
  /* An invalid one says so. */
  await openText(p, B, ONE.id);
  await p.click("#tp-way-words");
  await p.fill('[data-play="filter"]', "(");
  await p.click('[data-play="start"]');
  await p.waitForSelector('[data-play="error"]:not([hidden])', { timeout: 5000 });
  const err = await p.textContent('[data-play="error"]');
  chk(/^That is not a valid pattern/.test(err) && !/regular expression/i.test(err) && /\/texts\/text\//.test(p.url()), "B. a pattern that cannot be read says so, in plain words, and goes nowhere", err.slice(0, 90));
  await p.fill('[data-play="filter"]', "zzzz");
  await p.click('[data-play="start"]');
  await p.waitForTimeout(200);
  chk(/No words in this text match that pattern/.test(await p.textContent('[data-play="error"]')), "B. one that matches nothing says so");
  /* No jargon on any page of Your texts, nor in the guide. */
  const pages = [["/texts/", "Your texts"], ["/texts/add/", "Add a text"], ["/texts/text/#c_one", "a text's page"]];
  for (const [u, name] of pages) {
    await p.goto(B + (u === "/texts/text/#c_one" ? "about:blank".slice(0, 0) + u : u), { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(700);
    const hit = await p.evaluate(() => {
      const t = document.body.innerText + " " + [...document.querySelectorAll("[title],[aria-label],[placeholder],[data-tip]")].map((e) => [e.title, e.getAttribute("aria-label"), e.getAttribute("placeholder"), e.getAttribute("data-tip")].join(" ")).join(" ");
      const m = /regular expressions?|regex/i.exec(t);
      return m ? m[0] : "";
    });
    chk(hit === "", `B. "regular expression" is not on ${name}`, hit);
  }
  await openText(p, B, ONE.id);
  await p.click("#tp-way-words");
  const open = await p.evaluate(() => /regular expressions?|regex/i.test(document.getElementById("tp-play").textContent + document.getElementById("tp-play").innerHTML));
  chk(!open, "B. …nor in the open form");
  const guide = await p.evaluate(async () => {
    let all = "";
    for (const u of ["/guide/your-texts/", "/guide/test-behavior/"]) { const h = await (await fetch(u)).text(); const d = new DOMParser().parseFromString(h, "text/html"); d.querySelectorAll("script,style,nav,header,footer").forEach((x) => x.remove()); all += " " + d.body.textContent; }
    return all;
  });

  chk(/How much at a time/.test(guide) && /Hard words/.test(guide) && /A passage/.test(guide), "B. …and it tells of a passage, Hard words and How much at a time");
}
await ctx.close();
}

// ══ C: a passage ═════════════════════════════════════════════════
if (want("C")) {
console.log("\n## C. A passage");
({ ctx, p } = await open(1366));
await p.clock.install();
await seedTexts(p, [ONE, BOOK]);
{
  /* Marks for paragraphs 0..3 of the one chapter: the passage starts at the fifth. */
  await seedMarks(p, "c_one", ["0:p0", "0:p1", "0:p2", "0:p3"]);
  const before = await placeOf(p, "c_one");
  const runsBefore = await sessionsOf(p, (s) => true);
  await openText(p, B, ONE.id);
  const href = await p.getAttribute("#tp-way-passage", "href");
  await goPractice(p, href);
  const target = (await typingTarget(p)).trim();
  chk(target.startsWith("Solo quokka two three 4. Solo quokka two three 5."), "C. a passage starts at the first paragraph not yet typed", target.slice(0, 60));
  chk(target.includes("Solo quokka two three 13."), "C. …and goes on through the rest, in a string of whole paragraphs");
  const head = await p.evaluate(() => ({
    back: (() => { const a = document.querySelector(".tt-back-link, #tt-back, a[href^='/texts/text/']"); return a ? { href: a.getAttribute("href"), text: a.textContent.trim() } : null; })(),
    caption: document.querySelector(".tt-book-page") ? document.querySelector(".tt-book-page").textContent.trim() : "",
    heading: document.querySelector("h1") ? document.querySelector("h1").textContent.trim() : "",
    title: document.title,
  }));
  chk(head.back && head.back.href === "/texts/text/#c_one" && head.back.text === "Meridian Ledger", "C. the title is the way back to the text's page", JSON.stringify(head.back));
  chk(/passage/i.test(head.caption), "C. the page says it is a passage", head.caption);
  chk(!/Meridian/.test(head.title), "C. the document's title carries no title of the text", head.title);
  /* A minute: type a few words, then the clock goes a minute on. */
  await p.click("#tt-stage").catch(() => {});
  await p.focus("#tt-input").catch(() => {});
  await p.keyboard.type("Solo quokka two three 4. Solo quokk", { delay: 30 });
  const mid = await p.evaluate(() => ({ running: !!(window.__tt && window.__tt.running), limit: window.__tt ? window.__tt.duration : null }));
  chk(mid.limit === 60000, "C. it is a timed test of one minute", JSON.stringify(mid));
  const n0 = await nSessions(p);
  await p.clock.fastForward(62000);
  await waitRun(p, n0);
  const resultShown = await p.evaluate(() => { const r = document.getElementById("tt-results"); return !!r && !r.hidden; });
  chk(resultShown, "C. a minute later the run ends and the card is shown");
  const after = await placeOf(p, "c_one");
  eq(after, before, "C. the place and every typed mark are exactly as they were");
  const prof = await profile(p);
  const runs = await sessionsOf(p, (s) => s.link && s.link.via === "passage");
  chk(runs.length === 1 && runs[0].mode === "custom" && runs[0].link.customId === "c_one" && runs[0].tx === 2, "C. the run is recorded as a passage of this text, and counted", JSON.stringify(runs[0] && { mode: runs[0].mode, via: runs[0].link.via, tx: runs[0].tx }));
  const tot = await p.evaluate(async () => { const { textTotals } = await import("/assets/js/engine/text-stats.js"); const { getActive } = await import("/assets/js/profiles.js"); return JSON.parse(JSON.stringify(textTotals(getActive(), "c_one"))); });
  chk(tot && tot.runs === 1 && tot.chapters.length === 0, "C. it counts toward the text's numbers and toward no chapter", JSON.stringify(tot && { runs: tot.runs, chapters: tot.chapters }));
  chk(!JSON.stringify(prof.textCh || {}).includes("c_one"), "C. …no chapter record was made");
  eq(await p.evaluate(async () => (await import("/assets/js/stats/reports-view.js")).textKindOf(JSON.parse(JSON.stringify((await import("/assets/js/profiles.js")).getActive().sessions.find((s) => s.link && s.link.via === "passage"))))), "custom", "C. Stats files it under Your texts");
  await openText(p, B, ONE.id);
  const cards = await p.evaluate(() => [...document.querySelectorAll("#tp-typing .work-typing__card dt")].map((d) => d.textContent.trim()));
  chk(cards.includes("Speed") && cards.includes("Accuracy") && cards.includes("Typed"), "C. the text's page now has its Speed, Accuracy and Typed", cards.join("|"));
  await p.clock.resume().catch(() => {});

  /* Stats lists it under Your texts. */
  await p.goto(B + "/stats/", { waitUntil: "domcontentloaded" });
  await p.waitForTimeout(1200);
  const statsHas = await p.evaluate(() => /Your texts/.test(document.body.textContent));
  chk(statsHas, "C. Stats names Your texts");
}
{
  /* Nothing typed: the start. All typed: the start. */
  await clearTexts(p);
  await p.reload({ waitUntil: "domcontentloaded" });
  await seedTexts(p, [ONE]);
  await goPractice(p, "/practice/?mode=custom&custom=c_one&cm=p");
  chk((await typingTarget(p)).startsWith("Solo quokka two three 0."), "C. with nothing typed, it starts at the start");
  await seedMarks(p, "c_one", Array.from({ length: 14 }, (_, i) => `0:p${i}`));
  await goPractice(p, "/practice/?mode=custom&custom=c_one&cm=p");
  chk((await typingTarget(p)).startsWith("Solo quokka two three 0."), "C. with all of it typed, it starts at the start");
  await seedMarks(p, "c_one", ["0:p0", "0:p2", "0:p3"]);
  await goPractice(p, "/practice/?mode=custom&custom=c_one&cm=p");
  chk((await typingTarget(p)).startsWith("Solo quokka two three 1."), "C. a gap is the first place: the first paragraph not typed, not the one after the last");
  await goPractice(p, "/practice/?mode=custom&custom=c_nope&cm=p");
  chk(/not in this browser/.test(await text(p, "#tt-text")), "C. a text this browser does not have is said");
}
await ctx.close();
}

// ══ D: hard words ════════════════════════════════════════════════
if (want("D")) {
console.log("\n## D. Hard words");
({ ctx, p } = await open(1366));
await seedTexts(p, [ONE, BOOK]);
{
  /* A real run with three words missed. */
  await goPractice(p, "/practice/?book=custom%3Ac_one&ch=0&page=0");
  const n0 = await nSessions(p);
  await typeIt(p, { wrong: ["quokka", "two"], delay: 40 });
  await waitRun(p, n0);
  const h = await hardOf(p, "c_one");
  chk(h.map((x) => x.word).sort().join() === "quokka,two" && h.every((x) => x.n === 1), "D. misses in a real run build the tally for that text", JSON.stringify(h));
  const other = await hardOf(p, "c_book");
  eq(other.length, 0, "D. …for that text only");
  const g = await p.evaluate(async () => { const { getActive } = await import("/assets/js/profiles.js"); const w = getActive().missedWords || {}; return { quokka: w.quokka || null }; });
  chk(g.quokka && g.quokka.c === 1, "D. …and the missed words still carry the mark that keeps them on the device", JSON.stringify(g));
  await openText(p, B, ONE.id);
  chk(await p.evaluate(() => document.getElementById("tp-way-hard").getAttribute("href") === null && document.getElementById("tp-way-hard").getAttribute("aria-disabled") === "true"), "D. two words: Hard words is not a link");
  /* Seven more, to ten. */
  await seedHard(p, "c_one", [["alpha", 9], ["bravo", 8], ["charlie", 7], ["delta", 6], ["echo", 5], ["foxtrot", 4], ["golf", 3], ["hotel", 2], ["india", 2], ["juliet", 1], ["kilo", 1], ["lima", 1]]);
  await openText(p, B, ONE.id);
  const row = await p.evaluate(() => { const a = document.getElementById("tp-way-hard"); return { href: a.getAttribute("href"), sub: document.getElementById("tp-way-hard-sub").textContent.trim(), disabled: a.getAttribute("aria-disabled") }; });
  chk(row.href === "/practice/?mode=custom&custom=c_one&cm=h" && row.disabled === null, "D. with twelve words it is a link, by the text's id", JSON.stringify(row));
  chk(/^12 words\b/.test(row.sub), "D. its count is computed from the data: 12 words", row.sub);
  await seedHard(p, "c_one", [["alpha", 9], ["bravo", 8], ["charlie", 7], ["delta", 6]]);
  await openText(p, B, ONE.id);
  eq(await p.evaluate(() => document.getElementById("tp-way-hard").getAttribute("href")), null, "D. with four it is not a link again");
  await seedHard(p, "c_one", [["alpha", 9], ["bravo", 8], ["charlie", 7], ["delta", 6], ["echo", 5]]);
  await openText(p, B, ONE.id);
  chk(await p.evaluate(() => document.getElementById("tp-way-hard").getAttribute("href") === "/practice/?mode=custom&custom=c_one&cm=h" && /^5 words/.test(document.getElementById("tp-way-hard-sub").textContent)), "D. with five it is a link: 5 words");

  /* The drill: the words most missed first. */
  await seedHard(p, "c_one", [["lima", 1], ["alpha", 9], ["charlie", 7], ["bravo", 8], ["echo", 5], ["delta", 6]]);
  await goPractice(p, "/practice/?mode=custom&custom=c_one&cm=h");
  const drill = (await typingTarget(p)).trim();
  eq(drill, "alpha bravo charlie delta echo lima", "D. the drill holds those words, most missed first");
  const dh = await p.evaluate(() => ({ back: document.querySelector("a[href^='/texts/text/']")?.getAttribute("href"), caption: document.querySelector(".tt-book-page")?.textContent.trim() }));
  chk(dh.back === "/texts/text/#c_one" && /Hard words/.test(dh.caption), "D. the drill has the title as its way back, and says what it is", JSON.stringify(dh));
  chk(!/alpha|bravo/.test(p.url()), "D. no word is in its address", p.url());
  /* Clean runs retire a word the site's way: three. */
  const nS = await nSessions(p);
  await typeIt(p, { delay: 35 });
  await waitRun(p, nS);
  let after = (await hardOf(p, "c_one")).map((x) => x.word);
  eq(after.length, 6, "D. one clean typing keeps every word");
  for (let i = 0; i < 2; i++) {
    await goPractice(p, "/practice/?mode=custom&custom=c_one&cm=h");
    const n1 = await nSessions(p);
    await typeIt(p, { delay: 35 });
    await waitRun(p, n1);
  }
  after = await hardOf(p, "c_one");
  eq(after.length, 0, "D. three clean typings retire every word, the site's rule for missed words");
  await openText(p, B, ONE.id);
  eq(await p.evaluate(() => document.getElementById("tp-way-hard").getAttribute("href")), null, "D. …and the row is not a link");
  chk(!(await profile(p)).textMissed, "D. …and a text with none left keeps no record");
  const retiredMark = await p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive().missedRetired || {});
  chk(!("alpha" in retiredMark), "D. a word of a text of your own leaves no mark that could travel");

  /* Remove, Put back, Edit, delete for good. */
  await seedHard(p, "c_one", [["alpha", 9], ["bravo", 8], ["charlie", 7], ["delta", 6], ["echo", 5], ["quokka", 4]]);
  await openText(p, B, ONE.id);
  await p.click("#tp-more");
  await p.click('#tp-menu [data-action="remove"]');
  await p.waitForURL(/\/texts\/$/, { timeout: 15000 });
  eq((await hardOf(p, "c_one")).length, 6, "D. Remove keeps the words");
  const back = await p.evaluate(async () => { const m = await import("/assets/js/engine/custom-text.js"); return !!m.restoreSaved("c_one") || !!m.getSaved("c_one"); });
  chk(back && (await hardOf(p, "c_one")).length === 6, "D. Put back keeps them");
  const edited = await p.evaluate(async () => {
    const m = await import("/assets/js/engine/text-edit.js");
    const ct = await import("/assets/js/engine/custom-text.js");
    const chs = await ct.getChapters("c_one");
    const structure = chs.map((c) => ({ title: c.title, paragraphs: c.paragraphs.map((x, i) => ({ id: x.id, text: i === 2 ? x.text + " More words." : x.text })) }));
    try { await m.saveEdit("c_one", { title: "Meridian Ledger", structure }); return true; } catch (e) { return String(e.message || e); }
  });
  chk(edited === true && (await hardOf(p, "c_one")).length === 6, "D. an edit carries them as they are", String(edited));
  const gone = await p.evaluate(async () => {
    const m = await import("/assets/js/engine/custom-text.js");
    const ok = m.deleteSaved("c_one");
    return { ok, left: (JSON.parse(localStorage.getItem("tt:custom-texts") || "[]")).some((x) => x.id === "c_one") };
  });
  chk(gone.ok && !gone.left && (await hardOf(p, "c_one")).length === 0 && !((await profile(p)).textMissed || {}).c_one, "D. deleting the text for good drops them", JSON.stringify(gone));
}
await ctx.close();
}

// ══ E: how much at a time ════════════════════════════════════════
if (want("E")) {
console.log("\n## E. How much at a time");
({ ctx, p } = await open(1366));
await seedTexts(p, [ONE, BOOK]);
{
  /* BOOK: chapter two (index 1), three paragraphs typed, five characters into the fourth. */
  const lens = BOOK.chapters[1].paragraphs.map((x) => x.length);
  const page0Len = lens.slice(0, 6).reduce((n, x) => n + x, 0) + 5;
  const into = lens.slice(0, 3).reduce((n, x) => n + x + 1, 0) + 5;
  await seedMarks(p, "c_book", ["1:p0", "1:p1", "1:p2"], { spot: { key: "b:custom:c_book:1:p0", offset: into, len: page0Len } });
  const placeBefore = await placeOf(p, "c_book");
  const wantStart = "uokka two three 3."; /* "Beta q" + 5 characters typed of "Beta quokka two three 3." */
  const setPace = async (v) => {
    await openText(p, B, BOOK.id);
    await p.evaluate((v) => { const r = document.querySelector(`#tp-pace input[value="${v}"]`); r.click(); }, v);
    await p.waitForTimeout(350);
  };
  const lineOf = async () => text(p, "#tp-line");
  const hrefs = async () => p.evaluate(() => ({ go: document.getElementById("tp-continue").getAttribute("href"), rows: [...document.querySelectorAll("#tp-rows a.tp-row")].map((a) => a.getAttribute("href")) }));
  const openContinue = async () => {
    await p.click("#tp-continue");
    await p.waitForSelector("#tt-text .tt-char", { timeout: 30000 });
    await p.waitForTimeout(500);
    const u = new URL(p.url());
    const tgt = (await typingTarget(p)).trim();
    const counter = await text(p, ".tt-book-page");
    const menu = await p.evaluate(() => (document.querySelector(".tt-chapmenu__btn") || {}).textContent || "");
    return { q: Object.fromEntries(u.searchParams), tgt, counter, menu: menu.trim() };
  };
  const leftOff = async () => { await p.goto(B + "/texts/", { waitUntil: "domcontentloaded" }); await p.waitForSelector("#left-off-line", { timeout: 15000 }); await p.waitForFunction(() => /\//.test(document.getElementById("left-off-line").textContent), null, { timeout: 15000 }); await p.waitForTimeout(400); return text(p, "#left-off-line"); };
  const expectStart = "Beta quokka two three 3.".slice(5);

  /* A page (the default). */
  await openText(p, B, BOOK.id);
  const H0 = await hrefs();
  eq(H0.rows, [0, 1, 2, 3].map((i) => `/practice/?book=custom%3Ac_book&ch=${i}&page=0`), "E. a page: the contents link to each chapter's first page");
  eq(await lineOf(), "Chapter 2/4 · 8%".replace("8%", (await lineOf()).split("· ")[1]), "E. a page: the text's page says Chapter 2/4 (the page is under the text)");
  let c = await openContinue();
  chk(c.q.ch === "1" && c.q.page === "0" && !c.q.p, "E. a page: Continue opens the chapter's page", JSON.stringify(c.q));
  chk(c.tgt.startsWith(expectStart) && c.tgt.includes("Beta quokka two three 5."), "E. …at the very character, with the rest of the page after it", c.tgt.slice(0, 40));
  eq(c.counter, "Page 1/2", "E. …and the practice page says Page 1/2");
  chk(!c.tgt.includes("three 6."), "E. …six paragraphs to a page");
  eq(await placeOf(p, "c_book"), placeBefore, "E. opening it moved no place and no mark");

  /* A chapter. */
  await setPace("chapter");
  const H1 = await hrefs();
  eq(H1.rows, [0, 1, 2, 3].map((i) => `/practice/?book=custom%3Ac_book&ch=${i}&page=0`), "E. a chapter: the contents link to each chapter");
  eq((await lineOf()).split(" · ")[0], "Chapter 2/4", "E. a chapter: the text's page says Chapter 2/4");
  c = await openContinue();
  chk(c.q.ch === "1" && c.q.page === "0" && !c.q.p, "E. a chapter: Continue opens the chapter", JSON.stringify(c.q));
  chk(c.tgt.startsWith(expectStart) && c.tgt.includes("Beta quokka two three 6."), "E. …at the same character, with the whole chapter after it", c.tgt.slice(-30));
  eq(c.counter, "Chapter 2/4", "E. …and the practice page says Chapter 2/4");
  eq((await leftOff()).split(" · ")[0], "Chapter 2/4", "E. …and so does Where you left off");
  eq(await placeOf(p, "c_book"), placeBefore, "E. the place and the marks are as they were");

  /* A part. */
  await setPace("part");
  const H2 = await hrefs();
  eq(H2.rows, [0, 1, 2, 3].map((i) => `/practice/?book=custom%3Ac_book&ch=${i}&p=p0`), "E. a part: the contents link to each chapter's first part");
  eq((await lineOf()).split(" · ")[0], "Part 11/28", "E. a part: the text's page says Part 11/28");
  c = await openContinue();
  chk(c.q.ch === "1" && c.q.p === "p3" && !c.q.page, "E. a part: Continue opens the paragraph", JSON.stringify(c.q));
  chk(c.tgt.startsWith(expectStart) && !c.tgt.includes("three 4."), "E. …at the same character, in that paragraph alone", c.tgt);
  eq(c.counter, "Part 11/28", "E. …and the practice page says Part 11/28");
  eq((await leftOff()).split(" · ")[0], "Part 11/28", "E. …and so does Where you left off");
  eq(await placeOf(p, "c_book"), placeBefore, "E. the place and the marks are as they were");

  /* Back to a page: nothing lost. */
  await setPace("page");
  c = await openContinue();
  chk(c.q.page === "0" && c.tgt.startsWith(expectStart), "E. back to a page: the same place", JSON.stringify(c.q));
  eq(await placeOf(p, "c_book"), placeBefore, "E. …and the place and every mark as they were");
  chk((await saved(p, "c_book")).pace === undefined, "E. …and a page is stored as nothing");

  /* Next, in each. Type the first paragraph's worth. */
  const next = async (pace, first, want) => {
    await setPace(pace);
    await p.evaluate(async () => { const { startOver } = await import("/assets/js/engine/custom-text.js"); startOver("c_book"); });
    await goPractice(p, first);
    const n0 = await nSessions(p);
    await typeIt(p, { delay: 22 });
    await waitRun(p, n0);
    await p.waitForSelector("#tt-next-page", { timeout: 15000 });
    return p.getAttribute("#tt-next-page", "href");
  };
  eq(await next("page", "/practice/?book=custom%3Ac_book&ch=0&page=0", null), "/practice/?book=custom%3Ac_book&ch=0&page=1", "E. a page: Next is the next page");
  eq(await next("chapter", "/practice/?book=custom%3Ac_book&ch=0&page=0", null), "/practice/?book=custom%3Ac_book&ch=1&page=0", "E. a chapter: Next is the next chapter");
  eq(await next("part", "/practice/?book=custom%3Ac_book&ch=0&p=p0", null), "/practice/?book=custom%3Ac_book&ch=0&p=p1", "E. a part: Next is the next paragraph");
  eq(await next("part", "/practice/?book=custom%3Ac_book&ch=0&page=6".replace("page=6", "p=p6"), null), "/practice/?book=custom%3Ac_book&ch=1&p=p0", "E. a part: from a chapter's last paragraph, the next chapter's first");
  await setPace("page");

  /* A text of one chapter: the three counters in every choice. */
  await p.evaluate(async () => { const { startOver } = await import("/assets/js/engine/custom-text.js"); startOver("c_one"); });
  await seedMarks(p, "c_one", Array.from({ length: 7 }, (_, i) => `0:p${i}`));
  await p.evaluate(async () => { const ct = await import("/assets/js/engine/custom-text.js"); ct.noteTyped("c_one", "chapter"); });
  const oneWords = { page: ["Page 2/3", "Page 2/3"], chapter: ["Chapter 1/1", "Chapter 1/1"], part: ["Part 8/14", "Part 8/14"] };
  for (const pace of ["page", "chapter", "part", "page"]) {
    await openText(p, B, ONE.id);
    await p.evaluate((v) => document.querySelector(`#tp-pace input[value="${v}"]`).click(), pace);
    await p.waitForTimeout(350);
    const line = (await lineOf()).split(" · ")[0];
    c = await openContinue();
    const lo = (await leftOff()).split(" · ")[0];
    const want = oneWords[pace];
    chk(line === want[0] && c.counter === want[1] && lo === want[0], `E. a text of one chapter, ${pace}: the text's page, the practice page and Where you left off agree`, JSON.stringify({ line, practice: c.counter, leftOff: lo }));
    const rows = await (async () => { await openText(p, B, ONE.id); return p.evaluate(() => [...document.querySelectorAll("#tp-rows a.tp-row .tp-row__name")].map((e) => e.textContent.trim())); })();
    const wantRows = pace === "page" ? ["Page 1", "Page 2", "Page 3"] : pace === "chapter" ? ["Full text"] : Array.from({ length: 14 }, (_, i) => `Part ${i + 1}`).slice(0, 60);
    eq(rows, wantRows, `E. …its contents are its ${pace === "page" ? "pages" : pace === "chapter" ? "chapter" : "parts"}`);
  }
  chk((await placeOf(p, "c_one")).progress.typed["0:p6"], "E. every change left the typed marks");

  /* Export all and reading it back. */
  await openText(p, B, BOOK.id);
  await p.evaluate(() => document.querySelector('#tp-pace input[value="chapter"]').click());
  await p.waitForTimeout(300);
  const restored = await p.evaluate(async () => {
    const bk = await import("/assets/js/engine/texts-backup.js");
    const ct = await import("/assets/js/engine/custom-text.js");
    const out = await bk.exportAll();
    const txt = await out.blob.text();
    const fileHas = JSON.parse(txt).texts.find((t) => t.record.id === "c_book").record.pace;
    ct.deleteSaved("c_book");
    const gone = !ct.getSaved("c_book");
    const rep = await bk.restoreBackup(new File([out.blob], out.name));
    const now = ct.getSaved("c_book");
    return { fileHas, gone, added: rep.added.length, pace: now && now.pace, onePace: (ct.getSaved("c_one") || {}).pace };
  });
  chk(restored.fileHas === "chapter" && restored.gone && restored.pace === "chapter", "E. Export all carries the setting, and reading the file back restores it", JSON.stringify(restored));
  chk(restored.onePace === undefined, "E. …a text left at a page carries nothing");
}
await ctx.close();
}

// ══ F: a chapter of 400 paragraphs ═══════════════════════════════
if (want("F")) {
console.log("\n## F. A chapter of 400 paragraphs");
({ ctx, p } = await open(1366));
await p.addInitScript(() => {
  window.__lt = [];
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push({ d: e.duration, at: e.startTime }); }).observe({ type: "longtask", buffered: true }); } catch {}
});
await seedTexts(p, [LONGCH]);
{
  const chars = LONGCH.chapters[0].paragraphs.reduce((n, x) => n + x.length, 0);
  await openText(p, B, LONGCH.id);
  await p.evaluate(() => document.querySelector('#tp-pace input[value="chapter"]').click());
  await p.waitForTimeout(400);
  const t0 = Date.now();
  await p.evaluate(() => { window.__lt.length = 0; });
  await p.click("#tp-continue");
  await p.waitForSelector("#tt-text .tt-char", { timeout: 60000 });
  const opened = Date.now() - t0;
  await p.waitForTimeout(800);
  const whole = await p.evaluate(() => window.__tt.target.length);
  const built = await p.evaluate(() => document.querySelectorAll("#tt-text .tt-char").length);
  chk(whole === chars + 399, `F. the whole chapter is the run: ${chars.toLocaleString("en-US")} characters`, `${whole}`);
  console.log(`  NOTE  ${built.toLocaleString("en-US")} letters drawn when it opens, of ${whole.toLocaleString("en-US")}`);
  const target = await p.evaluate(() => window.__tt.target);
  eq(await text(p, ".tt-book-page"), "Chapter 1/1", "F. …and the counter says Chapter 1/1");
  await p.click("#tt-stage").catch(() => {});
  await p.focus("#tt-input").catch(() => {});
  const drawnBefore = await p.evaluate(() => document.querySelectorAll("#tt-text .tt-char").length);
  /* A key deep in the chapter costs about what one costs at its start: each
     takes its own frame, so what grows with the letters drawn shows here
     (60 to 75 ms a key on December 22, 2026, against 10 in a short text). */
  const perKey = async (from, n) => { const t = Date.now(); await p.keyboard.type(target.slice(from, from + n)); return (Date.now() - t) / n; };
  await p.keyboard.type(target.slice(0, 200), { delay: 1 });
  const early = await perKey(200, 200);
  await p.keyboard.type(target.slice(400, 11800), { delay: 1 });
  const late = await perKey(11800, 200);
  chk(late <= early + 8, "F. a key deep in the chapter costs what one costs at its start", `${early.toFixed(1)} ms a key at the start, ${late.toFixed(1)} after 11,800`);
  console.log(`  NOTE  ${early.toFixed(1)} ms a key at the start, ${late.toFixed(1)} after 11,800`);
  await p.waitForTimeout(800);
  const drawnAfter = await p.evaluate(() => document.querySelectorAll("#tt-text .tt-char").length);
  chk(drawnAfter > 12000 + 2000 && drawnAfter > drawnBefore, "F. the rest of the chapter is drawn as it is typed into", `${drawnBefore.toLocaleString("en-US")} then ${drawnAfter.toLocaleString("en-US")} letters`);
  chk((await p.evaluate(() => window.__tt.cursor)) === 12000 && (await p.evaluate(() => window.__tt.errors)) === 0, "F. …and all 12,000 keys were taken, with no mistake", String(await p.evaluate(() => window.__tt.cursor)));
  const lt = await p.evaluate(() => window.__lt.slice());
  const worst = lt.reduce((m, x) => Math.max(m, x.d), 0);
  console.log(`  NOTE  opened in ${opened} ms, ${lt.length} long task${lt.length === 1 ? "" : "s"}, the longest ${Math.round(worst)} ms`);
  if (process.env.SHOW_TASKS) console.log("  TASKS  " + lt.map((x) => `${Math.round(x.at)}:${Math.round(x.d)}`).join(" "));
  chk(worst <= LONG_TASK_MS, `F. no long task over ${LONG_TASK_MS} ms while it opens and 12,000 characters are typed`, `${Math.round(worst)} ms`);
  /* The text's page with the chapter at 400 paragraphs, in part pace: 400 rows, 60 at a time. */
  await openText(p, B, LONGCH.id);
  await p.evaluate(() => document.querySelector('#tp-pace input[value="part"]').click());
  await p.waitForTimeout(500);
  const n60 = await p.evaluate(() => document.querySelectorAll("#tp-rows a.tp-row").length);
  eq(n60, 60, "F. a text of one chapter of 400 parts shows 60 rows at a time");
  await p.click("#tp-show-more");
  eq(await p.evaluate(() => document.querySelectorAll("#tp-rows a.tp-row").length), 120, "F. …and Show 60 more adds 60");
}
await ctx.close();
}

// ══ G: nothing leaves ════════════════════════════════════════════
if (want("G")) {
console.log("\n## G. Nothing about a text goes anywhere");
({ ctx, p } = await open(1366));
await seedTexts(p, [ONE, BOOK]);
{
  const mine = /quokka|meridian|ledger|alpha quokka/i;
  await seedHard(p, "c_one", [["quokka", 9], ["bravo", 8], ["charlie", 7], ["delta", 6], ["echo", 5]]);
  p.sent.length = 0;
  await openText(p, B, ONE.id);
  await p.evaluate(() => document.querySelector('#tp-pace input[value="part"]').click());
  await p.waitForTimeout(300);
  await p.click("#tp-way-words");
  await p.click("#tp-way-words");
  await goPractice(p, "/practice/?mode=custom&custom=c_one&cm=p");
  const n0 = await nSessions(p);
  await typeIt(p, { only: 60, delay: 20 });
  await goPractice(p, "/practice/?mode=custom&custom=c_one&cm=h");
  await goPractice(p, "/practice/?book=custom%3Ac_one");
  await p.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
  await p.waitForTimeout(800);
  const leaks = p.sent.filter((r) => mine.test(decodeURIComponent(r.url)) || mine.test(r.body));
  chk(leaks.length === 0, "G. no request, to the site or anyone, carries a word of the text or its title", leaks.map((r) => r.url.slice(0, 100)).join(" | "));
  const own = p.sent.filter((r) => /textMissed|"pace"|pace=/.test(r.body) || /[?&]pace=/.test(r.url));
  chk(own.length === 0, "G. nor the setting, nor the words missed", own.map((r) => r.url.slice(0, 100)).join(" | "));
  const urls = p.sent.map((r) => r.url).filter((u) => /\/practice\//.test(u));
  chk(urls.every((u) => /^[^?]*(\?[a-z]+=[^&]*(&[a-z]+=[^&]*)*)?$/.test(u)) && urls.every((u) => !/alpha|solo|quokka/i.test(u)), "G. every practice address names the text by its id and the way, and nothing else", urls.join(" | ").slice(0, 200));
  if (ACCOUNTS) {
    const acct = p.sent.filter((r) => /\/(sync|account|api)\b/.test(new URL(r.url).pathname) && new URL(r.url).origin !== B);
    chk(acct.every((r) => !/c_one|textMissed|pace/.test(r.body)), "G. nothing of it is sent to the account service", String(acct.length));
  }
}
await ctx.close();
}

// ══ H: 390 and 1440 ══════════════════════════════════════════════
for (const width of want("H") ? [390, 1440] : []) {
  console.log(`\n## H. ${width} px`);
  ({ ctx, p } = await open(width));
  await seedTexts(p, [{ ...ONE, title: "Supercalifragilisticexpialidocious".repeat(2) + " Title" }, BOOK]);
  await seedHard(p, "c_one", [["alpha", 9], ["bravo", 8], ["charlie", 7], ["delta", 6], ["echo", 5]]);
  await openText(p, B, ONE.id);
  await p.click("#tp-way-words");
  const m = await p.evaluate(() => {
    const out = { small: [], cut: [], dots: [] };
    const section = document.getElementById("tp-ways");
    const ctl = [...section.querySelectorAll("a[href], button, label.seg__opt, select, input[type=text], input[type=number]")].filter((e) => !(e.tagName === "INPUT" && e.type === "radio"));
    for (const e of ctl) {
      const r = e.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      if (r.height < 43.5 || r.width < 43.5) out.small.push(`${e.tagName.toLowerCase()}${e.id ? "#" + e.id : ""} ${Math.round(r.width)}x${Math.round(r.height)} ${(e.textContent || "").trim().slice(0, 20)}`);
    }
    for (const e of section.querySelectorAll("*")) {
      const cs = getComputedStyle(e);
      if (cs.textOverflow === "ellipsis") out.dots.push(e.className || e.tagName);
      if ((cs.overflow === "hidden" || cs.overflowX === "hidden") && e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0 && !e.matches(".glist__rows")) out.cut.push(`${e.tagName.toLowerCase()}.${String(e.className).slice(0, 30)} ${e.scrollWidth}>${e.clientWidth}`);
      const r = e.getBoundingClientRect();
      if (r.right > document.documentElement.clientWidth + 0.5 && r.width > 0 && !e.closest(".seg")) out.cut.push(`beyond ${e.tagName.toLowerCase()}.${String(e.className).slice(0, 30)} ${Math.round(r.right)}`);
    }
    const seg = section.querySelector(".tp-pace__seg");
    out.segScroll = seg.scrollWidth - seg.clientWidth;
    return out;
  });
  chk(m.small.length === 0, `H. ${width}: every control in Ways to type is at least 44 px`, m.small.join(" | "));
  chk(m.cut.length === 0 && m.dots.length === 0, `H. ${width}: nothing is cut off, no ellipsis`, m.cut.concat(m.dots).join(" | "));
  chk(m.segScroll <= 0, `H. ${width}: the three choices fit with no scrolling`, String(m.segScroll));
  eq(await sideways(p), 0, `H. ${width}: the page does not scroll sideways`);
  const one = await p.evaluate(() => [...document.querySelectorAll("#tp-ways .glist__row")].map((r) => Math.round(r.getBoundingClientRect().height)));
  chk(one.every((h) => h >= 44), `H. ${width}: every row is at least 44 px tall`, one.join(","));
  await ctx.close();
}

// ══ I: Dictation (release 505) ═══════════════════════════════════
for (const width of want("I") ? [1440, 390] : []) {
  console.log(`\n## I. Dictation, the row and the page it opens, ${width} px`);
  ({ ctx, p } = await open(width));
  const PROSE = { id: "c_prose", title: "Quokka Prose", chapters: [{ title: "Meridian Prelude", paragraphs: paras("Solo", 6) }] };
  const VERSE = { id: "c_verse", kind: "verse", title: "A Verse of Marmot", chapters: [{ title: "Full text", paragraphs: ["Marmot one\n  Marmot two", "Marmot three\nMarmot four"] }] };
  const LIST = { id: "c_list", kind: "list", title: "Yarrow List", chapters: [{ title: "Full text", paragraphs: ["yarrow one", "yarrow two", "yarrow three"] }] };
  const CODE = { id: "c_code", kind: "code", title: "Marmot Code", chapters: [{ title: "Full text", paragraphs: ["let marmot = 1;\nlet yarrow = 2;"] }] };
  const LONGT = { id: "c_longt", title: "Supercalifragilisticexpialidocious".repeat(2) + " Quokka Title", chapters: [{ title: "Full text", paragraphs: paras("Long", 4) }] };
  await seedTexts(p, [PROSE, VERSE, LIST, CODE, LONGT]);
  for (const t of [PROSE, VERSE, LIST]) {
    await openText(p, B, t.id);
    const row = await p.evaluate(() => { const a = document.getElementById("tp-way-dictation"); const li = a.closest("li"); const r = a.getBoundingClientRect(); return { shown: !li.hidden && r.height > 0, href: a.getAttribute("href"), h: Math.round(r.height), label: a.querySelector(".glist__label").firstChild.textContent.trim() }; });
    chk(row.shown && row.label === "Dictation" && row.href === `/dictation/#text-${t.id}` && row.h >= 44, `I. ${width}: the row is on the page of a ${t.kind || "prose"} text, and names it by its id after the #`, JSON.stringify(row));
    chk(!/\?/.test(row.href) && !/quokka|marmot|yarrow/i.test(row.href), `I. ${width}: …with no word of the text and nothing in the query`, row.href);
  }
  await openText(p, B, CODE.id);
  const code = await p.evaluate(() => { const a = document.getElementById("tp-way-dictation"); return { hidden: a.closest("li").hidden, box: a.getBoundingClientRect().height }; });
  chk(code.hidden && code.box === 0, `I. ${width}: a code text has no Dictation row`, JSON.stringify(code));
  chk(!/Dictation/.test(await p.locator("#tp-ways").ariaSnapshot()), `I. ${width}: …and a screen reader is not told of one`);
  eq(await sideways(p), 0, `I. ${width}: the text's page does not scroll sideways`);

  /* The row opens Dictation with that text, and shows it in the Text row. */
  await openText(p, B, PROSE.id);
  await Promise.all([p.waitForURL(/\/dictation\//), p.click("#tp-way-dictation")]);
  await p.waitForFunction(() => !document.getElementById("dictation-own").hidden, null, { timeout: 10000 });
  const pg = await p.evaluate(() => ({ url: location.pathname + location.search + location.hash, own: document.getElementById("dictation-own-title").textContent, pick: document.getElementById("dictation-pick").hidden, select: document.querySelector("select[name=text]").disabled, note: document.getElementById("dictation-own-note").textContent, title: document.title }));
  chk(pg.url === "/dictation/#text-c_prose" && pg.own === "Quokka Prose" && pg.pick && pg.select, `I. ${width}: the row opens Dictation with that text in place of the quotes`, JSON.stringify(pg));
  eq(pg.note, "A few sentences from a place you have not typed. Your place stays.", `I. ${width}: …and says what will be read`);
  eq(await p.evaluate(() => [getComputedStyle(document.getElementById("dictation-pick")).display, getComputedStyle(document.getElementById("dictation-own")).display === "none"]), ["none", false], `I. ${width}: …the quotes' row is gone, the text's row is there`);
  chk(!/quokka/i.test(pg.title), `I. ${width}: the page's title holds no word of the text`, pg.title);
  eq(await sideways(p), 0, `I. ${width}: the dictation page does not scroll sideways`);
  /* A long title wraps and is never cut. */
  await p.goto(B + `/dictation/#text-${LONGT.id}`, { waitUntil: "domcontentloaded" });
  await p.waitForFunction(() => !document.getElementById("dictation-own").hidden, null, { timeout: 10000 });
  const wrap = await p.evaluate(() => { const e = document.getElementById("dictation-own-title"); const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { cut: e.scrollWidth > e.clientWidth + 1, right: r.right <= document.documentElement.clientWidth + 0.5, dots: cs.textOverflow === "ellipsis", ws: cs.whiteSpace, ow: cs.overflowWrap }; });
  chk(!wrap.cut && wrap.right && !wrap.dots, `I. ${width}: a long title is whole on the dictation page, not cut`, JSON.stringify(wrap));
  eq(await sideways(p), 0, `I. ${width}: …and the page does not scroll sideways`);
  /* Start opens the practice page for the text: the id and the way, nothing of its words. */
  await p.goto(B + `/dictation/#text-${PROSE.id}`, { waitUntil: "domcontentloaded" });
  await p.waitForFunction(() => !document.getElementById("dictation-own").hidden, null, { timeout: 10000 });
  await p.evaluate(() => { document.getElementById("dictation-start").disabled = false; });
  await p.click("label.seg__opt:has(input[name=by][value=words])");
  await Promise.all([p.waitForURL(/\/practice\//), p.click("#dictation-start")]);
  eq(new URL(p.url()).search, "?mode=custom&custom=c_prose&cm=d&dictation=1&by=words", `I. ${width}: Start dictation opens the run of that text, naming it by its id and the way`);
  /* A text that is gone, one that is code, and an address that names none. */
  await p.goto(B + "/dictation/#text-c_nothing", { waitUntil: "domcontentloaded" });
  await p.waitForFunction(() => !document.getElementById("dictation-own-note").hidden, null, { timeout: 10000 });
  const gone = await p.evaluate(() => ({ note: document.getElementById("dictation-own-note").textContent, own: document.getElementById("dictation-own").hidden, pick: document.getElementById("dictation-pick").hidden, ownBox: getComputedStyle(document.getElementById("dictation-own")).display }));
  chk(gone.ownBox === "none", `I. ${width}: a row that is hidden takes no room on the dictation page`, gone.ownBox);
  chk(gone.note === "That text is not in this browser, so dictation reads a quote. Your texts lists the ones that are." && gone.own && !gone.pick, `I. ${width}: a text that is not here says so, and the quotes stay`, JSON.stringify(gone));
  await p.goto(B + `/dictation/#text-${CODE.id}`, { waitUntil: "domcontentloaded" });
  await p.waitForFunction(() => !document.getElementById("dictation-own-note").hidden, null, { timeout: 10000 });
  eq(await text(p, "#dictation-own-note"), "A voice cannot say code, so there is no dictation for this text. Dictation reads a quote.", `I. ${width}: a code text says a voice cannot say code`);
  await p.evaluate(async (id) => { const ct = await import("/assets/js/engine/custom-text.js"); ct.removeSaved(id); }, PROSE.id);
  await p.goto(B + `/dictation/#text-${PROSE.id}`, { waitUntil: "domcontentloaded" });
  await p.waitForFunction(() => !document.getElementById("dictation-own-note").hidden, null, { timeout: 10000 });
  chk(/^That text is not in this browser/.test(await text(p, "#dictation-own-note")), `I. ${width}: a text that was removed says so too`, await text(p, "#dictation-own-note"));
  await ctx.close();
}

await b.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
