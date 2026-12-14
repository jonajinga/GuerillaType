/* The kind of a text of your own (plans/your-texts.md, release 10): prose,
   verse, code or a list. A text's record keeps it as `kind`, "verse",
   "code" or "list"; prose is kept as nothing, as `pace` keeps a page, so a
   text saved before this existed is prose and is stored, drawn and typed
   exactly as it was. No storage and no DOM: node runs it.

   WHAT EACH KIND DOES

     Prose   paragraphs at blank lines, a single line break read as a
             space (engine/chapter-detect.js paragraphsOf). As ever.
     Verse   every line kept. A stanza (lines with no blank line between)
             is one paragraph whose lines are joined with "\n", which the
             practice page draws as lines set close together and crosses
             with one typed space, as the site's own poems are
             (engine/book-structure.js paragraphBlocks, lineJoins). A
             line's indentation is kept in the words and drawn, never typed.
     Code    as verse, with the lines of a block of code (blank lines end a
             block, and are kept as breaks, not typed). No chapters are
             looked for in code (a "#" line is a comment, not a heading).
     List    each line is a paragraph of its own, so a part is a line when
             the text is typed a part at a time. Markers ("-", "1.") stay
             as written. No chapters.

   INDENTATION. The words keep a line's leading spaces, so Export all and
   Edit hold them and another device draws them. A tab of indentation is
   made 4 spaces on the way in (TAB_WIDTH; the box's other tabs are one
   space, as ever). The common indentation of the whole text is taken off
   (a snippet copied from the middle of a file starts at the edge). The
   practice page does not type indentation: typedParagraph() takes it off
   the typed words and hands it over beside them, and the renderer draws
   it as space before the line. So it is never a key, never a counted
   character and never an error, and the cursor goes from the end of one
   line to the first character that is not indentation on the next.

   THE GUESS (guessKind) is cautious, and every rule below is in the
   order it is tried. Prose is the answer unless the evidence is plain.
   Only nonblank lines count, and fewer than 3 of them is prose.

     Code   reflow.js's own signals (isCode: half the lines are indented or
            end in { } ; or hold => or a call), AND fewer than half the
            lines read as plain sentences (4 or more plain words and no
            symbol; an indented poem does), AND either 3 in 10 lines have
            syntax (CODE_SYNTAX) or a line ending in ":" that opens a block
            (def, class, if, for, while, else...) is followed by a deeper
            line, which is how Python reads.
     List   6 in 10 lines start with a marker ("-", "*", a bullet, "1." or
            "1)"), or the lines are items: 3 words or fewer on average, none
            longer than 48 characters in the top tenth, and under 2 in 10
            end a sentence.
     Verse  4 or more lines; the middle line is 65 characters or fewer, the
            longest tenth 90 or fewer; 3 words or more on average; no more
            than half end a sentence; 8 in 10 lines of 3 words or more (a
            letter's "Dear Sam," and "Anna" are not verse); fewer than half (after the first of
            each block) start in lower case, which is how a wrapped
            paragraph runs on, unless the lines are plainly not wrapped
            (ragged, with some line stepped in or out); and some block of 2 or more lines (a
            stanza).
     Prose  everything else: a paragraph, wrapped prose, one-line
            paragraphs (their lines are long and end sentences), a book
            with chapters.

   A text over 16,000 characters is looked at in two places, its start and
   its middle, and is verse, code or a list only when both say so: a book
   opens with a title page and a contents list, which read as a list. */

import { isCode, CODE_SYNTAX } from "./reflow.js";

export const KINDS = ["prose", "verse", "code", "list"];
export const KIND_LABEL = { prose: "Prose", verse: "Verse", code: "Code", list: "List" };
/* A tab of indentation, as spaces. */
export const TAB_WIDTH = 4;
/* The most a paragraph of verse or code holds before it is cut at a line
   end: a block of code of a hundred lines is not one run. */
export const KIND_PARA_MAX = 1200;

/* The kind a record has: "verse", "code" or "list", else "prose". */
export const kindOf = (item) => (item && (item.kind === "verse" || item.kind === "code" || item.kind === "list") ? item.kind : "prose");
export const isLineKind = (kind) => kind === "verse" || kind === "code";
export const hasChapters = (kind) => kind !== "code" && kind !== "list";

/* ── the words, made ready ─────────────────────────────────────── */

/* A text of verse, code or a list before its characters are cleaned:
   line ends made "\n", a tab of indentation made TAB_WIDTH spaces, the
   end of each line trimmed, and the indentation every line shares taken
   off (`dedent` false leaves it, for one chapter of a longer text). */
export function prepareKindText(raw, dedent = true) {
  const lines = String(raw == null ? "" : raw).replace(/\r\n?/g, "\n").split("\n")
    .map((l) => l.replace(/^[ \t ]+/, (m) => m.replace(/\t/g, " ".repeat(TAB_WIDTH)).replace(/ /g, " ")).replace(/[ \t ]+$/, ""));
  let min = Infinity;
  for (const l of lines) if (l.trim()) min = Math.min(min, l.length - l.replace(/^ +/, "").length);
  if (dedent && min > 0 && min !== Infinity) return lines.map((l) => l.slice(Math.min(min, l.length - l.replace(/^ +/, "").length))).join("\n");
  return lines.join("\n");
}

/* The paragraphs of a text of this kind (cleaned already): a list's
   lines, or a stanza's or a block's lines joined with "\n", their
   indentation kept. A block longer than KIND_PARA_MAX is cut at a line
   end. Blank lines are the end of a paragraph and are not kept. */
export function kindParagraphs(text, kind) {
  const src = String(text == null ? "" : text).replace(/\r\n?/g, "\n");
  if (kind === "list") return src.split("\n").map((l) => l.trim()).filter(Boolean);
  const out = [];
  for (const block of src.split(/\n[ \t]*\n+/)) {
    const lines = block.split("\n").map((l) => l.replace(/\s+$/, "")).filter((l) => l.trim());
    let cur = [], len = 0;
    for (const l of lines) {
      if (cur.length && len + l.length + 1 > KIND_PARA_MAX) { out.push(cur.join("\n")); cur = []; len = 0; }
      cur.push(l);
      len += l.length + 1;
    }
    if (cur.length) out.push(cur.join("\n"));
  }
  return out;
}

/* ── typing it ─────────────────────────────────────────────────── */

const leadSpaces = (l) => l.length - l.replace(/^ +/, "").length;

/* A paragraph as the practice page types it: for verse and code, each
   line without its indentation (`text`) and the indentation of each line
   beside it (`indents`, left off when no line has any). Anything else
   comes back as it is. The typed length of `text` is what every offset
   and mark on the practice page is measured in. */
export function typedParagraph(p, kind) {
  if (!isLineKind(kind) || !p || typeof p.text !== "string") return p;
  const lines = p.text.split("\n");
  const indents = lines.map(leadSpaces);
  if (!indents.some(Boolean)) return p;
  return { ...p, text: lines.map((l, i) => l.slice(indents[i])).join("\n"), indents };
}
export function typedChapters(chapters, kind) {
  if (!isLineKind(kind) || !Array.isArray(chapters)) return chapters;
  return chapters.map((c) => (c && Array.isArray(c.paragraphs) ? { ...c, paragraphs: c.paragraphs.map((p) => typedParagraph(p, kind)) } : c));
}
/* The indentation of each line (block) of some paragraphs, in the order
   practice-boot.js draws them: one number for each line of each. */
export const indentsOf = (paras) => paras.flatMap((p) => String(p.text).split("\n").map((_, i) => (p.indents && p.indents[i]) || 0));

/* ── the guess ─────────────────────────────────────────────────── */

const MARKER = /^\s*(?:[-*•●▪–]|\d{1,3}[.)])\s+\S/;
const SENTENCE_END = /[.!?]["'”’)\]]?$/;
const PLAIN = /^[\p{L}\p{N}\s,.;:'"’‘“”!?—–-]+$/u;
const OPENER = /^\s*(?:def|class|elif|else|try|except|finally|with|if|for|while|switch|case)\b.*:\s*$/;
const WINDOW = 8000;
const LONG = 16000;

const wordsIn = (l) => l.trim().split(/\s+/).length;
const isPlain = (l) => PLAIN.test(l) && wordsIn(l) >= 4;
const pct = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];

function guessWindow(text) {
  const src = String(text).replace(/\r\n?/g, "\n").replace(/\t/g, " ".repeat(TAB_WIDTH));
  const rows = src.split("\n");
  const lines = rows.filter((l) => l.trim());
  const n = lines.length;
  if (n < 3) return "prose";
  const trimmed = lines.map((l) => l.trim());

  /* Code. */
  const syntax = lines.filter((l) => CODE_SYNTAX.test(l)).length;
  const plain = lines.filter(isPlain).length;
  let openers = 0;
  for (let i = 0; i < rows.length - 1; i++) {
    if (!OPENER.test(rows[i])) continue;
    let j = i + 1;
    while (j < rows.length && !rows[j].trim()) j++;
    if (j < rows.length && leadSpaces(rows[j]) > leadSpaces(rows[i])) openers++;
  }
  if (isCode(lines) && plain < n * 0.5 && (syntax >= n * 0.3 || openers >= 1)) return "code";

  /* A list. */
  const lens = trimmed.map((l) => l.length).sort((a, b) => a - b);
  const sentences = trimmed.filter((l) => SENTENCE_END.test(l)).length;
  const avgWords = trimmed.reduce((t, l) => t + wordsIn(l), 0) / n;
  if (lines.filter((l) => MARKER.test(l)).length >= n * 0.6) return "list";
  if (avgWords <= 3 && pct(lens, 0.9) <= 48 && sentences < n * 0.2) return "list";

  /* Verse. */
  let after = 0, lower = 0, stanza = false, stepped = 0;
  const wrapLens = [];
  for (const block of src.split(/\n[ \t]*\n+/)) {
    const ls = block.split("\n").filter((l) => l.trim());
    if (ls.length >= 2) stanza = true;
    for (let i = 1; i < ls.length; i++) {
      after++;
      if (/^["'“‘(]?\p{Ll}/u.test(ls[i].trim())) lower++;
      if (Math.abs(leadSpaces(ls[i]) - leadSpaces(ls[0])) >= 2) stepped++;
    }
    for (let i = 0; i < ls.length - 1; i++) wrapLens.push(ls[i].trim().length);
  }
  /* Lines that start in lower case read as a wrapped paragraph, unless the
     lines are plainly not wrapped: wrapped prose breaks every line near one
     width (each close to the longest, the last of a paragraph excepted) and
     keeps one indentation; verse is ragged, or steps in and out. */
  const wide = wrapLens.length ? Math.max(...wrapLens) : 0;
  const nearWide = wrapLens.filter((x) => x >= wide - Math.max(6, wide * 0.12)).length;
  const ragged = wrapLens.length >= 4 && nearWide < wrapLens.length * 0.7;
  const notWrapped = stepped >= 2 || ragged;
  const full = trimmed.filter((l) => wordsIn(l) >= 3).length;
  if (n >= 4 && pct(lens, 0.5) <= 65 && pct(lens, 0.9) <= 90 && avgWords >= 3 && full >= n * 0.8 && sentences <= n * 0.5
    && (after ? lower < after * 0.5 || notWrapped : true) && stanza) return "verse";
  return "prose";
}

/* "prose", "verse", "code" or "list" for a text as pasted or read. */
export function guessKind(text) {
  const s = String(text == null ? "" : text);
  if (s.length <= LONG) return guessWindow(s);
  const cut = (from, len) => {
    let a = from, b = Math.min(s.length, from + len);
    if (a > 0) { const nl = s.indexOf("\n", a); a = nl < 0 ? a : nl + 1; }
    const e = s.lastIndexOf("\n", b); if (e > a && b < s.length) b = e;
    return s.slice(a, b);
  };
  const first = guessWindow(cut(0, WINDOW));
  if (first === "prose") return "prose";
  return guessWindow(cut(Math.floor(s.length / 2) - WINDOW / 2, WINDOW)) === first ? first : "prose";
}
