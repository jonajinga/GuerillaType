/* Post-build: give every address in the sitemap a true lastmod, and
   write the list the account Worker reads to tell IndexNow what changed.

   Why: the sitemap used to give every page the build's date, so a
   search engine could not tell a changed page from an unchanged one,
   and nothing could say which addresses a deploy changed.

   How: for each address in _site/sitemap.xml, hash what a reader sees
   of the page (its title, its description, its canonical address and the
   text of its <main>; never the scripts, the styles or the ?v= of a
   build). The hashes of the build that is live now come from the live
   site's /indexnow/pages.json (on Cloudflare's build of main), or from
   .cache/indexnow/pages.json, which Cloudflare keeps between builds.
   A page whose hash is the same keeps its old lastmod; a new or changed
   page takes this build's time. The result is written to:

   - _site/sitemap.xml: each <lastmod> rewritten, as a full UTC time;
   - _site/indexnow/pages.json: { built, fresh, key, pages: { path:
     { h, m } } }, which workers/api/src/indexnow.ts reads each hour
     and from which it sends the addresses whose m is newer than the
     last it sent. "fresh" is true when no earlier hashes were found,
     so every m is this build's time and says nothing about change;
     the Worker then sends nothing except on its very first run.

   Locally, with no earlier hashes, every page takes the build's time,
   as before. INDEXNOW_PREVIOUS=<url or file> names the earlier list by
   hand; INDEXNOW_PREVIOUS=0 skips it. */

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const CACHE = join(ROOT, ".cache", "indexnow", "pages.json");
const KEY = JSON.parse(await readFile(join(ROOT, "src", "_data", "indexnow.json"), "utf8")).key;

const siteUrl = (process.env.SITE_URL || "https://guerillatype.com").replace(/\/$/, "");
const built = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");

/* What a reader sees of a page, as one string. */
export function readerText(html) {
  const pick = (re) => (html.match(re) || [])[1] || "";
  /* The built pages are minified: attributes come in any order, quoted
     or not (<link href=https://... rel=canonical>). */
  const attrsOf = (name) => [...html.matchAll(new RegExp(`<${name}\\b([^>]*)>`, "gi"))].map(([, raw]) => {
    const a = {};
    for (const [, k, v1, v2, v3] of raw.matchAll(/([\w:-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) a[k.toLowerCase()] ??= v1 ?? v2 ?? v3 ?? "";
    return a;
  });
  const title = pick(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const desc = attrsOf("meta").find((m) => m.name === "description")?.content || "";
  const canon = attrsOf("link").find((l) => l.rel === "canonical")?.href || "";
  let main = pick(/<main\b[^>]*>([\s\S]*)<\/main>/i) || pick(/<body\b[^>]*>([\s\S]*)<\/body>/i);
  main = main
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return [title.trim(), desc, canon, main].join("\n");
}

export const hashOf = (text) => createHash("sha256").update(text).digest("hex").slice(0, 16);

async function loadPrevious() {
  const named = process.env.INDEXNOW_PREVIOUS;
  if (named === "0") return null;
  const tryJson = (text) => {
    try {
      const data = JSON.parse(text);
      return data && typeof data.pages === "object" ? data : null;
    } catch {
      return null;
    }
  };
  const fromUrl = async (url) => {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { "cache-control": "no-cache" } });
      return res.ok ? tryJson(await res.text()) : null;
    } catch {
      return null;
    }
  };
  if (named) return /^https?:/.test(named) ? fromUrl(named) : existsSync(named) ? tryJson(await readFile(named, "utf8")) : null;
  if (process.env.CF_PAGES === "1" && process.env.CF_PAGES_BRANCH === "main") {
    const live = await fromUrl(`${siteUrl}/indexnow/pages.json`);
    if (live) return live;
  }
  return existsSync(CACHE) ? tryJson(await readFile(CACHE, "utf8")) : null;
}

function fileFor(path) {
  const clean = decodeURI(path.split(/[?#]/)[0]);
  if (clean.endsWith("/")) return join(SITE, clean, "index.html");
  return join(SITE, clean);
}

async function main() {
  const sitemapPath = join(SITE, "sitemap.xml");
  if (!existsSync(sitemapPath)) {
    console.log("indexnow-pages: no _site/sitemap.xml; skipped");
    return;
  }
  const xml = await readFile(sitemapPath, "utf8");
  const previous = await loadPrevious();
  const prevPages = previous?.pages || {};
  const pages = {};
  let changed = 0;
  let missing = 0;

  const pathOf = (loc) => (loc.startsWith(siteUrl) ? loc.slice(siteUrl.length) || "/" : new URL(loc).pathname);
  for (const [, loc] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) pages[pathOf(loc)] = { file: fileFor(pathOf(loc)) };

  for (const [path, entry] of Object.entries(pages)) {
    let h;
    try {
      h = hashOf(readerText(await readFile(entry.file, "utf8")));
    } catch {
      missing += 1;
      h = "missing";
    }
    const before = prevPages[path];
    const m = before && before.h === h && before.m ? before.m : built;
    if (m === built) changed += 1;
    pages[path] = { h, m };
  }

  const rewritten = xml.replace(/<url>([\s\S]*?)<\/url>/g, (block, inner) => {
    const loc = (inner.match(/<loc>([^<]+)<\/loc>/) || [])[1];
    if (!loc) return block;
    const m = pages[pathOf(loc)]?.m || built;
    return block.replace(/<lastmod>[^<]*<\/lastmod>/, `<lastmod>${m}</lastmod>`);
  });
  await writeFile(sitemapPath, rewritten);

  const list = { built, fresh: !previous, key: KEY, pages };
  const json = JSON.stringify(list);
  await mkdir(join(SITE, "indexnow"), { recursive: true });
  await writeFile(join(SITE, "indexnow", "pages.json"), json);
  await mkdir(join(ROOT, ".cache", "indexnow"), { recursive: true });
  await writeFile(CACHE, json);

  const total = Object.keys(pages).length;
  console.log(
    `indexnow-pages: ${total} addresses, ${previous ? `${changed} new or changed since the last build` : "no earlier hashes (fresh)"}` +
      (missing ? `, ${missing} without a file` : "")
  );
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
