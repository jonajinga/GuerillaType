#!/usr/bin/env node
/* Turns a Project Gutenberg web page into a library book.

     node scripts/import-gutenberg.mjs [slug ...] [--out <dir>] [--say]

   The books are listed in scripts/lib/gutenberg-books.json, each with its
   number at Gutenberg, its author, the year it was published, and, for a
   translation, whose it is and its year. scripts/fetch-gutenberg.mjs
   saves their pages in .cache/gutenberg/.

   Gutenberg's web pages, unlike its plain texts, mark their headings,
   notes, page numbers, contents and pictures. This reads one, leaves out
   what is not the book, finds the chapters by the page's own headings,
   and writes a small book in the form a Standard Ebooks repository has,
   which scripts/import-standard-ebooks.mjs then reads as it reads any
   other: so both kinds of book are cut into paragraphs, set and checked
   by the same rules.

   Two checks: that importer's own, word for word against what it was
   given; and one here, of the finished book against every word of the
   page, which lists each passage that was left out, for a person to
   read. The report is .cache/gutenberg/<slug>.report.json.

   A book's row may say:
     levels   the headings that begin a chapter ([2], or [2, 3] where the
              first is a part and the second a chapter); found if not said
     from,to  the heading the book begins at, and the one it ends before
     skip     headings whose part is left out (an editor's preface)
     mute     headings left out alone, their part kept (a list of the
              chapters to come, set as a heading)
     flat     headings that are lines of the text
     refs     true where a note's number stands as "(1)", with the note
              under the text
     stop     a line at which its chapter ends (a publisher's list after it)
     begin    the line the book begins at, where no heading marks it
     alone    true: a chapter's title goes without its part's
     titles   { "as printed": "as shown" }
     drop     classes left out besides the usual */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { parseXml, importChecked, bookWords, wordsOf } from "./import-standard-ebooks.mjs";

const CACHE = ".cache/gutenberg", LIST = "scripts/lib/gutenberg-books.json";
const LAT = "Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave Uacute Ucirc Uuml Yacute THORN szlig agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml igrave iacute icirc iuml eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute thorn yuml".split(" ");
const ENT = { mdash: "—", ndash: "–", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", hellip: "…", emsp: " ", ensp: " ", thinsp: " ", shy: "", pound: "£", deg: "°", sect: "§", middot: "·", oelig: "œ", OElig: "Œ", frac12: "½", frac14: "¼", frac34: "¾", copy: "©", dagger: "†", para: "¶", ...Object.fromEntries(LAT.map((n, i) => [n, String.fromCharCode(192 + i)])) };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const plain = (n) => (n.text != null ? n.text : n.name === "br" ? " " : (n.children || []).map(plain).join(""));
const tidy = (s) => s.replace(/[\s\u00a0]+/g, " ").trim();

/* What a page holds that is not the book. */
const NOT_BOOK = /footnote|fnanchor|pagenum|page-?no|page_number|^pb$|linenum|transnote|transcriber|caption|figcenter|figleft|figright|figure|illus|sidenote|^toc$|contents|noprint|pg-boilerplate|pgheader|pgfooter|x-ebookmaker/i;
/* Headings whose part is not the book's text. */
const SKIP = /^(contents|table of contents|(list of )?(illustrations|plates|maps|figures)|(foot|end)?notes?|index|errata|advertisements?|transcriber.*|the end|finis|publisher.*|by the same author|other books.*|bibliography|appendix [a-z]? ?:? ?notes)[.:]?$/i;

export function pageOf(html) {
  const s = html
    .replace(/<!--[\s\S]*?-->/g, "").replace(/<(style|script|head)\b[\s\S]*?<\/\1>/gi, "").replace(/<section class="pg-boilerplate[\s\S]*?<\/section>/g, "")
    .replace(/&([A-Za-z]+\d*);/g, (m, e) => ENT[e] ?? m)
    .replace(/<(br|hr|img|meta|link|col|input|wbr)\b([^>]*?)\s*\/?>/gi, "<$1$2/>").replace(/\s([\w:-]+)=([^\s"'>/]+)(?=[\s>/])/g, ' $1="$2"').replace(/<(\w+)([^>]*?)\s(hidden|nowrap|checked)(?=[\s>/])/g, "<$1$2");
  const root = parseXml(s);
  const body = (function find(n) { for (const c of n.children || []) { if (c.name === "body") return c; const f = c.name && find(c); if (f) return f; } return null; })(root);
  return body || root;
}

/* The page as a list of what follows what: { h, t } a heading, { x } a
   block of XHTML. What is left out goes to `out`, with its reason. */
export function flow(body, row = {}) {
  const parts = [], out = [];
  const drop = row.drop ? new RegExp(row.drop, "i") : null;
  const cls = (n) => String(n.attrs?.class || "").split(/\s+/);
  const isNote = (n) => cls(n).some((c) => NOT_BOOK.test(c)) || (drop && (cls(n).some((c) => drop.test(c)) || drop.test(`#${n.attrs?.id || ""}`)));
  const toNote = (n) => n.name === "a" && /^#/.test(n.attrs.href || "") && /^[[({]?\s*[\d*†‡§A-Za-z]{1,4}\s*[\])}]?$/.test(tidy(plain(n)));
  const listOfLinks = (n) => { const all = tidy(plain(n)).length, links = []; (function go(m) { for (const c of m.children || []) if (c.name === "a" && /^#/.test(c.attrs.href || "")) links.push(tidy(plain(c)).length); else if (c.name) go(c); })(n); return links.length > 2 && links.reduce((a, b) => a + b, 0) > all * 0.5; };
  const say = (n, why) => { const t = tidy(plain(n)); if (t) out.push([why, t.slice(0, 200), t.split(" ").length]); };
  const inline = (n) => {
    if (n.text != null) return esc(n.text);
    if (n.name === "br") return "<br/>";
    if (n.name === "img" || n.name === "hr") return n.name === "img" && /^[A-Z“"']{1,2}$/.test(n.attrs.alt || "") ? n.attrs.alt : "";
    if (toNote(n) || (n.name === "sup" && /^\W*\d*\W*$/.test(plain(n)))) return "";
    if (isNote(n)) { if (!/^\W*(\[?(pg|p\.|page)?\s*[\divxlc]+\]?)?\W*$/i.test(plain(n))) say(n, "a note or a caption"); return ""; }
    const inner = (n.children || []).map(inline).join("");
    return /^(i|em|b|strong|sub|small|span|cite|q)$/.test(n.name) && n.name !== "span" ? `<${n.name}>${inner}</${n.name}>` : inner;
  };
  const verse = (n) => {
    const lines = [], stanzas = [lines];
    const cur = () => stanzas[stanzas.length - 1];
    (function go(m) {
      for (const c of m.children || []) {
        if (c.text != null) { const t = tidy(c.text); if (t) cur().push(esc(t)); continue; }
        if (isNote(c) || c.name === "br") continue;
        const kids = (c.children || []).some((k) => k.name && /^(div|p|span|br)$/.test(k.name) && (k.name !== "span" || /\bi\d/.test(k.attrs.class || "")));
        if (/stanza/.test(c.attrs?.class || "") || (c.name === "p" && kids)) { if (cur().length) stanzas.push([]); }
        if (kids && c.name !== "i" && c.name !== "em") { if ((c.children || []).some((k) => k.name === "br") && !(c.children || []).some((k) => k.name === "span" && /\bi\d/.test(k.attrs.class || ""))) { for (const l of inline(c).split("<br/>")) if (tidy(l)) cur().push(tidy(l)); } else go(c); }
        else { const t = tidy(inline(c)); if (t) cur().push(t); }
      }
    })(n);
    return stanzas.filter((s) => s.length).map((s) => `<blockquote epub:type="z3998:verse"><p>${s.map((l) => `<span>${l}</span>`).join("<br/>")}</p></blockquote>`).join("");
  };
  const initial = (n) => (n.name === "img" ? (/^[A-Z“"']{1,2}$/.exec(n.attrs.alt || "") || [""])[0] : (n.children || []).map((c) => (c.name ? initial(c) : "")).join(""));
  let first = "";
  const go = (n) => {
    for (const c of n.children || []) {
      if (c.text != null) { if (tidy(c.text)) parts.push({ x: `<p>${esc(tidy(c.text))}</p>` }); continue; }
      const h = /^h([1-6])$/.exec(c.name);
      /* A first letter drawn as a picture, in a box of its own: it goes
         back before the paragraph after it. */
      const letter = !h && !tidy(plain(c)) && initial(c);
      if (letter) { first = letter; continue; }
      if (isNote(c) && !h) { say(c, "a note or a caption"); continue; }
      if (h) { const t = tidy(inline(c).replace(/<br\/>/g, " ").replace(/<[^>]+>/g, "")).replace(/&amp;/g, "&"); if (t) parts.push({ h: Number(h[1]), t }); continue; }
      if (/^(hr|img|figure|figcaption|map|audio)$/.test(c.name)) { say(c, "a picture"); continue; }
      if (/\b(poem|poetry|verse|poetry-container|stanza)\b/.test(cls(c).join(" ")) && c.name !== "body") { const v = verse(c); if (v) parts.push({ x: v }); continue; }
      if (c.name === "table") { if (listOfLinks(c)) { say(c, "a contents list"); continue; } const rows = []; (function r(m) { for (const k of m.children || []) if (k.name === "tr") rows.push(tidy((k.children || []).filter((d) => d.name).map((d) => inline(d)).join(" "))); else if (k.name) r(k); })(c); for (const t of rows) if (t) parts.push({ x: `<p>${t}</p>`, table: 1 }); continue; }
      if (/^(ul|ol|dl)$/.test(c.name) && listOfLinks(c)) { say(c, "a contents list"); continue; }
      if (c.name === "pre") { for (const t of plain(c).split(/\n\s*\n/)) if (tidy(t)) parts.push({ x: verseOf(t) }); continue; }
      const blocks = (c.children || []).some((k) => k.name && /^(p|div|h[1-6]|ul|ol|dl|table|blockquote|pre|section|article|figure|center)$/.test(k.name));
      if (/^(p|li|dt|dd|address)$/.test(c.name) && !blocks) {
        if (c.name === "p" && listOfLinks(c)) { say(c, "a contents list"); continue; }
        const t = first + tidy(inline(c)); first = "";
        if (t.replace(/<[^>]+>/g, "").trim()) parts.push({ x: `<p>${t}</p>` });
        continue;
      }
      if (blocks || /^(div|section|article|main|center|blockquote|ul|ol|dl)$/.test(c.name)) { if (blocks) { go(c); continue; } const t = tidy(inline(c)); if (listOfLinks(c)) { say(c, "a contents list"); continue; } if (t.replace(/<[^>]+>/g, "").trim()) parts.push({ x: `<p>${t}</p>` }); continue; }
      const t = tidy(inline(c)); if (t.replace(/<[^>]+>/g, "").trim()) parts.push({ x: `<p>${t}</p>` });
    }
  };
  go(body);
  /* Notes and pictures' labels set in the text itself, in brackets, and
     the marks that point to notes. A note may run over several
     paragraphs, so the brackets are counted from one to the next. */
  let open = 0;
  const kept = [];
  for (const p of parts) {
    if (p.h) { if (!open) kept.push(p); continue; }
    let x = "", note = "";
    for (let i = 0; i < p.x.length; i++) {
      const c = p.x[i];
      if (!open && c === "[" && /^\[_?\s*(foot|illus|side|transcriber)/i.test(p.x.slice(i, i + 20).replace(/<[^>]+>/g, ""))) { open = 1; continue; }
      if (open) { if (c === "[") open++; else if (c === "]") open--; if (c === "<") { const e = p.x.indexOf(">", i); if (/^<\/?(p|blockquote)/.test(p.x.slice(i, e + 1))) x += p.x.slice(i, e + 1); i = e; } else note += c; continue; }
      x += c;
    }
    if (note.trim()) out.push(["a note in the text", tidy(note).slice(0, 200), tidy(note).split(" ").length]);
    x = x.replace(/\s?\[\d{1,3}\]/g, "").replace(/(^|[\s>])\*[a-z]{1,2}(?=[\s<.,;:]|$)/g, "$1");
    if (row.refs) { if (/^<p>\s*\(\d{1,2}\)/.test(x)) { out.push(["a note under the text", tidy(x.replace(/<[^>]+>/g, "")).slice(0, 200), x.split(" ").length]); continue; } x = x.replace(/\s?\(\d{1,2}\)/g, ""); }
    x = x.replace(/ {2,}/g, " ").replace(/ ([,.;:])/g, "$1").replace(/ <\/p>/g, "</p>");
    if (x.replace(/<[^>]+>/g, "").trim()) kept.push({ ...p, x });
  }
  return { parts: kept, out };
}
const verseOf = (t) => `<blockquote epub:type="z3998:verse"><p>${t.split("\n").filter((l) => l.trim()).map((l) => `<span>${esc(tidy(l))}</span>`).join("<br/>")}</p></blockquote>`;

const same = (a, b) => tidy(a).toLowerCase().replace(/[^a-z0-9 ]/g, "") === tidy(b).toLowerCase().replace(/[^a-z0-9 ]/g, "");
/* "THE STORY OF THE YOUTH" becomes "The Story of the Youth". */
const SMALL = new Set("a an the and but or nor for of to in on at by from with as into upon".split(" "));
export function titleCase(t) {
  t = tidy(t).replace(/([^.])\.$/, "$1");
  /* Mixed already: only the small words of a title that gave every word
     its capital come down. */
  if (/\p{Ll}{2}/u.test(t) || !/\p{Lu}{2}/u.test(t)) {
    const w = t.split(" ").map((x) => (/^\W*\p{Lu}{2,}\W*$/u.test(x) && !/^\W*[IVXLC]+\W*$/.test(x) ? x.replace(/\p{Lu}+/u, (c) => c[0] + c.slice(1).toLowerCase()) : x));
    return w.map((x, i) => (w.length > 3 && i && i < w.length - 1 && SMALL.has(x.toLowerCase()) && !/[:.—;]$/.test(w[i - 1]) ? x.toLowerCase() : x)).join(" ");
  }
  return t.toLowerCase().split(" ").map((w, i, a) => (/^\W*[ivxlc]+(\W*|[.:]\W.*)$/.test(w) && (w.length > 1 || i > 0) && !/^\W*(mix|civil|dim|mild|ill|did|lid)\W*$/.test(w) ? w.toUpperCase() : i && i < a.length - 1 && SMALL.has(w) && !/[:.—]$/.test(a[i - 1]) ? w : w.replace(/(^|[-—“‘("'’])(\p{L})/gu, (m, q, c, at) => (at > 0 && /['’]/.test(q) ? m : q + c.toUpperCase())))).join(" ");
}

/* The chapters: [{ part, title, x: [...] }]. */
export function chaptersOf(parts, row) {
  const heads = parts.filter((p) => p.h);
  let from = 0, to = parts.length;
  if (row.from) { from = parts.findIndex((p) => p.h && same(p.t, row.from)); if (from < 0) throw new Error(`${row.slug}: no heading "${row.from}"`); if (row.nth) for (let k = 1; k < row.nth; k++) from = parts.findIndex((p, i) => i > from && p.h && same(p.t, row.from)); }
  if (row.to) { to = parts.findIndex((p, i) => i > from && p.h && same(p.t, row.to)); if (to < 0) throw new Error(`${row.slug}: no heading "${row.to}"`); }
  let levels = row.levels;
  if (!levels) { const n = {}; for (const h of heads) if (!SKIP.test(h.t)) n[h.h] = (n[h.h] || 0) + 1; levels = [Number(Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0] || 2)]; }
  const deep = levels[levels.length - 1], skip = (row.skip || []).map((s) => new RegExp(s, "i"));
  const chapters = [], out = [];
  const any = (list) => (list || []).map((s) => new RegExp(s, "i")), mute = any(row.mute), flat = any(row.flat);
  const NUMBERED = /^(chapter|book|part|letter|lecture)?\s*[IVXLC\d]+\.?$/i;
  const stop = row.stop ? new RegExp(row.stop) : null;
  const begin = row.begin ? new RegExp(row.begin) : null;
  let ended = false, begun = false;
  let part = "", cur = null, off = false, bare = false, under = "";
  for (let i = from; i < to; i++) {
    let p = parts[i];
    if (p.h && mute.some((re) => re.test(p.t))) { out.push(["a heading left out", p.t.slice(0, 160), p.t.split(" ").length]); continue; }
    if (p.h && flat.some((re) => re.test(p.t))) p = { h: 9, t: p.t };
    if (p.h && ended) ended = false;
    if (p.h && (levels.includes(p.h) || p.h < levels[0])) {
      const t = row.titles?.[p.t] ?? titleCase(p.t);
      off = SKIP.test(p.t) || skip.some((re) => re.test(p.t));
      if (off) { cur = null; out.push(["a part left out", p.t, 0]); continue; }
      if (!levels.includes(p.h)) { if (row.from || chapters.length) { cur = { part: "", title: t, x: [] }; chapters.push(cur); bare = true; } continue; }
      /* "Chapter I" and then its name, in two headings of one level. */
      if (cur && !cur.x.length && bare && p.h === deep && /^(chapter|book|part|letter|lecture)?\s*[IVXLC\d]+\.?$/i.test(cur.title)) { cur.title = `${cur.title.replace(/\.$/, "")}: ${t}`; bare = false; continue; }
      if (p.h !== deep && levels.length > 1) { part = t; cur = { part: "", title: t, x: [], over: 1 }; chapters.push(cur); bare = false; continue; }
      /* "A Voyage to Lilliput", with nothing under it, and then "Chapter I":
         its chapters go by its name. */
      if (cur && !cur.x.length && !NUMBERED.test(cur.title) && NUMBERED.test(t) && levels.length === 1) under = cur.title;
      else if (!NUMBERED.test(t)) under = "";
      cur = { part: row.alone ? "" : levels.length > 1 ? part : under, title: t, x: [] }; chapters.push(cur); bare = true;
      continue;
    }
    if (off || !cur) { const w = (p.x || p.t).replace(/<[^>]+>/g, " "); out.push([off ? "a part left out" : "before the first chapter", tidy(w).slice(0, 160), tidy(w).split(" ").length]); continue; }
    if (p.h) { if (!cur.x.length && bare && /^(chapter|book|letter|lecture|part)?\s*[IVXLC\d]+\.?$/i.test(cur.title)) { cur.title = `${cur.title.replace(/\.$/, "")}: ${row.titles?.[p.t] ?? titleCase(p.t)}`; bare = false; } else cur.x.push(`<p>${esc(p.t)}</p>`); continue; }
    if (stop && stop.test(p.x.replace(/<[^>]+>/g, " "))) { ended = true; }
    if (ended) { out.push(["after the end", tidy(p.x.replace(/<[^>]+>/g, " ")).slice(0, 160), 1]); continue; }
    if (begin && !begun) { if (!begin.test(tidy(p.x.replace(/<[^>]+>/g, " ")))) { out.push(["before the beginning", tidy(p.x.replace(/<[^>]+>/g, " ")).slice(0, 160), 1]); continue; } begun = true; }
    cur.x.push(p.x);
  }
  /* "The End", a heading for notes with none under it, and what a
     transcriber says of the file. */
  const words = (x) => tidy(x.replace(/<[^>]+>/g, " "));
  for (const c of chapters) c.x = c.x.filter((x) => { const t = words(x), no = /^(foot)?notes?[:.]?$/i.test(t) || /\b(this|the) e-?book\b|project gutenberg|transcriber/i.test(t); if (no) out.push(["not the book's words", t.slice(0, 160), 1]); return !no; });
  /* A chapter's name set again as its first line. */
  for (const c of chapters) if (c.x.length > 1 && same(words(c.x[0]), c.title.replace(/^.*?: /, ""))) c.x.shift();
  /* Nor does a chapter open on the number of its first section. */
  for (const c of chapters) if (c.x.length > 1 && /^([IVXLC]+|\d{1,2})\.?$/.test(words(c.x[0]))) c.x.shift();
  const end = chapters.filter((c) => c.x.length).at(-1);
  while (end && end.x.length > 1 && /^(the end|finis|end|\*+)[.!]?$/i.test(words(end.x.at(-1)))) end.x.pop();
  return { chapters: chapters.filter((c) => c.x.length), out };
}

/* Two long lists of words side by side: the runs of one that the other
   lacks. Where they part, the next six words of the book are looked for
   further on in the page, however far. */
export function gaps(src, ours) {
  const N = 6, at = new Map(), key = (a, i) => a.slice(i, i + N).join(" ");
  for (let i = 0; i + N <= src.length; i++) { const k = key(src, i); (at.get(k) || at.set(k, []).get(k)).push(i); }
  const missing = [], extra = [];
  let i = 0, j = 0;
  while (j < ours.length) {
    if (src[i] === ours[j]) { i++; j++; continue; }
    /* The nearest place both go on alike: the fewest words passed over in all. */
    let to = -1, d = 0, best = Infinity;
    for (let k = 0; k < 400 && k < best && j + k + N <= ours.length; k++) { const hit = (at.get(key(ours, j + k)) || []).find((x) => x >= i); if (hit !== undefined && hit - i + k * 3 < best) { best = hit - i + k * 3; to = hit; d = k; } }
    if (to < 0) { extra.push(ours.slice(j).join(" ").slice(0, 300)); break; }
    if (d) extra.push(ours.slice(j, j + d).join(" "));
    if (to > i) missing.push(src.slice(i, to).join(" "));
    i = to; j += d;
  }
  if (i < src.length) missing.push(src.slice(i).join(" "));
  return { missing, extra };
}

export function importGutenberg(row) {
  const html = fs.readFileSync(path.join(CACHE, `${row.id}.html`), "utf8");
  let fixed = html;
  for (const [a, b] of row.fix || []) { if (!fixed.includes(a)) throw new Error(`${row.slug}: nothing to mend at "${a}"`); fixed = fixed.replaceAll(a, b); }
  const body = pageOf(fixed), { parts, out } = flow(body, row), got = chaptersOf(parts, row);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gutenberg-")), epub = path.join(dir, "src/epub");
  fs.mkdirSync(path.join(epub, "text"), { recursive: true });
  const ch = got.chapters;
  fs.writeFileSync(path.join(epub, "content.opf"), `<package><metadata><dc:identifier>https://www.gutenberg.org/ebooks/${row.id}</dc:identifier><dc:title>${esc(row.title)}</dc:title><dc:creator id="a">${esc(row.author)}</dc:creator><dc:language>en</dc:language>${(row.genre || []).map((g) => `<meta property="schema:genre">${esc(g)}</meta>`).join("")}</metadata><manifest><item id="b" href="text/body.xhtml"/></manifest><spine><itemref idref="b"/></spine></package>`);
  fs.writeFileSync(path.join(epub, "text/body.xhtml"), `<html><body epub:type="bodymatter">${ch.map((c, i) => `<section id="c${i}"><h2>${esc(c.title)}</h2>${c.x.join("")}</section>`).join("")}</body></html>`);
  fs.writeFileSync(path.join(epub, "toc.xhtml"), `<html><body><nav epub:type="toc"><ol>${ch.map((c, i) => `<li><a href="text/body.xhtml#c${i}">${esc(c.part && !c.over ? `${c.part}, ${c.title}` : c.title)}</a></li>`).join("")}</ol></nav></body></html>`);
  let r;
  try { r = importChecked(dir, { slug: row.slug }); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  const book = r.book;
  book.year = String(row.year); book.pubYear = row.year;
  book.source = {
    name: "Project Gutenberg", url: `https://www.gutenberg.org/ebooks/${row.id}`, title: row.title,
    rights: "The text is in the public domain in the United States.", translators: row.translator ? [row.translator] : [], ...(row.translated ? { translationYear: row.translated } : {}),
    ...(row.edition ? { edition: row.edition } : {}), language: "en", check: book.source.check,
  };
  /* The finished book against every word of the page. */
  const whole = gaps(wordsOf(plain(body)), bookWords(book));
  return { book, ok: r.ok, audit: r.audit, left: [...out, ...got.out], missing: whole.missing.filter((m) => m.split(" ").length > 3), extra: whole.extra.filter((m) => m.split(" ").length > 1) };
}

if (import.meta.url === `file://${path.resolve(process.argv[1] || "")}`) {
  const args = process.argv.slice(2), at = args.indexOf("--out"), outDir = at >= 0 ? args.splice(at, 2)[1] : "src/data/books", say = args.includes("--say"), want = args.filter((a) => !a.startsWith("--"));
  let bad = 0;
  /* --add: into the library, with the book's description, which is the
     site's own words. */
  const add = args.includes("--add"), DESC = "src/_data/bookDescriptions.json", desc = add ? JSON.parse(fs.readFileSync(DESC, "utf8")) : null;
  for (const row of JSON.parse(fs.readFileSync(LIST, "utf8")).filter((r) => !want.length || want.includes(r.slug))) {
    try {
      const g = importGutenberg(row);
      fs.writeFileSync(path.join(CACHE, `${row.slug}.report.json`), JSON.stringify({ chapters: g.book.chapters.map((c) => [c.title, c.paragraphs.length, c.paragraphs[0].text.slice(0, 80)]), left: g.left, missing: g.missing, extra: g.extra }, null, 1));
      fs.mkdirSync(outDir, { recursive: true });
      if (g.ok) fs.writeFileSync(path.join(outDir, `${row.slug}.json`), JSON.stringify(g.book) + "\n"); else bad++;
      if (add && g.ok) { if (!row.about) throw new Error("no description"); desc[row.slug] = { paras: [row.about], ours: true }; }
      const left = g.left.reduce((n, l) => n + l[2], 0);
      console.log(`${g.ok ? "ok  " : "FAIL"} ${row.slug}: ${g.book.chapterCount} chapters, ${g.audit.bookWords} words; ${g.audit.missingWords} missing, ${g.audit.extraWords} extra; ${left} words left out`);
      if (say) for (const c of g.book.chapters) console.log(`      ${c.title}  (${c.paragraphs.length})  ${c.paragraphs[0].text.slice(0, 60)}`);
    } catch (e) { bad++; console.log(`FAIL ${row.slug}: ${e.message}`); }
  }
  if (add) {
    fs.writeFileSync(DESC, JSON.stringify(Object.fromEntries(Object.entries(desc).sort(([a], [b]) => (a < b ? -1 : 1))), null, 1) + "\n");
    console.log("The books are written. Now rewrite the library's index: node scripts/sync-standard-ebooks.mjs index");
  }
  process.exit(bad ? 1 : 0);
}
