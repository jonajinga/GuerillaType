#!/usr/bin/env node
/* check-r2-data: the reading data's one base (lib/data-origin.js; the
   owner, December 21, 2026). Node only, offline.

   The books' outlines and parts (/data/books/), the 1911 encyclopedia
   (/data/eb1911/), the dictionary (/data/dictionary/), the long facts
   (/data/long-facts/) and the covers
   (/assets/img/covers/) are served from the data host in production and
   from this site in every other build. This gate holds:

     A. The sources: every address of those files in the scripts and the
        page templates goes through the base (dataUrl in the browser,
        dataHref or coverOf at build time, DU in the inline scripts), so
        none can be missed in one build and found in another.
     B. The build in _site, whichever it is (the page's <meta name="gt-data">
        says): every page names the same base and version; the version is
        the hash of the data files; the service worker knows the host;
        and every address of a moved file a page, a script, a stylesheet,
        a data file or a Markdown copy names concretely begins with the
        base and is a file the build wrote.
     C. The production build only (GT_DATA_ORIGIN names a data host): no
        moved file is in _site at all; the manifest in .cache/r2-data is
        complete and true (every file there, with its size and hash, and
        nothing else), and its version is the pages'.
     D. scripts/r2-sync.mjs against a stand-in for the bucket and its API:
        a dry run sends nothing; a first run uploads every file with its
        type and cache rule and the manifest last, trying a failed upload
        again; a second run uploads only what changed; a file gone from
        the folder is deleted only with --prune.

   Usage: npm run r2-data          (the build in _site of this folder)
          node scripts/check-r2-data.mjs --no-build   (A and D only)
   Exits 1 on any failure. */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import os from "node:os";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { DATA_HOST, DATA_DIRS, COVER_DIR, MOVED_DIRS, PICTURE_DIRS, LIBRARY_DIR, STAYS, isMoved, R2_DIR, manifestOf, versionOf } from "../lib/data-origin.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = path.join(ROOT, "_site");
const NO_BUILD = process.argv.includes("--no-build");
let failures = 0, passes = 0;
const chk = (ok, label, detail = "") => {
  if (ok) { passes++; console.log(`  ok   ${label}`); }
  else { failures++; console.log(`  FAIL ${label}${detail ? `\n       ${String(detail).slice(0, 1200)}` : ""}`); }
};
const walk = (dir, out = []) => {
  let es;
  try { es = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of es) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else if (e.isFile()) out.push(p);
  }
  return out;
};
const rel = (p) => path.relative(ROOT, p);

/* ── A. the sources ───────────────────────────────────────────────── */
console.log("\nA. every address of the moved files goes through the base");
{
  const LIT = /["'`]\/(?:data\/(?:books|eb1911|dictionary|long-facts)|assets\/img\/(?:covers|backgrounds|space|myths|moon|off-the-earth|game-loops))\/(?!sheets\/)/;
  const WRAP = /\b(?:dataUrl|DU|dataHref)\(/;
  const isComment = (l) => /^\s*(\/\/|\/\*|\*|\{#|#|<!--)/.test(l);
  const files = [
    ...walk(path.join(ROOT, "src/assets/js")).filter((f) => f.endsWith(".js")),
    ...walk(path.join(ROOT, "src/_includes")).filter((f) => /\.(njk|md|html)$/.test(f)),
    ...fs.readdirSync(path.join(ROOT, "src")).filter((f) => /\.(njk|md|html)$/.test(f)).map((f) => path.join(ROOT, "src", f)),
    ...walk(path.join(ROOT, "src/_data")).filter((f) => f.endsWith(".js")),
    path.join(ROOT, "src/sw.njk"),
  ];
  const bad = [];
  let seen = 0;
  for (const f of [...new Set(files)]) {
    const lines = fs.readFileSync(f, "utf8").split("\n");
    /* A folder's address held in a variable (`base`, `BASE`, `book._base`):
       every file name added to it must go through the base. */
    const holders = new Map(); // name -> its line
    lines.forEach((l, i) => {
      if (isComment(l) || !LIT.test(l)) return;
      seen++;
      if (WRAP.test(l)) return;
      /* Site search's list of files, which the page and the worker read
         through the base (readFiles(dataUrl)), and the build from the
         data's folder (scripts/lib/search-titles.mjs). */
      if (/^export const TEXT_URLS = /.test(l) && ["search.js", "search-worker.js"].every((n) => /readFiles\(dataUrl\)/.test(fs.readFileSync(path.join(ROOT, "src/assets/js", n), "utf8")))) return;
      /* The museum pictures' folder, which the picture of the day hands to
         backdrop.js, where the base is put before it. */
      if (/^export const MUSEUM_DIR = /.test(l) && /dataUrl\(\(day \? day\.dir : LIBRARY_DIR\) \+ key\)/.test(fs.readFileSync(path.join(ROOT, "src/assets/js/backdrop.js"), "utf8"))) return;
      const m = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*["'`]\/data\/books\/["'`]?/.exec(l);
      if (m) { holders.set(m[1], i); return; }
      bad.push(`${rel(f)}:${i + 1}: ${l.trim().slice(0, 160)}`);
    });
    /* Its uses are the lines after it, within sixty. */
    for (const [name, at] of holders) {
      const use = new RegExp(`(?:\\$\\{(?:book\\.)?(?:${name}|_base)\\}|\\b(?:${name}|_base)\\s*\\+)`);
      lines.forEach((l, i) => {
        if (i <= at || i > at + 60 || isComment(l) || !use.test(l)) return;
        if (!WRAP.test(l)) bad.push(`${rel(f)}:${i + 1}: a file of the folder in a variable, not through the base: ${l.trim().slice(0, 160)}`);
      });
    }
  }
  chk(seen > 20, `the scan found the addresses (${seen} lines)`);
  chk(!bad.length, "none is written past the base", bad.join("\n       "));
}

/* ── B and C. the build ───────────────────────────────────────────── */
if (!NO_BUILD) {
  if (!fs.existsSync(path.join(SITE, "index.html"))) {
    chk(false, "a build in _site", "build first: OG_SKIP=1 npm run build (or pass --no-build)");
  } else {
    /* <meta name="gt-data" content="<origin>" data-v="<version>">, its
       attributes in any order and quoted or not, as the minifier leaves it. */
    const attr = (tag, name) => { const m = new RegExp(`\\s${name}=(?:"([^"]*)"|([^\\s>"]*))`).exec(tag); return m ? (m[1] ?? m[2]) : null; };
    const META = { exec: (t) => {
      const tag = /<meta\s[^>]*\bname="?gt-data"?[\s>][^>]*>|<meta\s[^>]*\bname="?gt-data"?>/.exec(t);
      return tag ? [tag[0], attr(tag[0], "content") ?? "", attr(tag[0], "data-v") ?? ""] : null;
    } };
    const home = META.exec(fs.readFileSync(path.join(SITE, "index.html"), "utf8"));
    const origin = home ? home[1] : null, v = home ? home[2] : null;
    const prod = !!origin;
    console.log(`\nB. the build in _site (${prod ? `production, from ${origin}` : "served from this site"})`);
    chk(home != null, "the home page names the base", "no <meta name=\"gt-data\">");
    /* The base is the one the build named; a build that named none in
       this environment is the live site's, whose base is DATA_HOST. */
    const wantedBase = process.env.GT_DATA_ORIGIN || DATA_HOST;
    chk(!prod || origin === wantedBase, `the production base is ${wantedBase}`, origin);
    chk(/^[0-9a-f]{12}$/.test(v || ""), "the data's version is a hash", v);

    const all = walk(SITE);
    const html = all.filter((f) => f.endsWith(".html"));
    const noMeta = [], other = [];
    for (const f of html) {
      const m = META.exec(fs.readFileSync(f, "utf8"));
      /* A page drawn without the layout (a redirect, a fragment) has no
         scripts that read the data. */
      if (!m) { if (/<script[^>]*src=/.test(fs.readFileSync(f, "utf8"))) noMeta.push(rel(f)); continue; }
      if (m[1] !== origin || m[2] !== v) other.push(`${rel(f)}: ${m[1]} ${m[2]}`);
    }
    chk(!noMeta.length, `every page with scripts names the base (${html.length} pages)`, noMeta.slice(0, 20).join(", "));
    chk(!other.length, "every page names the same base and version", other.slice(0, 20).join("\n       "));

    const sw = fs.existsSync(path.join(SITE, "sw.js")) ? fs.readFileSync(path.join(SITE, "sw.js"), "utf8") : "";
    const swOrigin = /\bDATA_ORIGIN\s*=\s*"([^"]*)"/.exec(sw);
    chk(swOrigin && swOrigin[1] === origin && (!prod || /url\.origin\s*===\s*DATA_ORIGIN/.test(sw)), "the service worker knows where the data is", swOrigin && swOrigin[1]);

    const dataRoot = prod ? path.join(ROOT, R2_DIR) : SITE;
    const dataFiles = manifestOf(dataRoot, DATA_DIRS);
    chk(dataFiles.length > 1000, `the data files are written (${dataFiles.length}, in ${rel(dataRoot) || "."})`);
    chk(versionOf(dataFiles) === v, "the pages' version is the hash of the data files", `${versionOf(dataFiles)} against ${v}`);

    /* Every concrete address of a moved file. Unprefixed: a path at the
       start of a value. Prefixed: the base and the path. */
    const PATHS = "(?:assets\\/img\\/(?:covers|(?:backgrounds|space|myths|moon|off-the-earth)(?!\\/sheets\\/|\\/[a-z0-9-]+-160\\.))\\/[A-Za-z0-9._\\/-]+\\.(?:avif|webp)|assets\\/img\\/game-loops\\/[a-z0-9-]+\\.mp4|data\\/(?:books|eb1911|dictionary|long-facts)\\/[A-Za-z0-9._%\\/-]+\\.json)";
    const BARE = new RegExp(`(?<![A-Za-z0-9.:_/-])\\/${PATHS}`, "g");
    const FULL = new RegExp(`${origin ? origin.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&") : "(?!)"}\\/${PATHS}`, "g");
    const moved = [...DATA_DIRS, COVER_DIR].map((d) => path.join(SITE, d) + path.sep);
    const scan = all.filter((f) => /\.(html|json|js|css|md|txt|xml|webmanifest)$/.test(f) && !moved.some((d) => f.startsWith(d)));
    const bare = [], missing = [];
    let named = 0;
    const exists = new Map();
    const has = (key) => {
      if (!exists.has(key)) exists.set(key, fs.existsSync(path.join(dataRoot, decodeURIComponent(key))));
      return exists.get(key);
    };
    for (const f of scan) {
      if (fs.statSync(f).size > 40 * 1048576) continue;
      const t = fs.readFileSync(f, "utf8");
      for (const m of t.matchAll(BARE)) {
        named++;
        /* A script's own paths are held to the base in A: it writes
           them through dataUrl, which adds the base in the browser. */
        /* The myths' list is read through dataUrl as well (reader/myth-picture.js, util/picture-viewer.js). */
        if (prod) { if (!f.endsWith(".js") && rel(f) !== "_site/data/myth-pictures.json") bare.push(`${rel(f)}: ${m[0]}`); }
        else if (!has(m[0].slice(1))) missing.push(`${rel(f)}: ${m[0]}`);
      }
      if (prod) for (const m of t.matchAll(FULL)) {
        named++;
        if (!has(m[0].slice(origin.length + 1))) missing.push(`${rel(f)}: ${m[0]}`);
      }
    }
    chk(named > 1000, `the pages name the moved files (${named} addresses in ${scan.length} files)`);
    chk(!bare.length, "every address names the base", bare.slice(0, 20).join("\n       "));
    chk(!missing.length, "every address is a file the build wrote", missing.slice(0, 20).join("\n       "));

    if (prod) {
      console.log("\nC. the production build");
      const inSite = all.map((f) => path.relative(SITE, f).split(path.sep).join("/")).filter((k) => isMoved(`/${k}`));
      chk(!inSite.length, "no moved file is in _site", inSite.slice(0, 5).join(", "));
      /* The small pictures a page shows at once are the site's own. */
      const small = PICTURE_DIRS.flatMap((d) => walk(path.join(ROOT, "src", d)).map((f) => path.relative(path.join(ROOT, "src"), f).split(path.sep).join("/"))).filter((k) => STAYS.test(k));
      const lost = small.filter((k) => !fs.existsSync(path.join(SITE, k)));
      chk(small.length > 100 && !lost.length, `the backgrounds' sheets, the myths' thumbnails, and the games' stills stay on the site (${small.length})`, lost.slice(0, 5).join(", "));
      const mf = path.join(ROOT, R2_DIR, "manifest.json");
      let man = null;
      try { man = JSON.parse(fs.readFileSync(mf, "utf8")); } catch {}
      chk(!!man, `the manifest is written (${R2_DIR}/manifest.json)`);
      if (man) {
        const real = manifestOf(path.join(ROOT, R2_DIR), MOVED_DIRS);
        const key = (f) => `${f.key} ${f.size} ${f.sha256}`;
        const a = new Set((man.files || []).map(key)), b = new Set(real.map(key));
        const notListed = real.filter((f) => !a.has(key(f))).map((f) => f.key);
        const notThere = (man.files || []).filter((f) => !b.has(key(f))).map((f) => f.key);
        chk(!notListed.length && !notThere.length, `the manifest lists every file, with its size and hash, and nothing else (${real.length})`,
          [...notListed.slice(0, 10).map((k) => `not listed: ${k}`), ...notThere.slice(0, 10).map((k) => `not there: ${k}`)].join("\n       "));
        chk(man.version === v, "the manifest's version is the pages'", `${man.version} against ${v}`);
        /* The picture library is in no build: r2-sync sends it from where it was made. */
        const dirs = MOVED_DIRS.filter((d) => d !== LIBRARY_DIR && !real.some((f) => f.key.startsWith(`${d}/`)));
        chk(!dirs.length, "every moved folder is in it", dirs.join(", "));
        const extra = fs.readdirSync(path.join(ROOT, R2_DIR)).filter((n) => n !== "manifest.json" && !MOVED_DIRS.some((d) => d.split("/")[0] === n));
        chk(!extra.length, "the folder holds nothing else", extra.join(", "));
      }
      const total = walk(SITE).length;
      console.log(`       _site holds ${total} files`);
    }
  }
}

/* ── D. the sync script against a stand-in ────────────────────────── */
console.log("\nD. scripts/r2-sync.mjs against a stand-in for the bucket");
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "r2-data-"));
  const put = (k, body) => { fs.mkdirSync(path.dirname(path.join(tmp, k)), { recursive: true }); fs.writeFileSync(path.join(tmp, k), body); };
  put("data/books/a-book/index.json", JSON.stringify({ title: "A book" }));
  put("data/books/a-book/0.json", JSON.stringify({ chapters: [] }));
  put("data/eb1911/index.json", "{}");
  put("data/dictionary/0.json", "[]");
  put(`${COVER_DIR}/a-cover-1.avif`, Buffer.from([0, 0, 0, 28, 102, 116, 121, 112]));

  /* The picture library stands apart, since no build holds it; empty at first. */
  const library = fs.mkdtempSync(path.join(os.tmpdir(), "r2-library-"));
  const bucket = new Map(); // key -> { body, type, cache }
  const log = [];
  let failOnce = "data/books/a-book/0.json";
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, "http://x");
    if (req.method === "GET" && u.pathname === "/manifest.json") {
      const m = bucket.get("manifest.json");
      if (!m) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { "Content-Type": "application/json" }); res.end(m.body); return;
    }
    const m = /^\/client\/v4\/accounts\/acct\/r2\/buckets\/guerillatype-data\/objects\/(.+)$/.exec(u.pathname);
    if (!m || req.headers.authorization !== "Bearer t0ken") { res.writeHead(403); res.end("no"); return; }
    const key = m[1].split("/").map(decodeURIComponent).join("/");
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      log.push(`${req.method} ${key}`);
      if (req.method === "PUT") {
        if (key === failOnce) { failOnce = ""; res.writeHead(500); res.end("try again"); return; }
        bucket.set(key, { body: Buffer.concat(chunks), type: req.headers["content-type"], cache: req.headers["cache-control"] });
        res.writeHead(200, { "Content-Type": "application/json" }); res.end('{"success":true}'); return;
      }
      if (req.method === "DELETE") { bucket.delete(key); res.writeHead(200); res.end("{}"); return; }
      res.writeHead(405); res.end();
    });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const run = (...extra) => new Promise((resolve) => {
    const p = spawn(process.execPath, [path.join(ROOT, "scripts/r2-sync.mjs"), `--dir=${tmp}`, `--library=${library}`, `--live=${base}/manifest.json`, "--jobs=2", ...extra], {
      env: { ...process.env, R2_API: `${base}/client/v4`, CLOUDFLARE_API_TOKEN: "t0ken", CLOUDFLARE_ACCOUNT_ID: "acct" },
    });
    let out = "";
    p.stdout.on("data", (d) => { out += d; });
    p.stderr.on("data", (d) => { out += d; });
    p.on("close", (code) => resolve({ code, out }));
  });

  let r = await run("--dry-run");
  chk(r.code === 0 && log.length === 0 && /5 to upload/.test(r.out), "a dry run sends nothing and says what it would send", r.out);

  r = await run();
  const puts = log.filter((l) => l.startsWith("PUT "));
  chk(r.code === 0 && bucket.size === 6, "a first run uploads every file and the manifest", `${r.code} ${[...bucket.keys()].join(", ")}\n${r.out}`);
  chk(puts[puts.length - 1] === "PUT manifest.json", "the manifest goes last", puts.join(", "));
  chk(puts.filter((l) => l === "PUT data/books/a-book/0.json").length === 2, "a failed upload is tried again");
  const b = (k) => bucket.get(k) || {};
  chk(b("data/books/a-book/index.json").type === "application/json; charset=utf-8" && b(`${COVER_DIR}/a-cover-1.avif`).type === "image/avif", "each file has its type");
  chk(b("data/dictionary/0.json").cache === "public, max-age=31536000, immutable" && b("manifest.json").cache === "public, max-age=60", "each file has its cache rule");
  let live = null;
  try { live = JSON.parse(String(b("manifest.json").body)); } catch {}
  chk(live && live.files.length === 5 && live.files.every((f) => f.key && f.size >= 0 && /^[0-9a-f]{64}$/.test(f.sha256)) && live.version === versionOf(manifestOf(tmp)),
    "the manifest names every file with its size, hash and the version");
  chk(String(b("data/books/a-book/index.json").body) === JSON.stringify({ title: "A book" }), "a file arrives whole");

  put("data/books/a-book/index.json", JSON.stringify({ title: "A book, again" }));
  put("data/eb1911/a/0.json", "{}");
  fs.rmSync(path.join(tmp, "data/dictionary/0.json"));
  log.length = 0;
  r = await run();
  const again = log.filter((l) => l.startsWith("PUT "));
  chk(r.code === 0 && again.length === 3 && again[2] === "PUT manifest.json" && again.includes("PUT data/books/a-book/index.json") && again.includes("PUT data/eb1911/a/0.json") && !log.some((l) => l.startsWith("DELETE")),
    "a second run uploads only what changed, then the manifest", log.join(", "));
  chk(bucket.has("data/dictionary/0.json"), "a file gone from the folder is kept without --prune");

  log.length = 0;
  r = await run("--prune");
  chk(r.code === 0 && log.includes("DELETE data/dictionary/0.json") && !bucket.has("data/dictionary/0.json") && log.filter((l) => l.startsWith("PUT ")).join() === "PUT manifest.json",
    "--prune deletes it, after the manifest", log.join(", "));

  const picture = `${LIBRARY_DIR}/a-hill-1-wide.avif`, inLib = path.join(library, picture);
  fs.mkdirSync(path.dirname(inLib), { recursive: true });
  fs.writeFileSync(inLib, "a hill");
  log.length = 0;
  r = await run();
  const listed = () => JSON.parse(String(bucket.get("manifest.json").body)).files.some((f) => f.key === picture);
  chk(r.code === 0 && log.join() === `PUT ${picture},PUT manifest.json` && listed(), "a picture of the library goes up from its own folder, and into the one manifest", log.join(", "));
  fs.writeFileSync(inLib, "another hill");
  log.length = 0;
  r = await run();
  chk(r.code === 1 && !log.length && /needs a new version/.test(r.out), "a picture's name never gets another file", r.out);
  fs.rmSync(inLib);
  log.length = 0;
  r = await run("--prune");
  chk(r.code === 0 && bucket.has(picture) && listed() && !log.some((l) => l.startsWith("DELETE")), "where the library is not, --prune leaves its pictures and the manifest keeps them", log.join(", "));

  r = await new Promise((resolve) => {
    const p = spawn(process.execPath, [path.join(ROOT, "scripts/r2-sync.mjs"), `--dir=${tmp}`, `--library=${library}`, `--live=${base}/manifest.json`], { env: { ...process.env, R2_API: `${base}/client/v4`, CLOUDFLARE_API_TOKEN: "", CLOUDFLARE_ACCOUNT_ID: "" } });
    let out = ""; p.stderr.on("data", (d) => { out += d; }); p.on("close", (code) => resolve({ code, out }));
  });
  chk(r.code === 1 && /CLOUDFLARE_API_TOKEN/.test(r.out), "without the token it stops and says why", r.out);

  server.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.rmSync(library, { recursive: true, force: true });
}

console.log(`\ncheck-r2-data: ${passes} passed, ${failures} failed`);
process.exit(failures ? 1 : 0);
