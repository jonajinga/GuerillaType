/* Books data — reads every src/data/books/*.json at build time and
   exposes both the catalog index (for /library/) and the per-book
   detail (for paginated /library/{slug}/ pages).

   A book named in bookDrafts.js is held back: it is not here, so it has
   no page, no row on /library/ and the site map, and no part in any
   count the site shows ("{{ books.length }} books"). Its file stays. */

import fs from "node:fs";
import path from "node:path";
import drafts from "./bookDrafts.js";

const DIR = path.resolve("src/data/books");

/* The Standard Ebooks pilot (notes/standard-ebooks.md). Off unless the
   build is run with GT_SE_PILOT=1: then each book in
   pilot/standard-ebooks/ stands in for the library book of the same
   slug. Cloudflare Pages never sets the variable, so a merge of the
   pilot branch changes nothing on the live site. */
const SE_PILOT_DIR = path.resolve("pilot/standard-ebooks");
const sePilotOn = () => process.env.GT_SE_PILOT === "1" && fs.existsSync(SE_PILOT_DIR);

function readDir(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => {
      try { return JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); }
      catch { return null; }
    })
    .filter(Boolean);
}

function loadAll() {
  let list = readDir(DIR).filter((b) => !Object.hasOwn(drafts, b.slug));
  if (sePilotOn()) {
    const pilot = new Map(readDir(SE_PILOT_DIR).map((b) => [b.slug, b]));
    list = list.map((b) => pilot.get(b.slug) || b);
  }
  return list.sort((a, b) => (a.author || "").localeCompare(b.author || "")
                 || (a.title  || "").localeCompare(b.title  || ""));
}

const books = loadAll();
export default books.map((b) => ({ ...b, permalink: `/library/${b.slug}/` }));
