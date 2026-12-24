#!/usr/bin/env node
/* Every poem of src/data/poems/ against the book it was cut from, by a
   reading of its own: this file shares nothing with the importer
   (scripts/verse/), so a mistake of the one is not a mistake of both.

     node scripts/check-verse-source.mjs           compare, and say what differs
     node scripts/check-verse-source.mjs --write   and write src/data/poems-held.json

   It needs the books in .cache/poems/ (scripts/fetch-verse.mjs), which
   are not in the repository. On a machine without that folder it says so,
   compares nothing, and passes as skipped. Where the folder is there, a
   poem that differs and is not in poems-held.json fails, and so does a
   book that is missing from it.

   A poem agrees when its words stand in the book in the same order from
   its first to its last, and nothing of the book between them is left
   out but what an edition adds: a number, a page, a note in brackets,
   and the poem's own headings. One that does not is held back, with its
   reason, and is not on the site until its book's rule is mended.

   Some that do not agree are whole all the same: what the book has more
   is an editor's note, a glossary, or a picture's caption. Those a
   reader has judged whole beside their books are in
   src/data/poems-read.json, each with a sum of its words, and pass for
   as long as the words stay the same. */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

const C = ".cache/poems", SRC = "src/data/poems", HELD = "src/data/poems-held.json", READ = "src/data/poems-read.json";
const ENT = { nbsp: " ", mdash: "—", ndash: "–", lsquo: "'", rsquo: "'", ldquo: '"', rdquo: '"', hellip: "…", amp: "&", lt: "<", gt: ">", quot: '"', emsp: " ", ensp: " ", thinsp: " ", shy: "", aelig: "æ", AElig: "Æ", oelig: "œ", OElig: "Œ" };
const accents = { grave: "\u0300", acute: "\u0301", circ: "\u0302", tilde: "\u0303", uml: "\u0308", ring: "\u030a", cedil: "\u0327" };
const decode = (s) => s.replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&(\w+);/g, (m, e) => { if (e in ENT) return ENT[e]; const a = /^(\w)(grave|acute|circ|tilde|uml|ring|cedil)$/.exec(e); return a ? (a[1] + accents[a[2]]).normalize("NFC") : m; });
/* A page as its lines, notes and page numbers left out. */
export function linesOf(src) {
  const pre = /<pre\b/i.test(src);
  return decode(src
    .replace(/\[Footnote[\s\S]{1,1500}?\]|\{[^{}<>]{1,60}\}|\[unavailable image\]|View larger image|<figcaption[\s\S]*?<\/figcaption>/gi, " ")
    .replace(/<head[\s\S]*?<\/head>|<(style|script)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->/gi, "")
    .replace(/<a\b[^>]*(?:epub:type="noteref"|class="[^"]*(?:fnanchor|noteref|pginternal pagenum)[^"]*")[^>]*>[\s\S]*?<\/a>/gi, " ")
    .replace(/<span\b[^>]*class="[^"]*(?:pagenum|pageno|page-num|linenum|lineno|poetry-num)[^"]*"[^>]*>(?:<a\b[^>]*>[^<]*<\/a>|[^<])*<\/span>/gi, " ")
    .replace(/<sup>\W*\d*\W*<\/sup>/gi, "")
    .replace(/<img\b[^>]*alt="(\w)"[^>]*>/gi, "$1")
    .replace(/\s+/g, pre ? (m) => (m.includes("\n") ? "\n" : " ") : " ")
    .replace(/<h[1-6]\b/gi, "\n\u0002\n$&")
    .replace(/<(?:br|hr|\/?p|\/?div|\/?h[1-6]|\/?tr|\/?li|\/?section|\/?article|\/?blockquote|\/?header|\/?hgroup)\b[^>]*>/gi, "\n")
    .replace(/<span\b[^>]*(?:class="[^"]*\bi\d+\b[^"]*")?[^>]*>/gi, (m) => (/\bi\d+\b/.test(m) ? "\n" : ""))
    .replace(/<\/span>\s*<br\/?>/gi, "\n").replace(/<[^>]+>/g, "")).split("\n").map((l) => l.trim()).filter(Boolean);
}
export const words = (s) => s.replace(/\[[^\]]{0,12}\]|\{\d+\}/g, " ").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[’'‘`]/g, "").replace(/æ/g, "ae").replace(/œ/g, "oe").match(/[a-z]+|\d+/g) || [];
const verse = (p) => p.body.map((b) => (typeof b === "string" ? b : b.p || "")).join("\n").replace(/_/g, "");
/* A sum of a poem's words, by which a judgment of it is known. */
export const sumOf = (p) => createHash("sha256").update(words(verse(p)).join(" ")).digest("hex").slice(0, 10);
const NUMBER = /^(\d+[a-z]?|[ivxlc]+)$/;

/* What a poem's words lack or have over, against the book's. */
export function compare(want, own, book) {
  const at = book.index.get(want.slice(0, 4).join(" ")) || [];
  let best = null;
  for (const i of at) { let s = 0; for (let k = 0; k < 40 && k < want.length; k++) if (book.words[i + k] === want[k]) s++; if (!best || s > best[0]) best = [s, i]; }
  if (!best) return { why: "not found in its book" };
  let i = best[1], j = 0; const lost = [], over = [];
  while (j < want.length) {
    if (book.words[i] === want[j]) { i++; j++; continue; }
    let hop = 0;
    for (let d = 1; d < 600 && !hop; d++) if ([0, 1, 2].every((k) => j + k >= want.length || book.words[i + d + k] === want[j + k])) hop = d;
    let skip = 0;
    for (let d = 1; d < 40 && !skip && j + d < want.length; d++) if ([0, 1, 2].every((k) => j + d + k >= want.length || book.words[i + k] === want[j + d + k])) skip = d;
    if (hop && (!skip || hop <= skip)) { lost.push(...book.words.slice(i, i + hop)); i += hop; }
    else if (skip) { over.push(...want.slice(j, j + skip)); j += skip; }
    else { over.push(want[j]); i++; j++; if (over.length > 30) break; }
  }
  const left = lost.filter((w) => !NUMBER.test(w) && !own.has(w));
  if (over.length) return { why: `has words its book does not: ${over.slice(0, 8).join(" ")}` };
  if (left.length) return { why: `leaves out: ${left.slice(0, 8).join(" ")}` };
  return { from: best[1], to: i };
}

if (import.meta.url === `file://${path.resolve(process.argv[1] || "")}`) {
  if (!fs.existsSync(C)) {
    const say = `SKIP  the books are not on this machine (${C}/), so nothing was compared. Fetch them with node scripts/fetch-verse.mjs.`;
    console.log(say);
    process.exit(process.argv.includes("--write") ? 1 : 0);
  }
  const held = {}, ends = {}, sum = {}, read = fs.existsSync(READ) ? JSON.parse(fs.readFileSync(READ, "utf8")) : {}, sums = {}, absent = [];
  const load = (from, ref) => {
    const dir = path.join(C, "se", ref, "src/epub/text");
    const files = from === "se" ? (fs.existsSync(dir) ? fs.readdirSync(dir) : []).filter((f) => !/^(endnotes|toc|colophon|uncopyright)/.test(f)).sort().map((f) => path.join(dir, f)) : ["html", "txt"].map((e) => path.join(C, "pg", `${ref}.${e}`)).filter((f) => fs.existsSync(f)).slice(0, 1);
    if (!files.length) absent.push(`${from} ${ref}`);
    const w = [], heads = [], lines = [];
    for (const f of files) { heads.push(w.length); for (const l of f.endsWith(".txt") ? fs.readFileSync(f, "utf8").split(/\r?\n/) : linesOf(fs.readFileSync(f, "utf8"))) { if (l === "\u0002") heads.push(w.length); else { lines.push(w.length); w.push(...words(l)); } } }
    const index = new Map();
    for (let i = 0; i + 3 < w.length; i++) { const k = w.slice(i, i + 4).join(" "); (index.get(k) || index.set(k, []).get(k)).push(i); }
    return { words: w, index, heads, lines };
  };
  for (const f of fs.readdirSync(SRC)) {
    const b = JSON.parse(fs.readFileSync(path.join(SRC, f), "utf8")), ref = f.replace(/^\w+-|\.json$/g, "");
    if (b.from === "ws") continue;
    const book = load(b.from, ref), s = (sum[b.from] ??= { n: 0, held: 0 });
    const spans = [];
    for (const p of b.poems) {
      s.n++;
      if (read[p.id]) sums[p.id] = sumOf(p);
      const own = new Set(words([p.title, p.sub, p.tune, (p.date || ""), (p.motto || []).join(" "), ...p.body.map((x) => (typeof x === "string" ? "" : `${x.h || ""} ${(x.e || []).join(" ")}`))].filter(Boolean).join(" ")));
      const got = compare(words(verse(p)), own, book);
      if (got.why) { held[p.id] = got.why; s.held++; }
      else spans.push({ ...got, p, own });
    }
    /* A poem that stops too soon agrees as far as it goes. What stands in
       the book between its last word and the next heading, or the next
       poem, should be next to nothing. */
    const stops = [...book.heads, ...spans.map((x) => x.from), book.words.length].sort((a, b) => a - b);
    for (const x of spans) {
      const next = stops.find((n) => n >= x.to), rest = book.words.slice(x.to, next).filter((w) => !NUMBER.test(w) && !x.own.has(w));
      /* A note after a poem is prose, in long lines; lines as short as
         verse are the rest of the poem, or a poem run into it. */
      const more = book.lines.filter((n) => n >= x.to && n < next).length;
      if (rest.length > 14 && more > 2 && (next - x.to) / more < 9.5) { ends[x.p.id] = `goes on: ${rest.slice(0, 14).join(" ")} (${rest.length})`; held[x.p.id] = ends[x.p.id]; s.held++; s.short = (s.short || 0) + 1; }
    }
  }
  const stale = Object.keys(read).filter((id) => sums[id] !== read[id]);
  let passed = 0;
  for (const id of Object.keys(read)) if (held[id] && !stale.includes(id)) { delete held[id]; passed++; }
  console.log(sum);
  console.log(`${passed} that differ were read and found whole${stale.length ? `; judged on other words, so held: ${stale.join(", ")}` : ""}`);
  if (process.argv.includes("--ends")) for (const [k, v] of Object.entries(ends)) console.log(k, "|", v);
  if (absent.length) console.log(`  FAIL  a book is not in ${C}/: ${absent.join(", ")}`);
  else console.log("  PASS  every book the poems were cut from is here");
  if (process.argv.includes("--write")) {
    if (absent.length) process.exit(1);
    fs.writeFileSync(HELD, `{\n${Object.entries(held).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n")}\n}\n`);
  } else {
    const known = fs.existsSync(HELD) ? JSON.parse(fs.readFileSync(HELD, "utf8")) : {};
    const fresh = Object.keys(held).filter((id) => !(id in known)), over = Object.keys(known).filter((id) => !(id in held));
    if (fresh.length) console.log(`  FAIL  ${fresh.length} differ from their books and are not held back: ${fresh.slice(0, 8).map((id) => `${id} (${held[id]})`).join(" | ")}`);
    else console.log(`  PASS  every poem agrees with its book, was read and judged whole, or is one of the ${Object.keys(known).length} held back`);
    if (over.length) console.log(`  FAIL  held back, though each agrees now: ${over.slice(0, 8).join(", ")} (run with --write)`);
    if (absent.length || fresh.length || over.length) process.exit(1);
  }
}
