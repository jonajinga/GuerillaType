#!/usr/bin/env node
/* Adding one of your texts, every way in (notes/your-texts-import.md).

   The owner found the import "a bit janky" (November 8, 2026). The note
   lists 33 rough edges found by trying every way in; this gate holds
   each fix. Node half (no server needed):

     A. every file format is read as its words: plain text in UTF-8,
        UTF-16 and Windows-1252, Markdown, a web page, RTF, Word (.docx),
        OpenDocument (.odt), EPUB; and what is not a text (a picture, an
        old .doc, a Kindle book, an empty file, a broken zip) is turned
        away with a message that says what to do;
     B. paragraphs come back: Word and Google Docs pastes (one line per
        paragraph), a PDF viewer's paste (hard wraps, broken words, a page
        number), a web page's paste, code; and running it twice changes
        nothing;
     C. characters no key types are taken out and counted: emoji (with
        skin tones, joined families, flags, keycaps), U+FFFD;
     D. the preview's record is what saveText() would store, and the
        chapter adjustments (merge, rename, none, leave out the front)
        do what they say; a part keeps its paragraph breaks.

   Browser half (BASE_URL, a built _site served):

     E. each file through the real page: status line, preview, title,
        save, and what is stored has no junk;
     F. the preview matches what the practice page asks for, character
        for character, by chapter and by part;
     G. a 5 MB book with the CPU slowed four times: the page keeps
        drawing frames while it is read (the Web Worker), and says how
        far it has got;
     H. phone layout at 390x844: no sideways scroll, controls 44 px,
        nothing under the preview moves while the text is edited;
     I. keyboard and screen reader: the file button is a button, the
        file input is out of the tab order, the status line is a live
        region, the preview can be scrolled from the keyboard;
     J. a rich paste from Word keeps its paragraphs; a dropped file is
        read; errors stay on the page;
     K. storage: saving past the limit asks before deleting older texts,
        and Cancel deletes nothing;
     L. after Save, the way to start typing is right there.

   Usage: node scripts/check-your-texts-import.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-your-texts-import.mjs */
import * as F from "./lib/your-texts-fixtures.mjs";
import { extract, compose, titleFromText, isMarkup } from "../src/assets/js/engine/import-prep.js";
import { reflowText } from "../src/assets/js/engine/reflow.js";
import { pdfTitleOf } from "../src/assets/js/engine/import-parsers.js";
import { buildRecord, chunk, sanitize, dropUntypeable } from "../src/assets/js/engine/custom-text.js";

const BASE = process.env.BASE_URL || "";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).replace(/\s+/g, " ").slice(0, 300) : ""}`); ok ? pass++ : fail++; };
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err?.stack ?? err}`);
  console.log("\nRUN ABORTED: counts below are partial.");
  console.log(`\n${pass} passed, ${fail + 1} failed`);
  process.exit(1);
});

const S = F.story();
const PER = 12 * 1000 * 1000;
const paras = (t) => String(t).split(/\n\n/).filter(Boolean);
const junk = (t) => /PK\u0003|<\/?[a-z][^>]*>|\\rtf|\\par\b|fonttbl|&[a-z]+;|&#\d+;|�|[\x00-\x08]/i.test(t);
const file = async (name, buf) => {
  const x = await extract({ name, bytes: new Uint8Array(buf) });
  return { x, c: compose({ raw: x.cleaned, chapters: x.chapters, perText: PER, markup: isMarkup(x.format) }) };
};
const titles = (c) => c.record.structure.map((ch) => ch.title);
const WANT_CH = S.chapters.map((c) => c.title);

console.log("\n## A. Every format is read as its words");
{
  const { x, c } = await file("salt-road.docx", F.buildDocx());
  chk(x.format === "docx", "A. a .docx is read as a Word document", x.format);
  chk(x.title === "The Salt Road", "A. …titled from the document's own properties", x.title);
  chk(JSON.stringify(titles(c)) === JSON.stringify(WANT_CH), "A. …its Heading 1 paragraphs are its chapters", titles(c).join(" | "));
  chk(!junk(c.record.body) && c.record.body.includes("The well at the edge of the village"), "A. …and the text is the words, not the zip", c.record.body.slice(0, 80));
  chk(/Notes onetwo, a well-kept road and the end\./.test(c.record.body), "A. …a no-break hyphen is a hyphen, a soft hyphen goes, a tab and a line break are spaces", c.record.body.slice(-80));
}
{
  const { x, c } = await file("salt-road.odt", F.buildOdt());
  chk(x.format === "odt" && x.title === "The Salt Road", "A. an .odt is read, with its title", `${x.format} ${x.title}`);
  chk(JSON.stringify(titles(c)) === JSON.stringify(WANT_CH), "A. …its outline headings are its chapters", titles(c).join(" | "));
  chk(!/Not this/.test(c.record.body) && /A last line and the end\./.test(c.record.body), "A. …a footnote is not typed in the middle of a sentence");
}
{
  const { x, c } = await file("salt-road.epub", F.buildEpub());
  chk(x.format === "epub" && x.title === "The Salt Road", "A. an EPUB is read, with its title", `${x.format} ${x.title}`);
  chk(c.record.body.includes("“Ana”") && !/&#\d+;/.test(c.record.body), "A. …numeric entities are decoded", c.record.body.slice(100, 180));
  chk(c.record.body.startsWith("CHAPTER I. The Well"), "A. …its contents page and cover are not typed first", JSON.stringify(c.record.body.slice(0, 60)));
  chk(x.notes.some((n) => n.id === "epub-apparatus"), "A. …and the preview says they were left out");
  chk(JSON.stringify(titles(c)) === JSON.stringify(WANT_CH), "A. …chapters from its spine", titles(c).join(" | "));
}
{
  const { x, c } = await file("salt-road.html", Buffer.from(F.buildHtml()));
  chk(x.format === "html" && x.title === "The Salt Road", "A. a saved web page is read, titled from its h1", `${x.format} ${x.title}`);
  chk(!junk(c.record.body) && !/not text|var x/.test(c.record.body), "A. …no tags, no script source, no entities", c.record.body.slice(0, 80));
  chk(c.record.body.includes("Ana’s friend") && !/All rights reserved|About/.test(c.record.body), "A. …entities decoded; the menu and footer left out");
  chk(JSON.stringify(titles(c)) === JSON.stringify(WANT_CH), "A. …its h2 headings are its chapters", titles(c).join(" | "));
}
{
  const { x, c } = await file("salt-road.rtf", Buffer.from(F.buildRtf()));
  chk(x.format === "rtf" && x.title === "The Salt Road", "A. an RTF file is read, titled from its info block", `${x.format} ${x.title}`);
  chk(!junk(c.record.body), "A. …no control words in the text", c.record.body.slice(0, 80));
  chk(c.record.body.includes("“Done,” she said."), "A. …its quotation marks are real ones", c.record.body.slice(-40));
  chk(paras(c.record.body).length >= 9, "A. …a paragraph per \\par", paras(c.record.body).length);
}
{
  const { x, c } = await file("notes.md", Buffer.from(F.fixture("notes.md")));
  chk(x.format === "md" && x.title === "A Short Guide to Bread", "A. Markdown is read, titled from its first heading", `${x.format} ${x.title}`);
  chk(!/[#*`]|\]\(|!\[/.test(c.record.body), "A. …no #, *, `, links or image marks are left to type", c.record.body.slice(0, 120));
  chk(/flour, water, salt/.test(c.record.body) && /baker's notes if you want/.test(c.record.body), "A. …emphasis and links keep their words");
  chk(c.ocr.total === 0, "A. …and nothing in it is reported as scanner noise", c.ocr.total);
  chk(titles(c).join(" | ") === "A Short Guide to Bread | The dough | The bake", "A. …its headings are its chapters", titles(c).join(" | "));
}
{
  const word = F.fixture("word-paste.txt");
  const { x, c } = await file("old-notepad.txt", F.buildCp1252(word));
  chk(!/�/.test(c.record.body) && c.record.body.includes("Keeper’s"), "A. a Windows-1252 file keeps its curly quotes", c.record.body.slice(0, 40));
  chk(x.notes.some((n) => n.id === "encoding"), "A. …and the preview says how it was read");
  const u = await file("utf16.txt", F.buildUtf16(word));
  chk(u.c.record.body.includes("Keeper’s Year") && !/�/.test(u.c.record.body), "A. a UTF-16 file is read");
  chk(x.title === "The Lighthouse Keeper’s Year", "A. a text file whose first line is a title is titled by it", x.title);
  const b = await file("book-chapters.txt", Buffer.from(F.fixture("book-chapters.txt")));
  chk(b.x.title === "THE SALT ROAD", "A. …a book's title line, not its filename", b.x.title);
}
for (const [name, buf, re] of [
  ["photo.jpg", Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4]), /picture, not a text.*OCR/],
  ["scan.png", Buffer.from([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10]), /picture/],
  ["old.doc", Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]), /older Word file.*\.docx/],
  ["book.mobi", Buffer.from("BOOKMOBI\u0000\u0000"), /Kindle book.*EPUB/],
  ["empty.txt", Buffer.from(""), /empty/],
  ["broken.docx", Buffer.from("PK\u0003\u0004garbage"), /^This DOCX file could not be read\. Save it again .* or paste the text\.$/],
  ["archive.zip", F.zipStore([["a.bin", "x"]]), /^This file could not be read\. Add a \.txt, .* or paste the text\.$/],
]) {
  let msg = "";
  try { await extract({ name, bytes: new Uint8Array(buf) }); } catch (e) { msg = e.message; }
  chk(re.test(msg), `A. ${name} is turned away with what to do`, msg);
}

{
  /* A PDF's own title is used unless it is a placeholder, a file's name or an address. */
  const bad = ["about:blank", "https://example.com/page", "www.example.com/a/b", "example.com", "file:///C:/x.pdf", "Microsoft Word - draft", "Report.docx", "untitled", ""];
  chk(bad.every((t) => pdfTitleOf(t) === ""), "A. a PDF title that is a placeholder, a file's name or an address is ignored", JSON.stringify(bad.filter((t) => pdfTitleOf(t) !== "")));
  chk(["The Salt Road", "Mr.Smith's Year", "Notes on a Harbour: 1850", "Moby-Dick"].every((t) => pdfTitleOf(t) === t), "A. …and a real title is kept");
}

console.log("\n## B. Paragraphs come back");
{
  const w = reflowText(F.fixture("word-paste.txt"));
  chk(paras(w.text).length === 8, "B. a Word paste keeps its 8 paragraphs (one line each)", paras(w.text).length);
  chk(!/•/.test(w.text) && w.counts.bullets === 3, "B. …its list bullets go, its items stay", w.counts.bullets);
  const g = compose({ raw: F.fixture("gdocs-paste.txt"), paste: true, perText: PER });
  chk(paras(reflowText(F.fixture("gdocs-paste.txt")).text).length === 6, "B. a Google Docs paste keeps its 6 paragraphs");
  chk(titles(g).join(" | ") === "Chapter One | Chapter Two", "B. …and its chapters spelled in words are found", titles(g).join(" | "));
  const p = reflowText(F.fixture("pdf-viewer-paste.txt"));
  const pp = paras(p.text);
  chk(pp.length === 4, "B. a PDF viewer's paste comes back as its paragraphs", pp.length);
  chk(/first summer I stayed/.test(p.text) && /The apples went/.test(p.text), "B. …words broken at the margin are joined", p.examples.joinedWords.join(", "));
  chk(/twenty-five was a generous/.test(p.text), "B. …a compound broken at its own hyphen keeps it");
  chk(!/\b14\b/.test(p.text) && p.counts.folios === 1, "B. …the page number between lines goes");
  chk(!/\n(?!\n)/.test(p.text.replace(/\n\n/g, "")), "B. …no single line break is left");
  const code = reflowText(F.fixture("code.txt"));
  chk(paras(code.text).length === 7, "B. code keeps every line", paras(code.text).length);
  const web = reflowText(F.fixture("web-paste.txt"));
  chk(paras(web.text).includes("A hive with frames") && paras(web.text).includes("A veil and gloves"), "B. a web page's list items stay separate");
  for (const n of ["word-paste.txt", "gdocs-paste.txt", "pdf-viewer-paste.txt", "web-paste.txt", "code.txt", "book-chapters.txt", "scripts.txt", "notes.md"]) {
    const once = reflowText(F.fixture(n)).text;
    chk(reflowText(once).text === once, `B. reflowing ${n} twice changes nothing`);
  }
  // A plain-text book wrapped at 70 columns with blank lines between paragraphs.
  const prose = S.chapters[0].paras.join(" ").repeat(2);
  const wrapped = prose.replace(/(.{1,68})(\s|$)/g, "$1\n").trim().split("\n").reduce((a, l, i) => a + l + (i % 6 === 5 ? "\n\n" : "\n"), "");
  const r = reflowText(wrapped);
  chk(!/\n(?!\n)/.test(r.text.replace(/\n\n/g, "")) && r.mode === "wrapped", "B. a text wrapped at 70 columns is joined", r.mode);
}

console.log("\n## C. Characters no key types");
{
  const counts = {};
  const out = dropUntypeable(F.fixture("scripts.txt"), counts);
  chk(counts.emoji === 6, "C. six emoji counted: a hand, a toned hand, a family, a flag, a keycap, and the wave", counts.emoji);
  chk(/We waved from the boat and the kids cheered\. Family day under the flag, gate 1\./.test(out), "C. …taken out with the space before them, a keycap keeps its digit", out.split("\n").filter(Boolean).pop());
  chk(/הים/.test(out) && /كان/.test(out) && /朝/.test(out), "C. other scripts are kept as they are");
  chk(dropUntypeable("© 2026 and ™") === "© 2026 and ™", "C. the copyright and trade marks are kept: they draw as text");
  chk(sanitize("bad � byte") === "bad byte", "C. U+FFFD is taken out");
  const c = compose({ raw: F.fixture("scripts.txt"), paste: true, perText: PER });
  const row = c.notes.find((n) => n.id === "emoji");
  chk(row && row.count === 6 && /no key types them/.test(row.label), "C. the preview lists the emoji with why", row && row.label);
  chk(c.notes.some((n) => n.id === "accents"), "C. …and the accents joined to their letters");
  /* A ligature has no key: it is its letters, in every kind (hard test, December 12, 2026). */
  chk(sanitize("\uFB01nd and \uFB02ow, e\uFB03cient, o\uFB00") === "find and flow, efficient, off", "C. ligatures (U+FB00 to U+FB06) are spelled as their letters");
  for (const kind of ["prose", "verse", "code", "list"]) {
    const l = compose({ raw: "\uFB01rst line of it\n\uFB02ow on the next\nand a third one", paste: true, kind, perText: PER });
    const r = l.notes.find((n) => n.id === "ligatures");
    chk(r && r.count === 2 && /^[A-Za-z]/.test(l.record.body) && !/[\uFB00-\uFB06]/.test(l.record.body), `C. ${kind}: the preview counts the ligatures it spelled out`, r && r.label);
  }
  /* Words that look like HTML are kept as typed in a paste and in a plain-text file; a markup file has them taken out. */
  {
    const enc = (t) => new TextEncoder().encode(t);
    const body = "An <aside> here and Tom &amp; Jerry, and a </div> there.\n\nSecond paragraph of the text.";
    const t = await extract({ name: "a.txt", bytes: enc(body) });
    const tc = compose({ raw: t.cleaned, chapters: t.chapters, perText: PER, markup: isMarkup(t.format) });
    chk(tc.record.body.includes("<aside>") && tc.record.body.includes("&amp;") && tc.record.body.includes("</div>") && !tc.notes.some((n) => n.id === "tags"), "C. a .txt file keeps <aside>, </div> and &amp;, and the preview says nothing was taken out", tc.record.body);
    const m = await extract({ name: "a.md", bytes: enc(body) });
    const mc = compose({ raw: m.cleaned, chapters: m.chapters, perText: PER, markup: isMarkup(m.format) });
    chk(mc.record.body.includes("<aside>"), "C. a .md file keeps <aside>", mc.record.body);
    const pc = compose({ raw: body, paste: true, perText: PER });
    chk(pc.record.body.includes("<aside>") && !pc.notes.some((n) => n.id === "tags"), "C. a paste keeps <aside>, and the preview says nothing was taken out", pc.record.body);
    const h = await extract({ name: "a.html", bytes: enc("<html><body><p>An <b>aside</b> here &amp; there.</p><p>Second <i>paragraph</i>.</p></body></html>") });
    const hc = compose({ raw: h.cleaned, chapters: h.chapters, perText: PER, markup: isMarkup(h.format) });
    chk(!/<[a-z\/]/i.test(hc.record.body) && hc.record.body.includes("aside here & there"), "C. an .html file still has its tags taken out", hc.record.body);
  }
  chk(sanitize("Wait… then") === "Wait... then" && sanitize("待つ……") === "待つ……", "C. an ellipsis is three dots, except beside Chinese or Japanese");
}

console.log("\n## D. The preview's record is what is saved; adjustments do what they say");
{
  const raw = F.fixture("book-chapters.txt");
  const c = compose({ raw, paste: true, perText: PER });
  const plain = buildRecord({ raw: reflowText(raw).text, perText: PER });
  chk(JSON.stringify(c.record.structure) === JSON.stringify(plain.structure) && JSON.stringify(c.record.segments) === JSON.stringify(plain.segments),
    "D. with nothing adjusted, the preview builds exactly what saveText() builds");
  chk(c.front && /CONTENTS/.test(c.front.sample), "D. the contents list before chapter one is offered to leave out", c.front && c.front.sample);
  const skip = compose({ raw, paste: true, perText: PER, plan: { skipFront: true } });
  chk(!/CONTENTS/.test(skip.record.body) && skip.record.body.startsWith("CHAPTER I. The Well") && skip.record.structure.length === 3, "D. …and leaving it out leaves it out of both views", JSON.stringify(skip.record.body.slice(0, 40)));
  const merged = compose({ raw, paste: true, perText: PER, plan: { merged: [1] } });
  chk(titles(merged).join(" | ") === "CHAPTER I. The Well | CHAPTER III. The Road Home", "D. unticking a heading joins its chapter to the one before", titles(merged).join(" | "));
  chk(merged.record.structure[0].paragraphs.some((p) => p.text === "CHAPTER II. The Market"), "D. …and the heading is kept as a line of that chapter");
  const renamed = compose({ raw, paste: true, perText: PER, plan: { titles: { 2: "Home" } } });
  chk(titles(renamed)[2] === "Home", "D. a chapter can be renamed", titles(renamed)[2]);
  const none = compose({ raw, paste: true, perText: PER, plan: { none: true } });
  chk(none.record.structure.length === 1, "D. “no chapters” reads it as one text", none.record.structure.length);
  const segs = chunk("One. Two.\n\nThree. Four.\n\nFive.");
  chk(segs.length === 1 && segs[0] === "One. Two.\n\nThree. Four.\n\nFive.", "D. a segment keeps its paragraph breaks", JSON.stringify(segs));
  chk(titleFromText(reflowText(F.fixture("pdf-viewer-paste.txt")).text) !== "The orchard had not been pruned in years, and the trees had"
    && titleFromText(reflowText(F.fixture("word-paste.txt")).text) === "The Lighthouse Keeper’s Year", "D. a paste is titled from its first line when that reads as a title");
}

console.log("\n## C2. A scan's clutter in pasted and plain text");
{
  /* Running heads, page numbers and a contents list with dot leaders, as a scan of
     a printed book leaves them (hard test, December 12, 2026). Taken out only of
     prose, only with the cleanup switch on, and counted. */
  const scan = F.fixture("scan-clutter.txt");
  const rows = (c) => Object.fromEntries(c.notes.filter((n) => n.clutter).map((n) => [n.id, n.count]));
  const c = compose({ raw: scan, paste: true, perText: PER });
  chk(JSON.stringify(rows(c)) === JSON.stringify({ heads: 9, folios: 17, leaders: 24 }), "C2. a paste: running heads, page numbers and contents lines are counted in the list of changes", JSON.stringify(rows(c)));
  chk(!/CYCLOPAEDIA OF COMMON THINGS/.test(c.record.body.replace("A SMALL CYCLOPAEDIA OF COMMON THINGS", "")) && !/\.{4,}/.test(c.record.body) && !/\bbut the 7 common\b/.test(c.record.body), "C2. …and gone from the words");
  chk(c.record.body.includes("Several improvements were made in the last century, but the common sort still follows"), "C2. …a sentence a page number split is whole again");
  chk(!c.record.structure.some((ch) => ch.title === "CYCLOPAEDIA OF COMMON THINGS"), "C2. …a repeated head is not a chapter title", c.record.structure.map((ch) => ch.title).join(" | "));
  chk(c.ocr.total >= 50 && c.ocr.changes.some((x) => x.clutter), "C2. …and the panel under the box lists them", c.ocr.total);
  const off = compose({ raw: scan, paste: true, perText: PER, clean: false });
  chk(/\.{4,}/.test(off.record.body) && off.record.body.includes("CYCLOPAEDIA OF COMMON THINGS") && !off.notes.some((n) => n.clutter), "C2. with the cleanup switch off, nothing is taken out");
  chk(off.ocr.changes.some((x) => x.clutter), "C2. …and the panel still offers it");
  for (const kind of ["verse", "code", "list"]) {
    const k = compose({ raw: scan, paste: true, perText: PER, kind });
    chk(!k.notes.some((n) => n.clutter) && /\.{4,}/.test(k.record.body) && k.record.body.includes("CYCLOPAEDIA OF COMMON THINGS"), `C2. ${kind}: nothing is taken out`);
  }
  const x = await extract({ name: "scan.txt", bytes: new TextEncoder().encode(scan) });
  chk(x.ocr.changes.filter((n) => n.clutter).length === 3 && !/\.{4,}/.test(x.cleaned) && /\.{4,}/.test(x.text), "C2. a .txt file: the same, in the cleaned version only", JSON.stringify(x.ocr.changes.map((n) => [n.id, n.count])));
  const again = compose({ raw: c.record.body, paste: true, perText: PER });
  chk(!again.notes.some((n) => n.clutter), "C2. running it again finds nothing more");

  const page = (i) => `Page ${i} opens with a long run of ordinary sentences, so that the text between two running heads is of real length. The harbour was quiet that morning and the boats lay still on the water, each tied by a rope to its post, and the gulls walked the stones in the sun. Nobody on the quay spoke of the weather, since all of them knew what it would do, and the day went on in its usual way until the bell was struck at noon and the men went home to eat. `.repeat(2).trim();
  const make = (head) => Array.from({ length: 8 }, (_, i) => head(i)).join("\n\n");
  const alt = make((i) => `${page(i + 1)}\n\n${i % 2 ? "THE LAMPLIGHTER" : "A HARBOUR TOWN"}\n\n${i + 1}`);
  const a = compose({ raw: alt, paste: true, perText: PER });
  chk(rows(a).heads === 8 && rows(a).folios === 8 && !/THE LAMPLIGHTER|A HARBOUR TOWN/.test(a.record.body), "C2. heads that alternate left and right are two repeated lines", JSON.stringify(rows(a)));
  const changing = make((i) => `${page(i + 1)}\n\nThe Harbour Town ${100 + i * 2}\n\n`);
  chk(compose({ raw: changing, paste: true, perText: PER }).notes.some((n) => n.id === "heads" && n.count === 8), "C2. a head with a number that changes counts as one line");
  const two = make((i) => `${page(i + 1)}\n\n${i < 2 ? "A HARBOUR TOWN" : ""}`);
  chk(!compose({ raw: two, paste: true, perText: PER }).notes.some((n) => n.clutter), "C2. a line seen only twice is kept");
  const chapters = make((i) => `Chapter ${i + 1}\n\n${page(i + 1)}\n\n* * *\n\n${page(i + 1)}\n\nYes.\n\nYes.\n\nYes.`);
  chk(!compose({ raw: chapters, paste: true, perText: PER }).notes.some((n) => n.clutter), "C2. chapter headings, scene breaks and a short answer said three times are kept");
  const sparse = make((i) => `${page(i + 1)}\n\n${[3, 1, 9, 2, 5, 4, 6, 7][i]}`);
  chk(!compose({ raw: sparse, paste: true, perText: PER }).notes.some((n) => n.id === "folios"), "C2. numbers on their own lines that do not rise are kept");
  const lead2 = "Contents\n\nOne ..... 3\nTwo ..... 4\n\n" + page(1);
  chk(!compose({ raw: lead2, paste: true, perText: PER }).notes.some((n) => n.clutter), "C2. two dotted lines are not a contents list");
}

if (!BASE) {
  console.log("\n(BASE_URL not set: the browser half, E to L, was not run.)");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

/* ── the browser half ──────────────────────────────────────────── */
const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
let ctx, page;
const errors = [];
async function freshPage(viewport = { width: 1280, height: 800 }, touch = false) {
  if (ctx) await ctx.close();
  ctx = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch, serviceWorkers: "block" });
  page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  await page.goto(BASE + "/texts/", { waitUntil: "domcontentloaded" });
  await page.evaluate(async () => {
    localStorage.clear();
    localStorage.setItem("tt:custom-sample", JSON.stringify("dismissed"));
    for (const n of ["tt-custom", "tt-texts"]) await new Promise((r) => { const q = indexedDB.deleteDatabase(n); q.onsuccess = q.onerror = q.onblocked = () => r(); });
  });
  /* The box is on /texts/add/ since release 482. */
  await page.goto(BASE + "/texts/add/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector('#uploader[data-ready="true"]', { state: "attached", timeout: 30000 });
}
const status = () => page.evaluate(() => ({ text: document.getElementById("import-status-text").textContent, kind: document.getElementById("import-status").dataset.kind || "" }));
async function upload(name, buffer, mimeType = "application/octet-stream") {
  await page.setInputFiles("#uploader-file", { name, mimeType, buffer });
  await page.waitForFunction(() => {
    const s = document.getElementById("import-status");
    return (s.dataset.kind === "ok" && !document.getElementById("import-preview").hidden) || s.dataset.kind === "bad";
  }, null, { timeout: 120000 });
  return status();
}
async function saveNow() {
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]").length);
  await page.click("#paste-save");
  await page.waitForFunction((n) => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]").length > n && !document.getElementById("import-done").hidden, before, { timeout: 120000 });
}
const storedFirst = () => page.evaluate(async () => {
  const it = JSON.parse(localStorage.getItem("tt:custom-texts") || "[]")[0];
  /* Since release 486 a text is its chapters of paragraphs, in the text
     database; its parts are the paragraphs, in order. */
  const rec = await new Promise((res) => {
    const r = indexedDB.open("tt-texts");
    r.onsuccess = () => { const g = r.result.transaction("docs").objectStore("docs").get(it.id); g.onsuccess = () => res(g.result); g.onerror = () => res(null); };
    r.onerror = () => res(null);
  });
  const chapters = rec ? rec.chapters : [];
  return { item: it, segments: chapters.flatMap((c) => c.paragraphs.map((p) => p.text)), chapters };
});
const surfaceText = () => page.$$eval("#tt-text .tt-char", (els) =>
  els.filter((e) => !e.classList.contains("tt-char--extra"))
    .map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
const previewParas = () => page.$$eval("#preview-text p", (ps) => ps.map((p) => p.textContent));

console.log("\n## E. Each file through the page");
await freshPage();
const pdfPage = await ctx.newPage();
await pdfPage.setContent(F.pdfHtml());
const PDF = await pdfPage.pdf(F.PDF_OPTIONS);
await pdfPage.setContent("<html><body style='margin:0'><div style='width:400px;height:600px;background:#ccc'></div></body></html>");
const SCAN = await pdfPage.pdf({ width: "400px", height: "600px" });
await pdfPage.close();
for (const [name, buf, wantTitle, wantCh] of [
  ["salt-road.docx", F.buildDocx(), "The Salt Road", 3],
  ["salt-road.odt", F.buildOdt(), "The Salt Road", 3],
  ["salt-road.epub", F.buildEpub(), "The Salt Road", 3],
  ["salt-road.html", Buffer.from(F.buildHtml()), "The Salt Road", 3],
  ["salt-road.rtf", Buffer.from(F.buildRtf()), "The Salt Road", 0],
  ["notes.md", Buffer.from(F.fixture("notes.md")), "A Short Guide to Bread", 3],
  ["salt-road.pdf", PDF, "The Salt Road", 0],
]) {
  await freshPage();
  const st = await upload(name, buf);
  chk(st.kind === "ok" && /Check the preview/.test(st.text), `E. ${name}: the status line says it was read`, st.text);
  const t = await page.inputValue("#paste-title");
  chk(t === wantTitle, `E. ${name}: the title is taken from the file`, t);
  await saveNow();
  const s = await storedFirst();
  const all = s.segments.join("\n");
  chk(s.segments.length > 0 && !junk(all), `E. ${name}: what is stored is words, with no markup`, all.slice(0, 80));
  if (wantCh) chk(s.chapters.length === wantCh, `E. ${name}: ${wantCh} chapters stored`, s.chapters.map((c) => c.title).join(" | "));
  if (name.endsWith(".pdf")) {
    const p0 = s.chapters[0] && s.chapters[0].paragraphs;
    chk(p0 && p0.length >= 6 && p0.every((p) => p.text.length < 700), "E. a PDF's chapter view has paragraphs, not pages", p0 && p0.length);
    chk(!/THE SALT ROAD/.test(all.replace(/^The Salt Road/, "")), "E. …and its running head is gone");
    chk(/\bsummer\b|village|morning/.test(all) && !/\n(?!\n)/.test(s.chapters.flatMap((c) => c.paragraphs.map((p) => p.text)).join("")), "E. …with no line breaks inside a paragraph");
  }
}
{
  await freshPage();
  /* A PDF with no text in it is no longer refused (release 513): the page
     asks whether to read the pictures, and fetches nothing until it is
     answered (scripts/check-scan-read.mjs reads one). */
  await page.setInputFiles("#uploader-file", { name: "scan-only.pdf", mimeType: "application/octet-stream", buffer: SCAN });
  await page.waitForSelector("#scan-ask:not([hidden])", { timeout: 60000 });
  const ask = await page.$eval("#scan-ask-text", (e) => e.textContent);
  chk(/^This PDF holds pictures of pages, not text\./.test(ask), "E. a scanned PDF with no text says so, on the page, and asks", ask);
  await page.waitForTimeout(3000);
  chk(await page.$eval("#scan-ask-text", (e) => e.textContent) === ask && !(await page.$eval("#scan-ask", (e) => e.hidden)), "E. …and the question stays after the toast has gone");
  const none = await page.evaluate(() => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]").length);
  chk(none === 0 && await page.isHidden("#import-preview"), "E. …nothing is saved and no preview is drawn");
  await page.click("#scan-cancel");
  const pic = await upload("photo.jpg", Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4]));
  chk(pic.kind === "bad" && /picture/.test(pic.text), "E. a picture is turned away", pic.text);
  const empty = await upload("empty.txt", Buffer.from(""));
  chk(empty.kind === "bad" && /empty/.test(empty.text), "E. an empty file is turned away", empty.text);
}

console.log("\n## F. The preview is what the practice page asks for");
async function compareChapter(label) {
  const want = (await previewParas()).join(" ");
  await saveNow();
  const href = await page.getAttribute("#import-done-chapter", "href");
  await page.goto(BASE + href, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#tt-text .tt-char", { timeout: 30000 });
  const got = await surfaceText();
  chk(got === want, `F. ${label}: chapter one, page one, character for character`, got === want ? `${got.length} characters` : `preview ${JSON.stringify(want.slice(0, 80))} / typed ${JSON.stringify(got.slice(0, 80))}`);
}
async function comparePart(label) {
  await page.click('label.seg__opt:has(input[name="preview-by"][value="segment"])');
  await page.selectOption("#preview-pick", "1").catch(() => {});
  await page.waitForFunction(() => { const t = document.getElementById("preview-text"); return t.dataset.view === "segment" && t.dataset.index === document.getElementById("preview-pick").value; });
  const ix = Number(await page.getAttribute("#preview-text", "data-index"));
  const want = (await previewParas()).join(" ");
  await saveNow();
  const id = await page.evaluate(() => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]")[0].id);
  /* The old address, which goes on to the part in the reader. */
  await page.goto(`${BASE}/practice/?mode=custom&custom=${id}&seg=${ix}`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#tt-text .tt-char", { timeout: 30000 });
  const got = await surfaceText();
  chk(got === want, `F. ${label}: part ${ix + 1}, character for character`, got === want ? `${got.length} characters` : `preview ${JSON.stringify(want.slice(0, 80))} / typed ${JSON.stringify(got.slice(0, 80))}`);
}
await freshPage(); await upload("salt-road.epub", F.buildEpub()); await compareChapter("an EPUB");
await freshPage(); await upload("salt-road.pdf", PDF); await compareChapter("a PDF");
await freshPage(); await upload("salt-road.pdf", PDF); await comparePart("a PDF");
await freshPage();
await page.fill("#paste-text", F.fixture("word-paste.txt"));
await page.waitForFunction(() => !document.getElementById("import-preview").hidden && document.querySelector("#preview-text p"));
chk(await page.inputValue("#paste-title") === "The Lighthouse Keeper’s Year", "F. a paste is given its first line as its title", await page.inputValue("#paste-title"));
await compareChapter("a Word paste");
await freshPage();
await page.fill("#paste-text", F.fixture("scripts.txt"));
await page.waitForFunction(() => !document.getElementById("import-preview").hidden && document.querySelector("#preview-text p"));
const emojiRow = await page.textContent("#preview-change-list");
chk(/Emoji taken out: no key types them/.test(emojiRow) && await page.evaluate(() => document.getElementById("preview-changes").open), "F. emoji are listed as taken out, and the list opens by itself", emojiRow.slice(0, 80));
await comparePart("other scripts and emoji");

console.log("\n## G. A 5 MB book on a slow phone");
{
  await freshPage({ width: 390, height: 844 }, true);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const BIG = Buffer.from(F.bigBook(5 * 1024 * 1024));
  /* Timed from the page's first word about the file. Before that is
     Playwright handing the 5 MB file to the page, which a person picking
     a file never waits for. */
  await page.evaluate(() => {
    window.__gap = 0; window.__frames = 0; window.__msgs = new Set(); window.__armed = false;
    let last = performance.now();
    const f = (t) => { if (window.__armed) window.__gap = Math.max(window.__gap, t - last); last = t; window.__frames++; requestAnimationFrame(f); };
    requestAnimationFrame(f);
    new MutationObserver(() => { window.__armed = true; window.__msgs.add(document.getElementById("import-status-text").textContent); }).observe(document.getElementById("import-status"), { subtree: true, childList: true, characterData: true });
  });
  const t0 = Date.now();
  await page.setInputFiles("#uploader-file", { name: "big-book.txt", mimeType: "text/plain", buffer: BIG });
  await page.waitForFunction(() => document.getElementById("import-status").dataset.kind === "ok", null, { timeout: 180000 });
  const took = Date.now() - t0;
  const r = await page.evaluate(() => ({ gap: Math.round(window.__gap), frames: window.__frames, msgs: [...window.__msgs] }));
  chk(r.gap < 250, "G. the page keeps drawing while a 5 MB book is read (longest frame gap, CPU slowed 4x)", `${r.gap} ms over ${took} ms (was about 2,300 ms)`);
  chk(r.msgs.some((m) => /Reading|Finding chapters|paragraphs/.test(m)), "G. …and the status line says what it is doing", r.msgs.slice(0, 3).join(" / "));
  const stats = await page.textContent("#preview-stats");
  chk(/chapters/.test(stats) && /parts/.test(stats) && !/segment/.test(stats), "G. …the preview counts its words, chapters and parts", stats);
  await page.evaluate(() => { window.__gap = 0; });
  await page.click("#paste-save");
  await page.waitForFunction(() => !document.getElementById("import-done").hidden, null, { timeout: 180000 });
  const g2 = await page.evaluate(() => Math.round(window.__gap));
  chk(g2 < 300, "G. saving it does not hold the page for seconds", `${g2} ms (was about 2,600 ms)`);
  const s = await storedFirst();
  chk(Math.abs(s.item.bytes - BIG.toString("utf8").trim().length) < 2000 && s.chapters.length >= 10, "G. …and the whole book is stored, with its chapters", `${s.item.bytes} chars, ${s.chapters.length} chapters`);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
}

console.log("\n## H. Phone layout");
{
  await freshPage({ width: 390, height: 844 }, true);
  await upload("salt-road.epub", F.buildEpub());
  const lay = await page.evaluate(() => {
    const r = (s) => document.querySelector(s).getBoundingClientRect();
    const small = [...document.querySelectorAll(".custom-form button:not([hidden]), .custom-form summary, .custom-form .btn")]
      .filter((b) => b.offsetParent && b.getBoundingClientRect().height < 43.5).map((b) => b.textContent.trim().slice(0, 30));
    return { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, box: r("#paste-text").width, save: r("#paste-save").width, row: r(".custom-form__row").width, small };
  });
  chk(lay.sw <= lay.cw, "H. no sideways scroll at 390 px", `${lay.sw} / ${lay.cw}`);
  chk(lay.box > 300 && lay.save >= lay.row * 0.45, "H. the box takes the width, and Save at least half the row it shares with Clear", `${Math.round(lay.box)} / ${Math.round(lay.save)} of ${Math.round(lay.row)}`);
  chk(!lay.small.length, "H. every control in the form is at least 44 px tall", lay.small.join(", "));
  const y0 = await page.evaluate(() => [document.getElementById("paste-save").getBoundingClientRect().top + scrollY, document.getElementById("paste-title").getBoundingClientRect().top + scrollY]);
  await page.focus("#paste-text");
  await page.keyboard.press("Control+End");
  await page.keyboard.type(" And one more sentence for the end of the book, typed by hand.");
  await page.waitForTimeout(900);
  const y1 = await page.evaluate(() => [document.getElementById("paste-save").getBoundingClientRect().top + scrollY, document.getElementById("paste-title").getBoundingClientRect().top + scrollY]);
  chk(Math.abs(y0[0] - y1[0]) < 1 && Math.abs(y0[1] - y1[1]) < 1, "H. Save and the title do not move while the text is edited and the preview redrawn", `${y0} -> ${y1}`);
  const sh = await page.evaluate(() => getComputedStyle(document.getElementById("import-status")).minHeight);
  chk(parseFloat(sh) > 0, "H. the status line keeps its height when empty", sh);
}

console.log("\n## I. Keyboard and screen reader");
{
  await freshPage();
  const a = await page.evaluate(() => ({
    btn: document.getElementById("uploader-browse").tagName,
    fileTab: document.getElementById("uploader-file").tabIndex,
    role: document.getElementById("import-status").getAttribute("role"),
    live: document.getElementById("import-status").getAttribute("aria-live"),
    label: document.querySelector('label[for="paste-text"]') && document.querySelector('label[for="paste-text"]').textContent.trim(),
  }));
  chk(a.btn === "BUTTON" && a.fileTab === -1, "I. the file chooser is a button; the file input is out of the tab order", JSON.stringify(a));
  chk(a.role === "status" && a.live === "polite", "I. the status line is a polite live region");
  chk(!!a.label, "I. the box has a visible label", a.label);
  await page.focus("#paste-text");
  await page.keyboard.press("Tab");
  chk(await page.evaluate(() => document.activeElement.id) === "uploader-browse", "I. Tab goes from the box to Choose a file");
  await page.fill("#paste-text", F.fixture("book-chapters.txt"));
  await page.waitForFunction(() => document.querySelector("#preview-text p"));
  const p = await page.evaluate(() => ({ tab: document.getElementById("preview-text").tabIndex, role: document.getElementById("preview-text").getAttribute("role"), labelled: document.getElementById("preview-text").getAttribute("aria-labelledby") }));
  chk(p.tab === 0 && p.role === "region" && p.labelled === "preview-heading", "I. the preview is a named region that the keyboard can scroll", JSON.stringify(p));
  const cbs = await page.evaluate(() => [...document.querySelectorAll("#chapter-list input")].every((i) => i.labels && i.labels.length || i.getAttribute("aria-label")));
  chk(cbs, "I. every chapter checkbox and title has a label");
  await page.click("#preview-changes summary").catch(() => {});
  await page.evaluate(() => { document.getElementById("chapter-adjust").open = true; });
  await page.uncheck("#ch-start-1");
  await page.fill("#ch-title-2", "Home again");
  await page.press("#ch-title-2", "Tab");
  await page.waitForFunction(() => /2 chapters/.test(document.getElementById("preview-stats").textContent));
  await saveNow();
  const s = await storedFirst();
  chk(s.chapters.map((c) => c.title).join(" | ") === "CHAPTER I. The Well | Home again", "I. merging and renaming in the preview is what is saved", s.chapters.map((c) => c.title).join(" | "));
  const focusDone = await page.evaluate(() => document.activeElement && document.activeElement.id);
  chk(focusDone === "import-done", "L. after Save, focus moves to the way to start typing", focusDone);
  const links = await page.evaluate(() => [document.getElementById("import-done-chapter").getAttribute("href"), !!document.getElementById("import-done-segment"), document.getElementById("import-done-chapter").textContent.trim()]);
  chk(/book=custom%3Ac_|book=custom:c_/.test(links[0]) && links[1] === false && links[2] === "Type it", "L. …with one link to type it, in the reader, and no second way", links.join(" "));
}

console.log("\n## J. Rich paste and drop");
{
  await freshPage();
  const html = "<html><body><!--StartFragment--><p class=MsoNormal>First paragraph from Word, with “quotes”.</p><p class=MsoNormal>Second paragraph.</p><p class=MsoNormal>Third one.</p><!--EndFragment--></body></html>";
  const plain = "First paragraph from Word, with “quotes”.\r\nSecond paragraph.\r\nThird one.\r\n";
  await page.evaluate(({ html, plain }) => {
    const dt = new DataTransfer();
    dt.setData("text/html", html);
    dt.setData("text/plain", plain);
    const ta = document.getElementById("paste-text");
    ta.focus();
    ta.dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }));
  }, { html, plain });
  const v = await page.inputValue("#paste-text");
  chk(v === "First paragraph from Word, with “quotes”.\n\nSecond paragraph.\n\nThird one.", "J. a paste from Word is taken from its HTML, a blank line between paragraphs", JSON.stringify(v));
  await freshPage();
  const bytes = [...F.buildDocx()];
  await page.evaluate((bytes) => {
    const dt = new DataTransfer();
    dt.items.add(new File([new Uint8Array(bytes)], "dropped.docx", { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }));
    const up = document.getElementById("uploader");
    up.dispatchEvent(new DragEvent("dragenter", { dataTransfer: dt, bubbles: true, cancelable: true }));
    up.dispatchEvent(new DragEvent("drop", { dataTransfer: dt, bubbles: true, cancelable: true }));
  }, bytes);
  await page.waitForFunction(() => document.getElementById("import-status").dataset.kind === "ok", null, { timeout: 30000 });
  chk(await page.inputValue("#paste-title") === "The Salt Road", "J. a Word file dropped on the box is read");
}

console.log("\n## K. Storage: ask before deleting");
{
  await freshPage();
  // Two saved texts whose sizes leave no room for one more.
  await page.evaluate(() => {
    const now = new Date().toISOString();
    localStorage.setItem("tt:custom-texts", JSON.stringify([
      { id: "c_new111", title: "Newer book", createdAt: now, bytes: 30 * 1000 * 1000, segCount: 1, lastSeg: 0, meta: null },
      { id: "c_old111", title: "Older book", createdAt: now, bytes: 29 * 1000 * 1000 + 999900, segCount: 1, lastSeg: 0, meta: null },
    ]));
  });
  await page.fill("#paste-title", "One more");
  await page.fill("#paste-text", S.chapters[0].paras.join("\n\n").repeat(2));
  await page.click("#paste-save");
  const dlg = await page.waitForSelector('button:visible:text-is("Delete it and save")', { timeout: 8000 }).catch(() => null);
  chk(!!dlg, "K. saving past the limit asks before deleting the oldest text");
  const msg = await page.evaluate(() => document.querySelector("dialog[open], [role=dialog]:not([hidden])")?.textContent || "");
  chk(/Older book/.test(msg) && !/Newer book/.test(msg), "K. …and names the text it would delete", msg.replace(/\s+/g, " ").slice(0, 160));
  const cancel = await page.$('button:visible:text-is("Cancel")');
  if (cancel) await cancel.click();
  await page.waitForFunction(() => /Nothing was saved, and nothing was deleted/.test(document.getElementById("import-status-text").textContent), null, { timeout: 8000 }).catch(() => {});
  const list = await page.evaluate(() => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]").map((x) => x.title));
  chk(list.join(",") === "Newer book,Older book", "K. Cancel saves nothing and deletes nothing", list.join(","));
  chk(/Nothing was saved, and nothing was deleted/.test(await page.textContent("#import-status-text")), "K. …and says so");
}

chk(!errors.length, "no page errors anywhere", errors.slice(0, 3).join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
