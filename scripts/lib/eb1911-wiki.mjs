/* The 1911 encyclopedia's articles from Wikisource's wikitext (release
   274; scripts/import-eb1911.mjs --dump; notes/eb1911.md).

   Release 264 had Wikisource render each article; a download of
   Wikisource holds only the wikitext, so this does the part of the
   rendering the encyclopedia needs and writes HTML of the shape
   Wikisource's parser writes, which scripts/lib/eb1911-text.mjs then
   reads exactly as it reads Wikisource's own:
     - an article is a header template ({{EB1911 |volume= |contributor=})
       and one or more <pages index= from= to= .../> tags, which bring in
       the scanned pages (the Page: namespace) between two section
       marks, as Wikisource's ProofreadPage and Labeled Section
       Transclusion do;
     - each page carries its proofreading level (<pagequality level=>)
       and its printed page number, from the volume's Index: page list;
     - the templates the encyclopedia's pages use are written out by
       what they show a reader (TEMPLATES below): a link shows its text,
       a size or a typeface its text, a fraction "3 1/2", a margin note
       its own mark; tables, pictures and formulas are marked so the
       text reader leaves them out and counts them;
     - links show their text, ''italics'' and '''bold''' are marked,
       footnotes go, and a blank line ends a paragraph.
   A template not in the list shows its first plain argument, and is
   counted in `unknown` so the import can report it.

   The downloads are data: this file reads them and runs nothing from
   them. */

/* -- the volume's printed page numbers ------------------------------- */

/* { scan number: printed page number } from an Index: page's
   <pagelist />. A scan with a label (a plate, a roman number) gives 0. */
export function pageNumbers(indexText) {
  const m = /<pagelist([\s\S]*?)\/>/.exec(String(indexText || ""));
  const out = new Map();
  if (!m) return out;
  const rules = [];
  for (const r of m[1].matchAll(/(\d+)(?:to(\d+))?\s*=\s*("[^"]*"|\S+)/g)) rules.push({ a: Number(r[1]), b: Number(r[2] || r[1]), v: r[3].replace(/"/g, "") });
  rules.sort((x, y) => x.a - y.a);
  const max = Math.max(1200, ...rules.map((r) => r.b));
  let n = 0, numeric = true;
  for (let s = 1; s <= max; s++) {
    n++;
    let label = null;
    for (const r of rules) {
      if (s === r.a && /^\d+$/.test(r.v)) { n = Number(r.v); numeric = true; }
      else if (s === r.a && r.v === "roman") { numeric = false; }
      else if (s === r.a && r.v === "highroman") { numeric = false; }
      if (s >= r.a && s <= r.b && !/^\d+$/.test(r.v) && r.v !== "roman" && r.v !== "highroman" && r.v !== "empty") label = r.v;
    }
    out.set(s, label || !numeric ? 0 : n);
  }
  return out;
}

/* -- the article page ------------------------------------------------ */

const attr = (tag, name) => {
  /* A value whose closing quote was forgotten (onlysection="Ganodonta)
     runs to the end of the tag. */
  const m = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|"([^"]*)$|([^\\s/>]+))`, "i").exec(tag);
  return m ? (m[1] ?? m[2] ?? m[3] ?? m[4]).trim() : null;
};

/* Every <pages /> tag of an article, in order. */
export function pagesTags(text, title = "") {
  const out = [];
  /* {{#tag:pages||index=...|from=...}} is the same tag written as a
     parser function. */
  /* The page's own name, as {{SUBPAGENAME}} gives it, names its
     sections. */
  const src = String(text).replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\{\{\s*(SUBPAGENAME|PAGENAME|BASEPAGENAME)\s*\}\}/g, (m, w) => (w === "SUBPAGENAME" ? title : w === "PAGENAME" ? `1911 Encyclopædia Britannica/${title}` : "1911 Encyclopædia Britannica"))
    .replace(/\{\{\s*#tag:\s*pages\s*\|\s*\|([^{}]*)\}\}/gi, (m, x) => `<pages ${x.split("|").map((kv) => { const i = kv.indexOf("="); return i < 0 ? "" : `${kv.slice(0, i).trim()}="${kv.slice(i + 1).trim()}"`; }).join(" ")} />`);
  for (const m of src.matchAll(/<pages\b([^>]*?)(?:\/>|>[\s\S]*?<\/pages\s*>)/gi)) {
    const t = m[1];
    out.push({
      index: attr(t, "index"),
      from: attr(t, "from"), to: attr(t, "to"),
      include: attr(t, "include"), exclude: attr(t, "exclude"),
      fromsection: attr(t, "fromsection"), tosection: attr(t, "tosection"), onlysection: attr(t, "onlysection"),
    });
  }
  return out;
}

/* The header's named values: { volume, contributor, ... }. */
export function headerOf(text) {
  const s = String(text);
  const at = s.search(/\{\{\s*EB1911\s*(\||\}\})/);
  if (at < 0) return {};
  const end = matchBraces(s, at);
  if (end < 0) return {};
  const { args } = splitTemplate(s.slice(at + 2, end - 2));
  const out = {};
  for (const a of args) if (a.name) out[a.name.trim().toLowerCase()] = a.value.trim();
  return out;
}

const numList = (s) => {
  const out = [];
  for (const part of String(s || "").split(/[,;\s]+/).filter(Boolean)) {
    const m = /^(\d+)(?:-(\d+))?$/.exec(part);
    if (!m) continue;
    const a = Number(m[1]), b = Number(m[2] || m[1]);
    for (let k = a; k <= b && k - a < 2000; k++) out.push(k);
  }
  return out;
};

/* The scans a <pages /> tag brings in, in order. */
export function scansOf(tag) {
  let list = [];
  if (tag.from != null || tag.to != null) {
    const a = Number(tag.from || tag.to), b = Number(tag.to || tag.from);
    if (a > 0 && b >= a && b - a < 2000) for (let k = a; k <= b; k++) list.push(k);
  }
  if (tag.include) list = [...new Set([...list, ...numList(tag.include)])].sort((x, y) => x - y);
  if (tag.exclude) { const ex = new Set(numList(tag.exclude)); list = list.filter((k) => !ex.has(k)); }
  return list;
}

/* -- one scanned page ------------------------------------------------ */

export const qualityOf = (text) => {
  const m = /<pagequality\s+level="?(\d)"?/.exec(String(text || ""));
  return m ? Number(m[1]) : 1;
};

/* The page's text as transcluded: its header and footer (in
   <noinclude>) gone, <includeonly> kept. */
export function bodyOf(text) {
  return String(text || "")
    .replace(/<noinclude>[\s\S]*?(<\/noinclude>|$)/gi, "")
    .replace(/<\/?(includeonly|onlyinclude)\s*>/gi, "");
}

const SEC = /<section\s+(begin|end)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s/>]*))\s*\/?>/gi;
/* Wikisource's "## name ##" lines are section marks too. */
const hashSections = (t) => {
  if (!/^##\s*[^#\n]+?\s*##\s*$/m.test(t)) return t;
  let open = null;
  const lines = t.split("\n").map((l) => {
    const m = /^##\s*([^#\n]+?)\s*##\s*$/.exec(l);
    if (!m) return l;
    const s = (open ? `<section end="${open}"/>` : "") + `<section begin="${m[1]}"/>`;
    open = m[1];
    return s;
  });
  return lines.join("\n") + (open ? `<section end="${open}"/>` : "");
};

/* The text between section marks, as Labeled Section Transclusion
   gives it: from the start of section `from` (or the page's start) to
   the end of section `to` (or the page's end); one section alone is
   every stretch of the page that bears its name. Null when the section
   it starts from is not on the page. */
export function lst(text, from, to) {
  const t = hashSections(text);
  const marks = [...t.matchAll(SEC)].map((m) => ({ kind: m[1].toLowerCase(), name: (m[2] ?? m[3] ?? m[4] ?? "").trim(), at: m.index, end: m.index + m[0].length }));
  /* A section named with other capitals ("Kwang-si" for "Kwang-Si") is
     the one meant. */
  const fix = (name) => (!name || marks.some((m) => m.name === name) ? name : (marks.find((m) => m.name.toLowerCase() === name.toLowerCase()) || { name }).name);
  from = fix(from);
  to = fix(to);
  const endOf = (name, after) => { const e = marks.find((m) => m.kind === "end" && m.name === name && m.at >= after); return e ? e.at : t.length; };
  if (from && (!to || to === from)) {
    const parts = [];
    let after = 0;
    for (const b of marks) {
      if (b.kind !== "begin" || b.name !== from || b.end < after) continue;
      const stop = endOf(from, b.end);
      parts.push(t.slice(b.end, stop));
      after = stop;
    }
    return parts.length ? parts.join("") : null;
  }
  let start = 0;
  if (from) {
    const b = marks.find((m) => m.kind === "begin" && m.name === from);
    if (!b) return null;
    start = b.end;
  }
  return t.slice(start, to ? endOf(to, start) : t.length);
}
const dropSections = (t) => t.replace(SEC, "");

/* -- templates ------------------------------------------------------- */

/* Where the {{ at `at` closes (the index after its }}), or -1. */
export function matchBraces(s, at) {
  let depth = 0;
  for (let i = at; i < s.length; i++) {
    if (s.startsWith("{{", i)) { depth++; i++; continue; }
    if (s.startsWith("}}", i)) { depth--; i++; if (depth === 0) return i + 1; continue; }
  }
  return -1;
}

/* A template's inside split at its top-level bars: its name, and its
   arguments, each { name, value } (name null when positional). */
export function splitTemplate(inner) {
  const parts = [];
  let depth = 0, link = 0, cur = "";
  for (let i = 0; i < inner.length; i++) {
    const c = inner[i];
    if (inner.startsWith("{{", i)) { depth++; cur += "{{"; i++; continue; }
    if (inner.startsWith("}}", i) && depth > 0) { depth--; cur += "}}"; i++; continue; }
    if (inner.startsWith("[[", i)) { link++; cur += "[["; i++; continue; }
    if (inner.startsWith("]]", i) && link > 0) { link--; cur += "]]"; i++; continue; }
    if (c === "|" && depth === 0 && link === 0) { parts.push(cur); cur = ""; continue; }
    cur += c;
  }
  parts.push(cur);
  const name = parts.shift();
  const args = parts.map((p) => {
    let depth2 = 0, link2 = 0;
    for (let i = 0; i < p.length; i++) {
      if (p.startsWith("{{", i)) { depth2++; i++; continue; }
      if (p.startsWith("}}", i)) { depth2--; i++; continue; }
      if (p.startsWith("[[", i)) { link2++; i++; continue; }
      if (p.startsWith("]]", i)) { link2--; i++; continue; }
      if (p[i] === "<") { const close = p.indexOf(">", i); if (close > 0 && /^<\/?[a-z]/i.test(p.slice(i, i + 3))) { i = close; continue; } }
      if (p[i] === "=" && depth2 === 0 && link2 === 0) return { name: p.slice(0, i).trim(), value: p.slice(i + 1) };
    }
    return { name: null, value: p };
  });
  return { name, args };
}

const norm = (n) => String(n).replace(/_/g, " ").replace(/\s+/g, " ").trim().replace(/^template:/i, "").toLowerCase();

/* Each template by what it shows: "text" its text (the argument named
   in `arg`, positional 1 by default), "block" its text as a block,
   "center" a centered block, "none" nothing, and the rest below. */
const T = {};
const def = (kind, names, extra = {}) => { for (const n of names) T[norm(n)] = { kind, ...extra }; };
def("text", ["sc", "small-caps", "smallcaps", "small caps", "asc", "all small caps", "smb", "csc", "caps and small caps", "SC", "x-larger", "larger", "smaller", "x-smaller", "xx-larger", "xxx-larger", "xxxx-larger", "xx-smaller", "small", "big", "fine", "sm", "serif", "sans-serif", "blackletter", "bl", "font-variant normal", "fwn", "font-weight-normal", "nobold", "bold", "b", "italic", "underline", "u", "overline", "nowrap", "nw", "nobr", "polytonic", "greek", "hebrew", "he", "arabic", "latin", "lang-el", "grc", "lsp", "uc", "uppercase", "lc", "lowercase", "ucfirst", "normal", "strikethrough", "s", "sub", "sup", "lh", "line-height", "word-spacing", "font-stretch", "letter-spacing", "dropinitial", "di", "drop initial", "anchor+", "dhr text", "nop text", "tiInherit", "transl", "abbr", "abbreviation", "tooltip", "sic", "SIC", "fqm", "floating quotation mark", "hws", "hyphenated word start", "red", "colored text", "color", "ls", "wst-sans", "ocr", "mono", "monospace", "rotate", "mirrorh", "fs70", "fs90", "fs85", "fs80", "fs75", "fs110", "fs120", "...", "ellipsis"]);
/* Size and spacing templates whose text is their second argument. */
def("text", ["fs", "font-size", "font size", "size", "letter spacing", "sp", "lang", "spaced", "spaced out", "fsize"], { arg: 2 });
def("block", ["fine block", "eb1911 fine print", "eb1911 fine print", "smaller block", "larger block", "x-larger block", "xx-larger block", "x-smaller block", "font size block", "hanging indent", "hi", "outdent", "dent", "indent", "left", "float left", "fl", "block left", "justify", "ppoem", "blockquote", "quote", "ordered list", "pseudo-blockquote", "paragraph"]);
def("center", ["center", "c", "centre", "block center", "float center", "center block", "centered", "ctr", "csc block"]);
def("right", ["right", "float right", "fr", "zfloat right", "block right", "align right", "flushright"]);
def("open", ["eb1911 fine print/s", "fine block/s", "smaller block/s", "font size block/s", "x-smaller block/s", "larger block/s", "hanging indent/s", "hi/s", "outdent/s", "block left/s", "nopt/s"]);
def("opencenter", ["c/s", "center/s", "block center/s", "center block/s", "centre/s"]);
def("close", ["eb1911 fine print/e", "fine block/e", "smaller block/e", "font size block/e", "x-smaller block/e", "larger block/e", "hanging indent/e", "hi/e", "outdent/e", "block left/e", "nopt/e", "c/e", "center/e", "block center/e", "center block/e", "centre/e"]);
def("none", ["ts", "table style", "ts2", "border", "eb1911 rnb", "***", "asterism", "dent/s", "dent/e", "left margin/s", "left margin/e", "bc/s", "bc/e", "rh", "runningheader", "running header", "eb1911 page heading", "eb1911 page heading2", "rule", "dhr", "dotted rule", "clear", "clr", "-", "smallrefs", "reflist", "references", "anchor", "section", "hwe", "hyphenated word end", "nopt", "nop", "gap", "em", "spaces", "0", "fsp", "figure space", "dotted toc line", "dotted toc page listing", "bar", "br", "multicol-break", "multicol", "multicol-end", "defaultsort", "ws", "img float", "figure", "plain image with caption", "raw image", "css image crop", "freedimg", "fi", "float center", "eb1911 contributor table/entry", "eb1911 contributor table", "eb1911 contributor table/end", "eb1911 contributor table end", "eb1911 bc copyright page", "eb1911 us copyright page", "eb1911 half title page", "eb1911 title page", "ditto", "lb", "missing image", "image missing", "eb1911 coordinates", "11co", "eb9 margin note", "page break", "pb", "nbsp", "custom rule", "authority control", "similar", "brace2", "brace", "chart2", "chart2/start", "chart2/end", "familytree", "familytree/start", "familytree/end", "tree chart", "tree chart/start", "tree chart/end", "binom", "equation", "ne", "numbered equation", "mathform1", "formula missing", "missing table", "table missing", "1\\over 2", "1\\over 4", "overfloat left", "overfloat right", "wikipedia", "cite", "loop", "dual line", "sfrac", "eb1911 tfrac", "eb1911 sfrac", "tfrac", "frac", "sfracn", "sfrac nobar", "fraction", "eb1911 footer initials", "eb1911 footer double initials", "eb1911 shoulder heading", "eb1911 shoulder headingsmall", "eb1911 shoulder headingsmall2", "eb1911 shoulder headingfine", "eb1911 shoulder heading small", "eb1911 shoulder headingright"]);
def("link1", ["eb1911 article link", "1911link", "1911 article link", "eb1911 article link", "eb9 article link", "9link", "eb9link", "eb1911 link", "11link", "eb1911 intra-article link", "eb9 intra-article link", "eb1911 lkpl", "eb1911  lkpl", "dnb lkpl", "ce lkpl", "eb9 lkpl", "nie lkpl", "ai lkpl", "ea lkpl", "1911 lkpl", "lkpl", "w", "wikt", "wl", "plain link"]);
const FIXED = { "–": "–", "—": "—", "=": "=", "!": "|", "(": "{", ")": "}", "'": "'", "…": "…", "((": "{{", "))": "}}", "-": "", "shy": "", "nbsp": " ", "thinsp": " ", "hair space": " ", "em dash": "—", "en dash": "–", "dash": "—", "lb-": "℔", "dagger": "†", "ddagger": "‡", "!!": "||" };
const FIGURES = new Set(["img float", "figure", "plain image with caption", "raw image", "css image crop", "freedimg", "fi", "missing image", "image missing", "familytree", "chart2", "tree chart", "familytree/start", "chart2/start", "tree chart/start"]);
const FORMULAS = new Set(["brace2", "brace", "binom", "equation", "mathform1", "formula missing", "1\\over 2", "1\\over 4", "overfloat left", "overfloat right"]);
const TABLES = new Set(["missing table", "table missing"]);
const SHOULDER = /^eb1911 shoulder ?heading/;
const LINKS_SECOND = new Set(["eb9 intra-article link", "eb1911 lkpl", "eb1911  lkpl", "dnb lkpl", "ce lkpl", "eb9 lkpl", "nie lkpl", "ai lkpl", "ea lkpl", "1911 lkpl", "lkpl", "w", "wikt", "wl", "plain link"]);

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* -- the renderer ---------------------------------------------------- */

/* Wikitext to HTML. `stats.unknown` counts templates not in the list. */
export function wikiToHtml(src, stats = { unknown: {} }) {
  const hold = [];
  const keep = (html) => `\u0001${hold.push(html) - 1}\u0002`;
  /* Each scanned page is read on its own, as Wikisource transcludes
     each page apart: a brace left open on one page does not run into
     the next. */
  const one = (text) => {
    let t = String(text)
      /* A comment alone on its line goes with its line. */
      .replace(/\n[ \t]*<!--[\s\S]*?-->[ \t]*(?=\n)/g, "")
      .replace(/<!--[\s\S]*?(-->|$)/g, "")
      .replace(/<nowiki>([\s\S]*?)<\/nowiki>/gi, (m, x) => keep(esc(x)))
      .replace(/<nowiki\s*\/>/gi, "")
      .replace(/<ref\b[^>]*\/>/gi, "")
      .replace(/<ref\b[^>]*>[\s\S]*?<\/ref\s*>/gi, "")
      .replace(/<references\b[^>]*\/>/gi, "")
      .replace(/<references\b[^>]*>[\s\S]*?<\/references\s*>/gi, "")
      .replace(/<(math|chem|ce|score|hiero|timeline|graph)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi, (m, tag, x) => keep(`<math>${esc(x)}</math>`))
      .replace(/<templatestyles\b[^>]*\/>/gi, "")
      .replace(/<(gallery|imagemap)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi, (m, tag, x) => keep(`<figure>${esc(x.replace(/^[^|\n]*\|?/gm, ""))}</figure>`));
    t = expand(t, stats, keep);
    const poem = (m, x) => `<div class="poem">${x.replace(/^\n+|\n+$/g, "").replace(/\n/g, "<br>")}</div>`;
    /* A poem whose close is past the section brought in runs to its
       end; a close with no opening goes. */
    return t.replace(/<poem\b[^>]*>([\s\S]*?)<\/poem\s*>/gi, poem).replace(/<poem\b[^>]*>([\s\S]*)$/i, poem).replace(/<\/?poem\b[^>]*>/gi, "");
  };
  let s = (Array.isArray(src) ? src : [src]).map(one).join("\n");
  s = tables(s, keep);
  s = links(s, keep);
  s = s.replace(/\[(?:https?:)?\/\/[^\s\]]+\s+([^\]]*)\]/g, "$1").replace(/\[(?:https?:)?\/\/[^\s\]]+\]/g, "");
  s = s.replace(/__[A-Z]+__/g, "");
  /* A brace pair no template closed is the transcription's slip, not
     the encyclopedia's text. */
  s = s.replace(/\{\{|\}\}/g, "");
  s = sanitize(s);

  /* Lines: headings, list and indent marks, bold and italics, and a
     blank line ending a paragraph. */
  const out = [];
  for (const line of s.split("\n")) {
    const h = /^(={1,6})\s*(.+?)\s*\1\s*$/.exec(line);
    if (h) { out.push(`<h${h[1].length}>${quotes(h[2])}</h${h[1].length}>`); continue; }
    const li = /^([*#:;]+)\s*(.*)$/.exec(line);
    if (li) { out.push(`<dd>${quotes(li[2])}</dd>`); continue; }
    out.push(line.trim() === "" ? "<p></p>" : quotes(line));
  }
  s = out.join("\n");
  s = s.replace(/\u0001(\d+)\u0002/g, (m, k) => hold[k]);
  /* Twice, for what a held piece itself held. */
  s = s.replace(/\u0001(\d+)\u0002/g, (m, k) => hold[k]);
  return s;
}

/* Templates, innermost first: each is replaced by its HTML, held aside
   so nothing later reads it as wikitext. */
function expand(s, stats, keep) {
  /* Braces pair as MediaWiki's preprocessor pairs them: each "}}" closes
     the nearest "{{" still open, and a "{{" never closed is text. */
  const pairs = [];
  const stack = [];
  for (let i = 0; i < s.length; i++) {
    if (s.startsWith("{{", i)) {
      /* "{{{" on a page is a stray brace before a template. */
      if (s[i + 2] === "{") continue;
      stack.push(i); i++; continue;
    }
    if (s.startsWith("}}", i) && stack.length) { pairs.push([stack.pop(), i + 2]); i++; }
  }
  if (!pairs.length) return s;
  /* The outermost pairs, in order; each expands what it holds. */
  pairs.sort((x, y) => x[0] - y[0]);
  let out = "", at = 0;
  for (const [a, b] of pairs) {
    if (a < at) continue;
    out += s.slice(at, a) + template(s.slice(a + 2, b - 2), stats, keep);
    at = b;
  }
  return out + s.slice(at);
}

const plain = (html) => String(html).replace(/\u0001\d+\u0002/g, "").replace(/<[^>]*>/g, "");

function template(inner, stats, keep) {
  const { name: rawName, args: rawArgs } = splitTemplate(inner);
  /* Parser functions and magic words. */
  const fn = /^\s*(#?[a-z]+)\s*:([\s\S]*)$/i.exec(rawName);
  if (fn) {
    const f = fn[1].toLowerCase();
    const first = expand(fn[2], stats, keep);
    const a = rawArgs.map((x) => (x.name != null ? `${x.name}=${x.value}` : x.value));
    if (f === "#if") return expand(first.trim() ? a[0] || "" : a[1] || "", stats, keep).trim();
    if (f === "#ifeq") return expand(first.trim() === expand(a[0] || "", stats, keep).trim() ? a[1] || "" : a[2] || "", stats, keep).trim();
    if (f === "#tag") {
      const tag = first.trim().toLowerCase();
      const body = expand(a[0] || "", stats, keep);
      if (tag === "math") return keep(`<math>${esc(body)}</math>`);
      if (tag === "ref") return "";
      if (tag === "poem") return `<poem>${body}</poem>`;
      return body;
    }
    if (f === "uc") return first.toUpperCase();
    if (f === "lc") return first.toLowerCase();
    if (f === "ucfirst") return first.charAt(0).toUpperCase() + first.slice(1);
    if (f === "lcfirst") return first.charAt(0).toLowerCase() + first.slice(1);
    if (f === "defaultsort" || f === "displaytitle") return "";
    if (f === "#switch" || f === "#expr" || f === "#invoke" || f === "#lst" || f === "#lsth" || f === "#section") { stats.unknown[f] = (stats.unknown[f] || 0) + 1; return ""; }
    if (f === "subst" || f === "safesubst" || f === "msgnw") return template([fn[2], ...a].join("|"), stats, keep);
    stats.unknown[f + ":"] = (stats.unknown[f + ":"] || 0) + 1;
    return "";
  }
  const name = norm(expand(rawName, stats, keep));
  const args = rawArgs.map((a) => ({ name: a.name, value: expand(a.value, stats, keep) }));
  const pos = args.filter((a) => a.name == null).map((a) => a.value);
  const named = Object.fromEntries(args.filter((a) => a.name != null).map((a) => [a.name.trim(), a.value]));
  const arg = (k) => (named[String(k)] != null ? named[String(k)] : pos[k - 1] != null ? pos[k - 1] : "");

  if (Object.prototype.hasOwnProperty.call(FIXED, name)) return FIXED[name];
  if (FIGURES.has(name)) return keep(`<figure>${esc(plain(pos.join(" ")))}</figure>`);
  if (FORMULAS.has(name)) return keep(`<math>${esc(plain(pos.join(" ")) || " ")}</math>`);
  if (TABLES.has(name)) return keep("<table><tr><td> </td></tr></table>");
  if (SHOULDER.test(name)) return `<span class="gt-shoulder">${arg(1)}</span>`;
  if (/^(eb1911 tfrac|eb1911 sfrac|sfrac|tfrac|frac|sfracn|sfrac nobar|fraction)$/.test(name)) {
    const n = pos.filter((x) => x !== "");
    const [w, num, den] = n.length >= 3 ? n : n.length === 2 ? ["", n[0], n[1]] : ["", "1", n[0] || "1"];
    return `${w}<span class="sfrac"><span class="num">${num}</span><span class="den">${den}</span></span>`;
  }
  if (name === "eb1911 footer initials" || name === "eb1911 footer double initials") {
    const pairs = name === "eb1911 footer double initials"
      ? [[arg(1) || named.name1, arg(2) || named.initials1], [arg(3) || named.name2, arg(4) || named.initials2]]
      : [[arg(1) || named.name1 || named.name, arg(2) || named.initials1 || named.initials], [named.name2, named.initials2], [named.name3, named.initials3], [named.name4, named.initials4]];
    const list = pairs.filter((p) => p[1]).map((p) => `<span class="smallcaps"><a title="Author:${esc(plain(p[0] || ""))}">${p[1]}</a></span>`);
    return list.length ? " " + keep(`<span style="float:right;"> (${list.join(named.delimiter || "; ")})</span>`) : "";
  }
  if (name === "gap" || name === "em" || name === "spaces" || name === "0" || name === "fsp" || name === "figure space") return " ";
  /* A numbered equation: its left, middle and right, each a block. */
  if (name === "ne" || name === "numbered equation") return [arg(1), arg(2), arg(3)].filter((x) => x.trim()).map((x) => keep("<div><p>") + x + keep("</p></div>")).join("");
  if (name === "dual line") return `${named.top || arg(1)}<br>${named.bottom || arg(2)}`;
  if (name === "ditto") return pos.length > 1 ? arg(2) : "„";
  if (name === "nop") return keep('<div class="wst-nop"></div>');
  if (name === "hws" || name === "hyphenated word start") return arg(2) || arg(1);
  if (name === "sic" || name === "SIC" ) return arg(1);
  if (name === "lb-") return arg(1) ? `${arg(1)} ℔` : "℔";
  if (name === "..." || name === "ellipsis") { const n = Number(arg(1)) || 3; return Array(n).fill(arg(2) || ".").join(" "); }
  if (name === "anchor+") return arg(2) || arg(1);
  if (name === "tooltip" || name === "abbr" || name === "abbreviation") return arg(1);
  if (name === "lang" || name === "transl") return arg(2) || arg(1);
  if (/^(fs|font-size|font size|size|fsize|letter spacing|sp|spaced|spaced out)$/.test(name)) return pos.length > 1 ? arg(2) : named.text || arg(1);
  const t = T[name];
  if (t) {
    /* A first argument that is a size ({{hi|1.7em|text}}) is the
       template's setting, and the text is the second. */
    const sized = pos.length > 1 && /^\s*-?[\d.]+\s*(em|px|%|ex|pt|en)?\s*$/.test(pos[0]);
    const text = t.arg ? arg(t.arg) : named.text != null ? named.text : sized ? arg(2) : arg(1);
    if (t.kind === "text") return text;
    if (t.kind === "block") return keep("<div>") + text + keep("</div>");
    /* Wikisource sets a centered line in a paragraph of its own inside
       the centered block, which the text reader reads as a paragraph
       (release 264 read it so). */
    if (t.kind === "center") return keep('<div class="wst-center"><p>') + text + keep("</p></div>");
    if (t.kind === "right") return keep('<div style="text-align:right">') + text + keep("</div>");
    if (t.kind === "open") return keep("<div>");
    if (t.kind === "opencenter") return keep('<div class="wst-center">');
    if (t.kind === "close") return keep("</div>");
    if (t.kind === "none") return "";
    if (t.kind === "link1") return LINKS_SECOND.has(name) ? arg(2) || arg(1).replace(/#.*$/, "") : arg(1);
  }
  /* An EB1911 template with no arguments that names a contributor
     ({{EB1911 TAs}}) is the article's signature; the import resolves
     these from the download (contributorTemplates). */
  if (/^eb1911 /.test(name) && !pos.length && CONTRIBUTOR_TEMPLATES.has(name)) {
    const [who, ini] = CONTRIBUTOR_TEMPLATES.get(name);
    return " " + keep(`<span style="float:right;"> (<span class="smallcaps"><a title="Author:${esc(who)}">${ini}</a></span>)</span>`);
  }
  stats.unknown[name] = (stats.unknown[name] || 0) + 1;
  return pos.find((x) => x.trim() !== "") || "";
}

/* {{EB1911 TAs}} and the like: { name: [author, initials] }. */
export const CONTRIBUTOR_TEMPLATES = new Map();
export function setContributorTemplates(map) {
  CONTRIBUTOR_TEMPLATES.clear();
  for (const [k, v] of Object.entries(map || {})) CONTRIBUTOR_TEMPLATES.set(norm(k), v);
}
/* The contributor templates among the encyclopedia's own: each is
   {{EB1911 footer initials|Name|Initials}} and nothing more, or a
   redirect to one. */
export function contributorTemplates(templates) {
  const out = {};
  const direct = (text) => {
    const m = /^\s*\{\{\s*EB1911 footer initials\s*\|\s*([^|{}]+?)\s*\|\s*([^|{}]+?)\s*\}\}/i.exec(String(text || ""));
    return m ? [m[1], m[2]] : null;
  };
  for (const [name, text] of Object.entries(templates || {})) {
    let t = text, hops = 0;
    while (/^#redirect/i.test(String(t).trim()) && hops++ < 3) {
      const m = /\[\[\s*Template:([^\]|]+)/i.exec(t);
      t = m ? templates[m[1].trim().replace(/_/g, " ")] : "";
    }
    const d = direct(t);
    if (d) out[name] = d;
  }
  return out;
}

/* Wiki tables, each held as a <table> of its text (left out, and
   counted, by the text reader). */
function tables(s, keep) {
  const lines = s.split("\n");
  const out = [];
  let depth = 0, buf = [];
  const isRow = (l) => /^\s*[|!]/.test(l.replace(/^(?:\u0001\d+\u0002)+/, ""));
  const emit = (rows) => {
    const text = rows.join("\n").replace(/^[:\s]*\{\|.*$/gm, "").replace(/^\s*\|[}\-+].*$/gm, "").replace(/^\s*[|!]/gm, "").replace(/\|\||!!/g, " ").replace(/^[^|\n[]*?\|(?!\|)/gm, "");
    out.push(keep(`<table><tr><td>${esc(plain(text))}</td></tr></table>`));
  };
  /* A table never closed ends at its last row on its page (Wikisource
     closes it there); the lines after it are text again. */
  const closeOpen = () => {
    let k = buf.length - 1;
    while (k > 0 && !isRow(buf[k])) k--;
    const rest = buf.slice(k + 1);
    emit(buf.slice(0, k + 1));
    buf = [];
    depth = 0;
    return rest;
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const t = line.replace(/^(?:[:\s]|\u0001\d+\u0002)+/, "");
    if (depth && /^<span class="pagenum ws-pagenum"/.test(line)) {
      /* The next page goes on with the table when its first line (past
         what a {{nop}} left) is a row. */
      const bare = (l) => l.replace(/^(?:\s|\u0001\d+\u0002)+/, "");
      let j = i + 1;
      while (j < lines.length && !bare(lines[j])) j++;
      if (j >= lines.length || !/^(?:[|!]|\{\|)/.test(bare(lines[j]))) { out.push(...closeOpen()); out.push(line); continue; }
    }
    if (t.startsWith("{|")) { depth++; buf.push(line); continue; }
    /* Rows with no table opened before them (a table that goes on from
       a page whose opening Wikisource keeps in the page's header) are
       a table all the same. */
    if (!depth && /^\|-/.test(t)) { depth = 1; buf.push(line); continue; }
    if (depth) {
      buf.push(line);
      if (t.startsWith("|}")) {
        depth--;
        if (!depth) {
          /* Text after "|}" on its line follows the table. */
          const after = t.slice(2);
          buf[buf.length - 1] = "|}";
          emit(buf);
          buf = [];
          if (after.trim()) out.push(after);
        }
      }
      continue;
    }
    out.push(line);
  }
  if (buf.length) out.push(...closeOpen());
  return out.join("\n");
}

/* [[links]]: a file is a figure, a category nothing, a link its text. */
function links(s, keep) {
  let out = "", i = 0;
  while (i < s.length) {
    const at = s.indexOf("[[", i);
    if (at < 0) { out += s.slice(i); break; }
    let depth = 0, end = -1;
    for (let k = at; k < s.length; k++) {
      if (s.startsWith("[[", k)) { depth++; k++; continue; }
      if (s.startsWith("]]", k)) { depth--; k++; if (!depth) { end = k + 1; break; } }
    }
    if (end < 0) { out += s.slice(i); break; }
    out += s.slice(i, at);
    const inner = s.slice(at + 2, end - 2);
    const bar = inner.indexOf("|");
    const target = (bar < 0 ? inner : inner.slice(0, bar)).trim();
    const label = bar < 0 ? null : inner.slice(bar + 1);
    if (/^(file|image|media)\s*:/i.test(target)) {
      const cap = (label || "").split("|").pop();
      out += keep(`<figure>${esc(plain(links(cap, keep)))}</figure>`);
    } else if (/^category\s*:/i.test(target)) out += "";
    else if (label != null) out += links(label, keep);
    else out += target.replace(/^:/, "").replace(/#.*$/, "") || "";
    i = end;
  }
  return out;
}

/* HTML in the wikitext, as MediaWiki's sanitizer passes it: a tag it
   knows, with only well-formed attributes (an attribute left open, as
   in style="font-size:92%;>, is dropped rather than swallowing the
   text after it); any other tag is text. */
const TAGS = new Set(["span", "div", "br", "p", "center", "small", "big", "sup", "sub", "b", "i", "u", "s", "strike", "del", "ins", "em", "strong", "font", "table", "tr", "td", "th", "caption", "tbody", "thead", "tfoot", "blockquote", "abbr", "code", "tt", "var", "kbd", "samp", "cite", "q", "hr", "ol", "ul", "li", "dl", "dd", "dt", "h1", "h2", "h3", "h4", "h5", "h6", "ruby", "rb", "rt", "rp", "bdi", "bdo", "wbr", "mark", "math", "figure", "pre"]);
function sanitize(s) {
  /* A "<" that opens no tag is text. */
  s = s.replace(/<(?!\/?[a-zA-Z][a-zA-Z0-9]*(?:[^<>]*)>)/g, "&lt;");
  return s.replace(/<(\/?)([a-zA-Z][a-zA-Z0-9]*)([^<>]*?)(\/?)>/g, (m, close, name, attrs, self) => {
    const n = name.toLowerCase();
    if (!TAGS.has(n)) return esc(m);
    if (close) return `</${n}>`;
    const kept = [...attrs.matchAll(/([a-zA-Z][\w-]*)\s*=\s*(?:"([^"<>]*)"|'([^'<>]*)'|([^\s"'<>]+))/g)].map((a) => `${a[1]}="${esc(a[2] ?? a[3] ?? a[4] ?? "")}"`);
    return `<${n}${kept.length ? " " + kept.join(" ") : ""}${self && n !== "br" && n !== "hr" ? "></" + n : ""}>`;
  });
}

/* '' and ''' on one line, as MediaWiki reads them, near enough. */
function quotes(line) {
  if (!line.includes("''")) return line;
  let out = "", b = false, it = false;
  const parts = line.split(/('{2,})/);
  for (const p of parts) {
    if (!/^'{2,}$/.test(p)) { out += p; continue; }
    let n = p.length;
    if (n === 4) { out += "'"; n = 3; }
    else if (n > 5) { out += "'".repeat(n - 5); n = 5; }
    if (n === 2) { out += it ? "</i>" : "<i>"; it = !it; }
    else if (n === 3) { out += b ? "</b>" : "<b>"; b = !b; }
    else if (n === 5) {
      if (it && b) { out += "</i></b>"; it = b = false; }
      else if (it) { out += "</i><b>"; it = false; b = true; }
      else if (b) { out += "</b><i>"; b = false; it = true; }
      else { out += "<b><i>"; b = it = true; }
    }
  }
  if (it) out += "</i>";
  if (b) out += "</b>";
  return out;
}

/* -- an article ------------------------------------------------------ */

/* The article's HTML, in the shape Wikisource's parser writes, from
   its wikitext and the download's pages; or a reason it has none.
   `page(name)` gives a Page: page's wikitext (undefined when Wikisource
   has none), `numbers(volumeIndex)` the volume's printed page numbers.
   Returns { html, scans, missing, quality, header, stats }. */
export function articleHtml(wikitext, page, numbers, title = "") {
  const header = headerOf(wikitext);
  const tags = pagesTags(wikitext, title);
  const stats = { unknown: {} };
  let scans = 0, missing = 0, blank = 0, lowest = 4;
  const pieces = [];
  for (const tag of tags) {
    if (!tag.index) continue;
    tag.index = tag.index.replace(/_/g, " ");
    const list = scansOf(tag);
    const nums = numbers(tag.index);
    list.forEach((n, k) => {
      const name = `Page:${tag.index}/${n}`;
      const raw = page(name);
      scans++;
      if (raw == null) { missing++; lowest = Math.min(lowest, 0); return; }
      const q = qualityOf(raw);
      /* A page Wikisource marks "without text" (level 0) is a blank
         page in print: nothing to bring in, and no mark on the article. */
      if (q === 0) { blank++; return; }
      let body = bodyOf(raw);
      const first = k === 0, last = k === list.length - 1;
      let part;
      if (tag.onlysection) part = lst(body, tag.onlysection, tag.onlysection);
      else if (first && last && (tag.fromsection || tag.tosection)) part = lst(body, tag.fromsection || "", tag.tosection || "");
      else if (first && tag.fromsection) part = lst(body, tag.fromsection, "");
      else if (last && tag.tosection) part = lst(body, "", tag.tosection);
      else part = body;
      if (part == null) part = "";
      lowest = Math.min(lowest, q);
      /* Wikisource trims each page: a paragraph that ends a page is
         closed by {{nop}}, not by blank lines. */
      part = dropSections(part).trim();
      const printed = (nums && nums.get(n)) || 0;
      /* The page's mark ends the line before its text, so a table or a
         heading that opens the page still starts a line. */
      pieces.push(`<span class="pagenum ws-pagenum" data-page-number="${printed}" data-page-name="${esc(name)}" data-page-quality="${q}"></span>\n${part}`);
    });
  }
  /* An article set on its own page, not from the scans. */
  let body;
  if (!tags.length) {
    body = String(wikitext).replace(/^[\s\S]*?\{\{\s*EB1911\b/, "{{EB1911").replace(/\{\{\s*EB1911\b[\s\S]*?\n\}\}/, "").replace(/\[\[Category:[^\]]*\]\]/gi, "");
    lowest = 0;
  } else body = pieces;
  const html = wikiToHtml(body, stats);
  /* The contributor as Wikisource names them under the title: the first
     named, without the years that tell two authors apart. */
  const who = header.contributor || header.author || header.contributor1 || "";
  const by = who ? plain(wikiToHtml(who)).replace(/\s+/g, " ").trim().replace(/\s*\([^)]*\)$/, "") : "";
  const credit = by ? `<span class="contributor-text">by <a title="Author:${esc(by)}">${esc(by)}</a></span>` : "";
  /* Where an article set on its own page was printed, when its page
     says ("<!-- p. 389 -->"). */
  const own = !tags.length ? /<!--\s*pp?\.\s*(\d+)/.exec(String(wikitext)) : null;
  return { html: `${credit}<div class="prp-pages-output">${html}</div>`, body: html, scans, missing, blank, quality: pieces.length ? lowest : 0, header, stats, ownPage: !tags.length, ownPageNumber: own ? Number(own[1]) : 0 };
}

/* The parts of an article Wikisource sets on pages of their own under
   it ("Japan/History", "Gregory (Popes)/Gregory VII"), in the order its
   page lists them, the rest after in title order: [{ title, label }].
   The encyclopedia printed them as one article, so they are read as
   its sections. */
export function partsOf(title, wikitext, subtitles) {
  const prefix = `${title}/`;
  const subs = subtitles.filter((t) => t.startsWith(prefix));
  if (!subs.length) return [];
  const order = [];
  const seen = new Set();
  for (const m of String(wikitext).matchAll(/\[\[\s*(?:1911 Encyclopædia Britannica\/([^\]|#]+)|\/([^\]|#]+?)\/?)\s*(?:\|([^\]]*))?\]\]/g)) {
    const t = m[1] ? m[1].trim() : prefix + m[2].trim();
    if (!subs.includes(t) || seen.has(t)) continue;
    seen.add(t);
    const label = m[3] ? plain(wikiToHtml(m[3])).replace(/\s+/g, " ").trim() : "";
    order.push({ title: t, label: label || t.slice(prefix.length) });
  }
  for (const t of subs.sort()) if (!seen.has(t)) order.push({ title: t, label: t.slice(prefix.length) });
  return order;
}
