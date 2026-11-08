/* A Wikipedia article as a text to read and type (the owner's answers of
   7 November 2026; notes/reading-features-plan.md, A4).

   In: one revision's HTML as Wikipedia's parser writes it (Parsoid, from
   /wikipedia-api/<lang>/revision/<id>, lib/wikipedia/api.js). Out: the
   shape a library book has, so the reader and the practice page read it
   as a book: { title, chapters: [{ title, paragraphs: [{ id, text }] }] },
   with the article's id, revision and date, and a record of what was
   left out.

   Run in the browser with its own DOMParser: the document it makes is
   inert (no script runs, no picture or style sheet loads), and nothing
   from it is ever put into the page. Only text comes out.

   What is kept: the paragraphs of the introduction (the first chapter,
   "Introduction"), then of each section (an h2, one chapter each; its
   subsections run on inside it), quotations set apart, and a list
   whose items are each a sentence of eight words or more.

   What goes, and is counted in `left`:
     references      the reference marks [1] and the lists of them
     tables          tables, infoboxes, navigation boxes, sidebars
     pictures        pictures, galleries, maps and their captions
     math            a paragraph with a formula in it, whole
     code            blocks of program code
     lists           lists that are not sentences, and indented lines
     pronunciation   pronunciation guides and "listen" links, and the
                     brackets left empty when they go
     scripts         a gloss in another script in brackets
                     ("Chinese: 毛泽东")
     short           a paragraph of fewer than five words
     sections        whole sections of sources and links (See also,
                     References, External links and their kin), by name
   along with notes for the reader ("For other uses, see"), maintenance
   boxes, and anything Wikipedia marks as not for print.

   What is typed is what Wikipedia wrote: its straight quotation marks,
   its real dashes and its accented names stay, and each is typed with
   its plain key (engine/plain-keys.js). The changes, for a keyboard: an
   ellipsis is three periods; a non-breaking or thin space is a space;
   a superscript or subscript number is the superscript or subscript
   digit ("mc²", "H₂O"), typed with the digit's key.

   Signs no key types (the owner's decision of 8 November 2026): the
   common ones are written out in words (spellOut: "20 °C" is "20
   degrees Celsius", ± "plus or minus", ≈ "approximately"); any other,
   a Greek letter say, stays as written, and the practice page passes
   over it while typing (typeableChar, engine/typing-engine.js
   autoSkip). No paragraph is left out for a sign any more, so the
   reader and the practice page number the same paragraphs.
   CLEAN_VERSION names this way of cleaning: a copy kept on a device
   from an older one is cleaned again when it can be (client.js).

   No imports from the page: scripts/check-wikipedia.mjs runs this in a
   bare browser page against recorded articles. */

import { plainKey, baseLetter } from "../engine/plain-keys.js";

/* Sections dropped by their name, per language: lists of sources and of
   links, which are not prose. */
export const DROP_SECTIONS = {
  en: /^(see also|notes?|footnotes?|references?|citations?|sources?|works cited|bibliography|further reading|external links?|gallery|image gallery|explanatory notes|notes and references|references and notes|references and further reading|sources and further reading|notes and sources|cited sources|general (?:and cited )?(?:sources|references|bibliography)|primary sources|secondary sources|selected bibliography|bibliography and further reading|related pages|links|publications|selected publications|works|selected works|list of works|discography|filmography)$/i,
};

/* The first chapter's name. */
export const LEAD_TITLE = { en: "Introduction" };

const JUNK = [
  "style", "script", "link", "meta", "noscript", "template",
  ".mw-editsection", ".noprint", ".metadata", ".mw-empty-elt", ".navigation-not-searchable",
  ".hatnote", "[role='note']", ".dablink", ".rellink", ".selfref", ".shortdescription",
  ".ambox", ".ombox", ".tmbox", ".cmbox", ".fmbox", ".imbox", ".mbox-small", ".sistersitebox", ".side-box",
  ".portalbox", ".portal", ".authority-control", ".noexcerpt.navbox", "#coordinates", ".geo-inline-hidden",
  ".mw-indicators", "[style*='display:none']", "[style*='display: none']",
];
const TABLES = ["table", ".infobox", ".navbox", ".vertical-navbox", ".navbox-styles", ".sidebar", ".wikitable", ".toc", ".quotebox", ".pullquote", ".mw-collapsible"];
const PICTURES = ["figure", "[typeof~='mw:File']", "[typeof~='mw:File/Thumb']", "[typeof~='mw:File/Frame']", ".thumb", ".gallery", ".mw-gallery-traditional", ".tmulti", ".multiimageinner", "img", "audio", "video", ".mw-kartographer-map"];
const REFERENCES = [".mw-references-wrap", "ol.references", ".reflist", ".refbegin", "[typeof~='mw:Extension/references']"];
const REF_MARKS = ["sup.mw-ref", ".mw-ref", "sup.reference", "[typeof~='mw:Extension/ref']"];
const PRONUNCIATION = [".IPA", ".ext-phonos", "[typeof~='mw:Extension/phonos']", ".haudio", "[title='English pronunciation respelling']", "[title*='pronunciation respelling']", ".respell", "[title='Help:IPA']"];
const MATH = [".mwe-math-element", "math", "[typeof~='mw:Extension/math']"];
const CODE = ["pre", ".mw-highlight", "[typeof~='mw:Extension/syntaxhighlight']"];

/* A mark left where a pronunciation guide was, so its brackets can go
   with it. Not a character any article has. */
const MARK = "";
const SUP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻", "−": "⁻" };
const SUB = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋", "−": "₋" };

const LATIN = /\p{Script=Latin}/u;
const LETTER = /\p{L}/u;

/* Can a plain key type this character (engine/plain-keys.js), on the
   site's keyboards? Printable ASCII; a dash, a curly quote or one of the
   other marks with a plain key; a Latin letter whose accents fold away
   ("é" is typed with "e"). Not a letter of another script, and not a
   sign with no key (°, ß, ø). */
export function typeableChar(ch) {
  const c = ch.charCodeAt(0);
  if (c >= 0x20 && c < 0x7f) return true;
  const k = plainKey(ch);
  if (k.length === 1 && k.charCodeAt(0) >= 0x20 && k.charCodeAt(0) < 0x7f) return true;
  const b = baseLetter(k);
  return b.length === 1 && b.charCodeAt(0) >= 0x20 && b.charCodeAt(0) < 0x7f;
}
export const typeable = (s) => { for (const ch of s) if (!typeableChar(ch)) return false; return true; };

/* The way of cleaning, kept with each copy on a device: 2 since signs
   are written out and no paragraph is dropped for one. */
export const CLEAN_VERSION = 2;

/* Signs written out in words. A unit after the degree sign names the
   scale; a micro sign before a unit is its prefix. Each comes out with a
   space either side, closed up again before punctuation. */
const MICRO = { m: "micrometers", g: "micrograms", s: "microseconds", L: "microliters", l: "microliters", mol: "micromoles", A: "microamperes", V: "microvolts", W: "microwatts", Sv: "microsieverts", Gy: "micrograys" };
const WORDS = [
  [/°\s*C(?![A-Za-z])/g, " degrees Celsius "],
  [/°\s*F(?![A-Za-z])/g, " degrees Fahrenheit "],
  [/°/g, " degrees "],
  [/±/g, " plus or minus "],
  [/∓/g, " minus or plus "],
  [/≈/g, " approximately "],
  [/≤/g, " less than or equal to "],
  [/≥/g, " greater than or equal to "],
  [/≠/g, " not equal to "],
  [/∞/g, " infinity "],
  [/(\d)\s*½/g, "$1 1/2"], [/½/g, "1/2"],
  [/(\d)\s*¼/g, "$1 1/4"], [/¼/g, "1/4"],
  [/(\d)\s*¾/g, "$1 3/4"], [/¾/g, "3/4"],
  [/(\d)\s*⅓/g, "$1 1/3"], [/⅓/g, "1/3"],
  [/(\d)\s*⅔/g, "$1 2/3"], [/⅔/g, "2/3"],
  [/[µμ](mol|Sv|Gy|m|g|s|L|l|A|V|W)(?![A-Za-z])/g, (m, u) => ` ${MICRO[u]} `],
  [/µ(?=[A-Za-z])/g, "micro"],
];
export function spellOut(text) {
  let t = String(text);
  if (!/[°±∓≈≤≥≠∞½¼¾⅓⅔µμ]/.test(t)) return t;
  for (const [re, to] of WORDS) t = t.replace(re, to);
  return t.replace(/ {2,}/g, " ").replace(/ +([,.;:!?)\]])/g, "$1").replace(/([(\[]) +/g, "$1").trim();
}

/* White space and the characters no keyboard needs, as a keyboard
   types them. */
function keyboardText(s) {
  return String(s)
    .replace(/[­​-‍⁠﻿‎‏‪-‮⁦-⁩]/g, "")
    .replace(/[  -   　\t\r\n]/g, " ")
    .replace(/…/g, "...")
    .replace(/ {2,}/g, " ")
    .trim();
}

/* Brackets that held a pronunciation guide, or a gloss in another
   script: the parts of them that did go, and the brackets too when
   nothing is left in them. Counts what went. */
function tidyBrackets(s, left) {
  let out = s;
  for (let pass = 0; pass < 3; pass++) {
    const before = out;
    out = out.replace(/\s?\(([^()]*)\)/g, (whole, inner) => {
      const hasMark = inner.includes(MARK);
      const other = [...inner].some((ch) => LETTER.test(ch) && !LATIN.test(ch));
      if (!hasMark && !other) return whole;
      const parts = inner.split(/[;,]\s*/).filter((part) => {
        const t = part.replace(new RegExp(MARK, "g"), "").trim();
        if (part.includes(MARK)) return false;
        if ([...part].some((ch) => LETTER.test(ch) && !LATIN.test(ch))) { left.scripts++; return false; }
        /* A language's name with its gloss gone ("German:"). */
        if (/^[\p{L} ]{1,30}:?$/u.test(t) && /:\s*$/.test(part.trim())) return false;
        return !!t && /[\p{L}\p{N}]/u.test(t);
      });
      if (hasMark) left.pronunciation++;
      if (!parts.length) return "";
      return " (" + parts.map((p) => p.trim()).join("; ") + ")";
    });
    if (out === before) break;
  }
  return out.replace(new RegExp(MARK, "g"), "").replace(/\s+([,.;:!?])/g, "$1").replace(/ {2,}/g, " ").trim();
}

/* A list item that is a citation, not a sentence. */
const CITATION = /\(\d{4}[a-z]?\)\.|\bpp?\. ?\d|\bVol\. ?\d|\bISBN\b|\bdoi\b|\(eds?\.\)|\bRetrieved\b|\bArchived\b/;
const words = (s) => (String(s).match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || []).length;

function emptyLeft() {
  return { references: 0, tables: 0, pictures: 0, math: 0, code: 0, lists: 0, pronunciation: 0, scripts: 0, short: 0, sections: [] };
}

function removeAll(root, selectors) {
  let n = 0;
  for (const el of root.querySelectorAll(selectors.join(","))) {
    if (el.isConnected) { el.remove(); n++; }
  }
  return n;
}

/* The heading of a section: its first h2 to h6, inside a Parsoid
   section or a heading wrapper. */
function headingOf(section) {
  for (const child of section.children) {
    if (/^H[2-6]$/.test(child.tagName)) return child;
    if (child.classList && child.classList.contains("mw-heading")) {
      const h = child.querySelector("h2, h3, h4, h5, h6");
      if (h) return h;
    }
  }
  return null;
}

/* A formula as a keyboard types it, when it is simple: letters, digits,
   brackets and + − = < >, with digits raised or lowered ("a² + b² =
   c²", "H₂O"), from its TeX. Anything more (a fraction, a root, a Greek
   letter) is null, and its paragraph is left out. */
const TEX_KEEP = /[A-Za-z0-9+\-=<>()[\],./|!' ]/;
const TEX_CMD = { times: "×", ldots: "...", dots: "...", ",": " ", ";": " ", ":": " ", " ": " ", "!": "", quad: " ", qquad: " ", left: "", right: "", mathrm: "", text: "", textrm: "", operatorname: "", mathit: "", "%": "%", prime: "′" };
export function texText(tex) {
  let t = String(tex || "").trim();
  let m;
  while ((m = /^\{\\(?:displaystyle|textstyle|scriptstyle)\s*([\s\S]*)\}$/.exec(t))) t = m[1].trim();
  t = t.replace(/\\(?:displaystyle|textstyle)\s*/g, "");
  let i = 0;
  const group = () => {
    if (t[i] === "{") {
      let depth = 1, j = i + 1;
      while (j < t.length && depth) { if (t[j] === "{") depth++; else if (t[j] === "}") depth--; j++; }
      if (depth) return null;
      const inner = t.slice(i + 1, j - 1);
      i = j;
      return inner;
    }
    if (t[i] === "\\") { const c = /^\\([A-Za-z]+|.)/.exec(t.slice(i)); if (!c) return null; i += c[0].length; return c[0]; }
    return i < t.length ? t[i++] : null;
  };
  let out = "";
  while (i < t.length) {
    const ch = t[i];
    if (ch === "\\") {
      const c = /^\\([A-Za-z]+|.)/.exec(t.slice(i));
      /* A fraction of two simple parts, written with a slash: "1/2". */
      if (c && /^[dt]?frac$/.test(c[1])) {
        i += c[0].length;
        const a = group(), b = a == null ? null : group();
        const na = a == null ? null : texText(a), nb = b == null ? null : texText(b);
        if (na == null || nb == null) return null;
        const wrap = (x) => (/^[A-Za-z0-9]+$/.test(x) ? x : `(${x})`);
        out += `${wrap(na)}/${wrap(nb)}`;
        continue;
      }
      if (!c || !(c[1] in TEX_CMD)) return null;
      out += TEX_CMD[c[1]];
      i += c[0].length;
      continue;
    }
    if (ch === "^" || ch === "_") {
      i++;
      const g = group();
      if (g == null) return null;
      const inner = texText(g);
      if (inner == null) return null;
      const map = ch === "^" ? SUP : SUB;
      if (inner === "′" || inner === "′′") { out += inner; continue; }
      const raised = [...inner.replace(/ /g, "")].map((x) => map[x === "−" ? "−" : x]);
      if (!raised.length || raised.some((x) => !x)) return null;
      out += raised.join("");
      continue;
    }
    if (ch === "{" || ch === "}") { i++; continue; }
    if (!TEX_KEEP.test(ch)) return null;
    out += ch;
    i++;
  }
  out = out.replace(/\s+/g, " ").trim()
    .replace(/\s*([=+<>])\s*/g, " $1 ")
    .replace(/(^|[\s(=<>+])-\s*/g, "$1−")
    .replace(/([^\s(=<>+−])\s*-\s*/g, "$1 − ")
    .replace(/\s+/g, " ").replace(/\( /g, "(").replace(/ \)/g, ")").trim();
  return out || null;
}

/* One block of prose as typed text, or null when it is not one. */
function paragraphText(el, left) {
  const why = (r, t) => { if (left._why) left._why.push([r, t]); return null; };
  /* A simple formula becomes its text; a paragraph with any other goes. */
  for (const box of el.querySelectorAll(".mwe-math-element, math")) {
    if (!box.isConnected) continue;
    const math = box.tagName.toLowerCase() === "math" ? box : box.querySelector("math");
    const ann = math && math.querySelector("annotation[encoding='application/x-tex']");
    let tex = (math && math.getAttribute("alttext")) || (ann && ann.textContent) || "";
    /* Parsoid keeps the TeX in the formula's data-mw. */
    if (!tex) {
      for (const n of [box, math]) {
        if (!n || tex) continue;
        try { const d = JSON.parse(n.getAttribute("data-mw") || "null"); tex = (d && d.body && d.body.extsrc) || ""; } catch { tex = ""; }
      }
    }
    const text = texText(tex);
    if (text == null) { left.math++; return why("math", tex.slice(0, 120) + " | " + el.textContent.slice(0, 200)); }
    box.replaceWith(el.ownerDocument.createTextNode(text));
  }
  for (const m of el.querySelectorAll(PRONUNCIATION.join(","))) m.replaceWith(el.ownerDocument.createTextNode(MARK));
  for (const s of el.querySelectorAll("sup, sub")) {
    const t = s.textContent.trim();
    const map = s.tagName === "SUP" ? SUP : SUB;
    if (t && [...t].every((ch) => map[ch])) s.replaceWith(el.ownerDocument.createTextNode([...t].map((ch) => map[ch]).join("")));
  }
  for (const br of el.querySelectorAll("br")) br.replaceWith(el.ownerDocument.createTextNode(" "));
  let text = keyboardText(el.textContent || "");
  text = tidyBrackets(text, left);
  text = text.replace(/\s*\[(?:citation needed|clarification needed|when\?|who\?|according to whom\?|by whom\?|\d+)\]/gi, "");
  if (!text) return null;
  if (words(text) < 5) { left.short++; return why("short", text); }
  /* Signs written out; any other stays and is passed over in typing. */
  return spellOut(text);
}

/* An article from one revision's HTML. `parse` is the browser's
   DOMParser (or anything with its parseFromString). */
export function cleanArticle(html, { lang = "en", parse, why = false } = {}) {
  const P = parse || (typeof DOMParser !== "undefined" ? new DOMParser() : null);
  if (!P) throw new Error("No DOMParser here.");
  const doc = P.parseFromString(String(html || ""), "text/html");
  const meta = (prop) => {
    const m = doc.querySelector(`meta[property="${prop}"]`);
    return m ? m.getAttribute("content") : null;
  };
  const about = doc.documentElement.getAttribute("about") || "";
  const revM = /\/revision\/(\d+)/.exec(about);
  const left = emptyLeft();
  /* With `why`, the paragraphs left out and the reason, for the gate. */
  if (why) left._why = [];
  const body = doc.body;

  left.references += removeAll(body, REF_MARKS);
  removeAll(body, REFERENCES);
  removeAll(body, JUNK);
  left.tables += removeAll(body, TABLES);
  left.pictures += removeAll(body, PICTURES);
  left.code += removeAll(body, CODE);

  const drop = DROP_SECTIONS[lang] || DROP_SECTIONS.en;
  const chapters = [];
  let cur = null;
  const start = (title) => { cur = { title, paragraphs: [] }; chapters.push(cur); };
  const push = (text) => { if (text) cur.paragraphs.push({ id: `p${cur.paragraphs.length}`, text }); };

  const walk = (node, depth) => {
    for (const child of [...node.children]) {
      const tag = child.tagName;
      if (tag === "SECTION") {
        const h = headingOf(child);
        const level = h ? Number(h.tagName[1]) : 0;
        const name = h ? keyboardText(h.textContent || "") : "";
        if (name && drop.test(name.replace(/[.:]$/, ""))) { left.sections.push(name); continue; }
        if (level === 2) {
          start(name || `Section ${chapters.length}`);
          walk(child, depth + 1);
        } else {
          if (!cur) start(LEAD_TITLE[lang] || LEAD_TITLE.en);
          walk(child, depth + 1);
        }
        continue;
      }
      if (!cur) start(LEAD_TITLE[lang] || LEAD_TITLE.en);
      if (/^H[1-6]$/.test(tag) || (child.classList && child.classList.contains("mw-heading"))) continue;
      if (tag === "P") { push(paragraphText(child, left)); continue; }
      if (tag === "BLOCKQUOTE") {
        const ps = child.querySelectorAll("p");
        if (ps.length) for (const p of ps) push(paragraphText(p, left));
        else push(paragraphText(child, left));
        continue;
      }
      if (tag === "UL" || tag === "OL") {
        const items = [...child.children].filter((li) => li.tagName === "LI");
        const texts = items.map((li) => {
          const c = li.cloneNode(true);
          for (const sub of c.querySelectorAll("ul, ol, dl")) sub.remove();
          const t = keyboardText(c.textContent || "");
          return words(t) >= 8 && /[.!?]["'”’)]*$/.test(t) && !CITATION.test(t) ? c : null;
        });
        if (items.length && texts.every(Boolean)) {
          for (const c of texts) push(paragraphText(c, left));
        } else left.lists++;
        continue;
      }
      if (tag === "DL") { left.lists++; continue; }
      if (tag === "DIV" || tag === "SPAN" && child.querySelector("p")) { walk(child, depth); continue; }
    }
  };
  walk(body, 0);

  const kept = chapters.filter((c) => c.paragraphs.length);
  const title = keyboardText((doc.querySelector("title") || {}).textContent || "");
  let chars = 0, wordCount = 0;
  for (const c of kept) for (const p of c.paragraphs) { chars += p.text.length; wordCount += words(p.text); }
  return {
    lang,
    id: Number(meta("mw:pageId")) || null,
    rev: revM ? Number(revM[1]) : null,
    title,
    modified: meta("dc:modified"),
    chapters: kept,
    chars,
    words: wordCount,
    left,
    clean: CLEAN_VERSION,
  };
}

/* What the attribution line says was left out, from what was: kinds in
   the order a reader would miss them. */
export function leftOutKinds(left) {
  const l = left || {};
  const out = [];
  if (l.references) out.push("references");
  if (l.tables) out.push("tables");
  if (l.pictures) out.push("pictures");
  if (l.lists) out.push("lists");
  if (l.math) out.push("math");
  if (l.code) out.push("code");
  if (l.pronunciation) out.push("pronunciation guides");
  if (l.scripts) out.push("text a plain key cannot type");
  if (l.short) out.push("lines of a few words");
  return out;
}
