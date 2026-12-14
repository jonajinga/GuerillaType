#!/usr/bin/env node
/* Reading a PDF that holds pictures of pages (release 513; plans/your-texts.md
   finding 31 and decision 12; notes/scanned-pdfs.md; engine/scan-read.js,
   pages/texts-add-boot.js, src/sw.njk, scripts/vendor-libs.mjs).

   The text reader (a recognition engine in WebAssembly, with its English
   data) is several megabytes. It is vendored under src/assets/vendor/, and
   it must be fetched and run only when a person has chosen a scanned PDF
   and pressed Read the pages: no page may load it unasked, nothing may
   reach another server for it, and the words never leave the device.

   Node half (no browser):
     A. The vendored folder: the files the page needs, their licences, no
        source maps; the sizes the Add page carries are the files' sizes.
     B. Nothing names the reader unasked: no built page names it in a
        script, link, preload or modulepreload; the service worker's
        precache list names none of it; in the source one module names
        its folder, with one dynamic import(), and no module imports that
        module statically.
     C. The service worker spares the reader's cache and answers its files
        from it; the folder has a cache rule in _headers.
     D. The fixture: a PDF with no text layer, under 200 KB, three pages.

   Browser half (this gate serves the build itself, counts every request
   the server gets, and fails on a request to any other origin during a
   read), in both builds:
     E. No page loads it unasked: the home page, practice, Your texts, Add a
        text (before any file, after a text PDF, after a .txt, after an
        EPUB), a text's page, stats, settings, the guide and lessons make no
        request for any file of the folder, and the cache for it is empty.
        A text PDF, an EPUB and a .txt are read as before and load none of
        the reader.
     F. A scanned PDF asks first: the question names the size (the sum of
        the files' sizes), says English, on the device; nothing is fetched.
        Cancel loads nothing.
     G. Read the pages: progress ("Reading page N of M") and Stop; every
        request is to this site's origin; each file of the reader is
        fetched once; the preview holds the fixture's sentences (at least
        95 percent of the words right); it says once that the text was read
        from pictures; nothing is stored before Save text, and Save text
        stores it; nothing is sent to analytics.
     H. Stop part way keeps the pages read and says how many.
     I. A second read, with the network cut and the worker in control, says
        nothing is fetched, works, and the server sees no request at all.
     J. 390 px: the question, the progress and the preview do not overflow
        or cut a word off.

   Usage: node scripts/check-scan-read.mjs              (node half)
          PORT=<free> node scripts/check-scan-read.mjs   (both; serves _site itself)
   GT_ACCOUNTS=1 for the accounts build. SHOTS=<dir> also takes the
   screenshots of the question, the progress and the preview. */
import { createServer } from "node:http";
import { readFile, readdir, stat, mkdtemp } from "node:fs/promises";
import { existsSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, normalize, relative, resolve } from "node:path";
import { chromium } from "./lib/gate-browser.mjs";
import * as F from "./lib/your-texts-fixtures.mjs";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x && !ok ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const eq = (a, b, n) => chk(JSON.stringify(a) === JSON.stringify(b), n, `got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err?.message ?? err}`);
  console.log("\nRUN ABORTED: the counts below are partial.");
  process.exit(1);
});

const ROOT = resolve(process.env.SITE || "_site");
const VENDOR = resolve("src/assets/vendor");
const FIX = resolve("scripts/fixtures/your-texts");
try { await stat(join(ROOT, "index.html")); } catch {
  console.log(`  FAIL  ${ROOT}/index.html is missing: build first`);
  console.log("\n0 passed, 1 failed"); process.exit(1);
}

const walk = async (dir, keep = () => true) => {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...await walk(p, keep));
    else if (keep(p)) out.push(p);
  }
  return out;
};

/* ══ A. The vendored folder ═════════════════════════════════════════ */
console.log("\n## A. The vendored folder");
const folder = (await readdir(VENDOR)).filter((d) => /^tesseract-\d/.test(d)).sort().pop() || "";
const FDIR = join(VENDOR, folder);
chk(!!folder, "A. src/assets/vendor/ holds a tesseract-<version> folder", folder);
const have = folder ? (await readdir(FDIR)).sort() : [];
const NEED = ["tesseract.esm.min.js", "worker.min.js", "tesseract-core-simd-lstm.js", "tesseract-core-simd-lstm.wasm", "tesseract-core-lstm.js", "tesseract-core-lstm.wasm", "eng.traineddata.gz"];
chk(NEED.every((f) => have.includes(f)), "A. the wrapper, its worker, the engine in both builds and the English data are there", NEED.filter((f) => !have.includes(f)).join(" "));
chk(have.includes("LICENSE") && have.includes("LICENSE-core") && have.includes("NOTICES.txt"), "A. with their licences and the notices of what they bundle");
chk(!have.some((f) => /\.map$|\.md$/i.test(f)) && have.every((f) => NEED.includes(f) || /^LICENSE|^NOTICES/.test(f)), "A. and nothing else: no source maps, docs or other data", have.join(" "));
chk(/Apache License/.test(await readFile(join(FDIR, "LICENSE"), "utf8")) && /Apache License/.test(await readFile(join(FDIR, "LICENSE-core"), "utf8")), "A. both licences are Apache-2.0");
const noticeTxt = await readFile(join(FDIR, "NOTICES.txt"), "utf8");
chk(!/\bGPL\b|AGPL|\bLGPL\b/.test(noticeTxt.replace(/its LGPL test files are not part of the build/, "")), "A. the notices name no GPL, AGPL or LGPL part");
const real = {};
for (const f of NEED) real[f] = statSync(join(FDIR, f)).size;
const addHtml = await readFile(join(ROOT, "texts", "add", "index.html"), "utf8");
const m = /id=["']?scan-ask["']?[^>]*data-sizes='([^']*)'/.exec(addHtml);
let carried = {};
try { carried = JSON.parse((m || [])[1] || "{}"); } catch {}
eq(Object.fromEntries(Object.entries(carried).sort()), Object.fromEntries(Object.entries(real).sort()), "A. the sizes the Add page carries are the files' own sizes, read at build time");
const builtDir = join(ROOT, "assets", "vendor", folder);
for (const f of NEED) {
  chk(existsSync(join(builtDir, f)) && statSync(join(builtDir, f)).size === real[f], `A. the build serves ${f} at its own size`);
}
const SIMD_TOTAL = real["tesseract.esm.min.js"] + real["worker.min.js"] + real["tesseract-core-simd-lstm.js"] + real["tesseract-core-simd-lstm.wasm"] + real["eng.traineddata.gz"];
const PLAIN_TOTAL = SIMD_TOTAL - real["tesseract-core-simd-lstm.js"] - real["tesseract-core-simd-lstm.wasm"] + real["tesseract-core-lstm.js"] + real["tesseract-core-lstm.wasm"];
console.log(`  info  the reader: ${(SIMD_TOTAL / 1e6).toFixed(2)} MB to fetch with the faster instructions, ${(PLAIN_TOTAL / 1e6).toFixed(2)} MB without; ${((SIMD_TOTAL + real["tesseract-core-lstm.js"] + real["tesseract-core-lstm.wasm"]) / 1e6).toFixed(2)} MB in the repository besides licences`);

/* ══ B. Nothing names the reader unasked ═══════════════════════════ */
console.log("\n## B. Nothing names the reader unasked");
const pages = await walk(ROOT, (p) => p.endsWith(".html"));
let naming = [];
let tagNaming = [];
for (const p of pages) {
  const h = await readFile(p, "utf8");
  if (/vendor\/tesseract/i.test(h)) naming.push(relative(ROOT, p));
  for (const t of h.match(/<(script|link)\b[^>]*>/gi) || []) if (/tesseract/i.test(t)) tagNaming.push(relative(ROOT, p) + " " + t.slice(0, 80));
}
chk(pages.length > 100, `B. ${pages.length} built pages were read`);
chk(!naming.length, "B. no built page names a file of the reader's folder", naming.slice(0, 3).join(", "));
chk(!tagNaming.length, "B. no script, link, preload or modulepreload of any page names it", tagNaming.slice(0, 3).join(", "));
const sw = await readFile(join(ROOT, "sw.js"), "utf8");
{
  const a = sw.indexOf("const SHELL_URLS = [");
  const list = sw.slice(a, sw.indexOf("];", a));
  chk(a > 0 && list.length > 100 && !/tesseract/i.test(list), "B. the service worker's precache list names none of it");
}
const swSrc = await readFile("src/sw.njk", "utf8");
chk(!/tesseract-\d/.test(swSrc), "B. the service worker names no version of the folder");
const jsFiles = await walk(resolve("src/assets/js"), (p) => p.endsWith(".js"));
const namers = [];
for (const p of jsFiles) if (/vendor\/tesseract/.test(await readFile(p, "utf8"))) namers.push(relative(resolve("src/assets/js"), p));
eq(namers, ["engine/scan-read.js"], "B. in the scripts, one module names the reader's folder");
const mod = await readFile("src/assets/js/engine/scan-read.js", "utf8");
const body = mod.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
eq((body.match(/\bimport\s*\(/g) || []).length, 1, "B. and it has one dynamic import()");
chk(/import\(\s*(?:\/\*[^*]*\*\/\s*)?DIR \+ WRAPPER\s*\)/.test(mod.replace(/\/\*\s*@vite-ignore\s*\*\//g, "")), "B. of the folder's wrapper");
const statics = [];
for (const p of jsFiles) {
  const t = await readFile(p, "utf8");
  if (/\bfrom\s+["'][^"']*scan-read\.js/.test(t) || /^\s*import\s+["'][^"']*scan-read\.js/m.test(t)) statics.push(relative(resolve("src/assets/js"), p));
}
eq(statics, [], "B. no module imports it statically");
const dyn = [];
for (const p of jsFiles) if (/import\(\s*["'][^"']*scan-read\.js/.test(await readFile(p, "utf8"))) dyn.push(relative(resolve("src/assets/js"), p));
eq(dyn, ["pages/texts-add-boot.js"], "B. only Add a text imports it, dynamically");
const boot = await readFile("src/assets/js/pages/texts-add-boot.js", "utf8");
chk(!/^import .*scan-read/m.test(boot), "B. at the top of the page's script there is no import of it");
const built = await readdir(join(ROOT, "assets", "vendor"));
chk(built.includes(folder), "B. the build carries the folder");

/* ══ C. The worker and the headers ═════════════════════════════════ */
console.log("\n## C. The worker and the headers");
chk(/SCAN_CACHE_PREFIX\s*=\s*"gt-scan-reader-"/.test(sw) && /!k\.startsWith\(SCAN_CACHE_PREFIX\)/.test(sw), "C. activate leaves the caches named gt-scan-reader-* alone");
{
  chk(/keptVendor = url\.pathname\.startsWith\("\/assets\/vendor\/tesseract-"\) \|\| url\.pathname\.startsWith\("\/assets\/vendor\/pdfjs-"\)/.test(sw), "C. only the reader's folder and PDF.js's are answered from the kept copy; every other vendored file passes through");
  const at = sw.indexOf('if (keptVendor) {\n    event.respondWith');
  const branch = at > 0 ? sw.slice(at, sw.indexOf("return;\n  }", at)) : "";
  chk(branch.length > 60 && /caches\.match\(req/.test(branch) && /return fetch\(req\)/.test(branch) && !/\.put\(|\.add\(/.test(branch), "C. its files are answered from that cache, else from the network, and the worker keeps nothing itself", branch.slice(0, 120));
}
const headers = await readFile("src/_headers", "utf8");
chk(new RegExp(`/assets/vendor/${folder.replace(/\./g, "\\.")}/\\*\\n\\s+Cache-Control: public, max-age=31536000, immutable`).test(headers), "C. _headers gives the folder a year, immutable");
chk(!/Content-Security-Policy|worker-src/i.test(headers) && !/Content-Security-Policy/i.test(await readFile("src/_includes/layouts/base.njk", "utf8")), "C. the site sets no Content-Security-Policy, so a worker and WebAssembly from this site need no change");

/* ══ D. The fixture ════════════════════════════════════════════════ */
console.log("\n## D. The fixture");
const SCAN_PDF = await readFile(join(FIX, "scanned-sample.pdf"));
const EXPECTED = (await readFile(join(FIX, "scanned-sample.expected.txt"), "utf8")).trim();
chk(SCAN_PDF.length < 200 * 1024, `D. scanned-sample.pdf is under 200 KB (${SCAN_PDF.length} bytes)`);
chk(SCAN_PDF.subarray(0, 5).toString() === "%PDF-" && (SCAN_PDF.toString("latin1").match(/\/Type \/Page\b/g) || []).length === 3, "D. it is a PDF of three pages");
chk(!/\/Font\b|\bBT\b|\bTj\b/.test(SCAN_PDF.toString("latin1").replace(/stream[\s\S]*?endstream/g, (s) => (/DCT|\xff\xd8/.test(s) ? "" : s))) && /\/DCTDecode/.test(SCAN_PDF.toString("latin1")), "D. its pages are pictures, with no font and no text object");

if (!process.env.BASE_URL && !process.env.PORT) {
  console.log(`\nscan-read: ${pass} passed, ${fail} failed (node half; set PORT for the browser half)`);
  process.exit(fail ? 1 : 0);
}

/* ══ the browser half ═════════════════════════════════════════════ */
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".wasm": "application/wasm", ".gz": "application/gzip",
  ".txt": "text/plain; charset=utf-8", ".ico": "image/x-icon", ".webmanifest": "application/manifest+json",
};
/* Every request the server gets, in order. A file under /assets/vendor/ is
   served as src/_headers says (a year, immutable), the rest uncached. */
const seen = [];
const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  seen.push({ method: req.method, path: url.pathname });
  if (url.pathname === "/api/online") { res.writeHead(200, { "content-type": "application/json" }); return res.end("{}"); }
  let p = decodeURIComponent(url.pathname);
  if (p.endsWith("/")) p += "index.html";
  const file = normalize(join(ROOT, p));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  try {
    const bodyBuf = await readFile(file);
    const long = url.pathname.startsWith("/assets/vendor/") || url.pathname.startsWith("/assets/js/");
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream", "cache-control": long ? "public, max-age=31536000, immutable" : "no-cache" });
    res.end(bodyBuf);
  } catch { res.writeHead(404); res.end("not found"); }
});
const PORT = Number(process.env.PORT) || 8800 + Math.floor(Math.random() * 15);
await new Promise((r) => server.listen(PORT, "127.0.0.1", r));
const B = `http://127.0.0.1:${PORT}`;
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";
const TMP = await mkdtemp(join(tmpdir(), "gt-scan-"));
console.log(`\n(browser half: ${ACCOUNTS ? "accounts on" : "accounts off"}, ${B})`);

const browser = await chromium.launch();
const errors = [];
let outside = [];   // requests to any host but this one
async function context({ width = 1366, height = 900 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, serviceWorkers: "allow", deviceScaleFactor: process.env.SHOTS ? 2 : 1 });
  await ctx.addInitScript(() => {
    window.__ttEvents = [];
    window.umami = { track: (name, props) => { window.__ttEvents.push({ name, props: props || {} }); } };
  });
  return ctx;
}
async function page(ctx) {
  const p = await ctx.newPage();
  p.on("pageerror", (e) => { errors.push(String(e).slice(0, 200)); console.log("  PAGEERROR:", String(e).slice(0, 200)); });
  p.on("console", (m) => { if (m.type() === "error") { errors.push(m.text().slice(0, 200)); console.log("  CONSOLE:", m.text().slice(0, 200)); } });
  p.on("request", (r) => { const u = new URL(r.url()); if (u.origin !== B && /^https?:$/.test(u.protocol)) outside.push(r.url()); });
  p.on("response", (r) => { if (r.status() >= 400) console.log("  HTTP", r.status(), r.url()); });
  return p;
}
const vendorHits = (from = 0) => seen.slice(from).filter((s) => s.path.startsWith("/assets/vendor/" + folder + "/"));
const text = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); return e ? e.textContent.replace(/\s+/g, " ").trim() : null; }, sel);
const ready = (p) => p.waitForSelector('#uploader[data-ready="true"]', { state: "attached", timeout: 30000 });
const sideways = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const words = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9\s'-]/g, " ").split(/\s+/).filter(Boolean);
/* The share of the wanted words that came out, in order (a longest common
   subsequence over words), so a few wrong characters cost a word each. */
function wordsRight(got, want) {
  const a = words(got), b = words(want);
  const prev = new Array(a.length + 1).fill(0);
  for (let j = 1; j <= b.length; j++) {
    let diag = 0;
    for (let i = 1; i <= a.length; i++) {
      const keep = prev[i];
      prev[i] = a[i - 1] === b[j - 1] ? diag + 1 : Math.max(prev[i], prev[i - 1]);
      diag = keep;
    }
  }
  return b.length ? prev[a.length] / b.length : 1;
}
const cacheNames = (p) => p.evaluate(async () => (await caches.keys()).filter((k) => k.startsWith("gt-scan-reader-")));
const everything = (p) => p.evaluate(async () => {
  const out = { ls: {}, ss: {}, idb: {} };
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); out.ls[k] = localStorage.getItem(k); }
  for (let i = 0; i < sessionStorage.length; i++) { const k = sessionStorage.key(i); out.ss[k] = sessionStorage.getItem(k); }
  const dbs = (indexedDB.databases ? await indexedDB.databases() : []).map((d) => d.name).sort();
  for (const name of dbs) {
    out.idb[name] = await new Promise((res) => {
      const rq = indexedDB.open(name);
      rq.onerror = () => res("unreadable");
      rq.onsuccess = () => {
        const db = rq.result; const stores = [...db.objectStoreNames]; const all = {};
        if (!stores.length) { db.close(); return res(all); }
        const tx = db.transaction(stores, "readonly");
        let left = stores.length;
        for (const s of stores) { const g = tx.objectStore(s).getAll(); g.onsuccess = () => { all[s] = g.result; if (!--left) { db.close(); res(all); } }; g.onerror = () => { all[s] = "unreadable"; if (!--left) { db.close(); res(all); } }; }
      };
    });
  }
  return JSON.stringify(out);
});
/* Open Add a text with the worker in control. */
async function openAdd(p) {
  await p.goto(B + "/texts/add/", { waitUntil: "load" });
  await ready(p);
  await p.evaluate(async () => { await navigator.serviceWorker.ready; });
  await p.reload({ waitUntil: "load" });
  await ready(p);
  return p.evaluate(() => !!navigator.serviceWorker.controller);
}
const choose = (p, name, buffer, mimeType = "application/octet-stream") => p.setInputFiles("#uploader-file", { name, mimeType, buffer });
const ask = (p) => p.waitForSelector("#scan-ask:not([hidden])", { timeout: 60000 });
const done = (p) => p.waitForFunction(() => {
  const s = document.getElementById("import-status");
  return (s.dataset.kind === "ok" && !document.getElementById("import-preview").hidden) || s.dataset.kind === "bad";
}, null, { timeout: 240000 });
const shot = async (p, name) => { if (process.env.SHOTS) await p.screenshot({ path: join(process.env.SHOTS, name), fullPage: true }); };
const simdOf = (p) => p.evaluate(() => WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])));
const mbText = (n) => new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n / 1e6);

/* ══ E. No page loads it unasked ═══════════════════════════════════ */
console.log("\n## E. No page loads it unasked");
const ctxE = await context();
{
  const p = await page(ctxE);
  const textsPages = await import("./lib/texts-pages.mjs");
  await p.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
  await textsPages.clearTexts(p);
  await textsPages.seedTexts(p, [{ id: "c_scanread", title: "A short text", kind: "prose", chapters: [{ title: "One", paragraphs: ["A short text for a page to open."] }] }]);
  const list = ["/", "/practice/", "/lessons/", "/stats/", "/settings/", "/guide/", "/guide/your-texts/", "/texts/", "/texts/add/", "/texts/text/#c_scanread"];
  const before = seen.length;
  for (const path of list) {
    await p.goto(B + path, { waitUntil: "load" });
    await p.waitForTimeout(path === "/texts/add/" ? 1500 : 700);
  }
  /* Add a text again, after a text PDF, a .txt and an EPUB. */
  await p.goto(B + "/texts/add/", { waitUntil: "load" });
  await ready(p);
  await p.evaluate(async () => { await navigator.serviceWorker.ready; });
  const pdfPage = await ctxE.newPage();
  await pdfPage.setContent(F.pdfHtml());
  const TEXT_PDF = await pdfPage.pdf(F.PDF_OPTIONS);
  await pdfPage.close();
  for (const [name, buf] of [["salt-road.pdf", TEXT_PDF], ["notes.txt", Buffer.from("A plain text file with a few words in it, for the box.\n")], ["salt-road.epub", F.buildEpub()]]) {
    await choose(p, name, buf);
    await p.waitForFunction((n) => document.getElementById("import-status-text").textContent.includes("\u201c" + n + "\u201d") || document.getElementById("import-status").dataset.kind === "bad", name, { timeout: 60000 });
    await done(p);
    const st = await p.evaluate(() => document.getElementById("import-status").dataset.kind);
    chk(st === "ok", `E. ${name} is read as before`, await text(p, "#import-status-text"));
    chk(await p.$eval("#scan-ask", (e) => e.hidden), `E. ${name} asks nothing about pictures`);
    chk(await p.$eval("#scan-note", (e) => e.hidden), `E. ${name} carries no note about pictures`);
  }
  eq(vendorHits(before).map((s) => s.path), [], "E. no page and no text or EPUB or .txt made one request for the reader's folder");
  eq(await cacheNames(p), [], "E. and no cache for the reader exists");
  const all = seen.slice(before).map((s) => s.path);
  chk(all.some((s) => /pdfjs/.test(s)) && all.some((s) => /fflate/.test(s)), "E. (the PDF and EPUB readers did load, so the pages were really read)");
  await p.close();
}

/* ══ F. A scanned PDF asks first ═══════════════════════════════════ */
console.log("\n## F. A scanned PDF asks first");
const WANT = (await (async () => { const c = await context(); const p = await page(c); const simd = await (async () => { await p.goto(B + "/"); return simdOf(p); })(); await c.close(); return simd; })()) ? SIMD_TOTAL : PLAIN_TOTAL;
const ctx = await context();
const p = await page(ctx);
chk(await openAdd(p), "F. the service worker controls Add a text");
const mark = seen.length;
await choose(p, "scanned-sample.pdf", SCAN_PDF, "application/pdf");
await ask(p);
const q = (await text(p, "#scan-ask-text")).replace(/\u00a0/g, " ");
await shot(p, "ask.png");
chk(/^This PDF holds pictures of pages, not text\./.test(q), "F. it says what the PDF holds", q);
chk(q.includes(`about ${mbText(WANT)} MB`), `F. it names the size to fetch, from the files (${mbText(WANT)} MB)`, q);
chk(/fetched once and kept in this browser/.test(q) && /English, on your device/.test(q) && /takes a while/.test(q), "F. it says fetched once and kept, English, on your device, and slow", q);
chk(await p.$eval("#scan-read", (e) => !e.hidden && e.textContent.trim() === "Read the pages") && await p.$eval("#scan-cancel", (e) => !e.hidden && e.textContent.trim() === "Cancel") && await p.$eval("#scan-stop", (e) => e.hidden), "F. Read the pages and Cancel are shown, Stop is not");
chk(await p.$eval("#import-preview", (e) => e.hidden), "F. no preview is drawn yet");
await p.waitForTimeout(1500);
eq(vendorHits(mark).map((s) => s.path), [], "F. nothing of the reader was requested while it asks");
eq(await cacheNames(p), [], "F. and nothing is kept");
await p.click("#scan-cancel");
await p.waitForTimeout(800);
chk(await p.$eval("#scan-ask", (e) => e.hidden) && /Cancelled/.test(await text(p, "#import-status-text") || ""), "F. Cancel closes the question and says so", await text(p, "#import-status-text"));
eq(vendorHits(mark).map((s) => s.path), [], "F. Cancel loaded nothing");
eq(await cacheNames(p), [], "F. and kept nothing");
chk(await p.$eval("#paste-text", (e) => e.value === ""), "F. the box is still empty");

/* ══ G. Read the pages ═════════════════════════════════════════════ */
console.log("\n## G. Read the pages");
const beforeRead = await everything(p);
await choose(p, "scanned-sample.pdf", SCAN_PDF, "application/pdf");
await ask(p);
const g0 = seen.length;
outside = [];
const tracked0 = await p.evaluate(() => window.__ttEvents.length);
/* Every sentence the question's text holds on the way, whatever the speed. */
await p.evaluate(() => {
  window.__scanTexts = [];
  const el = document.getElementById("scan-ask-text");
  new MutationObserver(() => window.__scanTexts.push(el.textContent.replace(/\s+/g, " ").trim())).observe(el, { childList: true, characterData: true, subtree: true });
});
const t0 = Date.now();
await p.click("#scan-read");
await p.waitForFunction(() => window.__scanTexts && window.__scanTexts.length > 0, null, { timeout: 60000 });
await done(p);
const seenText = new Set(await p.evaluate(() => window.__scanTexts));
const readMs = Date.now() - t0;
const sawFetch = [...seenText].some((t) => /^Fetching the text reader: .* of .* MB\.$/.test(t));
chk(sawFetch, "G. it says how much has been fetched, in MB", [...seenText].slice(0, 3).join(" | "));
chk([...seenText].some((t) => /^Reading page \d+ of 3[.…]/.test(t)), "G. it says the page it is reading: Reading page N of 3", [...seenText].join(" | ").slice(0, 200));
const st = await p.evaluate(() => ({ kind: document.getElementById("import-status").dataset.kind, text: document.getElementById("import-status-text").textContent }));
chk(st.kind === "ok" && /^Read 3 pages of “scanned-sample\.pdf”: \d+ words\./.test(st.text), "G. it ends by saying how many pages were read and the words", st.text);
const hits = vendorHits(g0);
const per = {};
for (const h of hits) per[h.path.split("/").pop()] = (per[h.path.split("/").pop()] || 0) + 1;
chk(Object.keys(per).length === 5 && Object.values(per).every((n) => n === 1), "G. each of the reader's five files was fetched once", JSON.stringify(per));
const sum = Object.keys(per).reduce((a, f) => a + (real[f] || 0), 0);
eq(sum, WANT, "G. and the bytes fetched are the size the question named");
const pdfHits = {};
for (const h of seen.slice(mark).filter((x) => x.path.startsWith("/assets/vendor/pdfjs-"))) pdfHits[h.path.split("/").pop()] = (pdfHits[h.path.split("/").pop()] || 0) + 1;
chk(Object.keys(pdfHits).length > 0 && Object.values(pdfHits).every((n) => n === 1), "G. PDF.js's files were fetched once, and keeping them for offline cost no second download", JSON.stringify(pdfHits));
eq(outside, [], "G. every request during the read was to this site's own origin");
eq(await cacheNames(p), ["gt-scan-reader-7.0.0"], "G. the files are kept in a cache of their own");
chk(await p.evaluate(async () => { const c = await caches.open("gt-scan-reader-7.0.0"); const k = (await c.keys()).map((r) => new URL(r.url).pathname); return k.some((x) => /pdfjs-.*pdf\.min\.mjs$/.test(x)) && k.some((x) => /pdfjs-.*pdf\.worker\.min\.mjs$/.test(x)); }), "G. PDF.js's module and worker are kept in the same cache");
const box = await p.inputValue("#paste-text");
const right = wordsRight(box, EXPECTED);
chk(right >= 0.95, `G. the text holds the sentences: ${(right * 100).toFixed(1)} percent of the words are right (at least 95)`, box.slice(0, 200));
console.log(`  info  first read, fetch and three pages: ${(readMs / 1000).toFixed(1)} s`);
chk(!(await p.$eval("#scan-note", (e) => e.hidden)) && /read from pictures of pages, so it may hold mistakes/.test(await text(p, "#scan-note")) && /Edit/.test(await text(p, "#scan-note")), "G. the preview says once that it was read from pictures, may hold mistakes, and that Edit can fix them", await text(p, "#scan-note"));
chk(await p.$eval("#scan-ask", (e) => e.hidden), "G. the question is gone");
await shot(p, "done.png");
const after = await everything(p);
chk(after === beforeRead, "G. nothing was stored by reading it (local storage, session storage, every database)", after.slice(0, 200));
chk(!/smokehouse/.test(after), "G. none of its words are stored before Save text");
eq(await p.evaluate((n) => window.__ttEvents.length - n, tracked0), 0, "G. nothing about the PDF went to analytics");
chk(!errors.length, "G. no console error or page error", errors.join(" | "));
await p.click("#paste-save");
await p.waitForSelector("#import-done:not([hidden])", { timeout: 30000 });
chk(/smokehouse/.test(await everything(p)), "G. Save text stores it");

/* ══ H. Stop part way ══════════════════════════════════════════════ */
console.log("\n## H. Stop part way");
{
  await p.goto(B + "/texts/add/", { waitUntil: "load" });
  await ready(p);
  await choose(p, "scanned-sample.pdf", SCAN_PDF, "application/pdf");
  await ask(p);
  chk(/already kept in this browser, so nothing is fetched/.test(await text(p, "#scan-ask-text")), "H. with the reader kept, the question says so and names no download", await text(p, "#scan-ask-text"));
  chk(!/\bMB\b/.test(await text(p, "#scan-ask-text")), "H. …and names no size");
  await p.click("#scan-read");
  await p.waitForFunction(() => /Reading page 2 of 3/.test(document.getElementById("scan-ask-text").textContent), null, { timeout: 120000 });
  chk(await p.$eval("#scan-stop", (e) => !e.hidden) && await p.$eval("#scan-cancel", (e) => e.hidden), "H. while it reads, Stop is shown");
  await p.setViewportSize({ width: 390, height: 844 });
  await shot(p, "reading-390.png");
  await p.click("#scan-stop");
  await done(p);
  const s2 = await text(p, "#import-status-text");
  chk(/^Read [12] pages? of “scanned-sample\.pdf”: \d+ words\. You stopped it after [12] pages? of 3\./.test(s2), "H. Stop keeps the pages read and says how many", s2);
  const got = await p.inputValue("#paste-text");
  chk(/lamp/.test(got) && !/morning/.test(got), "H. the preview holds the first page and not the last", got.slice(0, 120));
  chk(!(await p.$eval("#scan-note", (e) => e.hidden)), "H. the note about pictures shows");
  await p.setViewportSize({ width: 1366, height: 900 });
}

/* ══ I. A second read, with the network cut ════════════════════════ */
console.log("\n## I. A second read, with the network cut");
{
  await p.goto(B + "/texts/add/", { waitUntil: "load" });
  await ready(p);
  chk(await p.evaluate(() => !!navigator.serviceWorker.controller), "I. the worker controls the page");
  /* The browser's own cache is emptied first, so that nothing can come from
     it: what the second read uses is what the page kept. */
  const cdp = await ctx.newCDPSession(p);
  await cdp.send("Network.clearBrowserCache");
  await ctx.setOffline(true);
  outside = [];
  await p.reload({ waitUntil: "load" }).catch(() => {});
  await ready(p);
  await choose(p, "scanned-sample.pdf", SCAN_PDF, "application/pdf");
  await ask(p);
  /* From here: the read itself (a reload asks the browser for its own
     things, a worker update check and the stubbed analytics script). */
  const i1 = seen.length;
  outside = [];
  const q2 = await text(p, "#scan-ask-text");
  chk(/already kept in this browser, so nothing is fetched/.test(q2), "I. offline, the question says the reader is kept", q2);
  await p.click("#scan-read");
  await done(p);
  const s3 = await p.evaluate(() => ({ kind: document.getElementById("import-status").dataset.kind, text: document.getElementById("import-status-text").textContent }));
  chk(s3.kind === "ok" && /^Read 3 pages/.test(s3.text), "I. offline, all three pages are read", s3.text);
  const right2 = wordsRight(await p.inputValue("#paste-text"), EXPECTED);
  chk(right2 >= 0.95, `I. and the words are right: ${(right2 * 100).toFixed(1)} percent`);
  /* (The browser checks for a newer worker by itself, whatever the page does;
     that request carries nothing of the PDF and is left out.) */
  eq(seen.slice(i1).map((s) => s.path).filter((x) => x !== "/sw.js"), [], "I. the server was asked for nothing");
  eq(outside, [], "I. and nothing else was asked");
  eq(seen.slice(i1).filter((x) => x.path.startsWith("/assets/vendor/")).map((x) => x.path), [], "I. with the browser's own cache emptied, no vendored file was asked for: PDF.js and the reader came from what the page kept");
  await ctx.setOffline(false);
}

/* ══ K. 390 px ═════════════════════════════════════════════════════ */
console.log("\n## I2. A browser that never pressed Read the pages");
{
  const cf = await context();
  const f = await page(cf);
  await openAdd(f);
  await choose(f, "scanned-sample.pdf", SCAN_PDF, "application/pdf");
  await ask(f);
  await f.waitForTimeout(1200);
  eq(await f.evaluate(async () => (await caches.keys()).filter((k) => /scan|reader/.test(k))), [], "I. it has no cache for the reader at all, though PDF.js was fetched to look at the PDF");
  await cf.close();
}

console.log("\n## J. 390 px");
{
  const c390 = await context({ width: 390, height: 844 });
  const m = await page(c390);
  await openAdd(m);
  await choose(m, "scanned-sample.pdf", SCAN_PDF, "application/pdf");
  await ask(m);
  eq(await sideways(m), 0, "J. the question does not overflow at 390");
  const cut = (pg) => pg.evaluate(() => [...document.querySelectorAll("#scan-ask-text, #scan-ask .btn, #scan-note, #import-status-text")].filter((e) => !e.hidden && e.scrollWidth > e.clientWidth + 1).map((e) => e.id || e.textContent.slice(0, 20)));
  eq(await cut(m), [], "J. no word of it is cut off");
  await shot(m, "ask-390.png");
  await m.click("#scan-read");
  await m.waitForFunction(() => /Reading page/.test(document.getElementById("scan-ask-text").textContent), null, { timeout: 120000 });
  eq(await sideways(m), 0, "J. nor does the progress");
  eq(await cut(m), [], "J. and nothing of it is cut off");
  await done(m);
  eq(await sideways(m), 0, "J. nor the preview");
  eq(await cut(m), [], "J. and nothing of it is cut off");
  await shot(m, "done-390.png");
  await c390.close();
}

await browser.close();
server.close();
console.log(`\nscan-read: ${pass} passed, ${fail} failed (${ACCOUNTS ? "accounts on" : "accounts off"})`);
process.exit(fail ? 1 : 0);
