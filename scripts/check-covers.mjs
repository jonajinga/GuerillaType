#!/usr/bin/env node
/* The cover pictures of books, short stories and parables (the owner's
   request of 7 November 2026; scripts/fetch-covers.mjs, lib/covers.js,
   partials/cover.njk). Holds them to their promises:

     A. Every picture is credited: its record names the source, the
        file it was cut from, the artist, the date, the license basis
        and alt text, and it is listed in THIRD-PARTY-NOTICES.md and on
        /license/.
     B. Every picture is within its size budget: three files (AVIF, JPEG
        and a thumbnail) of the sizes fetch-covers.mjs writes, each under
        its byte limit, no file in the folder that no record names, and
        the whole set within its share of the deployment's 20,000 files.
     C. Every story typed from a Standard Ebooks edition has that
        edition's cover (the books that came with every Standard Ebooks
        edition have none yet, and are counted), and every parable's
        picture exists.
     D. In the build: each item page with a picture shows it, with its
        alt text, width and height, lazy loading and an AVIF source, and
        an item without one shows no image; each list row carries its
        thumbnail or an empty space; every file named is in the build;
        and no picture is loaded from another host.
     E. In a browser (BASE_URL): no layout shift on a book, story and
        parable page as the cover arrives, the AVIF decodes, and the
        lists load only the thumbnails near the screen, about as fast as
        with the covers refused, and nothing from another host.

   Usage: npm run build (OG_SKIP=1 is enough), then
          node scripts/check-covers.mjs                    A to D
          BASE_URL=http://127.0.0.1:8825 node scripts/check-covers.mjs   and E */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { loadCovers, coverOf, repoOf, SHOW } from "../lib/covers.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = path.join(ROOT, "_site");
const BASE = process.env.BASE_URL || "";
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + String(extra).slice(0, 400) : ""}`); ok ? pass++ : fail++; };
process.on("exit", () => console.log(`\n${pass} passed, ${fail} failed`));

/* The budget. A cover's AVIF and JPEG stay under 40 KB and its
   thumbnail under 6 KB; the set stays under 1,500 files and 15 MB. */
const LIMIT = { avif: 40 * 1024, jpg: 40 * 1024, thumb: 6 * 1024 };
const MAX_FILES = 1500, MAX_BYTES = 15 * 1024 * 1024;
const BOOK = { avif: [240, 360], jpg: [180, 270], thumb: [64, 96] };

const covers = loadCovers();
const records = Object.entries(covers.images);
const src = (url) => path.join(ROOT, "src", url);
const site = (url) => path.join(SITE, url);

console.log("\nA. every picture is credited");
const need = ["source", "work", "edition", "file", "credit", "license", "alt"];
const missing = records.filter(([, r]) => need.some((k) => !String(r[k] || "").trim()) || !r.picture || !r.picture.artist || !r.picture.year || !Number.isInteger(r.v));
chk(records.length > 0 && missing.length === 0, `${records.length} records each name source, file, artist, date, license and alt`, missing.map(([k]) => k).slice(0, 10).join(" "));
const se = records.filter(([, r]) => r.source === "Standard Ebooks");
chk(se.every(([k, r]) => r.repository === `https://github.com/standardebooks/${k}` && /^[0-9a-f]{40}$/.test(r.commit) && /CC0/.test(r.license)),
  `${se.length} Standard Ebooks covers name their repository, commit and CC0 basis`);
const art = records.filter(([, r]) => r.source !== "Standard Ebooks");
chk(art.every(([, r]) => r.source === "Project Gutenberg" && /^\d{4}$/.test(r.picture.year) && Number(r.picture.year) < 1931 && /public domain/.test(r.license)),
  `${art.length} Aesop pictures were published before 1931 and say why they are public domain`);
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
const licText = flatQ(unescape(licenseHtml));
const offLicense = records.filter(([, r]) => !licText.includes(flatQ(r.picture.title || r.work)));
chk(licenseHtml.length > 0 && offLicense.length === 0, "/license/ names every picture", offLicense.map(([k]) => k).slice(0, 10).join(" "));

console.log("\nB. every picture is within its size budget");
let files = 0, bytes = 0;
const over = [], wrongSize = [], absent = [];
for (const [k, r] of records) {
  for (const f of ["avif", "jpg", "thumb"]) {
    const p = src(r[f]);
    if (!fs.existsSync(p)) { absent.push(`${k}.${f}`); continue; }
    const n = fs.statSync(p).size;
    files++; bytes += n;
    if (n > LIMIT[f]) over.push(`${k}.${f} ${(n / 1024).toFixed(0)} KB`);
  }
}
chk(absent.length === 0, "every recorded file is in src/assets/img/covers/", absent.slice(0, 10).join(" "));
chk(over.length === 0, `each file under its limit (AVIF and JPEG 40 KB, thumbnail 6 KB)`, over.slice(0, 10).join(", "));
const sample = records.filter((_, i) => i % 7 === 0);
for (const [k, r] of sample) {
  const m = {};
  for (const f of ["avif", "jpg", "thumb"]) { if (fs.existsSync(src(r[f]))) { const d = await sharp(src(r[f])).metadata(); m[f] = [d.width, d.height]; } }
  const want = r.source === "Standard Ebooks"
    ? BOOK
    : { avif: [r.width, r.height], thumb: [80, 80] };
  for (const f of Object.keys(want)) if (m[f] && (m[f][0] !== want[f][0] || m[f][1] !== want[f][1])) wrongSize.push(`${k}.${f} ${m[f].join("x")}`);
  if (r.source !== "Standard Ebooks" && Math.max(r.width, r.height) > 400) wrongSize.push(`${k} ${r.width}x${r.height}`);
}
chk(wrongSize.length === 0, `${sample.length} sampled pictures have the sizes fetch-covers.mjs writes`, wrongSize.slice(0, 10).join(" "));
const named = new Set(records.flatMap(([, r]) => [r.avif, r.jpg, r.thumb].map((u) => path.normalize(src(u)))));
const onDisk = [];
const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? walk(p) : onDisk.push(path.normalize(p)); } };
if (fs.existsSync(src("/assets/img/covers"))) walk(src("/assets/img/covers"));
const orphans = onDisk.filter((p) => !named.has(p));
chk(orphans.length === 0, "no file in the folder that no record names", orphans.map((p) => path.basename(p)).slice(0, 10).join(" "));
chk(files <= MAX_FILES && bytes <= MAX_BYTES, `the set is ${files} files and ${(bytes / 1024 / 1024).toFixed(2)} MB (budget ${MAX_FILES} files, ${MAX_BYTES / 1024 / 1024} MB)`);
console.log(`        ${records.length} pictures: ${se.length} Standard Ebooks covers, ${art.length} Aesop pictures`);

console.log("\nC. every item that can have a picture has one");
const readDir = (d) => fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(path.join(d, f), "utf8"))) : [];
const drafts = (await import(path.join(ROOT, "src/_data/bookDrafts.js"))).default;
const books = readDir(path.join(ROOT, "src/data/books")).filter((b) => !Object.hasOwn(drafts, b.slug));
const stories = readDir(path.join(ROOT, "src/data/stories"));
const parables = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/parables.json"), "utf8"));
const bare = stories.filter((b) => repoOf(b) && !coverOf(b, covers));
chk(bare.length === 0, "every story typed from a Standard Ebooks edition has its cover", bare.map((b) => b.slug).slice(0, 10).join(" "));
/* The books that came with every Standard Ebooks edition (wave 8) have
   no cover yet: three files a cover would take the site past
   Cloudflare Pages' 20,000 files. notes/standard-ebooks.md, "Wave 8",
   has the choices. A book without one shows none (D below). */
const bareBooks = books.filter((b) => repoOf(b) && !coverOf(b, covers));
console.log(`        ${bareBooks.length} Standard Ebooks books have no cover yet (notes/standard-ebooks.md, Wave 8)`);
const badPar = Object.entries(covers.parables).filter(([id, k]) => !covers.images[k] || !parables.some((p) => p.id === id));
chk(badPar.length === 0, `${Object.keys(covers.parables).length} of ${parables.length} parables have a picture, each recorded`, badPar.map(([id]) => id).slice(0, 10).join(" "));
const withCover = (list) => list.filter((x) => coverOf(x, covers)).length;
console.log(`        books ${withCover(books)} of ${books.length}, stories ${withCover(stories)} of ${stories.length}, parables ${withCover(parables)} of ${parables.length}`);

console.log("\nD. in the build");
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
  for (const { url, it } of items) {
    const h = html(url);
    if (!h) { pageFaults.push(`${url} not built`); continue; }
    const cv = coverOf(it, covers);
    const fig = figureOf(h);
    if (!cv) { if (fig) pageFaults.push(`${url} shows a picture it has none for`); continue; }
    const img = tags(fig, "img")[0] || {};
    const source = tags(fig, "source")[0] || {};
    const ok = source.type === "image/avif" && source.srcset === cv.avif
      && img.src === cv.jpg && flatQ(img.alt) === flatQ(cv.alt) && cv.alt.length > 0
      && img.width === String(cv.pageSize[0]) && img.height === String(cv.pageSize[1])
      && img.loading === "lazy" && /<figcaption/.test(fig);
    if (!ok) pageFaults.push(`${url}`); else shown++;
  }
  chk(pageFaults.length === 0, `${shown} item pages show their picture with alt, width, height, lazy loading and AVIF; the rest show none`, pageFaults.slice(0, 8).join(" "));
  /* The list rows: one thumbnail or one empty space each. */
  for (const [url, all] of [["/library/", books], ["/stories/", stories], ["/parables/", parables]]) {
    /* The page's own rows, not its scripts (the library draws the rows a
       search finds from a template in its script). The library shows a
       hundred books to a page (wave6), so its rows are the books whose
       slugs the page carries. */
    const h = html(url).replace(/<script\b[\s\S]*?<\/script>/g, "");
    const onPage = new Set([...h.matchAll(/data-slug=["']?([^"'\s>]+)/g)].map((m) => m[1]));
    const list = url === "/library/" ? all.filter((b) => onPage.has(b.slug)) : all;
    const rows = tags(h, "li").filter((a) => /(^|\s)lib-item(\s|$)/.test(a.class || "")).length;
    const imgs = tags(h, "img").filter((a) => /(^|\s)lib-item__cover(\s|$)/.test(a.class || ""));
    const thumbs = imgs.filter((a) => a.alt === "" && a.width && a.height && a.loading === "lazy" && a.src.startsWith("/assets/img/covers/thumbs/"));
    const empties = tags(h, "span").filter((a) => /lib-item__cover--none/.test(a.class || "")).length;
    const want = withCover(list);
    chk(rows === list.length && imgs.length === thumbs.length && thumbs.length === want && thumbs.length + empties === rows,
      `${url}: ${thumbs.length} thumbnails and ${empties} empty spaces in ${rows} rows`, `rows ${rows}, items ${list.length} of ${all.length}, covered ${want}`);
    const kb = Buffer.byteLength(h) / 1024;
    console.log(`        ${url} is ${kb.toFixed(0)} KB of HTML`);
  }
  /* Every picture the pages name is in the build, and none is from
     another host. */
  const urls = new Set();
  const foreign = [];
  for (const u of ["/library/", "/stories/", "/parables/", ...items.map((x) => x.url)]) {
    const h = html(u);
    for (const a of [...tags(h, "img"), ...tags(h, "source")]) {
      for (const v of [a.src, a.srcset].filter(Boolean)) {
        if (/^(https?:)?\/\//.test(v)) foreign.push(`${u}: ${v}`);
        else if (v.startsWith("/assets/img/covers/")) urls.add(v);
      }
    }
  }
  const notBuilt = [...urls].filter((u) => !fs.existsSync(site(u)));
  chk(urls.size > 0 && notBuilt.length === 0, `all ${urls.size} cover files the pages name are in the build`, notBuilt.slice(0, 5).join(" "));
  chk(foreign.length === 0, "no picture on these pages comes from another host", foreign.slice(0, 5).join(" "));
}

if (!BASE) {
  console.log("\nE. skipped: set BASE_URL to a server of this build for the browser checks");
} else {
  console.log("\nE. in a browser");
  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  const host = new URL(BASE).host;
  try {
    /* Layout shift on an item page, from the first paint until its
       picture has loaded, measured by the browser. */
    const firstWith = (list, dir, key = "slug") => { const it = list.find((x) => coverOf(x, covers)); return it ? `/${dir}/${it[key]}/` : null; };
    for (const url of [firstWith(books, "library"), firstWith(stories, "stories"), firstWith(parables, "parables", "id")].filter(Boolean)) {
      for (const vp of [{ width: 1366, height: 900 }, { width: 390, height: 844 }]) {
        const ctx = await browser.newContext({ viewport: vp, serviceWorkers: "block" });
        const page = await ctx.newPage();
        const other = [];
        page.on("request", (r) => { const u = new URL(r.url()); if (r.resourceType() === "image" && u.host !== host) other.push(r.url()); });
        await page.addInitScript(() => {
          window.__cls = 0;
          new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true });
        });
        await page.goto(BASE + url, { waitUntil: "load" });
        const img = page.locator(".item-cover img");
        await img.evaluate((el) => el.complete || new Promise((r) => { el.onload = el.onerror = r; }));
        await page.waitForTimeout(300);
        const r = await page.evaluate(() => {
          const el = document.querySelector(".item-cover img");
          return { cls: window.__cls, w: el.naturalWidth, src: el.currentSrc, alt: el.alt };
        });
        chk(r.cls < 0.01 && r.w > 0 && /\.avif$/.test(r.src) && r.alt && other.length === 0,
          `${url} at ${vp.width}px: layout shift ${r.cls.toFixed(4)}, the AVIF shows, alt "${r.alt.slice(0, 50)}"`, other.join(" "));
        await ctx.close();
      }
    }
    /* The lists: only the thumbnails near the screen load at first,
       the page is ready quickly, and nothing comes from another host. */
    for (const [url, list] of [["/library/", books], ["/stories/", stories], ["/parables/", parables]]) {
      const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block" });
      const page = await ctx.newPage();
      const thumbs = [], other = [];
      page.on("request", (r) => {
        const u = new URL(r.url());
        if (u.host !== host && r.resourceType() === "image") other.push(r.url());
        if (u.pathname.startsWith("/assets/img/covers/")) thumbs.push(u.pathname);
      });
      await page.addInitScript(() => {
        window.__cls = 0;
        new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true });
      });
      const t0 = Date.now();
      await page.goto(BASE + url, { waitUntil: "load" });
      const loadMs = Date.now() - t0;
      await page.waitForTimeout(500);
      const first = thumbs.length;
      const total = withCover(list);
      const cls = await page.evaluate(() => window.__cls);
      chk(first < Math.min(total, 60) || total < 20, `${url}: ${first} of ${total} thumbnails load with the page (the rest wait), in ${loadMs} ms`);
      /* Still fast: the list loads about as quickly as it does with the
         covers refused, measured here and now (the best of two each), so
         a busy machine does not fail it. */
      const timeLoad = async (block) => {
        let best = Infinity;
        for (let i = 0; i < 2; i++) {
          const c = await browser.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block" });
          const pg = await c.newPage();
          if (block) await pg.route("**/assets/img/covers/**", (r) => r.abort());
          const t = Date.now();
          await pg.goto(BASE + url, { waitUntil: "load" });
          best = Math.min(best, Date.now() - t);
          await c.close();
        }
        return best;
      };
      const without = await timeLoad(true), withCovers = await timeLoad(false);
      chk(withCovers <= without * 1.25 + 300 && cls < 0.01, `${url}: loads about as fast with the covers as without, with no layout shift`, `${withCovers} ms with, ${without} ms without, shift ${cls.toFixed(4)}`);
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
      await page.waitForTimeout(800);
      chk(thumbs.length > first || total <= first, `${url}: scrolling loads the thumbnails that come into view`, `${first} then ${thumbs.length}`);
      chk(other.length === 0, `${url}: no picture from another host`, other.slice(0, 3).join(" "));
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
}
process.exitCode = fail ? 1 : 0;
