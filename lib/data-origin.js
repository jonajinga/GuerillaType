/* Where the reading data lives (the owner, December 21, 2026).

   The books' outlines and parts (/data/books/), the 1911 encyclopedia
   (/data/eb1911/), the dictionary (/data/dictionary/), the shared
   poems (/data/poems/), the long facts (/data/long-facts/), the cover pictures (/assets/img/covers/), and the
   large pictures of the backgrounds, of space, and of the myths
   (PICTURE_DIRS, below) are more than 8,900 files, nearly half of what Cloudflare Pages takes in one deploy. The production build keeps
   them out of _site and writes them to R2_DIR instead, which
   scripts/r2-sync.mjs uploads to the data host; every other build, a
   local one and every gate's, writes them into _site as before and
   serves them from this site, so the gates run offline.

   Every address of these files is the origin below, then the path it
   always had: "" (this site) or https://data.guerillatype.com. The data
   files' addresses end in ?v=<version>, a hash of their contents, so a
   changed file never comes stale from a cache; a cover's and a
   background's own name carries its version already, and a myth's picture
   that changes needs a new name. src/_data/site.js hands both to the
   pages (`site.data`), and each page carries them to its scripts in
   <meta name="gt-data"> (src/assets/js/engine/data-url.js).

   This module runs in Node only. */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

/* The live site's data host. The live build names it in GT_DATA_ORIGIN;
   check-r2-data holds a production build to it unless the build named
   another. */
export const DATA_HOST = "https://data.guerillatype.com";

/* Whether the heads' pictures for link previews are on the data host
   (lib/og/head-picture.js): on since release 988, uploaded before it.
   The one line to turn: `npm run head-pictures-draw`, then
   `npm run r2-sync`, then true here, in the commit that ships them. A
   build that names no data host does not name the heads either, since
   they are in no build's own files. */
export const HEAD_PICTURES_ON = true;
/* Whether the cards of the heads in each coat are there as well
   (head-picture.js). The same three steps turn it, and it means nothing
   while the line above is false. */
export const HEAD_COATS_ON = true;

/* The folders that move, as paths from the site's root. */
export const DATA_DIRS = ["data/books", "data/eb1911", "data/dictionary", "data/poems", "data/long-facts"];
export const COVER_DIR = "assets/img/covers";
/* The backgrounds, space, and the myths: their large pictures go, and the
   small ones stay, since a page shows those at once and a second host
   must first be reached: the sheets of the backgrounds' chooser, and the
   thumbnails on /myths/. engine/data-url.js holds the same rule. The loops
   of the games page (scripts/record-games.mjs) go too, and their stills,
   which are on its first screen, stay; the build writes their addresses. */
export const PICTURE_DIRS = ["assets/img/backgrounds", "assets/img/space", "assets/img/myths", "assets/img/moon", "assets/img/off-the-earth", "assets/img/game-loops"];
export const STAYS = /\/sheets\/|-160\.webp$|\/game-loops\/[a-z0-9-]+\.webp$/;
/* The picture library of the backgrounds (scripts/fetch-pictures.mjs). No
   file of it is in the repository, so no build holds it: they are made in
   LIBRARY_ROOT, and r2-sync sends them from there with the rest. */
export const LIBRARY_DIR = "assets/img/pictures";
export const LIBRARY_ROOT = ".cache/pictures";
export const MOVED_DIRS = [...DATA_DIRS, COVER_DIR, ...PICTURE_DIRS, LIBRARY_DIR];
const stays = (key) => PICTURE_DIRS.some((d) => key.startsWith(`${d}/`)) && STAYS.test(key);

/* Where the production build writes them (and r2-sync reads them). */
export const R2_DIR = ".cache/r2-data";

/* The origin the pages name: GT_DATA_ORIGIN, an https origin, or "" for
   this site. Unset, it is this site, on Cloudflare Pages too: the live
   site's build names DATA_HOST in its settings, as it names its
   analytics and its account service (plans/open-source.md, OS5 and OS6),
   so a copy of this repository reads no one else's data host. A copy
   with too many files for one deploy names a data host of its own
   (docs/your-own-copy.md). */
export function dataOrigin(env = process.env) {
  const o = env.GT_DATA_ORIGIN;
  if (typeof o === "string") {
    if (o === "" || /^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(o)) return o;
    if (/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(o)) return o;
    throw new Error(`GT_DATA_ORIGIN must be "" or an https origin, not ${JSON.stringify(o)}`);
  }
  return "";
}

/* True when the moved folders are written outside _site. */
export const offSite = (env = process.env) => dataOrigin(env) !== "";

/* The folder a moved path is written under: _site, or R2_DIR. */
export function outRoot(env = process.env) {
  return path.resolve(offSite(env) ? R2_DIR : "_site");
}

/* A moved folder's place on disk in this build, e.g. outDir("data/books"). */
export const outDir = (rel, env = process.env) => path.join(outRoot(env), rel);

/* The address of a file by its site path ("/data/books/x/index.json"):
   the origin before a moved path, nothing added to any other. */
export function dataHref(p, env = process.env) {
  return isMoved(p) ? dataOrigin(env) + p : p;
}
export const isMoved = (p) => MOVED_DIRS.some((d) => String(p).startsWith(`/${d}/`)) && !stays(String(p).slice(1));

/* Every file under `root` in the folders given, as [{ key, size, sha256 }]
   sorted by key, where key is the path from root with "/" between parts. */
export function manifestOf(root, dirs = MOVED_DIRS) {
  const files = [];
  const walk = (abs, rel) => {
    let entries;
    try { entries = fs.readdirSync(abs, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      const a = path.join(abs, e.name), r = `${rel}/${e.name}`;
      if (e.isDirectory()) walk(a, r);
      else if (e.isFile() && !stays(r)) {
        const buf = fs.readFileSync(a);
        files.push({ key: r, size: buf.length, sha256: crypto.createHash("sha256").update(buf).digest("hex") });
      }
    }
  };
  for (const d of dirs) walk(path.join(root, d), d);
  files.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  return files;
}

/* The data files' version: a hash of their keys and contents (the
   covers and pictures are left out, since a name never changes its file). */
export function versionOf(files) {
  const h = crypto.createHash("sha256");
  for (const f of files) if (DATA_DIRS.some((d) => f.key.startsWith(`${d}/`))) h.update(`${f.key}\0${f.sha256}\n`);
  return h.digest("hex").slice(0, 12);
}

/* The version found by the build, read by the pages after it is set
   (src/_data/site.js reads it through a getter, as the build sets it in
   its first step, before any page is drawn). Kept on globalThis, so a second copy of this module (a data file
   imported afresh) reads the same value. */
export const setDataVersion = (v) => { globalThis.__gtDataVersion = String(v || ""); };
export const dataVersion = () => globalThis.__gtDataVersion || "";
