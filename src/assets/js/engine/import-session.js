/* The import worker's side of /texts/add/: requests in, small answers out.

   workers/import-worker.js runs this beside the page; when a browser
   cannot start a module worker, pages/custom-boot.js runs the same
   functions on the page. Either way the whole text, its segments and
   its chapters stay HERE, held under a token, and the page gets only
   what it shows: counts, titles, the first page of a chapter, one
   part (a paragraph). Copying a 5 MB book and its 13,000 segments to the page was
   most of a second of a slow phone's time with nothing moving; now the
   page never holds the book at all. When the person presses Save, the
   bodies are written to IndexedDB from here (store), and the page
   writes only the small index record (engine/custom-text.js, saveText).

   Requests:
     file     { name, bytes | pdf, clean, perText, head }  read a file, then compose
     compose  compose()'s arguments, with { ref, variant } in place of
              raw when the text is a file held here
     sent     { file, perText }  read a text sent as a file (engine/sent-text.js):
              checked, held under a token, answered as a summary
     once     { token }  what Type once types: the held text's blocks, or null when too long
     part     { token, kind: "chapter" | "segment", index }   ("segment" is a part, a paragraph)
     store    { token, id }   write the bodies to IndexedDB
     fallback { token, chars } the bodies cut to `chars`, for a browser
              with no database (they then live in localStorage)

   Nothing here reads or writes anything but the one IndexedDB record a
   save asks for. */
import { extract, compose, isMarkup } from "./import-prep.js";
import { clipToSentence, chunk, countWords } from "./custom-text.js";
import { buildChapters, PARAS_PER_PAGE, FULL_TEXT_TITLE } from "./chapter-detect.js";
import { putDoc } from "./texts-db.js";
import { guessKind, kindOf } from "./text-kind.js";
import { readSent, onceBlocks, sentFileMax, MSG as SENT_MSG } from "./sent-text.js";

const files = new Map();     // token -> { text, plain, cleaned, chapters }
const records = new Map();   // token -> record
let seq = 0;
const KEEP_FILES = 2, KEEP_RECORDS = 6;
const keep = (map, max, token, value) => {
  map.set(token, value);
  while (map.size > max) map.delete(map.keys().next().value);
  return token;
};

/* What the page needs of a record: everything but the bodies. */
function summary(rec, token) {
  return {
    token,
    remote: true,
    perText: rec.perText,
    clean: rec.clean,
    kind: kindOf(rec),
    bodyLength: rec.body.length,
    // Counted here, where the body is, for the text's card.
    words: countWords(rec.body),
    contentLength: rec.content.length,
    truncatedFrom: rec.truncatedFrom,
    segCount: rec.segments.length,
    // How many parts it is typed in: its paragraphs (release 4).
    partCount: rec.structure.length ? rec.structure.reduce((n, c) => n + c.paragraphs.length, 0) : rec.segments.filter(Boolean).length,
    chapCount: rec.structure.length,
    chapters: rec.structure.map((c) => ({ title: c.title, paragraphs: c.paragraphs.length })),
    first: { chapter: part(rec, "chapter", 0), segment: part(rec, "segment", 0) },
    // The start of the text, for a title when the person gives none.
    head: rec.body.slice(0, 400),
  };
}

function part(rec, kind, index) {
  if (kind === "chapter") {
    const c = rec.structure[index];
    return c ? { index, title: c.title, pages: Math.max(1, Math.ceil(c.paragraphs.length / PARAS_PER_PAGE)), texts: c.paragraphs.slice(0, PARAS_PER_PAGE).map((p) => p.text) } : null;
  }
  /* A part is a paragraph: the index-th of the chapters, in order. A
     record with no chapter structure has its old cut, one part each. */
  if (rec.structure.length) {
    let left = Math.max(0, index | 0);
    for (const c of rec.structure) {
      if (left < c.paragraphs.length) return { index, text: c.paragraphs[left].text };
      left -= c.paragraphs.length;
    }
    return null;
  }
  const s = rec.segments.filter(Boolean)[index];
  return s == null ? null : { index, text: s };
}

function composeAndKeep(args) {
  let input = args;
  if (args.ref) {
    const f = files.get(args.ref);
    if (!f) throw new Error("The file has gone from memory. Add it again.");
    /* A file as verse, code or a list is made from its own lines, not
       from the paragraphs put back (release 10). */
    const kind = args.kind === "auto" ? guessKind(f.plain) : kindOf({ kind: args.kind });
    input = { ...args, kind, raw: kind !== "prose" ? f.plain : args.variant === "text" || f.cleaned == null ? f.text : f.cleaned, chapters: args.chapters === false ? null : f.chapters };
  }
  const c = compose(input);
  /* Chosen for the person, not asked for: the page says so. */
  if (args.kind === "auto") c.guessed = true;
  const token = keep(records, KEEP_RECORDS, "r" + ++seq, c.record);
  return { ...c, record: summary(c.record, token) };
}

export async function handle(op, args, progress) {
  if (op === "file") {
    const x = await extract(args, progress);
    if (progress) progress(0, 0, "preview");
    const ref = keep(files, KEEP_FILES, "f" + ++seq, { text: x.text, plain: x.plain, cleaned: x.cleaned === x.text ? null : x.cleaned, chapters: x.chapters });
    const useClean = args.clean !== false;
    const c = composeAndKeep({ ref, variant: useClean ? "cleaned" : "text", clean: useClean, perText: args.perText, paste: true, kind: "auto", markup: isMarkup(x.format) });
    const head = args.head || 50000;
    return {
      extract: {
        ref,
        format: x.format,
        formatName: x.formatName,
        title: x.title,
        notes: x.notes,
        ocr: x.ocr,
        hasChapters: x.chapters.length > 0,
        length: x.text.length,
        cleanedLength: x.cleaned.length,
        plainLength: x.plain.length,
        plainHead: x.plain.slice(0, head),
        textHead: x.text.slice(0, head),
        cleanedHead: x.cleaned === x.text ? null : x.cleaned.slice(0, head),
      },
      compose: c,
    };
  }
  if (op === "compose") return composeAndKeep(args);
  /* A text sent as a file (release 12): read and checked here, held as a
     record under a token as a paste is, and answered as a summary. The
     page saves it with "store", as it saves any other text. */
  if (op === "sent") {
    const f = args.file;
    if (!f || typeof f.text !== "function") throw new Error(SENT_MSG.damaged);
    if (f.size > sentFileMax(args.perText)) throw new Error(SENT_MSG.tooBig(f.size, args.perText));
    const s = readSent(await f.text(), { perText: args.perText });
    const token = keep(records, KEEP_RECORDS, "r" + ++seq, s.record);
    return { title: s.title, kind: s.kind, onceOk: !!onceBlocks(s.structure, s.kind), record: summary(s.record, token) };
  }
  const rec = records.get(args.token);
  if (!rec) throw new Error("The preview has gone from memory. Edit the text or add it again.");
  if (op === "part") return part(rec, args.kind, args.index);
  if (op === "once") return { blocks: onceBlocks(rec.structure, rec.kind) };
  /* An edit's new chapters, whole: the page works out where the place
     goes from them (engine/text-carry.js) and writes them. */
  if (op === "structure") return rec.structure;
  /* The new database (release 4): the text as its paragraphs. A record
     with no chapter structure is kept as one chapter of its parts. */
  if (op === "store") {
    const chapters = rec.structure && rec.structure.length ? rec.structure
      : [{ title: FULL_TEXT_TITLE, paragraphs: rec.segments.filter(Boolean).map((text, i) => ({ id: `p${i}`, text })) }];
    await putDoc(args.id, chapters);
    return true;
  }
  if (op === "fallback") {
    if (rec.body.length <= args.chars) return { body: rec.body, segments: rec.segments, structure: rec.structure, clipped: false };
    const body = clipToSentence(rec.body, args.chars);
    let structure = [];
    try { structure = buildChapters(body, kindOf(rec)); } catch {}
    return { body, segments: chunk(body), structure, clipped: true };
  }
  throw new Error("Unknown request.");
}
