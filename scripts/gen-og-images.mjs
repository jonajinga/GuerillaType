#!/usr/bin/env node
/* Build-time Open Graph cards.
 *
 * Runs after Eleventy in `npm run build` and writes 38 PNGs into
 * _site/og/ (scripts/lib/og-cards.mjs lists them): one card for each kind
 * of text (og/<kind>.png), one result card for each mode a shared run
 * can come from (og/run/<mode>.png) and one for a run with no mode
 * (og/run.png). They are NOT in git (_site is ignored) -- they are built
 * on every deploy and uploaded by Cloudflare Pages, which only sends
 * files whose hash changed.
 *
 * Until release 218 there was a card for every book, story, idiom,
 * parable, poem, lesson and challenge, and a result card for every wpm
 * from 0 to 200: about 3,600 files, a fifth of what Cloudflare Pages
 * allows a site. The owner (29 November 2026): "I don't think we need
 * 3k+ preview images." A book or a story is now previewed by its cover
 * (src/library-detail.njk), and a shared run's link carries its speed in
 * its words (functions/r/index.js), not in its picture.
 *
 * Why pre-render instead of rendering on demand: the site is on the Workers
 * FREE plan, 10 ms CPU per request. satori + resvg is 60-250 ms. So
 * every card a share link can point at has to exist as a static file
 * before the request arrives.
 *
 *   OG_SKIP=1   skip the whole step (fast local builds, `npm run dev`)
 *   OG_FORCE=1  rebuild even when the PNG is newer than its sources
 *   OG_JOBS=n   pool size (default: os.availableParallelism())
 *   OG_CACHE=dir  keep every card drawn in <dir> (outside _site), named by
 *               a hash of all its input, and copy a card from there
 *               instead of drawing it again. scripts/release-check.mjs
 *               sets it, so a release that starts from an empty _site
 *               draws only the cards whose inputs changed.
 *
 * The one committed output is src/assets/img/og-default.png, the
 * site-wide og:image. It is written only when its bytes actually
 * change: rewriting it every build would leave the working tree dirty
 * and would make scripts/check-og-meta.mjs declare the build stale
 * (it compares _site/index.html's mtime against that file).
 *
 * Run: node scripts/gen-og-images.mjs   (or npm run build) */
import { Worker } from "node:worker_threads";
import { availableParallelism, cpus } from "node:os";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { mkdirSync, existsSync, readdirSync, readFileSync, writeFileSync, statSync, rmSync, copyFileSync, renameSync, utimesSync } from "node:fs";
import { createHash } from "node:crypto";


const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const SITE = join(ROOT, "_site");
const OG = join(SITE, "og");
const DATA = join(ROOT, "src", "data");

const t0 = Date.now();

if (process.env.OG_SKIP === "1") {
  console.log("[og] OG_SKIP=1 — no cards rendered.");
  process.exit(0);
}

const FORCE = process.env.OG_FORCE === "1";
/* On Cloudflare Pages (CF_PAGES=1) the cards are kept in .cache/og-cards
   unless OG_CACHE says otherwise: Pages keeps an Eleventy project's
   top-level .cache between builds once Build cache is on (the Pages
   project's build settings), so a release draws only the cards whose
   inputs changed instead of all of them (owner, 15 November 2026). Without
   the build cache the folder starts empty and every card is drawn, as
   before. */
const CACHE_DIR = process.env.OG_CACHE || (process.env.CF_PAGES ? ".cache/og-cards" : "");
const CACHE = CACHE_DIR && !FORCE ? resolve(ROOT, CACHE_DIR) : null;
const POOL = Math.max(1, Math.min(
  Number(process.env.OG_JOBS) || (typeof availableParallelism === "function" ? availableParallelism() : cpus().length),
  16,
));

/* ── what counts as a source ─────────────────────────────────────────
   A card is stale if ANY of the renderer's own files changed, not just
   its data. Getting this wrong is worse than not skipping at all: you
   ship yesterday's design. */
function mtime(p) { try { return statSync(p).mtimeMs; } catch { return 0; } }
function newestIn(dir, filter = () => true) {
  let n = 0;
  try {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.isFile() && filter(e.name)) n = Math.max(n, mtime(join(dir, e.name)));
    }
  } catch { /* missing dir -> 0 */ }
  return n;
}

const RENDERER_MTIME = Math.max(
  newestIn(join(ROOT, "lib", "og")),
  newestIn(join(__dirname, "lib")),
  mtime(join(__dirname, "gen-og-images.mjs")),
  newestIn(join(ROOT, "src", "assets", "fonts", "og")),
);

/* ── the job list ────────────────────────────────────────────────── */

let jobs = [];
let skipped = 0;

function want(out, srcMtime) {
  const full = join(SITE, out);
  /* With a cache the hash below decides, not the clock. */
  if (!FORCE && !CACHE && mtime(full) > Math.max(srcMtime, RENDERER_MTIME)) { skipped++; return false; }
  return true;
}

function readJson(p) { return JSON.parse(readFileSync(p, "utf8")); }

/* Every card the build draws: one for each kind of text and one result
   card for each mode (scripts/lib/og-cards.mjs, release 218). */
const { cardList, RETIRED_DIRS } = await import("./lib/og-cards.mjs");
const list = cardList(ROOT);
const counts = { kind: 0, mode: 0 };
for (const c of list) {
  const p = join(ROOT, c.data);
  const m = existsSync(p) && statSync(p).isDirectory() ? newestIn(p) : mtime(p);
  if (c.t === "content") counts.kind++; else counts.mode++;
  if (!want(c.out, m)) continue;
  jobs.push(c.t === "mode" ? { t: "mode", mode: c.mode, out: c.out } : { t: "content", src: c.src, out: c.out });
}

/* Cards an earlier build drew and this one does not: a card for each
   item (og/book/, og/idiom/ and the rest, and the quotes' og/quote/),
   the result cards for each speed (og/result/), and anything else in
   og/ off the list. Their old addresses lead on (src/_redirects). */
for (const d of [...Object.keys(RETIRED_DIRS), "quote", "drill", "result"]) rmSync(join(OG, d), { recursive: true, force: true });
{
  const keep = new Set(list.map((c) => c.out.slice(3)));
  if (existsSync(OG)) {
    for (const f of readdirSync(OG, { recursive: true })) {
      const full = join(OG, f);
      if (f.endsWith(".png") && !keep.has(f.split("\\").join("/"))) rmSync(full, { force: true });
    }
  }
}

/* the committed default card */
const DEFAULT_PNG = join(ROOT, "src", "assets", "img", "og-default.png");
jobs.push({ t: "default", out: null });

/* ── output directories, once, on this thread ────────────────────── */
mkdirSync(join(OG, "run"), { recursive: true });

/* ── the card cache (OG_CACHE) ───────────────────────────────────────
   A card is a pure function of its model (scripts/lib/og-node.mjs
   modelFor: the resolved text, or the result card's mode) and of the
   renderer: lib/og/, og-worker.mjs, the drawing half of og-node.mjs
   (RENDERER_SOURCE; its data half is covered by the model), the card
   fonts and the versions of satori, resvg and yoga. So the hash of exactly those
   names a card for good, and a card found under its hash is the card
   this build would draw. Anything else in the renderer's reach would
   have to join the hash; nothing else is read while drawing (render.js
   makes no network request and loads no system font). */
let fromCache = 0;
const cacheFileFor = new Map();
if (CACHE) {
  const h = createHash("sha256");
  const files = [
    /* Recursive: lib/og/depot-items/ (release 195) is a folder of its own. */
    ...readdirSync(join(ROOT, "lib", "og"), { recursive: true }).map((f) => join(ROOT, "lib", "og", f)).filter((f) => statSync(f).isFile()),
    join(__dirname, "lib", "og-worker.mjs"),
    ...readdirSync(join(ROOT, "src", "assets", "fonts", "og")).map((f) => join(ROOT, "src", "assets", "fonts", "og", f)),
  ].sort();
  for (const f of files) { h.update(f.slice(ROOT.length)); h.update(readFileSync(f)); }
  const { modelFor, RENDERER_SOURCE } = await import("./lib/og-node.mjs");
  h.update(RENDERER_SOURCE);
  for (const pkg of ["satori", "@resvg/resvg-wasm", "yoga-wasm-web"]) {
    let v = "missing";
    try { v = JSON.parse(readFileSync(join(ROOT, "node_modules", pkg, "package.json"), "utf8")).version; } catch { /* hashed as missing */ }
    h.update(`${pkg}@${v}`);
  }
  const rendererHash = h.digest("hex");
  mkdirSync(CACHE, { recursive: true });
  const now = new Date();
  const keep = [];
  for (const job of jobs) {
    if (job.t === "default") { keep.push(job); continue; }
    let model;
    try { model = await modelFor(job); } catch { keep.push(job); continue; } /* the worker reports it */
    const key = createHash("sha256").update(rendererHash).update("\0").update(JSON.stringify(model)).digest("hex");
    const file = join(CACHE, key.slice(0, 2), `${key}.png`);
    if (existsSync(file)) {
      copyFileSync(file, join(SITE, job.out));
      try { utimesSync(file, now, now); } catch { /* still a hit */ }
      fromCache++;
    } else {
      cacheFileFor.set(job.out, file);
      keep.push(job);
    }
  }
  jobs = keep;
  /* A card no build has asked for in two weeks is dropped, so the store
     holds about one renderer's worth of cards per live branch. */
  const old = now.getTime() - 14 * 24 * 3600 * 1000;
  for (const d of readdirSync(CACHE, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    for (const f of readdirSync(join(CACHE, d.name))) {
      const p = join(CACHE, d.name, f);
      if (mtime(p) < old) rmSync(p, { force: true });
    }
  }
}

function keepInCache(out) {
  const file = cacheFileFor.get(out);
  if (!file) return;
  try {
    mkdirSync(dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    copyFileSync(join(SITE, out), tmp);
    renameSync(tmp, file);
  } catch (err) {
    console.warn(`[og] could not keep ${out} in the cache: ${err.message}`);
  }
}

/* ── the pool ────────────────────────────────────────────────────── */

const total = jobs.length;
let done = 0, failed = 0;
const failures = [];

if (!total) {
  console.log("[og] nothing to do.");
  process.exit(0);
}

const workerUrl = new URL("./lib/og-worker.mjs", import.meta.url);
const poolSize = Math.min(POOL, total);
const queue = jobs.slice();

await new Promise((resolveAll, rejectAll) => {
  let alive = 0;
  /* eslint-disable-next-line no-unused-vars -- rejectAll is unused on
     purpose: a failed card is counted and reported, never a thrown
     build. One bad quote must not take the deploy down. */
  for (let i = 0; i < poolSize; i++) {
    const w = new Worker(workerUrl, { workerData: { root: ROOT, site: SITE, defaultPng: DEFAULT_PNG } });
    alive++;
    const next = () => {
      const job = queue.shift();
      if (!job) { w.postMessage(null); return; }
      w.postMessage(job);
    };
    w.on("message", (msg) => {
      if (msg && msg.ready) { next(); return; }
      done++;
      if (msg && msg.error) { failed++; failures.push(`${msg.out || msg.job}: ${msg.error}`); }
      else if (msg && msg.out) keepInCache(msg.out);
      if (msg && msg.wroteDefault) console.log(`[og] default card CHANGED — src/assets/img/og-default.png rewritten (${msg.wroteDefault} bytes). Commit it.`);
      if (done % 250 === 0) process.stdout.write(`[og] ${done}/${total}\r`);
      next();
    });
    w.on("error", (err) => { failed++; failures.push(`worker: ${err.message}`); w.terminate(); });
    w.on("exit", () => { if (--alive === 0) resolveAll(); });
  }
});

/* ── report ──────────────────────────────────────────────────────── */

function dirSize(dir) {
  let bytes = 0, n = 0;
  try {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) { const s = dirSize(join(dir, e.name)); bytes += s.bytes; n += s.n; }
      else if (e.name.endsWith(".png")) { bytes += statSync(join(dir, e.name)).size; n++; }
    }
  } catch { /* nothing there */ }
  return { bytes, n };
}

const { bytes, n } = dirSize(OG);
const ms = Date.now() - t0;
console.log(
  `[og] ${done - failed} rendered, ${CACHE ? `${fromCache} from cache, ` : ""}${skipped} unchanged, ${failed} failed  ` +
  `(${n} PNGs, ${(bytes / 1048576).toFixed(1)} MB in _site/og)  ${ms} ms, ${poolSize} threads`,
);
console.log(`[og] ${counts.kind} kind cards · ${counts.mode} result cards, one a mode`);
if (failed) {
  for (const f of failures.slice(0, 10)) console.error("  " + f);
  if (failures.length > 10) console.error(`  …and ${failures.length - 10} more`);
  process.exit(1);
}
