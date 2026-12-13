/* A text sent as a file (plans/your-texts.md, release 12, "Send a text").

   A person may pass one of their texts to someone else only as a file
   they download and hand over themselves. The site never stores a text
   for others and never serves one by link, so it holds nobody's text.

   The file is ordinary JSON, made on the device and sent nowhere:

     {"guerillatype":"text","version":1,"title":"...","kind":"prose",
      "chapters":[{"title":"...","paragraphs":["...", ...]}]}

   Nothing else goes in it: no id, no place, no numbers, no folder, no
   notes or highlights, no dates and nothing about the sender.

   This file is the pure half: the shape, how a file is checked, and what
   Type once holds. No storage and no DOM, so the import worker, the page
   and node all read it. The making of a file from a saved text is in
   engine/texts-backup.js (sendText), which reads storage.

   A file is untrusted input. A person can edit it, cut it short, or make
   it by hand, so nothing in it is taken on trust: every value is checked
   for its type and its size, its words pass the same cleaning of
   characters a paste gets (markup false: text that looks like a web page
   is kept as typed), and a file that is not right is refused with a
   sentence that says what happened and what to do. */

import { sanitizeReport, countWords } from "./custom-text.js";
import { FULL_TEXT_TITLE } from "./chapter-detect.js";
import { KINDS, kindOf, typedChapters, isLineKind } from "./text-kind.js";

export const SENT_MARK = "text";
export const SENT_VERSION = 1;
/* The most a file may hold, besides the characters the browser keeps in
   one text: a file of a few hundred thousand empty chapters is not a book. */
export const SENT_MAX_CHAPTERS = 5000;
export const SENT_MAX_PARTS = 1000000;
export const SENT_TITLE_MAX = 80;
export const SENT_CHAPTER_TITLE_MAX = 120;
/* A file larger than this is refused before it is read: the text cap,
   with room for the quotes, commas and escapes JSON puts round words. */
export const sentFileMax = (perText) => perText * 4 + 1000000;
/* Type once keeps the words in this tab's session storage, which is a few
   megabytes in every browser; a text longer than this is saved to be typed. */
export const ONCE_MAX = 20000;

/* Is this the head of a text sent as a file? The mark is the file's first
   key, as in the backup (engine/texts-backup.js, backupKind). */
export const isSentHead = (head) => /^﻿?\s*\{\s*"guerillatype"\s*:\s*"text"\s*[,}]/.test(String(head || "").slice(0, 4096));

const nf = new Intl.NumberFormat("en-US");

export const MSG = {
  damaged: "This file could not be read as a text. It may be damaged or cut short. Ask the sender to save the file again, then add it here.",
  notText: "This JSON file is not a text sent from GuerillaType. Choose a file saved with Send as a file, or add a text file.",
  newer: (v) => `This file was made by a newer version of GuerillaType (its version is ${v}). Reload this page to get the newest one and add the file again. If it is still refused, ask the sender for a plain text file.`,
  empty: "This file has no words in it. Ask the sender to save it again.",
  tooBig: (n, max) => `This file is too large to read: ${nf.format(n)} bytes, and a text of up to ${nf.format(max)} characters is read. Nothing was added.`,
  tooLong: (n, max) => `This text has ${nf.format(n)} characters, and this browser keeps up to ${nf.format(max)} characters in one text. Nothing was added.`,
  tooMany: "This file holds more chapters or parts than a text can have. Nothing was added.",
};

class SentError extends Error {}
const refuse = (m) => { throw new SentError(m); };

const cleanTitle = (s, max) => String(s).replace(/\s+/g, " ").trim().slice(0, max);

/* The file's text, made into the record the import worker keeps and the
   page saves (the shape compose() makes for an edit, with the chapters as
   they were sent). Throws an Error whose message is a sentence for the
   person. `perText` is this browser's ceiling for one text. */
export function readSent(raw, { perText } = {}) {
  let data;
  try { data = JSON.parse(String(raw)); } catch { refuse(MSG.damaged); }
  if (!data || typeof data !== "object" || Array.isArray(data) || data.guerillatype !== SENT_MARK) refuse(MSG.notText);
  const v = data.version;
  if (typeof v !== "number" || !Number.isInteger(v) || v < 1) refuse(MSG.damaged);
  if (v > SENT_VERSION) refuse(MSG.newer(v));
  if (typeof data.title !== "string") refuse(MSG.damaged);
  if (typeof data.kind !== "string" || !KINDS.includes(data.kind)) refuse(MSG.damaged);
  const kind = data.kind;
  const chapters = data.chapters;
  if (!Array.isArray(chapters) || !chapters.length) refuse(MSG.empty);
  if (chapters.length > SENT_MAX_CHAPTERS) refuse(MSG.tooMany);

  /* Types and sizes first, before a word is cleaned. */
  let parts = 0, chars = 0;
  for (const c of chapters) {
    if (!c || typeof c !== "object" || Array.isArray(c) || typeof c.title !== "string" || !Array.isArray(c.paragraphs)) refuse(MSG.damaged);
    for (const p of c.paragraphs) {
      if (typeof p !== "string") refuse(MSG.damaged);
      parts++;
      chars += p.length;
    }
    if (parts > SENT_MAX_PARTS) refuse(MSG.tooMany);
    if (perText && chars > perText * 1.1) refuse(MSG.tooLong(chars, perText));
  }

  const lined = kind !== "prose";
  const structure = [];
  let body = 0, words = 0, count = 0;
  for (const c of chapters) {
    const paragraphs = [];
    for (const p of c.paragraphs) {
      /* The cleaning a paste gets: controls, pictures, ligatures and
         odd spaces. Not the scan cleanup (the sender's text is already
         theirs), and not markup: a tag in the words is a tag typed. */
      const text = sanitizeReport(p, { clean: false, keepIndent: lined, markup: false }).text;
      if (!text) continue;
      paragraphs.push({ id: `p${paragraphs.length}`, text });
      body += text.length;
      words += countWords(text);
      count++;
    }
    if (!paragraphs.length) continue;
    structure.push({ title: cleanTitle(c.title, SENT_CHAPTER_TITLE_MAX) || (chapters.length === 1 ? FULL_TEXT_TITLE : `Section ${structure.length + 1}`), paragraphs });
  }
  if (!structure.length) refuse(MSG.empty);
  const length = body + Math.max(0, count - 1);
  if (perText && length > perText) refuse(MSG.tooLong(length, perText));
  const text = structure.map((c) => c.paragraphs.map((p) => p.text).join("\n\n")).join("\n\n");
  return {
    title: cleanTitle(data.title, SENT_TITLE_MAX) || "Untitled",
    kind,
    structure,
    record: { content: text, body: text, truncatedFrom: 0, segments: [], structure, changes: [], ocr: { total: 0, changes: [] }, clean: true, perText: perText || 0, kind },
    words,
  };
}

/* What Type once types: the text's paragraphs as blocks, each one typed
   as a run of words. Verse and code are typed a line at a time with the
   indentation left out, as the practice page types them. Returns null
   when the text is longer than ONCE_MAX characters. */
export function onceBlocks(structure, kind = "prose") {
  const k = kindOf({ kind });
  const out = [];
  let chars = 0;
  for (const c of typedChapters(structure, k)) {
    for (const p of c.paragraphs) {
      const lines = isLineKind(k) ? String(p.text).split("\n") : [String(p.text).replace(/\s*\n\s*/g, " ")];
      for (const l of lines) {
        const t = l.trim();
        if (!t) continue;
        chars += t.length + 1;
        if (chars > ONCE_MAX) return null;
        out.push(t);
      }
    }
  }
  return out.length ? out : null;
}

export { SentError };
