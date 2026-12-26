#!/usr/bin/env node
/* The cover pictures of books, short stories and parables (the owner's
   request of 7 November 2026, and on 8 November: "Go with combined
   thumbnail sheets for the cover problem and get the rest of the covers
   on the site live"; scripts/fetch-covers.mjs, lib/covers.js,
   lib/cover-sheets.js, partials/cover.njk). Holds them to their promises:

     A. Every picture is credited: its record names the source, the
        file it was cut from, the artist, the date, the license basis
        and alt text; it is listed in THIRD-PARTY-NOTICES.md; /license/
        gives the counts, the sources and every Aesop picture's title.
     B. Every picture is within its size budget: one AVIF (1000 by 1500
        for a book's cover, an Aesop picture its own shape, at most 1500)
        and one cell for the sheets, each under its byte limit, no file
        in either folder that no record names, no JPEG and no separate
        thumbnail left, and the set within its share of the deployment's
        20,000 files.
     C. Every book, story and parable has a picture, or has none for a
        reason lib/covers.js gives: a Project Gutenberg text, or a fable
        neither illustrated edition drew. A Standard Ebooks edition whose
        cover is not fetched fails. `--list` prints every item without.
     D. In the build: each item page with a picture shows its AVIF, with
        its alt text, width, height and lazy loading, and an item without
        one shows none; each list row carries a cell of a sheet or an
        empty space; the library's whole list (/data/library-list.json)
        and the background picker's list (/data/cover-backgrounds.json)
        say the same as the pages; every sheet the pages name is built,
        of the size its cells need, and nothing is from another host;
        and the shelves of the library, the stories and the plays show
        the small copies of scripts/shelf-covers.mjs, one for each cover;
        and sampled cells of every sheet, compared pixel by pixel with
        the cover's own cell, draw the right cover.
     E. In a browser (BASE_URL): no layout shift on a book, story and
        parable page as the cover arrives, and the AVIF decodes; each
        list asks for its sheet, one picture for a page of a hundred,
        with no shift; a library search asks for a page's sheet only as
        its rows come near; and the weight of a library page's
        thumbnails, against a file each as before.

   Usage: npm run build (OG_SKIP=1 is enough), then
          node scripts/check-covers.mjs [--list]          A to D
          BASE_URL=http://127.0.0.1:8825 node scripts/check-covers.mjs   and E */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { loadCovers, coverOf, keyOf, noCoverReason } from "../lib/covers.js";
import { SHOWN, DENSITY, COLS, PER_SHEET } from "../lib/cover-sheets.js";
import { coverChoice } from "../src/assets/js/engine/backgrounds.js";
import { standardEbooksRights } from "./lib/cover-rights.mjs";
import { shelfCovers, SHELF_PAGES, SMALL } from "./shelf-covers.mjs";
import { PD_BEFORE } from "../src/assets/js/engine/public-domain.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = path.join(ROOT, "_site");
const BASE = process.env.BASE_URL || "";
const LIST = process.argv.includes("--list");
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + String(extra).slice(0, 400) : ""}`); ok ? pass++ : fail++; };
process.on("exit", () => console.log(`\n${pass} passed, ${fail} failed`));

/* The budget. A book's cover under 100 KB and an Aesop picture under
   120 KB (fetch-covers.mjs steps the quality down to fit), a cell under
   16 KB; the deployed set under 1,800 files and 130 MB. */
const LIMIT = { book: 100 * 1024, art: 120 * 1024, cell: 16 * 1024 };
const MAX_FILES = 1800, MAX_BYTES = 130 * 1024 * 1024;
const BOOK = { avif: [1000, 1500], cell: [96, 144] };
const ART_CELL = [144, 144];

const covers = loadCovers();
const records = Object.entries(covers.images);
const src = (url) => (url.startsWith("/") ? path.join(ROOT, "src", url) : path.join(ROOT, url));
const site = (url) => path.join(SITE, url);
const isSE = (r) => r.source === "Standard Ebooks";

console.log("\nA. every picture is credited");
const need = ["source", "work", "edition", "file", "credit", "license", "alt"];
/* A date may be missing only where the edition's colophon gives none
   ("adapted from Repose, a painting by Edward Mitchell Bannister."). */
const undated = (r) => !r.picture.year && !/\b\d{3,4}s?\b/.test(r.credit);
const missing = records.filter(([, r]) => need.some((k) => !String(r[k] || "").trim()) || !r.picture || !r.picture.artist || (!r.picture.year && !undated(r)) || !Number.isInteger(r.v));
chk(records.length > 0 && missing.length === 0, `${records.length} records each name source, file, artist, date (${records.filter(([, r]) => undated(r)).length} whose colophon gives none), license and alt`, missing.map(([k]) => k).slice(0, 10).join(" "));
const se = records.filter(([, r]) => isSE(r));
chk(se.every(([k, r]) => r.repository === `https://github.com/standardebooks/${k}` && /^[0-9a-f]{40}$/.test(r.commit) && r.file.startsWith(`https://github.com/standardebooks/${k}/blob/${r.commit}/`)),
  `${se.length} Standard Ebooks covers name their repository, commit and file on GitHub`);
chk(se.every(([, r]) => r.license === standardEbooksRights(r.picture)) && records.every(([, r]) => !/LICENSE\.md|Uncopyright|repository|CC0|\.md\b/.test(r.license) && /public domain/.test(r.license) && !/[\u2013\u2014\u2026]/.test(r.license)),
  `${se.length} Standard Ebooks covers say, in plain words, whose picture they are adapted from and why it is free (lib/cover-rights.mjs), with no file of the repository named`);
chk(records.every(([, r]) => !/\.{3}|\u2026/.test(r.license)), "no rights text has an ellipsis");
const art = records.filter(([, r]) => !isSE(r));
chk(art.every(([, r]) => r.source === "Project Gutenberg" && /^\d{4}$/.test(r.picture.year) && Number(r.picture.year) < PD_BEFORE && /public domain/.test(r.license)),
  `${art.length} Aesop pictures were published before ${PD_BEFORE} and say why they are public domain`);
const altLong = records.filter(([, r]) => r.alt.length > 140);
chk(altLong.length === 0, "alt text names the picture briefly (140 characters at most)", altLong.map(([k, r]) => `${k}: ${r.alt}`).slice(0, 3).join(" | "));
const notices = fs.readFileSync(path.join(ROOT, "THIRD-PARTY-NOTICES.md"), "utf8");
const unnoticed = records.filter(([k]) => !notices.includes(`\`${k}\``));
chk(unnoticed.length === 0, "THIRD-PARTY-NOTICES.md lists every picture by its key", unnoticed.map(([k]) => k).slice(0, 10).join(" "));
const licenseHtml = fs.existsSync(site("license/index.html")) ? fs.readFileSync(site("license/index.html"), "utf8") : "";
const unescape = (s) => s.replace(/&amp;/g, "&").replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
/* The build sets curly quotes in page text and alt text (the style
   review's curly-copy transform), so a name is matched with its quotes
   read straight. */
const flatQ = (s) => String(s).replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
const licText = flatQ(unescape(licenseHtml)).replace(/<[^>]+>/g, "");
const offLicense = art.filter(([, r]) => !licText.includes(flatQ(r.picture.title)));
const num = (n) => n.toLocaleString("en-US");
chk(licenseHtml.length > 0 && offLicense.length === 0 && licText.includes(`${num(records.length)} covers and pictures`) && licText.includes(`${num(se.length)} are the covers of Standard Ebooks`),
  "/license/ counts the pictures and the Standard Ebooks covers, and names every Aesop picture", offLicense.map(([k]) => k).slice(0, 10).join(" "));

console.log("\nB. every picture is within its size budget");
let files = 0, bytes = 0, cellBytes = 0;
const over = [], wrongSize = [], absent = [], oldFiles = [];
for (const [k, r] of records) {
  if (r.jpg || r.thumb) oldFiles.push(k);
  for (const f of ["avif", "cell"]) {
    if (!r[f]) { absent.push(`${k}.${f}`); continue; }
    const p = src(r[f]);
    if (!fs.existsSync(p)) { absent.push(`${k}.${f}`); continue; }
    const n = fs.statSync(p).size;
    if (f === "avif") { files++; bytes += n; } else cellBytes += n;
    const lim = f === "cell" ? LIMIT.cell : isSE(r) ? LIMIT.book : LIMIT.art;
    if (n > lim) over.push(`${k}.${f} ${(n / 1024).toFixed(0)} KB`);
  }
}
chk(absent.length === 0, "every record names its AVIF and its cell, and both are on disk", absent.slice(0, 10).join(" "));
chk(oldFiles.length === 0, "no record names a JPEG or a thumbnail file of its own any more", oldFiles.slice(0, 10).join(" "));
chk(over.length === 0, `each file under its limit (a book's cover 100 KB, an Aesop picture 120 KB, a cell 16 KB)`, over.slice(0, 10).join(", "));
const sample = records.filter((_, i) => i % 11 === 0);
for (const [k, r] of sample) {
  const m = {};
  for (const f of ["avif", "cell"]) { if (r[f] && fs.existsSync(src(r[f]))) { const d = await sharp(src(r[f])).metadata(); m[f] = [d.width, d.height]; } }
  const want = isSE(r) ? BOOK : { avif: [r.width, r.height], cell: ART_CELL };
  for (const f of Object.keys(want)) if (m[f] && (m[f][0] !== want[f][0] || m[f][1] !== want[f][1])) wrongSize.push(`${k}.${f} ${m[f].join("x")}`);
  if (!isSE(r) && Math.max(r.width, r.height) > 1500) wrongSize.push(`${k} ${r.width}x${r.height}`);
}
chk(wrongSize.length === 0, `${sample.length} sampled pictures have the sizes fetch-covers.mjs writes`, wrongSize.slice(0, 10).join(" "));
const walk = (d, out = []) => { if (fs.existsSync(d)) for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? walk(p, out) : out.push(path.normalize(p)); } return out; };
const named = new Set(records.flatMap(([, r]) => [r.avif, r.cell].filter(Boolean).map((u) => path.normalize(src(u)))));
const orphans = [...walk(src("/assets/img/covers")), ...walk(path.join(ROOT, "scripts/lib/cover-cells"))].filter((p) => !named.has(p));
chk(orphans.length === 0, "no file in src/assets/img/covers/ or scripts/lib/cover-cells/ that no record names", orphans.map((p) => path.relative(ROOT, p)).slice(0, 10).join(" "));
chk(files <= MAX_FILES && bytes <= MAX_BYTES, `the deployed set is ${num(files)} files and ${(bytes / 1024 / 1024).toFixed(1)} MB (budget ${num(MAX_FILES)} files, ${MAX_BYTES / 1024 / 1024} MB); the cells, kept out of the deployment, ${(cellBytes / 1024 / 1024).toFixed(1)} MB`);
console.log(`        ${records.length} pictures: ${se.length} Standard Ebooks covers, ${art.length} Aesop pictures; a cover is ${(bytes / Math.max(1, files) / 1024).toFixed(0)} KB on average`);

console.log("\nC. every book, story and parable has a picture, or a reason it has none");
const readDir = (d) => fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(path.join(d, f), "utf8"))) : [];
const drafts = (await import(path.join(ROOT, "src/_data/bookDrafts.js"))).default;
const books = readDir(path.join(ROOT, "src/data/books")).filter((b) => !Object.hasOwn(drafts, b.slug));
const stories = readDir(path.join(ROOT, "src/data/stories"));
const parables = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/parables.json"), "utf8"));
const allowed = /^(typed from Project Gutenberg|no picture of this fable)/;
for (const [kind, list, idOf] of [["book", books, (b) => b.slug], ["story", stories, (s) => s.slug], ["parable", parables, (p) => p.id]]) {
  const without = list.map((it) => [idOf(it), noCoverReason(it, kind, covers)]).filter(([, r]) => r);
  const bad = without.filter(([, r]) => !allowed.test(r));
  const reasons = {};
  for (const [id, r] of without) (reasons[r] = reasons[r] || []).push(id);
  chk(bad.length === 0, `${list.length - without.length} of ${list.length} ${kind === "story" ? "stories" : kind + "s"} have a picture; the ${without.length} without have a reason`, bad.map(([id, r]) => `${id}: ${r}`).slice(0, 6).join("; "));
  for (const [r, ids] of Object.entries(reasons)) console.log(`        ${ids.length} ${r}${LIST || ids.length <= 10 ? `: ${ids.join(", ")}` : ` (${ids.slice(0, 5).join(", ")} ...; --list for all)`}`);
}
const badPar = Object.entries(covers.parables).filter(([id, k]) => !covers.images[k] || !parables.some((p) => p.id === id));
chk(badPar.length === 0, `every parable's picture in the record is a picture, of a parable on the site`, badPar.map(([id]) => id).slice(0, 10).join(" "));
const withCover = (list) => list.filter((x) => coverOf(x, covers)).length;

console.log("\nD. in the build");
/* The shelves (scripts/shelf-covers.mjs): every cover a built shelf shows
   has its small copy, and the page asks for that one. */
if (fs.existsSync(site("library/index.html"))) {
  const want = shelfCovers(SITE), dir = path.join(ROOT, "src/assets/img/shelf");
  const have = fs.existsSync(dir) ? fs.readdirSync(dir) : [];
  const lacking = [...want].filter((f) => !have.includes(f)), idle = have.filter((f) => !want.has(f));
  chk(want.size > 50 && !lacking.length && !idle.length, `every cover on a shelf (${want.size}) has a small copy, and no copy is idle (node scripts/shelf-covers.mjs)`, [...lacking, ...idle].slice(0, 6).join(" "));
  const sizes = await Promise.all(have.map(async (f) => { const m = await sharp(path.join(dir, f)).metadata(); return [f, m.width, m.height, fs.statSync(path.join(dir, f)).size]; }));
  const off = sizes.filter(([, w, h, n]) => w !== SMALL[0] || h !== SMALL[1] || n > 40 * 1024);
  chk(!off.length, `each is ${SMALL.join(" by ")} and under 40 KB`, off.slice(0, 4).join(" "));
  const large = SHELF_PAGES.flatMap((p) => [...fs.readFileSync(site(`${p}/index.html`), "utf8").matchAll(/(?:author-book__|class="?welcome-)cover[^>]*>\s*<img\b[^>]*\ssrc="?([^" >]+)/g)].map((m) => m[1])).filter((u) => !u.startsWith("/assets/img/shelf/"));
  chk(!large.length, "no built shelf asks for a cover's large file", large.slice(0, 4).join(" "));
}
if (!fs.existsSync(site("index.html"))) {
  chk(false, "a build in _site/", "run npm run build first");
} else {
  const html = (u) => { const p = site(u.replace(/\/$/, "/index.html")); return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : ""; };
  /* The built HTML is minified: attributes come in any order, mostly
     unquoted, so tags are read attribute by attribute. */
  const attrs = (tag) => Object.fromEntries([...tag.replace(/^<\w+|\/?>$/g, "").matchAll(/([\w-]+)(?:=("[^"]*"|'[^']*'|[^\s>]+))?/g)].map((m) => [m[1], m[2] === undefined ? "" : m[2].replace(/^["']|["']$/g, "")]));
  const tags = (h, name) => [...h.matchAll(new RegExp(`<${name}\\b[^>]*>`, "g"))].map((m) => attrs(m[0]));
  const figureOf = (h) => (/<figure\b[^>]*item-cover[\s\S]*?<\/figure>/.exec(h) || [])[0] || "";
  const pageFaults = [];
  const items = [
    ...books.map((b) => ({ url: `/library/${b.slug}/`, it: b })),
    ...stories.map((s) => ({ url: `/stories/${s.slug}/`, it: s })),
    ...parables.map((p) => ({ url: `/parables/${p.id}/`, it: p })),
  ];
  let shown = 0;
  const pageFiles = new Set();
  for (const { url, it } of items) {
    const h = html(url);
    if (!h) { pageFaults.push(`${url} not built`); continue; }
    const cv = coverOf(it, covers);
    const fig = figureOf(h);
    if (!cv) { if (fig) pageFaults.push(`${url} shows a picture it has none for`); continue; }
    const img = tags(fig, "img")[0] || {};
    pageFiles.add(cv.avif);
    const ok = img.src === cv.avif && !/<source/.test(fig) && flatQ(img.alt) === flatQ(cv.alt) && cv.alt.length > 0
      && img.width === String(cv.pageSize[0]) && img.height === String(cv.pageSize[1])
      && img.loading === "lazy" && /<figcaption/.test(fig);
    if (!ok) pageFaults.push(`${url}`); else shown++;
  }
  chk(pageFaults.length === 0, `${shown} item pages show their picture (the one AVIF) with alt, width, height and lazy loading; the rest show none`, pageFaults.slice(0, 8).join(" "));
  const notBuilt = [...pageFiles].filter((u) => !fs.existsSync(site(u)));
  chk(pageFiles.size > 0 && notBuilt.length === 0, `all ${pageFiles.size} cover files the pages name are in the build`, notBuilt.slice(0, 5).join(" "));
  const leftovers = walk(site("/assets/img/covers")).filter((p) => /\.(jpe?g)$/.test(p) || p.includes(`${path.sep}thumbs${path.sep}`));
  chk(leftovers.length === 0, "no JPEG and no separate thumbnail is deployed", leftovers.slice(0, 5).map((p) => path.relative(SITE, p)).join(" "));

  /* The rows: a cell of a sheet, or an empty space, each. */
  const cellOf = (style) => {
    const m = /background-image:url\(([^)]+)\);background-size:(-?\d+)px (-?\d+)px;background-position:(-?\d+)px (-?\d+)px/.exec(unescape(style || ""));
    return m ? { url: m[1], size: [Number(m[2]), Number(m[3])], pos: [Number(m[4]), Number(m[5])] } : null;
  };
  const rowsOf = (h) => {
    const body = h.replace(/<script\b[\s\S]*?<\/script>/g, "");
    /* The minifier drops a closing </li>: a row runs to the next <li or
       the end of its list. */
    return [...body.matchAll(/<li\b[^>]*class=["']?[^"'>]*\blib-item\b[\s\S]*?(?=<li\b|<\/ul>)/g)].map((m) => {
      const li = m[0];
      const span = [...li.matchAll(/<span\b[^>]*>/g)].map((x) => attrs(x[0])).find((a) => /\blib-item__cover\b/.test(a.class || "")) || null;
      const slug = (/data-slug=["']?([^"'\s>]+)/.exec(li) || [])[1] || (/data-id=["']?([^"'\s>]+)/.exec(li) || [])[1] || "";
      return { slug, span, cell: span ? cellOf(span.style) : null, empty: span ? /lib-item__cover--none/.test(span.class || "") : false, hidden: span ? span["aria-hidden"] === "true" : false };
    });
  };
  const bySlug = new Map(books.map((b) => [b.slug, b]));
  const storyBy = new Map(stories.map((s) => [s.slug, s]));
  const parBy = new Map(parables.map((p) => [p.id, p]));
  /* Every cell drawn, to compare with its cover by pixel below. */
  const drawn = [];
  const sheetsNamed = new Map();
  const libPages = [];
  for (let n = 1; ; n++) { const u = `/library/page/${n}/`; if (!fs.existsSync(site(u + "index.html"))) break; libPages.push(u); }
  const lists = [...libPages.map((u) => [u, bySlug, "book"]), ["/stories/", storyBy, "book"], ["/parables/", parBy, "art"]];
  let libRows = 0, libCells = 0;
  const libJsonWant = new Map();
  for (const [url, by, shape] of lists) {
    const rows = rowsOf(html(url));
    const faults = [];
    let cells = 0, empties = 0;
    const sheetsHere = new Set();
    for (const r of rows) {
      const it = by.get(r.slug);
      if (!it) { faults.push(`${r.slug}: not an item`); continue; }
      const k = keyOf(it, covers);
      const want = SHOWN.list[shape];
      if (!r.span || !r.hidden) { faults.push(`${r.slug}: no hidden thumbnail space`); continue; }
      if (!k) { if (r.empty && !r.cell) empties++; else faults.push(`${r.slug}: draws a picture it has none for`); continue; }
      if (!r.cell) { faults.push(`${r.slug}: no cell`); continue; }
      const col = -r.cell.pos[0] / want[0], row = -r.cell.pos[1] / want[1];
      if (!Number.isInteger(col) || !Number.isInteger(row) || col >= COLS || r.cell.size[0] % want[0] || r.cell.size[1] % want[1]) { faults.push(`${r.slug}: cell off the grid`); continue; }
      cells++;
      sheetsHere.add(r.cell.url);
      sheetsNamed.set(r.cell.url, { cols: r.cell.size[0] / want[0], rows: r.cell.size[1] / want[1], cell: want.map((v) => v * DENSITY) });
      drawn.push({ url, slug: r.slug, key: k, sheet: r.cell.url, col, row, cell: want.map((v) => v * DENSITY) });
      if (url.startsWith("/library/")) libJsonWant.set(r.slug, { sheet: r.cell.url, col, row });
    }
    const covered = rows.filter((r) => by.get(r.slug) && keyOf(by.get(r.slug), covers)).length;
    if (url.startsWith("/library/")) { libRows += rows.length; libCells += cells; }
    const oneSheet = url.startsWith("/library/") ? sheetsHere.size <= 1 : sheetsHere.size <= Math.ceil(covered / PER_SHEET);
    if (!/^\/library\/page\/(?!1\/)/.test(url) || faults.length || !oneSheet) {
      chk(faults.length === 0 && cells + empties === rows.length && cells === covered && rows.length > 0 && oneSheet,
        `${url}: ${cells} rows draw a cell of ${sheetsHere.size} sheet${sheetsHere.size === 1 ? "" : "s"}, ${empties} keep the space empty, of ${rows.length}`, faults.slice(0, 5).join("; "));
    }
  }
  chk(libRows === books.length && libCells === withCover(books), `the ${libPages.length} library pages: ${libCells} of ${libRows} rows draw a cell, each page from its one sheet`, `${books.length} books, ${withCover(books)} with a cover`);
  console.log(`        /library/page/1/ is ${(Buffer.byteLength(html("/library/page/1/")) / 1024).toFixed(0)} KB of HTML`);

  /* The library's whole list (the rows drawn past a page's own hundred)
     says the same as its pages. */
  const libJson = JSON.parse(fs.readFileSync(site("data/library-list.json"), "utf8"));
  const jsonFaults = [];
  const withCell = libJson.books.filter((b) => b[7] >= 0);
  for (const [slug, , , , , , , s, col, row] of withCell) {
    const w = libJsonWant.get(slug);
    const sh = libJson.sheets[s];
    if (!w || !sh || sh[0] !== w.sheet || col !== w.col || row !== w.row) jsonFaults.push(slug);
  }
  chk(jsonFaults.length === 0 && withCell.length === libJsonWant.size && libJson.books.length === books.length && String(libJson.shown) === String(SHOWN.list.book),
    `/data/library-list.json lists the ${libJson.books.length} books and puts each of its ${withCell.length} covers in the cell its page draws`, jsonFaults.slice(0, 8).join(" "));

  /* The picker's list: every cover on the site once, each in a cell of
     a picker sheet. */
  const pick = JSON.parse(fs.readFileSync(site("data/cover-backgrounds.json"), "utf8"));
  const choices = pick.items.map(coverChoice);
  const onSite = new Set([...books, ...stories, ...parables].map((it) => keyOf(it, covers)).filter(Boolean));
  const ids = new Set(choices.map((c) => c.key));
  const pickFaults = choices.filter((c) => !covers.images[c.key] || c.v !== covers.images[c.key].v || !pick.sheets[c.sheet] || !c.title || !c.by || !/^(light|dark)$/.test(c.tone));
  chk(ids.size === choices.length && ids.size === onSite.size && [...onSite].every((k) => ids.has(k)) && pickFaults.length === 0,
    `/data/cover-backgrounds.json offers each of the ${onSite.size} pictures on the site once, with a title, an author or artist, a tone and a cell`, pickFaults.slice(0, 5).map((c) => c.key).join(" "));
  const files = JSON.parse(fs.readFileSync(site("data/cover-files.json"), "utf8"));
  chk(Object.keys(files).length === onSite.size && Object.entries(files).every(([k, v]) => covers.images[k] && covers.images[k].v === v && fs.existsSync(site(covers.images[k].avif))),
    `/data/cover-files.json gives the version of each of the ${onSite.size} pictures, and each file is built`);
  for (const c of choices) {
    const [url, cols, rows, w, h] = pick.sheets[c.sheet];
    sheetsNamed.set(url, { cols, rows, cell: [w * DENSITY, h * DENSITY] });
    drawn.push({ url: "picker", slug: c.title, key: c.key, sheet: url, col: c.col, row: c.row, cell: [w * DENSITY, h * DENSITY] });
  }

  /* The sheets: built, of the size their cells need. */
  const sheetFaults = [];
  for (const [url, s] of sheetsNamed) {
    if (/^(https?:)?\/\//.test(url)) { sheetFaults.push(`${url} is from another host`); continue; }
    if (!fs.existsSync(site(url))) { sheetFaults.push(`${url} not built`); continue; }
    const m = await sharp(site(url)).metadata();
    if (m.width < s.cols * s.cell[0] || m.height < s.rows * s.cell[1]) sheetFaults.push(`${url} ${m.width}x${m.height}`);
  }
  const built = walk(site("/assets/img/covers/sheets"));
  chk(sheetFaults.length === 0 && built.length === sheetsNamed.size, `${sheetsNamed.size} sheets, each built here, of its size, and no other`, sheetFaults.slice(0, 5).join(" ") + (built.length !== sheetsNamed.size ? ` ${built.length} files in sheets/` : ""));
  const sheetBytes = built.reduce((n, p) => n + fs.statSync(p).size, 0);
  console.log(`        sheets: ${built.length} files, ${(sheetBytes / 1024 / 1024).toFixed(2)} MB in all`);

  /* Sampled cells drawn by pixel: the cell cut from its sheet against
     the cover's own cell, scaled the same way. The mean difference of a
     right cell stays small (the sheet is compressed once more); a wrong
     cover is many times further off, which the neighbouring cell shows.
     Ten, since a dark cover with much fine drawing comes to nine when it
     is compressed again (The Insidious Dr. Fu-Manchu, first drawn as a
     sample when the library grew by 210 books). */
  const raws = new Map();
  const sheetRaw = async (url) => { if (!raws.has(url)) raws.set(url, await sharp(site(url)).removeAlpha().raw().toBuffer({ resolveWithObject: true })); return raws.get(url); };
  const cut = (raw, col, row, [cw, ch]) => {
    const { data, info } = raw;
    const out = Buffer.alloc(cw * ch * 3);
    for (let y = 0; y < ch; y++) data.copy(out, y * cw * 3, ((row * ch + y) * info.width + col * cw) * 3, ((row * ch + y) * info.width + col * cw + cw) * 3);
    return out;
  };
  const diff = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) d += Math.abs(a[i] - b[i]); return d / a.length; };
  const bySheet = new Map();
  for (const d of drawn) { if (!bySheet.has(d.sheet)) bySheet.set(d.sheet, []); bySheet.get(d.sheet).push(d); }
  const wrong = [];
  let tried = 0, worst = 0, nearest = Infinity;
  for (const [url, list] of bySheet) {
    /* Three cells of every sheet: the first, the last and one between. */
    const pickd = [list[0], list[Math.floor(list.length / 2)], list[list.length - 1]];
    const raw = await sheetRaw(url);
    for (const d of new Set(pickd)) {
      const r = covers.images[d.key];
      const own = await sharp(src(r.cell)).resize(d.cell[0], d.cell[1], { fit: "cover", position: "centre", kernel: "lanczos3" }).removeAlpha().raw().toBuffer();
      const got = cut(raw, d.col, d.row, d.cell);
      const dd = diff(got, own);
      tried++;
      worst = Math.max(worst, dd);
      const other = list.find((x) => x.key !== d.key);
      if (other) nearest = Math.min(nearest, diff(cut(raw, other.col, other.row, other.cell), own));
      if (dd > 10) wrong.push(`${d.url} ${d.slug} (${dd.toFixed(1)})`);
    }
  }
  chk(tried > 0 && wrong.length === 0 && worst * 2 < nearest, `${tried} sampled cells of ${bySheet.size} sheets draw their own cover, pixel by pixel`,
    `${wrong.slice(0, 5).join("; ")} worst difference ${worst.toFixed(1)} of 255, against ${nearest.toFixed(1)} for another cover of the same sheet`);
}

if (!BASE) {
  console.log("\nE. skipped: set BASE_URL to a server of this build for the browser checks");
} else {
  console.log("\nE. in a browser");
  /* Through the gates' own browser (lib/gate-browser.mjs), which honors
     GT_CHROMIUM_PATH and quiets the third-party hosts. */
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const host = new URL(BASE).host;
  try {
    /* Layout shift on an item page, from the first paint until its
       picture has loaded, measured by the browser. */
    const firstWith = (list, dir, key = "slug") => { const it = list.find((x) => coverOf(x, covers)); return it ? `/${dir}/${it[key]}/` : null; };
    for (const url of [firstWith(books, "library"), firstWith(stories, "stories"), firstWith(parables, "parables", "id")].filter(Boolean)) {
      for (const vp of [{ width: 1366, height: 900 }, { width: 390, height: 844 }]) {
        const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2, serviceWorkers: "block" });
        const page = await ctx.newPage();
        const other = [];
        page.on("request", (r) => { const u = new URL(r.url()); if (r.resourceType() === "image" && u.host !== host) other.push(r.url()); });
        await page.addInitScript(() => {
          window.__cls = 0;
          new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true });
        });
        await page.goto(BASE + url, { waitUntil: "load" });
        /* A book's or a story's cover is in its details, which the small
           cover beside the title opens (book-reader.njk, 14 November
           2026); the same file, so it has loaded by then. */
        if (!url.startsWith("/parables/")) {
          await page.locator(".book-header__cover-img").evaluate((el) => el.complete || new Promise((r) => { el.onload = el.onerror = r; }));
          await page.click("#book-details-open");
        }
        const img = page.locator(".item-cover img");
        await img.evaluate((el) => el.complete || new Promise((r) => { el.onload = el.onerror = r; }));
        await page.waitForTimeout(300);
        const r = await page.evaluate(() => {
          const el = document.querySelector(".item-cover img");
          return { cls: window.__cls, w: el.naturalWidth, src: el.currentSrc, alt: el.alt };
        });
        chk(r.cls < 0.01 && r.w > 0 && /\.avif$/.test(r.src) && r.alt && other.length === 0,
          `${url} at ${vp.width}px: layout shift ${r.cls.toFixed(4)}, the AVIF shows (${r.w} pixels wide), alt "${r.alt.slice(0, 50)}"`, other.join(" "));
        await ctx.close();
      }
    }
    /* The lists: one sheet a page, no file per cover, no shift, nothing
       from another host; and the weight of the thumbnails. */
    for (const url of ["/library/page/1/", "/library/page/2/", "/stories/", "/parables/"]) {
      const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 2, serviceWorkers: "block" });
      const page = await ctx.newPage();
      const pics = [], other = [];
      page.on("request", (r) => {
        const u = new URL(r.url());
        if (u.host !== host && r.resourceType() === "image") other.push(r.url());
        if (u.pathname.startsWith("/assets/img/covers/")) pics.push(u.pathname);
      });
      await page.addInitScript(() => {
        window.__cls = 0;
        new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true });
      });
      await page.goto(BASE + url, { waitUntil: "load" });
      await page.waitForFunction(() => document.querySelector("[data-lc][data-lc-ready]"), null, { timeout: 15000 }).catch(() => {});
      /* Down the list a screen at a time, so each row the list shows
         comes near the screen (the library draws a row's cover then). */
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
        window.scrollTo(0, document.body.scrollHeight);
      });
      await page.waitForTimeout(600);
      const r = await page.evaluate(() => {
        const thumbs = [...document.querySelectorAll(".lib-item__cover:not(.lib-item__cover--none)")].filter((t) => t.offsetParent);
        const bytes = performance.getEntriesByType("resource").filter((e) => e.name.includes("/assets/img/covers/")).reduce((n, e) => n + (e.encodedBodySize || e.transferSize || 0), 0);
        const page = performance.getEntriesByType("resource").concat(performance.getEntriesByType("navigation")).reduce((n, e) => n + (e.encodedBodySize || 0), 0);
        return { cls: window.__cls, thumbs: thumbs.length, rows: [...document.querySelectorAll("[data-lc-results] .lc-row")].filter((t) => t.offsetParent).length, bytes, page, drawn: thumbs.filter((t) => getComputedStyle(t).backgroundImage.includes("sheets/")).length };
      });
      const sheets = new Set(pics.filter((p) => p.includes("/sheets/")));
      /* The shelves on the front of /library/ (plans/apple-sitewide.md,
         phase 5) draw each cover from its own file, as a book's page and
         an author's do, lazily; the list's thumbnails are still sheets. */
      const shelfPics = new Set(await page.evaluate(() => [...document.querySelectorAll("#library-front .shelf img, .ap-shelf img, .kind-front .shelf img")].map((i) => new URL(i.currentSrc || i.src).pathname)));
      const perCover = pics.filter((p) => !p.includes("/sheets/") && !shelfPics.has(p));
      /* A library page shows its own hundred books, from one sheet. */
      const want = url.startsWith("/library/") ? Math.ceil(r.rows / 100) : Math.ceil(r.thumbs / 1);
      chk(sheets.size >= 1 && (url.startsWith("/library/") ? sheets.size === want : sheets.size <= 2) && perCover.length === 0 && r.drawn === r.thumbs && r.cls < 0.01 && other.length === 0,
        `${url}: ${r.thumbs} thumbnails from ${sheets.size} sheet${sheets.size === 1 ? "" : "s"} (${(r.bytes / 1024).toFixed(0)} KB), no file per cover, layout shift ${r.cls.toFixed(4)}`,
        `${perCover.length} single files, ${other.length} from other hosts, want ${want}`);
      if (url === "/library/page/1/") {
        /* Before: a WebP of 64 by 96 for each cover, 1.27 KB on average
           (wave 7's 282 covers), each its own request. */
        const before = r.thumbs * 1.27 * 1024;
        console.log(`        weight of /library/page/1/'s thumbnails: ${(r.bytes / 1024).toFixed(0)} KB in ${sheets.size} request where a file per cover would be about ${(before / 1024).toFixed(0)} KB in ${r.thumbs} requests; the whole page ${(r.page / 1024).toFixed(0)} KB compressed`);
      }
      await ctx.close();
    }
    /* A library search: the rows it finds come from many pages, and a
       page's sheet is asked for only as its rows come near. */
    {
      const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block" });
      const page = await ctx.newPage();
      const sheets = new Set();
      page.on("request", (r) => { const u = new URL(r.url()); if (u.pathname.includes("/assets/img/covers/sheets/")) sheets.add(u.pathname); });
      await page.goto(BASE + "/library/", { waitUntil: "load" });
      await page.waitForTimeout(300);
      const before = sheets.size;
      /* The front asks for the list at a touch of the search. */
      await page.focus("#library-search");
      await page.waitForFunction(() => document.querySelector("[data-lc][data-lc-ready]"), null, { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(300);
      const before2 = sheets.size;
      await page.fill("#library-search", "the");
      await page.waitForFunction(() => /^[\d,]+ of /.test(document.querySelector("[data-lc-count]").textContent), null, { timeout: 15000 });
      await page.waitForTimeout(800);
      const seen = sheets.size;
      const r = await page.evaluate(() => {
        const found = [...document.querySelectorAll("[data-lc-results] .lc-row")].filter((el) => !el.hidden);
        return { rows: found.length, all: new Set(found.map((el) => el.querySelector(".lib-item__cover[data-sheet]")).filter(Boolean).map((e) => e.dataset.sheet)).size };
      });
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(800);
      chk(r.rows > 20 && r.all > 1 && seen - before2 < r.all && sheets.size > seen - 0,
        `a library search finds ${r.rows} books on ${r.all} pages' sheets, and asks for ${seen - before2} of them before the rows below are seen, ${sheets.size - before2} once scrolled`, `${before} on opening`);
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
}
process.exitCode = fail ? 1 : 0;
