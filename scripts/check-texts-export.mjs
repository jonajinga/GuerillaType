#!/usr/bin/env node
/* Your texts, out of the browser and back (plans/your-texts.md, release
   2; engine/texts-backup.js).

     A. One text as a file: plain text and Markdown, the title first,
        each chapter under its own heading, every paragraph there, and
        a "*" in the words still a "*" when the Markdown is read again.
     B. Export all: one file, ordinary JSON (version 2), one text to a
        line, each with its record (Save as lesson), its place, and its
        chapters of paragraphs exactly as stored; no cut segments for a
        text that has moved.
     C. Back again, in a browser that has nothing: the box on Add a text
        reads the file whole, and the status line offers a way to Your
        texts (the list is its own page since release 482). Same ids, same words, same place, and the text
        types. Added a second time, nothing is added twice. A version 1
        file (a record and cut segments, with its place by segment) is
        still read, and its place is carried to the text's one place.
     D. What a file must never do: a text already here is not replaced;
        an id in use by another text gets a new one; an entry that is
        not a text is passed over; a file cut short adds what came
        before the cut; a text that does not fit is named and nothing
        is deleted to make room; a profile backup and a stray JSON file
        are each named for what they are.
     E. Nothing leaves the device: no request is made while exporting
        or while reading a backup.
     F. Settings: Export JSON says the backup holds no texts and offers
        them as a second file; with no texts saved it asks nothing.
     G. At 390 px nothing on a row with Export open, or in the line of
        Add and Export all, reaches past its box.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-texts-export.mjs */
import { readFile } from "node:fs/promises";
import { chromium } from "./lib/gate-browser.mjs";
import { openTexts, openText, openAdd, addText, pressItem } from "./lib/texts-pages.mjs";

/* ── N. One text as a file, and the file added back (node) ─────────────
   Plain text and Markdown give the same title, the same chapters and the
   same words when they are added again, and the kind is guessed again from
   the words: no doubled title, no extra chapter, and a poem is still verse
   (hard test, December 12, 2026). */
let nPass = 0, nFail = 0;
const nchk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x && !ok ? "  " + x : ""}`); ok ? nPass++ : nFail++; };
{
  class Mem { constructor() { this.m = new Map(); } get length() { return this.m.size; } key(i) { return [...this.m.keys()][i] ?? null; } getItem(k) { return this.m.has(k) ? this.m.get(k) : null; } setItem(k, v) { this.m.set(k, String(v)); } removeItem(k) { this.m.delete(k); } clear() { this.m.clear(); } }
  globalThis.window = new EventTarget();
  globalThis.document = { visibilityState: "visible", addEventListener() {}, removeEventListener() {}, querySelector: () => null, documentElement: { setAttribute() {}, removeAttribute() {} } };
  globalThis.localStorage = new Mem();
  const { installFakeIdb } = await import("./lib/fake-idb.mjs");
  installFakeIdb();
  const { buildRecord } = await import("../src/assets/js/engine/custom-text.js");
  const { asPlainText, asMarkdown } = await import("../src/assets/js/engine/texts-backup.js");
  const { extract, compose, isMarkup } = await import("../src/assets/js/engine/import-prep.js");
  const { guessKind } = await import("../src/assets/js/engine/text-kind.js");
  const F = await import("./lib/your-texts-fixtures.mjs");
  const poem = "At dusk he comes along the quay,\n    his ladder on his shoulder slung,\nand one by one the flames break free\n    where lately only shadow hung.\n\nHe does not hurry; does not stay;\n    he knows each post by wind and rust,\nand, passing, tips his cap to day\n    and leaves the evening to its dust.\n\n        The gulls come in; the boats go dark;\n        a bell is struck at either end;\n    and over all the harbour's arc\n        the small gold beads of light descend.";
  const code = "// the <cells> of the ledger, a [row] and \"<tag>\"\nfunction tally(rows) {\n    const t = {};\n    for (const r of rows) {\n        t[r.id] = a &amp;&amp; b;\n    }\n    return t;\n}";
  const cases = [
    ["a book with chapters", F.fixture("book-chapters.txt"), "prose", "The Salt Road"],
    ["plain notes", "First paragraph of the plain notes, long enough to stand alone.\n\nSecond paragraph of the plain notes goes here.\n\nThird.", "prose", "Plain notes"],
    ["a poem", poem, "verse", "The Lamplighter"],
    ["code", code, "code", "Ledger"],
  ];
  const words = (r) => r.structure.map((c) => c.paragraphs.map((p) => p.text).join("\n")).join("\n");
  for (const [what, raw, kind, title] of cases) {
    const rec = buildRecord({ raw, kind });
    for (const fmt of ["txt", "md"]) {
      const file = fmt === "md" ? asMarkdown(title, rec.structure, kind) : asPlainText(title, rec.structure);
      const x = await extract({ name: "text." + fmt, bytes: new TextEncoder().encode(file) });
      const gk = guessKind(x.plain);
      const back = compose({ raw: gk !== "prose" ? x.plain : x.cleaned, chapters: gk !== "prose" ? null : x.chapters, perText: 12e6, paste: true, kind: gk, markup: isMarkup(x.format) });
      nchk(x.title === title, `${what}, .${fmt}: the same title`, x.title);
      nchk(JSON.stringify(back.record.structure.map((c) => c.title)) === JSON.stringify(rec.structure.map((c) => c.title)), `${what}, .${fmt}: the same chapters, none added`, JSON.stringify(back.record.structure.map((c) => c.title)));
      nchk(words(back.record) === words(rec) && !words(back.record).includes(title + "\n"), `${what}, .${fmt}: the same words, the title not typed again`);
      nchk(gk === kind, `${what}, .${fmt}: the kind is guessed again`, gk);
    }
  }
  const amp = asMarkdown("T", [{ title: "Full text", paragraphs: [{ text: "Tom &amp; Jerry and <aside> here." }] }]);
  const ax = await extract({ name: "t.md", bytes: new TextEncoder().encode(amp) });
  nchk(ax.text === "Tom &amp; Jerry and <aside> here.", "a Markdown file keeps &amp; and <aside> as written", JSON.stringify(ax.text));
}
const B = process.env.BASE_URL;
if (!B) { console.log(`texts-export: needs BASE_URL (a built site, served); the browser half skipped\n\n${nPass} passed, ${nFail} failed`); process.exit(nFail ? 1 : 0); }
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
const b = await chromium.launch();

const open = async (width = 1366) => {
  const ctx = await b.newContext({ viewport: { width, height: 900 }, serviceWorkers: "block", acceptDownloads: true });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 200)));
  await p.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".saved-item, .stats-empty", { timeout: 30000 }).catch(() => {});
  await p.evaluate(() => localStorage.setItem("tt:custom-sample", JSON.stringify("dismissed")));
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForSelector(".saved-item, .stats-empty", { timeout: 30000 }).catch(() => {});
  return { ctx, p };
};
/* The box is on /texts/add/, the list on /texts/: each helper goes to
   the page it needs, and leaves the page there. */
const onPath = (p, path) => new URL(p.url()).pathname === path;
const goAdd = async (p) => { if (!onPath(p, "/texts/add/")) await openAdd(p, B); };
const goList = async (p) => { if (!onPath(p, "/texts/")) await openTexts(p, B); };
const savePaste = async (p, title, text) => { await addText(p, B, { title, text }); };
const records = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]"));
/* The words of every text, as the text database keeps them (since release 486): { id: { id, chapters } }. */
const bodies = (p) => p.evaluate(() => new Promise((res) => {
  const q = indexedDB.open("tt-texts");
  q.onerror = () => res(null);
  q.onsuccess = () => {
    try {
      const g = q.result.transaction("docs", "readonly").objectStore("docs").getAll();
      g.onsuccess = () => { q.result.close(); res(Object.fromEntries(g.result.map((r) => [r.id, r]))); };
      g.onerror = () => res(null);
    } catch { res(null); }
  };
}));
const download = async (p, act) => {
  const [d] = await Promise.all([p.waitForEvent("download", { timeout: 30000 }), act()]);
  return { name: d.suggestedFilename(), text: await readFile(await d.path(), "utf8") };
};
const status = async (p) => ((await p.textContent("#import-status-text")) || "").replace(/\s+/g, " ").trim();
const addFile = async (p, name, text, wait = /backup|JSON|texts/i) => {
  await goAdd(p);
  // The line is emptied first, so what is read after is this file's news and not the last one's.
  await p.evaluate(() => { document.querySelector("#import-status-text").textContent = ""; });
  await p.setInputFiles("#uploader-file", { name, mimeType: "application/json", buffer: Buffer.from(text, "utf8") });
  await p.waitForFunction((src) => {
    const t = document.querySelector("#import-status-text").textContent;
    return new RegExp(src, "i").test(t) && !/Adding the texts|Reading the file/.test(t) && document.querySelector("#uploader").dataset.busy !== "true";
  }, wait.source, { timeout: 60000 }).catch(() => {});
  return status(p);
};

const para = (w, n) => Array.from({ length: n }, (_, i) => `${w} sentence ${i} has enough plain words in it to be prose.`).join(" ");
const BOOK = [
  "CHAPTER I", para("Alpha", 12), "A line with 5*3 and an _underline_ in it.",
  "CHAPTER II", para("Beta", 12), para("Gamma", 6),
  "CHAPTER III", para("Delta", 12),
].join("\n\n");
const PLAIN = para("Plain", 30);

// ══ A and B: out ═════════════════════════════════════════════════
console.log("\n## A. One text as a file");
const src = await open();
const requests = [];
src.p.on("request", (r) => requests.push(`${r.method()} ${r.url()}`));
await savePaste(src.p, "The Little Book: a test", BOOK);
await savePaste(src.p, "Plain notes", PLAIN);
// A place and a lesson pin, to travel with the text. The place is the
// reader's marks: every paragraph of the first chapter is typed.
const PLACE = await src.p.evaluate(async () => {
  const list = JSON.parse(localStorage.getItem("tt:custom-texts"));
  const book = list.find((x) => x.title.startsWith("The Little Book"));
  book.forLesson = true;
  localStorage.setItem("tt:custom-texts", JSON.stringify(list));
  const { updateActive } = await import("/assets/js/profiles.js");
  const { getDoc } = await import("/assets/js/engine/texts-db.js");
  const n = (await getDoc(book.id))[0].paragraphs.length;
  const at = "2026-12-10T09:00:00.000Z";
  const typed = Object.fromEntries(Array.from({ length: n }, (_, i) => [`0:p${i}`, { wpm: 40, acc: 99, at }]));
  updateActive((p) => {
    p.bookProgress = { ...(p.bookProgress || {}), ["custom:" + book.id]: { typed, lastChapter: 0, lastPage: 0, lastParagraphId: `p${n - 1}` } };
    return p;
  });
  return Object.keys(typed).sort().join();
});
await openTexts(src.p, B);
const before = await records(src.p);
const book = before.find((x) => x.title.startsWith("The Little Book"));
const plain = before.find((x) => x.title === "Plain notes");
chk(!!book && book.chapCount === 3, "the test book was saved with its three chapters", JSON.stringify(book && book.chapCount));
requests.length = 0;

/* One text's Export is in More on its own page (release 487). */
chk(!(await src.p.locator(`#text-${book.id} button`).count()), "the list's rows have no Export: it is on the text's page");
await openText(src.p, B, book.id);
chk(!(await src.p.locator("#tp-export").isVisible()), "the formats are closed until Export is pressed");
await pressItem(src.p, book.id, "export");
chk(await src.p.locator("#tp-export").isVisible()
  && (await src.p.getAttribute('#tp-menu [data-action="export"]', "aria-expanded")) === "true"
  && (await src.p.evaluate(() => document.activeElement && document.activeElement.dataset.action)) === "export-txt",
  "Export opens Plain text and Markdown under the title, with focus on the first");
const txt = await download(src.p, () => src.p.click('#tp-export [data-action="export-txt"]'));
chk(txt.name === "The-Little-Book-a-test.txt", "the plain text file is named for the title", txt.name);
const tl = txt.text.split("\n\n");
chk(tl[0] === "The Little Book: a test" && tl[1] === "CHAPTER I" && txt.text.includes("\n\nCHAPTER II\n\n") && txt.text.includes("\n\nCHAPTER III\n\n"),
  "plain text: the title first, then each chapter under its heading", JSON.stringify(tl.slice(0, 2)));
chk(txt.text.includes("A line with 5*3 and an _underline_ in it.") && txt.text.includes("Delta sentence 11 has enough plain words in it to be prose."),
  "plain text: the words as they were saved, to the last sentence");
chk((await src.p.evaluate(() => document.activeElement && document.activeElement.id)) === "tp-more" && !(await src.p.locator("#tp-export").isVisible()),
  "after the file is made the formats close and focus returns to More, which Export is under");

await pressItem(src.p, book.id, "export");
const md = await download(src.p, () => src.p.click('#tp-export [data-action="export-md"]'));
chk(md.name === "The-Little-Book-a-test.md" && md.text.startsWith("# The Little Book: a test\n\n## CHAPTER I\n\n") && md.text.includes("\n\n## CHAPTER III\n\n"),
  "Markdown: the title as a heading and each chapter as a heading under it", JSON.stringify(md.text.slice(0, 44)));
chk(md.text.includes("A line with 5\\*3 and an \\_underline\\_ in it."), "Markdown: a * or _ in the words is escaped, so it is not read as emphasis");
const back = await src.p.evaluate(async (text) => {
  const m = await import("/assets/js/engine/import-formats.js");
  const r = m.parseMarkdown(text, "x.md");
  return { title: r.title, chapters: r.chapters.map((c) => c.title), star: r.text.includes("A line with 5*3 and an _underline_ in it.") };
}, md.text);
chk(back.title === "The Little Book: a test" && JSON.stringify(back.chapters) === JSON.stringify(["CHAPTER I", "CHAPTER II", "CHAPTER III"]) && back.star,
  "read again as Markdown, it has the same title, the same chapters and the same words", JSON.stringify(back));

await openText(src.p, B, plain.id);
await pressItem(src.p, plain.id, "export");
await src.p.keyboard.press("Escape");
chk(!(await src.p.locator("#tp-export").isVisible()), "Escape closes the formats");
await pressItem(src.p, plain.id, "export");
const ptxt = await download(src.p, () => src.p.click('#tp-export [data-action="export-txt"]'));
chk(ptxt.text.startsWith("Plain notes\n\nPlain sentence 0") && !/Full text/.test(ptxt.text), "a text with no chapters has no made-up heading in its file", JSON.stringify(ptxt.text.slice(0, 40)));

console.log("\n## B. Export all");
await openTexts(src.p, B);
chk(await src.p.locator("#export-all").isVisible(), "Export all is offered when there is a text to save");
const all = await download(src.p, () => src.p.click("#export-all"));
chk(/^guerillatype-texts-\d{4}-\d{2}-\d{2}\.json$/.test(all.name), "the backup is named for the site and the day", all.name);
let parsed = null;
try { parsed = JSON.parse(all.text); } catch {}
chk(!!parsed && parsed.guerillatype === "texts" && parsed.version === 2 && Array.isArray(parsed.texts) && parsed.texts.length === 2 && !isNaN(Date.parse(parsed.exportedAt)),
  "it is ordinary JSON: the mark, a version, the day and both texts");
const lines = all.text.trimEnd().split("\n");
chk(lines.length === 4 && /"texts":\[$/.test(lines[0]) && lines[3] === "]}", "…written one text to a line, so a shelf of any size is read a text at a time", `${lines.length} lines`);
const stored = await bodies(src.p);
const eBook = parsed && parsed.texts.find((t) => t.record.id === book.id);
chk(!!eBook && eBook.record.forLesson === true && !("lastSeg" in eBook.record) && eBook.record.title === book.title && eBook.record.words === book.words,
  "a text's record travels: its title, Save as lesson, its words, and no old place by segment", JSON.stringify(eBook && eBook.record));
chk(!!eBook && Object.keys((eBook.place || {}).typed || {}).sort().join() === PLACE,
  "…and its one place travels beside it: the paragraphs typed", JSON.stringify(eBook && eBook.place));
chk(!!eBook && !("segments" in eBook) && JSON.stringify(eBook.chapters) === JSON.stringify(stored[book.id].chapters),
  "…with its chapters of paragraphs exactly as stored, and no cut segments");
chk(!!eBook && !("at" in eBook.record), "…and without this browser's own bookkeeping");
chk(JSON.stringify(parsed.texts.map((t) => t.record.id)) === JSON.stringify(before.map((x) => x.id)), "the texts are in the list's order");

console.log("\n## E. Nothing leaves the device");
/* Opening the text's own page loads the visit counter's script, as any page does: that is a page load, not an export (the counter is held to its own rules in check-analytics-privacy). */
const sent = requests.filter((r) => !/^GET https:\/\/cloud\.umami\.is\/script\.js$/.test(r)).filter((r) => !/^GET /.test(r) || !r.includes(new URL(B).host));
chk(sent.length === 0, "exporting one text and every text sends nothing anywhere", sent.slice(0, 3).join(" | "));

// ══ C: back again, in a browser with nothing ═════════════════════
console.log("\n## C. Back again");
const dst = await open();
chk(!(await dst.p.locator("#export-all").isVisible()), "with no texts, Export all is not shown");
/* The page is opened before the requests are counted: loading a page is
   not reading a backup. */
await goAdd(dst.p);
const dstReq = [];
dst.p.on("request", (r) => dstReq.push(`${r.method()} ${r.url()}`));
let said = await addFile(dst.p, all.name, all.text);
const backLink = await dst.p.evaluate(() => { const a = document.querySelector("#import-status-link"); return a && !a.hidden ? [a.getAttribute("href"), a.textContent.trim()] : null; });
chk(!!backLink && backLink[0] === "/texts/" && backLink[1] === "Your texts", "after a backup is read, a link to Your texts sits beside the status line", JSON.stringify(backLink));
chk(said === "Added 2 texts from the backup.", "the Add box reads the backup whole and says what it added", JSON.stringify(said));
const after = await records(dst.p);
chk(JSON.stringify(after.map((x) => x.id)) === JSON.stringify(before.map((x) => x.id)), "the texts are back under their own ids, in the same order", JSON.stringify(after.map((x) => x.id)));
const aBook = after.find((x) => x.id === book.id);
/* The words are counted over what is typed: the three chapter headings (six
   words) are shown and not typed, so a text read back from a file has
   them no longer. */
chk(!!aBook && aBook.v === 2 && aBook.forLesson === true && aBook.title === book.title && aBook.segCount === book.segCount && aBook.chapCount === 3 && book.words - aBook.words === 6,
  "the book has its title, its lesson pin, its chapters and the words it types, as a text of the new kind", JSON.stringify([aBook, book.segCount, book.words]));
const restored = await bodies(dst.p);
chk(!!restored && JSON.stringify(restored[book.id].chapters) === JSON.stringify(stored[book.id].chapters)
  && JSON.stringify(restored[plain.id].chapters) === JSON.stringify(stored[plain.id].chapters),
  "the words in the database are the words that were exported, character for character");
const placeBack = await dst.p.evaluate((id) => {
  const prof = JSON.parse(localStorage.getItem("tt:profiles") || "[]")[0] || {};
  const bp = (prof.bookProgress || {})["custom:" + id];
  return bp ? Object.keys(bp.typed || {}).sort().join() : null;
}, book.id);
chk(placeBack === PLACE, "the place came back with the text: the same paragraphs are marked typed", JSON.stringify(placeBack));

said = await addFile(dst.p, all.name, all.text);
chk(said === "All 2 texts in this backup are already here." && (await records(dst.p)).length === 2, "added a second time, nothing is added twice", JSON.stringify(said));

const netC = dstReq.filter((r) => !/^GET /.test(r) || !r.includes(new URL(B).host));
chk(netC.length === 0, "E. reading a backup sends nothing anywhere", netC.slice(0, 3).join(" | "));

/* Every page is opened after the requests above were counted. */
await goList(dst.p);
chk((await dst.p.locator(".saved-item").count()) === 2 && (await dst.p.locator(`#text-${book.id}.is-pinned`).count()) === 1, "both rows are on Your texts, the book marked as a lesson");
chk(/^[\d,]+ words$/.test(((await dst.p.textContent(`#text-${book.id} .saved-item__size`)) || "").trim()), "…each with its length in words");
await openText(dst.p, B, book.id);
const typeHref = await dst.p.getAttribute("#tp-continue", "href").catch(() => null);
chk(typeHref === `/practice/?book=custom%3A${book.id}`, "the book's page goes on from the place that came with it", String(typeHref));
await dst.p.goto(B + (typeHref || `/practice/?book=custom%3A${book.id}`), { waitUntil: "domcontentloaded" });
await dst.p.waitForSelector(".tt-char:not(.tt-char--before)", { timeout: 30000 });
const typed = (await dst.p.$$eval(".tt-char:not(.tt-char--before)", (els) => els.map((e) => e.textContent).join(""))).replace(/\s+/g, " ");
chk(typed.startsWith("Beta sentence 0"), "the restored book opens to type at the place it was left: the first paragraph not typed", JSON.stringify(typed.slice(0, 40)));
await openTexts(dst.p, B);

// ══ D: what a file must never do ═════════════════════════════════
console.log("\n## D. What a file must never do");
const entry = (over = {}, segs = ["One short text from a file."]) => ({ record: { id: "c_fromfile0001", title: "From a file", createdAt: "2026-12-01T10:00:00.000Z", segCount: segs.length, lastSeg: 0, meta: null, ...over }, segments: segs });
const fileOf = (texts, version = 1) => `{"guerillatype":"texts","version":${version},"exportedAt":"2026-12-12T00:00:00.000Z","texts":[\n${texts.map((t) => JSON.stringify(t)).join(",\n")}\n]}\n`;

// The book's id, with other words: another text. The one here is not replaced.
said = await addFile(dst.p, "clash.json", fileOf([entry({ id: book.id, title: "Another text under the same id" }, ["Different words entirely.", "And a second part."])]));
let now = await records(dst.p);
const kept = now.find((x) => x.id === book.id);
const added = now.find((x) => x.title === "Another text under the same id");
chk(said === "Added 1 text from the backup." && kept.title === book.title && !!added && added.id !== book.id && /^c_[a-z0-9]{12}$/.test(added.id),
  "a text in the file under an id in use here is added beside it, under a new id", JSON.stringify({ said, id: added && added.id }));
chk(JSON.stringify((await bodies(dst.p))[book.id].chapters) === JSON.stringify(stored[book.id].chapters), "…and the text that was here keeps its words");

// Entries that are not texts, among one that is.
said = await addFile(dst.p, "mixed.json", fileOf([
  { record: { id: "c_notatext0001", title: "Bad" }, segments: ["fine", 7] },
  { nothing: true },
  entry({ title: "<img src=x onerror=alert(1)>", lastSeg: 99, bytes: -5, forLesson: "yes", play: "x".repeat(5000) }),
]));
now = await records(dst.p);
const odd = now.find((x) => x.id === "c_fromfile0001");
chk(said === "Added 1 text from the backup." && !now.some((x) => x.id === "c_notatext0001"), "an entry that is not a text is passed over, and the texts beside it are added", JSON.stringify(said));
chk(!!odd && odd.lastSeg === undefined && odd.v === 2 && odd.bytes === 27 && odd.forLesson === undefined && odd.play === undefined && odd.words === 6,
  "what a file says about a text is checked, not trusted: place, length, switches", JSON.stringify(odd));
await goList(dst.p);
chk((await dst.p.locator("img[src=x]").count()) === 0 && ((await dst.p.textContent(`#text-c_fromfile0001 .saved-item__title`)) || "").includes("<img"), "a title from a file is shown as words, never as markup");

// Cut short: what came before the cut is added.
const cut = fileOf([entry({ id: "c_beforecut001", title: "Before the cut" }), entry({ id: "c_afterthecut1", title: "After the cut" }, [para("Cut", 20)])]);
said = await addFile(dst.p, "cut.json", cut.slice(0, cut.indexOf("c_afterthecut1") + 40));
now = await records(dst.p);
chk(now.some((x) => x.id === "c_beforecut001") && !now.some((x) => x.id === "c_afterthecut1") && /^Added 1 text from the backup\.$/.test(said),
  "a file cut short adds the texts that came before the cut", JSON.stringify(said));

// Does not fit: named, and nothing is deleted to make room.
const countBefore = now.length;
await dst.p.evaluate(() => {
  const list = JSON.parse(localStorage.getItem("tt:custom-texts"));
  list.push({ id: "c_hugehugehuge", title: "Filler", createdAt: new Date().toISOString(), bytes: 59999990, segCount: 1, lastSeg: 0, meta: null, words: 1 });
  localStorage.setItem("tt:custom-texts", JSON.stringify(list));
});
said = await addFile(dst.p, "room.json", fileOf([entry({ id: "c_doesnotfit01", title: "Too much" }, [para("Room", 400)])]));
now = await records(dst.p);
chk(/^One text did not fit under this browser's limit for your texts: Too much\. Delete a text you no longer need, then add the backup again\.$/.test(said),
  "a text that does not fit is named, with what to do", JSON.stringify(said));
chk(now.length === countBefore + 1 && !now.some((x) => x.id === "c_doesnotfit01"), "…and nothing was deleted to make room for it", `${now.length} texts`);
await dst.p.evaluate(() => {
  localStorage.setItem("tt:custom-texts", JSON.stringify(JSON.parse(localStorage.getItem("tt:custom-texts")).filter((x) => x.id !== "c_hugehugehuge")));
});

// A version 1 file: a record and cut segments, its place by segment. It is read,
// and the place is carried to the one place a text has.
const SIX = Array.from({ length: 6 }, (_, i) => para("Seg" + i, 8));
said = await addFile(dst.p, "v1.json", fileOf([entry({ id: "c_versionone01", title: "From version one", lastSeg: 2, typedBy: "segment", typedAt: "2026-12-05T10:00:00.000Z" }, SIX)], 1));
now = await records(dst.p);
const v1 = now.find((x) => x.id === "c_versionone01");
const v1marks = await dst.p.evaluate((id) => {
  const prof = JSON.parse(localStorage.getItem("tt:profiles") || "[]")[0] || {};
  const bp = (prof.bookProgress || {})["custom:" + id];
  return bp ? Object.keys(bp.typed || {}).length : 0;
}, "c_versionone01");
chk(said === "Added 1 text from the backup." && !!v1 && v1.v === 2 && !("lastSeg" in v1) && !("segments" in v1),
  "a version 1 file still restores, as a text of the new kind, with no cut segments kept", JSON.stringify({ said, v: v1 && v1.v }));
chk(v1marks >= 1, "…and its place by segment is carried: the paragraphs before it are marked typed", `${v1marks} marked`);
const v1body = (await bodies(dst.p))["c_versionone01"];
chk(!!v1body && v1body.chapters.flatMap((c) => c.paragraphs.map((x) => x.text)).join(" ").replace(/\s+/g, " ") === SIX.join(" ").replace(/\s+/g, " "), "…and its words are all there", "");
// A version 2 file: chapters of paragraphs, and the place beside them.
said = await addFile(dst.p, "v2.json", fileOf([{ record: { id: "c_versiontwo01", title: "From version two", createdAt: "2026-12-02T10:00:00.000Z", meta: null },
  chapters: [{ title: "One", paragraphs: [{ id: "p0", text: "First paragraph here." }, { id: "p1", text: "Second paragraph here." }] }, { title: "Two", paragraphs: [{ id: "p0", text: "Third paragraph here." }] }],
  place: { typed: { "0:p0": { wpm: 40, acc: 99, at: "2026-12-05T10:00:00.000Z" } }, lastChapter: 0, lastPage: 0, lastParagraphId: "p0" } }], 2));
now = await records(dst.p);
const v2 = now.find((x) => x.id === "c_versiontwo01");
chk(said === "Added 1 text from the backup." && !!v2 && v2.v === 2 && v2.segCount === 3 && v2.chapCount === 2, "a version 2 file restores: its chapters, its parts counted", JSON.stringify(v2));

// Other JSON files, each named for what it is.
said = await addFile(dst.p, "typing-tutor-profiles-2026-12-12.json", JSON.stringify({ version: 9, profiles: [{ id: "p1" }] }, null, 2), /profiles|JSON/);
chk(await dst.p.evaluate(() => document.querySelector("#import-status-link").hidden), "a backup of something else offers no way to Your texts: nothing was added");
chk(said === "This is a backup of your profiles, not of your texts. Import it in Settings, under Profile and data.", "a profile backup is named, with where it goes", JSON.stringify(said));
said = await addFile(dst.p, "package.json", JSON.stringify({ name: "something" }), /JSON/);
chk(said === "This JSON file is not a backup of your texts. Choose a file saved with Export all, or add a text file.", "a stray JSON file is named, with what to add in its place", JSON.stringify(said));
chk((await dst.p.inputValue("#paste-text")) === "", "…and neither is put in the box as a text to type");

// A backup some other tool has laid out again is still read.
said = await addFile(dst.p, "pretty.json", JSON.stringify({ guerillatype: "texts", version: 1, texts: [entry({ id: "c_prettyfile01", title: "Laid out again" })] }, null, 2));
chk(said === "Added 1 text from the backup." && (await records(dst.p)).some((x) => x.id === "c_prettyfile01"), "a backup laid out again by another tool is still read", JSON.stringify(said));

// ══ F: Settings ══════════════════════════════════════════════════
console.log("\n## F. Settings: the profile backup says what it holds");
await dst.p.goto(B + "/settings/", { waitUntil: "networkidle" });
await dst.p.waitForSelector("#profile-export", { state: "attached", timeout: 30000 });
const firstDl = dst.p.waitForEvent("download", { timeout: 30000 });
await dst.p.evaluate(() => document.querySelector("#profile-export").click());
const prof = await firstDl;
chk(/^typing-tutor-profiles-/.test(prof.suggestedFilename()), "Export JSON saves the profiles as before", prof.suggestedFilename());
await dst.p.waitForSelector("dialog[open]", { timeout: 15000 }).catch(() => {});
const dlg = ((await dst.p.textContent("dialog[open]").catch(() => "")) || "").replace(/\s+/g, " ");
chk(/Save your texts too\?/.test(dlg) && /The backup holds your profiles\. Your texts are not in it\./.test(dlg) && /Save texts too/.test(dlg) && /Profiles only/.test(dlg),
  "with texts saved, it says the backup holds no texts and offers them", JSON.stringify(dlg.slice(0, 120)));
const second = await download(dst.p, () => dst.p.click("dialog[open] [data-ok]"));
let p2 = null;
try { p2 = JSON.parse(second.text); } catch {}
chk(/^guerillatype-texts-/.test(second.name) && !!p2 && p2.guerillatype === "texts" && p2.texts.length === (await records(dst.p)).length,
  "Save texts too makes the same backup Export all makes", second.name);
await dst.ctx.close();

const none = await open();
await none.p.goto(B + "/settings/", { waitUntil: "networkidle" });
await none.p.waitForSelector("#profile-export", { state: "attached", timeout: 30000 });
const d0 = none.p.waitForEvent("download", { timeout: 30000 });
await none.p.evaluate(() => document.querySelector("#profile-export").click());
await d0;
await none.p.waitForTimeout(700);
chk((await none.p.locator("dialog[open]").count()) === 0, "with no texts saved, Export JSON asks nothing");
await none.ctx.close();
await src.ctx.close();

// ══ G: 390 px ════════════════════════════════════════════════════
console.log("\n## G. 390 px");
const phone = await open(390);
await savePaste(phone.p, "A title long enough to wrap onto a second line on a phone", PLAIN);
await openTexts(phone.p, B);
const tools = await phone.p.evaluate(() => {
  const inside = (el, box) => { const a = el.getBoundingClientRect(), c = box.getBoundingClientRect(); return a.left >= c.left - 0.5 && a.right <= c.right + 0.5; };
  const bar = document.querySelector("#texts-bar");
  /* The pop-ups of release 7 are in the bar from the start and drawn only from four texts or a folder on. */
  const btns = [...bar.querySelectorAll(".btn")].filter((el) => el.getClientRects().length);
  const mids = btns.map((el) => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; });
  return btns.length === 2 && btns.every((el) => inside(el, bar) && el.scrollWidth <= el.clientWidth + 1 && getComputedStyle(el).textOverflow !== "ellipsis") && Math.max(...mids) - Math.min(...mids) < 2;
});
await pressItem(phone.p, (await records(phone.p))[0].id, "export", { base: B });
const fit = await phone.p.evaluate(() => {
  const inside = (el, box) => { const a = el.getBoundingClientRect(), c = box.getBoundingClientRect(); return a.left >= c.left - 0.5 && a.right <= c.right + 0.5; };
  const page = document.querySelector("#tp");
  return {
    buttons: [...document.querySelectorAll("#tp-export > *")].every((el) => inside(el, page) && el.scrollWidth <= el.clientWidth + 1),
    sideways: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  };
});
chk(fit.buttons, "the formats sit inside the page, none cut off");
chk(tools, "Add and Export all sit inside the page on one line, neither cut off");
chk(!fit.sideways, "nothing scrolls sideways");
await phone.ctx.close();

await b.close();
console.log(`\n${pass + nPass} passed, ${fail + nFail} failed`);
process.exit(fail || nFail ? 1 : 0);
