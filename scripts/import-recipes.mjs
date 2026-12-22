#!/usr/bin/env node
/* Recipes (release 263; plans/modes.md, item 5): the recipes of Fannie
   Merritt Farmer's The Boston Cooking-School Cook Book, first printed in
   1896, from Project Gutenberg's text of the revised edition (Little,
   Brown, and Company, Boston, 1910; ebook 65061), kept whole in
   src/content/recipes/. Printed in 1910, so in the public domain in the
   United States (notes/recipes.md).

   A recipe is one test: its title, its ingredients one to a line, with
   their figures, fractions and measures, and its method, each paragraph
   as the book prints it. Only a recipe with both is taken: the book's
   short notes that say "Follow recipe for ..." have no ingredients, and
   the chapters of menus and of household hints none at all.

   The words are the book's. What changes is how they are set, not what
   they say:
     - a line the book wraps is one line again, and runs of spaces are one;
     - Gutenberg's marks for italics (_word_) and bold (=word=) go;
     - a printed fraction is written as a keyboard types it, with a slash,
       as the site writes one everywhere a text is typed (wikipedia/
       clean.js; plain-keys.js keeps one key for one character, so one
       glyph is never three keys): ½ is 1/2, and 1½ is 1 1/2.
   A recipe with a character no key types once that is done (a degree
   sign, a table's rules) is left out, and counted in the report.

   Written to src/data/recipes/: index.json, the source and the chapters
   with their counts, and <n>.json, chapter n's recipes, which the
   practice page fetches for Recipes mode (puzzles/kinds.js) and the
   build reads for /recipes/ (src/_data/recipes.js). One file a chapter,
   so a test fetches only its own chapter, and the site gains a few dozen
   files, not a page a recipe (scripts/check-standard-ebooks.mjs,
   FILE_BUDGET). scripts/check-recipes.mjs holds every recipe to the
   rules above.

     node scripts/import-recipes.mjs           writes src/data/recipes/
     node scripts/import-recipes.mjs --check   fails if they are stale */

import fs from "node:fs";
import path from "node:path";
import { keyFor } from "../src/assets/js/engine/plain-keys.js";

export const SOURCE_FILE = "src/content/recipes/boston-cooking-school-cook-book.txt";
export const OUT_DIR = "src/data/recipes";
export const SOURCE = {
  title: "The Boston Cooking-School Cook Book",
  by: "Fannie Merritt Farmer",
  first: 1896,
  printed: "revised edition, Little, Brown, and Company, Boston, 1910",
  rights: "Printed in 1910, so in the public domain in the United States.",
  host: "Project Gutenberg",
  url: "https://www.gutenberg.org/ebooks/65061",
};

const ROMAN = { I: 1, V: 5, X: 10, L: 50, C: 100 };
const fromRoman = (s) => [...s].reduce((n, c, i, a) => (ROMAN[c] < (ROMAN[a[i + 1]] || 0) ? n - ROMAN[c] : n + ROMAN[c]), 0);

/* The printed fractions, and how a keyboard types each. */
export const FRACTIONS = { "½": "1/2", "¼": "1/4", "¾": "3/4", "⅓": "1/3", "⅔": "2/3", "⅛": "1/8", "⅜": "3/8", "⅝": "5/8", "⅞": "7/8", "⅕": "1/5", "⅖": "2/5", "⅗": "3/5", "⅘": "4/5", "⅙": "1/6", "⅚": "5/6" };
const FRACTION = new RegExp(`(\\d?)([${Object.keys(FRACTIONS).join("")}])`, "g");

/* A line of the book as it is typed: fractions with a slash, no marks
   for italics or bold, one space between words. */
export function typedLine(s) {
  return String(s)
    .replace(FRACTION, (m, d, f) => `${d ? `${d} ` : ""}${FRACTIONS[f]}`)
    .replace(/(^|[^\w])_([^_]+)_(?=[^\w]|$)/g, "$1$2")
    .replace(/(^|[^\w=])=([^=\s][^=]*[^=\s]|[^=\s])=(?=[^\w=]|$)/g, "$1$2")
    .replace(/\s+/g, " ")
    .trim();
}

/* Whether every character of a line has a key: what plain-keys.js
   types it with, in a library text, is a key of the keyboard. */
export function typeable(s) {
  for (const ch of String(s)) {
    if (ch === "\n") continue;
    const k = keyFor(ch, true);
    if (typeof k !== "string" || k.length !== 1 || k < " " || k > "~") return false;
  }
  return true;
}

/* "BREAD AND BREAD MAKING" -> "Bread and Bread Making". */
const SMALL = new Set(["a", "an", "and", "as", "at", "but", "by", "for", "in", "of", "on", "or", "the", "to", "with"]);
export function chapterTitle(s) {
  return String(s).toLowerCase().split(/(\s+|-)/).map((w, i) => (i && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join("");
}

const slug = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").split("-").slice(0, 8).join("-");

/* The book cut into blocks: runs of lines between blank lines. */
function blocksOf(lines) {
  const out = [];
  let cur = null;
  for (const raw of lines) {
    if (!raw.trim()) { if (cur) out.push(cur); cur = null; continue; }
    (cur = cur || []).push(raw.replace(/\s+$/, ""));
  }
  if (cur) out.push(cur);
  return out;
}
const indent = (l) => l.match(/^ */)[0].length;

/* What a block is:
     chapter  "CHAPTER IV" over the chapter's title
     title    a line or two set in the middle, in upper and lower case
     list     lines set in from the margin: the ingredients
     para     a paragraph from the margin
     other    anything else (a heading in capitals, a picture, a table) */
function kindOf(b) {
  if (/^\s*CHAPTER [IVXLC]+\s*$/.test(b[0])) return "chapter";
  if (b[0].trim().startsWith("[")) return "other";
  if (b.every((l) => indent(l) === 0)) return "para";
  if (b.length <= 2 && b.every((l) => indent(l) >= 8) && /[a-z]/.test(b.join(" ")) && !/^\s*[\d½¼¾⅓⅔⅛⅜⅝⅞]/.test(b[0])) return "title";
  if (b.every((l) => indent(l) > 0)) return "list";
  return "other";
}

/* The ingredients: each line set in at the list's margin begins one;
   a line set in further goes on the one before, unless it is a credit. */
function ingredients(b) {
  const base = Math.min(...b.map(indent));
  const out = [];
  for (const l of b) {
    /* A line all in italics names where the recipe came from
       ("_German Confectioner_"): a line of its own. */
    if (out.length && indent(l) > base + 1 && !/^_[^_]+_$/.test(l.trim())) out[out.length - 1] += ` ${l.trim()}`;
    else out.push(l.trim());
  }
  return out;
}

export function parseRecipes(text) {
  const lines = String(text).replace(/\r\n?/g, "\n").split("\n");
  const start = lines.findIndex((l) => /^\s*CHAPTER I\s*$/.test(l));
  const end = lines.findIndex((l, i) => i > start && /^\s*INDEX\s*$/.test(l));
  const blocks = blocksOf(lines.slice(start, end > 0 ? end : undefined));
  const chapters = [];
  const left = { untypeable: [], noMethod: 0 };
  let ch = null;
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    const k = kindOf(b);
    if (k === "chapter") {
      const roman = b[0].trim().slice("CHAPTER ".length);
      const titleLines = b.length > 1 ? b.slice(1) : blocks[++i];
      ch = { n: fromRoman(roman), roman, title: chapterTitle(titleLines.map((l) => l.trim()).join(" ")), recipes: [] };
      chapters.push(ch);
      continue;
    }
    if (k !== "title" || !ch) continue;
    /* A title, then the ingredients, then the method. */
    let j = i + 1;
    const list = [];
    while (j < blocks.length && kindOf(blocks[j]) === "list") list.push(...ingredients(blocks[j++]));
    /* Most lines of a list of ingredients start with a figure: a time
       table or a menu, set in the same way, does not. */
    if (!list.length || list.filter((l) => /^[\d½¼¾⅓⅔⅛⅜⅝⅞]/.test(l)).length * 2 < list.length) continue;
    const method = [];
    while (j < blocks.length && kindOf(blocks[j]) === "para") method.push(blocks[j++].map((l) => l.trim()).join(" "));
    if (!method.length) { left.noMethod++; continue; }
    const title = b.map((l) => l.trim()).join(" ");
    const recipe = { title: typedLine(title), ingredients: list.map(typedLine), method: method.map(typedLine) };
    const all = [recipe.title, ...recipe.ingredients, ...recipe.method];
    if (!all.every(typeable)) { left.untypeable.push(`${ch.n}: ${recipe.title}`); i = j - 1; continue; }
    ch.recipes.push(recipe);
    i = j - 1;
  }
  /* Ids: the chapter's number and the title, once each. */
  for (const c of chapters) {
    const seen = new Map();
    for (const r of c.recipes) {
      const base = `${c.n}-${slug(r.title) || "recipe"}`;
      const n = (seen.get(base) || 0) + 1;
      seen.set(base, n);
      r.id = n > 1 ? `${base}-${n}` : base;
    }
  }
  return { chapters: chapters.filter((c) => c.recipes.length), left };
}

/* The files, as { name: text }. */
export function buildRecipes(text) {
  const { chapters, left } = parseRecipes(text);
  const files = {};
  const count = chapters.reduce((n, c) => n + c.recipes.length, 0);
  files["index.json"] = `${JSON.stringify({
    about: "The recipes of The Boston Cooking-School Cook Book, a test each, in the book's chapters. Made by scripts/import-recipes.mjs from src/content/recipes/; do not edit by hand.",
    source: SOURCE,
    count,
    chapters: chapters.map((c) => ({ n: c.n, roman: c.roman, title: c.title, count: c.recipes.length })),
  }, null, 1)}\n`;
  for (const c of chapters) {
    files[`${c.n}.json`] = `${JSON.stringify({
      n: c.n, title: c.title, by: SOURCE.by,
      recipes: c.recipes.map((r) => ({ id: r.id, title: r.title, ingredients: r.ingredients, method: r.method })),
    })}\n`;
  }
  return { files, count, chapters, left };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const text = fs.readFileSync(SOURCE_FILE, "utf8");
  const { files, count, chapters, left } = buildRecipes(text);
  if (process.argv.includes("--check")) {
    const have = fs.existsSync(OUT_DIR) ? fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".json")).sort() : [];
    const want = Object.keys(files).sort();
    const stale = JSON.stringify(have) !== JSON.stringify(want) || want.some((f) => fs.readFileSync(path.join(OUT_DIR, f), "utf8") !== files[f]);
    if (stale) { console.error("import-recipes: src/data/recipes/ is not what its source makes. Run node scripts/import-recipes.mjs."); process.exit(1); }
    console.log("import-recipes: up to date.");
  } else {
    fs.rmSync(OUT_DIR, { recursive: true, force: true });
    fs.mkdirSync(OUT_DIR, { recursive: true });
    for (const [name, body] of Object.entries(files)) fs.writeFileSync(path.join(OUT_DIR, name), body);
    console.log(`import-recipes: ${count} recipes in ${chapters.length} chapters, ${Object.keys(files).length} files.`);
    console.log(`  left out: ${left.untypeable.length} with a character no key types, ${left.noMethod} with ingredients and no method.`);
  }
}
