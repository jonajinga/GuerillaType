#!/usr/bin/env node
/* Build-time Open Graph cards.
 *
 * Runs after Eleventy in `npm run build` and writes ~3,200 PNGs into
 * _site/og/**. They are NOT in git (_site is ignored) -- they are built
 * on every deploy and uploaded by Cloudflare Pages, which only sends
 * files whose hash changed.
 *
 * Why pre-render instead of rendering on demand: the site is on the Workers
 * FREE plan, 10 ms CPU per request. satori + resvg is 60-250 ms. So
 * every card a share link can point at has to exist as a static file
 * before the request arrives. That is also why there is a result GRID:
 * a result card cannot be rendered per visitor, so one is built for
 * every wpm 0-200 (plus 200+) x accuracy band -- 1,212 cards that cover
 * every result anyone can share.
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

import { BAND_IDS } from "../lib/og/labels.js";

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
   inputs changed instead of all 3,600 (owner, 15 November 2026). Without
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

/* content cards from the four corpus JSONs */
const CORPUS = [
  { file: "idioms.json", prefix: "id", dir: "idiom" },
  { file: "parables.json", prefix: "pa", dir: "parable" },
  { file: "poetry.json", prefix: "po", dir: "poem" },
];
const counts = {};
for (const c of CORPUS) {
  const path = join(DATA, c.file);
  const items = readJson(path);
  const m = mtime(path);
  counts[c.dir] = items.length;
  for (const it of items) {
    if (!it || !it.id) continue;
    const out = `og/${c.dir}/${it.id}.png`;
    if (want(out, m)) jobs.push({ t: "content", src: `${c.prefix}:${it.id}`, out });
  }
}

/* books: one card per book, chapter 0 page 0. None for a book held back
   (src/_data/bookDrafts.js), and a card an earlier build drew for it is
   removed: a draft has no page to preview. */
const bookDrafts = (await import(new URL("../src/_data/bookDrafts.js", import.meta.url).href)).default;
for (const slug of Object.keys(bookDrafts)) rmSync(join(OG, "book", `${slug}.png`), { force: true });
const bookFiles = readdirSync(join(DATA, "books")).filter((f) => f.endsWith(".json") && !Object.hasOwn(bookDrafts, f.slice(0, -5)));
counts.book = bookFiles.length;
for (const f of bookFiles) {
  const slug = f.slice(0, -5);
  const out = `og/book/${slug}.png`;
  if (want(out, mtime(join(DATA, "books", f)))) jobs.push({ t: "content", src: `bk:${slug}`, out });
}

/* short stories: one card per story, its first page, drawn as a book's
   (a story is a one-chapter book; og-node.mjs reads it from
   src/data/stories/ when src/data/books/ has no such slug) */
const storyDir = join(DATA, "stories");
const storyFiles = existsSync(storyDir) ? readdirSync(storyDir).filter((f) => f.endsWith(".json")) : [];
counts.story = storyFiles.length;
for (const f of storyFiles) {
  const slug = f.slice(0, -5);
  const out = `og/story/${slug}.png`;
  if (want(out, mtime(join(storyDir, f)))) jobs.push({ t: "content", src: `bk:${slug}`, out });
}

/* quotes: one card for them all, at /og/quotes.png (notes/quotes.md: no
   quote has a page of its own since 8 November 2026, so none has a card
   of its own). It shows one well-known quote, drawn as a quote's card.
   The cards an earlier build drew for each quote are removed. */
const QUOTE_CARD = "q-thousand-miles";
rmSync(join(OG, "quote"), { recursive: true, force: true });
counts.quotes = 1;
if (want("og/quotes.png", mtime(join(DATA, "quotes.json")))) jobs.push({ t: "content", src: `q:${QUOTE_CARD}`, out: "og/quotes.png" });

/* songs: one card for them all, at /og/songs.png (notes/songs.md: no
   song has a page of its own, so none has a card of its own). It shows
   the first page of one well-known song, drawn as a song's card. */
const SONG_CARD = "auld-lang-syne";
counts.songs = 1;
if (want("og/songs.png", mtime(join(DATA, "songs")))) jobs.push({ t: "content", src: `sg:${SONG_CARD}:0:0`, out: "og/songs.png" });

/* self-talk and facts: one card for each list, at /og/self-talk.png and
   /og/facts.png (no line or fact has a page of its own), each drawn as
   that kind's card from one line or fact. */
const SELFTALK_CARD = "marcus-37";
const FACT_CARD = "space-21";
counts.selftalk = 1;
counts.facts = 1;
if (want("og/self-talk.png", mtime(join(DATA, "self-talk")))) jobs.push({ t: "content", src: `st:${SELFTALK_CARD}`, out: "og/self-talk.png" });
if (want("og/facts.png", mtime(join(DATA, "facts")))) jobs.push({ t: "content", src: `ft:${FACT_CARD}`, out: "og/facts.png" });
/* rhymes and tongue twisters: one card each, /og/rhymes.png and
   /og/tongue-twisters.png (notes/rhymes.md), each the first page of one
   well-known item, drawn as its kind's card. */
counts.rhymes = 1;
if (want("og/rhymes.png", mtime(join(DATA, "rhymes")))) jobs.push({ t: "content", src: "rh:the-owl-and-the-pussy-cat:0:0", out: "og/rhymes.png" });
counts.twisters = 1;
if (want("og/tongue-twisters.png", mtime(join(DATA, "twisters")))) jobs.push({ t: "content", src: "tw:peter-piper:0:0", out: "og/tongue-twisters.png" });

/* lessons / challenges / drills live in src/_data as ESM */
const { cardItems } = await import(new URL("../lib/og/content-cards.js", import.meta.url).href);
for (const [name, prefix, dir] of [["lessons", "ls", "lesson"], ["challenges", "ch", "challenge"], ["drills", "dr", "drill"]]) {
  const mod = await import(new URL(`../src/_data/${name}.js`, import.meta.url).href);
  const items = typeof mod.default === "function" ? await mod.default() : mod.default;
  const m = mtime(join(ROOT, "src", "_data", `${name}.js`));
  /* One card a lesson, one a challenge ladder, none a drill
     (lib/og/content-cards.js). */
  const cards = cardItems(name, items);
  counts[dir] = cards.length;
  for (const it of cards) {
    const out = `og/${dir}/${it.id}.png`;
    if (want(out, m)) jobs.push({ t: "content", src: it.src, out });
  }
}

/* the Free-plan result grid */
/* Release 101: one card a speed, no accuracy band, 202 in all. */
let gridCount = 0;
for (let wpm = 0; wpm <= 200; wpm++) {
  gridCount++;
  const out = `og/result/${wpm}.png`;
  if (want(out, 0)) jobs.push({ t: "grid", wpm, label: String(wpm), out });
}
gridCount++;
if (want("og/result/200p.png", 0)) jobs.push({ t: "grid", wpm: 200, label: "200+", out: "og/result/200p.png" });
counts.result = gridCount;

/* the committed default card */
const DEFAULT_PNG = join(ROOT, "src", "assets", "img", "og-default.png");
jobs.push({ t: "default", out: null });

/* ── output directories, once, on this thread ────────────────────── */
for (const d of ["idiom", "parable", "poem", "book", "story", "lesson", "challenge", "drill", "result"]) {
  mkdirSync(join(OG, d), { recursive: true });
}

/* ── the card cache (OG_CACHE) ───────────────────────────────────────
   A card is a pure function of its model (scripts/lib/og-node.mjs
   modelFor: the resolved text, or the grid's wpm and band) and of the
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
console.log(
  "[og] " + ["quotes", "idiom", "parable", "poem", "book", "lesson", "challenge", "drill", "result"]
    .map((k) => `${k} ${counts[k]}`).join(" · "),
);
if (failed) {
  for (const f of failures.slice(0, 10)) console.error("  " + f);
  if (failures.length > 10) console.error(`  …and ${failures.length - 10} more`);
  process.exit(1);
}
