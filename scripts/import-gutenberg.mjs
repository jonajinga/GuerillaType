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
     marks    what is taken out wherever it stands (a section's number)
     leave    paragraphs left out (a note under the text, with no class)
     stop     a line at which its chapter ends (a publisher's list after it)
     begin    the line the book begins at, where no heading marks it
     alone    true: a chapter's title goes without its part's
     titles   { "as printed": "as shown" }
     over     headings that begin a part, of the same level as its chapters
     call     what a chapter is that has only a number ("Letter")
     lines    what a line set as a paragraph says when it is a chapter's
              name, where the page has no headings
     named    true where a numbered chapter's name is its first line
     keep     true where the numbers before the chapters' names stay
     drop     classes left out besides the usual
     begun    true for a book that was live before a rule that shortens
              its lines: they keep their lengths, so a kept place fits */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { openingCaps } from "./lib/typeset.mjs";
import { parseXml, importChecked, keepInitials, bookWords, wordsOf } from "./import-standard-ebooks.mjs";
import { freeSlug } from "./lib/text-slugs.mjs";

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
    /* An accent that was saved twice over: "mÃªlÃ©e". */
    .replace(/Ã([\u0080-\u00bf])/g, (_, c) => String.fromCharCode(0xc0 + c.charCodeAt(0) - 0x80))
    /* A first letter set large, its picture before it or a space after it. */
    .replace(/<img alt="([A-Z])"[^>]*>(?=(?:<span[^>]*>)+\1<)/gi, "").replace(/(<span class="(?:drop-?cap|dcap|letra)"[^>]*>[B-HJ-NP-Z]<\/span>)\s+(?=[a-z])/g, "$1")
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
    if (n.name === "img" || n.name === "hr") return n.name === "img" && /^(Drop (?:Case|Cap) )?[A-Z“"']{1,2}$/i.test(n.attrs.alt || "") ? n.attrs.alt.replace(/^Drop \w+ /i, "").toUpperCase() : "";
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
      /* A table of one cell sets a verse in the middle of the page. */
      if (c.name === "table" && (function cells(m) { return (m.children || []).reduce((a, k) => a + (/^t[dh]$/.test(k.name || "") ? 1 : k.name ? cells(k) : 0), 0); })(c) === 1) { go(c); continue; }
      if (c.name === "table") { if (listOfLinks(c)) { say(c, "a contents list"); continue; } const rows = []; (function r(m) { for (const k of m.children || []) if (k.name === "tr") rows.push(tidy((k.children || []).filter((d) => d.name).map((d) => inline(d)).join(" "))); else if (k.name) r(k); })(c); for (const t of rows) if (t) parts.push({ x: `<p>${t}</p>`, table: 1 }); continue; }
      if (/^(ul|ol|dl)$/.test(c.name) && listOfLinks(c)) { say(c, "a contents list"); continue; }
      if (c.name === "pre") { for (const t of plain(c).split(/\n\s*\n/)) if (tidy(t)) parts.push({ x: verseOf(t) }); continue; }
      const blocks = (c.children || []).some((k) => k.name && /^(p|div|h[1-6]|ul|ol|dl|table|blockquote|pre|section|article|figure|center)$/.test(k.name));
      if (/^(p|li|dt|dd|address)$/.test(c.name) && !blocks) {
        if (c.name === "p" && listOfLinks(c)) { say(c, "a contents list"); continue; }
        const raw = inline(c), t = first + (/^[AIO]$/.test(first) && /^\u00a0/.test(raw) ? " " : "") + tidy(raw); first = "";
        if (t.replace(/<[^>]+>/g, "").trim()) parts.push({ x: paraOf(t) });
        continue;
      }
      if (blocks || /^(div|section|article|main|center|blockquote|ul|ol|dl)$/.test(c.name)) { if (blocks) { go(c); continue; } const t = tidy(inline(c)); if (listOfLinks(c)) { say(c, "a contents list"); continue; } if (t.replace(/<[^>]+>/g, "").trim()) parts.push({ x: paraOf(t) }); continue; }
      const t = tidy(inline(c)); if (t.replace(/<[^>]+>/g, "").trim()) parts.push({ x: paraOf(t) });
    }
  };
  go(body);
  /* Notes and pictures' labels set in the text itself, in brackets, and
     the marks that point to notes. A note may run over several
     paragraphs, so the brackets are counted from one to the next. */
  let open = 0;
  const kept = [];
  for (const p of parts) {
    if (p.h) { open = 0; kept.push(p); continue; }
    let x = "", note = "";
    for (let i = 0; i < p.x.length; i++) {
      const c = p.x[i];
      if (!open && c === "[" && /^\[[_*]?\s*(foot|illus|side|transcriber)/i.test(p.x.slice(i, i + 20).replace(/<[^>]+>/g, ""))) { open = 1; continue; }
      if (open) { if (c === "[") open++; else if (c === "]") open--; if (c === "<") { const e = p.x.indexOf(">", i); if (/^<\/?(p|blockquote)/.test(p.x.slice(i, e + 1))) x += p.x.slice(i, e + 1); i = e; } else note += c; continue; }
      x += c;
    }
    if (note.trim()) out.push(["a note in the text", tidy(note).slice(0, 200), tidy(note).split(" ").length]);
    x = x.replace(/\s?\[(\d{1,3}|\*+)\]/g, "").replace(/(^|[\s>])\*[a-z]{1,2}(?=[\s<.,;:]|$)/g, "$1");
    const starred = /^\s*\(\*+\)/.test(x.replace(/<[^>]+>/g, ""));
    x = x.replace(/\s?\(\*+\)/g, "").replace(/\(\*[^)]{0,3}\)/g, "");
    if (starred || (row.refs && /^\s*\(\d{1,2}\)/.test(x.replace(/<[^>]+>/g, "")))) { out.push(["a note under the text", tidy(x.replace(/<[^>]+>/g, "")).slice(0, 200), x.split(" ").length]); continue; }
    if (row.leave && new RegExp(row.leave).test(tidy(x.replace(/<[^>]+>/g, "")))) { out.push(["a passage left out", tidy(x.replace(/<[^>]+>/g, "")).slice(0, 200), x.split(" ").length]); continue; }
    if (row.marks) x = x.replace(new RegExp(row.marks, "gu"), "");
    if (row.refs) x = x.replace(/\s?\(\d{1,2}\)/g, "").replace(/,,/g, ",");
    x = x.replace(/\s?\{(illust(ration)?|sic|signature)\.?\}/gi, "").replace(/\s*[{}]\s*/g, " ");
    x = x.replace(/(?<![\p{L}_])_(\p{L}[^_<]{0,80}?)_(?![\p{L}_])/gu, "$1").replace(/(\p{Ll}{2})\.\.(?=\s|<)/gu, "$1.");
    /* Signs no key types: a bar for a fraction or a list, a loose macron, an acute standing alone. */
    x = x.replace(/(\w)\|(?=\w)/g, "$1/").replace(/\s?\|+/g, "").replace(/(\p{L})¯/gu, (m, l) => `${l}\u0304`.normalize("NFC")).replace(/´/g, "’");
    x = x.replace(/ {2,}/g, " ").replace(/ ([,.;:])/g, "$1").replace(/ <\/p>/g, "</p>");
    if (x.replace(/<[^>]+>/g, "").trim()) kept.push({ ...p, x });
  }
  /* A note under its paragraph, both marked with a star. */
  if (kept.some((p) => p.x && /[\p{L}.,;:”"')] ?\*(?=[\s.,;:)<]|$)/u.test(p.x))) {
    for (let i = kept.length - 1; i >= 0; i--) if (kept[i].x) {
      const t = tidy(kept[i].x.replace(/<[^>]+>/g, " "));
      if (/^\*+ ?[\p{L}(“"‘]/u.test(t)) { out.push(["a note under the text", t.slice(0, 200), t.split(" ").length]); kept.splice(i, 1); }
      else kept[i] = { ...kept[i], x: kept[i].x.replace(/([\p{L}.,;:”"')]) ?\*+(?! \*)(?=[\s.,;:)<]|$)/gu, "$1") };
    }
  }
  /* A rule drawn with dashes is no text. */
  const text = (p) => tidy(p.x.replace(/<[^>]+>/g, " "));
  const JOIN = /^(\p{Ll}|\p{Lu}{2})/u;
  let all = kept.filter((p) => p.h || /[\p{L}\d]/u.test(text(p)));
  /* A first letter that was a picture belongs to the word after it. */
  all = all.flatMap((p, i) => {
    const next = all[i + 1], prev = all[i - 1], one = (q) => q?.x && /^[A-Z“"']{1,2}$/.test(text(q));
    if (one(p) && next?.x && JOIN.test(text(next))) return [];
    if (p.x && one(prev) && JOIN.test(text(p))) return [{ ...p, x: p.x.replace(/^((?:<[^>]+>)*)/, (m) => m + text(prev)) }];
    return [p];
  });
  if (row.lines) { const re = new RegExp(row.lines); all = all.map((p) => (p.x && text(p).length < 100 && re.test(text(p)) ? { h: 2, t: text(p) } : p)); }
  return { parts: all, out };
}
/* A paragraph of short lines, each but a few begun with a capital, is verse. */
const paraOf = (t) => {
  const l = t.split("<br/>").map(tidy).filter((x) => x.replace(/<[^>]+>/g, "")), bare = l.map((x) => x.replace(/<[^>]+>/g, "").replace(/^[^\p{L}]+/u, ""));
  const verse = l.length > 3 && bare.every((x) => x.length < 75) && bare.reduce((a, x) => a + x.length, 0) / l.length < 52 && bare.filter((x) => /^\p{Lu}/u.test(x)).length >= l.length * 0.75 && l.every((x) => (x.match(/<\w/g) || []).length === (x.match(/<\//g) || []).length);
  return verse ? `<blockquote epub:type="z3998:verse"><p>${l.map((x) => `<span>${x}</span>`).join("<br/>")}</p></blockquote>` : `<p>${t}</p>`;
};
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

/* A heading's name: no mark of a note, no comma at its end. */
const nameOf = (h, row) => row.titles?.[h] ?? titleCase(h.replace(/\s*\[[\s\d]*\]|\s*\(\d{1,2}\)$/g, "").replace(/^\[(.*)\]$/, "$1").replace(/\s+([.,;])/g, "$1").replace(/[,;:]$/, ""));
/* A heading of the title page: by whom, or the writer's or the
   translator's name alone. */
const titlePage = (h, row) => !/^(the|a|life)\b/i.test(h) && (/^(by|written|translated|edited|retold|illustrated)\b/i.test(h) || [row.author, row.translator].some((n) => n && h.length < n.length + 14 && new RegExp(`\\b${n.split(" ").at(-1)}\\b`, "i").test(h)));

/* The numbers printed before the names ("III.—TO HIS BROTHER", "XII THE
   GIANT'S PUPIL") go, as they do from "Chapter XII: The Giant's Pupil";
   but where two chapters would then have one name, they stay. */
const NUM = /^(?:(?:chapter|part|lecture|letter|section)\s+)?((?:\d+\.)*(?:[IVXLC]+|\d+))(?:\s*[.:]\s*[—–-]?\s*|\s*[—–]\s*|\s+)(?=\S*[A-Za-z“‘])/i;
function unnumber(chapters) {
  const hit = chapters.filter((c) => NUM.test(c.title));
  if (hit.length < 3 || !hit.some((c) => /^\W*(chapter |part |lecture |letter |section )?(\d+\.)*(II|2)\b/i.test(c.title))) return;
  const bare = (c) => { const t = c.title.replace(NUM, ""); return t === t.toUpperCase() ? titleCase(t) : titleCase(t[0].toUpperCase() + t.slice(1)); };
  const name = (c) => `${c.part}|${bare(c)}`, count = {};
  for (const c of hit) count[name(c)] = (count[name(c)] || 0) + 1;
  const twins = new Set(hit.filter((c) => count[name(c)] > 1));
  for (const c of hit) c.title = twins.has(c) ? `${bare(c)} (${c.title.match(NUM)[1].toUpperCase()})` : bare(c);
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
  const NUMBERED = /^((chapter|book|part|letter|lecture|section)?\s*[IVXLC\d]+|chapter ((twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(-\w+)?|\w+teen|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve))\.?$/i;
  const stop = row.stop ? new RegExp(row.stop) : null;
  const begin = row.begin ? new RegExp(row.begin) : null;
  const over = row.over ? new RegExp(row.over) : null;
  let ended = false, begun = false;
  let part = "", cur = null, off = false, bare = false, under = "";
  for (let i = from; i < to; i++) {
    let p = parts[i];
    if (p.h && mute.some((re) => re.test(p.t))) { out.push(["a heading left out", p.t.slice(0, 160), p.t.split(" ").length]); continue; }
    if (p.h && flat.some((re) => re.test(p.t))) p = { h: 9, t: p.t };
    if (p.h && ended) ended = false;
    if (p.h && (levels.includes(p.h) || p.h < levels[0])) {
      const t = nameOf(p.t, row);
      off = SKIP.test(p.t) || skip.some((re) => re.test(p.t)) || (!chapters.some((c) => c.x.length > 3) && !row.titles?.[p.t] && titlePage(p.t, row));
      if (off) { cur = null; out.push(["a part left out", p.t, 0]); continue; }
      if (!levels.includes(p.h)) { if (row.from || chapters.length) { cur = { part: "", title: t, x: [] }; chapters.push(cur); bare = true; } continue; }
      /* A name set again under its verse. */
      if (row.lines && cur && cur.title === t) { out.push(["a heading left out", p.t, 1]); continue; }
      /* "Chapter I" and then its name, in two headings of one level. */
      if (cur && !cur.x.length && bare && p.h === deep && NUMBERED.test(cur.title) && !(cur.over && NUMBERED.test(p.t))) { cur.title = `${cur.title.replace(/\.$/, "")}: ${t}`; bare = false; continue; }
      if (over && over.test(p.t)) { part = t; cur = { part: "", title: t, x: [], over: 1 }; chapters.push(cur); bare = NUMBERED.test(t); continue; }
      if (p.h !== deep && levels.length > 1) { part = t; cur = { part: "", title: t, x: [], over: 1 }; chapters.push(cur); bare = false; continue; }
      /* "A Voyage to Lilliput", with nothing under it, and then "Chapter I":
         its chapters go by its name. */
      if (cur && !cur.x.length && !NUMBERED.test(cur.title) && NUMBERED.test(t) && levels.length === 1) under = same(cur.title, row.title) || titlePage(cur.title, row) ? "" : cur.title;
      else if (!NUMBERED.test(t)) under = "";
      cur = { part: row.alone ? "" : over || levels.length > 1 ? part : under, title: t, x: [] }; chapters.push(cur); bare = true;
      continue;
    }
    if (off || !cur) { const w = (p.x || p.t).replace(/<[^>]+>/g, " "); out.push([off ? "a part left out" : "before the first chapter", tidy(w).slice(0, 160), tidy(w).split(" ").length]); continue; }
    if (p.h) { if (!cur.x.length && bare && NUMBERED.test(cur.title)) { cur.title = `${cur.title.replace(/\.$/, "")}: ${nameOf(p.t, row)}`; bare = false; } else cur.x.push(`<p>${esc(p.t)}</p>`); continue; }
    /* "3 (return) [ ...": the notes, all together at a chapter's end. */
    if (!p.h && /^\[?\d+\]? \(return\)|^(note: )?endnotes supplied|^.{0,24}\bfootnotes$/i.test(tidy(p.x.replace(/<[^>]+>/g, " ")))) ended = true;
    if (stop && stop.test(tidy(p.x.replace(/<[^>]+>/g, " ")))) { ended = true; }
    if (ended) { out.push(["after the end", tidy(p.x.replace(/<[^>]+>/g, " ")).slice(0, 160), 1]); continue; }
    if (begin && !begun) { if (!begin.test(tidy(p.x.replace(/<[^>]+>/g, " ")))) { out.push(["before the beginning", tidy(p.x.replace(/<[^>]+>/g, " ")).slice(0, 160), 1]); continue; } begun = true; }
    cur.x.push(p.x);
  }
  /* "The End", a heading for notes with none under it, and what a
     transcriber says of the file. */
  const words = (x) => tidy(x.replace(/<[^>]+>/g, " "));
  for (const c of chapters) c.x = c.x.filter((x) => !/^return to contents$/i.test(words(x)));
  for (const c of chapters) c.x = c.x.filter((x) => { const t = words(x), no = /^(foot)?notes?[:.]?$/i.test(t) || /\b(this|the) e-?book\b|project gutenberg|transcriber/i.test(t); if (no) out.push(["not the book's words", t.slice(0, 160), 1]); return !no; });
  for (const c of chapters) if (c.x.length === 1 && /^[IVXLC\d]*\.?$/.test(words(c.x[0]))) c.x = [];
  /* A list of the chapters set as if it were the chapters. */
  for (const c of chapters) { const twin = c.x.length < 4 && chapters.find((d) => d !== c && d.x.length > 9 && same(d.title, c.title) && (d.part === c.part || !NUMBERED.test(c.title))); if (twin && !row.keep) { out.push(["a contents list", `${c.title}: ${c.x.map(words).join(" ")}`.slice(0, 160), 1]); c.x = []; } }
  /* "Chapter I", and its name set as a line of the text. */
  const named = row.named && new RegExp(row.named === true ? "." : row.named, "i");
  if (named) for (const c of chapters) if (named.test(c.title) && c.x.length > 1 && NUMBERED.test(c.title) && words(c.x[0]).length < 300) { const n = c.x.shift(); c.title = `${c.title.replace(/\.$/, "")}: ${nameOf(words(n), row)}`; }
  if (row.call) for (const c of chapters) if (/^([IVXLC]+|\d+)\.?$/.test(c.title)) c.title = `${row.call} ${c.title.replace(/\.$/, "")}`;
  if (!row.keep) unnumber(chapters);
  for (const c of chapters) if (same(c.part, c.title)) c.part = "";
  /* A chapter's name set again as its first line. */
  for (const c of chapters) if (c.x.length > 1 && same(words(c.x[0]), c.title.replace(/^.*?: /, ""))) c.x.shift();
  /* Nor does a chapter open on the number of its first section. */
  for (const c of chapters) if (c.x.length > 1 && /^([IVXLC]+|\d{1,2})\.?$/.test(words(c.x[0]))) c.x.shift();
  /* A row of figures from a table, a lone number that marked a section,
     and the owner of a photograph. */
  const FIGURES = (t) => { const w = t.split(" "), n = w.filter((v) => /\d/.test(v)).length; return w.length > 12 && n > w.length * 0.4; };
  for (const c of chapters) c.x = c.x.filter((x) => { const t = words(x), why = /^BOOK ?\d+ ?\|/.test(t) ? "not the book's words" : FIGURES(t) ? "a table" : /^([IVXLC]+|\d{1,3})\.?$/.test(t) && c.x.length > 1 ? "a section's number" : /^©/.test(t) ? "not the book's words" : ""; if (why) out.push([why, t.slice(0, 160), t.split(" ").length]); return !why; });
  /* A line all in capitals is set as a title is. */
  for (const c of chapters) c.x = c.x.map((x) => { const t = words(x); return !/\p{Ll}/u.test(t) && t.split(" ").length > 3 && (t.match(/\p{Lu}/gu) || []).length > 12 && /^<p>/.test(x) && !/<br/.test(x) ? `<p>${esc(titleCase(t))}${/[.]$/.test(t) ? "." : ""}</p>` : x; });
  /* Words an old book sets in capitals to open a chapter. */
  const text = chapters.map((c) => c.x.map(words).join(" ")).join(" "), seen = (w) => (text.match(new RegExp(`(?<!\\p{L})${w}(?!\\p{L})`, "gu")) || []).length;
  /* A large first letter and the word after it are one word, unless the
     letter is a word itself: "I <b>WAS</b>", and not "A <b>BOUT</b>". */
  for (const c of chapters) if (c.x.length) c.x[0] = c.x[0].replace(/^((?:<[^>]+>)*[“‘"']?(\p{Lu}))(\s*)<b>(\p{Lu}+)<\/b>/u, (_, front, one, gap, rest) => front + (gap && /[AIO]/.test(one) && !seen((one + rest).toLowerCase()) ? " " : "") + rest).replace(/^(<p>)<b>(\p{Lu}+)<\/b>/u, "$1$2");
  for (const c of chapters) if (c.x.length) c.x[0] = c.x[0].replace(/^((?:<[^>]+>|[“‘"'\s])*)((?:[AI]\s(?=\p{Lu}{2}))?\p{Lu}[\p{Lu}’']+(?:[\s,]+(?:\p{Lu}[\p{Lu}’']+|[AI](?=\s\p{Lu}\p{Lu})))*)(?=[\s,;]+(?:<[^>]+>)*[“‘"']?(?:\p{Ll}|I\b|\p{Lu}[\p{Ll}. ]))/u, (m, a, b) => a + b.split(/([\s,]+)/).map((w, k) => { if (!/\p{Lu}{2}|\p{Lu}['’]\p{Lu}/u.test(w)) return w; const low = w.toLowerCase(), cap = low.replace(/\p{L}/u, (l) => l.toUpperCase()); if (/^I['’]/.test(w)) return `I${low.slice(1)}`; return !k || !seen(low) || seen(cap) > seen(low) ? cap : low; }).join(""));
  /* The rest of a printer's openings: "T<small>HIS</small> work", "MR. SCOTT
     was", and, inside a chapter, the first words after a section's name.
     There, and in the second paragraph, only for a word the book also has
     in small letters: a name or a sign in capitals is the author's. */
  const opens = (t) => /^([“‘"'([]*)((?:\p{Lu}[\p{Lu}’'-]*\.?,?\s+)*?\p{Lu}[\p{Lu}’'-]+\.?)(?=[,;]?\s+[“‘"'(]*\p{L}*\p{Ll})/u.exec(t);
  const common = (t) => { const m = opens(t); if (!m || m[1] || /[.,]/.test(m[2]) || m[2].split(/\s+/).length > 4 || !/^,?\s+\p{Ll}/u.test(t.slice(m[0].length))) return false; const w = /\p{L}+/u.exec(m[2])[0], next = /\p{L}+/u.exec(m[2].slice(w.length)); const it = w.length > 1 ? w : next && next[0]; return !!it && seen(it.toLowerCase()) > 1; };
  const often = chapters.reduce((n, c) => n + c.x.filter((x) => common(words(x))).length, 0) > 3;
  for (const c of chapters) c.x = c.x.map((x, k) => {
    if (k && !(/^<p\b/.test(x) && (k === 1 || often) && common(words(x)))) return x;
    const flat = x.replace(/<\/?(?:small|span)\b[^>]*>/g, ""), t = words(flat.replace(/<\/?(?:b|i|em|strong|a)\b[^>]*>/g, "")), m = opens(t);
    if (!m || m[1].includes("(") || /^[IVXLC]+\.$/.test(m[2]) || (openingCaps(t) === t && (!common(t) || /<br/.test(flat.slice(0, 60 + m[0].length)))) || (/\.$/.test(m[2]) && /^\s*\p{Lu}/u.test(t.slice(m[0].length)) && !/^(MR|MRS|DR|ST|MESSRS)\.$/.test(m[2]))) return x;
    let first = true, before = "";
    const set = m[2].replace(/\p{Lu}[\p{Lu}’']*/gu, (w) => {
      const low = w.toLowerCase(), cap = w[0] + low.slice(1), was = first, prev = before; first = false; before = w;
      if (w === "I" || /^I[’']/.test(w)) return w[0] + low.slice(1);
      if (was) return cap;
      if (w.length === 1) return w === "A" ? "a" : w;
      return prev !== "I" && (!seen(low) || seen(cap) > seen(low)) ? cap : low;
    });
    /* Letter for letter, past the tags between. */
    const put = m[1] + set;
    let at = 0;
    return flat.replace(/<[^>]+>|&[^;\s]+;|[^<&]/gu, (ch) => { if (/^<br/.test(ch) && /\s/.test(put[at] || "")) at++; if (ch[0] === "<" || at >= put.length) return ch; const now = put[at]; if (/\s/.test(ch)) { if (/\s/.test(now)) at++; return ch; } at++; return ch.length === 1 ? now : ch; });
  });
  /* A dash the page flattened to one hyphen: against a stop it can only
     have been a dash ("prison,-the"), and after a sentence's end, or
     before a quotation. Each is one character for one. */
  const between = (x, f) => x.replace(/(<[^>]+>)|([^<]+)/g, (_, tag, t) => tag || f(t));
  const dashed = (t) => t.replace(/(?<=[,;:!?])-(?=[A-Za-z"'‘“(])/g, "—").replace(/(?<=\p{Ll}{4}\.)-(?=(?:\p{Lu}\p{Ll}|I ))/gu, "—").replace(/(?<=\p{Ll}{3})-(?=“\p{Ll})/gu, "—");
  for (const c of chapters) c.x = c.x.map((x) => between(x, dashed));
  /* What makes a line shorter waits for a book no one has begun: a place
     kept in a paragraph fits it only while its length is the same
     (engine/resume-spot.js), so a row says `begun`. */
  if (!row.begun) {
    /* "ape- like", a word parted at a line's end; or, where small words
       mostly follow, a dash ("any inclination- nay,"). */
    const parted = [...chapters.flatMap((c) => c.x.map(words)).join("\n").matchAll(/(?<=\p{Ll}{2})- (\p{Ll}+)/gu)].map((m) => m[1]).filter((w) => !/^(and|or|nor|to|over)$/.test(w));
    const dash = parted.filter((w) => /^(a|an|the|if|it|not|what|which|who|yet|but|since|this|these|that|could|in|nay|then|for|as)$/.test(w)).length > parted.length / 3;
    const shorter = (t) => (dash ? t.replace(/(?<=\p{Ll}{2})- (?=\p{Ll})/gu, "—") : t.replace(/(?<=\p{Ll}{2})- (?=\p{Ll}{3})(?!(?:and|nor|but|over|than|through|to|or|as|in|for)\b)/gu, "-"))
      .replace(/(?<![-—])-{3,4}(?![-—])/g, "——").replace(/(?<=[\p{L}”,])\s?--(?=$|\s|[”’])/gu, "—");
    for (const c of chapters) c.x = c.x.map((x) => between(x, shorter));
  }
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
  keepInitials();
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
      freeSlug(row.slug, "books");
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
