#!/usr/bin/env node
/* check-picture-book: a story told by the verse, typed alone or by turns,
   and printed (src/assets/js/story/book.js, story/print.js,
   pages/story-book.js, src/picture-story.njk; plans/families.md, F4).

   Always (node):
     A. The record: who typed which words, whatever is taken back or
        handed over; a name once; an unfinished book 90 days, and a
        finished one until it is deleted.
     B. The paper: every book folds in order, each verse has its own
        picture by day and its own names, and a name cannot be markup.
     C. The ship draws what the rhyme says: four-and-twenty mice.
     D. Where it is kept: outside every profile, the same in a child's
        place and the adult's own, and nothing of it is sent.
   Browser (BASE_URL):
     E. Two people type a book by turns, one hands over inside a verse,
        the page is left and opened again, and the other finishes it.
     F. One person types a whole book alone, with no name.
     G. The last page, the print, Delete this book, and the shelf.
     H. At a phone's size nothing is cut off and the verse is in view.

   Usage: node scripts/check-picture-book.mjs     (npm run picture-book)
          BASE_URL=http://localhost:8765 node scripts/check-picture-book.mjs */
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const { STORIES } = await import("../art/stories/index.mjs");
const { MICE } = await import("../art/stories/ship.mjs");
const { countWords, linesOf, stateAt, wordsOf } = await import("../src/assets/js/story/shape.js");
const K = await import("../src/assets/js/story/book.js");
const { bookDocument, pagesOf, sidesOf } = await import("../src/assets/js/story/print.js");

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(join(ROOT, f), "utf8");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const J = JSON.stringify;
let pass = 0, fail = 0;
const chk = (ok, what, x = "") => { if (ok) pass++; else fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${what}${ok || !x ? "" : `  -- ${x}`}`); };

const BOOKS = STORIES.filter((s) => s.story.grain === "verse");
const ship = BOOKS.find((s) => s.story.id === "ship"), { story } = ship, total = countWords(story);

console.log("\n## A. The record");
{
  let b = K.newBook(total, "2026-12-01T10:00:00.000Z");
  b = K.typed(b, { from: 0, done: 1, who: "Mia" }); b = K.typed(b, { from: 0, done: 3, who: "Mia" });
  chk(J(b.by) === J([{ from: 0, to: 3, who: "Mia" }]) && b.done === 3, "a turn grows with its words", J(b.by));
  b = K.typed(b, { from: 3, done: 9, who: "Dad" }); b = K.typed(b, { from: 3, done: 7, who: "Dad" });
  chk(J(b.by) === J([{ from: 0, to: 3, who: "Mia" }, { from: 3, to: 7, who: "Dad" }]) && b.done === 7, "a word taken back leaves the turn that typed it", J(b.by));
  chk(J(K.typed(b, { from: 3, done: 3, who: "Dad" }).by) === J([{ from: 0, to: 3, who: "Mia" }]), "a turn with no word in it is not kept");
  b = K.typed(b, { from: 7, done: 20, who: "Dad" });
  chk(b.by.length === 2 && b.by[1].to === 20, "the same person going on is one turn");
  b = K.typed(b, { from: 20, done: 30, who: "Mia" });
  chk(J(K.namesIn(b)) === J(["Mia", "Dad"]) && J(K.namesIn(b, 3, 20)) === J(["Dad"]) && J(K.namesIn(b, 0, 20)) === J(["Mia", "Dad"]), "each name once, in order, for the book and for a verse");
  chk(K.listed(["Mia"]) === "Mia" && K.listed(["Mia", "Dad"]) === "Mia and Dad" && K.listed(["Mia", "Dad", "Grandma"]) === "Mia, Dad, and Grandma" && K.listed([]) === "", "names are listed as they are said");
  chk(K.cleanName("  Mia   Rose ") === "Mia Rose" && K.cleanName("x".repeat(99)).length === K.NAME_MAX, "a name is tidied, and has a length");
  K.keepBook("ship", { ...b, last: "2026-12-01T10:00:00.000Z" });
  const day = 86400000, last = Date.parse("2026-12-01T10:00:00.000Z");
  chk(!!K.readBook("ship", last + 89 * day), "89 days after its last word an unfinished book is there");
  chk(!K.readBook("ship", last + 91 * day) && !store.has(K.KEY_BOOKS), "after 90 it is deleted, and its line with it");
  const years = last + 40 * 365 * day, whole = K.typed(K.newBook(total, "2026-12-01T10:00:00.000Z"), { from: 0, done: total, who: "Mia" }, "2026-12-01T10:00:00.000Z");
  K.keepBook("ship", whole);
  chk(K.isWhole(whole) && !!K.readBook("ship", years) && J(K.readBook("ship", years)) === J(whole) && K.goesOn(whole) === null, "a finished book is there forty years on, with its names");
  chk(!/null|Infinity/.test(store.get(K.KEY_BOOKS)), "and no number in it is one that JSON cannot write", store.get(K.KEY_BOOKS));
  const { of, ...old } = whole;
  store.set(K.KEY_BOOKS, J({ ship: old })); K.readBooks(years);
  chk(!!K.readBook("ship", years), "a book finished before books said how many words they have keeps its place");
  const undone = K.typed(whole, { from: 80, done: 82, who: "Mia" }, "2026-12-01T10:00:00.000Z");
  K.keepBook("ship", undone);
  chk(!K.isWhole(undone) && !K.readBook("ship", last + 91 * day), "one with a word taken back is unfinished, and goes");
  store.set(K.KEY_BOOKS, "{broken"); chk(J(K.readBooks()) === "{}", "a broken line is no book, and no error");
  store.clear();
}

console.log("\n## B. The paper");
chk(J(sidesOf(8)) === J([[8, 1], [2, 7], [6, 3], [4, 5]]), "eight pages lie on two sheets, in the order that folds", J(sidesOf(8)));
for (const one of BOOKS) {
  let b = K.newBook(countWords(one.story)); const ends = []; let n = 0;
  for (const p of one.story.pages) ends.push(n += p.lines.reduce((s, l) => s + wordsOf(l).length, 0));
  ends.forEach((e, i) => { b = K.typed(b, { from: ends[i - 1] || 0, done: e, who: i % 2 ? "Dad" : "<b>Mia</b>" }); });
  const pages = pagesOf(one, b), html = bookDocument(one, b);
  chk(pages.length % 4 === 0, `${one.story.title}: ${pages.length} pages, which fold`);
  chk(ends.every((e, i) => { const set = stateAt(one.story, e).set, p = pages[i + 2]; return Object.entries(set).every(([k, v]) => p.includes(`data-${k}="${v}"`)) && p.includes('data-by="day"') && one.story.pages[i].lines.every((l) => p.includes(l)) && p.includes(`Typed by ${i % 2 ? "Dad" : "&lt;b&gt;Mia"}`); }), "each verse has its own picture, by day, its words, and who typed it");
  chk(!html.includes("<b>Mia") && pages[1].includes("Made by"), "a name is written as it is, and is never markup");
  chk(!/<script|https?:\/\//.test(html.replace(/xmlns="[^"]*"/g, "")), "the paper asks nobody for anything");
}
chk(!pagesOf(ship, K.typed(K.newBook(total), { from: 0, done: total, who: "" })).join("").includes("ed by"), "a book with no name prints none");

console.log("\n## C. The ship");
{
  const at = (n) => (ship.scene.svg.match(new RegExp(`class="s-a${n}"`, "g")) || []).length;
  chk(MICE.length === 24 && at(3) === 24, "four-and-twenty mice, to be counted", `${MICE.length} ${at(3)}`);
  const lines = JSON.parse(read("src/data/rhymes/3.json")), found = J(lines).includes(J(story.pages[0].lines.join("\n")).slice(1, -1));
  chk(found && story.pages.length === 4, "its words are the Library's own");
}

console.log("\n## D. Where it is kept");
{
  const bare = (f) => read(f).replace(/\/\*[\s\S]*?\*\//g, "");
  const js = ["src/assets/js/story/book.js", "src/assets/js/story/print.js", "src/assets/js/pages/story-book.js"].map(bare).join("\n");
  chk(!/updateActive|fetch\(|sendBeacon|XMLHttpRequest/.test(js), "it is written to no profile, and sent to nobody");
  chk(/"gt:books"/.test(bare("src/assets/js/room-move.js")), "a child's place and the adult's own show the same book");
  chk(!/gt:books/.test(["src/assets/js/sync/keep.js", "src/assets/js/sync/engine.js"].map(bare).join("")), "sync does not know of it");
  chk(/removeItem\("gt:books"\)/.test(bare("src/assets/js/pages/settings-boot.js")), "Delete everything deletes it");
  /* By its title, since a join gives the note a number and so another name. */
  const NOTE = readdirSync(join(ROOT, "src", "changelog")).map((f) => read(`src/changelog/${f}`)).find((n) => /^title: "A picture book to type alone or together"$/m.test(n)) || "";
  const says = [read("src/privacy.md"), read("src/_includes/partials/guide/picture-stories.md"), NOTE, bare("src/assets/js/pages/story-book.js")];
  chk(says.every((t) => /stays? in (this|that|your) browser until somebody deletes it/.test(t)) && says.slice(0, 2).every((t) => /unfinished[^.]* 90 days after its last word/.test(t)), "the page, the privacy page, the guide, and the release say alike how long a book is kept");
}

if (!B) console.log("\n(BASE_URL not set: the browser half was skipped)");
else {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const { readUntil } = await import("./lib/settled.mjs");
  const browser = await chromium.launch(), errors = [], sent = [];
  const WORDS = linesOf(story).join(" ").replace(/[\u201C\u201D]/g, '"').split(" ");
  const part = (a, b) => WORDS.slice(a, b).join(" ") + (b < WORDS.length ? " " : "");
  const URL_ = `${B}/picture-stories/play/?s=ship`;
  const open = async (o = {}) => {
    const c = await browser.newContext({ viewport: { width: 1280, height: 860 }, serviceWorkers: "block", ...o }), p = await c.newPage();
    await c.addInitScript(() => { window.print = () => { window.top.__printed = (window.top.__printed || 0) + 1; }; });
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    p.on("request", (r) => { if (r.method() !== "GET" || /Mia|Dad/.test(decodeURIComponent(r.url()))) sent.push(`${r.method()} ${r.url()} ${r.postData() || ""}`); });
    await p.goto(URL_); await p.waitForSelector("#story[data-ready]");
    return { c, p };
  };
  const book = (p) => p.evaluate(() => (JSON.parse(localStorage.getItem("gt:books") || "{}")).ship || null);
  const type = (p, t) => p.keyboard.type(t, { delay: 8 });
  const until = (p, n) => readUntil(() => book(p), (b) => b && b.done === n);
  const verse = (p) => p.getAttribute("#story-picture svg", "data-verse");
  const text = (p, s) => p.evaluate((q) => { const e = document.querySelector(q); return e && e.getClientRects().length ? e.innerText.replace(/\s+/g, " ").trim() : ""; }, s);

  console.log("\n## E. By turns");
  const { c, p } = await open();
  chk(await text(p, "#story-go") === "Start" && !(await text(p, "#book-kept")), "a new book asks for a name and offers Start");
  chk(await text(p, "#story-by cite") === "The Real Mother Goose" && await p.evaluate(() => { const s = getComputedStyle(document.querySelector("#story-by cite")); return s.fontStyle === "italic" && s.fontSynthesisStyle === "auto"; }), "and names the book its rhyme is from, in italics");
  await p.fill("#book-first input", "Mia"); await p.click("#story-go");
  chk(await text(p, "#book-turn") === "Mia types", "the button says who types", await text(p, "#book-turn"));
  await type(p, part(0, 20)); await until(p, 20);
  chk(await readUntil(() => verse(p), (v) => v === "1") === "1", "the first verse brings the ship");
  await type(p, part(20, 25)); await type(p, "app"); await until(p, 25);
  await p.click("#book-turn"); await p.fill("#book-next input", "Dad"); await p.keyboard.press("Enter");
  chk(await readUntil(() => text(p, "#book-turn"), (t) => t === "Dad types") === "Dad types" && await readUntil(() => p.evaluate(() => document.activeElement.id), (x) => x === "story-input") === "story-input", "a turn changes inside a verse, and the line has the keys");
  chk((await p.textContent("#story-text")).replace(/\u00a0/g, " ").startsWith(WORDS[25].slice(0, 3)), "from the last whole word", (await p.textContent("#story-text")).slice(0, 20));
  await p.keyboard.press("Backspace"); await p.keyboard.press("Backspace");
  chk((await book(p)).done === 25, "Backspace does not reach into another's turn");
  await type(p, part(25, 44)); await until(p, 44);
  chk(await readUntil(() => verse(p), (v) => v === "2") === "2", "the second verse brings silk and gold");
  await p.goto(URL_); await p.waitForSelector("#story[data-ready]");
  chk(/^2 of 4 verses are done, by Mia and Dad\.$/.test(await text(p, "#book-far")) && await text(p, "#story-go") === "Go on" && await verse(p) === "2", "left and opened again, the book is where it was", await text(p, "#book-far"));
  await p.click('#book-first .btn:text-is("Mia")'); await p.click("#story-go");
  await type(p, part(44, 84));
  await p.waitForSelector("#story[data-state=end]", { timeout: 9000 }).catch(() => {});
  const b = await book(p);
  chk(b && J(b.by) === J([{ from: 0, to: 25, who: "Mia" }, { from: 25, to: 44, who: "Dad" }, { from: 44, to: 84, who: "Mia" }]), "every word has the one who typed it", J(b && b.by));

  console.log("\n## G. The end");
  chk(await text(p, "#story-end-title") === "The book is done" && await text(p, "#story-end-line") === "Made by Mia and Dad" && await readUntil(() => verse(p), (v) => v === "4") === "4", "the last page says who made it, over the whole picture", await text(p, "#story-end-line"));
  chk(!/wpm|accuracy|words typed/i.test(await text(p, "#story-end")) && !(await text(p, "#story-form")) && !(await text(p, "#story-again-look")), "and gives no speed, no figures, and no choice of them");
  chk(await p.evaluate(() => [...document.querySelectorAll("#story-end .btn--primary")].filter((e) => e.getClientRects().length).map((e) => e.id).join()) === "book-print", "its one black button prints it");
  chk(await p.evaluate(() => { const x = JSON.parse(localStorage.getItem("tt:profiles") || "[]"); return !JSON.stringify(x).match(/Mia|Dad/) && !x.some((q) => (q.storiesDone || {}).ship || (q.sessions || []).some((s) => s.st === "ship")); }), "nothing of it is in a profile");
  await p.click("#book-print");
  chk(await readUntil(() => p.evaluate(() => window.__printed || 0), (n) => n === 1) === 1, "Print the book opens the browser's print");
  const paper = await p.evaluate(() => { const d = document.getElementById("book-paper").contentDocument; return { sides: d.querySelectorAll(".side").length, over: [...d.querySelectorAll(".lines,.by,h1,.made p")].filter((e) => { const s = e.closest("section").getBoundingClientRect(), r = e.getBoundingClientRect(); return r.right > s.right + 1 || r.bottom > s.bottom + 1; }).length, spot: d.querySelectorAll(".spot svg").length, cut: [...d.querySelectorAll(".pic svg")].filter((e) => !/meet/.test(e.getAttribute("preserveAspectRatio"))).length }; });
  chk(paper.sides === 4 && !paper.over && !paper.cut && paper.spot === 1, "on four sides, with nothing past its page and no picture cut", J(paper));
  await p.goto(`${B}/picture-stories/`);
  chk(await readUntil(() => p.locator('[data-story-done="ship"]').isVisible(), (v) => v), "the shelf has a check beside it");
  await p.goto(URL_); await p.waitForSelector("#story[data-ready]");
  chk(await text(p, "#story-go") === "See the book", "a finished book opens at its end");
  await p.click("#story-go");
  chk(await p.evaluate(() => scrollY) === 0 || await p.evaluate(() => document.getElementById("story-picture").getBoundingClientRect().bottom > 0), "with its picture in view");
  chk(await text(p, "#story-end-line") === "Made by Mia and Dad", "and can be printed again");
  await p.goto(URL_); await p.waitForSelector("#story[data-ready]");
  chk(/^It stays in this browser until somebody deletes it, with the names in it\./.test(await text(p, "#book-until")), "the page says it stays until somebody deletes it", await text(p, "#book-until"));
  await p.evaluate(() => { const b = JSON.parse(localStorage.getItem("gt:books")); delete b.ship.of; b.ship.last = "2020-01-01T00:00:00.000Z"; localStorage.setItem("gt:books", JSON.stringify(b)); });
  await p.goto(`${B}/about/`); await p.waitForTimeout(600);
  await p.goto(URL_); await p.waitForSelector("#story[data-ready]");
  chk((await book(p))?.of === 84 && await text(p, "#story-go") === "See the book", "a book finished years ago by an earlier page keeps its place, and is written down as whole", J(await book(p)));
  await p.click("#story-go");
  let presses = 0;
  while (presses < 12 && await p.evaluate(() => document.activeElement.id !== "book-delete-end")) { await p.keyboard.press("Tab"); presses++; }
  chk(presses < 5, "Tab reaches Delete this book within four presses of the last page's heading", String(presses));
  chk(await p.evaluate(() => { const b = document.getElementById("book-delete-end"), r = b.getBoundingClientRect(); return b.tagName === "BUTTON" && b.textContent.trim() === "Delete this book" && /until somebody deletes it/.test(document.getElementById(b.getAttribute("aria-describedby")).textContent) && r.width > 0 && r.height >= 40; }), "it is a button by that name, and a screen reader hears how long the book stays");
  await p.keyboard.press("Enter"); await p.fill("#confirm-modal [data-typed-input]", "delete"); await p.click("#confirm-modal [data-ok]");
  chk(await readUntil(() => book(p), (x) => !x) === null && await readUntil(() => text(p, "#story-go"), (t) => t === "Start") === "Start" && await readUntil(() => verse(p), (v) => v === "0") === "0", "Delete this book deletes it, by keys alone, and the sea is empty again");
  chk(await readUntil(() => p.evaluate(() => document.getElementById("story").dataset.state + document.activeElement.id), (v) => v === "startstory-title") === "startstory-title", "and the book is at its start, with the focus on its title");
  await p.evaluate(() => localStorage.setItem("gt:books", JSON.stringify({ ship: { at: "2026-12-01T10:00:00.000Z", last: "2026-12-01T10:00:00.000Z", done: 84, of: 84, by: [{ from: 0, to: 84, who: "Mia" }] } })));
  await p.goto(`${B}/settings/profile-and-data/`); await p.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 30000 });
  await p.click("#reset-all"); await p.waitForSelector("#confirm-modal[open]");
  chk(/picture books/.test(await text(p, "#confirm-modal [data-message]")), "Delete everything says that the picture books go too");
  await p.fill("#confirm-modal [data-typed-input]", "delete"); await p.click("#confirm-modal [data-ok]");
  chk(await readUntil(() => p.evaluate(() => localStorage.getItem("gt:books")).catch(() => "wait"), (v) => v === null) === null, "and they do, a finished one as well");
  await c.close();

  console.log("\n## F. Alone, and H. on a phone");
  const { c: c2, p: q } = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  chk(await q.evaluate(() => { const g = document.getElementById("story-go").getBoundingClientRect(), n = document.querySelector(".tab-bar"), r = n && n.getClientRects().length ? n.getBoundingClientRect().top : innerHeight; return scrollY === 0 && g.bottom <= r; }), "Start is on the first screen, above the bar");
  await q.evaluate(() => scrollTo(0, 300)); await q.click("#story-go");
  const seen = await q.evaluate(() => { const t = document.getElementById("story-text").getBoundingClientRect(); return { wide: document.documentElement.scrollWidth <= innerWidth, foot: t.bottom <= innerHeight, lines: t.height }; });
  chk(await q.evaluate(() => { const r = document.getElementById("story-picture").getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }), "Start brings the picture into view");
  for (const [vw, vh, what] of [[390, 508, "with a phone's keyboard up"], [360, 420, "on a small phone with its keyboard up"], [390, 844, "on a whole phone"]]) {
    await q.setViewportSize({ width: vw, height: vh }); await q.waitForTimeout(350);
    const v = await q.evaluate(() => { const on = [...document.querySelectorAll("#story-text .tt-paragraph.is-now")], r = on.map((e) => e.getBoundingClientRect()), pic = document.getElementById("story-picture").getBoundingClientRect(); return { rows: on.length, one: r.every((x) => x.height < 2 * parseFloat(getComputedStyle(on[0]).fontSize)), foot: r[r.length - 1].bottom <= innerHeight, pic: Math.round(pic.height), square: pic.height <= pic.width + 1, top: pic.top >= 0 }; });
    chk(v.rows === 4 && v.one && v.foot && v.top && v.square && v.pic >= 110, `${what}, a verse is four rows, whole, under its picture`, J(v));
  }
  chk(seen.wide && seen.foot, "the whole verse is on the screen under its picture", J(seen));
  chk(await text(q, "#book-turn") === "Who types?", "with no name, the button asks for one");
  await type(q, part(0, 84)); await q.waitForSelector("#story[data-state=end]", { timeout: 9000 }).catch(() => {});
  const alone = await book(q);
  chk(alone && alone.done === 84 && alone.by.length === 1 && alone.by[0].who === "" && !(await text(q, "#story-end-line")), "one person types the whole book, with no name asked twice");
  chk(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "and nothing on the last page is wider than the phone");
  await c2.close();
  chk(!sent.some((s) => /Mia|Dad/.test(s)), "no name left the browser", sent.join(" | "));
  chk(!errors.length, "no error in the console", errors.slice(0, 3).join(" | "));
  await browser.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
