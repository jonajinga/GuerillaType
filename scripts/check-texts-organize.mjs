#!/usr/bin/env node
/* Find and file (plans/your-texts.md, release 7; finding 12): search, the
   order and folders on Your texts.

     A. Quiet until needed: with three texts no search and no order are
        drawn, with four they are; a folder pop-up is drawn only once a
        folder exists; with no folder the line is as it was.
     B. The order: Recent, Title, Added, Progress and Length sort as
        specified; the choice is kept across a reload; the pop-up is a
        menu from the keyboard (arrows, Enter, Escape, focus back).
     C. Search: a title first, then the words inside a text with the
        chapter or page and the whole sentence; case and accents ignored;
        the count said politely; nothing found says so; Escape and Clear
        empty the field; a removed text is not searched; Where you left
        off is not filtered.
     D. A long sentence is shown from its start to the end of the clause
        that holds the words, with no ellipsis.
     E. A text of two million characters does not block typing: the
        longest task and the longest wait for a frame while typing are
        held under a stated bound.
     F. Nothing about a search or a folder name leaves the page: no
        request, no event, no address, no stored key holds the query.
     G. Folders: made from a text's page; a text moved in and out, with
        the line under its title and the words said; the list's pop-up
        with counts; the filter; a row's folder line; rename; delete (its
        texts stay); the chosen folder kept for the tab only.
     H. A phone (390 px): Search, the order, and Add on one line, the
        folder inside the order's menu as a second group, every control 44
        px, nothing cut off and nothing sideways, at 390 and 1440.
     I. Export all carries the folders and each text's folder; reading the
        file in an empty browser makes them; a file without folders reads
        as before.
     J. Remove and put back keeps the folder; a folder deleted meanwhile
        sends the text back to none.
     K. A refused write says so and leaves nothing half done.
     L. The guide says what is true.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-texts-organize.mjs */
import { readFile, writeFile, mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "./lib/gate-browser.mjs";
import { openTexts, openText, openAdd, clearTexts, seedTexts, pressItem } from "./lib/texts-pages.mjs";
import { FIND_FROM } from "../src/assets/js/pages/texts-find.js";

const B = process.env.BASE_URL;
if (!B) { console.log("texts-organize: needs BASE_URL (a built site, served); skipped"); process.exit(0); }
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
const eq = (a, b, n) => chk(JSON.stringify(a) === JSON.stringify(b), n, JSON.stringify(a) === JSON.stringify(b) ? "" : `got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err?.message ?? err}`);
  console.log("\nRUN ABORTED: the counts below are partial.");
  process.exit(1);
});

/* The longest a task and a wait for a frame may be while a person types
   into the search field, with two million characters stored. */
const BOUND_TASK_MS = 120;
const BOUND_FRAME_MS = 250;

const b = await chromium.launch();
const open = async ({ width = 1366, height = 900 } = {}) => {
  const ctx = await b.newContext({ viewport: { width, height }, serviceWorkers: "block", acceptDownloads: true });
  await ctx.addInitScript(() => {
    window.__ttEvents = [];
    window.umami = { track: (name, props) => { window.__ttEvents.push({ name, props: props || {} }); } };
  });
  const seen = [];
  const p = await ctx.newPage();
  p.on("request", (r) => seen.push(`${r.method()} ${r.url()} ${r.postData() || ""}`));
  p.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 200)));
  await p.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
  await clearTexts(p);
  await p.reload({ waitUntil: "domcontentloaded" });
  return { ctx, p, seen };
};

const paras = (tag, n) => Array.from({ length: n }, (_, i) => `${tag} one two three ${i}.`);
const two = (id) => [{ title: "One", paragraphs: paras(id, 4) }, { title: "Two", paragraphs: paras(id + "b", 4) }];
const lsGet = (p, k) => p.evaluate((k) => JSON.parse(localStorage.getItem(k) || "null"), k);
const rowTitles = (p) => p.$$eval("#saved-list .saved-item .saved-item__title", (els) => els.map((e) => e.textContent.trim()));
const sideways = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const text = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); return e ? e.textContent.replace(/\s+/g, " ").trim() : null; }, sel);
const shown = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); return !!e && !e.hidden && e.getClientRects().length > 0; }, sel);
const toastText = (p) => p.evaluate(() => { const e = document.querySelector("#toast .toast__text"); return e ? e.textContent : ""; });
const waitToast = (p, re) => p.waitForFunction((src) => { const e = document.querySelector("#toast .toast__text"); return !!e && new RegExp(src).test(e.textContent); }, re.source, { timeout: 5000 }).then(() => true, () => false);
const focusInfo = (p) => p.evaluate(() => { const a = document.activeElement; return a ? (a.id || a.className || a.tagName) : ""; });
/* Text drawn cut off: an ellipsis, or a block whose words run past its box. */
const cutOff = (p) => p.evaluate(() => {
  const sel = ".saved-item__title,.saved-item__folder,.saved-item__found,.saved-item__tags,.texts-pop__text,.texts-found,.more-menu__label,.tp-folder,.tp-move__opt";
  return [...document.querySelectorAll(sel)].filter((el) => {
    if (!el.getClientRects().length) return false;
    const cs = getComputedStyle(el);
    return cs.textOverflow === "ellipsis" || (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1) || (cs.overflow !== "visible" && el.scrollHeight > el.clientHeight + 1 && cs.display !== "inline");
  }).map((el) => el.className.toString().slice(0, 40));
});
const heights = (p, sels) => p.evaluate((ss) => ss.map((s) => { const e = document.querySelector(s); return e && e.getClientRects().length ? Math.round(e.getBoundingClientRect().height) : 0; }), sels);

/* How far a text is: n of its eight paragraphs typed (the place the practice page keeps). */
const typedMarks = (p, id, n) => p.evaluate(async ({ id, n }) => {
  const { updateActive } = await import("/assets/js/profiles.js");
  const at = "2026-12-10T09:00:00.000Z";
  updateActive((x) => {
    const typed = {};
    for (let i = 0; i < n; i++) typed[`${i < 4 ? 0 : 1}:p${i % 4}`] = { wpm: 44, acc: 97, at };
    x.bookProgress = { ...(x.bookProgress || {}), ["custom:" + id]: { typed, lastChapter: n > 4 ? 1 : 0, lastPage: 0 } };
    return x;
  });
}, { id, n });

/* Five texts with known titles, dates, lengths and progress. */
const SENT_LONG = `Before the long season began, the old orchard keeper counted every crate of fruit in the cold barn by the river, wrote each number in a book that smelled of smoke, and told the boys that the mangosteen season was the only one worth waiting for, though nobody could say why he thought so, and then he went on counting well into the evening, long after the others had gone home to their suppers and their beds, while the lamps burned low and the river ran on past the barn without a sound.`;
const SEED = [
  { id: "c_zebra", title: "Zebra stories", createdAt: "2026-12-01T10:00:00.000Z", bytes: 3000, chapters: [{ title: "Full text", paragraphs: [...paras("zebra", 18), "The herd rested. Nobody counted the stripes twice, said the guide.", ...paras("zebrab", 3)] }] },
  { id: "c_apple10", title: "apple orchard 10", createdAt: "2026-12-05T10:00:00.000Z", bytes: 1000, typedAt: "2026-12-10T09:00:00.000Z", chapters: two("a10") },
  { id: "c_apple2", title: "Apple orchard 2", createdAt: "2026-12-03T10:00:00.000Z", bytes: 5000, typedAt: "2026-12-11T09:00:00.000Z", chapters: two("a2") },
  { id: "c_mango", title: "Mango notes", createdAt: "2026-12-07T10:00:00.000Z", bytes: 2000, chapters: [{ title: "One", paragraphs: ["An apple fell near the gate. The cat watched it roll.", SENT_LONG, ...paras("mango", 2)] }, { title: "Two", paragraphs: paras("mangob", 4) }] },
  { id: "c_harbor", title: "Quiet harbor", createdAt: "2026-12-09T10:00:00.000Z", bytes: 4000, chapters: [
    { title: "Chapter 1: The harbor", paragraphs: paras("h1", 4) },
    { title: "Chapter 2: A letter", paragraphs: paras("h2", 4) },
    { title: "Chapter 3: The mill", paragraphs: ["The wheel turned slowly.", "The miller counted the grain and said the CAFÉ was closed. She walked on until the lamps came on, and nobody asked why.", ...paras("h3", 2)] }] },
];
const BY = Object.fromEntries(SEED.map((t) => [t.id, t]));
const seedFive = async (p) => {
  await seedTexts(p, SEED);
  await typedMarks(p, "c_apple10", 4);
  await typedMarks(p, "c_apple2", 8);
  await typedMarks(p, "c_mango", 2);
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForSelector(".saved-item");
};
const T = (id) => BY[id].title;

const ORDER_BTN = ".texts-pop--order .texts-pop__btn";
const ORDER_MENU = ".texts-pop--order .texts-pop__menu";
const FOLDER_BTN = ".texts-pop--folder .texts-pop__btn";
const FOLDER_MENU = ".texts-pop--folder .texts-pop__menu";
const pickOrder = async (p, label) => {
  await p.mouse.move(700, 600);
  await p.click(ORDER_BTN);
  await p.click(`${ORDER_MENU} [role="menuitemradio"]:has-text("${label}")`);
};

// ══ A: quiet until needed ════════════════════════════════════════
console.log("\n## A. Quiet until needed");
{
  chk(FIND_FROM === 4, "A. search and the order are drawn from four texts on (one constant)");
  const { ctx, p } = await open();
  await openTexts(p, B);
  chk(!(await shown(p, "#texts-find")) && !(await shown(p, ".texts-pop--order")) && !(await shown(p, ".texts-pop--folder")), "A. with no texts, none of the three is drawn");
  await seedTexts(p, SEED.slice(0, 1));
  await openTexts(p, B);
  chk(!(await shown(p, "#texts-find")) && !(await shown(p, ".texts-pop--order")) && !(await shown(p, ".texts-pop--folder")), "A. with one text and no folder, the line is as it was");
  chk(await p.evaluate(() => [...document.querySelectorAll("#texts-bar > *")].filter((e) => e.getClientRects().length).map((e) => e.id).join() === "texts-add,export-all"), "A. only Add and Export all are on it");
  await seedTexts(p, SEED.slice(0, 3));
  await openTexts(p, B);
  chk(!(await shown(p, "#texts-find")) && !(await shown(p, ".texts-pop--order")), "A. with three texts, no search and no order");
  eq(await p.evaluate(() => document.querySelector("#texts-found").textContent), "", "A. and nothing is said under the line");
  await seedTexts(p, SEED.slice(0, 4));
  await openTexts(p, B);
  chk((await shown(p, "#texts-find")) && (await shown(p, ".texts-pop--order")), "A. with four texts, search and the order are drawn");
  chk(!(await shown(p, ".texts-pop--folder")), "A. and there is still no folder pop-up, with no folder");
  chk(await p.evaluate(() => !!document.querySelector('label[for="texts-search"]') && document.querySelector('label[for="texts-search"]').textContent.trim() === "Search your texts"), "A. the field is labelled");
  /* One text and a folder: the folder pop-up alone. */
  await seedTexts(p, SEED.slice(0, 2));
  await p.evaluate(() => { localStorage.setItem("tt:custom-folders", JSON.stringify(["Poems"])); });
  await openTexts(p, B);
  chk((await shown(p, ".texts-pop--folder")) && !(await shown(p, "#texts-find")) && !(await shown(p, ".texts-pop--order")), "A. with a folder and two texts, the folder pop-up is drawn and search and the order are not");
  /* Below four texts the list is in the Recent order, whatever was chosen. */
  await p.evaluate(() => { localStorage.setItem("tt:custom-order", JSON.stringify("length")); localStorage.removeItem("tt:custom-folders"); });
  await seedTexts(p, [SEED[1], SEED[2], SEED[3]]);
  await typedMarks(p, "c_apple2", 8);
  await openTexts(p, B);
  eq(await rowTitles(p), [T("c_apple2"), T("c_apple10"), T("c_mango")], "A. with three texts the list is in the Recent order, though the order kept is Length");
  await ctx.close();
}

// ══ B: the order ═════════════════════════════════════════════════
console.log("\n## B. The order");
{
  const { ctx, p } = await open();
  await seedFive(p);
  eq(await rowTitles(p), [T("c_apple2"), T("c_apple10"), T("c_harbor"), T("c_mango"), T("c_zebra")], "B. Recent: last typed first, then the rest, newest added first");
  eq(await text(p, ORDER_BTN), "Recent", "B. the button reads the order chosen");
  await pickOrder(p, "Title");
  eq(await rowTitles(p), [T("c_apple2"), T("c_apple10"), T("c_mango"), T("c_harbor"), T("c_zebra")], "B. Title: A to Z, ignoring case, numbers in order (2 before 10)");
  await pickOrder(p, "Added");
  eq(await rowTitles(p), [T("c_harbor"), T("c_mango"), T("c_apple10"), T("c_apple2"), T("c_zebra")], "B. Added: newest first");
  await pickOrder(p, "Progress");
  await p.waitForTimeout(600);
  eq(await rowTitles(p), [T("c_apple10"), T("c_mango"), T("c_harbor"), T("c_zebra"), T("c_apple2")], "B. Progress: most typed first, not begun after, finished last");
  chk(await p.evaluate(() => !!document.querySelector('#text-c_apple2 [data-fact="done"]')), "B. a finished text stays in the list with its check");
  await pickOrder(p, "Length");
  eq(await rowTitles(p), [T("c_apple2"), T("c_harbor"), T("c_zebra"), T("c_mango"), T("c_apple10")], "B. Length: longest first");
  eq(await lsGet(p, "tt:custom-order"), "length", "B. the choice is kept on this device, under one key");
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForSelector(".saved-item");
  eq(await text(p, ORDER_BTN), "Length", "B. after a reload the button still reads it");
  eq((await rowTitles(p))[0], T("c_apple2"), "B. and the list is in it");
  chk(await p.evaluate(() => JSON.stringify(Object.keys(localStorage).filter((k) => /order/.test(k))) === '["tt:custom-order"]'), "B. one key, in the site's namespace");
  /* A menu from the keyboard. */
  await p.focus(ORDER_BTN);
  await p.keyboard.press("Enter");
  chk(await shown(p, ORDER_MENU), "B. Enter opens the menu");
  eq(await p.getAttribute(ORDER_BTN, "aria-expanded"), "true", "B. and says so");
  eq(await p.evaluate(() => [document.querySelector(".texts-pop--order .texts-pop__menu").getAttribute("role"), [...document.querySelectorAll(".texts-pop--order [data-group='order'] [role]")].map((e) => e.getAttribute("role") + ":" + e.getAttribute("aria-checked")).join()]),
    ["menu", "menuitemradio:false,menuitemradio:false,menuitemradio:false,menuitemradio:false,menuitemradio:true"], "B. a menu of menuitemradio rows, the chosen one checked");
  eq(await text(p, ".texts-pop--order :focus"), "Recent", "B. focus goes to the first row");
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("ArrowDown");
  eq(await text(p, ".texts-pop--order :focus"), "Added", "B. Down moves to the next row");
  await p.keyboard.press("ArrowUp");
  eq(await text(p, ".texts-pop--order :focus"), "Title", "B. Up moves back");
  await p.keyboard.press("Enter");
  chk(!(await shown(p, ORDER_MENU)), "B. Enter chooses and closes");
  eq(await focusInfo(p), await p.evaluate(() => document.querySelector(".texts-pop--order .texts-pop__btn").id), "B. focus is back on the button");
  eq(await text(p, ORDER_BTN), "Title", "B. and it reads the new order");
  eq((await rowTitles(p))[0], T("c_apple2"), "B. the list follows");
  await p.keyboard.press("Enter");
  await p.keyboard.press("Escape");
  chk(!(await shown(p, ORDER_MENU)), "B. Escape closes the menu");
  eq(await focusInfo(p), await p.evaluate(() => document.querySelector(".texts-pop--order .texts-pop__btn").id), "B. and focus is back on the button");
  await ctx.close();
}

// ══ C: search ════════════════════════════════════════════════════
console.log("\n## C. Search");
{
  const { ctx, p } = await open();
  await seedFive(p);
  const type = async (q) => {
    await p.fill("#texts-search", "");
    /* The line is empty once the empty field has been searched, so a count read next is this query's. */
    await p.waitForFunction(() => document.querySelector("#texts-found").textContent === "", null, { timeout: 5000 });
    await p.fill("#texts-search", q);
  };
  const settled = (n) => p.waitForFunction((re) => new RegExp(re).test(document.querySelector("#texts-found").textContent), n, { timeout: 15000 }).then(() => true, () => false);
  const leftBefore = await text(p, "#left-off-title-link");
  await type("apple");
  chk(await settled("^3 texts$"), "C. the count is said: 3 texts");
  const rows = await rowTitles(p);
  eq(rows, [T("c_apple2"), T("c_apple10"), T("c_mango")], "C. a title that holds the words comes first, then the text that holds them inside");
  eq(await p.evaluate(() => [...document.querySelectorAll("#saved-list .saved-item")].map((r) => !!r.querySelector(".saved-item__found"))), [false, false, true], "C. only the text matched inside says where");
  eq(await text(p, "#text-c_mango .saved-item__found"), "In chapter 1, One: An apple fell near the gate.", "C. the place, then the whole sentence");
  eq(await p.evaluate(() => document.querySelector("#text-c_mango mark").textContent), "apple", "C. the words found are marked");
  eq(await p.evaluate(() => { const e = document.querySelector("#texts-found"); return [e.getAttribute("role"), e.getAttribute("aria-live")]; }), ["status", "polite"], "C. the count is in a polite live region");
  eq(await text(p, "#left-off-title-link"), leftBefore, "C. Where you left off is not filtered");
  chk(await shown(p, "#left-off"), "C. and is still there");
  await type("cafe");
  chk(await settled("^1 text$"), "C. case and accents are ignored: café is found by cafe");
  eq(await text(p, "#text-c_harbor .saved-item__found"), "In chapter 3, The mill: The miller counted the grain and said the CAFÉ was closed.", "C. a chapter is named by its number and its title, and the sentence is whole");
  await type("STRIPES");
  chk(await settled("^1 text$"), "C. capitals are ignored");
  eq(await text(p, "#text-c_zebra .saved-item__found"), "On page 4: Nobody counted the stripes twice, said the guide.", "C. a text of one chapter says the page, with its whole sentence");
  await type("café");
  chk(await settled("^1 text$"), "C. and the accent may be typed");
  await type("qqzzxx");
  chk(await settled("^No text has those words\\.$"), "C. a search that finds nothing says so");
  chk((await rowTitles(p)).length === 0, "C. and the list shows no rows");
  chk(await shown(p, "#texts-clear"), "C. there is a way to clear it");
  await p.click("#texts-clear");
  eq(await p.inputValue("#texts-search"), "", "C. Clear empties the field");
  eq((await rowTitles(p)).length, 5, "C. and the whole list is back");
  eq(await text(p, "#texts-found"), "", "C. with nothing said");
  eq(await focusInfo(p), "texts-search", "C. focus is in the field");
  await type("apple");
  await settled("^3 texts$");
  await p.keyboard.press("Escape");
  eq(await p.inputValue("#texts-search"), "", "C. Escape empties the field");
  eq((await rowTitles(p)).length, 5, "C. and shows the whole list");
  /* The query is held nowhere. */
  await type("orchard");
  await settled("^2 texts$");
  chk(!p.url().includes("orchard") && (await p.evaluate(() => !location.search && !location.hash)), "C. the query is not in the address");
  /* A removed text is not searched. */
  await p.fill("#texts-search", "");
  await p.evaluate(async () => { const ct = await import("/assets/js/engine/custom-text.js"); ct.removeSaved("c_zebra"); });
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForSelector(".saved-item");
  await type("stripes");
  chk(await settled("^No text has those words\\.$"), "C. a removed text is not searched");
  /* Fewer than four texts: no field, and a query left behind is gone. */
  await ctx.close();
}

// ══ D: a long sentence ═══════════════════════════════════════════
console.log("\n## D. A long sentence");
{
  const { ctx, p } = await open();
  await seedFive(p);
  await p.fill("#texts-search", "mangosteen");
  await p.waitForFunction(() => /^1 text$/.test(document.querySelector("#texts-found").textContent), null, { timeout: 15000 });
  const line = await text(p, "#text-c_mango .saved-item__sentence");
  chk(SENT_LONG.length > 300, "D. the sentence under test is longer than 300 characters", String(SENT_LONG.length));
  chk(line.startsWith("Before the long season began,") && line.endsWith("the mangosteen season was the only one worth waiting for"), "D. it is shown from its start to the end of the clause that holds the words", line.slice(-60));
  chk(!/[…]|\.\.\./.test(line), "D. with no ellipsis");
  chk((await cutOff(p)).length === 0, "D. nothing is cut off");
  await ctx.close();
}

// ══ E: two million characters, and typing ════════════════════════
console.log("\n## E. Typing is not blocked by a large shelf");
let bigBlob = "";
{
  const { ctx, p, seen } = await open();
  const word = (i) => ["lantern", "river", "paper", "winter", "garden", "copper", "window", "ladder", "harvest", "morning"][i % 10];
  const para = (i) => Array.from({ length: 720 }, (_, k) => word(i + k)).join(" ") + ".";
  const big = { id: "c_bigledger", title: "The big ledger", chapters: Array.from({ length: 4 }, (_, c) => ({ title: `Book ${c + 1}`, paragraphs: Array.from({ length: 100 }, (_, i) => (c === 3 && i === 99 ? "At the very end the keeper wrote zanzibar in the ledger, and closed it." : para(c * 100 + i))) })) };
  const chars = big.chapters.reduce((n, c) => n + c.paragraphs.reduce((m, q) => m + q.length, 0), 0);
  chk(chars > 2000000, "E. the big text holds more than two million characters", String(chars));
  await seedTexts(p, [big, ...SEED.slice(0, 3)]);
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForSelector(".saved-item");
  await p.evaluate(() => {
    window.__long = []; window.__gap = 0; window.__late = 0;
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push(Math.round(e.duration)); }).observe({ type: "longtask" }); } catch {}
    let last = performance.now();
    const loop = () => { const n = performance.now(); window.__gap = Math.max(window.__gap, n - last); last = n; requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    /* A timer asked for every 4 ms is as late as the longest task that held the page. */
    let tick = performance.now();
    const beat = () => { const n = performance.now(); window.__late = Math.max(window.__late, n - tick - 4); tick = n; setTimeout(beat, 4); };
    setTimeout(beat, 4);
  });
  /* The measure is checked first: a task of about 110 ms must be seen by it. */
  await p.evaluate(() => { const t = performance.now(); while (performance.now() - t < 110); });
  await p.waitForTimeout(300);
  const probe = await p.evaluate(() => ({ late: Math.round(window.__late), gap: Math.round(window.__gap) }));
  chk(probe.late >= 100 && probe.gap >= 100, "E. the measure sees a task of 110 ms (so a small number below means no long task)", JSON.stringify(probe));
  await p.evaluate(() => { window.__long.length = 0; window.__gap = 0; window.__late = 0; });
  await p.click("#texts-search");
  const t0 = Date.now();
  /* Typed the way a person types, the whole word, with the words of the big text being read behind it. */
  await p.keyboard.type("zanzibar", { delay: 200 });
  const done = await p.waitForFunction(() => /^1 text$/.test(document.querySelector("#texts-found").textContent), null, { timeout: 90000 }).then(() => true, () => false);
  const took = Date.now() - t0;
  chk(done, "E. the word at the end of the big text is found", `${took} ms`);
  eq(await text(p, "#text-c_bigledger .saved-item__where"), "In chapter 4, Book 4:", "E. and says where");
  /* More typing while nothing is left to read. */
  await p.keyboard.press("Backspace");
  await p.keyboard.type("r", { delay: 30 });
  await p.keyboard.type("x", { delay: 30 });
  await p.keyboard.press("Backspace");
  await p.waitForTimeout(400);
  const m = await p.evaluate(() => ({ long: window.__long.slice(), gap: Math.round(window.__gap), late: Math.round(window.__late) }));
  const longest = Math.max(m.late, ...m.long);
  console.log(`  INFO  the longest task ${longest} ms (a timer's lateness ${m.late} ms; ${m.long.length} long-task entries), the longest wait for a frame ${m.gap} ms, while typing over 2,000,000 characters`);
  chk(longest <= BOUND_TASK_MS, `E. no task while typing is longer than ${BOUND_TASK_MS} ms`, `${longest} ms`);
  chk(m.gap <= BOUND_FRAME_MS, `E. no wait for a frame is longer than ${BOUND_FRAME_MS} ms`, `${m.gap} ms`);
  bigBlob = JSON.stringify({ events: await p.evaluate(() => window.__ttEvents), seen });

  // ══ F: the query goes nowhere ══
  console.log("\n## F. Nothing about a search or a folder leaves the page");
  await p.fill("#texts-search", "");
  await p.fill("#texts-search", "quillzorb marzipan");
  await p.waitForFunction(() => /^No text has those words\.$/.test(document.querySelector("#texts-found").textContent), null, { timeout: 30000 });
  await p.fill("#texts-search", "zanzibar");
  await p.waitForFunction(() => /^1 text$/.test(document.querySelector("#texts-found").textContent), null, { timeout: 30000 });
  const stored = await p.evaluate(async () => {
    const out = [];
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k === "tt:custom-texts") continue; out.push(k + "=" + localStorage.getItem(k)); }
    for (let i = 0; i < sessionStorage.length; i++) { const k = sessionStorage.key(i); out.push("s:" + k + "=" + sessionStorage.getItem(k)); }
    const dbs = indexedDB.databases ? (await indexedDB.databases()).map((d) => d.name) : [];
    return { out: out.join("\n"), dbs: dbs.join() };
  });
  const sent = JSON.stringify({ events: await p.evaluate(() => window.__ttEvents), seen });
  const addr = p.url() + " " + (await p.evaluate(() => document.title + " " + location.href));
  const blob = (sent + "\n" + stored.out + "\n" + stored.dbs + "\n" + addr).toLowerCase();
  const leaks = ["quillzorb", "marzipan", "zanzibar"].filter((t) => blob.includes(t));
  chk(leaks.length === 0, "F. no request, no event, no address, no stored key and no title holds what was typed", leaks.join());
  chk(!(await p.evaluate(() => document.querySelector("#texts-search").hasAttribute("name"))), "F. the field has no name, so nothing could submit it");
  chk(await p.evaluate(() => !document.querySelector("form#texts-find, #texts-find form")), "F. and is in no form");
  const searchRequests = seen.filter((r) => /search|query|[?&]q=/i.test(r) && !/\.(js|css|svg|woff2?|png|json)(\?|\s|$)/.test(r));
  chk(searchRequests.length === 0, "F. the site's own search was not asked", searchRequests.slice(0, 2).join(" | "));
  await ctx.close();
}

// ══ G: folders ═══════════════════════════════════════════════════
console.log("\n## G. Folders");
let gCtx = null, gP = null, gSeen = null;
{
  const o = await open();
  gCtx = o.ctx; gP = o.p; gSeen = o.seen;
  const p = gP;
  await seedFive(p);
  chk(!(await shown(p, ".texts-pop--folder")), "G. with no folder there is no folder pop-up");
  await openText(p, B, "c_harbor");
  chk(!(await shown(p, "#tp-folder")), "G. a text in no folder shows no folder line");
  await p.click("#tp-more");
  const items = await p.$$eval("#tp-menu .more-menu__item", (els) => els.map((e) => e.textContent.trim()));
  chk(items.includes("Move to folder"), "G. More has Move to folder", items.join(", "));
  await p.click('#tp-menu [data-action="folder"]');
  chk(await shown(p, "#tp-move"), "G. it opens a small panel under the title");
  eq(await p.$$eval("#tp-move input[type=radio]", (els) => els.map((e) => [e.value, e.checked])), [["", true]], "G. the choices are radios, and with no folder there is No folder");
  eq(await text(p, "#tp-move legend"), "Move to folder", "G. the panel is named");
  await p.fill("#tp-move-new", "  Zephyrine   shelf ");
  await p.click('#tp-move [data-action="move-new"]');
  chk(await waitToast(p, /^Moved to Zephyrine shelf\.$/), "G. New folder and Save make the folder, move the text, and say so");
  eq(await lsGet(p, "tt:custom-folders"), ["Zephyrine shelf"], "G. the folder is a list of names, trimmed, spaces collapsed");
  eq((await lsGet(p, "tt:custom-texts")).find((x) => x.id === "c_harbor").folder, "Zephyrine shelf", "G. and the text's record says which");
  await p.waitForFunction(() => document.querySelector("#tp-folder").textContent.trim() === "Folder: Zephyrine shelf", null, { timeout: 5000 }).catch(() => {});
  eq(await text(p, "#tp-folder"), "Folder: Zephyrine shelf", "G. one quiet line under the title names the folder");
  chk(!(await shown(p, "#tp-move")), "G. the panel closes after New folder");
  eq(await focusInfo(p), "tp-more", "G. and focus is back on More");
  chk(!!(await p.evaluate(() => { const r = JSON.parse(localStorage.getItem("tt:custom-texts")).find((x) => x.id === "c_harbor"); return "at" in r && r.at; })), "G. a folder sets the record's time, so an account takes the change and the later record wins (release 11)");
  /* Another text, into the folder just made, by the radio. */
  await openText(p, B, "c_zebra");
  await pressItem(p, "c_zebra", "folder");
  eq(await p.$$eval("#tp-move input[type=radio]", (els) => els.map((e) => [e.value, e.checked])), [["", true], ["Zephyrine shelf", false]], "G. the folder is a choice now, and No folder is chosen");
  await p.check('#tp-move input[value="Zephyrine shelf"]');
  chk(await waitToast(p, /^Moved to Zephyrine shelf\.$/), "G. choosing a folder moves the text and says so");
  await p.waitForFunction(() => document.querySelector("#tp-folder").textContent.trim() === "Folder: Zephyrine shelf", null, { timeout: 5000 }).catch(() => {});
  eq(await text(p, "#tp-folder"), "Folder: Zephyrine shelf", "G. the line shows it");
  await p.check('#tp-move input[value=""]');
  chk(await waitToast(p, /^Taken out of its folder\.$/), "G. No folder takes it out and says so");
  await p.waitForFunction(() => document.querySelector("#tp-folder").hidden, null, { timeout: 5000 }).catch(() => {});
  chk(!(await shown(p, "#tp-folder")), "G. the line goes");
  await p.check('#tp-move input[value="Zephyrine shelf"]');
  await waitToast(p, /Moved/);
  await p.keyboard.press("Escape");
  chk(!(await shown(p, "#tp-move")), "G. Escape closes the panel");
  eq(await focusInfo(p), "tp-more", "G. and focus is on More");
  /* A second folder, with a third text in it, and an empty one made by the engine. */
  await openText(p, B, "c_mango");
  await pressItem(p, "c_mango", "folder");
  await p.fill("#tp-move-new", "zephyrine SHELF");
  await p.press("#tp-move-new", "Enter");
  chk(await waitToast(p, /^Moved to Zephyrine shelf\.$/), "G. a name that is the same ignoring case is the folder that is there");
  eq(await lsGet(p, "tt:custom-folders"), ["Zephyrine shelf"], "G. no second folder is made");
  await pressItem(p, "c_apple10", "folder");
  await p.fill("#tp-move-new", "Notes");
  await p.click('#tp-move [data-action="move-new"]');
  await waitToast(p, /Moved to Notes/);
  eq(await lsGet(p, "tt:custom-folders"), ["Zephyrine shelf", "Notes"], "G. folders are kept in the order made");

  // The list.
  await openTexts(p, B);
  chk(await shown(p, ".texts-pop--folder"), "G. the list has a folder pop-up now");
  eq(await text(p, FOLDER_BTN), "All folders", "G. it reads All folders");
  await p.click(FOLDER_BTN);
  eq(await p.$$eval(`${FOLDER_MENU} [role="menuitemradio"]`, (els) => els.map((e) => e.textContent.replace(/\s+/g, " ").trim())), ["All folders", "Zephyrine shelf 3", "Notes 1"], "G. All folders, then each folder with its count, computed from the data");
  await p.keyboard.press("Escape");
  const withFolder = await p.$$eval("#saved-list .saved-item", (els) => els.map((e) => [e.querySelector(".saved-item__title").textContent.trim(), (e.querySelector(".saved-item__folder") || {}).textContent || ""]));
  eq(withFolder.filter((r) => r[1]).map((r) => r[1].replace("Folder: ", "")).sort(), ["Notes", "Zephyrine shelf", "Zephyrine shelf", "Zephyrine shelf"], "G. with All folders chosen, a row shows its folder under its title");
  await p.click(FOLDER_BTN);
  await p.click(`${FOLDER_MENU} [role="menuitemradio"]:has-text("Notes")`);
  eq(await rowTitles(p), [T("c_apple10")], "G. choosing a folder shows its texts");
  chk(await p.evaluate(() => !document.querySelector("#saved-list .saved-item__folder")), "G. and a row shows no folder line then");
  eq(await text(p, FOLDER_BTN), "Notes", "G. the button reads the folder");
  chk(await shown(p, "#left-off"), "G. Where you left off is not filtered by a folder");
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForSelector(".saved-item");
  eq(await text(p, FOLDER_BTN), "Notes", "G. the folder chosen is kept for the tab's session");
  eq(await p.evaluate(() => Object.keys(localStorage).filter((k) => /folder/.test(k)).join()), "tt:custom-folders", "G. and in no stored key beyond the list of folders");
  // Rename.
  await p.click(FOLDER_BTN);
  await p.click(`${FOLDER_MENU} [data-action="rename-folder"]`);
  chk(await shown(p, "#folder-rename"), "G. Rename folder opens a small field");
  eq(await p.inputValue("#folder-rename-field"), "Notes", "G. with the name in it");
  await p.fill("#folder-rename-field", "zephyrine shelf");
  await p.click("#folder-rename-save");
  chk(await waitToast(p, /already a folder called/), "G. a name another folder has is refused, and says so");
  await p.fill("#folder-rename-field", "Diary");
  await p.press("#folder-rename-field", "Enter");
  chk(await waitToast(p, /^Renamed the folder to “Diary”\.$/), "G. Enter saves the new name, and says so");
  eq(await lsGet(p, "tt:custom-folders"), ["Zephyrine shelf", "Diary"], "G. the list has the new name in the same place");
  eq((await lsGet(p, "tt:custom-texts")).find((x) => x.id === "c_apple10").folder, "Diary", "G. and its texts say it");
  eq(await text(p, FOLDER_BTN), "Diary", "G. and the button");
  eq(await focusInfo(p), await p.evaluate(() => document.querySelector(".texts-pop--folder .texts-pop__btn").id), "G. focus is back on the pop-up");
  // Delete.
  await p.click(FOLDER_BTN);
  await p.click(`${FOLDER_MENU} [data-action="delete-folder"]`);
  await p.waitForSelector("dialog[open]");
  const dlg = await p.evaluate(() => { const d = document.querySelector("dialog[open]"); return d.textContent.replace(/\s+/g, " ").trim(); });
  chk(/Delete the folder “Diary”\?/.test(dlg) && /Its texts stay on your list, in no folder\./.test(dlg) && /Delete folder/.test(dlg), "G. Delete folder asks, and says the texts stay", dlg);
  await p.click("dialog[open] [data-cancel], dialog[open] button:has-text('Cancel')");
  eq((await lsGet(p, "tt:custom-folders")).length, 2, "G. Cancel changes nothing");
  await p.click(FOLDER_BTN);
  await p.click(`${FOLDER_MENU} [data-action="delete-folder"]`);
  await p.waitForSelector("dialog[open]");
  await p.click("dialog[open] [data-ok]");
  await p.waitForFunction(() => !JSON.parse(localStorage.getItem("tt:custom-folders") || "[]").includes("Diary"), null, { timeout: 5000 });
  eq(await lsGet(p, "tt:custom-folders"), ["Zephyrine shelf"], "G. the folder is gone");
  chk((await lsGet(p, "tt:custom-texts")).some((x) => x.id === "c_apple10") && !(await lsGet(p, "tt:custom-texts")).find((x) => x.id === "c_apple10").folder, "G. its text is still on the list, in no folder");
  eq((await rowTitles(p)).length, 5, "G. and the list shows all five texts (the folder chosen is gone)");
  eq(await text(p, FOLDER_BTN), "All folders", "G. the pop-up reads All folders");
  // The folder is a filter for search as well.
  await p.click(FOLDER_BTN);
  await p.click(`${FOLDER_MENU} [role="menuitemradio"]:has-text("Zephyrine")`);
  await p.fill("#texts-search", "apple");
  await p.waitForFunction(() => /^1 text in Zephyrine shelf$/.test(document.querySelector("#texts-found").textContent), null, { timeout: 15000 }).catch(() => {});
  eq(await text(p, "#texts-found"), "1 text in Zephyrine shelf", "G. a search inside a folder looks in that folder only (the two titles with the word are in other folders)");
  await p.fill("#texts-search", "");
  // Last folder deleted: the pop-up goes with it.
  await p.evaluate(async () => { const f = await import("/assets/js/engine/text-folders.js"); f.deleteFolder("Zephyrine shelf"); });
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForSelector(".saved-item");
  chk(!(await shown(p, ".texts-pop--folder")), "G. with no folder left the pop-up is gone");
  chk((await cutOff(p)).length === 0, "G. nothing is cut off");
}

// ══ H: a phone ═══════════════════════════════════════════════════
console.log("\n## H. A phone");
{
  const o = await open({ width: 390, height: 844 });
  const p = o.p;
  await seedFive(p);
  const LONGNAME = "Wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww";   // 40 characters, no break
  await p.evaluate((n) => {
    localStorage.setItem("tt:custom-folders", JSON.stringify(["Poems", n]));
    const l = JSON.parse(localStorage.getItem("tt:custom-texts"));
    l.find((x) => x.id === "c_harbor").folder = "Poems";
    l.find((x) => x.id === "c_mango").folder = n;
    l.find((x) => x.id === "c_zebra").title = "Zebra stories with a title long enough to need more than one line on a phone, and then some more words after it";
    localStorage.setItem("tt:custom-texts", JSON.stringify(l));
  }, LONGNAME);
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForSelector(".saved-item");
  const top = (sel) => p.evaluate((s) => Math.round(document.querySelector(s).getBoundingClientRect().top), sel);
  const t = [await top("#texts-find"), await top(ORDER_BTN), await top("#texts-add")];
  chk(Math.max(...t) - Math.min(...t) <= 2, "H. Search, the order, and Add are on one line", t.join());
  chk(!(await shown(p, ".texts-pop--folder")), "H. the folder is not on the line");
  chk((await heights(p, ["#texts-search", ORDER_BTN, "#texts-add"])).every((h) => h >= 44), "H. each is at least 44 px tall", (await heights(p, ["#texts-search", ORDER_BTN, "#texts-add"])).join());
  chk((await sideways(p)) <= 0, "H. nothing runs sideways at 390 px", String(await sideways(p)));
  await p.click(ORDER_BTN);
  eq(await p.$$eval(`${ORDER_MENU} .texts-pop__label`, (els) => els.filter((e) => e.getClientRects().length).map((e) => e.textContent.trim())), ["Order", "Folder"], "H. the order's menu has two groups, each with its own label");
  eq(await p.$$eval(`${ORDER_MENU} [data-group="folder"] [role="menuitemradio"]`, (els) => els.map((e) => e.textContent.replace(/\s+/g, " ").trim())), ["All folders", "Poems 1", `${LONGNAME} 1`], "H. the folder is the second group, with counts");
  chk((await cutOff(p)).length === 0, "H. the long folder name wraps in the menu, and nothing is cut off", (await cutOff(p)).join());
  chk((await sideways(p)) <= 0, "H. and the menu does not run sideways");
  chk((await p.$$eval(`${ORDER_MENU} .more-menu__item`, (els) => els.filter((e) => e.getClientRects().length).map((e) => e.getBoundingClientRect().height))).every((h) => h >= 44), "H. every row of the menu is at least 44 px");
  await p.click(`${ORDER_MENU} [data-group="folder"] [role="menuitemradio"]:has-text("Poems")`);
  eq(await rowTitles(p), [T("c_harbor")], "H. choosing a folder in the order's menu filters the list");
  eq(await text(p, "#texts-found"), "1 text in Poems", "H. and the line under says which folder is chosen");
  chk(await p.evaluate(() => !document.querySelector("#saved-list .saved-item__folder")), "H. a row shows no folder line then");
  await p.click(ORDER_BTN);
  await p.click(`${ORDER_MENU} [data-action="rename-folder"]`);
  chk(await shown(p, "#folder-rename"), "H. Rename folder is in the same menu, and opens its field");
  await p.click("#folder-rename-cancel");
  eq(await focusInfo(p), await p.evaluate(() => document.querySelector(".texts-pop--order .texts-pop__btn").id), "H. Cancel puts focus back on the button the person used");
  await p.click(ORDER_BTN);
  await p.click(`${ORDER_MENU} [data-group="folder"] [role="menuitemradio"]:has-text("All folders")`);
  const rowsAll = await p.$$eval("#saved-list .saved-item .saved-item__folder", (els) => els.map((e) => e.textContent.replace("Folder: ", "").trim()));
  chk(rowsAll.includes(LONGNAME) && rowsAll.includes("Poems"), "H. All folders shows each row's folder, the long name whole");
  chk((await cutOff(p)).length === 0 && (await sideways(p)) <= 0, "H. rows: the long title and the long folder name wrap, and nothing runs sideways");
  await p.fill("#texts-search", "mangosteen");
  await p.waitForFunction(() => /^1 text$/.test(document.querySelector("#texts-found").textContent), null, { timeout: 15000 });
  chk((await cutOff(p)).length === 0 && (await sideways(p)) <= 0, "H. a found sentence wraps onto as many lines as it needs, and nothing runs sideways");
  eq(await p.evaluate(() => { const e = document.querySelector("#text-c_mango .saved-item__found"); return e.getBoundingClientRect().height > 40; }), true, "H. (it is several lines)");
  // The line with a folder and only two texts.
  await p.fill("#texts-search", "");
  await p.evaluate(() => { const l = JSON.parse(localStorage.getItem("tt:custom-texts")); localStorage.setItem("tt:custom-texts", JSON.stringify(l.slice(0, 2))); });
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForSelector(".saved-item");
  chk((await shown(p, ".texts-pop--folder")) && !(await shown(p, "#texts-find")), "H. with two texts and a folder, the folder pop-up is on the line, as there is no order to hold it");
  chk((await heights(p, [FOLDER_BTN, "#texts-add"])).every((h) => h >= 44) && (await sideways(p)) <= 0, "H. at 44 px, nothing sideways");
  // 1440.
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.evaluate(() => { localStorage.setItem("tt:custom-texts", JSON.stringify(JSON.parse(localStorage.getItem("tt:custom-texts")))); });
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForSelector(".saved-item");
  chk((await sideways(p)) <= 0 && (await cutOff(p)).length === 0, "H. at 1440 px nothing runs sideways and nothing is cut off");
  await o.ctx.close();
}
{
  const o = await open({ width: 1440, height: 900 });
  const p = o.p;
  await seedFive(p);
  await p.evaluate(() => {
    localStorage.setItem("tt:custom-folders", JSON.stringify(["Poems"]));
    const l = JSON.parse(localStorage.getItem("tt:custom-texts"));
    l.find((x) => x.id === "c_harbor").folder = "Poems";
    localStorage.setItem("tt:custom-texts", JSON.stringify(l));
  });
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForSelector(".saved-item");
  const tops = await p.evaluate(() => ["#texts-find", ".texts-pop--folder", ".texts-pop--order", "#texts-add"].map((s) => Math.round(document.querySelector(s).getBoundingClientRect().top)));
  chk(Math.max(...tops) - Math.min(...tops) <= 2, "H. at 1440 px the line is Search, the folder, the order and Add, on one line", tops.join());
  eq(await p.evaluate(() => [...document.querySelectorAll("#texts-bar > *")].filter((e) => e.getClientRects().length).map((e) => e.className.split(" ")[0] || e.id).join()), "texts-find,texts-pop,texts-pop,btn,btn", "H. in that order, with Export all after Add");
  await p.click(ORDER_BTN);
  chk(await p.evaluate(() => [...document.querySelectorAll(".texts-pop--order .texts-pop__label, .texts-pop--order [data-group='folder']")].every((e) => !e.getClientRects().length)), "H. on a computer the order's menu holds the order alone");
  chk((await sideways(p)) <= 0 && (await cutOff(p)).length === 0, "H. nothing sideways, nothing cut off");
  await o.ctx.close();
}

// ══ I: Export all, and back ══════════════════════════════════════
console.log("\n## I. Export all carries the folders");
{
  const p = gP;
  await p.evaluate(async () => {
    const f = await import("/assets/js/engine/text-folders.js");
    f.addFolder("Poems"); f.addFolder("Empty shelf");
    f.setFolder("c_harbor", "Poems"); f.setFolder("c_mango", "Poems");
  });
  await openTexts(p, B);
  const dir = await mkdtemp(join(tmpdir(), "gt-organize-"));
  const [d] = await Promise.all([p.waitForEvent("download", { timeout: 30000 }), p.click("#export-all")]);
  const file = join(dir, "backup.json");
  await d.saveAs(file);
  const raw = await readFile(file, "utf8");
  const parsed = JSON.parse(raw);
  eq(parsed.folders, ["Poems", "Empty shelf"], "I. the file lists the folders, in the order made, an empty one too");
  const byId = (o) => JSON.stringify(Object.entries(o).sort());
  const WANT = { c_zebra: null, c_apple10: null, c_apple2: null, c_mango: "Poems", c_harbor: "Poems" };
  eq(byId(Object.fromEntries(parsed.texts.map((t) => [t.record.id, t.record.folder || null]))), byId(WANT), "I. each text's record carries its folder");
  const lines = raw.trimEnd().split("\n");
  chk(/"texts":\[$/.test(lines[0]) && lines.length === 7 && lines[6] === "]}", "I. still one text to a line, the folders on the first line");
  /* One text's own export does not change. */
  await openText(p, B, "c_harbor");
  await p.click("#tp-more");
  await p.click('#tp-menu [data-action="export"]');
  const [d2] = await Promise.all([p.waitForEvent("download", { timeout: 30000 }), p.click('#tp-export [data-action="export-md"]')]);
  const md = await readFile(await d2.path(), "utf8");
  chk(!/folder|Poems/i.test(md), "I. one text's own export does not mention the folder");
  // Read back in a browser with nothing.
  const o = await open();
  await openAdd(o.p, B);
  const addFile = async (pp, name, body) => {
    await pp.evaluate(() => { document.querySelector("#import-status-text").textContent = ""; });
    await pp.setInputFiles("#uploader-file", { name, mimeType: "application/json", buffer: Buffer.from(body, "utf8") });
    await pp.waitForFunction(() => { const t = document.querySelector("#import-status-text").textContent; return /Added|already here|holds no texts/.test(t) && document.querySelector("#uploader").dataset.busy !== "true"; }, null, { timeout: 60000 }).catch(() => {});
    return text(pp, "#import-status-text");
  };
  const said = await addFile(o.p, "backup.json", raw);
  chk(/Added 5 texts/.test(said) && /Made 2 folders: Poems, Empty shelf\./.test(said), "I. reading it in an empty browser adds the texts and makes the folders, and says so", said);
  eq(await lsGet(o.p, "tt:custom-folders"), ["Poems", "Empty shelf"], "I. the folders are there, in order");
  eq(byId(Object.fromEntries((await lsGet(o.p, "tt:custom-texts")).map((x) => [x.id, x.folder || null]))), byId(WANT), "I. and each text is in its folder");
  await openTexts(o.p, B);
  await o.p.click(FOLDER_BTN);
  eq(await o.p.$$eval(`${FOLDER_MENU} [role="menuitemradio"]`, (els) => els.map((e) => e.textContent.replace(/\s+/g, " ").trim())), ["All folders", "Poems 2", "Empty shelf 0"], "I. the list shows them with their counts");
  await o.ctx.close();
  // A file without folders reads as before.
  const o2 = await open();
  const plain = JSON.parse(raw);
  delete plain.folders;
  for (const t of plain.texts) delete t.record.folder;
  await openAdd(o2.p, B);
  const said2 = await addFile(o2.p, "old.json", plain.texts.map((t) => JSON.stringify(t)).reduce((s, l, i) => s + (i ? ",\n" : "") + l, `{"guerillatype":"texts","version":2,"exportedAt":"${plain.exportedAt}","texts":[\n`) + "\n]}\n");
  chk(/Added 5 texts/.test(said2) && !/folder/i.test(said2), "I. a file without folders is read as it was, and says nothing of folders", said2);
  chk((await lsGet(o2.p, "tt:custom-folders")) === null && (await lsGet(o2.p, "tt:custom-texts")).every((x) => !x.folder), "I. no folder is made");
  await o2.ctx.close();
  // A text in a folder that the file does not list.
  const o3 = await open();
  const odd = JSON.parse(raw);
  delete odd.folders;
  await openAdd(o3.p, B);
  await addFile(o3.p, "odd.json", odd.texts.map((t) => JSON.stringify(t)).reduce((s, l, i) => s + (i ? ",\n" : "") + l, `{"guerillatype":"texts","version":2,"exportedAt":"${odd.exportedAt}","texts":[\n`) + "\n]}\n");
  eq(await lsGet(o3.p, "tt:custom-folders"), ["Poems"], "I. a folder named only on a text is made");
  await o3.ctx.close();
}

// ══ J: remove and put back ═══════════════════════════════════════
console.log("\n## J. Remove and put back keep the folder");
{
  const p = gP;
  await openText(p, B, "c_harbor");
  await pressItem(p, "c_harbor", "remove");
  await p.waitForURL((u) => new URL(u).pathname === "/texts/", { timeout: 15000 });
  await p.waitForSelector("#removed-note .removed-note");
  eq((await lsGet(p, "tt:custom-removed")).find((x) => x.id === "c_harbor").folder, "Poems", "J. a removed text keeps its folder");
  await p.click("#removed-undo");
  await p.waitForSelector("#text-c_harbor");
  eq((await lsGet(p, "tt:custom-texts")).find((x) => x.id === "c_harbor").folder, "Poems", "J. put back, it is in its folder again");
  await openText(p, B, "c_harbor");
  await pressItem(p, "c_harbor", "remove");
  await p.waitForSelector("#removed-note .removed-note");
  await p.evaluate(async () => { const f = await import("/assets/js/engine/text-folders.js"); f.deleteFolder("Poems"); });
  await p.click("#removed-undo");
  await p.waitForSelector("#text-c_harbor");
  chk(!(await lsGet(p, "tt:custom-texts")).find((x) => x.id === "c_harbor").folder, "J. with the folder deleted meanwhile, it returns to no folder");
  chk(!(await lsGet(p, "tt:custom-folders") || []).includes("Poems"), "J. and the folder is not made again");
}

// ══ K: a refused write ═══════════════════════════════════════════
console.log("\n## K. A refused write says so");
{
  const p = gP;
  await p.evaluate(async () => { const f = await import("/assets/js/engine/text-folders.js"); f.addFolder("Kept"); f.addFolder("Other"); f.setFolder("c_zebra", "Kept"); });
  await openText(p, B, "c_apple2");
  const refuse = (key) => p.evaluate((k) => { const orig = Storage.prototype.setItem; window.__origSet = orig; Storage.prototype.setItem = function (key, v) { if (key === k) throw new Error("QuotaExceededError"); return orig.call(this, key, v); }; }, key);
  const allow = () => p.evaluate(() => { if (window.__origSet) Storage.prototype.setItem = window.__origSet; });
  const before = JSON.stringify([await lsGet(p, "tt:custom-folders"), await lsGet(p, "tt:custom-texts")]);
  await refuse("tt:custom-folders");
  await pressItem(p, "c_apple2", "folder");
  await p.fill("#tp-move-new", "Nope");
  await p.click('#tp-move [data-action="move-new"]');
  chk(await waitToast(p, /was not kept/), "K. a folder the browser would not keep says so");
  eq(JSON.stringify([await lsGet(p, "tt:custom-folders"), await lsGet(p, "tt:custom-texts")]), before, "K. and nothing is half done: no folder, and the text is where it was");
  chk(await shown(p, "#tp-move"), "K. the panel stays open to try again");
  await allow();
  await p.keyboard.press("Escape");
  await refuse("tt:custom-texts");
  await pressItem(p, "c_apple2", "folder");
  await p.click('#tp-move input[value="Kept"]');
  chk(await waitToast(p, /was not kept/), "K. a move the browser would not keep says so");
  eq(JSON.stringify([await lsGet(p, "tt:custom-folders"), await lsGet(p, "tt:custom-texts")]), before, "K. and the text is not moved");
  eq(await p.$$eval("#tp-move input:checked", (els) => els.map((e) => e.value)), [""], "K. the panel shows it is still in no folder");
  chk(!(await shown(p, "#tp-folder")), "K. and the page shows no folder line");
  await allow();
  // The list: rename and delete.
  await openTexts(p, B);
  await p.click(FOLDER_BTN);
  await p.click(`${FOLDER_MENU} [role="menuitemradio"]:has-text("Kept")`);
  await refuse("tt:custom-folders");
  await p.click(FOLDER_BTN);
  await p.click(`${FOLDER_MENU} [data-action="rename-folder"]`);
  await p.fill("#folder-rename-field", "Changed");
  await p.click("#folder-rename-save");
  chk(await waitToast(p, /was not kept/), "K. a rename the browser would not keep says so");
  const afterRename = JSON.stringify([await lsGet(p, "tt:custom-folders"), await lsGet(p, "tt:custom-texts")]);
  const t0 = await lsGet(p, "tt:custom-texts");
  chk(JSON.parse(afterRename)[0].includes("Kept") && !JSON.parse(afterRename)[0].includes("Changed") && t0.find((x) => x.id === "c_zebra").folder === "Kept", "K. the folder and its texts keep the old name");
  await p.click("#folder-rename-cancel");
  await p.click(FOLDER_BTN);
  await p.click(`${FOLDER_MENU} [data-action="delete-folder"]`);
  await p.waitForSelector("dialog[open]");
  await p.click("dialog[open] [data-ok]");
  chk(await waitToast(p, /still there.*was not kept/), "K. a delete the browser would not keep says the folder is still there");
  eq((await lsGet(p, "tt:custom-texts")).find((x) => x.id === "c_zebra").folder, "Kept", "K. and its text is still in it");
  await allow();
  await gCtx.close();
}

// ══ L: the guide ═════════════════════════════════════════════════
console.log("\n## L. The guide");
{
  const html = await (await fetch(B + "/guide/your-texts/")).text();
  const t = html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").replace(/\s+([,.;:])/g, "$1");
  chk(/Search/.test(t) && /titles first/i.test(t) && /Recent \(.*\), Title \(.*\), Added \(.*\), Progress \(.*\) and Length/.test(t), "L. the guide says what search and the order are");
  chk(/Move to folder/.test(t) && /Delete folder/.test(t) && /one level/i.test(t), "L. and what folders are");
  chk(/kept in this browser/i.test(t) && /folders/.test(t), "L. and that the order and the folders are kept in this browser");
  chk(/Signed in, your folders go to your account/.test(t) === ACCOUNTS, "L. and, with accounts, that the folders go to the account and the order does not");
  chk(/four texts/.test(t), "L. and when search and the order appear");
}

console.log(`\n${pass} passed, ${fail} failed`);
await b.close();
process.exit(fail ? 1 : 0);
