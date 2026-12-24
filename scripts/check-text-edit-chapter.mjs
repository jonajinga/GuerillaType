#!/usr/bin/env node
/* Edit one chapter at a time (plans/your-texts.md, release 11c): a text of
   chapters is edited in the add page's box one chapter at a time, so a
   novel of 6.7 million characters, which the box cannot hold whole, can be
   edited. #edit-<id> edits the whole text as ever; #edit-<id>-chapter-<n>
   edits chapter n.

   Node half (no BASE_URL needed):
     A. The box of one chapter: its title is always on a first line (also
        "Full text" and "Opening"), and it fits.
     B. Reading it back: words above the first heading stay in the chapter
        under its old title, a deleted heading line does not rename the
        chapter, more headings make more chapters in order, a chapter named
        by the reader keeps its name.
     C. The words saved by a chapter are the words a whole-text edit with
        the same words saves, ids included, byte for byte, for prose and
        for verse, for a typo, an added paragraph, a split, a renamed
        chapter, a chapter called Full text or Opening, lines that start
        with # or a backslash, and a chapter whose lines are all indented.

   Browser half (BASE_URL), in both builds:
     D. The chooser: only for a text of two or more chapters in prose or
        verse; "The whole text" first; one option for each chapter, its
        number and title; labeled Edit and above the box; no kind control
        in chapter mode.
     E. The addresses: a chapter, the whole text, a chapter that is not
        there, a text of one chapter.
     F. A chapter edit changes that chapter's words and no other; the place
        and the typed marks of the other chapters stay exactly; a place in
        the edited chapter follows the carry's rule; the stored text is
        byte for byte the one a whole-text edit stores.
     G. A split makes two chapters, and the numbers of each chapter follow
        its title.
     H. Emptying the box asks whether to delete the chapter, then the text
        is one chapter shorter; declining keeps everything; a text of one
        chapter is refused as before.
     I. A text over the limit opens by chapter: no "The whole text", the
        status line, the chapter of the place; a chapter over the limit is
        refused in a sentence that names it, and the other chapters can
        still be edited.
     J. Changing the choice: straight on with nothing changed; with
        unsaved changes the page asks, declining puts the choice back, and
        the browser's own question is not asked as well.
     K. A text that changed since the page opened it (another tab) is not
        overwritten.
     L. 390 and 1440 px: nothing cut off, nothing sideways, no console
        error.
     M. A novel (about 6.5 million characters, 26 chapters): the time to
        open a chapter, the time to save it, the longest task on the page,
        and that only that chapter changed.
     N. The guide says what is true.

   Usage: node scripts/check-text-edit-chapter.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-text-edit-chapter.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { openText, clearTexts, seedTexts } from "./lib/texts-pages.mjs";
import { compose } from "../src/assets/js/engine/import-prep.js";
import { chaptersToBox, boxToChapters, fits, boxLength, EDIT_BOX_MAX } from "../src/assets/js/engine/text-box.js";
import { spliceChapter, chapterSig } from "../src/assets/js/engine/text-edit.js";
import { editUrl, editChapterUrl } from "../src/assets/js/pages/texts-shared.js";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
const eq = (a, b, n) => chk(JSON.stringify(a) === JSON.stringify(b), n, JSON.stringify(a) === JSON.stringify(b) ? "" : `got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err?.message ?? err}`);
  console.log("\nRUN ABORTED: the counts below are partial.");
  process.exit(1);
});

const PER_TEXT = 12000000;
const mk = (title, texts) => ({ title, paragraphs: texts.map((text, i) => ({ id: `p${i}`, text })) });
const paras = (tag, n) => Array.from({ length: n }, (_, i) => `${tag} paragraph ${i} has some plain words to type, and it ends here.`);
const verseParas = (tag, n) => Array.from({ length: n }, (_, i) => `${tag} line ${i} begins\n  and goes on, indented\n${tag} line ${i} ends here.`);
const TITLES = ["The Carpet-Bag", "The Counterpane", "Breakfast", "The Street", "Nantucket"];
const novel = (kind = "prose") => TITLES.map((t, c) => mk(t, (kind === "verse" ? verseParas : paras)(`C${c + 1}`, 6)));
const editWhole = (raw, kind, extra = {}) => compose({ raw, clean: true, edit: true, kind, perText: PER_TEXT, ...extra }).record.structure;
const editChap = (raw, kind, title) => compose({ raw, clean: true, edit: true, kind, perText: PER_TEXT, chapterTitle: title }).record.structure;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/* ══ A: the box of one chapter ════════════════════════════════════ */
console.log("\n## A. The box of one chapter");
{
  const full = [mk("Full text", ["one two three.", "four five six."])];
  eq(chaptersToBox(full), "one two three.\n\nfour five six.", "A. a text the site named Full text has no heading in its whole box, as before");
  eq(chaptersToBox(full, "prose", true), "## Full text\n\none two three.\n\nfour five six.", "A. the box of one chapter always has its title, also Full text");
  eq(chaptersToBox([mk("Opening", ["words here."])], "prose", true), "## Opening\n\nwords here.", "A. and Opening");
  chk(fits(full, 500, "prose", true) && fits([mk("Opening", ["x y."])], 500, "prose", true) && fits([mk("The Street", ["a b."])], 500, "prose", true), "A. each of them fits");
  chk(!fits([mk("The Street", ["two\nlines"])], 500, "prose", true), "A. a paragraph with a line break inside still does not");
  eq(editChapterUrl("c_abc123", 3), "/texts/add/#edit-c_abc123-chapter-3", "A. editChapterUrl names the chapter, counted from 1");
  chk(editUrl("c_abc123") === "/texts/add/#edit-c_abc123", "A. editUrl is as it was");
}

/* ══ B: reading it back ═══════════════════════════════════════════ */
console.log("\n## B. Reading the box of a chapter back");
{
  const t = (text, title = "The Street", kind = "prose") => boxToChapters(text, 500, kind, title).map((c) => [c.title, c.paragraphs]);
  eq(t("## The Street\n\nfirst.\n\nsecond."), [["The Street", ["first.", "second."]]], "B. a box with its heading is that chapter");
  eq(t("first.\n\nsecond."), [["The Street", ["first.", "second."]]], "B. the heading line deleted: the chapter keeps its title, it is not Full text");
  eq(t("above.\n\n## Later\n\nbelow."), [["The Street", ["above."]], ["Later", ["below."]]], "B. words above the first heading stay under the old title, and the heading starts the next chapter");
  eq(t("## One\n\na.\n\n## Two\n\nb.\n\n## Three\n\nc."), [["One", ["a."]], ["Two", ["b."]], ["Three", ["c."]]], "B. more headings make more chapters, in order");
  eq(t("## Opening\n\nwords."), [["Opening", ["words."]]], "B. a chapter the reader titled Opening is not renamed Full text");
  eq(t("## Full text\n\nwords."), [["Full text", ["words."]]], "B. and one titled Full text keeps it");
  eq(t("words.", "Full text"), [["Full text", ["words."]]], "B. a chapter that had the site's name keeps it when its heading goes");
  eq(t("## Gone\n\n"), [], "B. a heading with no words is no chapter, as the import leaves one out");
  eq(t(""), [], "B. an empty box is no chapter");
  eq(t("# not a title\n\nwords.".replace("# not", "\\# not")), [["The Street", ["# not a title", "words."]]], "B. escaped words keep their # and their chapter");
  eq(boxToChapters("words.\n\nmore.", 500, "prose").map((c) => c.title), ["Full text"], "B. the whole box, with no first title, is read as ever");
}

/* ══ C: byte for byte ═════════════════════════════════════════════ */
console.log("\n## C. A chapter's save stores the words a whole-text edit stores");
{
  const cases = [];
  for (const kind of ["prose", "verse"]) {
    const base = editWhole(chaptersToBox(novel(kind), kind), kind);
    chk(same(base, novel(kind)), `C. ${kind}: the text to start from is stored as the box reads it`);
    const heading = (i) => chaptersToBox([base[i]], kind, true);
    const lines = (i) => heading(i).split("\n\n");
    const edit = (i, fn) => fn(heading(i));
    cases.push([kind, "a typo fixed", 2, edit(2, (b) => b.replace(/C3 (paragraph|line) 1/, "C3 typo 1"))]);
    cases.push([kind, "a paragraph added at the end", 2, heading(2) + "\n\nA new paragraph goes here at the end."]);
    cases.push([kind, "a paragraph removed from the start", 2, lines(2).filter((_, j) => j !== 1).join("\n\n")]);
    cases.push([kind, "a split by a second heading", 2, lines(2).slice(0, 3).join("\n\n") + "\n\n## The Second Half\n\n" + lines(2).slice(3).join("\n\n")]);
    cases.push([kind, "three headings", 1, lines(1).slice(0, 2).join("\n\n") + "\n\n## Two\n\nmid words here.\n\n## Three\n\nlast words here."]);
    cases.push([kind, "the chapter renamed", 3, heading(3).replace("## The Street", "## The Avenue")]);
    cases.push([kind, "the first chapter", 0, heading(0) + "\n\nMore at the end."]);
    cases.push([kind, "the last chapter", 4, edit(4, (b) => b.replace(/C5 (paragraph|line) 5/, "C5 typo 5"))]);
    cases.push([kind, "words starting with # and a backslash", 2, heading(2) + "\n\n\\# a hash first, then words.\n\n\\\\ a backslash first."]);
  }
  for (const [kind, name, i, box] of cases) {
    const base = editWhole(chaptersToBox(novel(kind), kind), kind);
    const byChapter = spliceChapter(base, i, editChap(box, kind, base[i].title));
    const raw = base.map((c, j) => (j === i ? box : chaptersToBox([c], kind, true))).join("\n\n");
    const byWhole = editWhole(raw, kind);
    chk(same(byChapter, byWhole), `C. ${kind}, ${name}: the chapter's save is the whole-text edit's, ids included`, `${byChapter.length} chapters`);
    chk(byChapter.every((c, j) => (j < i ? same(c, base[j]) : true)) && same(byChapter.slice(0, i), base.slice(0, i)), `C. ${kind}, ${name}: the chapters before it are exactly as they were`);
  }
  {
    /* The heading line deleted: the words are the chapter, under its title. */
    const base = editWhole(chaptersToBox(novel("prose"), "prose"), "prose");
    const box = chaptersToBox([base[2]], "prose", true).replace(/^## .*\n\n/, "");
    const out = spliceChapter(base, 2, editChap(box, "prose", base[2].title));
    chk(same(out, base), "C. prose, the heading line deleted: nothing changes, the chapter is still Breakfast");
    const gone = spliceChapter(base, 2, editChap("", "prose", base[2].title));
    eq(gone.length, 4, "C. an emptied chapter leaves four");
    eq(gone.map((c) => c.title), TITLES.filter((_, j) => j !== 2), "C. and the others in order");
    chk(same(gone, editWhole(base.filter((_, j) => j !== 2).map((c) => chaptersToBox([c], "prose", true)).join("\n\n"), "prose")), "C. and they are what the whole-text edit without it stores");
  }
  {
    /* Chapters called Full text and Opening among others. */
    const odd = editWhole("## Full text\n\nfirst words.\n\n## Opening\n\nsecond words.\n\n## Last\n\nthird words.", "prose");
    eq(odd.map((c) => c.title), ["Full text", "Opening", "Last"], "C. a text with chapters called Full text and Opening keeps both");
    for (const i of [0, 1]) {
      const box = chaptersToBox([odd[i]], "prose", true) + "\n\nand one more.";
      const out = spliceChapter(odd, i, editChap(box, "prose", odd[i].title));
      const raw = odd.map((c, j) => (j === i ? box : chaptersToBox([c], "prose", true))).join("\n\n");
      chk(same(out, editWhole(raw, "prose")), `C. the chapter called ${odd[i].title} edits to what a whole-text edit stores`);
    }
  }
  {
    /* A chapter whose lines are all indented, among others that are not. */
    const v = [mk("One", ["flush line\n  indented line"]), mk("Two", ["  all indented\n    more indented"])];
    const base = editWhole(chaptersToBox(v, "verse"), "verse");
    /* Its box with the title line deleted: every line is indented. */
    const box = chaptersToBox([base[1]], "verse", true).replace(/^## .*\n\n/, "") + "\n\n  and another, indented.";
    const out = spliceChapter(base, 1, editChap(box, "verse", "Two"));
    const raw = [chaptersToBox([base[0]], "verse", true), "## Two\n\n" + box].join("\n\n");
    chk(same(out, editWhole(raw, "verse")) && out[1].paragraphs[0].text.startsWith("  all indented"), "C. a verse chapter whose lines are all indented keeps its indentation, as a whole-text edit keeps it");
  }
  {
    const sig = chapterSig(novel()[2]);
    eq(sig, { title: "Breakfast", paragraphs: 6, length: novel()[2].paragraphs.reduce((n, p) => n + p.text.length, 0) }, "C. a chapter's signature is its title, paragraphs and length");
  }
}

const B = process.env.BASE_URL;
if (!B) {
  console.log(`\ntext-edit-chapter: ${pass} passed, ${fail} failed (node half; set BASE_URL for the browser half)`);
  process.exit(fail ? 1 : 0);
}
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";

/* ══ the browser half ═════════════════════════════════════════════ */
const b = await chromium.launch();
const errors = [];
const open = async ({ width = 1366, height = 900 } = {}) => {
  const ctx = await b.newContext({ viewport: { width, height }, serviceWorkers: "block" });
  await ctx.addInitScript(() => {
    window.__long = [];
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push(e.duration); }).observe({ type: "longtask", buffered: true }); } catch {}
    /* The longest task of the page that is left, kept for the next. */
    addEventListener("pagehide", () => { try { sessionStorage.setItem("__longprev", String(Math.max(Number(sessionStorage.getItem("__longprev")) || 0, ...window.__long))); } catch {} });
  });
  const p = await ctx.newPage();
  const dialogs = [];
  p.on("dialog", (d) => { dialogs.push(d.type()); (d.type() === "beforeunload" ? d.accept() : d.dismiss()).catch(() => {}); });
  p.on("pageerror", (e) => { errors.push(String(e).slice(0, 200)); console.log("  PAGEERROR:", String(e).slice(0, 200)); });
  /* The check goes to about:blank between texts. A tab icon still on its
     way is then asked for by the blank page, and refused. */
  const tabIcon = (m) => /\/assets\/img\/gt-icon-\d+\.png/.test(m.location().url || "") || /gt-icon-\d+\.png\?v=\d+' from origin 'null'/.test(m.text());
  p.on("console", (m) => { if (m.type() === "error" && !tabIcon(m)) { errors.push(m.text().slice(0, 200)); console.log("  CONSOLE:", m.text().slice(0, 200)); } });
  await p.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
  await clearTexts(p);
  await p.reload({ waitUntil: "domcontentloaded" });
  return { ctx, p, dialogs };
};
const text = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); return e ? e.textContent.replace(/\s+/g, " ").trim() : null; }, sel);
const status = (p) => text(p, "#import-status-text");
const boxOf = (p) => p.inputValue("#paste-text");
const toastText = (p) => p.evaluate(() => { const e = document.querySelector("#toast .toast__text"); return e ? e.textContent : ""; });
const waitToast = (p, re) => p.waitForFunction((src) => { const e = document.querySelector("#toast .toast__text"); return !!e && new RegExp(src).test(e.textContent); }, re.source, { timeout: 8000 }).then(() => true, () => false);
const docOf = (p, id) => p.evaluate(async (id) => { const db = await import("/assets/js/engine/texts-db.js"); return db.getDoc(id); }, id);
const recOf = (p, id) => p.evaluate((id) => (JSON.parse(localStorage.getItem("tt:custom-texts") || "[]").find((x) => x.id === id) || null), id);
const profileOf = (p) => p.evaluate(async () => { const { getActive } = await import("/assets/js/profiles.js"); return JSON.parse(JSON.stringify(getActive())); });
const sideways = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const asSeed = (id, title, chapters, extra = {}) => ({ id, title, chapters: chapters.map((c) => ({ title: c.title, paragraphs: c.paragraphs.map((q) => q.text) })), ...extra });
const optionsOf = (p) => p.evaluate(() => [...document.querySelectorAll("#edit-chapter option")].map((o) => o.textContent));
const shown = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); return !!e && !e.hidden && e.getClientRects().length > 0; }, sel);
/* Open an edit address as the page does, and wait until it is ready: the box holds words, or the page has refused. */
const openAt = async (p, hash, { waitBox = true } = {}) => {
  await p.goto("about:blank");
  await p.goto(`${B}/texts/add/${hash}`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector('#uploader[data-ready="true"]', { state: "attached", timeout: 60000 });
  if (waitBox) await p.waitForFunction(() => document.querySelector("#paste-text")?.value.length > 0 && !document.querySelector("#paste-text").disabled, null, { timeout: 60000 });
};
const save = async (p, id) => {
  await p.click("#paste-save");
  await p.waitForURL(`**/texts/text/#${id}`, { timeout: 90000 });
  await p.waitForSelector("#tp-body:not([hidden])", { timeout: 30000 });
};
/* Texts made inside the page, so a big one is not sent through the wire. specs: [{ id, title, chapters: [{ title, paras, len }], kind }] */
const seedMade = (p, specs) => p.evaluate(async (specs) => {
  const db = await import("/assets/js/engine/texts-db.js");
  const key = "tt:custom-texts";
  const list = JSON.parse(localStorage.getItem(key) || "[]");
  const words = "the harbor was quiet and the long boats lay along the stone quay while gulls turned over the grey water and nobody spoke".split(" ");
  for (const s of specs) {
    const chapters = s.chapters.map((c, ci) => ({
      title: c.title,
      paragraphs: Array.from({ length: c.paras }, (_, i) => {
        let t = `Chapter ${ci + 1} paragraph ${i}:`;
        for (let k = i + ci; t.length < c.len - 12; k++) t += " " + words[k % words.length];
        return { id: `p${i}`, text: t + "." };
      }),
    }));
    const bytes = chapters.reduce((n, c) => n + c.paragraphs.reduce((m, q) => m + q.text.length, 0), 0);
    const segs = chapters.reduce((n, c) => n + c.paragraphs.length, 0);
    const rec = { id: s.id, title: s.title, createdAt: new Date().toISOString(), bytes: bytes + 2 * (segs - 1), words: Math.round(bytes / 6), segCount: segs, chapCount: chapters.length, meta: null, v: 2, ...(s.kind ? { kind: s.kind } : {}) };
    await db.putText(s.id, chapters, rec);
    list.unshift(rec);
  }
  localStorage.setItem(key, JSON.stringify(list));
}, specs);
const profileSeed = (p, id, { typed = {}, lastChapter = 0, textCh = {} } = {}) => p.evaluate(async ({ id, typed, lastChapter, textCh }) => {
  const { updateActive } = await import("/assets/js/profiles.js");
  updateActive((x) => {
    x.bookProgress = { ...(x.bookProgress || {}), ["custom:" + id]: { typed, lastChapter, lastPage: 0 } };
    x.textCh = { ...(x.textCh || {}) };
    for (const [k, v] of Object.entries(textCh)) x.textCh[`${id}#${k}`] = v;
    return x;
  });
}, { id, typed, lastChapter, textCh });
const mark = (n) => ({ wpm: 40 + n, acc: 97, at: "2026-12-10T09:00:00.000Z" });
const ch = (n) => ({ n: 1 + n, ms: 60000, ws: 40 + n, as: 97, d1: 1 });

const NOVEL = { id: "c_novel1", title: "Moby Dick", chapters: novel() };
const VERSE = { id: "c_verse1", title: "Poems", chapters: novel("verse"), kind: "verse" };
const ONE = { id: "c_one1", title: "One Chapter", chapters: [mk("Full text", paras("Solo", 5))] };
const CODE = { id: "c_code1", title: "Some Code", chapters: [mk("Full text", ["const a = 1;\nconst b = 2;", "function f() {\n  return a;\n}"])], kind: "code" };
const LIST = { id: "c_list1", title: "A List", chapters: [mk("Full text", ["one", "two", "three"])], kind: "list" };
const seedAll = (p, extra = []) => seedTexts(p, [NOVEL, VERSE, ONE, CODE, LIST, ...extra].map((t) => asSeed(t.id, t.title, t.chapters, t.kind ? { kind: t.kind } : {})));

/* ══ D: the chooser ═══════════════════════════════════════════════ */
console.log("\n## D. The chooser");
{
  const { ctx, p } = await open();
  await seedAll(p);
  /* The choice is drawn where it is needed: a text of two or more chapters over 200,000 characters, or a chapter address. */
  const mid = (id, paras) => ({ id, title: "Mid " + id, chapters: TITLES.map((t) => ({ title: t, paras, len: 400 })) });
  const OVER = mid("c_over1", 104), UNDER = mid("c_under1", 99);
  await seedMade(p, [OVER, UNDER]);
  const lens = [(await recOf(p, OVER.id)).bytes, (await recOf(p, UNDER.id)).bytes];
  chk(lens[0] > 200000 && lens[1] < 200000, "D. one text is just over 200,000 characters and one just under", lens.join(" and "));
  await openAt(p, `#edit-${OVER.id}`);
  chk(await shown(p, "#edit-which"), "D. a text just over the threshold, of five chapters, has the chooser");
  eq(await text(p, 'label[for="edit-chapter"]'), "Edit", "D. it is labeled Edit");
  eq(await optionsOf(p), ["The whole text", ...TITLES.map((t, i) => `${i + 1}. ${t}`)], "D. The whole text first, then each chapter by number and title");
  eq(await p.inputValue("#edit-chapter"), "0", "D. at #edit-<id> it stands on the whole text");
  chk(await p.evaluate(() => { const a = document.querySelector("#edit-which").getBoundingClientRect(), z = document.querySelector("#paste-text").getBoundingClientRect(); return a.bottom <= z.top; }), "D. and sits above the box");
  chk((await boxOf(p)).startsWith("## The Carpet-Bag\n\nChapter 1 paragraph 0:"), "D. the whole text's box holds every chapter");
  await openAt(p, `#edit-${UNDER.id}`);
  chk(!(await shown(p, "#edit-which")), "D. a text just under the threshold has no chooser at #edit-<id>");
  await openAt(p, `#edit-${NOVEL.id}`);
  chk(!(await shown(p, "#edit-which")), "D. a short text of five chapters has no chooser at #edit-<id>");
  eq(await boxOf(p), chaptersToBox(NOVEL.chapters), "D. and its box is the whole text, as it was");
  eq(await text(p, ".uploader__label"), "The text", "D. called The text");
  await openAt(p, `#edit-${NOVEL.id}-chapter-3`);
  chk(await shown(p, "#edit-which"), "D. the same short text at a chapter address has the chooser");
  eq((await optionsOf(p))[0], "The whole text", "D. with The whole text first, since it fits");
  eq(await p.inputValue("#edit-chapter"), "3", "D. standing on the chapter");
  await openAt(p, `#edit-${NOVEL.id}`);
  await p.waitForSelector("#import-preview:not([hidden])", { timeout: 60000 });
  chk(await p.evaluate(() => !document.querySelector("#preview-kind-host").hidden && !!document.querySelector("#preview-kind-host button")), "D. the kind control is there for the whole text");
  await openAt(p, `#edit-${NOVEL.id}-chapter-2`);
  await p.waitForSelector("#import-preview:not([hidden])", { timeout: 60000 });
  chk(await p.evaluate(() => document.querySelector("#preview-kind-host").hidden), "D. and is not offered for a chapter");
  await openAt(p, `#edit-${VERSE.id}-chapter-1`);
  chk(await shown(p, "#edit-which") && (await optionsOf(p)).length === 6, "D. a text of verse has the chooser too, at a chapter address");
  for (const t of [ONE, CODE, LIST]) {
    await openAt(p, `#edit-${t.id}`);
    chk(!(await shown(p, "#edit-which")), `D. ${t.title}: no chooser`);
    eq(await boxOf(p), chaptersToBox(t.chapters, t.kind || "prose"), `D. ${t.title}: the box is as it was`);
  }
  await ctx.close();
}

/* ══ E: the addresses ═════════════════════════════════════════════ */
console.log("\n## E. The addresses");
{
  const { ctx, p } = await open();
  await seedAll(p);
  await openAt(p, `#edit-${NOVEL.id}-chapter-3`);
  eq(await boxOf(p), chaptersToBox([NOVEL.chapters[2]], "prose", true), "E. #edit-<id>-chapter-3 holds chapter 3, its title on the first line");
  chk((await boxOf(p)).startsWith("## Breakfast\n\n"), "E. the title line starts with ##");
  eq(await p.inputValue("#edit-chapter"), "3", "E. the chooser stands on it");
  eq(await text(p, ".uploader__label"), "The chapter", "E. the box is called The chapter");
  const hint = await text(p, "#uploader-hint");
  chk(/one chapter of the text/.test(hint) && /first line starting with ##/.test(hint) && /another ## line splits it into two chapters/.test(hint), "E. the hint says it is one chapter, the first ## line is its title, and another splits it", hint);
  eq(await p.inputValue("#paste-title"), NOVEL.title, "E. the title field still holds the text's title");
  await openAt(p, `#edit-${NOVEL.id}-chapter-1`);
  chk((await boxOf(p)).startsWith("## The Carpet-Bag\n\n"), "E. chapter 1 is the first");
  await openAt(p, `#edit-${NOVEL.id}-chapter-5`);
  chk((await boxOf(p)).startsWith("## Nantucket\n\n"), "E. chapter 5 is the last");
  await openAt(p, `#edit-${NOVEL.id}-chapter-9`);
  eq(await boxOf(p), chaptersToBox(NOVEL.chapters), "E. a chapter that is not there falls back to the whole text when it fits");
  chk(!(await shown(p, "#edit-which")), "E. and, the text being short, there is no chooser");
  await openAt(p, `#edit-${NOVEL.id}-chapter-0`);
  eq(await boxOf(p), chaptersToBox(NOVEL.chapters), "E. chapter 0 is no chapter");
  await openAt(p, `#edit-${ONE.id}-chapter-1`);
  eq(await boxOf(p), chaptersToBox(ONE.chapters), "E. a text of one chapter opens whole at a chapter address");
  await openAt(p, `#edit-${CODE.id}-chapter-1`);
  eq(await boxOf(p), chaptersToBox(CODE.chapters, "code"), "E. so does code");
  await ctx.close();
}

/* ══ F: a chapter edit changes that chapter ═══════════════════════ */
console.log("\n## F. A chapter edit changes that chapter and no other");
{
  const { ctx, p } = await open();
  const A = { ...NOVEL, id: "c_chapa", title: "By chapter" };
  const W = { ...NOVEL, id: "c_chapw", title: "By whole" };
  await seedTexts(p, [asSeed(A.id, A.title, A.chapters), asSeed(W.id, W.title, W.chapters)]);
  const typed = {};
  for (const k of ["0:p0", "0:p1", "1:p2", "2:p0", "2:p1", "2:p2", "2:p5", "3:p0", "3:p4", "4:p3"]) typed[k] = mark(k.length);
  const textCh = { 0: ch(0), 1: ch(1), 2: ch(2), 3: ch(3), 4: ch(4) };
  for (const id of [A.id, W.id]) await profileSeed(p, id, { typed, lastChapter: 2, textCh });
  const before = await docOf(p, A.id);
  const recBefore = await recOf(p, A.id);
  const profBefore = await profileOf(p);
  await openAt(p, `#edit-${A.id}-chapter-3`);
  const box0 = await boxOf(p);
  const box1 = box0.replace("C3 paragraph 1 has", "C3 paragraf 1 has") + "\n\nA new last paragraph is typed here.";
  await p.fill("#paste-text", box1);
  const rec0 = Date.now();
  await save(p, A.id);
  chk(await waitToast(p, /^Saved\./), "F. it goes to the text's page and says Saved.", await toastText(p));
  const after = await docOf(p, A.id);
  eq(after.map((c) => c.title), TITLES, "F. the chapters are the same chapters");
  for (const i of [0, 1, 3, 4]) chk(JSON.stringify(after[i]) === JSON.stringify(before[i]), `F. chapter ${i + 1}, which was not edited, is exactly as it was`);
  eq(after[2].paragraphs.length, 7, "F. chapter 3 has its new paragraph");
  eq(after[2].paragraphs.map((q) => q.id), ["p0", "p1", "p2", "p3", "p4", "p5", "p6"], "F. its paragraphs are numbered p0 to p6");
  chk(after[2].paragraphs[1].text.includes("paragraf 1") && after[2].paragraphs[6].text === "A new last paragraph is typed here.", "F. its words are the edited words");
  const rec = await recOf(p, A.id);
  eq([rec.chapCount, rec.segCount, rec.id, rec.title, rec.bytes > recBefore.bytes, !!rec.wordsAt], [5, recBefore.segCount + 1, A.id, A.title, true, true], "F. the record: five chapters, one paragraph more, the same id and title, longer, words marked changed");
  /* The place. */
  const prof = await profileOf(p);
  const bp = prof.bookProgress["custom:" + A.id], bp0 = profBefore.bookProgress["custom:" + A.id];
  const keys = Object.keys(bp.typed).sort();
  for (const k of Object.keys(bp0.typed)) {
    const [c, q] = k.split(":");
    if (c !== "2") eq(bp.typed[k], bp0.typed[k], `F. the mark ${k}, in a chapter not edited, is exactly as it was`);
  }
  chk(!keys.some((k) => !(k in bp0.typed) && !k.startsWith("2:")), "F. no mark appeared outside the edited chapter");
  chk(keys.includes("2:p0") && !keys.includes("2:p1") && keys.includes("2:p2") && keys.includes("2:p5"), "F. in the edited chapter, the paragraph that changed is untyped again and the others keep their marks", keys.filter((k) => k.startsWith("2:")).join(" "));
  eq([bp.lastChapter, bp.lastPage], [4, 0], "F. the place is the paragraph after the last one typed, which is in the fifth chapter, as the carry's rule makes it");
  for (const i of [0, 1, 2, 3, 4]) chk(prof.textCh[`${A.id}#${i}`] && JSON.stringify(prof.textCh[`${A.id}#${i}`]) === JSON.stringify(profBefore.textCh[`${A.id}#${i}`]), `F. the numbers of chapter ${i + 1} are as they were`);
  /* A whole-text edit with the same words. */
  await openAt(p, `#edit-${W.id}`);
  const whole0 = await boxOf(p);
  const whole1 = whole0.replace("C3 paragraph 1 has", "C3 paragraf 1 has").replace("## The Street", "A new last paragraph is typed here.\n\n## The Street");
  await p.fill("#paste-text", whole1);
  await save(p, W.id);
  const viaWhole = await docOf(p, W.id);
  chk(JSON.stringify(viaWhole) === JSON.stringify(after), "F. the stored text is byte for byte what a whole-text edit with the same words stores");
  const profW = await profileOf(p);
  eq(profW.bookProgress["custom:" + W.id], profW.bookProgress["custom:" + A.id], "F. and the place is the place the whole-text edit leaves");
  console.log(`  note  a chapter edit, from Save to the text's page: ${Date.now() - rec0} ms including the first page's wait`);
  /* A place inside the edited chapter. */
  const P = { ...NOVEL, id: "c_chapp", title: "Place inside" };
  await seedTexts(p, [asSeed(P.id, P.title, P.chapters)]);
  await profileSeed(p, P.id, { typed: { "2:p0": mark(1), "2:p1": mark(2), "2:p2": mark(3), "3:p0": mark(4) }, lastChapter: 2 });
  await openAt(p, `#edit-${P.id}-chapter-3`);
  const bx = await boxOf(p);
  await p.fill("#paste-text", bx.replace("## Breakfast\n\n", "## Breakfast\n\nA paragraph put in before the place.\n\n"));
  await save(p, P.id);
  const profP = await profileOf(p);
  const bpP = profP.bookProgress["custom:" + P.id];
  chk(["2:p1", "2:p2", "2:p3", "3:p0"].every((k) => k in bpP.typed) && !("2:p0" in bpP.typed), "F. a paragraph put in before the place shifts the marks after it by one, in that chapter only", Object.keys(bpP.typed).sort().join(" "));
  eq(bpP.lastChapter, 3, "F. and the place is after the last paragraph typed, in the fourth chapter, as the carry's rule makes it");
  await ctx.close();
}

/* ══ G: a split ═══════════════════════════════════════════════════ */
console.log("\n## G. A split makes two chapters");
{
  const { ctx, p } = await open();
  const S = { ...NOVEL, id: "c_split1", title: "Split me" };
  await seedTexts(p, [asSeed(S.id, S.title, S.chapters)]);
  await profileSeed(p, S.id, { typed: { "0:p0": mark(1), "2:p0": mark(2), "3:p1": mark(3), "4:p2": mark(4) }, lastChapter: 3, textCh: { 0: ch(0), 2: ch(2), 3: ch(3), 4: ch(4) } });
  await openAt(p, `#edit-${S.id}-chapter-3`);
  const parts = (await boxOf(p)).split("\n\n");
  await p.fill("#paste-text", parts.slice(0, 4).join("\n\n") + "\n\n## Lunch\n\n" + parts.slice(4).join("\n\n"));
  await save(p, S.id);
  const doc = await docOf(p, S.id);
  eq(doc.map((c) => c.title), ["The Carpet-Bag", "The Counterpane", "Breakfast", "Lunch", "The Street", "Nantucket"], "G. the chapter is two, in its place, the second named by its heading");
  eq(doc[2].paragraphs.length + doc[3].paragraphs.length, 6, "G. and their paragraphs are the six it had");
  eq(doc[3].paragraphs.map((q) => q.id), ["p0", "p1", "p2"], "G. each chapter's paragraphs are numbered from p0");
  const prof = await profileOf(p);
  const bp = prof.bookProgress["custom:" + S.id];
  chk("4:p1" in bp.typed && "5:p2" in bp.typed && "0:p0" in bp.typed, "G. the marks of the chapters after it moved with their chapters", Object.keys(bp.typed).sort().join(" "));
  eq(bp.lastChapter, 5, "G. and the place is in Nantucket, which moved from the fifth place to the sixth with its mark");
  const keys = Object.keys(prof.textCh).filter((k) => k.startsWith(S.id + "#")).sort();
  eq(keys, [`${S.id}#0`, `${S.id}#2`, `${S.id}#4`, `${S.id}#5`], "G. the numbers of each chapter follow its title: The Street's moved from 3 to 4, Nantucket's from 4 to 5");
  eq(prof.textCh[`${S.id}#4`], ch(3), "G. and are its own");
  await ctx.close();
}

/* ══ H: delete a chapter ══════════════════════════════════════════ */
console.log("\n## H. Emptying the box deletes the chapter");
{
  const { ctx, p } = await open();
  const D = { ...NOVEL, id: "c_del1", title: "Delete one" };
  await seedTexts(p, [asSeed(D.id, D.title, D.chapters), asSeed(ONE.id, ONE.title, ONE.chapters)]);
  await profileSeed(p, D.id, { typed: { "0:p0": mark(1), "2:p0": mark(2), "3:p1": mark(3) }, lastChapter: 3, textCh: { 0: ch(0), 2: ch(2), 3: ch(3) } });
  const before = await docOf(p, D.id);
  await openAt(p, `#edit-${D.id}-chapter-3`);
  await p.fill("#paste-text", "");
  await p.click("#paste-save");
  await p.waitForSelector("#confirm-modal[open]", { timeout: 10000 });
  const q = await p.evaluate(() => ({ title: document.querySelector("#confirm-modal [data-title]").textContent, message: document.querySelector("#confirm-modal [data-message]").textContent, ok: document.querySelector("#confirm-modal [data-ok]").textContent }));
  chk(/Delete chapter 3\?/.test(q.title) && /Breakfast/.test(q.message) && /gone for good/.test(q.message) && /rest of the text is kept/.test(q.message) && q.ok === "Delete chapter", "H. it asks, naming the chapter and what is lost and what is kept", JSON.stringify(q));
  await p.click("#confirm-modal [data-cancel]");
  await p.waitForTimeout(300);
  chk(page_url(p).includes("/texts/add/") && JSON.stringify(await docOf(p, D.id)) === JSON.stringify(before), "H. declining keeps the page and the text");
  chk(!(await p.evaluate(() => document.querySelector("#paste-save").disabled)), "H. and the save button works again");
  await p.click("#paste-save");
  await p.waitForSelector("#confirm-modal[open]", { timeout: 10000 });
  await p.fill("#confirm-modal-typed", "delete"); /* deleting a chapter asks for the word (typed-confirm) */
  await p.click("#confirm-modal [data-ok]");
  await p.waitForURL(`**/texts/text/#${D.id}`, { timeout: 30000 });
  await p.waitForSelector("#tp-body:not([hidden])", { timeout: 15000 });
  const after = await docOf(p, D.id);
  eq(after.map((c) => c.title), ["The Carpet-Bag", "The Counterpane", "The Street", "Nantucket"], "H. the text is one chapter shorter, the others in order");
  chk([0, 1].every((i) => JSON.stringify(after[i]) === JSON.stringify(before[i])) && JSON.stringify(after[2]) === JSON.stringify(before[3]) && JSON.stringify(after[3]) === JSON.stringify(before[4]), "H. and they are exactly as they were");
  chk(await waitToast(p, /^Saved\./), "H. it says Saved.");
  eq((await recOf(p, D.id)).chapCount, 4, "H. the record says four chapters");
  const prof = await profileOf(p);
  const bp = prof.bookProgress["custom:" + D.id];
  chk("0:p0" in bp.typed && "2:p1" in bp.typed && !Object.keys(bp.typed).some((k) => k.startsWith("1:")) && bp.lastChapter === 2, "H. the marks of the chapters after it moved up one, and the place is the same chapter", Object.keys(bp.typed).sort().join(" ") + " last " + bp.lastChapter);
  eq(Object.keys(prof.textCh).filter((k) => k.startsWith(D.id + "#")).sort(), [`${D.id}#0`, `${D.id}#2`], "H. the deleted chapter's numbers went with it, The Street's followed it");
  /* Only the heading left. */
  await openAt(p, `#edit-${D.id}-chapter-2`);
  await p.fill("#paste-text", "## The Counterpane\n\n");
  await p.click("#paste-save");
  await p.waitForSelector("#confirm-modal[open]", { timeout: 10000 });
  chk(true, "H. a box with only the title left asks the same");
  await p.click("#confirm-modal [data-cancel]");
  /* A text of one chapter. */
  await openAt(p, `#edit-${ONE.id}`);
  await p.fill("#paste-text", "");
  await p.click("#paste-save");
  await p.waitForTimeout(500);
  chk(/A text needs words\. Type or paste some, or choose Cancel\./.test(await status(p)) && !(await p.$("#confirm-modal[open]")), "H. a text of one chapter is refused as before, and nothing is asked", await status(p));
  /* Two chapters, down to one, then it is refused. */
  const T = { id: "c_two12", title: "Two", chapters: [mk("A", paras("Aa", 2)), mk("B", paras("Bb", 2))] };
  await seedTexts(p, [asSeed(T.id, T.title, T.chapters)]);
  await openAt(p, `#edit-${T.id}-chapter-2`);
  await p.fill("#paste-text", "");
  await p.click("#paste-save");
  await p.waitForSelector("#confirm-modal[open]", { timeout: 10000 });
  await p.fill("#confirm-modal-typed", "delete"); /* deleting a chapter asks for the word (typed-confirm) */
  await p.click("#confirm-modal [data-ok]");
  await p.waitForURL(`**/texts/text/#${T.id}`, { timeout: 30000 });
  eq((await docOf(p, T.id)).map((c) => c.title), ["A"], "H. two chapters become one");
  await openAt(p, `#edit-${T.id}`);
  chk(!(await shown(p, "#edit-which")), "H. and a text left with one chapter has no chooser");
  await ctx.close();
}
function page_url(p) { return p.url(); }

/* ══ I: a text over the limit ═════════════════════════════════════ */
console.log("\n## I. A text over the limit is edited by chapter");
{
  const { ctx, p } = await open();
  const BIG = { id: "c_big1", title: "Too big whole", chapters: Array.from({ length: 6 }, (_, i) => ({ title: `Part ${i + 1}: ${["Dawn", "Noon", "Dusk", "Night", "Storm", "Calm"][i]}`, paras: 450, len: 400 })) };
  const HUGE = { id: "c_huge1", title: "One huge chapter", chapters: [{ title: "Short one", paras: 20, len: 300 }, { title: "The Enormous Chapter", paras: 2700, len: 400 }, { title: "Short two", paras: 20, len: 300 }] };
  await seedMade(p, [BIG, HUGE]);
  chk((await recOf(p, BIG.id)).bytes > EDIT_BOX_MAX && (await recOf(p, HUGE.id)).bytes > EDIT_BOX_MAX, "I. both texts are over a million characters");
  await openAt(p, `#edit-${BIG.id}`);
  const opts = await optionsOf(p);
  chk(opts[0] === "1. Part 1: Dawn" && opts.length === 6 && !opts.includes("The whole text"), "I. no The whole text, six chapters", opts.join(" | "));
  await p.waitForFunction(() => /too long for the box whole, so it is edited one chapter at a time/.test(document.querySelector("#import-status-text").textContent), null, { timeout: 30000 }).catch(() => {});
  chk(/too long for the box whole, so it is edited one chapter at a time/.test(await status(p)), "I. the status line says why", await status(p));
  chk((await boxOf(p)).startsWith("## Part 1: Dawn\n\n"), "I. with no place, it opens at the first chapter");
  chk(p.url().endsWith(`#edit-${BIG.id}-chapter-1`), "I. and the address names it, so a reload stays there");
  /* With a place. */
  await profileSeed(p, BIG.id, { typed: { "3:p0": mark(1) }, lastChapter: 3 });
  await openAt(p, `#edit-${BIG.id}`);
  chk((await boxOf(p)).startsWith("## Part 4: Night\n\n") && (await p.inputValue("#edit-chapter")) === "4", "I. with a place in the fourth chapter, it opens there");
  await openAt(p, `#edit-${BIG.id}-chapter-2`);
  await p.waitForFunction(() => /too long for the box whole/.test(document.querySelector("#import-status-text").textContent), null, { timeout: 30000 }).catch(() => {});
  chk((await boxOf(p)).startsWith("## Part 2: Noon\n\n") && /too long for the box whole/.test(await status(p)), "I. a chapter address opens that chapter, with the same line");
  await openAt(p, `#edit-${BIG.id}-chapter-99`);
  chk((await boxOf(p)).startsWith("## Part 4: Night\n\n"), "I. a chapter that is not there opens the chapter of the place");
  /* Saving a chapter of a text too long for the box whole. */
  const bigBefore = await docOf(p, BIG.id);
  await openAt(p, `#edit-${BIG.id}-chapter-6`);
  await p.fill("#paste-text", (await boxOf(p)).replace("Chapter 6 paragraph 0:", "Chapter 6 edited paragraph 0:"));
  await save(p, BIG.id);
  const bigAfter = await docOf(p, BIG.id);
  chk(bigAfter.length === 6 && bigAfter.slice(0, 5).every((c, i) => JSON.stringify(c) === JSON.stringify(bigBefore[i])) && bigAfter[5].paragraphs[0].text.startsWith("Chapter 6 edited paragraph 0:"), "I. a chapter of it is saved, and the other five are exactly as they were");
  /* A chapter over the limit. */
  await openAt(p, `#edit-${HUGE.id}`);
  chk((await boxOf(p)).startsWith("## Short one\n\n"), "I. its first chapter opens");
  await openAt(p, `#edit-${HUGE.id}-chapter-2`, { waitBox: false });
  await p.waitForFunction(() => /too long to edit here/.test(document.querySelector("#import-status-text").textContent), null, { timeout: 60000 });
  const why = await status(p);
  chk(/Chapter 2 \(“The Enormous Chapter”\) is [\d,]+ characters, and the box holds up to 1,000,000 when you edit\. It is too long to edit here\./.test(why), "I. a chapter over the limit is refused in a sentence that names it, its length and the limit", why);
  chk(await p.evaluate(() => document.querySelector("#paste-text").disabled && document.querySelector("#paste-save").disabled), "I. and the box and Save are off");
  chk(!(await p.evaluate(() => document.querySelector("#edit-chapter").disabled)) && (await optionsOf(p)).includes("2. The Enormous Chapter"), "I. its option stays, unmarked, and the choice still works");
  await p.selectOption("#edit-chapter", "3");
  await p.waitForFunction(() => document.querySelector("#paste-text")?.value.startsWith("## Short two"), null, { timeout: 30000 });
  chk(true, "I. so another chapter of it can be edited");
  await ctx.close();
}

/* ══ J: changing the choice ═══════════════════════════════════════ */
console.log("\n## J. Changing the choice");
{
  const { ctx, p, dialogs } = await open();
  await seedAll(p);
  await openAt(p, `#edit-${NOVEL.id}-chapter-2`);
  await p.selectOption("#edit-chapter", "4");
  await p.waitForFunction(() => document.querySelector("#paste-text")?.value.startsWith("## The Street"), null, { timeout: 30000 });
  chk(!(await p.$("#confirm-modal[open]")) && p.url().endsWith("-chapter-4"), "J. with nothing changed, it goes straight to the other address");
  chk(dialogs.length === 0, "J. and the browser asks nothing");
  const mine = (await boxOf(p)) + "\n\nMy new words.";
  await p.fill("#paste-text", mine);
  await p.selectOption("#edit-chapter", "1");
  await p.waitForSelector("#confirm-modal[open]", { timeout: 10000 });
  const m = await p.evaluate(() => document.querySelector("#confirm-modal [data-message]").textContent);
  chk(/Your changes to this chapter are lost if you go on\. They have not been saved\./.test(m), "J. with unsaved changes it asks first, and says they are lost", m);
  await p.click("#confirm-modal [data-cancel]");
  await p.waitForTimeout(300);
  eq([await p.inputValue("#edit-chapter"), await boxOf(p)], ["4", mine], "J. declining puts the choice back and keeps the words");
  await p.fill("#paste-title", "A new title");
  await p.selectOption("#edit-chapter", "0");
  await p.waitForSelector("#confirm-modal[open]", { timeout: 10000 });
  await p.click("#confirm-modal [data-cancel]");
  await p.waitForTimeout(200);
  chk((await p.inputValue("#edit-chapter")) === "4" && (await p.inputValue("#paste-title")) === "A new title", "J. a changed title counts as a change too");
  await p.selectOption("#edit-chapter", "5");
  await p.waitForSelector("#confirm-modal[open]", { timeout: 10000 });
  await p.click("#confirm-modal [data-ok]");
  await p.waitForFunction(() => document.querySelector("#paste-text")?.value.startsWith("## Nantucket"), null, { timeout: 30000 });
  chk(p.url().endsWith("-chapter-5") && dialogs.length === 0, "J. going on opens the other chapter, and the browser's own question is not asked as well", `dialogs: ${dialogs.join(",")}`);
  eq(await p.inputValue("#paste-title"), NOVEL.title, "J. and the changes are gone");
  eq((await docOf(p, NOVEL.id)).map((c) => c.paragraphs.length), [6, 6, 6, 6, 6], "J. nothing was saved");
  /* From a chapter to the whole text, and back. */
  await p.selectOption("#edit-chapter", "0");
  await p.waitForFunction(() => document.querySelector("#paste-text")?.value.startsWith("## The Carpet-Bag"), null, { timeout: 30000 });
  chk(p.url().endsWith(`#edit-${NOVEL.id}`), "J. the whole text is at the plain address");
  await ctx.close();
}

/* ══ K: the text changed underneath ═══════════════════════════════ */
console.log("\n## K. A text that changed since the page opened it");
{
  const { ctx, p } = await open();
  await seedAll(p);
  await openAt(p, `#edit-${NOVEL.id}-chapter-3`);
  await p.fill("#paste-text", (await boxOf(p)) + "\n\nWords from this tab.");
  const other = await ctx.newPage();
  await other.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
  await other.evaluate(async (id) => {
    const db = await import("/assets/js/engine/texts-db.js");
    const doc = await db.getDoc(id);
    doc[2].paragraphs.push({ id: "p6", text: "Words from the other tab." });
    await db.putDoc(id, doc);
  }, NOVEL.id);
  await other.close();
  await p.click("#paste-save");
  await p.waitForFunction(() => /changed since this page opened it/.test(document.querySelector("#import-status-text").textContent), null, { timeout: 30000 });
  chk(/Reload the page to see it as it is now\. Nothing was changed\./.test(await status(p)), "K. it is refused, with what to do next", await status(p));
  const doc = await docOf(p, NOVEL.id);
  chk(doc[2].paragraphs.length === 7 && doc[2].paragraphs[6].text === "Words from the other tab.", "K. and the other tab's words are still there");
  await ctx.close();
}

/* ══ L: nothing cut off ═══════════════════════════════════════════ */
console.log("\n## L. 390 and 1440 px");
const LONGTITLE = "The Hotel Where Every Room Was Named After a Long and Winding Argument About Whales, Harpoons, and the Price of Oil";
{
  for (const width of [390, 1440]) {
    const { ctx, p } = await open({ width, height: 900 });
    const T = { id: "c_wide1", title: "Wide", chapters: [...TITLES, LONGTITLE].map((t) => ({ title: t, paras: 90, len: 400 })) };
    await seedMade(p, [T]);
    for (const hash of [`#edit-${T.id}-chapter-6`, `#edit-${T.id}-chapter-3`, `#edit-${T.id}`]) {
      await openAt(p, hash);
      const m = await p.evaluate(() => {
        const sel = document.querySelector("#edit-chapter"), lab = document.querySelector('label[for="edit-chapter"]'), st = document.querySelector("#import-status-text"), line = document.querySelector("#edit-chapter-title"), hint = document.querySelector("#uploader-hint");
        const cs = getComputedStyle(sel);
        const c = document.createElement("canvas").getContext("2d");
        c.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const label = sel.selectedOptions[0].textContent;
        const inner = sel.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 40;
        const wraps = CSS.supports("appearance", "base-select");
        const lineShown = !line.hidden && line.getClientRects().length > 0;
        return {
          label: lab.scrollWidth - lab.clientWidth, status: st.scrollWidth - st.clientWidth, hint: hint.scrollWidth - hint.clientWidth,
          selectInside: sel.getBoundingClientRect().right <= document.documentElement.clientWidth + 0.5 && sel.getBoundingClientRect().left >= -0.5,
          fitsClosed: c.measureText(label).width <= inner, lineShown, lineText: lineShown ? line.textContent : "", lineClip: lineShown ? line.scrollWidth - line.clientWidth : 0, chosen: label,
          selHeight: sel.getBoundingClientRect().height, wraps,
        };
      });
      const where = `${width} px, ${hash.replace(T.id, "<id>")}`;
      chk(m.label <= 0 && m.status <= 0 && m.hint <= 0 && m.lineClip <= 0, `L. ${where}: the label, the status line, the hint and the title line are not clipped`, JSON.stringify(m));
      chk(m.selectInside && (await sideways(p)) <= 0, `L. ${where}: the chooser is inside the page, nothing sideways`);
      chk(m.fitsClosed || (m.lineShown && m.lineText === m.chosen) || m.wraps, `L. ${where}: the closed chooser shows the chosen label whole, or the full title is told beneath it`, `"${m.chosen.slice(0, 40)}..." fits ${m.fitsClosed}, line ${m.lineShown}`);
      chk(m.selHeight >= 43.5, `L. ${where}: the chooser is 44 px tall`, `${m.selHeight}`);
    }
    await ctx.close();
  }
  chk(errors.length === 0, "L. no console error, no page error, in the whole run so far", errors.slice(0, 3).join(" | "));
}

/* ══ M: a novel ═══════════════════════════════════════════════════ */
console.log("\n## M. A novel of about 6.5 million characters in 26 chapters");
{
  const { ctx, p } = await open();
  const NOV = { id: "c_novel26", title: "A Long Novel", chapters: Array.from({ length: 26 }, (_, i) => ({ title: `Chapter ${i + 1}: ${["Loomings", "The Carpet-Bag", "The Spouter-Inn", "The Counterpane", "Breakfast", "The Street", "The Chapel"][i % 7]}`, paras: 625, len: 400 })) };
  const t0 = Date.now();
  await seedMade(p, [NOV]);
  const rec = await recOf(p, NOV.id);
  console.log(`  note  seeded ${rec.bytes.toLocaleString("en-US")} characters in ${rec.chapCount} chapters (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  chk(rec.bytes > 6000000 && rec.chapCount === 26, "M. the novel is over six million characters, in 26 chapters");
  const fingerprint = () => p.evaluate(async (id) => { const db = await import("/assets/js/engine/texts-db.js"); const d = await db.getDoc(id); return d.map((c) => `${c.title}|${c.paragraphs.length}|${c.paragraphs.reduce((n, q) => n + q.text.length, 0)}|${c.paragraphs[0].text.length}|${c.paragraphs[c.paragraphs.length - 1].text.slice(0, 30)}`); }, NOV.id);
  const fp0 = await fingerprint();
  await profileSeed(p, NOV.id, { typed: { "2:p0": mark(1), "2:p300": mark(2), "10:p5": mark(3) }, lastChapter: 10 });
  /* Open a chapter. */
  await p.goto("about:blank");
  const tOpen = Date.now();
  await p.goto(`${B}/texts/add/#edit-${NOV.id}-chapter-3`, { waitUntil: "domcontentloaded" });
  await p.waitForFunction(() => document.querySelector("#paste-text")?.value.length > 0 && !document.querySelector("#paste-text").disabled, null, { timeout: 120000 });
  const openMs = Date.now() - tOpen;
  await p.waitForSelector("#import-preview:not([hidden])", { timeout: 60000 });
  const previewMs = Date.now() - tOpen;
  const openLong = await p.evaluate(() => Math.round(Math.max(0, ...window.__long)));
  const box = await boxOf(p);
  chk(box.startsWith("## Chapter 3: The Spouter-Inn\n\n") && (await p.inputValue("#edit-chapter")) === "3" && /too long for the box whole/.test(await status(p)), "M. chapter 3 opens, with the chooser on it and the line about the whole text");
  chk((await optionsOf(p)).length === 26 && !(await optionsOf(p)).includes("The whole text"), "M. 26 options, no whole text");
  /* Edit and save. */
  await p.fill("#paste-text", box.replace("Chapter 3 paragraph 3:", "Chapter 3 edited paragraph 3:") + "\n\nA last paragraph, added.");
  await p.waitForSelector("#import-preview:not([hidden])");
  const tSave = Date.now();
  await p.click("#paste-save");
  await p.waitForURL(`**/texts/text/#${NOV.id}`, { timeout: 180000 });
  await p.waitForSelector("#tp-body:not([hidden])", { timeout: 60000 });
  const saveMs = Date.now() - tSave;
  const fp1 = await fingerprint();
  const changed = fp1.map((x, i) => (x !== fp0[i] ? i : -1)).filter((i) => i >= 0);
  eq(changed, [2], "M. only chapter 3 changed");
  const doc3 = await p.evaluate(async (id) => { const db = await import("/assets/js/engine/texts-db.js"); const d = await db.getDoc(id); return [d[2].paragraphs.length, d[2].paragraphs[3].text.slice(0, 30), d[2].paragraphs[625].text]; }, NOV.id);
  chk(doc3[0] === 626 && doc3[1].startsWith("Chapter 3 edited paragraph 3:") && doc3[2] === "A last paragraph, added.", "M. with its edit", JSON.stringify(doc3));
  const prof = await profileOf(p);
  chk("2:p0" in prof.bookProgress["custom:" + NOV.id].typed && "10:p5" in prof.bookProgress["custom:" + NOV.id].typed, "M. and the marks are kept");
  const saveLong = await p.evaluate(() => Math.round(Math.max(Number(sessionStorage.getItem("__longprev")) || 0, ...window.__long)));
  console.log(`  note  SPEED  open chapter 3 to the box ready: ${openMs} ms (preview drawn at ${previewMs} ms); Save changes to the text's page: ${saveMs} ms`);
  console.log(`  note  SPEED  longest main-thread task: ${openLong} ms while opening (to the preview), ${saveLong} ms over opening, filling the box and saving (the fill is the browser laying out the pasted chapter)`);
  chk(openMs < 60000, "M. opening a chapter takes under 60 s", `${openMs} ms`);
  chk(saveMs < 120000, "M. saving it takes under 120 s", `${saveMs} ms`);
  chk(saveLong < 30000, "M. no task holds the page for 30 s", `${openLong} and ${saveLong} ms`);
  await ctx.close();
}

/* ══ N: the guide ═════════════════════════════════════════════════ */
console.log("\n## N. The guide");
{
  const { ctx, p } = await open();
  await p.goto(B + "/guide/your-texts/", { waitUntil: "domcontentloaded" });
  const guide = (await p.evaluate(() => document.body.textContent)).replace(/\s+/g, " ").replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
  for (const sentence of [
    "has a choice above the box, labeled Edit.",
    "Choose a chapter and the box holds that chapter alone",
    "A second line that starts with ## splits the chapter in two.",
    "the page asks whether to delete the chapter; its words are gone for good, and the rest of the text is kept.",
    "A text of more than 1,000,000 characters is too long for the box whole, so it opens at the chapter you are in, and you edit it one chapter at a time.",
    "A chapter of more than 1,000,000 characters is too long to edit here.",
  ]) chk(guide.includes(sentence), `N. the guide says: ${sentence.slice(0, 70)}`);
  chk(!guide.includes("a longer one says so and is left as it is"), "N. and no longer says a long text is left as it is");
  await ctx.close();
}

await b.close();
console.log(`\ntext-edit-chapter: ${pass} passed, ${fail} failed${ACCOUNTS ? " (accounts build)" : ""}`);
process.exit(fail ? 1 : 0);
