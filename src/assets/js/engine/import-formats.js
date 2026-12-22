/* Reading the file formats a person brings to /texts/add/, other than PDF
   and EPUB (those two are in import-parsers.js, which calls in here).

   Every function in this file is pure and needs no DOM: they run in the
   import Web Worker (workers/import-worker.js), on the page when a
   browser has no module workers, and in Node under
   scripts/check-your-texts-import.mjs. That is why HTML is read with
   patterns here rather than with DOMParser, which a worker does not
   have.

   Each reader returns { title, text, chapters, notes }:
     - text      the whole document, paragraphs separated by a blank
                 line, which is what is cut into segments;
     - chapters  [{ title, body }] when the format marks its own
                 divisions (Word's heading styles, Markdown's #, HTML's
                 h1 and h2), else [];
     - notes     [{ id, label, count }] for the import preview: what the
                 reader left out or changed and why.

   Written for this site from the formats' public specifications (Office
   Open XML, OpenDocument, RTF 1.9, CommonMark); no code is copied from
   any other importer. */

/* ── bytes to text ──────────────────────────────────────────────── */

/* A text file's bytes, decoded the way its maker most likely meant.

   File.text() assumes UTF-8, and a file saved by Windows Notepad before
   2019 is Windows-1252: every curly quote, dash and no-break space came
   back as U+FFFD and was saved that way, a box the reader could not
   type. A byte-order mark is believed first; then strict UTF-8, which
   fails loudly on bytes that are not UTF-8; only then Windows-1252,
   which reads any byte at all. Latin-1 files are a subset of it. */
export function decodeText(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []);
  if (b[0] === 0xef && b[1] === 0xbb && b[2] === 0xbf) return { text: new TextDecoder("utf-8").decode(b.subarray(3)), encoding: "utf-8" };
  if (b[0] === 0xff && b[1] === 0xfe) return { text: new TextDecoder("utf-16le").decode(b.subarray(2)), encoding: "utf-16" };
  if (b[0] === 0xfe && b[1] === 0xff) return { text: new TextDecoder("utf-16be").decode(b.subarray(2)), encoding: "utf-16" };
  try {
    return { text: new TextDecoder("utf-8", { fatal: true }).decode(b), encoding: "utf-8" };
  } catch {
    return { text: new TextDecoder("windows-1252").decode(b), encoding: "windows-1252" };
  }
}

const starts = (b, ...sig) => sig.every((v, i) => v == null || b[i] === v);

/* What a file really is, from its first bytes, and only then from its
   name: a .docx dropped on the page used to be read as text, and the
   zip's directory was saved as the text to type. */
export function sniffFormat(name, bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []);
  const ext = (String(name || "").toLowerCase().match(/\.([a-z0-9]+)$/) || [])[1] || "";
  if (!b.length) return "empty";
  if (starts(b, 0x25, 0x50, 0x44, 0x46)) return "pdf";                      // %PDF
  if (starts(b, 0x50, 0x4b, 0x03, 0x04)) {                                   // a zip
    if (ext === "epub") return "epub";
    if (ext === "docx" || ext === "docm" || ext === "dotx") return "docx";
    if (ext === "odt" || ext === "ott") return "odt";
    return "zip";   // decided by its contents, see parseZip
  }
  if (starts(b, 0xd0, 0xcf, 0x11, 0xe0)) return "doc";                       // old Word, Works
  if (starts(b, 0x7b, 0x5c, 0x72, 0x74, 0x66)) return "rtf";                 // {\rtf
  if (starts(b, 0xff, 0xd8, 0xff) || starts(b, 0x89, 0x50, 0x4e, 0x47) || starts(b, 0x47, 0x49, 0x46, 0x38)
    || (starts(b, 0x52, 0x49, 0x46, 0x46) && b[8] === 0x57 && b[9] === 0x45)  // RIFF....WEBP
    || (b[4] === 0x66 && b[5] === 0x74 && b[6] === 0x79 && b[7] === 0x70 && /^(heic|heif|jpg|jpeg|png|webp|avif)$/.test(ext))
    || /^(jpg|jpeg|png|gif|webp|heic|heif|avif|tif|tiff|bmp)$/.test(ext)) return "image";
  if (/^(mobi|azw|azw3|kfx|prc|iba|pages|key|numbers|xls|xlsx|ppt|pptx|zip|rar|7z|gz|mp3|mp4|mov|wav)$/.test(ext)) return "other:" + ext;
  if (/^(md|markdown|mdown|mkd)$/.test(ext)) return "md";
  if (/^(html|htm|xhtml|xht)$/.test(ext)) return "html";
  if (ext === "rtf") return "rtf";
  // No name to go by: a text that opens like a web page is one.
  const head = new TextDecoder("utf-8").decode(b.subarray(0, 512)).replace(/^﻿/, "").trimStart().toLowerCase();
  if (/^<!doctype html|^<html[\s>]/.test(head)) return "html";
  if (looksBinary(b)) return "binary";
  return "txt";
}

/* A text file has no zero bytes and almost no control codes in its
   first few kilobytes; a program, a picture or an archive has plenty.
   UTF-16 has zero bytes too, but it carries a byte-order mark and is
   decoded above before this is asked. */
function looksBinary(b) {
  if (b[0] === 0xff && b[1] === 0xfe || b[0] === 0xfe && b[1] === 0xff) return false;
  const n = Math.min(b.length, 4096);
  let bad = 0;
  for (let i = 0; i < n; i++) {
    const c = b[i];
    if (c === 0) return true;
    if (c < 9 || (c > 13 && c < 32 && c !== 27)) bad++;
  }
  return bad > n * 0.02;
}

/* ── entities ───────────────────────────────────────────────────── */

/* The named entities a saved web page or an EPUB actually uses: Latin-1
   and the typographic ones. A name not on this list is left as written,
   which is visible in the preview and is never a crash. */
const NAMED = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", shy: "­",
  ndash: "–", mdash: "—", lsquo: "‘", rsquo: "’", sbquo: "‚",
  ldquo: "“", rdquo: "”", bdquo: "„", hellip: "…", laquo: "«", raquo: "»",
  lsaquo: "‹", rsaquo: "›", bull: "•", middot: "·", prime: "′", Prime: "″",
  thinsp: " ", ensp: " ", emsp: " ", zwj: "‍", zwnj: "‌", minus: "−",
  copy: "©", reg: "®", trade: "™", deg: "°", sect: "§", para: "¶",
  dagger: "†", Dagger: "‡", times: "×", divide: "÷", frac12: "½", frac14: "¼", frac34: "¾",
  iexcl: "¡", iquest: "¿", cent: "¢", pound: "£", euro: "€", yen: "¥",
  ordf: "ª", ordm: "º", sup1: "¹", sup2: "²", sup3: "³", acute: "´", micro: "µ",
  cedil: "¸", uml: "¨", macr: "¯", not: "¬", plusmn: "±", curren: "¤", brvbar: "¦",
  szlig: "ß", AElig: "Æ", aelig: "æ", OElig: "Œ", oelig: "œ", ETH: "Ð", eth: "ð",
  THORN: "Þ", thorn: "þ", Oslash: "Ø", oslash: "ø", Aring: "Å", aring: "å",
  Ccedil: "Ç", ccedil: "ç", Ntilde: "Ñ", ntilde: "ñ", yuml: "ÿ", Yuml: "Ÿ",
};
// The accented vowels, by rule rather than by hand.
for (const [base, letters] of Object.entries({ grave: "AEIOUaeiou", acute: "AEIOUYaeiouy", circ: "AEIOUaeiou", uml: "AEIOUaeiou", tilde: "AOao" })) {
  for (const l of letters) {
    const mark = { grave: "̀", acute: "́", circ: "̂", uml: "̈", tilde: "̃" }[base];
    NAMED[l + base] = (l + mark).normalize("NFC");
  }
}

export function decodeEntities(s) {
  return String(s || "").replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi, (m, body) => {
    if (body[0] === "#") {
      const cp = body[1] === "x" || body[1] === "X" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      try { return cp > 0 ? String.fromCodePoint(cp) : m; } catch { return m; }
    }
    return Object.prototype.hasOwnProperty.call(NAMED, body) ? NAMED[body] : m;
  });
}

/* ── HTML ───────────────────────────────────────────────────────── */

/* Elements whose start or end is a paragraph break. */
const BLOCK = "p|div|section|article|main|aside|header|footer|nav|h[1-6]|li|ul|ol|dl|dt|dd|blockquote|pre|table|thead|tbody|tfoot|tr|figure|figcaption|hr|address|details|summary|center";

/* HTML to text with its paragraphs. Shared by the EPUB reader (an EPUB
   chapter is an XHTML file) and by a saved web page.

   Whitespace inside a paragraph is not significant in HTML, so a line
   break in the source is a space; only block elements and <br> break
   lines. <pre> keeps its lines. */
export function htmlToText(html) {
  let s = String(html || "");
  s = s.replace(/<(script|style|noscript|template|svg|math|head)\b[\s\S]*?<\/\1\s*>/gi, "");
  /* An EPUB chapter is an XHTML document: it opens with an XML prolog
     and a DOCTYPE, and its <head> carries a <title> that is the chapter
     name rather than prose. Stripping tags alone leaves the prolog
     (which starts "<?", so the tag pattern below never matched it) and
     the title TEXT, both of which landed in the text the user was asked
     to type -- every chapter began with `<?xml version="1.0" ...?>`. */
  s = s.replace(/<\?[\s\S]*?\?>/g, "");
  s = s.replace(/<!DOCTYPE[^>]*>/gi, "");
  s = s.replace(/<!--[\s\S]*?-->/g, "");
  // <pre>: its line breaks are real. Mark them so the collapse below
  // leaves them alone.
  s = s.replace(/<pre\b[^>]*>([\s\S]*?)<\/pre\s*>/gi, (_m, body) => "\n\n" + body.replace(/\r\n?|\n/g, "\u0001") + "\n\n");
  s = s.replace(/\s+/g, " ");
  s = s.replace(/<br\b[^>]*>/gi, "\n");
  s = s.replace(new RegExp(`</?(?:${BLOCK})\\b[^>]*>`, "gi"), "\n\n");
  s = s.replace(/<\/?(?:td|th)\b[^>]*>/gi, " ");
  s = s.replace(/<img\b[^>]*\balt="([^"]+)"[^>]*>/gi, " ");
  s = s.replace(/<\/?[a-z][^>]*>/gi, "");
  s = decodeEntities(s);
  s = s.replace(/\u0001/g, "\n");
  return s.split(/\n{2,}/).map((p) => p.split("\n").map((l) => l.replace(/[ \t]+/g, " ").trim()).join("\n").trim())
    .filter(Boolean).join("\n\n");
}

const tagText = (html) => htmlToText(html).replace(/\s+/g, " ").trim();

/* A saved web page. The article is the text: <article> if the page has
   exactly one, else <main>, else the body without its navigation,
   header, footer, side bar and forms. Its h1 and h2 headings divide it
   into chapters when there are two or more of them. */
export function parseHtmlDoc(html, filename = "") {
  const src = String(html || "");
  const notes = [];
  const titleTag = tagText((src.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "");
  let body = src;
  const articles = src.match(/<article\b[\s\S]*?<\/article\s*>/gi) || [];
  const main = src.match(/<main\b[\s\S]*?<\/main\s*>/i);
  if (articles.length === 1) body = articles[0];
  else if (main) body = main[0];
  else body = (src.match(/<body\b[\s\S]*<\/body\s*>/i) || [src])[0];
  const around = body.length < src.length * 0.98;
  body = body.replace(/<(nav|header|footer|aside|form|button|select)\b[\s\S]*?<\/\1\s*>/gi, () => "");
  if (around) notes.push({ id: "page-furniture", label: "The page's menus, header and footer left out; the article kept", count: 0 });

  // Chapters from h1/h2, whichever level divides the page.
  const level = (body.match(/<h1\b/gi) || []).length >= 2 ? 1 : (body.match(/<h2\b/gi) || []).length >= 2 ? 2 : 0;
  const chapters = [];
  const h1 = tagText((body.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || "");
  if (level) {
    const re = new RegExp(`<h${level}\\b[^>]*>([\\s\\S]*?)</h${level}\\s*>`, "gi");
    const parts = body.split(re);
    // parts: [before, title1, body1, title2, body2, ...]
    const before = htmlToText(parts[0]);
    if (before.replace(/\s+/g, " ").length > 80) chapters.push({ title: "Opening", body: before });
    for (let i = 1; i < parts.length; i += 2) {
      const t = tagText(parts[i]);
      const b = htmlToText(parts[i + 1] || "");
      if (b) chapters.push({ title: t || `Section ${chapters.length + 1}`, body: b, headInText: true });
    }
  }
  const text = htmlToText(body);
  const title = h1 || titleTag.replace(/\s+[|–—-]\s+[^|–—-]+$/, "").trim() || titleTag;
  return { title, text, chapters: chapters.length >= 2 ? chapters : [], notes };
}

/* ── Markdown ───────────────────────────────────────────────────── */

/* Markdown to the words it stands for. Headings, emphasis, links,
   images, code marks, list bullets, quotation marks and rules are
   markup: nobody wants to type "**" or a URL in brackets. Each kind
   taken out is counted for the preview. Headings divide the chapters:
   the top level that occurs at least twice.

   CommonMark's full grammar is not attempted. These are the forms
   people write by hand, and anything not recognised is kept as typed,
   which the preview shows. */
export function parseMarkdown(src, filename = "") {
  const lines = String(src || "").replace(/\r\n?/g, "\n").split("\n");
  let marks = 0, images = 0, links = 0;
  const out = [];          // { kind: "h", level, text } | { kind: "p", text } | { kind: "blank" }
  let fence = null;
  for (let i = 0; i < lines.length; i++) {
    let l = lines[i];
    const f = l.match(/^\s{0,3}(`{3,}|~{3,})/);
    if (f) {
      if (!fence) { fence = f[1][0]; marks++; out.push({ kind: "blank" }); continue; }
      if (f[1][0] === fence) { fence = null; out.push({ kind: "blank" }); continue; }
    }
    if (fence) { out.push({ kind: "code", text: l }); continue; }
    if (!l.trim()) { out.push({ kind: "blank" }); continue; }
    // Setext headings: a line underlined with === or ---.
    const next = lines[i + 1] || "";
    if (/^\s{0,3}=+\s*$/.test(next) && l.trim()) { out.push({ kind: "h", level: 1, text: inline(l.trim()) }); i++; marks++; continue; }
    if (/^\s{0,3}-{2,}\s*$/.test(next) && l.trim() && !/^\s*[-*+]\s/.test(l)) { out.push({ kind: "h", level: 2, text: inline(l.trim()) }); i++; marks++; continue; }
    const h = l.match(/^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/);
    if (h) { out.push({ kind: "h", level: h[1].length, text: inline(h[2]) }); marks++; continue; }
    if (/^\s{0,3}([-*_])(\s*\1){2,}\s*$/.test(l)) { out.push({ kind: "blank" }); marks++; continue; }   // a rule
    if (/^\s{0,3}\[[^\]]+\]:\s*\S+/.test(l)) { marks++; continue; }                                 // a link definition
    if (/^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(l)) { marks++; continue; }            // a table's rule
    l = l.replace(/^\s{0,3}(>\s?)+/, () => { marks++; return ""; });
    l = l.replace(/^\s*[-*+]\s+(\[[ xX]\]\s+)?/, () => { marks++; return ""; });
    if (/^\s*\|.*\|\s*$/.test(l)) { l = l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim()).join(", "); marks++; }
    /* A line that ends in two spaces is a hard line break, and keeps its
       indentation: the lines of a stanza or of a block of code are
       written so (engine/texts-backup.js asMarkdown). */
    out.push({ kind: "p", text: inline(l.trim()), hard: /\S {2,}$/.test(lines[i]), lead: /^ +/.exec(lines[i]) ? /^ +/.exec(lines[i])[0].length : 0 });
  }

  function inline(t) {
    let s = t;
    /* A mark with a backslash before it is the character itself, and
       is set aside before the rules below look for marks. It used to be
       unescaped last, after "\_word\_" had already been read as
       emphasis and lost its underscores (release 481, which writes
       such files: engine/texts-backup.js). */
    const kept = [];
    s = s.replace(/\\([\\`*_{}[\]()#+\-.!>])/g, (_m, c) => { kept.push(c); return `\uE000${kept.length - 1}\uE001`; });
    s = s.replace(/!\[([^\]]*)\]\([^)]*\)/g, () => { images++; return ""; });
    s = s.replace(/\[([^\]]+)\]\([^)]*\)/g, (_m, x) => { links++; return x; });
    s = s.replace(/\[([^\]]+)\]\[[^\]]*\]/g, (_m, x) => { links++; return x; });
    s = s.replace(/<(https?:\/\/[^>\s]+)>/g, (_m, x) => { marks++; return x; });
    s = s.replace(/`([^`]+)`/g, (_m, x) => { marks++; return x; });
    s = s.replace(/(\*\*|__)(?=\S)([\s\S]*?\S)\1/g, (_m, _d, x) => { marks++; return x; });
    s = s.replace(/(^|[^\w*])\*(?=\S)([^*\n]*?\S)\*(?![\w*])/g, (_m, a, x) => { marks++; return a + x; });
    s = s.replace(/(^|[^\w_])_(?=\S)([^_\n]*?\S)_(?![\w_])/g, (_m, a, x) => { marks++; return a + x; });
    s = s.replace(/~~(?=\S)([\s\S]*?\S)~~/g, (_m, x) => { marks++; return x; });
    /* Words in angle brackets are kept as typed: a Markdown file is plain
       text, and "<cells>" in a note or in `code` is its writer's own. */
    s = decodeEntities(s).replace(/\uE000(\d+)\uE001/g, (_m, i) => kept[Number(i)]);
    return s.replace(/[ \t]{2,}/g, " ").trim();
  }

  // Lines into paragraphs: a run of text lines is one paragraph (Markdown
  // wraps them), code lines stay one to a paragraph, a heading stands alone.
  const blocks = [];
  let para = [];
  const flush = () => {
    if (para.length) {
      const lined = para.some((x) => x.hard);
      blocks.push({ kind: "p", text: para.map((x, k) => (k ? (para[k - 1].hard ? "\n" : " ") : "") + (lined ? " ".repeat(x.lead) : "") + x.text).join("") });
      para = [];
    }
  };
  for (const b of out) {
    if (b.kind === "p") { if (b.text) para.push(b); continue; }
    flush();
    if (b.kind === "h" && b.text) blocks.push(b);
    else if (b.kind === "code" && b.text.trim()) blocks.push({ kind: "p", text: b.text.trim() });
  }
  flush();

  const levels = [1, 2, 3].filter((n) => blocks.filter((b) => b.kind === "h" && b.level === n).length >= 1);
  const split = levels.find((n) => blocks.filter((b) => b.kind === "h" && b.level <= n).length >= 2) || 0;
  const firstH1 = blocks.find((b) => b.kind === "h" && b.level === 1);
  /* A single "# heading" first in the file is the document's title (the
     file Export makes); it is the title and not also the first words. */
  const titleOnly = !!firstH1 && blocks[0] === firstH1 && blocks.filter((b) => b.kind === "h" && b.level === 1).length === 1 && blocks.length > 1;
  const chapters = [];
  if (split) {
    let cur = null;
    const before = [];
    for (const b of blocks) {
      if (b.kind === "h" && b.level <= split) { cur = { title: b.text, paras: [], headInText: true }; chapters.push(cur); continue; }
      (cur ? cur.paras : before).push(b.text);
    }
    const pre = before.join("\n\n");
    if (pre.length > 80) chapters.unshift({ title: "Opening", paras: before });
  }
  const notes = [];
  if (marks) notes.push({ id: "markdown", label: "Markdown marks taken out (#, *, _, `, >, list bullets)", count: marks });
  if (links) notes.push({ id: "links", label: "Links kept as their words, without the web address", count: links });
  if (images) notes.push({ id: "images", label: "Pictures left out", count: images });
  return {
    title: firstH1 ? firstH1.text : "",
    text: blocks.filter((b) => !(titleOnly && b === firstH1)).map((b) => b.text).join("\n\n"),
    chapters: chapters.filter((c) => c.paras.length).map((c) => ({ title: c.title, body: c.paras.join("\n\n"), headInText: !!c.headInText })),
    notes,
  };
}

/* ── Word (.docx) and OpenDocument (.odt) ───────────────────────── */

const xmlText = (s) => decodeEntities(String(s || "").replace(/<[^>]+>/g, ""));

/* A Word document. The text is in word/document.xml: one <w:p> per
   paragraph, its words in <w:t> runs that Word splits wherever the
   formatting changes, often mid-word, so runs are joined with nothing
   between them. Tabs and line breaks inside a paragraph are spaces;
   soft hyphens go; Word's no-break hyphen is a hyphen.

   Deleted text in tracked changes (<w:del>) is not part of the document
   and is left out. A paragraph styled "heading 1" starts a chapter
   (or "heading 2", when there is no heading 1). The style's own name is
   read from word/styles.xml, because the style id is translated: a
   German Word calls Heading 1 "berschrift1". */
export function parseDocx(files, strFromU8, filename = "") {
  const doc = files["word/document.xml"];
  if (!doc) throw new Error(UNREADABLE("Word document"));
  const xml = strFromU8(doc);
  const stylesXml = files["word/styles.xml"] ? strFromU8(files["word/styles.xml"]) : "";
  const styleName = new Map();
  for (const m of stylesXml.matchAll(/<w:style\b[^>]*w:styleId="([^"]+)"[^>]*>([\s\S]*?)<\/w:style>/g)) {
    const nm = (m[2].match(/<w:name\s+w:val="([^"]+)"/) || [])[1];
    if (nm) styleName.set(m[1], nm.toLowerCase());
  }
  const kindOf = (id) => {
    const n = styleName.get(id) || String(id || "").toLowerCase().replace(/(\D)(\d)$/, "$1 $2");
    if (n === "title") return "title";
    const h = n.match(/^heading ?(\d)$/);
    return h ? "h" + h[1] : "";
  };
  let dropped = 0;
  const body = xml
    .replace(/<w:del\b[\s\S]*?<\/w:del>/g, () => { dropped++; return ""; })
    .replace(/<w:instrText\b[\s\S]*?<\/w:instrText>/g, "");
  const paras = [];
  for (const m of body.matchAll(/<w:p\b[^>]*?(?:\/>|>([\s\S]*?)<\/w:p>)/g)) {
    const inner = m[1] || "";
    const style = (inner.match(/<w:pStyle\s+w:val="([^"]+)"/) || [])[1] || "";
    let t = "";
    for (const r of inner.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:(tab|br|cr|softHyphen|noBreakHyphen)\b[^>]*\/>|<w:sym\b[^>]*w:char="([0-9A-Fa-f]+)"[^>]*\/>/g)) {
      if (r[1] != null) t += decodeEntities(r[1]);
      else if (r[2] === "tab" || r[2] === "br" || r[2] === "cr") t += " ";
      else if (r[2] === "noBreakHyphen") t += "-";
      else if (r[3]) { const cp = parseInt(r[3], 16); if (cp < 0xf000) t += String.fromCodePoint(cp); }
    }
    t = t.replace(/\s+/g, " ").trim();
    if (t) paras.push({ text: t, kind: kindOf(style) });
  }
  const core = files["docProps/core.xml"] ? strFromU8(files["docProps/core.xml"]) : "";
  const coreTitle = xmlText((core.match(/<dc:title[^>]*>([\s\S]*?)<\/dc:title>/) || [])[1]).trim();
  const titlePara = paras.find((p) => p.kind === "title");
  const notes = [];
  if (dropped) notes.push({ id: "tracked", label: "Deleted text in tracked changes left out", count: dropped });
  return withHeadings(paras, coreTitle || (titlePara && titlePara.text) || "", notes);
}

/* An OpenDocument text (LibreOffice, Google Docs' .odt download). The
   same shape as Word, in content.xml: <text:h> for headings with an
   outline level, <text:p> for paragraphs, <text:s/> for runs of spaces. */
export function parseOdt(files, strFromU8, filename = "") {
  const c = files["content.xml"];
  if (!c) throw new Error(UNREADABLE("OpenDocument file"));
  const xml = strFromU8(c)
    .replace(/<text:tracked-changes\b[\s\S]*?<\/text:tracked-changes>/g, "")
    .replace(/<text:note\b[\s\S]*?<\/text:note>/g, "");
  const paras = [];
  for (const m of xml.matchAll(/<text:(h|p)\b([^>]*?)(?:\/>|>([\s\S]*?)<\/text:\1>)/g)) {
    const inner = (m[3] || "")
      .replace(/<text:s\b[^>]*\/>/g, " ").replace(/<text:(tab|line-break)\b[^>]*\/>/g, " ")
      .replace(/<text:soft-page-break\b[^>]*\/>/g, "");
    const t = xmlText(inner).replace(/\s+/g, " ").trim();
    if (!t) continue;
    const level = m[1] === "h" ? Number((m[2].match(/text:outline-level="(\d)"/) || [])[1] || 1) : 0;
    const titleStyle = /text:style-name="Title"/.test(m[2]);
    paras.push({ text: t, kind: titleStyle ? "title" : level ? "h" + level : "" });
  }
  const meta = files["meta.xml"] ? strFromU8(files["meta.xml"]) : "";
  const metaTitle = xmlText((meta.match(/<dc:title[^>]*>([\s\S]*?)<\/dc:title>/) || [])[1]).trim();
  const titlePara = paras.find((p) => p.kind === "title");
  return withHeadings(paras, metaTitle || (titlePara && titlePara.text) || "", []);
}

/* Paragraphs with heading kinds into { title, text, chapters }. */
function withHeadings(paras, title, notes) {
  const count = (k) => paras.filter((p) => p.kind === k).length;
  const level = count("h1") >= 2 ? "h1" : count("h2") >= 2 ? "h2" : count("h1") + count("h2") >= 2 ? "h12" : "";
  const isHead = (p) => level === "h12" ? (p.kind === "h1" || p.kind === "h2") : p.kind === level;
  const chapters = [];
  if (level) {
    const before = [];
    let cur = null;
    for (const p of paras) {
      if (p.kind === "title") continue;
      if (isHead(p)) { cur = { title: p.text, paras: [], headInText: true }; chapters.push(cur); continue; }
      (cur ? cur.paras : before).push(p.text);
    }
    if (before.join(" ").length > 80) chapters.unshift({ title: "Opening", paras: before });
  }
  return {
    title,
    text: paras.map((p) => p.text).join("\n\n"),
    chapters: chapters.filter((c) => c.paras.length).map((c) => ({ title: c.title, body: c.paras.join("\n\n"), headInText: !!c.headInText })),
    notes,
  };
}

/* ── RTF ────────────────────────────────────────────────────────── */

/* Groups whose contents are not text: fonts, colours, styles, pictures,
   embedded objects, headers and footers, and the document's own
   information block (whose title is read, then dropped). */
const RTF_SKIP = new Set([
  "fonttbl", "colortbl", "stylesheet", "info", "pict", "object", "header", "headerl", "headerr", "headerf",
  "footer", "footerl", "footerr", "footerf", "footnote", "fldinst", "listtable", "listoverridetable",
  "rsidtbl", "generator", "themedata", "colorschememapping", "latentstyles", "datastore", "xmlnstbl",
  "filetbl", "revtbl", "pgdsctbl", "bkmkstart", "bkmkend", "mmathPr", "operator", "nonshppict", "shp",
]);
const RTF_CHAR = {
  emdash: "—", endash: "–", lquote: "‘", rquote: "’", ldblquote: "“", rdblquote: "”",
  bullet: "•", tab: "\t", line: "\n", par: "\n\n", sect: "\n\n", page: "\n\n", row: "\n\n", cell: " ",
  emspace: " ", enspace: " ", qmspace: " ",
};

/* An RTF file, as WordPad and TextEdit write one. A small reader of the
   RTF grammar: groups in braces, control words, \'hh bytes in the
   file's code page (Windows-1252 here, which is what \ansi means), \uN
   characters with their fallback skipped, and the groups above
   skipped. */
export function parseRtf(src, filename = "") {
  const s = String(src || "");
  const cp1252 = new TextDecoder("windows-1252");
  let out = "";
  let title = "";
  const stack = [];
  let st = { skip: false, uc: 1, title: false };
  let pendingSkip = 0;
  const emit = (t) => {
    if (pendingSkip > 0) { const n = Math.min(pendingSkip, t.length); pendingSkip -= n; t = t.slice(n); }
    if (!t) return;
    if (st.title) title += t;
    else if (!st.skip) out += t;
  };
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === "{") { stack.push(st); st = { ...st }; pendingSkip = 0; continue; }
    if (ch === "}") { st = stack.pop() || { skip: false, uc: 1, title: false }; pendingSkip = 0; continue; }
    if (ch === "\r" || ch === "\n") continue;
    if (ch !== "\\") { emit(ch); continue; }
    const nx = s[i + 1];
    if (nx === undefined) break;
    if (/[a-zA-Z]/.test(nx)) {
      let j = i + 1;
      while (j < s.length && /[a-zA-Z]/.test(s[j])) j++;
      const word = s.slice(i + 1, j);
      let num = "";
      if (s[j] === "-" || /\d/.test(s[j] || "")) { let k = j + 1; while (k < s.length && /\d/.test(s[k])) k++; num = s.slice(j, k); j = k; }
      if (s[j] === " ") j++;
      i = j - 1;
      if (RTF_SKIP.has(word)) { st.skip = true; if (word === "info") st.info = true; continue; }
      if (word === "title" && st.info) { st.title = true; st.skip = true; continue; }
      if (word === "uc") { st.uc = Number(num) || 0; continue; }
      if (word === "u") {
        let cp = Number(num); if (cp < 0) cp += 65536;
        emit(String.fromCharCode(cp));
        pendingSkip = st.uc;
        continue;
      }
      if (word === "bin") { i += Number(num) || 0; continue; }
      if (RTF_CHAR[word] != null) { pendingSkip = 0; emit(RTF_CHAR[word]); }
      continue;
    }
    i++;
    if (nx === "'") {
      const hex = s.slice(i + 1, i + 3);
      i += 2;
      emit(cp1252.decode(new Uint8Array([parseInt(hex, 16) || 0x3f])));
    } else if (nx === "*") {
      st.skip = true;
    } else if (nx === "~") emit(" ");
    else if (nx === "_") emit("-");
    else if (nx === "-") { /* soft hyphen: nothing */ }
    else if (nx === "\n" || nx === "\r") emit("\n\n");
    else emit(nx);   // \\ \{ \} and anything else literal
  }
  const text = out.split(/\n{2,}/).map((p) => p.replace(/[ \t]+/g, " ").trim()).filter(Boolean).join("\n\n");
  return { title: title.replace(/\s+/g, " ").trim(), text, chapters: [], notes: [] };
}

/* ── messages ───────────────────────────────────────────────────── */

export const UNREADABLE = (what) =>
  `This ${what} could not be read; it may be damaged. Save it again from the app that made it, or paste the text instead.`;

/* A file refused for its size before a byte of it is read.

   A file used to be read whole into memory first, whatever its size,
   and only then looked at. Two limits, both in bytes of the file:

     text   a file of words alone (plain text, Markdown, RTF, a web
            page). One text keeps 12 million characters, and no
            encoding spends more than 4 bytes on one, so a file past
            48 MB cannot hold a text that fits.
     other  everything else (PDF, EPUB, Word, OpenDocument), whose
            size is mostly fonts and pictures. Past 100 MB the browser
            runs out of memory on a phone before the text is found.

   Told apart by the name and the type the browser gives, since the
   first bytes have not been read yet. Returns the sentence to show, or
   "" for a file small enough to read. A megabyte here is a million
   bytes, as file managers count it. */
export const FILE_LIMITS = Object.freeze({ text: 48 * 1000 * 1000, other: 100 * 1000 * 1000 });
const TEXT_FILE = /\.(txt|text|md|markdown|rtf|html?|xhtml)$/i;
const megabytes = (n) => {
  const mb = n / 1e6;
  return (mb >= 100 ? Math.round(mb) : Math.round(mb * 10) / 10).toLocaleString("en-US");
};
export function fileTooLarge(name, type, size) {
  const bytes = Number(size) || 0;
  const text = TEXT_FILE.test(String(name || "")) || /^text\//i.test(String(type || ""));
  const limit = text ? FILE_LIMITS.text : FILE_LIMITS.other;
  if (bytes <= limit) return "";
  return text
    ? `This file is ${megabytes(bytes)} MB, and a text file over ${megabytes(limit)} MB holds more than one text can keep. Split it into smaller files, or paste the part you want.`
    : `This file is ${megabytes(bytes)} MB, and the largest file this page can read is ${megabytes(limit)} MB. Save the part you want as a smaller file, or paste the text instead.`;
}

/* What to say about a file that is not text at all, by what it is. */
export function notTextMessage(kind) {
  if (kind === "image") return "This is a picture, not a text. If it is a photo of a page, turn it into text with a text-recognition (OCR) app first, then add the text here.";
  if (kind === "doc") return "This is an older Word file (.doc), which this page cannot read. Open it and save it as .docx or as plain text (.txt), then add that.";
  if (kind === "empty") return "This file is empty. Choose another file, or paste the text instead.";
  if (/^other:(mobi|azw|azw3|kfx|prc)$/.test(kind)) return "This is a Kindle book, which this page cannot read. Save it as EPUB or plain text in a book app first, then add that.";
  if (/^other:(pages|key|numbers|iba)$/.test(kind)) return "This is an Apple iWork file, which this page cannot read. Export it as Word (.docx), EPUB or plain text, then add that.";
  if (/^other:/.test(kind) || kind === "zip" || kind === "binary") return "This file is not a text this page can read. Add a .txt, .md, .docx, .odt, .rtf, .html, .epub or .pdf file, or paste the text instead.";
  return "This file could not be read. Add a .txt, .md, .docx, .odt, .rtf, .html, .epub or .pdf file, or paste the text instead.";
}
