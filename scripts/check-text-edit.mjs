#!/usr/bin/env node
/* Edit and duplicate (plans/your-texts.md, release 8; findings 13 and 16):
   More on a text's page gains Edit, which opens the text in the add
   page's box with its chapters and carries the place across the words
   that changed, and Duplicate, which makes a second text.

   Node half (no BASE_URL needed):
     A. The box: a text written into it and read back is the text it was,
        paragraph for paragraph and chapter title for chapter title, for a
        text of several chapters, one of a single chapter with no heading,
        the bundled sample, a text whose words hold #, *, _, \\ and lines
        that look like headings, and texts that came from an EPUB or a Word
        file (their own chapters, some of them short).
     B. The place carrier (engine/text-carry.js), exhaustively: an
        unchanged text keeps everything; a typo fixed in one paragraph
        loses that mark only; a paragraph inserted before the place shifts
        it by one; the place's paragraph deleted moves on to what follows
        the nearest paragraph before it that is left; chapters reordered
        and added; repeated paragraphs map first to first; everything
        replaced gives an empty place; a spot part way in a paragraph keeps
        its offset, or goes with the paragraph that changed; the numbers of
        a chapter follow its title.
     C. The bound: two million characters in tens of thousands of
        paragraphs, matched in a stated time, for an unchanged text, a text
        with an edit in every hundredth paragraph, and the texts that are
        hardest for a diff (every paragraph the same, the order reversed).
     D. Copy of <title>: the title rule.

   Browser half (BASE_URL):
     E. Edit: More holds it, and it opens Add a text at #edit-<id>, with its
        heading, its back link, its title, its box of chapters, Save
        changes and Cancel, no file, and focus in the box.
     F. The round trip, in the page: opening Edit and saving with no change
        leaves the stored chapters as they were, for every text of A.
     G. The place across a real edit, on the practice page: type a page,
        fix a typo in a typed paragraph and add a paragraph, save, and
        Continue opens at the same words; the bar is right; the edited
        paragraph is untyped again; the numbers are the same.
     H. The text keeps its id, folder, Save as lesson switch, created date
        and place on the list; its length, count and chapters change.
     I. A refused write says so and leaves the old text whole; a text too
        long, or with no room, is refused plainly and nothing else is
        deleted.
     J. Cancel changes nothing; the browser's question before leaving is
        asked only when something was changed.
     K. Duplicate: the title, a new id, no place, no numbers, not a lesson,
        first on the list, its folder, room.
     L. Search finds the new words after an edit, and not the old.
     M. From the keyboard alone, with focus where it should be on arrival
        and after saving.
     N. 390 and 1440 px: nothing cut off, nothing sideways, every control
        44 px.
     O. Nothing about an edit leaves the page: no request, event or address
        carries the title, the id beyond the fragment or a word of the text.
     P. A removed text cannot be edited. The guide says what is true.

   Usage: node scripts/check-text-edit.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-text-edit.mjs */
import { readFile } from "node:fs/promises";
import { chromium } from "./lib/gate-browser.mjs";
import { openText, openAdd, clearTexts, seedTexts, typingTarget } from "./lib/texts-pages.mjs";
import { compose } from "../src/assets/js/engine/import-prep.js";
import { buildChapters } from "../src/assets/js/engine/chapter-detect.js";
import { chaptersToBox, boxToChapters, fits } from "../src/assets/js/engine/text-box.js";
import { carryPlace, matchParagraphs, chapterMap, MAX_DEPTH } from "../src/assets/js/engine/text-carry.js";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
const eq = (a, b, n) => chk(JSON.stringify(a) === JSON.stringify(b), n, JSON.stringify(a) === JSON.stringify(b) ? "" : `got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err?.message ?? err}`);
  console.log("\nRUN ABORTED: the counts below are partial.");
  process.exit(1);
});

/* ══ A: the box is lossless ═══════════════════════════════════════ */
console.log("\n## A. A text written into the box and read back is the text it was");
const long = (tag, n) => Array.from({ length: n }, (_, i) => `${tag} sentence number ${i} is here, and it goes on a little so the body passes eighty characters.`).join("\n\n");
const PER_TEXT = 12000000;
const stored = (raw, chapters = null) => compose({ raw: chapters ? chapters.map((c) => `${c.title}\n\n${c.body}`).join("\n\n") : raw, clean: true, paste: !chapters, chapters, perText: PER_TEXT }).record.structure;
const roundTrip = (structure) => compose({ raw: chaptersToBox(structure), clean: true, edit: true, perText: PER_TEXT }).record.structure;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const FIX = {};
FIX["several chapters"] = stored(`CHAPTER I\n\n${long("One", 4)}\n\nCHAPTER II\n\n${long("Two", 5)}\n\nCHAPTER III\n\n${long("Three", 3)}`);
FIX["one chapter, no heading"] = stored(long("Plain", 9));
FIX["a short text"] = stored("Just a line to type.");
FIX["marks and lines that look like headings"] = stored([
  "Part 1", "",
  "# a hash line that is only words, with *stars*, _underscores_ and `ticks`, [brackets] and a back\\slash \\# kept as it is.", "",
  "#hashtag at the start of a paragraph, and **bold** and __bold__ and 1. a list that is not one.", "",
  "## looks like a Markdown heading but is words in a paragraph of a text that someone typed in.", "",
  "\\\\ two backslashes at the start, and then a line in capitals below.", "",
  "THE END OF ALL THINGS IN THE WORLD", "",
  "- a dash first, > a quote mark, + a plus, and the rest of a paragraph that is long enough to stay.", "",
  long("Body", 3),
].join("\n"));
FIX["EPUB with its own chapters, some short"] = stored(null, [
  { title: "Title page", body: "A Short Book" },
  { title: "Dedication", body: "For the people who read it twice." },
  { title: "Chapter 1: The harbor", body: long("Harbor", 3) },
  { title: "Chapter 1: The harbor", body: long("Again", 2) },
  { title: "A title  with   spaces and # a hash", body: long("Odd", 2) },
  { title: "Notes", body: "# not a heading\n\n* nor this one" },
]);
FIX["Word file, one chapter with a title"] = buildChapters([{ title: "The Only Chapter", body: long("Only", 4) }]);
FIX["a chapter called Full text among others"] = buildChapters([{ title: "Full text", body: long("A", 2) }, { title: "Other", body: long("B", 2) }]);
const sample = JSON.parse(await readFile(new URL("../src/data/custom-sample.json", import.meta.url), "utf8"));
FIX["the bundled sample"] = stored(sample.text);
for (const [name, st] of Object.entries(FIX)) {
  const back = roundTrip(st);
  chk(st.length > 0, `A. ${name}: there is a text to test`, `${st.length} chapters, ${st.reduce((n, c) => n + c.paragraphs.length, 0)} paragraphs`);
  chk(fits(st), `A. ${name}: the box can hold it without loss (fits)`);
  eq([back.length, back.map((c) => c.paragraphs.length)], [st.length, st.map((c) => c.paragraphs.length)], `A. ${name}: the same number of chapters and paragraphs`);
  eq(back.map((c) => c.title), st.map((c) => c.title), `A. ${name}: the same chapter titles`);
  chk(same(back, st), `A. ${name}: every paragraph, its text and its id, exactly as stored`);
}
{
  /* The import's own finder is not lossless: say why the box has its own reader. */
  const st = FIX["EPUB with its own chapters, some short"];
  const viaImport = compose({ raw: chaptersToBox(st), clean: true, paste: true, perText: PER_TEXT }).record.structure;
  chk(!same(viaImport, st), "A. the import's finder, given the same box, does not give the text back (so the box has its own reader)");
  /* Whitespace in a title or a blank line with spaces. */
  const b = boxToChapters("## One\n\nfirst\n \nsecond\n\n##   Two   \n\nthird");
  eq(b.map((c) => [c.title, c.paragraphs]), [["One", ["first", "second"]], ["Two", ["third"]]], "A. a blank line that holds spaces still ends a paragraph, and a heading is trimmed");
  eq(boxToChapters("just words\n\nmore words").map((c) => c.title), ["Full text"], "A. words with no heading are one chapter, Full text");
  eq(boxToChapters("before\n\n## Later\n\nafter").map((c) => c.title), ["Opening", "Later"], "A. words before the first heading are Opening");
  eq(boxToChapters("## Empty\n\n## Full\n\nwords").map((c) => c.title), ["Full"], "A. a heading with no words under it is left out, as the import leaves one out");
  eq(boxToChapters("").length, 0, "A. an empty box has no chapters");
  chk(!fits([{ title: "Odd", paragraphs: [{ text: "two\nlines" }] }]), "A. a paragraph with a line break inside is told apart: the page does not open it");
  chk(!fits([{ title: "", paragraphs: [{ text: "no title" }, ] }, { title: "B", paragraphs: [{ text: "b" }] }]), "A. a chapter with no title is told apart too");
}

/* ══ B: the place carrier ═════════════════════════════════════════ */
console.log("\n## B. The place carrier");
const ch = (title, ...texts) => ({ title, paragraphs: texts.map((text) => ({ text })) });
const one = (...texts) => [ch("Full text", ...texts)];
const alpha = (n) => Array.from({ length: n }, (_, i) => `Paragraph ${String.fromCharCode(97 + (i % 26))}${i >= 26 ? i : ""} says something plain.`);
const mark = (i, minute = i) => ({ wpm: 40 + i, acc: 96, at: `2026-12-10T10:${String(minute).padStart(2, "0")}:00.000Z` });
const marks = (keys) => Object.fromEntries(keys.map((k, i) => [k, mark(i)]));
const keysOf = (r) => Object.keys(r.typed).sort();
const P12 = alpha(12);

{
  /* Unchanged. */
  const a = one(...P12);
  const t = marks(["0:p0", "0:p1", "0:p2", "0:p3", "0:p4"]);
  const r = carryPlace({ oldChapters: a, newChapters: one(...P12), typed: t });
  eq(r.typed, t, "B. an unchanged text keeps every mark, with its numbers and its time");
  eq([r.place.flat, r.place.char, r.approx, r.same], [5, 0, false, true], "B. and its place, and says nothing changed");
  eq(r.spots, {}, "B. and makes no spot of its own");
  eq(r.last, { chapter: 0, page: 0, paragraphId: "p4" }, "B. the last chapter, page and paragraph are where they were");
  eq([r.kept, r.lost], [5, 0], "B. five kept, none lost");
}
{
  /* A typo fixed in one paragraph. */
  const a = one(...P12);
  const t = marks(["0:p0", "0:p1", "0:p2", "0:p3", "0:p4"]);
  const b = P12.slice(); b[2] = "Paragraph c says something plain, and now it is fixed.";
  const r = carryPlace({ oldChapters: a, newChapters: one(...b), typed: t });
  eq(keysOf(r), ["0:p0", "0:p1", "0:p3", "0:p4"], "B. a typo fixed in one paragraph loses that paragraph's mark only");
  eq([r.place.flat, r.approx, r.lost], [5, false, 1], "B. and the place stays where it was");
  eq(r.typed["0:p3"], t["0:p3"], "B. the others keep their numbers");
}
{
  /* A paragraph inserted before the place. */
  const a = one(...P12);
  const t = marks(["0:p0", "0:p1", "0:p2", "0:p3", "0:p4"]);
  const b = P12.slice(); b.splice(2, 0, "A new paragraph, put in between two typed ones.");
  const r = carryPlace({ oldChapters: a, newChapters: one(...b), typed: t });
  eq(keysOf(r), ["0:p0", "0:p1", "0:p3", "0:p4", "0:p5"], "B. a paragraph inserted before the place shifts the marks after it by one");
  eq([r.place.flat, r.place.para, r.approx], [6, 6, false], "B. and the place by one");
  eq(r.last, { chapter: 0, page: 1, paragraphId: "p5" }, "B. the last page follows (paragraph 6 is on page 2)");
  // A paragraph added at the very end, and at the very start.
  const e = carryPlace({ oldChapters: a, newChapters: one(...P12, "One more at the end."), typed: t });
  eq([e.place.flat, keysOf(e).length], [5, 5], "B. a paragraph added after the place leaves it");
  const s = carryPlace({ oldChapters: a, newChapters: one("Something at the start.", ...P12), typed: t });
  eq([s.place.flat, keysOf(s)], [6, ["0:p1", "0:p2", "0:p3", "0:p4", "0:p5"]], "B. and one added at the start moves everything down one");
}
{
  /* An insertion exactly at the place. */
  const a = one(...P12);
  const t = marks(["0:p0", "0:p1", "0:p2"]);
  const b = P12.slice(); b.splice(3, 0, "A new paragraph exactly where you were.");
  const r = carryPlace({ oldChapters: a, newChapters: one(...b), typed: t });
  eq([r.place.flat, r.approx], [4, false], "B. a paragraph put in exactly at the place: the place stays with its own words, by a spot at their start");
  eq(r.spots, { "0:p0": { at: r.spots["0:p0"].at, offset: b.slice(0, 4).reduce((n, x) => n + x.length + 1, 0), len: b.slice(0, 6).reduce((n, x, i) => n + x.length + (i ? 1 : 0), 0) } }, "B. the spot is the start of that paragraph in its page");
  // At the start of a page there is no spot to make: it opens one paragraph earlier, and says so.
  const c = P12.slice(); c.splice(5, 0, "Put in at the place, which is now the start of a page.");
  const t5 = marks(["0:p0", "0:p1", "0:p2", "0:p3", "0:p4"]);
  const r2 = carryPlace({ oldChapters: a, newChapters: one(...c), typed: t5 });
  eq([r2.place.flat, r2.approx], [5, true], "B. the start of a page has no way to be kept but a mark: the place opens one paragraph earlier, and is marked approximate");
}
{
  /* The place's paragraph deleted, and changed. */
  const a = one(...P12);
  const t = marks(["0:p0", "0:p1", "0:p2", "0:p3", "0:p4"]);
  const del = P12.slice(); del.splice(5, 1);
  const r = carryPlace({ oldChapters: a, newChapters: one(...del), typed: t });
  eq([r.place.flat, r.approx, keysOf(r).length], [5, false, 5], "B. the place's own paragraph deleted: the place is the paragraph that follows the nearest one before it that is left");
  const chg = P12.slice(); chg[5] = "The place's own paragraph, written again.";
  const r2 = carryPlace({ oldChapters: a, newChapters: one(...chg), typed: t });
  eq([r2.place.flat, r2.approx], [5, false], "B. the place's own paragraph changed: the place is its new words, from the start");
  // The paragraph before the place deleted: its mark goes, the place stays with its words.
  const prev = P12.slice(); prev.splice(4, 1);
  const r3 = carryPlace({ oldChapters: a, newChapters: one(...prev), typed: t });
  eq([keysOf(r3), r3.place.flat], [["0:p0", "0:p1", "0:p2", "0:p3"], 4], "B. the last typed paragraph deleted: the place is the paragraph that was next");
  // Everything from the place on deleted: the place is the end.
  const cut = P12.slice(0, 5);
  const r4 = carryPlace({ oldChapters: a, newChapters: one(...cut), typed: t });
  eq([r4.place.done, r4.approx], [true, false], "B. everything from the place on deleted: the text is typed to the end");
  // A paragraph added after a finished text is where Continue goes.
  const all = marks(P12.map((_, i) => `0:p${i}`));
  const r5 = carryPlace({ oldChapters: a, newChapters: one(...P12, "Added after the end of a finished text."), typed: all });
  eq([r5.place.flat, r5.place.done || false], [12, false], "B. a paragraph added after a finished text is where you go on");
}
{
  /* Everything replaced. */
  const a = one(...P12);
  const t = marks(["0:p0", "0:p1", "0:p2", "0:p3"]);
  const r = carryPlace({ oldChapters: a, newChapters: one(...alpha(5).map((x) => "New " + x)), typed: t });
  eq([r.typed, r.spots, r.place, r.last], [{}, {}, null, { chapter: 0, page: 0, paragraphId: null }], "B. everything replaced gives an empty place at the start");
  eq([r.kept, r.lost], [0, 4], "B. and says four marks were lost");
}
{
  /* Chapters: reordered, added at the start, removed. */
  const A = [ch("One", "a1 is a plain paragraph.", "a2 is a plain paragraph."), ch("Two", "b1 is a plain paragraph.", "b2 is a plain paragraph."), ch("Three", "c1 is a plain paragraph.", "c2 is a plain paragraph.")];
  const t = marks(["0:p0", "0:p1", "1:p0", "1:p1", "2:p0"]);
  const re = [A[2], A[0], A[1]];
  const r = carryPlace({ oldChapters: A, newChapters: re, typed: t });
  eq(keysOf(r), ["0:p0", "1:p0", "1:p1", "2:p0", "2:p1"], "B. chapters reordered: each mark goes with its paragraph to its new chapter");
  eq([r.place.ch, r.place.para], [0, 1], "B. and the place is the paragraph after the last one typed, wherever it went");
  eq(r.chapterMap, [1, 2, 0], "B. the numbers of each chapter follow its title");
  const pre = [ch("Zero", "z1 is a plain paragraph.", "z2 is a plain paragraph."), ...A];
  const r2 = carryPlace({ oldChapters: A, newChapters: pre, typed: t });
  eq(keysOf(r2), ["1:p0", "1:p1", "2:p0", "2:p1", "3:p0"], "B. a chapter added at the start: every mark moves down one chapter");
  eq([r2.place.ch, r2.place.para, r2.chapterMap], [3, 1, [1, 2, 3]], "B. the place and the chapter numbers follow");
  eq(r2.last, { chapter: 3, page: 0, paragraphId: "p0" }, "B. the last chapter and page follow");
  const rm = [A[0], A[2]];
  const r3 = carryPlace({ oldChapters: A, newChapters: rm, typed: t });
  eq([keysOf(r3), r3.chapterMap], [["0:p0", "0:p1", "1:p0"], [0, null, 1]], "B. a chapter removed: its marks are lost, the numbers of the others follow their titles, and its own is dropped");
  // The same title more than once lines up by position.
  const D = [ch("Full text", "x is a paragraph."), ch("Full text", "y is a paragraph.")];
  eq(chapterMap(D, D), [0, 1], "B. chapters that line up by title and order stay as they are, though two share a title");
  eq(chapterMap([ch("A", "a"), ch("B", "b")], [ch("B", "b"), ch("A", "a"), ch("C", "c")]), [1, 0], "B. a title that is the only one of its name is followed");
  eq(chapterMap([ch("A", "a"), ch("A", "a")], [ch("B", "a"), ch("A", "a")]), [null, 1], "B. a title that is not the only one of its name stays only where it lines up");
  // A paragraph moved to another chapter keeps its mark at its new place.
  const mv = [ch("One", "a1 is a plain paragraph."), ch("Two", "a2 is a plain paragraph.", "b1 is a plain paragraph.", "b2 is a plain paragraph."), A[2]];
  const r4 = carryPlace({ oldChapters: A, newChapters: mv, typed: marks(["0:p0", "0:p1", "1:p0"]) });
  eq(keysOf(r4), ["0:p0", "1:p0", "1:p1"], "B. a paragraph moved to the chapter after keeps its mark at its new number");
}
{
  /* Repeated paragraphs map first to first, second to second. */
  const A = one("x is here.", "y is here.", "x is here.", "y is here.", "x is here.");
  const B = one("x is here.", "z is new.", "y is here.", "x is here.", "y is here.", "x is here.");
  eq(Array.from(matchParagraphs(["x", "y", "x", "y", "x"], ["x", "z", "y", "x", "y", "x"])), [0, 2, 3, 4, 5], "B. repeated paragraphs map first to first and second to second, in order");
  eq(Array.from(matchParagraphs(["s", "s", "s"], ["s", "s", "s", "s"])), [0, 1, 2], "B. three of one text against four map to the first three");
  eq(Array.from(matchParagraphs(["s", "s", "s", "s"], ["s", "s"])), [0, 1, -1, -1], "B. four against two: the first two");
  eq(Array.from(matchParagraphs(["a", "b", "c", "b"], ["a", "x", "b", "c", "b"])), [0, 2, 3, 4], "B. a repeated paragraph is matched around the one that is the only one of its text");
  const t = marks(["0:p0", "0:p1", "0:p2", "0:p3", "0:p4"]);
  const r = carryPlace({ oldChapters: A, newChapters: B, typed: t });
  eq(keysOf(r), ["0:p0", "0:p2", "0:p3", "0:p4", "0:p5"], "B. five typed paragraphs of a repeating text each keep a mark, at the repeat they were");
  eq(Array.from(matchParagraphs(["p", "q", "r"], ["r", "q", "p"])), [2, 1, 0], "B. paragraphs put in the opposite order are all matched: each mark goes with its words");
  eq(Array.from(matchParagraphs(["a", "b", "c", "d", "e"], ["c", "d", "e", "a", "b"])), [3, 4, 0, 1, 2], "B. a block moved to the end is matched whole");
  eq(Array.from(matchParagraphs(["a", "x", "b"], ["b", "a", "x", "x"])), [1, 2, 0], "B. a moved paragraph that occurs once is matched, and the second x of the new text, which is new, is not");
  // The order of what is matched in order: the longest run keeps its order, the rest follow.
  const keepOrder = matchParagraphs(["k1", "k2", "k3", "k4", "k5", "z"], ["z", "k1", "k2", "k3", "k4", "k5"]);
  eq(Array.from(keepOrder), [1, 2, 3, 4, 5, 0], "B. the long run keeps its order and the one that moved is matched after it");
}
{
  /* A spot part way in a paragraph. */
  const a = one(...P12);
  const spotKey = "1:p1";   // a page is six paragraphs: paragraph 7 is on page 1 (from 0)
  const lens = P12.map((x) => x.length);
  const pageLen = (list, page) => list.slice(page * 6, page * 6 + 6).reduce((n, x, i) => n + x.length + (i ? 1 : 0), 0);
  const startIn = (list, idx) => list.slice(Math.floor(idx / 6) * 6, idx).reduce((n, x) => n + x.length + 1, 0);
  const chOf = (c) => one(...c);
  void spotKey; void lens;
  const spots = { "0:p1": { at: "2026-12-10T11:00:00.000Z", offset: startIn(P12, 8) + 5, len: pageLen(P12, 1) } };
  const typed = marks(["0:p0", "0:p1", "0:p2", "0:p3", "0:p4", "0:p5", "0:p6", "0:p7"]);
  const old = Object.fromEntries(Object.entries(typed).map(([k, v]) => [k, { ...v, at: "2026-12-10T10:30:00.000Z" }]));
  // The spot is newest: the place is paragraph 8, five characters in.
  const same0 = carryPlace({ oldChapters: a, newChapters: chOf(P12), typed: old, spots });
  eq([same0.place.flat, same0.place.char, same0.spots], [8, 5, spots], "B. a spot inside an unchanged paragraph keeps its offset, its length and its time");
  // A paragraph inserted at the start: the spot's paragraph is 9; its page and offset follow.
  const ins = ["Added at the very start of the text."].concat(P12);
  const r = carryPlace({ oldChapters: a, newChapters: chOf(ins), typed: old, spots });
  const want = { offset: startIn(ins, 9) + 5, len: pageLen(ins, 1) };
  eq([r.place.flat, r.place.char, r.spots["0:p1"] && { offset: r.spots["0:p1"].offset, len: r.spots["0:p1"].len }], [9, 5, want], "B. a paragraph put in before it moves the spot to the same words, 5 characters in, in their new page");
  // Page boundary: five paragraphs added before it so its page changes.
  const five = alpha(5).map((x) => "Lead " + x).concat(P12);
  const r2 = carryPlace({ oldChapters: a, newChapters: chOf(five), typed: old, spots });
  eq([r2.place.flat, r2.place.char, Object.keys(r2.spots)], [13, 5, ["0:p2"]], "B. when its page changes the spot is filed under the new page");
  // The spot's paragraph was replaced whole: no spot, and the place is the start of its new words.
  const ed = P12.slice(); ed[8] = "Quite other words stand here now, and nothing of the old ones is left.";
  const r3 = carryPlace({ oldChapters: a, newChapters: chOf(ed), typed: old, spots });
  eq([Object.keys(r3.spots).length, r3.place.flat, r3.place.char], [1, 8, 0], "B. a spot in a paragraph replaced whole goes to the start of the new paragraph");
  chk(!(r3.place.flat === 8 && r3.place.char > 0), "B. a character offset into changed words is never kept");
  eq(keysOf(r3), ["0:p0", "0:p1", "0:p2", "0:p3", "0:p4", "0:p5", "0:p6", "0:p7"], "B. and the marks before it all stay");
  /* An edit inside the place's own paragraph moves the place by exactly the change in length (hard test, December 12, 2026). */
  {
    const t8 = P12[8];
    const at = 20;   // the place is 20 characters into paragraph 8
    const sp = { "0:p1": { at: "2026-12-10T11:00:00.000Z", offset: startIn(P12, 8) + at, len: pageLen(P12, 1) } };
    const go = (text) => { const l = P12.slice(); l[8] = text; return carryPlace({ oldChapters: a, newChapters: chOf(l), typed: old, spots: sp }); };
    const off = (r) => r.spots["0:p1"] && r.spots["0:p1"].offset - startIn(P12, 8);
    eq([off(go("Zz" + t8.slice(2))), go("Zz" + t8.slice(2)).place.char], [at, at], "B. a word before the place changed to one of the same length: the place stays");
    eq(off(go("Z" + t8.slice(3))), at - 2, "B. a word before the place made two characters shorter: the place moves back by two");
    eq(off(go("Zzzzz" + t8.slice(1))), at + 4, "B. a word before the place made four characters longer: the place moves on by four");
    eq(off(go(t8.slice(0, t8.length - 1) + "!?")), at, "B. an edit after the place leaves it alone");
    eq(go(t8.slice(0, at - 3) + "-" + t8.slice(at + 3)).place.char, at - 3, "B. an edit that covers the place puts it at the start of the edit");
    // The place on a space, and at the end of a paragraph, is kept to the character.
    const sp2 = { "0:p1": { at: "2026-12-10T11:00:00.000Z", offset: startIn(P12, 8) + t8.indexOf(" "), len: pageLen(P12, 1) } };
    const same = carryPlace({ oldChapters: a, newChapters: chOf(P12.map((x, i) => (i === 7 ? x.replace(/\w+$/, (w) => w.toUpperCase()) : x))), typed: old, spots: sp2 });
    eq(same.spots["0:p1"].offset, sp2["0:p1"].offset, "B. a place on a space is not moved when another paragraph is edited");
    const sp3 = { "0:p1": { at: "2026-12-10T11:00:00.000Z", offset: startIn(P12, 8) + t8.length, len: pageLen(P12, 1) } };
    const end = carryPlace({ oldChapters: a, newChapters: chOf(P12), typed: old, spots: sp3 });
    eq(end.spots, sp3, "B. a place at the very end of a paragraph is kept");
    const shorter = P12.slice(); shorter[7] = shorter[7].replace(/\w+ /, "");
    const cut = carryPlace({ oldChapters: a, newChapters: chOf(shorter), typed: old, spots: sp2 });
    eq(cut.spots["0:p1"].offset, sp2["0:p1"].offset - (P12[7].length - shorter[7].length), "B. a word taken out of an earlier paragraph moves a place on a space by exactly its length");
  }
  // A spot that does not fit the old text is left out, as the reader leaves it out.
  const bad = carryPlace({ oldChapters: a, newChapters: chOf(P12), typed: {}, spots: { "0:p1": { at: "2026-12-10T11:00:00.000Z", offset: 10, len: 7 } } });
  eq([bad.spots, bad.place], [{}, null], "B. a spot saved for another cut of the page is ignored");
}
{
  /* The place made by a mark after a spot, and several chapters. */
  const A = [ch("One", ...alpha(4)), ch("Two", ...alpha(4).map((x) => "Two " + x))];
  const t = marks(["0:p0", "0:p1", "0:p2", "0:p3", "1:p0"]);
  const r = carryPlace({ oldChapters: A, newChapters: A, typed: t });
  eq([r.place.ch, r.place.para, r.place.flat], [1, 1, 5], "B. in a text of two chapters the place is the paragraph after the last one typed");
  const done = carryPlace({ oldChapters: A, newChapters: A, typed: marks(["0:p0", "0:p1", "0:p2", "0:p3", "1:p0", "1:p1", "1:p2", "1:p3"]) });
  eq([done.place.done, done.last.chapter], [true, 1], "B. a text typed to the end is done, in its last chapter");
  const nothing = carryPlace({ oldChapters: A, newChapters: A, typed: {} });
  eq([nothing.place, nothing.typed, nothing.same], [null, {}, true], "B. a text with nothing typed has no place to carry");
  // Marks against chapters that are not there are lost, not kept.
  const stale = carryPlace({ oldChapters: A, newChapters: A, typed: { "5:p0": mark(0), "0:p9": mark(1), "0:p0": mark(2) } });
  eq([keysOf(stale), stale.lost], [["0:p0"], 2], "B. marks that point at no paragraph are not carried");
}

/* ══ C: the bound ═════════════════════════════════════════════════ */
console.log("\n## C. Two million characters");
{
  const N = 40000;
  const para = (i) => `Paragraph number ${String(i).padStart(6, "0")} holds fifty plain characters.`.slice(0, 50).padEnd(50, ".");
  const texts = Array.from({ length: N }, (_, i) => para(i));
  const chars = texts.reduce((n, t) => n + t.length, 0);
  chk(chars >= 2000000, "C. the text holds two million characters", `${chars} in ${N} paragraphs`);
  /* The ceiling: MAX_DEPTH passes of O(n log n) work. On a loaded machine
     the whole of each case is well under this. */
  const CEIL_MS = 4000;
  const time = (name, a, b, check) => {
    const t0 = performance.now();
    const m = matchParagraphs(a, b);
    const ms = performance.now() - t0;
    chk(ms < CEIL_MS, `C. ${name}: matched in under ${CEIL_MS} ms`, `${Math.round(ms)} ms`);
    if (check) chk(check(m), `C. ${name}: and matched as it should`);
    return ms;
  };
  time("an unchanged text", texts, texts.slice(), (m) => m.every((x, i) => x === i));
  const everyHundredth = texts.map((t, i) => (i % 100 === 50 ? t + " edited" : t));
  time("an edit in every hundredth paragraph", texts, everyHundredth, (m) => m.every((x, i) => (i % 100 === 50 ? x === -1 : x === i)));
  const inserted = texts.slice(); inserted.splice(20000, 0, "A paragraph put in the middle.");
  time("a paragraph put in the middle", texts, inserted, (m) => m[19999] === 19999 && m[20000] === 20001 && m[N - 1] === N);
  const scattered = [];
  for (let i = 0; i < N; i++) { if (i % 7 === 3) scattered.push("New paragraph " + i); scattered.push(texts[i]); }
  time("a new paragraph after every seventh", texts, scattered, (m) => m.every((x) => x >= 0));
  const same = Array.from({ length: N }, () => "The same paragraph, over and over, with nothing else in it.");
  time("every paragraph the same", same, same.concat(["one more"]).map((x, i) => (i === 100 ? "changed" : x)), (m) => m.filter((x) => x >= 0).length >= N - 2);
  time("the order reversed", texts, texts.slice().reverse(), (m) => m.every((x, i) => x === N - 1 - i));
  const shuffled = texts.slice();
  let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (let i = shuffled.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]; }
  time("the paragraphs in a random order", texts, shuffled, (m) => m.every((x, i) => shuffled[x] === texts[i]));
  /* The whole carrier on the same text, marks and a place included. */
  const oldCh = [{ title: "Full text", paragraphs: texts.map((text) => ({ text })) }];
  const newCh = [{ title: "Full text", paragraphs: everyHundredth.map((text) => ({ text })) }];
  const typed = {};
  for (let i = 0; i < 30000; i++) typed[`0:p${i}`] = { wpm: 50, acc: 97, at: `2026-12-10T10:00:00.000Z` };
  const t0 = performance.now();
  const r = carryPlace({ oldChapters: oldCh, newChapters: newCh, typed });
  const ms = performance.now() - t0;
  chk(ms < CEIL_MS, `C. carrying 30,000 marks across 400 edited paragraphs takes under ${CEIL_MS} ms`, `${Math.round(ms)} ms`);
  eq([r.kept, r.lost, r.place.flat], [30000 - 300, 300, 30000], "C. and keeps all but the edited marks, and the place");
  console.log(`  note  the bound: O(MAX_DEPTH * n log n) with MAX_DEPTH = ${MAX_DEPTH}; unchanged input is one pass over its start and end`);
}

/* ══ D: Copy of <title> ═══════════════════════════════════════════ */
console.log("\n## D. The title of a copy");
{
  const { copyTitle } = await import("../src/assets/js/engine/text-title.js");
  eq(copyTitle("Quiet harbor"), "Copy of Quiet harbor", "D. Copy of, and the title");
  const t = "word ".repeat(30).trim();
  const c = copyTitle(t);
  chk(c.length <= 80 && c.startsWith("Copy of word") && /word$/.test(c) && !/[…]|\.\.\./.test(c), "D. a long title loses whole words from its end, with no ellipsis and no cut word", `${c.length}: ${c}`);
  eq(c, "Copy of " + "word ".repeat(14).trim(), "D. 'Copy of ' and fourteen words fit in 80, the fifteenth does not");
  eq(copyTitle("x".repeat(90)), "Copy of a text", "D. a title whose first word alone is too long is a plain Copy of a text, never a cut word");
  eq(copyTitle("A title, then a long second part that goes past the limit of eighty characters for sure, yes"), "Copy of A title, then a long second part that goes past the limit of eighty", "D. a title is cut at a word, and a trailing comma is dropped when the cut leaves one");
  eq(copyTitle("  Spaced   out  "), "Copy of Spaced out", "D. spaces are made single");
  eq(copyTitle(""), "Copy of a text", "D. an empty title still makes a title");
}

const B = process.env.BASE_URL;
if (!B) {
  console.log(`\ntext-edit: ${pass} passed, ${fail} failed (node half; set BASE_URL for the browser half)`);
  process.exit(fail ? 1 : 0);
}

const ACCOUNTS = process.env.GT_ACCOUNTS === "1";
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err?.message ?? err}`);
  console.log("\nRUN ABORTED: the counts below are partial.");
  process.exit(1);
});

const b = await chromium.launch();
const open = async ({ width = 1366, height = 900 } = {}) => {
  const ctx = await b.newContext({ viewport: { width, height }, serviceWorkers: "block" });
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
const lsGet = (p, k) => p.evaluate((k) => JSON.parse(localStorage.getItem(k) || "null"), k);
const text = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); return e ? e.textContent.replace(/\s+/g, " ").trim() : null; }, sel);
const shown = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); return !!e && !e.hidden && e.getClientRects().length > 0; }, sel);
const toastText = (p) => p.evaluate(() => { const e = document.querySelector("#toast .toast__text"); return e ? e.textContent : ""; });
const waitToast = (p, re) => p.waitForFunction((src) => { const e = document.querySelector("#toast .toast__text"); return !!e && new RegExp(src).test(e.textContent); }, re.source, { timeout: 8000 }).then(() => true, () => false);
const docOf = (p, id) => p.evaluate(async (id) => { const db = await import("/assets/js/engine/texts-db.js"); return db.getDoc(id); }, id);
const recOf = (p, id) => p.evaluate((id) => (JSON.parse(localStorage.getItem("tt:custom-texts") || "[]").find((x) => x.id === id) || null), id);
const listIds = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]").map((x) => x.id));
const sideways = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const asSeed = (id, title, structure, extra = {}) => ({ id, title, chapters: structure.map((c) => ({ title: c.title, paragraphs: c.paragraphs.map((q) => q.text) })), ...extra });
const profileOf = (p) => p.evaluate(async () => { const { getActive } = await import("/assets/js/profiles.js"); return JSON.parse(JSON.stringify(getActive())); });
/* Open Edit for a text as the page does (its address), and wait until the box holds the words. */
const openEdit = async (p, id, { waitBox = true } = {}) => {
  await p.goto(`${B}/texts/add/#edit-${id}`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector('#uploader[data-ready="true"]', { state: "attached", timeout: 30000 });
  if (waitBox) await p.waitForFunction(() => document.querySelector("#paste-text").value.length > 0 && !document.querySelector("#paste-text").disabled, null, { timeout: 30000 });
};
const statusOf = (p) => text(p, "#import-status-text");
/* What is seen: the words only a screen reader hears are left out. */
const seen_ = (p, sel) => p.evaluate((s) => { const el = document.querySelector(s); if (!el) return ""; const c = el.cloneNode(true); c.querySelectorAll(".visually-hidden").forEach((x) => x.remove()); return c.textContent.replace(/\s+/g, " ").trim(); }, sel);
const para = (tag, n) => Array.from({ length: n }, (_, i) => `${tag} one two three ${i}.`);

/* The same text drawn by the practice page, for real, and the run saved. */
async function typePage(p, id, ch, page) {
  const n0 = ((await profileOf(p)).sessions || []).filter((s) => s.link && s.link.bookSlug === "custom:" + id).length;
  await p.goto(`${B}/practice/?book=${encodeURIComponent("custom:" + id)}&ch=${ch}&page=${page}`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector("#tt-text .tt-char", { timeout: 30000 });
  await p.click("#tt-stage").catch(() => {});
  await p.focus("#tt-input").catch(() => {});
  const target = await typingTarget(p);
  await p.keyboard.type(target, { delay: 70 });
  await p.waitForFunction(async ([id, n]) => {
    const { getActive } = await import("/assets/js/profiles.js");
    return (getActive().sessions || []).filter((s) => s.link && s.link.bookSlug === "custom:" + id).length > n;
  }, [id, n0], { timeout: 30000 });
  await p.waitForTimeout(500);
}

// ══ E: Edit opens Add a text on the text ═════════════════════════
console.log("\n## E. Edit");
const BOOK = { id: "c_editbook", title: "The Edit Book", folder: "School", forLesson: true, chapters: [
  { title: "Chapter One", paragraphs: para("Alpha", 7) },
  { title: "Chapter Two", paragraphs: para("Beta", 7) },
  { title: "Chapter Three", paragraphs: para("Gamma", 7) },
] };
{
  const { ctx, p, seen } = await open();
  await seedTexts(p, [BOOK]);
  await p.evaluate(() => localStorage.setItem("tt:custom-folders", JSON.stringify(["School"])));
  await openText(p, B, BOOK.id);
  /* From the keyboard: More, then Edit. */
  await p.focus("#tp-more");
  await p.keyboard.press("Enter");
  await p.waitForSelector("#tp-menu:not([hidden])");
  const labels = await p.$$eval("#tp-menu .more-menu__label", (els) => els.map((e) => e.textContent.trim()));
  eq(labels, ["Edit", "Duplicate", "Move to folder", "Rename", "Export", "Send as a file", "Remove"], "E. More holds Edit, Duplicate, Move to folder, Rename, Export, Send as a file and Remove (Start over once begun)");
  const edit = await p.$('#tp-menu [data-action="edit"]');
  await edit.focus();
  await p.keyboard.press("Enter");
  await p.waitForSelector('#uploader[data-ready="true"]', { state: "attached", timeout: 30000 });
  await p.waitForFunction(() => document.querySelector("#paste-text").value.length > 0, null, { timeout: 30000 });
  const url = new URL(p.url());
  eq([url.pathname, url.hash, url.search], ["/texts/add/", "#edit-" + BOOK.id, ""], "E. Edit opens Add a text, the id after the #, nothing else in the address");
  chk(!p.url().includes("Edit") && !p.url().includes(encodeURIComponent(BOOK.title)), "E. no title is in the address");
  eq(await text(p, "h1"), "Edit text", "E. the heading reads Edit text");
  eq(await text(p, "#add-back"), BOOK.title, "E. the way back is the text's title");
  eq(await p.getAttribute("#add-back", "href"), `/texts/text/#${BOOK.id}`, "E. and goes to the text's page");
  eq(await p.inputValue("#paste-title"), BOOK.title, "E. the title field holds the title");
  const box = await p.inputValue("#paste-text");
  chk(box.startsWith("## Chapter One\n\nAlpha one two three 0.\n\n") && box.includes("\n\n## Chapter Two\n\n") && box.endsWith("Gamma one two three 6."), "E. the box holds the words, each chapter under its title as a ## line", JSON.stringify(box.slice(0, 60)));
  eq(await text(p, "#paste-save"), "Save changes", "E. the save button reads Save changes");
  chk(await shown(p, "#edit-cancel") && (await text(p, "#edit-cancel")) === "Cancel", "E. Cancel is there");
  eq(await p.getAttribute("#edit-cancel", "href"), `/texts/text/#${BOOK.id}`, "E. and goes back to the text's page");
  chk(!(await shown(p, "#uploader-browse")) && !(await shown(p, "#import-clear")) && !(await shown(p, "#ocr-panel")) && !(await shown(p, "#chapter-adjust")), "E. no file to choose, no Clear, no cleanup panel and no chapter finder");
  chk(await p.evaluate(() => document.querySelector("#uploader-file").disabled), "E. the file input is off");
  eq(await text(p, "#uploader-hint"), "A line starting with ## is a chapter's title. A blank line starts a paragraph.", "E. one line says how the box reads");
  chk(await p.evaluate(() => document.activeElement.id === "paste-text" && document.activeElement.selectionStart === 0 && document.querySelector("#paste-text").scrollTop === 0), "E. focus is in the box, at its start");
  await p.waitForSelector("#import-preview:not([hidden])", { timeout: 15000 });
  eq(await text(p, "#preview-stats"), "105 words · 3 chapters · 21 parts", "E. the preview counts what will be typed");
  chk(/^Add a text\b/.test(await p.title()) && !(await p.title()).includes(BOOK.title), "E. the document's title is still Add a text: the text's title is not in it, so no tracker is sent it", await p.title());
  /* A file dropped on the box is not read. */
  await p.evaluate(() => {
    const dt = new DataTransfer(); dt.items.add(new File(["Some words"], "x.txt", { type: "text/plain" }));
    document.querySelector("#uploader").dispatchEvent(new DragEvent("drop", { dataTransfer: dt, bubbles: true, cancelable: true }));
  });
  await p.waitForTimeout(300);
  eq(await p.inputValue("#paste-text"), box, "E. a file dropped on the box is not read: an edit changes the words of this text");
  chk(/cannot be added while you edit/.test(await statusOf(p)), "E. and says so", await statusOf(p));
  eq(seen.filter((r) => /data\/|api/.test(r) && !/custom-sample/.test(r)).filter((r) => r.includes(BOOK.title)).length, 0, "E. nothing asked for carries the title");
  await ctx.close();
}

// ══ F: the round trip, in the page ═══════════════════════════════
console.log("\n## F. Opening Edit and saving with no change");
{
  const { ctx, p } = await open();
  const ids = [];
  const cases = Object.entries(FIX);
  const seeds = cases.map(([name, st], i) => asSeed(`c_trip${i}`, "Trip " + i + ": " + name, st));
  await seedTexts(p, seeds);
  for (const [i, [name, st]] of cases.entries()) {
    const id = `c_trip${i}`;
    ids.push(id);
    const before = await docOf(p, id);
    const recBefore = await recOf(p, id);
    await openEdit(p, id);
    /* The box, composed in the page as the page composes it, is the stored text. */
    const viaPage = await p.evaluate(async (id) => {
      const { compose } = await import("/assets/js/engine/import-prep.js");
      return compose({ raw: document.querySelector("#paste-text").value, clean: true, edit: true, perText: 12000000 }).record.structure;
    }, id);
    chk(JSON.stringify(viaPage) === JSON.stringify(before), `F. ${name}: the box, read as the page reads it, is the stored text, paragraph for paragraph`, `${before.length} chapters`);
    await p.waitForSelector("#import-preview:not([hidden])", { timeout: 30000 });
    await p.click("#paste-save");
    await p.waitForURL(`**/texts/text/#${id}`, { timeout: 30000 });
    await p.waitForSelector("#tp-body:not([hidden])", { timeout: 15000 });
    const after = await docOf(p, id);
    chk(JSON.stringify(after) === JSON.stringify(before), `F. ${name}: saved with no change, the stored chapters are exactly as they were`, `${after.length} chapters, ${after.reduce((n, c) => n + c.paragraphs.length, 0)} paragraphs`);
    const recAfter = await recOf(p, id);
    eq([recAfter.bytes, recAfter.segCount, recAfter.chapCount, recAfter.wordsAt || null], [recBefore.bytes, recBefore.segCount, recBefore.chapCount, null], `F. ${name}: its length and counts are as they were, and the words are not marked changed`);
    eq(await toastText(p), "Saved.", `F. ${name}: it says Saved., and no place moved`);
  }
  await ctx.close();
}

// ══ G: the place across a real edit ══════════════════════════════
console.log("\n## G. The place across a real edit");
{
  const { ctx, p } = await open();
  const text18 = para("Page", 18);
  const ONE = { id: "c_place", title: "Place Book", chapters: [{ title: "Full text", paragraphs: text18 }] };
  await seedTexts(p, [ONE, { id: "c_other", title: "Other", chapters: [{ title: "Full text", paragraphs: para("Zed", 4) }] }]);
  await typePage(p, ONE.id, 0, 0);
  const prof0 = await profileOf(p);
  const marks0 = Object.keys(prof0.bookProgress["custom:" + ONE.id].typed).sort();
  eq(marks0, ["0:p0", "0:p1", "0:p2", "0:p3", "0:p4", "0:p5"], "G. a page is typed: six paragraphs are marked");
  const totals0 = await p.evaluate(async (id) => { const { getActive } = await import("/assets/js/profiles.js"); const { textTotals } = await import("/assets/js/engine/text-stats.js"); return textTotals(getActive(), id); }, ONE.id);
  chk(totals0 && totals0.runs === 1, "G. and the text has its numbers: one run");
  await openText(p, B, ONE.id);
  eq(await seen_(p, "#tp-line"), "Page 2/3 · 33%", "G. the page says 2/3, 33% before the edit");
  eq(await p.$$eval("#tp-rows .tp-row__done", (e) => e.length), 1, "G. the first page has its check");
  await openEdit(p, ONE.id);
  /* A typo fixed in a typed paragraph (the third), and a paragraph added after the first. */
  let box = await p.inputValue("#paste-text");
  box = box.replace("Page one two three 2.", "Page one two three 2, fixed.");
  box = box.replace("Page one two three 0.", "Page one two three 0.\n\nA paragraph that is new, added after the first.");
  await p.fill("#paste-text", box);
  await p.fill("#paste-title", "Place Book, edited");
  await p.waitForFunction(() => /19 parts/.test(document.querySelector("#preview-stats").textContent), null, { timeout: 15000 });
  await p.click("#paste-save");
  await p.waitForURL(`**/texts/text/#${ONE.id}`, { timeout: 30000 });
  await p.waitForSelector("#tp-body:not([hidden])", { timeout: 15000 });
  chk(await waitToast(p, /^Saved\. Your place moved with the words\.$/), "G. the page says: Saved. Your place moved with the words.");
  eq(await p.evaluate(() => document.activeElement.id), "tp-title", "G. focus is on the title of the text's page");
  eq(await text(p, "#tp-title"), "Place Book, edited", "G. the new title is the heading");
  const prof1 = await profileOf(p);
  const marks1 = Object.keys(prof1.bookProgress["custom:" + ONE.id].typed).sort();
  eq(marks1, ["0:p0", "0:p2", "0:p4", "0:p5", "0:p6"], "G. the marks follow the words: the typo's mark is gone, the new paragraph has none, the rest moved down");
  const totals1 = await p.evaluate(async (id) => { const { getActive } = await import("/assets/js/profiles.js"); const { textTotals } = await import("/assets/js/engine/text-stats.js"); return textTotals(getActive(), id); }, ONE.id);
  eq(totals1, totals0, "G. the numbers of the text are exactly as they were");
  eq(await seen_(p, "#tp-line"), "Page 2/4 · 26%", "G. the bar says 26%: five of nineteen paragraphs are typed");
  eq(await p.getAttribute("#tp-bar", "aria-valuenow"), "26", "G. and so does the bar");
  eq(await p.$$eval("#tp-rows .tp-row__done", (e) => e.length), 0, "G. the page with the edited paragraph has no check: it is untyped again");
  /* Continue opens at the same words: the old paragraph 6, now 7. */
  await p.click("#tp-continue");
  await p.waitForSelector("#tt-text .tt-char", { timeout: 30000 });
  const target = await typingTarget(p);
  chk(target.startsWith("Page one two three 6.") || target.startsWith("age one two three 6."), "G. Continue opens at the same words, the paragraph you had not typed", JSON.stringify(target.slice(0, 30)));
  chk(!target.includes("A paragraph that is new"), "G. and not at the paragraph that was added");
  eq(await p.evaluate(() => document.querySelectorAll("#tt-text .tt-char--before").length > 0), true, "G. what is before the place is drawn as typed");
  await ctx.close();
}

// ══ H: what stays ════════════════════════════════════════════════
console.log("\n## H. What stays, and what changes");
{
  const { ctx, p } = await open();
  await seedTexts(p, [
    { id: "c_first", title: "First", chapters: [{ title: "Full text", paragraphs: para("F", 3) }] },
    { ...BOOK, createdAt: "2026-11-05T10:00:00.000Z", play: { mode: "random", limit: { kind: "words", n: 30 }, filter: "" }, typedAt: "2026-12-10T09:00:00.000Z" },
    { id: "c_last", title: "Last", chapters: [{ title: "Full text", paragraphs: para("L", 3) }] },
  ]);
  const before = await recOf(p, BOOK.id);
  const listBefore = await listIds(p);
  await openEdit(p, BOOK.id);
  let box = await p.inputValue("#paste-text");
  box = box.replace("## Chapter Two", "## Chapter Two, rewritten") + "\n\nA paragraph at the end.";
  await p.fill("#paste-text", box);
  await p.waitForFunction(() => /22 parts/.test(document.querySelector("#preview-stats").textContent), null, { timeout: 15000 });
  await p.click("#paste-save");
  await p.waitForURL(`**/texts/text/#${BOOK.id}`, { timeout: 30000 });
  await p.waitForSelector("#tp-body:not([hidden])", { timeout: 15000 });
  const after = await recOf(p, BOOK.id);
  eq(await listIds(p), listBefore, "H. the text keeps its place on the list");
  eq([after.id, after.title, after.folder, after.forLesson, after.createdAt, after.typedAt, after.v], [before.id, before.title, before.folder, before.forLesson, before.createdAt, before.typedAt, 2], "H. its id, title, folder, Save as lesson switch, created date and last typed time are as they were");
  eq(after.play, before.play, "H. and its word test setup");
  chk(after.bytes > before.bytes && after.segCount === 22 && after.chapCount === 3, "H. its length and counts are the new ones", `${before.bytes} to ${after.bytes}, ${after.segCount} parts`);
  chk(typeof after.wordsAt === "string" && after.at === after.wordsAt, "H. it says when the words changed");
  eq(await p.getAttribute("#tp-lesson", "aria-checked"), "true", "H. Save as lesson is still on");
  eq(await text(p, "#tp-folder"), "Folder: School", "H. and the folder is shown under the title");
  const d = await docOf(p, BOOK.id);
  eq([d.length, d[1].title, d[2].paragraphs.length], [3, "Chapter Two, rewritten", 8], "H. the chapters are the new ones");
  await ctx.close();
}

// ══ I: refused writes, and no room ═══════════════════════════════
console.log("\n## I. A refused write, a text too long, no room");
{
  const { ctx, p } = await open();
  await seedTexts(p, [BOOK, { id: "c_hog", title: "A big one", chapters: [{ title: "Full text", paragraphs: para("Hog", 3) }], bytes: 59999000 }, { id: "c_keep", title: "Keep me", chapters: [{ title: "Full text", paragraphs: para("K", 3) }] }]);
  const doc0 = await docOf(p, BOOK.id), rec0 = await recOf(p, BOOK.id), prof0 = await profileOf(p);
  await openEdit(p, BOOK.id);
  await p.fill("#paste-text", (await p.inputValue("#paste-text")).replace("Alpha one two three 1.", "Alpha one two three 1, changed."));
  await p.waitForSelector("#import-preview:not([hidden])");
  /* The browser refuses the list. */
  await p.evaluate(() => {
    const set = Storage.prototype.setItem;
    window.__realSet = set;
    Storage.prototype.setItem = function (k, v) { if (k === "tt:custom-texts") throw new Error("QuotaExceededError"); return set.apply(this, arguments); };
  });
  await p.click("#paste-save");
  await p.waitForFunction(() => /was not kept/.test(document.querySelector("#import-status-text").textContent), null, { timeout: 15000 });
  chk(/The change to the text was not kept\. This browser would not save it/.test(await statusOf(p)), "I. a refused write says what happened and what to do", await statusOf(p));
  chk(/Nothing was changed\./.test(await statusOf(p)), "I. and that nothing was changed");
  await p.evaluate(() => { Storage.prototype.setItem = window.__realSet; });
  eq(new URL(p.url()).pathname, "/texts/add/", "I. the page stays on the box, with the words still in it");
  chk((await p.inputValue("#paste-text")).includes("changed."), "I. the person's words are not lost");
  eq(JSON.stringify(await docOf(p, BOOK.id)), JSON.stringify(doc0), "I. the old text is whole in the database");
  eq(await recOf(p, BOOK.id), rec0, "I. and its record is as it was");
  const prof1 = await profileOf(p);
  eq(prof1.bookProgress || {}, prof0.bookProgress || {}, "I. and its place");
  /* No room: the text grows past the total with another holding 59,990,000. */
  await p.fill("#paste-text", (await p.inputValue("#paste-text")) + "\n\n" + "A long added paragraph. ".repeat(20));
  await p.click("#paste-save");
  await p.waitForFunction(() => /no room/.test(document.querySelector("#import-status-text").textContent), null, { timeout: 15000 });
  chk(/There is no room in this browser for the text as long as it is now\. It keeps up to 60,000,000 characters of your texts in all/.test(await statusOf(p)) && /Delete a text you no longer need, then save again\. Nothing was changed\./.test(await statusOf(p)), "I. a text edited to be longer than there is room for is refused in a plain sentence", await statusOf(p));
  eq((await listIds(p)).sort(), ["c_hog", "c_keep", BOOK.id].sort(), "I. and no other text is deleted to make room");
  eq(JSON.stringify(await docOf(p, BOOK.id)), JSON.stringify(doc0), "I. the old text is whole");
  /* A text longer than one text may be, asked of the engine directly. */
  const tooLong = await p.evaluate(async (id) => {
    const { saveEdit } = await import("/assets/js/engine/text-edit.js");
    try { await saveEdit(id, { title: "x", structure: [{ title: "Full text", paragraphs: [{ id: "p0", text: "x".repeat(12000001) }] }] }); return "saved"; } catch (e) { return e.message; }
  }, BOOK.id);
  chk(/can hold up to 12,000,000\. Shorten it, then save again\. Nothing was changed\./.test(tooLong), "I. a text over 12,000,000 characters is refused, with the limit", tooLong);
  /* Shorter again: the edit that fits is saved. */
  await p.fill("#paste-text", (await p.inputValue("#paste-text")).replace(/\n\nA long added paragraph\.[\s\S]*$/, ""));
  await p.waitForFunction(() => /21 parts/.test(document.querySelector("#preview-stats").textContent), null, { timeout: 15000 });
  await p.click("#paste-save");
  await p.waitForURL(`**/texts/text/#${BOOK.id}`, { timeout: 30000 });
  chk(true, "I. and when it fits, it is saved");
  /* The words are refused by the database: the old words stay. */
  await ctx.close();
}

// ══ J: Cancel, and the question before leaving ═══════════════════
console.log("\n## J. Cancel and leaving");
{
  const { ctx, p } = await open();
  await seedTexts(p, [BOOK]);
  const doc0 = JSON.stringify(await docOf(p, BOOK.id));
  const rec0 = JSON.stringify(await recOf(p, BOOK.id));
  await openEdit(p, BOOK.id);
  const asked = () => p.evaluate(() => { const e = new Event("beforeunload", { cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; });
  eq(await asked(), false, "J. nothing is asked when nothing was changed");
  await p.fill("#paste-text", (await p.inputValue("#paste-text")) + "\n\nAn unsaved paragraph.");
  eq(await asked(), true, "J. the browser's question is asked when the words were changed");
  await p.fill("#paste-text", (await p.inputValue("#paste-text")).replace("\n\nAn unsaved paragraph.", ""));
  eq(await asked(), false, "J. and not when they are back as they were");
  await p.fill("#paste-title", "A new title, not saved");
  eq(await asked(), true, "J. and when the title was changed");
  await p.fill("#paste-title", BOOK.title);
  eq(await asked(), false, "J. and not when it is back");
  await p.fill("#paste-text", "Words that will not be saved.");
  let dialogs = 0;
  p.on("dialog", (d) => { dialogs++; d.accept(); });
  await p.click("#edit-cancel");
  await p.waitForURL(`**/texts/text/#${BOOK.id}`, { timeout: 15000 });
  await p.waitForSelector("#tp-body:not([hidden])");
  eq([JSON.stringify(await docOf(p, BOOK.id)), JSON.stringify(await recOf(p, BOOK.id))], [doc0, rec0], "J. Cancel goes back to the text's page and changes nothing");
  eq(await toastText(p), "", "J. and says nothing");
  p.removeAllListeners("dialog");
  await ctx.close();
}

// ══ K: Duplicate ═════════════════════════════════════════════════
console.log("\n## K. Duplicate");
{
  const { ctx, p } = await open();
  const longTitle = "An extraordinarily long title for a text that will need to lose some words when copied, ok";
  await seedTexts(p, [
    { ...BOOK, createdAt: "2026-11-05T10:00:00.000Z", meta: { author: "A. Writer" } },
    { id: "c_lng", title: longTitle, chapters: [{ title: "Full text", paragraphs: para("Long", 3) }] },
    { id: "c_late", title: "Another", chapters: [{ title: "Full text", paragraphs: para("Late", 3) }] },
  ]);
  await p.evaluate(() => localStorage.setItem("tt:custom-folders", JSON.stringify(["School"])));
  /* The original has a place and numbers: the copy has neither. */
  await p.evaluate(async (id) => {
    const { updateActive } = await import("/assets/js/profiles.js");
    const { addTextRun } = await import("/assets/js/engine/text-stats.js");
    updateActive((x) => {
      x.bookProgress = { ...(x.bookProgress || {}), ["custom:" + id]: { typed: { "0:p0": { wpm: 40, acc: 97, at: "2026-12-10T09:00:00.000Z" } }, lastChapter: 0, lastPage: 0 } };
      x.sessions = x.sessions || [];
      const e = { id: "s_dup1", at: "2026-12-10T09:00:00.000Z", mode: "book", wpm: 40, raw: 42, acc: 97, chars: 400, correctChars: 390, errors: 6, ms: 100000, link: { v: 1, bookSlug: "custom:" + id, bookCh: 0 } };
      addTextRun(x, e, { bookSlug: "custom:" + id, bookCh: 0 });
      x.sessions.unshift(e);
      return x;
    });
  }, BOOK.id);
  const orig = await recOf(p, BOOK.id), doc0 = JSON.stringify(await docOf(p, BOOK.id));
  await openText(p, B, BOOK.id);
  await p.focus("#tp-more");
  await p.keyboard.press("Enter");
  await p.waitForSelector("#tp-menu:not([hidden])");
  await p.click('#tp-menu [data-action="duplicate"]');
  await p.waitForFunction((id) => location.hash.slice(1) !== id && location.pathname === "/texts/text/", BOOK.id, { timeout: 15000 });
  await p.waitForSelector("#tp-body:not([hidden])");
  const newId = decodeURIComponent(new URL(p.url()).hash.slice(1));
  chk(/^c_[a-z0-9]{12}$/.test(newId) && newId !== BOOK.id, "K. the copy has a new id, and its page opens", newId);
  chk(await waitToast(p, /^Made a copy\.$/), "K. the page says: Made a copy.");
  eq(await p.evaluate(() => document.activeElement.id), "tp-title", "K. focus is on the new text's title");
  eq(await text(p, "#tp-title"), "Copy of The Edit Book", "K. titled Copy of, and the title");
  const copy = await recOf(p, newId);
  eq((await listIds(p))[0], newId, "K. it is first on the list");
  eq([copy.folder, copy.forLesson || false, copy.v, copy.bytes, copy.segCount, copy.chapCount, copy.meta, copy.typedAt || null, copy.sample || false], ["School", false, 2, orig.bytes, orig.segCount, orig.chapCount, orig.meta, null, false], "K. the same folder, length and counts; not a lesson; never typed");
  eq(JSON.stringify(await docOf(p, newId)), doc0, "K. the same words and chapters, paragraph for paragraph");
  const prof = await profileOf(p);
  eq([!!(prof.bookProgress || {})["custom:" + newId], Object.keys(prof.textStats || {}).includes(newId), Object.keys(prof.textCh || {}).some((k) => k.startsWith(newId + "#"))], [false, false, false], "K. no place and no numbers");
  eq(await text(p, "#tp-continue"), "Start", "K. the button says Start: nothing is typed");
  eq(await p.getAttribute("#tp-lesson", "aria-checked"), "false", "K. Save as lesson is off");
  eq(JSON.stringify(await docOf(p, BOOK.id)), doc0, "K. the original is as it was");
  chk((await recOf(p, BOOK.id)).forLesson === true && (await profileOf(p)).bookProgress["custom:" + BOOK.id], "K. and keeps its switch and its place");
  /* A long title loses whole words. */
  await openText(p, B, "c_lng");
  await p.click("#tp-more");
  await p.click('#tp-menu [data-action="duplicate"]');
  await p.waitForFunction(() => location.hash.slice(1) !== "c_lng", null, { timeout: 15000 });
  await p.waitForSelector("#tp-body:not([hidden])");
  const lt = await text(p, "#tp-title");
  const { copyTitle } = await import("../src/assets/js/engine/text-title.js");
  eq(lt, copyTitle(longTitle), "K. a title that would pass 80 characters loses whole words from its end, with no ellipsis");
  chk(lt.endsWith("lose some") && longTitle.startsWith(lt.slice(8)) && !/[…]|\.\.\./.test(lt), "K. and keeps its start, ending at a whole word", lt);
  chk(lt.length <= 80, "K. and fits the limit", String(lt.length));
  /* Room. */
  await p.evaluate(() => {
    const list = JSON.parse(localStorage.getItem("tt:custom-texts"));
    list[list.length - 1].bytes = 59999900;
    localStorage.setItem("tt:custom-texts", JSON.stringify(list));
  });
  const before = (await listIds(p)).length;
  await openText(p, B, "c_late");
  await p.click("#tp-more");
  await p.click('#tp-menu [data-action="duplicate"]');
  chk(await waitToast(p, /There is no room in this browser for a copy\. It keeps up to 60,000,000 characters of your texts in all/), "K. with no room, the page says why and what to do");
  chk(/Delete a text you no longer need, then try again\./.test(await toastText(p)), "K. in a plain sentence", await toastText(p));
  eq((await listIds(p)).length, before, "K. and nothing was made or deleted");
  eq(new URL(p.url()).hash, "#c_late", "K. the page stays where it was");
  await ctx.close();
}

// ══ L: search ════════════════════════════════════════════════════
console.log("\n## L. Search finds the new words");
{
  const { ctx, p } = await open();
  await seedTexts(p, [
    { id: "c_srch1", title: "Alpha", chapters: [{ title: "Full text", paragraphs: ["The orchard keeper counted the crates of fruit.", "Nothing else happened at all in the barn that night."] }] },
    { id: "c_srch2", title: "Beta", chapters: [{ title: "Full text", paragraphs: para("B", 3) }] },
    { id: "c_srch3", title: "Gamma", chapters: [{ title: "Full text", paragraphs: para("G", 3) }] },
    { id: "c_srch4", title: "Delta", chapters: [{ title: "Full text", paragraphs: para("D", 3) }] },
  ]);
  await openEdit(p, "c_srch1");
  await p.fill("#paste-text", (await p.inputValue("#paste-text")).replace("crates of fruit", "crates of zanzibar"));
  await p.waitForSelector("#import-preview:not([hidden])");
  await p.click("#paste-save");
  await p.waitForURL("**/texts/text/#c_srch1", { timeout: 30000 });
  await p.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
  await p.waitForSelector("#texts-search", { timeout: 15000 });
  const found = async (q) => {
    await p.fill("#texts-search", "");
    await p.waitForFunction(() => document.querySelector("#texts-found").textContent === "", null, { timeout: 5000 });
    await p.fill("#texts-search", q);
    return p.waitForFunction(() => /^(1 text|No text has those words\.)$/.test(document.querySelector("#texts-found").textContent), null, { timeout: 15000 }).then(() => text(p, "#texts-found"));
  };
  eq(await found("zanzibar"), "1 text", "L. search finds the words that were added");
  eq(await found("fruit"), "No text has those words.", "L. and no longer finds the words that were taken out");
  await ctx.close();
}

// ══ M: the keyboard alone ════════════════════════════════════════
console.log("\n## M. From the keyboard alone");
{
  const { ctx, p } = await open();
  await seedTexts(p, [BOOK]);
  await openText(p, B, BOOK.id);
  await p.focus("#tp-more");
  await p.keyboard.press("Enter");
  await p.waitForSelector("#tp-menu:not([hidden])");
  const focused = await p.evaluate(() => document.activeElement.dataset.action);
  chk(!!focused, "M. More opens with focus on a row", focused);
  while ((await p.evaluate(() => document.activeElement.dataset.action)) !== "edit") await p.keyboard.press("ArrowDown");
  await p.keyboard.press("Enter");
  await p.waitForFunction(() => document.querySelector("#paste-text").value.length > 0, null, { timeout: 30000 });
  eq(await p.evaluate(() => document.activeElement.id), "paste-text", "M. focus arrives in the box");
  await p.keyboard.type("Typed by keyboard. ");
  /* The preview ("What you will type") sits between the box and the
     title, and is drawn a moment after the last key. Once it is there,
     Tab passes through its controls on the way: the title is reached
     within a few presses, and Save changes and Cancel follow it at once. */
  await p.waitForSelector("#import-preview:not([hidden])", { timeout: 15000 });
  let presses = 0;
  do { await p.keyboard.press("Tab"); presses++; }
  while (presses < 12 && (await p.evaluate(() => document.activeElement.id)) !== "paste-title");
  eq(await p.evaluate(() => document.activeElement.id), "paste-title", "M. Tab goes on to the title, past the preview");
  chk(presses <= 10, "M. in ten presses or fewer", String(presses));
  await p.keyboard.press("Tab");
  eq(await p.evaluate(() => document.activeElement.id), "paste-save", "M. then Save changes");
  await p.keyboard.press("Tab");
  eq(await p.evaluate(() => document.activeElement.id), "edit-cancel", "M. then Cancel");
  await p.keyboard.press("Shift+Tab");
  await p.waitForSelector("#import-preview:not([hidden])");
  await p.keyboard.press("Enter");
  await p.waitForURL(`**/texts/text/#${BOOK.id}`, { timeout: 30000 });
  await p.waitForSelector("#tp-body:not([hidden])");
  eq(await p.evaluate(() => document.activeElement.id), "tp-title", "M. after saving, focus is on the title of the text's page");
  chk(await waitToast(p, /^Saved\./), "M. and Saved. is said");
  await p.keyboard.press("Tab");
  eq(await p.evaluate(() => document.activeElement.id), "tp-more", "M. and Tab goes on to More");
  await ctx.close();
}

// ══ N: 390 and 1440 ══════════════════════════════════════════════
console.log("\n## N. Nothing cut off, every control 44 px");
for (const width of [390, 1440]) {
  const { ctx, p } = await open({ width, height: 900 });
  await seedTexts(p, [{ ...BOOK, title: "A rather long title for a text, ".repeat(2) + "Supercalifragilisticexpialidocious" }]);
  await openEdit(p, BOOK.id);
  await p.waitForSelector("#import-preview:not([hidden])", { timeout: 15000 });
  eq(await sideways(p), 0, `N. ${width}: the edit page does not go sideways`);
  const small = await p.evaluate(() => [...document.querySelectorAll("button, a.btn, a.page-title__back, input[type=text], textarea, select, summary, .info-btn")]
    .filter((e) => e.getClientRects().length && !e.closest("[hidden]") && getComputedStyle(e).visibility !== "hidden" && !e.disabled && e.type !== "file" && !e.classList.contains("visually-hidden"))
    .filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => (e.id || e.className).toString().slice(0, 40)));
  eq(small, [], `N. ${width}: every control on the edit page is at least 44 px high`);
  const cut = await p.evaluate(() => [...document.querySelectorAll(".page-title__heading, .page-title__back span, .import-status__text, .uploader__hint, .preview__stats, .field label")].filter((el) => {
    if (!el.getClientRects().length) return false;
    const cs = getComputedStyle(el);
    return cs.textOverflow === "ellipsis" || (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1) || (cs.overflow !== "visible" && el.scrollHeight > el.clientHeight + 1);
  }).map((el) => el.className.toString().slice(0, 40)));
  eq(cut, [], `N. ${width}: nothing on the edit page is cut off, the title in the way back wraps`);
  await openText(p, B, BOOK.id);
  await p.click("#tp-more");
  eq(await sideways(p), 0, `N. ${width}: the text's page with More open does not go sideways`);
  const rows = await p.evaluate(() => [...document.querySelectorAll("#tp-menu .more-menu__item")].map((e) => [e.textContent.trim(), Math.round(e.getBoundingClientRect().height), e.scrollWidth <= e.clientWidth + 1]));
  chk(rows.every((r) => r[1] >= 44 && r[2]), `N. ${width}: every row of More is at least 44 px and whole`, JSON.stringify(rows.filter((r) => r[1] < 44 || !r[2])));
  await ctx.close();
}

// ══ O: nothing leaves the page ═══════════════════════════════════
console.log("\n## O. Privacy");
{
  const { ctx, p, seen } = await open();
  const secret = { id: "c_priv", title: "Quokka Vespertine Almanac", chapters: [{ title: "The Thornapple Gate", paragraphs: ["Zymurgy and the quokka walked past the vespertine hedge.", "A second paragraph of zymurgy words, for no one."] }] };
  await seedTexts(p, [secret]);
  seen.length = 0;
  await p.evaluate(() => { window.__ttEvents.length = 0; });
  await openText(p, B, secret.id);
  await p.click("#tp-more");
  await p.click('#tp-menu [data-action="edit"]');
  await p.waitForFunction(() => document.querySelector("#paste-text").value.length > 0, null, { timeout: 30000 });
  await p.fill("#paste-text", (await p.inputValue("#paste-text")).replace("hedge", "hedge row"));
  await p.waitForSelector("#import-preview:not([hidden])");
  await p.click("#paste-save");
  await p.waitForURL(`**/texts/text/#${secret.id}`, { timeout: 30000 });
  await p.waitForSelector("#tp-body:not([hidden])");
  await p.click("#tp-more");
  await p.click('#tp-menu [data-action="duplicate"]');
  await p.waitForFunction(() => location.hash.slice(1) !== "c_priv", null, { timeout: 15000 });
  await p.waitForSelector("#tp-body:not([hidden])");
  const copyId = decodeURIComponent(new URL(p.url()).hash.slice(1));
  const wire = seen.join("\n").toLowerCase();
  const events = JSON.stringify(await p.evaluate(() => window.__ttEvents)).toLowerCase();
  for (const word of ["quokka", "vespertine", "zymurgy", "thornapple", "almanac"]) {
    chk(!wire.includes(word) && !events.includes(word), `O. no request or event carries "${word}"`);
  }
  chk(!wire.includes("c_priv") && !wire.includes(copyId), "O. no request carries the id of either text");
  chk(/^Your text\b/.test(await p.title()), "O. the document's title on the text's page is generic", await p.title());
  await ctx.close();
}

// ══ P: removed, and the guide ════════════════════════════════════
console.log("\n## P. A removed text, and the guide");
{
  const { ctx, p } = await open();
  await seedTexts(p, [BOOK]);
  await p.evaluate(async (id) => { const ct = await import("/assets/js/engine/custom-text.js"); ct.removeSaved(id); }, BOOK.id);
  await openEdit(p, BOOK.id, { waitBox: false });
  await p.waitForFunction(() => /removed/.test(document.querySelector("#import-status-text").textContent), null, { timeout: 15000 });
  chk(/That text was removed, so it cannot be edited\. Put it back from Removed texts on Your texts, then edit it\./.test(await statusOf(p)), "P. a removed text cannot be edited, and the page says how to put it back", await statusOf(p));
  chk(await p.evaluate(() => document.querySelector("#paste-text").disabled && document.querySelector("#paste-save").disabled), "P. the box and the save button are off");
  await openEdit(p, "c_nosuchtext", { waitBox: false });
  await p.waitForFunction(() => /not in this browser/.test(document.querySelector("#import-status-text").textContent), null, { timeout: 15000 });
  chk(true, "P. a text that is not here says so");
  await p.goto(B + "/guide/your-texts/", { waitUntil: "domcontentloaded" });
  const guide = (await p.evaluate(() => document.body.textContent)).replace(/\s+/g, " ").replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"');
  for (const sentence of [
    "More, which holds Start over, Edit, Duplicate, Move to folder, Rename, Export, Send as a file and Remove.",
    "Edit, in More on a text's page, opens the text in the same box that adds one.",
    "Your place goes with the words.",
    "A paragraph you changed, added or split is untyped again.",
    "When you changed words in the paragraph you stopped in, your spot moves with the words around it, or goes to the start of your change if the change covers it.",
    "Not found in the current text",
    "Duplicate, in More, makes a second text with the same words, chapters and folder",
  ]) chk(guide.includes(sentence), `P. the guide says: ${sentence.slice(0, 70)}`);
  chk(ACCOUNTS ? /an edit goes to your account like any other change/.test(guide) && /the copy goes to your account like any new text/.test(guide) : !/an edit goes to your account/.test(guide) && !/the copy goes to your account/.test(guide), "P. the account sentences are in the build with accounts and only there");
  await ctx.close();
}

await b.close();
console.log(`\ntext-edit: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
