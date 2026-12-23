#!/usr/bin/env node
/* Uploads the picture library (scripts/fetch-pictures.mjs) from
   .cache/pictures to the data host's bucket, under assets/img/pictures/.

     node scripts/pictures-sync.mjs --dry-run    say what would go, and stop
     node scripts/pictures-sync.mjs              upload what the bucket lacks

   The library keeps a manifest of its own, pictures-manifest.json, beside
   the reading data's manifest.json, so neither upload sees the other's
   files and r2-sync's --prune can never delete a picture. Every file's
   name carries its version or a hash, so none is ever sent twice or
   changed in place. Nothing is deleted here.

   Upload before the site that names the pictures goes live.

   Options: --dir=<folder>, --bucket=<name>, --live=<url of the manifest>.
   Environment: CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID; behind a
   proxy that adds the key, NODE_USE_ENV_PROXY=1 too (scripts/r2-sync.mjs
   says why). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { manifestOf, DATA_HOST } from "../lib/data-origin.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const opt = (name, or) => { const a = process.argv.find((x) => x.startsWith(`--${name}=`)); return a ? a.slice(name.length + 3) : or; };
const DRY = process.argv.includes("--dry-run");
const DIR = path.resolve(ROOT, opt("dir", ".cache/pictures"));
const BUCKET = opt("bucket", "guerillatype-data");
const NAME = "pictures-manifest.json";
const LIVE = opt("live", `${DATA_HOST}/${NAME}`);
const API = (process.env.R2_API || "https://api.cloudflare.com/client/v4").replace(/\/+$/, "");
const TOKEN = process.env.CLOUDFLARE_API_TOKEN || "", ACCOUNT = process.env.CLOUDFLARE_ACCOUNT_ID || "";
const TYPES = { ".avif": "image/avif", ".webp": "image/webp", ".json": "application/json; charset=utf-8" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fail = (m) => { console.error(`pictures-sync: ${m}`); process.exit(1); };

async function put(key, body) {
  const url = `${API}/accounts/${encodeURIComponent(ACCOUNT)}/r2/buckets/${encodeURIComponent(BUCKET)}/objects/${key.split("/").map(encodeURIComponent).join("/")}`;
  const headers = { Authorization: `Bearer ${TOKEN}`, "Content-Type": TYPES[path.extname(key)] || "application/octet-stream", "Cache-Control": key === NAME ? "public, max-age=60" : "public, max-age=31536000, immutable" };
  let last = "";
  for (let i = 0; i < 8; i++) {
    try {
      const res = await fetch(url, { method: "PUT", headers, body });
      if (res.ok) return;
      last = String(res.status);
      if ([400, 401, 403].includes(res.status)) break;
      await sleep(res.status === 429 ? 1000 * (Number(res.headers.get("retry-after")) || 30) : 500 * 2 ** i);
    } catch (e) { last = e.message; await sleep(500 * 2 ** i); }
  }
  throw new Error(`${key}: ${last}`);
}

const files = manifestOf(DIR, ["assets/img/pictures"]);
if (!files.length) fail(`no pictures in ${path.relative(ROOT, DIR)}: run node scripts/fetch-pictures.mjs first`);
let live = [];
try {
  const res = await fetch(LIVE, { cache: "no-store" });
  if (res.ok) live = (await res.json()).files;
  else if (res.status !== 404) fail(`the live manifest answered ${res.status}`);
} catch (e) { fail(`cannot read the live manifest at ${LIVE}: ${e.message}`); }
const there = new Map(live.map((f) => [f.key, f.sha256]));
const changed = files.filter((f) => there.has(f.key) && there.get(f.key) !== f.sha256);
if (changed.length) fail(`${changed.length} files differ from the ones already served under the same name, such as ${changed[0].key}: give those pictures the next v`);
const fresh = files.filter((f) => !there.has(f.key));
console.log(`pictures-sync: ${files.length} files here, ${live.length} on the data host, ${fresh.length} to upload (${(fresh.reduce((n, f) => n + f.size, 0) / 1048576).toFixed(1)} MB).`);
if (DRY) { for (const f of fresh.slice(0, 5)) console.log(`  ${f.key}`); console.log("pictures-sync: dry run, nothing sent."); process.exit(0); }
if (!TOKEN || !ACCOUNT) fail("CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID must be set");
let next = 0, stop = null;
await Promise.all(Array.from({ length: 6 }, async () => {
  while (!stop && next < fresh.length) {
    const f = fresh[next++];
    try { await put(f.key, fs.readFileSync(path.join(DIR, f.key))); } catch (e) { stop = e; }
    if (next % 200 === 0) console.log(`pictures-sync: ${next} of ${fresh.length}`);
  }
}));
if (stop) fail(stop.message);
/* What the host already held stays named, so the manifest is the whole truth. */
const here = new Set(files.map((f) => f.key));
await put(NAME, JSON.stringify({ files: [...files, ...live.filter((f) => !here.has(f.key))] }));
console.log(`pictures-sync: uploaded ${fresh.length} files and the manifest.`);
