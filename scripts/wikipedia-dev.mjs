#!/usr/bin/env node
/* Development help for the Wikipedia relay (functions/wikipedia-api/,
 * lib/wikipedia/api.js). Never part of the build or of the site.
 *
 *   node scripts/wikipedia-dev.mjs record
 *       Runs the relay in node against the real Wikipedia, slowly, and
 *       keeps every answer Wikipedia gave in scripts/fixtures/wikipedia/
 *       (gzipped, with an index), so scripts/check-wikipedia.mjs never
 *       needs the network. Asks for the articles in ARTICLES below and a
 *       few searches. Run it again to add one: answers already on disk are
 *       not asked for again.
 *
 *   node scripts/wikipedia-dev.mjs relay [--port=8951]
 *       A loopback relay for `wrangler pages dev`, whose workerd cannot use
 *       this machine's HTTPS proxy: GET /<host>/<path> is asked of
 *       https://<host>/<path> through the proxy (or read from the fixtures
 *       and the disk cache), so the Function can be run locally against
 *       the real Wikipedia with
 *       --binding WIKIPEDIA_DEV_UPSTREAM=http://127.0.0.1:8951.
 *
 * Gentle on purpose: one request to Wikipedia at a time, at least eight
 * seconds apart, and a 429's Retry-After is waited out in full. Node asks
 * through the proxy with NODE_USE_ENV_PROXY=1, which this sets for itself.
 */
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync, gunzipSync } from "node:zlib";
import { createHash } from "node:crypto";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = join(ROOT, "scripts", "fixtures", "wikipedia");
const INDEX = join(DIR, "index.json");

if (!process.env.NODE_USE_ENV_PROXY && (process.env.HTTPS_PROXY || process.env.https_proxy)) {
  const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), ...process.argv.slice(2)], {
    stdio: "inherit", env: { ...process.env, NODE_USE_ENV_PROXY: "1", NODE_NO_WARNINGS: "1" },
  });
  process.exit(r.status == null ? 1 : r.status);
}

const { makeHandler, makeState, USER_AGENT } = await import("../lib/wikipedia/api.js");

const index = existsSync(INDEX) ? JSON.parse(readFileSync(INDEX, "utf8")) : {};
const nameFor = (key) => createHash("sha1").update(key).digest("hex").slice(0, 12);
const keyOf = (url) => { const u = new URL(url); return u.hostname + u.pathname + u.search; };

let last = 0;
const GAP_MS = 8000;
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

/* One answer: from the fixtures when it is there, else from Wikipedia. */
async function fetchKept(url, init) {
  const key = keyOf(url);
  const kept = index[key];
  if (kept) {
    const body = gunzipSync(readFileSync(join(DIR, kept.file)));
    return new Response(body, { status: kept.status, headers: { "Content-Type": kept.type || "application/octet-stream", ...(kept.retryAfter ? { "Retry-After": kept.retryAfter } : {}) } });
  }
  for (let tries = 0; tries < (/wikimedia\.org$/.test(new URL(url).hostname) ? 1 : 4); tries++) {
    const wait = last + GAP_MS - Date.now();
    if (wait > 0) await pause(wait);
    last = Date.now();
    const res = await fetch(url, { headers: { "User-Agent": USER_AGENT, "Api-User-Agent": USER_AGENT, Accept: (init && init.headers && init.headers.Accept) || "*/*" } });
    const bytes = Buffer.from(await res.arrayBuffer());
    console.log(`  ${res.status} ${key.slice(0, 110)} (${bytes.length} bytes)`);
    if (res.status === 429) {
      const after = Math.min(300, parseInt(res.headers.get("Retry-After") || "60", 10) || 60);
      console.log(`  waiting ${after} s, as Wikipedia asked`);
      await pause(after * 1000);
      continue;
    }
    const type = res.headers.get("Content-Type") || "";
    const ext = /json/.test(type) ? "json" : /html/.test(type) ? "html" : /image\/(\w+)/.test(type) ? type.match(/image\/(\w+)/)[1] : "bin";
    const file = `${nameFor(key)}.${ext}.gz`;
    mkdirSync(DIR, { recursive: true });
    writeFileSync(join(DIR, file), gzipSync(bytes, { level: 9 }));
    index[key] = { file, status: res.status, type };
    writeFileSync(INDEX, JSON.stringify(Object.fromEntries(Object.entries(index).sort()), null, 1) + "\n");
    return new Response(bytes, { status: res.status, headers: { "Content-Type": type } });
  }
  throw new Error("Wikipedia kept asking to wait: " + key);
}

/* The articles the gate reads: a long biography, mathematics, chemistry,
   a list-heavy one, names in other scripts, a planet with its hatnotes,
   code, and a short one. */
const ARTICLES = [
  "Albert Einstein", "Pythagorean theorem", "Water", "Typewriter", "Touch typing",
  "Kyoto", "Mercury (planet)", "Python (programming language)",
];
const SEARCHES = ["typewriter", "albert einstein", "qzxqzxqzxqzx"];
const FEATURED = ["2026-11-08"];

const mode = process.argv[2];
if (mode === "record") {
  const now = Date.parse("2026-11-08T12:00:00Z");
  const handle = makeHandler({ fetch: fetchKept, cache: null, state: makeState(), now: () => (Date.now() < now ? now : Date.now()) });
  const get = async (path) => {
    const res = await handle(new Request("https://guerillatype.com" + path));
    const type = res.headers.get("Content-Type") || "";
    const body = /json/.test(type) ? await res.json() : await res.arrayBuffer();
    return { status: res.status, body };
  };
  for (const q of SEARCHES) await get(`/wikipedia-api/en/search?q=${encodeURIComponent(q)}`);
  const ids = {};
  for (const t of ARTICLES) {
    const s = await get(`/wikipedia-api/en/search?q=${encodeURIComponent(t.toLowerCase())}`);
    const hit = s.body && s.body.results && (s.body.results.find((x) => x.title === t) || s.body.results[0]);
    if (hit) ids[t] = hit.id;
  }
  for (const d of FEATURED) {
    const f = await get(`/wikipedia-api/en/featured/${d}`);
    if (f.body && f.body.tfa) ids["(featured " + d + ")"] = f.body.tfa.id;
  }
  const about = {};
  for (const [t, id] of Object.entries(ids)) {
    const a = await get(`/wikipedia-api/en/about/${id}`);
    if (a.status === 200) about[t] = a.body;
  }
  for (const [t, a] of Object.entries(about)) {
    const r = await get(`/wikipedia-api/en/revision/${a.rev}`);
    console.log(`${t}: page ${a.id}, revision ${a.rev}, ${r.status}, picture ${a.picture ? a.picture.license : "none (" + a.pictureLeftOut + ")"}`);
  }
  writeFileSync(join(DIR, "articles.json"), JSON.stringify(Object.fromEntries(Object.entries(about).map(([t, a]) => [t, { id: a.id, rev: a.rev, key: a.key }])), null, 1) + "\n");
  /* One picture, to keep the fixtures small; Wikimedia's picture hosts
     may ask a shared address to wait for a long time, and then there is
     none. */
  for (const t of ["Touch typing", "Typewriter"]) {
    if (!(about[t] && about[t].picture)) continue;
    try { const r = await get(`/wikipedia-api/en/picture/${about[t].id}`); console.log(`picture of ${t}: ${r.status}`); if (r.status === 200) break; } catch (e) { console.log(`picture of ${t}: ${e.message}`); }
  }
  console.log("Recorded. The index is scripts/fixtures/wikipedia/index.json.");
} else if (mode === "relay") {
  const port = Number((process.argv.find((a) => a.startsWith("--port=")) || "--port=8951").slice(7));
  createServer(async (req, res) => {
    try {
      const m = /^\/([a-z0-9.-]+\.(?:wikipedia|wikimedia)\.org)(\/.*)$/.exec(req.url || "");
      if (!m || req.method !== "GET") { res.writeHead(404).end(); return; }
      const up = await fetchKept(`https://${m[1]}${m[2]}`, { headers: { Accept: req.headers.accept || "*/*" } });
      const h = { "Content-Type": up.headers.get("Content-Type") || "application/octet-stream" };
      if (up.headers.get("Retry-After")) h["Retry-After"] = up.headers.get("Retry-After");
      res.writeHead(up.status, h).end(Buffer.from(await up.arrayBuffer()));
    } catch (e) {
      res.writeHead(502, { "Content-Type": "text/plain" }).end(String(e && e.message));
    }
  }).listen(port, "127.0.0.1", () => console.log(`Wikipedia relay on http://127.0.0.1:${port}`));
} else {
  console.log("Usage: node scripts/wikipedia-dev.mjs record | relay [--port=8951]");
  process.exit(2);
}
