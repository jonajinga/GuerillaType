// Turns a Project Gutenberg page or text into plain lines. Their books were
// made by many hands over fifty years, so verse is marked in a dozen ways: spans, divisions, paragraphs with breaks,
// or text set with spaces. Whatever the way, a line here is { t, i, gap, h }: its words with _italics_, its indent in
// steps, how many blank lines stand before it, and its heading level (0 for none).
import { parseXml, textOf } from "./xml.mjs";

const ENT = /** @type {Record<string,string>} */ ({ nbsp: "\u00a0", mdash: "—", ndash: "–", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", hellip: "…", emsp: "\u2003", ensp: "\u2002", thinsp: "\u2009", shy: "", pound: "£", deg: "°", sect: "§", dagger: "†", middot: "·", copy: "©", zwnj: "", frac12: "½", oelig: "œ", OElig: "Œ" });
const LAT = "Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave Uacute Ucirc Uuml Yacute THORN szlig agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml igrave iacute icirc iuml eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute thorn yuml".split(" ");
LAT.forEach((n, i) => { ENT[n] = String.fromCharCode(192 + i); });

const VOID = "br|hr|img|meta|link|col|input|wbr|area|base";
const BLOCK = /^(p|div|h[1-6]|pre|blockquote|section|article|table|tr|li|ul|ol|dl|dd|dt|center|figure|figcaption|body)$/;
const NOTE = /footnote|fnanchor|pagenum|page-?no|page_number|pageno|^pb$|linenum|lineno|poetry-?num|transnote|\bln\b|illus|caption|figcenter|figleft|figright|sidenote|^toc$|contents|noprint/i;

/** The body between Project Gutenberg's own header and footer. */
const trim = (/** @type {string} */ html) => html
  // A page's number set in the middle of verse kept as it was typed.
  .replace(/<span class="pagenum">[^<]*<\/span>/gi, "")
  // Text turned into a page line by line: every line in a box of its own, with a break between.
  .replace(/<div class="pg_body_wrapper">\s*(<br\s*\/?>)\s*<\/div>/g, "$1").replace(/<div class="pg_body_wrapper">([^<]*)<\/div>/g, "$1")
  .replace(/<section class="pg-boilerplate[\s\S]*?<\/section>/g, "").replace(/<(style|script|head)\b[\s\S]*?<\/\1>/gi, "")
  .replace(new RegExp(`<(${VOID})\\b([^>]*?)\\s*/?>`, "gi"), "<$1$2/>").replace(/\s(\w+)=([^\s"'>]+)(?=[\s>/])/g, " $1=\"$2\"")
  .replace(/&(\w+);/g, (m, e) => ENT[e] ?? m);

const width = (/** @type {string} */ s) => { let w = 0; for (const c of /^[\s\u00a0]*/.exec(s)?.[0] || "") w += c === "\u2003" ? 2 : 1; return w; };

/** @returns {{ t: string, i: number, gap: number, h: number }[]} */
export function htmlLines(/** @type {string} */ src, /** @type {any} */ o = {}) {
  const doc = parseXml(trim(src));
  /** @type {any[]} */
  const out = [];
  let buf = "", ind = 0, gap = 0, h = 0, boxed = false;   // boxed: a line in a box of its own just ended, so the break after it is only its end
  // Two breaks together part the stanzas, except in the books that set every line apart with two.
  const brs = (src.match(/<br\b/gi) || []).length, pairs = (src.match(/<br\s*\/?>\s*(?=<br\b)/gi) || []).length;
  const parts = o.brgap === undefined && pairs > 2 && pairs < brs * 0.42;
  const flush = () => {
    const raw = buf.replace(/[\n\r\t]+/g, " ");
    const t = raw.replace(/[\s\u00a0]+/g, " ").trim();
    if (t && t !== "_" && t !== "__") { out.push({ t, i: ind + Math.round(width(raw.replace(/^ +/, "")) / 2), gap, h }); gap = 0; }
    buf = ""; ind = 0;
  };
  const em = (/** @type {string|undefined} */ style) => { const m = /(?:margin-left|padding-left|text-indent)\s*:\s*([\d.]+)(em|%|px)/.exec(style || ""); return m ? Math.round(Number(m[1]) / (m[2] === "em" ? 1 : m[2] === "%" ? 3 : 14)) : 0; };
  // A stanza whose lines are divisions or paragraphs of their own, with no class that says so.
  const leaf = (/** @type {any} */ k) => (k.tag === "div" || k.tag === "p") && !all2(k, "br") && !all2(k, "p") && !all2(k, "div");
  const go = (/** @type {any} */ n) => {
    const each = /stanza|poem|poetry|verse|linegroup/.test(n.attrs?.class || "") && n.kids.filter((/** @type {any} */ k) => typeof k !== "string" && leaf(k) && textOf(k).trim()).length > 1;
    for (const k of n.kids) {
      if (typeof k === "string") { buf += k; continue; }
      const c = k.attrs.class || "", id = k.attrs.id || "";
      if (k.tag === "br") { const empty = !buf.replace(/[\s\u00a0]/g, ""); flush(); if (empty && boxed) { boxed = false; continue; } boxed = false; if (empty && out.length) gap = parts ? Math.max(gap, h ? 0 : 1) : gap + (o.brgap || 0); continue; }
      if (k.tag === "hr") { flush(); gap = Math.max(gap, 3); continue; }
      if (k.tag === "img" || k.tag === "svg") { if (o.imgGap) { flush(); gap = Math.max(gap, o.imgGap); } const alt = k.attrs.alt || ""; if (/drop|dcap|cap/i.test(c) && alt.length < 3) buf += alt; continue; }
      if (c.split(/\s+/).some((/** @type {string} */ x) => NOTE.test(x)) && !(o.keep && o.keep.test(c))) continue;
      if (k.tag === "a" && (/^#?(fn|foot|note|f\d|ftn|n\d)/i.test((k.attrs.href || "").replace(/^[^#]*#/, "")) && /^[\[(]?[\d*†‡A-Za-z]{1,4}[\])]?$/.test(textOf(k).trim()))) continue;
      if (k.tag === "sup" && /^\W*\d*\W*$/.test(textOf(k))) continue;
      if (o.drop && (o.drop.test(c) || (id && o.drop.test(`#${id}`)))) continue;
      const verse = /^(span|div|p)$/.test(k.tag) && /\b(?:i|in|indent|ind|sub|v|q|l|m)-?(\d{1,2})\b/.exec(c);
      const line = k.tag === "span" && (/\bi\d+\b|\bverse\b|\bline\b/.test(c) || /display\s*:\s*block/.test(k.attrs.style || ""));
      if (line) { flush(); ind = verse ? Number(verse[1]) : 0; if (o.scale) ind = Math.round(ind / o.scale); const keep = ind; go(k); ind = keep; flush(); boxed = true; continue; }
      if (BLOCK.test(k.tag)) {
        flush(); boxed = false;
        const lv = /^h([1-6])$/.exec(k.tag), was = h;
        const one = /\b(verse|line|i\d+|indent\d+|cg\w*|poem-?line|v\d)\b/.test(c) && k.tag !== "pre" && !/poem\b|stanza|poetry/.test(c) || (each && leaf(k));
        // An empty line of verse, or an empty row where each line is a row, parts the stanzas too.
        const blank = (one || k.tag === "tr") && !textOf(k).replace(/[\s\u00a0]/g, "") && !all2(k, "img");
        if (blank && out.length) gap = Math.max(gap, 1);
        if (!one) gap = Math.max(gap, k.tag === "tr" ? 0 : 1);
        const top = /margin-top\s*:\s*(\d+)em/.exec(k.attrs.style || ""); if (top) gap = Math.max(gap, Number(top[1]));
        if (o.big && o.big.test(c)) gap = Math.max(gap, 4);
        if (lv) h = Number(lv[1]); else if (o.heads) { const x = o.heads.find((/** @type {any} */ y) => y[0].test(c)); if (x) h = x[1]; }
        if (k.tag === "pre" || (k.kids.length === 1 && typeof k.kids[0] === "string" && /\n.*\n/.test(k.kids[0]) && k.tag === "pre")) {
          for (const l of textOf(k).split(/\r?\n/)) { if (!l.trim()) { gap = Math.max(gap, gap + 1); continue; } const t = l.replace(/[\s\u00a0]+/g, " ").trim(); out.push({ t, i: Math.round(width(l) / 2), gap, h }); gap = 0; }
        } else {
          ind = verse ? (o.scale ? Math.round(Number(verse[1]) / o.scale) : Number(verse[1])) : k.tag === "p" || k.tag === "div" ? (one ? em(k.attrs.style) : 0) : 0;
          const keep = ind; go(k); if (one) ind = keep; flush();
        }
        if (!one && k.tag !== "tr") gap = Math.max(gap, 1);
        h = was;
        continue;
      }
      if (/^(i|em)$/.test(k.tag) || (k.tag === "span" && /ital/i.test(c))) {
        const s = textOf(k);
        if (s.trim() && !all2(k, "br") && s.length < 400) { buf += /^\s*/.exec(s)?.[0] + "_" + s.trim().replace(/\s+/g, " ") + "_" + /\s*$/.exec(s)?.[0]; continue; }
      }
      if (k.tag === "span" && ind === 0 && !buf.trim()) { const e = em(k.attrs.style) || (verse ? Number(verse[1]) : 0); if (e) ind = o.scale ? Math.round(e / o.scale) : e; }
      go(k);
    }
  };
  go(doc); flush();
  return out;
}
const all2 = (/** @type {any} */ n, /** @type {string} */ tag) => n.kids.some((/** @type {any} */ k) => typeof k !== "string" && (k.tag === tag || all2(k, tag)));

/** The same from a plain text file. */
export function textLines(/** @type {string} */ src) {
  const a = src.search(/\*\*\* ?START OF (THE|THIS) PROJECT[^\n]*\n/), b = src.search(/\*\*\* ?END OF (THE|THIS) PROJECT/);
  // Pictures and footnotes stand in brackets; the lines they took stay blank, so the gaps are as they were.
  const body = src.slice(a < 0 ? 0 : src.indexOf("\n", a) + 1, b < 0 ? undefined : b).replace(/\[(Illustration|Footnote|Transcriber|Sidenote|Music)[^\]]*(\[[^\]]*\][^\]]*)*\]/gi, (m, k) => (/^(foot|side|trans)/i.test(k) ? "\u0001" : "")).replace(/=(?=\S)|(?<=\S)=/g, "");
  const out = [];
  /** @type {any[]} */
  const kept = [];
  let gap = 3, least = -1;   // least: the gap before a note, when one stood in it
  for (const l of body.split(/\r?\n/)) {
    /* A note under a page falls where the page ended, often inside a poem
       and at times inside a stanza. The space is as wide as the wider of
       its two sides, not both together. */
    if (l.includes("\u0001")) { least = Math.max(least, gap); gap = 0; if (!l.replace(/\u0001/g, "").trim()) continue; }
    if (!l.trim()) { gap++; continue; }
    if (least >= 0) { gap = Math.max(least, gap); least = -1; kept.push(out.length); }
    out.push({ t: l.replace(/\s+/g, " ").trim(), i: Math.round((l.length - l.trimStart().length) / 2), gap, h: 0 });
    gap = 0;
  }
  /* Where a note parted a stanza, its two pieces make one of the size of
     the stanzas beside it. */
  const runs = (/** @type {number} */ n, /** @type {number} */ way) => { let k = n; while (out[k + way] && !out[way > 0 ? k + 1 : k].gap) k += way; return k; };
  for (const n of kept) if (out[n] && n && out[n].gap && out[n].gap < 3) {
    const a = runs(n - 1, -1), b = runs(n, 1), whole = b - a + 1, near = [];
    if (a > 0) near.push(a - runs(a - 1, -1)); if (out[b + 1]) near.push(runs(b + 1, 1) - b);
    if (near.length && near.every((x) => x === whole) && whole > n - a) out[n].gap = 0;
  }
  return out;
}
