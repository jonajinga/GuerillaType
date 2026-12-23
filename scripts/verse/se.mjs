// Reads the poems out of a Standard Ebooks source repository. Their XHTML
// marks each poem, stanza, line and indent, so nothing is guessed: a poem is an element typed as one.
//
// A poem here is { title, sub?, body }. body holds stanzas, each an array of lines; a line is text with a tab for
// each step of its indent and _underscores_ around italics. Anything that is not a stanza is an object:
// { h } a number or heading inside the poem, { e } an epigraph's or dedication's lines, { p } a paragraph of prose.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parseXml, textOf, all } from "./xml.mjs";

const squash = (/** @type {string} */ s) => s.replace(/[\u2060\ufeff]/g, "").replace(/[ \n\t\r\u2002-\u200a]+/g, " ").trim();
const types = (/** @type {any} */ n) => (n.attrs["epub:type"] || "").split(/\s+/);
const kids = (/** @type {any} */ n) => n.kids.filter((/** @type {any} */ k) => typeof k !== "string");
const indentOf = (/** @type {any} */ n) => { const m = /\bi(\d+)\b/.exec(n.attrs.class || ""); return m ? Math.min(12, Number(m[1])) : 0; };

/** An element's words with _italics_, without note marks. */
export function inline(/** @type {any} */ n) {
  if (typeof n === "string") return n;
  if (types(n).includes("noteref")) return "";
  const s = n.kids.map(inline).join("");
  return (n.tag === "i" || n.tag === "em") && s.trim() ? `${/^\s*/.exec(s)?.[0]}_${s.trim().replace(/_/g, "")}_${/\s*$/.exec(s)?.[0]}` : s;
}

/** One paragraph: verse when its lines are spans, otherwise prose. */
function para(/** @type {any} */ p) {
  /** @type {string[]} */
  const lines = [];
  // A refrain or a speech is lines within a quotation, or within italics.
  const take = (/** @type {any} */ n, /** @type {boolean} */ it) => { for (const k of kids(n)) if (k.tag === "span") { const t = squash(inline(k)); lines.push("\t".repeat(indentOf(k)) + (it && t ? `_${t.replace(/_/g, "")}_` : t)); } else if (kids(k).some((/** @type {any} */ x) => x.tag === "span")) take(k, it || k.tag === "i" || k.tag === "em"); };
  take(p, false);
  if (lines.length && !p.kids.some((/** @type {any} */ k) => typeof k === "string" && k.trim())) return lines.filter((l) => l.trim());
  const t = squash(inline(p));
  return t ? { p: t } : null;
}

const HEAD = /^h[1-6]$/;
function headText(/** @type {any} */ n) {
  if (HEAD.test(n.tag) || n.tag === "p") return [squash(inline(n)).replace(/_/g, "")];
  return kids(n).filter((/** @type {any} */ k) => HEAD.test(k.tag) || k.tag === "p" || k.tag === "hgroup").flatMap(headText);
}

function walk(/** @type {any} */ n, /** @type {any[]} */ out, /** @type {{ title: string[] }} */ at, /** @type {boolean} */ top) {
  for (const k of kids(n)) {
    const t = types(k);
    if (HEAD.test(k.tag) || k.tag === "hgroup") {
      const h = headText(k).filter(Boolean);
      if (top && !at.title.length && !out.length) at.title.push(...h); else out.push({ h: h.join(" · ") });
    } else if (k.tag === "header") {
      const h = kids(k).filter((/** @type {any} */ x) => HEAD.test(x.tag) || x.tag === "hgroup").flatMap(headText).filter(Boolean);
      if (top && !at.title.length && !out.length) at.title.push(...h); else if (h.length) out.push({ h: h.join(" · ") });
      for (const x of kids(k)) if (!HEAD.test(x.tag) && x.tag !== "hgroup") { const b = /** @type {any[]} */ ([]); walk({ kids: [x] }, b, { title: ["-"] }, false); epi(b, out); }
    } else if (t.includes("epigraph") || t.includes("dedication") || k.tag === "footer" || k.tag === "cite") {
      const b = /** @type {any[]} */ ([]); walk(k.tag === "cite" ? { kids: [{ ...k, tag: "p" }] } : k, b, { title: ["-"] }, false); epi(b, out);
    } else if (k.tag === "p") { const p = para(k); if (p) out.push(p); }
    else if (k.tag === "hr") out.push({ h: "" });
    else walk(k, out, at, false);
  }
}
const epi = (/** @type {any[]} */ from, /** @type {any[]} */ out) => { const lines = from.flatMap((x) => (Array.isArray(x) ? x : [x.p || x.h || x.e?.join(" ")])).filter(Boolean); if (lines.length) out.push({ e: lines }); };

const SKIP = /^(titlepage|imprint|colophon|uncopyright|endnotes|halftitlepage|introduction|preface|loi|acknowledgments|foreword|dedication)\.xhtml$/;
const isPoem = (/** @type {any} */ n) => types(n).some((t) => /^z3998:(poem|song|hymn|verse)$/.test(t)) && /^(article|section|body)$/.test(n.tag);

/** Every poem in one repository, in the book's order. */
export function sePoems(/** @type {string} */ dir) {
  const root = join(dir, "src", "epub");
  const opf = readFileSync(join(root, "content.opf"), "utf8");
  const files = [...opf.matchAll(/<itemref idref="([^"]+)"/g)].map((m) => m[1]).filter((f) => !SKIP.test(f) && readdirSync(join(root, "text")).includes(f));
  const poems = [];
  for (const f of files) {
    const doc = parseXml(readFileSync(join(root, "text", f), "utf8"));
    const body = all(doc, (n) => n.tag === "body")[0];
    /** @type {any[]} */
    const found = [];
    const seek = (/** @type {any} */ n, /** @type {string[]} */ over) => {
      for (const k of kids(n)) {
        // A poem that holds numbered parts is one poem; a group of three or more with names of their own is a chapter.
        const own = all(k, (x) => x !== k && isPoem(x)).filter((x) => { const h = kids(x).find((/** @type {any} */ y) => HEAD.test(y.tag) || y.tag === "hgroup" || y.tag === "header"); return h && !/^([ivxlc]+|\d+|part .*|book .*|canto .*)\.?$/i.test(headText(h)[0] || ""); });
        if (isPoem(k) && own.length < 3) found.push([k, over]);
        else if (isPoem(k)) { const h = kids(k).find((/** @type {any} */ x) => HEAD.test(x.tag) || x.tag === "hgroup" || x.tag === "header"); seek(k, h ? [...over, headText(h)[0]] : over); }
        else if (k.tag === "section" || k.tag === "article") {
          const h = kids(k).find((/** @type {any} */ x) => HEAD.test(x.tag) || x.tag === "hgroup" || x.tag === "header");
          seek(k, h ? [...over, headText(h)[0]] : over);
        }
      }
    };
    seek(body, []);
    if (!found.length) { const s = kids(body).find((/** @type {any} */ k) => k.tag === "section" || k.tag === "article"); if (s) found.push([s, []]); }
    for (const [n, over] of found) {
      const at = { title: /** @type {string[]} */ ([]) }, out = /** @type {any[]} */ ([]);
      walk(n, out, at, true);
      if (out.some((x) => Array.isArray(x) || x.p)) poems.push({ title: at.title[0] || (found.length === 1 ? squash(textOf(all(doc, (x) => x.tag === "title")[0] || { kids: [] })) : ""), sub: at.title.slice(1).join(" · "), body: out, words: squash(textOf(n)).split(" ").length, over });
    }
  }
  return poems;
}
