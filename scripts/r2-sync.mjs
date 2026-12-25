#!/usr/bin/env node
/* Uploads the reading data to the data host (lib/data-origin.js): the
   folder the production build writes, .cache/r2-data, to the R2 bucket
   served at https://data.guerillatype.com.

     npm run r2-sync                  upload what changed
     npm run r2-sync -- --dry-run     say what would be uploaded, and stop
     npm run r2-sync -- --prune       also delete what the bucket holds and
                                      the folder does not (never otherwise)

   The picture library (.cache/pictures, scripts/fetch-pictures.mjs) goes
   with it, when it is there. No build holds the library, so a run on a
   machine without it keeps the pictures the bucket has in the manifest,
   and --prune never deletes one. A picture's name holds its version, so a
   run stops if a name the bucket has would get another file.

   Options: --dir=<folder> (default .cache/r2-data), --library=<folder>
   (default .cache/pictures), --bucket=<name>
   (default guerillatype-data), --jobs=<n> uploads at once (default 6),
   --live=<url> where the live manifest is read (default
   https://data.guerillatype.com/manifest.json).

   Environment: CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID. R2_API
   (default https://api.cloudflare.com/client/v4) moves the API, for a
   stand-in server in a test.
   Behind an HTTPS proxy that adds the key itself (as in a cloud
   container), set NODE_USE_ENV_PROXY=1 as well: Node's fetch ignores
   HTTPS_PROXY without it, and the API then refuses the stand-in key.

   How it works. A manifest is every file's key (its path from the
   folder, which is its path on the site), size and SHA-256. The build
   writes one at the end (manifest.json in the folder); this script makes
   its own from the folder, so what it uploads is what is there. It reads
   the live manifest from the bucket, uploads each file that is new or
   whose hash differs, a few at a time, each tried up to five times, with
   its Content-Type and Cache-Control, and uploads the new manifest last,
   so the live manifest only ever names files the bucket holds; files the
   folder no longer has are listed under `kept` until a run with --prune
   deletes them. A failed
   upload stops the run before the manifest, and the next run tries again.

   Order. Upload before the site deploys: the pages name the new data's
   version (?v=), and a page that asks for it before it is uploaded gets
   the old file under the new address for as long as the cache keeps it.

   Caching. A data file's address carries the data's version, and a
   cover's name its own, so neither ever changes in place: both are kept
   a year. The manifest is kept a minute. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { manifestOf, versionOf, MOVED_DIRS, LIBRARY_DIR, LIBRARY_ROOT, DATA_HOST, R2_DIR } from "../lib/data-origin.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (name) => {
  const a = args.find((x) => x === `--${name}` || x.startsWith(`--${name}=`));
  return a == null ? null : a.includes("=") ? a.slice(a.indexOf("=") + 1) : true;
};
const DRY = !!opt("dry-run");
const PRUNE = !!opt("prune");
const DIR = path.resolve(ROOT, String(opt("dir") || R2_DIR));
const LIBRARY = path.resolve(ROOT, String(opt("library") || LIBRARY_ROOT));
const inLibrary = (key) => key.startsWith(`${LIBRARY_DIR}/`);
const BUCKET = String(opt("bucket") || "guerillatype-data");
const JOBS = Math.max(1, Number(opt("jobs")) || 6);
const LIVE = String(opt("live") || `${DATA_HOST}/manifest.json`);
const API = (process.env.R2_API || "https://api.cloudflare.com/client/v4").replace(/\/+$/, "");
const TOKEN = process.env.CLOUDFLARE_API_TOKEN || "";
const ACCOUNT = process.env.CLOUDFLARE_ACCOUNT_ID || "";
const TRIES = 5;

const TYPES = { ".json": "application/json; charset=utf-8", ".avif": "image/avif", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".mp4": "video/mp4" };
const typeOf = (key) => TYPES[path.extname(key).toLowerCase()] || "application/octet-stream";
const YEAR = "public, max-age=31536000, immutable";
const cacheOf = (key) => (key === "manifest.json" ? "public, max-age=60" : YEAR);

const fail = (msg) => { console.error(`r2-sync: ${msg}`); process.exit(1); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* The live manifest, as { key: { size, sha256 } }, with the keys a run
   without --prune left in the bucket (`kept`); empty when the bucket has
   none yet (a first upload). Any other failure stops the run. */
async function liveFiles() {
  let res;
  try { res = await fetch(LIVE, { cache: "no-store" }); } catch (e) { fail(`cannot read the live manifest at ${LIVE}: ${e.message}`); }
  if (res.status === 404) return { files: {}, kept: [] };
  if (!res.ok) fail(`the live manifest at ${LIVE} answered ${res.status}`);
  let m;
  try { m = await res.json(); } catch { fail(`the live manifest at ${LIVE} is not JSON`); }
  const out = {};
  for (const f of Array.isArray(m && m.files) ? m.files : []) if (f && typeof f.key === "string") out[f.key] = f;
  const kept = (Array.isArray(m && m.kept) ? m.kept : []).filter((k) => typeof k === "string" && !out[k]);
  return { files: out, kept };
}

const objectUrl = (key) => `${API}/accounts/${encodeURIComponent(ACCOUNT)}/r2/buckets/${encodeURIComponent(BUCKET)}/objects/${key.split("/").map(encodeURIComponent).join("/")}`;

/* Cloudflare's API takes about 1,200 requests in five minutes. A 429
   waits as long as the answer asks (Retry-After), or 30 seconds more
   each time, and does not count against TRIES, up to RATE_TRIES waits. */
const RATE_TRIES = 20;

async function send(method, key, body) {
  let last = "", waits = 0;
  for (let i = 1; i <= TRIES; i++) {
    try {
      const headers = { Authorization: `Bearer ${TOKEN}` };
      if (body != null) { headers["Content-Type"] = typeOf(key); headers["Cache-Control"] = cacheOf(key); }
      const res = await fetch(objectUrl(key), { method, headers, body });
      if (res.ok || (method === "DELETE" && res.status === 404)) return;
      last = `${res.status} ${(await res.text().catch(() => "")).slice(0, 200)}`;
      if (res.status === 429 && waits < RATE_TRIES) {
        waits++; i--;
        const after = Number(res.headers.get("retry-after"));
        await sleep(Number.isFinite(after) && after > 0 ? after * 1000 : 30000 * Math.min(waits, 4));
        continue;
      }
      /* A refusal of the token or the request is not tried again. */
      if (res.status === 400 || res.status === 401 || res.status === 403) break;
    } catch (e) {
      last = e.message;
    }
    if (i < TRIES) await sleep(500 * 2 ** (i - 1));
  }
  throw new Error(`${method} ${key}: ${last}`);
}

/* Runs fn on every item, `n` at a time; stops taking new ones after the
   first failure and throws it. */
async function pool(items, n, fn) {
  let next = 0, error = null, done = 0;
  const worker = async () => {
    while (!error && next < items.length) {
      const it = items[next++];
      try { await fn(it); done++; } catch (e) { error = error || e; }
      if (done && done % 200 === 0) console.log(`r2-sync: ${done} of ${items.length}`);
    }
  };
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, worker));
  if (error) throw error;
}

async function main() {
  if (!fs.existsSync(DIR)) fail(`no folder ${path.relative(ROOT, DIR)}: build the site for production first (GT_DATA_ORIGIN=https://data.guerillatype.com npx @11ty/eleventy)`);
  let files = manifestOf(DIR, MOVED_DIRS.filter((d) => d !== LIBRARY_DIR));
  if (!files.length) fail(`${path.relative(ROOT, DIR)} holds none of ${MOVED_DIRS.join(", ")}`);
  const version = versionOf(files);
  /* The build's own manifest, when there is one, must be this folder. */
  const built = path.join(DIR, "manifest.json");
  if (fs.existsSync(built)) {
    let b = null;
    try { b = JSON.parse(fs.readFileSync(built, "utf8")); } catch {}
    if (!b || b.version !== version || !Array.isArray(b.files) || b.files.length !== files.length) {
      fail(`${path.relative(ROOT, built)} does not match the folder (version ${b && b.version} against ${version}): build again`);
    }
  }
  const { files: live, kept } = await liveFiles();
  const library = manifestOf(LIBRARY, [LIBRARY_DIR]), mine = new Set(library.map((f) => f.key));
  const changedName = library.find((f) => live[f.key] && live[f.key].sha256 !== f.sha256);
  if (changedName) fail(`${changedName.key} is in the bucket with other contents: a picture that changes needs a new version`);
  const there = Object.values(live).filter((f) => inLibrary(f.key) && !mine.has(f.key));
  files = [...files, ...library, ...there].sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  const here = new Set(files.map((f) => f.key));
  const changed = files.filter((f) => !live[f.key] || live[f.key].sha256 !== f.sha256 || live[f.key].size !== f.size);
  const gone = [...new Set([...Object.keys(live), ...kept])].filter((k) => !here.has(k) && !inLibrary(k)).sort();
  /* Pictures an older copy of this script, which did not know the library,
     listed as left over: still not to be deleted. */
  const keptPictures = kept.filter((k) => inLibrary(k) && !here.has(k));
  const bytes = changed.reduce((n, f) => n + f.size, 0);
  console.log(`r2-sync: ${files.length} files, version ${version}; the bucket's manifest names ${Object.keys(live).length}.`);
  console.log(`r2-sync: the picture library: ${library.length} files here (${(library.reduce((n, f) => n + f.size, 0) / 1e6).toFixed(1)} MB), ${there.length} more in the bucket alone.`);
  console.log(`r2-sync: ${changed.length} to upload (${(bytes / 1048576).toFixed(1)} MB), ${gone.length} in the bucket and not here${gone.length ? (PRUNE ? ", to delete" : " (kept; --prune deletes them)") : ""}.`);
  if (DRY) {
    for (const f of changed.slice(0, 20)) console.log(`  upload ${f.key}`);
    if (changed.length > 20) console.log(`  and ${changed.length - 20} more`);
    if (PRUNE) for (const k of gone.slice(0, 20)) console.log(`  delete ${k}`);
    console.log("r2-sync: dry run, nothing sent.");
    return;
  }
  if (!TOKEN || !ACCOUNT) fail("CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID must be set");
  await pool(changed, JOBS, (f) => send("PUT", f.key, fs.readFileSync(path.join(inLibrary(f.key) ? LIBRARY : DIR, f.key))));
  /* What stays in the bucket though the folder no longer has it, so a
     later --prune still finds it. */
  const manifest = JSON.stringify({ version, origin: DATA_HOST, files, kept: [...keptPictures, ...(PRUNE ? [] : gone)] });
  await send("PUT", "manifest.json", manifest);
  console.log(`r2-sync: uploaded ${changed.length} files and the manifest (version ${version}).`);
  if (PRUNE && gone.length) {
    await pool(gone, JOBS, (k) => send("DELETE", k, null));
    console.log(`r2-sync: deleted ${gone.length} files.`);
  }
}

main().catch((e) => fail(e.message));
