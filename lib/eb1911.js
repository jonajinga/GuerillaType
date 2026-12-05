/* The 1911 encyclopedia's files (release 264; notes/eb1911.md), written
   by scripts/import-eb1911.mjs into src/data/eb1911/, which the build
   copies to _site/data/eb1911/ as it is. src/assets/js/eb1911/data.js
   says what each file holds and reads them in the browser; this writes
   them, and src/_data/eb1911.js gives the pages their counts.

   Sized by bytes, as the dictionary's A to Z files are
   (lib/dictionary-az.js), so a phone fetches a known amount whatever
   the articles' lengths:
     text files   whole articles in id order up to SHARD_BYTES of JSON;
                  an article longer than that has a file to itself
     A to Z pages whole rows up to PAGE_BYTES; no page holds two letters
   An id is the title as a slug: lower case, accents dropped, what is
   not a letter or a digit a hyphen ("balfour-arthur-james"); a title
   whose slug is taken gets "-2". */

import fs from "node:fs";
import path from "node:path";

export const EB_DIR = "src/data/eb1911";
export const SHARD_BYTES = 256 * 1024;
export const PAGE_BYTES = 32 * 1024;
export const LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");

export function articleId(title) {
  return String(title || "")
    .replace(/æ/g, "ae").replace(/Æ/g, "Ae").replace(/œ/g, "oe").replace(/Œ/g, "Oe").replace(/ß/g, "ss")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "");
}

/* What a text file keeps of an article. */
export const fileForm = (a) => ({
  t: a.title,
  ...(a.by ? { by: a.by } : {}),
  v: a.volume,
  pg: a.page,
  n: a.chars,
  c: a.chapters.map((c) => [c.title, c.paragraphs]),
});
/* An A to Z row: id, title, characters, sections, paragraphs. */
export const rowForm = (a) => [a.id, a.title, a.chars, a.chapters.length, a.chapters.reduce((n, c) => n + c.paragraphs.length, 0)];

/* The files' layout for these articles (each { id, title, by, volume,
   page, chars, chapters }), without writing them. */
export function layout(articles) {
  const all = [...articles].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const shards = [];
  let cur = [], bytes = 2;
  for (const a of all) {
    const b = Buffer.byteLength(JSON.stringify(a.id)) + 2 + Buffer.byteLength(JSON.stringify(fileForm(a)));
    if (cur.length && bytes + b > SHARD_BYTES) { shards.push(cur); cur = []; bytes = 2; }
    cur.push(a);
    bytes += b;
  }
  if (cur.length) shards.push(cur);
  const letters = {};
  for (const l of LETTERS) {
    const items = all.filter((a) => a.id[0] === l);
    if (!items.length) continue;
    const pages = [];
    let page = [], pb = 2;
    for (const a of items) {
      const b = Buffer.byteLength(JSON.stringify(rowForm(a))) + 1;
      if (page.length && pb + b > PAGE_BYTES) { pages.push(page); page = []; pb = 2; }
      page.push(a);
      pb += b;
    }
    if (page.length) pages.push(page);
    letters[l] = pages;
  }
  return { all, shards, letters };
}

/* Writes the files under `dest`, removing what was there. Returns the
   number of files and their bytes. */
export function writeEb1911(articles, dest = EB_DIR) {
  const { all, shards, letters } = layout(articles);
  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(path.join(dest, "a"), { recursive: true });
  fs.mkdirSync(path.join(dest, "az"), { recursive: true });
  let files = 0, bytes = 0;
  const put = (name, value) => {
    const s = JSON.stringify(value);
    fs.writeFileSync(path.join(dest, name), s);
    files++;
    bytes += Buffer.byteLength(s);
  };
  shards.forEach((list, k) => put(`a/${k}.json`, Object.fromEntries(list.map((a) => [a.id, fileForm(a)]))));
  for (const [l, pages] of Object.entries(letters)) pages.forEach((page, k) => put(`az/${l}-${k}.json`, page.map(rowForm)));
  put("titles.json", all.map(rowForm));
  put("index.json", {
    n: all.length,
    chars: all.reduce((n, a) => n + a.chars, 0),
    s: shards.map((list) => list[0].id),
    l: Object.fromEntries(Object.entries(letters).map(([l, pages]) => [l, pages.map((p) => [p[0].id, p.length])])),
  });
  return { files, bytes };
}

/* The files as they are, read back: for src/_data/eb1911.js and the
   gate. */
export function readEb1911(dir = EB_DIR) {
  const file = path.join(dir, "index.json");
  if (!fs.existsSync(file)) return null;
  const index = JSON.parse(fs.readFileSync(file, "utf8"));
  const page = (l, k) => JSON.parse(fs.readFileSync(path.join(dir, "az", `${l}-${k}.json`), "utf8"));
  const shard = (k) => JSON.parse(fs.readFileSync(path.join(dir, "a", `${k}.json`), "utf8"));
  return { index, page, shard };
}
