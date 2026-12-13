#!/usr/bin/env node
/* Send a text (plans/your-texts.md, release 12; engine/sent-text.js,
   engine/texts-backup.js sendText, pages/text-more.js sendOne, pages/
   texts-add-boot.js, engine/text-once.js).

   A person may pass one of their texts to someone only as a FILE they
   download and hand over themselves. The site never stores a text for
   others and never serves one by link: there is no "Copy a link" for a
   text.

   Node half (no BASE_URL needed):
     A. The reading of a file, strictly: the shape, a version above 1,
        malformed JSON, the wrong mark, a kind that is not one, strings
        that are not strings, an empty file, too many chapters, a text over
        the cap; words that look like a web page are kept as typed; what the
        file calls an id, a place or a folder never reaches the record; what
        Type once holds, and when it holds nothing.

   Browser half (BASE_URL), in both builds:
     B. The menu item, Send as a file, on a text's page, beside Export; the
        dialog's title, sentences and two buttons; Cancel saves nothing;
        no sentence on the site names a link for a text.
     C. The saved file: its exact shape, title, kind and chapters only. A
        text seeded with a place, numbers, a folder, a note, a source and a
        date leaves none of them in it. Its name ends .guerillatype-text.json.
     D. Round trip, for prose, verse, code and a list: send, open in a
        browser with nothing, press Save to your texts; the stored chapters
        and kind are the sender's, under a new id; nothing is replaced when
        it is added a second time.
     E. Nothing is stored before a button is pressed (localStorage,
        IndexedDB and session storage), and the page says where the text
        came from and that nothing is saved yet.
     F. Type once: the words are typed, nothing is saved afterward (no text,
        no replay, no missed word, none of its words in any store), the words
        are gone in a new browser, and a text too long for it is not offered
        and the page says why.
     G. Refusals, each with a sentence and nothing stored: malformed JSON,
        the wrong mark, a version 2, a kind that is not one, a text over the
        cap, a profile backup. Words that look like HTML are kept as typed
        and not run. A backup of your texts is still read as a backup.
     H. No request carries any of the text's words, and none is anything
        but a GET, while sending and while opening; no analytics event
        names the text.
     I. 390 and 1440 px: the dialog and the opened file fit, nothing is cut
        off, nothing reaches past the side, no label breaks across lines.
     J. A text of 2 million characters is sent and opened without freezing
        the page (the times are printed).
     K. The guide says what is true.

   Usage: node scripts/check-text-send.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-text-send.mjs */
import { readFile, writeFile, mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "./lib/gate-browser.mjs";
import { openText, openAdd, clearTexts, seedTexts, openMore, typingTarget, typeAll } from "./lib/texts-pages.mjs";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x && !ok ? "  " + x : ""}`); ok ? pass++ : fail++; };
const eq = (a, b, n) => chk(JSON.stringify(a) === JSON.stringify(b), n, `got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err?.message ?? err}`);
  console.log("\nRUN ABORTED: the counts below are partial.");
  process.exit(1);
});

const WORD = "Zephyrine";   // a word no other text of the site holds
const SENTENCES = [
  "This saves a file with the text: its title, its words and its chapters. Your place, your numbers, your notes and your folder are not in it.",
  "Pass the file on yourself, any way you like. Sending does not go through the site, which keeps no copy for anyone else and has no link to a text. Anyone with the file can read it.",
  "Send only a text you may share.",
];

/* ══ A. The reading of a file (node) ═══════════════════════════════ */
console.log("\n## A. The reading of a file");
{
  class Mem { constructor() { this.m = new Map(); } get length() { return this.m.size; } key(i) { return [...this.m.keys()][i] ?? null; } getItem(k) { return this.m.has(k) ? this.m.get(k) : null; } setItem(k, v) { this.m.set(k, String(v)); } removeItem(k) { this.m.delete(k); } clear() { this.m.clear(); } }
  globalThis.window = new EventTarget();
  globalThis.document = { visibilityState: "visible", addEventListener() {}, removeEventListener() {}, querySelector: () => null, documentElement: { setAttribute() {}, removeAttribute() {} } };
  globalThis.localStorage = new Mem();
  const { installFakeIdb } = await import("./lib/fake-idb.mjs");
  installFakeIdb();
  const S = await import("../src/assets/js/engine/sent-text.js");
  const { backupKind } = await import("../src/assets/js/engine/texts-backup.js");
  const good = (over = {}) => JSON.stringify({ guerillatype: "text", version: 1, title: "A Title", kind: "prose", chapters: [{ title: "One", paragraphs: ["First paragraph.", "Second one."] }, { title: "Two", paragraphs: ["Third."] }], ...over });
  const refused = (raw, re, n, perText = 12000000) => {
    let msg = "";
    try { S.readSent(raw, { perText }); } catch (e) { msg = e.message; }
    chk(re.test(msg), n, `message: ${msg || "(not refused)"}`);
  };
  const ok = S.readSent(good(), { perText: 12000000 });
  eq([ok.title, ok.kind, ok.structure.map((c) => [c.title, c.paragraphs.map((p) => p.text)])], ["A Title", "prose", [["One", ["First paragraph.", "Second one."]], ["Two", ["Third."]]]], "A. a good file is read: title, kind, chapters, paragraphs");
  eq(ok.structure.map((c) => c.paragraphs.map((p) => p.id)), [["p0", "p1"], ["p0"]], "A. paragraph ids are positional in each chapter");
  chk(ok.record.body === "First paragraph.\n\nSecond one.\n\nThird." && ok.words === 5, "A. the record's body and its words are counted from the chapters", `${JSON.stringify(ok.record.body)} ${ok.words}`);
  const extra = S.readSent(good({ id: "c_abcdef", place: { lastChapter: 3 }, folder: "Secret", at: "2026-01-01", createdAt: "x", stats: { wpm: 99 } }), { perText: 12000000 });
  chk(!JSON.stringify(extra).includes("c_abcdef") && !JSON.stringify(extra).includes("Secret") && !JSON.stringify(extra).includes("wpm"), "A. an id, a place, a folder and numbers in the file never reach the record");
  refused("{not json", /could not be read as a text/, "A. malformed JSON is refused, and says what to do");
  refused(good().slice(0, 60), /could not be read as a text/, "A. a file cut short is refused");
  refused(JSON.stringify({ guerillatype: "texts", version: 2, texts: [] }), /not a text sent from GuerillaType/, "A. the wrong mark is refused");
  refused("[1,2]", /not a text sent from GuerillaType/, "A. an array is refused");
  refused(good({ version: 2 }), /newer version of GuerillaType \(its version is 2\)/, "A. a version above 1 is refused plainly");
  refused(good({ version: 0 }), /could not be read as a text/, "A. version 0 is refused");
  refused(good({ version: "1" }), /could not be read as a text/, "A. a version that is not a number is refused");
  refused(good({ kind: "poem" }), /could not be read as a text/, "A. a kind that is not one is refused");
  refused(good({ title: 5 }), /could not be read as a text/, "A. a title that is not a string is refused");
  refused(good({ chapters: "x" }), /has no words/, "A. chapters that are not a list are refused");
  refused(good({ chapters: [] }), /has no words/, "A. no chapters is refused");
  refused(good({ chapters: [{ title: "T", paragraphs: [1] }] }), /could not be read as a text/, "A. a paragraph that is not a string is refused");
  refused(good({ chapters: [{ title: 3, paragraphs: ["x"] }] }), /could not be read as a text/, "A. a chapter title that is not a string is refused");
  refused(good({ chapters: [{ title: "T", paragraphs: ["", "  "] }] }), /has no words/, "A. a file whose paragraphs are all empty is refused");
  refused(good({ chapters: Array.from({ length: S.SENT_MAX_CHAPTERS + 1 }, () => ({ title: "c", paragraphs: ["x"] })) }), /more chapters or parts/, "A. too many chapters is refused");
  refused(good({ chapters: [{ title: "T", paragraphs: ["x".repeat(500)] }] }), /keeps up to 100 characters in one text/, "A. a text over the cap is refused with the cap", 100);
  const html = S.readSent(good({ title: "<b>Bold</b> &amp; co", chapters: [{ title: "<h1>H</h1>", paragraphs: ["<script>alert(1)</script> a &lt;b&gt; <i>x</i> &amp;&amp; y", "  spaced\u0007 out  "] }] }), { perText: 12000000 });
  eq([html.title, html.structure[0].title, html.structure[0].paragraphs.map((p) => p.text)], ["<b>Bold</b> &amp; co", "<h1>H</h1>", ["<script>alert(1)</script> a &lt;b&gt; <i>x</i> &amp;&amp; y", "spaced out"]], "A. words that look like HTML are kept as typed; a control character is dropped");
  const verse = S.readSent(good({ kind: "verse", chapters: [{ title: "V", paragraphs: ["Line a\n    indented b\nLine c"] }] }), { perText: 12000000 });
  eq(verse.structure[0].paragraphs[0].text, "Line a\n    indented b\nLine c", "A. a stanza of verse keeps its lines and its indentation");
  eq(S.onceBlocks(verse.structure, "verse"), ["Line a", "indented b", "Line c"], "A. Type once types verse a line at a time, with no indentation");
  eq(S.onceBlocks(ok.structure, "prose"), ["First paragraph.", "Second one.", "Third."], "A. Type once types prose a paragraph at a time");
  eq(S.onceBlocks([{ title: "L", paragraphs: [{ id: "p0", text: "x".repeat(S.ONCE_MAX + 1) }] }], "prose"), null, "A. a text longer than Type once holds is not held");
  eq([backupKind(good().slice(0, 200)), backupKind('{"guerillatype":"texts","version":2,"texts":[\n'), backupKind('{"profiles":[1]}'), backupKind("{}")], ["text", "texts", "profiles", ""], "A. a sent file, a backup of texts, a profile backup and a stray file are told apart");
}

const B = process.env.BASE_URL;
if (!B) {
  console.log(`\ntext-send: ${pass} passed, ${fail} failed (node half; set BASE_URL for the browser half)`);
  process.exit(fail ? 1 : 0);
}
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";
const DIR = await mkdtemp(join(tmpdir(), "gt-send-"));

/* ══ the browser half ═════════════════════════════════════════════ */
const b = await chromium.launch();
const errors = [];
const open = async ({ width = 1366, height = 900, record = false } = {}) => {
  const ctx = await b.newContext({ viewport: { width, height }, serviceWorkers: "block", acceptDownloads: true });
  await ctx.addInitScript(() => {
    window.__ttEvents = [];
    window.umami = { track: (name, props) => { window.__ttEvents.push({ name, props: props || {} }); } };
    window.__long = [];
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push(e.duration); }).observe({ type: "longtask", buffered: true }); } catch {}
  });
  const p = await ctx.newPage();
  const requests = [];
  if (record) p.on("request", (r) => requests.push({ method: r.method(), url: r.url(), body: r.postData() || "" }));
  p.on("pageerror", (e) => { errors.push(String(e).slice(0, 200)); console.log("  PAGEERROR:", String(e).slice(0, 200)); });
  p.on("console", (m) => { if (m.type() === "error") { errors.push(m.text().slice(0, 200)); console.log("  CONSOLE:", m.text().slice(0, 200)); } });
  await p.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
  await clearTexts(p);
  await p.reload({ waitUntil: "domcontentloaded" });
  return { ctx, p, requests };
};
const text = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); return e ? e.textContent.replace(/\s+/g, " ").trim() : null; }, sel);
const status = (p) => text(p, "#import-status-text");
const sideways = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const docOf = (p, id) => p.evaluate(async (id) => { const db = await import("/assets/js/engine/texts-db.js"); return db.getDoc(id); }, id);
const listOf = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]"));
const asChapters = (c) => c.map((x) => ({ title: x.title, paragraphs: x.paragraphs.map((q) => q.text) }));

/* Everything this browser keeps for the site: localStorage, session
   storage and every IndexedDB store, as one string and as a count. */
const storeSnapshot = (p) => p.evaluate(async () => {
  const out = { ls: {}, ss: {}, idb: {} };
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); out.ls[k] = localStorage.getItem(k); }
  for (let i = 0; i < sessionStorage.length; i++) { const k = sessionStorage.key(i); out.ss[k] = sessionStorage.getItem(k); }
  const dbs = (indexedDB.databases ? await indexedDB.databases() : []).map((d) => d.name).sort();
  for (const name of dbs) {
    out.idb[name] = await new Promise((res) => {
      const rq = indexedDB.open(name);
      rq.onerror = () => res("unreadable");
      rq.onsuccess = () => {
        const db = rq.result;
        const names = [...db.objectStoreNames];
        if (!names.length) { db.close(); res({}); return; }
        const tx = db.transaction(names, "readonly");
        const all = {};
        let left = names.length;
        for (const n of names) {
          const r = tx.objectStore(n).getAll();
          r.onsuccess = () => { try { all[n] = JSON.stringify(r.result); } catch { all[n] = String(r.result.length); } if (!--left) { db.close(); res(all); } };
          r.onerror = () => { all[n] = "unreadable"; if (!--left) { db.close(); res(all); } };
        }
      };
    });
  }
  return out;
});
const without = (s, k) => { const c = JSON.parse(JSON.stringify(s)); delete c[k]; return c; };

/* Send a seeded text through the real menu and dialog; resolves to
   { name, raw, path } of the file downloaded. */
async function send(p, id, { base = B } = {}) {
  await openText(p, base, id);
  await openMore(p, id, { base });
  await p.click('#tp-menu [data-action="send"]');
  await p.waitForSelector("#confirm-modal[open]", { timeout: 5000 });
  const [dl] = await Promise.all([p.waitForEvent("download", { timeout: 60000 }), p.click("#confirm-modal [data-ok]")]);
  const path = join(DIR, `${id}-${dl.suggestedFilename()}`);
  await dl.saveAs(path);
  return { name: dl.suggestedFilename(), raw: await readFile(path, "utf8"), path };
}

/* Open a file on Add a text through the real input, and wait for the
   page's answer: the preview of a sent text, or a refusal. */
async function openFile(p, path, { base = B } = {}) {
  await openAdd(p, base);
  await p.setInputFiles("#uploader-file", path);
  await p.waitForFunction(() => {
    const st = document.querySelector("#import-status-text");
    const text = st ? st.textContent : "";
    const done = document.querySelector("#upload-busy, #uploader[data-busy='true']");
    return !done && /Read “|could not be read|not a text sent|newer version|no words|too large|keeps up to|more chapters|backup|Added|already here|holds no texts/.test(text);
  }, null, { timeout: 120000 });
}
const sentState = (p) => p.evaluate(() => ({
  once: !document.querySelector("#paste-once").hidden,
  save: document.querySelector("#paste-save").textContent.trim(),
  notice: document.querySelector("#paste-notice").hidden ? "" : document.querySelector("#paste-notice").textContent.replace(/\s+/g, " ").trim(),
  preview: !document.querySelector("#import-preview").hidden,
  title: document.querySelector("#paste-title").value,
  box: document.querySelector("#paste-text").value,
  stats: (document.querySelector("#preview-stats").textContent || "").trim(),
}));

const SEEDS = [
  { id: "c_sndpro1", title: "The Salt Road", kind: undefined, chapters: [{ title: "The Harbor", paragraphs: [`${WORD} winds crossed the quiet harbor at dawn, and nobody answered the bell.`, "The boats lay along the stone quay while the gulls turned over grey water."] }, { title: "The Mill", paragraphs: ["Grain was ground before the light came, and the wheel never once stopped."] }] },
  { id: "c_sndver1", title: "The Lamplighter", kind: "verse", chapters: [{ title: "Dusk", paragraphs: ["At dusk he comes along the quay,\n    his ladder on his shoulder slung,\nand one by one the flames break free", "He does not hurry; does not stay;\n    he knows each post by wind and rust"] }] },
  { id: "c_sndcod1", title: "Ledger Tally", kind: "code", chapters: [{ title: "Full text", paragraphs: ["function tally(rows) {\n    const t = {};\n    for (const r of rows) {\n        t[r.id] = a &amp;&amp; b; // <cells> \"<tag>\"\n    }\n    return t;\n}"] }] },
  { id: "c_sndlis1", title: "Packing List", kind: "list", chapters: [{ title: "Full text", paragraphs: ["- two wool socks", "- a tin cup", "- the folded map"] }] },
];
const seedFor = (s) => ({ id: s.id, title: s.title, chapters: s.chapters, ...(s.kind ? { kind: s.kind } : {}) });

/* ══ B, C. The menu, the dialog and the file ═══════════════════════ */
console.log("\n## B. The menu and the dialog");
const richId = "c_sndrich";
let richFile = null;
{
  const { ctx, p } = await open();
  await seedTexts(p, [{ ...seedFor(SEEDS[0]), id: richId, title: `The Salt Road ${WORD}`, lastSeg: 4, folder: "FolderZed", meta: { author: "AuthorZed", year: 1851 }, forLesson: true, typedAt: "2026-12-01T10:00:00.000Z", pace: "chapter", play: { mode: "random", limit: { kind: "words", n: 25 }, filter: "NoteZed" } }]);
  await p.evaluate(async (id) => {
    const pr = await import("/assets/js/profiles.js");
    const st = await import("/assets/js/highlights/store.js");
    pr.updateActive((x) => { x.bookProgress = { ...(x.bookProgress || {}), [`custom:${id}`]: { lastChapter: 1, lastPara: 0, typed: { "0:p0": 1 } } }; x.sessions = [{ at: new Date().toISOString(), wpm: 77, acc: 0.98, mode: "custom", link: { v: 1, bookSlug: `custom:${id}`, bookCh: 0 } }, ...(x.sessions || [])]; return x; });
    await st.saveTextNote(pr.getActiveId(), `custom:${id}`, "NoteZed my private note", {});
  }, richId);
  await openText(p, B, richId);
  await p.click("#tp-more");
  const items = await p.$$eval("#tp-menu .more-menu__item", (els) => els.map((e) => [e.dataset.action, e.textContent.trim()]));
  const ix = items.map((x) => x[0]);
  chk(ix.indexOf("send") === ix.indexOf("export") + 1, "B. Send as a file is in More, right after Export", ix.join(", "));
  eq(items.find((x) => x[0] === "send"), ["send", "Send as a file"], "B. its label is Send as a file");
  chk(await p.getAttribute('#tp-menu [data-action="send"]', "aria-haspopup") === "dialog", "B. it says it opens a dialog");
  await p.click('#tp-menu [data-action="send"]');
  await p.waitForSelector("#confirm-modal[open]");
  const dlg = await p.evaluate(() => {
    const el = document.querySelector("#confirm-modal");
    return { title: el.querySelector("[data-title]").textContent, message: el.querySelector("[data-message]").textContent, buttons: [...el.querySelectorAll(".info-modal__actions button")].map((x) => x.textContent), role: el.getAttribute("role") };
  });
  eq(dlg.title, "Send this text as a file", "B. the dialog's title");
  eq(dlg.message.split("\n\n"), SENTENCES, "B. the dialog's three sentences, word for word");
  eq(dlg.buttons, ["Cancel", "Save the file"], "B. the two buttons are Cancel and Save the file");
  chk(!/copy a link|link to this text|share this text by link/i.test(dlg.title + dlg.message) && /has no link to a text/.test(dlg.message), "B. the dialog says there is no link to a text, and offers none");
  /* Cancel saves nothing. */
  let downloaded = false;
  p.once("download", () => { downloaded = true; });
  await p.click("#confirm-modal [data-cancel]");
  await p.waitForTimeout(600);
  chk(!downloaded, "B. Cancel saves no file");
  chk(await p.evaluate(() => !document.querySelector("#confirm-modal").open), "B. and closes the dialog");
  /* No sentence on the pages names a link for a text. */
  const pages = ["/texts/", "/texts/add/", "/guide/your-texts/", "/privacy/"];
  for (const path of pages) {
    await p.goto(B + path, { waitUntil: "domcontentloaded" });
    const body = (await p.evaluate(() => document.body.textContent)).replace(/\s+/g, " ");
    chk(!/copy a link to (this|your|a) text|link to (this|your) text\b(?! is)|send (this|your|a) text (as|by|with) a link/i.test(body), `B. ${path} offers no link to a text`);
  }
  await ctx.close();
}

console.log("\n## C. The saved file");
{
  const { ctx, p } = await open();
  await seedTexts(p, [{ ...seedFor(SEEDS[0]), id: richId, title: `The Salt Road ${WORD}`, lastSeg: 4, folder: "FolderZed", meta: { author: "AuthorZed", year: 1851 }, forLesson: true, typedAt: "2026-12-01T10:00:00.000Z", pace: "chapter", play: { mode: "random", limit: { kind: "words", n: 25 }, filter: "NoteZed" } }]);
  await p.evaluate(async (id) => {
    const pr = await import("/assets/js/profiles.js");
    const st = await import("/assets/js/highlights/store.js");
    pr.updateActive((x) => { x.bookProgress = { ...(x.bookProgress || {}), [`custom:${id}`]: { lastChapter: 1, lastPara: 0, typed: { "0:p0": 1 } } }; x.sessions = [{ at: new Date().toISOString(), wpm: 77, acc: 0.98, mode: "custom", link: { v: 1, bookSlug: `custom:${id}`, bookCh: 0 } }, ...(x.sessions || [])]; return x; });
    await st.saveTextNote(pr.getActiveId(), `custom:${id}`, "NoteZed my private note", {});
  }, richId);
  const f = await send(p, richId);
  richFile = f;
  chk(f.name === `The-Salt-Road-${WORD}.guerillatype-text.json`, "C. the file's name is the title and .guerillatype-text.json", f.name);
  let data = null;
  try { data = JSON.parse(f.raw); } catch {}
  chk(!!data, "C. the file is ordinary JSON");
  eq(Object.keys(data || {}), ["guerillatype", "version", "title", "kind", "chapters"], "C. it holds the mark, the version, the title, the kind and the chapters, and nothing else");
  eq([data.guerillatype, data.version, data.title, data.kind], ["text", 1, `The Salt Road ${WORD}`, "prose"], "C. the mark, the version, the title and the kind");
  eq(data.chapters.map((c) => Object.keys(c)), [["title", "paragraphs"], ["title", "paragraphs"]], "C. each chapter holds a title and its paragraphs only");
  eq(data.chapters.map((c) => [c.title, c.paragraphs]), SEEDS[0].chapters.map((c) => [c.title, c.paragraphs]), "C. the chapters are the text's, word for word");
  for (const [token, what] of [["FolderZed", "its folder"], ["AuthorZed", "its source"], ["NoteZed", "a note or its setup"], [richId, "its id"], ["c_", "any id"], ["wpm", "its numbers"], ["lastSeg", "its place"], ["forLesson", "Save as lesson"], ["typedAt", "when it was typed"], ["createdAt", "when it was made"]]) {
    chk(!f.raw.includes(token), `C. the file does not hold ${what}`);
  }
  chk(!/\d{4}-\d{2}-\d{2}T\d{2}:/.test(f.raw), "C. no date or time is in it");
  chk(!/guerillatype\.com|https?:\/\//i.test(f.raw), "C. and nothing about the sender or the site");
  chk(f.raw.startsWith('{"guerillatype":"text","version":1,'), "C. it begins with the mark, so the Add box knows it from the first line");
  /* A text in verse, in code and a list, as a file. */
  await seedTexts(p, SEEDS.slice(1).map(seedFor), { replace: false });
  for (const s of SEEDS.slice(1)) {
    const g = await send(p, s.id);
    const d = JSON.parse(g.raw);
    eq([d.kind, d.chapters.map((c) => c.paragraphs)], [s.kind, s.chapters.map((c) => c.paragraphs)], `C. a ${s.kind} text keeps its kind and its lines`);
  }
  await ctx.close();
}

/* ══ D, E. Round trip, and nothing stored before a press ═══════════ */
console.log("\n## D. Round trip, E. nothing stored before a press");
for (const s of SEEDS) {
  const a = await open();
  await seedTexts(a.p, [seedFor(s)]);
  const f = await send(a.p, s.id);
  await a.ctx.close();
  const { ctx, p } = await open();
  await openAdd(p, B);
  const before = await storeSnapshot(p);
  await openFile(p, f.path);
  const st = await sentState(p);
  eq([st.preview, st.title, st.save, st.once, st.box], [true, s.title, "Save to your texts", true, ""], `D. ${s.kind || "prose"}: the preview, the title and the two buttons are there, and the box is empty`);
  chk(/^This is a text someone sent as a file\. Nothing is saved until you choose\.$/.test(st.notice), `E. ${s.kind || "prose"}: a line says where it came from and that nothing is saved`, st.notice);
  const shown = await p.$eval("#preview-text", (e) => e.textContent.replace(/\s+/g, " ").trim());
  const firstWords = s.chapters[0].paragraphs[0].replace(/\s+/g, " ").trim().slice(0, 14);
  chk(shown.includes(firstWords), `D. ${s.kind || "prose"}: the first lines are shown`, shown.slice(0, 60));
  chk(/word/.test(st.stats) && /chapter/.test(st.stats) && /part/.test(st.stats), `D. ${s.kind || "prose"}: its length is shown`, st.stats);
  const during = await storeSnapshot(p);
  eq([without(during, "ss")], [without(before, "ss")], `E. ${s.kind || "prose"}: localStorage and IndexedDB are as they were before the file was opened`);
  eq(during.ss, before.ss, `E. ${s.kind || "prose"}: and so is session storage`);
  await p.click("#paste-save");
  await p.waitForSelector("#import-done:not([hidden])", { timeout: 60000 });
  const href = await p.getAttribute("#import-done-chapter", "href");
  const id = /custom(?:%3A|:)(c_[a-z0-9]+)/.exec(href || "")?.[1];
  chk(!!id && id !== s.id, `D. ${s.kind || "prose"}: it is saved under a new id of its own`, `${id} vs ${s.id}`);
  const doc = await docOf(p, id);
  eq(asChapters(doc), s.chapters.map((c) => ({ title: c.title, paragraphs: c.paragraphs })), `D. ${s.kind || "prose"}: the stored chapters are the sender's, word for word`);
  const rec = (await listOf(p)).find((x) => x.id === id);
  eq([rec && rec.title, rec && (rec.kind || "prose"), rec && rec.v, rec && (rec.lastSeg || 0)], [s.title, s.kind || "prose", 2, 0], `D. ${s.kind || "prose"}: its record has the title and kind, and no place but the start`);
  /* Added a second time: a second text, the first untouched. */
  await openFile(p, f.path);
  await p.click("#paste-save");
  await p.waitForFunction(() => /Saved/.test(document.querySelector("#import-done-lead").textContent) && !document.querySelector("#import-done").hidden, null, { timeout: 60000 });
  await p.waitForFunction((n) => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]").length >= n, 2, { timeout: 10000 });
  const list = await listOf(p);
  chk(list.length === 2 && new Set(list.map((x) => x.id)).size === 2, `D. ${s.kind || "prose"}: opened again it is a second text, and nothing is replaced`, `${list.length} texts`);
  eq(asChapters(await docOf(p, id)), s.chapters.map((c) => ({ title: c.title, paragraphs: c.paragraphs })), `D. ${s.kind || "prose"}: the first is as it was`);
  await ctx.close();
}

/* ══ F. Type once ═════════════════════════════════════════════════ */
console.log("\n## F. Type once");
{
  const a = await open();
  await seedTexts(a.p, [seedFor(SEEDS[0])]);
  const f = await send(a.p, SEEDS[0].id);
  await a.ctx.close();
  const { ctx, p } = await open({ record: true });
  await openFile(p, f.path);
  await p.click("#paste-once");
  await p.waitForURL(/\/practice\/\?mode=custom&cm=o/, { timeout: 30000 });
  await p.waitForSelector(".tt-char", { timeout: 30000 });
  const target = (await typingTarget(p)).replace(/\s+/g, " ").trim();
  chk(target.includes(`${WORD} winds crossed the quiet harbor at dawn, and nobody answered the bell.`) && target.includes("The boats lay along the stone quay") && target.includes("the wheel never once stopped."), "F. Type once types the text's words", target.slice(0, 80));
  const held = await p.evaluate(() => JSON.parse(sessionStorage.getItem("gt:once-text") || "null"));
  chk(!!held && held.blocks.length === 3, "F. the words are held in this tab's session storage", JSON.stringify(held).slice(0, 80));
  const caption = await text(p, ".tt-book-page");
  chk(/not saved/i.test(caption || ""), "F. the page says the text is not saved", caption);
  await typeAll(p, { delay: 2 });
  await p.waitForSelector("#tt-results, .results", { timeout: 30000 });
  await p.waitForTimeout(1500);
  const after = await storeSnapshot(p);
  chk((await listOf(p)).length === 0 && !(await listOf(p)).length, "F. nothing is saved as a text after the run");
  const flat = JSON.stringify({ ls: after.ls, idb: after.idb });
  chk(!flat.includes(WORD) && !/quiet harbor|stone quay|wheel never/.test(flat), "F. no word of the text is in localStorage or any database after the run (no text, no replay, no missed word)");
  chk(Object.keys(after.idb).every((n) => !/replay/.test(n) || !/Zephyrine|harbor/.test(JSON.stringify(after.idb[n]))), "F. and the replay store holds none of it");
  const runs = await p.evaluate(async () => { const { getActive } = await import("/assets/js/profiles.js"); return (getActive().sessions || []).length; });
  chk(runs >= 1, "F. the run's numbers are kept as any run's are", `${runs} runs`);
  const events = await p.evaluate(() => window.__ttEvents.slice());
  chk(!JSON.stringify(events).includes(WORD) && !/Salt Road/.test(JSON.stringify(events)), "H. no analytics event names the text");
  /* A new browser: the words are gone. */
  const fresh = await open();
  await fresh.p.goto(B + "/practice/?mode=custom&cm=o", { waitUntil: "domcontentloaded" });
  await fresh.p.waitForTimeout(2500);
  const gone = (await fresh.p.evaluate(() => document.body.textContent)).replace(/\s+/g, " ");
  chk(/not kept\. Add the file again under Add a text/.test(gone) && !gone.includes(WORD), "F. in a new tab the words are gone, and the page says what to do");
  await fresh.ctx.close();
  await ctx.close();
  /* A text too long for it. */
  const long = join(DIR, "long.json");
  const para = (i) => `${WORD} paragraph ${i} has some plain words to type, and it ends here.`;
  await writeFile(long, JSON.stringify({ guerillatype: "text", version: 1, title: "Too long to type once", kind: "prose", chapters: [{ title: "One", paragraphs: Array.from({ length: 400 }, (_, i) => para(i)) }] }));
  const c2 = await open();
  await openFile(c2.p, long);
  const st = await sentState(c2.p);
  chk(st.once === false && st.save === "Save to your texts", "F. a text too long is not offered Type once, and Save to your texts is");
  chk(st.notice.includes("This text is too long to type without saving it. Save it to your texts to type it."), "F. and the page says why in one sentence", st.notice);
  await c2.ctx.close();
}

/* ══ G. Refusals ══════════════════════════════════════════════════ */
console.log("\n## G. Refusals, and what is kept as typed");
{
  const { ctx, p } = await open();
  await openAdd(p, B);
  const before = await storeSnapshot(p);
  const file = async (name, content) => { const path = join(DIR, name); await writeFile(path, content); return path; };
  const base = { guerillatype: "text", version: 1, title: "T", kind: "prose", chapters: [{ title: "One", paragraphs: ["Some words here."] }] };
  const cases = [
    ["malformed.json", '{"guerillatype":"text","version":1,"title":"T","kind":"prose","chapters":[{"title":"One","parag', /could not be read as a text.*save the file again/i],
    ["wrongmark.json", JSON.stringify({ guerillatype: "other", version: 1 }), /not a backup of your texts|not a text sent/],
    ["version2.json", JSON.stringify({ ...base, version: 2 }), /newer version of GuerillaType \(its version is 2\).*Reload this page/],
    ["badkind.json", JSON.stringify({ ...base, kind: "essay" }), /could not be read as a text/],
    ["nowords.json", JSON.stringify({ ...base, chapters: [{ title: "One", paragraphs: ["", " "] }] }), /has no words in it/],
    ["profiles.json", JSON.stringify({ profiles: [{ id: "x" }] }), /backup of your profiles, not of your texts/],
  ];
  for (const [name, content, re] of cases) {
    await openFile(p, await file(name, content));
    const s = await status(p);
    const st = await sentState(p);
    chk(re.test(s), `G. ${name} is refused with a sentence`, s);
    chk(st.once === false && st.save === "Save text", `G. ${name}: no sent state is shown`);
    const now = await storeSnapshot(p);
    eq(now.ls, before.ls, `G. ${name}: nothing was stored`);
  }
  /* Over the cap: a file of 12,000,001 characters. */
  const cap = 12000000;
  const paras = []; for (let i = 0; i < 120; i++) paras.push("a".repeat(100000));
  paras.push("a".repeat(cap - 120 * 100000 + 1));
  await openFile(p, await file("overcap.json", JSON.stringify({ ...base, chapters: [{ title: "One", paragraphs: paras }] })));
  const sCap = await status(p);
  chk(/keeps up to 12,000,000 characters in one text\. Nothing was added\./.test(sCap), "G. a text over the cap is refused with the cap", sCap);
  eq((await storeSnapshot(p)).ls, before.ls, "G. and nothing was stored");
  /* HTML-looking strings: kept as typed, not run. */
  const evil = "<img src=x onerror=\"window.__pwned=1\"> <script>window.__pwned=2</script> &amp; <b>bold</b>";
  await openFile(p, await file("html.json", JSON.stringify({ ...base, title: "<b>T</b><img src=x onerror=\"window.__pwned=3\">", chapters: [{ title: "<i>One</i>", paragraphs: [evil, "Second."] }, { title: "Two", paragraphs: ["x y"] }] })));
  await p.waitForTimeout(400);
  const sh = await p.evaluate(() => ({ pwned: window.__pwned || 0, inner: document.querySelector("#preview-text").innerHTML, tags: document.querySelectorAll("#preview-text img, #preview-text b, #preview-text script, #import-status-text img, #paste-title ~ img, #preview-pick img").length, title: document.querySelector("#paste-title").value, pick: document.querySelector("#preview-pick").textContent, once: !document.querySelector("#paste-once").hidden }));
  chk(sh.pwned === 0 && sh.tags === 0 && sh.inner.includes("&lt;script&gt;") && sh.inner.includes("&amp;amp;") && sh.title.startsWith("<b>T</b>") && sh.pick.includes("<i>One</i>"), "G. words that look like HTML are shown as typed and not run", JSON.stringify(sh).slice(0, 200));
  await p.click("#paste-save");
  await p.waitForSelector("#import-done:not([hidden])", { timeout: 60000 });
  const id = /custom(?:%3A|:)(c_[a-z0-9]+)/.exec(await p.getAttribute("#import-done-chapter", "href"))?.[1];
  const d = await docOf(p, id);
  eq(d[0].paragraphs.map((q) => q.text), [evil, "Second."], "G. and saved as typed");
  eq((await p.evaluate(() => window.__pwned || 0)), 0, "G. and nothing ran");
  /* A backup of your texts is still a backup. */
  const bk = await p.evaluate(async () => { const t = await import("/assets/js/engine/texts-backup.js"); const o = await t.exportAll(); return await o.blob.text(); });
  await openFile(p, await file("backup.json", bk));
  const sb = await status(p);
  const stb = await sentState(p);
  chk(/already here|Added 1 text from the backup/.test(sb) && stb.once === false && stb.save === "Save text", "G. a backup of your texts is still read as a backup", sb);
  await ctx.close();
  const c2 = await open();
  const f2 = await file("backup2.json", bk);
  await openFile(c2.p, f2);
  chk(/Added 1 text from the backup/.test(await status(c2.p)), "G. a backup is added in a browser with nothing", await status(c2.p));
  await c2.ctx.close();
}

/* ══ H. Nothing leaves the device ═════════════════════════════════ */
console.log("\n## H. Nothing leaves the device");
{
  const a = await open({ record: true });
  await seedTexts(a.p, [seedFor(SEEDS[0])]);
  const f = await send(a.p, SEEDS[0].id);
  const words = [WORD, "quiet harbor", "stone quay", "Salt Road", "wheel never"];
  const sentReqs = a.requests.slice();
  chk(sentReqs.every((r) => r.method === "GET"), "H. sending makes no request but GETs", sentReqs.filter((r) => r.method !== "GET").map((r) => r.method + " " + r.url).join(", "));
  const carries = (reqs) => reqs.filter((r) => words.some((w) => decodeURIComponent((r.url + " " + r.body).replace(/\+/g, " ")).includes(w) || (r.url + r.body).includes(encodeURIComponent(w))));
  chk(carries(sentReqs).length === 0, "H. no request while sending carries a word of the text", carries(sentReqs).map((r) => r.url).join(", "));
  const ev1 = await a.p.evaluate(() => window.__ttEvents.slice());
  chk(!ev1.some((e) => /Zephyrine|Salt|text/i.test(JSON.stringify(e)) && /send|text|file/i.test(e.name)), "H. no analytics event is sent for a send", JSON.stringify(ev1).slice(0, 100));
  await a.ctx.close();
  const { ctx, p, requests } = await open({ record: true });
  requests.length = 0;
  await openFile(p, f.path);
  await p.click("#paste-save");
  await p.waitForSelector("#import-done:not([hidden])", { timeout: 60000 });
  chk(requests.every((r) => r.method === "GET"), "H. opening and saving make no request but GETs", requests.filter((r) => r.method !== "GET").map((r) => r.method + " " + r.url).join(", "));
  chk(carries(requests).length === 0, "H. no request while opening carries a word of the text", carries(requests).map((r) => r.url).join(", "));
  const ev2 = await p.evaluate(() => window.__ttEvents.slice());
  chk(!JSON.stringify(ev2).includes(WORD) && !/Salt Road/.test(JSON.stringify(ev2)), "H. no analytics event names the text after opening it");
  await ctx.close();
}

/* ══ I. Layout ════════════════════════════════════════════════════ */
console.log("\n## I. 390 and 1440 px");
for (const [width, height] of [[390, 844], [1440, 900]]) {
  const long = `The Hotel Where Every Room Was Named After a Long and Winding Argument About Whales, Harpoons, and the Price of Oil ${WORD}`;
  const { ctx, p } = await open({ width, height });
  await seedTexts(p, [{ ...seedFor(SEEDS[0]), title: long }]);
  await openText(p, B, SEEDS[0].id);
  await openMore(p, SEEDS[0].id, { base: B });
  await p.click('#tp-menu [data-action="send"]');
  await p.waitForSelector("#confirm-modal[open]");
  const m = await p.evaluate(() => {
    const el = document.querySelector("#confirm-modal");
    const r = el.getBoundingClientRect();
    const clipped = [...el.querySelectorAll("h2, p, button")].filter((e) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1).map((e) => e.tagName + ":" + e.textContent.slice(0, 20));
    const btn = [...el.querySelectorAll(".info-modal__actions button")].map((b2) => { const rg = document.createRange(); rg.selectNodeContents(b2); return new Set([...rg.getClientRects()].map((q) => Math.round(q.top))).size; });
    return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, vw: innerWidth, vh: innerHeight, clipped, btnLines: btn, ellipsis: [...el.querySelectorAll("*")].some((e) => /ellipsis/.test(getComputedStyle(e).textOverflow)) };
  });
  chk(m.top >= 0 && m.bottom <= m.vh && m.left >= 0 && m.right <= m.vw, `I. ${width}: the dialog is whole on the screen`, JSON.stringify(m));
  chk(m.clipped.length === 0 && !m.ellipsis, `I. ${width}: no sentence in the dialog is cut off`, m.clipped.join(", "));
  chk(m.btnLines.every((n) => n === 1), `I. ${width}: each button of the dialog is on one line`, JSON.stringify(m.btnLines));
  chk((await sideways(p)) <= 0, `I. ${width}: nothing reaches past the side with the dialog open`);
  await p.screenshot({ path: process.env.SHOT_DIR ? `${process.env.SHOT_DIR}/r12-send-${width}.png` : join(DIR, `send-${width}.png`), fullPage: false });
  await ctx.close();
  /* The opened file, with a long title. */
  const a = await open();
  await seedTexts(a.p, [{ ...seedFor(SEEDS[0]), title: long }]);
  const f = await send(a.p, SEEDS[0].id);
  await a.ctx.close();
  const c2 = await open({ width, height });
  await openFile(c2.p, f.path);
  const lay = await c2.p.evaluate(() => {
    const row = document.querySelector("#paste-save").closest(".custom-form__row");
    const btns = [...row.querySelectorAll("button:not([hidden])")].map((x) => { const r = x.getBoundingClientRect(); const rg = document.createRange(); rg.selectNodeContents(x); const lines = new Set([...rg.getClientRects()].map((q) => Math.round(q.top))).size; return { t: x.textContent.trim(), lines, clip: x.scrollWidth > x.clientWidth + 1, w: Math.round(r.width) }; });
    const note = document.querySelector("#paste-notice");
    const status = document.querySelector("#import-status-text");
    const cut = [note, status, document.querySelector("#preview-stats"), document.querySelector("#preview-more")].filter((e) => e && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1)).map((e) => e.id);
    return { btns, cut, saveFull: document.querySelector("#paste-save").getBoundingClientRect().width };
  });
  chk(lay.btns.length === 3 && lay.btns.every((x) => !x.clip), `I. ${width}: Save to your texts, Type once and Clear are all there and none is clipped`, JSON.stringify(lay.btns));
  chk(lay.btns.every((x) => x.lines <= 1), `I. ${width}: each button's label is on one line`, JSON.stringify(lay.btns));
  chk(lay.cut.length === 0, `I. ${width}: the line, the status and the counts are not cut off`, lay.cut.join(", "));
  chk((await sideways(c2.p)) <= 0, `I. ${width}: the opened file does not scroll sideways`);
  await c2.p.screenshot({ path: process.env.SHOT_DIR ? `${process.env.SHOT_DIR}/r12-open-${width}.png` : join(DIR, `open-${width}.png`), fullPage: true });
  await c2.ctx.close();
}

/* ══ J. A text of 2 million characters ════════════════════════════ */
console.log("\n## J. A text of 2 million characters");
{
  const { ctx, p } = await open();
  await p.evaluate(async () => {
    const db = await import("/assets/js/engine/texts-db.js");
    const chapters = Array.from({ length: 40 }, (_, c) => ({ title: `Chapter ${c + 1}`, paragraphs: Array.from({ length: 500 }, (_, i) => ({ id: `p${i}`, text: `C${c + 1} paragraph ${i} has plain words to type, and it runs on a while longer, to make this one a hundred characters.`.slice(0, 100).padEnd(100, ".") })) }));
    const chars = chapters.reduce((n, c) => n + c.paragraphs.reduce((m, q) => m + q.text.length, 0), 0);
    const rec = { id: "c_sndbig1", title: "A Very Long Book", createdAt: new Date().toISOString(), bytes: chars, words: 340000, segCount: 20000, chapCount: 40, meta: null, v: 2 };
    await db.putText("c_sndbig1", chapters, rec);
    localStorage.setItem("tt:custom-texts", JSON.stringify([rec]));
  });
  await openText(p, B, "c_sndbig1");
  await openMore(p, "c_sndbig1", { base: B });
  await p.click('#tp-menu [data-action="send"]');
  await p.waitForSelector("#confirm-modal[open]");
  await p.evaluate(() => { window.__long.length = 0; });
  const t0 = Date.now();
  const [dl] = await Promise.all([p.waitForEvent("download", { timeout: 120000 }), p.click("#confirm-modal [data-ok]")]);
  const path = join(DIR, "big.json");
  await dl.saveAs(path);
  const saveMs = Date.now() - t0;
  const saveLong = await p.evaluate(() => Math.round(Math.max(0, ...window.__long)));
  const raw = await readFile(path, "utf8");
  const parsed = JSON.parse(raw);
  const chars = parsed.chapters.reduce((n, c) => n + c.paragraphs.reduce((m, q) => m + q.length, 0), 0);
  chk(chars === 2000000 && parsed.chapters.length === 40, "J. the file holds all 2,000,000 characters in 40 chapters", `${chars} ${parsed.chapters.length}`);
  console.log(`  note  SPEED  send a 2,000,000-character text: ${saveMs} ms from pressing Save the file to the file saved; longest main-thread task ${saveLong} ms`);
  chk(saveMs < 30000 && saveLong < 5000, "J. sending it neither takes long nor holds the page", `${saveMs} ms, ${saveLong} ms`);
  await ctx.close();
  const c2 = await open();
  await openAdd(c2.p, B);
  await c2.p.evaluate(() => { window.__long.length = 0; });
  const t1 = Date.now();
  await c2.p.setInputFiles("#uploader-file", path);
  await c2.p.waitForFunction(() => document.querySelector("#paste-save").textContent.trim() === "Save to your texts" && !document.querySelector("#import-preview").hidden, null, { timeout: 120000 });
  const openMs = Date.now() - t1;
  const openLong = await c2.p.evaluate(() => Math.round(Math.max(0, ...window.__long)));
  const st = await sentState(c2.p);
  chk(st.once === false && /too long to type without saving it/.test(st.notice), "J. a text of that size is not offered Type once, and the page says why", st.notice);
  const t2 = Date.now();
  await c2.p.click("#paste-save");
  await c2.p.waitForSelector("#import-done:not([hidden])", { timeout: 180000 });
  const saveOpenMs = Date.now() - t2;
  const lastLong = await c2.p.evaluate(() => Math.round(Math.max(0, ...window.__long)));
  const id = /custom(?:%3A|:)(c_[a-z0-9]+)/.exec(await c2.p.getAttribute("#import-done-chapter", "href"))?.[1];
  const d = await docOf(c2.p, id);
  chk(d.length === 40 && d.every((c) => c.paragraphs.length === 500) && d[39].paragraphs[499].text.startsWith("C40 paragraph 499"), "J. it is saved whole, in 40 chapters of 500 parts");
  console.log(`  note  SPEED  open it on Add a text, to the preview: ${openMs} ms; Save to your texts to the done panel: ${saveOpenMs} ms; longest main-thread task ${openLong} ms opening and ${lastLong} ms over opening and saving`);
  chk(openMs < 60000 && saveOpenMs < 120000 && lastLong < 10000, "J. opening and saving it neither take long nor hold the page", `${openMs}, ${saveOpenMs}, ${lastLong}`);
  await c2.ctx.close();
}

/* ══ K. The guide ═════════════════════════════════════════════════ */
console.log("\n## K. The guide");
{
  const { ctx, p } = await open();
  await p.goto(B + "/guide/your-texts/", { waitUntil: "domcontentloaded" });
  const guide = (await p.evaluate(() => document.body.textContent)).replace(/\s+/g, " ").replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
  for (const sentence of [
    "Sending does not go through this site, which keeps no copy for anyone else and has no link to a text.",
    "send only a text you may share.",
    "The page shows its title, its length and its first lines, and saves nothing until you choose.",
    "Type once types it without saving it",
    "A text too long for that is saved first.",
    "A damaged file is refused, and the page says why.",
  ]) chk(guide.includes(sentence), `K. the guide says: ${sentence.slice(0, 70)}`);
  chk(/Send as a file, Remove|Export, Send as a file and Remove/.test(guide), "K. and lists Send as a file among what More holds");
  chk(!/copy a link to (this|your|a) text/i.test(guide), "K. and offers no link to a text");
  await ctx.close();
}

await b.close();
chk(errors.length === 0, "no console error or page error in any run", errors.slice(0, 3).join(" | "));
console.log(`\ntext-send: ${pass} passed, ${fail} failed${ACCOUNTS ? " (accounts build)" : ""}`);
process.exit(fail ? 1 : 0);
