/* A text, written into the add page's box to be edited, and read back
   (plans/your-texts.md, release 8). No storage, no DOM: node runs it.

   The box holds the words, never the title (that has its own field), as
   paragraphs with a blank line between each, and a chapter's title on a
   line of its own starting with "## ", the way a Markdown file heads a
   chapter and the way the import already reads one. A text of one chapter
   that the site named itself ("Full text") has no heading.

   Reading it back is NOT the import's chapter finder. That one reads
   headings and also guesses at them (a line of capitals, "Chapter 4"), and
   drops a chapter whose words are fewer than 80 characters, so a text
   written out and found again came back changed. This reads exactly what
   is there: a heading is a line that starts with one to three # and a
   space, and nothing else is a heading (a heading line ends the paragraph
   above it, blank line or not). So the round trip is exact for any
   text the site stores:

     - Words that begin with # or \\ get one backslash in front when they
       are written, and lose it when they are read, so "# not a heading",
       "#hashtag" and "\\n" come back as they went.
     - *, _, [ and ` need nothing: nothing here reads Markdown but the
       line start.
     - A paragraph holds no line break and no run of spaces (the import
       made it so), so a blank line is always the end of a paragraph. A text
       whose words cannot be written this way is told by `fits`, and is not
       opened for editing, rather than changed.

   scripts/check-text-edit.mjs proves it for a text of several chapters,
   one of a single chapter with no heading, the bundled sample, one with #,
   *, _ and lines that look like headings, and one from an EPUB. */

import { FULL_TEXT_TITLE, OPENING_TITLE, paragraphsOf } from "./chapter-detect.js";
import { kindParagraphs, hasChapters, isLineKind } from "./text-kind.js";

/* The longest text the box takes whole. A text area holding more than a
   million characters stutters on every key. */
export const EDIT_BOX_MAX = 1000000;
/* The chapter choice on the Edit page (release 11c) is drawn for a text of
   two or more chapters only when it is needed: the whole text is longer
   than this, or the address names a chapter. A shorter text opens whole,
   with the page as it was before the choice existed. */
export const CHAPTER_CHOICE_MIN = 200000;
export const TITLE_MAX = 200;

const esc = (p) => (/^[\\#]/.test(p) ? "\\" + p : p);
const unesc = (p) => (/^\\[\\#]/.test(p) ? p.slice(1) : p);
const HEAD = /^[ \t]{0,3}#{1,3}[ \t]+(\S.*)$/;

const parasOf = (c) => ((c && c.paragraphs) || []).map((p) => String((p && p.text) || ""));

/* A text of verse, code or a list (engine/text-kind.js, release 10) is
   written as it is kept: a paragraph holds its lines and their
   indentation, so a blank line is still the end of one. Code and a list
   have no headings, so nothing is escaped and nothing is read as one; a
   verse text's chapter titles are read as ever, and a line of a stanza
   that starts with # or a backslash is escaped as a paragraph's start is. */
const escLines = (p) => p.split("\n").map(esc).join("\n");
const unescLines = (p) => p.split("\n").map(unesc).join("\n");

/* The box's text for a list of chapters. `forceHead` (release 11c) writes
   a chapter's title line always: the box of one chapter of a longer text
   (editing a chapter at a time) names it, even when the site named it
   "Full text" or "Opening". */
export function chaptersToBox(chapters, kind = "prose", forceHead = false) {
  const list = (chapters || []).filter((c) => parasOf(c).length);
  const plain = !forceHead && list.length === 1 && String(list[0].title || "") === FULL_TEXT_TITLE;
  const out = [];
  const heads = hasChapters(kind);
  for (const c of list) {
    if (!plain && heads) out.push("## " + String(c.title || "").replace(/[\r\n]+/g, " "));
    for (const p of parasOf(c)) out.push(!heads ? p : isLineKind(kind) ? escLines(p) : esc(p));
  }
  /* A list is one item to a line, with no blank line between. */
  return out.join(kind === "list" ? "\n" : "\n\n");
}

/* The box's text as chapters: [{ title, paragraphs: [text] }], the words
   of each as paragraphs of the text the person wrote. A paragraph of more
   than `maxChars` is cut at sentence ends, as the import cuts one
   (paragraphsOf); the chapters that hold no words are left out.

   `firstTitle` is for the box of one chapter of a longer text (release
   11c): words above the first heading stay in the chapter under the title
   it had, and a lone chapter is never renamed. Without it, words above
   the first heading are the chapter "Opening", and a text with no
   heading at all is "Full text". */
export function boxToChapters(text, maxChars = 500, kind = "prose", firstTitle = null) {
  const lined = kind === "verse" || kind === "code" || kind === "list";
  if (!hasChapters(kind)) {
    /* No headings: one chapter of the lines as written. */
    const paragraphs = kindParagraphs(text, kind);
    return paragraphs.length ? [{ title: FULL_TEXT_TITLE, paragraphs }] : [];
  }
  const lines = String(text == null ? "" : text).replace(/\r\n?/g, "\n").replace(/\n[ \t]*(?=\n)/g, "\n").split("\n");
  const chapters = [];
  let cur = null;
  let para = [];
  const start = (title) => { cur = { title, body: [] }; chapters.push(cur); };
  const flush = () => {
    if (!para.length) return;
    if (!cur) start(firstTitle == null ? OPENING_TITLE : firstTitle);
    cur.body.push(lined ? unescLines(para.join("\n")) : unesc(para.join("\n")));
    para = [];
  };
  for (const line of lines) {
    if (!line.trim()) { flush(); continue; }
    const m = HEAD.exec(line);
    if (m) { flush(); start(m[1].trim().slice(0, TITLE_MAX)); continue; }
    para.push(line);
  }
  flush();
  /* No heading anywhere: the one chapter the site names itself. */
  if (firstTitle == null && chapters.length === 1 && chapters[0].title === OPENING_TITLE) chapters[0].title = FULL_TEXT_TITLE;
  const out = [];
  for (const c of chapters) {
    const paragraphs = [];
    for (const b of c.body) {
      if (lined) paragraphs.push(...kindParagraphs(b, kind));
      else for (const p of paragraphsOf(b, maxChars)) paragraphs.push(p.text);
    }
    if (paragraphs.length) out.push({ title: c.title, paragraphs });
  }
  return out;
}

/* Would writing these chapters and reading them back give the same? The
   page opens a text for editing only when it would. */
export function fits(chapters, maxChars = 500, kind = "prose", forceHead = false) {
  const list = (chapters || []).filter((c) => parasOf(c).length);
  if (!list.length) return false;
  const back = boxToChapters(chaptersToBox(list, kind, forceHead), maxChars, kind, forceHead ? String(list[0].title || "") : null);
  if (back.length !== list.length) return false;
  for (let i = 0; i < list.length; i++) {
    const a = parasOf(list[i]), b = back[i].paragraphs;
    const titleOk = !forceHead && list.length === 1 && String(list[i].title || "") === FULL_TEXT_TITLE
      ? back[i].title === FULL_TEXT_TITLE
      : String(list[i].title || "") === back[i].title;
    if (!titleOk || a.length !== b.length) return false;
    for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) return false;
  }
  return true;
}

/* The characters of a list of chapters, as the box holds them. */
export function boxLength(chapters) {
  let n = 0;
  for (const c of chapters || []) for (const p of parasOf(c)) n += p.length + 2;
  return n;
}
