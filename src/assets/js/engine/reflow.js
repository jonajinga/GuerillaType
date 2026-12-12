/* Paragraphs back out of text whose line breaks were made by something
   other than its writer.

   Three sources reach /texts/add/ with the wrong line breaks:

     - A PDF viewer, or a plain-text book wrapped at 70 columns: every
       line ends where the page or the file wrapped it, and a word
       broken at the margin keeps its hyphen ("sum-\nmer").
     - Word and Google Docs, copied as plain text: one line break
       between paragraphs and no blank line, so every paragraph looked
       like a wrapped line of the one before and was joined to it.
     - Code and verse: each line is meant, and joining them is wrong.

   The practice page reads a blank line as a paragraph break and a
   single line break as a space. So the job here is to decide, for each
   single line break, which of the three it is, and to write the answer
   back as a blank line (a paragraph or a line that is meant) or as a
   space (a wrap). The output has no single line breaks left, and
   running it again changes nothing.

   How it decides, per document and then per block of lines between
   blank lines:

     1. Code: half or more of a block's lines are indented, end in
        { } ; or hold => or (). Each line is kept.
     2. Wrapped: the document's lines, where they come in runs, are of
        a width a person or a page wraps at (40 to 120 characters for
        the longest fifth), and at least half of them end mid-sentence.
        No writer ends half their paragraphs mid-sentence; a wrap does.
        A wrapped block is joined, and broken again only where a line
        is short (under 60% of the width), or a little short and ends a
        sentence, or the next line starts a list item.
     3. Otherwise each line is its own paragraph: a list, a poem, or
        Word's one-line paragraphs.

   A word broken at the end of a wrapped line is joined. Its hyphen goes
   unless the same document writes the word with a hyphen elsewhere and
   never without: "twenty-\nfive" stays "twenty-five" in a text that
   says "twenty-five" once more, and "sum-\nmer" becomes "summer". A
   capital after the break ("Anglo-\nSaxon") always keeps it.

   A line of nothing but a number, inside a wrapped block, is a page
   number from a PDF viewer and goes.

   Pure; used by the import worker and by the gate. */

/* What makes a line look like code: an indented line, or one with syntax
   in it. Apart so that engine/text-kind.js reads the same signals when it
   guesses a text's kind: indentation alone is verse as often as code, so
   it asks for syntax too. */
export const CODE_INDENT = /^(?:\s{2,}|\t)\S/;
export const CODE_SYNTAX = /[{};]\s*$|^\s*[}\])]|=>|\w\(.*\)\s*[{;]?\s*$/;
export const CODE_LINE = new RegExp(CODE_INDENT.source + "|" + CODE_SYNTAX.source);
const BULLET = /^\s*(?:[•●▪◦‣⁃*\-–—]|\d{1,3}[.)])\s+\S/;
const MID = /[\p{L}\p{N},;\-‐­]$/u;
const ENDS_SENTENCE = /[.!?:…]["'”’)\]]?$/;
const FOLIO = /^\s*\d{1,4}\s*$/;
const LOWER_START = /^["'\u201c\u2018(\u00ab]?\p{Ll}/u;

function percentile(nums, p) {
  if (!nums.length) return 0;
  const a = nums.slice().sort((x, y) => x - y);
  return a[Math.min(a.length - 1, Math.floor(a.length * p))];
}

export function reflowText(input, { wrapped: forceWrapped = false } = {}) {
  const counts = { bullets: 0, joinedLines: 0, joinedWords: 0, keptHyphens: 0, folios: 0, splitLines: 0 };
  const examples = { joinedWords: [], keptHyphens: [] };
  const src = String(input || "").replace(/\r\n?/g, "\n");
  const blocks = src.split(/\n[ \t]*\n+/);

  // The document's wrap width, from the lines that come in runs.
  const lens = [];
  let mids = 0, lowers = 0;
  for (const b of blocks) {
    const ls = b.split("\n").map((l) => l.trim()).filter(Boolean);
    if (ls.length < 2 || isCode(ls)) continue;
    for (let i = 0; i < ls.length - 1; i++) {
      const l = ls[i];
      if (FOLIO.test(l)) continue;
      lens.push(l.length);
      if (MID.test(l)) mids++;
      if (LOWER_START.test(ls[i + 1])) lowers++;
    }
  }
  const W = percentile(lens, 0.8);
  /* A narrow column (a scanned page, a newspaper) wraps at 25 to 40
     characters. It is told from a list by its next lines: a wrapped
     sentence goes on in lower case, a list item starts again. */
  const lowerShare = lens.length ? lowers / lens.length : 0;
  const wrappedDoc = forceWrapped
    ? W >= 15
    : (W <= 120 && lens.length >= 2 && mids / lens.length >= 0.5 && (W >= 40 || lowerShare >= 0.4));

  let words = null;   // every word in the document, for the hyphen test
  const wordSet = () => {
    if (!words) {
      words = new Set();
      for (const m of src.matchAll(/\p{L}+(?:[-‐]\p{L}+)*/gu)) words.add(m[0].toLowerCase().replace(/‐/g, "-"));
    }
    return words;
  };

  const out = [];
  for (const block of blocks) {
    /* A list bullet a word processor puts on the clipboard (a bullet
       glyph and a tab) is the list's formatting, not its words; the
       scanner cleanup would otherwise take the glyph for noise and say
       so. A hyphen or a number that starts a list is typed as written. */
    const lines = block.split("\n").map((l) => l.replace(/\s+$/, "")
      .replace(/^\s*[\u2022\u25cf\u25aa\u25e6\u2023\u2043\u00b7]\s+(?=\S)/, () => { counts.bullets++; return ""; }))
      .filter((l) => l.trim());
    if (!lines.length) continue;
    if (lines.length === 1) { out.push(lines[0]); continue; }
    if (isCode(lines)) {
      counts.splitLines += lines.length - 1;
      out.push(...lines.map((l) => l.trim() ? l : ""));
      continue;
    }
    const body = lines.slice(0, -1).filter((l) => !FOLIO.test(l));
    const full = body.filter((l) => l.trim().length >= 0.6 * W).length;
    const goesOn = lines.slice(1).filter((l) => LOWER_START.test(l.trim())).length;
    const looksWrapped = wrappedDoc && (full >= Math.max(1, (lines.length - 1) * 0.5)
      || (body.filter((l) => MID.test(l.trim())).length >= body.length * 0.5 && goesOn >= (lines.length - 1) * 0.4));
    if (!looksWrapped) {
      counts.splitLines += lines.length - 1;
      out.push(...lines.map((l) => l.trim()));
      continue;
    }
    let para = "";
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (i > 0 && i < lines.length - 1 && FOLIO.test(line)) { counts.folios++; continue; }
      if (!para) { para = line; continue; }
      const prev = para;
      const prevLine = lines[i - 1].trim();
      // A word broken at the margin.
      const hy = prev.match(/(\p{L}+)[-‐­]$/u);
      const lead = line.match(/^\p{L}+/u);
      if (hy && lead) {
        const a = hy[1], b = lead[0];
        if (/^\p{Lu}/u.test(b)) {
          para = prev.slice(0, -1) + "-" + line;
          counts.keptHyphens++;
        } else {
          const joined = (a + b).toLowerCase(), hyph = (a + "-" + b).toLowerCase();
          const keep = wordSet().has(hyph) && !wordSet().has(joined);
          para = prev.slice(0, -1) + (keep ? "-" : "") + line;
          if (keep) { counts.keptHyphens++; if (examples.keptHyphens.length < 3) examples.keptHyphens.push(`${a}-${b}`); }
          else { counts.joinedWords++; if (examples.joinedWords.length < 3) examples.joinedWords.push(`${a}-${b} → ${a}${b}`); }
        }
        counts.joinedLines++;
        continue;
      }
      const len = prevLine.length;
      // A sentence that runs on in lower case is never broken, however
      // short its line: that is a narrow column, not a paragraph's end.
      const runsOn = MID.test(prevLine) && LOWER_START.test(line);
      const breakHere = !runsOn && (BULLET.test(line)
        || len < 0.6 * W
        || (len < 0.85 * W && ENDS_SENTENCE.test(prevLine)));
      if (breakHere) { out.push(para); para = line; counts.splitLines++; }
      else { para = prev + " " + line; counts.joinedLines++; }
    }
    if (para) out.push(para);
  }
  const text = out.filter((p) => p.trim()).join("\n\n").trim();
  return { text, counts, examples, mode: wrappedDoc ? "wrapped" : "lines" };
}

export function isCode(lines) {
  if (lines.length < 2) return false;
  const n = lines.filter((l) => CODE_LINE.test(l)).length;
  return n >= Math.ceil(lines.length * 0.5) && n >= 2;
}

/* The import preview's rows for what reflowText did. */
export function reflowNotes(r) {
  const c = r.counts, notes = [];
  if (c.joinedLines) notes.push({ id: "joined-lines", label: "Lines wrapped by a page or a viewer joined back into paragraphs", count: c.joinedLines });
  if (c.joinedWords) notes.push({ id: "joined-words", label: "Words broken at the end of a line joined up", count: c.joinedWords, example: r.examples.joinedWords.join(", ") });
  if (c.keptHyphens) notes.push({ id: "kept-hyphens", label: "Words broken at a hyphen of their own kept it", count: c.keptHyphens, example: r.examples.keptHyphens.join(", ") });
  if (c.splitLines && r.mode === "lines") notes.push({ id: "split-lines", label: "Each line kept as a paragraph of its own", count: c.splitLines });
  if (c.bullets) notes.push({ id: "bullets", label: "List bullets taken out; each item kept as a paragraph", count: c.bullets });
  if (c.folios) notes.push({ id: "folios", label: "Page numbers between lines taken out", count: c.folios });
  return notes;
}
