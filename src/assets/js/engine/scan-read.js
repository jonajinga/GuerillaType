/* Reading a PDF that holds pictures of pages (release 504;
   notes/scanned-pdfs.md, plans/your-texts.md decision 12).

   The page asks first (pages/texts-add-boot.js). Only when a person
   presses Read the pages does anything here reach the reader's files,
   and this is the one module that names them: the one folder under
   /assets/vendor/ that scripts/vendor-libs.mjs fills, with the one
   dynamic import() below. No page, no style sheet, no precache list and
   no other module names it (scripts/check-scan-read.mjs holds that).

   What the reader is: a text-recognition engine compiled to WebAssembly,
   with its English data, run in a worker of its own. Every file it needs
   is set by address below, so none is fetched from any other server; the
   pages and the words never leave the device. It reads English only.

   Kept for next time: the files are written to a Cache of their own,
   named for the version folder, when the person agrees to the download.
   The service worker (src/sw.njk) answers a request for them from that
   cache before the network, and its activate step leaves a cache named
   gt-scan-reader-* alone, so the files stay while the version folder is
   the same and a second scan fetches nothing, offline included. They are
   in no precache list: nobody who never reads a scan downloads a byte.

   Each page is drawn to a canvas with the PDF.js the site already
   serves, handed to the reader as an encoded picture one page at a time,
   and the canvas is let go. The reader's engine is let go and started
   again every RECYCLE pages, so a long book cannot grow its memory
   without end. */

import { openPdf, PDFJS_FILES } from "./import-parsers.js";

const DIR = "/assets/vendor/tesseract-7.0.0/";
export const CACHE = "gt-scan-reader-7.0.0";
const CACHE_PREFIX = "gt-scan-reader-";

const WRAPPER = "tesseract.esm.min.js";
const WORKER = "worker.min.js";
const DATA = "eng.traineddata.gz";
/* The engine in two builds, with and without the faster instructions;
   each is a loader and the WebAssembly it loads. */
const CORE = { simd: "tesseract-core-simd-lstm", plain: "tesseract-core-lstm" };

/* About 150 dots to the inch: a letter page is 1275 by 1650, about two
   million pixels, which a phone holds. Measured on a dense page of body
   text (release 504): 200 dots to the inch read no better than 150 (the
   same share of words right, within half a percent) and took 15 percent
   longer; 110 lost a point or two on small print. */
export const LONG_SIDE = 1650;
const MAX_SCALE = 4;
const RECYCLE = 100;

/* A tiny WebAssembly module that only a browser with the faster
   instructions accepts: a function that returns a 128-bit vector. */
const SIMD_PROBE = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]);
export function hasSimd() {
  try { return typeof WebAssembly === "object" && WebAssembly.validate(SIMD_PROBE); } catch { return false; }
}

/* Whether this browser can read pictures of pages at all. */
export function supported() {
  return typeof WebAssembly === "object" && typeof Worker === "function" && typeof document !== "undefined"
    && !!document.createElement("canvas").getContext;
}
export const canKeep = () => typeof caches === "object" && caches !== null && typeof caches.open === "function";

/* How long a page of ordinary book text takes on this device, in whole
   seconds, for the question that is asked before a scan is read. The
   reader itself runs in a worker, where its speed cannot be tried
   without loading it, so this times a short fixed piece of integer work
   on the page and scales what the reader took for an ordinary page
   (PAGE_SECONDS, about 30 lines of 11 point type) on the machine that
   BASE_MS was taken on. About 10 million steps: some 20 milliseconds on a
   laptop and less than 200 on a slow phone, so the page never stops for
   it. A guess, said as one ("about"); once pages are being read the page
   says the time left from the pages' own times. */
const PAGE_SECONDS = 2;
const BASE_MS = 20;
export function secondsAPage() {
  const a = new Uint32Array(4096);
  let x = 1, s = 0;
  for (let i = 0; i < 200000; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; a[i & 4095] = x; }
  const t0 = performance.now();
  for (let i = 0; i < 10000000; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; a[i & 4095] = x; s += a[(i * 7) & 4095] & 255; }
  const ms = performance.now() - t0 + (s === -1 ? 1 : 0);
  return Math.max(1, Math.round(PAGE_SECONDS * Math.min(30, Math.max(1, ms / BASE_MS))));
}

/* The files a browser needs, by name. */
export function filesFor(simd) {
  const core = simd ? CORE.simd : CORE.plain;
  return [WRAPPER, WORKER, core + ".js", core + ".wasm", DATA];
}

/* The bytes still to fetch: `sizes` maps a file name to its size (the
   build writes it on the page, from the files themselves), `have` is the
   list of names already kept. */
export function bytesToFetch(sizes, simd, have = []) {
  let n = 0;
  for (const f of filesFor(simd)) if (!have.includes(f)) n += Number(sizes && sizes[f]) || 0;
  return n;
}

/* Which of the files are already in the cache. Reads no network. */
export async function keptNames(simd) {
  if (!canKeep()) return [];
  try {
    if (!(await caches.has(CACHE))) return [];
    const c = await caches.open(CACHE);
    const have = [];
    for (const f of filesFor(simd)) if (await c.match(DIR + f)) have.push(f);
    return have;
  } catch { return []; }
}

/* Fetch what is not kept yet, and keep it. onBytes(n) is called with
   each chunk's size as it arrives, so the page can say how far it is. */
export async function keepReader(simd, sizes, { onBytes, signal } = {}) {
  const cache = canKeep() ? await caches.open(CACHE) : null;
  const have = await keptNames(simd);
  for (const f of filesFor(simd)) {
    if (have.includes(f)) continue;
    const url = DIR + f;
    const res = await fetch(url, { signal });
    if (!res.ok || !res.body) throw new Error("The text reader did not download. Check your connection and try again.");
    const count = res.clone();
    const put = cache ? cache.put(url, res) : count.arrayBuffer().then(() => {});
    if (cache) {
      const rd = count.body.getReader();
      for (;;) {
        const { done, value } = await rd.read();
        if (done) break;
        if (onBytes) onBytes(value.length);
      }
    }
    await put;
    if (!cache && onBytes) onBytes(Number(sizes && sizes[f]) || 0);
  }
  /* An older version's files go once this one is whole. */
  if (cache) {
    try { for (const k of await caches.keys()) if (k.startsWith(CACHE_PREFIX) && k !== CACHE) await caches.delete(k); } catch {}
  }
}

/* Keep what reading a PDF needs, the PDF.js module and its worker, in the
   same cache, so a second read works with no network whatever the browser's
   own cache holds. They were just fetched to look at the PDF, so they are
   asked for with force-cache: the browser's copy answers, and only a browser
   that no longer has one fetches them again. Not part of the size the
   question names. A browser with no cache to keep them in does nothing. */
export async function keepPdfReader() {
  if (!canKeep()) return;
  try {
    const cache = await caches.open(CACHE);
    for (const url of PDFJS_FILES) {
      if (await cache.match(url)) continue;
      const res = await fetch(url, { cache: "force-cache" });
      if (res.ok) await cache.put(url, res);
    }
  } catch {}
}

/* The reader, started. */
async function startReader(simd) {
  const mod = await import(/* @vite-ignore */ DIR + WRAPPER);
  const T = mod.default || mod;
  return T.createWorker("eng", 1, {
    workerPath: DIR + WORKER,
    corePath: DIR + (simd ? CORE.simd : CORE.plain) + ".js",
    langPath: DIR,
    gzip: true,
    cacheMethod: "none",
    workerBlobURL: false,
    errorHandler: () => {},
  });
}

/* A page's lines from what the reader gave back: a blank line between
   paragraphs, and the first line of each opens one. The same shape as
   engine/import-parsers.js markParagraphStarts() gives a PDF's own text,
   so the running heads, the cleanup and the chapters follow it as they
   follow any PDF. */
export function linesOf(text) {
  const out = [];
  for (const para of String(text || "").split(/\n[ \t]*\n+/)) {
    const lines = para.split("\n").map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);
    lines.forEach((l, i) => out.push({ text: l, start: i === 0 }));
  }
  return out;
}

const nextFrame = () => new Promise((r) => setTimeout(r, 0));

/* One page drawn white-backed to a canvas, then encoded. The canvas is
   let go as soon as it is encoded. */
async function pageBlob(page) {
  const v1 = page.getViewport({ scale: 1 });
  const scale = Math.min(MAX_SCALE, LONG_SIDE / Math.max(v1.width, v1.height));
  const vp = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.floor(vp.width));
  canvas.height = Math.max(1, Math.floor(vp.height));
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport: vp }).promise;
  const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
  canvas.width = canvas.height = 0;
  if (typeof page.cleanup === "function") page.cleanup();
  if (!blob) throw new Error("A page could not be drawn.");
  return blob;
}

/* Read the pictures of a PDF, a page at a time.

   opts.simd        which build of the engine (hasSimd())
   opts.onPage      ({ done, total, failed }) after each page
   opts.onStart     () once the reader is running, before the first page
   opts.stop        { stopped: boolean } the page sets .stopped to stop
   opts.first       the first page to read from (1)
   opts.last        the last page (the end)

   Returns { pages, read, failed, total, stopped, ms } where pages holds
   one entry per page tried, in order, each an array of { text, start }
   (a page that failed holds none). A stop ends the page in flight and
   keeps the ones read. */
export async function readPictures(bytes, opts = {}) {
  const { simd = hasSimd(), onPage, onStart, stop = { stopped: false } } = opts;
  const doc = await openPdf(bytes);
  const total = doc.numPages;
  const last = Math.min(total, opts.last || total);
  const first = Math.max(1, opts.first || 1);
  const want = last - first + 1;
  const pages = [];
  const ms = [];
  let failed = 0;
  let worker = null;
  let wake = null;
  const stopped = new Promise((r) => { wake = r; });
  const watch = setInterval(() => { if (stop.stopped) { clearInterval(watch); wake("stop"); } }, 100);
  const race = (p) => Promise.race([p, stopped]);
  try {
    const starting = startReader(simd);
    starting.catch(() => {});
    worker = await race(starting);
    if (worker === "stop") {
      worker = null;
      starting.then((w) => w.terminate()).catch(() => {});
      return { pages, read: 0, failed, total: want, stopped: true, ms };
    }
    if (onStart) onStart();
    let ahead = doc.getPage(first).then(pageBlob);
    ahead.catch(() => {});
    let sinceStart = 0;
    let streak = 0;
    for (let n = first; n <= last; n++) {
      if (stop.stopped) break;
      const t0 = performance.now();
      let lines = [];
      let blob = null;
      try { blob = await race(ahead); } catch { blob = null; }
      if (blob === "stop") break;
      // The next page is drawn while this one is read.
      if (n < last) { ahead = doc.getPage(n + 1).then(pageBlob); ahead.catch(() => {}); }
      if (blob) {
        try {
          const r = await race(worker.recognize(blob));
          if (r === "stop") break;
          lines = linesOf(r && r.data && r.data.text);
          streak = 0;
        } catch {
          failed++;
          streak++;
        }
      } else { failed++; streak++; }
      pages.push(lines);
      ms.push(Math.round(performance.now() - t0));
      if (onPage) onPage({ done: pages.length, total: want, failed });
      await nextFrame();
      /* A reader that fails again and again will not get better. */
      if (streak >= 3) break;
      sinceStart++;
      if (sinceStart >= RECYCLE && n < last) {
        sinceStart = 0;
        try { await worker.terminate(); } catch {}
        worker = null;
        const again = startReader(simd);
        again.catch(() => {});
        worker = await race(again);
        if (worker === "stop") { worker = null; again.then((w) => w.terminate()).catch(() => {}); break; }
      }
    }
    return { pages, read: pages.length - failed, failed, total: want, stopped: !!stop.stopped, gaveUp: streak >= 3, ms };
  } finally {
    clearInterval(watch);
    if (worker && worker !== "stop") { try { await worker.terminate(); } catch {} }
    try { if (typeof doc.destroy === "function") doc.destroy(); } catch {}
  }
}
