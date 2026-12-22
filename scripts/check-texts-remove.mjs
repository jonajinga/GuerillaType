#!/usr/bin/env node
/* Remove and put back (plans/your-texts.md, release 6; finding 14).
   Delete used to ask for a typed word and could not be undone. Remove, in
   More on a text's page, asks nothing, takes the text off the list at
   once and goes to /texts/, where one message with Undo stays until the
   next action. Removed texts, at /texts/#removed, keeps each 30 days in
   this browser, with Put back and Delete, which asks once and then
   deletes for good (its words in both databases, its place and its
   numbers).

     A. Remove asks nothing, goes to /texts/, and the address names no
        text; the message and Undo are there, in a polite live region.
     B. Undo puts the text back as it was: its place on the list, its
        record, its place in it, its numbers and its lesson switch; focus
        goes to its row. The link to Removed texts is there only while a
        text is removed.
     C. The message stays across Tab, goes at the next click or key press,
        and is not there after a reload.
     D. Removed texts lists the text with its title, its words and both
        dates, and Put back and Delete; a way back to the list is always
        there; with none it says so.
     E. Put back from the view: the text returns, focus moves on, and the
        last one says "No removed texts."
     F. Delete for good asks without a typed word; Cancel changes
        nothing; then the text, its words in both databases, its place and
        its numbers are gone.
     G. Thirty days: a text removed 31 days ago is deleted on opening the
        page, one removed 29 days ago is not, silently.
     H. The sweep of ownerless words leaves a removed text's words alone.
     I. A cleared list that the database can bring back sends a removed
        text to the removed list, not to the list.
     J. Export all leaves a removed text out; a backup that holds its id
        brings it back to the list and drops the removed entry.
     K. Room: a removed text counts toward the total, and the message says
        what frees it.
     L. The bundled sample: removing it marks it dismissed at once; Put
        back returns it; Delete for good keeps it from coming back.
     M. A browser that refuses a write: the text is still on the list, the
        page says so, and nothing is half done.
     N. A browser with no database: Remove and Undo work the same.
     O. Keyboard only: Remove, Undo, Removed texts, Put back, Delete.
     P. 390 px: a long title wraps in the message and in the view, and
        nothing goes sideways.
     Q. No request and no event names the text, its title or its id.
     R. The guide says what is true in this build.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-texts-remove.mjs
   (GT_ACCOUNTS=1 with the accounts build for the guide's sentence.) */
import { readFile } from "node:fs/promises";
import { chromium } from "./lib/gate-browser.mjs";
import { openTexts, openText, clearTexts, seedTexts, pressItem } from "./lib/texts-pages.mjs";
import { readUntil } from "./lib/settled.mjs";
import { REMOVED_KEEP_DAYS } from "../src/assets/js/engine/limits.js";

const B = process.env.BASE_URL;
if (!B) { console.log("texts-remove: needs BASE_URL (a built site, served); skipped"); process.exit(0); }
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
const eq = (a, b, n) => chk(JSON.stringify(a) === JSON.stringify(b), n, JSON.stringify(a) === JSON.stringify(b) ? "" : `got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err?.message ?? err}`);
  console.log("\nRUN ABORTED: the counts below are partial.");
  process.exit(1);
});

const b = await chromium.launch();
const open = async ({ width = 1366, noDb = false } = {}) => {
  const ctx = await b.newContext({ viewport: { width, height: 900 }, serviceWorkers: "block", acceptDownloads: true });
  if (noDb) await ctx.addInitScript(() => { Object.defineProperty(window, "indexedDB", { get() { return undefined; }, configurable: true }); });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 200)));
  await p.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
  if (noDb) await p.evaluate(() => { localStorage.clear(); localStorage.setItem("tt:custom-sample", JSON.stringify("dismissed")); });
  else await clearTexts(p);
  await p.reload({ waitUntil: "domcontentloaded" });
  return { ctx, p };
};

const paras = (tag, n) => Array.from({ length: n }, (_, i) => `${tag} one two three ${i}.`);
const LONG = "Supercalifragilisticexpialidocious".repeat(3);
const mk = (id, title, extra = {}) => ({ id, title, chapters: [{ title: "One", paragraphs: paras(id, 4) }, { title: "Two", paragraphs: paras(id + "b", 4) }], ...extra });
const T1 = mk("c_first", "First text");
const T2 = mk("c_middle", "Middle “quoted” text", { forLesson: true, typedAt: "2026-12-10T09:00:00.000Z" });
const T3 = mk("c_third", "Third text");

const lsGet = (p, k) => p.evaluate((k) => JSON.parse(localStorage.getItem(k) || "null"), k);
const listIds = async (p) => ((await lsGet(p, "tt:custom-texts")) || []).map((x) => x.id);
const removedIds = async (p) => ((await lsGet(p, "tt:custom-removed")) || []).map((x) => x.id);
const profile = (p) => p.evaluate(async () => { const { getActive } = await import("/assets/js/profiles.js"); return JSON.parse(JSON.stringify(getActive())); });
/* Where the words are, in each of the two databases. */
const wordsIn = (p, id) => p.evaluate((id) => new Promise((res) => {
  const ask = (name, store) => new Promise((r) => {
    let q;
    try { q = indexedDB.open(name); } catch { r(null); return; }
    q.onerror = () => r(null);
    q.onsuccess = () => {
      try {
        const g = q.result.transaction(store, "readonly").objectStore(store).get(id);
        g.onsuccess = () => { q.result.close(); r(!!g.result); };
        g.onerror = () => r(null);
      } catch { r(null); }
    };
  });
  Promise.all([ask("tt-texts", "docs"), ask("tt-custom", "segments")]).then(([neu, old]) => res({ neu, old }));
}), id);
/* A place, the numbers and words in the old database, for a text. */
const dress = (p, id) => p.evaluate(async (id) => {
  const { updateActive } = await import("/assets/js/profiles.js");
  const { addTextRun } = await import("/assets/js/engine/text-stats.js");
  const store = await import("/assets/js/engine/custom-store.js");
  await store.putSegments(id, ["Old copy one.", "Old copy two."]);
  const at = "2026-12-10T09:00:00.000Z";
  updateActive((x) => {
    const typed = {};
    for (let i = 0; i < 3; i++) typed[`0:p${i}`] = { wpm: 44, acc: 97, at };
    x.bookProgress = { ...(x.bookProgress || {}), ["custom:" + id]: { typed, lastChapter: 0, lastPage: 0 } };
    x.sessions = x.sessions || [];
    const entry = { id: "s_" + id, at, mode: "book", wpm: 44, raw: 46, acc: 96, chars: 400, correctChars: 390, errors: 6, ms: 100000, link: { v: 1, bookSlug: "custom:" + id, bookCh: 0 } };
    addTextRun(x, entry, { bookSlug: "custom:" + id, bookCh: 0 });
    x.sessions.unshift(entry);
    return x;
  });
}, id);
const mine = (p, id) => profile(p).then((x) => ({ place: (x.bookProgress || {})["custom:" + id] || null, totals: (x.textStats || {})[id] || null }));
const noteText = (p) => p.evaluate(() => { const t = document.querySelector("#removed-note .removed-note__text"); return t ? t.textContent.trim() : ""; });
const noteHere = (p) => p.evaluate(() => !!document.querySelector("#removed-note .removed-note"));
const focusId = (p) => p.evaluate(() => { const a = document.activeElement; return a ? (a.id || a.getAttribute("data-action") || a.tagName) : ""; });
const sideways = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const dialogOpen = (p) => p.evaluate(() => !!document.querySelector("dialog[open]"));
const words = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); return e ? e.textContent.replace(/\s+/g, " ").trim() : ""; }, sel);
const dateWords = (d) => d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
/* Remove a text from its own page, as a person does. */
async function removeFromPage(p, id) {
  await pressItem(p, id, "remove", { base: B });
  await p.waitForURL((u) => new URL(u).pathname === "/texts/", { timeout: 15000 });
  await p.waitForSelector("#removed-note .removed-note, .stats-empty, .saved-item", { timeout: 15000 });
}

// ══ A: Remove asks nothing ═══════════════════════════════════════
console.log("\n## A. Remove asks nothing and goes to Your texts");
let { ctx, p } = await open();
await seedTexts(p, [T1, T2, T3]);
const order0 = await listIds(p);
await dress(p, T2.id);
const rec0 = (await lsGet(p, "tt:custom-texts")).find((x) => x.id === T2.id);
const mine0 = await mine(p, T2.id);
await openText(p, B, T2.id);
await p.click("#tp-more");
const items = await p.$$eval("#tp-menu .more-menu__item", (els) => els.map((e) => e.textContent.trim()));
eq(items.includes("Remove") && !items.includes("Delete"), true, "A. More says Remove, and no longer says Delete");
await p.click('#tp-menu [data-action="remove"]');
await p.waitForURL((u) => new URL(u).pathname === "/texts/", { timeout: 15000 });
await p.waitForSelector("#removed-note .removed-note", { timeout: 15000 });
chk(!(await dialogOpen(p)), "A. no question was asked, and no word was typed");
const u = new URL(p.url());
chk(u.search === "" && u.hash === "" && !p.url().includes(T2.id) && !/middle/i.test(decodeURIComponent(p.url())), "A. the address names no text", p.url());
eq(await noteText(p), "Removed “Middle “quoted” text”.", "A. the message says what was removed");
eq(await p.evaluate(() => { const h = document.querySelector("#removed-note"); return [h.getAttribute("role"), h.getAttribute("aria-live")]; }), ["status", "polite"], "A. it is a polite live region");
chk(await p.evaluate(() => !!document.querySelector("#removed-undo") && document.querySelector("#removed-undo").textContent.trim() === "Undo"), "A. with an Undo button");
eq(await listIds(p), order0.filter((x) => x !== T2.id), "A. the text left the list at once");
eq(await removedIds(p), [T2.id], "A. and is on the removed list");
chk(await p.evaluate(() => !document.querySelector(`#text-c_middle`)), "A. its row is gone");
eq(await focusId(p), "removed-undo", "A. focus is on Undo");
chk(await p.evaluate(() => { const l = document.querySelector("#removed-link-row"); return !l.hidden && l.textContent.trim() === "Removed texts"; }), "A. the link to Removed texts is under the list");
const kept = await mine(p, T2.id);
eq(kept, mine0, "A. its place and its numbers are untouched while it is removed");
chk((await wordsIn(p, T2.id)).neu === true, "A. its words are still where they were");

// ══ B: Undo ══════════════════════════════════════════════════════
console.log("\n## B. Undo");
await p.click("#removed-undo");
await p.waitForFunction(() => !!document.querySelector("#text-c_middle"), null, { timeout: 8000 });
eq(await listIds(p), order0, "B. the list is as it was, in the same order");
eq((await lsGet(p, "tt:custom-texts")).find((x) => x.id === T2.id), rec0, "B. the record is exactly as it was (title, lesson switch, when it was typed)");
eq(await mine(p, T2.id), mine0, "B. its place and its numbers are as they were");
chk(await p.evaluate(() => { const a = document.activeElement; return !!a && a.classList.contains("saved-item__link") && a.closest("#text-c_middle") !== null; }), "B. focus is on the text's row");
chk(!(await noteHere(p)), "B. the message is gone");
chk(await p.evaluate(() => document.querySelector("#removed-link-row").hidden), "B. the link to Removed texts is gone with the last removed text");
chk((await lsGet(p, "tt:custom-removed")) === null, "B. and so is the stored list");
await openText(p, B, T2.id);
eq(await p.getAttribute("#tp-lesson", "aria-checked"), "true", "B. Save as lesson is still on");

// ══ C: the message stays until the next action ═══════════════════
console.log("\n## C. The message stays until the next action");
await removeFromPage(p, T2.id);
await p.keyboard.press("Tab");
await p.keyboard.press("Shift+Tab");
chk(await noteHere(p), "C. Tab and Shift+Tab leave it there");
await p.click("h1");
await p.waitForFunction(() => !document.querySelector("#removed-note .removed-note"), null, { timeout: 4000 }).catch(() => {});
chk(!(await noteHere(p)), "C. a click elsewhere takes it away");
chk((await removedIds(p)).includes(T2.id), "C. and the text is still removed");
await p.evaluate(async () => { const { restoreSaved } = await import("/assets/js/engine/custom-text.js"); restoreSaved("c_middle"); });
await removeFromPage(p, T2.id);
await p.evaluate(() => document.activeElement.blur());
await p.keyboard.press("ArrowDown");
await p.waitForFunction(() => !document.querySelector("#removed-note .removed-note"), null, { timeout: 4000 }).catch(() => {});
chk(!(await noteHere(p)), "C. a key press takes it away");
await p.evaluate(async () => { const { restoreSaved } = await import("/assets/js/engine/custom-text.js"); restoreSaved("c_middle"); });
await removeFromPage(p, T2.id);
await p.reload({ waitUntil: "domcontentloaded" });
await p.waitForSelector(".saved-item, .stats-empty", { timeout: 15000 });
chk(!(await noteHere(p)), "C. after a reload it is not there");
await p.evaluate(async () => { const { restoreSaved } = await import("/assets/js/engine/custom-text.js"); restoreSaved("c_middle"); });

// ══ D: the view of removed texts ═════════════════════════════════
console.log("\n## D. Removed texts");
await p.reload({ waitUntil: "domcontentloaded" });
await p.waitForSelector(".saved-item", { timeout: 15000 });
chk(await p.evaluate(() => document.querySelector("#removed-link-row").hidden), "D. no link while nothing is removed");
await removeFromPage(p, T3.id);
await p.evaluate(async () => { const { removeSaved } = await import("/assets/js/engine/custom-text.js"); removeSaved("c_middle"); });
await p.reload({ waitUntil: "domcontentloaded" });
await p.waitForSelector(".saved-item", { timeout: 15000 });
await p.click("#removed-link");
await p.waitForSelector("#view-removed:not([hidden])", { timeout: 5000 });
eq(new URL(p.url()).hash, "#removed", "D. the link opens /texts/#removed");
chk(await p.evaluate(() => ["#view-texts", "#texts-views", "#word-lists"].every((s) => getComputedStyle(document.querySelector(s)).display === "none") && getComputedStyle(document.querySelector("#view-removed")).display !== "none"), "D. the list and its switch step aside, and only the view is drawn");
eq(await focusId(p), "removed-title", "D. focus is on the heading");
const rows = await p.$$eval("#removed-list .removed-row", (els) => els.map((e) => ({ id: e.dataset.id, title: e.querySelector(".saved-item__title").textContent, when: e.querySelector(".removed-row__when").textContent, size: (e.querySelector(".saved-item__size") || {}).textContent || "", names: [...e.querySelectorAll("button")].map((x) => x.textContent.trim() + "|" + x.getAttribute("aria-label")) })));
eq(rows.map((r) => r.id), ["c_middle", "c_third"], "D. the newest removal is first");
const rr = (await lsGet(p, "tt:custom-removed"));
const removedAt = new Date(rr.find((x) => x.id === "c_third").removedAt);
const until = new Date(removedAt); until.setDate(until.getDate() + REMOVED_KEEP_DAYS);
eq(rows[1].when, `Removed ${dateWords(removedAt)}. Kept until ${dateWords(until)}.`, "D. both dates, in words");
eq(rows[1].title, "Third text", "D. the title");
chk(/^[\d,]+ words?$/.test(rows[1].size), "D. its words", rows[1].size);
eq(rows[1].names, ["Put back|Put back “Third text”", "Delete|Delete “Third text” for good"], "D. Put back and Delete, each named for its text");
eq(await words(p, "#removed-lead"), `A removed text is kept ${REMOVED_KEEP_DAYS} days in this browser, then deleted for good.`, "D. the view says how long");
chk(await p.evaluate(() => !!document.querySelector("#removed-back") && document.querySelector("#removed-back").getAttribute("href") === "/texts/"), "D. a way back to the list is there");
await p.reload({ waitUntil: "domcontentloaded" });
await p.waitForSelector("#view-removed:not([hidden]) .removed-row", { timeout: 15000 });
chk(true, "D. the address opens the view on a load");
// A text removed and not kept in sync with the page.
await p.click("#removed-back");
await p.waitForSelector("#view-texts:not([hidden])", { timeout: 5000 });
eq(new URL(p.url()).hash, "", "D. the way back goes to the list");
eq(await focusId(p), "removed-link", "D. and focus goes to the link that opened the view");

// ══ E: Put back, from the view ═══════════════════════════════════
console.log("\n## E. Put back, from the view");
await p.click("#removed-link");
await p.waitForSelector("#view-removed:not([hidden])");
await p.click('#removed-c_middle [data-action="put-back"]');
await p.waitForFunction(() => !document.querySelector("#removed-c_middle"), null, { timeout: 5000 });
chk((await listIds(p)).includes("c_middle") && !(await removedIds(p)).includes("c_middle"), "E. the text is back on the list");
eq((await lsGet(p, "tt:custom-texts")).find((x) => x.id === "c_middle"), rec0, "E. as it was");
eq(await focusId(p), "put-back", "E. focus goes on to the next text's Put back");
await p.click('#removed-c_third [data-action="put-back"]');
await p.waitForSelector("#removed-empty", { timeout: 5000 });
eq(await words(p, "#removed-empty"), "No removed texts. Back to your texts.", "E. the last one leaves, and the view says so");
chk(await p.evaluate(() => document.activeElement.matches("#removed-empty a")), "E. focus is on the way back");
eq(await listIds(p), order0, "E. both are back in their places");
await p.click("#removed-empty a");
await p.waitForSelector("#view-texts:not([hidden])");
chk(await p.evaluate(() => document.querySelector("#removed-link-row").hidden), "E. the link is gone again");
eq(await focusId(p), "texts-add", "E. focus goes to Add when there is no link");
await p.goto(B + "/texts/#removed", { waitUntil: "domcontentloaded" });
await p.waitForSelector("#removed-empty", { timeout: 15000 });
chk(true, "E. the address with none removed says there are none");

// ══ F: Delete for good ═══════════════════════════════════════════
console.log("\n## F. Delete for good");
await dress(p, T3.id);
await removeFromPage(p, T3.id);
await p.click("#removed-link");
await p.waitForSelector("#removed-c_third");
const before = { words: await wordsIn(p, T3.id), mine: await mine(p, T3.id) };
chk(before.words.neu === true && before.words.old === true && !!before.mine.place && !!before.mine.totals, "F. before: its words in both databases, its place and its numbers");
await p.click('#removed-c_third [data-action="delete-for-good"]');
await p.waitForSelector("dialog[open]", { timeout: 5000 });
const dlg = await p.evaluate(() => { const d = document.querySelector("dialog[open]"); return { title: d.querySelector("[data-title]").textContent, message: d.querySelector("[data-message]").textContent, ok: d.querySelector("[data-ok]").textContent, typed: !d.querySelector("[data-typed]").hidden, disabled: d.querySelector("[data-ok]").disabled, danger: d.querySelector("[data-ok]").className }; });
eq([dlg.title, dlg.message, dlg.ok], ["Delete “Third text” for good?", "It cannot be put back.", "Delete for good"], "F. the confirmation names the text and says it cannot be put back");
chk(!dlg.typed && !dlg.disabled, "F. no word is asked for, and the button is ready");
await p.keyboard.press("Escape");
await p.waitForFunction(() => !document.querySelector("dialog[open]"), null, { timeout: 5000 });
chk((await removedIds(p)).includes("c_third") && (await wordsIn(p, T3.id)).neu === true, "F. Escape changes nothing");
eq(await focusId(p), "delete-for-good", "F. and focus is back on Delete");
await p.click('#removed-c_third [data-action="delete-for-good"]');
await p.waitForSelector("dialog[open]");
await p.click("dialog[open] [data-ok]");
await p.waitForSelector("#removed-empty", { timeout: 8000 });
/* The view is drawn before the delete has finished in both databases and
   in the profile: read until it has. */
const after = await readUntil(async () => ({ words: await wordsIn(p, T3.id), mine: await mine(p, T3.id) }),
  (a) => a.words.neu === false && a.words.old === false && a.mine.place === null && a.mine.totals === null);
eq(await removedIds(p), [], "F. it is not on the removed list");
chk(!(await listIds(p)).includes("c_third"), "F. or on the list");
eq([after.words.neu, after.words.old], [false, false], "F. its words are gone from both databases");
eq([after.mine.place, after.mine.totals], [null, null], "F. and so are its place and its numbers");
await openTexts(p, B);
chk(!(await p.evaluate(() => !!document.querySelector("#text-c_third"))), "F. a reload does not bring it back");
await ctx.close();

// ══ G, H, I, J, K: keeping, the sweep, the list, the file, room ═══
console.log("\n## G. Thirty days");
({ ctx, p } = await open());
await seedTexts(p, [mk("c_older", "Old one"), mk("c_newer", "New one"), mk("c_live", "Live one")]);
await dress(p, "c_older"); await dress(p, "c_newer");
await p.evaluate(async () => {
  const ct = await import("/assets/js/engine/custom-text.js");
  ct.removeSaved("c_older"); ct.removeSaved("c_newer");
  const list = JSON.parse(localStorage.getItem("tt:custom-removed"));
  const day = 24 * 3600 * 1000;
  for (const x of list) x.removedAt = new Date(Date.now() - (x.id === "c_older" ? 31 : 29) * day).toISOString();
  localStorage.setItem("tt:custom-removed", JSON.stringify(list));
});
await p.reload({ waitUntil: "domcontentloaded" });
await p.waitForSelector(".saved-item", { timeout: 15000 });
await p.waitForFunction(() => !(JSON.parse(localStorage.getItem("tt:custom-removed") || "[]")).some((x) => x.id === "c_older"), null, { timeout: 8000 }).catch(() => {});
eq(await removedIds(p), ["c_newer"], "G. the text removed 31 days ago is gone; the one removed 29 days ago is kept");
chk(await p.evaluate(() => !document.querySelector("#toast") || document.querySelector("#toast").hidden || !document.querySelector("#toast").textContent.trim()), "G. and nothing was said");
const gOld = { words: await wordsIn(p, "c_older"), mine: await mine(p, "c_older") }, gNew = { words: await wordsIn(p, "c_newer"), mine: await mine(p, "c_newer") };
eq([gOld.words.neu, gOld.words.old, gOld.mine.place, gOld.mine.totals], [false, false, null, null], "G. the old one: words, place and numbers deleted for good");
chk(gNew.words.neu === true && !!gNew.mine.place && !!gNew.mine.totals, "G. the newer one keeps its words, place and numbers");

console.log("\n## H. The sweep leaves a removed text's words alone");
const sweep = await p.evaluate(async () => {
  const ct = await import("/assets/js/engine/custom-text.js");
  const db = await import("/assets/js/engine/texts-db.js");
  await db.putDoc("c_orphan", [{ title: "x", paragraphs: [{ id: "p0", text: "Nobody owns these words." }] }]);
  const t0 = Date.now();
  await ct.sweepOwnerless(t0);
  const n = await ct.sweepOwnerless(t0 + 2 * 24 * 3600 * 1000);
  return { n, ids: await db.listDocIds() };
});
chk(!sweep.ids.includes("c_orphan"), "H. words nobody owns are deleted on the second look");
chk(sweep.ids.includes("c_newer") && sweep.ids.includes("c_live"), "H. a removed text's words, and a listed text's, are not", sweep.ids.join());

console.log("\n## I. A cleared list comes back without the removed text");
const rec = await p.evaluate(async () => {
  localStorage.removeItem("tt:custom-texts");
  localStorage.removeItem("tt:custom-removed");
  const { recoverList } = await import("/assets/js/engine/texts-move.js");
  const n = await recoverList();
  return { n, list: JSON.parse(localStorage.getItem("tt:custom-texts") || "null"), removed: JSON.parse(localStorage.getItem("tt:custom-removed") || "null") };
});
eq((rec.list || []).map((x) => x.id), ["c_live"], "I. the list comes back with the text that is on it");
eq((rec.removed || []).map((x) => x.id), ["c_newer"], "I. a removed text goes to the removed list");
chk(rec.n === 1 && (rec.removed || []).every((x) => !!x.removedAt), "I. it keeps the time it was removed", String(rec.n));

console.log("\n## J. Export all, and a backup that brings a removed text back");
const exported = await p.evaluate(async () => {
  const { exportAll } = await import("/assets/js/engine/texts-backup.js");
  const ct = await import("/assets/js/engine/custom-text.js");
  ct.restoreSaved("c_newer");
  const full = await exportAll();
  const fullText = await full.blob.text();
  ct.removeSaved("c_newer");
  const out = await exportAll();
  return { full: fullText, text: await out.blob.text(), count: out.count };
});
chk(exported.full.includes("c_newer") && !exported.text.includes("c_newer") && exported.text.includes("c_live"), "J. Export all leaves a removed text out");
const back = await p.evaluate(async (text) => {
  const { restoreBackup } = await import("/assets/js/engine/texts-backup.js");
  const r = await restoreBackup(new File([text], "texts.json", { type: "application/json" }));
  return { added: r.added, list: JSON.parse(localStorage.getItem("tt:custom-texts") || "[]").map((x) => x.id), removed: JSON.parse(localStorage.getItem("tt:custom-removed") || "null") };
}, exported.full);
chk(back.list.includes("c_newer") && (back.removed === null || !back.removed.some((x) => x.id === "c_newer")), "J. a backup that holds its id adds it to the list and drops the removed entry", JSON.stringify(back));
eq((await mine(p, "c_newer")).place !== null, true, "J. and its place is still its own");

console.log("\n## K. Room");
const room = await p.evaluate(async () => {
  const ct = await import("/assets/js/engine/custom-text.js");
  ct.removeSaved("c_newer");
  const listBytes = ct.listSaved().reduce((n, x) => n + (x.bytes || 0), 0);
  const rem = ct.removedChars();
  const total = ct.LIMITS.total;
  const over = ct.planEviction(total - listBytes - rem + 1);
  const exact = ct.planEviction(total - listBytes - rem);
  const note = ct.removedRoomNote();
  ct.restoreSaved("c_newer");
  return { rem, over, exact, note, none: ct.removedRoomNote() };
});
chk(room.rem > 0 && room.over.length >= 1 && room.exact.length === 0, "K. a removed text counts toward the total", JSON.stringify(room));
chk(/Removed texts still take room\. Deleting them for good, from Removed texts on Your texts, frees it\./.test(room.note) && room.none === "", "K. the message says what frees room, only when something is removed");
await ctx.close();

// ══ L: the sample ════════════════════════════════════════════════
console.log("\n## L. The bundled sample");
({ ctx, p } = await open());
await p.evaluate(() => localStorage.removeItem("tt:custom-sample"));
const kept1 = await p.evaluate(async () => {
  const { ensureSample, sampleOffer } = await import("/assets/js/engine/custom-sample.js");
  const rec = await ensureSample({ keep: true });
  return { id: rec && rec.id, offer: !!(await sampleOffer()) };
});
chk(!!kept1.id, "L. the sample is kept");
await openText(p, B, kept1.id);
await pressItem(p, kept1.id, "remove", { base: B });
await p.waitForURL((u) => new URL(u).pathname === "/texts/", { timeout: 15000 });
await p.waitForSelector("#removed-note .removed-note", { timeout: 15000 });
eq(await lsGet(p, "tt:custom-sample"), "dismissed", "L. removing it marks it dismissed at once");
const again = await p.evaluate(async () => {
  const { ensureSample, sampleOffer } = await import("/assets/js/engine/custom-sample.js");
  return { seeded: !!(await ensureSample({ keep: true })), offer: !!(await sampleOffer()) };
});
eq(again, { seeded: false, offer: false }, "L. while it is removed it is not seeded or offered again");
await p.click("#removed-undo");
await p.waitForSelector("#text-" + kept1.id, { timeout: 8000 });
chk((await lsGet(p, "tt:custom-sample")) === null, "L. Put back clears that");
await p.reload({ waitUntil: "domcontentloaded" });
await p.waitForSelector(".saved-item", { timeout: 15000 });
chk(await p.evaluate((id) => !!document.querySelector("#text-" + id), kept1.id), "L. and the sample is still on the list after a visit");
await p.evaluate(async (id) => { const ct = await import("/assets/js/engine/custom-text.js"); ct.removeSaved(id); }, kept1.id);
await p.goto(B + "/texts/#removed", { waitUntil: "domcontentloaded" });
await p.waitForSelector("#removed-list .removed-row", { timeout: 15000 });
await p.click(`#removed-${kept1.id} [data-action="delete-for-good"]`);
await p.waitForSelector("dialog[open]");
await p.click("dialog[open] [data-ok]");
await p.waitForSelector("#removed-empty");
await p.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
await p.waitForSelector(".stats-empty", { timeout: 15000 });
chk(!(await p.evaluate(() => !!document.querySelector('[data-action="sample-keep"]'))) && (await lsGet(p, "tt:custom-sample")) === "dismissed", "L. deleted for good, it does not come back");
await ctx.close();

// ══ M: a browser that refuses a write ════════════════════════════
console.log("\n## M. A refused write");
for (const refused of ["tt:custom-removed", "tt:custom-texts"]) {
  ({ ctx, p } = await open());
  await seedTexts(p, [T1, T2]);
  await openText(p, B, T2.id);
  const listBefore = await p.evaluate(() => localStorage.getItem("tt:custom-texts"));
  await p.evaluate((key) => {
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) { if (k === key) throw new DOMException("full", "QuotaExceededError"); return set.call(this, k, v); };
  }, refused);
  await pressItem(p, T2.id, "remove", { base: B });
  await p.waitForFunction(() => /not kept/.test((document.querySelector("#toast") || {}).textContent || ""), null, { timeout: 8000 }).catch(() => {});
  const say = await words(p, "#toast");
  chk(/The text is still on your list\. The removal was not kept\./.test(say), `M. refusing ${refused}: the page says the text is still on the list`, say.slice(0, 120));
  eq(new URL(p.url()).pathname, "/texts/text/", `M. refusing ${refused}: the page stays on the text`);
  chk((await p.evaluate(() => localStorage.getItem("tt:custom-texts"))) === listBefore && (await lsGet(p, "tt:custom-removed")) === null, `M. refusing ${refused}: nothing is half done`);
  chk((await p.evaluate(() => sessionStorage.getItem("tt:removed-note"))) === null, `M. refusing ${refused}: no message is left for Your texts`);
  await ctx.close();
}

// ══ N: no database ═══════════════════════════════════════════════
console.log("\n## N. A browser with no database");
({ ctx, p } = await open({ noDb: true }));
const inline = await p.evaluate(() => {
  const segs = ["Inline one.", "Inline two.", "Inline three."];
  const rec = (id, title) => ({ id, title, createdAt: new Date().toISOString(), bytes: 40, segCount: 3, lastSeg: 0, meta: null, words: 6, segments: segs });
  localStorage.setItem("tt:custom-texts", JSON.stringify([rec("c_inl2", "Inline two"), rec("c_inl1", "Inline one")]));
  return JSON.stringify(JSON.parse(localStorage.getItem("tt:custom-texts")));
});
await openText(p, B, "c_inl1");
// Opening the page may fill in a count on the record; what Undo must restore is the record as it is then.
const inlineNow = await p.evaluate(() => localStorage.getItem("tt:custom-texts"));
await pressItem(p, "c_inl1", "remove", { base: B });
await p.waitForURL((u) => new URL(u).pathname === "/texts/", { timeout: 15000 });
await p.waitForSelector("#removed-note .removed-note", { timeout: 15000 });
eq(await listIds(p), ["c_inl2"], "N. the text leaves the list");
chk((await lsGet(p, "tt:custom-removed"))[0].segments.length === 3, "N. its words, kept in its record, go with it");
await p.click("#removed-undo");
await p.waitForSelector("#text-c_inl1", { timeout: 8000 });
eq(JSON.stringify(await lsGet(p, "tt:custom-texts")), JSON.stringify(JSON.parse(inlineNow)), "N. Undo restores the list exactly");
await ctx.close();

// ══ O: keyboard only ═════════════════════════════════════════════
console.log("\n## O. Keyboard only");
({ ctx, p } = await open());
await seedTexts(p, [T1, T2]);
await openText(p, B, T2.id);
await p.focus("#tp-more");
await p.keyboard.press("Enter");
await p.waitForSelector("#tp-menu:not([hidden])");
for (let i = 0; i < 12; i++) {
  if ((await p.evaluate(() => document.activeElement && document.activeElement.getAttribute("data-action"))) === "remove") break;
  await p.keyboard.press("ArrowDown");
}
eq(await p.evaluate(() => document.activeElement.getAttribute("data-action")), "remove", "O. the arrow keys reach Remove in More");
await p.keyboard.press("Enter");
await p.waitForURL((u) => new URL(u).pathname === "/texts/", { timeout: 15000 });
await p.waitForSelector("#removed-note .removed-note");
eq(await focusId(p), "removed-undo", "O. on Your texts focus is on Undo");
await p.keyboard.press("Tab");
chk(await noteHere(p), "O. Tab does not dismiss the message");
await p.keyboard.press("Shift+Tab");
eq(await focusId(p), "removed-undo", "O. and Shift+Tab comes back to Undo");
await p.keyboard.press("Enter");
await p.waitForSelector("#text-c_middle", { timeout: 8000 });
chk(await p.evaluate(() => document.activeElement.closest("#text-c_middle") !== null), "O. Enter on Undo puts it back and focus goes to its row");
await p.evaluate(async () => { const { removeSaved } = await import("/assets/js/engine/custom-text.js"); removeSaved("c_middle"); });
await p.reload({ waitUntil: "domcontentloaded" });
await p.waitForSelector("#removed-link", { state: "visible" });
await p.focus("#removed-link");
await p.keyboard.press("Enter");
await p.waitForSelector("#view-removed:not([hidden])");
eq(await focusId(p), "removed-title", "O. Enter on Removed texts opens the view with focus on its heading");
await p.keyboard.press("Shift+Tab");
eq(await focusId(p), "removed-back", "O. the way back is just before the heading");
await p.focus("#removed-title");
await p.keyboard.press("Tab");
eq(await focusId(p), "put-back", "O. then Put back");
await p.keyboard.press("Tab");
eq(await focusId(p), "delete-for-good", "O. then Delete");
await p.keyboard.press("Enter");
await p.waitForSelector("dialog[open]");
await p.keyboard.press("Escape");
await p.waitForFunction(() => !document.querySelector("dialog[open]"));
eq(await focusId(p), "delete-for-good", "O. Escape from the question returns to Delete");
/* The question gives focus back as it closes, and its close event comes a
   moment later. A press in between must keep where it went: focus pulled
   back to Delete then would make the next Enter ask again. */
await p.keyboard.press("Enter");
await p.waitForSelector("dialog[open]");
const place = await p.evaluate(async () => {
  document.querySelector("dialog[open]").close();
  const back = document.activeElement.dataset.action;
  document.querySelector('#removed-list [data-action="put-back"]').focus();
  await new Promise((r) => setTimeout(r, 200));
  return { back, now: document.activeElement.dataset.action };
});
chk(place.back === "delete-for-good" && place.now === "put-back", "O. moving on as the question closes keeps the new place", JSON.stringify(place));
await p.focus('#removed-list [data-action="delete-for-good"]');
await p.keyboard.press("Shift+Tab");
await p.keyboard.press("Enter");
await p.waitForSelector("#removed-empty", { timeout: 8000 });
chk((await listIds(p)).includes("c_middle"), "O. Enter on Put back returns the text");
chk(await p.evaluate(() => document.activeElement.matches("#removed-empty a")), "O. and focus is on the way back, with none left");
await ctx.close();

// ══ P: 390 px ════════════════════════════════════════════════════
console.log("\n## P. 390 px");
({ ctx, p } = await open({ width: 390 }));
const W = mk("c_wide", "Long " + LONG + " title that wraps");
await seedTexts(p, [W, T1]);
await openText(p, B, W.id);
chk((await sideways(p)) <= 0, "P. the text's page does not go sideways");
await removeFromPage(p, W.id);
const note = await p.evaluate(() => { const n = document.querySelector(".removed-note"), t = n.querySelector(".removed-note__text"), r = n.getBoundingClientRect(); return { sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth, cut: t.scrollWidth > t.clientWidth + 1, inside: r.left >= 0 && r.right <= innerWidth, h: t.getBoundingClientRect().height, btn: n.querySelector("button").getBoundingClientRect().height, lh: parseFloat(getComputedStyle(t).lineHeight) }; });
chk(note.sideways <= 0 && !note.cut && note.inside, "P. the message wraps: nothing cut, nothing sideways", JSON.stringify(note));
chk(note.h > note.lh * 1.5, "P. a long title takes more than one line", JSON.stringify(note));
chk(note.btn >= 44, "P. Undo is at least 44 px tall");
await p.click("#removed-link");
await p.waitForSelector("#view-removed:not([hidden])");
const view = await p.evaluate(() => {
  const row = document.querySelector(".removed-row");
  const bad = [...row.querySelectorAll(".saved-item__title, .removed-row__when, button")].filter((e) => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > innerWidth + 0.5);
  return { sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth, bad: bad.map((e) => e.className || e.textContent), btns: [...row.querySelectorAll("button")].map((x) => Math.round(x.getBoundingClientRect().height)) };
});
chk(view.sideways <= 0 && view.bad.length === 0, "P. the view: the long title wraps, no button cut, nothing sideways", JSON.stringify(view));
chk(view.btns.every((h) => h >= 44), "P. and both buttons are at least 44 px tall", JSON.stringify(view.btns));
await ctx.close();

// ══ Q: nothing about a text leaves the page ══════════════════════
console.log("\n## Q. Nothing about the text is sent");
{
  const ctxQ = await b.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block" });
  await ctxQ.addInitScript(() => {
    window.__ttEvents = [];
    window.umami = { track: (name, props) => { window.__ttEvents.push({ name, props: props || {} }); } };
  });
  const q = await ctxQ.newPage();
  const seen = [];
  q.on("request", (r) => seen.push(`${r.method()} ${r.url()} ${r.postData() || ""}`));
  await q.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
  await clearTexts(q);
  const SECRET = mk("c_zq81xk4t", "Zephyr Quillon notes");
  await seedTexts(q, [SECRET, T1]);
  const events = [];
  const take = async () => { events.push(...(await q.evaluate(() => window.__ttEvents.slice()))); };
  await openText(q, B, SECRET.id);
  await take();
  await pressItem(q, SECRET.id, "remove", { base: B });
  await q.waitForSelector("#removed-note .removed-note", { timeout: 15000 });
  await take();
  const urls = [q.url()];
  await q.click("#removed-undo");
  await q.waitForSelector("#text-c_zq81xk4t");
  await q.evaluate(async () => { const ct = await import("/assets/js/engine/custom-text.js"); ct.removeSaved("c_zq81xk4t"); });
  await q.goto(B + "/texts/#removed", { waitUntil: "domcontentloaded" });
  await q.waitForSelector("#removed-list .removed-row");
  urls.push(q.url());
  await q.click('#removed-c_zq81xk4t [data-action="put-back"]');
  await q.waitForSelector("#removed-empty");
  await q.evaluate(async () => { const ct = await import("/assets/js/engine/custom-text.js"); ct.removeSaved("c_zq81xk4t"); });
  await q.reload({ waitUntil: "domcontentloaded" });
  await q.waitForSelector('#removed-c_zq81xk4t [data-action="delete-for-good"]');
  await q.click('#removed-c_zq81xk4t [data-action="delete-for-good"]');
  await q.waitForSelector("dialog[open]");
  await q.click("dialog[open] [data-ok]");
  await q.waitForSelector("#removed-empty");
  await take();
  const blob = (JSON.stringify(events) + "\n" + seen.join("\n") + "\n" + urls.join("\n")).toLowerCase();
  const leaks = ["zq81xk4t", "zephyr", "quillon", "custom:", "custom%3a"].filter((t) => blob.includes(t));
  chk(leaks.length === 0, "Q. no request, no event and no address names the text, its id or a word of its title", leaks.join());
  chk(!urls.some((x) => /zq81|zephyr/i.test(decodeURIComponent(x))), "Q. the addresses are /texts/text/#... then /texts/ and /texts/#removed only", urls.join(" "));
  await ctxQ.close();
}

// ══ R: the guide ═════════════════════════════════════════════════
console.log("\n## R. The guide");
{
  const html = await (await fetch(B + "/guide/your-texts/")).text();
  const text = html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").replace(/\s+([,.;:])/g, "$1");
  chk(/More, which holds Start over, Edit, Duplicate, Move to folder, Rename, Export, Send as a file and Remove\./.test(text), "R. the guide lists Remove in More");
  chk(!/Export and Delete\b/.test(text), "R. and not Delete");
  chk(new RegExp(`kept ${REMOVED_KEEP_DAYS} days`).test(text), `R. it says a removed text is kept ${REMOVED_KEEP_DAYS} days, as the engine does`);
  chk(/Put back/.test(text) && /Delete for good|for good/.test(text), "R. it says what Put back and Delete do");
  chk(/a removed text stays in your account for its 30 days, and your other devices move it to their Removed texts too/i.test(text) === ACCOUNTS, `R. the sentence about the account is ${ACCOUNTS ? "there" : "absent"} in this build`);
}

await b.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
