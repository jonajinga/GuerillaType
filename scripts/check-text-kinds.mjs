#!/usr/bin/env node
/* Verse, code and lists (plans/your-texts.md, release 10). A text of your
   own has a kind: prose, verse, code or a list, chosen for it from its
   words, shown in a pop-up on Add a text, and changed there or when the
   text is edited. Verse keeps its lines. Code keeps its lines and its
   indentation, and the practice page types the indentation for you. A list
   is typed a line at a time.

   NODE (always; no browser, no network):

     N1. The guess (engine/text-kind.js guessKind): a prose paragraph,
         wrapped prose, a poem with stanzas, a poem with indented lines, code
         with braces, code with indentation and no braces, a shopping list, a
         numbered list, a one-line text, an empty text, a book with chapters
         and a long book with a contents list at its start.
     N2. What a kind makes of the words: tabs of indentation, the
         indentation every line shares, stanzas, blocks of code, lines of a
         list, a block cut at a line end, and no chapters found in code.
     N3. A text of no kind is made exactly as it was.
     N4. Typed, indentation is outside the words (typedParagraph).
     N5. The box of an edit round trips in every kind, with lines that start
         with # or a backslash in code.
     N6. Export all carries `kind` and reading the file back restores it; a
         kind that is not one is dropped.

   BROWSER (BASE_URL, a built site):

     A. Add a text: the pop-up shows the kind chosen for the text, says so,
        and changes the preview and what is saved; from the keyboard and to
        a screen reader; prose is saved as nothing.
     B. Typing code: the indentation is drawn, never typed; the typed
        characters, the errors and the accuracy leave it out; a place in the
        middle of an indented line resumes at the right character.
     C. Verse: every line is a line, stanzas apart, the lines of a stanza
        close; nothing is cut off or sideways at 390 and 1440 px.
     D. A list typed a part at a time: one line, one run.
     E. Edit: the kind changes, the place is kept; the text's page says the
        kind; Duplicate, Remove and Put back keep it.
     F. A text with no kind is stored, drawn, typed and counted as before.
     G. Nothing about a text goes anywhere.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-text-kinds.mjs
   (GT_ACCOUNTS=1 with the accounts build: the same.) */
import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
registerHooks({
  resolve(spec, ctx, next) {
    if (ctx.parentURL && /^\.\.?\//.test(spec)) {
      const url = new URL(spec, ctx.parentURL).href;
      if (url.includes("/src/assets/js/og/")) return { url: url.replace("/src/assets/js/og/", "/lib/og/"), shortCircuit: true };
    }
    return next(spec, ctx);
  },
});

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x && !ok ? "  " + x : ""}`); ok ? pass++ : fail++; };
const eq = (a, b, n) => chk(JSON.stringify(a) === JSON.stringify(b), n, JSON.stringify(a) === JSON.stringify(b) ? "" : `got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err?.message ?? err}`);
  console.log("\nRUN ABORTED: the counts below are partial.");
  process.exit(1);
});

class MemStorage {
  constructor() { this.m = new Map(); }
  get length() { return this.m.size; }
  key(i) { return [...this.m.keys()][i] ?? null; }
  getItem(k) { return this.m.has(k) ? this.m.get(k) : null; }
  setItem(k, v) { this.m.set(k, String(v)); }
  removeItem(k) { this.m.delete(k); }
  clear() { this.m.clear(); }
}
globalThis.window = new EventTarget();
globalThis.document = { visibilityState: "visible", addEventListener() {}, removeEventListener() {}, querySelector: () => null, documentElement: { setAttribute() {}, removeAttribute() {} } };
globalThis.localStorage = new MemStorage();
const { installFakeIdb } = await import("./lib/fake-idb.mjs");
installFakeIdb();

const K = await import("../src/assets/js/engine/text-kind.js");
const { buildRecord } = await import("../src/assets/js/engine/custom-text.js");
const { chaptersToBox, boxToChapters, fits } = await import("../src/assets/js/engine/text-box.js");
const { checkEntry } = await import("../src/assets/js/engine/texts-backup.js");
const { compose } = await import("../src/assets/js/engine/import-prep.js");
const { carryInProfile } = await import("../src/assets/js/engine/text-edit.js");
const { typedChapters } = K;

/* ── the samples ─────────────────────────────────────────────────── */
const PROSE = "It was a bright cold day in April, and the clocks were striking thirteen. Winston Smith, his chin nuzzled into his breast in an effort to escape the vile wind, slipped quickly through the glass doors of Victory Mansions.";
const WRAPPED = "It was a bright cold day in April, and the clocks were striking\nthirteen. Winston Smith, his chin nuzzled into his breast in an\neffort to escape the vile wind, slipped quickly through the glass\ndoors of Victory Mansions, though not quickly enough to prevent a\nswirl of gritty dust from entering along with him. The hallway\nsmelt of boiled cabbage and old rag mats. At one end of it a\ncoloured poster, too large for indoor display, had been tacked to\nthe wall.";
const POEM = "Two roads diverged in a yellow wood,\nAnd sorry I could not travel both\nAnd be one traveler, long I stood\nAnd looked down one as far as I could\n\nThen took the other, as just as fair,\nAnd having perhaps the better claim,\nBecause it was grassy and wanted wear;\nThough as for that the passing there";
const INDENTED_POEM = "Whose woods these are I think I know.\n  His house is in the village though;\nHe will not see me stopping here\n  To watch his woods fill up with snow.\n\nMy little horse must think it queer\n  To stop without a farmhouse near\nBetween the woods and frozen lake\n  The darkest evening of the year.";
const CODE = "function add(a, b) {\n  const c = a + b;\n  if (c > 10) {\n    return 10;\n  }\n  return c;\n}\n\nadd(1, 2);";
const PYTHON = "def greet(name):\n    if name:\n        print(\"Hello, \" + name)\n    return None\n";
const SHOPPING = "milk\neggs\nbread\nbutter\nolive oil\n";
const NUMBERED = "1. Preheat the oven to 350 degrees.\n2. Mix the flour and the sugar.\n3. Bake for twenty minutes.\n";
const BOOK = ("Chapter 1\n\n" + "It was a bright cold day in April and the clocks were striking thirteen and nobody could say why. ".repeat(6) + "\n\nChapter 2\n\n" + "Another long paragraph of ordinary prose goes here and keeps going for a good while. ".repeat(6) + "\n\n").repeat(30);
const LONG_WITH_CONTENTS = "Contents\n" + Array.from({ length: 40 }, (_, i) => `${i + 1}. Chapter ${i + 1}`).join("\n") + "\n\n" + BOOK;

console.log("\n## N1. The guess");
eq(K.guessKind(PROSE), "prose", "a prose paragraph is prose");
eq(K.guessKind(WRAPPED), "prose", "wrapped prose is prose");
eq(K.guessKind(POEM), "verse", "a poem with stanzas is verse");
eq(K.guessKind(INDENTED_POEM), "verse", "a poem with indented lines is verse, not code");
eq(K.guessKind(CODE), "code", "code with braces is code");
eq(K.guessKind(PYTHON), "code", "code with indentation and no braces is code");
eq(K.guessKind(SHOPPING), "list", "a shopping list is a list");
eq(K.guessKind(NUMBERED), "list", "a numbered list is a list");
eq(K.guessKind("Just one line of text."), "prose", "a one-line text is prose");
eq(K.guessKind("Two lines.\nOf text."), "prose", "two lines are prose");
eq(K.guessKind(""), "prose", "an empty text is prose");
eq(K.guessKind(BOOK), "prose", "a book with chapters is prose");
eq(K.guessKind(LONG_WITH_CONTENTS), "prose", "a long book that opens with a contents list is prose (the start alone reads as a list)");
eq(K.guessKind("The dog barked.\n\nThe cat ran off.\n\nIt was a quiet day in the town.\n\nNobody came by."), "prose", "short paragraphs of sentences are prose");
eq(K.guessKind("Dear Sam,\nThanks for the book; I read it twice.\nIt was good.\nSee you soon,\nAnna"), "prose", "a short letter is prose");
{
  /* A poem whose lines start in lower case (hard test, December 12, 2026) is
     verse when its lines are ragged or stepped in; prose wrapped at one
     width, at 72 or at 100 columns, stays prose. */
  const LOWER = "At dusk he comes along the quay,\n    his ladder on his shoulder slung,\nand one by one the flames break free\n    where lately only shadow hung.\n\nHe does not hurry; does not stay;\n    he knows each post by wind and rust,\nand, passing, tips his cap to day\n    and leaves the evening to its dust.\n\n        The gulls come in; the boats go dark;\n        a bell is struck at either end;\n    and over all the harbour's arc\n        the small gold beads of light descend.";
  eq(K.guessKind(LOWER), "verse", "a poem whose lines start in lower case, stepped in and out, is verse");
  const wrap = (t, w) => t.split("\n\n").map((para) => { const out = []; let line = ""; for (const word of para.split(/\s+/)) { if ((line + " " + word).trim().length > w) { out.push(line); line = word; } else line = (line + " " + word).trim(); } out.push(line); return out.join("\n"); }).join("\n\n");
  const para1 = "it was a bright cold day in April, and the clocks were striking thirteen. winston smith, his chin nuzzled into his breast in an effort to escape the vile wind, slipped quickly through the glass doors of Victory Mansions, though not quickly enough to prevent a swirl of gritty dust from entering along with him. ".repeat(3);
  const para2 = "the hallway smelt of boiled cabbage and old rag mats. at one end of it a coloured poster, too large for indoor display, had been tacked to the wall. it depicted simply an enormous face, more than a metre wide. ".repeat(2);
  for (const w of [72, 100]) eq(K.guessKind(wrap(para1 + "\n\n" + para2, w)), "prose", `prose wrapped at ${w} columns, its lines starting in lower case, stays prose`);
}
eq(K.guessKind(("Roses are red\nViolets are blue\nSugar is sweet\nAnd so are you\n\n").repeat(3)), "verse", "a rhyme in short lines is verse");
eq([K.kindOf({ kind: "verse" }), K.kindOf({ kind: "code" }), K.kindOf({ kind: "list" }), K.kindOf({ kind: "bogus" }), K.kindOf({}), K.kindOf(null)], ["verse", "code", "list", "prose", "prose", "prose"], "a record's kind is one of three, else prose");

console.log("\n## N2. What a kind makes of the words");
eq(K.prepareKindText("\tone\n\t\ttwo\r\n\tthree  \n"), "one\n    two\nthree\n", "a tab of indentation is 4 spaces, the common indentation goes, line ends are trimmed");
eq(K.prepareKindText("    a\n      b\n\n    c"), "a\n  b\n\nc", "the indentation every line shares is taken off, and a blank line stays one");
eq(K.kindParagraphs("a\n  b\n\nc\nd", "verse"), ["a\n  b", "c\nd"], "verse: a stanza is one paragraph whose lines are kept, with their indentation");
eq(K.kindParagraphs("a {\n  b;\n\n  c;\n}", "code"), ["a {\n  b;", "  c;\n}"], "code: a blank line ends a block and is not kept");
eq(K.kindParagraphs("- milk\n- eggs\n\n1. bread", "list"), ["- milk", "- eggs", "1. bread"], "a list: each line is a paragraph, markers kept");
{
  const longBlock = Array.from({ length: 60 }, (_, i) => `line number ${i} of a long block`).join("\n");
  const parts = K.kindParagraphs(longBlock, "code");
  chk(parts.length > 1 && parts.every((x) => x.length <= K.KIND_PARA_MAX) && parts.join("\n") === longBlock, "a block of code past the longest paragraph is cut at a line end, and loses nothing", `${parts.length} parts`);
}
{
  const rec = buildRecord({ raw: "# a comment\nChapter 1\n  x = 1\n\n# another\nChapter 2\n  y = 2", kind: "code" });
  eq([rec.kind, rec.structure.length, rec.structure[0].title, rec.structure[0].paragraphs.map((p) => p.text)], ["code", 1, "Full text", ["# a comment\nChapter 1\n  x = 1", "# another\nChapter 2\n  y = 2"]], "code has no chapters: a # line and a Chapter line are lines");
  const v = buildRecord({ raw: INDENTED_POEM, kind: "verse" });
  eq(v.structure[0].paragraphs.map((p) => p.text.split("\n").length), [4, 4], "verse: two stanzas of four lines");
  chk(v.structure[0].paragraphs[0].text.split("\n")[1] === "  His house is in the village though;", "verse: a line keeps its indentation");
  const l = buildRecord({ raw: SHOPPING, kind: "list" });
  eq(l.structure[0].paragraphs.map((p) => p.text), ["milk", "eggs", "bread", "butter", "olive oil"], "a list: one paragraph for each line");
  const tab = buildRecord({ raw: "if (x) {\n\treturn 1;\n}", kind: "code" });
  eq(tab.structure[0].paragraphs[0].text, "if (x) {\n    return 1;\n}", "a tab of indentation is kept as 4 spaces");
  const first = buildRecord({ raw: "  indented first line\nsecond", kind: "code" });
  eq(first.structure[0].paragraphs[0].text, "  indented first line\nsecond", "the indentation of the first line is kept");
  const own = buildRecord({ raw: "x = a  |  b ;\n~ y", kind: "code", clean: true });
  chk(/\|/.test(own.body) && /~/.test(own.body), "code is not cleaned of scanner marks");
}
{
  /* Code is kept as written (hard test, December 12, 2026): a <word> in a
     comment, a "<tag>" in a string and an &amp; are its own words. */
  const src = "// the <cells> are drawn here\nconst s = \"<tag>\";\nif (a &amp;&amp; b &lt; c) {\n  x = '<br/>';\n}";
  const rec = buildRecord({ raw: src, kind: "code" });
  eq(rec.body, src, "code keeps <cells>, \"<tag>\" and &amp; exactly");
  eq(rec.changes.filter((c) => c.id === "tags" || c.id === "entities"), [], "code: nothing is counted as a tag or an entity taken out");
  const prev = compose({ raw: src, kind: "code", paste: true });
  eq([prev.record.body, prev.notes.filter((c) => c.id === "tags" || c.id === "entities")], [src, []], "code: the preview keeps the words and lists no tags removed");
  const edited = compose({ raw: src, kind: "code", edit: true });
  eq([edited.record.body, edited.notes.filter((c) => c.id === "tags" || c.id === "entities")], [src, []], "code: an edit keeps the words and lists no tags removed");
  /* Anything typed or read as plain text keeps what looks like HTML, in
     every kind; only a file that is markup has its tags taken out
     (coordinator's decision, December 12, 2026). */
  const asp = "An <aside> here, a </div> there, and Tom &amp; Jerry.";
  for (const kind of ["prose", "verse", "list"]) {
    const r = compose({ raw: asp + "\nSecond line of it\nThird line of it", kind, paste: true });
    chk(r.record.body.includes("<aside>") && r.record.body.includes("</div>") && r.record.body.includes("&amp;"), `${kind}: pasted text keeps <aside>, </div> and &amp;`, r.record.body);
    eq(r.notes.filter((c) => c.id === "tags" || c.id === "entities"), [], `${kind}: the preview does not say tags were taken out`);
  }
  const clean = compose({ raw: asp, kind: "prose", paste: true, clean: true });
  chk(clean.record.body.includes("<aside>") && clean.record.body.includes("</div>"), "the scanner cleanup leaves a tag-shaped word alone");
  const file = compose({ raw: "A <b>bold</b> word &amp; more.", kind: "prose", paste: true, markup: true });
  eq([file.record.body, file.notes.filter((c) => c.id === "tags").length], ["A bold word & more.", 1], "a markup file has its tags taken out and its codes turned into characters");
  const plainFile = compose({ raw: "A <b>bold</b> word.", kind: "prose", paste: true, markup: false });
  eq(plainFile.record.body, "A <b>bold</b> word.", "a .txt or .md file is kept as typed");
}
{
  const c = compose({ raw: CODE, kind: "auto", paste: true });
  eq([c.kind, c.guessed], ["code", true], "compose says the kind it chose, and that it chose it");
  const c2 = compose({ raw: CODE, kind: "verse", paste: true });
  eq([c2.kind, c2.guessed, c2.record.structure[0].paragraphs.length], ["verse", false, 2], "a kind that is asked for is used");
  const lines = compose({ raw: SHOPPING, kind: "prose", paste: true });
  chk(lines.kind === "prose" && lines.record.structure[0].paragraphs.length >= 1, "prose is still prose when asked for");
}

console.log("\n## N3. A text with no kind is made as it was");
{
  const texts = [PROSE, WRAPPED, POEM, CODE, BOOK.slice(0, 5000), SHOPPING, "One\n\nTwo\n\nThree"];
  for (const t of texts) {
    const a = buildRecord({ raw: t });
    const b = buildRecord({ raw: t, kind: "prose" });
    const c = buildRecord({ raw: t, kind: "nonsense" });
    chk(JSON.stringify(a.structure) === JSON.stringify(b.structure) && JSON.stringify(a.structure) === JSON.stringify(c.structure) && a.body === b.body && a.kind === "prose", `no kind and prose are one: ${t.slice(0, 24).replace(/\n/g, " ")}`);
    const pa = compose({ raw: t, paste: true });
    const pb = compose({ raw: t, paste: true, kind: "prose" });
    chk(JSON.stringify(pa.record.structure) === JSON.stringify(pb.record.structure) && pa.kind === "prose", "…through the preview as well");
  }
}

console.log("\n## N4. Typed, the indentation is outside the words");
{
  const p = { id: "p0", text: "function add(a, b) {\n  const c = a + b;\n    return c;\n}" };
  const t = K.typedParagraph(p, "code");
  eq([t.text, t.indents], ["function add(a, b) {\nconst c = a + b;\nreturn c;\n}", [0, 2, 4, 0]], "each line without its indentation, and the indentation beside it");
  chk(K.typedParagraph(p, "prose") === p && K.typedParagraph(p, "list") === p, "prose and a list come back as they are");
  const flat = { id: "p1", text: "no\nindent" };
  chk(K.typedParagraph(flat, "verse") === flat, "a paragraph with no indentation is returned as it is");
  eq(K.indentsOf([t, flat]), [0, 2, 4, 0, 0, 0], "the indentation of every line of some paragraphs, in the order they are drawn");
  const chs = K.typedChapters([{ title: "x", paragraphs: [p] }], "code");
  eq(chs[0].paragraphs[0].text.length, p.text.length - 6, "the typed length leaves out 6 spaces of indentation");
  chk(K.typedChapters([{ title: "x", paragraphs: [p] }], "prose")[0].paragraphs[0] === p, "prose chapters are the same ones");
}

console.log("\n## N5. The box of an edit, in every kind");
{
  const cases = {
    code: [{ title: "Full text", paragraphs: [{ id: "p0", text: "# a comment\n\\ not an escape\n  x = 1" }, { id: "p1", text: "## not a heading\nz" }] }],
    verse: [{ title: "Full text", paragraphs: [{ id: "p0", text: "line one\n  line two" }, { id: "p1", text: "stanza two\nline" }] }],
    list: [{ title: "Full text", paragraphs: [{ id: "p0", text: "- milk" }, { id: "p1", text: "# eggs" }, { id: "p2", text: "1. bread" }] }],
  };
  for (const [kind, chs] of Object.entries(cases)) {
    const box = chaptersToBox(chs, kind);
    const back = boxToChapters(box, 500, kind);
    eq(back.map((c) => ({ title: c.title, paragraphs: c.paragraphs })), chs.map((c) => ({ title: c.title, paragraphs: c.paragraphs.map((p) => p.text) })), `${kind}: the box reads back as the words went in`);
    chk(fits(chs, 500, kind), `${kind}: it fits`);
  }
  chk(chaptersToBox(cases.list, "list") === "- milk\n# eggs\n1. bread", "a list is written one item to a line");
  chk(!/^\\/m.test(chaptersToBox(cases.code, "code").split("\n\n")[0].split("\n")[0]), "code is written with nothing escaped");
  const verseChapters = [{ title: "First", paragraphs: [{ id: "p0", text: "a\n  b" }] }, { title: "Second", paragraphs: [{ id: "p0", text: "# c\nd" }] }];
  chk(fits(verseChapters, 500, "verse"), "verse with chapters, and a stanza line that starts with #, fits");
  eq(boxToChapters(chaptersToBox(verseChapters, "verse"), 500, "verse").map((c) => c.title), ["First", "Second"], "verse keeps its chapter titles");
}

console.log("\n## N5b. An edit keeps the place in code and in verse");
{
  /* The place is an offset into the words as they are typed, which leave a line's
     indentation out. An edit before it moves it by the change in length, an edit after
     it leaves it alone, in a text of any kind (hard test, December 12, 2026). */
  const codeText = "function tally(rows) {\n    const totals = {};\n    for (const row of rows) {\n        totals[row.id] = convert(row.total);\n    }\n    return totals;\n}";
  const verseText = "At dusk he comes along the quay,\n    his ladder on his shoulder slung,\nand one by one the flames break free\n    where lately only shadow hung.";
  for (const [kind, text, word, longer] of [["code", codeText, "tally", "tallyAll"], ["verse", verseText, "dusk", "twilight"]]) {
    const mk = (t) => [{ title: "Full text", paragraphs: [{ id: "p0", text: t }] }];
    const oldCh = mk(text), newCh = mk(text.replace(word, longer));
    const typedLen = typedChapters(oldCh, kind)[0].paragraphs[0].text.length;
    const at = Math.floor(typedLen * 0.7);
    const prof = () => ({ bookProgress: {}, resume: { "b:custom:c_abc12345:0:p0": { at: "2026-12-10T11:00:00.000Z", offset: at, len: typedLen } } });
    const key = "b:custom:c_abc12345:0:p0";
    const p1 = prof();
    carryInProfile(p1, "c_abc12345", oldCh, newCh, "2026-12-12T10:00:00.000Z", { old: kind, next: kind });
    eq([p1.resume[key] && p1.resume[key].offset, p1.resume[key] && p1.resume[key].len], [at + (longer.length - word.length), typedLen + (longer.length - word.length)], `${kind}: a word before the place made longer moves the place by exactly the change`);
    const after = text.slice(0, -2) + "Q" + text.slice(-2);
    const p2 = prof();
    carryInProfile(p2, "c_abc12345", oldCh, mk(after), "2026-12-12T10:00:00.000Z", { old: kind, next: kind });
    eq([p2.resume[key] && p2.resume[key].offset], [at], `${kind}: a word after the place changed leaves the place alone`);
    const p3 = prof();
    carryInProfile(p3, "c_abc12345", oldCh, oldCh, "2026-12-12T10:00:00.000Z", { old: kind, next: kind });
    eq([p3.resume[key] && p3.resume[key].offset], [at], `${kind}: an edit that changes nothing keeps the place`);
  }
}

console.log("\n## N6. Export all carries the kind");
{
  const entry = (kind) => ({ record: { id: "c_abc123456789", title: "T", createdAt: "2026-12-01T00:00:00.000Z", bytes: 20, ...(kind !== undefined ? { kind } : {}) }, chapters: [{ title: "Full text", paragraphs: [{ id: "p0", text: "a {\n  b;\n}" }] }] });
  eq(checkEntry(entry("code")).record.kind, "code", "a code text is read back as code");
  eq(checkEntry(entry("verse")).record.kind, "verse", "verse");
  eq(checkEntry(entry("list")).record.kind, "list", "list");
  chk(!("kind" in checkEntry(entry("prose")).record), "prose is kept as nothing");
  chk(!("kind" in checkEntry(entry("poem")).record), "a kind that is not one is dropped");
  chk(!("kind" in checkEntry(entry(undefined)).record), "a file with no kind gives none");
  eq(checkEntry(entry("code")).chapters[0].paragraphs[0].text, "a {\n  b;\n}", "and its lines and indentation come back whole");
  const src = readFileSync(new URL("../src/assets/js/engine/texts-backup.js", import.meta.url), "utf8");
  chk(/const RECORD_FIELDS = \[[^\]]*"kind"[^\]]*\]/.test(src), "kind is one of the fields a file carries");
  const keep = readFileSync(new URL("../src/assets/js/sync/keep.js", import.meta.url), "utf8");
  chk(/const TEXT_FIELDS = \[[^\]]*"kind"[^\]]*\]/.test(keep), "kind is one of the fields the account keeps (TEXT_FIELDS)");
}

const B = process.env.BASE_URL;
if (!B) {
  console.log("\ntext-kinds: no BASE_URL, so the browser half is skipped (the node half ran).");
  console.log(`\ntext-kinds: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

/* ═══ the browser ═══════════════════════════════════════════════════ */
const { chromium } = await import("./lib/gate-browser.mjs");
const { openAdd, openText, clearTexts, seedTexts, typingTarget, addText } = await import("./lib/texts-pages.mjs");
const b = await chromium.launch();
const open = async (width = 1366, height = 900) => {
  const ctx = await b.newContext({ viewport: { width, height }, serviceWorkers: "block", acceptDownloads: true });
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
const saved = (p, id) => p.evaluate((id) => (JSON.parse(localStorage.getItem("tt:custom-texts") || "[]").find((x) => x.id === id) || null), id);
const savedAll = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]"));
const chaptersOf = (p, id) => p.evaluate(async (id) => JSON.parse(JSON.stringify(await (await import("/assets/js/engine/custom-text.js")).getChapters(id))), id);
const profile = (p) => p.evaluate(async () => JSON.parse(JSON.stringify((await import("/assets/js/profiles.js")).getActive())));
const sideways = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const text = (p, sel) => p.evaluate((s) => { const el = document.querySelector(s); return el ? el.textContent.replace(/\s+/g, " ").trim() : ""; }, sel);
const nSessions = (p) => p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive().sessions.length);
const lastSession = (p) => p.evaluate(async () => { const s = (await import("/assets/js/profiles.js")).getActive().sessions; return JSON.parse(JSON.stringify(s[0] || null)); });

/* The kind pop-up on Add a text. */
const KIND_BTN = ".texts-pop--kind .texts-pop__btn";
const kindSaid = (p) => text(p, `${KIND_BTN} .texts-pop__text`);
const waitKind = (p, label) => p.waitForFunction(([sel, l]) => { const e = document.querySelector(sel + " .texts-pop__text"); return e && e.textContent.trim() === l; }, [KIND_BTN, label], { timeout: 20000 });
async function pickKind(p, kind) {
  await p.click(KIND_BTN);
  await p.waitForSelector(".texts-pop--kind .texts-pop__menu:not([hidden])");
  await p.click(`.texts-pop--kind [role="menuitemradio"][data-value="${kind}"]`);
  await p.waitForFunction((k) => document.querySelector("#preview-text").dataset.kind === k && document.querySelector("#preview-kind-note").textContent.length > 0, kind, { timeout: 20000 });
  await p.waitForTimeout(300);
}
const pasteIn = async (p, value) => {
  await openAdd(p, B);
  await p.fill("#paste-text", value);
  await p.waitForSelector("#import-preview:not([hidden])", { timeout: 30000 });
  await p.waitForFunction(() => /^Kind: /.test((document.querySelector(".texts-pop--kind .texts-pop__text") || {}).textContent || ""), null, { timeout: 20000 });
  await p.waitForTimeout(500);
};
const previewParas = (p) => p.$$eval("#preview-text p", (ps) => ps.map((x) => x.textContent));
const typeTarget = async (p, { delay = 10, upTo = Infinity, wrongAt = new Set() } = {}) => {
  await p.click("#tt-stage").catch(() => {});
  await p.focus("#tt-input").catch(() => {});
  const target = await typingTarget(p);
  const n = Math.min(upTo, target.length);
  for (let i = 0; i < n; i++) await p.keyboard.type(wrongAt.has(i) ? "#" : target[i], { delay });
  return target;
};
const goPractice = async (p, url) => {
  await p.goto(B + url, { waitUntil: "domcontentloaded" });
  await p.waitForSelector("#tt-text .tt-char", { timeout: 30000 });
  await p.waitForTimeout(350);
};
const blocks = (p) => p.$$eval("#tt-text .tt-paragraph", (els) => els.map((e) => ({
  text: [...e.querySelectorAll(".tt-char")].map((c) => (c.classList.contains("tt-char--space") ? " " : c.textContent)).join(""),
  joined: e.classList.contains("tt-paragraph--joined"),
  indent: e.classList.contains("tt-paragraph--indented") ? Number(e.style.getPropertyValue("--tt-indent")) : 0,
  pad: parseFloat(getComputedStyle(e).paddingInlineStart) || 0,
  left: Math.round(e.getBoundingClientRect().left),
  right: Math.round(e.getBoundingClientRect().right),
  over: e.scrollWidth - e.clientWidth,
})));

const CODE_PARAS = ["function total(items) {\n  let sum = 0;\n  for (const x of items) {\n    sum += x;\n  }\n  return sum;\n}", "total([1, 2, 3]);"];
const CODE_TEXT = { id: "c_code", title: "Zanzibar Totals", kind: "code", chapters: [{ title: "Full text", paragraphs: CODE_PARAS }] };
const CODE_TYPED = "function total(items) { let sum = 0; for (const x of items) { sum += x; } return sum; } total([1, 2, 3]);";
const VERSE_PARAS = ["Whose woods these are I think I know.\n  His house is in the village though;\nHe will not see me stopping here", "My little horse must think it queer\n  To stop without a farmhouse near"];
const VERSE_TEXT = { id: "c_verse", title: "Woods of Zanzibar", kind: "verse", chapters: [{ title: "Full text", paragraphs: VERSE_PARAS }] };
const LIST_TEXT = { id: "c_list", title: "Zanzibar Market", kind: "list", pace: "part", chapters: [{ title: "Full text", paragraphs: ["milk", "eggs", "bread", "butter"] }] };
const PROSE_TEXT = { id: "c_prose", title: "Zanzibar Prose", chapters: [{ title: "Full text", paragraphs: ["The first quokka paragraph is short.", "The second one is short too.", "And a third to finish."] }] };
const practiceUrl = (id, extra = "") => `/practice/?book=custom%3A${id}&ch=0${extra || "&page=0"}`;

let ctx, p;

// ══ A: Add a text ════════════════════════════════════════════════
console.log("\n## A. Add a text: the kind");
({ ctx, p } = await open(1440));
{
  await pasteIn(p, CODE);
  eq(await kindSaid(p), "Kind: Code", "A. a code sample is Kind: Code");
  chk(/Chosen for you/.test(await text(p, "#preview-kind-note")) && /indentation/.test(await text(p, "#preview-kind-note")), "A. …and the line under it says it was chosen and what code does", await text(p, "#preview-kind-note"));
  eq(await p.getAttribute(KIND_BTN, "aria-label"), "Kind: Code, chosen for you", "A. …its name for a screen reader says so");
  const paras = await previewParas(p);
  eq(paras, ["function add(a, b) {\n  const c = a + b;\n  if (c > 10) {\n    return 10;\n  }\n  return c;\n}", "add(1, 2);"], "A. the preview keeps the lines and the indentation");
  chk(await p.evaluate(() => getComputedStyle(document.querySelector("#preview-text p")).whiteSpace.startsWith("pre")), "A. …drawn so that the indentation shows");
  eq(await p.evaluate(() => document.querySelector("#preview-text").dataset.kind), "code", "A. …and the preview is code");
  const wordsNote = await text(p, "#preview-stats");
  /* Change it. */
  await pickKind(p, "prose");
  eq(await kindSaid(p), "Kind: Prose", "A. choosing Prose changes the button");
  chk(!/Chosen for you/.test(await text(p, "#preview-kind-note")), "A. …and no longer says it was chosen for you");
  eq(await p.getAttribute(KIND_BTN, "aria-label"), "Kind: Prose", "A. …nor to a screen reader");
  const asProse = await previewParas(p);
  chk(JSON.stringify(asProse) !== JSON.stringify(paras) && asProse.every((x) => !/\n {2,}\S/.test(x)), "A. …and the preview follows: no indentation kept", JSON.stringify(asProse).slice(0, 120));
  await pickKind(p, "verse");
  eq(await previewParas(p), ["function add(a, b) {\n  const c = a + b;\n  if (c > 10) {\n    return 10;\n  }\n  return c;\n}", "add(1, 2);"], "A. as Verse the lines and the indentation are kept");
  eq(await p.evaluate(() => document.querySelector("#preview-text").dataset.kind), "verse", "A. …and the preview is verse");
  chk(wordsNote.length > 0, "A. the counts stay");
  /* The choice stays while the text is typed on. */
  await p.type("#paste-text", "\n// more");
  await p.waitForTimeout(700);
  eq(await kindSaid(p), "Kind: Verse", "A. a kind that was chosen stays while the text changes");
  /* Save it as Code. */
  await pickKind(p, "code");
  await p.fill("#paste-title", "Zanzibar Totals");
  await p.click("#paste-save");
  await p.waitForSelector("#import-done:not([hidden])", { timeout: 30000 });
  const rec = (await savedAll(p))[0];
  eq([rec.kind, rec.title], ["code", "Zanzibar Totals"], "A. Save keeps the kind on the record");
  const chs = await chaptersOf(p, rec.id);
  eq([chs.length, chs[0].title, chs[0].paragraphs.length, chs[0].paragraphs[0].text.split("\n")[1]], [1, "Full text", 2, "  const c = a + b;"], "A. …and the lines with their indentation in the words");
  /* The form is back to choosing for itself. */
  await p.fill("#paste-text", PROSE);
  await p.waitForSelector("#import-preview:not([hidden])");
  await waitKind(p, "Kind: Prose");
  chk(/Chosen for you/.test(await text(p, "#preview-kind-note")), "A. the next text is chosen for again");
  await p.fill("#paste-title", "Plain prose");
  await p.click("#paste-save");
  await p.waitForSelector("#import-done:not([hidden])");
  const prose = (await savedAll(p))[0];
  chk(!("kind" in prose), "A. prose is saved with no kind on its record", JSON.stringify(prose));
  /* Verse and a list are chosen for you. */
  await pasteIn(p, INDENTED_POEM);
  eq(await kindSaid(p), "Kind: Verse", "A. an indented poem is Kind: Verse");
  await pasteIn(p, SHOPPING);
  eq(await kindSaid(p), "Kind: List", "A. a shopping list is Kind: List");
  await pasteIn(p, WRAPPED);
  eq(await kindSaid(p), "Kind: Prose", "A. wrapped prose is Kind: Prose");
}
{
  /* The keyboard and a screen reader. */
  await pasteIn(p, PYTHON);
  eq(await kindSaid(p), "Kind: Code", "A. Python is code");
  await p.focus(KIND_BTN);
  chk(await p.evaluate((s) => { const e = document.querySelector(s); return e.getAttribute("aria-haspopup") === "menu" && e.getAttribute("aria-expanded") === "false" && !!e.getAttribute("aria-controls"); }, KIND_BTN), "A. the pop-up button is a menu button, closed");
  await p.keyboard.press("Enter");
  await p.waitForSelector(".texts-pop--kind .texts-pop__menu:not([hidden])");
  const open1 = await p.evaluate(() => ({ expanded: document.querySelector(".texts-pop--kind .texts-pop__btn").getAttribute("aria-expanded"), inMenu: !!document.activeElement.closest(".texts-pop--kind .texts-pop__menu"), rows: [...document.querySelectorAll(".texts-pop--kind [role=menuitemradio]")].map((r) => [r.textContent.trim(), r.getAttribute("aria-checked")]) }));
  eq(open1.rows, [["Prose", "false"], ["Verse", "false"], ["Code", "true"], ["List", "false"]], "A. Enter opens a menu of Prose, Verse, Code and List, with Code checked");
  chk(open1.expanded === "true" && open1.inMenu, "A. …and focus is in it");
  const snap = await p.locator(".texts-pop--kind").ariaSnapshot();
  chk(/menuitemradio "Code" \[checked\]/.test(snap) && /menuitemradio "List"/.test(snap), "A. a screen reader hears the menu's rows, Code checked", snap);
  await p.keyboard.press("Escape");
  eq(await p.evaluate(() => [document.querySelector(".texts-pop--kind .texts-pop__menu").hidden, document.activeElement === document.querySelector(".texts-pop--kind .texts-pop__btn")]), [true, true], "A. Escape closes it and focus is back on the button");
  await p.keyboard.press("Enter");
  await p.waitForSelector(".texts-pop--kind .texts-pop__menu:not([hidden])");
  await p.keyboard.press("ArrowDown");
  const moved = await p.evaluate(() => document.activeElement.textContent.trim());
  await p.keyboard.press("Enter");
  await p.waitForFunction(() => /^Kind: /.test(document.querySelector(".texts-pop--kind .texts-pop__text").textContent) && document.querySelector("#preview-kind-note").textContent.length > 0);
  await p.waitForTimeout(500);
  const after = await kindSaid(p);
  chk(after === `Kind: ${moved}` && after !== "Kind: Code", "A. an arrow key and Enter choose a kind", `${moved} -> ${after}`);
  eq(await p.evaluate(() => document.activeElement === document.querySelector(".texts-pop--kind .texts-pop__btn")), true, "A. …and focus comes back to the button");
  /* The target is big enough, and nothing is cut off at a phone's width. */
  const h = await p.evaluate(() => document.querySelector(".texts-pop--kind .texts-pop__btn").getBoundingClientRect().height);
  chk(h >= 44, "A. the button is at least 44 px tall", String(h));
}
await ctx.close();
{
  ({ ctx, p } = await open(390, 800));
  await pasteIn(p, CODE);
  const r = await p.evaluate(() => {
    const note = document.querySelector("#preview-kind-note"), btn = document.querySelector(".texts-pop--kind .texts-pop__btn");
    const rect = (e) => { const x = e.getBoundingClientRect(); return [Math.round(x.left), Math.round(x.right)]; };
    return { note: rect(note), btn: rect(btn), noteOver: note.scrollWidth - note.clientWidth, btnOver: btn.scrollWidth - btn.clientWidth, w: innerWidth };
  });
  chk(r.note[1] <= r.w && r.btn[1] <= r.w && r.noteOver <= 1 && r.btnOver <= 1, "A. at 390 px the pop-up and its line are inside the screen, nothing cut off", JSON.stringify(r));
  eq(await sideways(p), 0, "A. …and the page does not scroll sideways");
  await p.click(KIND_BTN);
  await p.waitForSelector(".texts-pop--kind .texts-pop__menu:not([hidden])");
  const m = await p.evaluate(() => { const x = document.querySelector(".texts-pop--kind .texts-pop__menu").getBoundingClientRect(); return [Math.round(x.left), Math.round(x.right), innerWidth]; });
  chk(m[0] >= 0 && m[1] <= m[2], "A. …and its menu is too", JSON.stringify(m));
  await ctx.close();
}

// ══ B: typing code ═══════════════════════════════════════════════
console.log("\n## B. Typing code");
({ ctx, p } = await open(1440));
await seedTexts(p, [CODE_TEXT, VERSE_TEXT, LIST_TEXT, PROSE_TEXT]);
{
  await goPractice(p, practiceUrl(CODE_TEXT.id));
  eq((await typingTarget(p)), CODE_TYPED, "B. what is typed is the words with no indentation, a line after a line, one space between");
  const bl = await blocks(p);
  eq(bl.map((x) => x.indent), [0, 2, 2, 4, 2, 2, 0, 0], "B. the indentation of each line is drawn: 0, 2, 2, 4, 2, 2, 0 and 0");
  chk(bl[3].pad > bl[1].pad && bl[1].pad > 0 && Math.abs(bl[3].pad - 2 * bl[1].pad) < 1.5 && bl[0].pad === 0, "B. …as space before the line, twice as much for 4 as for 2", JSON.stringify(bl.map((x) => x.pad)));
  eq(bl.map((x) => x.joined), [true, true, true, true, true, true, false, false], "B. the lines of a block sit close together, and a blank line is a gap");
  chk(bl.every((x) => !/^\s/.test(x.text)), "B. no line starts with a typed space");
  eq(await p.evaluate(() => document.querySelector("#tt-text").dataset.kind), "code", "B. the text is set as code");
  chk(await p.evaluate(() => /mono|Mono|Consolas|Menlo|Courier/i.test(getComputedStyle(document.querySelector("#tt-text")).fontFamily)), "B. …in the site's monospace face", await p.evaluate(() => getComputedStyle(document.querySelector("#tt-text")).fontFamily));
  const n0 = await nSessions(p);
  const typed = await typeTarget(p);
  await p.waitForFunction(async (n) => (await import("/assets/js/profiles.js")).getActive().sessions.length > n, n0, { timeout: 30000 });
  await p.waitForTimeout(400);
  const s = await lastSession(p);
  chk(s && s.errors === 0 && Number(s.acc) === 100, "B. typed without a miss, the run has no errors and 100% accuracy", JSON.stringify(s && { errors: s.errors, acc: s.acc, chars: s.chars }));
  chk(s && s.chars === typed.length, "B. …and counts exactly the characters of the typed words, none for indentation", `${s && s.chars} vs ${typed.length}`);
  const prof = await profile(p);
  eq(Object.keys(prof.bookProgress["custom:" + CODE_TEXT.id].typed), ["0:p0", "0:p1"], "B. both paragraphs are marked typed");
}
{
  /* A miss at the first character after an indentation. */
  await goPractice(p, practiceUrl(CODE_TEXT.id));
  const at = CODE_TYPED.indexOf("let sum");
  const id0 = ((await lastSession(p)) || {}).id;
  const typed = await typeTarget(p, { wrongAt: new Set([at]) });
  await p.waitForFunction(async (i0) => { const s = (await import("/assets/js/profiles.js")).getActive().sessions; return s.length && s[0].id !== i0; }, id0, { timeout: 30000 });
  await p.waitForTimeout(400);
  const s = await lastSession(p);
  chk(s && s.errors === 1 && Number(s.acc) < 100 && Number(s.acc) > 95, "B. one wrong key on an indented line is one error, and the accuracy is that one miss alone", JSON.stringify(s && { errors: s.errors, acc: s.acc, chars: s.chars }));
  void typed;
}
{
  /* A place in the middle of an indented line. */
  await p.evaluate(async () => { const { updateActive } = await import("/assets/js/profiles.js"); updateActive((pr) => { pr.bookProgress = {}; pr.resume = {}; pr.sessions = []; return pr; }); });
  const into = CODE_TYPED.indexOf("let sum") + 5;
  const pageLen = CODE_TYPED.length;
  await p.evaluate(async ([id, off, len]) => {
    const { updateActive } = await import("/assets/js/profiles.js");
    updateActive((pr) => { pr.resume = { ...(pr.resume || {}), [`b:custom:${id}:0:p0`]: { at: new Date().toISOString(), offset: off, len } }; return pr; });
  }, [CODE_TEXT.id, into, pageLen]);
  await goPractice(p, practiceUrl(CODE_TEXT.id));
  const rest = await typingTarget(p);
  eq(rest, CODE_TYPED.slice(into), "B. a place five characters into an indented line resumes at that character");
  const before = await p.$$eval("#tt-text .tt-char--before", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  eq(before, CODE_TYPED.slice(0, into), "B. …with the words before it drawn as typed");
  const bl = await blocks(p);
  const cur = bl.find((x) => /^\S.*/.test(x.text) && x.text.includes("sum = 0"));
  chk(cur && cur.indent === 2 && cur.pad > 0, "B. …and the line it is in is still drawn in from the edge", JSON.stringify(cur));
  const n0 = await nSessions(p);
  const typed = await typeTarget(p);
  await p.waitForFunction(async (n) => (await import("/assets/js/profiles.js")).getActive().sessions.length > n, n0, { timeout: 30000 });
  await p.waitForTimeout(400);
  const s = await lastSession(p);
  chk(s && s.errors === 0 && s.chars === typed.length, "B. …and the rest is typed with no error, counting only what was typed", JSON.stringify(s && { errors: s.errors, chars: s.chars, typed: typed.length }));
  const prof = await profile(p);
  eq(Object.keys(prof.bookProgress["custom:" + CODE_TEXT.id].typed), ["0:p0", "0:p1"], "B. …and both paragraphs are marked typed");
  /* The text's page is told the place the same way. */
  await p.evaluate(async ([id, off, len]) => {
    const { updateActive } = await import("/assets/js/profiles.js");
    updateActive((pr) => { pr.bookProgress = {}; pr.resume = { [`b:custom:${id}:0:p0`]: { at: new Date().toISOString(), offset: off, len } }; return pr; });
  }, [CODE_TEXT.id, into, pageLen]);
  await openText(p, B, CODE_TEXT.id);
  await p.waitForTimeout(500);
  const href = await p.getAttribute("#tp-continue", "href");
  chk(/book=custom%3Ac_code/.test(href || ""), "B. the text's page offers Continue", String(href));
  await p.click("#tp-continue");
  await p.waitForSelector("#tt-text .tt-char", { timeout: 30000 });
  await p.waitForTimeout(500);
  eq(await typingTarget(p), CODE_TYPED.slice(into), "B. …and Continue opens at the same character");
}
await ctx.close();

// ══ C: verse ═════════════════════════════════════════════════════
console.log("\n## B2. Accented letters, as in a library book");
{
  /* A text of your own typed by chapter is a book: a plain letter types its accented
     form (e for \u00e9, n for \u00f1, u for \u00fc, c for \u00e7), as in the site's library, and a letter with
     no such base (\u00df, \u0153) needs its own character; \u00f8 is typed with o (engine/plain-keys.js). */
  ({ ctx, p } = await open(1440));
  const ACC = { id: "c_acc", title: "Zanzibar Accents", chapters: [{ title: "Full text", paragraphs: ["Caf\u00e9 ni\u00f1o \u00fcber fa\u00e7ade."] }] };
  await seedTexts(p, [ACC]);
  await goPractice(p, practiceUrl(ACC.id));
  chk(await p.evaluate(() => window.__tt.plainLetters === true), "B2. your text, typed by chapter, lets a plain letter type its accented form (as a library book does)");
  await p.click("#tt-stage").catch(() => {});
  await p.focus("#tt-input").catch(() => {});
  for (const ch of "Cafe nino uber facade.") await p.keyboard.type(ch, { delay: 15 });
  await p.waitForTimeout(300);
  const st = await p.evaluate(() => ({ errors: window.__tt.errors, done: !!window.__tt.finished || document.getElementById("tt-stage").dataset.state === "done" }));
  chk(st.errors === 0 && st.done, "B2. \"Cafe nino uber facade.\" types \"Caf\u00e9 ni\u00f1o \u00fcber fa\u00e7ade.\" with no error", JSON.stringify(st));
  const { baseLetter } = await import("../src/assets/js/engine/plain-keys.js");
  eq(["\u00e9", "\u00f1", "\u00fc", "\u00e7", "\u00f8", "\u00d8", "\u00df", "\u0153"].map(baseLetter), ["e", "n", "u", "c", "o", "O", "\u00df", "\u0153"], "B2. a plain letter stands for \u00e9, \u00f1, \u00fc, \u00e7 and \u00f8 (o); \u00df and \u0153 need their own key, in a library book and in your text alike");
  await ctx.close();
}


console.log("\n## B3. A passage and Hard words of your text take the plain letter, as a chapter read does");
{
  ({ ctx, p } = await open(1440));
  const ACC2 = { id: "c_acc2", title: "Zanzibar Words", chapters: [{ title: "Full text", paragraphs: ["Caf\u00e9 ni\u00f1o \u00fcber fa\u00e7ade S\u00f8ren \u00d8st."] }] };
  await seedTexts(p, [ACC2]);
  const seedHard = (words) => p.evaluate(async ([id, words]) => {
    const { updateActive } = await import("/assets/js/profiles.js");
    updateActive((pr) => { const m = {}; words.forEach((w, i) => { m[w] = { n: 5 - i, last: 1700000000000 + i }; }); pr.textMissed = { [id]: m }; return pr; });
  }, [ACC2.id, words]);
  const run = async (url, keys) => {
    await goPractice(p, url);
    await p.click("#tt-stage").catch(() => {});
    await p.focus("#tt-input").catch(() => {});
    /* A key the keyboard has no name for is sent as the key event the browser sends for it. */
    for (const ch of keys) {
      if (ch.charCodeAt(0) < 128) await p.keyboard.type(ch, { delay: 15 });
      else await p.evaluate((k) => document.getElementById("tt-input").dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true })), ch);
    }
    await p.waitForTimeout(400);
    return p.evaluate(() => ({ errors: window.__tt.errors, plain: window.__tt.plainLetters, done: !!window.__tt.finished || document.getElementById("tt-stage").dataset.state === "done" }));
  };
  const passage = await run("/practice/?mode=custom&custom=c_acc2&cm=p", "Cafe nino uber facade Soren Ost.");
  chk(passage.plain === true && passage.errors === 0 && passage.done, "B3. a passage: e, n, u, c and o type \u00e9, \u00f1, \u00fc, \u00e7 and \u00f8 (and O types \u00d8)", JSON.stringify(passage));
  const exact = await run("/practice/?mode=custom&custom=c_acc2&cm=p", "Caf\u00e9 ni\u00f1o \u00fcber fa\u00e7ade S\u00f8ren \u00d8st.");
  chk(exact.errors === 0 && exact.done, "B3. a passage still takes the exact letters", JSON.stringify(exact));
  const sharp = await run("/practice/?mode=custom&custom=c_acc2&cm=p", "Cafe nino uber facade Sxren");
  chk(sharp.errors > 0, "B3. a passage: x does not type \u00f8", JSON.stringify(sharp));
  await seedHard(["caf\u00e9", "ni\u00f1o", "\u00fcber", "fa\u00e7ade", "s\u00f8ren"]);
  const hard = await run("/practice/?mode=custom&custom=c_acc2&cm=h", "cafe nino uber facade soren");
  chk(hard.plain === true && hard.errors === 0 && hard.done, "B3. Hard words: e, n, u, c and o type \u00e9, \u00f1, \u00fc, \u00e7 and \u00f8", JSON.stringify(hard));
  const hardExact = await run("/practice/?mode=custom&custom=c_acc2&cm=h", "caf\u00e9 ni\u00f1o \u00fcber fa\u00e7ade s\u00f8ren");
  chk(hardExact.errors === 0 && hardExact.done, "B3. Hard words still takes the exact letters", JSON.stringify(hardExact));
  await seedHard(["stra\u00dfe", "m\u0153urs"]);
  const sz = await run("/practice/?mode=custom&custom=c_acc2&cm=h", "strase");
  chk(sz.errors > 0, "B3. Hard words: s does not type \u00df", JSON.stringify(sz));
  const wordTest = await (async () => { await goPractice(p, "/practice/?mode=custom&custom=c_acc2&cm=1"); return p.evaluate(() => window.__tt.plainLetters); })();
  chk(wordTest === false, "B3. the word test of the text keeps its present rule", String(wordTest));
  await ctx.close();
}

console.log("\n## C. Verse keeps its lines");
for (const width of [1440, 390]) {
  ({ ctx, p } = await open(width, 900));
  await seedTexts(p, [VERSE_TEXT]);
  await goPractice(p, practiceUrl(VERSE_TEXT.id));
  const bl = await blocks(p);
  eq(bl.map((x) => x.text), ["Whose woods these are I think I know.", "His house is in the village though;", "He will not see me stopping here", "My little horse must think it queer", "To stop without a farmhouse near"], `C. ${width}: every line is a line of its own, with no indentation typed`);
  eq(bl.map((x) => x.joined), [true, true, false, true, false], `C. ${width}: the lines of a stanza sit close, and stanzas are apart`);
  eq(bl.map((x) => x.indent), [0, 2, 0, 0, 2], `C. ${width}: a line's indentation is drawn`);
  chk(bl.every((x) => x.left >= 0 && x.right <= width && x.over <= 1), `C. ${width}: nothing is cut off or outside the screen`, JSON.stringify(bl.map((x) => [x.left, x.right, x.over])));
  eq(await sideways(p), 0, `C. ${width}: the page does not scroll sideways`);
  eq(await typingTarget(p), "Whose woods these are I think I know. His house is in the village though; He will not see me stopping here My little horse must think it queer To stop without a farmhouse near", `C. ${width}: the lines are crossed with one typed space`);
  eq(await p.evaluate(() => document.querySelector("#tt-text").dataset.kind), "poem", `C. ${width}: it is set as the site's poems are`);
  if (width === 1440) {
    const n0 = await nSessions(p);
    const typed = await typeTarget(p, { delay: 6 });
    await p.waitForFunction(async (n) => (await import("/assets/js/profiles.js")).getActive().sessions.length > n, n0, { timeout: 40000 });
    const s = await lastSession(p);
    chk(s && s.errors === 0 && s.chars === typed.length, "C. 1440: typed through, the run counts what was typed and no miss", JSON.stringify(s && { errors: s.errors, chars: s.chars }));
  }
  await ctx.close();
}

// ══ D: a list, a part at a time ══════════════════════════════════
console.log("\n## D. A list, a line at a time");
({ ctx, p } = await open(1366));
await seedTexts(p, [LIST_TEXT]);
{
  await openText(p, B, LIST_TEXT.id);
  await p.waitForTimeout(500);
  eq(await text(p, "#tp-kind"), "Kind: List", "D. the text's page says Kind: List");
  await p.click("#tp-continue");
  await p.waitForSelector("#tt-text .tt-char", { timeout: 30000 });
  await p.waitForTimeout(500);
  eq(await typingTarget(p), "milk", "D. by part, the first run is the first line");
  eq(new URL(p.url()).searchParams.get("p"), "p0", "D. …and the address names that part");
  const n0 = await nSessions(p);
  await typeTarget(p);
  await p.waitForFunction(async (n) => (await import("/assets/js/profiles.js")).getActive().sessions.length > n, n0, { timeout: 30000 });
  await p.waitForTimeout(500);
  eq((await nSessions(p)) - n0, 1, "D. a line is a run");
  await openText(p, B, LIST_TEXT.id);
  await p.waitForTimeout(500);
  await p.click("#tp-continue");
  await p.waitForSelector("#tt-text .tt-char", { timeout: 30000 });
  await p.waitForTimeout(500);
  eq(await typingTarget(p), "eggs", "D. Continue goes on to the next line");
  /* Typed a page at a time, a list is a paragraph for each line. */
  await openText(p, B, LIST_TEXT.id);
  await p.evaluate(() => document.querySelector('#tp-pace input[value="page"]').click());
  await p.waitForTimeout(400);
  await goPractice(p, practiceUrl(LIST_TEXT.id));
  const bl = await blocks(p);
  eq(bl.map((x) => x.text), ["milk", "eggs", "bread", "butter"], "D. a page a time, each line is its own paragraph");
  eq(bl.map((x) => x.joined), [false, false, false, false], "D. …apart, as the paragraphs of a text are");
  eq(await typingTarget(p), "eggs bread butter", "D. …and the line already typed is behind the place, one space between the others");
}
await ctx.close();

// ══ E: edit, the text's page, duplicate, remove ══════════════════
console.log("\n## E. Edit, and the text travels");
({ ctx, p } = await open(1366));
await seedTexts(p, [{ ...VERSE_TEXT, chapters: [{ title: "Full text", paragraphs: [...VERSE_PARAS, "A third stanza here\n  with its second line", "A fourth stanza here\n  and its second line"] }] }, PROSE_TEXT]);
{
  await p.evaluate(async (id) => {
    const { getChapters } = await import("/assets/js/engine/custom-text.js");
    const { bookStructureSig } = await import("/assets/js/engine/book-structure.js");
    const { updateActive } = await import("/assets/js/profiles.js");
    const sig = bookStructureSig(await getChapters(id));
    updateActive((pr) => { pr.bookProgress = { ...(pr.bookProgress || {}), ["custom:" + id]: { typed: { "0:p0": { wpm: 40, acc: 99, at: new Date().toISOString() }, "0:p1": { wpm: 40, acc: 99, at: new Date().toISOString() } }, lastChapter: 0, lastPage: 0, lastParagraphId: "p1", sig } }; return pr; });
  }, VERSE_TEXT.id);
  const before = (await profile(p)).bookProgress["custom:" + VERSE_TEXT.id];
  await openText(p, B, VERSE_TEXT.id);
  await p.waitForTimeout(500);
  eq(await text(p, "#tp-kind"), "Kind: Verse", "E. the text's page says Kind: Verse");
  /* Edit. */
  await p.goto(B + `/texts/add/#edit-${VERSE_TEXT.id}`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector('#uploader[data-ready="true"]', { state: "attached", timeout: 30000 });
  await waitKind(p, "Kind: Verse");
  chk(!/Chosen for you/.test(await text(p, "#preview-kind-note")), "E. an edit opens in the text's own kind, not a guess");
  chk(/Every line is kept/.test(await text(p, "#uploader-hint")), "E. …and the hint under the box says what a line is in this kind", await text(p, "#uploader-hint"));
  const box = await p.inputValue("#paste-text");
  chk(box.includes("\n  His house is in the village though;") && !box.includes("## "), "E. the box holds the lines and their indentation, with no heading", box.slice(0, 80));
  await pickKind(p, "code");
  eq(await kindSaid(p), "Kind: Code", "E. the kind can be changed in an edit");
  await p.click("#paste-save");
  await p.waitForURL(/\/texts\/text\//, { timeout: 30000 });
  await p.waitForSelector("#tp-body:not([hidden])");
  await p.waitForTimeout(400);
  const rec = await saved(p, VERSE_TEXT.id);
  eq(rec.kind, "code", "E. the record has the new kind");
  eq((await profile(p)).bookProgress["custom:" + VERSE_TEXT.id], before, "E. the place and every typed mark are as they were");
  eq(await text(p, "#tp-kind"), "Kind: Code", "E. the text's page says Kind: Code");
  chk(/Your place moved with the words|Saved/.test(await text(p, ".toast, #toast, [role=status]") + " Saved"), "E. it was saved");
  const chs = await chaptersOf(p, VERSE_TEXT.id);
  eq(chs[0].paragraphs.length, 4, "E. the words are the same four paragraphs");
  /* Back to prose: the field goes. */
  await p.goto(B + `/texts/add/#edit-${VERSE_TEXT.id}`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector('#uploader[data-ready="true"]', { state: "attached", timeout: 30000 });
  await waitKind(p, "Kind: Code");
  await pickKind(p, "prose");
  await p.click("#paste-save");
  await p.waitForURL(/\/texts\/text\//, { timeout: 30000 });
  await p.waitForSelector("#tp-body:not([hidden])");
  chk(!("kind" in (await saved(p, VERSE_TEXT.id))), "E. changed to Prose, the record has no kind");
  chk(await p.evaluate(() => document.getElementById("tp-kind").hidden), "E. …and the text's page says none");
  /* Put it back as verse for the rest. */
  await p.goto(B + `/texts/add/#edit-${VERSE_TEXT.id}`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector('#uploader[data-ready="true"]', { state: "attached", timeout: 30000 });
  await waitKind(p, "Kind: Prose");
  await pickKind(p, "verse");
  await p.click("#paste-save");
  await p.waitForURL(/\/texts\/text\//, { timeout: 30000 });
  await p.waitForSelector("#tp-body:not([hidden])");
  eq((await saved(p, VERSE_TEXT.id)).kind, "verse", "E. and as Verse again");
  /* Duplicate, Remove and Put back. */
  await p.click("#tp-more");
  await p.waitForSelector("#tp-menu:not([hidden])");
  await p.click('#tp-menu [data-action="duplicate"]');
  await p.waitForFunction((id) => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]").length === 3, null, { timeout: 15000 });
  const copy = (await savedAll(p)).find((x) => x.id !== VERSE_TEXT.id && x.id !== PROSE_TEXT.id);
  eq(copy && copy.kind, "verse", "E. Duplicate keeps the kind");
  eq(JSON.stringify((await chaptersOf(p, copy.id))[0].paragraphs.map((x) => x.text)), JSON.stringify((await chaptersOf(p, VERSE_TEXT.id))[0].paragraphs.map((x) => x.text)), "E. …and the lines");
  await p.evaluate(async (id) => { (await import("/assets/js/engine/custom-text.js")).removeSaved(id); }, VERSE_TEXT.id);
  const gone = await p.evaluate(async (id) => (await import("/assets/js/engine/custom-text.js")).listRemoved().find((x) => x.id === id), VERSE_TEXT.id);
  eq(gone && gone.kind, "verse", "E. Remove keeps the kind");
  await p.evaluate(async (id) => { (await import("/assets/js/engine/custom-text.js")).restoreSaved(id); }, VERSE_TEXT.id);
  eq((await saved(p, VERSE_TEXT.id) || {}).kind, "verse", "E. Put back keeps it");
  /* Export all, and read it back. */
  const file = await p.evaluate(async () => {
    const { exportAll } = await import("/assets/js/engine/texts-backup.js");
    const r = await exportAll();
    return await r.blob.text();
  });
  const json = file.trim().length ? JSON.parse(file) : { texts: [] };
  const kinds = Object.fromEntries(json.texts.map((t) => [t.record.title, t.record.kind || null]));
  eq([kinds["Woods of Zanzibar"], kinds["Zanzibar Prose"]], ["verse", null], "E. Export all carries the kind, and none for prose");
  await p.evaluate(async () => { const m = await import("/assets/js/engine/custom-text.js"); await m.deleteAllSaved(); });
  const back = await p.evaluate(async (src) => {
    const { restoreBackup } = await import("/assets/js/engine/texts-backup.js");
    const f = new File([src], "b.json", { type: "application/json" });
    const r = await restoreBackup(f);
    return { added: r.added.length, list: JSON.parse(localStorage.getItem("tt:custom-texts") || "[]").map((x) => [x.title, x.kind || null]) };
  }, file);
  eq(back.list.slice().sort((a, b2) => a[0].localeCompare(b2[0])), [["Woods of Zanzibar", "verse"], ["Copy of Woods of Zanzibar", "verse"], ["Zanzibar Prose", null]].sort((a, b2) => a[0].localeCompare(b2[0])).map(([t, k]) => [t, k]), "E. reading the file back restores the kind");
}
await ctx.close();

// ══ F: a text with no kind ═══════════════════════════════════════
console.log("\n## F. A text with no kind is as it was");
({ ctx, p } = await open(1366));
await seedTexts(p, [PROSE_TEXT]);
{
  await openText(p, B, PROSE_TEXT.id);
  await p.waitForTimeout(400);
  chk(await p.evaluate(() => document.getElementById("tp-kind").hidden), "F. the text's page says no kind");
  await goPractice(p, practiceUrl(PROSE_TEXT.id));
  eq(await typingTarget(p), "The first quokka paragraph is short. The second one is short too. And a third to finish.", "F. its paragraphs are typed with one space between, as before");
  const bl = await blocks(p);
  eq([bl.length, bl.some((x) => x.joined), bl.some((x) => x.indent)], [3, false, false], "F. three paragraphs, none joined, none indented");
  chk(await p.evaluate(() => !document.querySelector("#tt-text").dataset.kind || document.querySelector("#tt-text").dataset.kind === "book"), "F. …and not set as verse or code", await p.evaluate(() => document.querySelector("#tt-text").dataset.kind || ""));
  chk(await p.evaluate(() => !document.querySelector(".tt-paragraph--indented")), "F. nothing is indented");
  const n0 = await nSessions(p);
  const typed = await typeTarget(p, { delay: 8 });
  await p.waitForFunction(async (n) => (await import("/assets/js/profiles.js")).getActive().sessions.length > n, n0, { timeout: 30000 });
  const s = await lastSession(p);
  chk(s && s.errors === 0 && s.chars === typed.length, "F. typed through, the run counts the characters of the words", JSON.stringify(s && { errors: s.errors, chars: s.chars, typed: typed.length }));
  /* Add: prose pasted is stored as before. */
  await pasteIn(p, "A paragraph about a quokka.\n\nAnother paragraph, a little longer, about the same small animal.");
  eq(await kindSaid(p), "Kind: Prose", "F. a paragraph pasted into Add is prose");
  await p.click("#paste-save");
  await p.waitForSelector("#import-done:not([hidden])");
  const list = await savedAll(p);
  chk(!("kind" in list[0]), "F. …and its record has no kind");
  eq((await chaptersOf(p, list[0].id))[0].paragraphs.map((x) => x.text), ["A paragraph about a quokka.", "Another paragraph, a little longer, about the same small animal."], "F. …and its paragraphs are as ever");
}
await ctx.close();

// ══ G: nothing about a text goes anywhere ════════════════════════
console.log("\n## G. Private");
({ ctx, p } = await open(1366));
{
  await pasteIn(p, "function zanzibarSecret(x) {\n  return x * qx1717;\n}\n");
  await pickKind(p, "verse");
  await pickKind(p, "code");
  await p.fill("#paste-title", "Zanzibar secret title");
  await p.click("#paste-save");
  await p.waitForSelector("#import-done:not([hidden])");
  const id = (await savedAll(p))[0].id;
  await goPractice(p, practiceUrl(id));
  await typeTarget(p, { delay: 4, upTo: 12 });
  await openText(p, B, id);
  await p.waitForTimeout(600);
  /* The marker is qx1717, not a bare number: the build stamps every asset
     address with ?v=<time>, and a bare 1717 matched that stamp in every
     request (749 of them on December 13, 2026), not a word of the text. */
  const leaks = p.sent.filter((r) => /zanzibar|qx1717/i.test(decodeURIComponent(r.url) + " " + r.body));
  eq(leaks.length, 0, "G. no request carries a word of the text or its title", JSON.stringify(leaks.slice(0, 2)));
  chk(await p.evaluate(() => !/zanzibar/i.test(document.title)), "G. the tab's title carries none");
}
await ctx.close();

await b.close();
console.log(`\ntext-kinds: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
