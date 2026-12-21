/* The thumbnail sheets: every list thumbnail of a cover comes from one
   picture holding a hundred of them (the owner's decision of 8 November
   2026, "Go with combined thumbnail sheets for the cover problem").

   A page of the library is a hundred books, and its thumbnails are one
   sheet, so the page asks for one picture however many rows it has, and
   the deployment holds a few dozen sheets instead of a file per cover
   (Cloudflare Pages allows 20,000 files). The sheets:

     library-<n>   the covers of library page n, in the page's order
     stories-<n>   the covers of the short stories, each once
     parables-<n>  the parables' pictures, each once (square cells)
     picker-<n>    every book and story cover once, larger, for the
                   background picker in Settings
     fables-<n>    every parable picture once, larger, for the picker

   A cell is drawn at twice the size it is shown, so it is sharp at 2x:
   a list shows a cover at 32 by 48 and a parable's picture at 40 by 40;
   the picker shows them at 48 by 72 and 72 by 72. Ten cells to a row.

   The sheets are made by the build (src/_data/coverSheets.js) from the
   cells scripts/fetch-covers.mjs keeps in scripts/lib/cover-cells/, so
   they always match the lists as built: a new book moves the library's
   pages, and the sheets follow. A sheet's address carries a hash of
   what is in it, so a changed sheet has a new address (/assets/img/ is
   cached for a year); it begins with the data host in the production
   build (lib/data-origin.js), as every cover's does. Made sheets are kept in .cache/cover-sheets/, so
   a second build only copies them.

   This module runs in Node only. */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { dataHref } from "./data-origin.js";

export const PER_SHEET = 100;
export const COLS = 10;
/* Shown size, in CSS pixels, by where and by shape. */
export const SHOWN = {
  list: { book: [32, 48], art: [40, 40] },
  picker: { book: [48, 72], art: [72, 72] },
};
export const DENSITY = 2;
/* WebP quality of a sheet: measured on library page 1, 75 keeps the
   paintings' brush marks at 2x where 60 smears them, at about 1 KB a
   cover. */
const QUALITY = { list: 75, picker: 72 };
export const SHEET_URL = "/assets/img/covers/sheets/";

const chunk = (list, n) => { const out = []; for (let i = 0; i < list.length; i += n) out.push(list.slice(i, i + n)); return out; };
const unique = (list) => [...new Set(list)];

/* covers: the record (lib/covers.js loadCovers()); keyOf(item): the
   picture key of a book, story or parable, or "". Returns the sheets
   and, for each list, where each item's thumbnail is. */
export function planSheets({ books, stories, parables, covers, keyOf }) {
  const sheets = [];
  const has = (k) => !!(k && covers.images[k]);
  const sheet = (id, size, shape, keys) => {
    const cell = SHOWN[size][shape].map((v) => v * DENSITY);
    const rows = Math.ceil(keys.length / COLS);
    const cols = Math.min(COLS, keys.length);
    const sig = JSON.stringify({ size, shape, cell, q: QUALITY[size], keys: keys.map((k) => [k, covers.images[k].v]) });
    const hash = crypto.createHash("sha1").update(sig).digest("hex").slice(0, 10);
    const s = { id, size, shape, cell, shown: SHOWN[size][shape], cols, rows, keys, hash, url: dataHref(`${SHEET_URL}${id}-${hash}.webp`) };
    sheets.push(s);
    return s;
  };
  /* A position: the sheet and the cell, and the CSS that draws it. */
  const place = (s, i) => {
    const [w, h] = s.shown;
    const col = i % COLS, row = Math.floor(i / COLS);
    return { sheet: s.id, url: s.url, col, row, w, h, size: [s.cols * w, s.rows * h], pos: [-col * w, -row * h] };
  };
  const at = { library: {}, stories: {}, parables: {}, picker: {} };

  /* The library, page by page. */
  chunk(books, PER_SHEET).forEach((page, p) => {
    const keys = unique(page.map(keyOf).filter(has));
    if (!keys.length) return;
    const s = sheet(`library-${p + 1}`, "list", "book", keys);
    for (const b of page) { const k = keyOf(b); if (has(k)) at.library[b.slug] = place(s, keys.indexOf(k)); }
  });
  /* A list where pictures repeat (the stories of one collection, the
     parables of one plate): each picture once, in the list's order. */
  const byList = (name, items, idOf, prefix, size, shape) => {
    const keys = unique(items.map(keyOf).filter(has));
    const where = {};
    chunk(keys, PER_SHEET).forEach((part, n) => {
      const s = sheet(`${prefix}-${n + 1}`, size, shape, part);
      part.forEach((k, i) => { where[k] = place(s, i); });
    });
    if (name) for (const it of items) { const k = keyOf(it); if (has(k)) at[name][idOf(it)] = where[k]; }
    return where;
  };
  byList("stories", stories, (s) => s.slug, "stories", "list", "book");
  byList("parables", parables, (p) => p.id, "parables", "list", "art");
  /* The picker: every book and story cover, then every parable picture. */
  const pickBooks = byList(null, [...books, ...stories], null, "picker", "picker", "book");
  const pickArt = byList(null, parables, null, "fables", "picker", "art");
  Object.assign(at.picker, pickBooks, pickArt);
  return { sheets, at, covers };
}

/* Write every sheet into outDir (the build's _site, or the data host's
   folder in the production build, lib/data-origin.js), from the cells,
   through the cache. Sheets in outDir the plan does not name are
   removed, so a local build's count of files stays true. */
export async function writeSheets(plan, { root, outDir, cacheDir }) {
  const { default: sharp } = await import("sharp");
  sharp.cache(false);
  const dir = path.join(outDir, SHEET_URL);
  fs.mkdirSync(dir, { recursive: true });
  fs.mkdirSync(cacheDir, { recursive: true });
  const covers = plan.covers;
  let made = 0, copied = 0;
  for (const s of plan.sheets) {
    const name = path.basename(s.url);
    const out = path.join(dir, name);
    const cached = path.join(cacheDir, name);
    if (fs.existsSync(cached)) {
      if (!fs.existsSync(out) || fs.statSync(out).size !== fs.statSync(cached).size) fs.copyFileSync(cached, out);
      copied++;
      continue;
    }
    const [cw, ch] = s.cell;
    const layers = [];
    for (const [i, k] of s.keys.entries()) {
      const r = covers.images[k];
      const file = path.join(root, r.cell);
      const input = await sharp(file).resize(cw, ch, { fit: "cover", position: "centre", kernel: "lanczos3" }).toBuffer();
      layers.push({ input, left: (i % COLS) * cw, top: Math.floor(i / COLS) * ch });
    }
    const buf = await sharp({ create: { width: s.cols * cw, height: s.rows * ch, channels: 3, background: "#808080" } })
      .composite(layers).webp({ quality: QUALITY[s.size], effort: 5 }).toBuffer();
    fs.writeFileSync(cached, buf);
    fs.writeFileSync(out, buf);
    made++;
  }
  const keep = new Set(plan.sheets.map((s) => path.basename(s.url)));
  for (const f of fs.readdirSync(dir)) if (!keep.has(f)) fs.rmSync(path.join(dir, f), { force: true });
  return { made, copied };
}
