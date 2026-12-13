/* The import preview's work, from a file or a paste to the record that
   will be saved, as plain functions with no DOM.

   Runs in workers/import-worker.js, so a 5 MB book never freezes
   /texts/add/; and on the page itself when a browser cannot start a module
   worker. scripts/check-your-texts-import.mjs runs it in Node.

   Two steps, because they change at different times:

     extract(...)  once per file: the format's reader, then the
                   paragraphs put back (engine/reflow.js). Its text is
                   what the box on /texts/add/ shows and can be edited.

     compose(...)  on every change -- an edit in the box, the scanner
                   switch, a chapter merged or renamed: the text that
                   will be saved, its segments, its chapters, and the
                   list of what was changed on the way and why. Its
                   `record` is what saveText() stores, unchanged. */

import { parseBytes, pdfPagesToText, FORMAT_NAME } from "./import-parsers.js";
import { reflowText, reflowNotes } from "./reflow.js";
import { buildRecord, sanitizeReport, ocrNoiseReport, countWords } from "./custom-text.js";
import { detectChapters, paragraphsOf, FULL_TEXT_TITLE, OPENING_TITLE } from "./chapter-detect.js";
import { boxToChapters } from "./text-box.js";
import { scanClutter } from "./scan-clutter.js";
import { guessKind, kindOf, prepareKindText, kindParagraphs, hasChapters } from "./text-kind.js";

/* The formats whose words are markup, so tags and codes are taken out of
   them. A paste and a plain-text file (.txt, .md) are kept as typed. */
export const MARKUP_FORMATS = new Set(["html", "epub", "docx", "odt", "rtf"]);
export const isMarkup = (format) => MARKUP_FORMATS.has(format);

/* What the scanner cleanup would do to a text as it stands, for the panel
   under the box: the clutter of a scan (engine/scan-clutter.js: running
   heads, page numbers, a contents list with dots) in a text of prose,
   then the stray marks. Both are in one list, as one report. `applied`
   is the text with the clutter out, which is what the rest is made
   from when the cleanup switch is on. */
export function scanReport(raw, { kind = "prose" } = {}) {
  const text = String(raw == null ? "" : raw);
  const clutter = kind === "prose" ? scanClutter(text) : { text, total: 0, changes: [] };
  const marks = kind === "code" ? { total: 0, changes: [] } : ocrNoiseReport(reflowText(clutter.text).text);
  return { clutter, applied: clutter.text, ocr: { total: marks.total + clutter.total, changes: [...clutter.changes, ...marks.changes] } };
}

/* A file, as bytes (or a PDF already read into pages on the page). */
export async function extract({ name, bytes, pdf }, onProgress) {
  let r;
  if (pdf) r = { format: "pdf", title: pdf.title, text: pdfPagesToText(pdf.pages), chapters: [], notes: [] };
  else r = await parseBytes(name, bytes, onProgress);
  /* A plain-text file whose first line is its title, alone above a blank
     line (the file Export makes), has that line as the text's title and
     not again as its first words, as a Markdown file's "# title", a Word
     file's title and an EPUB's are. */
  let leadTitle = "";
  if (r.format === "txt") {
    const m = /^\s*([^\n]+)[ \t]*\n[ \t]*\n+(?=\S)/.exec(String(r.text || ""));
    const t = m ? firstLineTitle(m[1]) : "";
    if (t) { leadTitle = t; r = { ...r, text: String(r.text).slice(m[0].length) }; }
  }
  if (onProgress) onProgress(0, 0, "paragraphs");
  // A PDF's lines are always the page's, never the writer's.
  const flow = reflowText(r.text, { wrapped: r.format === "pdf" });
  const chapters = (r.chapters || []).map((c) => ({ ...c, body: reflowText(c.body).text }));
  /* A plain-text file has no step that takes a scan's running heads and
     page numbers out, as a PDF does: it is done here, on its own lines,
     before they are joined into paragraphs. */
  const clutter = r.format === "txt" && guessKind(r.text) === "prose" ? scanClutter(r.text) : { text: r.text, total: 0, changes: [] };
  const flowClean = clutter.total ? reflowText(clutter.text) : flow;
  const marks = ocrNoiseReport(flowClean.text);
  const ocr = { text: marks.text, total: marks.total + clutter.total, changes: [...clutter.changes, ...marks.changes] };
  return {
    format: r.format,
    formatName: FORMAT_NAME[r.format] || "file",
    title: r.format === "txt" ? (leadTitle || firstLineTitle(flow.text) || r.title) : r.title,
    text: flow.text,
    /* The file's own text with its lines as they were, before the
       paragraphs were put back: what a text of verse, code or a list
       is made from (release 10), and what its kind is guessed from. */
    plain: String(r.text || ""),
    cleaned: ocr.text,
    ocr: { total: ocr.total, changes: ocr.changes },
    chapters,
    notes: [...(r.notes || []), ...reflowNotes(flow)],
  };
}

/* A plain-text file's first line, when it reads as a title: short, no
   full stop at the end, and not a chapter heading. Otherwise the file's
   name stands (cleanFilenameTitle). A pasted text is named the same
   way, see titleFromText(). */
export function firstLineTitle(text) {
  const first = String(text || "").trimStart().split("\n")[0].trim();
  if (!first || first.length > 70 || first.length < 2) return "";
  if (/[.,;:!?]$/.test(first) && !/[!?]$/.test(first)) return "";
  if (/^(chapter|part|book|section|contents|preface|introduction)\b/i.test(first)) return "";
  if (!/\p{L}/u.test(first)) return "";
  return first.replace(/\s+/g, " ");
}

/* A title for a pasted text: its first line if that reads as a title,
   or else its first few words. Never blank, so a paste is never saved
   as "Untitled". */
export function titleFromText(text) {
  const t = firstLineTitle(text);
  if (t) return t;
  const words = String(text || "").replace(/\s+/g, " ").trim().split(" ").slice(0, 6).join(" ");
  if (!words) return "";
  return (words.length > 50 ? words.slice(0, 50).replace(/\s+\S*$/, "") : words).replace(/[.,;:]+$/, "") + "…";
}

/* compose({ raw, clean, chapters, plan, perText, edited })

   raw       the text in the box (or the whole file when the box holds
             only its first part);
   clean     the scanner switch;
   chapters  the format's own chapters, or null to find them in the text;
   plan      what the person changed about the chapters:
               { none, merged: [i...], titles: { i: title }, skipFront }
   perText   this browser's ceiling for one text (saveText's);
   paste     true when raw is a paste: its paragraphs are put back here.

   Returns { record, chapters, front, notes, ocr, stats }. `chapters` is
   the list the person can adjust, before the plan; `record` is the
   result after it, and is what saveText() stores. */
export function compose({ raw, clean = true, chapters: fileChapters = null, plan = {}, perText, paste = false, edit = false, kind: asked = "prose", markup = false, chapterTitle = null }) {
  /* The kind (engine/text-kind.js): "auto" is guessed from the words as
     they were written, before any line was joined; verse, code and a list
     keep their lines, so the paragraphs are not put back and the file's
     own chapters are not used. */
  const kind = asked === "auto" ? guessKind(raw) : kindOf({ kind: asked });
  const lined = kind !== "prose";
  if (edit) return { ...composeEdit({ raw, clean, perText, kind, markup, chapterTitle }), kind };
  const chapters = lined ? null : fileChapters;
  /* A scan's running heads, page numbers and dotted contents lines, in a
     paste of prose, are found on its own lines before they are joined
     into paragraphs, and are taken out when the cleanup switch is on. */
  const scan = !lined && paste ? scanClutter(raw) : { text: raw, total: 0, changes: [] };
  const flow = lined ? { text: prepareKindText(raw), counts: {}, examples: {}, mode: "" }
    : paste ? reflowText(clean ? scan.text : raw) : { text: String(raw || ""), counts: {}, examples: {}, mode: "" };
  const text = flow.text;
  const san = sanitizeReport(text, { clean: clean && kind !== "code", keepIndent: lined, markup });
  const marks = kind === "code" ? { total: 0, changes: [] } : ocrNoiseReport(text);
  const ocr = { total: marks.total + scan.total, changes: [...scan.changes, ...marks.changes] };
  const content = san.text;

  // The chapters a person can adjust: the format's, or found in the text.
  let base;
  if (Array.isArray(chapters) && chapters.length >= 2) {
    base = chapters.map((c) => ({ title: String(c.title || "").replace(/\s+/g, " ").trim(), body: String(c.body || ""), headInText: !!c.headInText, source: "file" }));
  } else {
    base = (hasChapters(kind) ? detectChapters(content) : []).map((c) => ({ ...c, headInText: c.title !== FULL_TEXT_TITLE && c.title !== OPENING_TITLE, source: "found" }));
  }
  const found = base.length >= 2 ? base : [];

  // What comes before the first real chapter, which can be left out
  // (a title page, a contents list, a licence).
  const front = frontMatter(content, found);

  let raw2 = text;
  let list = found;
  if (plan.skipFront && front) {
    raw2 = content.slice(front.chars);
    list = found.filter((c) => c.title !== OPENING_TITLE || c !== found[0]);
  }
  let final = null;
  if (plan.none) {
    final = [{ title: FULL_TEXT_TITLE, body: plan.skipFront && front ? raw2 : content }];
  } else if (list.length >= 2) {
    const merged = new Set(plan.merged || []);
    final = [];
    list.forEach((c) => {
      const i = found.indexOf(c);
      const title = (plan.titles && plan.titles[i] != null && String(plan.titles[i]).trim()) || c.title;
      if (merged.has(i) && final.length) {
        const prev = final[final.length - 1];
        prev.body += "\n\n" + (c.headInText ? c.title + "\n\n" : "") + c.body;
      } else {
        final.push({ title, body: c.body });
      }
    });
  }
  const record = buildRecord({
    raw: raw2,
    clean,
    // The format's own chapters, or the found ones as adjusted. Found
    // chapters left as they were go in as found, which builds the same
    // structure saveText() would have found by itself.
    chapters: final,
    perText,
    kind,
    markup,
  });

  const notes = [
    ...reflowNotes(flow),
    ...(clean ? scan.changes : []),
    ...san.changes,
  ];
  if (record.truncatedFrom) {
    notes.push({ id: "truncated", label: `Too long to keep whole in this browser: the first ${record.body.length.toLocaleString("en-US")} of ${record.truncatedFrom.toLocaleString("en-US")} characters are kept`, count: 0, warn: true });
  }
  return {
    kind,
    guessed: asked === "auto",
    record,
    chapters: found.map((c) => ({ title: c.title, chars: c.body.length, source: c.source })),
    front,
    notes,
    ocr: { total: ocr.total, changes: ocr.changes },
    stats: {
      chars: record.body.length,
      words: countWords(record.body),
      segments: record.segments.length,
      chapters: record.structure.length,
      paragraphs: record.structure.reduce((n, c) => n + c.paragraphs.length, 0),
    },
  };
}

/* The text before the first chapter that is not "Opening", when there
   is some: { chars, sample }. `chars` is where the chapter's heading
   starts in the sanitized text. */
function frontMatter(content, found) {
  const first = found.find((c) => c.title !== OPENING_TITLE);
  if (!first) return null;
  const bodyAt = content.indexOf(first.body.slice(0, 120));
  if (bodyAt <= 0) return null;
  const headLine = first.title.split(/\s+/).slice(0, 3).join(" ");
  let at = content.lastIndexOf(headLine, bodyAt);
  if (at < 0 || bodyAt - at > first.title.length + 400) at = bodyAt;
  if (at <= 0) return null;
  const sample = content.slice(0, at).replace(/\s+/g, " ").trim();
  if (!sample) return null;
  return { chars: at, sample: sample.length > 140 ? sample.slice(0, 140).replace(/\s+\S*$/, "") + "…" : sample, length: sample.length };
}



/* The box of an edit (engine/text-box.js): the chapters are exactly the
   headings the box holds, the paragraphs exactly its blocks. Nothing is
   found, guessed, merged or left out, so a text saved without a change is
   the text it was. The words still pass the same cleanup of characters no
   key types (sanitize), and `clean` is the text's own answer about
   scanner marks. A text over the ceiling is not cut here: `truncatedFrom`
   says so and the page refuses, since an edit must never lose the end. */
function composeEdit({ raw, clean = true, perText, kind = "prose", markup = false, chapterTitle = null }) {
  const lined = kind !== "prose";
  /* One chapter of a longer text (release 11c): words above its first
     heading stay under the title the chapter had, and the indentation the
     lines of this chapter share is not taken off, since the whole text
     does not share it. */
  const list = boxToChapters(lined ? prepareKindText(raw, chapterTitle == null) : raw, 500, kind, chapterTitle);
  const structure = [];
  const notes = [];
  const byId = new Map();
  for (const c of list) {
    const san = sanitizeReport(c.paragraphs.join("\n\n"), { clean: clean && kind !== "code", keepIndent: lined, markup });
    for (const ch of san.changes) {
      const had = byId.get(ch.id);
      if (had) had.count = (had.count || 0) + (ch.count || 0);
      else { const n = { ...ch }; byId.set(ch.id, n); notes.push(n); }
    }
    const paragraphs = (lined ? kindParagraphs(san.text, kind).map((text) => ({ text })) : paragraphsOf(san.text)).map((p, j) => ({ id: `p${j}`, text: p.text }));
    if (paragraphs.length) structure.push({ title: c.title || `Section ${structure.length + 1}`, paragraphs });
  }
  if (structure.length === 1 && !structure[0].title) structure[0].title = FULL_TEXT_TITLE;
  const body = structure.map((c) => c.paragraphs.map((p) => p.text).join("\n\n")).join("\n\n");
  const truncatedFrom = perText && body.length > perText ? body.length : 0;
  if (truncatedFrom) notes.push({ id: "truncated", label: `Too long to keep whole in this browser: ${body.length.toLocaleString("en-US")} characters, and it keeps up to ${perText.toLocaleString("en-US")} in one text`, count: 0, warn: true });
  const record = { content: body, body, truncatedFrom, segments: [], structure, changes: notes, ocr: { total: 0, changes: [] }, clean, perText, kind };
  return {
    record,
    chapters: structure.map((c) => ({ title: c.title, chars: c.paragraphs.reduce((n, p) => n + p.text.length, 0), source: "edit" })),
    front: null,
    notes,
    ocr: { total: 0, changes: [] },
    stats: {
      chars: body.length,
      words: countWords(body),
      segments: 0,
      chapters: structure.length,
      paragraphs: structure.reduce((n, c) => n + c.paragraphs.length, 0),
    },
  };
}
